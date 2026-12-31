import { specClient } from '@/shared/api/spec-client';
import { IDEMPOTENCY_KEY_HEADER } from '@/shared/config/api';
import {
  Login,
  LoginResponse,
  CreateAccount,
  PasswordResetRequest,
  PasswordResetConfirm,
  ChangePassword,
  EmailVerificationRequest,
  EmailVerificationConfirm,
} from '@/entities/auth/model/auth.schema';
import { Account } from '@/entities/account/@x/auth';

export const authApi = {
  /**
   * Backend Auth API로 로그인 요청
   */
  login: async (payload: Login): Promise<LoginResponse> => {
    const response = await specClient.post('/auth/login', {
      body: { email: payload.email, password: payload.password },
    });

    // Refresh Token은 벡엔드에서 쿠키로 설정하므로 클라이언트 저장 불필요
    return response;
  },

  /**
   * 로그아웃 요청
   */
  logout: async (): Promise<void> => {
    await specClient.post('/auth/logout');
  },

  /** 이 계정의 로그인을 이 기기까지 모두 끊는다. 데모 계정은 권한이 없어 403(ACCESS_DENIED)이다 */
  logoutAll: async (): Promise<void> => {
    await specClient.post('/auth/logout-all');
  },

  /**
   * 쿠키의 refreshToken을 사용하여 토큰 갱신
   */
  refresh: async (): Promise<LoginResponse> => {
    // refreshToken은 쿠키에 있으므로 별도 전송 불필요
    const response = await specClient.post('/auth/refresh');

    return response;
  },

  createAccount: async (payload: CreateAccount): Promise<Account> => {
    // confirmPassword는 클라이언트에서 일치 여부만 확인하는 필드라 서버로 보내지 않는다. 운영 원칙 동의도 보내지 않는다 -
    // 동의해야만 가입되므로 가입한 시각과 원칙의 시행일로 알 수 있다.
    // 응답은 스펙의 AccountResponse보다 role·nickname을 좁힌 Account다(근거: account.dto.ts 주석).
    const response = await specClient.post<'/auth/signup', Account>('/auth/signup', {
      body: { nickname: payload.nickname, email: payload.email, password: payload.password },
    });

    return response;
  },

  /** 이메일 가용성 사전 조회. 가입 화면(비로그인) 전용 - fail-open 여부는 호출부에서 결정한다. */
  checkEmailAvailability: async (email: string): Promise<boolean> => {
    const response = await specClient.get('/auth/email-availability', { query: { email } });

    return response.available;
  },

  /** 계정 존재 여부와 무관하게 항상 같은 방식으로 끝난다(서버가 200을 고정 반환). */
  requestPasswordReset: async (
    payload: PasswordResetRequest,
    idempotencyKey: string
  ): Promise<void> => {
    await specClient.post(
      '/auth/password-reset/request',
      { body: { email: payload.email } },
      { headers: { [IDEMPOTENCY_KEY_HEADER]: idempotencyKey } }
    );
  },

  confirmPasswordReset: async (payload: PasswordResetConfirm): Promise<void> => {
    // confirmPassword는 클라이언트 전용 확인 필드라 서버로 보내지 않는다.
    await specClient.post('/auth/password-reset/confirm', {
      body: { token: payload.token, newPassword: payload.newPassword },
    });
  },

  /**
   * 비밀번호 변경 성공 시 BE가 이 기기를 제외한 모든 세션을 폐기하고 새 세션을 발급한다
   * (docs/plans/2026-09-28-auth-hardening.md Phase 5) - 응답의 accessToken으로 즉시
   * 갱신하지 않으면 이전 토큰이 무효화돼 바로 다음 요청부터 401이 난다.
   */
  changePassword: async (payload: ChangePassword): Promise<LoginResponse> => {
    // confirmPassword는 클라이언트 전용 확인 필드라 서버로 보내지 않는다.
    const response = await specClient.patch('/auth/account/password', {
      body: { currentPassword: payload.currentPassword, newPassword: payload.newPassword },
    });

    return response;
  },

  /** 계정 존재·인증 여부와 무관하게 항상 같은 방식으로 끝난다(서버가 200을 고정 반환). */
  requestEmailVerification: async (
    payload: EmailVerificationRequest,
    idempotencyKey: string
  ): Promise<void> => {
    await specClient.post(
      '/auth/email-verification/request',
      { body: { email: payload.email } },
      { headers: { [IDEMPOTENCY_KEY_HEADER]: idempotencyKey } }
    );
  },

  confirmEmailVerification: async (payload: EmailVerificationConfirm): Promise<void> => {
    await specClient.post('/auth/email-verification/confirm', {
      body: { token: payload.token },
    });
  },
};
