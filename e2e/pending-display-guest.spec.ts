import { test } from '@playwright/test';
import { describePendingDisplay } from './pending-display.cases';
import { installCatchAll } from './mocks/catch-all';
import { isApiPath } from './mocks/route-match';
import { ENDPOINTS } from './mocks/endpoints';
import { SERVER_ERROR_CODE } from '@/shared/config/error-code';
import { TEXTS } from '@/shared/config/texts';

// 로그인 화면은 로그인하지 않은 상태에서만 열린다 — 세션 힌트를 심는 auth.fixture를 쓰지 않는다
test.describe('요청 중 표시 — 로그인', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
  });

  describePendingDisplay([
    {
      name: '로그인',
      longWaitSign: 'text',
      isTargetRequest: (url) => isApiPath(url, ENDPOINTS.auth.login),
      respond: (route) =>
        route.fulfill({
          status: 401,
          json: { status: 401, code: SERVER_ERROR_CODE.INVALID_CREDENTIALS, message: '' },
        }),
      prepare: async (page) => {
        await page.goto('/auth/login');
        await page.getByLabel(`${TEXTS.labels.email}*`, { exact: true }).fill('test@example.com');
        await page.getByLabel(`${TEXTS.labels.password}*`, { exact: true }).fill('TestPass1!');

        const container = page.locator('main form');

        return { container, submit: container.locator('button[type="submit"]') };
      },
    },
  ]);
});
