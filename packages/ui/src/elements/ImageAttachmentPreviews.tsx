import { X } from 'lucide-react';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { IMAGE_ATTACHMENT_PREVIEWS_RECIPE } from '@baechan/ui/recipes/ImageAttachmentPreviews.recipe.gen';
import { useUiTexts } from '@baechan/ui/texts/UiTextsProvider';

interface ImageAttachmentPreviewsProps {
  previewUrls: string[];
  onRemove: (index: number) => void;
}

/**
 * 첨부한 이미지 썸네일 목록과 하나씩 빼는 버튼. 첨부가 없으면 아무것도 그리지 않는다.
 * 첨부 버튼은 ImageAttachmentButton이 따로 맡는다.
 *
 * 목록의 간격, 틀의 테두리·모서리, 그림의 최대 높이·모서리, 빼기 버튼의 크기·색·그림자와 아이콘 크기는 부품 토큰
 * (image-attachment-previews.tokens.json)의 IMAGE_ATTACHMENT_PREVIEWS_RECIPE가 갖는다. 여기에는 목록의 줄바꿈 배치, 틀의 자리
 * 기준·인라인 블록 표시·넘침 보이기, 그림의 최대 폭과 맞춤, 빼기 버튼의 자리·둥근 끝·가운데 맞춤·호버 때 커지는 움직임·전환과
 * 그 시간만 둔다(docs/DESIGN-SYSTEM.md §5 "부품 토큰"). 빼기 버튼의 테두리는 없다(2026-11-28 게이트 5 ③라).
 */
export function ImageAttachmentPreviews({ previewUrls, onRemove }: ImageAttachmentPreviewsProps) {
  const uiTexts = useUiTexts();

  if (previewUrls.length === 0) {
    return null;
  }

  return (
    <div className={cn('flex flex-wrap', IMAGE_ATTACHMENT_PREVIEWS_RECIPE.root.base)}>
      {previewUrls.map((url, index) => (
        <div
          key={url}
          className={cn(
            'relative inline-block overflow-visible',
            IMAGE_ATTACHMENT_PREVIEWS_RECIPE.item.base
          )}
        >
          <img
            src={url}
            alt={uiTexts.imageAttachmentField.imageAt(index + 1)}
            className={cn('max-w-full object-contain', IMAGE_ATTACHMENT_PREVIEWS_RECIPE.image.base)}
          />
          <button
            type="button"
            onClick={() => onRemove(index)}
            title={uiTexts.imageAttachmentField.removeAt(index + 1)}
            className={cn(
              'absolute -top-2 -right-2 rounded-full',
              IMAGE_ATTACHMENT_PREVIEWS_RECIPE.remove.base,
              'hover:scale-110',
              'flex items-center justify-center transition-all duration-d3'
            )}
          >
            <X className={IMAGE_ATTACHMENT_PREVIEWS_RECIPE['remove-icon'].base} strokeWidth={2.5} />
          </button>
        </div>
      ))}
    </div>
  );
}
