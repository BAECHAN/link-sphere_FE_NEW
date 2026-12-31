import { test } from './fixtures/auth.fixture';
import { describePendingDisplay } from './pending-display.cases';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockBookmarkFolders, mockBookmarkFolderPosts } from './mocks/bookmark-folder.mock';
import { isApiPath } from './mocks/route-match';
import { wrapResponse } from './mocks/wrap-response';
import { ENDPOINTS } from './mocks/endpoints';
import { mockBookmarkFolder } from '@/mocks/fixtures/bookmark-folder.fixtures';
import { TEXTS } from '@/shared/config/texts';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';

const NEW_NAME = '프론트엔드 자료';

test.describe('요청 중 표시(모바일 폴더 이름 창) — 0.5초 안에 끝나면 깜빡이지 않는다', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockBookmarkFolders(page);
    await mockBookmarkFolderPosts(page);
  });

  describePendingDisplay([
    {
      name: '새 폴더 창의 만들기',
      longWaitSign: 'spinner',
      isTargetRequest: (url, method) =>
        method === 'POST' && isApiPath(url, ENDPOINTS.bookmark.folders),
      respond: (route) =>
        route.fulfill({ status: 201, json: wrapResponse({ ...mockBookmarkFolder, id: 'new' }) }),
      prepare: async (page) => {
        await page.goto('/bookmark');
        await page.getByRole('button', { name: TEXTS.bookmark.folder.new }).click();
        await page.getByPlaceholder(TEXTS.bookmark.folder.namePlaceholder).fill(NEW_NAME);
        // 창은 열린 직후의 누르기를 삼킨다(useOpenClickGuard)
        await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);

        return {
          container: page.getByRole('dialog'),
          submit: page
            .getByRole('button', { name: TEXTS.buttons.cancel })
            .locator('xpath=following-sibling::button'),
        };
      },
    },
    {
      name: '이름 바꾸기 창의 저장',
      longWaitSign: 'spinner',
      isTargetRequest: (url, method) =>
        method === 'PATCH' && /^\/api\/bookmark\/folders\/[^/]+$/.test(url.pathname),
      respond: (route) =>
        route.fulfill({ json: wrapResponse({ ...mockBookmarkFolder, name: NEW_NAME }) }),
      prepare: async (page) => {
        await page.goto('/bookmark');
        await page
          .getByRole('button', { name: TEXTS.ariaLabels.folderMenu(mockBookmarkFolder.name) })
          .click();
        await page.getByRole('menuitem', { name: TEXTS.bookmark.folder.rename }).click();
        await page.getByRole('textbox').fill(NEW_NAME);
        // 창은 열린 직후의 누르기를 삼킨다(useOpenClickGuard)
        await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);

        return {
          container: page.getByRole('dialog'),
          submit: page
            .getByRole('button', { name: TEXTS.buttons.cancel })
            .locator('xpath=following-sibling::button'),
        };
      },
    },
  ]);
});
