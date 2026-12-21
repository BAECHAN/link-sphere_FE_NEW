import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useKeyboardInset } from '@/shared/hooks/useKeyboardInset';

const SCREEN_HEIGHT = 800;

// jsdom에는 visualViewport가 없어 크기와 자리를 바꿀 수 있는 대역을 둔다
class FakeVisualViewport extends EventTarget {
  height = SCREEN_HEIGHT;
  offsetTop = 0;
  scale = 1;

  change(
    type: 'resize' | 'scroll',
    next: Partial<Pick<FakeVisualViewport, 'height' | 'offsetTop' | 'scale'>>
  ) {
    Object.assign(this, next);
    this.dispatchEvent(new Event(type));
  }
}

let viewport: FakeVisualViewport;

beforeEach(() => {
  viewport = new FakeVisualViewport();
  vi.stubGlobal('visualViewport', viewport);
  vi.stubGlobal('innerHeight', SCREEN_HEIGHT);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('useKeyboardInset', () => {
  it('키보드가 화면을 덮으면 덮은 높이를, 내려가면 0을 돌려준다', () => {
    const { result } = renderHook(() => useKeyboardInset());

    expect(result.current).toBe(0);

    act(() => viewport.change('resize', { height: 500 }));
    expect(result.current).toBe(300);

    act(() => viewport.change('resize', { height: SCREEN_HEIGHT }));
    expect(result.current).toBe(0);
  });

  it('키보드가 뜬 채 보이는 화면이 밀려 내려가면 그만큼 뺀다', () => {
    const { result } = renderHook(() => useKeyboardInset());

    act(() => viewport.change('resize', { height: 500 }));
    act(() => viewport.change('scroll', { offsetTop: 120 }));

    expect(result.current).toBe(180);
  });

  it('화면 자체를 줄이는 브라우저에서는 0이다', () => {
    const { result } = renderHook(() => useKeyboardInset());

    vi.stubGlobal('innerHeight', 500);
    act(() => viewport.change('resize', { height: 500 }));

    expect(result.current).toBe(0);
  });

  it('두 손가락으로 확대한 것은 키보드로 보지 않는다', () => {
    const { result } = renderHook(() => useKeyboardInset());

    act(() => viewport.change('resize', { height: 400, scale: 2 }));
    expect(result.current).toBe(0);

    act(() => viewport.change('scroll', { offsetTop: 200 }));
    expect(result.current).toBe(0);
  });

  it('visualViewport가 없는 브라우저에서는 0이다', () => {
    vi.stubGlobal('visualViewport', undefined);
    const { result } = renderHook(() => useKeyboardInset());

    expect(result.current).toBe(0);
  });
});
