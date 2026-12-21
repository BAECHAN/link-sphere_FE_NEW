import type { Page } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockPosts } from './mocks/post.mock';
import {
  mockBookmarkFolders,
  mockAddBookmarkFolder,
  mockBookmarkFolderPosts,
} from './mocks/bookmark-folder.mock';
import { isApiPath } from './mocks/route-match';
import { wrapResponse } from './mocks/wrap-response';
import { ENDPOINTS } from './mocks/endpoints';
import { mockPost, mockPostListResponse } from '@/mocks/fixtures/post.fixtures';
import { mockBookmarkFolder } from '@/mocks/fixtures/bookmark-folder.fixtures';
import { TEXTS } from '@/shared/config/texts';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';

/**
 * useAddBookmarkFolderMutation은 onMutate에서 낙관적 패치를 하지만, 성공 후
 * handleBookmarkFolderChangeSuccess(bookmark-folder.keys.ts:120-125)가
 * postInvalidateQueries.list()도 함께 호출해 GET /post를 다시 부른다. beforeEach의
 * 정적 mockPosts/mockAddBookmarkFolder만 쓰면 이 재조회가 항상 isBookmarked:false인
 * 고정값을 돌려줘, 방금 낙관적으로 채워진 아이콘을 도로 되돌리는 것처럼 보인다
 * (2026-09-11 실측 — post-visibility.spec.ts의 setupPostRoutes와 같은 이유의 상태
 * 유지 mock이 필요하다). 여기서 등록한 라우트가 나중에 등록되어(LIFO) beforeEach의
 * 정적 mock보다 먼저 매칭된다.
 */
function setupStatefulBookmarkRoutes(page: Page) {
  const state = { isBookmarked: false, folderIds: [] as string[] };
  const currentPost = () => ({
    ...mockPost,
    userInteractions: {
      ...mockPost.userInteractions,
      isBookmarked: state.isBookmarked,
      bookmarkFolderIds: state.folderIds,
    },
  });

  return Promise.all([
    page.route(
      (url) => isApiPath(url, ENDPOINTS.post.base),
      (route) =>
        route.fulfill({ json: wrapResponse({ ...mockPostListResponse, content: [currentPost()] }) })
    ),
    page.route(
      (url) => isApiPath(url, ENDPOINTS.bookmark.postFolder(mockPost.id, mockBookmarkFolder.id)),
      (route) => {
        state.isBookmarked = true;
        state.folderIds = [mockBookmarkFolder.id];

        return route.fulfill({
          json: wrapResponse({
            postId: mockPost.id,
            isBookmarked: true,
            folderIds: state.folderIds,
          }),
        });
      }
    ),
  ]).then(() => state);
}

test.describe('로그인 상태 — 게시글을 북마크 폴더에 저장', () => {
  test.beforeEach(async ({ page }) => {
    // 캐치올을 가장 먼저 등록한다 — auth.fixture.ts가 아니라 여기서 mockAuthRefresh를
    // 등록하는 이유도 같다(LIFO 등록 순서를 이 파일이 직접 통제).
    await installCatchAll(page);
    await mockAuthRefresh(page);
    // Navbar가 로그인 상태에서 항상 GET /auth/account를 자동 호출한다(account.mock.ts
    // 참고) — 빠뜨리면 화면에 에러 토스트가 뜨는데 아래 assertion들은 이걸 못 잡는다.
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await mockPosts(page);
    await mockBookmarkFolders(page);
    await mockAddBookmarkFolder(page);
  });

  test(
    '북마크 버튼 클릭 → 폴더 선택 → 저장 후 모달이 닫히고 아이콘이 북마크 상태로 바뀐다',
    { tag: '@critical' },
    async ({ page }) => {
      await setupStatefulBookmarkRoutes(page);

      // 계정 조회(GET /auth/account)가 실제로 모킹 응답을 받았는지 확인한다. 캐치올에
      // 막히면(abort) 이 요청은 'response' 이벤트 없이 'requestfailed'로 끝나서 아래
      // waitForResponse가 타임아웃으로 실패한다 — 토스트가 뜬 뒤에야 사라지는 타이밍에
      // 기대는 .not.toBeVisible() 방식은 스냅샷 시점이 토스트보다 빨라 조용히 통과해버리는
      // 걸 실측해서(2026-09-10) 네트워크 응답 자체를 기다리는 방식으로 바꿨다.
      const accountResponse = page.waitForResponse((res) => res.url().includes('/auth/account'));

      await page.goto('/post');

      // has-session 플래그가 있어 AppShellLayout이 /auth/refresh 완료까지 스피너를
      // 띄운다(AppShellLayout.tsx:19-21) — refresh가 성공하면 accessToken이 zustand
      // 메모리에 세팅되고(auth.store.ts) 목록이 렌더된다.
      await expect(page.getByRole('link', { name: mockPost.title })).toBeVisible();

      await accountResponse;

      // 북마크 버튼(아직 미북마크 상태라 name은 '북마크 저장', BookmarkPostButton.tsx:45)
      await page.getByRole('button', { name: TEXTS.ariaLabels.bookmarkSave }).click();

      const folderDialog = page.getByRole('dialog');

      await expect(folderDialog).toBeVisible();

      // handleBookmarkFolderChangeSuccess가 postInvalidateQueries.list()도 호출해 목록을
      // 재조회한다 — 낙관적 업데이트가 그 재조회로 되돌아가지 않고 그대로 유지되는지
      // 확인하려면 이 재조회 응답 자체를 기다려야 한다(setupStatefulBookmarkRoutes 참고).
      const listRefetch = page.waitForResponse(
        (res) => new URL(res.url()).pathname === '/api/post' && res.status() === 200
      );

      // useOpenClickGuard(dialog.tsx의 DialogContent — 2026-09-29부터 모든 모달에 공통 적용)가
      // 모달이 뜬 직후 DOUBLE_CLICK_GUARD_MS 동안의 클릭을 더블클릭 관통으로 보고 무시한다 —
      // 이 가드는 클릭 자체를 삼키므로 waitForResponse 같은 관측 가능한 이벤트로 대체할 수
      // 없다(account-update.spec.ts:29의 "waitForTimeout 대신 waitForResponse" 원칙에 대한
      // 명시적 예외).
      await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);

      // 폴더 행 탭 = 즉시 저장(PostCardBookmarkFolderDialog.tsx) — 저장 성공 후 모달이 닫힌다
      await folderDialog.getByRole('button', { name: mockBookmarkFolder.name }).click();
      await expect(folderDialog).not.toBeVisible();

      await listRefetch;
      await expect(
        page.getByRole('button', { name: TEXTS.ariaLabels.bookmarkChange })
      ).toBeVisible();
    }
  );
});

test.describe('북마크 화면에서 링크 공유', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await mockBookmarkFolders(page);
    await mockBookmarkFolderPosts(page);
  });

  test('폴더 화면 머리의 [링크 공유]를 누르면 그 폴더가 북마크 칸에 골라진 등록 화면이 열리고, 새로고침해도 남는다', async ({
    page,
  }) => {
    await page.goto(`/bookmark?folder=${mockBookmarkFolder.id}`);
    // 폴더 화면 머리(h1이 있는 header) 안의 버튼 - 왼쪽 메뉴의 같은 이름 항목과 구분한다
    const folderHeader = page
      .locator('header')
      .filter({ has: page.getByRole('heading', { level: 1, name: mockBookmarkFolder.name }) });

    await folderHeader.getByRole('button', { name: TEXTS.bookmark.folder.submitLink }).click();

    await expect(page).toHaveURL(/\/post\/submit$/);
    // 북마크 칸 트리거가 폴더 이름을 보여 준다(usePostCreateBookmarkFolderField의 triggerText). 폼 안에서 찾는다 - 주소가
    // 바뀐 직후엔 북마크 화면 사이드바의 같은 이름 폴더 버튼이 아직 남아 있어 그쪽이 잡힌다
    const submitForm = page.locator('form');

    await expect(submitForm.getByRole('button', { name: mockBookmarkFolder.name })).toBeVisible();

    // 새로고침하면 폴더 목록 캐시가 비지만, 골라 둔 폴더가 있으면 목록을 받아 이름을 다시 찾는다
    await page.reload();
    await expect(submitForm.getByRole('button', { name: mockBookmarkFolder.name })).toBeVisible();
  });

  // 전체·미분류는 이름을 바꿀 수 없어 제목을 다르게 그린다. 그 제목이 남는 폭을 차지하지 않아 버튼이 줄 가운데로 떴다(#719)
  for (const { title, path } of [
    { title: TEXTS.bookmark.folder.all, path: '/bookmark' },
    { title: TEXTS.bookmark.folder.uncategorized, path: '/bookmark?folder=uncategorized' },
    { title: mockBookmarkFolder.name, path: `/bookmark?folder=${mockBookmarkFolder.id}` },
  ]) {
    test(`"${title}" 화면에서 [링크 공유]는 정렬 칸 바로 왼쪽에 붙어 있다`, async ({ page }) => {
      await page.goto(path);
      const header = page.locator('main header');
      const submitButton = header.getByRole('button', { name: TEXTS.bookmark.folder.submitLink });
      const sortSelect = header.getByRole('combobox', {
        name: TEXTS.ariaLabels.bookmarkSortSelect,
      });

      await expect(header.getByRole('heading', { level: 1, name: title })).toBeVisible();
      await expect(submitButton).toBeVisible();
      await expect(sortSelect).toBeVisible();

      const submitBox = await submitButton.boundingBox();
      const sortBox = await sortSelect.boundingBox();

      // 16px는 머리 줄의 간격(gap-4)
      expect(sortBox!.x - (submitBox!.x + submitBox!.width)).toBeCloseTo(16, 0);
    });
  }
});
