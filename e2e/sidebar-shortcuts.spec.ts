import type { Page } from '@playwright/test';
import { test, expect } from '@playwright/test';
import { test as loggedInTest } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockBookmarkFolders, mockBookmarkFolderPosts } from './mocks/bookmark-folder.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockInbox } from './mocks/notification.mock';
import { mockPosts } from './mocks/post.mock';
import { mockNotification } from '@/mocks/fixtures/notification.fixtures';
import { TEXTS } from '@/shared/config/texts';

// 언제 뜨고 꺼지는지의 세부는 useShortcutHint.test.tsx와 useShortcut.test.tsx가 본다. 여기서는 jsdom이 못 보는 배치와 실제 창·라우터를 거치는
// 이동만 본다. PlatformUtil은 userAgent로 Mac을 가르므로 두 운영체제를 userAgent로 흉내 낸다 - 운영체제가 먼저 가져가는 키는
// 이 방법으로 알 수 없다(docs/FE-ARCHITECTURE.md §32)
const PLATFORMS = [
  {
    name: 'Mac',
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
    holdKey: 'Meta',
    companionKey: 'Alt',
    hints: ['⌥1', '⌥2', '⌥3'],
  },
  {
    name: 'Windows',
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
    holdKey: 'Control',
    companionKey: 'Shift',
    hints: ['Shift+1', 'Shift+2', 'Shift+3'],
  },
] as const;

const sideMenu = (page: Page) => page.getByRole('navigation', { name: TEXTS.ariaLabels.sideMenu });
const sidebar = (page: Page) =>
  page.getByRole('complementary', { name: TEXTS.ariaLabels.sidebar }).first();
// 배지는 읽지 않게 숨겨 두어 역할로 찾을 수 없다
const navHints = (page: Page) => sideMenu(page).locator('kbd');
const allHints = (page: Page) => page.locator('aside kbd');
const loginDialog = (page: Page) => page.getByRole('dialog', { name: TEXTS.auth.guard.title });

/** 배지가 뜰 시간(0.4초)이 지나도 뜨지 않는지 본다 */
async function expectNoHintWhileHolding(page: Page, holdKey: string) {
  await page.keyboard.down(holdKey);
  await page.waitForTimeout(700);
  await expect(allHints(page)).toHaveCount(0);
  await page.keyboard.up(holdKey);
}

function readLayout(page: Page) {
  return sidebar(page).evaluate((aside) =>
    [aside, ...Array.from(aside.querySelectorAll('a, button, svg, a > span'))].map((element) => {
      const { x, y, width, height } = element.getBoundingClientRect();

      return { x, y, width, height };
    })
  );
}

for (const platform of PLATFORMS) {
  test.describe(`왼쪽 메뉴 단축키 — ${platform.name}`, () => {
    test.use({ userAgent: platform.userAgent });

    test.beforeEach(async ({ page }) => {
      await installCatchAll(page);
      await mockCategoryOptions(page);
      await mockPosts(page);
      await page.goto('/post');
      await expect(sideMenu(page)).toBeVisible();
    });

    for (const expanded of [true, false]) {
      test(`${expanded ? '펼친' : '접힌'} 메뉴에서 배지가 떠도 메뉴가 밀리지 않고, 배지는 잘리거나 이름을 가리지 않는다`, async ({
        page,
      }) => {
        if (!expanded) {
          await sidebar(page).getByRole('button', { name: TEXTS.nav.collapseMenu }).click();
          await expect(sidebar(page)).toHaveCSS('width', '80px');
        }

        const before = await readLayout(page);

        await page.keyboard.down(platform.holdKey);
        await expect(navHints(page)).toHaveText([...platform.hints]);
        await expect(allHints(page)).toHaveCount(4);
        expect(await readLayout(page)).toEqual(before);

        const problems = await sidebar(page).evaluate((aside) => {
          const bounds = aside.getBoundingClientRect();
          const labels = Array.from(aside.querySelectorAll('a > span')).map((label) => {
            const range = document.createRange();

            range.selectNodeContents(label);

            return range.getBoundingClientRect();
          });

          return Array.from(aside.querySelectorAll('kbd')).flatMap((hint) => {
            const box = hint.getBoundingClientRect();
            const isClipped =
              box.left < bounds.left || box.right > bounds.right || box.top < bounds.top;
            const coversLabel = labels.some(
              (label) =>
                box.left < label.right &&
                box.right > label.left &&
                box.top < label.bottom &&
                box.bottom > label.top
            );

            return isClipped || coversLabel ? [`${hint.textContent}: ${JSON.stringify(box)}`] : [];
          });
        });

        expect(problems).toEqual([]);

        await page.keyboard.up(platform.holdKey);
        await expect(allHints(page)).toHaveCount(0);
      });
    }

    test('비로그인으로 북마크 단축키를 누르면 로그인 창이 뜨고, 그 위에서는 배지와 이동이 꺼진다', async ({
      page,
    }) => {
      await page.keyboard.press(`${platform.holdKey}+${platform.companionKey}+Digit3`);
      await expect(loginDialog(page)).toBeVisible();
      await expect(page).toHaveURL(/\/post$/);

      // 초점이 입력 칸에 있어서 꺼진 것이 아닌지 가르려고 창의 닫기 버튼으로 옮긴다
      await loginDialog(page)
        .getByRole('button', { name: TEXTS.ariaLabels.close, exact: true })
        .focus();
      await expectNoHintWhileHolding(page, platform.holdKey);
      await page.keyboard.press(`${platform.holdKey}+${platform.companionKey}+Digit2`);
      await expect(loginDialog(page)).toBeVisible();
      await expect(page).toHaveURL(/\/post$/);
    });
  });

  loggedInTest.describe(`왼쪽 메뉴 단축키 (로그인) — ${platform.name}`, () => {
    loggedInTest.use({ userAgent: platform.userAgent });

    loggedInTest.beforeEach(async ({ page }) => {
      await installCatchAll(page);
      await mockAuthRefresh(page);
      await mockAccountQuery(page);
      await mockCategoryOptions(page);
      await mockPosts(page);
      await mockBookmarkFolders(page);
      await mockBookmarkFolderPosts(page);
      await mockInbox(page, { notifications: [mockNotification], unseenCount: 0 });
      await page.goto('/post');
      await expect(sideMenu(page)).toBeVisible();
    });

    loggedInTest('배지가 뜬 채로 이어 눌러 북마크로 갔다가 홈으로 돌아온다', async ({ page }) => {
      await page.keyboard.down(platform.holdKey);
      await expect(navHints(page)).toHaveCount(3);
      await page.keyboard.down(platform.companionKey);
      await expect(navHints(page)).toHaveCount(3);
      await page.keyboard.press('Digit3');
      await expect(page).toHaveURL(/\/bookmark$/);
      await expect(allHints(page)).toHaveCount(0);

      await page.keyboard.press('Digit1');
      await expect(page).toHaveURL(/\/post$/);
      await page.keyboard.up(platform.companionKey);
      await page.keyboard.up(platform.holdKey);
    });

    loggedInTest('드롭다운 메뉴가 열려 있으면 배지와 이동이 꺼진다', async ({ page }) => {
      const menu = page.getByRole('menu');

      await page.getByRole('button', { name: TEXTS.ariaLabels.accountMenu, exact: true }).click();
      await expect(menu).toBeVisible();

      await expectNoHintWhileHolding(page, platform.holdKey);
      await page.keyboard.press(`${platform.holdKey}+${platform.companionKey}+Digit3`);
      await expect(menu).toBeVisible();
      await expect(page).toHaveURL(/\/post$/);
    });

    loggedInTest('알림 목록이 열려 있으면 배지와 이동이 꺼진다', async ({ page }) => {
      const inbox = page.getByRole('dialog', { name: TEXTS.notification.pageTitle });

      await page
        .getByRole('button', { name: TEXTS.ariaLabels.notificationBell, exact: true })
        .click();
      await expect(inbox).toBeVisible();

      await expectNoHintWhileHolding(page, platform.holdKey);
      await page.keyboard.press(`${platform.holdKey}+${platform.companionKey}+Digit3`);
      await expect(inbox).toBeVisible();
      await expect(page).toHaveURL(/\/post$/);
    });
  });
}
