import type { ComponentProps } from 'react';
import { EyeOff } from 'lucide-react';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { HiddenLabel } from '@/features/appeal/create/ui/HiddenLabel';

interface HiddenBandProps extends ComponentProps<typeof HiddenLabel> {
  className?: string;
}

/** 목록의 카드 맨 위에 두는 띠. 이유만 알리고, 다시 봐 달라는 버튼은 눌러서 여는 글 화면에 있다 */
export function HiddenBand({ className, ...labelProps }: HiddenBandProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-1.5 bg-bg-warning-weak px-3 py-2 text-xs text-fg-neutral',
        className
      )}
    >
      <EyeOff aria-hidden="true" className="size-3.5 shrink-0 text-fg-warning" />
      <span className="min-w-0">
        <HiddenLabel {...labelProps} />
      </span>
    </div>
  );
}
