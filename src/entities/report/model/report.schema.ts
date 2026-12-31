import * as z from 'zod/mini';
import { REPORT_DETAIL_MAX_LENGTH, REPORT_REASONS } from '@/entities/report/config/report.contract';
import { ReportUtil } from '@/entities/report/utils/report.util';
import { TEXTS } from '@/shared/config/texts';

/** 신고 창. 설명은 서버처럼 앞뒤 공백을 떼고, 설명을 적는 이유를 골랐을 때만 본다 */
export const createReportSchema = z
  .object({
    // 아무것도 고르지 않은 라디오의 값은 null이다(react-hook-form 7.92.0 getRadioValue)
    reason: z.pipe(
      z.nullable(z.string()),
      z.enum(REPORT_REASONS, { error: TEXTS.validation.reportReasonRequired })
    ),
    detail: z.string().check(z.trim()),
  })
  .check(
    z.refine(({ reason, detail }) => !ReportUtil.needsDetail(reason) || detail.length > 0, {
      message: TEXTS.validation.reportDetailRequired,
      path: ['detail'],
    }),
    z.refine(
      ({ reason, detail }) =>
        !ReportUtil.needsDetail(reason) || detail.length <= REPORT_DETAIL_MAX_LENGTH,
      {
        message: TEXTS.validation.reportDetailTooLong(REPORT_DETAIL_MAX_LENGTH),
        path: ['detail'],
      }
    )
  );

export type CreateReportInput = z.input<typeof createReportSchema>;
export type CreateReport = z.output<typeof createReportSchema>;
