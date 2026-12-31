import { Flag } from 'lucide-react';
import { DropdownMenuItem } from '@baechan/ui/atoms/dropdown-menu';
import type { ReportTarget } from '@/entities/report/model/report.dto';
import { useReportMenuItem } from '@/features/report/create/hooks/useReportMenuItem';
import { TEXTS } from '@/shared/config/texts';

/**
 * 남의 글·댓글 메뉴의 "신고하기". 처리 전인 내 신고가 있으면 "신고함"이고 누를 수 없다. 메뉴가 열려 있는 동안만 마운트되므로
 * 카드나 댓글마다 신고 상태를 조회하지 않는다.
 */
export function ReportMenuItem(target: ReportTarget) {
  const { isPending, openReport } = useReportMenuItem(target);

  return (
    <DropdownMenuItem onClick={openReport} disabled={isPending}>
      <Flag className="mr-2 h-4 w-4" />
      {isPending ? TEXTS.report.pending : TEXTS.report.open}
    </DropdownMenuItem>
  );
}
