import { useEffect, useState, type RefObject } from 'react';
import { DESKTOP_MEDIA_QUERY } from '@/shared/config/const';
import { isInputElement } from '@/shared/hooks/useKeydown';
import { PlatformUtil } from '@/shared/utils/platform.util';

/** ⌘C처럼 바로 이어 누르는 조합에서는 배지가 번쩍이지 않을 만큼 기다린다 */
const HINT_DELAY_MS = 400;

type ModifierState = Pick<KeyboardEvent, 'metaKey' | 'ctrlKey' | 'altKey' | 'shiftKey'>;

/** Mac은 ⌘(+⌥), 그 밖은 Ctrl(+Shift). 고른 이유는 docs/FE-ARCHITECTURE.md §32 */
function getShortcutKeys() {
  if (PlatformUtil.isMac()) {
    return {
      holdKey: 'Meta',
      companionKey: 'Alt',
      isHeld: (e: ModifierState) => e.metaKey,
      isCompanionHeld: (e: ModifierState) => e.altKey,
      hasOtherModifier: (e: ModifierState) => e.ctrlKey || e.shiftKey,
    };
  }

  return {
    holdKey: 'Control',
    companionKey: 'Shift',
    isHeld: (e: ModifierState) => e.ctrlKey,
    isCompanionHeld: (e: ModifierState) => e.shiftKey,
    hasOtherModifier: (e: ModifierState) => e.metaKey || e.altKey,
  };
}

/** 마우스로도 메뉴를 바로 누를 수 있고, 글을 쓰는 중이 아닐 때만 참이다 */
function canUseNav(nav: HTMLElement) {
  const focused = document.activeElement;

  return (
    window.matchMedia(DESKTOP_MEDIA_QUERY).matches &&
    // 대화창이 열리면 Radix가 배경에 aria-hidden을 붙인다(@radix-ui/react-dialog 1.3.8 dist/index.mjs의 hideOthers)
    !nav.closest('[aria-hidden="true"]') &&
    // 알림 목록과 드롭다운 메뉴(modal={false})는 배경을 잠그지 않아 위 조건에 안 걸린다. 열리면 초점이 안으로 들어간다
    !focused?.closest('[role="dialog"], [role="menu"]') &&
    !isInputElement(focused)
  );
}

/**
 * 왼쪽 메뉴의 이동 단축키(Mac ⌘⌥숫자, 그 밖은 Ctrl+Shift+숫자)를 처리하고, ⌘/Ctrl만 누르고 있는 동안 배지를 보일지
 * 알려 준다. 숫자는 메뉴의 순서다.
 *
 * useKeydown을 쓰지 않는 이유: event.key로 비교해 ⌥·Shift와 함께 누른 숫자(`¡`, `!`)를 못 알아보고, 누르고 있는 시간과
 * 뗀 것을 보지 않는다.
 *
 * @param navRef 데스크톱 메뉴. 이동은 이 안의 링크를 눌러서 한다 - 로그인 창, 쓰던 글 확인, 같은 주소의 기록 처리가
 * 마우스로 누를 때와 같아진다
 */
export function useSidebarShortcuts(navRef: RefObject<HTMLElement | null>) {
  const [isHintVisible, setIsHintVisible] = useState(false);

  useEffect(() => {
    const keys = getShortcutKeys();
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

      timer = window.setTimeout(() => {
        setIsHintVisible(navRef.current !== null && canUseNav(navRef.current));
      }, HINT_DELAY_MS);
    }

    function pressNavLink(event: KeyboardEvent) {
      const digit = /^Digit([1-9])$/.exec(event.code)?.[1];
      const isNavCombo =
        keys.isHeld(event) && keys.isCompanionHeld(event) && !keys.hasOtherModifier(event);

      if (!digit || !isNavCombo || event.repeat || !navRef.current || !canUseNav(navRef.current)) {
        return;
      }

      const link = navRef.current.querySelectorAll('a')[Number(digit) - 1];

      if (link) {
        event.preventDefault();
        link.click();
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === keys.holdKey) {
        startHint(event);

        return;
      }

      if (event.key === keys.companionKey) {
        return;
      }

      // 숨긴 뒤에는 ⌘/Ctrl을 다시 눌러야 뜬다 - 타이머는 그 키를 누를 때만 시작한다
      hideHint();
      pressNavLink(event);
    }

    function handleKeyUp(event: KeyboardEvent) {
      if (event.key === keys.holdKey) {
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
  }, [navRef]);

  return { isHintVisible };
}
