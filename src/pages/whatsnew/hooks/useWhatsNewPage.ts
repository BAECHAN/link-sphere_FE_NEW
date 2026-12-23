import { useEffect, type MouseEvent } from 'react';
import { useProtectedNavigate } from '@/entities/auth/hooks/useProtectedNavigate';
import { isProtectedPath } from '@/shared/config/route-paths';
import { WhatsNewUtil } from '@/shared/utils/whats-new.util';

export function useWhatsNewPage() {
  const protectedNavigate = useProtectedNavigate();

  useEffect(function markWhatsNewSeen() {
    WhatsNewUtil.markSeen();
  }, []);

  /** 로그인이 필요한 화면이면 하단 탭처럼 로그인 창을 먼저 연다 */
  const handleLinkClick = (event: MouseEvent, to: string) => {
    if (!isProtectedPath(to)) {
      return;
    }

    event.preventDefault();
    protectedNavigate(to);
  };

  return { handleLinkClick };
}
