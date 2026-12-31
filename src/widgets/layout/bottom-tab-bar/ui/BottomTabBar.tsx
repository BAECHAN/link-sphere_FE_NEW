import { Link, useLocation } from 'react-router-dom';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { NAV_ITEMS } from '@/shared/config/nav-items';
import { TEXTS } from '@/shared/config/texts';
import { useLeavingLinkReplace } from '@/shared/hooks/useBackClosableOverlay';
import { useProtectedNavigate } from '@/entities/auth/hooks/useProtectedNavigate';

export function BottomTabBar() {
  const { pathname } = useLocation();
  const protectedNavigate = useProtectedNavigate();
  // 폰 검색창은 하단 탭을 가리지 않아, 열린 채 탭을 누를 수 있다
  const replace = useLeavingLinkReplace();

  return (
    <nav
      aria-label={TEXTS.ariaLabels.bottomMenu}
      className="md:hidden fixed bottom-0 inset-x-0 z-nav border-t bg-bg-layer-basement pb-[env(safe-area-inset-bottom)]"
    >
      <div className="flex h-16">
        {NAV_ITEMS.map(({ to, icon: Icon, label, isActive, requiresAuth }) => {
          const active = isActive(pathname);

          return (
            <Link
              key={to}
              to={to}
              replace={replace}
              onClick={
                requiresAuth
                  ? (e) => {
                      e.preventDefault();
                      protectedNavigate(to);
                    }
                  : undefined
              }
              className={cn(
                // 양 끝 탭은 화면 끝에 닿아 초점 선을 안쪽에 그린다
                'flex flex-1 flex-col items-center justify-center gap-1 select-none -outline-offset-2',
                active && 'bg-bg-transparent-pressed'
              )}
            >
              <Icon className={cn('h-5 w-5', active ? 'text-fg-brand' : 'text-fg-neutral-muted')} />
              <span
                className={cn(
                  'text-xs font-medium leading-tight',
                  active ? 'text-fg-brand' : 'text-fg-neutral-muted'
                )}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
