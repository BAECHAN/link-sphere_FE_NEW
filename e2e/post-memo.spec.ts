import { test as guestTest, type Page } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockPosts } from './mocks/post.mock';
import { mockPostMemo } from './mocks/post-memo.mock';
import { mockBookmarkFolder } from '@/mocks/fixtures/bookmark-folder.fixtures';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { TEXTS } from '@/shared/config/texts';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';

const MEMO = '부모님 생신 때 갈 곳';
const MEMO_WITH_LINES = `${MEMO}\n화요일은 쉬어요`;

const memoDialog = (page: Page) => page.getByRole('dialog', { name: TEXTS.post.memo.title });
const memoInput = (page: Page) =>
  memoDialog(page).getByRole('textbox', { name: TEXTS.post.memo.title });
// 카드의 회색 상자 - 읽는 이름은 "내 메모 <메모> 메모 수정"이다
const memoBox = (page: Page) => page.getByRole('button', { name: TEXTS.post.card.memo });
const postMenu = (page: Page) => page.getByRole('button', { name: TEXTS.ariaLabels.postMenu });

async function saveMemo(page: Page) {
  // dialog.tsx의 열린 직후 클릭 가드 - 클릭 자체를 삼켜 시간 대기로만 넘길 수 있다(bookmark.spec.ts 선례)
  await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
  await memoDialog(page).getByRole('button', { name: TEXTS.post.memo.save }).click();
}

async function openMemoFromMenu(page: Page) {
  await postMenu(page).click();
  await page.getByRole('menuitem', { name: TEXTS.post.memo.add }).click();
  await expect(memoInput(page)).toBeFocused();
}

test.describe('남의 글에 나만 보는 메모 적기', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
  });

  test('북마크 저장 안내의 [메모 쓰기]로 적으면 새로고침 없이 카드에 보인다', async ({ page }) => {
    await mockPostMemo(page);
    await page.goto('/post');
    await page.getByRole('button', { name: TEXTS.ariaLabels.bookmarkSave }).click();

    const folderDialog = page.getByRole('dialog', { name: TEXTS.bookmark.folder.selectorTitle });

    await expect(folderDialog).toBeVisible();
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
    await folderDialog.getByRole('button', { name: mockBookmarkFolder.name }).click();
    await expect(folderDialog).toBeHidden();

    await page.getByRole('button', { name: TEXTS.post.memo.write }).click();
    await expect(memoInput(page)).toBeFocused();
    await memoInput(page).fill(MEMO);
    await saveMemo(page);

    await expect(memoDialog(page)).toBeHidden();
    await expect(memoBox(page)).toContainText(MEMO);
    // 연 버튼(저장 안내)은 이미 사라졌다 - 초점을 잃지 않고 이 글의 메뉴 버튼으로 간다
    await expect(postMenu(page)).toBeFocused();
  });

  test('메뉴로 적고, 카드의 메모를 눌러 고치고, 비우고 저장하면 사라진다', async ({ page }) => {
    const { bodies } = await mockPostMemo(page);

    await page.goto('/post');
    await openMemoFromMenu(page);
    // Enter는 저장이 아니라 줄바꿈이다
    await page.keyboard.insertText(MEMO);
    await page.keyboard.press('Enter');
    await page.keyboard.insertText('화요일은 쉬어요');
    await saveMemo(page);
    await expect(memoBox(page)).toContainText(MEMO_WITH_LINES);

    // 카드 전체를 덮은 제목 링크보다 위에 있어 상세로 넘어가지 않고 창이 열린다
    await memoBox(page).click();
    await expect(memoInput(page)).toHaveValue(MEMO_WITH_LINES);
    await expect(page).toHaveURL(/\/post$/);

    await memoInput(page).fill('');
    await saveMemo(page);
    await expect(memoDialog(page)).toBeHidden();
    await expect(memoBox(page)).toHaveCount(0);
    expect(bodies).toEqual([{ memo: MEMO_WITH_LINES }, { memo: '' }]);
  });

  test('고치던 글이 있으면 바깥을 눌러도 닫히지 않고, ESC로는 물은 뒤 저장하지 않고 닫힌다', async ({
    page,
  }) => {
    const { bodies } = await mockPostMemo(page);

    await page.goto('/post');
    await openMemoFromMenu(page);
    await memoInput(page).fill(MEMO);
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
    await page.mouse.click(5, 5);
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
    await expect(memoInput(page)).toHaveValue(MEMO);

    await page.keyboard.press('Escape');

    const closeConfirm = page.getByRole('alertdialog', {
      name: TEXTS.unsavedChanges.closeOverlay.title,
    });

    await expect(closeConfirm).toBeVisible();
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
    await closeConfirm
      .getByRole('button', { name: TEXTS.unsavedChanges.closeOverlay.confirm })
      .click();
    await expect(memoDialog(page)).toBeHidden();
    await expect(memoBox(page)).toHaveCount(0);

    // 다시 열면 새로 시작한다
    await openMemoFromMenu(page);
    await expect(memoInput(page)).toHaveValue('');
    expect(bodies).toEqual([]);
  });

  test('저장에 실패하면 창과 적은 글이 남아 다시 저장할 수 있다', async ({ page }) => {
    const { failNext } = await mockPostMemo(page);

    await page.goto('/post');
    await openMemoFromMenu(page);
    await memoInput(page).fill(MEMO);
    failNext();
    await saveMemo(page);

    await expect(page.getByText(TEXTS.messages.error.postMemoSaveFailed)).toBeVisible();
    await expect(memoInput(page)).toHaveValue(MEMO);

    await saveMemo(page);
    await expect(memoDialog(page)).toBeHidden();
    await expect(memoBox(page)).toContainText(MEMO);
  });
});

guestTest('로그인하지 않으면 카드에 메뉴가 없어 메모를 적을 수 없다', async ({ page }) => {
  await installCatchAll(page);
  await mockCategoryOptions(page);
  await mockPosts(page);
  await page.goto('/post');

  await expect(page.getByRole('link', { name: mockPost.title })).toBeVisible();
  await expect(postMenu(page)).toHaveCount(0);
});
