import { describe, expect, it, vi } from 'vitest';
import { NotificationList } from '@/widgets/notification/notification-list/ui/NotificationList';
import { NotificationListSkeleton } from '@/widgets/notification/notification-list/ui/NotificationListSkeleton';
import type { InboxNotification } from '@/entities/notification/model/notification.dto';
import { http } from '@/mocks/http';
import { MockEnvelopeUtil } from '@/mocks/mock-envelope.util';
import { server } from '@/mocks/server';
import { mockNotification } from '@/mocks/fixtures/notification.fixtures';
import { TEXTS } from '@/shared/config/texts';
import { renderWithDataRouter, screen, userEvent, waitFor, within } from '@/test/utils';

const reply: InboxNotification = {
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
