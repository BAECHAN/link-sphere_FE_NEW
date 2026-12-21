import type { Page } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockComments } from './mocks/comment.mock';
import { mockInbox } from './mocks/notification.mock';
import { mockPostDetail, mockPosts, mockRecordPostView } from './mocks/post.mock';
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
});
