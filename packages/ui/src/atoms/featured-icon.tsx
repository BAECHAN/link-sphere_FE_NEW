import { forwardRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { type LucideIcon } from 'lucide-react';

import { cn } from '@baechan/ui/lib/tailwind/utils';
import { FEATURED_ICON_RECIPE } from '@baechan/ui/recipes/featured-icon.recipe.gen';

// 원의 크기와 종류별 바탕·아이콘 색은 부품 토큰(packages/ui/tokens/components/featured-icon.tokens.json)에서 만든
// FEATURED_ICON_RECIPE가 갖는다. 여기에는 원 모양, 가운데 정렬, 줄어듦 막기, 아이콘 크기만 둔다(docs/DESIGN-SYSTEM.md §5 "부품 토큰").
const featuredIconVariants = cva(
  `${FEATURED_ICON_RECIPE.base} rounded-full flex items-center justify-center shrink-0 [&>svg]:size-5`,
  {
    variants: {
      variant: FEATURED_ICON_RECIPE.variant,
    },
    defaultVariants: {
      variant: 'info',
    },
  }
);

export interface FeaturedIconProps extends Omit<React.ComponentPropsWithoutRef<'div'>, 'children'> {
  /** 원 안에 그릴 [lucide](https://lucide.dev) 아이콘 컴포넌트예요. `<Mail />`이 아니라 `Mail`을 넘겨요. */
  icon: LucideIcon;
  /**
   * 원과 아이콘의 색을 뜻에 맞춰 정해요.
   * @default info
   */
  variant?: NonNullable<VariantProps<typeof featuredIconVariants>['variant']>;
}

const FeaturedIcon = forwardRef<HTMLDivElement, FeaturedIconProps>(
  ({ icon: Icon, variant, className, ...props }, ref) => (
    <div ref={ref} className={cn(featuredIconVariants({ variant }), className)} {...props}>
      <Icon />
    </div>
  )
);

FeaturedIcon.displayName = 'FeaturedIcon';

export { FeaturedIcon, featuredIconVariants };
