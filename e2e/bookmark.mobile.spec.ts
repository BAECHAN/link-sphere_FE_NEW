import { test, expect } from './fixtures/auth.fixture';
import { folderRow } from './fixtures/bookmark-folder-row';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockBookmarkFolders, mockBookmarkFolderPosts } from './mocks/bookmark-folder.mock';
import { mockBookmarkFolder } from '@/mocks/fixtures/bookmark-folder.fixtures';
import { TEXTS } from '@/shared/config/texts';

// BookmarkPage.tsx의 모바일 분기(MobileBookmarkFolderList drill-down)는 데스크톱 뷰포트에서
// 전혀 렌더되지 않는 화면이라 mobile-chrome 프로젝트(playwright.config.ts)에서만 돈다.
test.describe('모바일 — 북마크 폴더 drill-down', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockBookmarkFolders(page);
    await mockBookmarkFolderPosts(page);
  });

  test('모바일에서 /bookmark에 들어가면 폴더 목록이 먼저 뜨고, 폴더를 고르면 그 폴더의 글 목록으로 전환된다', async ({
    page,
  }) => {
    await page.goto('/bookmark');

    // ?folder가 없으면 MobileBookmarkFolderList(폴더 목록) 모드 — 데스크톱 BookmarkFolderSidebar와 달리
    // 페이지 제목이 "북마크"(pageTitle)다.
    await expect(
      page.getByRole('heading', { level: 1, name: TEXTS.bookmark.folder.pageTitle })
    ).toBeVisible();
    await expect(folderRow(page, mockBookmarkFolder.name)).toBeVisible();

    const folderPostsRequest = page.waitForRequest(
      (req) =>
        new URL(req.url()).pathname === `/api/bookmark/folders/${mockBookmarkFolder.id}/posts`
    );

    await folderRow(page, mockBookmarkFolder.name).click();
    await folderPostsRequest;

    await expect(page).toHaveURL(new RegExp(`folder=${mockBookmarkFolder.id}`));
    // 게시글 모드로 전환되면 h1이 폴더명으로 바뀐다(BookmarkPage.tsx의 currentFolderName).
    await expect(
      page.getByRole('heading', { level: 1, name: mockBookmarkFolder.name })
    ).toBeVisible();
  });

  test('폴더 목록으로 돌아가는 뒤로가기가 폴더 선택만 취소하고 페이지를 벗어나지 않는다', async ({
    page,
  }) => {
    await page.goto('/bookmark');
    await folderRow(page, mockBookmarkFolder.name).click();
    await expect(page).toHaveURL(new RegExp(`folder=${mockBookmarkFolder.id}`));

    // setFolderKey가 PUSH(replace:false)라 브라우저 뒤로가기 한 번으로 폴더 선택 이전
    // 상태(엔트리)로 돌아간다 — 페이지 자체(/bookmark)를 벗어나지는 않는다.
    await page.goBack();

    await expect(page).toHaveURL(/\/bookmark$/);
    await expect(
      page.getByRole('heading', { level: 1, name: TEXTS.bookmark.folder.pageTitle })
    ).toBeVisible();
  });

  test('폴더 안에서 검색한 뒤 다른 폴더를 열면 검색이 풀리고, 뒤로가기로 돌아가면 검색이 남아 있다', async ({
    page,
  }) => {
    const folderPath = `/bookmark?folder=${mockBookmarkFolder.id}&q=react`;

    await page.goto(folderPath);
    await page.getByRole('button', { name: TEXTS.ariaLabels.backToFolderList }).tap();
    await expect(
      page.getByRole('heading', { level: 1, name: TEXTS.bookmark.folder.pageTitle })
    ).toBeVisible();

    const nextFolderRequest = page.waitForRequest(
      (req) => new URL(req.url()).pathname === '/api/bookmark/folders/uncategorized/posts'
    );

    await page.getByRole('button', { name: TEXTS.bookmark.folder.uncategorized }).tap();

    expect(new URL((await nextFolderRequest).url()).searchParams.get('search')).toBeNull();
    await expect(page).toHaveURL(/\/bookmark\?folder=uncategorized$/);

    await page.goBack();
    await page.goBack();
    await expect(page).toHaveURL(folderPath);
  });
});

test.describe('모바일 — 북마크 화면에서 링크 공유', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await mockBookmarkFolders(page);
    await mockBookmarkFolderPosts(page);
  });

  test('폴더 화면 머리의 ＋ 아이콘을 누르면 그 폴더가 북마크 칸에 골라진 등록 화면이 열린다', async ({
    page,
  }) => {
    await page.goto(`/bookmark?folder=${mockBookmarkFolder.id}`);
    await expect(
      page.getByRole('heading', { level: 1, name: mockBookmarkFolder.name })
    ).toBeVisible();

    await page.getByRole('button', { name: TEXTS.bookmark.folder.submitLink }).click();

    await expect(page).toHaveURL(/\/post\/submit$/);
    await expect(
      page.locator('form').getByRole('button', { name: mockBookmarkFolder.name })
    ).toBeVisible();
  });
});
