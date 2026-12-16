import { forwardRef, ReactNode } from 'react';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { LABELED_DIVIDER_RECIPE } from '@baechan/ui/recipes/labeled-divider.recipe.gen';

export interface LabeledDividerProps extends React.ComponentPropsWithoutRef<'div'> {
  /** 두 선 사이에 놓을 글이에요. */
  children: ReactNode;
}

// 글의 색·크기와 간격, 선의 두께·색은 부품 토큰(labeled-divider.tokens.json)의 LABELED_DIVIDER_RECIPE가 갖는다. 여기에는
// 가로 배치와 세로 가운데 맞춤, 선의 높이 1px 자리와 남는 폭 채우기만 둔다. 선은 배경 칠이 아니라 1px 위 테두리로 그린다
// (docs/DESIGN-SYSTEM.md §5 "부품 토큰")
/** 가운데에 글이 든 가로 구분선이에요. */
export const LabeledDivider = forwardRef<HTMLDivElement, LabeledDividerProps>(
  ({ children, className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex items-center', LABELED_DIVIDER_RECIPE.root.base, className)}
      {...props}
    >
      <div className={cn('h-px flex-1', LABELED_DIVIDER_RECIPE.line.base)} />
      {children}
      <div className={cn('h-px flex-1', LABELED_DIVIDER_RECIPE.line.base)} />
    </div>
  )
);
LabeledDivider.displayName = 'LabeledDivider';
