import { useEffect, useRef, useSyncExternalStore } from 'react';
import { useMarkNotificationsSeenMutation } from '@/entities/notification/api/notification.queries';
import type { InboxNotification } from '@/entities/notification/model/notification.dto';

interface UseMarkNotificationsSeenProps {
  /** 목록 맨 위에 보이는 알림. 이것까지만 확인으로 바꾸고, 그 뒤에 온 알림은 숫자에 남긴다 */
  newestId: InboxNotification['id'] | undefined;
  /** 목록을 새로 받는 중인지. 받아 둔 옛 목록으로 먼저 보내지 않고 끝난 뒤 한 번만 보낸다 */
  isFetching: boolean;
}

function subscribeToPageVisibility(onChange: () => void) {
  document.addEventListener('visibilitychange', onChange);

  return () => document.removeEventListener('visibilitychange', onChange);
}

function isPageVisible() {
  return document.visibilityState === 'visible';
}

/**
 * 알림 목록이 화면에 보이면 확인했다고 남겨 종의 숫자를 지운다. 숫자가 0이어도 보낸다 - 숫자는 3분까지 옛값이라, 이
 * 목록에서 이미 본 새 알림을 나중에 다시 세게 된다. 탭이 뒤에 있는 동안에는 새 알림이 와서 목록이 바뀌어도 아직 본 것이 아니라, 돌아왔을 때 보낸다.
 */
export function useMarkNotificationsSeen({ newestId, isFetching }: UseMarkNotificationsSeenProps) {
  const { mutate: markSeen } = useMarkNotificationsSeenMutation();
  // 브라우저 API 구독이라 useSyncExternalStore로 읽는다
  // (https://react.dev/reference/react/useSyncExternalStore#subscribing-to-a-browser-api)
  const isVisible = useSyncExternalStore(subscribeToPageVisibility, isPageVisible);
  const markedIdRef = useRef<InboxNotification['id']>(undefined);

  useEffect(
    function markSeenThroughNewest() {
      if (!isVisible || !newestId || isFetching || markedIdRef.current === newestId) {
        return;
      }

      markedIdRef.current = newestId;
      markSeen(newestId);
    },
    [isVisible, newestId, isFetching, markSeen]
  );
}
