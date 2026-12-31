import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { handleCommentNotificationOpen } from '@/entities/comment/api/comment.keys';
import { OverlayEntry } from '@/shared/lib/router/overlay-entry';
import { RouterEvents } from '@/shared/lib/router/router-events';

export interface NotifiedComment {
  postId: string;
  commentId?: string;
}

/**
 * 알림이 알려 준 댓글로 간다. 앱 안 토스트의 "보러가기", 시스템 알림 클릭, "새 댓글 N개 보기" 버튼이 함께 쓴다.
 * 받아 둔 댓글에는 방금 달린 댓글이 없으므로 새로 받게 하고 이동한다 - 댓글이 늦게 도착해도 CommentList가 그때 그
 * 댓글로 스크롤하고 강조한다(docs/COMMENT.md "해시 이동").
 */
export function useOpenNotifiedComment() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useCallback(
    ({ postId, commentId }: NotifiedComment) => {
      const postPath = `/post/${postId}`;
      // 토스트는 띄운 뒤 한참 있다 눌릴 수 있어, 누르는 순간의 위치를 라우터에서 읽는다
      const isSamePost = RouterEvents.getLocation()?.pathname === postPath;

      handleCommentNotificationOpen(queryClient, postId);
      // 보고 있던 글이면 같은 글을 방문 기록에 또 쌓지 않고 맨 위로 올리지도 않는다(docs/FE-ARCHITECTURE.md §25).
      // 알림은 창이 열려 있어도 오므로, 열린 창의 칸도 남기지 않는다
      navigate(commentId ? `${postPath}#comment-${commentId}` : postPath, {
        replace: isSamePost || OverlayEntry.getLeaveOptions().replace,
        preventScrollReset: isSamePost,
      });
    },
    [navigate, queryClient]
  );
}
