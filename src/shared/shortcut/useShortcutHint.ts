import { useEffect, useRef, useState } from 'react';
import { ShortcutUtil } from '@/shared/shortcut/shortcut.util';

/** ⌘C처럼 바로 이어 누르는 조합에서는 배지가 번쩍이지 않을 만큼 기다린다 */
const HINT_DELAY_MS = 400;

/**
 * ⌘(Mac 밖은 Ctrl)만 누르고 있는 동안 단축키 배지(ShortcutHint)를 보일지 알려 준다. 떼거나 창을 벗어나거나 다른 키·마우스를
 * 누르면 숨기고, 그 뒤에는 ⌘를 다시 눌러야 뜬다.
 *
 * @param canShow 배지를 띄우기 직전에 한 번 묻는다. 배지가 가리키는 단축키를 지금 쓸 수 있는지 돌려준다
 */
export function useShortcutHint(canShow: () => boolean) {
  const [isHintVisible, setIsHintVisible] = useState(false);
  // effect의 의존성에 넣으면 누르고 있는 동안 다시 그려질 때 타이머가 끊긴다. 마지막 값만 따로 들고 있는다
  // (https://react.dev/reference/react/useRef)
  const canShowRef = useRef(canShow);

  useEffect(() => {
    canShowRef.current = canShow;
  });

  useEffect(() => {
    const keys = ShortcutUtil.getModifierKeys();
    let timer: number | undefined;

    function hideHint() {
      window.clearTimeout(timer);
      setIsHintVisible(false);
    }

    function startHint(event: KeyboardEvent) {
      if (event.repeat) {
        return;
      }

      hideHint();

      if (keys.hasOtherModifier(event)) {
        return;
      }

      timer = window.setTimeout(() => setIsHintVisible(canShowRef.current()), HINT_DELAY_MS);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === keys.hold.key) {
        startHint(event);

        return;
      }

      // 이어 누르는 ⌥(Mac 밖은 Shift)는 다른 키로 치지 않는다
      if (event.key !== keys.companion.key) {
        hideHint();
      }
    }

    function handleKeyUp(event: KeyboardEvent) {
      if (event.key === keys.hold.key) {
        hideHint();
      }
    }

    // capture로 듣는다 - 안쪽에서 전파를 막는 입력창·대화창의 키도 "다른 키"로 쳐야 한다
    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('keyup', handleKeyUp, true);
    window.addEventListener('pointerdown', hideHint, true);
    // ⌘Tab처럼 창을 떠나면 키를 뗀 신호가 오지 않는다
    window.addEventListener('blur', hideHint);
    document.addEventListener('visibilitychange', hideHint);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('keyup', handleKeyUp, true);
      window.removeEventListener('pointerdown', hideHint, true);
      window.removeEventListener('blur', hideHint);
      document.removeEventListener('visibilitychange', hideHint);
    };
  }, []);

  return { isHintVisible };
}
