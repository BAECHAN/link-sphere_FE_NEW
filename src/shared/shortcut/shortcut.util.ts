import {
  SHORTCUTS,
  type Shortcut,
  type ShortcutBlocker,
  type ShortcutId,
} from '@/shared/shortcut/shortcuts';
import { PlatformUtil } from '@/shared/utils/platform.util';

type ModifierState = Pick<KeyboardEvent, 'metaKey' | 'ctrlKey' | 'altKey' | 'shiftKey'>;
type PressedKey = ModifierState & Pick<KeyboardEvent, 'key' | 'code'>;

/** Mac은 ⌘(+⌥), 그 밖은 Ctrl(+Shift). 고른 이유는 docs/FE-ARCHITECTURE.md §32 */
const MAC_KEYS = {
  hold: { key: 'Meta', label: '⌘' },
  companion: { key: 'Alt', label: '⌥' },
  hintSeparator: '',
  isHeld: (e: ModifierState) => e.metaKey,
  isCompanionHeld: (e: ModifierState) => e.altKey,
  hasOtherModifier: (e: ModifierState) => e.ctrlKey || e.shiftKey,
};
const DEFAULT_KEYS: typeof MAC_KEYS = {
  hold: { key: 'Control', label: 'Ctrl' },
  companion: { key: 'Shift', label: 'Shift' },
  hintSeparator: '+',
  isHeld: (e) => e.ctrlKey,
  isCompanionHeld: (e) => e.shiftKey,
  hasOtherModifier: (e) => e.metaKey || e.altKey,
};

const BLOCKER_CHECKS: Record<ShortcutBlocker, (target: Element | null) => boolean> = {
  typing: () => ShortcutUtil.isInputElement(document.activeElement),
  // 대화창이 열리면 Radix가 배경에 aria-hidden을 붙인다(@radix-ui/react-dialog 1.3.8 dist/index.mjs의 hideOthers)
  dialog: (target) => Boolean(target?.closest('[aria-hidden="true"]')),
  // 드롭다운 메뉴와 알림 목록은 배경을 가리지 않아(DropdownMenu의 modal 기본값이 false) aria-hidden으로 알 수 없다
  menu: () =>
    Boolean(
      document.querySelector('[role="menu"][data-state="open"]') ??
      document.activeElement?.closest('[role="menu"]')
    ),
  popover: () => Boolean(document.activeElement?.closest('[role="dialog"]')),
};

function getShortcut(id: ShortcutId): Shortcut {
  return SHORTCUTS[id];
}

export class ShortcutUtil {
  /** 지금 운영체제에서 쓰는 보조 키 */
  static getModifierKeys() {
    return PlatformUtil.isMac() ? MAC_KEYS : DEFAULT_KEYS;
  }

  /** 누른 키가 이 단축키인지 본다. 꺼져 있는지는 보지 않는다(isBlocked) */
  static matches(id: ShortcutId, event: PressedKey): boolean {
    const { key, code, withCompanion = false, acceptsEitherModifier } = getShortcut(id);

    if (acceptsEitherModifier) {
      return (event.metaKey || event.ctrlKey) && event.key === key;
    }

    const keys = ShortcutUtil.getModifierKeys();
    const isKeyMatch = code ? event.code === code : event.key.toLowerCase() === key.toLowerCase();

    return (
      isKeyMatch &&
      keys.isHeld(event) &&
      keys.isCompanionHeld(event) === withCompanion &&
      !keys.hasOtherModifier(event)
    );
  }

  /**
   * 지금 이 단축키가 꺼져 있는지 등록부의 `blockedBy`로 본다.
   * @param target 단축키가 다루는 요소. 대화창에 가려졌는지를 이 요소로 본다. 없으면 앱 전체(#root)로 본다
   */
  static isBlocked(id: ShortcutId, target?: Element | null): boolean {
    const element = target ?? document.getElementById('root');

    return getShortcut(id).blockedBy.some((blocker) => BLOCKER_CHECKS[blocker](element));
  }

  /** 화면에 적는 키를 누르는 순서대로 돌려준다(`['⌘', '⌥', '1']`) */
  static getKeyLabels(id: ShortcutId): string[] {
    const { key, withCompanion } = getShortcut(id);
    const { hold, companion } = ShortcutUtil.getModifierKeys();
    const keyLabel = key.length === 1 ? key.toUpperCase() : key;

    return [hold.label, ...(withCompanion ? [companion.label] : []), keyLabel];
  }

  /** 한 칸에 적는 단축키(`⌘ + K`) */
  static getLabel(id: ShortcutId): string {
    return ShortcutUtil.getKeyLabels(id).join(' + ');
  }

  /** 배지에 적는 키. ⌘(Mac 밖은 Ctrl)를 누르고 있을 때만 보이므로 더 누를 키만 적는다(`⌥1`, `Shift+1`) */
  static getHintLabel(id: ShortcutId): string {
    return ShortcutUtil.getKeyLabels(id)
      .slice(1)
      .join(ShortcutUtil.getModifierKeys().hintSeparator);
  }

  /** `aria-keyshortcuts` 값(`Meta+Alt+1`) */
  static getAriaKeyShortcuts(id: ShortcutId): string {
    const { withCompanion } = getShortcut(id);
    const { hold, companion } = ShortcutUtil.getModifierKeys();
    const keyLabel = ShortcutUtil.getKeyLabels(id).at(-1);

    return [hold.key, ...(withCompanion ? [companion.key] : []), keyLabel].join('+');
  }

  /**
   * 한글을 조합하는 중에 눌렀으면 조합이 끝난 뒤에, 아니면 바로 한다. 조합 중에 초점을 옮기면 확정되는 글자가 옮겨 간
   * 입력 칸에도 들어간다(docs/SEARCH.md §5)
   */
  static runAfterComposition(event: KeyboardEvent, run: () => void) {
    if (event.isComposing) {
      window.addEventListener('compositionend', run, { once: true });

      return;
    }

    run();
  }

  /** 글을 쓰는 칸인지 본다 */
  static isInputElement(element: EventTarget | null): boolean {
    if (!(element instanceof HTMLElement)) {
      return false;
    }

    const tagName = element.tagName.toLowerCase();

    return (
      tagName === 'input' ||
      tagName === 'textarea' ||
      element.getAttribute('contenteditable') === 'true'
    );
  }
}
