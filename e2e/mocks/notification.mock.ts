import type { Page } from '@playwright/test';
import type { InboxNotification } from '@/entities/notification/model/notification.dto';
import { ENDPOINTS } from './endpoints';
import { isApiPath } from './route-match';
import { wrapResponse } from './wrap-response';

interface MockInboxOptions {
  /** 처음부터 온 알림. 최신순으로 적는다 */
  notifications: InboxNotification[];
  /** 그중 확인하지 않은 수. 종의 숫자다 */
  unseenCount: number;
  /** 한 쪽에 담는 수 */
  pageSize?: number;
}

/**
 * 알림함 API 4개를 서버처럼 기억하며 답한다 - 확인·읽음 요청이 뒤의 목록과 숫자에 남는다. 돌려받은 함수로 보낸 요청을
 * 보거나, 화면이 열린 뒤 새 알림이 온 상황을 만든다.
 */
export async function mockInbox(page: Page, options: MockInboxOptions) {
  const { pageSize = 10 } = options;
  let { notifications, unseenCount } = options;
  const readRequests: string[][] = [];

  await page.route(
    (url) => isApiPath(url, ENDPOINTS.notification.base),
    (route) => {
      const start = Number(new URL(route.request().url()).searchParams.get('cursor') ?? 0);
      const end = start + pageSize;

      return route.fulfill({
        json: wrapResponse({
          content: notifications.slice(start, end),
          nextCursor: end < notifications.length ? String(end) : null,
        }),
      });
    }
  );
  await page.route(
    (url) => isApiPath(url, ENDPOINTS.notification.summary),
    (route) =>
      route.fulfill({
        json: wrapResponse({
          unseenCount,
          unread: notifications
            .filter(({ isRead }) => !isRead)
            .map(({ id, postId, commentId }) => ({ id, postId, commentId })),
        }),
      })
  );
  await page.route(
    (url) => isApiPath(url, ENDPOINTS.notification.seen),
    (route) => {
      unseenCount = 0;

      return route.fulfill({ json: wrapResponse(null) });
    }
  );
  await page.route(
    (url) => isApiPath(url, ENDPOINTS.notification.read),
    (route) => {
      const { ids } = route.request().postDataJSON() as { ids: string[] };

      readRequests.push(ids);
      notifications = notifications.map((notification) =>
        ids.includes(notification.id) ? { ...notification, isRead: true } : notification
      );

      return route.fulfill({ json: wrapResponse(null) });
    }
  );

  return {
    readRequests,
    receive: (notification: InboxNotification) => {
      notifications = [notification, ...notifications];
      unseenCount += 1;
    },
  };
}
