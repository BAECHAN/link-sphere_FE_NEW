import type { MouseEvent } from 'react';
import { Eye, EyeOff, Flag, type LucideIcon, Trash } from 'lucide-react';
import { Link } from 'react-router-dom';
import type {
  CommentNotification,
  InboxNotification,
  ModerationNotification,
} from '@/entities/notification/model/notification.dto';
import { NotificationUtil } from '@/entities/notification/utils/notification.util';
import { UserAvatar } from '@/entities/user/ui/UserAvatar';
import { RelativeTime } from '@baechan/ui/elements/RelativeTime';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { ModerationNotificationUtil } from '@/widgets/notification/notification-list/utils/moderation-notification.util';
import { ROUTES_PATHS } from '@/shared/config/route-paths';
import { TEXTS } from '@/shared/config/texts';
import { TextUtil } from '@/shared/utils/text.util';
import { DateUtil } from '@/shared/utils/date.util';

interface NotificationItemProps {
  notification: InboxNotification;
  onOpen: (notification: InboxNotification) => void;
  /** 새 탭으로 열 때. 이 화면은 옮기지 않고 읽음으로만 바꾼다 */
  onOpenInNewTab: (notification: InboxNotification) => void;
}

const MODERATION_ICONS: Record<ModerationNotification['type'], LucideIcon> = {
  CONTENT_HIDDEN: EyeOff,
  CONTENT_RESTORED: Eye,
  CONTENT_DELETED: Trash,
  APPEAL_REJECTED: EyeOff,
  REPORT_HIDDEN: Flag,
  REPORT_DELETED: Flag,
  REPORT_NO_VIOLATION: Flag,
  REPORT_ALREADY_GONE: Flag,
  REPORT_RESTORED: Flag,
};

function isNewTabClick(event: MouseEvent): boolean {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
}

/** 글 id가 없는 알림은 그 글을 볼 수 없는 사람에게 온 것이라 운영 원칙으로 보낸다 */
function getNotificationPath({ postId, commentId }: InboxNotification): string {
  if (!postId) {
    return ROUTES_PATHS.GUIDELINES;
  }

  return commentId ? `/post/${postId}#comment-${commentId}` : `/post/${postId}`;
}

/**
 * 알림 한 줄 - 누가, 무슨 말, 어느 글, 언제(2026-12-21 시안 비교 후 1안). 읽지 않았으면 점·굵은 글씨와 화면 읽기용 글자를
 * 함께 둔다 - 색이나 모양 하나로만 알리지 않는다(KWCAG 2.2 5.4.1).
 */
export function NotificationItem({ notification, onOpen, onOpenInNewTab }: NotificationItemProps) {
  const { postId, postTitle, createdAt, isRead } = notification;

  const handleClick = (event: MouseEvent) => {
    // 새 탭·새 창으로 여는 클릭은 링크에 맡긴다
    if (isNewTabClick(event)) {
      onOpenInNewTab(notification);

      return;
    }

    // 운영 원칙으로 가는 알림은 링크가 그대로 옮긴다. 글로 가는 알림은 onOpen이 댓글을 새로 받으며 옮긴다
    if (postId) {
      event.preventDefault();
    }

    onOpen(notification);
  };

  // 가운데 버튼도 새 탭을 연다. 오른쪽 버튼도 이 이벤트로 온다
  const handleAuxClick = (event: MouseEvent) => {
    if (event.button === 1) {
      onOpenInNewTab(notification);
    }
  };

  return (
    <Link
      to={getNotificationPath(notification)}
      onClick={handleClick}
      onAuxClick={handleAuxClick}
      className="flex gap-3 rounded-lg px-3 py-3 transition-colors hover:bg-bg-transparent-pressed"
    >
      {NotificationUtil.isComment(notification) && <CommentAvatar notification={notification} />}
      {NotificationUtil.isModeration(notification) && (
        <ModerationIcon notification={notification} />
      )}
      <span className="min-w-0 flex-1 space-y-0.5">
        {NotificationUtil.isComment(notification) && <CommentLines notification={notification} />}
        {NotificationUtil.isModeration(notification) && (
          <ModerationLines notification={notification} />
        )}
        <span className="flex gap-1.5 text-xs text-fg-neutral-muted">
          {postTitle && (
            <>
              <span className="truncate">{postTitle}</span>
              <span aria-hidden="true">·</span>
            </>
          )}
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

/** 사진 대신 나오는 첫 글자를 이름과 겹쳐 읽지 않게 한다 */
function CommentAvatar({ notification: { author } }: { notification: CommentNotification }) {
  return (
    <span aria-hidden="true">
      <UserAvatar image={author.image} nickname={author.nickname} size="md" />
    </span>
  );
}

function ModerationIcon({ notification: { type } }: { notification: ModerationNotification }) {
  const Icon = MODERATION_ICONS[type];

  return (
    <span
      aria-hidden="true"
      className="flex size-8 shrink-0 items-center justify-center rounded-full bg-bg-neutral-muted text-fg-neutral-muted"
    >
      <Icon className="size-4" />
    </span>
  );
}

function CommentLines({
  notification: { type, author, content, isRead },
}: {
  notification: CommentNotification;
}) {
  const { text, imageUrls } = TextUtil.splitContentImages(content);
  const buildTitle =
    type === 'REPLY' ? TEXTS.notification.replyTitle : TEXTS.notification.commentTitle;

  return (
    <>
      <NotificationTitle isRead={isRead}>{buildTitle(author.nickname)}</NotificationTitle>
      <NotificationNote isRead={isRead} className="truncate">
        {text || TEXTS.comment.myList.imageOnly(imageUrls.length)}
      </NotificationNote>
    </>
  );
}

/** 둘째 줄은 이유와 할 수 있는 일을 알리므로 자르지 않고 줄을 바꾼다 */
function ModerationLines({ notification }: { notification: ModerationNotification }) {
  const { title, note } = ModerationNotificationUtil.getTexts(notification);

  return (
    <>
      <NotificationTitle isRead={notification.isRead}>{title}</NotificationTitle>
      {note && <NotificationNote isRead={notification.isRead}>{note}</NotificationNote>}
    </>
  );
}

function NotificationTitle({ isRead, children }: { isRead: boolean; children: string }) {
  return (
    <span
      className={cn(
        'block text-sm wrap-anywhere',
        isRead ? 'text-fg-neutral-muted' : 'font-semibold text-fg-neutral'
      )}
    >
      {children}
    </span>
  );
}

function NotificationNote({
  isRead,
  className,
  children,
}: {
  isRead: boolean;
  className?: string;
  children: string;
}) {
  return (
    <span
      className={cn(
        'block text-sm',
        isRead ? 'text-fg-neutral-muted' : 'text-fg-neutral',
        className
      )}
    >
      {children}
    </span>
  );
}
