import { forwardRef, useRef } from 'react';
import { ImagePlus } from 'lucide-react';
import { Button } from '@baechan/ui/atoms/button';
import { useUiTexts } from '@baechan/ui/texts/UiTextsProvider';

interface ImageAttachmentButtonProps {
  /** 지금 첨부한 장수예요. */
  count: number;
  /** 첨부할 수 있는 장수예요. `count`가 이 값에 닿으면 버튼이 막혀요. */
  maxCount: number;
  /** 파일을 고르면 불려요. 고른 파일 전부를 받아요. 장수와 용량을 넘었는지는 여기서 확인해요. */
  onAttach: (files: FileList) => void;
}

// 첨부 버튼과 썸네일을 나눠 둬야 버튼은 폼의 도구 줄(취소·등록 버튼 옆)에, 썸네일은 그 위 줄에 따로 놓을 수 있다.
/** 이미지 파일을 고르는 버튼이에요. 고른 이미지는 `ImageAttachmentPreviews`가 그려요. */
export const ImageAttachmentButton = forwardRef<HTMLButtonElement, ImageAttachmentButtonProps>(
  function ImageAttachmentButton({ count, maxCount, onAttach }, ref) {
    const uiTexts = useUiTexts();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const isFull = count >= maxCount;

    return (
      <>
        <Button
          ref={ref}
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          disabled={isFull}
          title={uiTexts.imageAttachmentField.attach}
          className="h-11 gap-1 px-2 text-xs text-fg-neutral-muted hover:text-fg-neutral"
        >
          <ImagePlus className="h-4 w-4" />
          <span className="sm:hidden">
            {uiTexts.imageAttachmentField.attach} {count}/{maxCount}
          </span>
          <span className="hidden sm:inline">
            {uiTexts.imageAttachmentField.hint} {count}/{maxCount}
          </span>
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            if (e.target.files) {
              onAttach(e.target.files);
            }

            e.target.value = '';
          }}
        />
      </>
    );
  }
);

ImageAttachmentButton.displayName = 'ImageAttachmentButton';
