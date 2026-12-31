import { useEffect } from 'react';
import { useShallow } from 'zustand/react/shallow';
import {
  REPORT_DIALOG_KEY,
  useReportDialogStore,
} from '@/features/report/create/hooks/reportDialog.store';
import { useBackClosableOverlay } from '@/shared/hooks/useBackClosableOverlay';
import { useAuthStore } from '@/shared/store/auth.store';

/** 신고 창의 열림과 대상 - 구조는 useGlobalPostMemoDialog와 같다 */
export function useGlobalReportDialog() {
  const { target, openCount, isDone, clearTarget } = useReportDialogStore(
    useShallow((state) => ({
      target: state.target,
      openCount: state.openCount,
      isDone: state.isDone,
      clearTarget: state.clearTarget,
    }))
  );
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { isOpen, close } = useBackClosableOverlay(REPORT_DIALOG_KEY);
  const hasTarget = target !== null;

  // 남겨 두면 로그아웃한 뒤 앞으로 가기로 창을 다시 열 수 있다
  useEffect(
    function forgetTargetWhenSignedOut() {
      if (!isAuthenticated) {
        clearTarget();
      }
    },
    [isAuthenticated, clearTarget]
  );

  // 열린 칸인데 대상이 없으면(창을 연 채 새로고침했거나, 로그아웃했거나, 이미 신고한 창으로 앞으로 가기를 했을 때) 칸을 닫는다
  useEffect(
    function closeEntryWithoutTarget() {
      if (isOpen && !hasTarget) {
        close();
      }
    },
    [isOpen, hasTarget, close]
  );

  // 신고가 끝났으면 창이 다 닫힌 뒤 대상을 비운다. 남겨 두면 앞으로 가기로 창이 다시 열리고, 서버는 한 건만 두므로 거기서 또
  // 적은 내용이 버려진다
  const handleClosed = () => {
    if (isDone) {
      clearTarget();
    }
  };

  return { target, openCount, isOpen: isOpen && hasTarget, close, handleClosed };
}
