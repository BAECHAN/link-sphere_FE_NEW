import * as SwitchPrimitive from '@radix-ui/react-switch';

import { cn } from '@baechan/ui/lib/tailwind/utils';
import { SWITCH_RECIPE } from '@baechan/ui/recipes/switch.recipe.gen';
import { forwardRef } from 'react';

interface SwitchProps extends React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root> {
  /** 켜진 상태예요. 넘기면 상태를 쓰는 쪽이 가져요. `onCheckedChange`와 함께 써요. */
  checked?: boolean;
  /**
   * 처음 그릴 때의 상태예요. 상태를 `Switch`에 맡길 때만 써요.
   * @default false
   */
  defaultChecked?: boolean;
  /** 켜거나 끌 때마다 불려요. 새 상태를 받아요. */
  onCheckedChange?: (checked: boolean) => void;
  /**
   * 누르지 못하게 막아요.
   * @default false
   */
  disabled?: boolean;
}

const Switch = forwardRef<React.ElementRef<typeof SwitchPrimitive.Root>, SwitchProps>(
  ({ className, ...props }, ref) => (
    <SwitchPrimitive.Root
      ref={ref}
      className={cn(
        // 트랙의 켜짐·꺼짐 색과 크기는 부품 토큰(switch.tokens.json)의 SWITCH_RECIPE, 여기에는 배치·둥근 모양·
        // 키보드 초점 표시만 둔다. 투명한 테두리는 초점 때 테두리 색이 들어갈 자리다
        'peer inline-flex shrink-0 items-center rounded-full border border-transparent transition-colors outline-none disabled:cursor-not-allowed',
        SWITCH_RECIPE.root.base,
        'focus-visible:border-stroke-focus-ring focus-visible:ring-stroke-focus-ring/50 focus-visible:ring-[3px]',
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          'pointer-events-none block rounded-full ring-0 transition-transform data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0',
          SWITCH_RECIPE.thumb.base
        )}
      />
    </SwitchPrimitive.Root>
  )
);

Switch.displayName = SwitchPrimitive.Root.displayName;

export { Switch };
