import { FormProvider } from 'react-hook-form';
import { Button } from '@baechan/ui/atoms/button';
import { FormInputPassword } from '@baechan/ui/elements/form/FormInputPassword';
import { PasswordFieldNotice } from '@/entities/auth/ui/PasswordFieldNotice';
import { PasswordRequirementList } from '@/entities/auth/ui/PasswordRequirementList';
import { PasswordConfirmMessage } from '@/entities/auth/ui/PasswordConfirmMessage';
import { useDelayedLoading } from '@baechan/ui/lib/hooks/useDelayedLoading';
import { MUTATION_PROGRESS_DELAY_MS } from '@/shared/config/const';
import { TEXTS } from '@/shared/config/texts';
import { useChangePassword } from '@/features/auth/password-change/hooks/useChangePassword';

export function ChangePasswordForm() {
  const { form, onSubmit, isPending, currentPasswordFeedback, passwordFeedback } =
    useChangePassword();
  const showPending = useDelayedLoading(isPending, MUTATION_PROGRESS_DELAY_MS);

  return (
    <FormProvider {...form}>
      <form
        onSubmit={onSubmit}
        className="space-y-4"
        noValidate
        data-pending-grace={isPending && !showPending}
      >
        <FormInputPassword
          name="currentPassword"
          label={TEXTS.labels.currentPassword}
          required
          disabled={isPending}
          placeholder={TEXTS.placeholders.password}
          {...currentPasswordFeedback.inputProps}
          belowInput={<PasswordFieldNotice {...currentPasswordFeedback.noticeProps} />}
        />
        <FormInputPassword
          name="newPassword"
          label={TEXTS.labels.newPassword}
          required
          disabled={isPending}
          placeholder={TEXTS.placeholders.password}
          {...passwordFeedback.passwordInputProps}
          belowInput={
            <>
              <PasswordFieldNotice {...passwordFeedback.passwordNoticeProps} />
              <PasswordRequirementList {...passwordFeedback.requirementListProps} />
            </>
          }
        />
        <FormInputPassword
          name="confirmPassword"
          label={TEXTS.labels.confirmPassword}
          required
          disabled={isPending}
          placeholder={TEXTS.placeholders.confirmPassword}
          {...passwordFeedback.confirmInputProps}
          belowInput={
            <>
              <PasswordFieldNotice {...passwordFeedback.confirmNoticeProps} />
              <PasswordConfirmMessage {...passwordFeedback.confirmMessageProps} />
            </>
          }
        />
        <Button type="submit" className="w-full h-11" disabled={isPending}>
          {showPending
            ? TEXTS.accountSettings.changePasswordSubmitting
            : TEXTS.accountSettings.changePasswordSubmit}
        </Button>
      </form>
    </FormProvider>
  );
}
