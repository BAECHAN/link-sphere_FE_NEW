import { useLayoutEffect, useState } from 'react';

// 화면에 붙어 있는 창마다 기억한 돌아갈 곳. 창을 다른 창으로 바꿔 열면 새 창은 앞 창이 떼어지기 전에 그려져, 앞 창이
// 기억한 것을 여기서 이어받는다
const targetsOfMountedWindows = new Set<HTMLElement[]>();

/**
 * 창이 열리는 순간의 초점에서 돌아갈 곳을 앞선 것부터 모은다. 메뉴 항목으로 연 창은 닫을 때 그 항목이 이미 없으므로
 * 메뉴를 연 버튼까지 함께 담는다 - 메뉴는 자기를 연 버튼을 `aria-labelledby`로 가리킨다(하위 메뉴면 위 메뉴의 항목을
 * 가리켜, 버튼이 나올 때까지 거슬러 오른다).
 */
function collectReturnTargets(): HTMLElement[] {
  const targets: HTMLElement[] = [];
  let element: Element | null = document.activeElement;

  while (element instanceof HTMLElement && element !== document.body) {
    targets.push(element);

    const openerId = element.closest('[role="menu"]')?.getAttribute('aria-labelledby');

    element = openerId ? document.getElementById(openerId) : null;
  }

  // 앞 창 안의 버튼으로 바꿔 열었으면 그 버튼은 앞 창과 함께 사라진다 - 앞 창이 돌아갈 곳을 뒤에 붙인다
  const inheritedTargets = [...targetsOfMountedWindows].reverse().flat();

  return [...targets, ...inheritedTargets];
}

/**
 * 창을 닫으면 열기 직전에 초점이 있던 곳으로 돌려주는 훅. Radix는 트리거 부품(`DialogTrigger`)으로 연 창만 되돌려
 * 주고, `open`만 바꿔 연 창은 초점을 둘 곳을 몰라 버린다(@radix-ui/react-dialog 1.3.1 dist/index.mjs:174-177).
 * 초점을 옮기는 조건은 모바일 메뉴(`Sidebar.tsx`)와 같다. 열린 창을 다른 창으로 바꿔 열었으면 앞 창을 연 곳으로 돌아간다.
 *
 * 열리는 순간의 초점을 읽어야 하므로 열릴 때만 마운트되는 패널 안에서 부른다(`useOpenClickGuard`와 같은 자리).
 *
 * @returns 창의 `onCloseAutoFocus`에서 부를 함수. 초점을 돌려줬으면 `preventDefault`로 Radix의 처리를 막고, 돌려줄 곳이
 *   없으면 그대로 둬 Radix가 트리거로 보낸다
 */
export function useReturnFocus() {
  // effect에서 읽으면 늦다 - 창 안의 autoFocus 요소가 먼저 초점을 가져간다
  const [targets] = useState(collectReturnTargets);

  useLayoutEffect(
    function shareTargetsWithNextWindow() {
      targetsOfMountedWindows.add(targets);

      return () => {
        targetsOfMountedWindows.delete(targets);
      };
    },
    [targets]
  );

  return (event: Event) => {
    // 초점이 body에 있지 않으면 새 화면 등이 이미 가져간 것이다 - 뺏지 않는다
    if (event.defaultPrevented || document.activeElement !== document.body) {
      return;
    }

    const target = targets.find((element) => element.isConnected);

    if (target) {
      event.preventDefault();
      target.focus({ preventScroll: true });
    }
  };
}
