import { afterEach, describe, it, expect, vi } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { server } from '@/mocks/server';
import { http, HttpResponse } from 'msw';
import { mockAccount } from '@/mocks/fixtures/account.fixtures';
import { API_BASE_URL, API_ENDPOINTS } from '@/shared/config/api';
import { createTestQueryClient } from '@/test/utils';
import { QueryClientProvider } from '@tanstack/react-query';
import { type ReactNode } from 'react';
import { useChangePassword } from '@/features/auth/password-change/hooks/useChangePassword';
import { TEXTS } from '@/shared/config/texts';
import { useAuthStore } from '@/shared/store/auth.store';

vi.mock('@baechan/ui/lib/toast/toast', () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}));

const url = (endpoint: string) => `${API_BASE_URL}${endpoint}`;

function Wrapper({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={createTestQueryClient()}>{children}</QueryClientProvider>;
}

describe('useChangePassword', () => {
  afterEach(() => {
    useAuthStore.setState({ isAuthenticated: false });
  });

  // 막힌 제출은 기다릴 신호가 없다. 고쳐서 다시 제출한 요청까지 받고 나서 요청이 그 하나뿐인지 본다
  it('현재 비밀번호에 한글이 섞였으면 요청하지 않고, 고치면 요청한다', async () => {
    const requestBodies: unknown[] = [];

    server.use(
      http.patch(url(API_ENDPOINTS.auth.changePassword), async ({ request }) => {
        requestBodies.push(await request.json());

        return HttpResponse.json(
          {
            status: 200,
            message: 'ok',
            data: { accessToken: 'new-token' },
            timestamp: new Date().toISOString(),
          },
          { status: 200 }
        );
      })
    );

    const { result } = renderHook(() => useChangePassword(), { wrapper: Wrapper });

    const submitWith = async (currentPassword: string) => {
      act(() => {
        result.current.form.setValue('currentPassword', currentPassword, { shouldDirty: true });
        result.current.form.setValue('newPassword', 'newPassword1!', { shouldDirty: true });
        result.current.form.setValue('confirmPassword', 'newPassword1!', { shouldDirty: true });
      });

      await act(async () => {
        await result.current.onSubmit();
      });
    };

    await submitWith('ㅐldPassword1!');
    await submitWith('oldPassword1!');

    await waitFor(() => expect(result.current.form.getValues('currentPassword')).toBe(''));
    expect(requestBodies).toEqual([
      { currentPassword: 'oldPassword1!', newPassword: 'newPassword1!' },
    ]);
  });

  it('제출하면 현재/새 비밀번호만 보내고(confirmPassword 제외) 성공 시 폼을 리셋한다', async () => {
    let requestBody: unknown;

    server.use(
      http.patch(url(API_ENDPOINTS.auth.changePassword), async ({ request }) => {
        requestBody = await request.json();

        return HttpResponse.json(
          {
            status: 200,
            message: 'ok',
            data: { accessToken: 'new-token' },
            timestamp: new Date().toISOString(),
          },
          { status: 200 }
        );
      })
    );

    const { result } = renderHook(() => useChangePassword(), { wrapper: Wrapper });

    act(() => {
      result.current.form.setValue('currentPassword', 'oldPassword1!', { shouldDirty: true });
      result.current.form.setValue('newPassword', 'newPassword1!', { shouldDirty: true });
      result.current.form.setValue('confirmPassword', 'newPassword1!', { shouldDirty: true });
    });

    await act(async () => {
      await result.current.onSubmit();
    });

    await waitFor(() =>
      expect(requestBody).toEqual({
        currentPassword: 'oldPassword1!',
        newPassword: 'newPassword1!',
      })
    );
    await waitFor(() => expect(result.current.form.getValues('currentPassword')).toBe(''));

    // 리셋은 isSubmitted·touched까지 되돌리므로 체크리스트·확인 칸 문구도 처음 상태로 돌아간다
    expect(Object.values(result.current.passwordFeedback.requirementListProps.states)).toEqual([
      'pending',
      'pending',
      'pending',
      'pending',
    ]);
    expect(result.current.passwordFeedback.confirmMessageProps.status).toBe('none');
  });

  it('서버가 쉬운 비밀번호라고 거절하면 입력을 남기고 새 비밀번호 칸에 이유를 알린다', async () => {
    server.use(
      http.patch(url(API_ENDPOINTS.auth.changePassword), () =>
        HttpResponse.json(
          { status: 400, code: 'WEAK_PASSWORD', message: 'weak', timestamp: '' },
          { status: 400 }
        )
      )
    );

    const { result } = renderHook(() => useChangePassword(), { wrapper: Wrapper });

    act(() => {
      result.current.form.setValue('currentPassword', 'oldPassword1!');
      result.current.form.setValue('newPassword', 'maple7!River');
      result.current.form.setValue('confirmPassword', 'maple7!River');
    });
    await act(async () => {
      await result.current.onSubmit();
    });

    await waitFor(() =>
      expect(result.current.passwordFeedback.requirementListProps.message).toBe(
        TEXTS.validation.passwordWeak
      )
    );
    expect(result.current.form.getValues('newPassword')).toBe('maple7!River');
  });

  it('내 이메일이 들어간 비밀번호는 입력 중에 알리고 요청을 보내지 않는다', async () => {
    let requestCount = 0;

    useAuthStore.setState({ isAuthenticated: true });
    server.use(
      http.get(url(API_ENDPOINTS.auth.account), () =>
        HttpResponse.json({
          status: 200,
          message: 'ok',
          data: { ...mockAccount, email: 'maple@example.com' },
          timestamp: '',
        })
      ),
      http.patch(url(API_ENDPOINTS.auth.changePassword), () => {
        requestCount += 1;

        return HttpResponse.json({ status: 200, message: 'ok', data: {}, timestamp: '' });
      })
    );

    const { result } = renderHook(() => useChangePassword(), { wrapper: Wrapper });

    act(() => {
      result.current.form.setValue('currentPassword', 'oldPassword1!');
      result.current.form.setValue('newPassword', 'maple7!River');
      result.current.form.setValue('confirmPassword', 'maple7!River');
    });

    await waitFor(() =>
      expect(result.current.passwordFeedback.requirementListProps.message).toBe(
        TEXTS.validation.passwordWeak
      )
    );

    await act(async () => {
      await result.current.onSubmit();
    });

    expect(result.current.form.formState.errors.newPassword?.message).toBe(
      TEXTS.validation.passwordWeak
    );
    expect(requestCount).toBe(0);
  });
});
