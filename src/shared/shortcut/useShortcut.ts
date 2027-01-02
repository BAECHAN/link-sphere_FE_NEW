import { useEffect, type RefObject } from 'react';
import { ShortcutUtil } from '@/shared/shortcut/shortcut.util';
import type { ShortcutId } from '@/shared/shortcut/shortcuts';

interface UseShortcutOptions {
  /** 단축키가 다루는 요소. 대화창에 가려졌는지를 이 요소로 본다. 없으면 앱 전체로 본다 */
  targetRef?: RefObject<HTMLElement | null>;
  /** 키를 누른 순간에 본다. `false`면 누른 키를 건드리지 않고 브라우저에 넘긴다 */
  isAvailable?: (event: KeyboardEvent) => boolean;
}

/**
 * 등록부(SHORTCUTS)의 단축키를 듣고, 누르면 할 일을 부른다. 키와 꺼지는 때는 등록부가 정하고 쓰는 쪽은 할 일만 넘긴다.
 * 등록부의 `blockedBy`로 꺼져 있으면 할 일은 부르지 않지만 브라우저 동작은 막는다 - 대화창 위에서 누른 Ctrl+K가 주소창으로
 * 가지 않게 한다.
 *
 * 입력 칸 안에서만 되는 단축키(`onlyIn`)는 이 훅 대신 그 칸의 onKeyDown에서 `ShortcutUtil.matches`로 가린다.
 *
 * @param id 등록부의 이름. 없으면 듣지 않는다
 */
export function useShortcut(
  id: ShortcutId | undefined,
  onPress: (event: KeyboardEvent) => void,
  { targetRef, isAvailable }: UseShortcutOptions = {}
) {
  useEffect(() => {
    if (!id) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!ShortcutUtil.matches(id, event) || isAvailable?.(event) === false) {
        return;
      }

      event.preventDefault();

      if (!ShortcutUtil.isBlocked(id, targetRef?.current)) {
        onPress(event);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [id, onPress, targetRef, isAvailable]);
}
