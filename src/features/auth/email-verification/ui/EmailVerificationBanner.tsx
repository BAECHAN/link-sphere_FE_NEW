import { Button } from '@baechan/ui/atoms/button';
import { SentenceText } from '@baechan/ui/atoms/sentence-text';
import { Callout } from '@baechan/ui/elements/Callout';
import { useAccount } from '@/entities/account/hooks/useAccount';
import { useResendEmailVerification } from '@/features/auth/email-verification/hooks/useResendEmailVerification';
import { useDelayedLoading } from '@baechan/ui/lib/hooks/useDelayedLoading';
import { MUTATION_PROGRESS_DELAY_MS } from '@/shared/config/const';
import { TEXTS } from '@/shared/config/texts';

/** 계정이 이메일 미인증 상태일 때만 렌더링되는 안내 + 재발송 버튼. */
export const EmailVerificationBanner = () => {
  const { account } = useAccount();
  const { handleResend, isPending } = useResendEmailVerification(account?.email ?? '');
  const showPending = useDelayedLoading(isPending, MUTATION_PROGRESS_DELAY_MS);

  if (!account || account.emailVerified) {
    return null;
  }

  return (
    <Callout
      variant="warning"
      action={
        <Button
          variant="outline"
          size="sm"
          disabled={isPending}
          data-pending-grace={isPending && !showPending}
          onClick={handleResend}
        >
          {showPending
            ? TEXTS.accountSettings.emailVerificationResending
            : TEXTS.accountSettings.emailVerificationResend}
        </Button>
      }
    >
      <SentenceText>{TEXTS.accountSettings.emailVerificationNeeded}</SentenceText>
    </Callout>
  );
};
