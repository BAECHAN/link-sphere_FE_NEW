import { describe, it, expect, vi, beforeEach, afterEach, type MockInstance } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { server } from '@/mocks/server';
import { http, HttpResponse } from 'msw';
import { API_BASE_URL, API_ENDPOINTS } from '@/shared/config/api';
import { createTestQueryClient } from '@/test/utils';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { createElement, type ReactNode } from 'react';
import {
  useChangePasswordMutation,
  useConfirmPasswordResetMutation,
  useCreateAccountMutation,
  useLoginMutation,
  useLogoutAllMutation,
  useLogoutMutation,
  useRequestEmailVerificationMutation,
  useRequestPasswordResetMutation,
} from '@/entities/auth/api/auth.queries';
import { TEXTS } from '@/shared/config/texts';
import { ROUTES_PATHS } from '@/shared/config/route-paths';
import { STORAGE_KEYS } from '@/shared/config/storage-keys';
import { useAuthStore } from '@/shared/store/auth.store';
import { NavigationService } from '@/shared/lib/router/navigation';
import { AuthEpochUtil } from '@/shared/utils/auth-epoch.util';
import { LocalStorageUtil } from '@/shared/utils/storage.util';
import { ApiError } from '@/shared/types/common.type';
import { commentKeys } from '@/entities/comment/api/comment.keys';
import { postKeys } from '@/entities/post/api/post.keys';
import {
  requestAndRegisterFcmToken,
  reregisterFcmTokenIfGranted,
  unregisterFcmToken,
} from '@/shared/lib/firebase/fcm';

const url = (endpoint: string) => `${API_BASE_URL}${endpoint}`;

const mockToastError = vi.fn();
const mockToastSuccess = vi.fn();

vi.mock('@baechan/ui/lib/toast/toast', () => ({
  toast: {
    error: (...args: unknown[]) => {
      mockToastError(...args);
    },
    success: (...args: unknown[]) => {
      mockToastSuccess(...args);
    },
    // 로그인 만료 안내(AuthUtil.applySessionExpired)와, 로그인에 성공하면 그 안내를 닫는 것(dismissSessionExpiredToast)
    info: vi.fn(),
    dismiss: vi.fn(),
  },
}));

// 로그아웃은 unregisterFcmToken()의 반환값에 .catch를 이어 붙이므로 Promise를 돌려줘야 한다.
vi.mock('@/shared/lib/firebase/fcm', () => ({
  requestAndRegisterFcmToken: vi.fn(),
  reregisterFcmTokenIfGranted: vi.fn(),
  unregisterFcmToken: vi.fn().mockResolvedValue(undefined),
}));

afterEach(() => {
  vi.useRealTimers();
});

function Wrapper({ children }: { children: ReactNode }) {
  return createElement(
    QueryClientProvider,
    { client: createTestQueryClient() },
    createElement(MemoryRouter, null, children)
  );
}

describe('useLoginMutation', () => {
  // setQueryData/fetchQuery로 캐시 상태를 직접 심고 나중에 getQueryState로 검증하므로
  // gcTime: Infinity가 필요하다 - 기본값 0이면 옵저버 없는 쿼리가 다음 틱에 GC돼
  // 수정 전에도 통과하는 가짜 테스트가 된다(createTestQueryClient 참고).
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = createTestQueryClient({ gcTime: Infinity });
  });

  function LoginWrapper({ children }: { children: ReactNode }) {
    return createElement(QueryClientProvider, { client: queryClient }, children);
  }

  // 로그아웃 시 clearQueries()의 resetQueries()가 토큰 없이 배경 재요청해 만드는 상태를
  // 그대로 재현한다. MSW로 실제 401을 태우면 ApiClient가 AuthUtil.clearAll()로 싱글턴
  // queryClient·NavigationService까지 건드려 테스트 격리가 깨지므로(client.ts의
  // NOT_LOGGED_IN 분기), fetchQuery로 상태만 직접 심는다.
  async function seedErrorQuery(queryKey: readonly unknown[]) {
    await queryClient
      .fetchQuery({
        queryKey,
        queryFn: () =>
          Promise.reject(
            new ApiError({
              status: 401,
              code: 'NOT_LOGGED_IN',
              message: 'Authentication required',
              timestamp: new Date().toISOString(),
            })
          ),
      })
      .catch(() => {});
  }

  it('로그아웃이 남긴 에러 상태 캐시(데이터 없음)를 로그인 성공 시 초기화한다', async () => {
    await seedErrorQuery(commentKeys.myRoot);

    // 사전 조건: 비활성(옵저버 없음) + error 상태로 고정해둔다.
    expect(queryClient.getQueryState(commentKeys.myRoot)?.status).toBe('error');
    expect(
      queryClient.getQueryCache().find({ queryKey: commentKeys.myRoot })?.getObserversCount()
    ).toBe(0);

    const { result } = renderHook(() => useLoginMutation(), { wrapper: LoginWrapper });

    act(() => {
      result.current.mutate({ email: 'user@example.com', password: 'password1!' });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const state = queryClient.getQueryState(commentKeys.myRoot);

    expect(state?.status).toBe('pending');
    expect(state?.error).toBeNull();
    expect(state?.data).toBeUndefined();
  });

  it('로그인하면 세션 플래그를 쓴 뒤 인증 세대를 in:으로 바꾼다 - 다른 탭이 알아채는 신호', async () => {
    const { result } = renderHook(() => useLoginMutation(), { wrapper: LoginWrapper });

    act(() => {
      result.current.mutate({ email: 'user@example.com', password: 'password1!' });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(LocalStorageUtil.getItem(STORAGE_KEYS.AUTH.HAS_SESSION)).toBe(true);
    expect(LocalStorageUtil.getItem<string>(STORAGE_KEYS.AUTH.EPOCH)).toMatch(/^in:/);
    // 이 탭이 쓴 값이라 이 탭 기준으로는 바뀐 게 아니다
    expect(AuthEpochUtil.isStale()).toBe(false);
  });

  it('정상 데이터가 있는 쿼리는 로그인 후에도 캐시를 그대로 둔다', async () => {
    const seeded = [{ id: 'post-1' }];

    queryClient.setQueryData(postKeys.list(), seeded);

    const { result } = renderHook(() => useLoginMutation(), { wrapper: LoginWrapper });

    act(() => {
      result.current.mutate({ email: 'user@example.com', password: 'password1!' });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(queryClient.getQueryData(postKeys.list())).toEqual(seeded);
    expect(queryClient.getQueryState(postKeys.list())?.status).toBe('success');
  });

  it('데이터를 들고 있는데 재요청만 실패한 쿼리는 건드리지 않는다 (제자리 로그인 깜빡임 방지)', async () => {
    const seeded = [{ id: 'post-1' }];

    queryClient.setQueryData(postKeys.list(), seeded);
    // 이미 데이터가 있는 쿼리의 배경 재요청만 실패한 상태를 재현한다 - data는 유지된 채
    // status만 error가 된다.
    await queryClient
      .fetchQuery({
        queryKey: postKeys.list(),
        queryFn: () => Promise.reject(new Error('background refetch failed')),
      })
      .catch(() => {});

    expect(queryClient.getQueryState(postKeys.list())?.status).toBe('error');
    expect(queryClient.getQueryData(postKeys.list())).toEqual(seeded);

    const { result } = renderHook(() => useLoginMutation(), { wrapper: LoginWrapper });

    act(() => {
      result.current.mutate({ email: 'user@example.com', password: 'password1!' });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    // predicate가 data === undefined도 요구하므로, 데이터를 들고 있는 이 쿼리는 리셋되지 않는다.
    expect(queryClient.getQueryData(postKeys.list())).toEqual(seeded);
  });

  it('로그인하는 순간 첫 로딩 중이던 조회는 취소하고 다시 요청한다 - 비로그인으로 보낸 요청의 응답이 화면에 남지 않게', async () => {
    let respondToGuestRequest: (value: string) => void = () => {};
    const queryFn = vi
      .fn<() => Promise<string>>()
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            respondToGuestRequest = resolve;
          })
      )
      .mockImplementation(() => Promise.resolve('signed-in response'));
    const { result } = renderHook(
      () => ({
        login: useLoginMutation(),
        query: useQuery({ queryKey: ['first-load'], queryFn }),
      }),
      { wrapper: LoginWrapper }
    );

    expect(queryFn).toHaveBeenCalledTimes(1);

    act(() => {
      result.current.login.mutate({ email: 'user@example.com', password: 'password1!' });
    });

    await waitFor(() => expect(result.current.login.isSuccess).toBe(true));
    // 비로그인으로 나가 있던 요청의 응답이 로그인 뒤에 도착한다
    await act(async () => {
      respondToGuestRequest('guest response');
    });

    // invalidate만으로는 데이터 없이 진행 중인 조회를 다시 부르지 않는다(query-core 5.108.4 query.js의 fetch)
    await waitFor(() => expect(result.current.query.data).toBe('signed-in response'));
    expect(queryFn).toHaveBeenCalledTimes(2);
  });

  it('로그인하면 에러 캐시를 리셋한 뒤에 반영 횟수를 올린다 - 로그인 전부터 떠 있던 에러 화면(AsyncBoundary)을 푸는 신호', async () => {
    await seedErrorQuery(commentKeys.myRoot);
    const countBefore = useAuthStore.getState().authSyncedCount;
    // 횟수가 먼저 오르면 에러 캐시가 남은 채 다시 그려져 같은 에러를 또 던진다 - 오르는 순간의 캐시 상태를 본다
    let statusWhenMarked: string | undefined;
    const unsubscribe = useAuthStore.subscribe((state, previous) => {
      if (state.authSyncedCount !== previous.authSyncedCount) {
        statusWhenMarked = queryClient.getQueryState(commentKeys.myRoot)?.status;
      }
    });
    const { result } = renderHook(() => useLoginMutation(), { wrapper: LoginWrapper });

    act(() => {
      result.current.mutate({ email: 'user@example.com', password: 'password1!' });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(useAuthStore.getState().authSyncedCount).toBe(countBefore + 1);
    expect(statusWhenMarked).toBe('pending');
    unsubscribe();
  });

  it('401이 아닌 에러(네트워크 오류 등)도 무반응 대신 일반 실패 메시지 토스트를 띄운다', async () => {
    // MSW의 네트워크 레벨 에러 - ApiError가 아닌 에러 경로를 재현한다.
    mockToastError.mockClear();
    server.use(http.post(url(API_ENDPOINTS.auth.login), () => HttpResponse.error()));

    const { result } = renderHook(() => useLoginMutation(), { wrapper: LoginWrapper });

    act(() => {
      result.current.mutate({ email: 'user@example.com', password: 'password1!' });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(mockToastError).toHaveBeenCalledWith(TEXTS.messages.error.loginFailed);
  });

  it.each([
    [
      '틀리면 몇 번째인지',
      { status: 401, code: 'INVALID_CREDENTIALS', failedAttempts: 2, maxAttempts: 5 },
      '아이디 또는 비밀번호가 일치하지 않아요. 5회 실패 시 로그인이 잠겨요. (2/5)',
    ],
    [
      '5번 틀려 잠기면 푸는 방법을',
      { status: 429, code: 'PASSWORD_LOCKED', failedAttempts: 5, maxAttempts: 5 },
      '비밀번호를 5회 틀려 로그인이 잠겼어요. 비밀번호 찾기로 새로 정하면 바로 풀려요.',
    ],
  ])('비밀번호를 %s 안내한다', async (_, body, message) => {
    mockToastError.mockClear();
    server.use(
      http.post(url(API_ENDPOINTS.auth.login), () =>
        HttpResponse.json({ message: 'x', timestamp: '', ...body }, { status: body.status })
      )
    );

    const { result } = renderHook(() => useLoginMutation(), { wrapper: LoginWrapper });

    act(() => {
      result.current.mutate({ email: 'user@example.com', password: 'password1!' });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(mockToastError).toHaveBeenCalledTimes(1);
    expect(mockToastError).toHaveBeenCalledWith(message);
  });

  it('비밀번호 시도가 많아 막히면(429) 막혔다는 것과 다시 할 수 있는 시각을 안내한다', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-20T15:35:00+09:00'));
    mockToastError.mockClear();
    server.use(
      http.post(url(API_ENDPOINTS.auth.login), () =>
        HttpResponse.json(
          { status: 429, code: 'RATE_LIMIT_EXCEEDED', message: 'too many', timestamp: '' },
          { status: 429, headers: { 'Retry-After': '600' } }
        )
      )
    );

    const { result } = renderHook(() => useLoginMutation(), { wrapper: LoginWrapper });

    act(() => {
      result.current.mutate({ email: 'user@example.com', password: 'password1!' });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(mockToastError).toHaveBeenCalledTimes(1);
    expect(mockToastError).toHaveBeenCalledWith(
      '비밀번호 시도가 많아 잠시 막혔어요. 오후 3시 45분 이후에 다시 시도해주세요.'
    );
  });

  it('로그인 응답의 deletionCancelled가 true면 탈퇴 신청 취소 토스트를 띄운다', async () => {
    mockToastSuccess.mockClear();
    server.use(
      http.post(url(API_ENDPOINTS.auth.login), () =>
        HttpResponse.json({
          status: 200,
          message: 'Login successful',
          data: { accessToken: 'mock-access-token', deletionCancelled: true },
          timestamp: new Date().toISOString(),
        })
      )
    );

    const { result } = renderHook(() => useLoginMutation(), { wrapper: LoginWrapper });

    act(() => {
      result.current.mutate({ email: 'user@example.com', password: 'password1!' });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockToastSuccess).toHaveBeenCalledWith(TEXTS.messages.success.accountDeletionCancelled);
  });

  it('일반 로그인(deletionCancelled 없음)은 복구 토스트를 띄우지 않는다', async () => {
    mockToastSuccess.mockClear();

    const { result } = renderHook(() => useLoginMutation(), { wrapper: LoginWrapper });

    act(() => {
      result.current.mutate({ email: 'user@example.com', password: 'password1!' });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockToastSuccess).not.toHaveBeenCalled();
  });
});

describe('useLogoutMutation', () => {
  it('로그아웃하면 세션 플래그를 지운 뒤 인증 세대를 out:으로 바꾼다 - 키를 지우지 않는다', () => {
    useAuthStore.getState().setAuth('token-a');
    AuthEpochUtil.markLogin();

    const { result } = renderHook(() => useLogoutMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate();
    });

    expect(useAuthStore.getState().accessToken).toBeNull();
    expect(LocalStorageUtil.getItem(STORAGE_KEYS.AUTH.HAS_SESSION)).toBeNull();
    expect(LocalStorageUtil.getItem<string>(STORAGE_KEYS.AUTH.EPOCH)).toMatch(/^out:/);
    expect(AuthEpochUtil.isStale()).toBe(false);
  });

  it('로그아웃하면 응답을 못 받은 등록의 키를 지운다', () => {
    sessionStorage.setItem(STORAGE_KEYS.IDEMPOTENCY.PENDING, '[]');

    const { result } = renderHook(() => useLogoutMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate();
    });

    expect(sessionStorage.getItem(STORAGE_KEYS.IDEMPOTENCY.PENDING)).toBeNull();
  });
});

describe('useLogoutAllMutation', () => {
  beforeEach(() => {
    mockToastError.mockClear();
    vi.mocked(unregisterFcmToken).mockClear();
    useAuthStore.getState().setAuth('token-a');
    AuthEpochUtil.markLogin();
  });

  it('서버가 끊은 뒤에야 이 탭을 정리하고, 다른 탭에 알리며 이 기기의 알림도 끈다', async () => {
    let respond = () => {};
    const responded = new Promise<void>((resolve) => {
      respond = resolve;
    });

    server.use(
      http.post(url(API_ENDPOINTS.auth.logoutAll), async () => {
        await responded;

        return HttpResponse.json({ status: 200, message: 'ok', data: null, timestamp: '' });
      })
    );
    sessionStorage.setItem(STORAGE_KEYS.IDEMPOTENCY.PENDING, '[]');

    const { result } = renderHook(() => useLogoutAllMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate();
    });

    await waitFor(() => expect(result.current.isPending).toBe(true));
    expect(useAuthStore.getState().accessToken).toBe('token-a');

    respond();

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(useAuthStore.getState().accessToken).toBeNull();
    expect(LocalStorageUtil.getItem(STORAGE_KEYS.AUTH.HAS_SESSION)).toBeNull();
    expect(LocalStorageUtil.getItem<string>(STORAGE_KEYS.AUTH.EPOCH)).toMatch(/^out:/);
    expect(sessionStorage.getItem(STORAGE_KEYS.IDEMPOTENCY.PENDING)).toBeNull();
    expect(unregisterFcmToken).toHaveBeenCalledTimes(1);
  });

  it.each([
    [
      '서버 오류면 실패했다고',
      { status: 500, code: 'INTERNAL_SERVER_ERROR' },
      '모든 기기에서 로그아웃하지 못했어요. 다시 시도해주세요.',
    ],
    // 데모 계정처럼 이 권한이 없는 역할(BE MemberRole)
    [
      '권한이 없는 역할이면 권한이 없다고',
      { status: 403, code: 'ACCESS_DENIED' },
      TEXTS.messages.error.accessDenied,
    ],
  ])('%s 안내하고 로그인은 그대로 둔다', async (_, body, message) => {
    server.use(
      http.post(url(API_ENDPOINTS.auth.logoutAll), () =>
        HttpResponse.json({ message: 'x', timestamp: '', ...body }, { status: body.status })
      )
    );

    const { result } = renderHook(() => useLogoutAllMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate();
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(mockToastError).toHaveBeenCalledTimes(1);
    expect(mockToastError).toHaveBeenCalledWith(message);
    expect(useAuthStore.getState().accessToken).toBe('token-a');
    expect(LocalStorageUtil.getItem<string>(STORAGE_KEYS.AUTH.EPOCH)).toMatch(/^in:/);
    expect(unregisterFcmToken).not.toHaveBeenCalled();
  });

  it('이미 만료된 로그인이면 안내는 만료 정리에 맡기고 실패 안내를 겹쳐 띄우지 않는다', async () => {
    const unauthorized = () =>
      HttpResponse.json(
        { status: 401, code: 'INVALID_TOKEN', message: 'x', timestamp: '' },
        { status: 401 }
      );

    server.use(
      http.post(url(API_ENDPOINTS.auth.logoutAll), unauthorized),
      http.post(url(API_ENDPOINTS.auth.refresh), unauthorized)
    );

    const { result } = renderHook(() => useLogoutAllMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate();
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(useAuthStore.getState().accessToken).toBeNull();
    expect(mockToastError).not.toHaveBeenCalled();
  });
});

describe('useChangePasswordMutation', () => {
  it('비밀번호를 바꾸면 새 토큰으로 갱신하고, 알림 권한을 묻지 않는 FCM 재등록만 부른다', async () => {
    server.use(
      http.patch(url(API_ENDPOINTS.auth.changePassword), () =>
        HttpResponse.json(
          {
            status: 200,
            message: 'ok',
            data: { accessToken: 'new-token' },
            timestamp: new Date().toISOString(),
          },
          { status: 200 }
        )
      )
    );
    vi.mocked(requestAndRegisterFcmToken).mockClear();
    vi.mocked(reregisterFcmTokenIfGranted).mockClear();

    const { result } = renderHook(() => useChangePasswordMutation(), { wrapper: Wrapper });

    await act(async () => {
      await result.current.mutateAsync({
        currentPassword: 'oldPassword1!',
        newPassword: 'newPassword1!',
        confirmPassword: 'newPassword1!',
      });
    });

    expect(useAuthStore.getState().accessToken).toBe('new-token');
    expect(reregisterFcmTokenIfGranted).toHaveBeenCalledTimes(1);
    expect(requestAndRegisterFcmToken).not.toHaveBeenCalled();
  });

  // 데모 계정처럼 비밀번호 변경 권한이 없는 역할(BE MemberRole) - manualErrorHandling이라 전역 문구가 뜨지 않는다
  it('권한이 없는 역할(ACCESS_DENIED)이면 접근 권한이 없다고 안내한다', async () => {
    server.use(
      http.patch(url(API_ENDPOINTS.auth.changePassword), () =>
        HttpResponse.json(
          { status: 403, code: 'ACCESS_DENIED', message: 'Access is denied' },
          { status: 403 }
        )
      )
    );
    mockToastError.mockClear();

    const { result } = renderHook(() => useChangePasswordMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({
        currentPassword: 'demoPassword1!',
        newPassword: 'newPassword1!',
        confirmPassword: 'newPassword1!',
      });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(mockToastError).toHaveBeenCalledWith(TEXTS.messages.error.accessDenied);
  });

  it.each([
    [
      '틀리면 몇 번째인지',
      { status: 401, code: 'INVALID_CREDENTIALS', failedAttempts: 1, maxAttempts: 5 },
      '현재 비밀번호가 일치하지 않아요. 5회 실패 시 비밀번호 변경과 탈퇴가 잠겨요. (1/5)',
    ],
    [
      '5번 틀려 잠기면 푸는 방법을',
      { status: 429, code: 'PASSWORD_LOCKED', failedAttempts: 5, maxAttempts: 5 },
      '비밀번호를 5회 틀려 잠겼어요. 로그아웃한 뒤 비밀번호 찾기로 새로 정하면 바로 풀려요.',
    ],
    [
      '쉬운 것으로 바꾸려다 거절되면 그 이유를',
      { status: 400, code: 'WEAK_PASSWORD' },
      TEXTS.validation.passwordWeak,
    ],
  ])('비밀번호를 %s 안내한다', async (_, body, message) => {
    server.use(
      http.patch(url(API_ENDPOINTS.auth.changePassword), () =>
        HttpResponse.json({ message: 'x', timestamp: '', ...body }, { status: body.status })
      )
    );
    mockToastError.mockClear();

    const { result } = renderHook(() => useChangePasswordMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({
        currentPassword: 'wrongPassword1!',
        newPassword: 'newPassword1!',
        confirmPassword: 'newPassword1!',
      });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(mockToastError).toHaveBeenCalledTimes(1);
    expect(mockToastError).toHaveBeenCalledWith(message);
  });

  // 잠금이 들어가기 전 서버(15분 5번 제한)의 응답 - 화면이 먼저 배포되는 동안 온다
  it('잠금이 아닌 시도 제한(429)이면 다시 할 수 있는 시각을 안내한다', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-20T15:35:00+09:00'));
    server.use(
      http.patch(url(API_ENDPOINTS.auth.changePassword), () =>
        HttpResponse.json(
          { status: 429, code: 'RATE_LIMIT_EXCEEDED', message: 'too many', timestamp: '' },
          { status: 429, headers: { 'Retry-After': '600' } }
        )
      )
    );
    mockToastError.mockClear();

    const { result } = renderHook(() => useChangePasswordMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({
        currentPassword: 'wrongPassword1!',
        newPassword: 'newPassword1!',
        confirmPassword: 'newPassword1!',
      });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(mockToastError).toHaveBeenCalledTimes(1);
    expect(mockToastError).toHaveBeenCalledWith(
      '비밀번호 시도가 많아 잠시 막혔어요. 오후 3시 45분 이후에 다시 시도해주세요.'
    );
  });
});

describe('useCreateAccountMutation', () => {
  beforeEach(() => {
    mockToastError.mockClear();
  });

  it('실패 토스트를 띄우지 않는다 - 머문 경우와 떠난 경우를 나눠 useSignUp이 띄운다', async () => {
    // manualErrorHandling: true라 전역 핸들러도 띄우지 않는다. 원인 판정은 SignUpUtil.resolveSubmitError
    server.use(http.post(url(API_ENDPOINTS.auth.signup), () => HttpResponse.error()));

    const { result } = renderHook(() => useCreateAccountMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({
        nickname: 'newNick',
        email: 'new@example.com',
        password: 'password1!',
        confirmPassword: 'password1!',
        agreesToGuidelines: true,
      });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(mockToastError).not.toHaveBeenCalled();
  });
});

// 실패해도 화면이 그대로라("메일함을 확인해주세요"·인증 배너) 토스트가 유일한 안내다 - 닫을 때까지 남고 같은 id로
// 쌓이지 않아야 한다(docs/FE-ARCHITECTURE.md §14)
describe('메일 다시 보내기 실패 토스트', () => {
  beforeEach(() => {
    mockToastError.mockClear();
  });

  it('비밀번호 재설정 메일 요청이 실패하면 닫을 때까지 남는 토스트를 띄운다', async () => {
    server.use(
      http.post(url(API_ENDPOINTS.auth.passwordResetRequest), () =>
        HttpResponse.json(
          { status: 500, code: 'INTERNAL_SERVER_ERROR', message: 'boom', timestamp: '' },
          { status: 500 }
        )
      )
    );

    const { result } = renderHook(() => useRequestPasswordResetMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ email: 'user@example.com' });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(mockToastError).toHaveBeenCalledTimes(1);
    expect(mockToastError).toHaveBeenCalledWith(TEXTS.messages.error.passwordResetRequestFailed, {
      id: 'password-reset-request-error',
      duration: Infinity,
    });
  });

  it('인증 메일 다시 보내기가 실패하면 닫을 때까지 남는 토스트를 띄운다', async () => {
    server.use(
      http.post(url(API_ENDPOINTS.auth.emailVerificationRequest), () =>
        HttpResponse.json(
          { status: 500, code: 'INTERNAL_SERVER_ERROR', message: 'boom', timestamp: '' },
          { status: 500 }
        )
      )
    );

    const { result } = renderHook(() => useRequestEmailVerificationMutation(), {
      wrapper: Wrapper,
    });

    act(() => {
      result.current.mutate({ email: 'user@example.com' });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(mockToastError).toHaveBeenCalledTimes(1);
    expect(mockToastError).toHaveBeenCalledWith(
      TEXTS.messages.error.emailVerificationRequestFailed,
      { id: 'email-verification-request-error', duration: Infinity }
    );
  });

  // BE는 같은 이메일로 1시간에 3번까지만 보낸다
  it.each([
    {
      name: '비밀번호 재설정 메일 요청',
      useMailMutation: useRequestPasswordResetMutation,
      endpoint: API_ENDPOINTS.auth.passwordResetRequest,
      id: 'password-reset-request-error',
    },
    {
      name: '인증 메일 다시 보내기',
      useMailMutation: useRequestEmailVerificationMutation,
      endpoint: API_ENDPOINTS.auth.emailVerificationRequest,
      id: 'email-verification-request-error',
    },
  ])(
    '$name가 횟수 한도(429)에 걸리면 다시 할 수 있는 시각을 안내한다',
    async ({ useMailMutation, endpoint, id }) => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date('2026-12-20T15:37:00+09:00'));
      server.use(
        http.post(url(endpoint), () =>
          HttpResponse.json(
            { status: 429, code: 'RATE_LIMIT_EXCEEDED', message: 'too many', timestamp: '' },
            { status: 429, headers: { 'Retry-After': '1380' } }
          )
        )
      );

      const { result } = renderHook(() => useMailMutation(), { wrapper: Wrapper });

      act(() => {
        result.current.mutate({ email: 'user@example.com' });
      });

      await waitFor(() => expect(result.current.isError).toBe(true));
      expect(mockToastError).toHaveBeenCalledTimes(1);
      expect(mockToastError).toHaveBeenCalledWith(
        '요청이 많아 잠시 막혔어요. 오후 4시 이후에 다시 시도해주세요.',
        { id, duration: Infinity }
      );
    }
  );
});

describe('useConfirmPasswordResetMutation - 재설정한 뒤 갈 곳', () => {
  const SIGNED_IN_TOKEN = 'token-before-reset';
  const REFRESHED_TOKEN = 'token-after-reset';
  const respondOk = (data: unknown) =>
    HttpResponse.json({ status: 200, message: 'ok', data, timestamp: '' });

  // 끊긴 로그인은 AuthUtil.clearAll이 라우터 밖에서 옮긴다
  let clearAllNavigate: MockInstance<typeof NavigationService.navigate>;
  let refreshCount: number;

  beforeEach(() => {
    clearAllNavigate = vi.spyOn(NavigationService, 'navigate').mockImplementation(() => {});
    refreshCount = 0;
    server.use(http.post(url(API_ENDPOINTS.auth.passwordResetConfirm), () => respondOk(null)));
  });

  afterEach(() => {
    clearAllNavigate.mockRestore();
    useAuthStore.getState().clearAuth();
  });

  function mockRefresh(respond: () => Response) {
    server.use(
      http.post(url(API_ENDPOINTS.auth.refresh), () => {
        refreshCount += 1;

        return respond();
      })
    );
  }

  async function resetPassword() {
    const { result } = renderHook(
      () => ({ mutation: useConfirmPasswordResetMutation(), location: useLocation() }),
      {
        wrapper: ({ children }: { children: ReactNode }) =>
          createElement(
            QueryClientProvider,
            { client: createTestQueryClient() },
            createElement(
              MemoryRouter,
              { initialEntries: [ROUTES_PATHS.AUTH.RESET_PASSWORD] },
              children
            )
          ),
      }
    );

    await act(async () => {
      await result.current.mutation.mutateAsync({
        token: 't',
        newPassword: 'TestPass1!',
        confirmPassword: 'TestPass1!',
      });
    });

    return result.current.location.pathname;
  }

  it('로그인하지 않았으면 확인 요청 없이 로그인 화면으로 간다', async () => {
    mockRefresh(() => respondOk({ accessToken: REFRESHED_TOKEN }));

    expect(await resetPassword()).toBe(ROUTES_PATHS.AUTH.LOGIN);
    expect(refreshCount).toBe(0);
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });

  it('로그인이 살아 있으면(다른 계정을 재설정) 새 토큰으로 로그인을 이어 가고 홈으로 간다', async () => {
    useAuthStore.getState().setAuth(SIGNED_IN_TOKEN);
    mockRefresh(() => respondOk({ accessToken: REFRESHED_TOKEN }));

    expect(await resetPassword()).toBe(ROUTES_PATHS.POST.ROOT);
    expect(useAuthStore.getState().accessToken).toBe(REFRESHED_TOKEN);
    expect(clearAllNavigate).not.toHaveBeenCalled();
  });

  it('로그인이 끊겼으면(로그인한 그 계정을 재설정) 로그아웃하고 로그인 화면으로 간다', async () => {
    useAuthStore.getState().setAuth(SIGNED_IN_TOKEN);
    mockRefresh(() =>
      HttpResponse.json(
        { status: 401, code: 'INVALID_REFRESH_TOKEN', message: '', timestamp: '' },
        { status: 401 }
      )
    );

    await resetPassword();

    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    // 만료로 처리하면 그 자리에 로그인 창이나 만료 안내가 뜬다
    expect(useAuthStore.getState().signedOutInPlace).toBeNull();
    expect(clearAllNavigate).toHaveBeenCalledWith(ROUTES_PATHS.AUTH.LOGIN, { replace: true });
  });

  it.each([
    ['연결이 끊기면', () => HttpResponse.error()],
    [
      '서버 오류면',
      () =>
        HttpResponse.json(
          { status: 500, code: 'INTERNAL_SERVER_ERROR', message: '', timestamp: '' },
          { status: 500 }
        ),
    ],
  ])('확인 요청이 %s 로그인을 그대로 두고 홈으로 간다', async (_, respond) => {
    useAuthStore.getState().setAuth(SIGNED_IN_TOKEN);
    mockRefresh(respond);

    expect(await resetPassword()).toBe(ROUTES_PATHS.POST.ROOT);
    expect(useAuthStore.getState().accessToken).toBe(SIGNED_IN_TOKEN);
    expect(clearAllNavigate).not.toHaveBeenCalled();
  });

  it.each([
    ['성공해도 그 토큰을 쓰지 않는다', () => respondOk({ accessToken: REFRESHED_TOKEN })],
    [
      '거절돼도 로그아웃하지 않는다',
      () =>
        HttpResponse.json(
          { status: 401, code: 'INVALID_REFRESH_TOKEN', message: '', timestamp: '' },
          { status: 401 }
        ),
    ],
  ])('확인하는 사이 다른 탭에서 로그인이 바뀌면 %s', async (_, respond) => {
    useAuthStore.getState().setAuth(SIGNED_IN_TOKEN);
    mockRefresh(() => {
      LocalStorageUtil.setItem(STORAGE_KEYS.AUTH.EPOCH, 'in:other-tab');

      return respond();
    });

    expect(await resetPassword()).toBe(ROUTES_PATHS.POST.ROOT);
    expect(useAuthStore.getState().accessToken).toBe(SIGNED_IN_TOKEN);
    expect(clearAllNavigate).not.toHaveBeenCalled();
  });
});
