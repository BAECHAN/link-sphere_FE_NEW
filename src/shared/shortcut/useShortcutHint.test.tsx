import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, screen } from '@testing-library/react';
import { render } from '@/test/utils';
import { useShortcutHint } from '@/shared/shortcut/useShortcutHint';

const MAC_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36';
const WINDOWS_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';

function Harness({
  canShow = () => true,
  children,
}: {
  canShow?: () => boolean;
  children?: ReactNode;
}) {
  const { isHintVisible } = useShortcutHint(canShow);

  return (
    <>
      <output>{isHintVisible ? 'shown' : 'hidden'}</output>
      {children}
    </>
  );
}

const mockUserAgent = (userAgent: string) =>
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);

const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const holdCommand = () => fireEvent.keyDown(document.body, { key: 'Meta', metaKey: true });
const hint = () => screen.getByRole('status');

describe('useShortcutHint', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mockUserAgent(MAC_UA);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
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
      mockUserAgent(WINDOWS_UA);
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

  it('띄우기 직전에 지금 쓸 수 있는지 묻고, 아니면 뜨지 않는다', () => {
    const canShow = vi.fn(() => false);

    render(<Harness canShow={canShow} />);

    holdCommand();
    wait(399);
    expect(canShow).not.toHaveBeenCalled();

    wait(1000);
    expect(canShow).toHaveBeenCalledOnce();
    expect(hint()).toHaveTextContent('hidden');
  });

  // 쓰는 화면이 canShow를 그릴 때마다 새로 만들어도 누르고 있던 시간이 이어져야 한다
  it('누르고 있는 동안 화면이 다시 그려져도 뜨고, 마지막에 넘긴 canShow로 정한다', () => {
    const { rerender } = render(<Harness canShow={() => false} />);

    holdCommand();
    wait(200);
    rerender(<Harness canShow={() => true} />);
    wait(200);

    expect(hint()).toHaveTextContent('shown');
  });
});
