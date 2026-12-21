import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from '@baechan/ui/lib/toast/toast';
import { useAuthStore } from '@/shared/store/auth.store';
import { useNotifiedCommentsStore } from '@/shared/store/notifiedComments.store';
import { TEXTS } from '@/shared/config/texts';
import { handleNotificationReceived } from '@/entities/notification/api/notification.keys';
import { useOpenNotifiedComment } from '@/features/comment/open/hooks/useOpenNotifiedComment';

/**
 * Firebase SDK를 로그인 상태에서만 동적 import하는 이유: 비로그인 방문자는 FCM 토큰을
 * 등록할 일이 없어 foreground 리스너가 애초에 필요 없는데, 예전에는 방문자 전원이
 * 초기 번들에서 Firebase 전체를 받고 있었다(실측: 2026-09-26 빌드에서 vendor 청크에
 * 포함, docs/plans/2026-09-25-lighthouse-perf.md 참고).
 */
export function useFcmForegroundMessage() {
  const queryClient = useQueryClient();
  const openNotifiedComment = useOpenNotifiedComment();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const addNotifiedComment = useNotifiedCommentsStore((state) => state.addNotifiedComment);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    let unsubscribe: (() => void) | undefined;
    let cancelled = false;

    async function subscribe() {
      const [{ onMessage }, { messaging }] = await Promise.all([
        import('firebase/messaging'),
        import('@/shared/lib/firebase/firebase'),
      ]);

      if (!messaging || cancelled) {
        return;
      }

      unsubscribe = onMessage(messaging, (payload) => {
        // 서비스 워커(public/firebase-messaging-sw.js)와 같은 순서로 읽는다
        const title =
          payload.data?.title ?? payload.notification?.title ?? TEXTS.notification.defaultTitle;
        const body = payload.data?.body ?? payload.notification?.body ?? '';
        const postId = payload.data?.postId;
        const commentId = payload.data?.commentId;

        toast(title, {
          description: body,
          ...(postId && {
            action: {
              label: TEXTS.notification.viewAction,
              onClick: () => openNotifiedComment({ postId, commentId }),
            },
          }),
        });

        // 토스트를 놓쳐도 그 글의 댓글 목록에 "새 댓글 N개 보기" 버튼이 남는다(docs/COMMENT.md §5)
        if (postId && commentId) {
          addNotifiedComment(postId, commentId);
        }

        handleNotificationReceived(queryClient);
      });
    }

    // SDK 청크 로드 실패를 잡는다 - 놓치면 처리되지 않은 rejection이 된다
    subscribe().catch((error: unknown) => {
      console.error('[FCM] Error subscribing to foreground messages:', error);
    });

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [queryClient, openNotifiedComment, addNotifiedComment, isAuthenticated]);
}
