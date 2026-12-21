import type { QueryClient } from '@tanstack/react-query';
import { isUnusedFailedQuery } from '@/shared/lib/react-query/unused-failed-query';

const rootKey = ['notifications'] as const;

export const notificationKeys = {
  root: rootKey,
  list: [...rootKey, 'list'] as const,
  summary: [...rootKey, 'summary'] as const,
};

export const notificationMutationKeys = {
  root: rootKey,
  seen: [...rootKey, 'seen'] as const,
  read: [...rootKey, 'read'] as const,
};

export const notificationInvalidateQueries = {
  list: (queryClient: QueryClient) => {
    queryClient.invalidateQueries({ queryKey: notificationKeys.list });
  },
  summary: (queryClient: QueryClient) => {
    queryClient.invalidateQueries({ queryKey: notificationKeys.summary });
  },
};

/** 데이터 없이 실패한 알림 목록. 목록을 보여 주던 화면이나 펼침 창을 떠날 때 지운다(isUnusedFailedQuery 주석 참고). */
export const notificationRemoveQueries = {
  erroredList: (queryClient: QueryClient) => {
    queryClient.removeQueries({
      queryKey: notificationKeys.list,
      exact: true,
      predicate: isUnusedFailedQuery,
    });
  },
};

/** 새 알림이 왔을 때 - 종의 숫자를 다시 세고, 알림 목록이 열려 있으면 그것도 다시 받는다 */
export const handleNotificationReceived = (queryClient: QueryClient) => {
  notificationInvalidateQueries.list(queryClient);
  notificationInvalidateQueries.summary(queryClient);
};

/**
 * 확인 요청이 끝났을 때 - 성공이든 실패든 서버가 센 수로 맞춘다. 읽음 요청과 겹치면 마지막 하나가 끝날 때만 센다 -
 * 먼저 세면 아직 확인으로 바뀌지 않은 수가 잠깐 다시 보인다. onSettled가 불리는 시점엔 자기 자신도 아직 진행 중이라
 * 1이면 남은 요청이 없다.
 */
export const handleNotificationSeenSettled = (queryClient: QueryClient) => {
  if (queryClient.isMutating({ mutationKey: notificationMutationKeys.root }) === 1) {
    notificationInvalidateQueries.summary(queryClient);
  }
};

/**
 * 읽음 요청이 끝났을 때 - 먼저 지운 점을 서버 기준으로 맞춘다. 읽으면 확인한 것도 되는데, 그 알림이 숫자에 들어
 * 있었는지는 화면이 몰라 숫자도 다시 센다.
 */
export const handleNotificationReadSettled = (queryClient: QueryClient) => {
  notificationInvalidateQueries.list(queryClient);
  handleNotificationSeenSettled(queryClient);
};
