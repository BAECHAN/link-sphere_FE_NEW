import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockBookmarkFolders, mockBookmarkFolderPosts } from './mocks/bookmark-folder.mock';
import { wrapResponse } from './mocks/wrap-response';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { TEXTS } from '@/shared/config/texts';
import { describePostRow } from './post-row.cases';

// 북마크 한 줄 목록(2026-12-31 사용자 결정, docs/plans/2026-12-31-bookmark-row-list.md). 크기와 겹침은 jsdom이 계산하지 못한다.
describePostRow({
  fullHeight: 105,
  plainHeight: 88,
  thumbnail: { width: 112, height: 63 },
  buttonMin: 36,
  buttons: 'row',
  showsDescription: true,
});

test('넓은 화면에서도 한 열이다', async ({ page }) => {
  await installCatchAll(page);
  await mockAuthRefresh(page);
  await mockAccountQuery(page);
  await mockBookmarkFolders(page);
  await mockBookmarkFolderPosts(page);
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto('/bookmark');

  const search = page.getByPlaceholder(TEXTS.placeholders.bookmarkSearch);
  const row = page.locator('[data-index="0"]');

  await expect(row.getByRole('heading', { name: mockPost.title })).toBeVisible();
  // 검색칸은 글 목록이 쓰는 폭을 다 쓴다
  expect((await row.locator('> div > div').boundingBox())!.width).toBe(
    (await search.locator('xpath=ancestor::form[1]').boundingBox())!.width
  );
});

// 폴더 목록이 옆자리를 차지해 글 목록이 576px보다 좁아지는 폭(태블릿 세로, 작은 노트북)
for (const width of [768, 800, 1024]) {
  test(`${width}px에서는 설명을 빼고 제목을 두 줄까지 보여준다`, async ({ page }) => {
    const title = 'Narrow list title that needs more than one line to be read';

    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockBookmarkFolders(page);
    await page.route(
      (url) => /^\/api\/bookmark\/folders\/[^/]+\/posts$/.test(url.pathname),
      (route) =>
        route.fulfill({
          json: wrapResponse({ content: [{ ...mockPost, title }], nextCursor: null }),
        })
    );
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/bookmark');

    const heading = page.getByRole('heading', { name: title });

    await expect(heading).toBeVisible();
    // text-card-title의 줄 높이 22px 두 줄
    expect((await heading.boundingBox())!.height).toBe(44);
    await expect(page.getByText(mockPost.description!)).toBeHidden();
  });
}
