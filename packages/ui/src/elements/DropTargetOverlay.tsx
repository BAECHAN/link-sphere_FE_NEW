import { ImagePlus } from 'lucide-react';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { DROP_TARGET_OVERLAY_RECIPE } from '@baechan/ui/recipes/DropTargetOverlay.recipe.gen';
import { useUiTexts } from '@baechan/ui/texts/UiTextsProvider';

type DragEventHandler = (e: React.DragEvent<HTMLElement>) => void;

export interface DropTargetOverlayProps {
  /** 파일을 놓으면 불려요. 파일은 `event.dataTransfer.files`에 있어요. */
  onDrop: DragEventHandler;
  /** 파일을 끌고 위에 있는 동안 계속 불려요. 여기서 `event.preventDefault()`를 불러야 놓을 수 있어요. */
  onDragOver: DragEventHandler;
  /** 파일을 끌고 영역 안으로 들어오면 불려요. */
  onDragEnter: DragEventHandler;
  /** 파일을 끌고 영역 밖으로 나가면 불려요. 여기서 덮개를 치워요. */
  onDragLeave: DragEventHandler;
}

// 히트박스는 점선 박스보다 상하로 넓게 잡아 실제 드랍 판정 영역을 확장한다(좌우는 페이지 패딩만큼만 - 그 이상 넓히면
// 모바일에서 가로 스크롤이 생긴다). 드래그 중에만 마운트하므로 평소엔 텍스트영역 클릭·포커스를 가리지 않는다.
//
// 덮개의 테두리 두께·색, 바탕, 모서리, 간격과 아이콘·안내 글의 크기·색은 부품 토큰(drop-target-overlay.tokens.json)의
// DROP_TARGET_OVERLAY_RECIPE가 갖는다. 여기에는 히트박스의 자리와 겹침 순서, 덮개의 자리와 겹침 순서, 포인터 통과,
// 세로로 쌓아 가운데 맞춤, 점선 모양만 둔다(docs/DESIGN-SYSTEM.md §5 "부품 토큰").
/** 이미지 파일을 끌고 왔을 때 놓을 자리를 덮어서 알려요. 파일을 끄는 동안에만 그려요. */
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
