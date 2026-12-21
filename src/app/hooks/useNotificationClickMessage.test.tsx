import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHookWithDataRouter } from '@/test/utils';
import { useNotificationClickMessage } from '@/app/hooks/useNotificationClickMessage';

/** jsdom에는 서비스 워커가 없다. 메시지를 주고받는 부분만 EventTarget으로 대신한다 */
function sendFromWorker(container: EventTarget, data: unknown) {
  return act(async () => {
    container.dispatchEvent(new MessageEvent('message', { data }));
  });
}

describe('useNotificationClickMessage', () => {
  let container: EventTarget;

  beforeEach(() => {
    container = new EventTarget();
    vi.stubGlobal('navigator', Object.create(navigator, { serviceWorker: { value: container } }));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('알림을 눌렀다는 메시지가 오면 그 댓글로 간다', async () => {
    const { router } = renderHookWithDataRouter(() => useNotificationClickMessage());

    await sendFromWorker(container, {
      type: 'NOTIFICATION_CLICK',
      postId: 'p1',
      commentId: 'c1',
    });

    expect(router.state.location).toMatchObject({ pathname: '/post/p1', hash: '#comment-c1' });
  });

  // Firebase SDK도 같은 통로로 메시지를 보낸다(@firebase/messaging index.sw의 sendMessagePayloadInternalToWindows)
  it.each([
    ['Firebase SDK의 메시지', { isFirebaseMessaging: true, data: { postId: 'p1' } }],
    ['글이 없는 메시지', { type: 'NOTIFICATION_CLICK' }],
    ['객체가 아닌 메시지', 'NOTIFICATION_CLICK'],
    ['빈 메시지', null],
  ])('%s는 무시한다', async (_label, data) => {
    const { router } = renderHookWithDataRouter(() => useNotificationClickMessage());

    await sendFromWorker(container, data);

    expect(router.state.location.pathname).toBe('/');
  });

  it('화면이 사라지면 더 듣지 않는다', async () => {
    const { router, unmount } = renderHookWithDataRouter(() => useNotificationClickMessage());

    unmount();
    await sendFromWorker(container, { type: 'NOTIFICATION_CLICK', postId: 'p1' });

    expect(router.state.location.pathname).toBe('/');
  });
});
