import { useDeletePostMutation } from '@/entities/post/api/post.queries';

import { TEXTS } from '@/shared/config/texts';
import { useAlertDialog } from '@baechan/ui/elements/dialog/alert-dialog/alertDialog.store';

export function usePostDelete() {
  const { mutateAsync: deletePost, isPending: isDeleting } = useDeletePostMutation();
  const { openConfirm } = useAlertDialog();

  const handleDeleteClick = (postId: string, options?: { onSuccess?: () => void }) => {
    openConfirm({
      message: TEXTS.messages.warning.postDeleteConfirm,
      confirmText: TEXTS.buttons.delete,
      onConfirm: async () => {
        // reject는 여기서 받는다 - 확인창은 반환값을 기다리지 않아 던지면 처리되지 않은 rejection이 샌다. 실패 안내 토스트는
        // 전역 핸들러(queryClient.ts)가 띄운다
        try {
          await deletePost(postId);
        } catch {
          return;
        }

        options?.onSuccess?.();
      },
    });
  };

  return {
    onDelete: handleDeleteClick,
    isDeleting,
  };
}
