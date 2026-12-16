import { Spinner } from '@baechan/ui/atoms/spinner';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { useDelayedLoading } from '@baechan/ui/lib/hooks/useDelayedLoading';
import { LOADING_INDICATOR_DELAY_MS } from '@baechan/ui/lib/config/timing';

export interface CenteredSpinnerProps {
  /** 감싸는 요소에 더할 클래스예요. */
  className?: string;
  /** 도는 아이콘에 더할 클래스예요. 기본 크기는 40px이에요. */
  spinnerClassName?: string;
  /**
   * 나타나기 전에 기다리는 시간(밀리초)이에요. 그 전에 끝나면 아예 보이지 않아요.
   * @default 500
   */
  delay?: number;
}

/** 감싸는 요소의 가운데에 로딩 표시를 보여요. 금방 끝나면 보이지 않아 깜빡이지 않아요. */
export function CenteredSpinner({
  className,
  spinnerClassName,
  delay = LOADING_INDICATOR_DELAY_MS,
}: CenteredSpinnerProps) {
  const isDelayedLoading = useDelayedLoading(true, delay);

  if (!isDelayedLoading) {
    return null;
  }

  return (
    <div
      className={cn(
        'flex h-full w-full items-center justify-center p-10 animate-in fade-in duration-d4',
        className
      )}
    >
      <Spinner className={cn('size-10 animate-spin', spinnerClassName)} />
    </div>
  );
}
