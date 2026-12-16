import '@testing-library/jest-dom/vitest';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import { resetFailedImages } from '@baechan/ui/lib/image/failedImageCache';

afterEach(() => {
  cleanup();
  resetFailedImages();
});

// jsdom에는 matchMedia가 없다. 앱 setup(src/test/setup.ts)과 같은 빈 구현을 둔다 - 동작 줄이기 판정(ScrollUtil)
// 테스트가 이 함수를 감시(spyOn)해 값을 바꾼다
vi.stubGlobal('matchMedia', (query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addListener: vi.fn(),
  removeListener: vi.fn(),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  dispatchEvent: vi.fn(),
}));

// jsdom에는 ResizeObserver가 없다. Radix가 메뉴의 자리와 체크박스의 크기를 잴 때 쓴다 - 앱 setup과 같은 빈 구현을 둔다
vi.stubGlobal(
  'ResizeObserver',
  vi.fn(function ResizeObserverMock() {
    return {
      disconnect: vi.fn(),
      observe: vi.fn(),
      unobserve: vi.fn(),
    };
  })
);
