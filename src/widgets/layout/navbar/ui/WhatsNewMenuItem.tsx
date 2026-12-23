import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DropdownMenuItem } from '@baechan/ui/atoms/dropdown-menu';
import { ROUTES_PATHS } from '@/shared/config/route-paths';
import { TEXTS } from '@/shared/config/texts';
import { useAuthStore } from '@/shared/store/auth.store';
import { WhatsNewUtil } from '@/shared/utils/whats-new.util';

/**
 * 프로필 메뉴와 비회원의 ⋮ 메뉴에 함께 두는 "새로운 기능" 항목. 안 본 새 기능이 있으면 글자 옆에 점을 띄운다. 메뉴를 여는
 * 버튼에는 점을 두지 않는다 - 늘 보이는 자리라 관심 없는 사람도 신경 쓰게 된다(2026-12-23 사용자 결정).
 */
export function WhatsNewMenuItem() {
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  // 메뉴가 닫히는 움직임까지 끝나면 내려갔다가 열 때 새로 마운트되므로, 그때 한 번 읽으면 된다
  const [hasUnseen] = useState(() => WhatsNewUtil.hasUnseen(isAuthenticated));

  return (
    <DropdownMenuItem
      className="justify-between gap-4"
      onClick={() => navigate(ROUTES_PATHS.WHATS_NEW)}
    >
      {TEXTS.whatsNew.pageTitle}
      {hasUnseen && (
        <>
          {/* 공백이 없으면 화면 낭독기가 읽는 이름이 "새로운 기능새로 올라옴"으로 붙는다 */}{' '}
          <span aria-hidden="true" className="size-2 rounded-full bg-bg-brand-solid" />
          <span className="sr-only">{TEXTS.whatsNew.unseen}</span>
        </>
      )}
    </DropdownMenuItem>
  );
}
