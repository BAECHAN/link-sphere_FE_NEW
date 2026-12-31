import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useShallow } from 'zustand/react/shallow';
import { authApi } from '@/entities/auth/api/auth.api';
import { useAuthStore } from '@/shared/store/auth.store';
import { ApiError } from '@/shared/types/common.type';
import {
  Login,
  CreateAccount,
  PasswordResetRequest,
  PasswordResetConfirm,
  ChangePassword,
  EmailVerificationRequest,
  EmailVerificationConfirm,
} from '@/entities/auth/model/auth.schema';
import { AuthUtil } from '@/shared/utils/auth.util';
import { ErrorUtil } from '@/shared/utils/error.util';
import { ROUTES_PATHS, isProtectedPath } from '@/shared/config/route-paths';
import { TEXTS } from '@/shared/config/texts';
import { toast } from '@baechan/ui/lib/toast/toast';
import { SERVER_ERROR_CODE } from '@/shared/config/error-code';
import { useNavigate } from 'react-router-dom';
import {
  requestAndRegisterFcmToken,
  reregisterFcmTokenIfGranted,
  unregisterFcmToken,
} from '@/shared/lib/firebase/fcm';
import {
  handleEmailVerificationConfirmSuccess,
  isErroredCacheWithoutData,
} from '@/entities/auth/api/auth.keys';
import { assertMutationAuthEpochUnchanged } from '@/shared/lib/react-query/config/mutation-auth-epoch';
import { shouldRetryIdempotentMutation } from '@/shared/lib/react-query/config/retry-policy';
import { AuthEpochUtil } from '@/shared/utils/auth-epoch.util';
import { IdempotencyKeyUtil } from '@/shared/utils/idempotency-key.util';

export const useLoginMutation = () => {
  const { setAuth, markAuthSynced } = useAuthStore(
    useShallow((state) => ({
      setAuth: state.setAuth,
      markAuthSynced: state.markAuthSynced,
    }))
  );
  const queryClient = useQueryClient();

  return useMutation({
    // 응답을 못 받으면 이 탭은 로그인되지 않아 다시 누르면 된다 - 저절로 다시 보내지 않는다
    retry: false,
    mutationFn: (payload: Login) => authApi.login(payload),
    meta: { manualErrorHandling: true },
    onSuccess: (data) => {
      // 1. 새 토큰 저장 (인증 상태 전환). 세션 플래그를 쓴 뒤에 인증 세대를 바꿔야, 그 변화를 받은
      //    다른 탭(useAuthEpochSync)이 세션 플래그를 보고 쿠키로 세션을 받아들인다
      setAuth(data.accessToken);
      AuthEpochUtil.markLogin();
      // 만료로 띄워 둔 안내(닫을 때까지 남는다)는 다시 로그인했으니 닫는다(AuthUtil.applySessionExpired)
      AuthUtil.dismissSessionExpiredToast();
      // 진행 중인 조회를 취소한다 - 아래 3의 invalidate는 데이터가 없는 진행 중 조회를 다시 부르지 않아, 로그인하는
      // 순간 첫 로딩 중이던 화면이 비로그인 때 보낸 요청의 응답으로 채워졌다(auth.keys.ts handleSessionAdoptedSuccess)
      void queryClient.cancelQueries();
      // 2. 로그아웃이 남긴 에러 캐시만 초기화한다. clearQueries()의 resetQueries()가 토큰을
      //    지운 직후 화면에 남아있던 쿼리를 배경 재요청시켜 401로 error 상태를 만드는데,
      //    Suspense 쿼리는 캐시가 error면 재마운트해도 retryOnMount=false로 막혀 새 요청을
      //    아예 내지 않고 옛 에러를 그대로 다시 throw한다(react-query errorBoundaryUtils의
      //    ensurePreventErrorBoundaryRetry가 retryOnMount를 false로 강제하고, query-core queryObserver의
      //    shouldLoadOnMount가 그 값을 본다). 아래 3의 invalidate는 활성 쿼리만 다시 부르므로 이미 언마운트된
      //    이런 쿼리에는 닿지 못한다. data를 들고 있는 쿼리(재요청만 실패한 경우)는 화면이
      //    멀쩡하고 재마운트 시 정상 재요청되므로 건드리지 않는다 - 지우면 오히려 깜빡인다.
      //    3보다 먼저 둔다: resetQueries의 내부 재조회는 리셋 뒤 predicate가 더 이상
      //    매칭되지 않아 아무것도 다시 부르지 않으므로, 활성 쿼리의 재요청은 3이 맡는다.
      void queryClient.resetQueries({
        predicate: isErroredCacheWithoutData,
      });
      // 3. 캐시를 clear()하지 않고 invalidate만 한다. 인라인 모달 로그인은 페이지 이동
      //    없이 제자리에서 일어나므로, clear()로 캐시를 비우면 마운트된 화면(댓글 목록 등)의
      //    옵저버가 깨져 이후 갱신이 화면에 반영되지 않는다. invalidate는 옵저버를 유지한 채
      //    새 인증 상태로 다시 불러온다(내 좋아요/북마크/계정 등).
      void queryClient.invalidateQueries();
      // 로그인하기 전에 실패해 떠 있던 에러·안내 화면(AsyncBoundary)을 풀어 로그인한 상태로 다시 그린다 - 비로그인으로는
      // 볼 수 없던 글의 안내 등. 위 2의 리셋 뒤에 올린다: 먼저 올리면 에러 캐시가 남은 채 다시 그려져 같은 에러를 또 던진다
      markAuthSynced();
      // 4. FCM 토큰 등록 (브라우저 알림 권한 요청 + 서버 등록)
      void requestAndRegisterFcmToken();

      // 5. 탈퇴 유예(14일) 중이던 계정이 이번 로그인으로 복구됐으면 안내한다 - 정보량이
      //    있는 토스트라(단순 "로그인 성공" 이상) texts-conventions 판단축 2에 해당한다.
      if (data.deletionCancelled) {
        toast.success(TEXTS.messages.success.accountDeletionCancelled);
      }
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        if (error.status === 401) {
          // 서버 원문 메시지(error.data.message)는 노출하지 않는다 - error.util.ts의
          // "날것의 error.message를 노출하지 않는다" 정책과 동일한 규칙(보안·UX).
          toast.error(ErrorUtil.resolvePasswordMismatchMessage(error));
        } else {
          toast.error(
            ErrorUtil.resolvePasswordLimitMessage(error) ?? TEXTS.messages.error.loginFailed
          );
        }
      } else {
        // ApiError가 아닌 경우(오프라인·CORS·DNS 실패 등 네트워크 자체 실패)도 반드시 토스트를
        // 띄운다 - 가입 실패 판정(SignUpUtil.resolveSubmitError)과 동일한 이유(이 분기가 없으면 버튼만 다시
        // 활성화되고 아무 안내 없이 조용히 실패한다).
        toast.error(TEXTS.messages.error.loginFailed);
      }
    },
  });
};

/** 로그아웃한 뒤 이 탭을 정리한다. 로그아웃과 모든 기기에서 로그아웃이 함께 쓴다 */
function finishLogout(): void {
  // 1. auth 상태 즉시 초기화. 현재 화면이 보호 페이지면 공개 피드로 이동하고,
  //    비로그인도 볼 수 있는 페이지면 그대로 머문다(이동 없음).
  if (isProtectedPath(window.location.pathname)) {
    AuthUtil.clearAll(ROUTES_PATHS.POST.ROOT);
  } else {
    AuthUtil.clearAuth();
    AuthUtil.clearQueries();
  }

  // 2. 다른 탭·bfcache 페이지가 이 로그아웃을 알아채게 인증 세대를 바꾼다(useAuthEpochSync).
  //    세션 플래그를 지운 뒤라 그쪽은 세션 복원 없이 로그아웃 상태로 끝난다
  AuthEpochUtil.markLogout();
  // 응답을 못 받은 등록 내용이 탭에 남지 않게 지운다(로그인 만료는 입력을 남겨 재시도하므로 지우지 않는다)
  IdempotencyKeyUtil.clear();

  // 3. FCM 토큰 해제는 백그라운드로 처리
  unregisterFcmToken().catch((error) => {
    console.error('[LOGOUT] Error unregistering FCM token:', error);
  });
}

export const useLogoutMutation = () => {
  const logout = () => {
    // API 요청 먼저 시작 (토큰이 아직 스토어에 있으므로 X-Access-Token 헤더 포함됨)
    authApi.logout().catch((error) => {
      console.error('[LOGOUT] Error logging out:', error);
    });

    finishLogout();
  };

  return {
    mutate: logout,
  };
};

// useLogoutMutation과 달리 서버가 끊은 것을 확인한 뒤에 이 탭을 정리한다 - 먼저 정리하면 실패했을 때도 다른 기기가 끊긴
// 것처럼 보인다. 성공 토스트는 없다: 피드로 옮겨지고 로그인 버튼이 보여 기존 로그아웃과 같다.
export const useLogoutAllMutation = () => {
  return useMutation({
    // 처리됐으면 이 세션도 폐기돼 다시 보낸 요청은 401이다 - 끊겼는데 실패로 보인다
    retry: false,
    mutationFn: () => authApi.logoutAll(),
    meta: { manualErrorHandling: true },
    onSuccess: finishLogout,
    onError: (error) => {
      // 로그인 만료로 끝났으면 안내는 만료 정리가 맡는다(ErrorUtil.isSessionExpired)
      if (ErrorUtil.isSessionExpired(error)) {
        return;
      }

      if (error instanceof ApiError && error.code === SERVER_ERROR_CODE.ACCESS_DENIED) {
        // 데모 계정처럼 이 권한이 없는 역할(BE MemberRole)
        toast.error(TEXTS.messages.error.accessDenied);
      } else {
        toast.error(
          ErrorUtil.resolveRateLimitMessage(error) ??
            ErrorUtil.resolveFailureMessage(
              error,
              TEXTS.messages.error.logoutAllFailed,
              TEXTS.messages.error.logoutAllOutcomeUnknown
            )
        );
      }
    },
  });
};

// 가입 성공 후 화면 전환("메일함을 확인해주세요" 상태)은 useSignUp.ts가 로컬 상태로
// 처리한다 - BE가 가입 시 인증메일을 자동 발송하므로(AuthService.signup) 여기서
// navigate도, 성공 토스트도 필요 없다(화면 자체가 성공을 보여준다, 가시성 원칙). 응답 전에
// 화면을 떠났으면 그 화면을 볼 수 없으니 useSignUp이 그때만 성공 토스트로 대신 알린다.
// 실패 토스트도 여기서 띄우지 않는다 - 화면에 머물렀는지에 따라 안내가 달라 useSignUp이 원인
// (SignUpUtil.resolveSubmitError)을 받아 띄운다. 이 mutation을 다른 곳에서 쓰면 실패 안내를 직접 띄워야 한다.
export const useCreateAccountMutation = () => {
  return useMutation({
    // 처리됐으면 다시 보낸 요청은 409다 - 가입됐는데 실패로 보인다
    retry: false,
    mutationFn: async (payload: CreateAccount) => {
      return await authApi.createAccount(payload);
    },
    meta: {
      manualErrorHandling: true,
    },
  });
};

// 계정 존재 여부와 무관하게 서버가 항상 200을 반환한다(이메일 열람 여부 노출 방지) - 성공
// 여부는 폼이 "메일함을 확인해주세요" 상태로 전환하는 것으로 보여준다(가시성 원칙, 토스트
// 불필요). 여기서 잡는 에러는 네트워크·429·500 등 그 자체가 실패한 경우뿐이다.
export const useRequestPasswordResetMutation = () => {
  return useMutation({
    retry: shouldRetryIdempotentMutation,
    mutationFn: async (payload: PasswordResetRequest, context) => {
      assertMutationAuthEpochUnchanged(context);

      return await IdempotencyKeyUtil.send(`password-reset:${payload.email}`, (key) =>
        authApi.requestPasswordReset(payload, key)
      );
    },
    meta: { manualErrorHandling: true },
    onError: (error) => {
      if (ErrorUtil.isSessionExpired(error)) {
        return;
      }

      // 이 콜백이 없으면 버튼만 다시 활성화되고 아무 안내 없이 조용히 실패한다. "메일함을 확인해주세요" 화면의
      // [다시 보내기]가 실패해도 화면은 그대로라 이 토스트가 유일한 안내다 - 닫을 때까지 남기고, 같은 id로 쌓이지 않게
      // 한다(첫 제출도 같은 mutation이라 함께, docs/FE-ARCHITECTURE.md §14). 응답을 못 받았으면 메일이 갔을 수 있다
      toast.error(
        ErrorUtil.resolveRateLimitMessage(error) ??
          ErrorUtil.resolveFailureMessage(
            error,
            TEXTS.messages.error.passwordResetRequestFailed,
            TEXTS.messages.error.mailRequestOutcomeUnknown
          ),
        {
          id: 'password-reset-request-error',
          duration: Infinity,
        }
      );
    },
  });
};

/**
 * 재설정한 뒤 이 탭의 로그인 상태 - 'signedOut'은 로그인하지 않은 브라우저, 'ended'는 로그인한 그 계정을 재설정했거나
 * 로그인이 이미 만료된 경우, 'alive'는 다른 계정을 재설정한 경우다(BE는 재설정한 계정의 로그인만 모두 끊는다). 일반
 * 요청으로 확인하면 만료 안내가 먼저 떠서(AuthUtil.applySessionExpired) refresh를 직접 부른다. 연결·서버 문제로 확인하지
 * 못했으면 끊긴 것으로 보지 않는다(client.ts handleTokenExpired와 같은 기준).
 */
async function checkSignInAfterPasswordReset(): Promise<'signedOut' | 'ended' | 'alive'> {
  if (!useAuthStore.getState().isAuthenticated) {
    return 'signedOut';
  }

  const authEpoch = AuthEpochUtil.ofToken();

  try {
    const authData = await authApi.refresh();

    // 기다리는 사이 다른 탭이 로그인·로그아웃했으면 받은 토큰은 다른 계정의 것일 수 있다 - 맞추는 일은 useAuthEpochSync가 한다
    if (authData?.accessToken && !AuthEpochUtil.hasChangedSince(authEpoch)) {
      useAuthStore.getState().setAuth(authData.accessToken);
    }

    return 'alive';
  } catch (error) {
    return ErrorUtil.isRefreshRejected(error) && !AuthEpochUtil.hasChangedSince(authEpoch)
      ? 'ended'
      : 'alive';
  }
}

export const useConfirmPasswordResetMutation = () => {
  const navigate = useNavigate();

  return useMutation({
    // 처리됐으면 토큰이 이미 쓰여 다시 보낸 요청은 만료로 실패한다 - 바뀌었는데 실패로 보인다
    retry: false,
    mutationFn: async (payload: PasswordResetConfirm) => {
      return await authApi.confirmPasswordReset(payload);
    },
    meta: {
      successMessage: TEXTS.messages.success.passwordResetConfirmed,
      manualErrorHandling: true,
    },
    onError: (error) => {
      if (error instanceof ApiError && error.code === SERVER_ERROR_CODE.INVALID_ACTION_TOKEN) {
        toast.error(TEXTS.messages.error.passwordResetTokenInvalid);
      } else if (error instanceof ApiError && error.code === SERVER_ERROR_CODE.WEAK_PASSWORD) {
        toast.error(TEXTS.validation.passwordWeak);
      } else {
        toast.error(
          ErrorUtil.resolveFailureMessage(
            error,
            TEXTS.messages.error.passwordResetConfirmFailed,
            TEXTS.messages.error.passwordResetConfirmOutcomeUnknown
          )
        );
      }
    },
    onSuccess: async () => {
      const signIn = await checkSignInAfterPasswordReset();

      if (signIn === 'ended') {
        AuthUtil.clearAll();

        return;
      }

      navigate(signIn === 'alive' ? ROUTES_PATHS.POST.ROOT : ROUTES_PATHS.AUTH.LOGIN);
    },
  });
};

// 성공하면 다른 기기는 전부 로그아웃되고 이 기기만 새 세션을 받는다(auth.api.ts의
// changePassword 참고) - onSuccess에서 그 새 토큰으로 즉시 갱신해야 다음 요청이 401나지 않는다.
export const useChangePasswordMutation = () => {
  const setAuth = useAuthStore((state) => state.setAuth);

  return useMutation({
    // 처리됐으면 이 세션이 폐기돼 다시 보낸 요청은 실패한다 - 바뀌었는데 실패로 보인다
    retry: false,
    mutationFn: (payload: ChangePassword) => authApi.changePassword(payload),
    meta: { manualErrorHandling: true, successMessage: TEXTS.messages.success.passwordChanged },
    onSuccess: (data) => {
      setAuth(data.accessToken);
      // BE가 비밀번호 변경 시 이 기기의 세션 회전 계열(familyId)을 새로 발급하므로,
      // FCM 토큰도 새 계열로 재등록해야 다음 알림부터 끊기지 않는다(fcm.ts 참고).
      // 알림과 무관한 비밀번호 변경 맥락이라 권한은 묻지 않고, 이미 허용한 기기만 재등록한다.
      void reregisterFcmTokenIfGranted();
    },
    onError: (error) => {
      // 로그인 만료로 끝났으면 안내는 만료 정리가 맡는다(ErrorUtil.isSessionExpired)
      if (ErrorUtil.isSessionExpired(error)) {
        return;
      }

      if (error instanceof ApiError && error.code === SERVER_ERROR_CODE.INVALID_CREDENTIALS) {
        // useLoginMutation의 401 처리와 같은 이유로 서버 원문 메시지는 노출하지 않는다.
        toast.error(ErrorUtil.resolvePasswordMismatchMessage(error, { signedIn: true }));
      } else if (error instanceof ApiError && error.code === SERVER_ERROR_CODE.WEAK_PASSWORD) {
        toast.error(TEXTS.validation.passwordWeak);
      } else if (error instanceof ApiError && error.code === SERVER_ERROR_CODE.ACCESS_DENIED) {
        // 데모 계정처럼 계정 설정 권한이 없는 역할(BE MemberRole) - manualErrorHandling이라
        // 전역 핸들러의 같은 문구가 뜨지 않아 여기서 띄운다.
        toast.error(TEXTS.messages.error.accessDenied);
      } else {
        toast.error(
          ErrorUtil.resolvePasswordLimitMessage(error, { signedIn: true }) ??
            ErrorUtil.resolveFailureMessage(
              error,
              TEXTS.messages.error.passwordChangeFailed,
              TEXTS.messages.error.passwordChangeOutcomeUnknown
            )
        );
      }
    },
  });
};

// 계정 존재·인증 여부와 무관하게 서버가 항상 200을 반환한다(useRequestPasswordResetMutation과
// 같은 이유) - MyAccountPage의 "재발송" 버튼 전용이라, 클릭에 대한 눈에 보이는 화면 변화가
// 없으므로(가시성 원칙) 토스트로 결과를 알린다.
export const useRequestEmailVerificationMutation = () => {
  return useMutation({
    retry: shouldRetryIdempotentMutation,
    mutationFn: async (payload: EmailVerificationRequest, context) => {
      assertMutationAuthEpochUnchanged(context);

      return await IdempotencyKeyUtil.send(`email-verification:${payload.email}`, (key) =>
        authApi.requestEmailVerification(payload, key)
      );
    },
    meta: {
      successMessage: TEXTS.messages.success.emailVerificationResent,
      manualErrorHandling: true,
    },
    onError: (error) => {
      if (ErrorUtil.isSessionExpired(error)) {
        return;
      }

      // 성공해도 실패해도 배너가 그대로라 이 토스트가 유일한 안내다 - 닫을 때까지 남기고, 같은 id로 쌓이지 않게
      // 한다(docs/FE-ARCHITECTURE.md §14)
      toast.error(
        ErrorUtil.resolveRateLimitMessage(error) ??
          ErrorUtil.resolveFailureMessage(
            error,
            TEXTS.messages.error.emailVerificationRequestFailed,
            TEXTS.messages.error.mailRequestOutcomeUnknown
          ),
        {
          id: 'email-verification-request-error',
          duration: Infinity,
        }
      );
    },
  });
};

// VerifyEmailPage가 mount 시 token으로 호출한다 - 성공 여부를 페이지 자체가 상태로
// 보여주므로(가시성 원칙) 토스트는 없다. 계정 캐시 무효화만 훅 레벨에서 소유한다
// (React Query 라이프사이클 표 - useMutation({onSuccess})는 언마운트 후에도 실행).
export const useConfirmEmailVerificationMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    // 처리됐으면 토큰이 이미 쓰여 다시 보낸 요청은 만료로 실패한다 - 인증됐는데 실패로 보인다
    retry: false,
    mutationFn: async (payload: EmailVerificationConfirm) => {
      return await authApi.confirmEmailVerification(payload);
    },
    meta: { manualErrorHandling: true },
    onSuccess: () => {
      handleEmailVerificationConfirmSuccess(queryClient);
    },
    onError: (error) => {
      if (ErrorUtil.isOutcomeUnknown(error)) {
        handleEmailVerificationConfirmSuccess(queryClient);
      }
    },
  });
};
