import { useEffect, useRef } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useAccountQuery } from '@/entities/account/api/account.queries';
import { useIsOverlayOpen } from '@/shared/hooks/useBackClosableOverlay';
import { OverlayEntry } from '@/shared/lib/router/overlay-entry';
import { useAuthStore } from '@/shared/store/auth.store';
import { useHeldOverlayStore } from '@/shared/store/heldOverlay.store';

/**
 * 창에 글을 쓰다 로그인이 풀렸으면, 같은 회원으로 다시 로그인했을 때 그 창을 쓰던 글과 함께 다시 연다
 * (docs/DECISIONS.md 2026-12-31). 다른 회원이면 버린다. 쓰던 화면을 떠났을 때 버리는 것은 OverlayEntry가 한다.
 *
 * 누가 로그인했는지는 로그인한 뒤에 새로 받은 계정으로만 판단한다 - 보호 화면은 로그인이 풀려도 캐시를 남겨 두므로
 * (AuthUtil.applySessionExpired), 새로 받기 전의 값은 이전 회원이다. 그 값으로 견주면 다른 회원에게 글이 보인다.
 *
 * 쓴 글이 있는데 다른 회원으로 바뀌었을 때 피드로 가는 것은 useLeaveOnMemberChange가 맡는다. 앱 전체에서 RootLayout 한
 * 곳에서만 호출한다.
 */
export function useRestoreOverlayAfterSignIn() {
  const { data: account, fetchStatus, isStale, isError } = useAccountQuery();
  const { isAuthenticated, isSignedOutInPlace } = useAuthStore(
    useShallow((state) => ({
      isAuthenticated: state.isAuthenticated,
      isSignedOutInPlace: state.signedOutInPlace !== null,
    }))
  );
  const heldKey = useHeldOverlayStore((state) => state.heldKey);
  const isSignInDialogOpen = useIsOverlayOpen('loginDialogOpen');
  const memberId = account?.id ?? null;
  // 창에 글을 쓰던 회원. 렌더에 쓰지 않는 값이라 ref로 들고 effect에서만 읽고 쓴다(https://react.dev/reference/react/useRef)
  const writerIdRef = useRef<string | null>(null);

  useEffect(
    function rememberWriter() {
      if (!heldKey) {
        writerIdRef.current = memberId;
      }
    },
    [heldKey, memberId]
  );

  useEffect(
    function reopenHeldOverlayForSameMember() {
      if (!heldKey) {
        return;
      }

      if (!isAuthenticated) {
        // 쓰던 화면에 둔 것이 아니라 직접 로그아웃했다
        if (!isSignedOutInPlace) {
          OverlayEntry.dropHeld();
        }

        return;
      }

      // 다시 받는 것까지 실패해 누구인지 알 수 없다. 기다리게 두면 다른 창도 열리지 않는다(OverlayEntry.open). 받는 중에는
      // 로그인하기 전의 실패(만료 응답)가 남아 있을 수 있어 끝난 뒤에 본다
      if (isError && fetchStatus === 'idle') {
        OverlayEntry.dropHeld();

        return;
      }

      // 아직 로그인하기 전에 받은 계정이다 - 로그인하면 모든 캐시가 낡은 것으로 표시된다(useLoginMutation, handleSessionAdoptedSuccess)
      if (isStale || !memberId) {
        return;
      }

      if (memberId !== writerIdRef.current) {
        OverlayEntry.dropHeld();

        return;
      }

      // 로그인 창이 닫히는 뒤로가기가 끝나기 전에 열면 그 뒤로가기가 되살린 창을 닫는다
      if (!isSignInDialogOpen) {
        OverlayEntry.reopenHeld();
      }
    },
    [
      heldKey,
      isAuthenticated,
      isSignedOutInPlace,
      fetchStatus,
      isError,
      isStale,
      memberId,
      isSignInDialogOpen,
    ]
  );
}
