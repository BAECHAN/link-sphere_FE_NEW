import { useEffect } from 'react';
import { useShallow } from 'zustand/react/shallow';
import {
  APPEAL_DIALOG_KEY,
  useAppealDialogStore,
} from '@/features/appeal/create/hooks/appealDialog.store';
import { useBackClosableOverlay } from '@/shared/hooks/useBackClosableOverlay';
import { useForgetOverlayWhenSignedOut } from '@/shared/hooks/useForgetOverlayWhenSignedOut';
import { useIsOverlayHeld } from '@/shared/store/heldOverlay.store';

/** "다시 봐 달라고 하기" 창의 열림과 대상 - 구조는 useGlobalPostMemoDialog와 같다 */
export function useGlobalAppealDialog() {
  const { target, openCount, opener, clearTarget } = useAppealDialogStore(
    useShallow((state) => ({
      target: state.target,
      openCount: state.openCount,
      opener: state.opener,
      clearTarget: state.clearTarget,
    }))
  );
  const { isOpen, close } = useBackClosableOverlay(APPEAL_DIALOG_KEY);
  const isHeld = useIsOverlayHeld(APPEAL_DIALOG_KEY);
  const hasTarget = target !== null;

  useForgetOverlayWhenSignedOut(APPEAL_DIALOG_KEY, clearTarget);

  // 열린 칸인데 대상이 없으면(창을 연 채 새로고침했거나 로그아웃했을 때) 칸을 닫는다
  useEffect(
    function closeEntryWithoutTarget() {
      if (isOpen && !hasTarget) {
        close();
      }
    },
    [isOpen, hasTarget, close]
  );

  // 취소하면 창이 스스로 연 버튼으로 초점을 돌려준다(packages/ui useReturnFocus). 보내고 나면 그 버튼이 "다시 봐 달라고
  // 했어요"로 바뀌어 없으므로, 그 글을 담은 안내로 보낸다
  const handleCloseAutoFocus = (event: Event) => {
    // 로그인 창에 자리를 내준 것이면 쓰던 글을 들고 있다 - 공개 화면은 로그인이 풀리면 다시 불러와 연 버튼이 사라진다
    if (!target || isHeld || opener?.isConnected) {
      return;
    }

    // 남겨 두면 앞으로 가기로 창이 다시 열리고, 서버는 한 번만 저장하므로 거기서 또 적은 글이 버려진다
    clearTarget();

    if (document.activeElement !== document.body) {
      return;
    }

    const notice = document.querySelector<HTMLElement>(`[data-hidden-notice="${target.targetId}"]`);

    if (notice) {
      event.preventDefault();
      notice.focus({ preventScroll: true });
    }
  };

  return { target, openCount, isOpen: isOpen && hasTarget, close, handleCloseAutoFocus };
}
