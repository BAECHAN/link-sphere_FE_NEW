import { type BaseSyntheticEvent, useRef } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useShallow } from 'zustand/react/shallow';
import { useCreateReportMutation } from '@/entities/report/api/report.queries';
import type { ReportTarget } from '@/entities/report/model/report.dto';
import {
  createReportSchema,
  type CreateReport,
  type CreateReportInput,
} from '@/entities/report/model/report.schema';
import { ReportUtil } from '@/entities/report/utils/report.util';
import {
  REPORT_DIALOG_KEY,
  useReportDialogStore,
} from '@/features/report/create/hooks/reportDialog.store';
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges';
import { OverlayEntry } from '@/shared/lib/router/overlay-entry';
import { RouterEvents } from '@/shared/lib/router/router-events';
import { useIsOverlayHeld } from '@/shared/store/heldOverlay.store';

interface UseReportFormParams {
  target: ReportTarget;
  /** 창이 열려 있는지 - 닫힌 뒤에도 앞으로 가기로 다시 열릴 수 있어 폼은 남아 있다 */
  isOpen: boolean;
  onClose: () => void;
}

/** 신고 창의 입력과 보내기 */
export function useReportForm({ target, isOpen, onClose }: UseReportFormParams) {
  const { mutateAsync: createReport, isPending } = useCreateReportMutation();
  const { markDone, clearTargetIfSame } = useReportDialogStore(
    useShallow((state) => ({
      markDone: state.markDone,
      clearTargetIfSame: state.clearTargetIfSame,
    }))
  );
  const form = useForm<CreateReportInput, unknown, CreateReport>({
    resolver: zodResolver(createReportSchema),
    defaultValues: { reason: null, detail: '' },
  });
  const detail = useWatch({ control: form.control, name: 'detail' });
  // 로그인 창에 자리를 내준 동안에도 쓰던 글이 남아 있다 - 로그인하지 않고 떠나려 하면 물어야 한다
  const isHeld = useIsOverlayHeld(REPORT_DIALOG_KEY);
  // 고른 이유는 한 번이면 다시 고를 수 있어 묻지 않는다. 창의 키로 등록해야 창을 닫을 때도 묻는다(useUnsavedChangesGuard)
  const { clearNow } = useUnsavedChanges(
    REPORT_DIALOG_KEY,
    (isOpen || isHeld) && detail.trim() !== ''
  );
  const submittingRef = useRef(false);

  async function send({ reason, detail }: CreateReport) {
    // 버튼을 잠그는 isPending은 요청이 시작된 뒤에야 바뀐다 - 그 사이에 또 누른 것은 바로 바뀌는 값으로 막는다
    if (submittingRef.current) {
      return;
    }

    submittingRef.current = true;

    // 기다리는 동안 닫고 다시 열면 히스토리 칸이 새로 생긴다 - 요청을 보낸 창이 아직 떠 있을 때만 닫는다(usePostMemoForm과 같다)
    const requestEntry = RouterEvents.getLocation();

    try {
      // 다른 이유로 바꿔도 적던 설명은 칸에 남아 있다 - 보이지 않는 글은 보내지 않는다
      await createReport({
        target,
        reason,
        detail: ReportUtil.needsDetail(reason) ? detail : undefined,
      });

      if (RouterEvents.getLocation() === requestEntry) {
        markDone();
        clearNow();
        onClose();
      } else {
        // 이미 닫힌 창이다. 남겨 두면 앞으로 가기로, 또는 다시 로그인했을 때 다시 열린다
        clearTargetIfSame(target);
        OverlayEntry.dropHeldSentFrom(requestEntry);
      }
    } catch {
      // 안내는 useCreateReportMutation이 띄운다. 창과 고른 이유는 그대로 두어 다시 보낼 수 있다
    } finally {
      submittingRef.current = false;
    }
  }

  const submit = (event?: BaseSyntheticEvent) => form.handleSubmit(send)(event);

  const { isDirty, submitCount } = form.formState;

  return { form, submit, isDirty, submitCount, isPending };
}
