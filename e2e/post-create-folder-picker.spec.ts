import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockPostList } from './mocks/post.mock';
import { mockBookmarkFolderList } from './mocks/bookmark-folder.mock';
import { mockBookmarkFolder } from '@/mocks/fixtures/bookmark-folder.fixtures';
import { TEXTS } from '@/shared/config/texts';
import { ENDPOINTS } from './mocks/endpoints';
import { isApiPath } from './mocks/route-match';
import { wrapResponse } from './mocks/wrap-response';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';

const TYPED_URL = 'https://example.com/typed';
const FOLDERS_PATH = '/api/bookmark/folders';

// 등록 폼의 북마크 폴더 선택 모달(PostCreateBookmarkFolderField)은 열림 상태를 같은 경로의
// 히스토리 엔트리로 둔다(useBackClosableOverlay). 뒤로가기는 모달만 닫고, 같은 경로 안의 이동이라
// 이탈 확인(useUnsavedChangesGuard)도 뜨지 않는다.
test.describe('등록 폼 — 북마크 폴더 선택 모달 뒤로가기', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    // /post/submit은 ProtectedLayout — 인증 판정에 필수
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await mockPostList(page);
    await mockBookmarkFolderList(page);
  });

  test('모달이 열린 채 뒤로가기를 누르면 모달만 닫히고, 입력·선택은 그대로다', async ({ page }) => {
    await page.goto('/post');
    await page.goto('/post/submit');
    await page.getByLabel(/^URL/).fill(TYPED_URL);

    await page.getByRole('button', { name: TEXTS.post.form.create.bookmarkNone }).click();
    const folderDialog = page.getByRole('dialog');

    await expect(folderDialog).toBeVisible();

    // 가드(DOUBLE_CLICK_GUARD_MS)는 클릭 자체를 삼키므로 관측 가능한 이벤트로 대체할 수 없다
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
    await folderDialog.getByRole('button', { name: mockBookmarkFolder.name }).click();

    await page.goBack();
    await expect(folderDialog).not.toBeVisible();
    await expect(page).toHaveURL(/\/post\/submit$/);
    await expect(page.getByLabel(/^URL/)).toHaveValue(TYPED_URL);
    // 선택한 폴더가 트리거 문구로 남아 있다
    await expect(page.getByRole('button', { name: mockBookmarkFolder.name })).toBeVisible();
    // 같은 경로 안의 이동이라 이탈 확인창이 뜨지 않는다
    await expect(page.getByRole('dialog').or(page.getByRole('alertdialog'))).toHaveCount(0);
  });

  test('화면에 들어올 때는 폴더 목록을 부르지 않고, 필드에 마우스를 올리면 미리 불러와 열 때 바로 보인다', async ({
    page,
  }) => {
    const folderRequests: string[] = [];

    page.on('request', (req) => {
      if (new URL(req.url()).pathname === FOLDERS_PATH) {
        folderRequests.push(req.url());
      }
    });

    await page.goto('/post/submit');
    const trigger = page.getByRole('button', { name: TEXTS.post.form.create.bookmarkNone });

    await expect(trigger).toBeVisible();
    // 진입 시 미리 불러오기는 기각된 안이다(북마크를 안 쓰고 등록만 해도 매번 요청이 나간다)
    expect(folderRequests).toHaveLength(0);

    const prefetch = page.waitForResponse((res) => new URL(res.url()).pathname === FOLDERS_PATH);

    await trigger.hover();
    await prefetch;

    await trigger.click();
    await expect(
      page.getByRole('dialog').getByRole('button', { name: mockBookmarkFolder.name })
    ).toBeVisible();

    expect(folderRequests).toHaveLength(1);
  });

  // 새 폴더는 목록 맨 끝에 생긴다 — 폴더가 많으면 고른 것도 안 보였다(docs/BOOKMARK.md §5 "새 폴더를 만든 뒤")
  test('폴더가 많아도 새 폴더를 만들면 알림이 뜨고 골라진 그 폴더까지 스크롤된다', async ({
    page,
  }) => {
    const CREATED_NAME = '제주도';
    let folders = Array.from({ length: 40 }, (_, i) => ({
      ...mockBookmarkFolder,
      id: `folder-${i}`,
      name: `폴더 ${i + 1}`,
      sortOrder: i,
    }));

    // LIFO라 beforeEach의 핸들러보다 먼저 탄다
    await page.route(
      (url) => isApiPath(url, ENDPOINTS.bookmark.folders),
      (route) => {
        if (route.request().method() !== 'POST') {
          return route.fulfill({ json: wrapResponse({ folders, uncategorizedCount: 0 }) });
        }

        const created = {
          ...mockBookmarkFolder,
          id: 'folder-created',
          name: CREATED_NAME,
          sortOrder: 99,
        };

        folders = [...folders, created];

        return route.fulfill({ status: 201, json: wrapResponse(created) });
      }
    );

    await page.goto('/post/submit');
    await page.getByRole('button', { name: TEXTS.post.form.create.bookmarkNone }).click();
    const folderDialog = page.getByRole('dialog');

    // 마지막 폴더가 화면 밖이어야 이 테스트가 뜻이 있다
    await expect(folderDialog.getByText('폴더 40', { exact: true })).not.toBeInViewport();
    // 가드(DOUBLE_CLICK_GUARD_MS)는 클릭 자체를 삼키므로 관측 가능한 이벤트로 대체할 수 없다
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
    await folderDialog.getByRole('button', { name: TEXTS.bookmark.folder.create }).click();
    await folderDialog.getByPlaceholder(TEXTS.bookmark.folder.namePlaceholder).fill(CREATED_NAME);
    await page.keyboard.press('Enter');

    await expect(page.getByText('제주도 폴더를 만들었어요.')).toBeVisible();
    await expect(folderDialog.getByText(CREATED_NAME, { exact: true })).toBeInViewport({
      ratio: 1,
    });
  });
});
