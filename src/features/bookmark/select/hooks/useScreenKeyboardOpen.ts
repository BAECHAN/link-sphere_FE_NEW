import { useEffect, useState } from 'react';

/**
 * 이만큼 넘게 줄면 화면 키보드로 본다. 주소창이 나타나며 줄어드는 높이와 가르려고 정한 값이다(외부 기준이 아니다,
 * docs/BOOKMARK.md §7).
 */
const KEYBOARD_MIN_HEIGHT_PX = 150;

function measure(viewport: VisualViewport) {
  // 두 손가락으로 확대해도 보이는 높이가 준다. 배율을 곱해 확대하기 전 크기로 비교한다
  return { width: viewport.width * viewport.scale, height: viewport.height * viewport.scale };
}

/**
 * 화면 키보드가 떠 있는지 — 창이 열린 뒤 본 가장 큰 높이보다 지금 보이는 높이가 크게 줄었는지로 판단한다. 키보드가
 * 뜨면 화면 자체를 줄이는 브라우저와 화면 위를 덮기만 하는 브라우저 모두 visualViewport는 준다
 * (https://developer.chrome.com/blog/viewport-resize-behavior). 입력칸에 커서가 있는지로 판단하지 않는 이유는 Android에서
 * 키보드만 내리면 커서가 입력칸에 남기 때문이다(docs/BOOKMARK.md §5 "창 높이").
 */
export function useScreenKeyboardOpen(enabled: boolean) {
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);

  useEffect(() => {
    const viewport = window.visualViewport;

    if (!enabled || !viewport) {
      return;
    }

    let base = measure(viewport);

    const handleResize = () => {
      const current = measure(viewport);
      const isRotated = Math.abs(current.width - base.width) > 1;

      if (isRotated || current.height > base.height) {
        base = current;
      }

      setIsKeyboardOpen(base.height - current.height > KEYBOARD_MIN_HEIGHT_PX);
    };

    viewport.addEventListener('resize', handleResize);

    return () => {
      viewport.removeEventListener('resize', handleResize);
      setIsKeyboardOpen(false);
    };
  }, [enabled]);

  return isKeyboardOpen;
}
