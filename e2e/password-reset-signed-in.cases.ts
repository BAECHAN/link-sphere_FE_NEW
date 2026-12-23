import { type Page } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockPosts } from './mocks/post.mock';
import { ENDPOINTS } from './mocks/endpoints';
import { isApiPath } from './mocks/route-match';
import { wrapResponse } from './mocks/wrap-response';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { SERVER_ERROR_CODE } from '@/shared/config/error-code';
import { TEXTS } from '@/shared/config/texts';

const NEW_PASSWORD = 'TestPass1!';

/** 재설정이 성공한다. 서버는 재설정한 계정의 로그인만 모두 끊는다(BE PasswordResetService.confirmReset) */
async function mockResetSuccess(page: Page, { endsThisLogin }: { endsThisLogin: boolean }) {
  await page.route(
    (url) => isApiPath(url, ENDPOINTS.auth.passwordResetConfirm),
    async (route) => {
      if (endsThisLogin) {
        await page.route(
          (url) => isApiPath(url, ENDPOINTS.auth.refresh),
          (refreshRoute) =>
            refreshRoute.fulfill({
              status: 401,
              json: {
                status: 401,
                code: SERVER_ERROR_CODE.INVALID_REFRESH_TOKEN,
                message: 'unauthorized',
                timestamp: '',
              },
            })
        );
      }

      await route.fulfill({ json: wrapResponse(null) });
    }
  );
}

async function resetPassword(page: Page) {
  await page.goto('/auth/reset-password?token=t');
  // 로그인 복원까지 끝난 뒤에 제출한다 - 로그인한 사람에게만 보이는 글자다
  await expect(page.getByRole('link', { name: TEXTS.auth.verifyEmail.goToFeed })).toBeVisible();
  await page.getByLabel(`${TEXTS.labels.newPassword}*`, { exact: true }).fill(NEW_PASSWORD);
  await page.getByLabel(`${TEXTS.labels.confirmPassword}*`, { exact: true }).fill(NEW_PASSWORD);
  await page.getByRole('button', { name: TEXTS.auth.resetPassword.submit }).click();
}

/**
 * 관리자 사이트의 [비밀번호 새로 정하기]와 재설정 메일 링크는 다른 계정으로 로그인해 둔 브라우저에서도 열린다.
 * 데스크톱(.spec.ts)과 폰(.mobile.spec.ts)이 함께 쓴다(선례: page-a11y.cases.ts)
 */
export function describePasswordResetSignedIn() {
  test.describe('로그인한 채 비밀번호 찾기·재설정', () => {
    test.beforeEach(async ({ page }) => {
      await installCatchAll(page);
      await mockAuthRefresh(page);
      await mockAccountQuery(page);
      await mockCategoryOptions(page);
      await mockPosts(page);
    });

    for (const { path, title } of [
      { path: '/auth/forgot-password', title: TEXTS.auth.forgotPassword.title },
      { path: '/auth/reset-password?token=t', title: TEXTS.auth.resetPassword.title },
    ]) {
      test(`${path} 화면이 열리고 맨 아래 링크는 홈으로 간다`, async ({ page }) => {
        await page.goto(path);

        const homeLink = page.getByRole('link', { name: TEXTS.auth.verifyEmail.goToFeed });

        await expect(homeLink).toBeVisible();
        await expect(page.getByRole('heading', { name: title })).toBeVisible();
        await expect(
          page.getByRole('link', { name: TEXTS.auth.forgotPassword.backToLogin })
        ).toHaveCount(0);

        await homeLink.click();

        await expect(page).toHaveURL(/\/post$/);
        await expect(page.getByRole('link', { name: mockPost.title })).toBeVisible();
      });
    }

    test('다른 계정을 재설정하면 지금 로그인을 그대로 두고 홈으로 간다', async ({ page }) => {
      await mockResetSuccess(page, { endsThisLogin: false });
      await resetPassword(page);

      await expect(page).toHaveURL(/\/post$/);
      await expect(page.getByText(TEXTS.messages.success.passwordResetConfirmed)).toBeVisible();
      await expect(page.getByRole('button', { name: TEXTS.ariaLabels.accountMenu })).toBeVisible();
    });

    test('로그인한 그 계정을 재설정하면 만료 안내 없이 로그인 화면으로 간다', async ({ page }) => {
      await mockResetSuccess(page, { endsThisLogin: true });
      await resetPassword(page);

      await expect(page).toHaveURL(/\/auth\/login$/);
      await expect(page.getByRole('button', { name: TEXTS.auth.login.signIn })).toBeVisible();
      await expect(page.getByText(TEXTS.messages.success.passwordResetConfirmed)).toBeVisible();
      await expect(page.getByText(TEXTS.messages.info.sessionExpired)).toHaveCount(0);
    });

    test('로그인 화면은 지금처럼 로그인한 사람을 홈으로 돌려보낸다', async ({ page }) => {
      await page.goto('/auth/login');

      await expect(page).toHaveURL(/\/post$/);
    });
  });
}
