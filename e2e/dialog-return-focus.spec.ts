import type { Locator, Page } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockPostList, mockPostDetail } from './mocks/post.mock';
import { mockComments } from './mocks/comment.mock';
import { mockBookmarkFolderList } from './mocks/bookmark-folder.mock';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { mockComment } from '@/mocks/fixtures/comment.fixtures';
import { TEXTS } from '@/shared/config/texts';

// 창을 닫으면 초점이 열기 직전에 있던 곳으로 돌아가는지 본다. 이 앱의 창은 모두 트리거 부품 없이 열려, 예전에는 닫는
// 순간 초점이 사라지고 다음 Tab이 화면 맨 앞부터 시작했다. 닫힘 애니메이션, 메뉴가 닫히며 움직이는 초점, 주소 기록으로
// 여닫는 창은 jsdom에 없어 브라우저에서 본다. 조건별 시험은 패키지의 useReturnFocus.test.tsx에 있다.

const IMAGES = ['https://example.com/one.png', 'https://example.com/two.png'];

async function openDetail(page: Page) {
  // 뒤로가기를 막는 확인창은 앱 안에서 이동해 들어온 화면에서만 뜬다(unsaved-changes.spec.ts의 openDirtyDetail)
  await page.goto('/post');
  await page.getByRole('link', { name: mockPost.title }).click();
  await expect(page.getByRole('button', { name: TEXTS.post.detail.backToList })).toBeVisible();
}

async function openWithKeyboard(page: Page, opener: Locator) {
  await opener.focus();
  await page.keyboard.press('Enter');
}

// 창이 보여도 아직 ESC를 받지 못할 수 있어 받을 준비가 된 뒤 누른다(이유는 auth-tab-sync.spec.ts의 closeWithEscape)
async function closeWithEscape(page: Page, dialog: Locator) {
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAttribute('style', /pointer-events: auto/);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
}

test.describe('창을 닫은 뒤의 초점 — 로그인 상태', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await mockPostList(page);
    await mockPostDetail(page);
    await mockBookmarkFolderList(page);
    await mockComments(page, [{ ...mockComment, content: `comment ${IMAGES.join(' ')}` }]);
    await page.route('https://example.com/*.png', (route) =>
      route.fulfill({
        contentType: 'image/svg+xml',
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"/>',
      })
    );
  });

  test('확인창: 버튼으로 열었으면 그 버튼으로 돌아간다', async ({ page }) => {
    await openDetail(page);
    await page.getByPlaceholder(TEXTS.comment.form.commentPlaceholder).fill('작성 중인 댓글');
    const opener = page.getByRole('button', { name: TEXTS.post.detail.backToList });

    await openWithKeyboard(page, opener);
    await closeWithEscape(
      page,
      page.getByRole('alertdialog', { name: TEXTS.unsavedChanges.title })
    );

    await expect(opener).toBeFocused();
  });

  test('확인창: 글을 쓰다 뒤로가기로 떴으면 쓰던 칸으로 돌아가 바로 이어 쓴다', async ({
    page,
  }) => {
    await openDetail(page);
    const textarea = page.getByPlaceholder(TEXTS.comment.form.commentPlaceholder);

    await textarea.click();
    await page.keyboard.type('before');

    await page.goBack();
    await closeWithEscape(
      page,
      page.getByRole('alertdialog', { name: TEXTS.unsavedChanges.title })
    );
    await expect(textarea).toBeFocused();
    await page.keyboard.type(' after');

    await expect(textarea).toHaveValue('before after');
  });

  test('확인창: 더보기 메뉴의 항목으로 열었으면 더보기 버튼으로 돌아간다', async ({ page }) => {
    await openDetail(page);
    const menuButton = page.getByRole('button', { name: TEXTS.ariaLabels.commentMenu });

    await openWithKeyboard(page, menuButton);
    const deleteItem = page.getByRole('menuitem', { name: TEXTS.buttons.delete });

    await expect(deleteItem).toBeVisible();
    await openWithKeyboard(page, deleteItem);
    await closeWithEscape(page, page.getByRole('alertdialog'));

    await expect(menuButton).toBeFocused();
  });

  test('폴더 고르기: 북마크 버튼으로 돌아간다', async ({ page }) => {
    await openDetail(page);
    const opener = page.getByRole('button', { name: TEXTS.ariaLabels.bookmarkSave });

    await openWithKeyboard(page, opener);
    await closeWithEscape(page, page.getByRole('dialog'));

    await expect(opener).toBeFocused();
  });

  test('이미지 크게 보기: 끝에 닿으면 반대쪽 버튼으로, 닫으면 누른 이미지로 간다', async ({
    page,
  }) => {
    await openDetail(page);
    const opener = page.getByRole('button', { name: TEXTS.ariaLabels.imageZoomAt(1) });

    await openWithKeyboard(page, opener);
    const viewer = page.getByRole('dialog');
    const next = viewer.getByRole('button', { name: TEXTS.ariaLabels.imageViewerNext });
    const prev = viewer.getByRole('button', { name: TEXTS.ariaLabels.imageViewerPrev });

    await expect(next).toBeFocused();

    // 열린 직후의 클릭은 무시되므로(dialog.tsx) 넘어갈 때까지 다시 누른다
    await expect(async () => {
      await page.keyboard.press('Enter');
      await expect(next).toBeDisabled({ timeout: 100 });
    }).toPass();

    await expect(prev).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(prev).toBeDisabled();
    await expect(next).toBeFocused();

    await closeWithEscape(page, viewer);
    await expect(opener).toBeFocused();
  });
});
