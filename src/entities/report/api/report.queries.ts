import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { reportApi } from '@/entities/report/api/report.api';
import {
  handleReportOutcomeUnknown,
  handleReportTargetGone,
  reportKeys,
  reportMutationKeys,
} from '@/entities/report/api/report.keys';
import type {
  CreateReportRequest,
  PendingReports,
  ReportTarget,
} from '@/entities/report/model/report.dto';
import { ReportUtil } from '@/entities/report/utils/report.util';
import { TEXTS } from '@/shared/config/texts';
import {
  MUTATION_ERROR_POLICY,
  resolveErrorToast,
} from '@/shared/lib/react-query/config/error-toast';
import { assertMutationAuthEpochUnchanged } from '@/shared/lib/react-query/config/mutation-auth-epoch';
import { shouldRetryIdempotentMutation } from '@/shared/lib/react-query/config/retry-policy';
import { ErrorUtil } from '@/shared/utils/error.util';
import { toast } from '@baechan/ui/lib/toast/toast';

/**
 * 운영자가 아직 처리하지 않은 내 신고. 메뉴를 열 때마다 새로 받는다(staleTime 0) - 처리되면 다시 신고할 수 있다. 실패해도
 * 알리지 않는다 - "신고하기"가 그대로 보이고, 또 신고해도 서버가 한 건으로 둔다.
 */
export const usePendingReportsQuery = () => {
  return useQuery({
    queryKey: reportKeys.pending,
    queryFn: () => reportApi.fetchPendingReports(),
    staleTime: 0,
    meta: { manualErrorHandling: true },
  });
};

interface CreateReportVariables extends Pick<CreateReportRequest, 'reason' | 'detail'> {
  target: ReportTarget;
}

/** 그 사이 볼 수 없게 된 것은 실패가 아니라 더 할 일이 없는 것이다 */
type CreateReportResult = 'received' | 'gone';

export const useCreateReportMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: reportMutationKeys.create,
    // 처리하지 않은 내 신고가 이미 있으면 서버가 그대로 성공으로 답한다
    retry: shouldRetryIdempotentMutation,
    mutationFn: async (
      { target: { targetType, targetId }, reason, detail }: CreateReportVariables,
      context
    ): Promise<CreateReportResult> => {
      assertMutationAuthEpochUnchanged(context);

      try {
        await reportApi.createReport({ targetType, targetId, reason, detail });

        return 'received';
      } catch (error) {
        if (ReportUtil.isTargetGone(error)) {
          return 'gone';
        }

        throw error;
      }
    },
    meta: { manualErrorHandling: true },
    onSuccess: (result, { target }) => {
      if (result === 'gone') {
        toast.info(TEXTS.messages.info.reportTargetGone(target.targetType));
        handleReportTargetGone(queryClient, target);

        return;
      }

      toast.success(TEXTS.messages.success.reportReceived);
      // 메뉴를 열면 새로 받지만, 받는 동안에도 "신고함"으로 보이게 바꿔 둔다
      queryClient.setQueryData<PendingReports>(reportKeys.pending, (reports) =>
        ReportUtil.addPending(reports, target)
      );
    },
    onError: (error) => {
      if (ErrorUtil.isOutcomeUnknown(error)) {
        handleReportOutcomeUnknown(queryClient);
      }

      // 전역 안내는 요청 한도를 가장 먼저 보고 "몇 시 이후에"라고 말한다 - 신고에서만 쓰는 문구가 있으면 그것을 먼저 쓰고,
      // 나머지는 전역과 같은 판정을 따른다
      const failureMessage = ReportUtil.resolveFailureMessage(error);

      if (failureMessage) {
        toast.error(failureMessage);

        return;
      }

      const decision = resolveErrorToast(error, undefined, MUTATION_ERROR_POLICY);

      if (!decision.silent) {
        toast.error(decision.message, { id: decision.id, duration: decision.duration });
      }
    },
  });
};
