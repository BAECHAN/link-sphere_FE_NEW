import { Link } from 'react-router-dom';
import { Button } from '@baechan/ui/atoms/button';
import { FormProvider } from 'react-hook-form';
import { PasswordFieldNotice } from '@/entities/auth/ui/PasswordFieldNotice';
import { useLogin } from '@/features/auth/login/hooks/useLogin';
import { FormInput } from '@baechan/ui/elements/form/FormInput';
import { FormInputPassword } from '@baechan/ui/elements/form/FormInputPassword';
import { FormCheckbox } from '@baechan/ui/elements/form/FormCheckbox';
import { ROUTES_PATHS } from '@/shared/config/route-paths';
import { useDelayedLoading } from '@baechan/ui/lib/hooks/useDelayedLoading';
import { MUTATION_PROGRESS_DELAY_MS } from '@/shared/config/const';
import { TEXTS } from '@/shared/config/texts';

interface LoginFormProps {
  /** 이메일·비밀번호 입력 여부 변화 알림 — LoginDialog가 바깥 클릭 닫기를 막는 데 쓴다 */
  onInputDirtyChange?: (dirty: boolean) => void;
}

/**
 * 로그인 폼 본문 (페이지·모달 공용).
 * 페이지 chrome(Card/센터링)은 LoginPage가, 모달 chrome은 LoginDialog가 담당한다.
 */
export const LoginForm = ({ onInputDirtyChange }: LoginFormProps = {}) => {
  const { form, onSubmit, isPending, passwordFeedback } = useLogin({ onInputDirtyChange });
  const showPending = useDelayedLoading(isPending, MUTATION_PROGRESS_DELAY_MS);

  return (
    <FormProvider {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-4"
        noValidate
        data-pending-grace={isPending && !showPending}
      >
        <FormInput
          name="email"
          label={TEXTS.labels.email}
          type="email"
          placeholder={TEXTS.placeholders.email}
          required
          disabled={isPending}
        />
        <FormInputPassword
          name="password"
          label={TEXTS.labels.password}
          required
          disabled={isPending}
          {...passwordFeedback.inputProps}
          belowInput={<PasswordFieldNotice {...passwordFeedback.noticeProps} />}
        />
        <div className="flex items-center justify-between">
          <FormCheckbox name="saveEmail" label={TEXTS.ariaLabels.saveEmail} disabled={isPending} />
          <Link
            to={ROUTES_PATHS.AUTH.FORGOT_PASSWORD}
            className="text-sm text-fg-brand hover:underline"
          >
            {TEXTS.auth.login.forgotPassword}
          </Link>
        </div>
        <Button type="submit" className="w-full h-11" disabled={isPending}>
          {showPending ? TEXTS.auth.login.signingIn : TEXTS.auth.login.signIn}
        </Button>
      </form>
      <div className="mt-4 text-center text-sm text-fg-neutral-muted">
        {`${TEXTS.auth.login.noAccount} `}
        <Link to={ROUTES_PATHS.AUTH.SIGNUP} className="text-fg-brand hover:underline font-medium">
          {TEXTS.auth.login.signUp}
        </Link>
      </div>
    </FormProvider>
  );
};
