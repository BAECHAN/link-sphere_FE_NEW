import { vi } from 'vitest';
import type { Location } from 'react-router-dom';
import type { BackClosableOverlayKey } from '@/shared/config/back-closable-overlay';
import { OverlayEntry } from '@/shared/lib/router/overlay-entry';
import { RouterEvents } from '@/shared/lib/router/router-events';

/**
 * 라우터를 띄우지 않는 테스트에서 오버레이 열기를 받는다 - 창을 그리는 쪽이 화면에 붙어 있고, 라우터가 그때의
 * window.location에 가 있는 것으로 친다. 둘 중 하나라도 없으면 OverlayEntry가 칸을 넣지 않는다. 라우터를 띄우는
 * 테스트는 renderWithDataRouter의 `mountedOverlays`를 쓴다. NavigationService의 호출로 열렸는지 본다.
 *
 * @example
 * beforeEach(() => mountOverlayWithoutRouter('loginDialogOpen')); // 돌려주는 함수가 되돌린다
 */
export function mountOverlayWithoutRouter(key: BackClosableOverlayKey) {
  const locationSpy = vi.spyOn(RouterEvents, 'getLocation').mockImplementation(
    () =>
      ({
        pathname: window.location.pathname,
        search: window.location.search,
        state: null,
      }) as Location
  );
  const unregister = OverlayEntry.registerRenderer(key);

  return () => {
    locationSpy.mockRestore();
    unregister();
  };
}
