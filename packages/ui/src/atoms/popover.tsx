import { forwardRef } from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';

import { cn } from '@baechan/ui/lib/tailwind/utils';
import { POPOVER_RECIPE } from '@baechan/ui/recipes/popover.recipe.gen';

interface PopoverProps extends React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Root> {
  /** 열림 상태예요. 넘기면 여닫는 일을 쓰는 쪽이 맡아요. `onOpenChange`와 함께 써요. */
  open?: boolean;
  /**
   * 처음 그릴 때의 열림 상태예요. 여닫는 일을 `Popover`에 맡길 때만 써요.
   * @default false
   */
  defaultOpen?: boolean;
  /** 열리거나 닫히려 할 때 불려요. 새 열림 상태를 받아요. */
  onOpenChange?: (open: boolean) => void;
}

const Popover: React.FC<PopoverProps> = PopoverPrimitive.Root;

const PopoverTrigger = PopoverPrimitive.Trigger;

interface PopoverContentProps extends React.ComponentPropsWithoutRef<
  typeof PopoverPrimitive.Content
> {
  /**
   * 버튼의 어느 쪽에 띄울지 정해요. 자리가 모자라면 반대쪽에 떠요.
   * @default bottom
   */
  side?: 'top' | 'right' | 'bottom' | 'left';
  /**
   * 버튼의 어느 쪽 끝에 맞출지 정해요.
   * @default center
   */
  align?: 'start' | 'center' | 'end';
  /**
   * 버튼과 창 사이의 간격(px)이에요.
   * @default 4
   */
  sideOffset?: number;
}

const PopoverContent = forwardRef<
  React.ElementRef<typeof PopoverPrimitive.Content>,
  PopoverContentProps
>(({ className, sideOffset = 4, ...props }, ref) => (
  <>
    {/* 바깥 첫 클릭은 창만 닫고 아래 요소로 전달하지 않는다. DropdownMenuContent의 오버레이와 같은 방식이다.
        pointerdown을 여기서 멈춰야 Radix가 바깥을 눌렀다고 보지 않아, 닫힌 뒤 초점이 버튼으로 돌아간다
        (@radix-ui/react-popover 1.4.0 dist/index.mjs의 hasInteractedOutsideRef).
        Portal은 asChild(Slot)라 자식을 하나만 받으므로 Content와 별도 Portal에 둔다. */}
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Close
        asChild
        onPointerDown={(event) => {
          event.stopPropagation();
          event.preventDefault();
        }}
        onClick={(event) => {
          // 더블클릭의 두 번째 클릭이 여기에 떨어져 열자마자 닫히는 것을 막는다(DropdownMenuContent와 같다)
          if (event.detail > 1) {
            event.preventDefault();
          }
        }}
      >
        <div aria-hidden="true" className="fixed inset-0 z-popover" />
      </PopoverPrimitive.Close>
    </PopoverPrimitive.Portal>
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        ref={ref}
        data-slot="popover-content"
        sideOffset={sideOffset}
        // 색·테두리·그림자·반경·여백은 부품 토큰(popover.tokens.json)의 POPOVER_RECIPE가 갖는다. 여기에는 폭, 높이 상한,
        // 겹침 순서, 움직임만 둔다(docs/DESIGN-SYSTEM.md §5)
        className={cn(
          'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-popover max-h-(--radix-popover-content-available-height) w-72 origin-(--radix-popover-content-transform-origin) overflow-x-hidden overflow-y-auto outline-hidden',
          POPOVER_RECIPE.base,
          className
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  </>
));

PopoverContent.displayName = PopoverPrimitive.Content.displayName;

export { Popover, PopoverTrigger, PopoverContent };
