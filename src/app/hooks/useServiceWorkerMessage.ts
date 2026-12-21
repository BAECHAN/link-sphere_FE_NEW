import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { handleNotificationReceived } from '@/entities/notification/api/notification.keys';
import {
  useOpenNotifiedComment,
  type NotifiedComment,
} from '@/features/comment/open/hooks/useOpenNotifiedComment';
import { useNotifiedCommentsStore } from '@/shared/store/notifiedComments.store';

type NotificationClickMessage = NotifiedComment & { type: 'NOTIFICATION_CLICK' };
type NotificationReceivedMessage = Required<NotifiedComment> & { type: 'NOTIFICATION_RECEIVED' };

// Firebase SDK도 같은 통로로 다른 모양의 메시지를 보내므로 우리 것만 고른다
function isNotificationClickMessage(data: unknown): data is NotificationClickMessage {
  const message = data as Partial<NotificationClickMessage> | null;

  return message?.type === 'NOTIFICATION_CLICK' && typeof message.postId === 'string';
}

function isNotificationReceivedMessage(data: unknown): data is NotificationReceivedMessage {
  const message = data as Partial<NotificationReceivedMessage> | null;

  return (
    message?.type === 'NOTIFICATION_RECEIVED' &&
    typeof message.postId === 'string' &&
    typeof message.commentId === 'string'
  );
}

/**
 * 서비스 워커(public/firebase-messaging-sw.js)가 이미 열려 있는 화면에 보내는 메시지를 받는다.
 * - 시스템 알림을 눌렀을 때: 그 댓글로 옮긴다. 이동을 화면이 하는 이유는 워커가 자기가 맡지 않은 화면을 이동시킬 수 없고,
 *   같은 글이 열려 있으면 주소 끝만 바꿔 새 댓글을 받지 못하기 때문이다(docs/FCM-PUSH-NOTIFICATION.md §5).
 * - 뒤에 있는 동안 알림이 왔을 때: 어느 댓글인지 기억하고 종의 숫자를 다시 센다. 알림을 누르지 않고 돌아와도 "새 댓글
 *   N개 보기" 버튼이 보인다(docs/COMMENT.md §5).
 */
export function useServiceWorkerMessage() {
  const queryClient = useQueryClient();
  const openNotifiedComment = useOpenNotifiedComment();
  const addNotifiedComment = useNotifiedCommentsStore((state) => state.addNotifiedComment);

  useEffect(
    function listenToServiceWorker() {
      if (!('serviceWorker' in navigator)) {
        return;
      }

      const { serviceWorker } = navigator;

      function handleMessage({ data }: MessageEvent) {
        if (isNotificationClickMessage(data)) {
          openNotifiedComment(data);
        } else if (isNotificationReceivedMessage(data)) {
          addNotifiedComment(data.postId, data.commentId);
          handleNotificationReceived(queryClient);
        }
      }

      serviceWorker.addEventListener('message', handleMessage);

      return () => serviceWorker.removeEventListener('message', handleMessage);
    },
    [queryClient, openNotifiedComment, addNotifiedComment]
  );
}
