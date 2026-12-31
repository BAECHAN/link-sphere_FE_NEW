import type { ReportReason } from '@/entities/report/model/report.dto';

// BE 요청 본문과 같아야 하는 값(BE ReportRequest). 손으로 두고 report.contract.test.ts가 스펙과 대조한다
// (docs/OPENAPI-CODEGEN.md §5-6)

/** 신고 이유. 신고 창에 보이는 순서다 */
export const REPORT_REASONS = [
  'SPAM',
  'ABUSE',
  'SEXUAL',
  'NONCONSENSUAL_IMAGE',
  'PRIVACY',
  'FRAUD',
  'SELF_HARM',
  'RIGHTS',
  'OTHER',
] as const satisfies readonly ReportReason[];

export const REPORT_DETAIL_MAX_LENGTH = 500;
