import { FormProvider } from 'react-hook-form';
import { Button } from '@baechan/ui/atoms/button';
import { FormInputPassword } from '@baechan/ui/elements/form/FormInputPassword';
import { PasswordFieldNotice } from '@/entities/auth/ui/PasswordFieldNotice';
import { useDelayedLoading } from '@baechan/ui/lib/hooks/useDelayedLoading';
import { MUTATION_PROGRESS_DELAY_MS } from '@/shared/config/const';
import { TEXTS } from '@/shared/config/texts';
import { useDeleteAccount } from '@/features/account/delete/hooks/useDeleteAccount';

export function DeleteAccountSection() {
  const { form, onSubmit, isPending, passwordFeedback } = useDeleteAccount();
  const showPending = useDelayedLoading(isPending, MUTATION_PROGRESS_DELAY_MS);

  return (
    <div className="rounded-lg border border-stroke-critical-solid/30 p-4 space-y-4">
      <div className="space-y-1">
        <h2 className="text-subsection-title text-fg-critical">
          {TEXTS.accountSettings.deleteSectionTitle}
        </h2>
        <p className="text-sm text-fg-neutral-muted">
          {TEXTS.accountSettings.deleteSectionDescription}
        </p>
      </div>
      <FormProvider {...form}>
        <form
          onSubmit={onSubmit}
          className="space-y-4"
          noValidate
          data-pending-grace={isPending && !showPending}
        >
          <FormInputPassword
            name="password"
            label={TEXTS.labels.password}
            required
            disabled={isPending}
            placeholder={TEXTS.placeholders.password}
            {...passwordFeedback.inputProps}
            belowInput={<PasswordFieldNotice {...passwordFeedback.noticeProps} />}
          />
          <Button type="submit" variant="destructive" className="w-full h-11" disabled={isPending}>
            {showPending
              ? TEXTS.accountSettings.deleteSubmitting
              : TEXTS.accountSettings.deleteSubmit}
          </Button>
        </form>
      </FormProvider>
    </div>
  );
}
