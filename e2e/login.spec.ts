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
import { mockPosts } from './mocks/post.mock';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { TEXTS } from '@/shared/config/texts';

// 로그인 비밀번호는 비어 있지 않고 한글·이모지가 없으면 클라이언트 검증을 넘어 실제로 요청이 나간다(auth.schema.ts의
// loginPasswordSchema). 값은 가입 규칙(passwordValidationSchema — 영문+숫자+특수문자 8~64자)에도 맞춘다.
const VALID_PASSWORD = 'TestPass1!';

test.describe('로그인 폼 제출', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
  });

  test('성공하면 /post로 이동하고 목록이 렌더된다', { tag: '@critical' }, async ({ page }) => {
    // 로그인 성공 후 실제 화면 전환은 mutation이 아니라 GuestGuard가 담당한다
    // (auth.queries.ts:22-32에 navigate 없음, GuestGuard가 isAuthenticated를 보고
    // '/' → RootRedirect → '/post'로 리다이렉트, useLogin.ts § 조사 결과).
    await mockLoginSuccess(page);
    // 로그인 성공 직후 Navbar가 GET /auth/account를 자동 호출한다(놓치면 PR #67과
    // 같은 회귀 — 에러 토스트가 뜬다).
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await mockPosts(page);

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

  test('비밀번호에 한글이 섞이면 바로 안내하고, 제출해도 로그인 요청을 보내지 않는다', async ({
    page,
  }) => {
    await mockLoginFailure(page, '이메일 또는 비밀번호가 올바르지 않습니다.');

    const loginPasswords: string[] = [];

    page.on('request', (request) => {
      if (request.url().endsWith('/auth/login') && request.method() === 'POST') {
        loginPasswords.push((request.postDataJSON() as { password: string }).password);
      }
    });

    await page.goto('/auth/login');

    const password = page.getByLabel(`${TEXTS.labels.password}*`, { exact: true });
    const signIn = page.getByRole('button', { name: TEXTS.auth.login.signIn });

    await page.getByLabel(`${TEXTS.labels.email}*`, { exact: true }).fill('test@example.com');
    await password.fill(`ㅂ${VALID_PASSWORD}`);
    await expect(password).toHaveAccessibleDescription(TEXTS.validation.passwordAsciiOnly);

    await signIn.click();
    await expect(password).toBeFocused();

    // 막힌 제출은 기다릴 신호가 없다. 고쳐서 다시 제출한 요청이 유일한 요청인지로 확인한다
    await password.fill(VALID_PASSWORD);
    await expect(password).not.toHaveAccessibleDescription(TEXTS.validation.passwordAsciiOnly);
    await signIn.click();

    await expect(page.getByText(TEXTS.messages.error.loginFailedPasswordMismatch)).toBeVisible();
    expect(loginPasswords).toEqual([VALID_PASSWORD]);
  });

  // 칸을 벗어날 때 안내를 지우면, 마우스를 누르는 순간 버튼이 위로 움직여 버튼 아래쪽을 누른 클릭이 빗나갔다(2026-12-21)
  test('Caps Lock 안내가 떠 있어도 로그인 버튼의 아래쪽 끝을 눌러 로그인 요청을 보낸다', async ({
    page,
  }) => {
    await mockLoginFailure(page, '이메일 또는 비밀번호가 올바르지 않습니다.');

    await page.goto('/auth/login');

    const password = page.getByLabel(`${TEXTS.labels.password}*`, { exact: true });
    const signIn = page.getByRole('button', { name: TEXTS.auth.login.signIn });

    await page.getByLabel(`${TEXTS.labels.email}*`, { exact: true }).fill('test@example.com');
    await password.fill(VALID_PASSWORD);
    // 자동화로는 진짜 Caps Lock을 켤 수 없어, 켜졌다는 신호가 든 키 이벤트를 보낸다
    await password.dispatchEvent('keydown', { key: 'A', modifierCapsLock: true });
    await expect(page.getByText(TEXTS.auth.password.capsLockOn)).toBeVisible();

    const box = await signIn.boundingBox();

    if (!box) {
      throw new Error('로그인 버튼이 화면에 없다');
    }

    await page.mouse.move(box.x + box.width / 2, box.y + box.height - 4);
    await page.mouse.down();
    // 안내가 그대로 있는지 봐, 화면이 다시 그려진 뒤에 떼는 것까지 보장한다
    await expect(signIn).toBeFocused();
    await expect(page.getByText(TEXTS.auth.password.capsLockOn)).toBeVisible();
    await page.mouse.up();

    await expect(page.getByText(TEXTS.messages.error.loginFailedPasswordMismatch)).toBeVisible();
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
