import { describe, expect, it } from 'vitest';
import type { MemoryRouterProps } from 'react-router-dom';
import { createBackClosableOverlayState } from '@/shared/config/back-closable-overlay';
import { act, createTestQueryClient, renderHookWithDataRouter } from '@/test/utils';
import { commentKeys } from '@/entities/comment/api/comment.keys';
import { postKeys } from '@/entities/post/api/post.keys';
import { useOpenNotifiedComment } from '@/features/comment/open/hooks/useOpenNotifiedComment';

function renderAt(...initialEntries: NonNullable<MemoryRouterProps['initialEntries']>) {
  const queryClient = createTestQueryClient({ gcTime: Infinity, staleTime: Infinity });

  queryClient.setQueryData(commentKeys.list('p1'), []);
  queryClient.setQueryData(postKeys.detail('p1'), {});
  queryClient.setQueryData(commentKeys.list('p2'), []);

  return renderHookWithDataRouter(() => useOpenNotifiedComment(), {
    wrapperOptions: { initialEntries, queryClient },
  });
}

describe('useOpenNotifiedComment', () => {
  it('받아 둔 그 글의 댓글과 상세를 다시 받게 하고 그 댓글로 간다', async () => {
    const { result, router, queryClient } = renderAt('/post');

    await act(async () => result.current({ postId: 'p1', commentId: 'c1' }));

    expect(router.state.location).toMatchObject({ pathname: '/post/p1', hash: '#comment-c1' });
    expect(queryClient.getQueryState(commentKeys.list('p1'))?.isInvalidated).toBe(true);
    expect(queryClient.getQueryState(postKeys.detail('p1'))?.isInvalidated).toBe(true);
    expect(queryClient.getQueryState(commentKeys.list('p2'))?.isInvalidated).toBe(false);
  });

  it('다른 화면에서 갔으면 뒤로가기로 그 화면에 돌아온다', async () => {
    const { result, router } = renderAt('/bookmark');

    await act(async () => result.current({ postId: 'p1', commentId: 'c1' }));
    await act(async () => router.navigate(-1));

    expect(router.state.location.pathname).toBe('/bookmark');
  });

  it('창이 열린 채 갔으면 뒤로가기로 돌아왔을 때 그 창이 다시 열리지 않는다', async () => {
    const { result, router } = renderAt('/bookmark', {
      pathname: '/bookmark',
      state: createBackClosableOverlayState('reportDialogOpen'),
    });

    await act(async () => result.current({ postId: 'p1', commentId: 'c1' }));
    expect(router.state.location.pathname).toBe('/post/p1');
    await act(async () => router.navigate(-1));

    expect(router.state.location).toMatchObject({ pathname: '/bookmark', state: null });
  });

  it('이미 그 글을 보고 있었으면 뒤로가기 한 번에 그 전 화면으로 간다', async () => {
    const { result, router } = renderAt('/post', '/post/p1');

    await act(async () => result.current({ postId: 'p1', commentId: 'c1' }));
    expect(router.state.location.hash).toBe('#comment-c1');

    await act(async () => router.navigate(-1));

    expect(router.state.location.pathname).toBe('/post');
  });

  it('어느 댓글인지 모르면 글로만 간다', async () => {
    const { result, router } = renderAt('/post');

    await act(async () => result.current({ postId: 'p1' }));

    expect(router.state.location).toMatchObject({ pathname: '/post/p1', hash: '' });
  });
});
