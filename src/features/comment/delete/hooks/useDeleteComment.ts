import { useDeleteCommentMutation } from '@/entities/comment/api/comment.queries';
import { useAlertDialog } from '@baechan/ui/elements/dialog/alert-dialog/alertDialog.store';
import { TEXTS } from '@/shared/config/texts';

interface UseDeleteCommentOptions {
  postId: string;
}

export function useDeleteComment({ postId }: UseDeleteCommentOptions) {
  const { mutateAsync: deleteComment, isPending: isDeleting } = useDeleteCommentMutation(postId);
  const { openConfirm } = useAlertDialog();

  const onDelete = (commentId: string, options?: { onSuccess?: () => void }) => {
    openConfirm({
      message: TEXTS.messages.warning.commentDeleteConfirm,
      confirmText: TEXTS.buttons.delete,
      onConfirm: async () => {
        // reject는 여기서 받는다 - 확인창은 반환값을 기다리지 않아 던지면 처리되지 않은 rejection이 샌다. 실패 안내 토스트는
        // 전역 핸들러(queryClient.ts)가 띄운다
        try {
          await deleteComment(commentId);
        } catch {
          return;
        }

        options?.onSuccess?.();
      },
    });
  };

  return {
    onDelete,
    isDeleting,
  };
}
