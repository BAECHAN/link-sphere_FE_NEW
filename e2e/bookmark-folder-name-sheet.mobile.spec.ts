import type { Page } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import { folderRow } from './fixtures/bookmark-folder-row';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockBookmarkFolderPosts, mockBookmarkFolderRename } from './mocks/bookmark-folder.mock';
import { mockBookmarkFolder } from '@/mocks/fixtures/bookmark-folder.fixtures';
import type { UpdateBookmarkFolderRequest } from '@/entities/bookmark/folder/model/bookmark-folder.schema';
import { TEXTS } from '@/shared/config/texts';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';

// 폭이 글자마다 다른 이름 가운데 넓은 쪽 - 한글 17자
const LONG_NAME = '프론트엔드 읽을거리 모음집 모두들';
const KEYBOARD_HEIGHT = 300;

const sheet = (page: Page) => page.getByRole('dialog');

// Playwright에는 화면 키보드가 없다. 키보드가 화면을 덮으면 브라우저가 알려 주는 값(visualViewport.height)만 줄여 흉내 낸다
async function showKeyboard(page: Page) {
  await page.evaluate((height) => {
    const viewport = window.visualViewport;

    if (!viewport) {
      throw new Error('visualViewport가 없다');
    }

    Object.defineProperty(viewport, 'height', { value: window.innerHeight - height });
    viewport.dispatchEvent(new Event('resize'));
  }, KEYBOARD_HEIGHT);
}

test.describe('폰 폴더 이름 창', () => {
  let patchBodies: UpdateBookmarkFolderRequest[] = [];

  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockBookmarkFolderPosts(page);
    patchBodies = await mockBookmarkFolderRename(page, [mockBookmarkFolder]);
    await page.goto('/bookmark');
  });

  test('⋮에서 이름 수정을 고르면 커서가 입력칸에 있고, 메뉴가 닫힌 뒤에도 빠지지 않는다', async ({
    page,
  }) => {
    await page
      .getByRole('button', { name: TEXTS.ariaLabels.folderMenu(mockBookmarkFolder.name) })
      .tap();
    // 입력칸에서 잠깐이라도 초점이 빠지면 폰의 화면 키보드가 내려갔다 올라온다
    await page.evaluate(() => {
      const record = window as unknown as { inputBlurCount: number };

      record.inputBlurCount = 0;
      document.addEventListener('focusout', (event) => {
        if (event.target instanceof HTMLInputElement) {
          record.inputBlurCount += 1;
        }
      });
    });
    await page.getByRole('menuitem', { name: TEXTS.bookmark.folder.rename }).tap();

    await expect(sheet(page).getByRole('textbox')).toBeFocused();
    await expect(page.getByRole('menu')).toHaveCount(0);
    await expect(sheet(page).getByRole('textbox')).toBeFocused();
    expect(
      await page.evaluate(() => (window as unknown as { inputBlurCount: number }).inputBlurCount)
    ).toBe(0);
  });

  test('17자 이름이 입력칸에서 잘리지 않고, 이유가 입력칸 아래에 한 줄로 나온다', async ({
    page,
  }) => {
    await page.getByRole('button', { name: TEXTS.bookmark.folder.new }).tap();
    const input = sheet(page).getByRole('textbox');

    await input.fill(LONG_NAME);

    expect(await input.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
    const reason = sheet(page).getByText(TEXTS.validation.folderNameTooLong(15));

    await expect(reason).toBeVisible();
    expect(
      await reason.evaluate(
        (node) =>
          node.getBoundingClientRect().height <= parseFloat(getComputedStyle(node).lineHeight)
      )
    ).toBe(true);
  });

  test('화면 키보드가 뜨면 생성 버튼까지 키보드 위에 보인다', async ({ page }) => {
    await page.getByRole('button', { name: TEXTS.bookmark.folder.new }).tap();
    await expect(sheet(page)).toBeVisible();
    await showKeyboard(page);

    const keyboardTop = await page.evaluate(
      (height) => window.innerHeight - height,
      KEYBOARD_HEIGHT
    );
    const readBottom = (locator: ReturnType<typeof sheet>) =>
      locator.evaluate((node) => Math.round(node.getBoundingClientRect().bottom));

    await expect.poll(() => readBottom(sheet(page))).toBe(keyboardTop);
    expect(
      await readBottom(
        sheet(page).getByRole('button', { name: TEXTS.bookmark.folder.createSubmit })
      )
    ).toBeLessThan(keyboardTop);
  });

  test('이름을 쓰다 창 바깥을 누르면 저장하지 않고 닫힌다', async ({ page }) => {
    await page
      .getByRole('button', { name: TEXTS.ariaLabels.folderMenu(mockBookmarkFolder.name) })
      .tap();
    await page.getByRole('menuitem', { name: TEXTS.bookmark.folder.rename }).tap();
    await sheet(page).getByRole('textbox').fill('쓰다 만 이름');
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
    await page.touchscreen.tap(20, 100);

    await expect(sheet(page)).toHaveCount(0);
    await expect(folderRow(page, mockBookmarkFolder.name)).toBeVisible();
    expect(patchBodies).toEqual([]);
  });

  test('창을 연 채 새로고침하면 빈 창이 뜨지 않고, 뒤로 가기가 헛돌지 않는다', async ({ page }) => {
    await page.getByRole('button', { name: TEXTS.bookmark.folder.new }).tap();
    await expect(sheet(page)).toBeVisible();
    await page.reload();

    await expect(page.getByRole('button', { name: TEXTS.bookmark.folder.new })).toBeVisible();
    await expect(sheet(page)).toHaveCount(0);
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            (window.history.state as { usr?: Record<string, unknown> | null } | null)?.usr
              ?.bookmarkFolderNameSheetOpen
        )
      )
      .toBeUndefined();
  });
});
