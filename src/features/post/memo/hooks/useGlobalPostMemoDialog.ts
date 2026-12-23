import { useEffect } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useBackClosableOverlay } from '@/shared/hooks/useBackClosableOverlay';
import { useAuthStore } from '@/shared/store/auth.store';
import {
  POST_MEMO_DIALOG_KEY,
  usePostMemoDialogStore,
} from '@/features/post/memo/hooks/postMemoDialog.store';

/** 메모 창의 열림과 대상 - 구조는 useGlobalPostBookmarkFolderDialog와 같다 */
export function useGlobalPostMemoDialog() {
  const { target, openCount, opener, clearTarget } = usePostMemoDialogStore(
    useShallow((state) => ({
      target: state.target,
      openCount: state.openCount,
      opener: state.opener,
      clearTarget: state.clearTarget,
    }))
  );
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { isOpen, close } = useBackClosableOverlay(POST_MEMO_DIALOG_KEY);
  const hasTarget = target !== null;

  // 메모는 그 회원만 보는 글이다 - 남겨 두면 로그아웃한 뒤 앞으로 가기로 창을 다시 열었을 때 보인다
  useEffect(
    function forgetMemoWhenSignedOut() {
      if (!isAuthenticated) {
        clearTarget();
      }
    },
    [isAuthenticated, clearTarget]
  );

  // 열린 칸인데 대상이 없으면(창을 연 채 새로고침했거나 로그아웃했을 때) 칸을 닫는다
  useEffect(
    function closeEntryWithoutTarget() {
      if (isOpen && !hasTarget) {
        close();
      }
    },
    [isOpen, hasTarget, close]
  );

  // 연 요소가 남아 있으면 창이 스스로 그리로 돌려준다(packages/ui useReturnFocus). 메모를 비워 사라진 메모 상자나 이미 닫힌
  // 저장 안내의 버튼으로 열었으면 돌아갈 곳이 없어, 그 글의 메뉴 버튼으로 보낸다
  const handleCloseAutoFocus = (event: Event) => {
    if (!target || document.activeElement !== document.body || opener?.isConnected) {
      return;
    }

    const menuButton = document.querySelector<HTMLElement>(
      `[data-post-menu-id="${target.postId}"] [aria-haspopup="menu"]`
    );

    if (menuButton) {
      event.preventDefault();
      menuButton.focus({ preventScroll: true });
    }
  };

  return { target, openCount, isOpen: isOpen && hasTarget, close, handleCloseAutoFocus };
}
