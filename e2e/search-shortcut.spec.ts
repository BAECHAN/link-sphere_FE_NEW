import { test as guestTest, type Page } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockComments } from './mocks/comment.mock';
import { mockInbox } from './mocks/notification.mock';
import { mockPostDetail, mockPosts, mockRecordPostView } from './mocks/post.mock';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { TEXTS } from '@/shared/config/texts';

/**
 * 헤더 검색 단축키(⌘K / Ctrl+K)가 실제 화면의 다른 입력 칸·대화창과 부딪히지 않는지 본다(docs/SEARCH.md §5).
 * 한글 조합은 Playwright로 만들 수 없어 단위 테스트(NavbarSearch.test.tsx)가 이벤트 순서로 본다.
 */
const PLATFORMS = [
  {
    os: 'Mac',
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36',
    shortcut: 'Meta+k',
  },
  {
    os: 'Windows',
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36',
    shortcut: 'Control+k',
  },
];

const searchInput = (page: Page) => page.locator('#header-search-input');

for (const { os, userAgent, shortcut } of PLATFORMS) {
  test.describe(`검색 단축키 - ${os}, 로그인`, () => {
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
      await mockInbox(page, { notifications: [], unseenCount: 0 });
    });

    test('댓글을 쓰다 누르면 검색창으로 가고 쓰던 댓글은 남는다', async ({ page }) => {
      await page.goto(`/post/${mockPost.id}`);

      const comment = page.getByPlaceholder(TEXTS.comment.form.commentPlaceholder);

      await comment.click();
      await comment.pressSequentially('쓰던 댓글');
      await page.keyboard.press(shortcut);

      await expect(searchInput(page)).toBeFocused();
      await expect(comment).toHaveValue('쓰던 댓글');
    });

    test('알림 목록이 열려 있을 때 누르면 목록이 닫히고 검색창으로 간다', async ({ page }) => {
      await page.goto('/post');
      await page
        .getByRole('button', { name: TEXTS.ariaLabels.notificationBell, exact: true })
        .click();

      const inbox = page.getByRole('dialog', { name: TEXTS.notification.pageTitle });

      await expect(inbox).toBeVisible();
      await page.keyboard.press(shortcut);

      await expect(inbox).toHaveCount(0);
      await expect(searchInput(page)).toBeFocused();
    });
  });

  guestTest.describe(`검색 단축키 - ${os}, 비로그인`, () => {
    guestTest.use({ userAgent });

    guestTest.beforeEach(async ({ page }) => {
      await installCatchAll(page);
      await mockCategoryOptions(page);
      await mockPosts(page);
      await page.goto('/post');
      await expect(page.getByRole('link', { name: mockPost.title })).toBeVisible();
    });

    guestTest('글자 키 "/"로는 가지 않고 조합 키로만 간다', async ({ page }) => {
      await page.keyboard.press('/');
      await expect(searchInput(page)).not.toBeFocused();

      await page.keyboard.press(shortcut);
      await expect(searchInput(page)).toBeFocused();
    });

    guestTest(
      '⋮ 메뉴가 열려 있을 때 누르면 메뉴가 열린 채 아무 일도 하지 않는다',
      async ({ page }) => {
        await page.getByRole('button', { name: TEXTS.ariaLabels.moreMenu }).click();

        const menu = page.getByRole('menu');

        await expect(menu).toBeVisible();
        await page.keyboard.press(shortcut);

        await expect(searchInput(page)).not.toBeFocused();
        await expect(menu).toBeVisible();
      }
    );

    guestTest('로그인 창에서 누르고 이어 쳐도 쓰던 이메일이 남는다', async ({ page }) => {
      await page.getByRole('button', { name: TEXTS.nav.logIn }).click();

      const email = page.getByRole('dialog').getByLabel(`${TEXTS.labels.email}*`, { exact: true });

      await email.click();
      await email.pressSequentially('test@');
      await page.keyboard.press(shortcut);
      await page.keyboard.type('example.com');

      await expect(email).toBeFocused();
      await expect(email).toHaveValue('test@example.com');
    });
  });
}
