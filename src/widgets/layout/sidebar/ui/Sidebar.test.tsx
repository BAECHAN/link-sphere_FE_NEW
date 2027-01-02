import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useLocation, useNavigate } from 'react-router-dom';
import { renderWithDataRouter, renderWithProviders } from '@/test/utils';
import { WIDE_MEDIA_QUERY } from '@/shared/config/const';
import { TEXTS } from '@/shared/config/texts';
import { useAuthStore } from '@/shared/store/auth.store';
import { useSidebarStore } from '@/shared/store/sidebar.store';
import { Sidebar } from '@/widgets/layout/sidebar/ui/Sidebar';

// 드로어 열림은 라우터가 가 있는 위치에서 읽는다(useBackClosableOverlay) - 드로어를 다루는 테스트는 앱과 같은
// 데이터 라우터(renderWithDataRouter)로 그린다. MemoryRouter 아래에서는 드로어가 늘 닫혀 있어 "닫혔다"는 단언이 그냥 통과한다.
//
// 모바일 드로어 백드롭이 RemoveScroll(react-remove-scroll)로 배경 스크롤을 잠그는지
// 검증한다 - jsdom에서 data-scroll-locked 속성으로 확인 가능함을 실측했다.
describe('Sidebar — 모바일 드로어 배경 스크롤 잠금', () => {
  it('드로어가 닫혀 있으면 배경 스크롤이 잠기지 않는다', () => {
    renderWithDataRouter(<Sidebar />, { wrapperOptions: { initialEntries: ['/post'] } });

    expect(document.body.hasAttribute('data-scroll-locked')).toBe(false);
  });

  it('드로어가 열리면 배경 스크롤이 잠긴다', () => {
    renderWithDataRouter(<Sidebar />, {
      wrapperOptions: { initialEntries: [{ pathname: '/post', state: { sidebarOpen: true } }] },
    });

    expect(document.body.hasAttribute('data-scroll-locked')).toBe(true);
  });

  it('드로어를 언마운트하면 배경 스크롤 잠금이 풀린다', () => {
    const { unmount } = renderWithDataRouter(<Sidebar />, {
      wrapperOptions: { initialEntries: [{ pathname: '/post', state: { sidebarOpen: true } }] },
    });

    expect(document.body.hasAttribute('data-scroll-locked')).toBe(true);

    unmount();

    expect(document.body.hasAttribute('data-scroll-locked')).toBe(false);
  });
});

// jsdom에는 CSS가 없어 실제 숨김·트랜지션은 e2e/sidebar-drawer-focus.mobile.spec.ts가 본다. 여기서는 클래스만 본다.
describe('Sidebar — 모바일 드로어 숨김과 포커스', () => {
  // 두 번째 aside가 모바일 드로어다
  function getDrawer() {
    return screen.getAllByRole('complementary', { hidden: true })[1]!;
  }

  function getDrawerClose() {
    return within(getDrawer()).getByRole('button', { name: TEXTS.ariaLabels.close, hidden: true });
  }

  it('닫혀 있으면 숨기고, 닫히는 동안 보이도록 visibility를 트랜지션에 넣는다', () => {
    renderWithDataRouter(<Sidebar />, { wrapperOptions: { initialEntries: ['/post'] } });

    expect(getDrawer()).toHaveClass(
      '-translate-x-full',
      'invisible',
      'transition-[translate,visibility]'
    );
    expect(getDrawerClose()).not.toHaveFocus();
  });

  it('열리면 바로 보이도록 visibility를 트랜지션에서 빼고 X로 포커스를 옮긴다', () => {
    renderWithDataRouter(<Sidebar />, {
      wrapperOptions: { initialEntries: [{ pathname: '/post', state: { sidebarOpen: true } }] },
    });

    expect(getDrawer()).toHaveClass('translate-x-0', 'visible', 'transition-[translate]');
    expect(getDrawerClose()).toHaveFocus();
  });

  it('Esc를 누르면 닫힌다', async () => {
    const user = userEvent.setup();

    renderWithDataRouter(<Sidebar />, {
      wrapperOptions: {
        initialEntries: ['/post', { pathname: '/post', state: { sidebarOpen: true } }],
      },
    });

    await user.keyboard('{Escape}');

    expect(getDrawer()).toHaveClass('invisible');
  });
});

// 실제 브라우저의 뒤로가기와 스크롤은 e2e/sidebar-drawer-back.mobile.spec.ts가 본다. 여기서는 히스토리 스택만 본다.
describe('Sidebar — 모바일 드로어 링크로 떠나기', () => {
  function LocationProbe() {
    const location = useLocation();
    const navigate = useNavigate();

    return (
      <>
        <div data-testid="pathname">{location.pathname}</div>
        <button onClick={() => navigate(-1)}>back</button>
      </>
    );
  }

  // [아래 칸들, 메뉴를 연 칸] 순서의 스택을 만든다
  function renderDrawerOpenAt(pathname: string, entriesBelow = [pathname]) {
    return renderWithDataRouter(
      <>
        <Sidebar />
        <LocationProbe />
      </>,
      {
        wrapperOptions: {
          initialEntries: [...entriesBelow, { pathname, state: { sidebarOpen: true } }],
        },
      }
    );
  }

  function getAsides() {
    return screen.getAllByRole('complementary', { hidden: true });
  }

  function getDesktopAside() {
    return getAsides()[0]!;
  }

  function getDrawer() {
    return getAsides()[1]!;
  }

  function getLink(container: HTMLElement, name: string) {
    return within(container).getByRole('link', { name, hidden: true });
  }

  async function goBack(user: ReturnType<typeof userEvent.setup>) {
    await user.click(screen.getByText('back'));
  }

  beforeEach(() => {
    useAuthStore.getState().setAuth('token');
  });

  afterEach(() => {
    useAuthStore.getState().clearAuth();
  });

  it('보호된 메뉴로 이동한 뒤 뒤로 오면 메뉴가 닫혀 있다', async () => {
    const user = userEvent.setup();

    renderDrawerOpenAt('/post');

    await user.click(getLink(getDrawer(), TEXTS.nav.bookmark));
    expect(screen.getByTestId('pathname')).toHaveTextContent('/bookmark');

    await goBack(user);

    expect(screen.getByTestId('pathname')).toHaveTextContent('/post');
    expect(getDrawer()).toHaveClass('invisible');
  });

  it('일반 메뉴로 이동한 뒤 뒤로 오면 메뉴가 닫혀 있다', async () => {
    const user = userEvent.setup();

    renderDrawerOpenAt('/bookmark');

    await user.click(getLink(getDrawer(), TEXTS.nav.feed));
    expect(screen.getByTestId('pathname')).toHaveTextContent('/post');

    await goBack(user);

    expect(screen.getByTestId('pathname')).toHaveTextContent('/bookmark');
    expect(getDrawer()).toHaveClass('invisible');
  });

  it('로고로 이동한 뒤 뒤로 오면 메뉴가 닫혀 있다', async () => {
    const user = userEvent.setup();

    renderDrawerOpenAt('/bookmark');

    await user.click(getLink(getDrawer(), TEXTS.nav.brand));
    expect(screen.getByTestId('pathname')).toHaveTextContent('/post');

    await goBack(user);

    expect(screen.getByTestId('pathname')).toHaveTextContent('/bookmark');
    expect(getDrawer()).toHaveClass('invisible');
  });

  it.each([
    ['메뉴 항목', TEXTS.nav.feed],
    ['로고', TEXTS.nav.brand],
  ])(
    '지금 화면을 가리키는 %s는 메뉴만 닫아 다음 뒤로가기가 이전 화면으로 간다',
    async (_name, label) => {
      const user = userEvent.setup();

      renderDrawerOpenAt('/post', ['/bookmark', '/post']);

      await user.click(getLink(getDrawer(), label));

      expect(getDrawer()).toHaveClass('invisible');
      expect(screen.getByTestId('pathname')).toHaveTextContent('/post');

      // 교체했다면 /post가 두 칸 남아 여기서 /post에 머문다
      await goBack(user);

      expect(screen.getByTestId('pathname')).toHaveTextContent('/bookmark');
    }
  );

  it('데스크톱 사이드바의 링크는 교체하지 않고 쌓는다', async () => {
    const user = userEvent.setup();

    renderWithDataRouter(
      <>
        <Sidebar />
        <LocationProbe />
      </>,
      { wrapperOptions: { initialEntries: ['/submit', '/post'] } }
    );

    await user.click(getLink(getDesktopAside(), TEXTS.nav.bookmark));
    expect(screen.getByTestId('pathname')).toHaveTextContent('/bookmark');

    // 교체했다면 /post 칸이 없어져 /submit으로 간다
    await goBack(user);

    expect(screen.getByTestId('pathname')).toHaveTextContent('/post');
  });
});

describe('Sidebar — 데스크톱 햄버거 더블클릭', () => {
  beforeEach(() => {
    useSidebarStore.setState({ isOpen: false });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // 접힌 상태에서 시작하는 데스크톱 햄버거. 누르면 이름이 바뀌니 다시 찾지 말고 변수에 잡아 쓴다
  function getDesktopToggle() {
    return screen.getByRole('button', { name: TEXTS.nav.expandMenu, hidden: true });
  }

  it('이름이 펼침 상태의 반대 동작을 읽는다', async () => {
    const user = userEvent.setup();

    renderWithProviders(<Sidebar />, { wrapperOptions: { initialEntries: ['/post'] } });

    await user.click(getDesktopToggle());

    expect(
      screen.getByRole('button', { name: TEXTS.nav.collapseMenu, hidden: true })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: TEXTS.nav.expandMenu, hidden: true })
    ).not.toBeInTheDocument();
  });

  it('즉시 다시 누르면 무의식적 더블클릭으로 보고 무시한다', async () => {
    // 가드가 재는 실제 시계를 멈춰 두 클릭 사이를 0ms로 고정한다(Navbar.test.tsx의 같은 테스트와 같은 이유)
    vi.useFakeTimers({ toFake: ['Date'] });
    const user = userEvent.setup();

    renderWithProviders(<Sidebar />, { wrapperOptions: { initialEntries: ['/post'] } });
    const toggle = getDesktopToggle();

    await user.click(toggle);
    // useClickGuard(400ms, useClickGuard.ts) - 그보다 짧은 재클릭은 무시한다
    await user.click(toggle);

    expect(useSidebarStore.getState().isOpen).toBe(true);
  });

  it('충분한 시간(400ms) 뒤 다시 누르면 접힌다', async () => {
    const user = userEvent.setup();

    renderWithProviders(<Sidebar />, { wrapperOptions: { initialEntries: ['/post'] } });
    const toggle = getDesktopToggle();

    await user.click(toggle);
    await new Promise((resolve) => setTimeout(resolve, 450));
    await user.click(toggle);

    expect(useSidebarStore.getState().isOpen).toBe(false);
  });
});

// setup.ts의 matchMedia 스텁은 change 이벤트를 낼 수 없어 이 파일에서 다시 씌운다. 다른 쿼리의
// 리스너까지 깨우지 않도록 WIDE_MEDIA_QUERY의 리스너만 모은다(useIsMobile.test.ts와 같은 방식).
function stubWideMediaQuery() {
  const listeners: Array<(e: { matches: boolean }) => void> = [];

  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: (_type: string, listener: (e: { matches: boolean }) => void) => {
      if (query === WIDE_MEDIA_QUERY) {
        listeners.push(listener);
      }
    },
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));

  return {
    change(matches: boolean) {
      act(() => listeners.forEach((listener) => listener({ matches })));
    },
  };
}

describe('Sidebar — 폭이 64rem을 넘나들면 그 폭의 기본값으로 맞춘다', () => {
  // vi.unstubAllGlobals()는 setup.ts의 다른 스텁까지 걷어내므로 같은 모양(matches:false)으로 되돌린다
  afterEach(() => {
    stubWideMediaQuery();
  });

  it('넓어지면 접어 둔 사이드바를 펼친다', () => {
    useSidebarStore.setState({ isOpen: false });
    const media = stubWideMediaQuery();

    renderWithProviders(<Sidebar />, { wrapperOptions: { initialEntries: ['/post'] } });

    media.change(true);

    expect(useSidebarStore.getState().isOpen).toBe(true);
  });

  it('좁아지면 펼친 사이드바를 레일로 접는다(가로로 연 태블릿을 세로로 돌린 경우)', () => {
    useSidebarStore.setState({ isOpen: true });
    const media = stubWideMediaQuery();

    renderWithProviders(<Sidebar />, { wrapperOptions: { initialEntries: ['/post'] } });

    media.change(false);

    expect(useSidebarStore.getState().isOpen).toBe(false);
  });
});

// 언제 뜨고 꺼지는지는 useShortcutHint.test.tsx와 useShortcut.test.tsx가, 메뉴가 밀리지 않는지는 e2e/sidebar-shortcuts.spec.ts가 본다
describe('Sidebar — 단축키 알림', () => {
  const MENU_NAMES = [TEXTS.nav.feed, TEXTS.nav.submit, TEXTS.nav.bookmark];

  function renderSidebarOn(userAgent: string, { isDesktop = true } = {}) {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);
    vi.spyOn(window, 'matchMedia').mockImplementation(
      () =>
        ({
          matches: isDesktop,
          addEventListener: () => {},
          removeEventListener: () => {},
        }) as unknown as MediaQueryList
    );
    useSidebarStore.setState({ isOpen: true });
    renderWithProviders(<Sidebar />, { wrapperOptions: { initialEntries: ['/post'] } });

    const [desktop, drawer] = screen.getAllByRole('complementary', { hidden: true });

    return { desktop: within(desktop!), drawer: drawer! };
  }

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it.each([
    ['Mac', 'Macintosh', 'Meta', { metaKey: true }, 'Meta+Alt', 'Meta+B', '⌥'],
    [
      'Windows',
      'Windows NT 10.0',
      'Control',
      { ctrlKey: true },
      'Control+Shift',
      'Control+B',
      'Shift+',
    ],
  ])(
    '%s의 단축키를 메뉴와 접기 버튼에 알리고, 배지가 떠도 읽는 이름은 그대로다',
    (_name, userAgent, key, modifier, navKeys, toggleKeys, hintPrefix) => {
      vi.useFakeTimers();

      const { desktop, drawer } = renderSidebarOn(userAgent);

      fireEvent.keyDown(document.body, { key, ...modifier });
      act(() => vi.advanceTimersByTime(400));

      MENU_NAMES.forEach((name, index) => {
        const link = desktop.getByRole('link', { name, hidden: true });

        expect(link).toHaveAttribute('aria-keyshortcuts', `${navKeys}+${index + 1}`);
        expect(link).toHaveTextContent(`${hintPrefix}${index + 1}`);
      });

      const toggle = desktop.getByRole('button', { name: TEXTS.nav.collapseMenu, hidden: true });

      expect(toggle).toHaveAttribute('aria-keyshortcuts', toggleKeys);
      expect(toggle).toHaveTextContent('B');

      // 폰 메뉴에는 단축키를 알리지 않는다
      expect(drawer.querySelectorAll('[aria-keyshortcuts], kbd')).toHaveLength(0);
    }
  );

  const countClicks = () => {
    const clicked: string[] = [];

    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement
    ) {
      clicked.push(this.textContent ?? '');
    });

    return clicked;
  };
  const pressNavShortcut = (init: KeyboardEventInit = {}) =>
    fireEvent.keyDown(document.activeElement ?? document.body, {
      code: 'Digit2',
      metaKey: true,
      altKey: true,
      ...init,
    });

  it('메뉴 단축키를 누르면 그 링크를 한 번만 누르고, 누르고 있어 반복된 입력은 건드리지 않는다', () => {
    const clicked = countClicks();

    renderSidebarOn('Macintosh');

    // 기본 동작을 막으면 fireEvent가 false를 돌려준다
    expect(pressNavShortcut()).toBe(false);
    expect(clicked).toEqual([TEXTS.nav.submit]);

    expect(pressNavShortcut({ repeat: true })).toBe(true);
    expect(clicked).toHaveLength(1);
  });

  it.each([
    ['왼쪽 메뉴가 없는 폰 폭일 때', false, false],
    ['글을 쓰는 중일 때', true, true],
  ])(
    '%s는 배지가 뜨지 않고, 메뉴를 누르거나 브라우저 동작을 막지 않는다',
    (_name, isDesktop, isTyping) => {
      vi.useFakeTimers();

      const clicked = countClicks();
      const { desktop } = renderSidebarOn('Macintosh', { isDesktop });
      const textarea = document.createElement('textarea');

      document.body.append(textarea);

      if (isTyping) {
        textarea.focus();
      }

      fireEvent.keyDown(document.body, { key: 'Meta', metaKey: true });
      act(() => vi.advanceTimersByTime(1000));

      expect(pressNavShortcut()).toBe(true);
      expect(desktop.queryByText('⌥1')).not.toBeInTheDocument();
      expect(clicked).toEqual([]);

      textarea.remove();
    }
  );
});
