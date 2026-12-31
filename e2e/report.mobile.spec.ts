import type { Locator, Page } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockComments } from './mocks/comment.mock';
import { ENDPOINTS } from './mocks/endpoints';
import { mockOthersPost, mockOthersPostPages, mockReports } from './mocks/report.mock';
import { isApiPath } from './mocks/route-match';
import { wrapResponse } from './mocks/wrap-response';
import { mockBookmarkFolder } from '@/mocks/fixtures/bookmark-folder.fixtures';
import { mockPost, mockPostListResponse } from '@/mocks/fixtures/post.fixtures';
import { TEXTS } from '@/shared/config/texts';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';

const { reasons } = TEXTS.report;
const PHONE = { width: 360, height: 640 };
const KEYBOARD_HEIGHT = 260;

async function openReportDialog(page: Page) {
  await page.goto('/post');

  return openReportDialogFromMenu(page);
}

async function openReportDialogFromMenu(page: Page) {
  await page.getByRole('button', { name: TEXTS.ariaLabels.postMenu }).click();
  await page.getByRole('menuitem', { name: TEXTS.report.open }).click();

  const dialog = page.getByRole('dialog', { name: TEXTS.report.title('POST') });

  await expect(dialog).toBeVisible();
  // 열린 직후의 클릭을 삼키는 가드(dialog.tsx)가 끝나기를 기다린다
  await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);

  return dialog;
}

const submitButton = (dialog: Locator) => dialog.getByRole('button', { name: TEXTS.report.submit });

/** 요소의 아래 끝과 버튼 줄의 위 끝 사이. 0보다 작으면 버튼 줄에 가려졌다 */
async function gapAboveButtons(dialog: Locator, element: Locator) {
  const box = await element.boundingBox();
  const button = await submitButton(dialog).boundingBox();

  return button!.y - (box!.y + box!.height);
}

/** 화면을 덮는 키보드(iOS·Android Chrome)는 화면 높이를 그대로 두고 visualViewport만 줄인다 */
async function openScreenKeyboard(page: Page, visibleHeight: number) {
  await page.evaluate((next) => {
    Object.defineProperty(window.visualViewport, 'height', { value: next, configurable: true });
    window.visualViewport?.dispatchEvent(new Event('resize'));
  }, visibleHeight);
}

test.describe('모바일 — 신고 창', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(PHONE);
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await mockOthersPostPages(page);
  });

  test('화면 아래에 붙고, 이유 목록만 밀려 제목과 버튼은 늘 보인다', async ({ page }) => {
    const dialog = await openReportDialog(page);
    const bottom = async () => {
      const box = await dialog.boundingBox();

      return Math.round(box!.y + box!.height);
    };

    await expect.poll(bottom).toBe(PHONE.height);
    expect((await dialog.boundingBox())!.height).toBeLessThanOrEqual(PHONE.height * 0.92);

    const lastReason = dialog.getByText(reasons.OTHER.label, { exact: true });

    // 버튼 줄에 걸쳐 일부만 보인다 - 더 있다는 것이 보이는 자리다
    await expect(lastReason).not.toBeInViewport({ ratio: 1 });
    // 클릭은 가려진 자리도 스스로 밀어 보이게 하므로, 손으로 밀었을 때처럼 휠로 민다
    await dialog.getByRole('radio').first().hover();
    await page.mouse.wheel(0, 1000);
    await expect(lastReason).toBeInViewport({ ratio: 1 });
    await expect(dialog.getByRole('heading')).toBeInViewport({ ratio: 1 });
    await expect(submitButton(dialog)).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(PHONE.width);
  });

  test('맨 아래 이유를 고르면 그 아래에 열린 설명 칸이 버튼에 가리지 않는다', async ({ page }) => {
    const dialog = await openReportDialog(page);

    await dialog.getByRole('radio', { name: reasons.OTHER.label }).click();

    const detail = dialog.getByRole('textbox', { name: TEXTS.report.detail });

    await expect(detail).toBeInViewport({ ratio: 1 });
    await expect.poll(() => gapAboveButtons(dialog, detail)).toBeGreaterThanOrEqual(0);
  });

  test('설명 칸이 올라오는 도중에 바로 눌러도 무엇을 적어야 하는지 보인다', async ({ page }) => {
    // 고르기 전부터 설명 칸 자리가 조금 보이는 높이 - 초점이 옮겨 가도 브라우저가 더 밀지 않는다
    await page.setViewportSize({ width: 393, height: 727 });

    const dialog = await openReportDialog(page);

    await dialog.getByRole('radio', { name: reasons.OTHER.label }).click();
    await submitButton(dialog).click();

    const error = dialog.getByText(TEXTS.validation.reportDetailRequired);

    await expect(error).toBeVisible();
    await expect.poll(() => gapAboveButtons(dialog, error)).toBeGreaterThanOrEqual(0);
  });

  test('화면 키보드가 올라오면 창이 그 위로 올라가고, 설명 칸과 버튼이 함께 보인다', async ({
    page,
  }) => {
    const sent = await mockReports(page);
    const dialog = await openReportDialog(page);

    await dialog.getByRole('radio', { name: reasons.OTHER.label }).click();

    const detail = dialog.getByRole('textbox', { name: TEXTS.report.detail });
    const visibleHeight = PHONE.height - KEYBOARD_HEIGHT;

    await detail.click();
    await openScreenKeyboard(page, visibleHeight);

    await expect
      .poll(async () => {
        const box = await dialog.boundingBox();

        return Math.round(box!.y + box!.height);
      })
      .toBe(visibleHeight);
    expect((await dialog.boundingBox())!.y).toBeGreaterThanOrEqual(0);
    await expect.poll(() => gapAboveButtons(dialog, detail)).toBeGreaterThanOrEqual(0);

    // 설명을 적지 않고 누르면 이유가 보인다
    await submitButton(dialog).click();

    const error = dialog.getByText(TEXTS.validation.reportDetailRequired);

    await expect(error).toBeVisible();
    await expect.poll(() => gapAboveButtons(dialog, error)).toBeGreaterThanOrEqual(0);

    await detail.fill('다른 사람의 글을 옮겨 왔어요.');
    await submitButton(dialog).click();
    await expect(dialog).toBeHidden();
    expect(sent).toHaveLength(1);
  });

  for (const viewport of [
    { width: 667, height: 375 }, // 아래에서 올라오는 창
    { width: 844, height: 340 }, // 가운데 창
  ]) {
    test(`휴대폰을 눕혀도 마지막 이유와 버튼에 닿는다 - ${viewport.width}×${viewport.height}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);

      const dialog = await openReportDialog(page);

      await dialog.getByRole('radio').first().hover();
      await page.mouse.wheel(0, 1000);

      const lastReason = dialog.getByText(reasons.OTHER.label, { exact: true });

      await expect(lastReason).toBeInViewport({ ratio: 1 });
      await expect(submitButton(dialog)).toBeInViewport({ ratio: 1 });
      await lastReason.click();
      await expect(dialog.getByRole('textbox', { name: TEXTS.report.detail })).toBeVisible();
    });
  }
});

// 성공 토스트는 화면 아래에 뜬다. 토스트가 남아 있을 때 신고 창을 열면 이유 한두 개를 덮어 눌리지 않았다
// (2026-12-31, docs/POST.md §5 "신고하기")
test.describe('모바일 — 신고 창과 아래에 남은 토스트', () => {
  // 되돌리기 토스트(8초)가 남아 있는 동안 눌러야 한다 - 가려졌다면 토스트가 사라지기를 기다리지 않고 바로 실패하게 한다
  const CLICK_TIMEOUT_MS = 1000;

  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(PHONE);
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await mockOthersPostPages(page);
  });

  /** 폴더에 담긴 남의 글. 폴더에서 빼면 다음 조회에 반영된다 */
  async function mockBookmarkedPost(page: Page) {
    let folderIds = [mockBookmarkFolder.id];
    const post = () => ({
      ...mockOthersPost,
      userInteractions: {
        ...mockOthersPost.userInteractions,
        isBookmarked: folderIds.length > 0,
        bookmarkFolderIds: folderIds,
      },
    });

    await mockComments(page, []);
    await page.route(
      (url) => isApiPath(url, ENDPOINTS.post.base),
      (route) =>
        route.fulfill({ json: wrapResponse({ ...mockPostListResponse, content: [post()] }) })
    );
    await page.route(
      (url) => isApiPath(url, `${ENDPOINTS.post.base}/${mockPost.id}`),
      (route) => route.fulfill({ json: wrapResponse(post()) })
    );
    await page.route(
      (url) => isApiPath(url, ENDPOINTS.bookmark.folders),
      (route) =>
        route.fulfill({
          json: wrapResponse({ folders: [mockBookmarkFolder], uncategorizedCount: 0 }),
        })
    );
    await page.route(
      (url) => isApiPath(url, ENDPOINTS.bookmark.postFolder(mockPost.id, mockBookmarkFolder.id)),
      (route) => {
        folderIds = route.request().method() === 'DELETE' ? [] : [mockBookmarkFolder.id];

        return route.fulfill({
          json: wrapResponse({
            postId: mockPost.id,
            isBookmarked: folderIds.length > 0,
            folderIds,
          }),
        });
      }
    );
  }

  /** 폴더에서 빼서 되돌리기 토스트(8초)가 남은 상태를 만든다 */
  async function removeFromFolder(page: Page) {
    await page.getByRole('button', { name: TEXTS.ariaLabels.bookmarkChange }).click();

    const folderDialog = page.getByRole('dialog');
    const folder = folderDialog.getByRole('button', { name: mockBookmarkFolder.name }).first();

    await expect(folder).toBeVisible();
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
    await folder.click();

    const toast = page
      .locator('[data-sonner-toast]')
      .filter({ has: page.getByRole('button', { name: TEXTS.bookmark.folder.undoAction }) });

    await expect(toast).toBeVisible();
    await expect(folderDialog).toBeHidden();

    return toast;
  }

  /**
   * 창의 이유와 버튼 가운데 토스트에 가려 눌리지 않는 것. 눌러서 확인하지 않는다 - 클릭은 가려진 이유를 스스로 밀어 비켜 놓고
   * 눌러서 고치기 전에도 통과한다
   */
  const coveredControls = (dialog: Locator) =>
    dialog.evaluate((element) =>
      Array.from(element.querySelectorAll('label, button'))
        .filter((control) => {
          const { x, y, width, height } = control.getBoundingClientRect();

          return document
            .elementFromPoint(x + width / 2, y + height / 2)
            ?.closest('[data-sonner-toaster]');
        })
        .map((control) => control.textContent)
    );

  test('링크를 복사한 직후 신고 창을 열어도, 남아 있는 토스트가 이유와 버튼을 가리지 않는다', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/post');
    await page.getByRole('button', { name: TEXTS.post.card.copyOriginalLink }).first().click();

    const toast = page
      .locator('[data-sonner-toast]')
      .filter({ hasText: TEXTS.messages.success.linkCopied });

    await expect(toast).toBeVisible();

    const dialog = await openReportDialogFromMenu(page);

    expect(await coveredControls(dialog)).toEqual([]);
    await expect(toast).toBeVisible();
  });

  test('되돌리기 토스트도 이유와 버튼을 가리지 않고, 되돌리기를 눌러도 신고 창은 남는다', async ({
    page,
  }) => {
    await mockBookmarkedPost(page);
    await page.goto('/post');

    const toast = await removeFromFolder(page);
    const dialog = await openReportDialogFromMenu(page);

    await expect(toast).toBeVisible();
    expect(await coveredControls(dialog)).toEqual([]);

    const box = await toast.boundingBox();

    expect(box!.y).toBeGreaterThanOrEqual(0);

    await toast
      .getByRole('button', { name: TEXTS.bookmark.folder.undoAction })
      .click({ timeout: CLICK_TIMEOUT_MS });
    await expect(toast).toBeHidden();
    await expect(dialog).toBeVisible();
  });

  test('댓글 바가 있는 상세에서 창을 닫으면 토스트가 댓글 바 위로 돌아온다', async ({ page }) => {
    // 댓글 바는 토스트 자리를 :root 인라인 값으로 정한다 - 창이 그 값을 덮었다가 그대로 돌려줘야 한다
    await mockBookmarkedPost(page);
    await page.goto(`/post/${mockPost.id}`);
    await removeFromFolder(page);

    // 토스트 하나가 아니라 묶음의 자리를 본다 - 토스트가 나타나는 움직임에 흔들리지 않는다
    const toaster = page.locator('[data-sonner-toaster][data-y-position="bottom"]');
    const offsetBottom = () => toaster.evaluate((element) => getComputedStyle(element).bottom);
    const offsetAboveCommentBar = await offsetBottom();
    const dialog = await openReportDialogFromMenu(page);

    expect(await offsetBottom()).not.toBe(offsetAboveCommentBar);
    expect(await coveredControls(dialog)).toEqual([]);

    await dialog
      .getByRole('button', { name: TEXTS.buttons.cancel })
      .click({ timeout: CLICK_TIMEOUT_MS });
    await expect(dialog).toBeHidden();
    expect(await offsetBottom()).toBe(offsetAboveCommentBar);
  });
});
