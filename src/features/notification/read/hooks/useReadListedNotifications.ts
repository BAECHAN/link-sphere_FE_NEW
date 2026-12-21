import { useEffect, useRef } from 'react';
import type { Comment } from '@/entities/comment/model/comment.schema';
import { CommentUtil } from '@/entities/comment/utils/comment.util';
import {
  useMarkNotificationsReadMutation,
  useNotificationSummaryQuery,
} from '@/entities/notification/api/notification.queries';
import type { InboxNotification } from '@/entities/notification/model/notification.dto';
import { useAuthStore } from '@/shared/store/auth.store';

/**
 * 화면의 댓글 목록에 실제로 있는 댓글의 알림을 읽음으로 바꾼다. 알림을 누르지 않고 글을 직접 열어 봤어도 점이 사라진다.
 * 글 단위로 바꾸지 않는다 - "새 댓글 N개 보기"가 떠 있는 동안 그 댓글은 아직 목록에 없다(docs/NOTIFICATION-INBOX.md §5).
 */
export function useReadListedNotifications(comments: Comment[]) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { data: summary } = useNotificationSummaryQuery({ enabled: isAuthenticated });
  const { mutate: markRead } = useMarkNotificationsReadMutation();
  // 실패하면 요약을 다시 받아 같은 알림이 또 안 읽음으로 온다 - 이 화면에서는 한 번만 보내 되풀이하지 않는다
  const requestedIdsRef = useRef(new Set<InboxNotification['id']>());

  useEffect(
    function readListedNotifications() {
      const listedCommentIds = new Set(CommentUtil.collectIds(comments));
      const ids = (summary?.unread ?? [])
        .filter(
          ({ id, commentId }) => listedCommentIds.has(commentId) && !requestedIdsRef.current.has(id)
        )
        .map(({ id }) => id);

      if (ids.length === 0) {
        return;
      }

      ids.forEach((id) => requestedIdsRef.current.add(id));
      markRead(ids);
    },
    [comments, summary, markRead]
  );
}
