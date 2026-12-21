import type { MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import type { InboxNotification } from '@/entities/notification/model/notification.dto';
import { UserAvatar } from '@/entities/user/ui/UserAvatar';
import { RelativeTime } from '@baechan/ui/elements/RelativeTime';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { TEXTS } from '@/shared/config/texts';
import { splitContentImages } from '@/shared/lib/content/imageContent';
import { DateUtil } from '@/shared/utils/date.util';

interface NotificationItemProps {
  notification: InboxNotification;
  onOpen: (notification: InboxNotification) => void;
}

function isNewTabClick(event: MouseEvent): boolean {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
}

/**
 * 알림 한 줄 - 누가, 무슨 말, 어느 글, 언제(2026-12-21 시안 비교 후 1안). 읽지 않았으면 점·굵은 글씨와 화면 읽기용 글자를
 * 함께 둔다 - 색이나 모양 하나로만 알리지 않는다(KWCAG 2.2 5.4.1).
 */
export function NotificationItem({ notification, onOpen }: NotificationItemProps) {
  const { type, author, content, postId, postTitle, commentId, createdAt, isRead } = notification;
  const { text, imageUrls } = splitContentImages(content);
  const buildTitle =
    type === 'REPLY' ? TEXTS.notification.replyTitle : TEXTS.notification.commentTitle;

  const handleClick = (event: MouseEvent) => {
    // 새 탭·새 창으로 여는 클릭은 링크에 맡긴다. 그 화면이 댓글을 보여 주며 읽음으로 바꾼다
    if (isNewTabClick(event)) {
      return;
    }

    event.preventDefault();
    onOpen(notification);
  };

  return (
    <Link
      to={`/post/${postId}#comment-${commentId}`}
      onClick={handleClick}
      className="flex gap-3 rounded-lg px-3 py-3 transition-colors hover:bg-bg-transparent-pressed"
    >
      {/* 사진 대신 나오는 첫 글자를 이름과 겹쳐 읽지 않게 한다 */}
      <span aria-hidden="true">
        <UserAvatar image={author.image} nickname={author.nickname} size="md" />
      </span>
      <span className="min-w-0 flex-1 space-y-0.5">
        <span
          className={cn(
            'block text-sm wrap-anywhere',
            isRead ? 'text-fg-neutral-muted' : 'font-semibold text-fg-neutral'
          )}
        >
          {buildTitle(author.nickname)}
        </span>
        <span
          className={cn(
            'block truncate text-sm',
            isRead ? 'text-fg-neutral-muted' : 'text-fg-neutral'
          )}
        >
          {text || TEXTS.comment.myList.imageOnly(imageUrls.length)}
        </span>
        <span className="flex gap-1.5 text-xs text-fg-neutral-muted">
          <span className="truncate">{postTitle}</span>
          <span aria-hidden="true">·</span>
          <RelativeTime
            date={createdAt}
            format={(date, now) => DateUtil.formatRelativeShort(date, now)}
            className="shrink-0"
          />
        </span>
      </span>
      {/* 읽으면 점만 사라지고 글자가 밀리지 않게 자리는 남긴다 */}
      <span className="mt-1.5 size-2 shrink-0">
        {!isRead && (
          <>
            <span aria-hidden="true" className="block size-2 rounded-full bg-bg-brand-solid" />
            <span className="sr-only">{TEXTS.notification.unread}</span>
          </>
        )}
      </span>
    </Link>
  );
}
