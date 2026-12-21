import {
  useMarkNotificationsReadMutation,
  useSuspenseNotificationsInfiniteQuery,
} from '@/entities/notification/api/notification.queries';
import type { InboxNotification } from '@/entities/notification/model/notification.dto';
import { useOpenNotifiedComment } from '@/features/comment/open/hooks/useOpenNotifiedComment';
import { useMarkNotificationsSeen } from '@/features/notification/read/hooks/useMarkNotificationsSeen';
import { useIntersectionObserver } from '@/shared/hooks/useIntersectionObserver';

interface UseNotificationListProps {
  /** 최근 몇 건만 보일지. 정하면 다음 쪽을 받지 않는다 */
  limit?: number;
  /** 알림을 눌러 그 댓글로 갈 때 불린다 */
  onOpenNotification?: () => void;
}

/**
 * 알림 목록과 무한 스크롤. 목록이 보이면 확인한 것으로, 알림을 누르면 읽은 것으로 바꾼다.
 * useSuspenseNotificationsInfiniteQuery를 호출하므로 사용하는 컴포넌트가 Suspense에 의해 정지될 수 있다.
 */
export const useNotificationList = ({ limit, onOpenNotification }: UseNotificationListProps) => {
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

  const openNotification = ({ id, postId, commentId, isRead }: InboxNotification) => {
    // 댓글이 화면에 나오면 읽음으로 바뀌지만(useReadListedNotifications), 요약에는 최근 100건만 실려 오래된 알림은
    // 거기서 찾지 못한다
    if (!isRead) {
      markRead([id]);
    }

    openNotifiedComment({ postId, commentId });
    onOpenNotification?.();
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
  };
};
