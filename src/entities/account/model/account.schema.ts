import * as z from 'zod/mini';
import { TEXTS } from '@/shared/config/texts';
import {
  NICKNAME_MAX_LENGTH,
  NICKNAME_MIN_LENGTH,
  NICKNAME_PATTERN,
} from '@/entities/account/config/account.contract';
import { PASSWORD_ASCII_PATTERN } from '@/entities/auth/@x/account';

// 길이와 허용 문자를 하나의 정규식으로 합치면, 글자 수는 맞는데 허용되지 않는 문자가 섞였을 때도
// (예: 완성되지 않은 낱자모 "ㅎㅍㅊ...") 길이 안내 메시지가 떠서 실제 원인과 다른 메시지를 보게 된다.
export const nicknameValidationSchema = z
  .string()
  .check(
    z.minLength(NICKNAME_MIN_LENGTH, TEXTS.validation.nicknameLength),
    z.maxLength(NICKNAME_MAX_LENGTH, TEXTS.validation.nicknameLength),
    z.regex(NICKNAME_PATTERN, TEXTS.validation.nicknameCharset)
  );

export const emailValidationSchema = z.email(TEXTS.validation.emailRegex);

// ==================== 1. Domain Model Schema ====================

// 수정 요청 — nickname 필수, image는 BE가 null로 반환할 수 있으므로 nullish
export const updateAccountSchema = z.object({
  nickname: nicknameValidationSchema,
  image: z.nullish(z.string()),
});

// 탈퇴 확인 — 비밀번호 재입력만 요구한다(강도 재검증 없음, 로그인과 같은 이유로 서버가 판단).
// 한글·이모지도 로그인과 같이 보내기 전에 막는다(auth.schema.ts의 loginPasswordSchema).
export const deleteAccountSchema = z.object({
  password: z
    .string()
    .check(
      z.minLength(1, TEXTS.validation.passwordRequired),
      z.regex(PASSWORD_ASCII_PATTERN, TEXTS.validation.passwordAsciiOnly)
    ),
});

// ==================== 2. DTO ====================

export type UpdateAccount = z.infer<typeof updateAccountSchema>;
export type DeleteAccount = z.infer<typeof deleteAccountSchema>;

// 기존 import 경로 호환 — 응답 타입은 dto.ts(BE 스펙 생성)에서 가져간다.
export type { Account } from '@/entities/account/model/account.dto';
