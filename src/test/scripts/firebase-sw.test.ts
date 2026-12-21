import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const workerCode = readFileSync(join(repoRoot, 'public/firebase-messaging-sw.js'), 'utf8');
const ORIGIN = 'https://linksphere.click';

interface PushPayload {
  notification?: { title?: string; body?: string };
  data?: Record<string, string>;
}

interface ShownNotification {
  title: string;
  options: { body: string; tag: string; data: Record<string, string> };
}

interface ClickEvent {
  notification: { data: Record<string, string>; close: () => void };
  waitUntil: (work: Promise<unknown>) => void;
}

/**
 * 서비스 워커는 export가 없는 평문 JS다. 내용을 읽어 가짜 전역(self·firebase·clients)을 넣고 실행한다
 * (cloudfront-functions.test.ts의 loadHandler와 같은 방식).
 */
function loadWorker() {
  const shown: ShownNotification[] = [];
  const openWindow = vi.fn(async (_url: string) => null);
  let onBackground: (payload: PushPayload) => unknown = () => undefined;
  let onClick: (event: ClickEvent) => void = () => undefined;
  let finishShowing: () => void = () => undefined;

  const self = {
    location: {
      origin: ORIGIN,
      href: `${ORIGIN}/firebase-messaging-sw.js?apiKey=k&authDomain=a&projectId=p&messagingSenderId=m&appId=i`,
    },
    registration: {
      showNotification: (title: string, options: ShownNotification['options']) => {
        shown.push({ title, options });

        return new Promise<void>((resolve) => {
          finishShowing = resolve;
        });
      },
    },
    addEventListener: (type: string, listener: (event: ClickEvent) => void) => {
      if (type === 'notificationclick') {
        onClick = listener;
      }
    },
  };
  const firebase = {
    initializeApp: () => undefined,
    messaging: () => ({
      onBackgroundMessage: (handler: typeof onBackground) => {
        onBackground = handler;
      },
    }),
  };
  const clients = { matchAll: async () => [], openWindow };

  const runWorker = new Function('self', 'firebase', 'clients', 'importScripts', workerCode) as (
    ...globals: unknown[]
  ) => void;

  runWorker(self, firebase, clients, () => undefined);

  return {
    shown,
    openWindow,
    receive: (payload: PushPayload) => onBackground(payload),
    finishShowing: () => finishShowing(),
    click: async (data: Record<string, string>) => {
      const works: Promise<unknown>[] = [];

      onClick({
        notification: { data, close: () => undefined },
        waitUntil: (work) => works.push(work),
      });

      await Promise.all(works);
    },
  };
}

describe('푸시 알림 서비스 워커', () => {
  let worker: ReturnType<typeof loadWorker>;

  beforeEach(() => {
    worker = loadWorker();
  });

  it('data에 담긴 제목과 내용으로 알림을 띄운다', () => {
    worker.receive({
      data: { title: '새로운 댓글', body: '새 댓글이 달렸어요.', postId: 'p1', commentId: 'c1' },
    });

    expect(worker.shown).toHaveLength(1);
    expect(worker.shown[0]).toMatchObject({
      title: '새로운 댓글',
      options: { body: '새 댓글이 달렸어요.' },
    });
  });

  // BE가 제목·내용을 data로 옮기기 전에 보낸 메시지도 읽어야 FE를 먼저 배포할 수 있다
  it('data에 제목과 내용이 없으면 notification의 것을 쓴다', () => {
    worker.receive({
      notification: { title: '새로운 답글', body: '새 답글이 달렸어요.' },
      data: { type: 'REPLY', postId: 'p1', commentId: 'c1' },
    });

    expect(worker.shown[0]).toMatchObject({
      title: '새로운 답글',
      options: { body: '새 답글이 달렸어요.' },
    });
  });

  // 같은 tag의 알림은 앞의 것을 소리 없이 바꾼다
  it('댓글이 다르면 앞 알림을 바꾸지 않고 따로 남긴다', () => {
    worker.receive({ data: { type: 'COMMENT', postId: 'p1', commentId: 'c1' } });
    worker.receive({ data: { type: 'COMMENT', postId: 'p1', commentId: 'c2' } });

    const tags = worker.shown.map(({ options }) => options.tag);

    expect(new Set(tags).size).toBe(2);
  });

  it('같은 댓글의 메시지가 두 번 오면 하나로 남는다', () => {
    worker.receive({ data: { type: 'COMMENT', postId: 'p1', commentId: 'c1' } });
    worker.receive({ data: { type: 'COMMENT', postId: 'p1', commentId: 'c1' } });

    const tags = worker.shown.map(({ options }) => options.tag);

    expect(new Set(tags).size).toBe(1);
  });

  it('알림이 뜰 때까지 워커가 기다리게 한다', async () => {
    let finished = false;
    const handled = Promise.resolve(worker.receive({ data: { commentId: 'c1' } })).then(() => {
      finished = true;
    });

    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(finished).toBe(false);

    worker.finishShowing();
    await handled;
    expect(finished).toBe(true);
  });

  it('띄운 알림을 누르면 그 댓글로 간다', async () => {
    worker.receive({ data: { title: '새로운 댓글', postId: 'p1', commentId: 'c1' } });

    await worker.click(worker.shown[0]?.options.data ?? {});

    expect(worker.openWindow).toHaveBeenCalledWith(`${ORIGIN}/post/p1#comment-c1`);
  });
});
