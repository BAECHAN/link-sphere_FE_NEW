import { type BaseSyntheticEvent, useRef } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useUpdatePostMemoMutation } from '@/entities/post/api/post.queries';
import { updatePostMemoSchema, type UpdatePostMemo } from '@/entities/post/model/post.schema';
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges';
import { OverlayEntry } from '@/shared/lib/router/overlay-entry';
import { RouterEvents } from '@/shared/lib/router/router-events';
import { useIsOverlayHeld } from '@/shared/store/heldOverlay.store';
import {
  POST_MEMO_DIALOG_KEY,
  usePostMemoDialogStore,
  type PostMemoDialogTarget,
} from '@/features/post/memo/hooks/postMemoDialog.store';

interface UsePostMemoFormParams extends PostMemoDialogTarget {
  /** 창이 열려 있는지 - 닫힌 뒤에도 앞으로 가기로 다시 열릴 수 있어 폼은 남아 있다 */
  isOpen: boolean;
  onClose: () => void;
}

/** 메모 창의 입력과 저장. 비우고 저장하면 서버가 메모를 지운다 */
export function usePostMemoForm({ postId, memo, isOpen, onClose }: UsePostMemoFormParams) {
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
  // 로그인 창에 자리를 내준 동안에도 쓰던 글이 남아 있다 - 로그인하지 않고 떠나려 하면 물어야 한다
  const isHeld = useIsOverlayHeld(POST_MEMO_DIALOG_KEY);
  // 창의 키로 등록해야 창을 닫을 때도 묻는다(useUnsavedChangesGuard)
  const { clearNow } = useUnsavedChanges(POST_MEMO_DIALOG_KEY, (isOpen || isHeld) && isChanged);

  const submittingRef = useRef(false);

  async function save(values: UpdatePostMemo) {
    // 버튼을 잠그는 isPending은 요청이 시작된 뒤에야 바뀐다 - 그 사이에 또 누른 것은 바로 바뀌는 값으로 막는다
    if (submittingRef.current) {
      return;
    }

    submittingRef.current = true;

    // 기다리는 동안 닫고 다시 열면 히스토리 칸이 새로 생긴다 - 요청을 보낸 창이 아직 떠 있을 때만 닫는다
    // (usePostCardBookmarkFolderDialog의 closeIfStillOn과 같은 방식)
    const requestEntry = RouterEvents.getLocation();

    try {
      const saved = await updateMemo(values.memo);

      syncMemo({ postId, memo: saved.memo ?? '' });

      if (RouterEvents.getLocation() === requestEntry) {
        clearNow();
        onClose();
      } else {
        // 저장을 마쳤으니 되살릴 것이 없다
        OverlayEntry.dropHeldSentFrom(requestEntry);
      }
    } catch {
      // 안내는 전역 핸들러가 띄운다(mutation의 meta.errorMessage). 창과 적은 글은 그대로 두어 다시 저장할 수 있다
    } finally {
      submittingRef.current = false;
    }
  }

  const submit = (event?: BaseSyntheticEvent) => form.handleSubmit(save)(event);

  return {
    form,
    submit,
    isChanged,
    isPending,
    canSubmit: isChanged && form.formState.isValid && !isPending,
  };
}
