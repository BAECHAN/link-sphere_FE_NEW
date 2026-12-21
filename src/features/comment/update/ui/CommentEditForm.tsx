import { useRef, useState } from 'react';
import { Button } from '@baechan/ui/atoms/button';
import { Textarea } from '@baechan/ui/atoms/textarea';
import { X, Check } from 'lucide-react';
import { Kbd } from '@baechan/ui/atoms/kbd';
import { MarkdownContent } from '@/shared/ui/elements/MarkdownContent';
import { ImageAttachmentButton } from '@baechan/ui/elements/ImageAttachmentButton';
import { ImageAttachmentPreviews } from '@baechan/ui/elements/ImageAttachmentPreviews';
import { FormAlert } from '@baechan/ui/elements/FormAlert';
import { TooltipWrapper } from '@baechan/ui/elements/TooltipWrapper';
import { DropTargetOverlay } from '@baechan/ui/elements/DropTargetOverlay';
import { CharacterCount } from '@baechan/ui/elements/CharacterCount';
import { FieldMessage } from '@baechan/ui/elements/FieldMessage';
import { LinkThumbnail } from '@baechan/ui/atoms/link-thumbnail';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { useDelayedLoading } from '@baechan/ui/lib/hooks/useDelayedLoading';
import { MUTATION_PROGRESS_DELAY_MS } from '@/shared/config/const';
import { TEXTS } from '@/shared/config/texts';
import { MAX_COMMENT_IMAGES } from '@/entities/comment/config/comment.contract';
import { MAX_COMMENT_CONTENT_HANGUL_CHARS } from '@/entities/comment/config/comment.const';
import { Comment } from '@/entities/comment/model/comment.schema';
import { useUpdateComment } from '@/features/comment/update/hooks/useUpdateComment';
import { useIsMobile } from '@/shared/hooks/useIsMobile';
import { ScrollUtil } from '@baechan/ui/lib/scroll/scroll.util';
import { PlatformUtil } from '@/shared/utils/platform.util';

interface CommentEditFormProps {
  comment: Comment;
  postId: string;
  onCancel: () => void;
  onSuccess: () => void;
}

export function CommentEditForm({ comment, postId, onCancel, onSuccess }: CommentEditFormProps) {
  const {
    form,
    onSubmit,
    contentValue,
    isUpdating,
    canSubmit,
    isOverLimit,
    contentLength,
    contentErrorId,
    contentCountId,
    failureMessage,
    imagePreviewUrls,
    imageStatuses,
    isDraggingOver,
    addFiles,
    handlePaste,
    handleDrop,
    handleDragOver,
    handleDragEnter,
    handleDragLeave,
    clearImage,
    discardAllImages,
  } = useUpdateComment({ comment, postId, onSuccess });
  const showPending = useDelayedLoading(isUpdating, MUTATION_PROGRESS_DELAY_MS);

  const { register } = form;
  const isMobile = useIsMobile();
  const linkMetadata = comment.linkMetadata;

  const containerRef = useRef<HTMLDivElement>(null);
  const attachButtonRef = useRef<HTMLButtonElement>(null);
  const [showValidationHighlight, setShowValidationHighlight] = useState(false);

  // ⌘/Ctrl+Enter로 빈 상태 제출 시, 토스트만으로는 어느 폼인지 알기 어려워 그 폼 자신을 화면
  // 중앙으로 스크롤하고 잠깐 강조한다.
  function highlightEmptyForm() {
    containerRef.current?.scrollIntoView({ behavior: ScrollUtil.getBehavior(), block: 'center' });
    setShowValidationHighlight(true);
    setTimeout(() => setShowValidationHighlight(false), 1300);
  }

  function handleCancel() {
    discardAllImages();
    onCancel();
  }

  // 마지막 이미지를 빼면 미리보기가 통째로 사라진다 - 초점이 함께 사라지지 않게 첨부 버튼으로 옮긴다. 이미지가 남으면
  // 미리보기 부품이 다음 빼기 버튼으로 옮긴다
  function handleRemoveImage(index: number) {
    clearImage(index);

    if (imagePreviewUrls.length === 1) {
      attachButtonRef.current?.focus();
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-2" noValidate>
      <div
        ref={containerRef}
        className={cn(
          'relative rounded-md transition-shadow duration-d6',
          isDraggingOver && 'ring-2 ring-stroke-brand-solid ring-offset-2'
        )}
      >
        {isDraggingOver && (
          <DropTargetOverlay
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
          />
        )}
        <Textarea
          aria-invalid={showValidationHighlight || isOverLimit}
          aria-label={TEXTS.ariaLabels.commentEditInput}
          aria-describedby={isOverLimit ? `${contentErrorId} ${contentCountId}` : undefined}
          autoFocus
          className="min-h-[80px] text-sm"
          placeholder={TEXTS.comment.form.editPlaceholder}
          {...register('content')}
          onPaste={handlePaste}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();

              // 저장 중에도 canSubmit은 false다 - 빈 폼으로 보고 강조하지 않게 먼저 끝낸다
              if (isUpdating) {
                return;
              }

              if (!canSubmit) {
                highlightEmptyForm();
              }

              onSubmit(e as unknown as React.FormEvent);
            }
          }}
        />
      </div>
      {/* 넘었을 때만 이유와 글자 수를 함께 보인다 — CommentForm과 같다 */}
      {isOverLimit && (
        <div className="flex items-start gap-2">
          <FieldMessage id={contentErrorId} variant="error" size="sm" className="min-w-0 flex-1">
            {TEXTS.validation.commentContentTooLong}
          </FieldMessage>
          <CharacterCount
            id={contentCountId}
            current={contentLength}
            max={MAX_COMMENT_CONTENT_HANGUL_CHARS}
            suffix={TEXTS.comment.form.contentCountSuffix}
            className="shrink-0"
          />
        </div>
      )}
      {contentValue && (
        <div className="rounded-md border bg-bg-neutral-muted/20 p-3 text-sm">
          <p className="text-xs text-fg-neutral-muted mb-1.5">{TEXTS.comment.form.preview}</p>
          <MarkdownContent content={contentValue} isMobile={isMobile} />
          {linkMetadata && contentValue.includes(linkMetadata.url) && (
            <a
              href={linkMetadata.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block mt-2 border rounded-lg overflow-hidden hover:border-stroke-brand-solid/50 transition-colors"
              style={{ maxWidth: '400px' }}
            >
              <LinkThumbnail src={linkMetadata.ogImage} alt={linkMetadata.title} />
              <div className="p-2 bg-bg-neutral-muted/30">
                {/* eslint-disable-next-line custom-tailwind/no-raw-title -- 외부 링크 메타데이터 제목, UI 제목 아님 */}
                <p className="text-xs font-semibold truncate">{linkMetadata.title}</p>
                {linkMetadata.description && (
                  <p className="text-xs text-fg-neutral-muted line-clamp-2 mt-0.5">
                    {linkMetadata.description}
                  </p>
                )}
                <p className="text-xs text-fg-neutral-muted truncate mt-1">{linkMetadata.url}</p>
              </div>
            </a>
          )}
        </div>
      )}
      <div className="space-y-2">
        <ImageAttachmentPreviews
          previewUrls={imagePreviewUrls}
          statuses={imageStatuses}
          onRemove={handleRemoveImage}
        />
        {failureMessage && <FormAlert>{failureMessage}</FormAlert>}
        {/* 작성 폼(CommentForm)과 같은 도구 줄 - 왼쪽 첨부, 오른쪽 취소·저장 */}
        <div className="flex items-center justify-between gap-2">
          <ImageAttachmentButton
            ref={attachButtonRef}
            count={imagePreviewUrls.length}
            maxCount={MAX_COMMENT_IMAGES}
            onAttach={addFiles}
          />
          <div className="flex gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleCancel}
              className="h-8 px-2 text-xs"
            >
              <X className="mr-1 h-3 w-3" />
              {TEXTS.comment.form.cancel}
            </Button>
            <TooltipWrapper
              content={!canSubmit && !isUpdating ? TEXTS.validation.commentOrImageRequired : null}
              disabled={!canSubmit}
            >
              <Button
                type="submit"
                size="sm"
                data-pending-grace={isUpdating && !showPending}
                disabled={!canSubmit}
                className="h-8 px-2 text-xs"
              >
                <Check className="mr-1 h-3 w-3" />
                {showPending ? TEXTS.comment.form.saving : TEXTS.comment.form.save}
                {!isMobile && (
                  <Kbd
                    className="font-sans pointer-coarse:hidden"
                    style={{
                      backgroundColor: 'var(--kbd-in-primary-bg)',
                      color: 'var(--kbd-in-primary-color)',
                    }}
                  >
                    {PlatformUtil.isMac()
                      ? TEXTS.shortcuts.commentSubmitMac
                      : TEXTS.shortcuts.commentSubmit}
                  </Kbd>
                )}
              </Button>
            </TooltipWrapper>
          </div>
        </div>
      </div>
    </form>
  );
}
