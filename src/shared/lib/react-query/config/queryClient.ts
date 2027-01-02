import { MutationCache, QueryCache, QueryClient, type Mutation } from '@tanstack/react-query';
import { toast } from '@baechan/ui/lib/toast/toast';
import {
  isUnwatchedQueryFailure,
  resolveErrorToast,
  MUTATION_ERROR_POLICY,
  QUERY_ERROR_POLICY,
  type CustomMutationMeta,
  type ErrorToastDecision,
} from '@/shared/lib/react-query/config/error-toast';
import { shouldRetryQuery } from '@/shared/lib/react-query/config/retry-policy';
import { rememberMutationAuthEpoch } from '@/shared/lib/react-query/config/mutation-auth-epoch';

/** 판정된 결과를 실제로 적용한다 — 토스트·콘솔 부수 효과는 이 한 곳에만 있다. */
const applyErrorToast = (decision: ReturnType<typeof resolveErrorToast>) => {
  if (decision.silent) {
    return;
  }

  if (decision.log) {
    console.error(...decision.log);
  }

  toast.error(decision.message, { id: decision.id, duration: decision.duration });
};

/**
 * 조회 실패 토스트는 문구가 같으면 한 장 - 미리 받기 뒤 화면이 다시 요청하거나 여러 조회가 함께 실패해도 같은
 * 안내가 쌓이지 않게 문구로 id를 단다(sonner 2.0.8은 같은 id면 떠 있는 토스트를 그 자리에서 갱신한다,
 * dist/index.mjs의 Observer create). 429·보안 차단처럼 판정이 이미 단 id는 그대로 둔다. mutation은 누른 동작마다 결과를
 * 알려야 해 합치지 않는다.
 */
const withQueryErrorToastId = (decision: ErrorToastDecision): ErrorToastDecision => {
  if (decision.silent || decision.id) {
    return decision;
  }

  // 오류 번호는 요청마다 다르다 - 번호까지 넣으면 같은 안내가 합쳐지지 않는다
  return {
    ...decision,
    id: `query-error:${decision.messageWithoutReference ?? decision.message}`,
  };
};

/**
 * Mutation 에러 핸들러
 */
const mutationErrorHandler = (
  error: Error,
  _variables: unknown,
  _context: unknown,
  mutation: Mutation<unknown, unknown, unknown, unknown>
) => {
  // interface는 Record<string, unknown>에 대한 암묵적 인덱스 시그니처가 없어
  // Register['mutationMeta'] 조건부 타입이 CustomMutationMeta로 좁혀지지 않는다
  // (캐스팅을 지우면 meta가 Record<string, unknown>으로 폴백됨 — 이 파일 3곳 공통).
  const meta = mutation.meta as CustomMutationMeta | undefined;

  applyErrorToast(resolveErrorToast(error, meta, MUTATION_ERROR_POLICY));
};

/**
 * Mutation 성공 핸들러
 */
const mutationSuccessHandler = (
  _data: unknown,
  _variables: unknown,
  _context: unknown,
  mutation: Mutation<unknown, unknown, unknown, unknown>
) => {
  const meta = mutation.meta as CustomMutationMeta | undefined;

  if (meta?.successMessage) {
    toast.success(meta.successMessage);
  }
};

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      if (isUnwatchedQueryFailure(query)) {
        return;
      }

      const meta = query.meta as CustomMutationMeta | undefined;

      applyErrorToast(withQueryErrorToastId(resolveErrorToast(error, meta, QUERY_ERROR_POLICY)));
    },
  }),
  mutationCache: new MutationCache({
    onMutate: (_variables, _mutation, context) => rememberMutationAuthEpoch(context),
    onError: mutationErrorHandler,
    onSuccess: mutationSuccessHandler,
  }),
  defaultOptions: {
    queries: {
      staleTime: 3 * 60 * 1000, // 3분
      gcTime: 5 * 60 * 1000, // 5분
      retry: shouldRetryQuery,
      refetchOnWindowFocus: true,
      refetchOnMount: true,
      throwOnError: false, // ErrorBoundary 사용 시 true로 변경
    },
  },
});
