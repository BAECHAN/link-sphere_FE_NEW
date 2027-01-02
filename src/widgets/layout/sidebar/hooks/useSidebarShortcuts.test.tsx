import { useRef, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, screen } from '@testing-library/react';
import { render } from '@/test/utils';
import { DESKTOP_MEDIA_QUERY } from '@/shared/config/const';
import { useSidebarShortcuts } from '@/widgets/layout/sidebar/hooks/useSidebarShortcuts';

const MAC_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36';
const WINDOWS_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';

const onPress = vi.fn();

function Harness({ navHidden, children }: { navHidden?: boolean; children?: ReactNode }) {
  const navRef = useRef<HTMLElement>(null);
  const { isHintVisible } = useSidebarShortcuts(navRef);

  return (
    <>
      <div aria-hidden={navHidden}>
        <nav ref={navRef}>
          {['first', 'second', 'third'].map((name) => (
            <a
              key={name}
              href={`#${name}`}
              onClick={(e) => {
                e.preventDefault();
                onPress(name);
              }}
            >
              {name}
            </a>
          ))}
        </nav>
      </div>
      <output>{isHintVisible ? 'shown' : 'hidden'}</output>
      {children}
    </>
  );
}

function mockEnvironment({ userAgent = MAC_UA, isDesktop = true } = {}) {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query) => ({ matches: query === DESKTOP_MEDIA_QUERY && isDesktop }) as MediaQueryList
  );
}

const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const holdCommand = () => fireEvent.keyDown(document.body, { key: 'Meta', metaKey: true });
const hint = () => screen.getByRole('status');

describe('useSidebarShortcuts', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mockEnvironment();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    onPress.mockClear();
  });

  describe('배지', () => {
    it('⌘를 0.4초 누르고 있으면 뜨고 떼면 사라진다', () => {
      render(<Harness />);

      holdCommand();
      wait(399);
      expect(hint()).toHaveTextContent('hidden');

      wait(1);
      expect(hint()).toHaveTextContent('shown');

      fireEvent.keyUp(document.body, { key: 'Meta' });
      expect(hint()).toHaveTextContent('hidden');
    });

    it('0.4초가 되기 전에 떼면 뜨지 않는다', () => {
      render(<Harness />);

      holdCommand();
      wait(200);
      fireEvent.keyUp(document.body, { key: 'Meta' });
      wait(1000);

      expect(hint()).toHaveTextContent('hidden');
    });

    it.each([
      ['다른 키', () => fireEvent.keyDown(document.body, { key: 'c', metaKey: true })],
      ['마우스', () => fireEvent.pointerDown(document.body)],
      ['창 벗어남', () => fireEvent.blur(window)],
      ['탭 숨김', () => fireEvent(document, new Event('visibilitychange'))],
    ])('%s이면 뜨기 전에도 뜬 뒤에도 숨기고, ⌘를 다시 눌러야 뜬다', (_name, interrupt) => {
      render(<Harness />);

      holdCommand();
      wait(200);
      interrupt();
      wait(1000);
      expect(hint()).toHaveTextContent('hidden');

      holdCommand();
      wait(400);
      expect(hint()).toHaveTextContent('shown');

      interrupt();
      wait(1000);
      expect(hint()).toHaveTextContent('hidden');
    });

    it('이어 누를 ⌥는 배지를 숨기지 않는다', () => {
      render(<Harness />);

      holdCommand();
      wait(400);
      fireEvent.keyDown(document.body, { key: 'Alt', metaKey: true, altKey: true });

      expect(hint()).toHaveTextContent('shown');
    });

    it('안쪽에서 전파를 막은 키도 다른 키로 친다', () => {
      render(
        <Harness>
          <button onKeyDown={(e) => e.nativeEvent.stopImmediatePropagation()}>inner</button>
        </Harness>
      );

      screen.getByText('inner').addEventListener('keydown', (e) => e.stopPropagation());
      holdCommand();
      wait(200);
      fireEvent.keyDown(screen.getByText('inner'), { key: 'c', metaKey: true });
      wait(1000);

      expect(hint()).toHaveTextContent('hidden');
    });

    it('Mac 밖에서는 Ctrl로 뜨고 ⌘(Windows 키)로는 뜨지 않는다', () => {
      mockEnvironment({ userAgent: WINDOWS_UA });
      render(<Harness />);

      holdCommand();
      wait(1000);
      expect(hint()).toHaveTextContent('hidden');

      fireEvent.keyDown(document.body, { key: 'Control', ctrlKey: true });
      wait(400);
      fireEvent.keyDown(document.body, { key: 'Shift', ctrlKey: true, shiftKey: true });
      expect(hint()).toHaveTextContent('shown');
    });
  });

  describe('이동', () => {
    it.each([
      ['Digit1', '¡', 'first'],
      ['Digit2', '™', 'second'],
      ['Digit3', '£', 'third'],
    ])('Mac에서 ⌘⌥와 %s을 누르면 그 순서의 메뉴를 누른다', (code, key, name) => {
      render(<Harness />);

      // 기본 동작을 막으면 fireEvent가 false를 돌려준다
      const notPrevented = fireEvent.keyDown(document.body, {
        code,
        key,
        metaKey: true,
        altKey: true,
      });

      expect(onPress).toHaveBeenCalledExactlyOnceWith(name);
      expect(notPrevented).toBe(false);
    });

    it('Mac 밖에서는 Ctrl+Shift+숫자로 누른다', () => {
      mockEnvironment({ userAgent: WINDOWS_UA });
      render(<Harness />);

      fireEvent.keyDown(document.body, { code: 'Digit2', key: '@', ctrlKey: true, shiftKey: true });

      expect(onPress).toHaveBeenCalledExactlyOnceWith('second');
    });

    it.each([
      ['탭 이동(⌘1)', { code: 'Digit1', metaKey: true }],
      ['⌥ 없이 ⇧를 더함', { code: 'Digit1', metaKey: true, shiftKey: true }],
      ['⌃를 더함', { code: 'Digit1', metaKey: true, altKey: true, ctrlKey: true }],
      ['메뉴에 없는 순서', { code: 'Digit4', metaKey: true, altKey: true }],
      ['누르고 있어 반복된 입력', { code: 'Digit1', metaKey: true, altKey: true, repeat: true }],
    ])('%s은 건드리지 않는다', (_name, init) => {
      render(<Harness />);

      expect(fireEvent.keyDown(document.body, init)).toBe(true);
      expect(onPress).not.toHaveBeenCalled();
    });
  });

  describe('꺼지는 때', () => {
    function expectOff() {
      holdCommand();
      wait(1000);
      expect(hint()).toHaveTextContent('hidden');

      fireEvent.keyDown(document.activeElement ?? document.body, {
        code: 'Digit1',
        metaKey: true,
        altKey: true,
      });
      expect(onPress).not.toHaveBeenCalled();
    }

    it('글을 쓰는 칸에 초점이 있을 때', () => {
      render(
        <Harness>
          <textarea aria-label="draft" />
        </Harness>
      );
      act(() => screen.getByRole('textbox').focus());

      expectOff();
    });

    it.each([
      ['알림 목록 같은 창', 'dialog'],
      ['드롭다운 메뉴', 'menu'],
    ])('초점이 %s 안에 있을 때', (_name, role) => {
      render(
        <Harness>
          <div role={role} aria-label="popup">
            <button>inside</button>
          </div>
        </Harness>
      );
      act(() => screen.getByText('inside').focus());

      expectOff();
    });

    it('대화창이 배경을 가렸을 때', () => {
      render(<Harness navHidden />);

      expectOff();
    });

    it('왼쪽 메뉴가 없는 폰 폭일 때', () => {
      mockEnvironment({ isDesktop: false });
      render(<Harness />);

      expectOff();
    });
  });
});
