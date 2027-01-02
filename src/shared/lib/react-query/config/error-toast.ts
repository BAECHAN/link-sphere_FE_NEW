import type { Query } from '@tanstack/react-query';
import { ApiError, SessionChangedError, SessionExpiredError } from '@/shared/types/common.type';
import { TEXTS } from '@/shared/config/texts';
import { ErrorUtil } from '@/shared/utils/error.util';
import { LogoutGraceUtil } from '@/shared/utils/logout-grace.util';
import { ERROR_REFERENCE_TOAST_DURATION_MS } from '@/shared/config/const';
import { SERVER_ERROR_CODE } from '@/shared/config/error-code';
import { useAuthStore } from '@/shared/store/auth.store';

export interface CustomMutationMeta {
  successMessage?: string;
  errorMessage?: string;
  /** 응답을 못 받아 결과를 모를 때 errorMessage 대신 쓰는 문구 - "실패했어요"는 사실이 아닐 수 있다 */
  outcomeUnknownMessage?: string;
  manualErrorHandling?: boolean;
  /** 조회 전용 - 켜진(enabled) 구독자 없이 실패하면 알리지 않는다(isUnwatchedQueryFailure) */
  silentWhenInactive?: boolean;
}

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: CustomMutationMeta;
    queryMeta: CustomMutationMeta;
  }
}

/**
 * 전역 에러 토스트를 띄울지, 띄운다면 어떤 문구로 띄울지에 대한 판정 결과. id가 있으면 같은 id의
 * 토스트가 떠 있는 동안 새로 띄우지 않고 그 토스트를 갱신한다(sonner). messageWithoutReference는 오류 번호가 붙은
 * 안내에만 있다 - 번호는 요청마다 달라, 같은 안내인지 가릴 때는 이 문구로 본다. duration도 그 안내에만 있다.
 */
export type ErrorToastDecision =
  | { silent: true }
  | {
      silent: false;
      message: string;
      messageWithoutReference?: string;
      duration?: number;
      log?: readonly unknown[];
      id?: string;
    };

// 요청 한도 초과·보안 정책 차단은 요청 하나가 아니라 지금 앱 상태에 대한 안내라, 같은 순간 여러 요청이
// 함께 실패해도 하나만 보이게 고정 id를 단다. 재시도하지 않는 실패라(retry-policy.ts) 미리 받기가 먼저
// 실패한 뒤 화면이 마운트하며 다시 보낸 요청도 곧바로 실패해, id가 없으면 같은 토스트가 두 번 뜬다
// (docs/SEARCH.md §10).
const EDGE_BLOCKED_TOAST_ID = 'error-edge-blocked';
const RATE_LIMITED_TOAST_ID = 'error-rate-limited';

/** mutation과 query가 의도적으로 다르게 처리하는 지점만 모은 정책. 나머지 판정은 양쪽 동일하다. */
export interface ErrorToastPolicy {
  /** 404를 조용히 넘길지. query만 true — 삭제·비공개 글 안내는 화면의 ErrorBoundary가 소유한다. */
  skipNotFound: boolean;
  /** ApiError가 아닌 에러(네트워크 단절 등)에 토스트를 띄울지. mutation만 true. */
  toastOnNonApiError: boolean;
  /** console.error 접두사에 들어갈 이름. */
  logLabel: 'Mutation' | 'Query';
  /** 어느 분기에도 안 걸린 값(문자열 throw 등)에 띄울 토스트. null이면 조용히 종료. */
  fallbackMessage: string | null;
}

export const MUTATION_ERROR_POLICY: ErrorToastPolicy = {
  skipNotFound: false,
  toastOnNonApiError: true,
  logLabel: 'Mutation',
  fallbackMessage: TEXTS.messages.error.unknownError,
};

export const QUERY_ERROR_POLICY: ErrorToastPolicy = {
  skipNotFound: true,
  toastOnNonApiError: false,
  logLabel: 'Query',
  fallbackMessage: null,
};

const isSessionInvalidCode = (code: string): boolean => {
  return code === SERVER_ERROR_CODE.NOT_LOGGED_IN || code === SERVER_ERROR_CODE.INVALID_TOKEN;
};

/** 안내 문구에 오류 번호를 붙인다(서버 오류에 번호가 있을 때만, ErrorUtil.withErrorReference) */
const withReference = (
  message: string,
  error: unknown
): { message: string; messageWithoutReference?: string; duration?: number } => {
  const referenced = ErrorUtil.withErrorReference(message, error);

  return referenced === message
    ? { message }
    : {
        message: referenced,
        messageWithoutReference: message,
        duration: ERROR_REFERENCE_TOAST_DURATION_MS,
      };
};

/**
 * mutation/query 전역 에러 핸들러가 공유하는 판정 로직. 토스트를 직접 띄우지 않고
 * 결정만 반환한다 — 호출부(queryClient.ts)가 실제 toast.error 호출을 소유한다.
 */
export function resolveErrorToast(
  error: unknown,
  meta: CustomMutationMeta | undefined,
  policy: ErrorToastPolicy
): ErrorToastDecision {
  if (meta?.manualErrorHandling) {
    return { silent: true };
  }

  // 로그인이 만료돼 처리하지 못하고 끝낸 요청(client.ts) - 안내는 만료 정리가 맡는다. meta의 커스텀 문구보다
  // 먼저 본다(errorMessage가 붙은 mutation도 "등록에 실패했어요"를 띄우지 않게).
  if (error instanceof SessionExpiredError) {
    return { silent: true };
  }

  // 보낸 뒤 인증 세대가 바뀌어 처리하지 않고 끝낸 요청(client.ts) - meta의 커스텀 문구보다 먼저 본다(조회에
  // errorMessage가 붙어 있어도 조용히). 조회는 동기화(useAuthEpochSync)가 새 인증으로 다시 불러오고, 로그아웃을
  // 반영하는 중이면 화면이 이미 바뀌고 있으니 알리지 않는다. 그 밖에 사용자가 누른 동작만 이유를 알린다.
  if (error instanceof SessionChangedError) {
    if (!policy.toastOnNonApiError || LogoutGraceUtil.isLoggingOut()) {
      return { silent: true };
    }

    return { silent: false, message: TEXTS.messages.error.sessionChanged };
  }

  // 로그아웃 처리 중(clearQueries의 배경 재요청) 온 401은 세션 만료가 아니라 레이스이므로
  // meta의 커스텀 에러 메시지보다 먼저 걸러 어떤 토스트도 뜨지 않게 한다. 로그인이 풀린 채 쓰던 화면에 머무는
  // 동안(auth.store signedOutInPlace)도 같다 - 다시 로그인하라는 안내는 로그인 창이 이미 맡고 있다.
  if (
    error instanceof ApiError &&
    isSessionInvalidCode(error.code) &&
    (LogoutGraceUtil.isLoggingOut() || useAuthStore.getState().signedOutInPlace)
  ) {
    return { silent: true };
  }

  // 보안 정책(CloudFront/WAF)에 앱 도달 전 차단된 경우 - meta의 커스텀 에러 메시지보다
  // 먼저 처리한다. 그러지 않으면 게시글 등록처럼 errorMessage를 쓰는 mutation은 이 원인을
  // "게시글 등록에 실패했어요" 같은 일반 메시지로 덮어써 사용자가 실제 원인을 알 수 없다.
  if (error instanceof ApiError && error.code === SERVER_ERROR_CODE.EDGE_BLOCKED) {
    return { silent: false, message: TEXTS.messages.error.edgeBlocked, id: EDGE_BLOCKED_TOAST_ID };
  }

  // 요청 한도 초과 - EDGE_BLOCKED와 같은 이유로 meta.errorMessage보다 먼저 처리한다. 코드가
  // 아니라 상태로 판별한다: BE 레이트리밋(RATE_LIMIT_EXCEEDED)뿐 아니라 Lambda 동시 실행
  // 포화 시 Function URL이 주는 429(앱 에러 코드 없음)도 같은 안내가 맞다.
  const rateLimitMessage = ErrorUtil.resolveRateLimitMessage(error);

  if (rateLimitMessage) {
    return { silent: false, message: rateLimitMessage, id: RATE_LIMITED_TOAST_ID };
  }

  // 쓰기 요청의 응답을 못 받았으면 실패라고 단정하지 않는다(docs/FE-ARCHITECTURE.md §28) - meta.errorMessage보다 먼저 본다
  if (policy === MUTATION_ERROR_POLICY && ErrorUtil.isOutcomeUnknown(error)) {
    return {
      silent: false,
      message: meta?.outcomeUnknownMessage ?? TEXTS.messages.error.outcomeUnknown,
    };
  }

  if (meta?.errorMessage) {
    return { silent: false, ...withReference(meta.errorMessage, error) };
  }

  if (error instanceof ApiError) {
    if (isSessionInvalidCode(error.code)) {
      // 세션 정리(clearAll)는 client.ts의 401 인터셉터가 이미 수행했다 - 여기서는
      // 토스트만 띄운다(토스트 단일 소유 원칙, client.ts request()의 401 분기·handleTokenExpired 주석 참고).
      return { silent: false, message: TEXTS.messages.error.loginRequired };
    }

    if (error.code === SERVER_ERROR_CODE.ACCESS_DENIED) {
      return { silent: false, message: TEXTS.messages.error.accessDenied };
    }

    if (policy.skipNotFound && error.status === 404) {
      // 404는 서버 장애가 아니라 화면이 처리해야 할 도메인 상태다(삭제·비공개 글 등).
      // 전역 토스트 대신 각 화면의 ErrorBoundary가 안내를 소유한다.
      return { silent: true };
    }

    // 보안 및 UX를 위해 서버 에러 메시지를 직접 노출하지 않음
    // 상세 에러는 콘솔에 남기고 사용자에게는 일반적인 에러 메시지 표시
    return {
      silent: false,
      ...withReference(TEXTS.messages.error.serverError, error),
      log: [`[API ${policy.logLabel} Error] ${error.message}`, error.data],
    };
  }

  if (policy.toastOnNonApiError && error instanceof Error) {
    return {
      silent: false,
      message: TEXTS.messages.error.serverError,
      log: [`[${policy.logLabel} Error] ${error.message}`],
    };
  }

  if (policy.fallbackMessage === null) {
    return { silent: true };
  }

  return { silent: false, message: policy.fallbackMessage };
}

/**
 * meta.silentWhenInactive를 단 조회가 켜진(enabled) 구독자 없이 실패했는가 - 그 실패를 보여 줄 화면이 없어 토스트를
 * 띄우지 않는다(닫힌 채 마운트된 폴더 선택 창, docs/BOOKMARK.md "hover 프리페치"). 쿼리 옵션은 쿼리당 한 벌이라
 * 구독자가 다시 그려질 때마다 meta를 덮어쓴다(query-core 5.108.4 queryObserver.js의 setOptions) - 창마다 열림 여부로 meta를
 * 바꾸면 마지막에 그려진 창이 이기므로, 실패 순간의 구독 상태(query.isActive())로 판정한다.
 */
export function isUnwatchedQueryFailure(query: Query<unknown, unknown, unknown>): boolean {
  const meta = query.meta as CustomMutationMeta | undefined;

  return meta?.silentWhenInactive === true && !query.isActive();
}
