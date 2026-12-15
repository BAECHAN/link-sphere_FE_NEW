import { forwardRef } from 'react';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { Button } from '@baechan/ui/atoms/button';
import { ACTION_CHIP_RECIPE } from '@baechan/ui/recipes/ActionChip.recipe.gen';

// type·children은 이 부품이 정한다 - 쓰는 쪽이 바꿀 수 없게 타입에서 뺀다(docs/DESIGN-SYSTEM-PRINCIPLES.md §1.4)
export interface ActionChipProps extends Omit<
  React.ComponentPropsWithoutRef<'button'>,
  'type' | 'children'
> {
  label: string;
  onClick: () => void;
  // 기본 button 속성이라 나머지 속성으로도 받지만, Storybook 자동 속성 표는 여기 직접 적은 속성만 보여 줘서 다시
  // 적는다(docs/DESIGN-SYSTEM-PRINCIPLES.md §1.4)
  'aria-label'?: string;
  /** 버튼에 붙는 클래스 — 쌓임 순서 등 위치 커스텀에 사용 */
  className?: string;
  /** 눈에 보이는 칩에 붙는 클래스 — 색상 커스텀에 사용 */
  labelClassName?: string;
}

/**
 * 누르면 동작을 실행하는 칩. 켜고 끄는 상태가 없다 - 상태를 켜고 끄면 `FilterChip`, 누를 수 없는
 * 라벨이면 `Badge`를 쓴다(docs/FE-ARCHITECTURE.md §18).
 *
 * 칩 모양은 그대로 두고 버튼의 py-0.5 -my-0.5로 누르는 영역만 24px 이상으로 넓힌다 - 카드 전체가
 * 링크인 자리에서는 WCAG 2.5.8 간격 예외를 받을 수 없어서다(docs/SEARCH.md).
 *
 * 눈에 보이는 칩의 색·테두리 두께·여백·간격·글자는 부품 토큰(action-chip.tokens.json)의 ACTION_CHIP_RECIPE가 갖는다. 여기에는
 * 버튼의 누르는 영역 덧칠·알약 모양·호버 묶음 이름, 칩의 배치, 폭을 내용에 맞춤, 줄어듦 막기, 알약 모양, 투명 테두리 색, 넘침
 * 자르기, 줄바꿈·글자 선택 막기, 전환, 호버 때 밑줄과 그 간격만 둔다(docs/DESIGN-SYSTEM.md §5 "부품 토큰").
 */
export const ActionChip = forwardRef<HTMLButtonElement, ActionChipProps>(
  ({ label, onClick, className, labelClassName, ...props }, ref) => (
    <Button
      ref={ref}
      {...props}
      type="button"
      variant="none"
      className={cn('group h-auto px-0 py-0.5 -my-0.5 rounded-full', className)}
      onClick={onClick}
    >
      <span
        className={cn(
          'inline-flex items-center justify-center w-fit shrink-0 overflow-hidden rounded-full border-transparent whitespace-nowrap select-none transition-[color,box-shadow] group-hover:underline underline-offset-2',
          ACTION_CHIP_RECIPE.base,
          labelClassName
        )}
      >
        {label}
      </span>
    </Button>
  )
);
ActionChip.displayName = 'ActionChip';
