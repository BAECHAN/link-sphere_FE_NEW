import * as z from 'zod/mini';
import { TEXTS } from '@/shared/config/texts';
import { nicknameValidationSchema, emailValidationSchema } from '@/entities/account/@x/auth';
import { PASSWORD_ASCII_PATTERN, PASSWORD_MAX_LENGTH } from '@/entities/auth/config/auth.contract';
import { PasswordUtil } from '@/entities/auth/utils/auth.util';

// 서버(SignupRequest.password, docs/plans/2026-09-28-auth-hardening.md Phase 5)와 동일한
// 규칙 - 조합 규칙은 유지하되 특수문자 화이트리스트를 없애고(영문·숫자가 아니면 전부 인정)
// 길이 상한을 64자로, 출력 가능 ASCII만 허용하도록 맞췄다.
export const passwordValidationSchema = z
  .string()
  .check(
    z.regex(/^(?=.*[a-zA-Z])(?=.*[0-9])(?=.*[^a-zA-Z0-9]).{8,}$/, TEXTS.validation.passwordRegex),
    z.maxLength(PASSWORD_MAX_LENGTH, TEXTS.validation.passwordMaxLength),
    z.regex(PASSWORD_ASCII_PATTERN, TEXTS.validation.passwordAsciiOnly)
  );

// 새로 정하는 비밀번호만 쉬운 것을 막는다. passwordValidationSchema에 넣지 않은 이유는 그 스키마가 BE 스펙의 길이·조합
// 규칙과 같은지 대조하는 계약(auth.contract.test.ts)이고, 이메일까지 함께 봐야 하기 때문이다
const newPasswordNotWeak = (email?: string) =>
  z.refine<{ newPassword: string }>((data) => !PasswordUtil.isWeak(data.newPassword, email), {
    message: TEXTS.validation.passwordWeak,
    path: ['newPassword'],
  });

// 로그인 비밀번호는 회원가입 강도 규칙을 재검증하지 않는다 - 이미 가입된 계정의 비밀번호가
// 그 사이 규칙이 바뀌어 더 이상 매칭 안 될 수 있고, 어차피 맞는지 틀린지는 서버가 판단한다.
// 한글·이모지만 예외로 막는다 - 지금 규칙으로는 틀린 값이라, 보내면 이유 없이 실패하고 잠금 횟수가 는다. 2026-09-28 전에
// 한글로 만든 비밀번호는 비밀번호 찾기로 새로 정해야 한다(docs/AUTH.md §8-G).
const loginPasswordSchema = z
  .string()
  .check(
    z.minLength(1, TEXTS.validation.passwordRequired),
    z.regex(PASSWORD_ASCII_PATTERN, TEXTS.validation.passwordAsciiOnly)
  );

// ==================== 1. Domain Model Schema ====================

export const loginSchema = z.object({
  email: emailValidationSchema,
  password: loginPasswordSchema,
});

export const createAccountSchema = z
  .object({
    nickname: nicknameValidationSchema,
    email: emailValidationSchema,
    password: passwordValidationSchema,
    confirmPassword: z.string().check(z.minLength(1, TEXTS.validation.passwordRequired)),
    // z.literal(true)로 쓰지 않는다 - 타입이 틀린 칸이 있으면 zod가 아래의 비밀번호 일치 검사를 건너뛰어(zod 4.6.7) 체크한 뒤에야
    // 그 오류가 보인다
    agreesToGuidelines: z
      .boolean()
      .check(z.refine((agrees) => agrees, TEXTS.validation.guidelinesAgreementRequired)),
  })
  .check(
    z.refine((data) => data.password === data.confirmPassword, {
      message: TEXTS.validation.passwordMismatch,
      path: ['confirmPassword'],
    }),
    z.refine((data) => !PasswordUtil.isWeak(data.password, data.email), {
      message: TEXTS.validation.passwordWeak,
      path: ['password'],
    })
  );

export const passwordResetRequestSchema = z.object({
  email: emailValidationSchema,
});

export const passwordResetConfirmSchema = z
  .object({
    token: z.string().check(z.minLength(1, TEXTS.validation.tokenRequired)),
    newPassword: passwordValidationSchema,
    confirmPassword: z.string().check(z.minLength(1, TEXTS.validation.passwordRequired)),
  })
  .check(
    z.refine((data) => data.newPassword === data.confirmPassword, {
      message: TEXTS.validation.passwordMismatch,
      path: ['confirmPassword'],
    }),
    newPasswordNotWeak()
  );

// 현재 비밀번호는 로그인과 같은 이유로 강도 재검증하지 않는다(loginPasswordSchema 참고) -
// 맞는지는 서버가 판단한다. 새 비밀번호만 가입 시 규칙을 그대로 적용한다.
// 폼에 이메일 칸이 없어 로그인한 계정의 이메일을 넘겨받는다 - 이메일이 들어간 비밀번호를 막는다.
export const createChangePasswordSchema = (email?: string) =>
  z
    .object({
      currentPassword: loginPasswordSchema,
      newPassword: passwordValidationSchema,
      confirmPassword: z.string().check(z.minLength(1, TEXTS.validation.passwordRequired)),
    })
    .check(
      z.refine((data) => data.newPassword === data.confirmPassword, {
        message: TEXTS.validation.passwordMismatch,
        path: ['confirmPassword'],
      }),
      newPasswordNotWeak(email)
    );

// 재발송(MyAccountPage)·확인(VerifyEmailPage) 양쪽에서 쓴다 - 재발송은 로그인 여부와
// 무관하게 이메일만으로 호출한다(세션에서 유추하지 않음, BE AuthController 참고).
export const emailVerificationRequestSchema = z.object({
  email: emailValidationSchema,
});

export const emailVerificationConfirmSchema = z.object({
  token: z.string().check(z.minLength(1, TEXTS.validation.tokenRequired)),
});

// ==================== 2. DTO ====================

export type Login = z.infer<typeof loginSchema>;
export type CreateAccount = z.infer<typeof createAccountSchema>;
export type PasswordResetRequest = z.infer<typeof passwordResetRequestSchema>;
export type PasswordResetConfirm = z.infer<typeof passwordResetConfirmSchema>;
export type ChangePassword = z.infer<ReturnType<typeof createChangePasswordSchema>>;
export type EmailVerificationRequest = z.infer<typeof emailVerificationRequestSchema>;
export type EmailVerificationConfirm = z.infer<typeof emailVerificationConfirmSchema>;

// 기존 import 경로 호환 — auth.api.ts 등이 이 경로에서 응답 타입을 가져간다.
export type { LoginResponse } from '@/entities/auth/model/auth.dto';
