import { Loader2 } from 'lucide-react';
import { useRemoveErroredNotificationsOnLeave } from '@/entities/notification/hooks/useRemoveErroredNotificationsOnLeave';
import { useNotificationList } from '@/widgets/notification/notification-list/hooks/useNotificationList';
import { NotificationItem } from '@/widgets/notification/notification-list/ui/NotificationItem';
import { NotificationListSkeleton } from '@/widgets/notification/notification-list/ui/NotificationListSkeleton';
import { AsyncBoundary } from '@/shared/ui/elements/AsyncBoundary';
import { DelayedFallback } from '@baechan/ui/elements/DelayedFallback';
import { EmptyState } from '@baechan/ui/elements/EmptyState';
import { ErrorState } from '@baechan/ui/elements/ErrorState';
import { LoadMoreError } from '@baechan/ui/elements/LoadMoreError';
import { TEXTS } from '@/shared/config/texts';

interface NotificationListProps {
  /** 최근 몇 건만 보일지. 정하지 않으면 스크롤해 끝까지 본다 */
  limit?: number;
  /** 알림을 눌러 그 댓글로 갈 때 불린다. 펼침 창이 스스로 닫는 데 쓴다 */
  onOpenNotification?: () => void;
}

/** 알림 목록. 종 아래 펼침 창과 알림 화면이 함께 쓴다 */
export function NotificationList(props: NotificationListProps) {
  // 에러 경계 밖에서 불러야 목록이 에러를 던진 채로 떠나도 정리가 돈다
  useRemoveErroredNotificationsOnLeave();

  return (
    <AsyncBoundary
      loadingFallback={
        // 뼈대가 나오기 전에도 자리를 잡아 둔다 - 펼침 창이 납작하게 열렸다가 늘어나지 않게 한다
        <div className="min-h-60">
          <DelayedFallback>
            <NotificationListSkeleton />
          </DelayedFallback>
        </div>
      }
      errorFallback={() => <ErrorState>{TEXTS.notification.loadError}</ErrorState>}
    >
      <NotificationListContent {...props} />
    </AsyncBoundary>
  );
}

function NotificationListContent(props: NotificationListProps) {
  const {
    notifications,
    hasNextPage,
    isFetchingNextPage,
    isNextPageFailed,
    retryNextPage,
    observerRef,
    openNotification,
  } = useNotificationList(props);

  if (notifications.length === 0) {
    return <EmptyState className="text-sm">{TEXTS.notification.empty}</EmptyState>;
  }

  return (
    <>
      <ul className="divide-y divide-stroke-neutral-subtle">
        {notifications.map((notification) => (
          <li key={notification.id}>
            <NotificationItem notification={notification} onOpen={openNotification} />
          </li>
        ))}
      </ul>

      {isNextPageFailed && <LoadMoreError onRetry={retryNextPage} />}
      {hasNextPage && !isNextPageFailed && (
        <div ref={observerRef} className="flex justify-center p-4">
          {isFetchingNextPage && <Loader2 className="size-6 animate-spin text-fg-neutral-muted" />}
        </div>
      )}
    </>
  );
}
