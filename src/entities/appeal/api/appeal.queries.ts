import dayjs from 'dayjs';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { appealApi } from '@/entities/appeal/api/appeal.api';
import {
  appealKeys,
  appealMutationKeys,
  handleAppealCreateSettled,
  handleAppealTargetNotHidden,
} from '@/entities/appeal/api/appeal.keys';
import type { Appeal, AppealTarget } from '@/entities/appeal/model/appeal.dto';
import { SERVER_ERROR_CODE } from '@/shared/config/error-code';
import { TEXTS } from '@/shared/config/texts';
import { assertMutationAuthEpochUnchanged } from '@/shared/lib/react-query/config/mutation-auth-epoch';
import { shouldRetryIdempotentMutation } from '@/shared/lib/react-query/config/retry-policy';
import { ApiError } from '@/shared/types/common.type';
import { ErrorUtil } from '@/shared/utils/error.util';
import { toast } from '@baechan/ui/lib/toast/toast';

/**
 * 숨겨져 있는 내 글·댓글의 상태. 숨긴 것이 화면에 나올 때마다 새로 받는다(staleTime 0) - 받아 둔 목록에는 방금 숨긴 것이
 * 없다. 실패해도 알리지 않는다 - 숨긴 이유는 글과 댓글에 실려 있어 그대로 보이고 "다시 봐 달라고 하기"만 빠진다.
 */
export const useAppealsQuery = ({ enabled }: { enabled: boolean }) => {
  return useQuery({
    queryKey: appealKeys.list,
    queryFn: () => appealApi.fetchAppeals(),
    enabled,
    staleTime: 0,
    meta: { manualErrorHandling: true },
  });
};

interface CreateAppealVariables {
  target: AppealTarget;
  message: string;
}

/** 그 사이 되돌려졌거나 지워진 것은 실패가 아니라 더 할 일이 없는 것이다 */
type CreateAppealResult = 'sent' | 'restored' | 'deleted';

const GONE_CODES: (string | undefined)[] = [
  SERVER_ERROR_CODE.POST_NOT_FOUND,
  SERVER_ERROR_CODE.COMMENT_NOT_FOUND,
];

export const useCreateAppealMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: appealMutationKeys.create,
    // 숨겨져 있는 동안 한 번만 저장되고, 이미 보냈으면 서버가 그대로 성공으로 답한다
    retry: shouldRetryIdempotentMutation,
    mutationFn: async (
      { target: { targetType, targetId }, message }: CreateAppealVariables,
      context
    ): Promise<CreateAppealResult> => {
      assertMutationAuthEpochUnchanged(context);

      try {
        await appealApi.createAppeal({ targetType, targetId, message });

        return 'sent';
      } catch (error) {
        if (error instanceof ApiError && error.code === SERVER_ERROR_CODE.CONTENT_NOT_HIDDEN) {
          return 'restored';
        }

        if (error instanceof ApiError && GONE_CODES.includes(error.code)) {
          return 'deleted';
        }

        throw error;
      }
    },
    onSuccess: (result, { target }) => {
      if (result === 'sent') {
        // 다시 받는 동안 "다시 봐 달라고 하기"가 또 보이지 않게 먼저 바꾼다. 보냈다는 글이 그 자리에 나와 토스트는 띄우지 않는다
        queryClient.setQueryData<Appeal[]>(appealKeys.list, (appeals) =>
          appeals?.map((appeal) =>
            appeal.targetType === target.targetType && appeal.targetId === target.targetId
              ? { ...appeal, appealedAt: dayjs().toISOString() }
              : appeal
          )
        );
        handleAppealCreateSettled(queryClient);

        return;
      }

      toast.info(
        result === 'restored'
          ? TEXTS.messages.info.contentAlreadyRestored
          : TEXTS.messages.info.hiddenContentAlreadyDeleted(target.targetType)
      );
      handleAppealTargetNotHidden(queryClient, target);
    },
    onError: (error) => {
      if (ErrorUtil.isOutcomeUnknown(error)) {
        handleAppealCreateSettled(queryClient);
      }
    },
  });
};
