import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { Check, Minus } from 'lucide-react';

import { cn } from '@baechan/ui/lib/tailwind/utils';
import { CHECKBOX_RECIPE } from '@baechan/ui/recipes/checkbox.recipe.gen';
import { forwardRef } from 'react';

interface CheckboxProps extends React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root> {
  /** 고른 상태예요. `true`, `false`, `"indeterminate"`(일부만 고름) 가운데 하나예요. `onCheckedChange`와 함께 쓰면 상태를 쓰는 쪽이 가져요. */
  checked?: CheckboxPrimitive.CheckedState;
  /**
   * 처음 그릴 때의 상태예요. 상태를 `Checkbox`에 맡길 때만 써요.
   * @default false
   */
  defaultChecked?: CheckboxPrimitive.CheckedState;
  /** 누를 때마다 불려요. 새 상태를 받아요. */
  onCheckedChange?: (checked: CheckboxPrimitive.CheckedState) => void;
  /**
   * 누르지 못하게 막아요.
   * @default false
   */
  disabled?: boolean;
}

const Checkbox = forwardRef<React.ElementRef<typeof CheckboxPrimitive.Root>, CheckboxProps>(
  ({ className, ...props }, ref) => (
    <CheckboxPrimitive.Root
      ref={ref}
      className={cn(
        // 꺼짐·켜짐·일부만 고름의 색과 크기는 부품 토큰(checkbox.tokens.json)의 CHECKBOX_RECIPE, 여기에는 배치와 키보드 초점·오류 표시만 둔다
        'peer shrink-0 transition-shadow outline-none disabled:cursor-not-allowed',
        CHECKBOX_RECIPE.base,
        'focus-visible:border-stroke-focus-ring focus-visible:ring-stroke-focus-ring/50 focus-visible:ring-[3px]',
        'aria-invalid:ring-stroke-critical-solid/20 dark:aria-invalid:ring-stroke-critical-solid/40 aria-invalid:border-stroke-critical-solid',
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="group/indicator grid place-content-center text-current transition-none"
      >
        {/* 상태를 Radix가 가질 때(defaultChecked)도 맞게 보이도록 아이콘은 data-state로 고른다 */}
        <Check className="size-3.5 group-data-[state=indeterminate]/indicator:hidden" />
        <Minus className="hidden size-3.5 group-data-[state=indeterminate]/indicator:block" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
);

Checkbox.displayName = CheckboxPrimitive.Root.displayName;

export { Checkbox };
