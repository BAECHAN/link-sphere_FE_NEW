import type { QueryClient } from '@tanstack/react-query';
import type { ReportTarget } from '@/entities/report/model/report.dto';
import { commentInvalidateQueries } from '@/entities/comment/@x/report';
import { postInvalidateQueries } from '@/entities/post/@x/report';

const rootKey = ['reports'] as const;

export const reportKeys = {
  root: rootKey,
  pending: [...rootKey, 'pending'] as const,
};

export const reportMutationKeys = {
  create: [...rootKey, 'create'] as const,
};

export const reportInvalidateQueries = {
  pending: (queryClient: QueryClient) => {
    queryClient.invalidateQueries({ queryKey: reportKeys.pending });
  },
};

/** 접수됐는지 모를 때 - 서버가 아는 상태로 맞춘다 */
export const handleReportOutcomeUnknown = (queryClient: QueryClient) => {
  reportInvalidateQueries.pending(queryClient);
};

/** 신고하려던 글·댓글이 그 사이 지워졌거나 볼 수 없게 됐을 때 - 화면에 남지 않게 그 글과 댓글을 다시 받는다 */
export const handleReportTargetGone = (
  queryClient: QueryClient,
  { postId }: Pick<ReportTarget, 'postId'>
) => {
  postInvalidateQueries.detail(queryClient, postId);
  postInvalidateQueries.list(queryClient);
  commentInvalidateQueries.list(queryClient, postId);
};
