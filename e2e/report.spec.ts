import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockComments } from './mocks/comment.mock';
import { mockRecordPostView } from './mocks/post.mock';
import { mockOthersPostPages, mockReports } from './mocks/report.mock';
import { mockOtherAccount } from '@/mocks/fixtures/account.fixtures';
import { mockComment } from '@/mocks/fixtures/comment.fixtures';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { TEXTS } from '@/shared/config/texts';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';

const { reasons } = TEXTS.report;

test.describe('신고하기', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await mockRecordPostView(page);
    await mockOthersPostPages(page);
    await mockComments(page, [
      {
        ...mockComment,
        author: { id: mockOtherAccount.id, nickname: mockOtherAccount.nickname, image: null },
      },
    ]);
  });

  test('키보드만으로 글을 신고하고, 메뉴가 "신고함"으로 바뀐다', async ({ page }) => {
    const sent = await mockReports(page);

    await page.goto('/post');

    const menuButton = page.getByRole('button', { name: TEXTS.ariaLabels.postMenu });

    await menuButton.focus();
    await page.keyboard.press('Enter');
    await page.getByRole('menuitem', { name: TEXTS.report.open }).press('Enter');

    const dialog = page.getByRole('dialog', { name: TEXTS.report.title('POST') });

    await expect(dialog).toBeVisible();
    // 열린 직후의 클릭을 삼키는 가드(dialog.tsx)가 끝나기를 기다린다
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);

    // 처음에는 고른 것이 없다 - 첫 항목에 초점이 가면 스페이스로 고르고 화살표로 옮긴다
    await dialog.getByRole('radio').first().focus();
    await page.keyboard.press('Space');
    await expect(dialog.getByRole('radio', { name: reasons.SPAM.label })).toBeChecked();
    await page.keyboard.press('ArrowUp');

    const lastReason = dialog.getByRole('radio', { name: reasons.OTHER.label });

    await expect(lastReason).toBeChecked();
    await page.keyboard.press('Tab');
    await expect(dialog.getByRole('textbox', { name: TEXTS.report.detail })).toBeFocused();
    await page.keyboard.type('다른 사람의 글을 옮겨 왔어요.');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');

    await expect(dialog).toBeHidden();
    await expect(page.getByText(TEXTS.messages.success.reportReceived)).toBeVisible();
    await expect(menuButton).toBeFocused();
    expect(sent).toEqual([
      {
        targetType: 'POST',
        targetId: mockPost.id,
        reason: 'OTHER',
        detail: '다른 사람의 글을 옮겨 왔어요.',
      },
    ]);

    await page.keyboard.press('Enter');
    await expect(page.getByRole('menuitem', { name: TEXTS.report.pending })).toBeDisabled();
  });

  test('글 화면에서 남의 댓글을 신고한다', async ({ page }) => {
    const sent = await mockReports(page);

    await page.goto(`/post/${mockPost.id}`);

    const menuButton = page.getByRole('button', { name: TEXTS.ariaLabels.commentMenu });

    await menuButton.click();
    await page.getByRole('menuitem', { name: TEXTS.report.open }).click();

    const dialog = page.getByRole('dialog', { name: TEXTS.report.title('COMMENT') });

    await expect(dialog).toBeVisible();
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
    // 이름뿐 아니라 설명을 눌러도 골라진다
    await dialog.getByText(reasons.ABUSE.description()).click();
    await expect(dialog.getByRole('radio', { name: reasons.ABUSE.label })).toBeChecked();
    await dialog.getByRole('button', { name: TEXTS.report.submit }).click();

    await expect(dialog).toBeHidden();
    await expect(menuButton).toBeFocused();
    expect(sent).toEqual([{ targetType: 'COMMENT', targetId: mockComment.id, reason: 'ABUSE' }]);
  });

  test('고른 이유가 있으면 창 바깥을 눌러도 닫히지 않는다', async ({ page }) => {
    await page.goto('/post');
    await page.getByRole('button', { name: TEXTS.ariaLabels.postMenu }).click();
    await page.getByRole('menuitem', { name: TEXTS.report.open }).click();

    const dialog = page.getByRole('dialog', { name: TEXTS.report.title('POST') });

    await expect(dialog).toBeVisible();
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
    await dialog.getByRole('radio', { name: reasons.SPAM.label }).click();
    await page.mouse.click(5, 5);
    await expect(dialog.getByRole('radio', { name: reasons.SPAM.label })).toBeChecked();
  });

  test('아무것도 고르지 않았으면 창 바깥을 눌러 닫는다', async ({ page }) => {
    await page.goto('/post');
    await page.getByRole('button', { name: TEXTS.ariaLabels.postMenu }).click();
    await page.getByRole('menuitem', { name: TEXTS.report.open }).click();

    const dialog = page.getByRole('dialog', { name: TEXTS.report.title('POST') });

    await expect(dialog).toBeVisible();
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
    await page.mouse.click(5, 5);
    await expect(dialog).toBeHidden();
  });
});
