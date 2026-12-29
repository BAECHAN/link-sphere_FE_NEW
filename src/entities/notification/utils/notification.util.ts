import type {
  CommentNotification,
  InboxNotification,
  ModerationNotification,
} from '@/entities/notification/model/notification.dto';

export class NotificationUtil {
  /** 댓글·답글 알림인지. 이 두 종류는 서버가 쓴 사람, 내용, 글을 늘 싣는다 */
  static isComment(notification: InboxNotification): notification is CommentNotification {
    return notification.type === 'COMMENT' || notification.type === 'REPLY';
  }

  /** 운영자가 처리했다는 알림인지. 서버가 글인지 댓글인지를 늘 싣는다 */
  static isModeration(notification: InboxNotification): notification is ModerationNotification {
    return !NotificationUtil.isComment(notification);
  }
}
