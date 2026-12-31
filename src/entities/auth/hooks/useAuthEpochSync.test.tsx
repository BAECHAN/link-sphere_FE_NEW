import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClientProvider, useQuery, type QueryClient } from '@tanstack/react-query';
import { type ReactNode } from 'react';
import { http, HttpResponse } from 'msw';
import { server } from '@/mocks/server';
import { API_BASE_URL, API_ENDPOINTS } from '@/shared/config/api';
import { STORAGE_KEYS } from '@/shared/config/storage-keys';
import { ROUTES_PATHS } from '@/shared/config/route-paths';
import { TEXTS } from '@/shared/config/texts';
import { toast } from '@baechan/ui/lib/toast/toast';
import { useAuthStore } from '@/shared/store/auth.store';
import { useLoginDialogStore } from '@/shared/store/loginDialog.store';
import { clearUnsavedChanges, useUnsavedChangesStore } from '@/shared/store/unsavedChanges.store';
import { AuthEpochUtil } from '@/shared/utils/auth-epoch.util';
import { LocalStorageUtil } from '@/shared/utils/storage.util';
import { createTestQueryClient } from '@/test/utils';

// AuthUtil이 import하는 NavigationService는 이 파일 안에서만 모킹한다(auth.util.test.ts와 같은 이유)
vi.mock('@/shared/lib/router/navigation', () => ({
  NavigationService: { navigate: vi.fn(), setNavigate: vi.fn() },
}));

import { mountOverlayWithoutRouter } from '@/test/overlays';
import { NavigationService } from '@/shared/lib/router/navigation';
import { AuthUtil } from '@/shared/utils/auth.util';
import { useAuthEpochSync } from '@/entities/auth/hooks/useAuthEpochSync';

const url = (endpoint: string) => `${API_BASE_URL}${endpoint}`;

function Wrapper({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={createTestQueryClient()}>{children}</QueryClientProvider>;
}

/** 캐시를 직접 들여다보는 테스트용 - 넘긴 QueryClient로 감싼다 */
function wrapperWith(queryClient: QueryClient) {
  return function WrapperWithClient({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

/** 이 탭이 로그인한 상태(토큰 + 세션 플래그 + 이 탭이 쓴 세대) */
function signInThisTab(token = 'token-a') {
  useAuthStore.getState().setAuth(token);
  useAuthStore.getState().setAuthResolved(true);
  AuthEpochUtil.markLogin();
}

/** 다른 탭이 로그아웃했다 - 그 탭이 세션 플래그를 지우고 세대를 바꾼 뒤 storage 이벤트가 온다 */
function signOutInOtherTab() {
  LocalStorageUtil.removeItem(STORAGE_KEYS.AUTH.HAS_SESSION);
  LocalStorageUtil.setItem(STORAGE_KEYS.AUTH.EPOCH, 'out:other-tab');
  window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEYS.AUTH.EPOCH }));
}

/** 다른 탭이 로그인했다(세션 플래그를 쓴 뒤 세대를 바꿈). dispatch=false면 이벤트 없이 값만 바뀐다(bfcache에 멈춰 있던 사이) */
function signInInOtherTab({ dispatch = true } = {}) {
  LocalStorageUtil.setItem(STORAGE_KEYS.AUTH.HAS_SESSION, true);
  LocalStorageUtil.setItem(STORAGE_KEYS.AUTH.EPOCH, 'in:other-tab');

  if (dispatch) {
    window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEYS.AUTH.EPOCH }));
  }
}

/** spy는 refresh가 실어 보낸 X-Access-Token(없으면 null)으로 불린다 */
function mockRefresh(accessToken: string | null) {
  const spy = vi.fn();

  server.use(
    http.post(url(API_ENDPOINTS.auth.refresh), ({ request }) => {
      spy(request.headers.get('X-Access-Token'));

      if (!accessToken) {
        return HttpResponse.json(
          { status: 401, code: 'INVALID_REFRESH_TOKEN', message: '', timestamp: '' },
          { status: 401 }
        );
      }

      return HttpResponse.json(
        { status: 200, message: 'ok', data: { accessToken }, timestamp: '' },
        { status: 200 }
      );
    })
  );

  return spy;
}

/** BE처럼: 토큰을 실어 보내면(이 탭의 옛 계정) 409, 토큰 없이 보내면 쿠키 주인 계정의 새 토큰. 실어 보낸 토큰을 차례로 담는다 */
function mockRefreshMismatch() {
  const hints: Array<string | null> = [];

  server.use(
    http.post(url(API_ENDPOINTS.auth.refresh), ({ request }) => {
      const hint = request.headers.get('X-Access-Token');

      hints.push(hint);

      if (hint) {
        return HttpResponse.json(
          { status: 409, code: 'SESSION_MISMATCH', message: '', timestamp: '' },
          { status: 409 }
        );
      }

      return HttpResponse.json(
        { status: 200, message: 'ok', data: { accessToken: 'token-b' }, timestamp: '' },
        { status: 200 }
      );
    })
  );

  return hints;
}

function restoreFromBfcache() {
  window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
}

const DIRTY_KEY = 'post-create';

describe('useAuthEpochSync', () => {
  beforeEach(() => mountOverlayWithoutRouter('loginDialogOpen'));

  beforeEach(() => {
    window.history.replaceState(null, '', '/post');
  });

  afterEach(() => {
    vi.clearAllMocks();
    AuthUtil.resetLogoutGuard();
    useAuthStore.getState().setAuthResolved(false);
    useLoginDialogStore.setState({ onSuccess: undefined, pendingAction: undefined });
    clearUnsavedChanges(DIRTY_KEY);
    window.localStorage.clear();
  });

  it('다른 탭이 로그아웃하면 이 탭도 로그아웃 상태가 되고, 공개 경로에서는 이동하지 않는다', () => {
    signInThisTab();
    renderHook(() => useAuthEpochSync(), { wrapper: Wrapper });

    signOutInOtherTab();

    expect(useAuthStore.getState().accessToken).toBeNull();
    expect(NavigationService.navigate).not.toHaveBeenCalled();
  });

  it('다른 탭이 로그아웃했을 때 보호 경로에 있으면 /post로 옮긴다', () => {
    window.history.replaceState(null, '', ROUTES_PATHS.BOOKMARK);
    signInThisTab();
    renderHook(() => useAuthEpochSync(), { wrapper: Wrapper });

    signOutInOtherTab();

    expect(useAuthStore.getState().accessToken).toBeNull();
    expect(NavigationService.navigate).toHaveBeenCalledWith(ROUTES_PATHS.POST.ROOT, {
      replace: true,
    });
  });

  it('쓰는 중에 다른 탭이 로그아웃하면 보호 경로여도 옮기지 않고 그 자리에 로그인 창을 연다', () => {
    window.history.replaceState(null, '', ROUTES_PATHS.POST.SUBMIT);
    signInThisTab();
    useUnsavedChangesStore.getState().markDirty(DIRTY_KEY);
    renderHook(() => useAuthEpochSync(), { wrapper: Wrapper });

    signOutInOtherTab();

    expect(useAuthStore.getState().accessToken).toBeNull();
    expect(useAuthStore.getState().signedOutInPlace).toEqual({
      reason: 'signedOutElsewhere',
      pathname: ROUTES_PATHS.POST.SUBMIT,
    });
    expect(NavigationService.navigate).toHaveBeenCalledTimes(1);
    expect(NavigationService.navigate).toHaveBeenCalledWith(ROUTES_PATHS.POST.SUBMIT, {
      state: { loginDialogOpen: true, loginDialogReason: 'signedOutElsewhere' },
      replace: false,
      preventScrollReset: true,
    });
  });

  it('쓰는 중에 다른 탭이 로그아웃하면 공개 경로에서도 그 자리에 로그인 창을 연다', () => {
    window.history.replaceState(null, '', '/post/post-1');
    signInThisTab();
    useUnsavedChangesStore.getState().markDirty(DIRTY_KEY);
    renderHook(() => useAuthEpochSync(), { wrapper: Wrapper });

    signOutInOtherTab();

    expect(useAuthStore.getState().accessToken).toBeNull();
    expect(NavigationService.navigate).toHaveBeenCalledWith('/post/post-1', {
      state: { loginDialogOpen: true, loginDialogReason: 'signedOutElsewhere' },
      replace: false,
      preventScrollReset: true,
    });
  });

  it('토큰을 든 살아 있는 탭이 다른 탭의 로그인을 받으면 내보내지 않고 새 세션을 받아들인다', async () => {
    window.history.replaceState(null, '', ROUTES_PATHS.BOOKMARK);
    signInThisTab('token-a');
    const refresh = mockRefresh('token-b');

    renderHook(() => useAuthEpochSync(), { wrapper: Wrapper });

    signInInOtherTab();

    await waitFor(() => expect(useAuthStore.getState().accessToken).toBe('token-b'));
    expect(refresh).toHaveBeenCalledTimes(1);
    // 들고 있던 토큰을 실어 보내 BE가 같은 회원인지 확인한다
    expect(refresh).toHaveBeenCalledWith('token-a');
    expect(NavigationService.navigate).not.toHaveBeenCalled();
  });

  it('받아들이면 첫 로딩 중이던 조회를 취소하고 새 토큰으로 다시 요청한다', async () => {
    signInThisTab('token-a');
    mockRefresh('token-b');
    const queryClient = createTestQueryClient();
    // 첫 요청은 옛 토큰으로 나가 받아들이는 동안 끝나지 않는다
    const queryFn = vi
      .fn<() => Promise<string | null>>()
      .mockImplementationOnce(() => new Promise(() => {}))
      .mockImplementation(() => Promise.resolve(useAuthStore.getState().accessToken));
    const { result } = renderHook(
      () => {
        useAuthEpochSync();

        return useQuery({ queryKey: ['first-load'], queryFn });
      },
      { wrapper: wrapperWith(queryClient) }
    );

    expect(queryFn).toHaveBeenCalledTimes(1);

    signInInOtherTab();

    // invalidate만으로는 데이터 없이 진행 중인 조회를 다시 부르지 않는다(query-core 5.108.4 query.js의 fetch)
    await waitFor(() => expect(result.current.data).toBe('token-b'));
    expect(queryFn).toHaveBeenCalledTimes(2);
  });

  it('받아들이기에 성공하면 에러 캐시를 리셋한 뒤에 반영 횟수를 올린다 - 떠 있던 에러 화면(AsyncBoundary)을 푸는 신호', async () => {
    const failedKey = ['failed-before-adoption'];

    signInThisTab('token-a');
    mockRefresh('token-b');
    const queryClient = createTestQueryClient({ gcTime: Infinity });

    await queryClient
      .fetchQuery({ queryKey: failedKey, queryFn: () => Promise.reject(new Error('failed')) })
      .catch(() => {});
    const countBefore = useAuthStore.getState().authSyncedCount;
    // 횟수가 먼저 오르면 에러 캐시가 남은 채 다시 그려져 같은 에러를 또 던진다 - 오르는 순간의 캐시 상태를 본다
    let statusWhenMarked: string | undefined;
    const unsubscribe = useAuthStore.subscribe((state, previous) => {
      if (state.authSyncedCount !== previous.authSyncedCount) {
        statusWhenMarked = queryClient.getQueryState(failedKey)?.status;
      }
    });

    renderHook(() => useAuthEpochSync(), { wrapper: wrapperWith(queryClient) });

    signInInOtherTab();

    await waitFor(() => expect(useAuthStore.getState().authSyncedCount).toBe(countBefore + 1));
    expect(statusWhenMarked).toBe('pending');
    unsubscribe();
  });

  it('받아들이기가 실패해 로그아웃 처리로 끝나도 공개 경로면 반영 횟수를 올린다 - 비로그인으로 다시 그린다', async () => {
    signInThisTab('token-a');
    const refresh = mockRefresh(null);
    const countBefore = useAuthStore.getState().authSyncedCount;

    renderHook(() => useAuthEpochSync(), { wrapper: Wrapper });

    signInInOtherTab();

    await waitFor(() => expect(refresh).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(useAuthStore.getState().accessToken).toBeNull());
    // 받아들이기 자체는 올리지 않는다 - 뒤따르는 로그아웃 반영(AuthUtil.applySignOutFromElsewhere)이 한 번 올린다
    expect(useAuthStore.getState().authSyncedCount).toBe(countBefore + 1);
  });

  it('받아들이려던 세션이 다른 계정이면(SESSION_MISMATCH) 로그아웃 처리 뒤 그 계정으로 복원하고 알린다', async () => {
    window.history.replaceState(null, '', ROUTES_PATHS.BOOKMARK);
    signInThisTab('token-a');
    const hints = mockRefreshMismatch();
    const toastInfo = vi.spyOn(toast, 'info');

    renderHook(() => useAuthEpochSync(), { wrapper: Wrapper });

    signInInOtherTab();

    await waitFor(() => expect(useAuthStore.getState().accessToken).toBe('token-b'));
    expect(hints).toEqual(['token-a', null]);
    // 이전 계정으로 쓰던 보호 화면은 떠난다(bfcache 복원 때와 같은 엄격한 처리)
    expect(NavigationService.navigate).toHaveBeenCalledWith(ROUTES_PATHS.POST.ROOT, {
      replace: true,
    });
    expect(toastInfo).toHaveBeenCalledWith(TEXTS.messages.info.switchedToOtherAccount);
    toastInfo.mockRestore();
  });

  it('공개 화면에서 쓰는 중에 받아들이려던 세션이 다른 계정이면 쓰던 글을 버리고 /post로 간다', async () => {
    window.history.replaceState(null, '', '/post/post-1');
    signInThisTab('token-a');
    useUnsavedChangesStore.getState().markDirty(DIRTY_KEY);
    const hints = mockRefreshMismatch();

    renderHook(() => useAuthEpochSync(), { wrapper: Wrapper });

    signInInOtherTab();

    await waitFor(() => expect(useAuthStore.getState().accessToken).toBe('token-b'));
    expect(hints).toEqual(['token-a', null]);
    // 이전 계정의 글이 쿠키 주인 계정에게 보이지 않게 이탈 확인 등록까지 비운다
    expect(useUnsavedChangesStore.getState().dirtyKeys.size).toBe(0);
    expect(NavigationService.navigate).toHaveBeenCalledWith(ROUTES_PATHS.POST.ROOT, {
      replace: true,
    });
  });

  it('bfcache 복원 때 그 사이 다른 계정이 로그인했으면 로그아웃 처리 뒤 새 세션으로 복원한다', async () => {
    window.history.replaceState(null, '', ROUTES_PATHS.BOOKMARK);
    signInThisTab('token-a');
    mockRefresh('token-b');
    renderHook(() => useAuthEpochSync(), { wrapper: Wrapper });

    // 멈춰 있던 사이라 storage 이벤트를 받지 못했다
    signInInOtherTab({ dispatch: false });
    restoreFromBfcache();

    // 중간에 로그아웃이 있었는지 알 수 없어 엄격하게 - 보호 경로에서 먼저 빠진다
    expect(NavigationService.navigate).toHaveBeenCalledWith(ROUTES_PATHS.POST.ROOT, {
      replace: true,
    });
    await waitFor(() => expect(useAuthStore.getState().accessToken).toBe('token-b'));
  });

  it('탭이 다시 보일 때도 확인한다 - 숨겨질 때는 확인하지 않는다', () => {
    signInThisTab();
    renderHook(() => useAuthEpochSync(), { wrapper: Wrapper });
    LocalStorageUtil.removeItem(STORAGE_KEYS.AUTH.HAS_SESSION);
    LocalStorageUtil.setItem(STORAGE_KEYS.AUTH.EPOCH, 'out:other-tab');
    const visibility = vi.spyOn(document, 'visibilityState', 'get');

    visibility.mockReturnValue('hidden');
    document.dispatchEvent(new Event('visibilitychange'));
    expect(useAuthStore.getState().accessToken).toBe('token-a');

    visibility.mockReturnValue('visible');
    document.dispatchEvent(new Event('visibilitychange'));
    expect(useAuthStore.getState().accessToken).toBeNull();
  });

  it('세대가 그대로면 아무것도 하지 않는다', () => {
    signInThisTab();
    const refresh = mockRefresh('token-b');

    renderHook(() => useAuthEpochSync(), { wrapper: Wrapper });

    restoreFromBfcache();

    expect(useAuthStore.getState().accessToken).toBe('token-a');
    expect(refresh).not.toHaveBeenCalled();
  });

  it('로그아웃 상태 탭은 다른 탭의 로그인을 받아 복원하고, 열려 있던 로그인 모달의 재개 동작은 버린다', async () => {
    useAuthStore.getState().setAuthResolved(true);
    const pendingAction = vi.fn();
    const onSuccess = vi.fn();

    useLoginDialogStore.setState({ pendingAction, onSuccess });
    mockRefresh('token-b');
    renderHook(() => useAuthEpochSync(), { wrapper: Wrapper });

    signInInOtherTab();

    await waitFor(() => expect(useAuthStore.getState().accessToken).toBe('token-b'));
    expect(useLoginDialogStore.getState().pendingAction).toBeUndefined();
    expect(useLoginDialogStore.getState().onSuccess).toBeUndefined();
    expect(pendingAction).not.toHaveBeenCalled();
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('앱 시작 복원이 진행 중이면 복원을 그쪽에 맡긴다', () => {
    const refresh = mockRefresh('token-b');

    renderHook(() => useAuthEpochSync(), { wrapper: Wrapper });

    signInInOtherTab();

    expect(refresh).not.toHaveBeenCalled();
  });

  it('복원이 실패해도 다른 탭이 쓴 세션 플래그는 지우지 않는다', async () => {
    useAuthStore.getState().setAuthResolved(true);
    const refresh = mockRefresh(null);

    renderHook(() => useAuthEpochSync(), { wrapper: Wrapper });

    signInInOtherTab();

    await waitFor(() => expect(refresh).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(useAuthStore.getState().accessToken).toBeNull());
    expect(LocalStorageUtil.getItem(STORAGE_KEYS.AUTH.HAS_SESSION)).toBe(true);
  });
});
