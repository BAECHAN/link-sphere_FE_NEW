import { useEffect } from 'react';
import { useOpenNotifiedComment, type NotifiedComment } from '@/app/hooks/useOpenNotifiedComment';

type NotificationClickMessage = NotifiedComment & { type: 'NOTIFICATION_CLICK' };

// Firebase SDK도 같은 통로로 다른 모양의 메시지를 보내므로 우리 것만 고른다
function isNotificationClickMessage(data: unknown): data is NotificationClickMessage {
  const message = data as Partial<NotificationClickMessage> | null;

  return message?.type === 'NOTIFICATION_CLICK' && typeof message.postId === 'string';
}

/**
 * 시스템 알림을 누르면 서비스 워커(public/firebase-messaging-sw.js)가 이미 열려 있는 화면에 어느 댓글인지 메시지로
 * 알린다. 그 댓글로 옮기는 일은 화면이 한다 - 워커는 자기가 맡지 않은 화면을 이동시킬 수 없고, 같은 글이 열려 있으면
 * 주소 끝만 바꿔 새 댓글을 받지 못한다(docs/FCM-PUSH-NOTIFICATION.md §5).
 */
export function useNotificationClickMessage() {
  const openNotifiedComment = useOpenNotifiedComment();

  useEffect(
    function openCommentOnNotificationClick() {
      if (!('serviceWorker' in navigator)) {
        return;
      }

      const { serviceWorker } = navigator;

      function handleMessage(event: MessageEvent) {
        if (isNotificationClickMessage(event.data)) {
          openNotifiedComment(event.data);
        }
      }

      serviceWorker.addEventListener('message', handleMessage);

      return () => serviceWorker.removeEventListener('message', handleMessage);
    },
    [openNotifiedComment]
  );
}
