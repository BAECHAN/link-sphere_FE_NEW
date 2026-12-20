import type { Locator, Page } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import { closeWithEscape } from './fixtures/close-with-escape';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import {
  mockRemoveFromFolderScene,
  removeSceneFolder,
  removeScenePost,
} from './mocks/bookmark-folder-remove-scene';
import type { Post } from '@/entities/post/model/post.schema';
import { TEXTS } from '@/shared/config/texts';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';

// 북마크 페이지에서 폴더를 빼면 창을 연 카드가 목록에서 빠져, 창이 닫힌 뒤 초점을 돌려줄 버튼이 없다(#512). 목록은 행의
// 첫 글로 행을 구분해 이웃 카드의 버튼도 새 요소가 되므로, 실제 목록이 다시 그려지는 브라우저에서 본다. 옮길 곳을 고르는
// 순서는 bookmark-return-focus.util.test.ts가 본다.

const secondPost: Post = { ...removeScenePost, id: 'post-uuid-2', title: '두 번째 글' };
const thirdPost: Post = { ...removeScenePost, id: 'post-uuid-3', title: '세 번째 글' };

/** 목록에 보이는 순서대로 카드의 북마크 버튼 */
function bookmarkButtons(page: Page) {
  return page.getByRole('button', { name: TEXTS.ariaLabels.bookmarkChange });
}

async function openWithKeyboard(page: Page, opener: Locator) {
  await opener.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');

  await expect(dialog.getByRole('button', { name: removeSceneFolder.name })).toBeVisible();
  // 열린 직후의 클릭은 무시된다(useOpenClickGuard) - 관측할 이벤트가 없어 시간으로 기다린다(openSheetOnFolderPage와 같은 예외)
  await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);

  return dialog;
}

/** 지금 보는 폴더의 행을 키보드로 눌러 그 폴더에서 뺀다 */
async function removeFromFolder(page: Page, dialog: Locator) {
  await dialog.getByRole('button', { name: removeSceneFolder.name }).focus();
  await page.keyboard.press('Enter');
}

test.describe('북마크 페이지 — 창을 연 카드가 목록에서 빠진 뒤의 초점', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
  });

  test('다음 카드의 북마크 버튼으로 가서 바로 이어서 정리할 수 있다', async ({ page }) => {
    await mockRemoveFromFolderScene(page, {
      fail: false,
      postList: [removeScenePost, secondPost, thirdPost],
    });
    await page.goto(`/bookmark?folder=${removeSceneFolder.id}`);

    const dialog = await openWithKeyboard(page, bookmarkButtons(page).first());

    await removeFromFolder(page, dialog);
    await expect(dialog).toHaveCount(0);

    await expect(bookmarkButtons(page)).toHaveCount(2);
    await expect(bookmarkButtons(page).first()).toBeFocused();

    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toBeVisible();
  });

  test('마지막 카드였으면 이전 카드의 북마크 버튼으로 간다', async ({ page }) => {
    await mockRemoveFromFolderScene(page, {
      fail: false,
      postList: [secondPost, thirdPost, removeScenePost],
    });
    await page.goto(`/bookmark?folder=${removeSceneFolder.id}`);

    const dialog = await openWithKeyboard(page, bookmarkButtons(page).last());

    await removeFromFolder(page, dialog);
    await expect(dialog).toHaveCount(0);

    await expect(bookmarkButtons(page)).toHaveCount(2);
    await expect(bookmarkButtons(page).last()).toBeFocused();
  });

  test('목록이 비면 폴더 제목으로 가고, 다음 Tab은 제목 옆 버튼이다', async ({ page }) => {
    await mockRemoveFromFolderScene(page, { fail: false });
    await page.goto(`/bookmark?folder=${removeSceneFolder.id}`);

    const dialog = await openWithKeyboard(page, bookmarkButtons(page).first());

    await removeFromFolder(page, dialog);
    await expect(dialog).toHaveCount(0);

    const title = page.getByRole('heading', { level: 1, name: removeSceneFolder.name });

    await expect(title).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(
      page.getByRole('main').getByRole('button', { name: TEXTS.bookmark.folder.rename })
    ).toBeFocused();
  });

  test('빼기가 실패해 카드가 돌아왔으면 그 카드의 북마크 버튼으로 간다', async ({ page }) => {
    await mockRemoveFromFolderScene(page, {
      fail: true,
      postList: [removeScenePost, secondPost, thirdPost],
    });
    await page.goto(`/bookmark?folder=${removeSceneFolder.id}`);

    const dialog = await openWithKeyboard(page, bookmarkButtons(page).first());

    await removeFromFolder(page, dialog);
    await expect(page.getByText(TEXTS.messages.error.bookmarkRemoveFromFolderFailed)).toBeVisible();
    // 창이 열린 동안 배경은 역할로 찾을 수 없어 글자로 카드가 돌아왔는지 본다
    await expect(page.getByText(removeScenePost.title, { exact: true })).toBeVisible();
    await closeWithEscape(page, dialog);

    await expect(bookmarkButtons(page)).toHaveCount(3);
    await expect(bookmarkButtons(page).first()).toBeFocused();
  });
});
