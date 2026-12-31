import { test, expect } from '@playwright/test';
import { test as memberTest } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAccountQuery } from './mocks/account.mock';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockBookmarkFolderPosts, mockBookmarkFolders } from './mocks/bookmark-folder.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockPosts } from './mocks/post.mock';
import { TEXTS } from '@/shared/config/texts';

// 데스크톱의 다른 길은 overlay-stacking.spec.ts. 폰에서만 검색창이 열린 채 하단 탭을 누를 수 있다
test('폰 검색창이 열린 채 하단 탭으로 로그인 창을 열었다 닫으면, 검색창이 다시 나오지 않는다', async ({
  page,
}) => {
  await installCatchAll(page);
  await mockCategoryOptions(page);
  await mockPosts(page);
  await page.goto('/post');

  const searchInput = page.locator('#mobile-search-input');
  const loginDialog = page.getByRole('dialog', { name: TEXTS.auth.guard.title });

  await page.getByRole('button', { name: TEXTS.nav.openSearch }).click();
  await expect(searchInput).toBeVisible();

  await page.locator('nav.fixed.bottom-0').getByRole('link', { name: TEXTS.nav.bookmark }).click();
  await expect(loginDialog).toBeVisible();

  await page.goBack();
  await expect(loginDialog).toBeHidden();
  await page.waitForTimeout(300);
  await expect(searchInput).toBeHidden();
  await expect(page).toHaveURL(/\/post$/);
});

memberTest(
  '폰 검색창이 열린 채 하단 탭으로 북마크에 갔다 뒤로 와도, 검색창이 다시 나오지 않는다',
  async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await mockPosts(page);
    await mockBookmarkFolders(page);
    await mockBookmarkFolderPosts(page);
    await page.goto('/post');

    const searchInput = page.locator('#mobile-search-input');

    await page.getByRole('button', { name: TEXTS.nav.openSearch }).click();
    await expect(searchInput).toBeVisible();
    await page
      .locator('nav.fixed.bottom-0')
      .getByRole('link', { name: TEXTS.nav.bookmark })
      .click();
    await expect(page).toHaveURL(/\/bookmark$/);

    await page.goBack();
    await expect(page).toHaveURL(/\/post$/);
    await page.waitForTimeout(300);
    await expect(searchInput).toBeHidden();
  }
);
