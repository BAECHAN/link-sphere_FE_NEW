import { test, expect } from '@playwright/test';
import { installCatchAll } from './mocks/catch-all';
import {
  mockLoginSuccess,
  mockLoginFailure,
  mockLoginLocked,
  mockLoginRateLimited,
} from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockPostList } from './mocks/post.mock';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { TEXTS } from '@/shared/config/texts';

// 로그인 비밀번호는 비어 있지만 않으면 클라이언트 검증을 넘어 실제로 요청이 나간다(loginPasswordSchema,
// auth.schema.ts:17). 값은 가입 규칙(passwordValidationSchema, auth.schema.ts:9-13 — 영문+숫자+특수문자 8~64자)에도 맞춘다.
const VALID_PASSWORD = 'TestPass1!';

test.describe('로그인 폼 제출', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
  });

  test('성공하면 /post로 이동하고 목록이 렌더된다', async ({ page }) => {
    // 로그인 성공 후 실제 화면 전환은 mutation이 아니라 GuestGuard가 담당한다
    // (auth.queries.ts:22-32에 navigate 없음, GuestGuard가 isAuthenticated를 보고
    // '/' → RootRedirect → '/post'로 리다이렉트, useLogin.ts § 조사 결과).
    await mockLoginSuccess(page);
    // 로그인 성공 직후 Navbar가 GET /auth/account를 자동 호출한다(놓치면 PR #67과
    // 같은 회귀 — 에러 토스트가 뜬다).
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await mockPostList(page);

    await page.goto('/auth/login');
    // getByLabel은 label 엘리먼트의 실제 텍스트로 매칭한다 - RequiredMark(*)가 aria-hidden이라
    // 접근성 트리 이름 계산에서는 빠지지만, label의 raw textContent에는 그대로 남아 getByLabel엔
    // 잡힌다(실측 확인, count()로 직접 검증). 그래서 '이메일'/'비밀번호' exact match는 0건이 되고,
    // '이메일*'/'비밀번호*'처럼 별표까지 포함해야 매칭된다 - 부분 일치로 두면 '이메일 저장'
    // 체크박스까지 같이 걸린다.
    await page.getByLabel(`${TEXTS.labels.email}*`, { exact: true }).fill('test@example.com');
    await page.getByLabel(`${TEXTS.labels.password}*`, { exact: true }).fill(VALID_PASSWORD);
    await page.getByRole('button', { name: TEXTS.auth.login.signIn }).click();

    await expect(page).toHaveURL(/\/post$/);
    await expect(page.getByRole('link', { name: mockPost.title })).toBeVisible();
  });

  test('비밀번호가 틀리면 일반화된 에러 메시지가 토스트로 뜨고 화면은 그대로다', async ({
    page,
  }) => {
    // code가 TOKEN_EXPIRED/NOT_LOGGED_IN/INVALID_TOKEN이 아니면 client.ts가 refresh
    // 시도나 강제 로그아웃 없이 그냥 throw한다 — useLoginMutation.onError(auth.queries.ts)가
    // 서버 원문 메시지는 노출하지 않고 loginFailedPasswordMismatch로 감싼다(error.util.ts의
    // "날것의 error.message를 노출하지 않는다" 정책). 서버가 실제로 어떤 문구를 보내든
    // 화면엔 항상 이 고정 메시지가 뜨는지 확인하려고, mock 메시지를 일부러 다른 문구로 둔다.
    await mockLoginFailure(page, '이메일 또는 비밀번호가 올바르지 않습니다.');

    await page.goto('/auth/login');
    // getByLabel은 label 엘리먼트의 실제 텍스트로 매칭한다 - RequiredMark(*)가 aria-hidden이라
    // 접근성 트리 이름 계산에서는 빠지지만, label의 raw textContent에는 그대로 남아 getByLabel엔
    // 잡힌다(실측 확인, count()로 직접 검증). 그래서 '이메일'/'비밀번호' exact match는 0건이 되고,
    // '이메일*'/'비밀번호*'처럼 별표까지 포함해야 매칭된다 - 부분 일치로 두면 '이메일 저장'
    // 체크박스까지 같이 걸린다.
    await page.getByLabel(`${TEXTS.labels.email}*`, { exact: true }).fill('test@example.com');
    await page.getByLabel(`${TEXTS.labels.password}*`, { exact: true }).fill(VALID_PASSWORD);
    await page.getByRole('button', { name: TEXTS.auth.login.signIn }).click();

    await expect(page.getByText(TEXTS.messages.error.loginFailedPasswordMismatch)).toBeVisible();
    await expect(page).toHaveURL(/\/auth\/login$/);
  });

  test('비밀번호가 틀릴 때마다 몇 번째인지 알리고, 잠기면 비밀번호 찾기로 갈 수 있다', async ({
    page,
  }) => {
    await mockLoginFailure(page, 'wrong password', { failedAttempts: 4, maxAttempts: 5 });

    await page.goto('/auth/login');
    await page.getByLabel(`${TEXTS.labels.email}*`, { exact: true }).fill('test@example.com');
    await page.getByLabel(`${TEXTS.labels.password}*`, { exact: true }).fill(VALID_PASSWORD);
    await page.getByRole('button', { name: TEXTS.auth.login.signIn }).click();
    await expect(page.getByText(TEXTS.messages.error.loginFailedWithAttempts(4, 5))).toBeVisible();

    await mockLoginLocked(page, 5);
    await page.getByRole('button', { name: TEXTS.auth.login.signIn }).click();
    await expect(page.getByText(TEXTS.messages.error.loginLocked(5))).toBeVisible();

    await page.getByRole('link', { name: TEXTS.auth.login.forgotPassword }).click();
    await expect(page).toHaveURL(/\/auth\/forgot-password$/);
  });

  test('같은 네트워크에서 로그인 시도가 많아 막히면 이유와 다시 할 수 있는 시각을 알린다', async ({
    page,
  }) => {
    await mockLoginRateLimited(page, 600);

    await page.goto('/auth/login');
    await page.getByLabel(`${TEXTS.labels.email}*`, { exact: true }).fill('test@example.com');
    await page.getByLabel(`${TEXTS.labels.password}*`, { exact: true }).fill(VALID_PASSWORD);
    await page.getByRole('button', { name: TEXTS.auth.login.signIn }).click();

    // 정확한 시각은 단위 테스트(error.util.test.ts)가 본다. 토스트는 문장 사이를 줄바꿈으로 나눈다
    await expect(
      page.getByText(
        /^비밀번호 시도가 많아 잠시 막혔어요\.\s(자정|(오전|오후) \d+시( \d+분)?) 이후에 다시 시도해주세요\.$/
      )
    ).toBeVisible();
    await expect(page).toHaveURL(/\/auth\/login$/);
  });
});
