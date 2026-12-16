import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockPostDetail, mockPostList, mockRecordPostView } from './mocks/post.mock';
import { mockComments } from './mocks/comment.mock';
import { mockBookmarkFolderList, mockBookmarkFolderPosts } from './mocks/bookmark-folder.mock';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { TEXTS } from '@/shared/config/texts';

const DETAIL_TITLE = TEXTS.post.detail.documentTitle(mockPost.title);
const BOOKMARK_TITLE = TEXTS.documentTitle.screen(TEXTS.bookmark.folder.pageTitle);

// 화면 이름은 RootLayout이, 글 제목은 상세가 쓰고 상세는 떠날 때 앞 제목으로 되돌린다. 둘이 서로 덮지 않는지는
// 실제로 오가야 보인다(단위 테스트: useScreenTitle.test.tsx, usePostDetail.test.tsx)
test('화면을 오갈 때마다 브라우저 탭 제목이 그 화면의 이름으로 바뀐다', async ({ page }) => {
  await installCatchAll(page);
  await mockAuthRefresh(page);
  await mockAccountQuery(page);
  await mockCategoryOptions(page);
  await mockPostList(page);
  await mockPostDetail(page);
  await mockRecordPostView(page);
  await mockComments(page, []);
  await mockBookmarkFolderList(page);
  await mockBookmarkFolderPosts(page);

  await page.goto('/post');
  await expect(page.getByRole('link', { name: mockPost.title })).toBeVisible();
  await expect(page).toHaveTitle(TEXTS.documentTitle.site);

  await page.getByRole('link', { name: mockPost.title }).click();
  await expect(page.getByRole('heading', { level: 1, name: mockPost.title })).toBeVisible();
  await expect(page).toHaveTitle(DETAIL_TITLE);

  await page
    .getByRole('navigation', { name: TEXTS.ariaLabels.sideMenu })
    .getByRole('link', { name: TEXTS.nav.bookmark })
    .click();
  await expect(
    page.getByRole('heading', { level: 1, name: TEXTS.bookmark.folder.all })
  ).toBeVisible();
  await expect(page).toHaveTitle(BOOKMARK_TITLE);

  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: mockPost.title })).toBeVisible();
  await expect(page).toHaveTitle(DETAIL_TITLE);

  await page.goBack();
  await expect(
    page.getByRole('heading', { level: 1, name: TEXTS.post.list.heading })
  ).toBeAttached();
  await expect(page).toHaveTitle(TEXTS.documentTitle.site);
});
