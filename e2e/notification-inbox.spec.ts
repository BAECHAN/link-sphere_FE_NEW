import type { Page } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockComments } from './mocks/comment.mock';
import { ENDPOINTS } from './mocks/endpoints';
import { mockInbox } from './mocks/notification.mock';
import { mockPostDetail, mockPosts, mockRecordPostView } from './mocks/post.mock';
import { isApiPath } from './mocks/route-match';
import { mockComment } from '@/mocks/fixtures/comment.fixtures';
import { mockNotification } from '@/mocks/fixtures/notification.fixtures';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { TEXTS } from '@/shared/config/texts';

const COMMENTS = Array.from({ length: 12 }, (_, index) => ({
  ...mockComment,
  id: `e2e-comment-${index}`,
  content: `Listed comment ${index}`,
}));
const NOTIFICATIONS = COMMENTS.map(({ id, content }, index) => ({
  ...mockNotification,
  id: `e2e-notification-${index}`,
  commentId: id,
  content,
  // 최근 두 건만 읽지 않았다
  isRead: index >= 2,
}));
const INBOX_HEIGHT = 400;
const NEW_COMMENT = { ...mockComment, id: 'e2e-new-comment', content: 'Newly arrived comment' };

const bell = (page: Page, count?: number) =>
  page.getByRole('button', {
    name: count
      ? TEXTS.ariaLabels.notificationBellWithCount(String(count))
      : TEXTS.ariaLabels.notificationBell,
    exact: true,
  });
const inbox = (page: Page) => page.getByRole('dialog', { name: TEXTS.notification.pageTitle });
const unreadRows = (page: Page) =>
  page.getByRole('listitem').filter({ hasText: TEXTS.notification.unread });
// 열리는 동안 창이 95%에서 커지므로(zoom-in-95) 배율이 섞이지 않는 배치 높이로 잰다
const inboxHeight = (page: Page) =>
  inbox(page).evaluate((element) => (element as HTMLElement).offsetHeight);

/** 알림 목록 응답을 붙잡아 둔다. mockInbox 다음에 부르고, 돌려받은 함수로 놓는다 */
async function holdNotificationList(page: Page) {
  let release = () => {};
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });

  await page.route(
    (url) => isApiPath(url, ENDPOINTS.notification.base),
    async (route) => {
      await released;
      await route.fallback();
    }
  );

  return release;
}

test.describe('알림함 - 넓은 화면', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await mockPosts(page);
    await mockPostDetail(page);
    await mockRecordPostView(page);
    await mockComments(page, COMMENTS);
  });

  test('열면 숫자만 사라지고, 알림을 누르면 그 댓글로 가며 화면에 나온 댓글의 점이 사라진다', async ({
    page,
  }) => {
    await mockInbox(page, { notifications: NOTIFICATIONS, unseenCount: 2 });
    await page.goto('/post');

    await bell(page, 2).click();
    await expect(inbox(page).getByRole('listitem')).toHaveCount(10);
    await expect(unreadRows(page)).toHaveCount(2);
    await expect(bell(page)).toBeVisible();

    await inbox(page).getByRole('link', { name: 'Listed comment 1' }).first().click();

    await expect(inbox(page)).toHaveCount(0);
    await expect(page).toHaveURL(`/post/${mockPost.id}#comment-e2e-comment-1`);
    await expect(page.locator('#comment-e2e-comment-1')).toBeInViewport();

    await bell(page).click();
    await expect(inbox(page).getByRole('listitem')).toHaveCount(10);
    await expect(unreadRows(page)).toHaveCount(0);
  });

  test('알림을 누르지 않고 글을 열어도 점이 사라지고, 아직 화면에 없는 새 댓글의 알림은 남는다', async ({
    page,
  }) => {
    const server = await mockInbox(page, { notifications: NOTIFICATIONS, unseenCount: 0 });

    await page.goto(`/post/${mockPost.id}`);
    await expect(page.getByText('Listed comment 0', { exact: true })).toBeVisible();
    await expect
      .poll(() => server.readRequests)
      .toEqual([['e2e-notification-0', 'e2e-notification-1']]);

    // 새 댓글이 달렸다는 알림이 온다. 댓글 목록에는 아직 없다
    server.receive({
      ...mockNotification,
      id: 'e2e-new',
      commentId: NEW_COMMENT.id,
      content: NEW_COMMENT.content,
    });
    await mockComments(page, [NEW_COMMENT, ...COMMENTS]);
    await page.evaluate(
      (data) => {
        navigator.serviceWorker.dispatchEvent(new MessageEvent('message', { data }));
      },
      { type: 'NOTIFICATION_RECEIVED', postId: mockPost.id, commentId: NEW_COMMENT.id }
    );

    await expect(bell(page, 1)).toBeVisible();
    await bell(page, 1).click();
    await expect(unreadRows(page)).toHaveCount(1);
    expect(server.readRequests).toHaveLength(1);
    await page.keyboard.press('Escape');

    await page.getByRole('button', { name: TEXTS.comment.list.showNew(1) }).click();
    await expect.poll(() => server.readRequests.at(-1)).toEqual(['e2e-new']);
  });

  test('키보드로 열고 알림을 옮겨 다니다 Esc로 닫으면 초점이 종으로 돌아온다', async ({ page }) => {
    await mockInbox(page, { notifications: NOTIFICATIONS.slice(0, 2), unseenCount: 0 });
    await page.goto('/post');

    await bell(page).focus();
    await page.keyboard.press('Enter');
    const rows = inbox(page).getByRole('listitem').getByRole('link');

    await expect(rows).toHaveCount(2);
    await rows.first().focus();
    await page.keyboard.press('Tab');
    await expect(rows.nth(1)).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: TEXTS.notification.viewAll })).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(inbox(page)).toHaveCount(0);
    await expect(bell(page)).toBeFocused();
  });

  test('전체 보기는 알림 화면으로 가고 스크롤하면 이전 알림까지 받는다', async ({ page }) => {
    await mockInbox(page, { notifications: NOTIFICATIONS, unseenCount: 0 });
    await page.goto('/post');

    await bell(page).click();
    await page.getByRole('link', { name: TEXTS.notification.viewAll }).click();

    await expect(page).toHaveURL('/notifications');
    await expect(inbox(page)).toHaveCount(0);
    await expect(
      page.getByRole('heading', { level: 1, name: TEXTS.notification.pageTitle })
    ).toBeVisible();
    await expect(page.getByText('Listed comment 11', { exact: true })).toBeAttached();
    // Playwright의 Chromium은 푸시를 지원하므로 안내가 없다
    await expect(page.getByText(TEXTS.notification.pushUnsupported)).toHaveCount(0);
  });

  for (const count of [0, 3, 10]) {
    test(`알림이 ${count}건이어도 창은 열린 순간부터 목록이 나올 때까지 같은 높이다`, async ({
      page,
    }) => {
      await mockInbox(page, { notifications: NOTIFICATIONS.slice(0, count), unseenCount: 0 });
      const releaseList = await holdNotificationList(page);

      await page.goto('/post');
      await bell(page).click();
      await expect(inbox(page)).toBeVisible();
      expect(await inboxHeight(page)).toBe(INBOX_HEIGHT);

      await expect(inbox(page).locator('.animate-pulse').first()).toBeVisible();
      expect(await inboxHeight(page)).toBe(INBOX_HEIGHT);

      releaseList();
      await expect(inbox(page).locator('.animate-pulse')).toHaveCount(0);
      await expect(inbox(page).getByRole('listitem')).toHaveCount(count);
      expect(await inboxHeight(page)).toBe(INBOX_HEIGHT);
    });
  }

  test('화면이 창보다 낮으면 창이 줄어 전체 보기까지 화면 안에 보인다', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 360 });
    await mockInbox(page, { notifications: NOTIFICATIONS, unseenCount: 0 });
    await page.goto('/post');

    await bell(page).click();
    await expect(inbox(page).getByRole('listitem')).toHaveCount(10);
    await expect(inbox(page)).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole('link', { name: TEXTS.notification.viewAll })).toBeInViewport({
      ratio: 1,
    });
  });

  test('종에 마우스를 올리면 누르기 전에 목록을 한 번 받고, 숫자는 열어야 사라진다', async ({
    page,
  }) => {
    const requests: string[] = [];

    page.on('request', (request) => {
      const url = new URL(request.url());

      if (isApiPath(url, ENDPOINTS.notification.base)) {
        requests.push('list');
      }

      if (isApiPath(url, ENDPOINTS.notification.seen)) {
        requests.push('seen');
      }
    });
    await mockInbox(page, { notifications: NOTIFICATIONS, unseenCount: 2 });
    await page.goto('/post');

    const listResponse = page.waitForResponse((response) =>
      isApiPath(new URL(response.url()), ENDPOINTS.notification.base)
    );

    await bell(page, 2).hover();
    await listResponse;
    await expect(bell(page, 2)).toBeVisible();
    expect(requests).toEqual(['list']);

    await bell(page, 2).click();
    await expect(inbox(page).getByRole('listitem')).toHaveCount(10);
    await expect(bell(page)).toBeVisible();
    expect(requests).toContain('seen');
  });
});
