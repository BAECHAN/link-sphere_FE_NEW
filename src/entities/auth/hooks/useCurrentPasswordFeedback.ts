import { useId } from 'react';
import { useWatch, type FieldValues, type Path, type UseFormReturn } from 'react-hook-form';
import type { CapsLock } from '@/entities/auth/hooks/useCapsLock';
import { PasswordUtil } from '@/entities/auth/utils/auth.util';
import { TEXTS } from '@/shared/config/texts';

/**
 * 이미 있는 비밀번호를 묻는 칸(로그인·현재 비밀번호·탈퇴)의 안내. 한글·이모지는 치는 즉시 알리고, 나머지(빈 칸)는 지금처럼
 * 제출한 뒤 폼 오류로 알린다. 제출은 스키마가 막는다. 새로 만드는 비밀번호 칸은 usePasswordFieldsFeedback을 쓴다.
 *
 * capsLock은 폼마다 하나다. 칸이 하나면 useCapsLock()을 새로 부르고, 새 비밀번호 칸과 함께 있으면
 * usePasswordFieldsFeedback이 돌려준 것을 넘긴다(useChangePassword.ts 참고).
 *
 * inputProps는 FormInputPassword에, noticeProps는 그 belowInput의 PasswordFieldNotice에 펼쳐 넘긴다(LoginForm.tsx 참고).
 */
export function useCurrentPasswordFeedback<T extends FieldValues>(
  form: UseFormReturn<T>,
  name: Path<T>,
  capsLock: CapsLock
) {
  const noticeId = useId();

  const password = String(useWatch({ control: form.control, name }) ?? '');
  const { error } = form.getFieldState(name, form.formState);
  const hasNonAscii = PasswordUtil.findViolation(password) === 'nonAscii';
  const message = hasNonAscii ? TEXTS.validation.passwordAsciiOnly : error?.message;

  return {
    inputProps: {
      ...capsLock.getInputProps(name),
      hideErrorMessage: true,
      'aria-describedby': noticeId,
      'aria-invalid': message !== undefined,
    },
    noticeProps: {
      id: noticeId,
      message,
      // 한글이 있으면 자판부터 바꿔야 한다. 두 가지를 한꺼번에 지적하지 않는다
      isCapsLockOn: capsLock.capsLockField === name && !hasNonAscii,
    },
  };
}
