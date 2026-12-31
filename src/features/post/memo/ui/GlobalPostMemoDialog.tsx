import { Loader2 } from 'lucide-react';
import { FormProvider } from 'react-hook-form';
import { Button } from '@baechan/ui/atoms/button';
import { Dialog, DialogDescription, DialogTitle } from '@baechan/ui/atoms/dialog';
import { SheetDialogContent } from '@baechan/ui/elements/dialog/SheetDialogContent';
import { FormTextarea } from '@baechan/ui/elements/form/FormTextarea';
import { useDelayedLoading } from '@baechan/ui/lib/hooks/useDelayedLoading';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { POST_MEMO_MAX_LENGTH } from '@/entities/post/config/post.contract';
import { MUTATION_PROGRESS_DELAY_MS } from '@/shared/config/const';
import { TEXTS } from '@/shared/config/texts';
import { useIsMobile } from '@/shared/hooks/useIsMobile';
import { useKeyboardInset } from '@/shared/hooks/useKeyboardInset';
import type { PostMemoDialogTarget } from '@/features/post/memo/hooks/postMemoDialog.store';
import { useGlobalPostMemoDialog } from '@/features/post/memo/hooks/useGlobalPostMemoDialog';
import { usePostMemoForm } from '@/features/post/memo/hooks/usePostMemoForm';

/**
 * 나만 보는 메모를 적는 창 - RootLayout에 하나만 둔다. 카드 안에 두면 메모를 고쳐 검색 결과에서 빠진 카드와 함께 창이
 * 사라진다(GlobalPostBookmarkFolderDialog와 같은 이유).
 */
export function GlobalPostMemoDialog() {
  const { target, openCount, isOpen, close, handleCloseAutoFocus } = useGlobalPostMemoDialog();

  if (!target) {
    return null;
  }

  return (
    <PostMemoDialog
      key={openCount}
      postId={target.postId}
      memo={target.memo}
      open={isOpen}
      onClose={close}
      onCloseAutoFocus={handleCloseAutoFocus}
    />
  );
}

interface PostMemoDialogProps extends PostMemoDialogTarget {
  open: boolean;
  onClose: () => void;
  onCloseAutoFocus: (event: Event) => void;
}

/** 좁은 화면에서는 화면 키보드 바로 위에 붙고, 넓은 화면에서는 가운데에 뜬다(BookmarkFolderNameSheet와 같은 껍데기) */
function PostMemoDialog({ postId, memo, open, onClose, onCloseAutoFocus }: PostMemoDialogProps) {
  const { form, submit, isChanged, isPending, canSubmit } = usePostMemoForm({
    postId,
    memo,
    isOpen: open,
    onClose,
  });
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
        // 고치던 글이 있으면 바깥을 잘못 눌러 잃지 않게 한다(docs/DECISIONS.md 2026-09-30 "바깥 클릭 닫기 정책")
        dismissOnOutsideClick={!isChanged}
        onCloseAutoFocus={onCloseAutoFocus}
        style={isMobile ? { bottom: keyboardInset } : undefined}
        className={cn(
          'gap-4 p-5',
          isMobile && keyboardInset === 0 && 'pb-[calc(1.25rem+env(safe-area-inset-bottom))]'
        )}
      >
        <div className="flex flex-col gap-1">
          <DialogTitle>{TEXTS.post.memo.title}</DialogTitle>
          <DialogDescription>{TEXTS.post.memo.description}</DialogDescription>
        </div>
        <FormProvider {...form}>
          <form
            onSubmit={submit}
            className="flex flex-col gap-4"
            data-pending-grace={isPending && !showPending}
          >
            <FormTextarea
              autoFocus
              name="memo"
              aria-label={TEXTS.post.memo.title}
              placeholder={TEXTS.post.memo.placeholder}
              maxCount={POST_MEMO_MAX_LENGTH}
              // 끄지(disabled) 않는다 - 초점이 빠져 폰 키보드가 내려가고, 저장에 실패하면 다시 눌러야 한다
              readOnly={isPending}
              // 상한은 폰에서 키보드 위에 남는 높이 안에 제목과 버튼까지 들어가게 하는 값이다
              className="[&_textarea]:min-h-24 [&_textarea]:max-h-40"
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
                disabled={!canSubmit}
              >
                {showPending ? (
                  <span className="animate-in fade-in duration-d4">
                    <Loader2 className="size-4 animate-spin" />
                    <span className="sr-only">{TEXTS.common.saving}</span>
                  </span>
                ) : (
                  TEXTS.post.memo.save
                )}
              </Button>
            </div>
          </form>
        </FormProvider>
      </SheetDialogContent>
    </Dialog>
  );
}
