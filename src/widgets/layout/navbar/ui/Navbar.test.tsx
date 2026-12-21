import { afterEach, describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { ThemeProvider, useTheme } from 'next-themes';
import { renderWithProviders, userEvent } from '@/test/utils';
import { STORAGE_KEYS } from '@/shared/config/storage-keys';
import { TEXTS } from '@/shared/config/texts';
import { useAuthStore } from '@/shared/store/auth.store';
import { Navbar } from '@/widgets/layout/navbar/ui/Navbar';

// sonner.tsx:9가 useTheme()으로 읽는 값은 화면에 안 보이므로, DOM의 .dark와 어긋났던
// 버그를 단언하기 위한 테스트 전용 프로브. NavbarSearch.test.tsx의 LocationSearchProbe 패턴.
function ThemeProbe() {
  const { theme, resolvedTheme } = useTheme();

  return <div data-testid="theme-probe">{`${theme}/${resolvedTheme}`}</div>;
}

// main.tsx:22-27과 동일한 설정으로 감싼다 - renderWithProviders에는 ThemeProvider가 없다.
// widgets 레이어는 app 레이어(src/app/providers/ThemeProvider.tsx)를 import할 수 없어
// (ESLint 레이어 규칙) 그 래퍼가 그대로 전달하는 next-themes의 ThemeProvider를 직접 쓴다.
function renderNavbar() {
  return renderWithProviders(
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      storageKey={STORAGE_KEYS.THEME}
    >
      <Navbar notificationBell={<div data-testid="notification-bell" />} />
      <ThemeProbe />
    </ThemeProvider>,
    { wrapperOptions: { initialEntries: ['/post'] } }
  );
}

// setup.ts는 localStorage를 비우지 않고, cleanup()은 documentElement를 되돌리지 않는다
// (storage.util.test.ts와 같은 이유로 테스트 파일이 직접 정리한다)
afterEach(() => {
  window.localStorage.clear();
  document.documentElement.classList.remove('light', 'dark');
  vi.useRealTimers();
});

describe('Navbar — 테마 토글', () => {
  it('토글하면 선택이 localStorage에 저장돼 새로고침 후에도 살아남는다', async () => {
    const user = userEvent.setup();

    renderNavbar();

    await user.click(screen.getByRole('button', { name: TEXTS.nav.switchToDark }));

    // 수정 전에는 null - classList만 만지고 next-themes를 거치지 않았다
    expect(window.localStorage.getItem(STORAGE_KEYS.THEME)).toBe('dark');
    expect(document.documentElement).toHaveClass('dark');
  });

  it('토글 후 useTheme() 값과 <html> 클래스가 같은 테마를 가리킨다', async () => {
    const user = userEvent.setup();

    renderNavbar();

    await user.click(screen.getByRole('button', { name: TEXTS.nav.switchToDark }));

    // 수정 전에는 'system/light' - 토스트만 반대 테마로 뜨던 원인
    expect(screen.getByTestId('theme-probe')).toHaveTextContent('dark/dark');
  });

  it('이름이 지금 테마의 반대 동작을 읽는다', async () => {
    const user = userEvent.setup();

    renderNavbar();

    await user.click(screen.getByRole('button', { name: TEXTS.nav.switchToDark }));

    expect(screen.getByRole('button', { name: TEXTS.nav.switchToLight })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: TEXTS.nav.switchToDark })).not.toBeInTheDocument();
  });

  it('즉시 다시 누르면 무의식적 더블클릭으로 보고 무시한다', async () => {
    // 가드는 실제 시계(Date.now)로 잰다. 시계를 멈춰 두 클릭 사이를 0ms로 고정한다 — 그러지 않으면 무거운
    // 실행에서 두 클릭 사이가 400ms를 넘어 두 번째 클릭도 받아들여진다(2026-11-26 push 전 훅에서 1번 실패,
    // alert-dialog.test.tsx와 같은 방식)
    vi.useFakeTimers({ toFake: ['Date'] });
    const user = userEvent.setup();

    renderNavbar();
    const toggle = screen.getByRole('button', { name: TEXTS.nav.switchToDark });

    await user.click(toggle);
    // useClickGuard(400ms, useClickGuard.ts) - 그보다 짧은 재클릭은 의식적으로
    // 다시 누른 게 아니라 무의식적인 중복 클릭으로 보고 무시한다.
    await user.click(toggle);

    expect(window.localStorage.getItem(STORAGE_KEYS.THEME)).toBe('dark');
    expect(document.documentElement).toHaveClass('dark');
  });

  it('충분한 시간(400ms) 뒤 다시 누르면 라이트로 돌아간다', async () => {
    const user = userEvent.setup();

    renderNavbar();
    const toggle = screen.getByRole('button', { name: TEXTS.nav.switchToDark });

    await user.click(toggle);
    await new Promise((resolve) => setTimeout(resolve, 450));
    await user.click(toggle);

    expect(window.localStorage.getItem(STORAGE_KEYS.THEME)).toBe('light');
    expect(document.documentElement).not.toHaveClass('dark');
  });

  it('OS가 다크면 첫 클릭이 라이트로 간다 (theme이 아니라 resolvedTheme 기준)', async () => {
    // setup.ts는 matches:false 고정이라 OS 다크 경로를 못 탄다.
    // vi.unstubAllGlobals()는 setup.ts의 IntersectionObserver/ResizeObserver 스텁까지
    // 같이 걷어내므로 쓰지 않고, 이 케이스에서만 matchMedia를 다시 씌운다.
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: true,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const user = userEvent.setup();

    renderNavbar();

    await user.click(screen.getByRole('button', { name: TEXTS.nav.switchToLight }));

    expect(window.localStorage.getItem(STORAGE_KEYS.THEME)).toBe('light');
  });
});

describe('Navbar — 데스크톱 최근검색 배선', () => {
  it('데스크톱 헤더에서 제출하면 최근검색이 localStorage에 저장된다', async () => {
    const user = userEvent.setup();

    renderNavbar();

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.type(input, '리액트');
    await user.keyboard('{Enter}');

    const stored = window.localStorage.getItem(STORAGE_KEYS.SEARCH.RECENT);

    expect(stored && JSON.parse(stored)).toEqual(['리액트']);
  });
});

describe('Navbar — 알림 종', () => {
  it('로그인했으면 보이고 로그인하지 않았으면 없다', () => {
    const { unmount } = renderNavbar();

    expect(screen.queryByTestId('notification-bell')).not.toBeInTheDocument();
    unmount();

    useAuthStore.setState({ isAuthenticated: true });
    renderNavbar();

    expect(screen.getByTestId('notification-bell')).toBeInTheDocument();
  });
});
