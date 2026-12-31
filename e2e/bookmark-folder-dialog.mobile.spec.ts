import type { Locator, Page } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockPosts, mockPostDetail, mockPostsPaged } from './mocks/post.mock';
import { mockComments } from './mocks/comment.mock';
import { mockBookmarkFolders } from './mocks/bookmark-folder.mock';
import { ENDPOINTS } from './mocks/endpoints';
import { isApiPath } from './mocks/route-match';
import { wrapResponse } from './mocks/wrap-response';
import { mockPost, mockPostListResponse } from '@/mocks/fixtures/post.fixtures';
import { mockBookmarkFolder } from '@/mocks/fixtures/bookmark-folder.fixtures';
import { TEXTS } from '@/shared/config/texts';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';

// Pixel 5 에뮬레이션에서 북마크 폴더 창과 뒤로가기. 창은 모든 기기에서 같은 주소의 히스토리 칸으로 열린다
// (useBackClosableOverlay) - 열기·뒤로가기·화면에서 닫기의 공통 검사는 back-closable-overlay.mobile.spec.ts가
// 맡고, 여기는 이 창에만 있는 장면을 본다. 데스크톱은 bookmark-folder-dialog.spec.ts가 다룬다.
test.describe('모바일(터치) — 북마크 폴더 창과 뒤로가기', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await mockBookmarkFolders(page);
  });

  test('상세 화면에서 창을 연 채 뒤로가기를 누르면 창만 닫히고, 한 번 더 누르면 목록으로 간다', async ({
    page,
  }) => {
    // 2026-11-10 Android에서 보고된 장면 - 뒤로가기 한 번에 창을 건너뛰고 목록으로 갔다
    await mockPosts(page);
    await mockPostDetail(page);
    await mockComments(page, []);
    await page.goto('/post');
    await expect(page.getByRole('link', { name: mockPost.title })).toBeVisible();
    await page.goto(`/post/${mockPost.id}`);
    await expect(page.getByRole('heading', { name: mockPost.title })).toBeVisible();

    await page.getByRole('button', { name: TEXTS.ariaLabels.bookmarkSave }).click();
    const folderDialog = page.getByRole('dialog');

    await expect(folderDialog).toBeVisible();

    await page.goBack();
    await expect(folderDialog).not.toBeVisible();
    await expect(page).toHaveURL(new RegExp(`/post/${mockPost.id}$`));

    await page.goBack();
    await expect(page).toHaveURL(/\/post$/);
  });

  test('가로로 돌려 열 수가 바뀌고 카드가 다시 마운트돼도 폴더 창은 열린 채로 남는다', async ({
    page,
  }) => {
    // 행 키가 `${열 수}:${첫 카드 id}`라(useWindowGridVirtualizer.ts) 열 수가 바뀌면 카드가 다시 마운트된다.
    // 열림이 카드 안이 아니라 히스토리 칸에 있고 창은 RootLayout의 호스트가 그려서 유지된다
    await mockPostsPaged(page, { total: 6 });
    await page.goto('/post');
    const grid = page.locator('[style*="grid-template-columns"]').first();

    await expect(grid).toHaveAttribute('style', /repeat\(1,/);

    await page.getByRole('button', { name: TEXTS.ariaLabels.bookmarkSave }).first().click();
    const folderDialog = page.getByRole('dialog');

    await expect(folderDialog).toBeVisible();

    await page.setViewportSize({ width: 851, height: 393 });
    await expect(grid).toHaveAttribute('style', /repeat\(2,/);
    await expect(folderDialog).toBeVisible();

    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
    await folderDialog.getByRole('button', { name: TEXTS.ariaLabels.close }).click();
    await expect(folderDialog).not.toBeVisible();
  });

  test('새 폴더 입력 중 ESC는 입력만 접고, 한 번 더 누르면 창이 닫힌다', async ({ page }) => {
    await mockPosts(page);
    await page.goto('/post');

    await page.getByRole('button', { name: TEXTS.ariaLabels.bookmarkSave }).first().click();
    const folderDialog = page.getByRole('dialog');

    await expect(folderDialog).toBeVisible();

    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
    await folderDialog.getByRole('button', { name: TEXTS.bookmark.folder.create }).click();
    await folderDialog.getByPlaceholder(TEXTS.bookmark.folder.namePlaceholder).fill('읽을거리');
    await page.keyboard.press('Escape');

    await expect(folderDialog.getByPlaceholder(TEXTS.bookmark.folder.namePlaceholder)).toBeHidden();
    await expect(
      folderDialog.getByRole('button', { name: TEXTS.bookmark.folder.create })
    ).toBeVisible();
    await expect(folderDialog).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(folderDialog).not.toBeVisible();
    await expect(page).toHaveURL(/\/post$/);
  });

  test('새 폴더 이름을 쓰다 뒤로가기를 누르면 창이 닫히고 페이지는 그대로다', async ({ page }) => {
    // 입력만 접던 동작은 CloseWatcher 위에서만 됐다 - 히스토리 칸으로 다시 만들면 칸이 겹쳐 쌓여 없앴다
    // (docs/BACK-NAVIGATION.md). 데스크톱·iOS가 원래 이렇게 동작했다
    await mockPosts(page);
    await page.goto('/post');

    await page.getByRole('button', { name: TEXTS.ariaLabels.bookmarkSave }).first().click();
    const folderDialog = page.getByRole('dialog');

    await expect(folderDialog).toBeVisible();

    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
    await folderDialog.getByRole('button', { name: TEXTS.bookmark.folder.create }).click();
    await folderDialog.getByPlaceholder(TEXTS.bookmark.folder.namePlaceholder).fill('읽을거리');

    await page.goBack();

    await expect(folderDialog).not.toBeVisible();
    await expect(page).toHaveURL(/\/post$/);
    await expect(page.getByRole('link', { name: mockPost.title })).toBeVisible();
  });
});

// 성공 토스트는 화면 아래에 뜬다. 폴더를 고른 뒤 바로 창을 다시 열면 남아 있던 토스트가 폴더 줄을 덮어 눌리지 않았다
// (2026-12-31 사용자 제보, docs/BOOKMARK.md §5 "창이 열려 있는 동안의 토스트 자리")
test.describe('모바일(터치) — 북마크 폴더 창과 아래에 남은 토스트', () => {
  const FIRST_FOLDER = '폴더 1';
  // 고치기 전에 토스트가 덮던 줄
  const COVERED_FOLDER = '폴더 5';
  // 토스트가 사라지기를 기다렸다 누르면 고치기 전에도 통과한다 - 저장 토스트(4초)보다 짧게 둔다
  const CLICK_TIMEOUT_MS = 1000;

  test.use({ viewport: { width: 393, height: 727 } });

  /** 저장·제거가 다음 조회에 반영되는 글 하나와 폴더 여러 개 */
  async function mockPostWithFolders(page: Page, folderCount: number, initialFolderIds: string[]) {
    let folderIds = initialFolderIds;
    const folders = Array.from({ length: folderCount }, (_, i) => ({
      ...mockBookmarkFolder,
      id: `folder-${i + 1}`,
      name: `폴더 ${i + 1}`,
      sortOrder: i,
    }));
    const post = () => ({
      ...mockPost,
      userInteractions: {
        ...mockPost.userInteractions,
        isBookmarked: folderIds.length > 0,
        bookmarkFolderIds: folderIds,
      },
    });

    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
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
      (route) => route.fulfill({ json: wrapResponse({ folders, uncategorizedCount: 0 }) })
    );

    for (const { id } of folders) {
      await page.route(
        (url) => isApiPath(url, ENDPOINTS.bookmark.postFolder(mockPost.id, id)),
        (route) => {
          const others = folderIds.filter((folderId) => folderId !== id);

          folderIds = route.request().method() === 'DELETE' ? others : [...others, id];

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
  }

  function folderRow(page: Page, name: string) {
    return page.getByRole('dialog').getByRole('button', { name }).first();
  }

  async function openFolderDialog(page: Page, buttonName: string) {
    // 토스트가 북마크 버튼까지 덮는 배치에서도 창을 열 수 있게 키보드로 연다 - 여기서 보는 것은 창이 열린 뒤다
    await page.getByRole('button', { name: buttonName }).focus();
    await page.keyboard.press('Enter');
    await expect(folderRow(page, FIRST_FOLDER)).toBeVisible();
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
  }

  /** 첫 폴더를 눌러 창이 닫히고 토스트가 남은 상태를 만든다 */
  async function tapFirstFolder(page: Page, buttonName: string, message: string) {
    await openFolderDialog(page, buttonName);
    await folderRow(page, FIRST_FOLDER).click();

    const toast = page.locator('[data-sonner-toast]').filter({ hasText: message });

    await expect(toast).toBeVisible();
    await expect(page.getByRole('dialog')).toBeHidden();

    return toast;
  }

  async function edges(locator: Locator) {
    const box = await locator.boundingBox();

    if (!box) {
      throw new Error('element not found');
    }

    return { top: box.y, bottom: box.y + box.height };
  }

  async function expectToastAboveDialog(page: Page, toast: Locator) {
    const toastEdges = await edges(toast);
    const dialogEdges = await edges(page.getByRole('dialog'));

    expect(toastEdges.bottom).toBeLessThanOrEqual(dialogEdges.top);
    expect(toastEdges.top).toBeGreaterThanOrEqual(0);
  }

  test('저장한 뒤 창을 다시 열면 토스트가 창 위로 올라가, 남아 있는 동안에도 다른 폴더를 고를 수 있다', async ({
    page,
  }) => {
    await mockPostWithFolders(page, 8, []);
    await page.goto('/post');

    const toast = await tapFirstFolder(
      page,
      TEXTS.ariaLabels.bookmarkSave,
      TEXTS.messages.success.bookmarkSavedTo(FIRST_FOLDER)
    );

    await openFolderDialog(page, TEXTS.ariaLabels.bookmarkChange);
    await expectToastAboveDialog(page, toast);

    await folderRow(page, COVERED_FOLDER).click({ timeout: CLICK_TIMEOUT_MS });
    await expect(
      page.getByText(TEXTS.messages.success.bookmarkSavedTo(COVERED_FOLDER))
    ).toBeVisible();
  });

  test('되돌리기 토스트가 남아 있을 때 창을 다시 열어도 창과 겹치지 않고, 되돌리기가 눌린다', async ({
    page,
  }) => {
    await mockPostWithFolders(page, 8, ['folder-1']);
    await page.goto('/post');

    const toast = await tapFirstFolder(
      page,
      TEXTS.ariaLabels.bookmarkChange,
      TEXTS.messages.success.bookmarkRemovedFromFolder(FIRST_FOLDER)
    );

    await openFolderDialog(page, TEXTS.ariaLabels.bookmarkSave);
    await expectToastAboveDialog(page, toast);

    await toast
      .getByRole('button', { name: TEXTS.bookmark.folder.undoAction })
      .click({ timeout: CLICK_TIMEOUT_MS });
    await expect(toast).toBeHidden();
    await expect(page.getByRole('dialog')).toBeVisible();
  });

  test('댓글 바가 있는 상세에서도 창이 열린 동안만 올라가고, 닫으면 댓글 바 위로 돌아온다', async ({
    page,
  }) => {
    // 댓글 바는 토스트 자리를 :root 인라인 값으로 정한다 - 창이 그 값을 덮었다가 그대로 돌려줘야 한다
    await mockPostWithFolders(page, 8, ['folder-1']);
    await page.goto(`/post/${mockPost.id}`);

    const toast = await tapFirstFolder(
      page,
      TEXTS.ariaLabels.bookmarkChange,
      TEXTS.messages.success.bookmarkRemovedFromFolder(FIRST_FOLDER)
    );

    // 토스트 하나가 아니라 묶음의 자리를 본다 - 토스트가 나타나는 움직임에 흔들리지 않는다
    const toaster = page.locator('[data-sonner-toaster][data-y-position="bottom"]');
    const offsetBottom = () => toaster.evaluate((element) => getComputedStyle(element).bottom);
    const offsetAboveCommentBar = await offsetBottom();

    await openFolderDialog(page, TEXTS.ariaLabels.bookmarkSave);
    await expectToastAboveDialog(page, toast);

    await page
      .getByRole('dialog')
      .getByRole('button', { name: TEXTS.ariaLabels.close })
      .click({ timeout: CLICK_TIMEOUT_MS });
    await expect(page.getByRole('dialog')).toBeHidden();
    expect(await offsetBottom()).toBe(offsetAboveCommentBar);
  });

  test('폴더 이름을 검색하느라 키보드가 떠 있는 동안은 올라가지 않아 검색칸을 가리지 않는다', async ({
    page,
  }) => {
    // 키보드가 뜨면 창이 화면 위 16px만 남기고 커져 창 위에 자리가 없다. Playwright에는 화면 키보드가 없어 화면 높이를
    // 줄여 흉내 낸다. 검색칸은 폴더가 많을 때만 나온다
    await mockPostWithFolders(page, 14, ['folder-1']);
    await page.goto('/post');

    const toast = await tapFirstFolder(
      page,
      TEXTS.ariaLabels.bookmarkChange,
      TEXTS.messages.success.bookmarkRemovedFromFolder(FIRST_FOLDER)
    );

    await openFolderDialog(page, TEXTS.ariaLabels.bookmarkSave);

    const search = page.getByRole('textbox', { name: TEXTS.ariaLabels.folderNameSearch });

    await search.click({ timeout: CLICK_TIMEOUT_MS });
    await page.setViewportSize({ width: 393, height: 430 });

    await expect
      .poll(async () => (await edges(toast)).top - (await edges(search)).bottom)
      .toBeGreaterThanOrEqual(0);
  });
});
