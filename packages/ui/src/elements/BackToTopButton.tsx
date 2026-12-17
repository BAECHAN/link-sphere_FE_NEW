import { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';
import { Button } from '@baechan/ui/atoms/button';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { ScrollUtil } from '@baechan/ui/lib/scroll/scroll.util';
import { useUiTexts } from '@baechan/ui/texts/UiTextsProvider';
import { DURATION_MS } from '@baechan/ui/tokens';

// framer-motion의 AnimatePresence와 같은 fade+scale+slide 지속시간(ms) - exit
// 애니메이션이 끝날 때까지 마운트를 유지하려면 CSS transition 시간과 정확히 맞아야 한다.
// 그래서 아래 duration-d4 클래스와 같은 토큰을 읽는다.
const TRANSITION_MS = DURATION_MS.d4;

/**
 * 초점을 페이지 맨 앞으로 옮긴다 - 다음 Tab이 첫 요소로 간다. 그냥 blur하면 브라우저가 버튼이 있던 자리부터 이어
 * 가므로 body에 실제로 초점을 준다. body는 원래 초점을 받지 못해 그 순간만 tabindex를 붙인다.
 */
function moveFocusToPageStart() {
  document.body.setAttribute('tabindex', '-1');
  document.body.focus({ preventScroll: true });
  document.body.removeAttribute('tabindex');
}

/** 화면을 300px 넘게 내리면 오른쪽 아래에 나타나는 맨 위로 가기 버튼이에요. */
export function BackToTopButton() {
  const uiTexts = useUiTexts();
  const [isVisible, setIsVisible] = useState(false);
  // isVisible이 false가 된 뒤에도 exit 애니메이션이 끝날 때까지 DOM에 남겨둔다.
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      setIsVisible(window.scrollY > 300);
    };

    window.addEventListener('scroll', toggleVisibility);

    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  // 보이기 시작하면 렌더 중에 바로 마운트한다 - effect에서 켜면 null로 한 번 더 렌더된다
  // (https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes)
  if (isVisible && !shouldRender) {
    setShouldRender(true);
  }

  useEffect(() => {
    if (isVisible) {
      return;
    }

    // 다시 보이게 되면 cleanup이 이 타이머를 취소해 사라지지 않는다
    const hideTimeout = setTimeout(() => setShouldRender(false), TRANSITION_MS);

    return () => clearTimeout(hideTimeout);
  }, [isVisible]);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: ScrollUtil.getBehavior(),
    });
    // 맨 위에 닿으면 버튼이 사라진다 - 초점이 함께 사라지지 않게 먼저 옮긴다
    moveFocusToPageStart();
  };

  if (!shouldRender) {
    return null;
  }

  return (
    <div
      className={cn(
        'fixed bottom-20 right-6 z-nav md:bottom-6 transition-all duration-d4',
        // 보이는 상태로 바로 마운트되므로 처음 그려질 때만 숨김 상태에서 출발시켜 등장도
        // 움직이게 한다(@starting-style - framer-motion의 initial에 해당)
        'starting:opacity-0 starting:scale-[0.8] starting:translate-y-5',
        isVisible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-[0.8] translate-y-5'
      )}
    >
      <Button
        size="icon"
        onClick={scrollToTop}
        className="rounded-full h-12 w-12 shadow-s4 bg-bg-brand-solid hover:bg-bg-brand-solid/90 transition-all active:scale-95"
        aria-label={uiTexts.backToTopButton.label}
      >
        <ArrowUp className="h-6 w-6" />
      </Button>
    </div>
  );
}
