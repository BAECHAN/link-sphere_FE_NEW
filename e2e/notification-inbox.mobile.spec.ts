import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockInbox } from './mocks/notification.mock';
import { mockPosts } from './mocks/post.mock';
import { mockNotification } from '@/mocks/fixtures/notification.fixtures';
import { TEXTS } from '@/shared/config/texts';

test.describe('알림함 - 좁은 화면', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await mockPosts(page);
    await mockInbox(page, { notifications: [mockNotification], unseenCount: 1 });
  });

  test('종을 누르면 알림 화면으로 가고 숫자가 사라진다. 뒤로가면 보던 화면이다', async ({
    page,
  }) => {
    await page.goto('/post');
    await page.getByRole('link', { name: TEXTS.ariaLabels.notificationBellWithCount('1') }).click();

    await expect(page).toHaveURL('/notifications');
    await expect(page.getByText(mockNotification.content)).toBeVisible();
    await expect(
      page.getByRole('link', { name: TEXTS.ariaLabels.notificationBell, exact: true })
    ).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);

    await page.goBack();
    await expect(page).toHaveURL('/post');
  });

  test('푸시를 띄울 수 없는 브라우저면 이 화면에서 확인하라고 알린다', async ({ page }) => {
    // 네이버 앱 안 브라우저처럼 푸시 기능이 없는 곳을 흉내 낸다
    await page.addInitScript(() => {
      Reflect.deleteProperty(window, 'PushManager');
    });
    await page.goto('/notifications');

    await expect(page.getByText(TEXTS.notification.pushUnsupported)).toBeVisible();
  });
});
