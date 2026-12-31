import { test, expect } from '@playwright/test';
import { installCatchAll } from './mocks/catch-all';
import { mockEmailAvailability, mockSignUpSuccess } from './mocks/auth.mock';
import { mockNicknameAvailability } from './mocks/account.mock';
import { TEXTS } from '@/shared/config/texts';
import { STORAGE_KEYS } from '@/shared/config/storage-keys';

// zod passwordValidationSchema(auth.schema.ts) — 영문+숫자+특수문자 8자 이상, 64자 이하.
const VALID_PASSWORD = 'TestPass1!';

test.describe('회원가입', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
  });

  test(
    '중복확인을 통과하고 가입하면 메일함 확인 화면으로 전환되고, "로그인하러 가기"로 /auth/login에 갈 수 있다',
    { tag: '@critical' },
    async ({ page }) => {
      await mockEmailAvailability(page, true);
      await mockNicknameAvailability(page, true);
      await mockSignUpSuccess(page);

      await page.goto('/auth/sign-up');
      await page.getByLabel(`${TEXTS.labels.nickname}*`, { exact: true }).fill('newuser');

      const emailAvailabilityRequest = page.waitForRequest(
        (req) =>
          new URL(req.url()).pathname === '/api/auth/email-availability' && req.method() === 'GET'
      );

      await page.getByLabel(`${TEXTS.labels.email}*`, { exact: true }).fill('new@example.com');
      const emailReq = await emailAvailabilityRequest;

      expect(new URL(emailReq.url()).searchParams.get('email')).toBe('new@example.com');

      // 500ms 디바운스 + 300ms 지연 게이트가 끝난 뒤의 최종 상태만 확인한다(중간 "확인
      // 중이에요..." 상태는 타이밍 의존적이라 단언하지 않는다).
      await expect(page.getByText(TEXTS.auth.signup.emailAvailable)).toBeVisible();

      await page.getByLabel(`${TEXTS.labels.password}*`, { exact: true }).fill(VALID_PASSWORD);
      await page.getByLabel(TEXTS.labels.confirmPassword).fill(VALID_PASSWORD);
      await page.getByRole('checkbox').click();
      await page.getByRole('button', { name: TEXTS.auth.signup.signUp }).click();

      // 가입 성공 시 navigate가 아니라 "메일함을 확인해주세요" 상태로 전환된다(BE가 인증메일을
      // 자동 발송하므로, 이 화면 자체가 성공을 보여준다 - useSignUp.ts 참고). URL은 그대로 유지.
      await expect(page).toHaveURL(/\/auth\/sign-up$/);
      await expect(page.getByText(TEXTS.auth.signup.checkEmailTitle)).toBeVisible();
      await expect(page.getByLabel(`${TEXTS.labels.email}*`, { exact: true })).toHaveCount(0);

      // "로그인하러 가기" 버튼으로 로그인 페이지에 갈 수 있다 - 가입이 로그인 상태를 만들지는
      // 않으므로 GuestGuard가 튕겨내지 않고 로그인 폼이 그대로 뜬다.
      await page.getByRole('link', { name: TEXTS.auth.signup.goToLogin }).click();
      await expect(page).toHaveURL(/\/auth\/login$/);
      await expect(page.getByRole('dialog').or(page.getByRole('alertdialog'))).toHaveCount(0);
      // 방금 가입한 이메일이 로그인 폼에 미리 채워져 있어야 한다(location.state 전달,
      // useSignUp.ts의 postSignupLoginState → useLogin.ts).
      await expect(page.getByLabel(`${TEXTS.labels.email}*`, { exact: true })).toHaveValue(
        'new@example.com'
      );
    }
  );

  test('비밀번호 확인이 다르면 제출이 되지 않고 인라인 오류가 뜬다', async ({ page }) => {
    await mockEmailAvailability(page, true);
    await mockNicknameAvailability(page, true);
    // 가입 요청 자체를 모킹하지 않는다 - zod 검증이 제대로 막으면 요청이 아예 안 나가고,
    // 혹시 새서 catch-all(installCatchAll)이 잡아도 네트워크 실패 토스트만 뜰 뿐 아래에서
    // 확인하는 인라인 불일치 메시지("비밀번호가 일치하지 않아요")는 뜨지 않으므로 구분된다.

    await page.goto('/auth/sign-up');
    await page.getByLabel(`${TEXTS.labels.nickname}*`, { exact: true }).fill('newuser');
    await page.getByLabel(`${TEXTS.labels.email}*`, { exact: true }).fill('new@example.com');
    await expect(page.getByText(TEXTS.auth.signup.emailAvailable)).toBeVisible();

    await page.getByLabel(`${TEXTS.labels.password}*`, { exact: true }).fill(VALID_PASSWORD);
    await page.getByLabel(TEXTS.labels.confirmPassword).fill(`${VALID_PASSWORD}x`);
    await page.getByRole('button', { name: TEXTS.auth.signup.signUp }).click();

    await expect(page.getByText(TEXTS.validation.passwordMismatch)).toBeVisible();
    // 가입 페이지에 그대로 남아있어야 한다(제출 성공 시에만 메일함 확인 화면으로 전환된다).
    await expect(page).toHaveURL(/\/auth\/sign-up$/);
  });

  test('비밀번호 조건 체크리스트가 처음부터 보이고, 입력하는 대로 충족으로 바뀌며 한글은 바로 안내한다', async ({
    page,
  }) => {
    await page.goto('/auth/sign-up');

    const item = (label: string) => page.getByRole('listitem').filter({ hasText: label });
    const { requirements } = TEXTS.auth.password;

    for (const label of Object.values(requirements)) {
      await expect(item(label)).toHaveAttribute('data-state', 'pending');
    }

    const passwordInput = page.getByLabel(`${TEXTS.labels.password}*`, { exact: true });

    await passwordInput.fill('abc1');
    await expect(item(requirements.letter)).toHaveAttribute('data-state', 'met');
    await expect(item(requirements.digit)).toHaveAttribute('data-state', 'met');
    // 입력 중엔 못 채운 조건도 빨강이 아니라 회색으로 둔다
    await expect(item(requirements.minLength)).toHaveAttribute('data-state', 'pending');

    await passwordInput.fill('abc1한');
    await expect(page.getByText(TEXTS.validation.passwordAsciiOnly)).toBeVisible();
  });

  test('쉬운 비밀번호는 조건을 다 채운 순간 알리고, 제출해도 요청을 보내지 않는다', async ({
    page,
  }) => {
    await mockEmailAvailability(page, true);
    await mockNicknameAvailability(page, true);
    let signUpRequests = 0;

    page.on('request', (req) => {
      if (new URL(req.url()).pathname === '/api/auth/signup') {
        signUpRequests += 1;
      }
    });

    await page.goto('/auth/sign-up');
    await page.getByLabel(`${TEXTS.labels.nickname}*`, { exact: true }).fill('newuser');
    await page.getByLabel(`${TEXTS.labels.email}*`, { exact: true }).fill('maple@example.com');
    await expect(page.getByText(TEXTS.auth.signup.emailAvailable)).toBeVisible();

    const passwordInput = page.getByLabel(`${TEXTS.labels.password}*`, { exact: true });

    // 흔한 단어, 이메일 앞부분
    for (const weak of ['password1!', 'Maple77!']) {
      await passwordInput.fill(weak);
      await page.getByLabel(TEXTS.labels.confirmPassword).fill(weak);
      await expect(page.getByText(TEXTS.validation.passwordWeak)).toBeVisible();
      await page.getByRole('button', { name: TEXTS.auth.signup.signUp }).click();
      await expect(passwordInput).toBeFocused();
    }

    await passwordInput.fill(VALID_PASSWORD);
    await expect(page.getByText(TEXTS.validation.passwordWeak)).toHaveCount(0);
    expect(signUpRequests).toBe(0);
  });

  test('확인 칸에 불일치가 뜬 뒤 위 비밀번호를 고쳐 같아지면 바로 일치로 바뀐다(제출 전·후 모두)', async ({
    page,
  }) => {
    await mockEmailAvailability(page, true);
    await mockNicknameAvailability(page, true);

    await page.goto('/auth/sign-up');
    await page.getByLabel(`${TEXTS.labels.nickname}*`, { exact: true }).fill('newuser');
    await page.getByLabel(`${TEXTS.labels.email}*`, { exact: true }).fill('new@example.com');
    await expect(page.getByText(TEXTS.auth.signup.emailAvailable)).toBeVisible();

    const passwordInput = page.getByLabel(`${TEXTS.labels.password}*`, { exact: true });
    const confirmInput = page.getByLabel(TEXTS.labels.confirmPassword);

    // 제출 전 - 글자 수가 같아지는 순간 불일치를 판정한다
    await passwordInput.fill(VALID_PASSWORD);
    await confirmInput.fill('TestPass1?');
    await expect(page.getByText(TEXTS.validation.passwordMismatch)).toBeVisible();

    await passwordInput.fill('TestPass1?');
    await expect(page.getByText(TEXTS.auth.password.confirmMatch)).toBeVisible();
    await expect(page.getByText(TEXTS.validation.passwordMismatch)).toHaveCount(0);

    // 제출 후 - RHF 에러가 생긴 뒤에도 확인 칸을 건드리지 않고 위 칸만 고쳐서 풀려야 한다
    await passwordInput.fill(VALID_PASSWORD);
    await expect(page.getByText(TEXTS.validation.passwordMismatch)).toBeVisible();
    await page.getByRole('button', { name: TEXTS.auth.signup.signUp }).click();
    await expect(page.getByText(TEXTS.validation.passwordMismatch)).toBeVisible();
    // 제출이 실패하면 RHF가 확인 칸으로 포커스를 옮기고 setTimeout으로 한 번 더 옮긴다.
    // 그 타이머가 fill의 포커스 단계와 입력 단계 사이에 돌면 글자가 확인 칸에 들어가므로
    // 먼저 기다린다(docs/AUTH.md §10 "제출 뒤 위 칸 fill이 확인 칸에 들어갔다").
    await expect(confirmInput).toBeFocused();
    await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 0)));

    await passwordInput.fill('TestPass1?');
    await expect(page.getByText(TEXTS.auth.password.confirmMatch)).toBeVisible();
    await expect(page.getByText(TEXTS.validation.passwordMismatch)).toHaveCount(0);
  });

  test('이미 가입된 이메일이면 디바운스 후 인라인 오류가 뜨고 가입 버튼이 잠긴다', async ({
    page,
  }) => {
    await mockEmailAvailability(page, false);
    await mockNicknameAvailability(page, true);

    await page.goto('/auth/sign-up');
    await page.getByLabel(`${TEXTS.labels.nickname}*`, { exact: true }).fill('newuser');
    await page.getByLabel(`${TEXTS.labels.email}*`, { exact: true }).fill('taken@example.com');

    await expect(page.getByText(TEXTS.auth.signup.emailDuplicate)).toBeVisible();
    await page.getByLabel(`${TEXTS.labels.password}*`, { exact: true }).fill(VALID_PASSWORD);
    await expect(page.getByRole('button', { name: TEXTS.auth.signup.signUp })).toBeDisabled();

    // 중복 확인된 이메일로 "Sign In" 링크를 누르면 확인창 없이 바로 이동하고(가드 예외,
    // signup-unsaved-changes.spec.ts에서 이미 검증), 로그인 폼에 그 이메일이 미리 채워진다.
    await page.getByRole('link', { name: TEXTS.auth.signup.signIn }).click();
    await expect(page).toHaveURL(/\/auth\/login$/);
    await expect(page.getByLabel(`${TEXTS.labels.email}*`, { exact: true })).toHaveValue(
      'taken@example.com'
    );
  });

  test('저장된 이메일이 있어도 회원가입에서 방금 확인된 이메일이 우선한다', async ({ page }) => {
    // useLogin.ts는 location.state의 이메일을 저장된(localStorage) 이메일보다 우선한다 -
    // 방금 직접 입력하고 서버가 중복이라 확인해준 값이 지난 방문의 저장값보다 더 명확한
    // 의도이기 때문이다(auth.fixture.ts의 addInitScript 패턴 - LocalStorageUtil은 항상
    // JSON.stringify로 저장하므로 시딩도 JSON 문자열로 넣어야 한다).
    await page.addInitScript((key) => {
      window.localStorage.setItem(key, JSON.stringify('old@example.com'));
    }, STORAGE_KEYS.AUTH.SAVED_EMAIL);

    await mockEmailAvailability(page, false);
    await mockNicknameAvailability(page, true);

    await page.goto('/auth/sign-up');
    await page.getByLabel(`${TEXTS.labels.nickname}*`, { exact: true }).fill('newuser');
    await page.getByLabel(`${TEXTS.labels.email}*`, { exact: true }).fill('taken@example.com');
    await expect(page.getByText(TEXTS.auth.signup.emailDuplicate)).toBeVisible();

    await page.getByRole('link', { name: TEXTS.auth.signup.signIn }).click();
    await expect(page).toHaveURL(/\/auth\/login$/);
    await expect(page.getByLabel(`${TEXTS.labels.email}*`, { exact: true })).toHaveValue(
      'taken@example.com'
    );
  });
});
