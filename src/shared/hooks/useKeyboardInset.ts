import { useSyncExternalStore } from 'react';

function subscribe(onStoreChange: () => void) {
  const viewport = window.visualViewport;

  // iOS는 키보드가 뜬 뒤 보이는 화면을 밀기도 한다(offsetTop) - 크기만 듣지 않고 자리도 듣는다
  viewport?.addEventListener('resize', onStoreChange);
  viewport?.addEventListener('scroll', onStoreChange);

  return () => {
    viewport?.removeEventListener('resize', onStoreChange);
    viewport?.removeEventListener('scroll', onStoreChange);
  };
}

function getInset() {
  const viewport = window.visualViewport;

  if (!viewport) {
    return 0;
  }

  // 두 손가락으로 확대해도 보이는 높이가 준다. 배율을 곱해 확대하기 전 크기로 비교한다
  const visibleBottom = viewport.offsetTop + viewport.height * viewport.scale;

  return Math.max(0, Math.round(window.innerHeight - visibleBottom));
}

/**
 * 화면 키보드가 화면 아래를 덮은 높이(px). 화면 아래에 고정한 요소를 이만큼 올리면 키보드 바로 위에 붙는다. iOS와
 * Android Chrome은 키보드가 떠도 화면을 줄이지 않고 덮기만 해 `bottom: 0`인 요소가 가려진다
 * (https://developer.chrome.com/blog/viewport-resize-behavior). 화면 자체를 줄이는 브라우저에서는 0이라 두 번 올리지 않는다.
 * 키보드가 떴는지만 알면 될 때는 useScreenKeyboardOpen을 쓴다(그쪽은 덮은 높이를 모른다).
 */
export function useKeyboardInset() {
  return useSyncExternalStore(subscribe, getInset);
}
