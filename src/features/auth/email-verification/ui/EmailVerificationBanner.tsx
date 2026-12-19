import { Button } from '@baechan/ui/atoms/button';
import { Callout } from '@baechan/ui/elements/Callout';
import { useAccount } from '@/entities/account/hooks/useAccount';
import { useResendEmailVerification } from '@/features/auth/email-verification/hooks/useResendEmailVerification';
import { TEXTS } from '@/shared/config/texts';

/** 계정이 이메일 미인증 상태일 때만 렌더링되는 안내 + 재발송 버튼. */
export const EmailVerificationBanner = () => {
  const { account } = useAccount();
  const { handleResend, isPending } = useResendEmailVerification(account?.email ?? '');

  if (!account || account.emailVerified) {
    return null;
  }

  return (
    <Callout
      variant="warning"
      action={
        <Button variant="outline" size="sm" disabled={isPending} onClick={handleResend}>
          {isPending
            ? TEXTS.accountSettings.emailVerificationResending
            : TEXTS.accountSettings.emailVerificationResend}
        </Button>
      }
    >
      {TEXTS.accountSettings.emailVerificationNeeded}
    </Callout>
  );
};
