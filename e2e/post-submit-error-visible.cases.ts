import type { Locator, Page } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockPostDetail } from './mocks/post.mock';
import { mockBookmarkFolders } from './mocks/bookmark-folder.mock';
import { ENDPOINTS } from './mocks/endpoints';
import { isApiPath } from './mocks/route-match';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { mockBookmarkFolder } from '@/mocks/fixtures/bookmark-folder.fixtures';
import { TEXTS } from '@/shared/config/texts';
import { SERVER_ERROR_CODE } from '@/shared/config/error-code';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';

const NEW_URL = 'https://example.com/already-registered';

async function failPostWrite(page: Page, method: 'POST' | 'PATCH', status: number, code: string) {
  const path = method === 'POST' ? ENDPOINTS.post.base : `${ENDPOINTS.post.base}/${mockPost.id}`;

  await page.route(
    (url) => isApiPath(url, path),
    (route) =>
      route.request().method() === method
        ? route.fulfill({ status, json: { status, code, message: 'failed', timestamp: '' } })
        : route.fallback()
  );
}

/** 상단바 아래, 폰 아래쪽 고정 버튼 위에 통째로 보이는지. 부드러운 스크롤이 끝날 때까지 기다린다 */
async function expectFullyVisible(target: Locator) {
  await expect
    .poll(() =>
      target.evaluate((element) => {
        const { left, top, width, bottom } = element.getBoundingClientRect();
        const isOnTop = (y: number) => {
          const hit = document.elementFromPoint(left + Math.min(width / 2, 40), y);

          return hit !== null && (element.contains(hit) || hit.contains(element));
        };

        return isOnTop(top + 1) && isOnTop(bottom - 1);
      })
    )
    .toBe(true);
}

/** 화면 키보드나 낮은 창처럼 높이가 모자란 화면에서 URL 칸이 상단바 뒤로 올라간 상태를 만든다 */
async function scrollUrlBehindNavbar(page: Page, urlInput: Locator) {
  await page.setViewportSize({ width: page.viewportSize()!.width, height: 560 });
  await urlInput.evaluate((element) => {
    window.scrollBy(0, element.getBoundingClientRect().top - 30);
  });
  await expect
    .poll(async () => (await urlInput.boundingBox())?.y ?? Infinity, {
      message: '상단바 뒤로 숨김',
    })
    .toBeLessThan(64);
  await page.waitForTimeout(100);
}

/** Playwright의 click()은 버튼을 보이게 스크롤해 위에서 만든 자리를 바꾼다 */
async function pressWithoutScrolling(button: Locator) {
  await expect(button).toBeEnabled();
  await button.evaluate((element: HTMLButtonElement) => element.click());
}

/** 제출이 실패하면 고칠 칸과 이유가 화면에 보인다. 컴퓨터와 폰의 배치가 달라 두 스펙이 함께 쓴다 */
export function describePostSubmitErrorVisible() {
  test.describe('글 등록·수정 실패 안내가 화면에 보인다', () => {
    test.beforeEach(async ({ page }) => {
      await installCatchAll(page);
      await mockAuthRefresh(page);
      await mockAccountQuery(page);
      await mockCategoryOptions(page);
      await mockBookmarkFolders(page);
    });

    test('스크롤을 내린 채 이미 등록한 링크를 등록하면 URL 칸과 이유가 보인다', async ({
      page,
    }) => {
      await failPostWrite(page, 'POST', 409, SERVER_ERROR_CODE.DUPLICATE_POST);
      await page.goto('/post/submit');
      const urlInput = page.getByLabel(/^URL/);

      await urlInput.fill(NEW_URL);
      await scrollUrlBehindNavbar(page, urlInput);
      await pressWithoutScrolling(
        page.getByRole('button', { name: TEXTS.post.form.create.submit })
      );

      const reason = page.getByText(TEXTS.messages.error.postSubmit.urlDuplicate);

      await expect(reason).toBeVisible();
      await expect(urlInput).toBeFocused();
      await expectFullyVisible(urlInput);
      await expectFullyVisible(reason);
    });

    test('스크롤을 내린 채 이미 등록한 링크로 수정하면 URL 칸과 이유가 보인다', async ({
      page,
    }) => {
      await mockPostDetail(page);
      await failPostWrite(page, 'PATCH', 409, SERVER_ERROR_CODE.DUPLICATE_POST);
      await page.goto(`/post/edit/${mockPost.id}`);
      const urlInput = page.getByLabel(/^URL/);

      await expect(urlInput).toHaveValue(mockPost.url);
      await urlInput.fill(NEW_URL);
      await scrollUrlBehindNavbar(page, urlInput);
      await pressWithoutScrolling(
        page.getByRole('button', { name: TEXTS.post.form.update.update })
      );

      const reason = page.getByText(TEXTS.messages.error.postSubmit.urlDuplicate);

      await expect(reason).toBeVisible();
      await expect(urlInput).toBeFocused();
      await expectFullyVisible(urlInput);
      await expectFullyVisible(reason);
    });

    test('고른 폴더가 사라져 등록이 실패하면 북마크 칸에 초점이 가고 이유가 보인다', async ({
      page,
    }) => {
      await failPostWrite(page, 'POST', 404, SERVER_ERROR_CODE.FOLDER_NOT_FOUND);
      await page.goto('/post/submit');
      await page.getByLabel(/^URL/).fill(NEW_URL);
      await page.getByRole('button', { name: TEXTS.post.form.create.bookmarkNone }).click();
      const dialog = page.getByRole('dialog');

      await expect(dialog).toBeVisible();
      // 가드(DOUBLE_CLICK_GUARD_MS)는 클릭 자체를 삼키므로 관측 가능한 이벤트로 대체할 수 없다
      await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
      await dialog.getByRole('button', { name: mockBookmarkFolder.name }).click();
      await dialog.getByRole('button', { name: TEXTS.buttons.confirm }).click();
      await expect(dialog).toHaveCount(0);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.getByRole('button', { name: TEXTS.post.form.create.submit }).click();

      const folderButton = page.getByRole('button', { name: mockBookmarkFolder.name });
      const reason = page.getByText(TEXTS.messages.error.postSubmit.folderNotFound);

      await expect(reason).toBeVisible();
      await expect(folderButton).toBeFocused();
      await expect(folderButton).toHaveAccessibleDescription(
        TEXTS.messages.error.postSubmit.folderNotFound
      );
      await expectFullyVisible(folderButton);
      await expectFullyVisible(reason);
    });
  });
}
