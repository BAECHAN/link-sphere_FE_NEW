import { useEffect, useRef, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { FormProvider } from 'react-hook-form';
import { Button } from '@baechan/ui/atoms/button';
import { Dialog, DialogDescription, DialogTitle } from '@baechan/ui/atoms/dialog';
import { SheetDialogContent } from '@baechan/ui/elements/dialog/SheetDialogContent';
import { FormRadioGroup } from '@baechan/ui/elements/form/FormRadioGroup';
import { FormTextarea } from '@baechan/ui/elements/form/FormTextarea';
import { useDelayedLoading } from '@baechan/ui/lib/hooks/useDelayedLoading';
import { ScrollUtil } from '@baechan/ui/lib/scroll/scroll.util';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { REPORT_DETAIL_MAX_LENGTH, REPORT_REASONS } from '@/entities/report/config/report.contract';
import type { ReportReason, ReportTarget } from '@/entities/report/model/report.dto';
import { ReportUtil } from '@/entities/report/utils/report.util';
import { useGlobalReportDialog } from '@/features/report/create/hooks/useGlobalReportDialog';
import { useReportForm } from '@/features/report/create/hooks/useReportForm';
import { MUTATION_PROGRESS_DELAY_MS } from '@/shared/config/const';
import { TEXTS } from '@/shared/config/texts';
import { useIsMobile } from '@/shared/hooks/useIsMobile';
import { useKeyboardInset } from '@/shared/hooks/useKeyboardInset';

/** 글·댓글을 신고하는 창 - RootLayout에 하나만 둔다. 카드 안에 두면 목록이 바뀔 때 창이 사라진다 */
export function GlobalReportDialog() {
  const { target, openCount, isOpen, close, handleClosed } = useGlobalReportDialog();

  if (!target) {
    return null;
  }

  return (
    <ReportDialog
      key={openCount}
      target={target}
      open={isOpen}
      onClose={close}
      onClosed={handleClosed}
    />
  );
}

interface ReportDialogProps {
  target: ReportTarget;
  open: boolean;
  onClose: () => void;
  onClosed: () => void;
}

/** 좁은 화면에서는 화면 키보드 바로 위에 붙고, 넓은 화면에서는 가운데에 뜬다. 이유 목록만 스크롤되고 제목과 버튼은 늘 보인다 */
function ReportDialog({ target, open, onClose, onClosed }: ReportDialogProps) {
  const { targetType } = target;
  const { form, submit, isDirty, submitCount, isPending } = useReportForm({
    target,
    isOpen: open,
    onClose,
  });
  const showPending = useDelayedLoading(isPending, MUTATION_PROGRESS_DELAY_MS);
  const isMobile = useIsMobile();
  const keyboardInset = useKeyboardInset();

  const renderReasonContent = (reason: ReportReason) => {
    if (reason === 'SELF_HARM') {
      return (
        <RevealedContent keyboardInset={keyboardInset} submitCount={submitCount}>
          <p
            role="status"
            className="rounded-md bg-bg-warning-weak px-3 py-2 text-xs text-fg-neutral"
          >
            {TEXTS.report.selfHarmNotice}
          </p>
        </RevealedContent>
      );
    }

    if (ReportUtil.needsDetail(reason)) {
      return (
        <RevealedContent keyboardInset={keyboardInset} submitCount={submitCount}>
          <FormTextarea
            name="detail"
            aria-label={TEXTS.report.detail}
            placeholder={TEXTS.report.detailPlaceholder[reason]}
            maxCount={REPORT_DETAIL_MAX_LENGTH}
            // 끄지(disabled) 않는다 - 초점이 빠져 폰 키보드가 내려가고, 보내지 못하면 다시 눌러야 한다
            readOnly={isPending}
            className="[&_textarea]:max-h-40 [&_textarea]:min-h-20"
          />
        </RevealedContent>
      );
    }

    return undefined;
  };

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
        // 고른 이유나 쓰던 글이 있으면 바깥을 잘못 눌러 잃지 않게 한다(docs/DECISIONS.md 2026-09-30 "바깥 클릭 닫기 정책")
        dismissOnOutsideClick={!isDirty}
        onCloseAutoFocus={onClosed}
        // 이유가 9개라 폰에서는 껍데기의 기본 상한(70dvh)보다 높게 쓴다
        style={
          isMobile
            ? { bottom: keyboardInset, maxHeight: `calc(92dvh - ${keyboardInset}px)` }
            : undefined
        }
        className={cn(!isMobile && 'max-w-md')}
        // 열려 있는 동안 하단 toast를 화면 맨 위로 보낸다(globals.css의 [data-toast-to-top]). 아래에 두면 이유를 덮는다
        data-toast-to-top={isMobile ? '' : undefined}
      >
        <div className="flex flex-col gap-1 px-5 pt-5 pb-3">
          <DialogTitle>{TEXTS.report.title(targetType)}</DialogTitle>
          <DialogDescription>{TEXTS.report.description(targetType)}</DialogDescription>
        </div>
        <FormProvider {...form}>
          <form
            onSubmit={submit}
            className="flex min-h-0 flex-1 flex-col"
            data-pending-grace={isPending && !showPending}
          >
            <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-2">
              <FormRadioGroup
                name="reason"
                label={TEXTS.report.reason}
                hideLabel
                options={REPORT_REASONS.map((reason) => ({
                  value: reason,
                  label: TEXTS.report.reasons[reason].label,
                  description: TEXTS.report.reasons[reason].description(targetType),
                  content: renderReasonContent(reason),
                }))}
              />
            </div>
            <div
              className={cn(
                'flex gap-2 border-t px-5 py-4 md:justify-end',
                isMobile && keyboardInset === 0 && 'pb-[calc(1rem+env(safe-area-inset-bottom))]'
              )}
            >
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
                    <span className="sr-only">{TEXTS.report.submitting}</span>
                  </span>
                ) : (
                  TEXTS.report.submit
                )}
              </Button>
            </div>
          </form>
        </FormProvider>
      </SheetDialogContent>
    </Dialog>
  );
}

interface RevealedContentProps {
  keyboardInset: number;
  submitCount: number;
  children: ReactNode;
}

/**
 * 고른 이유 바로 아래에 열리는 내용. 가려지지 않게 보이는 자리로 올린다 - 목록 맨 아래의 이유를 골랐을 때, 화면 키보드가 목록을
 * 줄였을 때, 설명 없이 눌러 칸 아래에 오류 글이 생겼을 때다
 */
function RevealedContent({ keyboardInset, submitCount, children }: RevealedContentProps) {
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(
    function revealContent() {
      contentRef.current?.scrollIntoView({ block: 'nearest', behavior: ScrollUtil.getBehavior() });
    },
    [keyboardInset, submitCount]
  );

  return <div ref={contentRef}>{children}</div>;
}
