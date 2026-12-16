import { ReactNode } from 'react';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { useDelayedLoading } from '@baechan/ui/lib/hooks/useDelayedLoading';
import { LOADING_INDICATOR_DELAY_MS } from '@baechan/ui/lib/config/timing';

export interface DelayedFallbackProps {
  /** 기다린 뒤에 보일 로딩 표시예요. */
  children: ReactNode;
  /** 감싸는 요소에 더할 클래스예요. */
  className?: string;
  /**
   * 나타나기 전에 기다리는 시간(밀리초)이에요. 그 전에 끝나면 아예 보이지 않아요.
   * @default 500
   */
  delay?: number;
}

// 지연이 지난 뒤에는 페이드인으로 나타난다 - 지연 만료 직후 콘텐츠가 도착하는 경계
// 케이스(예: 지연 500ms에 응답 501ms)에서도 하드 엣지 없이 자연스럽게 사라진다.
/** 안에 든 로딩 표시를 조금 기다렸다 보여요. 금방 끝나는 일에서 깜빡이지 않게 해요. */
export function DelayedFallback({
  children,
  className,
  delay = LOADING_INDICATOR_DELAY_MS,
}: DelayedFallbackProps) {
  const showLoading = useDelayedLoading(true, delay);

  if (!showLoading) {
    return null;
  }

  return <div className={cn('animate-in fade-in duration-d4', className)}>{children}</div>;
}
