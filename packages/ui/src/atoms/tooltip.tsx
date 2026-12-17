import * as React from 'react';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';

import { cn } from '@baechan/ui/lib/tailwind/utils';
import { TOOLTIP_RECIPE } from '@baechan/ui/recipes/tooltip.recipe.gen';

interface TooltipProviderProps extends React.ComponentPropsWithoutRef<
  typeof TooltipPrimitive.Provider
> {
  /**
   * 마우스를 올린 뒤 툴팁이 뜨기까지 기다리는 시간(밀리초)이에요.
   * @default 700
   */
  delayDuration?: number;
  /**
   * 툴팁 하나가 닫힌 뒤 이 시간(밀리초) 안에 다른 툴팁으로 옮기면 기다리지 않고 바로 떠요.
   * @default 300
   */
  skipDelayDuration?: number;
}

const TooltipProvider: React.FC<TooltipProviderProps> = TooltipPrimitive.Provider;

interface TooltipProps extends React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Root> {
  /** 열림 상태예요. 넘기면 여닫는 일을 쓰는 쪽이 맡아요. `onOpenChange`와 함께 써요. */
  open?: boolean;
  /**
   * 처음 그릴 때의 열림 상태예요. 여닫는 일을 `Tooltip`에 맡길 때만 써요.
   * @default false
   */
  defaultOpen?: boolean;
  /** 열리거나 닫히려 할 때 불려요. 새 열림 상태를 받아요. */
  onOpenChange?: (open: boolean) => void;
  /** 이 툴팁만 기다리는 시간(밀리초)을 바꿔요. 넘기지 않으면 `TooltipProvider`의 값을 써요. */
  delayDuration?: number;
}

const Tooltip: React.FC<TooltipProps> = TooltipPrimitive.Root;

const TooltipTrigger = TooltipPrimitive.Trigger;

interface TooltipContentProps extends React.ComponentPropsWithoutRef<
  typeof TooltipPrimitive.Content
> {
  /**
   * 어느 쪽에 띄울지 정해요. 자리가 모자라면 반대쪽에 떠요.
   * @default top
   */
  side?: 'top' | 'right' | 'bottom' | 'left';
  /**
   * 누르는 요소의 어디에 맞출지 정해요.
   * @default center
   */
  align?: 'start' | 'center' | 'end';
  /**
   * 요소와 툴팁 사이의 간격(px)이에요.
   * @default 4
   */
  sideOffset?: number;
}

const TooltipContent = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  TooltipContentProps
>(({ className, sideOffset = 4, ...props }, ref) => (
  <TooltipPrimitive.Portal>
    <TooltipPrimitive.Content
      ref={ref}
      sideOffset={sideOffset}
      // 색·반경·여백은 부품 토큰(tooltip.tokens.json)의 TOOLTIP_RECIPE가 갖는다. 여기에는 겹침 순서, 움직임, 화면 폭으로
      // 갈리는 글자 크기만 둔다(docs/DESIGN-SYSTEM.md §5)
      className={cn(
        'z-popover overflow-hidden md:text-base text-xs select-none animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 origin-(--radix-tooltip-content-transform-origin)',
        TOOLTIP_RECIPE.base,
        className
      )}
      {...props}
    />
  </TooltipPrimitive.Portal>
));

TooltipContent.displayName = TooltipPrimitive.Content.displayName;

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
