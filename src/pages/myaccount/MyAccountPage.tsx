import { Divider } from '@baechan/ui/atoms/divider';
import { LogoutAllSection } from '@/features/auth/logout-all/ui/LogoutAllSection';
import { ChangePasswordForm } from '@/features/auth/password-change/ui/ChangePasswordForm';
import { DeleteAccountSection } from '@/features/account/delete/ui/DeleteAccountSection';
import { EmailVerificationBanner } from '@/features/auth/email-verification/ui/EmailVerificationBanner';
import { UpdateAccountForm } from '@/features/account/update/ui/UpdateAccountForm';
import { TEXTS } from '@/shared/config/texts';

export function MyAccountPage() {
  return (
    <div className="w-full max-w-md mx-auto space-y-6">
      <h1 className="text-screen-title">{TEXTS.accountSettings.title}</h1>

      <EmailVerificationBanner />

      <div className="space-y-3">
        <h2 className="text-subsection-title">{TEXTS.mypage.title}</h2>
        <p className="text-sm text-fg-neutral-muted">{TEXTS.mypage.description}</p>
        <UpdateAccountForm />
      </div>

      <Divider />

      <div className="space-y-3">
        <h2 className="text-subsection-title">{TEXTS.accountSettings.passwordSectionTitle}</h2>
        <ChangePasswordForm />
      </div>

      <Divider />

      <LogoutAllSection />

      <Divider />

      <DeleteAccountSection />
    </div>
  );
}
