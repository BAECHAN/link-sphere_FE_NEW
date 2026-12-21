import {
  useMutation,
  useQuery,
  useQueryClient,
  useSuspenseInfiniteQuery,
  type InfiniteData,
} from '@tanstack/react-query';
import { notificationApi } from '@/entities/notification/api/notification.api';
import {
  handleNotificationReadSettled,
  handleNotificationSeenSettled,
  notificationKeys,
  notificationMutationKeys,
} from '@/entities/notification/api/notification.keys';
import { NOTIFICATION_PAGE_SIZE } from '@/entities/notification/config/notification.const';
import type {
  InboxNotification,
  NotificationListResponse,
  NotificationSummary,
} from '@/entities/notification/model/notification.dto';
import { assertMutationAuthEpochUnchanged } from '@/shared/lib/react-query/config/mutation-auth-epoch';
import { shouldRetryIdempotentMutation } from '@/shared/lib/react-query/config/retry-policy';

/**
 * 종의 숫자와 읽지 않은 알림. 앱을 열 때, 알림이 왔을 때, 센 지 3분(기본 staleTime)이 지나 화면으로 돌아왔거나 이 쿼리를
 * 쓰는 화면이 새로 그려졌을 때 다시 센다(docs/NOTIFICATION-INBOX.md §5). 화면이 스스로 세는 것이라 실패해도 알리지 않는다 - 숫자만 그대로 남는다.
 */
export const useNotificationSummaryQuery = ({ enabled }: { enabled: boolean }) => {
  return useQuery({
    queryKey: notificationKeys.summary,
    queryFn: () => notificationApi.fetchSummary(),
    enabled,
    meta: { manualErrorHandling: true },
  });
};

/** 알림함을 열 때마다 새로 받는다(staleTime 0) - 받아 둔 목록을 보여 주면 숫자가 센 새 알림이 목록에 없을 수 있다 */
export const useSuspenseNotificationsInfiniteQuery = () => {
  return useSuspenseInfiniteQuery({
    queryKey: notificationKeys.list,
    queryFn: ({ pageParam }: { pageParam: string | null }) =>
      notificationApi.fetchNotifications({
        cursor: pageParam ?? undefined,
        size: NOTIFICATION_PAGE_SIZE,
      }),
    initialPageParam: null,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    staleTime: 0,
    select: ({ pages }) => pages.flatMap((page) => page.content),
  });
};

/** 알림함을 열어 확인했다고 남긴다 - 종의 숫자를 바로 지우고, 끝나면 서버가 센 수로 맞춘다 */
export const useMarkNotificationsSeenMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: notificationMutationKeys.seen,
    retry: shouldRetryIdempotentMutation,
    mutationFn: (throughId: InboxNotification['id'], context) => {
      assertMutationAuthEpochUnchanged(context);

      return notificationApi.markSeen(throughId);
    },
    meta: { manualErrorHandling: true },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: notificationKeys.summary });
      queryClient.setQueryData<NotificationSummary>(
        notificationKeys.summary,
        (summary) => summary && { ...summary, unseenCount: 0 }
      );
    },
    onSettled: () => {
      handleNotificationSeenSettled(queryClient);
    },
  });
};

/** 알림을 읽었다고 남긴다 - 목록의 점을 바로 지우고, 끝나면 점과 숫자를 서버 기준으로 맞춘다 */
export const useMarkNotificationsReadMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: notificationMutationKeys.read,
    retry: shouldRetryIdempotentMutation,
    mutationFn: (ids: InboxNotification['id'][], context) => {
      assertMutationAuthEpochUnchanged(context);

      return notificationApi.markRead(ids);
    },
    meta: { manualErrorHandling: true },
    onMutate: async (ids) => {
      const readIds = new Set(ids);

      await queryClient.cancelQueries({ queryKey: notificationKeys.summary });
      queryClient.setQueryData<NotificationSummary>(
        notificationKeys.summary,
        (summary) =>
          summary && { ...summary, unread: summary.unread.filter(({ id }) => !readIds.has(id)) }
      );
      queryClient.setQueryData<InfiniteData<NotificationListResponse>>(
        notificationKeys.list,
        (list) =>
          list && {
            ...list,
            pages: list.pages.map((page) => ({
              ...page,
              content: page.content.map((notification) =>
                readIds.has(notification.id) ? { ...notification, isRead: true } : notification
              ),
            })),
          }
      );
    },
    onSettled: () => {
      handleNotificationReadSettled(queryClient);
    },
  });
};
