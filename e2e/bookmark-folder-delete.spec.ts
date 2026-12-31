import { test, expect } from './fixtures/auth.fixture';
import { folderRow } from './fixtures/bookmark-folder-row';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockBookmarkFolderPosts } from './mocks/bookmark-folder.mock';
import { isApiPath } from './mocks/route-match';
import { wrapResponse } from './mocks/wrap-response';
import { ENDPOINTS } from './mocks/endpoints';
import {
  mockBookmarkFolder,
  mockBookmarkFolderListResponse,
} from '@/mocks/fixtures/bookmark-folder.fixtures';
import { TEXTS } from '@/shared/config/texts';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';

test.describe('북마크 폴더 삭제', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    // /bookmark는 mockCategoryOptions/mockPosts를 부르지 않는다(Post 페이지 전용).
    await mockBookmarkFolderPosts(page);

    let deleted = false;

    await page.route(
      (url) => isApiPath(url, ENDPOINTS.bookmark.folders),
      (route) =>
        route.fulfill({
          json: wrapResponse(
            deleted ? { folders: [], uncategorizedCount: 1 } : mockBookmarkFolderListResponse
          ),
        })
    );
    // 폴더 이름변경(PATCH /bookmark/folders/{folderId})과 정규식이 겹치므로 method 가드를 둔다 —
    // 이 스펙에선 안 쓰지만 미래에 조용히 잘못 매칭되지 않게.
    await page.route(
      (url) => /^\/api\/bookmark\/folders\/[^/]+$/.test(url.pathname),
      async (route) => {
        if (route.request().method() !== 'DELETE') {
          return route.fallback();
        }

        // 삭제가 in-flight인 동안 URL을 관측해야 onBeforeDelete를 증명할 수 있다.
        await new Promise((resolve) => setTimeout(resolve, 800));
        deleted = true;

        return route.fulfill({ status: 204 });
      }
    );
  });

  test('선택 중인 폴더를 삭제하면 DELETE 이전에 전체로 옮겨 가고, 죽은 폴더는 재조회되지 않는다', async ({
    page,
  }) => {
    await page.goto('/bookmark');
    await expect(
      page.getByRole('heading', { level: 1, name: TEXTS.bookmark.folder.all })
    ).toBeVisible();

    // 선택 상태를 먼저 만든다 — useBookmarkFolderSidebar.ts의 onBeforeDelete는 selected일 때만
    // 동작한다. 이 클릭 없이는 검증 대상 분기를 안 타고도 테스트가 통과해버린다.
    await folderRow(page, mockBookmarkFolder.name).click();
    await expect(page).toHaveURL(new RegExp(`folder=${mockBookmarkFolder.id}`));
    await expect(
      page.getByRole('heading', { level: 1, name: mockBookmarkFolder.name })
    ).toBeVisible();

    let folderPostsCount = 0;

    page.on('request', (req) => {
      if (new URL(req.url()).pathname === `/api/bookmark/folders/${mockBookmarkFolder.id}/posts`) {
        folderPostsCount += 1;
      }
    });
    const beforeDeleteCount = folderPostsCount;

    await page
      .getByRole('button', { name: TEXTS.ariaLabels.folderMenu(mockBookmarkFolder.name) })
      .click();
    await page.getByRole('menuitem', { name: TEXTS.buttons.delete }).click();
    // BookmarkFolderSidebar의 DropdownMenu는 기본 modal(PostCard는 modal={false})이라 PostCard와
    // 달리, confirm dialog를 만지기 전에 드롭다운이 완전히 닫힌 걸 먼저 확인한다.
    await expect(page.getByRole('menu')).toHaveCount(0);

    const confirmDialog = page.getByRole('alertdialog', {
      name: TEXTS.bookmark.folder.deleteConfirmTitle(mockBookmarkFolder.name),
    });

    await expect(confirmDialog).toBeVisible();
    // 모든 확인창은 열리자마자 취소 버튼에 포커스가 가 있어야 한다 - Enter를 눌러도 삭제되지
    // 않는다(docs/FE-ARCHITECTURE.md §10, docs/DECISIONS.md 2026-11-19).
    await expect(confirmDialog.getByRole('button', { name: TEXTS.buttons.cancel })).toBeFocused();

    // alert-dialog.tsx의 열린 직후 클릭 가드(DOUBLE_CLICK_GUARD_MS) — 클릭 자체를 삼키므로
    // waitForResponse 같은 관측 가능한 이벤트로 대체할 수 없다(bookmark.spec.ts 선례).
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);

    const deleteReq = page.waitForRequest(
      (req) =>
        /^\/api\/bookmark\/folders\/[^/]+$/.test(new URL(req.url()).pathname) &&
        req.method() === 'DELETE'
    );
    const deleteRes = page.waitForResponse(
      (res) =>
        /^\/api\/bookmark\/folders\/[^/]+$/.test(new URL(res.url()).pathname) &&
        res.request().method() === 'DELETE'
    );

    await confirmDialog.getByRole('button', { name: TEXTS.buttons.delete }).click();

    // DELETE는 나갔지만 응답은 아직 800ms 뒤다 — 이 시점에 이미 전체로 옮겨져 있다면
    // 폴더-missing 리다이렉트(응답 이후에만 발생)가 원인일 수 없고, onBeforeDelete가
    // DELETE보다 먼저 URL을 옮겼다는 것만이 유일한 설명이다.
    await deleteReq;
    await expect(page).toHaveURL(/\/bookmark$/);
    await expect(
      page.getByRole('heading', { level: 1, name: TEXTS.bookmark.folder.all })
    ).toBeVisible();

    await deleteRes;
    await expect(
      page.getByRole('button', { name: TEXTS.ariaLabels.folderMenu(mockBookmarkFolder.name) })
    ).toHaveCount(0);
    await expect(page.getByText(TEXTS.messages.success.folderDeleted)).toBeVisible();
    // 언마운트된(죽은) 폴더의 게시글 쿼리는 stale 마킹만 되고 재조회되지 않는다.
    expect(folderPostsCount).toBe(beforeDeleteCount);
    // 확인창이 location.key 변경으로 자동 취소됐는지도 확인한다.
    await expect(page.getByRole('dialog').or(page.getByRole('alertdialog'))).toHaveCount(0);
  });

  test('다른 곳에서 이미 지운 폴더를 삭제하면 실패가 아니라 이미 삭제 안내가 뜨고 목록에서 사라진다', async ({
    page,
  }) => {
    let goneFromServer = false;

    // 위 beforeEach의 목보다 나중에 등록해 먼저 탄다(LIFO)
    await page.route(
      (url) => isApiPath(url, ENDPOINTS.bookmark.folders),
      (route) =>
        route.fulfill({
          json: wrapResponse(
            goneFromServer ? { folders: [], uncategorizedCount: 1 } : mockBookmarkFolderListResponse
          ),
        })
    );
    await page.route(
      (url) => /^\/api\/bookmark\/folders\/[^/]+$/.test(url.pathname),
      (route) => {
        if (route.request().method() !== 'DELETE') {
          return route.fallback();
        }

        goneFromServer = true;

        return route.fulfill({
          status: 404,
          json: {
            status: 404,
            code: 'FOLDER_NOT_FOUND',
            message: '폴더를 찾을 수 없습니다.',
            timestamp: new Date().toISOString(),
          },
        });
      }
    );

    await page.goto('/bookmark');
    await folderRow(page, mockBookmarkFolder.name).click();
    await expect(page).toHaveURL(new RegExp(`folder=${mockBookmarkFolder.id}`));

    await page
      .getByRole('button', { name: TEXTS.ariaLabels.folderMenu(mockBookmarkFolder.name) })
      .click();
    await page.getByRole('menuitem', { name: TEXTS.buttons.delete }).click();
    await expect(page.getByRole('menu')).toHaveCount(0);

    const confirmDialog = page.getByRole('alertdialog', {
      name: TEXTS.bookmark.folder.deleteConfirmTitle(mockBookmarkFolder.name),
    });

    await expect(confirmDialog).toBeVisible();
    // alert-dialog.tsx의 열린 직후 클릭 가드 — 위 테스트와 같은 이유
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
    await confirmDialog.getByRole('button', { name: TEXTS.buttons.delete }).click();

    await expect(page.getByText(TEXTS.messages.info.folderAlreadyDeleted)).toBeVisible();
    await expect(page.getByText(TEXTS.messages.error.folderDeleteFailed)).toHaveCount(0);
    await expect(page.getByText(TEXTS.messages.success.folderDeleted)).toHaveCount(0);
    await expect(folderRow(page, mockBookmarkFolder.name)).toHaveCount(0);
  });
});
