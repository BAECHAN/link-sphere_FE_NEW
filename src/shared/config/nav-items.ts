import type { LucideIcon } from 'lucide-react';
import { Bookmark, Home, Link2 } from 'lucide-react';
import { ROUTES_PATHS } from '@/shared/config/route-paths';
import { TEXTS } from '@/shared/config/texts';
import type { ShortcutId } from '@/shared/shortcut/shortcuts';

export interface NavItemConfig {
  to: string;
  icon: LucideIcon;
  label: string;
  /** 이 화면으로 가는 단축키. 숫자가 메뉴의 순서와 같아야 한다(shortcuts.test.ts) */
  shortcut: ShortcutId;
  isActive: (pathname: string) => boolean;
  /** 인증이 필요한 항목 — 비로그인 클릭 시 이동 대신 로그인 모달을 띄운다 */
  requiresAuth?: boolean;
}

// '/post/edit/:id' → '/post/edit' (prefix 매칭용, usePostCard의 EDIT.replace 컨벤션과 동일)
const POST_EDIT_PATH = ROUTES_PATHS.POST.EDIT.replace('/:id', '');

export const NAV_ITEMS: NavItemConfig[] = [
  {
    to: ROUTES_PATHS.POST.ROOT,
    icon: Home,
    label: TEXTS.nav.feed,
    shortcut: 'goHome',
    isActive: (pathname) =>
      pathname.startsWith(ROUTES_PATHS.POST.ROOT) &&
      !pathname.startsWith(ROUTES_PATHS.POST.SUBMIT) &&
      !pathname.startsWith(POST_EDIT_PATH),
  },
  {
    to: ROUTES_PATHS.POST.SUBMIT,
    icon: Link2,
    label: TEXTS.nav.submit,
    shortcut: 'goSubmit',
    isActive: (pathname) =>
      pathname.startsWith(ROUTES_PATHS.POST.SUBMIT) || pathname.startsWith(POST_EDIT_PATH),
    requiresAuth: true,
  },
  {
    to: ROUTES_PATHS.BOOKMARK,
    icon: Bookmark,
    label: TEXTS.nav.bookmark,
    shortcut: 'goBookmark',
    isActive: (pathname) => pathname.startsWith(ROUTES_PATHS.BOOKMARK),
    requiresAuth: true,
  },
];
