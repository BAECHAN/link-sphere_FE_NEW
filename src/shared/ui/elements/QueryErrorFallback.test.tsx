import { StrictMode, useState } from 'react';
import {
  focusManager,
  useQuery,
  useSuspenseInfiniteQuery,
  useSuspenseQuery,
  type QueryClient,
} from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  act,
  createQueryClientWithErrorToasts,
  fireEvent,
  renderWithProviders,
  screen,
} from '@/test/utils';
import { TEXTS } from '@/shared/config/texts';
import { ApiError, NetworkError, type ApiErrorResponse } from '@/shared/types/common.type';
import { AsyncBoundary } from '@/shared/ui/elements/AsyncBoundary';
import { QueryErrorFallback } from '@/shared/ui/elements/QueryErrorFallback';

const MESSAGE = '목록을 받지 못함';
const CONTENT = 'loaded content';
const SECOND = 1000;
// 시간표(5·15·30초)에 무작위로 더하는 최대 20%까지 지나게 한다
const FIRST_DELAY = 6 * SECOND;
const SECOND_DELAY = 18 * SECOND;
const THIRD_DELAY = 36 * SECOND;
const LONG_AFTER = 30 * 60 * SECOND;

const apiError = (status: number, code: string) =>
  new ApiError({ status, code, message: 'failed', timestamp: '' } as ApiErrorResponse);

describe('QueryErrorFallback', () => {
  // 조회가 낼 오류. null이면 성공한다 - 서버가 살아나는 것을 흉내 낸다
  let failure: Error | null;
  let queryClient: QueryClient;
  let errorToasts: string[];

  const queryFn = vi.fn(async () => {
    if (failure) {
      throw failure;
    }

    return CONTENT;
  });

  function Content() {
    const { data } = useSuspenseQuery({ queryKey: ['recovery'], queryFn });

    return <p>{data}</p>;
  }

  function InfiniteContent() {
    const { data } = useSuspenseInfiniteQuery({
      queryKey: ['recovery-infinite'],
      queryFn,
      initialPageParam: null,
      getNextPageParam: () => undefined,
    });

    return <p>{data.pages.join(',')}</p>;
  }

  // 화면들처럼 errorFallback을 인라인으로 넘긴다 - 누를 때마다 부모가 다시 그려진다
  function Screen({ infinite = false }: { infinite?: boolean }) {
    const [renderCount, setRenderCount] = useState(0);

    return (
      <>
        <button onClick={() => setRenderCount((count) => count + 1)}>rerender {renderCount}</button>
        <AsyncBoundary
          errorFallback={(props) => <QueryErrorFallback {...props} message={MESSAGE} />}
        >
          {infinite ? <InfiniteContent /> : <Content />}
        </AsyncBoundary>
      </>
    );
  }

  const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
  const retryButton = () => screen.getByRole('button', { name: TEXTS.buttons.retry });
  const preventUncaughtErrorLog = (event: ErrorEvent) => {
    event.preventDefault();
  };

  /** 첫 조회(기존 재시도 포함)가 실패해 안내가 뜬 상태까지 간 뒤, 그때까지의 요청 수를 지운다 */
  async function renderFailed(ui = <Screen />) {
    const view = renderWithProviders(ui, { wrapperOptions: { queryClient } });

    await wait(100);
    expect(screen.getByText(MESSAGE)).toBeInTheDocument();
    queryFn.mockClear();

    return view;
  }

  beforeEach(() => {
    vi.useFakeTimers();
    failure = apiError(500, 'INTERNAL_SERVER_ERROR');
    queryFn.mockClear();
    ({ queryClient, errorToasts } = createQueryClientWithErrorToasts());
    focusManager.setFocused(true);
    window.addEventListener('error', preventUncaughtErrorLog);
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    focusManager.setFocused(undefined);
    window.removeEventListener('error', preventUncaughtErrorLog);
    vi.restoreAllMocks();
  });

  it.each([
    ['일반 조회', false],
    ['무한 조회', true],
  ])('%s: 서버가 살아나면 누르지 않아도 화면이 열린다', async (_name, infinite) => {
    await renderFailed(<Screen infinite={infinite} />);
    expect(screen.getByText(TEXTS.messages.info.reconnecting)).toBeInTheDocument();

    failure = null;
    await wait(FIRST_DELAY);

    expect(screen.getByText(CONTENT)).toBeInTheDocument();
    expect(screen.queryByText(MESSAGE)).toBeNull();
    expect(queryFn).toHaveBeenCalledTimes(1);
  });

  it('연결이 끊긴 실패도 스스로 다시 연결한다', async () => {
    failure = new NetworkError();
    await renderFailed();

    failure = null;
    await wait(FIRST_DELAY);

    expect(screen.getByText(CONTENT)).toBeInTheDocument();
  });

  it('첫 시도는 5초 전에는 보내지 않는다', async () => {
    await renderFailed();

    await wait(4.8 * SECOND);

    expect(queryFn).not.toHaveBeenCalled();
  });

  it('계속 실패하면 자동 요청은 세 번에서 멈추고, 토스트를 더 띄우지 않는다', async () => {
    await renderFailed();
    const toastsAfterFirstFailure = errorToasts.length;

    await wait(FIRST_DELAY);
    expect(queryFn).toHaveBeenCalledTimes(1);
    await wait(SECOND_DELAY);
    expect(queryFn).toHaveBeenCalledTimes(2);
    expect(screen.getByText(TEXTS.messages.info.reconnecting)).toBeInTheDocument();
    await wait(THIRD_DELAY);
    expect(queryFn).toHaveBeenCalledTimes(3);

    await wait(LONG_AFTER);

    expect(queryFn).toHaveBeenCalledTimes(3);
    expect(screen.queryByText(TEXTS.messages.info.reconnecting)).toBeNull();
    expect(screen.getByText(TEXTS.messages.error.retryLater)).toBeInTheDocument();
    expect(toastsAfterFirstFailure).toBe(1);
    expect(errorToasts).toHaveLength(toastsAfterFirstFailure);
  });

  it('부모가 다시 그려져도 시도 횟수를 잃지 않는다', async () => {
    await renderFailed();

    for (const delay of [FIRST_DELAY, SECOND_DELAY, THIRD_DELAY, LONG_AFTER]) {
      fireEvent.click(screen.getByRole('button', { name: /rerender/ }));
      await wait(delay);
    }

    expect(queryFn).toHaveBeenCalledTimes(3);
  });

  it('StrictMode에서도 시도마다 한 번만 보낸다', async () => {
    await renderFailed(
      <StrictMode>
        <Screen />
      </StrictMode>
    );

    await wait(FIRST_DELAY);

    expect(queryFn).toHaveBeenCalledTimes(1);
  });

  it('기다리는 동안 버튼을 누르면 바로 다시 받는다', async () => {
    await renderFailed();

    failure = null;
    fireEvent.click(retryButton());
    await wait(0);

    expect(screen.getByText(CONTENT)).toBeInTheDocument();
  });

  it('요청 한도에 걸린 실패는 스스로 다시 보내지 않고 버튼으로 받는다', async () => {
    failure = apiError(429, 'RATE_LIMIT_EXCEEDED');
    await renderFailed();

    await wait(LONG_AFTER);
    act(() => focusManager.setFocused(false));
    act(() => focusManager.setFocused(true));
    await wait(0);
    expect(queryFn).not.toHaveBeenCalled();
    expect(screen.getByText(TEXTS.messages.error.retryLater)).toBeInTheDocument();

    failure = null;
    fireEvent.click(retryButton());
    await wait(0);

    expect(screen.getByText(CONTENT)).toBeInTheDocument();
  });

  it('다시 보내다 요청 한도에 걸리면 자동 시도를 멈춘다', async () => {
    await renderFailed();

    failure = apiError(429, 'RATE_LIMIT_EXCEEDED');
    await wait(FIRST_DELAY);
    await wait(LONG_AFTER);

    expect(queryFn).toHaveBeenCalledTimes(1);
    expect(screen.getByText(TEXTS.messages.error.retryLater)).toBeInTheDocument();
  });

  it('창이 숨어 있으면 보내지 않고, 돌아오면 보낸다', async () => {
    await renderFailed();

    act(() => focusManager.setFocused(false));
    await wait(LONG_AFTER);
    expect(queryFn).not.toHaveBeenCalled();

    failure = null;
    act(() => focusManager.setFocused(true));
    await wait(0);

    expect(screen.getByText(CONTENT)).toBeInTheDocument();
  });

  it('기다리는 동안 창에 돌아와도 예정보다 일찍 보내지 않는다', async () => {
    await renderFailed();

    act(() => focusManager.setFocused(false));
    act(() => focusManager.setFocused(true));
    await wait(4 * SECOND);

    expect(queryFn).not.toHaveBeenCalled();
  });

  it('멈춘 뒤 창에 돌아오면 한 번만 더 시도한다', async () => {
    await renderFailed();
    await wait(FIRST_DELAY);
    await wait(SECOND_DELAY);
    await wait(THIRD_DELAY);
    queryFn.mockClear();

    act(() => focusManager.setFocused(false));
    act(() => focusManager.setFocused(true));
    await wait(LONG_AFTER);

    expect(queryFn).toHaveBeenCalledTimes(1);
    expect(screen.getByText(TEXTS.messages.error.retryLater)).toBeInTheDocument();
  });

  // 로그인 갱신이 실패하면 기다리던 요청이 모두 같은 오류 객체로 끝난다(client.ts의 cancelSubscribers)
  it('다른 조회가 같은 오류로 함께 실패했어도 이 화면의 조회를 다시 받는다', async () => {
    const otherQueryFn = vi.fn(async () => {
      throw failure;
    });

    function OtherQuery() {
      useQuery({ queryKey: ['other'], queryFn: otherQueryFn });

      return null;
    }

    await renderFailed(
      <>
        <OtherQuery />
        <Screen />
      </>
    );
    otherQueryFn.mockClear();

    failure = null;
    await wait(FIRST_DELAY);

    expect(screen.getByText(CONTENT)).toBeInTheDocument();
    expect(otherQueryFn).not.toHaveBeenCalled();
  });

  it('화면을 떠나면 더 보내지 않는다', async () => {
    const { unmount } = await renderFailed();

    unmount();
    await wait(LONG_AFTER);

    expect(queryFn).not.toHaveBeenCalled();
  });

  it('멈춘 화면을 떠난 뒤에는 창에 돌아와도 보내지 않는다', async () => {
    const { unmount } = await renderFailed();

    await wait(FIRST_DELAY);
    await wait(SECOND_DELAY);
    await wait(THIRD_DELAY);
    queryFn.mockClear();

    unmount();
    act(() => focusManager.setFocused(false));
    act(() => focusManager.setFocused(true));
    await wait(LONG_AFTER);

    expect(queryFn).not.toHaveBeenCalled();
  });

  it('조회가 아니라 그리다 난 오류에는 문구만 보인다', async () => {
    // 상관없는 조회가 실패해 있어도 그 조회와 엮지 않는다
    await queryClient.prefetchQuery({ queryKey: ['unrelated'], queryFn, retry: false });

    function Broken(): never {
      throw new Error('render failed');
    }

    renderWithProviders(
      <AsyncBoundary errorFallback={(props) => <QueryErrorFallback {...props} message={MESSAGE} />}>
        <Broken />
      </AsyncBoundary>,
      { wrapperOptions: { queryClient } }
    );

    expect(screen.getByText(MESSAGE)).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.queryByText(TEXTS.messages.info.reconnecting)).toBeNull();
  });
});
