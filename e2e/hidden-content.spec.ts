import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockAppeals, mockHiddenPost } from './mocks/appeal.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockComments } from './mocks/comment.mock';
import { ENDPOINTS } from './mocks/endpoints';
import { mockRecordPostView } from './mocks/post.mock';
import { isApiPath } from './mocks/route-match';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { TEXTS } from '@/shared/config/texts';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';

const MESSAGE = '써 보고 좋아서 올렸어요.';

test.describe('운영자가 숨긴 내 글', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await mockComments(page, []);
    await mockRecordPostView(page);
    await mockHiddenPost(page);
  });

  test('목록의 띠를 눌러 글로 가고, 다시 봐 달라고 하면 새로고침해도 보냈다고 보인다', async ({
    page,
  }) => {
    const sent = await mockAppeals(page);

    await page.goto('/post');

    // 카드를 덮은 제목 링크가 눌린다 - 글자에 click()을 부르면 다른 요소에 가렸다며 기다리기만 한다
    const band = await page.getByText(TEXTS.hiddenContent.onlyMe).boundingBox();

    await page.mouse.click(band!.x + band!.width / 2, band!.y + band!.height / 2);
    await expect(page).toHaveURL(new RegExp(`/post/${mockPost.id}$`));

    await page.getByRole('button', { name: TEXTS.appeal.open }).click();

    const dialog = page.getByRole('dialog', { name: TEXTS.appeal.title });

    await expect(dialog.getByRole('textbox')).toBeFocused();
    await dialog.getByRole('textbox').fill(MESSAGE);
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
    await dialog.getByRole('button', { name: TEXTS.appeal.submit }).click();

    await expect(dialog).toBeHidden();
    // 문장마다 요소가 나뉜다(SentenceText)
    await expect(page.locator(`[data-hidden-notice="${mockPost.id}"]`)).toContainText(
      TEXTS.appeal.sent
    );
    await expect(page.getByRole('button', { name: TEXTS.appeal.open })).toHaveCount(0);
    expect(sent).toEqual([{ targetType: 'POST', targetId: mockPost.id, message: MESSAGE }]);

    await page.reload();
    await expect(page.locator(`[data-hidden-notice="${mockPost.id}"]`)).toContainText(
      TEXTS.appeal.sent
    );
  });

  test('상태를 받지 못해도 이유는 보이고 실패 안내가 뜨지 않는다', async ({ page }) => {
    let requestCount = 0;

    await page.route(
      (url) => isApiPath(url, ENDPOINTS.appeal),
      (route) => {
        requestCount += 1;

        return route.fulfill({ status: 400, json: { status: 400, message: 'injected' } });
      }
    );
    await page.goto(`/post/${mockPost.id}`);

    await expect(page.getByText(TEXTS.hiddenContent.title)).toBeVisible();
    await expect.poll(() => requestCount).toBeGreaterThan(0);
    await expect(page.getByRole('button', { name: TEXTS.appeal.open })).toHaveCount(0);
    await expect(page.locator('[data-sonner-toast]')).toHaveCount(0);
  });
});
