import type { Page } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockComments } from './mocks/comment.mock';
import { mockPostDetail, mockPosts, mockRecordPostView } from './mocks/post.mock';
import { mockComment } from '@/mocks/fixtures/comment.fixtures';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { TEXTS } from '@/shared/config/texts';

const NEW_COMMENT = {
  ...mockComment,
  id: 'e2e-new-comment',
  content: 'Newly arrived comment',
  createdAt: '2025-01-02T00:00:00.000Z',
};
const OLD_COMMENTS = Array.from({ length: 15 }, (_, index) => ({
  ...mockComment,
  id: `e2e-old-comment-${index}`,
  content: `Old comment ${index}`,
}));

// 앱이 뒤에 있는 동안 알림이 왔다고 서비스 워커가 화면에 보내는 메시지(public/firebase-messaging-sw.js)를 흉내 낸다
async function receiveNotification(page: Page) {
  await page.evaluate(
    (data) => {
      navigator.serviceWorker.dispatchEvent(new MessageEvent('message', { data }));
    },
    { type: 'NOTIFICATION_RECEIVED', postId: mockPost.id, commentId: NEW_COMMENT.id }
  );
}

const newComment = (page: Page) => page.locator(`#comment-${NEW_COMMENT.id}`);
const showNewButton = (page: Page) =>
  page.getByRole('button', { name: TEXTS.comment.list.showNew(1) });

test.describe('새 댓글 N개 보기 버튼', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await mockPosts(page);
    await mockPostDetail(page);
    await mockRecordPostView(page);
    await mockComments(page, OLD_COMMENTS);

    // 상세를 열어 댓글을 받아 둔다
    await page.goto('/post');
    await page.getByRole('link', { name: mockPost.title }).click();
    await expect(page.getByText('Old comment 0', { exact: true })).toBeVisible();

    // 그 뒤 새 댓글이 달린다 - 받아 둔 목록에는 아직 없다
    await mockComments(page, [NEW_COMMENT, ...OLD_COMMENTS]);
  });

  test('댓글을 읽는 중이면 자리를 밀지 않고 화면 안에 뜨고, 누르면 새 댓글로 간다', async ({
    page,
  }) => {
    const reading = page.locator('#comment-e2e-old-comment-8');
    const readTop = () => reading.evaluate((element) => element.getBoundingClientRect().top);

    await reading.evaluate((element) =>
      element.scrollIntoView({ block: 'center', behavior: 'instant' })
    );
    const topBefore = await readTop();

    await receiveNotification(page);

    await expect(showNewButton(page)).toBeInViewport({ ratio: 1 });
    expect(await readTop()).toBe(topBefore);
    await expect(newComment(page)).toHaveCount(0);

    await showNewButton(page).click();

    await expect(newComment(page)).toBeInViewport();
    await expect(showNewButton(page)).toHaveCount(0);
  });

  test('다른 화면에 있을 때 온 댓글도 그 글로 다시 들어가면 버튼으로 알린다', async ({ page }) => {
    await page.locator('button', { hasText: TEXTS.post.detail.backToList }).click();
    await expect(page).toHaveURL(/\/post$/);
    await receiveNotification(page);

    await page.getByRole('link', { name: mockPost.title }).click();

    await expect(showNewButton(page)).toBeVisible();
    await expect(newComment(page)).toHaveCount(0);
  });
});
