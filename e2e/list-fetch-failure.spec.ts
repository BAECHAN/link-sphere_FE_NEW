import type { Page } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockBookmarkFolders } from './mocks/bookmark-folder.mock';
import { mockComments } from './mocks/comment.mock';
import { mockPostDetail, mockPosts } from './mocks/post.mock';
import { isApiPath } from './mocks/route-match';
import { wrapResponse } from './mocks/wrap-response';
import { ENDPOINTS } from './mocks/endpoints';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { mockComment } from '@/mocks/fixtures/comment.fixtures';
import { POST_PAGE_SIZE } from '@/entities/post/config/post.const';
import { TEXTS } from '@/shared/config/texts';

// 목록 조회가 실패했을 때 화면에 실패 흔적이 남는지(#491 1·2번).

test.describe('목록 조회 실패', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await mockBookmarkFolders(page);
  });

  test('피드 다음 페이지가 429로 실패하면 같은 요청을 다시 보내지 않고, 다시 시도로 받는다', async ({
    page,
  }) => {
    const nextPageRequests: number[] = [];
    let nextPageFails = true;

    await page.route(
      (url) => isApiPath(url, ENDPOINTS.post.base),
      (route) => {
        const pageParam = new URL(route.request().url()).searchParams.get('cursor') ? 1 : 0;

        if (pageParam > 0) {
          nextPageRequests.push(pageParam);
        }

        if (pageParam > 0 && nextPageFails) {
          return route.fulfill({
            status: 429,
            json: { status: 429, message: 'too many requests', data: null, timestamp: '' },
          });
        }

        return route.fulfill({
          json: wrapResponse({
            content: Array.from({ length: POST_PAGE_SIZE }, (_, offset) => {
              const index = pageParam * POST_PAGE_SIZE + offset;

              return { ...mockPost, id: `e2e-post-${index}`, title: `E2E Post ${index}` };
            }),
            nextCursor: pageParam >= 1 ? null : 'cursor-1',
          }),
        });
      }
    );

    await page.goto('/post');
    await expect(page.getByRole('link', { name: 'E2E Post 0', exact: true })).toBeVisible();

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect.poll(() => nextPageRequests.length).toBeGreaterThanOrEqual(1);
    // 실패 뒤에도 끝에 머물러 있는 동안 다시 보내는지 본다
    await page.waitForTimeout(3000);

    expect(nextPageRequests).toHaveLength(1);
    await expect(page.getByText(TEXTS.messages.error.loadMoreFailed)).toBeVisible();

    nextPageFails = false;
    await page.getByRole('button', { name: TEXTS.buttons.retry }).click();

    await expect(
      page.getByRole('link', { name: `E2E Post ${POST_PAGE_SIZE}`, exact: true })
    ).toBeAttached();
    expect(nextPageRequests).toHaveLength(2);
    await expect(page.getByText(TEXTS.messages.error.loadMoreFailed)).toHaveCount(0);
  });

  test('북마크 폴더 글 조회가 실패하면 빈 목록 대신 오류 문구를 보여준다', async ({ page }) => {
    await page.route(
      (url) => /^\/api\/bookmark\/folders\/[^/]+\/posts$/.test(url.pathname),
      (route) =>
        route.fulfill({
          status: 500,
          json: { status: 500, message: 'server error', data: null, timestamp: '' },
        })
    );

    await page.goto('/bookmark');

    await expect(page.getByText(TEXTS.messages.error.fetchPosts)).toBeVisible();
    await expect(page.getByText(TEXTS.bookmark.empty.all)).toHaveCount(0);
  });
});

// 첫 조회가 실패한 화면이 누르지 않아도 다시 연결하는지(docs/POST.md "스스로 다시 연결하기"). 기다리는 시간은 가짜
// 시계로 넘긴다
test.describe('첫 조회 실패 뒤 스스로 다시 연결', () => {
  // 시간표 5·15·30초에 무작위로 더하는 최대 20%까지 모두 지나는 시간
  const ALL_AUTO_RETRIES_MS = 61_000;

  /** matcher에 맞는 요청을 recover()를 부를 때까지 500으로 끝낸다 */
  async function failUntilRecovered(page: Page, matcher: (url: URL) => boolean) {
    const state = { failing: true, requests: 0 };

    await page.route(matcher, (route) => {
      state.requests += 1;

      return state.failing
        ? route.fulfill({
            status: 500,
            json: { status: 500, message: 'server error', data: null, timestamp: '' },
          })
        : route.fallback();
    });

    return {
      state,
      recover: () => {
        state.failing = false;
      },
    };
  }

  /** 응답이 오가도록 1초씩 끊어 시계를 넘긴다 - 한 번에 넘기면 실패 응답이 온 뒤에야 걸리는 다음 타이머를 지나친다 */
  async function passTime(page: Page, ms: number) {
    for (let elapsed = 0; elapsed < ms; elapsed += 1000) {
      await page.clock.runFor(1000);
      await page.evaluate(() => fetch('/favicon.ico').catch(() => {}));
    }
  }

  test.beforeEach(async ({ page }) => {
    await page.clock.install();
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await mockPosts(page);
    await mockPostDetail(page);
    await mockComments(page);
    await mockBookmarkFolders(page);
  });

  test('피드: 서버가 살아나면 누르지 않아도 목록이 열린다', async ({ page }) => {
    const list = await failUntilRecovered(page, (url) => isApiPath(url, ENDPOINTS.post.base));

    await page.goto('/post');
    await passTime(page, 2000);
    await expect(page.getByText(TEXTS.messages.error.fetchPosts)).toBeVisible();
    await expect(page.getByText(TEXTS.messages.info.reconnecting)).toBeVisible();

    list.recover();
    await passTime(page, 7000);

    await expect(page.getByRole('link', { name: mockPost.title })).toBeVisible();
    await expect(page.getByText(TEXTS.messages.error.fetchPosts)).toHaveCount(0);
  });

  test('댓글: 글은 그대로 두고 댓글만 누르지 않아도 열린다', async ({ page }) => {
    const comments = await failUntilRecovered(page, (url) =>
      /^\/api\/post\/[^/]+\/comment$/.test(url.pathname)
    );

    await page.goto(`/post/${mockPost.id}`);
    await passTime(page, 2000);
    await expect(page.getByText(TEXTS.comment.list.loadError)).toBeVisible();
    await expect(page.getByRole('heading', { level: 1, name: mockPost.title })).toBeVisible();

    comments.recover();
    await passTime(page, 7000);

    await expect(page.getByText(mockComment.content)).toBeVisible();
    await expect(page.getByText(TEXTS.comment.list.loadError)).toHaveCount(0);
  });

  test('계속 실패하면 세 번 더 보내고 멈추고, 버튼으로 받는다', async ({ page }) => {
    const list = await failUntilRecovered(page, (url) => isApiPath(url, ENDPOINTS.post.base));

    await page.goto('/post');
    await passTime(page, 2000);
    await expect(page.getByText(TEXTS.messages.info.reconnecting)).toBeVisible();
    const requestsBeforeRecovery = list.state.requests;

    await passTime(page, ALL_AUTO_RETRIES_MS);
    await expect(page.getByText(TEXTS.messages.error.retryLater)).toBeVisible();
    expect(list.state.requests).toBe(requestsBeforeRecovery + 3);

    await passTime(page, ALL_AUTO_RETRIES_MS);
    expect(list.state.requests).toBe(requestsBeforeRecovery + 3);

    list.recover();
    await page.getByRole('button', { name: TEXTS.buttons.retry }).click();
    await passTime(page, 1000);

    await expect(page.getByRole('link', { name: mockPost.title })).toBeVisible();
  });
});
