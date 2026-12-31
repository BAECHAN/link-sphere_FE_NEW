import type { Page } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import { folderRow } from './fixtures/bookmark-folder-row';
import { describePendingDisplay } from './pending-display.cases';
import { holdResponse, pressAgain } from './fixtures/pending-recorder';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockPostDetail, mockPosts } from './mocks/post.mock';
import { mockComments } from './mocks/comment.mock';
import { mockBookmarkFolders, mockBookmarkFolderPosts } from './mocks/bookmark-folder.mock';
import { isApiPath } from './mocks/route-match';
import { wrapResponse } from './mocks/wrap-response';
import { ENDPOINTS } from './mocks/endpoints';
import { mockBookmarkFolder } from '@/mocks/fixtures/bookmark-folder.fixtures';
import { mockPost, mockPostListResponse } from '@/mocks/fixtures/post.fixtures';
import { TEXTS } from '@/shared/config/texts';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';

const NEW_NAME = '프론트엔드 자료';
const isFolderCreate = (url: URL, method: string) =>
  method === 'POST' && isApiPath(url, ENDPOINTS.bookmark.folders);
const isFolderRename = (url: URL, method: string) =>
  method === 'PATCH' && /^\/api\/bookmark\/folders\/[^/]+$/.test(url.pathname);

// 저장 창은 뜬 직후의 클릭을 두 번 누르기로 보고 삼킨다 — 볼 수 있는 이벤트가 없어 가드 시간만큼 기다린다(bookmark.spec.ts 선례)
async function openFolderDialog(page: Page) {
  await page.goto('/post');
  await page.getByRole('button', { name: TEXTS.ariaLabels.bookmarkSave }).click();

  const dialog = page.getByRole('dialog');

  await expect(dialog.getByRole('button', { name: TEXTS.bookmark.folder.create })).toBeVisible();
  await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);

  return dialog;
}

// 이름 입력이 열린 사이드바만 고른다(앱 사이드바도 complementary다)
function folderSidebar(page: Page) {
  return page.getByRole('complementary').filter({ hasText: TEXTS.bookmark.folder.uncategorized });
}

test.describe('요청 중 표시 — 0.5초 안에 끝나면 깜빡이지 않는다', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await mockPosts(page);
    await mockPostDetail(page);
    await mockComments(page, []);
    await mockBookmarkFolders(page);
    await mockBookmarkFolderPosts(page);
  });

  describePendingDisplay([
    {
      name: '저장 창의 새 폴더 만들기',
      longWaitSign: 'spinner',
      isTargetRequest: isFolderCreate,
      respond: (route) =>
        route.fulfill({ status: 201, json: wrapResponse({ ...mockBookmarkFolder, id: 'new' }) }),
      prepare: async (page) => {
        const container = await openFolderDialog(page);

        await container.getByRole('button', { name: TEXTS.bookmark.folder.create }).click();
        await container.getByPlaceholder(TEXTS.bookmark.folder.namePlaceholder).fill(NEW_NAME);

        return {
          container,
          submit: container
            .getByRole('button', { name: TEXTS.buttons.cancel })
            .locator('xpath=following-sibling::button'),
        };
      },
    },
    {
      name: '저장 창의 폴더 줄',
      longWaitSign: 'spinner',
      isTargetRequest: (url) =>
        isApiPath(url, ENDPOINTS.bookmark.postFolder(mockPost.id, mockBookmarkFolder.id)),
      respond: (route) =>
        route.fulfill({
          json: wrapResponse({
            postId: mockPost.id,
            isBookmarked: true,
            folderIds: [mockBookmarkFolder.id],
          }),
        }),
      prepare: async (page) => {
        const container = await openFolderDialog(page);

        return {
          container,
          submit: container
            .locator(`[data-folder-id="${mockBookmarkFolder.id}"]`)
            .getByRole('button'),
        };
      },
    },
    {
      name: '사이드바의 새 폴더 만들기',
      longWaitSign: 'spinner',
      isTargetRequest: isFolderCreate,
      respond: (route) =>
        route.fulfill({ status: 201, json: wrapResponse({ ...mockBookmarkFolder, id: 'new' }) }),
      prepare: async (page) => {
        await page.goto('/bookmark');

        const container = folderSidebar(page);

        await container.getByRole('button', { name: TEXTS.bookmark.folder.create }).click();
        await container.getByPlaceholder(TEXTS.bookmark.folder.namePlaceholder).fill(NEW_NAME);

        return {
          container,
          submit: container
            .getByRole('button', { name: TEXTS.buttons.cancel })
            .locator('xpath=following-sibling::button'),
        };
      },
    },
    {
      name: '사이드바의 폴더 이름 바꾸기',
      longWaitSign: 'spinner',
      isTargetRequest: isFolderRename,
      respond: (route) =>
        route.fulfill({ json: wrapResponse({ ...mockBookmarkFolder, name: NEW_NAME }) }),
      prepare: async (page) => {
        await page.goto('/bookmark');
        await folderRow(page, mockBookmarkFolder.name).hover();
        await page
          .getByRole('button', { name: TEXTS.ariaLabels.folderMenu(mockBookmarkFolder.name) })
          .click();
        await page.getByRole('menuitem', { name: TEXTS.bookmark.folder.rename }).click();

        const container = folderSidebar(page);

        await container.getByRole('textbox').fill(NEW_NAME);

        return {
          container,
          submit: container
            .getByRole('button', { name: TEXTS.buttons.cancel })
            .locator('xpath=following-sibling::button'),
        };
      },
    },
    {
      name: '폴더 화면 제목의 이름 바꾸기',
      longWaitSign: 'spinner',
      isTargetRequest: isFolderRename,
      respond: (route) =>
        route.fulfill({ json: wrapResponse({ ...mockBookmarkFolder, name: NEW_NAME }) }),
      prepare: async (page) => {
        await page.goto(`/bookmark?folder=${mockBookmarkFolder.id}`);

        const container = page.locator('main header');

        await container.getByRole('button', { name: TEXTS.bookmark.folder.rename }).click();
        await container.getByRole('textbox', { name: TEXTS.bookmark.folder.rename }).fill(NEW_NAME);

        return {
          container,
          submit: container.getByRole('button', {
            name: TEXTS.bookmark.folder.renameSubmit,
            exact: true,
          }),
        };
      },
    },
    {
      name: '글 수정',
      longWaitSign: 'text',
      isTargetRequest: (url, method) =>
        method === 'PATCH' && /^\/api\/post\/[^/]+$/.test(url.pathname),
      respond: (route) => route.fulfill({ json: wrapResponse(mockPost) }),
      prepare: async (page) => {
        await page.goto(`/post/edit/${mockPost.id}`);

        const title = page.getByLabel(TEXTS.post.form.update.titleLabel);

        await expect(title).toHaveValue(mockPost.title);
        await title.fill('새 제목');

        return {
          container: page.locator('main form'),
          submit: page.locator('main form button:not([type="button"]):not([role])').last(),
        };
      },
    },
  ]);
});

test.describe('요청 중 표시 — 이름이 비어 막힌 버튼', () => {
  test('새 폴더 이름이 비어 있으면 [생성]은 바로 흐리게 보인다', async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockBookmarkFolders(page);
    await mockBookmarkFolderPosts(page);
    await page.goto('/bookmark');

    const sidebar = folderSidebar(page);

    await sidebar.getByRole('button', { name: TEXTS.bookmark.folder.create }).click();

    const submit = sidebar
      .getByRole('button', { name: TEXTS.buttons.cancel })
      .locator('xpath=following-sibling::button');

    await expect(submit).toBeDisabled();
    await expect(submit).toHaveCSS('opacity', '0.5');
  });
});

test.describe('요청 중 표시 — 비공개 글의 자물쇠 버튼', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await page.route(
      (url) => isApiPath(url, ENDPOINTS.post.base),
      (route) =>
        route.fulfill({
          json: wrapResponse({
            ...mockPostListResponse,
            content: [{ ...mockPost, isPrivate: true }],
          }),
        })
    );
  });

  describePendingDisplay([
    {
      name: '자물쇠 버튼',
      longWaitSign: null,
      isTargetRequest: (url) => /^\/api\/post\/[^/]+\/visibility$/.test(url.pathname),
      respond: (route) => route.fulfill({ json: wrapResponse(mockPost) }),
      prepare: async (page) => {
        await page.goto('/post');

        return {
          container: page.locator('main'),
          submit: page.getByTitle(TEXTS.post.card.makePublic),
        };
      },
      afterSubmit: async (page) => {
        const dialog = page.getByRole('alertdialog');

        await expect(dialog).toBeVisible();
        // 열린 직후 클릭을 삼키는 가드라 볼 수 있는 이벤트가 없다(post-visibility.spec.ts 선례)
        await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
        await dialog
          .getByRole('button', { name: TEXTS.post.card.visibilityConfirmButtonToPublic })
          .click();
        await expect(dialog).toBeHidden();
      },
    },
  ]);

  // 메뉴 항목은 <button disabled>가 아니라 pointer-events로 막힌다. 모양을 되돌리는 규칙이 이것까지 풀면 요청 중에 다시 눌린다
  test('요청 중에는 ⋮ 메뉴의 공개 전환도 눌리지 않는다', async ({ page }) => {
    const { held, handle } = holdResponse((route) =>
      route.fulfill({ json: wrapResponse(mockPost) })
    );

    await page.route((url) => /^\/api\/post\/[^/]+\/visibility$/.test(url.pathname), handle);
    await page.goto('/post');
    await page.getByTitle(TEXTS.post.card.makePublic).click();

    const dialog = page.getByRole('alertdialog');

    await expect(dialog).toBeVisible();
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
    await dialog
      .getByRole('button', { name: TEXTS.post.card.visibilityConfirmButtonToPublic })
      .click();
    await expect(dialog).toBeHidden();
    await page.getByRole('button', { name: TEXTS.ariaLabels.postMenu }).click();

    const item = page.getByRole('menuitem', { name: TEXTS.post.card.publicLabel });

    await expect(item).toHaveAttribute('data-disabled', '');
    await pressAgain(page, item);
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    );

    await expect(dialog).toBeHidden();
    expect(held.count).toBe(1);
    held.release();
  });
});
