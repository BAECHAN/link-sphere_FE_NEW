import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createChangePasswordSchema, ChangePassword } from '@/entities/auth/model/auth.schema';
import { useAccount } from '@/entities/account/hooks/useAccount';
import { useChangePasswordMutation } from '@/entities/auth/api/auth.queries';
import { useCurrentPasswordFeedback } from '@/entities/auth/hooks/useCurrentPasswordFeedback';
import { usePasswordFieldsFeedback } from '@/entities/auth/hooks/usePasswordFieldsFeedback';
import { SERVER_ERROR_CODE } from '@/shared/config/error-code';
import { ApiError } from '@/shared/types/common.type';

const DEFAULT_VALUES: ChangePassword = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};

export function useChangePassword() {
  const { account } = useAccount();
  const form = useForm<ChangePassword>({
    resolver: zodResolver(createChangePasswordSchema(account?.email)),
    defaultValues: DEFAULT_VALUES,
    mode: 'onSubmit',
  });

  const { mutate: changePassword, isPending } = useChangePasswordMutation();
  const passwordFeedback = usePasswordFieldsFeedback(
    form,
    { password: 'newPassword', confirm: 'confirmPassword' },
    account?.email
  );
  const currentPasswordFeedback = useCurrentPasswordFeedback(
    form,
    'currentPassword',
    passwordFeedback.capsLock
  );

  // 폼 리셋은 컴포넌트 내부 상태 갱신이라 mutate(vars, { onSuccess })에 둔다 - 전역
  // useChangePasswordMutation의 onSuccess(토큰 갱신)와 달리 이건 언마운트 후엔 실행될
  // 필요가 없다(FE-ARCHITECTURE.md "React Query 라이프사이클 주의" 참고).
  const onSubmit = form.handleSubmit((data) => {
    changePassword(data, {
      onSuccess: () => form.reset(DEFAULT_VALUES),
      onError: (error) => {
        if (error instanceof ApiError && error.code === SERVER_ERROR_CODE.WEAK_PASSWORD) {
          passwordFeedback.markWeakPassword();
        }
      },
    });
  });

  return { form, onSubmit, isPending, currentPasswordFeedback, passwordFeedback };
}
