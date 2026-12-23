import { test as signedOutTest } from '@playwright/test';
import { test as signedInTest, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockPosts } from './mocks/post.mock';
import { ROUTES_PATHS } from '@/shared/config/route-paths';
import { TEXTS } from '@/shared/config/texts';

const UNSEEN_ITEM_NAME = `${TEXTS.whatsNew.pageTitle} ${TEXTS.whatsNew.unseen}`;

signedOutTest.describe('비회원 상단 바 - 좁은 화면', () => {
  for (const width of [320, 360]) {
    signedOutTest(`${width}px 폰에서 페이지가 가로로 넘치지 않는다`, async ({ page }) => {
      await installCatchAll(page);
      await mockCategoryOptions(page);
      await mockPosts(page);
      await page.setViewportSize({ width, height: 727 });
      await page.goto('/post');
      await expect(page.getByRole('button', { name: TEXTS.ariaLabels.moreMenu })).toBeVisible();

      // innerWidth는 넘친 내용만큼 늘어나 화면 폭과 비교한다(comment-action-row.mobile.spec.ts)
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);

      expect(scrollWidth).toBeLessThanOrEqual(width);
    });
  }
});

signedInTest.describe('새로운 기능 - 회원', () => {
  signedInTest('메뉴에서 화면을 열고 나면 메뉴의 표시가 사라진다', async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await mockPosts(page);
    await page.goto('/post');

    const accountMenu = page.getByRole('button', { name: TEXTS.ariaLabels.accountMenu });

    await accountMenu.click();
    await page.getByRole('menuitem', { name: UNSEEN_ITEM_NAME, exact: true }).click();
    await expect(page).toHaveURL(ROUTES_PATHS.WHATS_NEW);
    await expect(
      page.getByRole('heading', { name: TEXTS.whatsNew.pageTitle, level: 1 })
    ).toBeVisible();

    // 닫히는 움직임이 끝나야 메뉴가 내려가고, 다시 열 때 본 기록을 새로 읽는다
    await expect(page.getByRole('menu')).toHaveCount(0);
    await accountMenu.click();
    await expect(
      page.getByRole('menuitem', { name: TEXTS.whatsNew.pageTitle, exact: true })
    ).toBeVisible();
  });
});
