import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { createElement, type ReactNode } from 'react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { toast } from '@baechan/ui/lib/toast/toast';
import { useAuthStore } from '@/shared/store/auth.store';
import { notificationKeys } from '@/entities/notification/api/notification.keys';
import { useNotifiedCommentsStore } from '@/shared/store/notifiedComments.store';
import { createTestQueryClient } from '@/test/utils';
import { useFcmForegroundMessage } from '@/app/hooks/useFcmForegroundMessage';

type MessageHandler = (payload: {
  notification?: { title?: string; body?: string };
  data?: Record<string, string>;
}) => void;

let capturedHandler: MessageHandler | undefined;

vi.mock('firebase/messaging', () => ({
  onMessage: (_messaging: unknown, handler: MessageHandler) => {
    capturedHandler = handler;

    return () => {};
  },
}));

vi.mock('@/shared/lib/firebase/firebase', () => ({ messaging: {} }));

vi.mock('@baechan/ui/lib/toast/toast', () => ({ toast: vi.fn() }));

const queryClient = createTestQueryClient({ gcTime: Infinity });

function Wrapper({ children }: { children: ReactNode }) {
  return createElement(
    QueryClientProvider,
    { client: queryClient },
    createElement(MemoryRouter, { initialEntries: ['/post'] }, children)
  );
}

function useHookWithLocation() {
  useFcmForegroundMessage();

  return useLocation();
}

/** 마지막 toast 호출의 "보러가기" 액션을 누른다 */
function clickToastAction() {
  const calls = vi.mocked(toast).mock.calls;
  const options = calls.at(-1)?.[1] as { action?: { onClick: () => void } } | undefined;

  options?.action?.onClick();
}

describe('useFcmForegroundMessage', () => {
  beforeEach(() => {
    capturedHandler = undefined;
    vi.mocked(toast).mockClear();
    useAuthStore.setState({ isAuthenticated: true });
    useNotifiedCommentsStore.setState({ commentIdsByPost: {} });
  });

  afterEach(() => {
    useAuthStore.setState({ isAuthenticated: false });
  });

  it('보러가기를 누르면 그 댓글 위치(#comment-<id>)로 이동한다', async () => {
    const { result } = renderHook(() => useHookWithLocation(), { wrapper: Wrapper });

    await waitFor(() => expect(capturedHandler).toBeDefined());

    capturedHandler?.({
      notification: { title: '새로운 댓글' },
      data: { type: 'COMMENT', postId: 'post-1', commentId: 'c-9' },
    });
    clickToastAction();

    await waitFor(() => {
      expect(result.current.pathname).toBe('/post/post-1');
      expect(result.current.hash).toBe('#comment-c-9');
    });
  });

  it('commentId가 없으면 게시글로만 이동한다', async () => {
    const { result } = renderHook(() => useHookWithLocation(), { wrapper: Wrapper });

    await waitFor(() => expect(capturedHandler).toBeDefined());

    capturedHandler?.({ notification: { title: '새로운 댓글' }, data: { postId: 'post-1' } });
    clickToastAction();

    await waitFor(() => {
      expect(result.current.pathname).toBe('/post/post-1');
      expect(result.current.hash).toBe('');
    });
  });

  it('제목과 내용이 data에만 있어도 토스트에 보여 준다', async () => {
    renderHook(() => useHookWithLocation(), { wrapper: Wrapper });

    await waitFor(() => expect(capturedHandler).toBeDefined());

    capturedHandler?.({
      data: { title: '새로운 댓글', body: '새 댓글이 달렸어요.', postId: 'post-1' },
    });

    expect(toast).toHaveBeenCalledWith(
      '새로운 댓글',
      expect.objectContaining({ description: '새 댓글이 달렸어요.' })
    );
  });

  // "새 댓글 N개 보기" 버튼이 이 기록을 본다(docs/COMMENT.md §5)
  it('토스트를 띄우며 어느 글의 어느 댓글인지 기억한다', async () => {
    renderHook(() => useHookWithLocation(), { wrapper: Wrapper });

    await waitFor(() => expect(capturedHandler).toBeDefined());

    capturedHandler?.({ data: { type: 'COMMENT', postId: 'post-1', commentId: 'c-9' } });

    expect(toast).toHaveBeenCalledTimes(1);
    expect(useNotifiedCommentsStore.getState().commentIdsByPost).toEqual({ 'post-1': ['c-9'] });
  });

  it('알림이 오면 종의 숫자와 알림 목록을 다시 받게 한다', async () => {
    queryClient.setQueryData(notificationKeys.summary, { unseenCount: 0, unread: [] });
    queryClient.setQueryData(notificationKeys.list, { pages: [], pageParams: [] });
    renderHook(() => useHookWithLocation(), { wrapper: Wrapper });

    await waitFor(() => expect(capturedHandler).toBeDefined());

    capturedHandler?.({ data: { type: 'COMMENT', postId: 'post-1', commentId: 'c-9' } });

    expect(queryClient.getQueryState(notificationKeys.summary)?.isInvalidated).toBe(true);
    expect(queryClient.getQueryState(notificationKeys.list)?.isInvalidated).toBe(true);
  });

  it('어느 댓글인지 모르면 기억하지 않는다', async () => {
    renderHook(() => useHookWithLocation(), { wrapper: Wrapper });

    await waitFor(() => expect(capturedHandler).toBeDefined());

    capturedHandler?.({ data: { postId: 'post-1' } });

    expect(useNotifiedCommentsStore.getState().commentIdsByPost).toEqual({});
  });
});
