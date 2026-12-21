import { afterEach, describe, expect, it, vi } from 'vitest';
import { NotificationPage } from '@/pages/notification/NotificationPage';
import { mockNotification } from '@/mocks/fixtures/notification.fixtures';
import { TEXTS } from '@/shared/config/texts';
import { renderWithProviders, screen } from '@/test/utils';

const [pushNoticeStart] = TEXTS.notification.pushUnsupported.split('.');

/** jsdom에는 푸시에 필요한 기능이 하나도 없다. 지원하는 브라우저를 흉내 낸다 */
function stubPushSupport() {
  vi.stubGlobal('Notification', class {});
  vi.stubGlobal('PushManager', class {});
  vi.stubGlobal('navigator', Object.create(navigator, { serviceWorker: { value: {} } }));
}

describe('NotificationPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('푸시를 띄울 수 없는 브라우저면 이 화면에서 확인하라고 알리고 목록도 보인다', async () => {
    renderWithProviders(<NotificationPage />);

    expect(screen.getByText(new RegExp(pushNoticeStart ?? ''))).toBeInTheDocument();
    expect(await screen.findByText(mockNotification.content)).toBeInTheDocument();
  });

  it('푸시를 띄울 수 있는 브라우저면 안내하지 않는다', async () => {
    stubPushSupport();
    renderWithProviders(<NotificationPage />);

    expect(await screen.findByText(mockNotification.content)).toBeInTheDocument();
    expect(screen.queryByText(new RegExp(pushNoticeStart ?? ''))).not.toBeInTheDocument();
  });
});
