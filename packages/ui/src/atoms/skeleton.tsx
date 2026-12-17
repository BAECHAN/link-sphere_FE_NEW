import { forwardRef } from 'react';

import { cn } from '@baechan/ui/lib/tailwind/utils';
import { SKELETON_RECIPE } from '@baechan/ui/recipes/skeleton.recipe.gen';

const Skeleton = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      aria-hidden="true"
      // 칸 색과 모서리는 부품 토큰(skeleton.tokens.json)의 SKELETON_RECIPE, 여기에는 깜빡이는 움직임만 둔다
      className={cn('animate-pulse', SKELETON_RECIPE.base, className)}
      {...props}
    />
  )
);

Skeleton.displayName = 'Skeleton';

export { Skeleton };
