import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { TransformComponent, TransformWrapper } from 'react-zoom-pan-pinch';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@baechan/ui/atoms/dialog';
import { useUiTexts } from '@baechan/ui/texts/UiTextsProvider';
import { DURATION_MS } from '@baechan/ui/tokens';

// 인스타그램이 실제 공개한 기준값 - 이 범위 밖의 비율만 캔버스를 클램프한다(자르지 않고 object-contain).
const MIN_ASPECT_RATIO = 4 / 5; // 세로로 긴 한계
const MAX_ASPECT_RATIO = 1.91; // 가로로 긴 한계

// 확대 배율 - 두 번 누르면 2배, 손가락·ctrl+휠로는 4배까지(Fancybox Panzoom의 maxScale 기본값과 같다)
const MAX_ZOOM_SCALE = 4;
const DOUBLE_TAP_ZOOM_STEP = 1;
const TOUCH_POINTER_QUERY = '(pointer: coarse)';

// 터치 브라우저는 탭 뒤에 호환용 mousedown을 보낸다. 확대 라이브러리는 그것을 마우스 끌기의 시작으로 받아 두 번 탭으로
// 시작한 확대 애니메이션을 취소한다(1.06배에서 멈춘다, e2e image-viewer-zoom.mobile.spec.ts). 터치가 주 입력이면 손가락
// 끌기가 따로 있으니 마우스 왼쪽 버튼 끌기를 끈다
function isTouchPrimary(): boolean {
  return typeof window !== 'undefined' && window.matchMedia(TOUCH_POINTER_QUERY).matches;
}

function isJustClosedTransition(wasOpen: boolean, isOpen: boolean): boolean {
  return wasOpen && !isOpen;
}

export interface ImageViewerImage {
  src: string;
  alt: string;
}

interface ImageViewerProps {
  /** 열림 상태예요. */
  open: boolean;
  /** 닫으려 할 때 불려요. 여기서 `open`을 `false`로 바꿔요. */
  onClose: () => void;
  /** 볼 이미지예요. 이미지마다 주소(`src`)와 설명(`alt`)을 적어요. */
  images: ImageViewerImage[];
  /** 지금 보는 이미지가 몇 번째인지예요. 0부터 세요. */
  currentIndex: number;
  /** 다음으로 넘길 때 불려요. 화살표 키로 부를 때는 마지막 이미지에서도 불려서, 끝을 넘지 않게 쓰는 쪽이 막아요. */
  onNext: () => void;
  /** 이전으로 넘길 때 불려요. 화살표 키로 부를 때는 첫 이미지에서도 불려서, 0보다 작아지지 않게 쓰는 쪽이 막아요. */
  onPrev: () => void;
}

// 열림과 지금 보는 이미지는 쓰는 쪽이 속성으로 넘긴다 - 스토어와 히스토리를 모른다. 이 앱은 GlobalImageViewer.tsx가
// 스토어와 뒤로가기 오버레이 규약을 이어 준다.
/** 이미지를 화면 가득 크게 보여 주는 창이에요. 창 안에서 확대하고 옮길 수 있고, 여러 장이면 넘겨 볼 수 있어요. */
export function ImageViewer({
  open,
  onClose,
  images,
  currentIndex,
  onNext,
  onPrev,
}: ImageViewerProps) {
  const uiTexts = useUiTexts();
  const image = images[currentIndex] ?? null;
  const hasMultiple = images.length > 1;
  const hasNext = currentIndex < images.length - 1;
  const hasPrev = currentIndex > 0;

  // 비율은 그 비율을 잰 이미지 src와 함께 기억한다 - 이미지가 바뀌면(다음/이전) src가 달라
  // 자동으로 null이 되고 새 이미지의 onLoad를 다시 기다린다(effect로 리셋할 필요가 없다)
  const [loadedRatio, setLoadedRatio] = useState<{ src: string; ratio: number } | null>(null);
  const aspectRatio = loadedRatio && loadedRatio.src === image?.src ? loadedRatio.ratio : null;

  function handleImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    const { naturalWidth, naturalHeight, src } = e.currentTarget;
    const ratio = naturalWidth / naturalHeight;

    setLoadedRatio({
      src: image?.src ?? src,
      ratio: Math.min(Math.max(ratio, MIN_ASPECT_RATIO), MAX_ASPECT_RATIO),
    });
  }

  useEffect(
    function keyboardNavigationEffect() {
      if (!open || !hasMultiple) {
        return;
      }

      function handleKeyDown(e: KeyboardEvent) {
        if (e.key === 'ArrowRight') {
          onNext();
        } else if (e.key === 'ArrowLeft') {
          onPrev();
        }
      }
      window.addEventListener('keydown', handleKeyDown);

      return () => window.removeEventListener('keydown', handleKeyDown);
    },
    [open, hasMultiple, onNext, onPrev]
  );

  const prevButtonRef = useRef<HTMLButtonElement>(null);
  const nextButtonRef = useRef<HTMLButtonElement>(null);

  // 끝에 닿아 누르던 버튼이 막히면 브라우저가 초점을 버린다 - 이어서 넘길 수 있게 반대쪽 버튼으로 옮긴다
  useEffect(
    function keepFocusAtEdges() {
      const focused = document.activeElement;

      if (!hasNext && focused === nextButtonRef.current) {
        prevButtonRef.current?.focus();
      } else if (!hasPrev && focused === prevButtonRef.current) {
        nextButtonRef.current?.focus();
      }
    },
    [hasNext, hasPrev]
  );

  const wasOpenRef = useRef(false);

  useEffect(
    function fixStaleCursorAfterClose() {
      const wasOpen = wasOpenRef.current;

      wasOpenRef.current = open;

      if (!isJustClosedTransition(wasOpen, open)) {
        return;
      }

      // Chromium 한정 버그: ESC처럼 마우스가 실제로 움직이지 않고 닫히면,
      // document.elementFromPoint()는 정확한 대상(원래 썸네일)을 돌려주는데
      // 브라우저 내부 :hover/커서 캐시만 갱신되지 않아 이전 커서 상태가 그대로
      // 남는다. 합성 mousemove dispatch나 강제 reflow는 이 캐시를 갱신하지
      // 못하고, body의 cursor 값을 실제로 바꿨다가 되돌리는 것만 효과가 있다.
      // (Playwright로 실제 컴포넌트에 대해 확인: Chromium만 재현되고, Firefox·
      // WebKit은 애초에 이 문제가 없으며 이 처리를 해도 부작용 없음)
      // Radix가 닫힘 애니메이션(duration-d4) 종료 시점에야 body pointer-events를
      // 복원하므로, 그보다 뒤에 실행해야 한다.
      const timeoutId = window.setTimeout(() => {
        document.body.style.cursor = 'none';
        void document.body.offsetHeight;
        document.body.style.cursor = '';
      }, DURATION_MS.d6);

      return () => window.clearTimeout(timeoutId);
    },
    [open]
  );

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
      <DialogContent
        showCloseButton={false}
        onClick={onClose}
        // 창 바탕이 화면 전체를 덮어야 touch-none이 브라우저의 화면 전체 확대를 막는다. 창에 transform이 걸려 있어
        // 안의 fixed 버튼은 화면이 아니라 이 상자 기준으로 놓인다 - 창이 화면의 90%이던 때의 자리를 지키려고 5vw·5vh를 더했다
        className="flex h-screen w-screen max-w-none touch-none items-center justify-center gap-0 border-0 bg-transparent p-0 shadow-none sm:rounded-none"
      >
        <DialogTitle className="sr-only">{uiTexts.imageViewer.title}</DialogTitle>
        <DialogDescription className="sr-only">{uiTexts.imageViewer.description}</DialogDescription>
        {image && (
          // 이미지가 바뀌면 배율과 위치를 처음으로 되돌린다
          <TransformWrapper
            key={image.src}
            maxScale={MAX_ZOOM_SCALE}
            centerOnInit
            centerZoomedOut
            disablePadding
            // 휠만으로는 확대하지 않는다 - ctrl+휠(트랙패드 핀치)로 확대하고, 확대한 뒤 휠·두 손가락 스크롤은 옮기기다
            wheel={{ wheelDisabled: true }}
            trackPadPanning={{ disabled: false }}
            panning={{ allowLeftClickPan: !isTouchPrimary() }}
            doubleClick={{ mode: 'toggle', step: DOUBLE_TAP_ZOOM_STEP }}
          >
            <TransformComponent
              wrapperStyle={{ width: '100%', height: '100%' }}
              // 이미지를 누르는 동작은 확대·이동에 쓴다 - 창 바탕의 닫기로 번지지 않게 막는다
              contentProps={{ onClick: (e) => e.stopPropagation() }}
            >
              <img
                src={image.src}
                alt={image.alt}
                onLoad={handleImageLoad}
                style={aspectRatio ? { aspectRatio } : undefined}
                className="max-h-[80vh] max-w-[80vw] cursor-default object-contain rounded-md"
              />
            </TransformComponent>
          </TransformWrapper>
        )}
        {hasMultiple && (
          <>
            <button
              ref={prevButtonRef}
              type="button"
              disabled={!hasPrev}
              onClick={(e) => {
                e.stopPropagation();
                onPrev();
              }}
              className="fixed left-[calc(5vw+0.5rem)] top-1/2 -translate-y-1/2 rounded-full bg-bg-overlay/60 p-2 text-fg-on-overlay transition-colors hover:bg-bg-overlay/80 disabled:opacity-0"
            >
              <ChevronLeft className="size-5" />
              <span className="sr-only">{uiTexts.imageViewer.prev}</span>
            </button>
            <button
              ref={nextButtonRef}
              type="button"
              disabled={!hasNext}
              onClick={(e) => {
                e.stopPropagation();
                onNext();
              }}
              className="fixed right-[calc(5vw+0.5rem)] top-1/2 -translate-y-1/2 rounded-full bg-bg-overlay/60 p-2 text-fg-on-overlay transition-colors hover:bg-bg-overlay/80 disabled:opacity-0"
            >
              <ChevronRight className="size-5" />
              <span className="sr-only">{uiTexts.imageViewer.next}</span>
            </button>
            <span className="fixed bottom-[calc(5vh+1rem)] left-1/2 -translate-x-1/2 rounded-full bg-bg-overlay/60 px-3 py-1 text-xs text-fg-on-overlay">
              {currentIndex + 1} / {images.length}
            </span>
          </>
        )}
        <DialogClose
          className="fixed right-[calc(5vw+0.5rem)] top-[calc(5vh+1rem)] rounded-full bg-bg-overlay/60 p-2 text-fg-on-overlay transition-colors hover:bg-bg-overlay/80"
          onClick={(e) => e.stopPropagation()}
        >
          <X className="size-5" />
          <span className="sr-only">{uiTexts.common.close}</span>
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
