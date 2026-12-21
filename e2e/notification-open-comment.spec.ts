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

// 시스템 알림을 누르면 서비스 워커가 열려 있는 화면에 보내는 메시지(public/firebase-messaging-sw.js)를 흉내 내, 받아 둔
// 댓글이 있어도 새 댓글까지 가는지 본다. 헤드리스에서는 진짜 알림을 누를 수 없다 - 워커 쪽은 firebase-sw.test.ts가 맡는다.
const NEW_COMMENT = {
  ...mockComment,
  id: 'e2e-new-comment',
  content: 'Newly arrived comment',
  createdAt: '2025-01-02T00:00:00.000Z',
};
// 새 댓글이 맨 위에 붙는 정렬이라, 아래에 댓글이 충분히 있어야 화면이 그 댓글까지 내려가는지 볼 수 있다
const OLD_COMMENTS = Array.from({ length: 15 }, (_, index) => ({
  ...mockComment,
  id: `e2e-old-comment-${index}`,
  content: `Old comment ${index}`,
}));

async function clickSystemNotification(page: Page) {
  await page.evaluate(
    (data) => {
      navigator.serviceWorker.dispatchEvent(new MessageEvent('message', { data }));
    },
    { type: 'NOTIFICATION_CLICK', postId: mockPost.id, commentId: NEW_COMMENT.id }
  );
}

const newComment = (page: Page) => page.locator(`#comment-${NEW_COMMENT.id}`);

test.describe('댓글 알림을 누르면 새 댓글로 간다', () => {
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

  test('그 글을 보고 있으면 새로고침 없이 새 댓글이 보이고, 돌아가기 한 번에 피드로 간다', async ({
    page,
  }) => {
    await expect(newComment(page)).toHaveCount(0);
    await clickSystemNotification(page);

    await expect(newComment(page)).toBeInViewport();
    await expect(page).toHaveURL(new RegExp(`/post/${mockPost.id}#comment-${NEW_COMMENT.id}$`));

    await page.goBack();
    await expect(page).toHaveURL(/\/post$/);
  });

  test('피드를 보고 있으면 받아 둔 댓글이 있어도 새 댓글까지 간다', async ({ page }) => {
    await page.locator('button', { hasText: TEXTS.post.detail.backToList }).click();
    await expect(page).toHaveURL(/\/post$/);
    await clickSystemNotification(page);

    await expect(newComment(page)).toBeInViewport();
  });
});
