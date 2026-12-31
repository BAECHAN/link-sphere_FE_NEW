import { create } from 'zustand';
import type { BackClosableOverlayKey } from '@/shared/config/back-closable-overlay';

interface HeldOverlayState {
  /**
   * 쓰는 중에 로그인이 풀려 로그인 창에 자리를 내준 창. 창은 닫혀도 폼과 쓴 글은 메모리에 남아 있고, 같은 회원으로 다시
   * 로그인하면 다시 열린다(useRestoreOverlayAfterSignIn). 없으면 null이다. 넣고 비우는 곳은 OverlayEntry뿐이다
   */
  heldKey: BackClosableOverlayKey | null;
  setHeldKey: (key: BackClosableOverlayKey | null) => void;
}

export const useHeldOverlayStore = create<HeldOverlayState>()((set) => ({
  heldKey: null,
  setHeldKey: (heldKey) => set({ heldKey }),
}));

/** 이 창이 로그인을 기다리며 잠시 닫혀 있는지 */
export function useIsOverlayHeld(key: BackClosableOverlayKey) {
  return useHeldOverlayStore((state) => state.heldKey === key);
}
