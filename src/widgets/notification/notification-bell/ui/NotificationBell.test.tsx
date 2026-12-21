import { afterEach, describe, expect, it, vi } from 'vitest';
import type { QueryClient } from '@tanstack/react-query';
import { NotificationBell } from '@/widgets/notification/notification-bell/ui/NotificationBell';
import { http } from '@/mocks/http';
import { MockEnvelopeUtil } from '@/mocks/mock-envelope.util';
import { server } from '@/mocks/server';
import { MOBILE_MEDIA_QUERY } from '@/shared/config/const';
import { TEXTS } from '@/shared/config/texts';
import {
  createTestQueryClient,
  renderWithDataRouter,
  screen,
  userEvent,
  waitFor,
  waitRenderingEachStep,
} from '@/test/utils';

function mockUnseenCount(unseenCount: number) {
  server.use(
    http.get('/notifications/summary', () => MockEnvelopeUtil.json({ unseenCount, unread: [] }))
  );
}

function recordListRequests() {
  const requests: string[] = [];

  server.use(
    http.get('/notifications', () => {
      requests.push('list');

      return MockEnvelopeUtil.json({ content: [], nextCursor: null });
    }),
    http.post('/notifications/seen', () => {
      requests.push('seen');

      return MockEnvelopeUtil.unit();
    })
  );

  return requests;
}

function renderBell(queryClient?: QueryClient) {
  return renderWithDataRouter(
    <NotificationBell
      renderNotificationList={({ limit, onOpenNotification }) => (
        <button onClick={onOpenNotification}>{`list of ${limit}`}</button>
      )}
    />,
    { wrapperOptions: { queryClient } }
  );
}

const findBell = (count: string) =>
  screen.findByRole('button', { name: TEXTS.ariaLabels.notificationBellWithCount(count) });

describe('NotificationBell', () => {
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    vi.stubGlobal('matchMedia', originalMatchMedia);
  });

  it('확인하지 않은 알림 수를 보이고 99를 넘으면 99+로 줄인다', async () => {
    mockUnseenCount(99);
    const { unmount } = renderBell();

    expect(await findBell('99')).toHaveTextContent('99');
    unmount();

    mockUnseenCount(100);
    renderBell();

    expect(await findBell('99+')).toHaveTextContent('99+');
  });

  it('새 알림이 없으면 숫자를 그리지 않는다', async () => {
    let isCounted = false;

    server.use(
      http.get('/notifications/summary', () => {
        isCounted = true;

        return MockEnvelopeUtil.json({ unseenCount: 0, unread: [] });
      })
    );
    renderBell();
    await waitFor(() => expect(isCounted).toBe(true));

    expect(
      screen.getByRole('button', { name: TEXTS.ariaLabels.notificationBell })
    ).toHaveTextContent('');
  });

  it('누르면 최근 10건을 펼치고, 알림을 누르면 닫는다', async () => {
    renderBell();
    await userEvent.click(screen.getByRole('button', { name: TEXTS.ariaLabels.notificationBell }));

    expect(screen.getByRole('dialog', { name: TEXTS.notification.pageTitle })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'list of 10' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('전체 보기를 누르면 창을 닫고 알림 화면으로 간다', async () => {
    const { router } = renderBell();

    await userEvent.click(screen.getByRole('button', { name: TEXTS.ariaLabels.notificationBell }));
    await userEvent.click(screen.getByRole('link', { name: TEXTS.notification.viewAll }));

    expect(router.state.location.pathname).toBe('/notifications');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('마우스를 올리면 목록을 미리 받고, 다시 올려도 또 받지 않으며 확인으로 바꾸지 않는다', async () => {
    mockUnseenCount(2);
    const requests = recordListRequests();

    // 기본 테스트 클라이언트는 받은 목록을 바로 버린다 - 앱처럼 남겨 두어야 다시 받는지를 볼 수 있다
    renderBell(createTestQueryClient({ gcTime: Infinity, staleTime: 3 * 60 * 1000 }));
    const bell = await findBell('2');

    await userEvent.hover(bell);
    await waitFor(() => expect(requests).toEqual(['list']));
    await userEvent.unhover(bell);
    await userEvent.hover(bell);
    await waitRenderingEachStep(50);

    expect(requests).toEqual(['list']);
    expect(bell).toHaveTextContent('2');
  });

  it('키보드로 초점이 와도 목록을 미리 받는다', async () => {
    const requests = recordListRequests();

    renderBell();
    await userEvent.tab();

    expect(screen.getByRole('button', { name: TEXTS.ariaLabels.notificationBell })).toHaveFocus();
    await waitFor(() => expect(requests).toEqual(['list']));
  });

  it('좁은 화면의 링크도 마우스를 올리면 목록을 미리 받는다', async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      ...originalMatchMedia(query),
      matches: query === MOBILE_MEDIA_QUERY,
    }));
    const requests = recordListRequests();

    renderBell();
    await userEvent.hover(screen.getByRole('link', { name: TEXTS.ariaLabels.notificationBell }));

    await waitFor(() => expect(requests).toEqual(['list']));
  });

  it('좁은 화면에서는 창을 펼치지 않고 알림 화면으로 가는 링크다', async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      ...originalMatchMedia(query),
      matches: query === MOBILE_MEDIA_QUERY,
    }));
    mockUnseenCount(3);
    renderBell();

    expect(
      await screen.findByRole('link', { name: TEXTS.ariaLabels.notificationBellWithCount('3') })
    ).toHaveAttribute('href', '/notifications');
  });
});
