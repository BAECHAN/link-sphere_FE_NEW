import { TEXTS } from '@/shared/config/texts';

/**
 * 단축키를 끄는 상황. 여럿이면 하나만 맞아도 꺼진다.
 * - `typing`: 글을 쓰는 칸에 초점이 있다
 * - `dialog`: 대화창이 열려 배경이 가려졌다
 * - `menu`: 드롭다운 메뉴가 열려 있다
 * - `popover`: 배경을 가리지 않는 창(알림 목록)에 초점이 있다
 */
export type ShortcutBlocker = 'typing' | 'dialog' | 'menu' | 'popover';

export type ShortcutGroup = 'navigation' | 'comment' | 'screen';

/** 누르는 키는 ⌘(Mac 밖은 Ctrl) + `withCompanion`이면 ⌥(Mac 밖은 Shift) + `key`다 */
export interface Shortcut {
  /** `event.key`와 비교하고 화면에도 적는 키 */
  key: string;
  /** ⌥·Shift와 함께 눌러 `event.key`가 바뀌는 키(`1` → `¡`)는 자판의 자리(`event.code`)로 비교한다 */
  code?: string;
  withCompanion?: boolean;
  /** Mac에서 Ctrl로, 그 밖에서 ⌘(Windows 키)로 눌러도 받고, 함께 누른 다른 보조 키를 따지지 않는다 */
  acceptsEitherModifier?: boolean;
  /** 어느 화면에서나가 아니라 이 입력 칸 안에서만 되는 단축키. 자리가 다르면 같은 키를 써도 겹치지 않는다 */
  onlyIn?: 'newComment' | 'commentEdit';
  blockedBy: readonly ShortcutBlocker[];
  group: ShortcutGroup;
  /** 단축키 도움말 창에 적는 이름 */
  label: string;
}

/**
 * 이 앱의 단축키 등록부. 키 듣기(useShortcut), 배지(ShortcutHint), `aria-keyshortcuts`, 도움말 창(ShortcutDialog)이 모두
 * 여기서 읽는다. 도움말 창에는 적힌 순서대로 나온다. 겹치는 키와 쓰면 안 되는 키는 shortcuts.test.ts가 막는다.
 *
 * 화면이 뜰 때 등록하지 않고 미리 다 적어 둔다 - 그러지 않으면 지금 화면에 없는 단축키가 도움말과 검사에서 빠진다.
 * 더하는 순서와 키를 고르는 기준은 docs/FE-ARCHITECTURE.md §32.
 */
export const SHORTCUTS = {
  goHome: {
    key: '1',
    code: 'Digit1',
    withCompanion: true,
    blockedBy: ['typing', 'dialog', 'menu', 'popover'],
    group: 'navigation',
    label: TEXTS.nav.feed,
  },
  goSubmit: {
    key: '2',
    code: 'Digit2',
    withCompanion: true,
    blockedBy: ['typing', 'dialog', 'menu', 'popover'],
    group: 'navigation',
    label: TEXTS.nav.submit,
  },
  goBookmark: {
    key: '3',
    code: 'Digit3',
    withCompanion: true,
    blockedBy: ['typing', 'dialog', 'menu', 'popover'],
    group: 'navigation',
    label: TEXTS.nav.bookmark,
  },
  focusSearch: {
    key: 'k',
    blockedBy: ['dialog', 'menu'],
    group: 'navigation',
    label: TEXTS.shortcuts.labels.focusSearch,
  },
  submitComment: {
    key: 'Enter',
    acceptsEitherModifier: true,
    onlyIn: 'newComment',
    blockedBy: [],
    group: 'comment',
    label: TEXTS.shortcuts.labels.submitComment,
  },
  saveComment: {
    key: 'Enter',
    acceptsEitherModifier: true,
    onlyIn: 'commentEdit',
    blockedBy: [],
    group: 'comment',
    label: TEXTS.shortcuts.labels.saveComment,
  },
  toggleSidebar: {
    key: 'b',
    acceptsEitherModifier: true,
    blockedBy: [],
    group: 'screen',
    label: TEXTS.shortcuts.labels.toggleSidebar,
  },
  toggleShortcutDialog: {
    key: '/',
    blockedBy: ['dialog', 'menu'],
    group: 'screen',
    label: TEXTS.shortcuts.labels.toggleShortcutDialog,
  },
} as const satisfies Record<string, Shortcut>;

export type ShortcutId = keyof typeof SHORTCUTS;

export const SHORTCUT_IDS = Object.keys(SHORTCUTS) as ShortcutId[];
