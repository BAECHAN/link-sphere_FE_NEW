import { createContext, useContext, type ReactNode } from 'react';
import {
  act,
  render,
  renderHook,
  type RenderHookResult,
  type RenderOptions,
  type RenderResult,
} from '@testing-library/react';
import { QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  createMemoryRouter,
  MemoryRouter,
  RouterProvider,
  type MemoryRouterProps,
} from 'react-router-dom';
import userEvent from '@testing-library/user-event';
import { UiTextsProvider } from '@/app/providers/UiTextsProvider';
import type { BackClosableOverlayKey } from '@/shared/config/back-closable-overlay';
import { NavigationService } from '@/shared/lib/router/navigation';
import { OverlayEntry, resetOverlayEntry } from '@/shared/lib/router/overlay-entry';
import { RouterEvents } from '@/shared/lib/router/router-events';
import {
  QUERY_ERROR_POLICY,
  isUnwatchedQueryFailure,
  resolveErrorToast,
} from '@/shared/lib/react-query/config/error-toast';
import { shouldRetryQuery } from '@/shared/lib/react-query/config/retry-policy';

/**
 * 테스트용 QueryClient 생성.
 * - retry: 0 → 에러 시 재시도 없음 (테스트 타임아웃 방지)
 * - staleTime: 0 → 항상 새로운 데이터 페치 (테스트 격리)
 * - gcTime: 0(기본) → 캐시 즉시 삭제 (테스트 간 데이터 오염 방지)
 *
 * @param overrides.gcTime setQueryData로 캐시를 직접 심고 나중에 getQueryData로 검증하는
 *   테스트는 Infinity를 넘긴다 — 기본값 0이면 옵저버 없는 쿼리가 다음 틱에 즉시 수거된다
 *   (query-core의 Removable.scheduleGc: isValidTimeout(0)이 true로 취급됨).
 * @param overrides.staleTime setQueryData로 심은 캐시를 그대로 쓰고 백그라운드 재조회를
 *   일으키고 싶지 않은 테스트는 Infinity를 넘긴다 — 기본값 0이면 refetchOnMount(기본 true)가
 *   마운트 직후 재조회를 띄워 응답 객체로 참조가 바뀌고, 그 값에 의존하는 effect가 재실행된다.
 */
export function createTestQueryClient(overrides?: {
  gcTime?: number;
  staleTime?: number;
}): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: 0, staleTime: overrides?.staleTime ?? 0, gcTime: overrides?.gcTime ?? 0 },
      // retry는 mutation마다 선언하고(docs/FE-ARCHITECTURE.md §28) 재전송은 기다리지 않는다 - waitFor 기본 대기가 1초다
      mutations: { retry: 0, retryDelay: 0 },
    },
  });
}

/**
 * 운영 queryClient.ts와 같은 재시도 정책·조회 에러 토스트 판정을 쓰는 QueryClient. 토스트를 띄우는 대신
 * 띄웠을 문구를 errorToasts에 모은다 - 조회 실패가 토스트로 이어지는지 셀 때 쓴다. 재시도는 기다리지 않는다.
 */
export function createQueryClientWithErrorToasts() {
  const errorToasts: string[] = [];
  const queryClient = new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => {
        if (isUnwatchedQueryFailure(query)) {
          return;
        }

        const decision = resolveErrorToast(error, query.meta, QUERY_ERROR_POLICY);

        if (!decision.silent) {
          errorToasts.push(decision.message);
        }
      },
    }),
    defaultOptions: { queries: { retry: shouldRetryQuery, retryDelay: 0, gcTime: Infinity } },
  });

  return { queryClient, errorToasts };
}

interface WrapperOptions {
  /** MemoryRouter 초기 경로 */
  initialEntries?: MemoryRouterProps['initialEntries'];
  /** 외부에서 QueryClient 상태를 검사할 때 직접 주입 */
  queryClient?: QueryClient;
  /**
   * RouterProvider.tsx의 v7_startTransition 등 프로덕션 라우터 future 플래그를 재현해야
   * 하는 테스트(정지 구간·suspense 타이밍 검증)에서만 지정한다. 생략하면 기존 테스트와
   * 동일하게 미지정 상태로 렌더된다.
   */
  future?: MemoryRouterProps['future'];
}

interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  wrapperOptions?: WrapperOptions;
}

/**
 * React Query + MemoryRouter Provider를 포함한 커스텀 render 함수.
 * 컴포넌트 테스트에서 이 함수를 사용하면 별도의 Provider 설정 없이 렌더할 수 있습니다.
 *
 * @example
 * const { getByText, queryClient } = renderWithProviders(<PostCard post={mockPost} />);
 */
export function renderWithProviders(
  ui: ReactNode,
  options: CustomRenderOptions = {}
): RenderResult & { queryClient: QueryClient } {
  const { wrapperOptions = {}, ...renderOptions } = options;
  const { initialEntries = ['/'], queryClient = createTestQueryClient(), future } = wrapperOptions;

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <UiTextsProvider>
        <QueryClientProvider client={queryClient}>
          <MemoryRouter initialEntries={initialEntries} future={future}>
            {children}
          </MemoryRouter>
        </QueryClientProvider>
      </UiTextsProvider>
    );
  }

  return { ...render(ui, { wrapper: Wrapper, ...renderOptions }), queryClient };
}

// 라우트 element는 라우터를 만들 때 한 번 정해진다 - rerender로 바뀐 ui가 그 안에 그려지도록 context로 넘긴다
const RouteContentContext = createContext<ReactNode>(null);

function RouteContent() {
  return useContext(RouteContentContext);
}

interface DataRouterWrapperOptions {
  /** createMemoryRouter 초기 경로 - 마지막 항목에서 시작한다 */
  initialEntries?: MemoryRouterProps['initialEntries'];
  /** 외부에서 QueryClient 상태를 검사할 때 직접 주입 */
  queryClient?: QueryClient;
  /**
   * 화면에 붙어 있는 것으로 칠 오버레이. 여는 버튼만 그리는 테스트가 쓴다 - 창을 그리는 쪽이 없으면 열기는 그 코드를
   * 기다리기만 하고 히스토리 칸을 넣지 않는다(overlay-entry.ts)
   */
  mountedOverlays?: BackClosableOverlayKey[];
}

interface DataRouterRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  wrapperOptions?: DataRouterWrapperOptions;
}

/**
 * 앱과 같은 데이터 라우터(RouterProvider.tsx: createBrowserRouter + v7_startTransition + RouterEvents 주입)로
 * 그리는 render 함수. 라우터가 이미 가 있는 위치를 읽는 코드(useBackClosableOverlay 등)는 MemoryRouter 아래에서
 * RouterEvents가 비어 있어 동작하지 않는다 - 그런 컴포넌트를 그릴 때 쓴다. 돌려주는 router로 위치를 확인하거나
 * 뒤로가기(router.navigate(-1))를 흉내 낸다.
 *
 * @example
 * const { router } = renderWithDataRouter(<Screen />);
 * await act(() => router.navigate(-1));
 */
export function renderWithDataRouter(
  ui: ReactNode,
  options: DataRouterRenderOptions = {}
): RenderResult & DataRouterHandles {
  const { wrapperOptions = {}, ...renderOptions } = options;
  const { Wrapper, ...handles } = createDataRouterWrapper(wrapperOptions);

  return { ...render(ui, { wrapper: Wrapper, ...renderOptions }), ...handles };
}

/**
 * renderWithDataRouter의 훅 버전. 라우터가 이미 가 있는 위치를 읽는 훅(useLoginDialog 등)을 renderHook으로 볼 때 쓴다.
 *
 * @example
 * const { result, router } = renderHookWithDataRouter(() => useLoginDialog());
 */
export function renderHookWithDataRouter<Result>(
  callback: () => Result,
  options: { wrapperOptions?: DataRouterWrapperOptions } = {}
): RenderHookResult<Result, unknown> & DataRouterHandles {
  const { Wrapper, ...handles } = createDataRouterWrapper(options.wrapperOptions ?? {});

  return { ...renderHook(callback, { wrapper: Wrapper }), ...handles };
}

interface DataRouterHandles {
  queryClient: QueryClient;
  router: ReturnType<typeof createMemoryRouter>;
}

/**
 * 앱(RouterProvider.tsx)처럼 라우터를 RouterEvents·NavigationService에 잇는다. 라우터를 직접 만드는 테스트가 쓴다.
 * 오버레이 기록은 setup.ts가 아니라 여기서 비운다 - 그 모듈이 NavigationService를 import해, setup.ts에서 부르면 그것을
 * 모킹하는 테스트의 vi.mock이 먹지 않는다(auth.util.ts의 resetLogoutGuard 주석과 같은 이유).
 */
export function connectRouter(
  router: ReturnType<typeof createMemoryRouter>,
  mountedOverlays: BackClosableOverlayKey[] = []
) {
  resetOverlayEntry();
  NavigationService.setNavigate(router.navigate.bind(router));
  RouterEvents.setSource(router);
  mountedOverlays.forEach((key) => OverlayEntry.registerRenderer(key));
}

function createDataRouterWrapper(wrapperOptions: DataRouterWrapperOptions) {
  const {
    initialEntries = ['/'],
    queryClient = createTestQueryClient(),
    mountedOverlays,
  } = wrapperOptions;
  const router = createMemoryRouter([{ path: '*', element: <RouteContent /> }], { initialEntries });

  connectRouter(router, mountedOverlays);

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <UiTextsProvider>
        <QueryClientProvider client={queryClient}>
          <RouteContentContext.Provider value={children}>
            <RouterProvider router={router} future={{ v7_startTransition: true }} />
          </RouteContentContext.Provider>
        </QueryClientProvider>
      </UiTextsProvider>
    );
  }

  return { Wrapper, queryClient, router };
}

/**
 * 실제 시간으로 ms만큼 기다리되 step마다 act를 끝내 그 사이 생긴 렌더를 그린다. act는 안에서 생긴 렌더를 범위가
 * 끝날 때까지 모아 두므로, 한 번에 길게 기다리면 요청이 도는 동안의 렌더('요청 중')를 건너뛰고 응답 뒤 상태만
 * 그린다 - 그 변화에 반응하는 effect(무한 스크롤 등)를 브라우저처럼 재현하려면 step을 응답 지연보다 짧게 둔다.
 */
export async function waitRenderingEachStep(ms: number, step = 5): Promise<void> {
  for (let elapsed = 0; elapsed < ms; elapsed += step) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, step));
    });
  }
}

/**
 * RTL render에 이 앱의 문구 Provider를 씌운 것. 범용 공용 UI 부품은 문구 Provider 밖에서 그리면 오류를 내므로
 * (useUiTexts), 라우터·QueryClient가 필요 없는 테스트도 이 render로 그린다. RTL 공식 안내의 custom render 방식이다
 * (https://testing-library.com/docs/react-testing-library/setup#custom-render).
 */
function renderWithUiTexts(ui: ReactNode, options?: Omit<RenderOptions, 'wrapper'>): RenderResult {
  return render(ui, { wrapper: UiTextsProvider, ...options });
}

// @testing-library/react 전체 re-export → 테스트에서 이 파일 하나만 import. render만 위 함수로 바꿔 내보낸다
export * from '@testing-library/react';
export { renderWithUiTexts as render, userEvent };
