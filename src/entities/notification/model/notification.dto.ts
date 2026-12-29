import type { components } from '@/shared/api/generated/openapi.gen';

type Schemas = components['schemas'];

// 브라우저의 전역 타입 Notification(시스템 알림)과 헷갈리지 않게 알림함의 알림은 InboxNotification으로 부른다
export type InboxNotification = Schemas['NotificationResponse'];

/** 내 글이나 댓글에 달린 댓글·답글 알림 */
export type CommentNotification = InboxNotification & {
  type: 'COMMENT' | 'REPLY';
  author: NonNullable<InboxNotification['author']>;
  content: string;
  postId: string;
  postTitle: string;
  commentId: string;
};

/** 운영자가 내 글·댓글이나 내가 신고한 것을 처리했다는 알림. 받는 사람이 볼 수 없는 글이면 글·댓글 id와 제목이 없다 */
export type ModerationNotification = InboxNotification & {
  type: Exclude<InboxNotification['type'], CommentNotification['type']>;
  targetType: NonNullable<InboxNotification['targetType']>;
};

export type NotificationListResponse = Schemas['NotificationPageResponse'];
export type NotificationSummary = Schemas['NotificationSummaryResponse'];
