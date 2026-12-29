import type {
  CommentNotification,
  ModerationNotification,
  NotificationListResponse,
  NotificationSummary,
} from '@/entities/notification/model/notification.dto';
import { mockOtherAccount } from '@/mocks/fixtures/account.fixtures';
import { mockComment } from '@/mocks/fixtures/comment.fixtures';
import { mockPost } from '@/mocks/fixtures/post.fixtures';

export const mockNotification: CommentNotification = {
  id: 'notification-uuid-1',
  type: 'COMMENT',
  author: { id: mockOtherAccount.id, nickname: mockOtherAccount.nickname, image: null },
  content: 'This is a notified comment',
  postId: mockPost.id,
  postTitle: mockPost.title,
  commentId: mockComment.id,
  createdAt: '2025-01-01T00:00:00.000Z',
  isRead: false,
};

/** 운영자가 내 글을 숨겼다는 알림 */
export const mockModerationNotification: ModerationNotification = {
  id: 'notification-uuid-2',
  type: 'CONTENT_HIDDEN',
  targetType: 'POST',
  hideReason: 'SPAM',
  postId: mockPost.id,
  postTitle: mockPost.title,
  createdAt: '2025-01-01T00:00:00.000Z',
  isRead: false,
};

export const mockNotificationListResponse: NotificationListResponse = {
  content: [mockNotification],
  nextCursor: null,
};

/** 온 알림이 없는 사람 */
export const mockEmptyNotificationSummary: NotificationSummary = { unseenCount: 0, unread: [] };

/** mockNotification 하나가 새로 온 상태 */
export const mockNotificationSummary: NotificationSummary = {
  unseenCount: 1,
  unread: [
    {
      id: mockNotification.id,
      postId: mockNotification.postId,
      commentId: mockNotification.commentId,
    },
  ],
};
