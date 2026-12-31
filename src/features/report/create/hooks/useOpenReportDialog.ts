import { useAccountQuery } from '@/entities/account/api/account.queries';
import { useAuthGuard } from '@/entities/auth/hooks/useAuthGuard';
import type { ReportTarget } from '@/entities/report/model/report.dto';
import { ReportUtil } from '@/entities/report/utils/report.util';
import {
  REPORT_DIALOG_KEY,
  useReportDialogStore,
} from '@/features/report/create/hooks/reportDialog.store';
import { useBackClosableOverlayOpen } from '@/shared/hooks/useBackClosableOverlay';
import { toast } from '@baechan/ui/lib/toast/toast';

/** 신고 창 열기. 창은 RootLayout의 GlobalReportDialog 하나가 그리고, 여기서는 대상을 넣고 열기만 한다 */
export function useOpenReportDialog() {
  const guard = useAuthGuard();
  const { data: account } = useAccountQuery();
  const openOverlay = useBackClosableOverlayOpen(REPORT_DIALOG_KEY);
  const setTarget = useReportDialogStore((state) => state.setTarget);

  return (target: ReportTarget) => {
    guard(() => {
      const blockMessage = account && ReportUtil.resolveAccountBlockMessage(account);

      if (blockMessage) {
        toast.error(blockMessage);

        return;
      }

      openOverlay({ onAccept: () => setTarget(target) });
    });
  };
}
