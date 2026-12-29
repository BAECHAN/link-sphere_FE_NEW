import type { QueryClient } from '@tanstack/react-query';
import type { AppealTarget } from '@/entities/appeal/model/appeal.dto';
import { commentInvalidateQueries } from '@/entities/comment/@x/appeal';
import { postInvalidateQueries } from '@/entities/post/@x/appeal';

const rootKey = ['appeals'] as const;

export const appealKeys = {
  root: rootKey,
  list: [...rootKey, 'list'] as const,
};

export const appealMutationKeys = {
  create: [...rootKey, 'create'] as const,
};

export const appealInvalidateQueries = {
  list: (queryClient: QueryClient) => {
    queryClient.invalidateQueries({ queryKey: appealKeys.list });
  },
};

/** 보냈거나, 보냈는지 모를 때 - 서버가 아는 상태로 맞춘다 */
export const handleAppealCreateSettled = (queryClient: QueryClient) => {
  appealInvalidateQueries.list(queryClient);
};

/** 보내려던 글·댓글이 그 사이 다시 보이게 됐거나 지워졌을 때 - 숨긴 표시가 남지 않게 그 글과 댓글을 다시 받는다 */
export const handleAppealTargetNotHidden = (
  queryClient: QueryClient,
  { postId }: Pick<AppealTarget, 'postId'>
) => {
  appealInvalidateQueries.list(queryClient);
  postInvalidateQueries.detail(queryClient, postId);
  postInvalidateQueries.list(queryClient);
  commentInvalidateQueries.list(queryClient, postId);
  commentInvalidateQueries.my(queryClient);
};

/** 운영자가 처리했다는 알림을 눌러 그 글로 갈 때 - 보고 있던 글이면 운영자의 답이 저절로 나타나지 않는다 */
export const handleModerationNotificationOpen = (queryClient: QueryClient) => {
  appealInvalidateQueries.list(queryClient);
};
