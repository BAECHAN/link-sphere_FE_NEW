import { useQueryClient } from '@tanstack/react-query';
import { handleModerationNotificationOpen } from '@/entities/appeal/api/appeal.keys';
import {
  useMarkNotificationsReadMutation,
  useSuspenseNotificationsInfiniteQuery,
} from '@/entities/notification/api/notification.queries';
import type { InboxNotification } from '@/entities/notification/model/notification.dto';
import { NotificationUtil } from '@/entities/notification/utils/notification.util';
import { useOpenNotifiedComment } from '@/features/comment/open/hooks/useOpenNotifiedComment';
import { useMarkNotificationsSeen } from '@/features/notification/read/hooks/useMarkNotificationsSeen';
import { useIntersectionObserver } from '@/shared/hooks/useIntersectionObserver';

interface UseNotificationListProps {
  /** 최근 몇 건만 보일지. 정하면 다음 쪽을 받지 않는다 */
  limit?: number;
  /** 알림을 눌러 다른 화면으로 갈 때 불린다 */
  onOpenNotification?: () => void;
}

/**
 * 알림 목록과 무한 스크롤. 목록이 보이면 확인한 것으로, 알림을 누르면 읽은 것으로 바꾼다.
 * useSuspenseNotificationsInfiniteQuery를 호출하므로 사용하는 컴포넌트가 Suspense에 의해 정지될 수 있다.
 */
export const useNotificationList = ({ limit, onOpenNotification }: UseNotificationListProps) => {
  const queryClient = useQueryClient();
  const {
    data: allNotifications,
    fetchNextPage,
    hasNextPage: hasServerNextPage,
    isFetching,
    isFetchingNextPage,
    failureReason,
  } = useSuspenseNotificationsInfiniteQuery();
  const { mutate: markRead } = useMarkNotificationsReadMutation();
  const openNotifiedComment = useOpenNotifiedComment();

  const notifications = limit ? allNotifications.slice(0, limit) : allNotifications;
  const hasNextPage = hasServerNextPage && !limit;

  useMarkNotificationsSeen({ newestId: notifications[0]?.id, isFetching });

  // 실패하면 자동으로 다시 받지 않는다(docs/POST.md 무한 스크롤)
  const canFetchNextPage = hasNextPage && !isFetching && !failureReason;
  const isNextPageFailed = hasNextPage && !isFetching && Boolean(failureReason);

  const observerRef = useIntersectionObserver({
    onIntersect: () => {
      if (canFetchNextPage) {
        fetchNextPage();
      }
    },
    enabled: canFetchNextPage,
    rootMargin: '0px 0px 1200px 0px',
  });

  const readNotification = ({ id, isRead }: InboxNotification) => {
    if (!isRead) {
      markRead([id]);
    }
  };

  const openNotification = (notification: InboxNotification) => {
    const { postId, commentId } = notification;

    // 댓글이 화면에 나오면 읽음으로 바뀌지만(useReadListedNotifications), 요약에는 최근 100건만 실려 오래된 알림은
    // 거기서 찾지 못한다
    readNotification(notification);

    if (NotificationUtil.isModeration(notification)) {
      handleModerationNotificationOpen(queryClient);
    }

    // 글 id가 없으면 링크가 운영 원칙으로 옮긴다(NotificationItem)
    if (postId) {
      openNotifiedComment({ postId, commentId: commentId ?? undefined });
    }

    onOpenNotification?.();
  };

  const openNotificationInNewTab = (notification: InboxNotification) => {
    // 댓글 알림은 새로 열린 화면이 댓글을 보여 주며 읽음으로 바꾼다. 운영자가 보낸 알림은 바꿔 줄 화면이 없다
    if (NotificationUtil.isModeration(notification)) {
      readNotification(notification);
    }
  };

  const retryNextPage = () => {
    fetchNextPage();
  };

  return {
    notifications,
    hasNextPage,
    isFetchingNextPage,
    isNextPageFailed,
    retryNextPage,
    observerRef,
    openNotification,
    openNotificationInNewTab,
  };
};
