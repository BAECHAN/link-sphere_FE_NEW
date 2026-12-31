import { useEffect } from 'react';
import type { BackClosableOverlayKey } from '@/shared/config/back-closable-overlay';
import { OverlayEntry } from '@/shared/lib/router/overlay-entry';
import { useAuthStore } from '@/shared/store/auth.store';
import { useIsOverlayHeld } from '@/shared/store/heldOverlay.store';

/**
 * 로그인이 풀리면 창의 대상과 쓰던 글을 지운다 - 남겨 두면 로그아웃한 뒤 앞으로 가기로 창을 다시 열었을 때 보인다. 다시
 * 로그인하면 되살릴 창(OverlayEntry.holdForSignIn)이면 기다리다, 되살리지 않기로 정해졌을 때 지운다.
 *
 * @param forget 스토어의 액션처럼 렌더마다 바뀌지 않는 함수여야 한다
 */
export function useForgetOverlayWhenSignedOut(key: BackClosableOverlayKey, forget: () => void) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHeld = useIsOverlayHeld(key);

  useEffect(
    function forgetWhenSignedOut() {
      if (!isAuthenticated && !isHeld) {
        forget();
      }
    },
    [isAuthenticated, isHeld, forget]
  );

  // 다른 회원으로 로그인해 버려지면 로그인 상태라 위 effect에 걸리지 않는다. 기다리기가 끝났는데 창이 열려 있지 않으면
  // 되살리지 않은 것이다
  useEffect(
    function forgetWhenNotReopened() {
      if (!isHeld) {
        return;
      }

      return () => {
        if (!OverlayEntry.isOpen(key)) {
          forget();
        }
      };
    },
    [isHeld, key, forget]
  );
}
