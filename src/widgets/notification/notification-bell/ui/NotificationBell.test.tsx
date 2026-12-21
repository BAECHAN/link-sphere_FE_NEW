import { afterEach, describe, expect, it, vi } from 'vitest';
import { NotificationBell } from '@/widgets/notification/notification-bell/ui/NotificationBell';
import { http } from '@/mocks/http';
import { MockEnvelopeUtil } from '@/mocks/mock-envelope.util';
import { server } from '@/mocks/server';
import { MOBILE_MEDIA_QUERY } from '@/shared/config/const';
import { TEXTS } from '@/shared/config/texts';
import { renderWithDataRouter, screen, userEvent, waitFor } from '@/test/utils';

function mockUnseenCount(unseenCount: number) {
  server.use(
    http.get('/notifications/summary', () => MockEnvelopeUtil.json({ unseenCount, unread: [] }))
  );
}

function renderBell() {
  return renderWithDataRouter(
    <NotificationBell
      renderNotificationList={({ limit, onOpenNotification }) => (
        <button onClick={onOpenNotification}>{`list of ${limit}`}</button>
      )}
    />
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
