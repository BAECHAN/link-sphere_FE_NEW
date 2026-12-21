import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from '@baechan/ui/lib/toast/toast';
import { useAuthStore } from '@/shared/store/auth.store';
import { TEXTS } from '@/shared/config/texts';

/**
 * Firebase SDK를 로그인 상태에서만 동적 import하는 이유: 비로그인 방문자는 FCM 토큰을
 * 등록할 일이 없어 foreground 리스너가 애초에 필요 없는데, 예전에는 방문자 전원이
 * 초기 번들에서 Firebase 전체를 받고 있었다(실측: 2026-09-26 빌드에서 vendor 청크에
 * 포함, docs/plans/2026-09-25-lighthouse-perf.md 참고).
 */
export function useFcmForegroundMessage() {
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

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
        // "내 댓글"에서 들어올 때와 같은 해시(CommentList의 해시 스크롤·강조)를 붙여 그 댓글로 보낸다
        const commentHash = commentId ? `#comment-${commentId}` : '';

        toast(title, {
          description: body,
          ...(postId && {
            action: {
              label: TEXTS.notification.viewAction,
              onClick: () => navigate(`/post/${postId}${commentHash}`),
            },
          }),
        });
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
  }, [navigate, isAuthenticated]);
}
