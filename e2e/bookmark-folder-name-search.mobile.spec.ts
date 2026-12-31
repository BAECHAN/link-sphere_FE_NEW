import type { Page } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import { folderRow } from './fixtures/bookmark-folder-row';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockComments } from './mocks/comment.mock';
import { mockPostDetail } from './mocks/post.mock';
import { mockBookmarkFolderPosts } from './mocks/bookmark-folder.mock';
import { ENDPOINTS } from './mocks/endpoints';
import { isApiPath } from './mocks/route-match';
import { wrapResponse } from './mocks/wrap-response';
import { mockBookmarkFolder } from '@/mocks/fixtures/bookmark-folder.fixtures';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { TEXTS } from '@/shared/config/texts';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';

const TARGET_NAME = '여행 계획';
// 두 칸 카드로 9줄 - 만든 폴더가 처음 화면 밖에 생긴다
const FOLDERS = [TARGET_NAME, ...Array.from({ length: 17 }, (_, index) => `폴더 ${index + 1}`)].map(
  (name, index) => ({ ...mockBookmarkFolder, id: `folder-${index}`, name, sortOrder: index })
);

const searchBox = (page: Page) =>
  page.getByRole('textbox', { name: TEXTS.ariaLabels.folderNameSearch });
const folderCard = (page: Page, name: string) => folderRow(page, name);
const pageTitle = (page: Page) =>
  page.getByRole('heading', { level: 1, name: TEXTS.bookmark.folder.pageTitle });

// docs/BOOKMARK.md §5 "폴더 이름 검색"
test.describe('폰 폴더 목록 — 폴더 이름 검색', () => {
  /** 폴더 목록 응답을 붙잡아 두는 약속 - 기본은 바로 응답한다 */
  let listGate: Promise<void> = Promise.resolve();

  test.beforeEach(async ({ page }) => {
    const folders = [...FOLDERS];

    listGate = Promise.resolve();
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockBookmarkFolderPosts(page);
    await page.route(
      (url) => isApiPath(url, ENDPOINTS.bookmark.folders),
      async (route) => {
        if (route.request().method() === 'POST') {
          const { name } = route.request().postDataJSON() as { name: string };
          const created = { ...mockBookmarkFolder, id: 'folder-created', name, sortOrder: 99 };

          folders.push(created);

          return route.fulfill({ status: 201, json: wrapResponse(created) });
        }

        await listGate;

        return route.fulfill({ json: wrapResponse({ folders, uncategorizedCount: 0 }) });
      }
    );
  });

  test('폴더에 들어갔다 ←로 돌아오면 검색어와 결과가 남는다', async ({ page }) => {
    await page.goto('/bookmark');
    await searchBox(page).fill('여행');
    await expect(folderCard(page, '폴더 1')).toHaveCount(0);

    await folderCard(page, TARGET_NAME).tap();
    await expect(page.getByRole('heading', { level: 1, name: TARGET_NAME })).toBeVisible();
    await page.getByRole('button', { name: TEXTS.ariaLabels.backToFolderList }).tap();

    await expect(searchBox(page)).toHaveValue('여행');
    await expect(folderCard(page, TARGET_NAME)).toBeVisible();
    await expect(folderCard(page, '폴더 1')).toHaveCount(0);
  });

  test('글 상세를 다녀오면 검색어 없이 전체 목록이 보인다', async ({ page }) => {
    await mockPostDetail(page);
    await mockComments(page);
    await page.goto('/bookmark');
    await searchBox(page).fill('여행');
    await folderCard(page, TARGET_NAME).tap();
    await page.getByRole('link', { name: mockPost.title }).first().tap();
    // 주소가 화면보다 먼저 바뀐다 - 상세가 그려져 북마크 화면이 내려간 다음에 돌아온다
    await expect(page.getByRole('heading', { level: 1, name: mockPost.title })).toBeVisible();
    await expect(page.getByRole('heading', { level: 1, name: TARGET_NAME })).toHaveCount(0);

    await page.goBack();
    await page.getByRole('button', { name: TEXTS.ariaLabels.backToFolderList }).tap();

    await expect(searchBox(page)).toHaveValue('');
    await expect(folderCard(page, TEXTS.bookmark.folder.all)).toBeVisible();
  });

  test('폴더 목록이 늦게 와 검색칸이 나타나도 아래 줄이 밀리지 않는다', async ({ page }) => {
    let openGate = () => {};

    listGate = new Promise((resolve) => {
      openGate = resolve;
    });
    await page.goto('/bookmark');
    await expect(pageTitle(page)).toBeVisible();
    const allRow = folderCard(page, TEXTS.bookmark.folder.all);
    const before = await allRow.boundingBox();

    await expect(searchBox(page)).toHaveCount(0);
    openGate();
    await expect(searchBox(page)).toBeVisible();

    expect((await allRow.boundingBox())?.y).toBe(before?.y);
  });

  test('검색하다 만들면 검색이 풀리고, 새 카드가 하단 탭에 가리지 않게 보인다', async ({
    page,
  }) => {
    await page.goto('/bookmark');
    await searchBox(page).fill('제주도');
    await expect(page.getByText(TEXTS.bookmark.folder.searchNoMatch('제주도'))).toBeVisible();

    await page.getByRole('button', { name: TEXTS.bookmark.folder.new }).tap();
    const dialog = page.getByRole('dialog');

    await expect(dialog.getByRole('textbox')).toHaveValue('제주도');
    // 열린 직후의 누르기는 관통 방지 가드가 삼킨다(완료 키로 내는 제출도 버튼 누르기로 온다)
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
    // 느린 기기에서는 창이 닫히며 라우터가 되돌리는 스크롤이 새 카드로 내려가는 스크롤보다 늦게 와 덮었다
    // (docs/BOOKMARK.md §10)
    const client = await page.context().newCDPSession(page);

    await client.send('Emulation.setCPUThrottlingRate', { rate: 6 });
    await dialog.getByRole('button', { name: TEXTS.bookmark.folder.createSubmit }).tap();

    await expect(dialog).toHaveCount(0);
    await expect(searchBox(page)).toHaveValue('');
    const createdCard = page.locator('[data-folder-id="folder-created"]');
    const tabBar = page.getByRole('navigation', { name: TEXTS.ariaLabels.bottomMenu });
    const readGap = async () => {
      const card = await createdCard.boundingBox();
      const bar = await tabBar.boundingBox();

      return card && bar ? bar.y - (card.y + card.height) : -1;
    };

    // 부드럽게 내려가는 동안 기다린다
    await expect.poll(readGap).toBeGreaterThanOrEqual(0);
    expect((await createdCard.boundingBox())?.y).toBeGreaterThanOrEqual(64);
  });

  test('폭 360px에서도 검색칸 안내 글자가 잘리지 않는다', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto('/bookmark');

    // 안내 글자는 잘려도 scrollWidth에 안 잡힌다 - 같은 글을 값으로 넣어 잰다
    await searchBox(page).fill(TEXTS.placeholders.folderNameSearch);
    const fits = await searchBox(page).evaluate((node) => node.scrollWidth <= node.clientWidth);

    expect(fits).toBe(true);
  });
});
