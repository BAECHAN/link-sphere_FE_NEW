import { describe, expect, it, vi } from 'vitest';
import { NotificationList } from '@/widgets/notification/notification-list/ui/NotificationList';
import { NotificationListSkeleton } from '@/widgets/notification/notification-list/ui/NotificationListSkeleton';
import type {
  CommentNotification,
  InboxNotification,
} from '@/entities/notification/model/notification.dto';
import { http } from '@/mocks/http';
import { MockEnvelopeUtil } from '@/mocks/mock-envelope.util';
import { server } from '@/mocks/server';
import {
  mockModerationNotification,
  mockNotification,
} from '@/mocks/fixtures/notification.fixtures';
import { appealKeys } from '@/entities/appeal/api/appeal.keys';
import { mockPostAppeal } from '@/mocks/fixtures/appeal.fixtures';
import { ROUTES_PATHS } from '@/shared/config/route-paths';
import { TEXTS } from '@/shared/config/texts';
import {
  createTestQueryClient,
  fireEvent,
  renderWithDataRouter,
  screen,
  userEvent,
  waitFor,
  within,
} from '@/test/utils';

const reply: CommentNotification = {
  ...mockNotification,
  id: 'n-reply',
  type: 'REPLY',
  commentId: 'c-reply',
  content: 'A reply to you',
  isRead: true,
};
const imageOnly: InboxNotification = {
  ...mockNotification,
  id: 'n-image',
  commentId: 'c-image',
  content: 'https://example.com/a.png\nhttps://example.com/b.png',
};

function mockNotifications(content: InboxNotification[], nextCursor: string | null = null) {
  const cursors: (string | null)[] = [];

  server.use(
    http.get('/notifications', ({ request }) => {
      cursors.push(new URL(request.url).searchParams.get('cursor'));

      return MockEnvelopeUtil.json({ content, nextCursor });
    })
  );

  return { cursors };
}

function recordReadRequests() {
  const requestedIds: string[][] = [];

  server.use(
    http.post('/notifications/read', async ({ request }) => {
      requestedIds.push((await request.json()).ids);

      return MockEnvelopeUtil.unit();
    })
  );

  return requestedIds;
}

const findRow = (text: string) => screen.findByRole('link', { name: new RegExp(text) });

describe('NotificationList', () => {
  it('누가·무슨 말·어느 글인지와 읽지 않음을 보여준다', async () => {
    mockNotifications([mockNotification, reply]);
    renderWithDataRouter(<NotificationList />);

    const unreadRow = within(await findRow(mockNotification.content));

    expect(
      unreadRow.getByText(TEXTS.notification.commentTitle(mockNotification.author.nickname))
    ).toBeInTheDocument();
    expect(unreadRow.getByText(mockNotification.postTitle)).toBeInTheDocument();
    expect(unreadRow.getByText(TEXTS.notification.unread)).toBeInTheDocument();

    const readRow = within(await findRow(reply.content));

    expect(
      readRow.getByText(TEXTS.notification.replyTitle(reply.author.nickname))
    ).toBeInTheDocument();
    expect(readRow.queryByText(TEXTS.notification.unread)).not.toBeInTheDocument();
  });

  it('사진만 있는 댓글은 주소 대신 사진 수를 보여준다', async () => {
    mockNotifications([imageOnly]);
    renderWithDataRouter(<NotificationList />);

    expect(await screen.findByText(TEXTS.comment.myList.imageOnly(2))).toBeInTheDocument();
    expect(screen.queryByText(/example\.com/)).not.toBeInTheDocument();
  });

  it('누르면 읽음으로 바꾸고 그 댓글로 간다', async () => {
    const requestedIds = recordReadRequests();
    const onOpenNotification = vi.fn();

    mockNotifications([mockNotification]);
    const { router } = renderWithDataRouter(
      <NotificationList onOpenNotification={onOpenNotification} />
    );

    await userEvent.click(await findRow(mockNotification.content));

    await waitFor(() => expect(requestedIds).toEqual([[mockNotification.id]]));
    expect(router.state.location).toMatchObject({
      pathname: `/post/${mockNotification.postId}`,
      hash: `#comment-${mockNotification.commentId}`,
    });
    expect(onOpenNotification).toHaveBeenCalledTimes(1);
  });

  it('이미 읽은 알림을 누르면 읽음 요청 없이 그 댓글로 간다', async () => {
    const requestedIds = recordReadRequests();

    mockNotifications([reply]);
    const { router } = renderWithDataRouter(<NotificationList />);

    await userEvent.click(await findRow(reply.content));

    expect(router.state.location.hash).toBe(`#comment-${reply.commentId}`);
    expect(requestedIds).toEqual([]);
  });

  it('새 탭으로 여는 클릭은 이 화면을 옮기지 않는다', async () => {
    mockNotifications([mockNotification]);
    const { router } = renderWithDataRouter(<NotificationList />);
    const user = userEvent.setup();
    const row = await findRow(mockNotification.content);

    // jsdom은 새 탭을 열지 못해 오류를 찍는다 - 라우터가 지나간 뒤 기본 동작만 막는다
    window.addEventListener('click', (event) => event.preventDefault(), { once: true });
    await user.keyboard('{Meta>}');
    await user.click(row);
    await user.keyboard('{/Meta}');

    expect(router.state.location.pathname).toBe('/');
    expect(row).toHaveAttribute(
      'href',
      `/post/${mockNotification.postId}#comment-${mockNotification.commentId}`
    );
  });

  describe('운영자가 처리했다는 알림', () => {
    const hiddenPost = mockModerationNotification;
    const reportDone: InboxNotification = {
      ...hiddenPost,
      id: 'n-report',
      type: 'REPORT_HIDDEN',
      hideReason: null,
      postId: null,
      postTitle: null,
    };

    it('무슨 일이 왜 있었는지와 글 제목을 보여준다. 볼 수 없는 글이면 제목이 없다', async () => {
      mockNotifications([hiddenPost, reportDone]);
      renderWithDataRouter(<NotificationList />);

      const hiddenRow = within(await findRow(TEXTS.notification.contentHidden('POST')));

      expect(
        hiddenRow.getByText('이유: 광고·도배. 잘못됐다고 생각하면 다시 봐 달라고 할 수 있어요.')
      ).toBeInTheDocument();
      expect(hiddenRow.getByText(mockNotification.postTitle)).toBeInTheDocument();

      const reportRow = within(await findRow(TEXTS.notification.reportHidden('POST')));

      expect(reportRow.getByText(TEXTS.notification.reportThanks)).toBeInTheDocument();
      expect(reportRow.queryByText('·')).not.toBeInTheDocument();
    });

    it('누르면 읽음으로 바꾸고 그 글로 가며, 다시 봐 달라고 한 상태를 새로 받는다', async () => {
      const requestedIds = recordReadRequests();

      mockNotifications([hiddenPost]);
      const queryClient = createTestQueryClient({ gcTime: Infinity });
      const { router } = renderWithDataRouter(<NotificationList />, {
        wrapperOptions: { queryClient },
      });

      queryClient.setQueryData(appealKeys.list, [mockPostAppeal]);
      await userEvent.click(await findRow(TEXTS.notification.contentHidden('POST')));

      await waitFor(() => expect(requestedIds).toEqual([[hiddenPost.id]]));
      expect(router.state.location).toMatchObject({
        pathname: `/post/${hiddenPost.postId}`,
        hash: '',
      });
      expect(queryClient.getQueryState(appealKeys.list)?.isInvalidated).toBe(true);
    });

    it('댓글을 숨겼다는 알림은 그 댓글로 간다', async () => {
      mockNotifications([{ ...hiddenPost, targetType: 'COMMENT', commentId: 'c-hidden' }]);
      const { router } = renderWithDataRouter(<NotificationList />);

      await userEvent.click(await findRow(TEXTS.notification.contentHidden('COMMENT')));

      expect(router.state.location.hash).toBe('#comment-c-hidden');
    });

    it('볼 수 없는 글의 알림은 운영 원칙으로 간다', async () => {
      const requestedIds = recordReadRequests();
      const onOpenNotification = vi.fn();

      mockNotifications([reportDone]);
      const { router } = renderWithDataRouter(
        <NotificationList onOpenNotification={onOpenNotification} />
      );

      await userEvent.click(await findRow(TEXTS.notification.reportHidden('POST')));

      expect(router.state.location.pathname).toBe(ROUTES_PATHS.GUIDELINES);
      expect(onOpenNotification).toHaveBeenCalledTimes(1);
      await waitFor(() => expect(requestedIds).toEqual([[reportDone.id]]));
    });

    // 새로 열린 화면은 댓글 알림만 읽음으로 바꿔 준다
    it.each([
      ['Meta를 누른 클릭', { metaKey: true }, 'click'],
      ['가운데 버튼', { button: 1 }, 'auxclick'],
    ] as const)('%s으로 새 탭에 열어도 읽음으로 바꾼다', async (_name, init, eventName) => {
      const requestedIds = recordReadRequests();

      mockNotifications([reportDone]);
      const { router } = renderWithDataRouter(<NotificationList />);
      const row = await findRow(TEXTS.notification.reportHidden('POST'));

      window.addEventListener(eventName, (event) => event.preventDefault(), { once: true });
      fireEvent(row, new MouseEvent(eventName, { bubbles: true, cancelable: true, ...init }));

      await waitFor(() => expect(requestedIds).toEqual([[reportDone.id]]));
      expect(router.state.location.pathname).toBe('/');
    });

    it('오른쪽 버튼은 읽음으로 바꾸지 않는다', async () => {
      const requestedIds = recordReadRequests();

      mockNotifications([reportDone]);
      renderWithDataRouter(<NotificationList />);
      const row = await findRow(TEXTS.notification.reportHidden('POST'));

      fireEvent(row, new MouseEvent('auxclick', { bubbles: true, button: 2 }));
      // 요청이 나갔다면 이 클릭의 요청보다 먼저 적힌다
      await userEvent.click(row);

      await waitFor(() => expect(requestedIds).toHaveLength(1));
    });
  });

  it('개수를 정하면 그만큼만 보이고 다음 쪽을 받지 않는다', async () => {
    const { cursors } = mockNotifications([mockNotification, reply, imageOnly], 'cursor-1');

    renderWithDataRouter(<NotificationList limit={2} />);

    await findRow(mockNotification.content);
    expect(screen.getAllByRole('link')).toHaveLength(2);
    expect(cursors).toEqual([null]);
    expect(IntersectionObserver).not.toHaveBeenCalled();
  });

  it('알림이 없으면 없다고 알린다', async () => {
    mockNotifications([]);
    renderWithDataRouter(<NotificationList />);

    expect(await screen.findByText(TEXTS.notification.empty)).toBeInTheDocument();
  });

  it('로딩 표시는 세 줄이다', () => {
    const { container } = renderWithDataRouter(<NotificationListSkeleton />);

    expect(container.querySelectorAll('.rounded-full')).toHaveLength(3);
  });

  it('받지 못하면 실패했다고 알린다', async () => {
    server.use(
      http.get('/notifications', ({ response }) =>
        response.untyped(new Response(null, { status: 400 }))
      )
    );
    vi.spyOn(console, 'error').mockImplementation(() => {});
    renderWithDataRouter(<NotificationList />);

    expect(await screen.findByText(TEXTS.notification.loadError)).toBeInTheDocument();
  });
});
