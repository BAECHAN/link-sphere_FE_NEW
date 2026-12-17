import { forwardRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@baechan/ui/lib/tailwind/utils';
import { BADGE_RECIPE } from '@baechan/ui/recipes/badge.recipe.gen';

// 종류별 색, 여백, 글자는 부품 토큰(packages/ui/tokens/components/badge.tokens.json)에서 만든 BADGE_RECIPE가 갖는다.
// 여기에는 배치(내용 폭, 줄바꿈·줄어듦 막기), 알약 모양, 넘침 숨김, 글자 선택 막기, 전환, 채운 종류의 투명 테두리,
// 아이콘의 크기·포인터 막기와 다른 부품과 함께 쓰는 키보드 초점·오류 링만 둔다(docs/DESIGN-SYSTEM.md §5 "부품 토큰").
const badgeVariants = cva(
  `inline-flex items-center justify-center rounded-full w-fit whitespace-nowrap shrink-0 select-none [&>svg]:size-3 [&>svg]:pointer-events-none focus-visible:border-stroke-focus-ring focus-visible:ring-stroke-focus-ring/50 focus-visible:ring-[3px] aria-invalid:ring-stroke-critical-solid/20 dark:aria-invalid:ring-stroke-critical-solid/40 aria-invalid:border-stroke-critical-solid transition-[color,box-shadow] overflow-hidden ${BADGE_RECIPE.base}`,
  {
    variants: {
      variant: {
        default: `border-transparent ${BADGE_RECIPE.variant.default}`,
        secondary: `border-transparent ${BADGE_RECIPE.variant.secondary}`,
        destructive: `border-transparent ${BADGE_RECIPE.variant.destructive}`,
        outline: BADGE_RECIPE.variant.outline,
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * 배지의 종류를 정해요.
   * @default default
   */
  variant?: NonNullable<VariantProps<typeof badgeVariants>['variant']>;
}

// 이름을 나눈 기준은 docs/FE-ARCHITECTURE.md §18
/** 누를 수 없는 작은 라벨이에요. 누르는 칩은 `ActionChip`이나 `FilterChip`을 써요. */
const Badge = forwardRef<HTMLDivElement, BadgeProps>(({ className, variant, ...props }, ref) => (
  <div ref={ref} className={cn(badgeVariants({ variant }), className)} {...props} />
));

Badge.displayName = 'Badge';

export { Badge };
