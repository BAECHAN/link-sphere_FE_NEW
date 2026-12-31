import { Button } from '@baechan/ui/atoms/button';
import { SentenceText } from '@baechan/ui/atoms/sentence-text';
import { useDelayedLoading } from '@baechan/ui/lib/hooks/useDelayedLoading';
import { MUTATION_PROGRESS_DELAY_MS } from '@/shared/config/const';
import { TEXTS } from '@/shared/config/texts';
import { useLogoutAll } from '@/features/auth/logout-all/hooks/useLogoutAll';

export function LogoutAllSection() {
  const { handleLogoutAll, isPending } = useLogoutAll();
  const showPending = useDelayedLoading(isPending, MUTATION_PROGRESS_DELAY_MS);

  return (
    <div className="space-y-3" data-pending-grace={isPending && !showPending}>
      <h2 className="text-subsection-title">{TEXTS.accountSettings.logoutAllSectionTitle}</h2>
      <p className="text-sm text-fg-neutral-muted">
        <SentenceText>{TEXTS.accountSettings.logoutAllSectionDescription}</SentenceText>
      </p>
      <Button
        type="button"
        variant="outline"
        className="w-full h-11"
        disabled={isPending}
        onClick={handleLogoutAll}
      >
        {showPending
          ? TEXTS.accountSettings.logoutAllSubmitting
          : TEXTS.accountSettings.logoutAllSubmit}
      </Button>
    </div>
  );
}
