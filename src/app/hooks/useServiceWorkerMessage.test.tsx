import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { notificationKeys } from '@/entities/notification/api/notification.keys';
import { act, createTestQueryClient, renderHookWithDataRouter } from '@/test/utils';
import { useNotifiedCommentsStore } from '@/shared/store/notifiedComments.store';
import { useServiceWorkerMessage } from '@/app/hooks/useServiceWorkerMessage';

/** jsdom에는 서비스 워커가 없다. 메시지를 주고받는 부분만 EventTarget으로 대신한다 */
function sendFromWorker(container: EventTarget, data: unknown) {
  return act(async () => {
    container.dispatchEvent(new MessageEvent('message', { data }));
  });
}

describe('useServiceWorkerMessage', () => {
  let container: EventTarget;

  beforeEach(() => {
    container = new EventTarget();
    useNotifiedCommentsStore.setState({ commentIdsByPost: {} });
    vi.stubGlobal('navigator', Object.create(navigator, { serviceWorker: { value: container } }));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('알림을 눌렀다는 메시지가 오면 그 댓글로 간다', async () => {
    const { router } = renderHookWithDataRouter(() => useServiceWorkerMessage());

    await sendFromWorker(container, {
      type: 'NOTIFICATION_CLICK',
      postId: 'p1',
      commentId: 'c1',
    });

    expect(router.state.location).toMatchObject({ pathname: '/post/p1', hash: '#comment-c1' });
  });

  it('뒤에 있는 동안 알림이 왔다는 메시지가 오면 이동하지 않고 기억만 한다', async () => {
    const { router } = renderHookWithDataRouter(() => useServiceWorkerMessage());

    await sendFromWorker(container, {
      type: 'NOTIFICATION_RECEIVED',
      postId: 'p1',
      commentId: 'c1',
    });

    expect(useNotifiedCommentsStore.getState().commentIdsByPost).toEqual({ p1: ['c1'] });
    expect(router.state.location.pathname).toBe('/');
  });

  it('뒤에 있는 동안 알림이 오면 종의 숫자와 알림 목록을 다시 받게 한다', async () => {
    const queryClient = createTestQueryClient({ gcTime: Infinity });

    queryClient.setQueryData(notificationKeys.summary, { unseenCount: 0, unread: [] });
    queryClient.setQueryData(notificationKeys.list, { pages: [], pageParams: [] });
    renderHookWithDataRouter(() => useServiceWorkerMessage(), { wrapperOptions: { queryClient } });

    await sendFromWorker(container, {
      type: 'NOTIFICATION_RECEIVED',
      postId: 'p1',
      commentId: 'c1',
    });

    expect(queryClient.getQueryState(notificationKeys.summary)?.isInvalidated).toBe(true);
    expect(queryClient.getQueryState(notificationKeys.list)?.isInvalidated).toBe(true);
  });

  // Firebase SDK도 같은 통로로 메시지를 보낸다(@firebase/messaging index.sw의 sendMessagePayloadInternalToWindows)
  it.each([
    ['Firebase SDK의 메시지', { isFirebaseMessaging: true, data: { postId: 'p1' } }],
    ['글이 없는 메시지', { type: 'NOTIFICATION_CLICK' }],
    ['댓글이 없는 알림 도착 메시지', { type: 'NOTIFICATION_RECEIVED', postId: 'p1' }],
    ['객체가 아닌 메시지', 'NOTIFICATION_CLICK'],
    ['빈 메시지', null],
  ])('%s는 무시한다', async (_label, data) => {
    const { router } = renderHookWithDataRouter(() => useServiceWorkerMessage());

    await sendFromWorker(container, data);

    expect(router.state.location.pathname).toBe('/');
    expect(useNotifiedCommentsStore.getState().commentIdsByPost).toEqual({});
  });

  it('화면이 사라지면 더 듣지 않는다', async () => {
    const { router, unmount } = renderHookWithDataRouter(() => useServiceWorkerMessage());

    unmount();
    await sendFromWorker(container, { type: 'NOTIFICATION_CLICK', postId: 'p1' });

    expect(router.state.location.pathname).toBe('/');
  });
});
