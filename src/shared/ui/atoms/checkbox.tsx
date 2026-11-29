import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { Check } from 'lucide-react';

import { cn } from '@baechan/ui/lib/tailwind/utils';
import { CHECKBOX_RECIPE } from '@baechan/ui/recipes/checkbox.recipe.gen';
import { forwardRef } from 'react';

const Checkbox = forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(({ className, ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    className={cn(
      // 꺼짐·켜짐의 색과 크기는 부품 토큰(checkbox.tokens.json)의 CHECKBOX_RECIPE, 여기에는 배치와 키보드 초점·오류 표시만 둔다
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
      className="grid place-content-center text-current transition-none"
    >
      <Check className="size-3.5" />
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
));
Checkbox.displayName = CheckboxPrimitive.Root.displayName;

export { Checkbox };
