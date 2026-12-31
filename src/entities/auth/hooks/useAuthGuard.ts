import { useCallback } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useAuthStore } from '@/shared/store/auth.store';
import { useLoginDialogStore } from '@/shared/store/loginDialog.store';
import { useBackClosableOverlayOpen } from '@/shared/hooks/useBackClosableOverlay';
import { AuthUtil } from '@/shared/utils/auth.util';

interface AuthGuardOptions {
  /**
   * true면 로그인 성공 후 모달이 닫힌 뒤 action을 자동으로 재개한다.
   * 기본값(false)은 로그인만 유도하고 action은 실행하지 않는다.
   * 서버에 쓰는 action에는 켜지 않는다 - 좋아요처럼 토글인 액션을 재개하면
   * 로그인 후 갱신된 상태를 기준으로 다시 토글돼 의도와 반대로 취소될 수 있고,
   * 댓글 작성처럼 클릭 시점 클로저에 갇힌 값(작성자 정보 등)을 참조하는 액션은
   * 재개 시점에 그 값이 비어 있어 조용히 아무 일도 안 일어날 수 있다.
   */
  resumeAfterLogin?: boolean;
}

/**
 * 인증 가드 훅.
 * 비로그인 사용자가 인증이 필요한 액션(좋아요/북마크/댓글 등)을 시도하면
 * 로그인 모달을 띄우고, 로그인 상태면 전달받은 action을 그대로 실행한다.
 * (기본값은 로그인 후 action을 자동 실행하지 않는다 — 로그인만 유도.
 * resumeAfterLogin을 켠 action만 재개하며, 서버에 쓰는 action에는 켜지 않는다.)
 * 로그인이 풀린 채 쓰던 화면에 남아 있으면(auth.store signedOutInPlace) 그 이유를 알리는 창으로 연다 - 로그인이
 * 풀렸을 때 뜬 창과 같은 창이라, 닫은 뒤 어느 폼에서 제출하든 같은 창이 다시 뜬다.
 */
export function useAuthGuard() {
  const { isAuthenticated, signedOutInPlaceReason } = useAuthStore(
    useShallow((state) => ({
      isAuthenticated: state.isAuthenticated,
      signedOutInPlaceReason: state.signedOutInPlace?.reason,
    }))
  );
  const { setLoginOnSuccess, setPendingAction } = useLoginDialogStore(
    useShallow((state) => ({
      setLoginOnSuccess: state.setOnSuccess,
      setPendingAction: state.setPendingAction,
    }))
  );
  const openLoginDialog = useBackClosableOverlayOpen('loginDialogOpen');

  return useCallback(
    (action: () => void, options?: AuthGuardOptions) => {
      if (isAuthenticated) {
        action();

        return;
      }

      if (signedOutInPlaceReason) {
        // 콜백·재개 액션을 비운 뒤 연다 - 재개 액션은 그 뒤에 다시 심는다
        AuthUtil.openSignInDialogInPlace(signedOutInPlaceReason);
        setPendingAction(options?.resumeAfterLogin ? action : undefined);

        return;
      }

      openLoginDialog({
        onAccept: () => {
          // 이전에 열렸을 때의 콜백이 남아 있지 않도록 비운다 - 이 가드는 navigate형
          // 채널(onSuccess)을 쓰지 않는다
          setLoginOnSuccess(undefined);
          // resumeAfterLogin이 아니면 undefined로 비운다 - 직전에 취소된 재개 액션의
          // 잔재가 다음(재개를 켜지 않은) 액션 클릭으로 되살아나는 걸 막는다
          setPendingAction(options?.resumeAfterLogin ? action : undefined);
        },
        onDrop: () => setPendingAction(undefined),
      });
    },
    [isAuthenticated, signedOutInPlaceReason, setLoginOnSuccess, setPendingAction, openLoginDialog]
  );
}
