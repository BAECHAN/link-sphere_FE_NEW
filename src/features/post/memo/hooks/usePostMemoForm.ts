import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useUpdatePostMemoMutation } from '@/entities/post/api/post.queries';
import { updatePostMemoSchema, type UpdatePostMemo } from '@/entities/post/model/post.schema';
import { RouterEvents } from '@/shared/lib/router/router-events';
import {
  usePostMemoDialogStore,
  type PostMemoDialogTarget,
} from '@/features/post/memo/hooks/postMemoDialog.store';

interface UsePostMemoFormParams extends PostMemoDialogTarget {
  onClose: () => void;
}

/** 메모 창의 입력과 저장. 비우고 저장하면 서버가 메모를 지운다 */
export function usePostMemoForm({ postId, memo, onClose }: UsePostMemoFormParams) {
  const { mutateAsync: updateMemo, isPending } = useUpdatePostMemoMutation(postId);
  const syncMemo = usePostMemoDialogStore((state) => state.syncMemo);
  const form = useForm<UpdatePostMemo>({
    resolver: zodResolver(updatePostMemoSchema),
    defaultValues: { memo },
    mode: 'onChange',
  });
  const value = useWatch({ control: form.control, name: 'memo' });
  // 서버가 앞뒤 공백을 떼고 저장하므로 공백만 더한 것은 바꾼 것이 아니다
  const isChanged = value.trim() !== memo;

  const submit = form.handleSubmit(async (values) => {
    // 기다리는 동안 닫고 다시 열면 히스토리 칸이 새로 생긴다 - 요청을 보낸 창이 아직 떠 있을 때만 닫는다
    // (usePostCardBookmarkFolderDialog의 closeIfStillOn과 같은 방식)
    const requestEntry = RouterEvents.getLocation();

    try {
      const saved = await updateMemo(values.memo);

      syncMemo({ postId, memo: saved.memo ?? '' });

      if (RouterEvents.getLocation() === requestEntry) {
        onClose();
      }
    } catch {
      // 안내는 전역 핸들러가 띄운다(mutation의 meta.errorMessage). 창과 적은 글은 그대로 두어 다시 저장할 수 있다
    }
  });

  return {
    form,
    submit,
    isChanged,
    isPending,
    canSubmit: isChanged && form.formState.isValid && !isPending,
  };
}
