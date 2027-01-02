import type { Page } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockPosts } from './mocks/post.mock';
import { STORAGE_KEYS } from '@/shared/config/storage-keys';
import { TEXTS } from '@/shared/config/texts';

// 목록에 스크롤이 생기는 개수(6개부터)보다 넉넉한, 저장할 수 있는 최대 개수
const RECENT_SEARCHES = Array.from({ length: 10 }, (_, index) => `query ${index}`);

const searchInput = (page: Page) => page.locator('#header-search-input');
const recentList = (page: Page) => page.getByRole('grid', { name: TEXTS.recentSearch.title });

/**
 * Chrome은 안에 키보드로 갈 수 있는 요소가 없는 스크롤 상자에 Tab 초점을 준다. 최근 검색어 목록이 여기 걸리면 초점을 받는
 * 순간 목록이 닫혀 초점이 사라진다(docs/SEARCH.md §10). jsdom은 레이아웃과 Tab 이동을 계산하지 않아 브라우저로 본다.
 */
test.describe('헤더 검색 - 최근 검색어가 많아 목록에 스크롤이 있을 때', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await mockPosts(page);
    await page.addInitScript(
      ([key, value]) => window.localStorage.setItem(key!, value!),
      [STORAGE_KEYS.SEARCH.RECENT, JSON.stringify(RECENT_SEARCHES)]
    );
    await page.goto('/post');
    await searchInput(page).click();
    await expect(recentList(page)).toBeVisible();
    // 마지막 검색어가 가려져 있어야 스크롤이 생긴 상태다 - 아니면 아래 테스트가 아무것도 보지 않는다
    await expect(
      recentList(page).getByRole('button', { name: RECENT_SEARCHES.at(-1) })
    ).not.toBeInViewport();
  });

  test('검색창에서 Tab을 한 번 누르면 바로 다음 버튼으로 간다', async ({ page }) => {
    await page.keyboard.press('Tab');

    await expect(page.getByRole('button', { name: TEXTS.nav.switchToDark })).toBeFocused();
    await expect(recentList(page)).toBeHidden();
  });

  test('화살표로 마지막 검색어까지 내려가면 목록이 따라 스크롤되고 초점은 검색창에 남는다', async ({
    page,
  }) => {
    for (let step = 0; step < RECENT_SEARCHES.length; step += 1) {
      await page.keyboard.press('ArrowDown');
    }

    await expect(
      recentList(page).getByRole('button', { name: RECENT_SEARCHES.at(-1) })
    ).toBeInViewport();
    await expect(searchInput(page)).toBeFocused();
  });
});
