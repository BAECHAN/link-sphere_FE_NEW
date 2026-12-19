import { type ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { QueryClientProvider } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { useAlertDialogStore } from '@baechan/ui/elements/dialog/alert-dialog/alertDialog.store';
import { createTestQueryClient } from '@/test/utils';
import { server } from '@/mocks/server';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { API_BASE_URL, API_ENDPOINTS } from '@/shared/config/api';
import { usePostDelete } from '@/features/post/delete/hooks/usePostDelete';

const DELETE_URL = `${API_BASE_URL}${API_ENDPOINTS.post.base}/${mockPost.id}`;

function openDeleteConfirm(onSuccess: () => void) {
  const queryClient = createTestQueryClient();
  const { result } = renderHook(() => usePostDelete(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });

  act(() => result.current.onDelete(mockPost.id, { onSuccess }));

  // 확인창은 반환값을 기다리지 않는다(GlobalAlertDialogs.tsx) - 여기서는 실패가 밖으로 새는지 보려고 기다린다
  return useAlertDialogStore.getState().dialogs.at(-1)?.onConfirm as () => Promise<void>;
}

describe('usePostDelete', () => {
  beforeEach(() => {
    useAlertDialogStore.setState({ dialogs: [] });
  });

  it('확인하면 지운 뒤 onSuccess를 부른다', async () => {
    server.use(
      http.delete(DELETE_URL, () =>
        HttpResponse.json({ status: 200, message: 'ok', data: null, timestamp: '' })
      )
    );
    const onSuccess = vi.fn();
    const confirm = openDeleteConfirm(onSuccess);

    await act(() => confirm());

    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it('삭제가 실패하면 처리되지 않은 rejection 없이 끝나고 onSuccess를 부르지 않는다', async () => {
    server.use(
      http.delete(DELETE_URL, () =>
        HttpResponse.json(
          { status: 403, code: 'FORBIDDEN', message: 'fail', timestamp: '' },
          { status: 403 }
        )
      )
    );
    const onSuccess = vi.fn();
    const confirm = openDeleteConfirm(onSuccess);

    await act(async () => {
      await expect(confirm()).resolves.toBeUndefined();
    });

    expect(onSuccess).not.toHaveBeenCalled();
  });
});
