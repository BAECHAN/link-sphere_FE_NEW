import { beforeEach, describe, expect, it } from 'vitest';
import { useReadListedNotifications } from '@/features/notification/read/hooks/useReadListedNotifications';
import type { Comment } from '@/entities/comment/model/comment.schema';
import { notificationKeys } from '@/entities/notification/api/notification.keys';
import type { NotificationSummary } from '@/entities/notification/model/notification.dto';
import { http } from '@/mocks/http';
import { MockEnvelopeUtil } from '@/mocks/mock-envelope.util';
import { server } from '@/mocks/server';
import { mockComment } from '@/mocks/fixtures/comment.fixtures';
import { useAuthStore } from '@/shared/store/auth.store';
import {
  act,
  createTestQueryClient,
  renderWithProviders,
  waitFor,
  waitRenderingEachStep,
} from '@/test/utils';

const withReply: Comment = {
  ...mockComment,
  id: 'c-1',
  replies: [{ ...mockComment, id: 'c-1-reply' }],
};

const unreadOf = (...commentIds: string[]): NotificationSummary => ({
  unseenCount: 0,
  unread: commentIds.map((commentId) => ({ id: `n-${commentId}`, postId: 'p-1', commentId })),
});

function Probe({ comments }: { comments: Comment[] }) {
  useReadListedNotifications(comments);

  return null;
}

/** 서버의 안 읽은 알림을 흉내 낸다. status가 200이 아니면 읽음 요청이 실패해 그대로 남는다 */
function mockUnread(summary: NotificationSummary, status = 200) {
  const requestedIds: string[][] = [];
  let unread = summary.unread;
  let summaryRequestCount = 0;

  server.use(
    http.get('/notifications/summary', () => {
      summaryRequestCount += 1;

      return MockEnvelopeUtil.json({ ...summary, unread });
    }),
    http.post('/notifications/read', async ({ request, response }) => {
      const { ids } = await request.json();

      requestedIds.push(ids);

      if (status !== 200) {
        return response.untyped(new Response(null, { status }));
      }

      unread = unread.filter(({ id }) => !ids.includes(id));

      return MockEnvelopeUtil.unit();
    })
  );

  return { requestedIds, countSummaryRequests: () => summaryRequestCount };
}

describe('useReadListedNotifications', () => {
  beforeEach(() => {
    useAuthStore.setState({ isAuthenticated: true });
  });

  it('목록에 있는 댓글과 답글의 알림만 한 번에 읽음으로 바꾼다', async () => {
    const { requestedIds } = mockUnread(unreadOf('c-1', 'c-1-reply', 'c-not-listed'));
    const queryClient = createTestQueryClient({ gcTime: Infinity });

    renderWithProviders(<Probe comments={[withReply]} />, { wrapperOptions: { queryClient } });

    await waitFor(() => expect(requestedIds).toEqual([['n-c-1', 'n-c-1-reply']]));
    // 아직 화면에 없는 새 댓글("새 댓글 N개 보기")의 알림은 남는다
    await waitFor(() =>
      expect(
        queryClient
          .getQueryData<NotificationSummary>(notificationKeys.summary)
          ?.unread.map(({ commentId }) => commentId)
      ).toEqual(['c-not-listed'])
    );
  });

  it('댓글이 나중에 목록에 들어오면 그때 읽음으로 바꾼다', async () => {
    const { requestedIds } = mockUnread(unreadOf('c-2'));
    const { rerender } = renderWithProviders(<Probe comments={[withReply]} />);

    await waitRenderingEachStep(50);
    expect(requestedIds).toEqual([]);

    rerender(<Probe comments={[{ ...mockComment, id: 'c-2' }, withReply]} />);

    await waitFor(() => expect(requestedIds).toEqual([['n-c-2']]));
  });

  it('읽음 요청이 실패해도 같은 화면에서 되풀이하지 않는다', async () => {
    const { requestedIds, countSummaryRequests } = mockUnread(unreadOf('c-1'), 400);

    renderWithProviders(<Probe comments={[withReply]} />);

    await waitFor(() => expect(requestedIds).toHaveLength(1));
    await waitFor(() => expect(countSummaryRequests()).toBe(2));
    await waitRenderingEachStep(50);

    expect(requestedIds).toHaveLength(1);
  });

  it('로그인하지 않았으면 안 읽은 알림을 묻지 않는다', async () => {
    const { countSummaryRequests } = mockUnread(unreadOf('c-1'));

    act(() => useAuthStore.setState({ isAuthenticated: false }));
    renderWithProviders(<Probe comments={[withReply]} />);
    await waitRenderingEachStep(50);

    expect(countSummaryRequests()).toBe(0);
  });
});
