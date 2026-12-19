import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useScreenKeyboardOpen } from '@/features/bookmark/select/hooks/useScreenKeyboardOpen';

// jsdom에는 visualViewport가 없어 크기를 바꿀 수 있는 대역을 둔다. innerHeight는 건드리지 않는다 - 키보드가 화면을
// 줄이지 않고 덮는 브라우저(Android Chrome 기본값, iOS)에서도 visualViewport만으로 판단해야 한다
class FakeVisualViewport extends EventTarget {
  width = 411;
  height = 800;
  scale = 1;

  resizeTo(size: Partial<Pick<FakeVisualViewport, 'width' | 'height' | 'scale'>>) {
    Object.assign(this, size);
    this.dispatchEvent(new Event('resize'));
  }
}

let viewport: FakeVisualViewport;

beforeEach(() => {
  viewport = new FakeVisualViewport();
  vi.stubGlobal('visualViewport', viewport);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function renderKeyboard(enabled = true) {
  return renderHook(({ enabled }) => useScreenKeyboardOpen(enabled), {
    initialProps: { enabled },
  });
}

describe('useScreenKeyboardOpen', () => {
  it('보이는 높이가 크게 줄면 떠 있는 것으로, 돌아오면 내려간 것으로 본다', () => {
    const { result } = renderKeyboard();

    expect(result.current).toBe(false);

    act(() => viewport.resizeTo({ height: 478 }));
    expect(result.current).toBe(true);

    act(() => viewport.resizeTo({ height: 800 }));
    expect(result.current).toBe(false);
  });

  it('주소창이 나타난 만큼만 줄면 키보드로 보지 않는다', () => {
    const { result } = renderKeyboard();

    act(() => viewport.resizeTo({ height: 744 }));

    expect(result.current).toBe(false);
  });

  it('키보드가 뜬 채 열려도 한 번 내려간 뒤부터는 맞게 판단한다', () => {
    viewport.height = 478;
    const { result } = renderKeyboard();

    act(() => viewport.resizeTo({ height: 800 }));
    expect(result.current).toBe(false);

    act(() => viewport.resizeTo({ height: 478 }));
    expect(result.current).toBe(true);
  });

  it('화면을 돌려 높이가 준 것은 키보드로 보지 않는다', () => {
    const { result } = renderKeyboard();

    act(() => viewport.resizeTo({ width: 800, height: 411 }));

    expect(result.current).toBe(false);
  });

  it('두 손가락으로 확대해 보이는 범위가 준 것은 키보드로 보지 않는다', () => {
    const { result } = renderKeyboard();

    act(() => viewport.resizeTo({ width: 205.5, height: 400, scale: 2 }));

    expect(result.current).toBe(false);
  });

  it('창이 닫히면 초기화하고, 닫혀 있는 동안은 판단하지 않는다', () => {
    const { result, rerender } = renderKeyboard();

    act(() => viewport.resizeTo({ height: 478 }));
    rerender({ enabled: false });
    expect(result.current).toBe(false);

    act(() => viewport.resizeTo({ height: 800 }));
    act(() => viewport.resizeTo({ height: 478 }));
    expect(result.current).toBe(false);

    act(() => viewport.resizeTo({ height: 800 }));
    rerender({ enabled: true });
    expect(result.current).toBe(false);
  });

  it('visualViewport가 없는 브라우저에서는 늘 false다', () => {
    vi.stubGlobal('visualViewport', undefined);
    const { result } = renderKeyboard();

    expect(result.current).toBe(false);
  });
});
