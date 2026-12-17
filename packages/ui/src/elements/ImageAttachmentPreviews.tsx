import { useEffect, useRef } from 'react';
import { CircleAlert, X } from 'lucide-react';
import { Spinner } from '@baechan/ui/atoms/spinner';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { IMAGE_ATTACHMENT_PREVIEWS_RECIPE } from '@baechan/ui/recipes/ImageAttachmentPreviews.recipe.gen';
import { useUiTexts } from '@baechan/ui/texts/UiTextsProvider';

/** 이미지 위에 겹쳐 보일 상태예요. `uploading`은 올리는 중, `rejected`는 올릴 수 없어 빼야 하는 이미지예요. */
export type ImageAttachmentStatus = 'uploading' | 'rejected';

interface ImageAttachmentPreviewsProps {
  /** 첨부한 이미지의 주소예요. 이 순서대로 보여요. 비었으면 아무것도 그리지 않아요. 같은 주소를 두 번 넣지 않아요. */
  previewUrls: string[];
  /** 빼기 버튼을 누르면 불려요. 몇 번째 이미지인지(0부터) 받아요. */
  onRemove: (index: number) => void;
  /** 이미지마다 겹쳐 보일 상태예요. `previewUrls`와 같은 순서로 넘기고, 보일 것이 없으면 `undefined`를 넣어요. 안 넘기면 이미지만 보여요. */
  statuses?: (ImageAttachmentStatus | undefined)[];
}

// 목록의 간격, 틀의 테두리·모서리, 그림의 최대 높이·모서리, 빼기 버튼의 크기·색·그림자와 아이콘 크기, 상태 덮개의 색·모서리와
// 그 위 표시의 크기·색은 부품 토큰(image-attachment-previews.tokens.json)의 IMAGE_ATTACHMENT_PREVIEWS_RECIPE가 갖는다. 여기에는
// 목록의 줄바꿈 배치, 틀의 자리 기준·인라인 블록 표시·넘침 보이기, 그림의 최대 폭과 맞춤, 덮개의 자리, 거절된 틀의 바깥 고리,
// 빼기 버튼의 자리·둥근 끝·가운데 맞춤·호버 때 커지는 움직임·전환과 그 시간만 둔다(docs/DESIGN-SYSTEM.md §5 "부품 토큰").
// 빼기 버튼의 테두리는 없다(2026-11-28 게이트 5 ③라).
/** 첨부한 이미지를 작게 보여 주고 하나씩 뺄 수 있게 해요. */
export function ImageAttachmentPreviews({
  previewUrls,
  onRemove,
  statuses,
}: ImageAttachmentPreviewsProps) {
  const uiTexts = useUiTexts();
  const listRef = useRef<HTMLDivElement>(null);
  const removedIndexRef = useRef<number | null>(null);

  // 누른 버튼은 이미지와 함께 사라진다 - 같은 자리로 당겨 온 이미지(마지막이었으면 그 앞)의 빼기 버튼으로 초점을 옮긴다.
  // 쓰는 쪽이 이미 다른 곳으로 옮겼으면 그대로 둔다. 남은 이미지가 없을 때는 쓰는 쪽이 옮긴다
  useEffect(
    function focusNextRemoveButton() {
      const removedIndex = removedIndexRef.current;

      removedIndexRef.current = null;

      if (removedIndex === null || document.activeElement !== document.body) {
        return;
      }

      const removeButtons = listRef.current?.querySelectorAll('button');

      removeButtons?.[Math.min(removedIndex, removeButtons.length - 1)]?.focus();
    },
    // 배열이 아니라 장수로 본다 - 쓰는 쪽이 그릴 때마다 새 배열을 넘기면 아직 빠지기 전에 돌아 버린다
    [previewUrls.length]
  );

  function handleRemove(index: number) {
    removedIndexRef.current = index;
    onRemove(index);
  }

  if (previewUrls.length === 0) {
    return null;
  }

  return (
    <div ref={listRef} className={cn('flex flex-wrap', IMAGE_ATTACHMENT_PREVIEWS_RECIPE.root.base)}>
      {previewUrls.map((url, index) => (
        <div
          key={url}
          className={cn(
            'relative inline-block overflow-visible',
            IMAGE_ATTACHMENT_PREVIEWS_RECIPE.item.base,
            statuses?.[index] === 'rejected' && [
              IMAGE_ATTACHMENT_PREVIEWS_RECIPE.item.variant.rejected,
              'ring-1 ring-stroke-critical-solid',
            ]
          )}
        >
          <img
            src={url}
            alt={uiTexts.imageAttachmentField.imageAt(index + 1)}
            className={cn('max-w-full object-contain', IMAGE_ATTACHMENT_PREVIEWS_RECIPE.image.base)}
          />
          {statuses?.[index] && (
            <div
              className={cn(
                'absolute inset-0 flex items-center justify-center',
                IMAGE_ATTACHMENT_PREVIEWS_RECIPE.cover.base
              )}
            >
              {statuses[index] === 'uploading' ? (
                <Spinner
                  aria-label={uiTexts.imageAttachmentField.uploadingAt(index + 1)}
                  className={IMAGE_ATTACHMENT_PREVIEWS_RECIPE['cover-spinner'].base}
                />
              ) : (
                <CircleAlert
                  role="img"
                  aria-label={uiTexts.imageAttachmentField.rejectedAt(index + 1)}
                  className={IMAGE_ATTACHMENT_PREVIEWS_RECIPE['cover-alert'].base}
                />
              )}
            </div>
          )}
          <button
            type="button"
            onClick={() => handleRemove(index)}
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
