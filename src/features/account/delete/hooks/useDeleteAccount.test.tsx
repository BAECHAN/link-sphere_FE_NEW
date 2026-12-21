import { describe, it, expect, vi } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { server } from '@/mocks/server';
import { http, HttpResponse } from 'msw';
import { API_BASE_URL, API_ENDPOINTS } from '@/shared/config/api';
import { createTestQueryClient } from '@/test/utils';
import { QueryClientProvider } from '@tanstack/react-query';
import { type ReactNode } from 'react';
import { useDeleteAccount } from '@/features/account/delete/hooks/useDeleteAccount';
import { STORAGE_KEYS } from '@/shared/config/storage-keys';
import { LocalStorageUtil } from '@/shared/utils/storage.util';

vi.mock('@baechan/ui/lib/toast/toast', () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}));

// AuthUtil.clearAll이 쓰는 두 모듈 - auth.util.test.ts와 같은 이유로 이 파일 안에서만 모킹한다.
vi.mock('@/shared/lib/react-query/config/queryClient', async () => {
  const { QueryClient } = await import('@tanstack/react-query');

  return { queryClient: new QueryClient() };
});
vi.mock('@/shared/lib/router/navigation', () => ({
  NavigationService: { navigate: vi.fn(), setNavigate: vi.fn() },
}));

// openConfirm이 실제 다이얼로그를 띄우는 대신 onConfirm을 즉시 실행하게 한다 - 이 훅의
// 관심사는 "확인 다이얼로그를 연다"가 아니라 "확인 후 올바른 요청을 보낸다"이다.
vi.mock('@baechan/ui/elements/dialog/alert-dialog/alertDialog.store', () => ({
  useAlertDialog: () => ({
    openConfirm: (options: { onConfirm?: () => void }) => options.onConfirm?.(),
  }),
}));

const url = (endpoint: string) => `${API_BASE_URL}${endpoint}`;

function Wrapper({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={createTestQueryClient()}>{children}</QueryClientProvider>;
}

describe('useDeleteAccount', () => {
  it('제출하면 확인 다이얼로그를 거쳐 입력한 비밀번호로 탈퇴를 요청한다', async () => {
    let requestBody: unknown;

    server.use(
      http.post(url(API_ENDPOINTS.auth.deleteAccount), async ({ request }) => {
        requestBody = await request.json();

        return HttpResponse.json(
          { status: 200, message: 'ok', data: null, timestamp: new Date().toISOString() },
          { status: 200 }
        );
      })
    );

    const { result } = renderHook(() => useDeleteAccount(), { wrapper: Wrapper });

    act(() => {
      result.current.form.setValue('password', 'myPassword1!', { shouldDirty: true });
    });

    await act(async () => {
      await result.current.onSubmit();
    });

    await waitFor(() => expect(requestBody).toEqual({ password: 'myPassword1!' }));
    // 탈퇴 성공 뒤 다른 탭·bfcache 페이지도 로그아웃 상태로 맞추도록 인증 세대를 바꾼다
    await waitFor(() =>
      expect(LocalStorageUtil.getItem<string>(STORAGE_KEYS.AUTH.EPOCH)).toMatch(/^out:/)
    );
  });

  // 막힌 제출은 기다릴 신호가 없다. 고쳐서 다시 제출한 요청까지 받고 나서 요청이 그 하나뿐인지 본다
  it('비밀번호에 한글이 섞였으면 탈퇴를 요청하지 않고, 고치면 요청한다', async () => {
    const requestBodies: unknown[] = [];

    server.use(
      http.post(url(API_ENDPOINTS.auth.deleteAccount), async ({ request }) => {
        requestBodies.push(await request.json());

        return HttpResponse.json(
          { status: 200, message: 'ok', data: null, timestamp: new Date().toISOString() },
          { status: 200 }
        );
      })
    );

    const { result } = renderHook(() => useDeleteAccount(), { wrapper: Wrapper });

    const submitWith = async (password: string) => {
      act(() => {
        result.current.form.setValue('password', password, { shouldDirty: true });
      });

      await act(async () => {
        await result.current.onSubmit();
      });
    };

    await submitWith('ㅡyPassword1!');
    await submitWith('myPassword1!');

    await waitFor(() => expect(requestBodies).toContainEqual({ password: 'myPassword1!' }));
    expect(requestBodies).toEqual([{ password: 'myPassword1!' }]);
  });
});
