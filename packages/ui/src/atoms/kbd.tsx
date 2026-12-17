import { forwardRef } from 'react';

import { cn } from '@baechan/ui/lib/tailwind/utils';
import { KBD_RECIPE } from '@baechan/ui/recipes/kbd.recipe.gen';

const Kbd = forwardRef<HTMLElement, React.ComponentPropsWithoutRef<'kbd'>>(
  ({ className, ...props }, ref) => (
    <kbd
      ref={ref}
      data-slot="kbd"
      // 색·크기·여백·글자는 부품 토큰(kbd.tokens.json)의 KBD_RECIPE가 갖는다. 여기에는 배치, 글꼴, 아이콘 크기 고정,
      // 툴팁 안에 놓였을 때의 덧칠만 둔다(docs/DESIGN-SYSTEM.md §5)
      className={cn(
        'pointer-events-none inline-flex w-fit select-none items-center justify-center font-sans',
        KBD_RECIPE.base,
        "[&_svg:not([class*='size-'])]:size-3",
        '[[data-slot=tooltip-content]_&]:bg-bg-layer-basement/20 [[data-slot=tooltip-content]_&]:text-fg-on-neutral-solid dark:[[data-slot=tooltip-content]_&]:bg-bg-layer-basement/10',
        className
      )}
      {...props}
    />
  )
);

Kbd.displayName = 'Kbd';

const KbdGroup = forwardRef<HTMLElement, React.ComponentPropsWithoutRef<'kbd'>>(
  ({ className, ...props }, ref) => (
    <kbd
      ref={ref}
      data-slot="kbd-group"
      className={cn('inline-flex items-center gap-1', className)}
      {...props}
    />
  )
);

KbdGroup.displayName = 'KbdGroup';

export { Kbd, KbdGroup };
