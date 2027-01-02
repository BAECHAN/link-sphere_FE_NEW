import { Moon, Sun, Search, Menu } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@baechan/ui/atoms/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@baechan/ui/atoms/dropdown-menu';
import { Spinner } from '@baechan/ui/atoms/spinner';
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { ROUTES_PATHS } from '@/shared/config/route-paths';
import { useAuthStore } from '@/shared/store/auth.store';
import { useAccount } from '@/entities/account/hooks/useAccount';
import { UserAvatar } from '@/entities/user/ui/UserAvatar';
import { NavbarSearch } from '@/widgets/layout/navbar/ui/NavbarSearch';
import { MobileNavbarSearch } from '@/widgets/layout/navbar/ui/MobileNavbarSearch';
import { RecentSearchPanel } from '@/widgets/layout/navbar/ui/RecentSearchPanel';
import { useRecentSearches } from '@/widgets/layout/navbar/hooks/useRecentSearches';
import { useDelayedLogout } from '@/widgets/layout/navbar/hooks/useDelayedLogout';
import { useMobileSearchPanel } from '@/widgets/layout/navbar/hooks/useMobileSearchPanel';
import { TEXTS } from '@/shared/config/texts';
import { useLoginDialogStore } from '@/shared/store/loginDialog.store';
import { useBackClosableOverlayOpen } from '@/shared/hooks/useBackClosableOverlay';
import { ShortcutDialogMenuItem } from '@/widgets/layout/navbar/ui/ShortcutDialogMenuItem';
import { WhatsNewMenuItem } from '@/widgets/layout/navbar/ui/WhatsNewMenuItem';
import { KebabMenu } from '@baechan/ui/elements/KebabMenu';
import { ToggleButton } from '@baechan/ui/elements/ToggleButton';
import { cn } from '@baechan/ui/lib/tailwind/utils';

interface NavbarProps {
  /** 테마 버튼과 계정 메뉴 사이의 알림 종. 로그인했을 때만 그린다. 다른 슬라이스라 위층이 넘긴다(docs/FE-ARCHITECTURE.md §26) */
  notificationBell: ReactNode;
}

export function Navbar({ notificationBell }: NavbarProps) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { resolvedTheme, setTheme } = useTheme();

  const { account } = useAccount();

  const { isLoggingOut, handleLogout } = useDelayedLogout();
  const openSidebar = useBackClosableOverlayOpen('sidebarOpen');
  const setLoginOnSuccess = useLoginDialogStore((state) => state.setOnSuccess);
  const openLoginDialog = useBackClosableOverlayOpen('loginDialogOpen');

  const navigate = useNavigate();

  const { recentSearches, addRecentSearch, removeRecentSearch, clearRecentSearches } =
    useRecentSearches();

  const { isMobileSearchOpen, openMobileSearch, closeMobileSearch, handleSearchSubmit } =
    useMobileSearchPanel(addRecentSearch);

  const isGuest = !isAuthenticated && !isLoggingOut;
  const themeSwitchLabel =
    resolvedTheme === 'dark' ? TEXTS.nav.switchToLight : TEXTS.nav.switchToDark;

  const switchTheme = () => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');

  const navRef = useRef<HTMLElement>(null);

  // Navbar 실제 렌더 높이를 --navbar-height로 게시한다. Navbar CSS가 바뀌어도(반응형
  // 높이 변경 포함) 이 값을 참조하는 쪽(댓글 작성 폼 스크롤 오프셋 등)이 자동으로 따라간다.
  useLayoutEffect(function publishNavbarHeight() {
    const node = navRef.current;

    if (!node) {
      return;
    }

    function updateNavbarHeight() {
      document.documentElement.style.setProperty('--navbar-height', `${node!.offsetHeight}px`);
    }

    updateNavbarHeight();

    const observer = new ResizeObserver(updateNavbarHeight);

    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  return (
    <>
      <nav
        ref={navRef}
        aria-label={TEXTS.ariaLabels.topMenu}
        className="sticky top-0 z-nav w-full bg-bg-layer-basement/95 backdrop-blur supports-backdrop-filter:bg-bg-layer-basement/60"
      >
        <div className="flex h-16 items-center justify-between px-4">
          {/* Mobile 검색 모드: 뒤로가기 + 입력창 + 지우기가 상단 바 전체를 대체 */}
          {isMobileSearchOpen ? (
            <div className="flex-1 md:hidden">
              <MobileNavbarSearch onClose={closeMobileSearch} onSubmit={handleSearchSubmit} />
            </div>
          ) : (
            <div className="flex md:hidden items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="relative -left-1.5"
                onClick={() => openSidebar()}
              >
                <Menu className="size-6" />
                <span className="sr-only">{TEXTS.nav.openMenu}</span>
              </Button>
              {/* eslint-disable-next-line custom-tailwind/no-raw-title -- 브랜드 워드마크, 제목 역할 토큰 대상 아님 */}
              <Link to={ROUTES_PATHS.POST.ROOT} className="font-bold text-xl tracking-tight">
                {TEXTS.nav.brand}
              </Link>
            </div>
          )}

          {/* Desktop: search bar */}
          <div className="hidden md:flex flex-1 max-w-md mx-4">
            <NavbarSearch
              recentSearches={recentSearches}
              onAddRecentSearch={addRecentSearch}
              onRemoveRecentSearch={removeRecentSearch}
              onClearRecentSearches={clearRecentSearches}
            />
          </div>

          {/* 360px보다 좁은 폰(320px 등)에서는 간격을 줄인다 - 그대로 두면 상단 바가 화면보다 넓어 페이지가 가로로 움직인다 */}
          <div
            className={cn(
              'items-center gap-2 max-[22.5rem]:gap-1 ml-auto',
              isMobileSearchOpen ? 'hidden md:flex' : 'flex'
            )}
          >
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden h-9 w-9"
              onClick={() => openMobileSearch()}
            >
              <Search className="h-5 w-5" />
              <span className="sr-only">{TEXTS.nav.openSearch}</span>
            </Button>

            {/* 비회원은 로그인 버튼 옆 ⋮ 메뉴 안에 둔다 - 버튼을 따로 두면 320px 폰에서 상단 바가 화면보다 30px 넓다 */}
            {!isGuest && (
              <ToggleButton variant="ghost" size="icon" className="h-9 w-9" onClick={switchTheme}>
                <Sun className="h-4 w-4 md:h-5 md:w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute h-4 w-4 md:h-5 md:w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                <span className="sr-only">{themeSwitchLabel}</span>
              </ToggleButton>
            )}

            {isAuthenticated && !isLoggingOut && notificationBell}

            {isLoggingOut ? (
              <Button variant="ghost" size="sm" disabled className="ml-2 gap-2">
                <Spinner className="h-4 w-4 animate-spin" />
                {TEXTS.nav.loggingOut}
              </Button>
            ) : isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="relative h-8 w-8 rounded-full ml-2 max-[22.5rem]:ml-1"
                    aria-label={
                      account?.emailVerified === false
                        ? TEXTS.ariaLabels.accountMenuUnverified
                        : TEXTS.ariaLabels.accountMenu
                    }
                  >
                    <UserAvatar
                      image={account?.image}
                      nickname={account?.nickname}
                      size="md"
                      className="border"
                    />
                    {account?.emailVerified === false && (
                      <span
                        aria-hidden="true"
                        // eslint-disable-next-line custom-tailwind/semantic-color-kind -- 점 둘레를 페이지 바닥색으로 둘러 아바타와 떼어 보인다(선이 아니라 바닥을 비워 보이게 하는 링)
                        className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-bg-critical-solid ring-2 ring-bg-layer-basement"
                      />
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => navigate(ROUTES_PATHS.MY_ACCOUNT)}>
                    {TEXTS.buttons.accountSettings}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate(ROUTES_PATHS.MY_COMMENTS)}>
                    {TEXTS.buttons.myComments}
                  </DropdownMenuItem>
                  <WhatsNewMenuItem />
                  <ShortcutDialogMenuItem />
                  <DropdownMenuItem onClick={() => navigate(ROUTES_PATHS.GUIDELINES)}>
                    {TEXTS.guidelines.pageTitle}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout}>{TEXTS.nav.logOut}</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Button
                  onClick={() => {
                    setLoginOnSuccess(undefined);
                    openLoginDialog();
                  }}
                  size="sm"
                  className="ml-2"
                >
                  {TEXTS.nav.logIn}
                </Button>
                <KebabMenu
                  aria-label={TEXTS.ariaLabels.moreMenu}
                  className="h-9 w-9 -mr-2 [&_svg]:size-5"
                >
                  <DropdownMenuItem onClick={switchTheme}>{themeSwitchLabel}</DropdownMenuItem>
                  <WhatsNewMenuItem />
                  <ShortcutDialogMenuItem />
                  <DropdownMenuItem onClick={() => navigate(ROUTES_PATHS.GUIDELINES)}>
                    {TEXTS.guidelines.pageTitle}
                  </DropdownMenuItem>
                </KebabMenu>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Mobile 검색 모드: 최근 검색 목록이 피드를 대신 덮는다 (탭바는 위에 그대로 눌림) */}
      {isMobileSearchOpen && (
        <RecentSearchPanel
          recentSearches={recentSearches}
          onSelect={handleSearchSubmit}
          onRemove={removeRecentSearch}
          onClearAll={clearRecentSearches}
        />
      )}
    </>
  );
}
