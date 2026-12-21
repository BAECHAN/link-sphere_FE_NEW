import { useEffect, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import type { Comment } from '@/entities/comment/model/comment.schema';
import type { useSuspenseCommentsQuery } from '@/entities/comment/api/comment.queries';
import { CommentUtil } from '@/entities/comment/utils/comment.util';
import { useOpenNotifiedComment } from '@/features/comment/open/hooks/useOpenNotifiedComment';
import { useNotifiedCommentsStore } from '@/shared/store/notifiedComments.store';

interface UseNewCommentNoticeProps {
  postId: string;
  comments: Comment[];
  refetchComments: ReturnType<typeof useSuspenseCommentsQuery>['refetch'];
}

/**
 * 알림으로 온 댓글 가운데 화면의 목록에 아직 없는 것을 센다(docs/COMMENT.md §5 "새 댓글 N개 보기").
 * 목록을 받은 시각과 견주지 않는다 - 내 댓글을 등록해도 그 시각이 바뀌어, 새 댓글을 못 봤는데 버튼이 사라진다.
 */
export const useNewCommentNotice = ({
  postId,
  comments,
  refetchComments,
}: UseNewCommentNoticeProps) => {
  const { notifiedIds, removeNotifiedComments } = useNotifiedCommentsStore(
    useShallow((state) => ({
      notifiedIds: state.commentIdsByPost[postId],
      removeNotifiedComments: state.removeNotifiedComments,
    }))
  );
  const openNotifiedComment = useOpenNotifiedComment();
  const [isOpeningNewComments, setIsOpeningNewComments] = useState(false);

  const listedIds = new Set(CommentUtil.collectIds(comments));
  const newCommentIds = (notifiedIds ?? []).filter((id) => !listedIds.has(id));

  // 한 번 보인 댓글은 잊는다 - 기억해 두면 나중에 그 댓글이 삭제됐을 때 없는 댓글의 버튼이 뜬다
  useEffect(
    function forgetListedComments() {
      const ids = new Set(CommentUtil.collectIds(comments));
      const seenIds = (notifiedIds ?? []).filter((id) => ids.has(id));

      if (seenIds.length > 0) {
        removeNotifiedComments(postId, seenIds);
      }
    },
    [postId, comments, notifiedIds, removeNotifiedComments]
  );

  const showNewComments = async () => {
    const commentId = newCommentIds.at(-1);

    if (!commentId || isOpeningNewComments) {
      return;
    }

    setIsOpeningNewComments(true);
    openNotifiedComment({ postId, commentId });

    // 위에서 시작한 요청을 함께 기다린다(cancelRefetch: false) - 요청은 한 번만 나간다
    const { isSuccess, isStale } = await refetchComments({ cancelRefetch: false });

    setIsOpeningNewComments(false);

    // 받았는데도 목록에 없으면 그 사이 지워진 댓글이다. 실패했으면 다시 누를 수 있게 남긴다. 받는 동안 좋아요나 댓글 등록이
    // 요청을 취소해도 isSuccess는 true다(예전 목록으로 되돌리고 끝난다, query-core 5.108.4 query.js) - 새로 받지 못했으면
    // 위에서 단 무효화 표시가 남아 isStale이다
    if (isSuccess && !isStale) {
      removeNotifiedComments(postId, newCommentIds);
    }
  };

  return { newCommentCount: newCommentIds.length, isOpeningNewComments, showNewComments };
};
