import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockPosts, mockPostDetail, mockDeletePost } from './mocks/post.mock';
import { mockComments } from './mocks/comment.mock';
import { isApiPath } from './mocks/route-match';
import { wrapResponse } from './mocks/wrap-response';
import { ENDPOINTS } from './mocks/endpoints';
import { mockPost, mockPostListResponse } from '@/mocks/fixtures/post.fixtures';
import { TEXTS } from '@/shared/config/texts';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';

const DETAIL_CHUNK_DELAY_MS = 300;

test.describe('게시글 삭제', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    // isOwner 판정(usePostCard.ts)에 필수 — account.id === mockPost.author.id라 소유자로 간주된다.
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await mockPosts(page);
    await mockPostDetail(page);
    // 댓글 자체는 이 스펙의 검증 대상이 아니다(like.spec.ts와 동일 패턴).
    await mockComments(page, []);
    // mockPostDetail(GET)과 pathname이 완전히 같으므로 반드시 그 다음에 등록한다(post.mock.ts 주석).
    await mockDeletePost(page);
  });

  test(
    '소유자가 상세에서 삭제하면 /post로 돌아오고, 재조회 없이 목록에서도 사라진다',
    { tag: '@critical' },
    async ({ page }) => {
      let postListRequestCount = 0;

      page.on('request', (req) => {
        if (new URL(req.url()).pathname === '/api/post') {
          postListRequestCount += 1;
        }
      });

      // 상세 페이지 청크(lazy)를 일부러 늦춰, 상세가 뜨기 전에 조작하는 회귀가 매번 드러나게 한다
      // (아래 대기를 빼고 직접 확인: 20/20 실패 — 목록 카드에서 연 삭제 확인창의 버튼이 전환 커밋
      // 뒤 끝내 눌리지 않는다). vite dev 서버의 모듈 경로라 파일을 옮기면 이 경로도 바꾼다.
      await page.route('**/src/pages/post/PostDetailPage.tsx*', async (route) => {
        await new Promise((resolve) => setTimeout(resolve, DETAIL_CHUNK_DELAY_MS));
        await route.continue();
      });

      await page.goto('/post');
      await page.getByRole('link', { name: mockPost.title }).click();
      await expect(page).toHaveURL(new RegExp(`/post/${mockPost.id}$`));
      // URL은 화면 전환보다 먼저 바뀐다 — RouterProvider의 v7_startTransition 아래에서 React가
      // lazy 상세 청크가 올 때까지 목록 화면을 그대로 두므로, 여기서 바로 ⋮를 누르면 목록 카드의
      // 메뉴가 열렸다가 목록째 사라진다("detached from DOM"). 직접 확인: 이 대기 없이 20회 중
      // 17회 실패했고 실패는 전부 목록 카드의 ⋮, 통과는 전부 상세 카드의 ⋮였다. 상세 GET은 매번
      // 1회였다(prefetch와 요청 공유 — 예전 주석의 "두 번째 GET이 Suspense를 재발동" 설명은 틀렸다).
      // 상세에만 있는 버튼으로 전환 커밋을 기다린다(docs/TESTING.md "자주 발생하는 문제" 13).
      await expect(page.getByRole('button', { name: TEXTS.post.detail.backToList })).toBeVisible();

      await page.getByRole('button', { name: TEXTS.ariaLabels.postMenu }).click();
      await page.getByRole('menuitem', { name: TEXTS.buttons.delete }).click();

      // usePostCard.ts의 e.preventDefault() 때문에 드롭다운이 자동으로 닫히지 않아, confirm이
      // 뜬 시점에 menuitem '삭제'가 아직 DOM에 남아있다(radix composeEventHandlers). role이
      // 달라(menuitem vs button) 충돌하지 않지만, 추론에 기대지 않고 alertdialog로 스코프한다.
      const confirmDialog = page.getByRole('alertdialog');

      await expect(confirmDialog).toBeVisible();
      // 모든 확인창은 열리자마자 취소 버튼에 포커스가 가 있어야 한다 - Enter를 눌러도
      // 삭제되지 않는다(docs/FE-ARCHITECTURE.md §10, docs/DECISIONS.md 2026-11-19).
      await expect(confirmDialog.getByRole('button', { name: TEXTS.buttons.cancel })).toBeFocused();

      // alert-dialog.tsx의 열린 직후 클릭 가드(DOUBLE_CLICK_GUARD_MS) — 클릭 자체를 삼키므로
      // waitForResponse 같은 관측 가능한 이벤트로 대체할 수 없다(bookmark.spec.ts 선례).
      await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);

      const deleted = page.waitForResponse(
        (res) =>
          /^\/api\/post\/[^/]+$/.test(new URL(res.url()).pathname) &&
          res.request().method() === 'DELETE'
      );

      await confirmDialog.getByRole('button', { name: TEXTS.buttons.delete }).click();
      await deleted;

      await expect(page).toHaveURL(/\/post$/);
      // "사라져야 한다"를 "나타나야 한다"로 뒤집는다 — 낙관적 제거로 content가 0개가 되어
      // 빈 상태 문구가 뜨는 것을 양성 단언한다(.not.toBeVisible()의 실측된 false negative 회피).
      await expect(page.getByText(TEXTS.messages.info.noPosts)).toBeVisible();
      // 상세에서 지우면 카드가 사라지는 장면 없이 피드로 옮겨 오므로 성공 토스트로 결과를 알린다
      // (texts-conventions "성공 토스트 표시 기준" 축 4).
      await expect(page.getByText(TEXTS.messages.success.postDeleted)).toBeVisible();
      // 목록이 재조회 없이(onSuccess가 post 목록을 invalidate하지 않음, bookmark-folder.keys.ts)
      // onMutate의 낙관적 patch만으로 비었음을 증명한다.
      expect(postListRequestCount).toBe(1);
    }
  );

  test('상세에서 삭제한 뒤 뒤로가기하면 삭제된 글을 캐시로 다시 그리지 않는다', async ({
    page,
  }) => {
    let detailGetCount = 0;

    page.on('request', (req) => {
      if (/^\/api\/post\/[^/]+$/.test(new URL(req.url()).pathname) && req.method() === 'GET') {
        detailGetCount += 1;
      }
    });

    await page.goto(`/post/${mockPost.id}`);
    await expect(page.getByRole('button', { name: TEXTS.post.detail.backToList })).toBeVisible();

    await page.getByRole('button', { name: TEXTS.ariaLabels.postMenu }).click();
    await page.getByRole('menuitem', { name: TEXTS.buttons.delete }).click();
    const confirmDialog = page.getByRole('alertdialog');

    await expect(confirmDialog).toBeVisible();
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);

    const deleted = page.waitForResponse(
      (res) =>
        /^\/api\/post\/[^/]+$/.test(new URL(res.url()).pathname) &&
        res.request().method() === 'DELETE'
    );

    await confirmDialog.getByRole('button', { name: TEXTS.buttons.delete }).click();
    await deleted;
    await expect(page).toHaveURL(/\/post$/);

    // 상세가 떠 있는 동안 detail 캐시를 지워도 재조회가 일어나지 않아야 한다 — 일어나면
    // 이동 직전에 404 안내 화면이 깜빡인다.
    const getsBeforeBack = detailGetCount;

    await expect(page.getByText(TEXTS.post.detail.notFound.title)).toHaveCount(0);

    // 서버에서 글이 지워진 상태를 재현한다(이후 상세 GET은 404). LIFO라 위 목들보다 먼저 탄다.
    await page.route(
      (url) => /^\/api\/post\/[^/]+$/.test(url.pathname),
      (route) =>
        route.request().method() === 'GET'
          ? route.fulfill({
              status: 404,
              json: {
                status: 404,
                code: 'POST_NOT_FOUND',
                message: '게시글을 찾을 수 없습니다.',
                timestamp: new Date().toISOString(),
              },
            })
          : route.fallback()
    );

    await page.goBack();

    // 캐시가 남아 있었다면 재조회 없이 삭제된 글이 그려졌다 — 지금은 다시 받아와 그 자리에서 404 안내를 띄운다.
    await expect(page.getByText(TEXTS.post.detail.notFound.title)).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`/post/${mockPost.id}$`));
    expect(detailGetCount).toBeGreaterThan(getsBeforeBack);
  });

  // 글을 지우면 거기 단 내 댓글도 서버에서 함께 지워진다 - 다시 받지 않으면 staleTime(3분) 동안 내 댓글에 남았다
  test('내 댓글에서 원글로 가 글을 지우면, 다시 연 내 댓글에 그 댓글이 없다', async ({ page }) => {
    const commentContent = '지울 글에 단 내 댓글';
    let isPostDeleted = false;

    page.on('request', (req) => {
      if (req.method() === 'DELETE') {
        isPostDeleted = true;
      }
    });
    await page.route(
      (url) => isApiPath(url, '/comment/my'),
      (route) =>
        route.fulfill({
          json: wrapResponse({
            content: isPostDeleted
              ? []
              : [
                  {
                    id: 'comment-uuid-1',
                    content: commentContent,
                    createdAt: '2025-01-01T00:00:00.000Z',
                    postId: mockPost.id,
                    postTitle: mockPost.title,
                  },
                ],
            nextCursor: null,
          }),
        })
    );

    await page.goto('/my/comments');
    await page.getByRole('link', { name: new RegExp(commentContent) }).click();
    await expect(page.getByRole('button', { name: TEXTS.buttons.back })).toBeVisible();

    await page.getByRole('button', { name: TEXTS.ariaLabels.postMenu }).click();
    await page.getByRole('menuitem', { name: TEXTS.buttons.delete }).click();
    const confirmDialog = page.getByRole('alertdialog');

    await expect(confirmDialog).toBeVisible();
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
    await confirmDialog.getByRole('button', { name: TEXTS.buttons.delete }).click();
    await expect(page).toHaveURL(/\/post$/);

    await page.getByRole('button', { name: TEXTS.ariaLabels.accountMenu }).click();
    await page.getByRole('menuitem', { name: TEXTS.buttons.myComments }).click();

    await expect(page).toHaveURL(/\/my\/comments$/);
    await expect(page.getByText(TEXTS.comment.myList.empty)).toBeVisible();
    await expect(page.getByText(commentContent)).toHaveCount(0);
  });

  test('이미 지워진 글이면(404) 상세에서 목록으로 옮겨 가고 정보 안내만 뜬다', async ({ page }) => {
    // LIFO라 beforeEach의 mockDeletePost보다 먼저 탄다
    await page.route(
      (url) => /^\/api\/post\/[^/]+$/.test(url.pathname),
      (route) =>
        route.request().method() === 'DELETE'
          ? route.fulfill({
              status: 404,
              json: {
                status: 404,
                code: 'POST_NOT_FOUND',
                message: '게시글을 찾을 수 없습니다.',
                timestamp: new Date().toISOString(),
              },
            })
          : route.fallback()
    );

    await page.goto(`/post/${mockPost.id}`);
    await expect(page.getByRole('button', { name: TEXTS.post.detail.backToList })).toBeVisible();

    await page.getByRole('button', { name: TEXTS.ariaLabels.postMenu }).click();
    await page.getByRole('menuitem', { name: TEXTS.buttons.delete }).click();
    const confirmDialog = page.getByRole('alertdialog');

    await expect(confirmDialog).toBeVisible();
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
    await confirmDialog.getByRole('button', { name: TEXTS.buttons.delete }).click();

    await expect(page).toHaveURL(/\/post$/);
    await expect(page.getByText(TEXTS.messages.info.postAlreadyDeleted)).toBeVisible();
    await expect(page.getByText(TEXTS.messages.success.postDeleted)).toHaveCount(0);
    await expect(page.getByText(TEXTS.messages.error.postDeleteFailed)).toHaveCount(0);
  });

  test('응답이 끊기면 한 번 더 보내고, 첫 요청이 지웠으면(404) 이미 삭제 안내만 뜬다', async ({
    page,
  }) => {
    let deleteCount = 0;

    // LIFO라 beforeEach의 mockDeletePost·mockPosts보다 먼저 탄다
    await page.route(
      (url) => /^\/api\/post\/[^/]+$/.test(url.pathname),
      (route) => {
        if (route.request().method() !== 'DELETE') {
          return route.fallback();
        }

        deleteCount += 1;

        return deleteCount === 1
          ? route.abort('failed')
          : route.fulfill({
              status: 404,
              json: {
                status: 404,
                code: 'POST_NOT_FOUND',
                message: '게시글을 찾을 수 없습니다.',
                timestamp: new Date().toISOString(),
              },
            });
      }
    );
    await page.route(
      (url) => isApiPath(url, ENDPOINTS.post.base),
      (route) =>
        deleteCount > 0
          ? route.fulfill({
              json: wrapResponse({ ...mockPostListResponse, content: [] }),
            })
          : route.fallback()
    );

    await page.goto('/post');
    await expect(page.getByRole('link', { name: mockPost.title })).toBeVisible();

    await page.getByRole('button', { name: TEXTS.ariaLabels.postMenu }).click();
    await page.getByRole('menuitem', { name: TEXTS.buttons.delete }).click();
    const confirmDialog = page.getByRole('alertdialog');

    await expect(confirmDialog).toBeVisible();
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
    await confirmDialog.getByRole('button', { name: TEXTS.buttons.delete }).click();

    await expect(page.getByText(TEXTS.messages.info.postAlreadyDeleted)).toBeVisible();
    await expect(page.getByText(TEXTS.messages.info.noPosts)).toBeVisible();
    await expect(page.getByText(TEXTS.messages.error.postDeleteFailed)).toHaveCount(0);
    await expect(page.getByText(TEXTS.messages.error.deleteOutcomeUnknown)).toHaveCount(0);
    expect(deleteCount).toBe(2);
  });

  test('두 번 다 응답이 없으면 카드를 되살리고 삭제됐는지 확인하지 못했다고 안내한다', async ({
    page,
  }) => {
    let deleteCount = 0;

    // LIFO라 beforeEach의 mockDeletePost보다 먼저 탄다
    await page.route(
      (url) => /^\/api\/post\/[^/]+$/.test(url.pathname),
      (route) => {
        if (route.request().method() !== 'DELETE') {
          return route.fallback();
        }

        deleteCount += 1;

        return route.abort('failed');
      }
    );

    await page.goto('/post');
    await expect(page.getByRole('link', { name: mockPost.title })).toBeVisible();

    await page.getByRole('button', { name: TEXTS.ariaLabels.postMenu }).click();
    await page.getByRole('menuitem', { name: TEXTS.buttons.delete }).click();
    const confirmDialog = page.getByRole('alertdialog');

    await expect(confirmDialog).toBeVisible();
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
    await confirmDialog.getByRole('button', { name: TEXTS.buttons.delete }).click();

    await expect(page.getByText(TEXTS.messages.error.deleteOutcomeUnknown)).toBeVisible();
    await expect(page.getByRole('link', { name: mockPost.title })).toBeVisible();
    await expect(page.getByText(TEXTS.messages.error.postDeleteFailed)).toHaveCount(0);
    expect(deleteCount).toBe(2);
  });
});
