import { type BaseSyntheticEvent, useRef } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useCreateAppealMutation } from '@/entities/appeal/api/appeal.queries';
import type { AppealTarget } from '@/entities/appeal/model/appeal.dto';
import { createAppealSchema, type CreateAppeal } from '@/entities/appeal/model/appeal.schema';
import { APPEAL_DIALOG_KEY } from '@/features/appeal/create/hooks/appealDialog.store';
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges';
import { RouterEvents } from '@/shared/lib/router/router-events';

interface UseAppealFormParams {
  target: AppealTarget;
  /** 창이 열려 있는지 - 닫힌 뒤에도 앞으로 가기로 다시 열릴 수 있어 폼은 남아 있다 */
  isOpen: boolean;
  onClose: () => void;
}

/** "다시 봐 달라고 하기" 창의 입력과 보내기 */
export function useAppealForm({ target, isOpen, onClose }: UseAppealFormParams) {
  const { mutateAsync: createAppeal, isPending } = useCreateAppealMutation();
  const form = useForm<CreateAppeal>({
    resolver: zodResolver(createAppealSchema),
    defaultValues: { message: '' },
  });
  const message = useWatch({ control: form.control, name: 'message' });
  // 창의 키로 등록해야 창을 닫을 때도 묻는다(useUnsavedChangesGuard)
  const { clearNow } = useUnsavedChanges(APPEAL_DIALOG_KEY, isOpen && message.trim() !== '');
  const submittingRef = useRef(false);

  async function send({ message }: CreateAppeal) {
    // 버튼을 잠그는 isPending은 요청이 시작된 뒤에야 바뀐다 - 그 사이에 또 누른 것은 바로 바뀌는 값으로 막는다
    if (submittingRef.current) {
      return;
    }

    submittingRef.current = true;

    // 기다리는 동안 닫고 다시 열면 히스토리 칸이 새로 생긴다 - 요청을 보낸 창이 아직 떠 있을 때만 닫는다(usePostMemoForm과 같다)
    const requestEntry = RouterEvents.getLocation();

    try {
      await createAppeal({ target, message });

      if (RouterEvents.getLocation() === requestEntry) {
        clearNow();
        onClose();
      }
    } catch {
      // 안내는 전역 핸들러가 띄운다. 창과 적은 글은 그대로 두어 다시 보낼 수 있다
    } finally {
      submittingRef.current = false;
    }
  }

  const submit = (event?: BaseSyntheticEvent) => form.handleSubmit(send)(event);

  return { form, submit, isDirty: form.formState.isDirty, isPending };
}
