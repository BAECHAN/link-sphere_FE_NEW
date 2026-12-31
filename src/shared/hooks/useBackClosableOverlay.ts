import { useCallback, useLayoutEffect, useSyncExternalStore } from 'react';
import { useNavigate } from 'react-router-dom';
import type { BackClosableOverlayKey } from '@/shared/config/back-closable-overlay';
import { OverlayEntry, type OpenOverlayOptions } from '@/shared/lib/router/overlay-entry';
import { RouterEvents } from '@/shared/lib/router/router-events';

// subscribe는 컴포넌트 밖에 둔다 - 렌더마다 새 함수를 넘기면 React가 그때마다 다시 구독한다
// (https://react.dev/reference/react/useSyncExternalStore#caveats)
function subscribeToNavigation(onStoreChange: () => void) {
  return RouterEvents.onNavigate(onStoreChange);
}

/**
 * 오버레이가 열려 있는지만 읽는다. 오버레이를 그리지 않는 쪽(열린 동안 배경을 숨기는 화면 등)이 쓴다 -
 * useBackClosableOverlay는 "이 오버레이를 그릴 준비가 됐다"고도 알리므로, 읽기만 하는 쪽이 쓰면 그릴 코드가 오기 전에
 * 열린다.
 */
export function useIsOverlayOpen(key: BackClosableOverlayKey) {
  return useSyncExternalStore(subscribeToNavigation, () => OverlayEntry.isOpen(key));
}

/**
 * 오버레이가 열린 채 누를 수 있는 링크(<Link>)의 replace 값. 열린 칸을 바꿔 떠난다(OverlayEntry.getLeaveOptions와 같은
 * 이유). 열린 것이 없으면 undefined다 - false면 Link가 같은 주소를 교체로 처리하는 기본 동작까지 꺼진다.
 */
export function useLeavingLinkReplace() {
  return useSyncExternalStore(
    subscribeToNavigation,
    () => OverlayEntry.getLeaveOptions().replace || undefined
  );
}

/**
 * 뒤로가기로 닫히는 오버레이(시트·창)의 열림 상태. 오버레이를 그리는 쪽이 쓴다. 모든 기기에서 같은 주소의 히스토리 칸
 * 하나로 연다 - 뒤로가기(브라우저 버튼, Android 뒤로 버튼, iOS 스와이프)가 그 칸을 빼면 페이지는 그대로이고 오버레이만
 * 닫힌다.
 * - 열림은 React가 커밋한 위치(useLocation)가 아니라 라우터가 이미 가 있는 위치(RouterEvents)에서 읽는다.
 *   v7_startTransition 때문에 커밋된 위치는 페이지 전체를 다시 그린 뒤에야 바뀌는데, 라우터 구독은 그 전에
 *   불려 오버레이를 그리는 쪽만 먼저 다시 그린다. 외부 값 구독이라 useSyncExternalStore로 읽는다
 *   (https://react.dev/reference/react/useSyncExternalStore). 읽는 값이 이 키 하나의 참·거짓이라 이 오버레이를
 *   여닫을 때만 바뀐다 - 위치 전체를 읽는 usePostListApplying(usePostList.ts)이 이 훅을 피한 경우와 다르다.
 * - 오버레이는 한 번에 하나만 열린다. 다른 오버레이가 열려 있을 때의 동작은 등록부가 정한다(OverlayEntry,
 *   docs/DECISIONS.md 2026-12-31).
 * - 오버레이가 열린 채 다른 화면으로 떠날 때는 이 칸을 replace로 바꾼다 - 남겨 두면 뒤로 왔을 때 오버레이가
 *   다시 열린다. navigate에는 OverlayEntry.getLeaveOptions()를, 링크에는 useLeavingLinkReplace를 넘긴다.
 * 근거와 측정은 docs/BACK-NAVIGATION.md, docs/DECISIONS.md 2026-11-10 항목.
 *
 * @param key 등록부(shared/config/back-closable-overlay.ts)의 키. location.state에 싣는다.
 */
export function useBackClosableOverlay(key: BackClosableOverlayKey) {
  const navigate = useNavigate();
  const isOpen = useIsOverlayOpen(key);
  const open = useBackClosableOverlayOpen(key);

  // 그릴 코드가 늦게 온 오버레이는 이때 열린다. 칠하기 전에 열리게 layout effect로 알린다
  // (https://react.dev/reference/react/useLayoutEffect)
  useLayoutEffect(
    function registerAsRenderer() {
      return OverlayEntry.registerRenderer(key);
    },
    [key]
  );

  const close = useCallback(() => {
    if (OverlayEntry.claimClose(key)) {
      navigate(-1);
    }
  }, [navigate, key]);

  return { isOpen, open, close };
}

/**
 * useBackClosableOverlay의 열기만 쓰는 쪽. 열림을 구독하지 않아, 오버레이를 그리는 쪽이 먼저 다시 그려지는
 * 렌더에 끼지 않는다. 여는 버튼이 여럿이고(피드 카드마다 북마크 버튼) 오버레이는 한 곳(호스트)이 그릴 때 쓴다 -
 * 버튼마다 구독하면 열 때 모든 버튼이 그 렌더에 함께 그려진다.
 *
 * 돌려주는 함수는 useCallback으로 고정한다 - 호출하는 쪽이 effect·useCallback의 의존성으로 쓴다
 * (https://react.dev/reference/react/useCallback#optimizing-a-custom-hook)
 *
 * @param key 오버레이를 그리는 쪽이 useBackClosableOverlay에 넘기는 키와 같아야 한다.
 */
export function useBackClosableOverlayOpen(key: BackClosableOverlayKey) {
  return useCallback((options?: OpenOverlayOptions) => OverlayEntry.open(key, options), [key]);
}
