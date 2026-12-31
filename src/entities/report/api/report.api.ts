import { specClient } from '@/shared/api/spec-client';
import type { CreateReportRequest, PendingReports } from '@/entities/report/model/report.dto';

export const reportApi = {
  /** 운영자가 아직 처리하지 않은 내 신고의 대상(최근 100개) */
  fetchPendingReports: async (): Promise<PendingReports> => {
    return await specClient.get('/report/pending');
  },

  /** 신고한다. 처리하지 않은 내 신고가 이미 있으면 바뀌지 않고 성공으로 온다 */
  createReport: async (payload: CreateReportRequest): Promise<void> => {
    await specClient.post('/report', { body: payload });
  },
};
