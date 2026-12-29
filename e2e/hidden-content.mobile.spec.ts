import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockAppeals, mockHiddenPost } from './mocks/appeal.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockComments } from './mocks/comment.mock';
import { mockRecordPostView } from './mocks/post.mock';
import { mockCommentAppeal, mockPostAppeal } from '@/mocks/fixtures/appeal.fixtures';
import { mockComment } from '@/mocks/fixtures/comment.fixtures';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { TEXTS } from '@/shared/config/texts';

const TOUCH_TARGET_MIN = 44;

test.describe('모바일 — 운영자가 숨긴 내 글과 댓글', () => {
  test('버튼을 손가락으로 누를 수 있고, 창은 화면 아래에 붙는다', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await mockRecordPostView(page);
    await mockHiddenPost(page);
    await mockComments(page, [{ ...mockComment, isHidden: true, hiddenReason: 'ABUSE' }]);
    await mockAppeals(page, [mockPostAppeal, mockCommentAppeal]);
    await page.goto(`/post/${mockPost.id}`);

    const openButtons = page.getByRole('button', { name: TEXTS.appeal.open });

    await expect(openButtons).toHaveCount(2);

    for (const button of [
      ...(await openButtons.all()),
      page.getByRole('link', { name: TEXTS.hiddenContent.viewGuidelines }),
    ]) {
      expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(TOUCH_TARGET_MIN);
    }

    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

    await openButtons.last().click();

    const sheet = page.getByRole('dialog', { name: TEXTS.appeal.title });

    await expect(sheet).toContainText(TEXTS.appeal.description('COMMENT'));
    await expect
      .poll(async () => {
        const box = await sheet.boundingBox();

        return box ? Math.round(box.y + box.height) : null;
      })
      .toBe(640);
  });

  // 창의 높이 상한보다 내용이 길어진다. 넘친 부분을 숨기기만 하면 버튼에 닿을 길이 없다
  for (const viewport of [
    { width: 667, height: 375 }, // 아래에서 올라오는 창
    { width: 844, height: 340 }, // 가운데 창
  ]) {
    test(`휴대폰을 눕혀도 창 안을 밀어 "보내기"를 누를 수 있다 - ${viewport.width}×${viewport.height}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await installCatchAll(page);
      await mockAuthRefresh(page);
      await mockAccountQuery(page);
      await mockCategoryOptions(page);
      await mockRecordPostView(page);
      await mockHiddenPost(page);
      await mockComments(page, []);
      await mockAppeals(page);
      await page.goto(`/post/${mockPost.id}`);
      await page.getByRole('button', { name: TEXTS.appeal.open }).click();

      const sheet = page.getByRole('dialog', { name: TEXTS.appeal.title });

      await sheet.getByRole('textbox').fill('써 보고 좋아서 올렸어요. '.repeat(30));

      // 클릭은 숨긴 영역도 스스로 밀어 보이게 하므로, 손으로 밀었을 때처럼 휠로 민 뒤 자리를 본다
      const bottomGap = async () => {
        const button = await sheet.getByRole('button', { name: TEXTS.appeal.submit }).boundingBox();
        const box = await sheet.boundingBox();

        return Math.round(box!.y + box!.height - (button!.y + button!.height));
      };

      await expect.poll(async () => (await sheet.boundingBox())!.y).toBeLessThan(viewport.height);
      expect(await bottomGap()).toBeLessThan(0);

      await sheet.getByText(TEXTS.appeal.title).hover();
      await page.mouse.wheel(0, 400);
      await expect.poll(bottomGap).toBeGreaterThanOrEqual(0);
    });
  }
});
