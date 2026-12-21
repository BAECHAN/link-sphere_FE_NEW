import { useId, useState } from 'react';
import { useWatch, type FieldValues, type Path, type UseFormReturn } from 'react-hook-form';
import { useCapsLock } from '@/entities/auth/hooks/useCapsLock';
import { PasswordUtil, type PasswordViolation } from '@/entities/auth/utils/auth.util';
import { TEXTS } from '@/shared/config/texts';

interface PasswordFieldNames<T extends FieldValues> {
  password: Path<T>;
  confirm: Path<T>;
}

/** 서버가 쉬운 비밀번호라고 거절한 칸 오류 - 값을 고치면 RHF가 다시 검증하며 지운다 */
const SERVER_WEAK_ERROR_TYPE = 'serverWeak';

const VIOLATION_MESSAGE: Record<PasswordViolation, string> = {
  nonAscii: TEXTS.validation.passwordAsciiOnly,
  tooLong: TEXTS.validation.passwordMaxLength,
};

/**
 * 비밀번호를 새로 만드는 폼(가입·재설정·변경)의 실시간 피드백 - 비밀번호 칸 아래 조건
 * 체크리스트와 확인 칸 일치 문구를 입력값에서 바로 계산한다.
 *
 * 폼은 그대로 `mode: 'onSubmit'` + zodResolver로 둔다 - RHF 에러는 제출 차단·첫 에러 포커스·
 * 테두리만 맡고, 화면 문구는 이 훅이 계산한 상태로 그린다(hideErrorMessage). 제출 전엔 RHF가
 * 에러를 만들지 않으니 "입력 중엔 지적하지 않는다"가 자연히 지켜지고, 제출 후 비밀번호를 고치면
 * deps가 확인 칸 RHF 에러까지 다시 검증해 준다.
 *
 * 반환값은 FormInputPassword 두 개와 PasswordRequirementList·PasswordConfirmMessage, 칸마다 하나씩 두는
 * PasswordFieldNotice(Caps Lock 안내)에 그대로 펼쳐 넘긴다(SignUpForm.tsx 참고).
 *
 * 이메일을 알면(가입은 같은 폼의 칸, 변경은 로그인한 계정) email로 넘긴다 - 이메일이 들어간 비밀번호를 입력 중에 알린다.
 */
export function usePasswordFieldsFeedback<T extends FieldValues>(
  form: UseFormReturn<T>,
  fields: PasswordFieldNames<T>,
  email = ''
) {
  const idPrefix = useId();
  const listId = `${idPrefix}-requirements`;
  const passwordMessageId = `${idPrefix}-password-message`;
  const confirmMessageId = `${idPrefix}-confirm-message`;

  const capsLock = useCapsLock();

  // RHF의 touched는 한 번 켜지면 계속 켜져 있어 "지금 확인 칸을 벗어나 있는가"를 알 수 없다 -
  // 빈 확인 칸을 Tab으로 지나간 뒤 첫 글자를 치자마자 불일치가 뜨지 않도록 포커스를 따로 본다
  const [isConfirmFocused, setIsConfirmFocused] = useState(false);
  const [isConfirmLatched, setIsConfirmLatched] = useState(false);

  const password = String(useWatch({ control: form.control, name: fields.password }) ?? '');
  const confirm = String(useWatch({ control: form.control, name: fields.confirm }) ?? '');
  const { isTouched, error: passwordError } = form.getFieldState(fields.password, form.formState);
  const { isSubmitted } = form.formState;

  const requirementStates = PasswordUtil.resolveRequirementStates(password, {
    isTouched,
    isSubmitted,
  });
  const violation = PasswordUtil.findViolation(password);
  // 조건을 채우는 중에는 알리지 않는다 - "pass"까지 친 순간처럼 아직 끝나지 않은 입력을 지적하게 된다
  const isWeak =
    (PasswordUtil.isValid(password) && PasswordUtil.isWeak(password, email)) ||
    passwordError?.type === SERVER_WEAK_ERROR_TYPE;
  const confirmStatus = PasswordUtil.resolveConfirmStatus({
    password,
    confirm,
    isFocused: isConfirmFocused,
    isLatched: isConfirmLatched,
    isSubmitted,
  });

  // 불일치를 한 번 보여주면 고치는 동안(글자 수가 다시 모자라도) 매 글자 판정을 이어가고,
  // 일치하거나 확인 칸을 비우면 풀어준다. effect가 아니라 렌더 중에 맞춘다 - effect에서 하면
  // 래치 전 상태로 한 번 더 렌더된다
  // (https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes)
  if (confirmStatus === 'mismatch' && !isConfirmLatched) {
    setIsConfirmLatched(true);
  } else if ((confirmStatus === 'match' || confirm === '') && isConfirmLatched) {
    setIsConfirmLatched(false);
  }

  const passwordMessage = violation
    ? VIOLATION_MESSAGE[violation]
    : isWeak
      ? TEXTS.validation.passwordWeak
      : isSubmitted && password === ''
        ? TEXTS.validation.passwordRequired
        : undefined;
  const isPasswordInvalid =
    violation !== null || isWeak || Object.values(requirementStates).includes('unmet');
  const isConfirmInvalid =
    confirmStatus === 'mismatch' || confirmStatus === 'required' || confirmStatus === 'nonAscii';

  const markWeakPassword = () => {
    form.setError(fields.password, {
      type: SERVER_WEAK_ERROR_TYPE,
      message: TEXTS.validation.passwordWeak,
    });
  };

  return {
    /** 같은 폼에 현재 비밀번호 칸이 있으면 useCurrentPasswordFeedback에 넘긴다 */
    capsLock,
    markWeakPassword,
    passwordInputProps: {
      ...capsLock.getInputProps(fields.password),
      deps: [fields.confirm],
      hideErrorMessage: true,
      'aria-describedby': `${passwordMessageId} ${listId}`,
      'aria-invalid': isPasswordInvalid,
    },
    // 한글이 있으면 Caps Lock 안내는 숨긴다(useCurrentPasswordFeedback과 같은 규칙). 폼의 비밀번호 칸에서 키를 칠 때만
    // 바뀌고 aria-live가 읽어 주므로 aria-describedby로는 잇지 않는다
    passwordNoticeProps: {
      isCapsLockOn: capsLock.capsLockField === fields.password && violation !== 'nonAscii',
    },
    requirementListProps: {
      id: listId,
      messageId: passwordMessageId,
      states: requirementStates,
      message: passwordMessage,
    },
    confirmInputProps: {
      ...capsLock.getInputProps(fields.confirm),
      hideErrorMessage: true,
      'aria-describedby': confirmMessageId,
      'aria-invalid': isConfirmInvalid,
      onFocus: () => setIsConfirmFocused(true),
      onBlur: () => setIsConfirmFocused(false),
    },
    confirmNoticeProps: {
      isCapsLockOn: capsLock.capsLockField === fields.confirm && confirmStatus !== 'nonAscii',
    },
    confirmMessageProps: {
      id: confirmMessageId,
      status: confirmStatus,
    },
  };
}
