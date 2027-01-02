import type { ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { useRemoveErroredNotificationsOnLeave } from '@/entities/notification/hooks/useRemoveErroredNotificationsOnLeave';
import { useNotificationList } from '@/widgets/notification/notification-list/hooks/useNotificationList';
import { NotificationItem } from '@/widgets/notification/notification-list/ui/NotificationItem';
import { NotificationListSkeleton } from '@/widgets/notification/notification-list/ui/NotificationListSkeleton';
import { AsyncBoundary } from '@/shared/ui/elements/AsyncBoundary';
import { QueryErrorFallback } from '@/shared/ui/elements/QueryErrorFallback';
import { DelayedFallback } from '@baechan/ui/elements/DelayedFallback';
import { EmptyState } from '@baechan/ui/elements/EmptyState';
import { LoadMoreError } from '@baechan/ui/elements/LoadMoreError';
import { TEXTS } from '@/shared/config/texts';

interface NotificationListProps {
  /** 최근 몇 건만 보일지. 정하지 않으면 스크롤해 끝까지 본다 */
  limit?: number;
  /** 알림을 눌러 다른 화면으로 갈 때 불린다. 펼침 창이 스스로 닫는 데 쓴다 */
  onOpenNotification?: () => void;
}

/** 알림 목록. 종 아래 펼침 창과 알림 화면이 함께 쓴다 */
export function NotificationList(props: NotificationListProps) {
  // 에러 경계 밖에서 불러야 목록이 에러를 던진 채로 떠나도 정리가 돈다
  useRemoveErroredNotificationsOnLeave();

  return (
    <AsyncBoundary
      loadingFallback={
        <DelayedFallback>
          <NotificationListSkeleton />
        </DelayedFallback>
      }
      errorFallback={(props) => (
        <CenteredNotice>
          <QueryErrorFallback {...props} message={TEXTS.notification.loadError} />
        </CenteredNotice>
      )}
    >
      <NotificationListContent {...props} />
    </AsyncBoundary>
  );
}

/** 높이가 정해진 펼침 창에서는 남는 자리 가운데에, 알림 화면에서는 제목 아래에 안내를 둔다 */
function CenteredNotice({ children }: { children: ReactNode }) {
  return <div className="flex grow flex-col justify-center">{children}</div>;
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
    openNotificationInNewTab,
  } = useNotificationList(props);

  if (notifications.length === 0) {
    return (
      <CenteredNotice>
        <EmptyState className="text-sm">{TEXTS.notification.empty}</EmptyState>
      </CenteredNotice>
    );
  }

  return (
    <>
      <ul className="divide-y divide-stroke-neutral-subtle">
        {notifications.map((notification) => (
          <li key={notification.id}>
            <NotificationItem
              notification={notification}
              onOpen={openNotification}
              onOpenInNewTab={openNotificationInNewTab}
            />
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
