import { usePendingReportsQuery } from '@/entities/report/api/report.queries';
import type { ReportTarget } from '@/entities/report/model/report.dto';
import { ReportUtil } from '@/entities/report/utils/report.util';
import { useOpenReportDialog } from '@/features/report/create/hooks/useOpenReportDialog';

/** 메뉴의 "신고하기"가 보여 줄 상태와 창 열기 */
export function useReportMenuItem(target: ReportTarget) {
  const { data: pendingReports } = usePendingReportsQuery();
  const openReportDialog = useOpenReportDialog();

  return {
    isPending: ReportUtil.isPending(pendingReports, target),
    openReport: () => openReportDialog(target),
  };
}
