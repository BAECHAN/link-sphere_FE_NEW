import { forwardRef } from 'react';

import { cn } from '@baechan/ui/lib/tailwind/utils';
import { DIVIDER_RECIPE } from '@baechan/ui/recipes/divider.recipe.gen';

const Divider = forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="divider"
      // 선의 두께와 색은 부품 토큰(divider.tokens.json)의 DIVIDER_RECIPE, 여기에는 높이 1px 자리, 가로 폭, 줄어듦 막기만 둔다.
      // 선은 배경 칠이 아니라 1px 위 테두리로 그린다(docs/DESIGN-SYSTEM.md §5 "부품 토큰")
      className={cn('h-px w-full shrink-0', DIVIDER_RECIPE.base, className)}
      {...props}
    />
  )
);

Divider.displayName = 'Divider';

export { Divider };
