import { useCallback, useEffect, useState } from 'react';
import { focusManager, useQueryClient } from '@tanstack/react-query';
import { isUnusedFailedQuery } from '@/shared/lib/react-query/unused-failed-query';
import { ApiError } from '@/shared/types/common.type';
import { ErrorUtil } from '@/shared/utils/error.util';

/** 스스로 다시 보내기까지 기다리는 시간. 이 수만큼 보내고도 실패하면 멈춘다(사용자 결정 2027-01-02, docs/POST.md) */
const AUTO_RETRY_DELAYS_MS = [5_000, 15_000, 30_000];

/**
 * 기다리는 시간에 무작위로 더하는 최대 비율 - 서버가 살아나는 순간 여러 화면의 요청이 한꺼번에 몰리지 않게 한다
 * (https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter)
 */
const JITTER_RATIO = 0.2;

/**
 * - recovering: 스스로 다시 시도하는 중(기다리는 동안 포함)이거나 버튼으로 다시 받는 중
 * - stopped: retry로 다시 받는다. 정한 횟수를 다 써서 멈췄으면 창에 돌아올 때도 한 번 보낸다
 * - unavailable: 조회 실패가 아니라 그리다 난 오류라 다시 받을 것이 없다
 */
export type FailedQueryRecoveryStatus = 'recovering' | 'stopped' | 'unavailable';

/**
 * 에러 경계가 걷어 낸 화면의 실패한 조회를 그 자리에서 다시 받는다. 경계 안의 화면이 사라져 조회를 보는 곳이 없으므로
 * React Query의 창 복귀·재연결 재조회가 돌지 않는다(query-core 5.109.0 query.js의 onFocus·onOnline).
 *
 * 경계를 먼저 풀지 않고 여기서 받는다 - 먼저 풀면 시도할 때마다 로딩 화면으로 깜빡이고 몇 번 시도했는지 잃는다.
 *
 * @param error 에러 경계가 잡은 오류
 * @param resetErrorBoundary 에러 경계를 푸는 함수. 데이터를 받았거나, 없는 대상(404)이 돼 화면이 안내를 다시 골라야 할 때
 *   부른다. 바뀔 때마다 기다리던 시간이 처음부터 다시 흐르므로 에러 경계가 준 것을 그대로 넘긴다
 */
export function useFailedQueryRecovery(error: unknown, resetErrorBoundary: () => void) {
  const queryClient = useQueryClient();
  // 다시 받기 시작하면 쿼리의 error가 지워지므로 마운트 때 한 번만 찾는다
  const [failedQuery] = useState(findFailedQuery);
  const [autoRetryCount, setAutoRetryCount] = useState(0);
  const [isRequesting, setIsRequesting] = useState(false);
  // 요청 한도·보안 차단처럼 곧바로 다시 보내도 막히는 실패는 버튼으로만 받는다. 다시 받다 실패하면 그 오류로 바뀐다
  const [canAutoRetry, setCanAutoRetry] = useState(() => ErrorUtil.isServerError(error));

  const retry = useCallback(async () => {
    if (!failedQuery) {
      return;
    }

    setIsRequesting(true);

    try {
      // 같은 안내가 시도마다 토스트로 또 뜨지 않게 조용히 받는다. 화면이 열리면 이 옵션은 화면의 것으로 바뀐다
      // (queryObserver.js의 setOptions). 이미 받는 중이면 새로 보내지 않고 그 결과를 함께 기다린다(query.js의 fetch)
      await queryClient.fetchQuery({
        ...failedQuery.options,
        queryKey: failedQuery.queryKey,
        retry: false,
        meta: { ...failedQuery.meta, manualErrorHandling: true },
      });
      resetErrorBoundary();
    } catch (retryError) {
      // 경계가 든 것은 첫 오류라, 풀어야 화면이 새 오류(404)를 받아 "없는 글" 같은 안내를 고른다. 다시 요청하지는 않는다
      if (isNotFound(retryError) && !isNotFound(error)) {
        resetErrorBoundary();

        return;
      }

      setCanAutoRetry(ErrorUtil.isServerError(retryError));
    } finally {
      setIsRequesting(false);
    }
  }, [error, failedQuery, queryClient, resetErrorBoundary]);

  const nextDelay = AUTO_RETRY_DELAYS_MS[autoRetryCount];

  // 타이머와 창 복귀 구독을 잇고 정리한다(https://react.dev/reference/react/useEffect#connecting-to-an-external-system)
  useEffect(
    function scheduleAutoRetry() {
      if (!failedQuery || !canAutoRetry || isRequesting) {
        return;
      }

      // 정한 횟수를 다 썼으면 타이머 없이 창에 돌아올 때만 한 번 보낸다
      let shouldRetryOnFocus = nextDelay === undefined;

      const runAutoRetry = () => {
        setAutoRetryCount((count) => count + 1);
        void retry();
      };

      const timer =
        nextDelay === undefined
          ? undefined
          : setTimeout(
              () => {
                if (focusManager.isFocused()) {
                  runAutoRetry();
                } else {
                  shouldRetryOnFocus = true;
                }
              },
              nextDelay * (1 + Math.random() * JITTER_RATIO)
            );

      const unsubscribe = focusManager.subscribe((isFocused) => {
        if (isFocused && shouldRetryOnFocus) {
          runAutoRetry();
        }
      });

      return () => {
        clearTimeout(timer);
        unsubscribe();
      };
    },
    [canAutoRetry, failedQuery, isRequesting, nextDelay, retry]
  );

  return { status: resolveStatus(), retry };

  function findFailedQuery() {
    const queries = queryClient
      .getQueryCache()
      .getAll()
      .filter((query) => query.state.error !== null && query.state.error === error);

    // 로그인 갱신이 실패하면 함께 기다리던 요청이 모두 같은 오류로 끝난다(client.ts의 cancelSubscribers). 그중 보는 곳이
    // 없는 것이 경계가 걷어 낸 화면의 조회다
    return queries.find(isUnusedFailedQuery) ?? queries[0];
  }

  function resolveStatus(): FailedQueryRecoveryStatus {
    if (!failedQuery) {
      return 'unavailable';
    }

    const isWaitingAutoRetry = canAutoRetry && nextDelay !== undefined;

    return isRequesting || isWaitingAutoRetry ? 'recovering' : 'stopped';
  }
}

function isNotFound(error: unknown): boolean {
  return error instanceof ApiError && error.status === 404;
}
