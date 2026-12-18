import { forwardRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@baechan/ui/lib/tailwind/utils';
import { BADGE_RECIPE } from '@baechan/ui/recipes/badge.recipe.gen';

// 종류와 뜻(tone)별 색, 여백, 글자는 부품 토큰(packages/ui/tokens/components/badge.tokens.json)에서 만든 BADGE_RECIPE가 갖는다.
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
      // 뜻의 색은 모양마다 달라 아래 compoundVariants가 정한다
      tone: { positive: '', warning: '', critical: '', informative: '' },
    },
    // 모양의 색 뒤에 붙어 cn()에서 앞의 색을 덮는다. destructive 줄이 없어 그 종류는 tone을 함께 적어도 그대로다
    compoundVariants: [
      { variant: 'default', tone: 'positive', class: BADGE_RECIPE.variant['positive-default'] },
      { variant: 'default', tone: 'warning', class: BADGE_RECIPE.variant['warning-default'] },
      { variant: 'default', tone: 'critical', class: BADGE_RECIPE.variant['critical-default'] },
      {
        variant: 'default',
        tone: 'informative',
        class: BADGE_RECIPE.variant['informative-default'],
      },
      { variant: 'secondary', tone: 'positive', class: BADGE_RECIPE.variant['positive-secondary'] },
      { variant: 'secondary', tone: 'warning', class: BADGE_RECIPE.variant['warning-secondary'] },
      { variant: 'secondary', tone: 'critical', class: BADGE_RECIPE.variant['critical-secondary'] },
      {
        variant: 'secondary',
        tone: 'informative',
        class: BADGE_RECIPE.variant['informative-secondary'],
      },
      { variant: 'outline', tone: 'positive', class: BADGE_RECIPE.variant['positive-outline'] },
      { variant: 'outline', tone: 'warning', class: BADGE_RECIPE.variant['warning-outline'] },
      { variant: 'outline', tone: 'critical', class: BADGE_RECIPE.variant['critical-outline'] },
      {
        variant: 'outline',
        tone: 'informative',
        class: BADGE_RECIPE.variant['informative-outline'],
      },
    ],
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * 배지의 모양을 정해요. `destructive`는 2.0.0에서 없앨 예정이니 `tone="critical"`을 써요.
   * @default default
   */
  variant?: NonNullable<VariantProps<typeof badgeVariants>['variant']>;
  /** 상태의 뜻에 맞는 색으로 바꿔요. 적지 않으면 모양마다 정해진 기본 색이에요. `destructive`에는 적용되지 않아요. */
  tone?: NonNullable<VariantProps<typeof badgeVariants>['tone']>;
}

// 이름을 나눈 기준은 docs/FE-ARCHITECTURE.md §18
/** 누를 수 없는 작은 라벨이에요. 누르는 칩은 `ActionChip`이나 `FilterChip`을 써요. */
const Badge = forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant, tone, ...props }, ref) => (
    <div ref={ref} className={cn(badgeVariants({ variant, tone }), className)} {...props} />
  )
);

Badge.displayName = 'Badge';

export { Badge };
