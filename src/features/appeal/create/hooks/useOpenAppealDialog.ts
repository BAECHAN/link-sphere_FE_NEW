import { useAuthGuard } from '@/entities/auth/hooks/useAuthGuard';
import type { AppealTarget } from '@/entities/appeal/model/appeal.dto';
import {
  APPEAL_DIALOG_KEY,
  useAppealDialogStore,
} from '@/features/appeal/create/hooks/appealDialog.store';
import { useBackClosableOverlayOpen } from '@/shared/hooks/useBackClosableOverlay';

/** "다시 봐 달라고 하기" 창 열기. 창은 RootLayout의 GlobalAppealDialog 하나가 그리고, 여기서는 대상을 넣고 열기만 한다 */
export function useOpenAppealDialog() {
  const guard = useAuthGuard();
  const openOverlay = useBackClosableOverlayOpen(APPEAL_DIALOG_KEY);
  const setTarget = useAppealDialogStore((state) => state.setTarget);

  return (target: AppealTarget) => {
    guard(() => {
      openOverlay({ onAccept: () => setTarget(target) });
    });
  };
}
