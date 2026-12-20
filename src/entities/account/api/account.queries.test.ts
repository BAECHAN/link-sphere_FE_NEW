import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { server } from '@/mocks/server';
import { http, HttpResponse, delay } from 'msw';
import { API_BASE_URL, API_ENDPOINTS } from '@/shared/config/api';

const url = (endpoint: string) => `${API_BASE_URL}${endpoint}`;

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { createElement, type ReactNode } from 'react';
import { createTestQueryClient } from '@/test/utils';
import {
  useDeleteAccountMutation,
  useUpdateAccountMutation,
} from '@/entities/account/api/account.queries';
import { accountKeys } from '@/entities/account/api/account.keys';
import { mockAccount } from '@/mocks/fixtures/account.fixtures';
import type { Account } from '@/entities/account/model/account.schema';
import { TEXTS } from '@/shared/config/texts';
import { SERVER_ERROR_CODE } from '@/shared/config/error-code';
import { STORAGE_KEYS } from '@/shared/config/storage-keys';
import { useAuthStore } from '@/shared/store/auth.store';
import { SessionExpiredError } from '@/shared/types/common.type';

vi.mock('@/shared/lib/firebase/fcm', () => ({
  requestAndRegisterFcmToken: vi.fn(),
  unregisterFcmToken: vi.fn(),
}));

const mockToastError = vi.fn();

vi.mock('@baechan/ui/lib/toast/toast', () => ({
  toast: {
    error: (...args: unknown[]) => {
      mockToastError(...args);
    },
    success: vi.fn(),
  },
}));

const mockHandleAccountUpdateSuccess = vi.fn();
const mockHandleAccountUpdateOutcomeUnknown = vi.fn();

vi.mock('@/entities/account/api/account.keys', () => ({
  accountKeys: { root: ['account'] },
  accountMutationKeys: { update: ['account', 'update'] },
  handleAccountUpdateSuccess: () => {
    mockHandleAccountUpdateSuccess();
  },
  handleAccountUpdateOutcomeUnknown: () => {
    mockHandleAccountUpdateOutcomeUnknown();
  },
}));

// setQueryData로 캐시를 심고 나중에 getQueryData로 검증하므로 gcTime: Infinity가 필요하다
// (createTestQueryClient 참고).
let queryClient: QueryClient;

function Wrapper({ children }: { children: ReactNode }) {
  return createElement(
    QueryClientProvider,
    { client: queryClient },
    createElement(MemoryRouter, null, children)
  );
}

beforeEach(() => {
  queryClient = createTestQueryClient({ gcTime: Infinity });
  useAuthStore.getState().clearAuth();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('useUpdateAccountMutation', () => {
  beforeEach(() => {
    mockHandleAccountUpdateSuccess.mockClear();
    mockToastError.mockClear();
    queryClient.setQueryData(accountKeys.root, mockAccount);
  });

  it('제출 즉시 캐시를 낙관적으로 반영한다 (서버 응답을 기다리지 않는다)', async () => {
    // 응답을 영원히 지연시켜 낙관적 반영 상태만 관측한다
    server.use(
      http.patch(url(API_ENDPOINTS.auth.updateAccount), async () => {
        await delay('infinite');
      })
    );

    const { result } = renderHook(() => useUpdateAccountMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ nickname: 'newNick' });
    });

    await waitFor(() => {
      expect(queryClient.getQueryData<Account>(accountKeys.root)?.nickname).toBe('newNick');
    });
  });

  it('성공 시 서버 응답으로 캐시를 치환하고 포스트 목록 갱신 핸들러를 호출한다', async () => {
    const { result } = renderHook(() => useUpdateAccountMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ nickname: 'newNick' });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockHandleAccountUpdateSuccess).toHaveBeenCalled();
    expect(queryClient.getQueryData<Account>(accountKeys.root)?.nickname).toBe('newNick');
  });

  it('409 에러 시 낙관적으로 반영했던 캐시를 이전 값으로 롤백한다', async () => {
    server.use(
      http.patch(url(API_ENDPOINTS.auth.updateAccount), () =>
        HttpResponse.json(
          { code: 'DUPLICATE_MEMBER', message: 'Nickname already exists' },
          { status: 409 }
        )
      )
    );

    const { result } = renderHook(() => useUpdateAccountMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ nickname: 'taken' });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(queryClient.getQueryData<Account>(accountKeys.root)?.nickname).toBe(
      mockAccount.nickname
    );
  });

  it('로그인이 풀린 채 이 화면에 둔 만료로 끝나면 남아 있는 캐시를 이전 값으로 되돌리고 안내는 띄우지 않는다', async () => {
    // 보호 경로의 만료는 캐시를 남긴다(AuthUtil.applySessionExpired) - 그 상태에서 보낸 요청은 무음 만료로 끝난다
    useAuthStore.getState().expireSession('/my/account');
    server.use(
      http.patch(url(API_ENDPOINTS.auth.updateAccount), () =>
        HttpResponse.json(
          { status: 401, code: SERVER_ERROR_CODE.NOT_LOGGED_IN, message: '' },
          { status: 401 }
        )
      )
    );

    const { result } = renderHook(() => useUpdateAccountMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ nickname: 'unsaved' });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeInstanceOf(SessionExpiredError);
    expect(queryClient.getQueryData<Account>(accountKeys.root)?.nickname).toBe(
      mockAccount.nickname
    );
    expect(mockToastError).not.toHaveBeenCalled();
  });

  it('만료 정리가 계정 캐시를 비웠으면 이전 계정 값으로 되살리지 않는다', async () => {
    useAuthStore.getState().expireSession('/my/account');
    server.use(
      http.patch(url(API_ENDPOINTS.auth.updateAccount), () => {
        // 응답이 오기 전에 만료 정리가 캐시를 비웠다
        queryClient.removeQueries({ queryKey: accountKeys.root });

        return HttpResponse.json(
          { status: 401, code: SERVER_ERROR_CODE.NOT_LOGGED_IN, message: '' },
          { status: 401 }
        );
      })
    );

    const { result } = renderHook(() => useUpdateAccountMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ nickname: 'unsaved' });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(queryClient.getQueryData(accountKeys.root)).toBeUndefined();
  });

  it('새 아바타 파일이 있으면 업로드 후 그 URL로 계정을 갱신한다', async () => {
    server.use(
      http.post(url(API_ENDPOINTS.upload.image), () =>
        HttpResponse.json(
          {
            status: 201,
            message: 'ok',
            data: { uploadId: 'upload-1', uploadUrl: 'https://fake-storage.test/upload' },
            timestamp: '',
          },
          { status: 201 }
        )
      ),
      http.put('https://fake-storage.test/upload', () => new HttpResponse(null, { status: 200 })),
      http.post(url(API_ENDPOINTS.upload.imageComplete('upload-1')), () =>
        HttpResponse.json({
          status: 200,
          message: 'ok',
          data: { status: 'READY', publicUrl: 'https://example.com/new-avatar.webp' },
          timestamp: '',
        })
      ),
      http.patch(url(API_ENDPOINTS.auth.updateAccount), async ({ request }) => {
        const body = (await request.json()) as { nickname?: string; image?: string };

        return HttpResponse.json(
          { status: 200, message: 'ok', data: { ...mockAccount, ...body }, timestamp: '' },
          { status: 200 }
        );
      })
    );

    const file = new File(['img'], 'avatar.png', { type: 'image/png' });
    const { result } = renderHook(() => useUpdateAccountMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ nickname: mockAccount.nickname, file });
    });

    // 첫 확인은 올린 지 1초 뒤다
    await waitFor(() => expect(result.current.isSuccess).toBe(true), { timeout: 3_000 });
    expect(result.current.data?.image).toBe('https://example.com/new-avatar.webp');
  });

  it('끝내 응답을 못 받으면 날것 메시지 대신 확인하지 못했다고 안내하고 화면을 다시 받는다', async () => {
    // MSW의 네트워크 레벨 에러 - fetch가 TypeError를 던지는 실제 오프라인 상황과 동일하게 재현
    let requestCount = 0;

    server.use(
      http.patch(url(API_ENDPOINTS.auth.updateAccount), () => {
        requestCount += 1;

        return HttpResponse.error();
      })
    );

    const { result } = renderHook(() => useUpdateAccountMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ nickname: 'newNick' });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(requestCount).toBe(2);
    expect(mockHandleAccountUpdateOutcomeUnknown).toHaveBeenCalledTimes(1);
    expect(mockToastError).toHaveBeenCalledWith(
      TEXTS.messages.error.outcomeUnknown,
      expect.anything()
    );
    // 브라우저의 날것 네트워크 에러 문구가 그대로 노출되지 않았는지 확인
    expect(mockToastError).not.toHaveBeenCalledWith(
      expect.stringContaining('fetch'),
      expect.anything()
    );
  });

  it('이미지 용량 초과처럼 우리가 직접 던진 UserFacingError는 구체적인 메시지를 그대로 보여준다', async () => {
    const file = new File(['img'], 'huge.png', { type: 'image/png' });

    Object.defineProperty(file, 'size', { value: 31 * 1024 * 1024 });

    const { result } = renderHook(() => useUpdateAccountMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ nickname: mockAccount.nickname, file });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(mockToastError).toHaveBeenCalledWith(
      TEXTS.validation.imageTooLarge(30),
      expect.anything()
    );
  });

  // 데모 계정처럼 프로필 수정 권한이 없는 역할(BE MemberRole) - 일반 실패 문구로 뭉개지 않는다
  it('권한이 없는 역할(ACCESS_DENIED)이면 접근 권한이 없다고 안내한다', async () => {
    server.use(
      http.patch(url(API_ENDPOINTS.auth.updateAccount), () =>
        HttpResponse.json(
          { status: 403, code: SERVER_ERROR_CODE.ACCESS_DENIED, message: 'Access is denied' },
          { status: 403 }
        )
      )
    );

    const { result } = renderHook(() => useUpdateAccountMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ nickname: 'demoNick' });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(mockToastError).toHaveBeenCalledWith(
      TEXTS.messages.error.accessDenied,
      expect.anything()
    );
  });

  it('저장 요청이 횟수 한도(429)에 걸리면 Retry-After로 다시 할 수 있는 시각을 안내한다', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-20T15:37:00+09:00'));
    server.use(
      http.patch(url(API_ENDPOINTS.auth.updateAccount), () =>
        HttpResponse.json(
          { status: 429, code: 'RATE_LIMIT_EXCEEDED', message: 'too many', timestamp: '' },
          { status: 429, headers: { 'Retry-After': '1380' } }
        )
      )
    );

    const { result } = renderHook(() => useUpdateAccountMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ nickname: 'newNick' });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(mockToastError).toHaveBeenCalledWith(
      '요청이 많아 잠시 막혔어요. 오후 4시 이후에 다시 시도해주세요.',
      expect.anything()
    );
  });

  it('사진 업로드 한도(429)에 걸리면 Retry-After로 다시 할 수 있는 시각을 안내한다', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-20T15:37:00+09:00'));
    server.use(
      http.post(url(API_ENDPOINTS.upload.image), () =>
        HttpResponse.json(
          {
            status: 429,
            code: SERVER_ERROR_CODE.UPLOAD_LIMIT_PER_HOUR,
            message: 'too many',
            timestamp: '',
          },
          { status: 429, headers: { 'Retry-After': '1380' } }
        )
      )
    );

    const file = new File(['img'], 'avatar.png', { type: 'image/png' });
    const { result } = renderHook(() => useUpdateAccountMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ nickname: mockAccount.nickname, file });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(mockToastError).toHaveBeenCalledWith(
      TEXTS.messages.error.uploadSubmit.save.imageLimitPerHour('오후 4시 이후에'),
      expect.anything()
    );
  });
});

describe('useDeleteAccountMutation', () => {
  beforeEach(() => {
    mockToastError.mockClear();
  });

  it('탈퇴하면 응답을 못 받은 등록의 키를 지운다', async () => {
    server.use(
      http.post(url(API_ENDPOINTS.auth.deleteAccount), () =>
        HttpResponse.json({ status: 200, message: 'ok', data: null, timestamp: '' })
      )
    );
    sessionStorage.setItem(STORAGE_KEYS.IDEMPOTENCY.PENDING, '[]');

    const { result } = renderHook(() => useDeleteAccountMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ password: 'demoPassword1!' });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(sessionStorage.getItem(STORAGE_KEYS.IDEMPOTENCY.PENDING)).toBeNull();
  });

  // 데모 계정처럼 탈퇴 권한이 없는 역할(BE MemberRole) - manualErrorHandling이라 전역 문구가 뜨지 않는다
  it('권한이 없는 역할(ACCESS_DENIED)이면 접근 권한이 없다고 안내한다', async () => {
    server.use(
      http.post(url(API_ENDPOINTS.auth.deleteAccount), () =>
        HttpResponse.json(
          { status: 403, code: SERVER_ERROR_CODE.ACCESS_DENIED, message: 'Access is denied' },
          { status: 403 }
        )
      )
    );

    const { result } = renderHook(() => useDeleteAccountMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ password: 'demoPassword1!' });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(mockToastError).toHaveBeenCalledWith(TEXTS.messages.error.accessDenied);
  });

  it.each([
    [
      '틀리면 몇 번째인지',
      { status: 401, code: 'INVALID_CREDENTIALS', failedAttempts: 3, maxAttempts: 5 },
      '현재 비밀번호가 일치하지 않아요. 5회 실패 시 비밀번호 변경과 탈퇴가 잠겨요. (3/5)',
    ],
    [
      '5번 틀려 잠기면 푸는 방법을',
      { status: 429, code: 'PASSWORD_LOCKED', failedAttempts: 5, maxAttempts: 5 },
      '비밀번호를 5회 틀려 잠겼어요. 로그아웃한 뒤 비밀번호 찾기로 새로 정하면 바로 풀려요.',
    ],
  ])('비밀번호를 %s 안내한다', async (_, body, message) => {
    server.use(
      http.post(url(API_ENDPOINTS.auth.deleteAccount), () =>
        HttpResponse.json({ message: 'x', timestamp: '', ...body }, { status: body.status })
      )
    );

    const { result } = renderHook(() => useDeleteAccountMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ password: 'wrongPassword1!' });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(mockToastError).toHaveBeenCalledTimes(1);
    expect(mockToastError).toHaveBeenCalledWith(message);
  });
});
