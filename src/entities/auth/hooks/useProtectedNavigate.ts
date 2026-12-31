import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/shared/store/auth.store';
import { useLoginDialogStore } from '@/shared/store/loginDialog.store';
import { useBackClosableOverlayOpen } from '@/shared/hooks/useBackClosableOverlay';
import { OverlayEntry } from '@/shared/lib/router/overlay-entry';

/**
 * 보호 페이지로의 이동 가드.
 * 로그인 상태면 바로 이동하고, 비로그인이면 로그인 모달을 띄운 뒤
 * 로그인 성공 시 원래 가려던 페이지로 이동한다.
 * 모바일 메뉴처럼 오버레이가 열린 채 떠나면 그 엔트리를 남기지 않는다.
 */
export function useProtectedNavigate() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const setLoginOnSuccess = useLoginDialogStore((state) => state.setOnSuccess);
  const openLoginDialog = useBackClosableOverlayOpen('loginDialogOpen');
  const navigate = useNavigate();

  return useCallback(
    (to: string) => {
      if (isAuthenticated) {
        navigate(to, OverlayEntry.getLeaveOptions());

        return;
      }

      // ProtectedRoute.tsx의 리다이렉트와 동일하게 replace를 쓴다 - push하면 로그인모달이 열려있던
      // 엔트리 위에 쌓여, 그 엔트리가 히스토리에 orphan으로 남는다(뒤로가기 시 모달 재등장)
      openLoginDialog({
        onAccept: () => setLoginOnSuccess(() => navigate(to, { replace: true })),
        onDrop: () => setLoginOnSuccess(undefined),
      });
    },
    [isAuthenticated, setLoginOnSuccess, openLoginDialog, navigate]
  );
}
