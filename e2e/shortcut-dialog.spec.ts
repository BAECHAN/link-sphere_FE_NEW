import { devices, test as guestTest, type Page } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockComments } from './mocks/comment.mock';
import { mockPostDetail, mockPosts, mockRecordPostView } from './mocks/post.mock';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { TEXTS } from '@/shared/config/texts';

/**
 * 단축키 도움말 창이 쓰던 글·다른 창과 부딪히지 않는지 본다(docs/FE-ARCHITECTURE.md §32). 목록의 내용과 한글 조합은
 * ShortcutDialog.test.tsx가, 뒤로가기로 닫히는지는 back-closable-overlay.cases.ts가 본다.
 */
const PLATFORMS = [
  {
    os: 'Mac',
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36',
    shortcut: 'Meta+/',
  },
  {
    os: 'Windows',
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36',
    shortcut: 'Control+/',
  },
];

const shortcutDialog = (page: Page) =>
  page.getByRole('dialog', { name: TEXTS.shortcuts.dialogTitle });
const menuItem = (page: Page) =>
  page.getByRole('menuitem', { name: TEXTS.shortcuts.dialogTitle, exact: true });

async function goToFeed(page: Page) {
  await installCatchAll(page);
  await mockCategoryOptions(page);
  await mockPosts(page);
  await page.goto('/post');
  await expect(page.getByRole('link', { name: mockPost.title })).toBeVisible();
}

for (const { os, userAgent, shortcut } of PLATFORMS) {
  test.describe(`단축키 도움말 창 - ${os}, 로그인`, () => {
    test.use({ userAgent });

    test.beforeEach(async ({ page }) => {
      await installCatchAll(page);
      await mockAuthRefresh(page);
      await mockAccountQuery(page);
      await mockCategoryOptions(page);
      await mockPosts(page);
      await mockPostDetail(page);
      await mockRecordPostView(page);
      await mockComments(page, []);
    });

    test('댓글을 쓰다 열고 닫으면 쓰던 글과 커서가 그대로다', async ({ page }) => {
      await page.goto(`/post/${mockPost.id}`);

      const comment = page.getByPlaceholder(TEXTS.comment.form.commentPlaceholder);

      await comment.click();
      await comment.pressSequentially('쓰던 댓글');
      await page.keyboard.press(shortcut);
      await expect(shortcutDialog(page)).toBeVisible();

      await page.keyboard.press(shortcut);
      await expect(shortcutDialog(page)).toHaveCount(0);
      await expect(comment).toBeFocused();

      await page.keyboard.type(' 이어서');
      await expect(comment).toHaveValue('쓰던 댓글 이어서');
      await expect(page).toHaveURL(new RegExp(`/post/${mockPost.id}$`));
    });

    test('프로필 메뉴에서 열고 Esc로 닫는다', async ({ page }) => {
      await page.goto('/post');
      await page.getByRole('button', { name: TEXTS.ariaLabels.accountMenu, exact: true }).click();
      await menuItem(page).click();
      await expect(shortcutDialog(page)).toBeVisible();

      await page.keyboard.press('Escape');
      await expect(shortcutDialog(page)).toHaveCount(0);
      await expect(page).toHaveURL(/\/post$/);
    });
  });

  guestTest.describe(`단축키 도움말 창 - ${os}, 비로그인`, () => {
    guestTest.use({ userAgent });

    guestTest('⋮ 메뉴가 열려 있으면 무시하고, 메뉴에서 누르면 열린다', async ({ page }) => {
      await goToFeed(page);
      await page.getByRole('button', { name: TEXTS.ariaLabels.moreMenu }).click();
      await expect(menuItem(page)).toBeVisible();

      await page.keyboard.press(shortcut);
      await expect(menuItem(page)).toBeVisible();
      await expect(shortcutDialog(page)).toHaveCount(0);

      await menuItem(page).click();
      await expect(shortcutDialog(page)).toBeVisible();
    });

    guestTest('로그인 창이 열려 있으면 무시하고 쓰던 이메일이 남는다', async ({ page }) => {
      await goToFeed(page);
      await page.getByRole('button', { name: TEXTS.nav.logIn }).click();

      const email = page.getByRole('dialog').getByLabel(`${TEXTS.labels.email}*`, { exact: true });

      await email.pressSequentially('test@');
      await page.keyboard.press(shortcut);
      await page.keyboard.type('example.com');

      await expect(shortcutDialog(page)).toHaveCount(0);
      await expect(email).toHaveValue('test@example.com');
    });

    guestTest('창의 코드를 받기 전에 눌러도 받는 대로 열린다', async ({ page }) => {
      let release = () => {};
      const isReleased = new Promise<void>((resolve) => {
        release = resolve;
      });

      await page.route(/\/ShortcutDialog(-[^/]*)?\.(tsx|js)/, async (route) => {
        await isReleased;
        await route.continue();
      });
      await goToFeed(page);

      await page.keyboard.press(shortcut);
      await page.waitForTimeout(300);
      await expect(shortcutDialog(page)).toHaveCount(0);

      release();
      await expect(shortcutDialog(page)).toBeVisible();
    });
  });
}

guestTest.describe('단축키 도움말 창 - 터치 기기', () => {
  const { viewport, userAgent, hasTouch, isMobile } =
    devices['Galaxy Tab S9'] ?? devices['Pixel 5'];

  guestTest.use({ viewport, userAgent, hasTouch, isMobile });

  guestTest('메뉴 항목을 숨기고, 연결한 키보드의 단축키로는 열린다', async ({ page }) => {
    await goToFeed(page);
    await page.getByRole('button', { name: TEXTS.ariaLabels.moreMenu }).click();
    await expect(page.getByRole('menuitem', { name: TEXTS.guidelines.pageTitle })).toBeVisible();
    await expect(menuItem(page)).toHaveCount(0);

    await page.keyboard.press('Escape');
    await expect(page.getByRole('menu')).toHaveCount(0);
    await page.keyboard.press('Control+/');
    await expect(shortcutDialog(page)).toBeVisible();
  });
});
