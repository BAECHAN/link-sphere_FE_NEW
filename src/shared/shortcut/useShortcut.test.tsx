import { useRef, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, renderHook, screen } from '@testing-library/react';
import { render } from '@/test/utils';
import { SHORTCUT_IDS, type ShortcutId } from '@/shared/shortcut/shortcuts';
import { useShortcut } from '@/shared/shortcut/useShortcut';

const MAC_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36';
const WINDOWS_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';

const onPress = vi.fn();

interface HarnessProps {
  id?: ShortcutId;
  isAvailable?: () => boolean;
  behindDialog?: boolean;
  children?: ReactNode;
}

function Harness({ id, isAvailable, behindDialog, children }: HarnessProps) {
  const targetRef = useRef<HTMLButtonElement>(null);

  useShortcut(id, onPress, { targetRef, isAvailable });

  return (
    <>
      <div aria-hidden={behindDialog}>
        <button ref={targetRef}>target</button>
      </div>
      {children}
    </>
  );
}

const mockUserAgent = (userAgent: string) =>
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);

/** 눌렀을 때 브라우저 동작을 막았는지 돌려준다 */
const press = (init: KeyboardEventInit) =>
  !fireEvent.keyDown(document.activeElement ?? document.body, init);

const MAC_PRESS: Record<ShortcutId, KeyboardEventInit> = {
  goHome: { code: 'Digit1', key: '¡', metaKey: true, altKey: true },
  goSubmit: { code: 'Digit2', key: '™', metaKey: true, altKey: true },
  goBookmark: { code: 'Digit3', key: '£', metaKey: true, altKey: true },
  focusSearch: { key: 'k', metaKey: true },
  submitComment: { key: 'Enter', metaKey: true },
  saveComment: { key: 'Enter', metaKey: true },
  toggleSidebar: { key: 'b', metaKey: true },
  toggleShortcutDialog: { key: '/', metaKey: true },
};
const WINDOWS_PRESS: Record<ShortcutId, KeyboardEventInit> = {
  goHome: { code: 'Digit1', key: '!', ctrlKey: true, shiftKey: true },
  goSubmit: { code: 'Digit2', key: '@', ctrlKey: true, shiftKey: true },
  goBookmark: { code: 'Digit3', key: '#', ctrlKey: true, shiftKey: true },
  focusSearch: { key: 'k', ctrlKey: true },
  submitComment: { key: 'Enter', ctrlKey: true },
  saveComment: { key: 'Enter', ctrlKey: true },
  toggleSidebar: { key: 'b', ctrlKey: true },
  toggleShortcutDialog: { key: '/', ctrlKey: true },
};

describe('useShortcut', () => {
  beforeEach(() => {
    mockUserAgent(MAC_UA);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    onPress.mockClear();
  });

  describe('키 맞추기', () => {
    it.each(SHORTCUT_IDS)(
      '%s: 두 운영체제에서 그 키를 누르면 한 번 부르고 브라우저 동작을 막는다',
      (id) => {
        const { unmount } = render(<Harness id={id} />);

        expect(press(MAC_PRESS[id])).toBe(true);
        expect(onPress).toHaveBeenCalledOnce();
        unmount();

        mockUserAgent(WINDOWS_UA);
        render(<Harness id={id} />);

        expect(press(WINDOWS_PRESS[id])).toBe(true);
        expect(onPress).toHaveBeenCalledTimes(2);
      }
    );

    it.each<[string, ShortcutId, KeyboardEventInit]>([
      ['보조 키 없이 누름', 'focusSearch', { key: 'k' }],
      ['다른 글자', 'focusSearch', { key: 'j', metaKey: true }],
      ['Mac에서 Ctrl로 누름', 'focusSearch', { key: 'k', ctrlKey: true }],
      ['⇧를 더함', 'focusSearch', { key: 'K', metaKey: true, shiftKey: true }],
      ['⌥를 더함', 'focusSearch', { key: 'k', metaKey: true, altKey: true }],
      ['⌃를 더함', 'focusSearch', { key: 'k', metaKey: true, ctrlKey: true }],
      ['탭 이동(⌘1)', 'goHome', { code: 'Digit1', key: '1', metaKey: true }],
      ['⌥ 대신 ⇧', 'goHome', { code: 'Digit1', key: '!', metaKey: true, shiftKey: true }],
      ['⌃를 더함', 'goHome', { code: 'Digit1', metaKey: true, altKey: true, ctrlKey: true }],
      ['다른 숫자', 'goHome', { code: 'Digit4', metaKey: true, altKey: true }],
      ['⇧를 더함', 'toggleShortcutDialog', { key: '?', metaKey: true, shiftKey: true }],
    ])('%s은 건드리지 않는다 (%s)', (_name, id, init) => {
      render(<Harness id={id} />);

      expect(press(init)).toBe(false);
      expect(onPress).not.toHaveBeenCalled();
    });

    it('Caps Lock이 켜져 대문자로 와도 받는다', () => {
      render(<Harness id="focusSearch" />);

      press({ key: 'K', metaKey: true });

      expect(onPress).toHaveBeenCalledOnce();
    });

    // #936 전부터 있던 두 단축키는 운영체제를 가리지 않는다
    it.each<[ShortcutId, string]>([
      ['toggleSidebar', 'b'],
      ['submitComment', 'Enter'],
      ['saveComment', 'Enter'],
    ])('%s은 Mac에서 Ctrl로, Windows에서 Windows 키로 눌러도 받는다', (id, key) => {
      const { unmount } = render(<Harness id={id} />);

      press({ key, ctrlKey: true });
      expect(onPress).toHaveBeenCalledOnce();
      unmount();

      mockUserAgent(WINDOWS_UA);
      render(<Harness id={id} />);
      press({ key, metaKey: true });
      expect(onPress).toHaveBeenCalledTimes(2);
    });
  });

  describe('듣는 동안', () => {
    it('화면에서 사라지거나 이름을 넘기지 않으면 듣지 않는다', () => {
      const { rerender, unmount } = render(<Harness id="focusSearch" />);

      rerender(<Harness />);
      expect(press(MAC_PRESS.focusSearch)).toBe(false);

      rerender(<Harness id="focusSearch" />);
      unmount();
      expect(press(MAC_PRESS.focusSearch)).toBe(false);
      expect(onPress).not.toHaveBeenCalled();
    });

    it('이름이 바뀌면 새 단축키만 듣는다', () => {
      const { rerender } = render(<Harness id="focusSearch" />);

      rerender(<Harness id="toggleSidebar" />);
      press(MAC_PRESS.focusSearch);
      expect(onPress).not.toHaveBeenCalled();

      press(MAC_PRESS.toggleSidebar);
      expect(onPress).toHaveBeenCalledOnce();
    });

    it('할 일이 바뀌면 새 할 일만 부른다', () => {
      const first = vi.fn();
      const second = vi.fn();
      const { rerender } = renderHook(({ run }) => useShortcut('focusSearch', run), {
        initialProps: { run: first },
      });

      rerender({ run: second });
      press(MAC_PRESS.focusSearch);

      expect(first).not.toHaveBeenCalled();
      expect(second).toHaveBeenCalledOnce();
    });

    it('isAvailable이 false면 부르지 않고 브라우저 동작도 막지 않는다', () => {
      render(<Harness id="focusSearch" isAvailable={() => false} />);

      expect(press(MAC_PRESS.focusSearch)).toBe(false);
      expect(onPress).not.toHaveBeenCalled();
    });
  });

  // 표는 docs/FE-ARCHITECTURE.md §32의 "꺼지는 때"와 같다. 등록부에서 읽지 않고 직접 적는다 - 읽으면 잘못 고쳐도 통과한다
  describe('꺼지는 때', () => {
    const NAV = { typing: true, dialog: true, menu: true, popover: true };
    const OVER_PAGE = { typing: false, dialog: true, menu: true, popover: false };
    const NEVER = { typing: false, dialog: false, menu: false, popover: false };

    const EXPECTED = {
      goHome: NAV,
      goSubmit: NAV,
      goBookmark: NAV,
      focusSearch: OVER_PAGE,
      toggleShortcutDialog: OVER_PAGE,
      toggleSidebar: NEVER,
      submitComment: NEVER,
      saveComment: NEVER,
    } satisfies Record<ShortcutId, typeof NAV>;

    const SITUATIONS = {
      typing: () => <textarea aria-label="focus here" />,
      dialog: () => null,
      menu: () => (
        <div role="menu" data-state="open">
          <button aria-label="focus here" />
        </div>
      ),
      popover: () => (
        <div role="dialog" data-state="open">
          <button aria-label="focus here" />
        </div>
      ),
    };

    const CASES = SHORTCUT_IDS.flatMap((id) =>
      (Object.keys(SITUATIONS) as (keyof typeof SITUATIONS)[]).map(
        (situation) => [id, situation, EXPECTED[id][situation]] as const
      )
    );

    it.each(CASES)('%s - %s일 때 꺼짐: %s', (id, situation, isOff) => {
      render(
        <Harness id={id} behindDialog={situation === 'dialog'}>
          {SITUATIONS[situation]()}
        </Harness>
      );
      act(() => screen.queryByLabelText('focus here')?.focus());

      // 꺼져 있어도 브라우저 동작은 막는다 - 대화창 위에서 누른 Ctrl+K가 주소창으로 가지 않게 한다
      expect(press(MAC_PRESS[id])).toBe(true);
      expect(onPress).toHaveBeenCalledTimes(isOff ? 0 : 1);
    });

    it.each([
      ['true', 0],
      ['false', 1],
    ] as const)('contenteditable="%s"인 칸에서는 %i번 부른다', (contentEditable, times) => {
      render(
        <Harness id="goHome">
          <div
            contentEditable={contentEditable}
            suppressContentEditableWarning
            role="textbox"
            tabIndex={0}
          >
            draft
          </div>
        </Harness>
      );
      act(() => screen.getByText('draft').focus());

      press(MAC_PRESS.goHome);

      expect(onPress).toHaveBeenCalledTimes(times);
    });

    it('다루는 요소를 넘기지 않으면 앱 전체(#root)가 가려졌는지로 본다', () => {
      const WithoutTarget = () => {
        useShortcut('toggleShortcutDialog', onPress);

        return null;
      };
      const root = document.createElement('div');

      root.id = 'root';
      document.body.append(root);
      render(<WithoutTarget />);

      press(MAC_PRESS.toggleShortcutDialog);
      expect(onPress).toHaveBeenCalledOnce();

      root.setAttribute('aria-hidden', 'true');
      press(MAC_PRESS.toggleShortcutDialog);
      expect(onPress).toHaveBeenCalledOnce();

      root.remove();
    });
  });
});
