import type { Locator, Page } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockBookmarkFolders } from './mocks/bookmark-folder.mock';
import { mockComments } from './mocks/comment.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockPosts, mockRecordPostView } from './mocks/post.mock';
import { isApiPath } from './mocks/route-match';
import { wrapResponse } from './mocks/wrap-response';
import type { Post } from '@/entities/post/model/post.schema';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { mockBookmarkFolder } from '@/mocks/fixtures/bookmark-folder.fixtures';
import { TEXTS } from '@/shared/config/texts';

const ORIGIN = 'https://www.react.dev';
const THUMBNAIL = `${ORIGIN}/thumb.svg`;
const PAGE_SIZE = 10;

const FULL_POST: Post = {
  ...mockPost,
  id: 'row-full',
  url: `${ORIGIN}/learn`,
  title: 'Row with every line that can show up in the list '.repeat(3).trim(),
  description: 'A long description that never fits on one line. '.repeat(5),
  ogImage: THUMBNAIL,
  memo: 'Read again before sharing',
  isPrivate: true,
  userInteractions: { isLiked: false, isBookmarked: true, bookmarkFolderIds: [] },
};
const PLAIN_POST: Post = {
  ...mockPost,
  id: 'row-plain',
  url: 'https://blog.example.com/a',
  title: 'Row plain',
  description: null,
  aiStatus: 'COMPLETED',
};
const HIDDEN_POST: Post = {
  ...PLAIN_POST,
  id: 'row-hidden',
  title: 'Row hidden',
  hiddenReason: 'SPAM',
};
const SEMANTIC_POST: Post = {
  ...PLAIN_POST,
  id: 'row-semantic',
  title: 'Row semantic',
  isSemanticMatch: true,
};
const LONG_SITE_POST: Post = {
  ...PLAIN_POST,
  id: 'row-long-site',
  title: 'RowWithoutSpaces'.repeat(12),
  url: `https://${'very-long-subdomain.'.repeat(6)}example.com/a`,
  isPrivate: true,
};
const POSTS = [FULL_POST, PLAIN_POST, HIDDEN_POST, SEMANTIC_POST, LONG_SITE_POST];

/** 폴더 글 목록을 커서로 나눠 주고, 받은 요청의 커서를 순서대로 담아 돌려준다 */
async function mockRowPosts(page: Page, posts: Post[]): Promise<(string | null)[]> {
  const cursors: (string | null)[] = [];

  await page.route(
    (url) => /^\/api\/bookmark\/folders\/[^/]+\/posts$/.test(url.pathname),
    (route) => {
      const cursor = new URL(route.request().url()).searchParams.get('cursor');
      const start = Number(cursor ?? 0);
      const end = start + PAGE_SIZE;

      cursors.push(cursor);

      return route.fulfill({
        json: wrapResponse({
          content: posts.slice(start, end),
          nextCursor: end < posts.length ? String(end) : null,
        }),
      });
    }
  );

  return cursors;
}

async function openBookmarks(page: Page) {
  await page.goto(`/bookmark?folder=${mockBookmarkFolder.id}`);
  await expect(page.locator('[data-index="0"]')).toBeVisible();
}

function row(page: Page, post: Post): Locator {
  return page.locator('[data-index]').filter({
    has: page.getByRole('heading', { name: post.title, exact: true }),
  });
}

// 줄을 덮은 제목 링크 위의 글자는 locator.click()이 거부하므로 실제 사용자처럼 좌표를 누른다
async function pressCenter(page: Page, target: Locator) {
  const box = (await target.boundingBox())!;

  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}

interface RowLayout {
  /** 메모까지 있는 줄의 높이 */
  fullHeight: number;
  /** 제목과 사이트만 있는 줄의 높이 */
  plainHeight: number;
  thumbnail: { width: number; height: number };
  buttonMin: number;
  /** 북마크와 ⋮가 놓이는 방향 */
  buttons: 'column' | 'row';
  showsDescription: boolean;
}

/** 폰과 컴퓨터에서 함께 보는 북마크 한 줄 목록(docs/BOOKMARK.md §5 "한 줄 목록") */
export function describePostRow(layout: RowLayout) {
  test.describe('북마크 한 줄 목록', () => {
    test.beforeEach(async ({ page }) => {
      await installCatchAll(page);
      await mockAuthRefresh(page);
      await mockAccountQuery(page);
      await mockCategoryOptions(page);
      await mockBookmarkFolders(page);
      await mockComments(page, []);
      await mockRecordPostView(page);

      for (const post of POSTS) {
        await page.route(
          (url) => isApiPath(url, `/post/${post.id}`),
          (route) => route.fulfill({ json: wrapResponse(post) })
        );
      }

      await page.route(`${ORIGIN}/**`, (route) =>
        route.request().url() === THUMBNAIL
          ? route.fulfill({
              contentType: 'image/svg+xml',
              body: '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540"/>',
            })
          : route.fulfill({ contentType: 'text/html', body: '<title>origin</title>' })
      );
    });

    test('줄 높이와 그림 크기, 버튼 방향', async ({ page }) => {
      await mockRowPosts(page, POSTS);
      await openBookmarks(page);

      const full = row(page, FULL_POST);

      expect((await full.boundingBox())!.height).toBe(layout.fullHeight);
      expect((await row(page, PLAIN_POST).boundingBox())!.height).toBe(layout.plainHeight);

      for (const [post, siteName] of [
        [FULL_POST, 'react.dev'],
        [PLAIN_POST, 'blog.example.com'],
      ] as const) {
        const { width, height } = (await row(page, post)
          .getByRole('link', { name: TEXTS.ariaLabels.openSiteInNewTab(siteName) })
          .boundingBox())!;

        expect({ width, height }).toEqual(layout.thumbnail);
      }

      const bookmark = (await full
        .getByRole('button', { name: TEXTS.ariaLabels.bookmarkChange })
        .boundingBox())!;
      const menu = (await full
        .getByRole('button', { name: TEXTS.ariaLabels.postMenu })
        .boundingBox())!;

      if (layout.buttons === 'column') {
        expect(menu.x).toBe(bookmark.x);
        expect(menu.y).toBeLessThan(bookmark.y);
      } else {
        expect(menu.y).toBe(bookmark.y);
        expect(menu.x).toBeGreaterThan(bookmark.x);
      }

      await expect(full.getByText(FULL_POST.description!.trim())).toBeVisible({
        visible: layout.showsDescription,
      });
    });

    test('버튼과 그림은 누르는 영역이 넉넉하고 제목 링크에 가려지지 않는다', async ({ page }) => {
      await mockRowPosts(page, POSTS);
      await openBookmarks(page);

      const targets = await row(page, FULL_POST).evaluate((element) => {
        const titleLink = element.querySelector('h2')!.closest('a');

        return Array.from(element.querySelectorAll('a, button'))
          .filter((target) => target !== titleLink)
          .map((target) => {
            const { left, top, width, height } = target.getBoundingClientRect();
            // 가운데와 네 귀퉁이 안쪽을 본다 - 옆 버튼과 겹친 곳도 드러난다. 둥근 버튼이라 귀퉁이 끝은 뺀다
            const points = [
              [0.5, 0.5],
              [0.2, 0.2],
              [0.8, 0.2],
              [0.2, 0.8],
              [0.8, 0.8],
            ] as const;

            return {
              name: target.getAttribute('aria-label'),
              size: Math.min(width, height),
              reachable: points.every(([x, y]) =>
                target.contains(document.elementFromPoint(left + width * x, top + height * y))
              ),
            };
          });
      });

      expect(targets).toHaveLength(3);

      for (const target of targets) {
        expect(target, JSON.stringify(target)).toMatchObject({ reachable: true });
        expect(target.size, target.name ?? '').toBeGreaterThanOrEqual(layout.buttonMin);
      }
    });

    for (const [name, find] of [
      ['제목', (full: Locator) => full.getByRole('heading')],
      ['메모', (full: Locator) => full.getByText(FULL_POST.memo!)],
      ['자물쇠', (full: Locator) => full.getByRole('img', { name: TEXTS.ariaLabels.postPrivate })],
      ['사이트 이름', (full: Locator) => full.getByText('react.dev', { exact: true })],
    ] as const) {
      test(`${name} 자리를 누르면 글 화면으로 간다`, async ({ page }) => {
        await mockRowPosts(page, POSTS);
        await openBookmarks(page);
        await pressCenter(page, find(row(page, FULL_POST)));

        await expect(page).toHaveURL(new RegExp(`/post/${FULL_POST.id}$`));
        await expect(page.getByRole('heading', { level: 1, name: FULL_POST.title })).toBeVisible();
        // 폰의 글 화면에는 돌아가기 버튼이 없다(PostDetailPage.tsx의 hidden md:inline-flex)
        await expect(page.getByRole('button', { name: TEXTS.buttons.back })).toHaveCount(
          layout.showsDescription ? 1 : 0
        );
      });
    }

    test('그림을 누르면 원래 사이트가 새 탭으로 열린다', async ({ page, context }) => {
      await context.route(`${ORIGIN}/**`, (route) =>
        route.fulfill({ contentType: 'text/html', body: '<title>origin</title>' })
      );
      await mockRowPosts(page, POSTS);
      await openBookmarks(page);

      const [opened] = await Promise.all([
        context.waitForEvent('page'),
        row(page, FULL_POST)
          .getByRole('link', { name: TEXTS.ariaLabels.openSiteInNewTab('react.dev') })
          .click(),
      ]);

      await expect(opened).toHaveURL(FULL_POST.url);
      await expect(page).toHaveURL(/\/bookmark/);
    });

    test('⋮에서 원본 링크를 복사하고 공유하면 메뉴가 닫힌다', async ({ page, context }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      // 휴대폰은 공유 창을 띄우는데 자동 브라우저가 닫지 못한다. 없는 것으로 두면 링크를 복사한다
      await page.addInitScript(() => {
        Object.defineProperty(navigator, 'share', { value: undefined });
      });
      await mockRowPosts(page, POSTS);
      await openBookmarks(page);

      const menuButton = row(page, FULL_POST).getByRole('button', {
        name: TEXTS.ariaLabels.postMenu,
      });
      const readClipboard = () => page.evaluate(() => navigator.clipboard.readText());

      await menuButton.click();
      await page.getByRole('menuitem', { name: TEXTS.post.card.copyOriginalLink }).click();
      await expect(page.getByRole('menu')).toHaveCount(0);
      await expect.poll(readClipboard).toBe(FULL_POST.url);

      await menuButton.click();
      await page.getByRole('menuitem', { name: TEXTS.post.card.share }).click();
      await expect(page.getByRole('menu')).toHaveCount(0);
      await expect.poll(readClipboard).toContain(`/post/${FULL_POST.id}`);
    });

    test('피드 카드의 ⋮에는 공유와 원본 링크 복사가 없다', async ({ page }) => {
      await mockPosts(page);
      await page.goto('/post');
      await page.getByRole('button', { name: TEXTS.ariaLabels.postMenu }).click();

      await expect(page.getByRole('menuitem', { name: TEXTS.post.card.edit })).toBeVisible();
      await expect(page.getByRole('menuitem', { name: TEXTS.post.card.share })).toHaveCount(0);
      await expect(
        page.getByRole('menuitem', { name: TEXTS.post.card.copyOriginalLink })
      ).toHaveCount(0);
    });

    test('숨긴 글과 의미로 찾은 글은 줄에서 알 수 있다', async ({ page }) => {
      await mockRowPosts(page, POSTS);
      await openBookmarks(page);

      await expect(row(page, HIDDEN_POST).getByText(TEXTS.hiddenContent.onlyMe)).toBeVisible();
      await expect(row(page, SEMANTIC_POST).getByText(TEXTS.post.card.semanticMatch)).toBeVisible();
      await expect(
        row(page, PLAIN_POST).getByRole('img', { name: TEXTS.ariaLabels.postPrivate })
      ).toHaveCount(0);
    });

    test('긴 제목과 긴 사이트 이름도 줄 밖으로 넘치지 않고 날짜와 자물쇠가 남는다', async ({
      page,
    }) => {
      const viewport = page.viewportSize()!;

      await page.setViewportSize({ width: Math.min(viewport.width, 320), height: viewport.height });
      await mockRowPosts(page, POSTS);
      await openBookmarks(page);

      const long = row(page, LONG_SITE_POST);
      const rowBox = (await long.boundingBox())!;
      const lock = (await long
        .getByRole('img', { name: TEXTS.ariaLabels.postPrivate })
        .boundingBox())!;
      const menu = (await long
        .getByRole('button', { name: TEXTS.ariaLabels.postMenu })
        .boundingBox())!;

      expect(lock.x).toBeGreaterThan(rowBox.x);
      expect(lock.x + lock.width).toBeLessThanOrEqual(menu.x);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth
        )
      ).toBeLessThanOrEqual(0);
    });

    test('끝까지 내리면 다음 글을 받고, 글 화면에서 돌아오면 보던 자리다', async ({ page }) => {
      const many = Array.from({ length: 35 }, (_, index) => ({
        ...PLAIN_POST,
        id: `row-${index}`,
        title: `Row number ${index}.`,
      }));
      const cursors = await mockRowPosts(page, many);

      await page.route(
        (url) => /^\/api\/post\/row-\d+$/.test(url.pathname),
        (route) => {
          const id = new URL(route.request().url()).pathname.split('/').pop();

          return route.fulfill({ json: wrapResponse(many.find((post) => post.id === id)) });
        }
      );
      await openBookmarks(page);

      const target = page.getByRole('heading', { name: many[30]!.title });

      await expect(async () => {
        await page.mouse.wheel(0, 600);
        await expect(target).toBeInViewport({ timeout: 200 });
      }).toPass();
      expect(cursors).toEqual([null, '10', '20', '30']);

      await page.waitForTimeout(300);

      const before = await page.evaluate(() => window.scrollY);

      await pressCenter(page, target);
      await expect(page).toHaveURL(/\/post\/row-30$/);
      await page.goBack();
      await expect(target).toBeInViewport();
      await expect
        .poll(async () => Math.abs((await page.evaluate(() => window.scrollY)) - before))
        .toBeLessThanOrEqual(1);
    });
  });
}
