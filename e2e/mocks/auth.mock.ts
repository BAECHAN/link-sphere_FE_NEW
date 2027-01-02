import type { Page } from '@playwright/test';
import { mockLoginResponse } from '@/mocks/fixtures/auth.fixtures';
import { mockAccount } from '@/mocks/fixtures/account.fixtures';
import { SERVER_ERROR_CODE } from '@/shared/config/error-code';
import { ENDPOINTS } from './endpoints';
import { isApiPath } from './route-match';
import { wrapResponse } from './wrap-response';

/**
 * POST /auth/refresh — has-session 플래그가 있을 때만 앱 부트스트랩이 호출한다
 * (useAppInitialization.ts:52-53). accessToken은 zustand 메모리 전용이라 이 응답 하나로
 * 로그인 상태가 완성된다(auth.store.ts:41-64) — 실제 httpOnly 쿠키는 필요 없다.
 */
export async function mockAuthRefresh(page: Page): Promise<void> {
  await page.route(
    (url) => isApiPath(url, ENDPOINTS.auth.refresh),
    (route) => route.fulfill({ json: wrapResponse(mockLoginResponse) })
  );
}

/** POST /auth/login (성공) — useLoginMutation.onSuccess가 accessToken을 세팅한다(auth.queries.ts:24). */
export async function mockLoginSuccess(page: Page): Promise<void> {
  await page.route(
    (url) => isApiPath(url, ENDPOINTS.auth.login),
    (route) => route.fulfill({ json: wrapResponse(mockLoginResponse) })
  );
}

/**
 * POST /auth/login (실패, 401) — client.ts:421-470이 code가 TOKEN_EXPIRED/NOT_LOGGED_IN/
 * INVALID_TOKEN일 때만 특수 처리(refresh 시도 또는 clearAll)하므로, 그 외의 code라야
 * "토스트만 뜨고 화면 유지"하는 일반 401 경로(client.ts:474)를 탄다. 응답 shape는
 * 성공 응답(wrapResponse)과 다른 ApiErrorResponse(status/code/message/timestamp,
 * common.type.ts:88-93)다.
 */
export async function mockLoginFailure(
  page: Page,
  message: string,
  attempts: { failedAttempts?: number; maxAttempts?: number } = {}
): Promise<void> {
  await page.route(
    (url) => isApiPath(url, ENDPOINTS.auth.login),
    (route) =>
      route.fulfill({
        status: 401,
        json: {
          status: 401,
          code: SERVER_ERROR_CODE.INVALID_CREDENTIALS,
          message,
          timestamp: new Date().toISOString(),
          ...attempts,
        },
      })
  );
}

/** POST /auth/login (429) — 비밀번호를 연속으로 틀려 잠긴 경우. 시간이 지나도 풀리지 않아 Retry-After가 없다. */
export async function mockLoginLocked(page: Page, maxAttempts: number): Promise<void> {
  await page.route(
    (url) => isApiPath(url, ENDPOINTS.auth.login),
    (route) =>
      route.fulfill({
        status: 429,
        json: {
          status: 429,
          code: 'PASSWORD_LOCKED',
          message: 'Password locked',
          timestamp: new Date().toISOString(),
          failedAttempts: maxAttempts,
          maxAttempts,
        },
      })
  );
}

/** POST /auth/login (429) — 같은 네트워크에서 로그인 시도가 많아 막힌 경우. BE는 남은 시간을 Retry-After(초)로 준다. */
export async function mockLoginRateLimited(page: Page, retryAfterSeconds: number): Promise<void> {
  await page.route(
    (url) => isApiPath(url, ENDPOINTS.auth.login),
    (route) =>
      route.fulfill({
        status: 429,
        headers: { 'Retry-After': String(retryAfterSeconds) },
        json: {
          status: 429,
          code: 'RATE_LIMIT_EXCEEDED',
          message: 'Too many requests, please try again later',
          timestamp: new Date().toISOString(),
        },
      })
  );
}

/** POST /auth/signup (성공) — useCreateAccountMutation.onSuccess가 /auth/login으로 이동시킨다(auth.queries.ts:101). */
export async function mockSignUpSuccess(page: Page): Promise<void> {
  await page.route(
    (url) => isApiPath(url, ENDPOINTS.auth.signup),
    (route) => route.fulfill({ json: wrapResponse(mockAccount) })
  );
}

/**
 * POST /auth/signup (실패, 500) — DUPLICATE_NICKNAME도 409도 아닌 일반 실패 경로를 태워
 * SignUpUtil.resolveSubmitError의 'failed' 판정(머물러 있으면 useSignUp이 accountCreateFailed 토스트)을 탄다.
 */
export async function mockSignUpFailure(page: Page): Promise<void> {
  await page.route(
    (url) => isApiPath(url, ENDPOINTS.auth.signup),
    (route) =>
      route.fulfill({
        status: 500,
        json: {
          status: 500,
          code: SERVER_ERROR_CODE.INTERNAL_SERVER_ERROR,
          message: '서버 오류가 발생했어요.',
          timestamp: new Date().toISOString(),
        },
      })
  );
}

/** GET /auth/email-availability — useAvailabilityCheck.ts의 500ms 디바운스가 끝난 뒤 나가는 이메일 중복 검사. */
export async function mockEmailAvailability(page: Page, available = true): Promise<void> {
  await page.route(
    (url) => isApiPath(url, ENDPOINTS.auth.emailAvailability),
    (route) => route.fulfill({ json: wrapResponse({ available }) })
  );
}
