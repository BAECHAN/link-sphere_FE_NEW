import { test } from './fixtures/auth.fixture';
import { describePendingDisplay } from './pending-display.cases';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockBookmarkFolderList, mockBookmarkFolderPosts } from './mocks/bookmark-folder.mock';
import { isApiPath } from './mocks/route-match';
import { wrapResponse } from './mocks/wrap-response';
import { ENDPOINTS } from './mocks/endpoints';
import { mockBookmarkFolder } from '@/mocks/fixtures/bookmark-folder.fixtures';
import { TEXTS } from '@/shared/config/texts';

const NEW_NAME = '프론트엔드 자료';

test.describe('요청 중 표시(모바일 폴더 카드) — 0.5초 안에 끝나면 깜빡이지 않는다', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockBookmarkFolderList(page);
    await mockBookmarkFolderPosts(page);
  });

  describePendingDisplay([
    {
      name: '폴더 카드의 새 폴더 만들기',
      longWaitSign: 'spinner',
      isTargetRequest: (url, method) =>
        method === 'POST' && isApiPath(url, ENDPOINTS.bookmark.folders),
      respond: (route) =>
        route.fulfill({ status: 201, json: wrapResponse({ ...mockBookmarkFolder, id: 'new' }) }),
      prepare: async (page) => {
        await page.goto('/bookmark');
        await page.getByRole('button', { name: TEXTS.bookmark.folder.new }).click();
        await page.getByPlaceholder(TEXTS.bookmark.folder.namePlaceholder).fill(NEW_NAME);

        return {
          container: page.locator('main'),
          submit: page
            .getByRole('button', { name: TEXTS.buttons.cancel })
            .locator('xpath=following-sibling::button'),
        };
      },
    },
    {
      name: '폴더 카드의 이름 바꾸기',
      longWaitSign: 'spinner',
      isTargetRequest: (url, method) =>
        method === 'PATCH' && /^\/api\/bookmark\/folders\/[^/]+$/.test(url.pathname),
      respond: (route) =>
        route.fulfill({ json: wrapResponse({ ...mockBookmarkFolder, name: NEW_NAME }) }),
      prepare: async (page) => {
        await page.goto('/bookmark');
        await page.getByRole('button', { name: TEXTS.ariaLabels.folderMenu }).click();
        await page.getByRole('menuitem', { name: TEXTS.bookmark.folder.rename }).click();
        await page.getByRole('textbox').fill(NEW_NAME);

        return {
          container: page.locator('main'),
          submit: page
            .getByRole('button', { name: TEXTS.buttons.cancel })
            .locator('xpath=following-sibling::button'),
        };
      },
    },
  ]);
});
