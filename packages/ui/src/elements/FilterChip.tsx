import { forwardRef } from 'react';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { FILTER_CHIP_RECIPE } from '@baechan/ui/recipes/FilterChip.recipe.gen';
import { ToggleButton } from '@baechan/ui/elements/ToggleButton';

// type·children과 isActive에서 만드는 aria-pressed는 이 부품이 정한다 - 타입에서 빼고, 아래에서 나머지 속성을 먼저
// 펼친 뒤 다시 적어 넘겨받은 값이 이기지 못하게 한다. 하이픈이 든 aria-pressed는 타입에서 빼도 JSX에서 타입 오류가
// 나지 않아 펼치는 순서가 막는다(docs/DESIGN-SYSTEM-PRINCIPLES.md §1.4)
export interface FilterChipProps extends Omit<
  React.ComponentPropsWithoutRef<'button'>,
  'type' | 'children' | 'aria-pressed'
> {
  /** 칩에 보일 글이에요. */
  label: string;
  /** 켜졌는지예요. 화면 낭독기에도 켜짐과 꺼짐으로 전해져요. */
  isActive: boolean;
  /** 누르면 불려요. 여기서 `isActive`를 뒤집어요. */
  onClick: () => void;
  /** 켜졌을 때만 더할 클래스예요. 바탕색과 글자색을 정해요. */
  activeClassName: string;
  /** 칩에 더할 클래스예요. */
  className?: string;
  // 기본 button 속성이라 나머지 속성으로도 받지만, Storybook 자동 속성 표는 여기 직접 적은 속성만 보여 줘서 다시
  // 적는다(docs/DESIGN-SYSTEM-PRINCIPLES.md §1.4)
  /** 버튼의 `id`예요. */
  id?: string;
  /** 버튼의 `name`이에요. */
  name?: string;
}

/** 누를 때마다 켜지고 꺼지는 칩이에요. */
export const FilterChip = forwardRef<HTMLButtonElement, FilterChipProps>(
  ({ label, isActive, onClick, activeClassName, className, ...props }, ref) => (
    <ToggleButton
      ref={ref}
      {...props}
      type="button"
      variant="none"
      onClick={onClick}
      // 켜짐이 색으로만 보이면 화면 읽기 프로그램에 전달되지 않는다.
      // https://www.w3.org/WAI/ARIA/apg/patterns/button/
      aria-pressed={isActive}
      className={cn(
        // 여백·글자·테두리 두께, 켜졌을 때의 그림자, 꺼졌을 때의 색은 부품 토큰(filter-chip.tokens.json)의
        // FILTER_CHIP_RECIPE가 갖는다. 여기에는 알약 모양, 높이를 내용에 맞추는 덧칠, 전환, 누를 때 줄어드는 움직임,
        // 투명 테두리 색만 둔다(docs/DESIGN-SYSTEM.md §5 "부품 토큰"). 테두리는 켜졌을 때도 둔다 - 한쪽에만 있으면
        // 켜고 끌 때 폭이 2px 달라져 옆 칩이 움직인다
        // 2026-09-06, 사용자 확인 후 44px(모바일 터치 타깃) → 28px(데스크톱과 동일)로
        // 되돌림 — 시각적 일관성 우선 결정, docs/DECISIONS.md 참고
        'rounded-full h-auto border-transparent transition-all transform active:scale-95',
        FILTER_CHIP_RECIPE.base,
        isActive
          ? cn(activeClassName, FILTER_CHIP_RECIPE.variant.active)
          : FILTER_CHIP_RECIPE.variant.inactive,
        className
      )}
    >
      {label}
    </ToggleButton>
  )
);
FilterChip.displayName = 'FilterChip';
