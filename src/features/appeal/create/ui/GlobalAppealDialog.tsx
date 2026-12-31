import { Loader2 } from 'lucide-react';
import { FormProvider } from 'react-hook-form';
import { Button } from '@baechan/ui/atoms/button';
import { Dialog, DialogDescription, DialogTitle } from '@baechan/ui/atoms/dialog';
import { SentenceText } from '@baechan/ui/atoms/sentence-text';
import { SheetDialogContent } from '@baechan/ui/elements/dialog/SheetDialogContent';
import { FormTextarea } from '@baechan/ui/elements/form/FormTextarea';
import { useDelayedLoading } from '@baechan/ui/lib/hooks/useDelayedLoading';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { APPEAL_MESSAGE_MAX_LENGTH } from '@/entities/appeal/config/appeal.contract';
import type { AppealTarget } from '@/entities/appeal/model/appeal.dto';
import { useAppealForm } from '@/features/appeal/create/hooks/useAppealForm';
import { useGlobalAppealDialog } from '@/features/appeal/create/hooks/useGlobalAppealDialog';
import { MUTATION_PROGRESS_DELAY_MS } from '@/shared/config/const';
import { TEXTS } from '@/shared/config/texts';
import { useIsMobile } from '@/shared/hooks/useIsMobile';
import { useKeyboardInset } from '@/shared/hooks/useKeyboardInset';

/**
 * 숨긴 글·댓글을 다시 봐 달라고 하는 창 - RootLayout에 하나만 둔다. 안내마다 두면 열림이 히스토리 칸 하나라, 숨긴 것이 둘인
 * 화면에서 창도 둘이 함께 열린다.
 */
export function GlobalAppealDialog() {
  const { target, openCount, isOpen, close, handleCloseAutoFocus } = useGlobalAppealDialog();

  if (!target) {
    return null;
  }

  return (
    <AppealDialog
      key={openCount}
      target={target}
      open={isOpen}
      onClose={close}
      onCloseAutoFocus={handleCloseAutoFocus}
    />
  );
}

interface AppealDialogProps {
  target: AppealTarget;
  open: boolean;
  onClose: () => void;
  onCloseAutoFocus: (event: Event) => void;
}

/** 좁은 화면에서는 화면 키보드 바로 위에 붙고, 넓은 화면에서는 가운데에 뜬다(메모 창과 같은 껍데기) */
function AppealDialog({ target, open, onClose, onCloseAutoFocus }: AppealDialogProps) {
  const { form, submit, isDirty, isPending } = useAppealForm({ target, isOpen: open, onClose });
  const showPending = useDelayedLoading(isPending, MUTATION_PROGRESS_DELAY_MS);
  const isMobile = useIsMobile();
  const keyboardInset = useKeyboardInset();

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          onClose();
        }
      }}
    >
      <SheetDialogContent
        isMobile={isMobile}
        // 쓰던 글이 있으면 바깥을 잘못 눌러 잃지 않게 한다(docs/DECISIONS.md 2026-09-30 "바깥 클릭 닫기 정책")
        dismissOnOutsideClick={!isDirty}
        onCloseAutoFocus={onCloseAutoFocus}
        style={isMobile ? { bottom: keyboardInset } : undefined}
        className={cn(
          // 눕힌 폰에서는 창의 높이 상한보다 내용이 길다 - 껍데기는 넘친 부분을 숨기기만 해 버튼에 닿을 수 없다
          'gap-4 overflow-y-auto p-5',
          !isMobile && 'max-w-md',
          isMobile && keyboardInset === 0 && 'pb-[calc(1.25rem+env(safe-area-inset-bottom))]'
        )}
      >
        <div className="flex flex-col gap-1">
          <DialogTitle>{TEXTS.appeal.title}</DialogTitle>
          <DialogDescription>
            <SentenceText>{TEXTS.appeal.description(target.targetType)}</SentenceText>
          </DialogDescription>
        </div>
        <FormProvider {...form}>
          <form
            onSubmit={submit}
            className="flex flex-col gap-4"
            data-pending-grace={isPending && !showPending}
          >
            <FormTextarea
              autoFocus
              name="message"
              aria-label={TEXTS.appeal.message}
              placeholder={TEXTS.appeal.placeholder}
              maxCount={APPEAL_MESSAGE_MAX_LENGTH}
              // 끄지(disabled) 않는다 - 초점이 빠져 폰 키보드가 내려가고, 보내지 못하면 다시 눌러야 한다
              readOnly={isPending}
              // 상한은 폰에서 키보드 위에 남는 높이 안에 제목과 버튼까지 들어가게 하는 값이다
              className="[&_textarea]:max-h-40 [&_textarea]:min-h-24"
            />
            <div className="flex gap-2 md:justify-end">
              <Button
                type="button"
                variant="secondary"
                className="h-11 flex-1 md:h-9 md:flex-none"
                onClick={onClose}
                disabled={isPending}
              >
                {TEXTS.buttons.cancel}
              </Button>
              <Button
                type="submit"
                className="h-11 flex-1 md:h-9 md:flex-none"
                disabled={isPending}
              >
                {showPending ? (
                  <span className="animate-in fade-in duration-d4">
                    <Loader2 className="size-4 animate-spin" />
                    <span className="sr-only">{TEXTS.appeal.submitting}</span>
                  </span>
                ) : (
                  TEXTS.appeal.submit
                )}
              </Button>
            </div>
          </form>
        </FormProvider>
      </SheetDialogContent>
    </Dialog>
  );
}
