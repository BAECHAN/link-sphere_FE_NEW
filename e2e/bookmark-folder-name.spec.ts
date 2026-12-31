import type { Locator } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import { folderRow } from './fixtures/bookmark-folder-row';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockBookmarkFolderPosts } from './mocks/bookmark-folder.mock';
import { isApiPath } from './mocks/route-match';
import { wrapResponse } from './mocks/wrap-response';
import { ENDPOINTS } from './mocks/endpoints';
import { mockBookmarkFolder } from '@/mocks/fixtures/bookmark-folder.fixtures';
import { BOOKMARK_FOLDER_NAME_MAX_LENGTH } from '@/entities/bookmark/folder/config/bookmark-folder.contract';
import { FOLDER_NAME_SEARCH_MIN_COUNT } from '@/entities/bookmark/folder/config/bookmark-folder.const';
import { TEXTS } from '@/shared/config/texts';

// 14자 — 사이드바 이름 칸(126px)에 한 줄로는 안 들어가 예전에는 말줄임(…)으로 잘렸다
const LONG_NAME = '자바스크립트 심화 학습 자료';
const LONG_FOLDER = { ...mockBookmarkFolder, id: 'folder-long-name', name: LONG_NAME };
// 15자 — 짧은 어절 뒤에 칸보다 긴 어절이 붙어 사이드바에서 3줄이 된다
const THREE_LINE_NAME = 'JS 프론트엔드성능최적화자료';
const THREE_LINE_FOLDER = {
  ...mockBookmarkFolder,
  id: 'folder-three-line-name',
  name: THREE_LINE_NAME,
  sortOrder: 1,
};

// 폴더 이름은 줄바꿈하고 사이드바에서는 2줄에서 자른다(docs/BOOKMARK.md "폴더 이름 줄 수") — 글자가
// 가로·세로로 넘쳐 가려지지 않았는지 본다
async function isFullyVisible(locator: Locator): Promise<boolean> {
  return locator.evaluate(
    (el) =>
      getComputedStyle(el).textOverflow !== 'ellipsis' &&
      el.scrollWidth <= el.clientWidth &&
      el.scrollHeight <= el.clientHeight
  );
}

async function visibleLineCount(locator: Locator): Promise<number> {
  return locator.evaluate((el) =>
    Math.round(el.clientHeight / parseFloat(getComputedStyle(el).lineHeight))
  );
}

test.describe('북마크 폴더 이름 — 줄바꿈 표시와 길이 제한', () => {
  let createRequestCount = 0;

  test.beforeEach(async ({ page }) => {
    createRequestCount = 0;
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockBookmarkFolderPosts(page);
    await page.route(
      (url) => isApiPath(url, ENDPOINTS.bookmark.folders),
      (route) => {
        if (route.request().method() === 'POST') {
          createRequestCount += 1;

          return route.fulfill({ status: 201, json: wrapResponse({ id: 'created' }) });
        }

        return route.fulfill({
          json: wrapResponse({ folders: [LONG_FOLDER, THREE_LINE_FOLDER], uncategorizedCount: 0 }),
        });
      }
    );
  });

  test('긴 이름은 사이드바와 폴더 제목에서 잘리지 않는다', async ({ page }) => {
    await page.goto(`/bookmark?folder=${LONG_FOLDER.id}`);

    const sidebarName = page.getByRole('complementary').getByText(LONG_NAME, { exact: true });

    await expect(sidebarName).toBeVisible();
    expect(await isFullyVisible(sidebarName)).toBe(true);

    const title = page.getByRole('heading', { level: 1, name: LONG_NAME });

    await expect(title).toBeVisible();
    expect(await isFullyVisible(title)).toBe(true);
  });

  test('3줄이 되는 이름은 사이드바에서 2줄로 자르고, 폴더 제목에서는 다 보여 준다', async ({
    page,
  }) => {
    await page.goto(`/bookmark?folder=${THREE_LINE_FOLDER.id}`);

    const sidebarName = page.getByRole('complementary').getByText(THREE_LINE_NAME, { exact: true });

    await expect(sidebarName).toBeVisible();
    expect(await visibleLineCount(sidebarName)).toBe(2);
    expect(await isFullyVisible(sidebarName)).toBe(false);

    const title = page.getByRole('heading', { level: 1, name: THREE_LINE_NAME });

    await expect(title).toBeVisible();
    expect(await isFullyVisible(title)).toBe(true);
  });

  test('상한을 넘기면 입력 아래에 이유를 보여 주고 생성을 막는다', async ({ page }) => {
    await page.goto('/bookmark');
    await page.getByRole('button', { name: TEXTS.bookmark.folder.create }).click();

    const input = page.getByPlaceholder(TEXTS.bookmark.folder.namePlaceholder);
    const submit = page.getByRole('button', {
      name: TEXTS.bookmark.folder.createSubmit,
      exact: true,
    });
    const overLength = BOOKMARK_FOLDER_NAME_MAX_LENGTH + 1;
    const reason = page.getByText(reasonText);

    await input.fill('가'.repeat(overLength));
    await expect(reason).toBeVisible();
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(submit).toBeDisabled();

    // Enter도 막힌다
    await input.press('Enter');
    await expect(reason).toBeVisible();

    await input.fill('가'.repeat(BOOKMARK_FOLDER_NAME_MAX_LENGTH));
    await expect(reason).toHaveCount(0);
    await expect(submit).toBeEnabled();
    expect(createRequestCount).toBe(0);
  });

  test('만드는 응답이 끊긴 뒤 다시 보낸 요청이 이름 중복이면 첫 요청이 만든 폴더로 받아들인다', async ({
    page,
  }) => {
    const CREATED_NAME = '응답이 끊긴 폴더';
    const createdFolder = { ...mockBookmarkFolder, id: 'folder-created', name: CREATED_NAME };
    let postCount = 0;

    // LIFO라 beforeEach의 핸들러보다 먼저 탄다
    await page.route(
      (url) => isApiPath(url, ENDPOINTS.bookmark.folders),
      (route) => {
        if (route.request().method() !== 'POST') {
          return route.fulfill({
            json: wrapResponse({
              folders: postCount > 0 ? [LONG_FOLDER, createdFolder] : [LONG_FOLDER],
              uncategorizedCount: 0,
            }),
          });
        }

        postCount += 1;

        return postCount === 1
          ? route.abort('failed')
          : route.fulfill({
              status: 409,
              json: { status: 409, code: 'DUPLICATE_FOLDER_NAME', message: '', timestamp: '' },
            });
      }
    );

    await page.goto('/bookmark');
    await page.getByRole('button', { name: TEXTS.bookmark.folder.create }).click();

    const input = page.getByPlaceholder(TEXTS.bookmark.folder.namePlaceholder);

    await input.fill(CREATED_NAME);
    await input.press('Enter');

    await expect(page.getByRole('complementary').getByText(CREATED_NAME)).toBeVisible();
    await expect(page.getByText(TEXTS.messages.error.folderNameDuplicate)).toHaveCount(0);
    await expect(page.getByText(TEXTS.messages.error.outcomeUnknown)).toHaveCount(0);
    expect(postCount).toBe(2);
  });

  test('사이드바에서 맞는 폴더가 없으면 새 폴더 만들기가 검색어를 채워 열고, 만들면 검색이 풀린다', async ({
    page,
  }) => {
    const CREATED_NAME = '제주도 여행';
    // 폴더 이름 검색칸이 보이는 수(9개)를 채운다
    let folders = Array.from({ length: FOLDER_NAME_SEARCH_MIN_COUNT }, (_, i) => ({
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

        const { name } = route.request().postDataJSON() as { name: string };
        const created = { ...mockBookmarkFolder, id: 'folder-created', name, sortOrder: 99 };

        folders = [...folders, created];

        return route.fulfill({ status: 201, json: wrapResponse(created) });
      }
    );

    await page.goto('/bookmark');
    const sidebar = page.getByRole('complementary', { name: TEXTS.ariaLabels.bookmarkFolders });
    const search = sidebar.getByRole('textbox', { name: TEXTS.ariaLabels.folderNameSearch });

    await search.fill('제주도');
    await expect(sidebar.getByText(TEXTS.bookmark.folder.searchNoMatch('제주도'))).toBeVisible();
    await sidebar.getByRole('button', { name: TEXTS.bookmark.folder.create, exact: true }).click();

    const input = sidebar.getByPlaceholder(TEXTS.bookmark.folder.namePlaceholder);

    await expect(input).toHaveValue('제주도');
    await expect(input).toBeFocused();
    await page.keyboard.type(' 여행');
    await page.keyboard.press('Enter');

    await expect(folderRow(sidebar, CREATED_NAME)).toBeVisible();
    await expect(search).toHaveValue('');
    await expect(input).toBeHidden();
  });

  // 새 폴더는 목록 맨 끝에 생긴다 — 폴더가 많으면 화면 밖이라 만들어졌는지 알 수 없었다(docs/BOOKMARK.md §5 "새 폴더를 만든 뒤")
  test('사이드바에 폴더가 많아도 새 폴더를 만들면 알림이 뜨고 그 폴더까지 스크롤된다', async ({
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

    await page.goto('/bookmark');
    const sidebar = page.getByRole('complementary', { name: TEXTS.ariaLabels.bookmarkFolders });

    // 마지막 폴더가 화면 밖이어야 이 테스트가 뜻이 있다
    await expect(sidebar.getByText('폴더 40', { exact: true })).not.toBeInViewport();
    await sidebar.getByRole('button', { name: TEXTS.bookmark.folder.create, exact: true }).click();
    await sidebar.getByPlaceholder(TEXTS.bookmark.folder.namePlaceholder).fill(CREATED_NAME);
    await page.keyboard.press('Enter');

    await expect(page.getByText('제주도 폴더를 만들었어요.')).toBeVisible();
    await expect(sidebar.getByText(CREATED_NAME, { exact: true })).toBeInViewport({ ratio: 1 });
  });

  // 상한까지는 숫자도 설명도 없고, 넘는 순간 이유가 입력의 설명(aria-describedby)으로 이어진다(docs/BOOKMARK.md §5 "폴더
  // 이름이 길 때의 안내")
  const reasonText = TEXTS.validation.folderNameTooLong(BOOKMARK_FOLDER_NAME_MAX_LENGTH);

  async function expectReasonOnlyOverLimit(input: Locator, scope: Locator) {
    const count = scope.getByText(`/ ${BOOKMARK_FOLDER_NAME_MAX_LENGTH}`);

    await input.fill(` ${'가'.repeat(BOOKMARK_FOLDER_NAME_MAX_LENGTH)} `);
    await expect(input).toHaveAttribute('aria-invalid', 'false');
    await expect(input).toHaveAccessibleDescription('');
    await expect(count).toHaveCount(0);

    await input.fill('가'.repeat(BOOKMARK_FOLDER_NAME_MAX_LENGTH + 1));
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription(reasonText);
    await expect(count).toHaveCount(0);

    // 이유는 입력칸 바로 아래에서 시작한다(FieldMessage의 왼쪽 2px 띄움)
    const inputBox = await input.boundingBox();
    const reasonBox = await scope.getByText(reasonText, { exact: true }).boundingBox();

    expect(inputBox).not.toBeNull();
    expect(reasonBox).not.toBeNull();
    expect(reasonBox!.y).toBeGreaterThanOrEqual(inputBox!.y + inputBox!.height);
    expect(Math.abs(reasonBox!.x - inputBox!.x)).toBeLessThanOrEqual(2);
  }

  test('사이드바 새 폴더 입력은 상한을 넘을 때만 이유를 보인다', async ({ page }) => {
    await page.goto('/bookmark');
    const sidebar = page.getByRole('complementary', { name: TEXTS.ariaLabels.bookmarkFolders });

    await sidebar.getByRole('button', { name: TEXTS.bookmark.folder.create }).click();
    await expectReasonOnlyOverLimit(
      sidebar.getByPlaceholder(TEXTS.bookmark.folder.namePlaceholder),
      sidebar
    );
  });

  test('사이드바 이름 바꾸기 입력은 상한을 넘을 때만 이유를 보인다', async ({ page }) => {
    await page.goto('/bookmark');
    const sidebar = page.getByRole('complementary', { name: TEXTS.ariaLabels.bookmarkFolders });

    await sidebar.locator(`[data-folder-id="${LONG_FOLDER.id}"]`).hover();
    await sidebar
      .locator(`[data-folder-id="${LONG_FOLDER.id}"]`)
      .getByRole('button', { name: TEXTS.ariaLabels.folderMenu(LONG_FOLDER.name) })
      .click();
    await page.getByRole('menuitem', { name: TEXTS.bookmark.folder.rename }).click();
    await expectReasonOnlyOverLimit(sidebar.getByRole('textbox'), sidebar);
  });

  test('폴더 제목 이름 바꾸기 입력은 상한을 넘을 때만 이유를 보인다', async ({ page }) => {
    await page.goto(`/bookmark?folder=${LONG_FOLDER.id}`);
    const header = page.locator('main header');

    await header.getByRole('button', { name: TEXTS.bookmark.folder.rename }).click();
    await expectReasonOnlyOverLimit(
      header.getByRole('textbox', { name: TEXTS.bookmark.folder.rename }),
      header
    );
  });
});
