import { afterEach, describe, expect, it, vi } from 'vitest';
import { useMarkNotificationsSeen } from '@/features/notification/read/hooks/useMarkNotificationsSeen';
import { notificationKeys } from '@/entities/notification/api/notification.keys';
import type { NotificationSummary } from '@/entities/notification/model/notification.dto';
import { http } from '@/mocks/http';
import { MockEnvelopeUtil } from '@/mocks/mock-envelope.util';
import { server } from '@/mocks/server';
import { mockNotificationSummary } from '@/mocks/fixtures/notification.fixtures';
import { act, createTestQueryClient, renderWithProviders, waitFor } from '@/test/utils';

interface ProbeProps {
  newestId: string | undefined;
  isFetching: boolean;
}

function Probe(props: ProbeProps) {
  useMarkNotificationsSeen(props);

  return null;
}

/** 확인 요청에 실린 알림 id를 모은다. release를 부를 때까지 응답을 붙잡아 둔다 */
function recordSeenRequests() {
  const throughIds: string[] = [];
  let release = () => {};
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });

  server.use(
    http.post('/notifications/seen', async ({ request }) => {
      throughIds.push((await request.json()).throughId);
      await released;

      return MockEnvelopeUtil.unit();
    })
  );

  return { throughIds, release: () => release() };
}

function renderProbe(props: ProbeProps) {
  const queryClient = createTestQueryClient({ gcTime: Infinity });

  queryClient.setQueryData(notificationKeys.summary, mockNotificationSummary);

  return renderWithProviders(<Probe {...props} />, { wrapperOptions: { queryClient } });
}

/** 탭이 뒤로 가거나 앞으로 돌아온 것처럼 만든다 */
function changePageVisibility(state: DocumentVisibilityState) {
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(state);
  act(() => {
    document.dispatchEvent(new Event('visibilitychange'));
  });
}

describe('useMarkNotificationsSeen', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('목록에 보인 가장 최근 알림까지 확인으로 바꾸고 응답을 기다리지 않고 숫자를 지운다', async () => {
    const { throughIds, release } = recordSeenRequests();
    const { queryClient } = renderProbe({ newestId: 'n-2', isFetching: false });

    await waitFor(() => expect(throughIds).toEqual(['n-2']));

    const summary = queryClient.getQueryData<NotificationSummary>(notificationKeys.summary);

    expect(summary?.unseenCount).toBe(0);
    // 점은 읽을 때까지 남는다
    expect(summary?.unread).toEqual(mockNotificationSummary.unread);
    await act(async () => release());
  });

  it('받아 둔 옛 목록을 보이며 새로 받는 중이면 기다렸다가 새 알림까지 한 번만 보낸다', async () => {
    const { throughIds, release } = recordSeenRequests();

    release();
    const { rerender } = renderProbe({ newestId: 'n-1', isFetching: true });

    rerender(<Probe newestId="n-2" isFetching={false} />);
    await waitFor(() => expect(throughIds).toEqual(['n-2']));

    // 다시 그려져도 같은 알림을 또 보내지 않고, 더 새 알림이 보이면 보낸다
    rerender(<Probe newestId="n-2" isFetching={true} />);
    rerender(<Probe newestId="n-2" isFetching={false} />);
    rerender(<Probe newestId="n-3" isFetching={false} />);
    await waitFor(() => expect(throughIds).toEqual(['n-2', 'n-3']));
  });

  it('탭이 뒤에 있는 동안 온 알림은 확인으로 바꾸지 않고, 돌아와서 보이면 바꾼다', async () => {
    const { throughIds, release } = recordSeenRequests();

    release();
    const { rerender, queryClient } = renderProbe({ newestId: 'n-1', isFetching: false });

    await waitFor(() => expect(throughIds).toEqual(['n-1']));
    await waitFor(() => expect(queryClient.isMutating()).toBe(0));

    changePageVisibility('hidden');
    rerender(<Probe newestId="n-2" isFetching={false} />);
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
    expect(throughIds).toEqual(['n-1']);

    changePageVisibility('visible');
    await waitFor(() => expect(throughIds).toEqual(['n-1', 'n-2']));
  });

  it('알림이 하나도 없으면 보내지 않는다', async () => {
    const { throughIds } = recordSeenRequests();

    renderProbe({ newestId: undefined, isFetching: false });
    await act(async () => {});

    expect(throughIds).toEqual([]);
  });
});
