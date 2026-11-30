import { ImagePlus } from 'lucide-react';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { DROP_TARGET_OVERLAY_RECIPE } from '@baechan/ui/recipes/DropTargetOverlay.recipe.gen';
import { useUiTexts } from '@baechan/ui/texts/UiTextsProvider';

type DragEventHandler = (e: React.DragEvent<HTMLElement>) => void;

export interface DropTargetOverlayProps {
  onDrop: DragEventHandler;
  onDragOver: DragEventHandler;
  onDragEnter: DragEventHandler;
  onDragLeave: DragEventHandler;
}

/**
 * 이미지 드래그오버 시 보여주는 히트박스 + 시각 오버레이 한 쌍
 *
 * `useImageAttachments`의 `isDraggingOver`가 true일 때만 부모(`position: relative`)
 * 안에 마운트해서 쓴다. 히트박스는 점선 박스보다 상하로 넓게 잡아 실제 드랍 판정
 * 영역을 확장한다(좌우는 페이지 패딩만큼만 - 그 이상 넓히면 모바일에서 가로 스크롤이
 * 생긴다). 드래그 중에만 마운트하므로 평소엔 텍스트영역 클릭·포커스를 가리지 않는다.
 *
 * 덮개의 테두리 두께·색, 바탕, 모서리, 간격과 아이콘·안내 글의 크기·색은 부품 토큰(drop-target-overlay.tokens.json)의
 * DROP_TARGET_OVERLAY_RECIPE가 갖는다. 여기에는 히트박스의 자리와 겹침 순서, 덮개의 자리와 겹침 순서, 포인터 통과,
 * 세로로 쌓아 가운데 맞춤, 점선 모양만 둔다(docs/DESIGN-SYSTEM.md §5 "부품 토큰").
 *
 * @example
 * ```tsx
 * {isDraggingOver && (
 *   <DropTargetOverlay
 *     onDrop={handleDrop}
 *     onDragOver={handleDragOver}
 *     onDragEnter={handleDragEnter}
 *     onDragLeave={handleDragLeave}
 *   />
 * )}
 * ```
 */
export function DropTargetOverlay({
  onDrop,
  onDragOver,
  onDragEnter,
  onDragLeave,
}: DropTargetOverlayProps) {
  const uiTexts = useUiTexts();

  return (
    <>
      <div
        className="absolute -inset-x-4 -inset-y-18 z-hitbox"
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragEnter={onDragEnter}
        onDragLeave={onDragLeave}
      />
      <div
        className={cn(
          'pointer-events-none absolute inset-0 z-raised flex flex-col items-center justify-center border-dashed',
          DROP_TARGET_OVERLAY_RECIPE.root.base
        )}
      >
        <ImagePlus className={DROP_TARGET_OVERLAY_RECIPE.icon.base} />
        <span className={DROP_TARGET_OVERLAY_RECIPE.label.base}>
          {uiTexts.dropTargetOverlay.message}
        </span>
      </div>
    </>
  );
}
