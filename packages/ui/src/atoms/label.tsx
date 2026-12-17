import { forwardRef } from 'react';
import * as LabelPrimitive from '@radix-ui/react-label';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@baechan/ui/lib/tailwind/utils';
import { LABEL_RECIPE } from '@baechan/ui/recipes/label.recipe.gen';

// 글자 크기·두께·간격은 부품 토큰(label.tokens.json)의 LABEL_RECIPE, 여기에는 배치와 짝 입력칸·묶음이 꺼졌을 때의 흐림만 둔다
const labelVariants = cva(
  `flex items-center select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50 ${LABEL_RECIPE.base}`
);

const Label = forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> & VariantProps<typeof labelVariants>
>(({ className, ...props }, ref) => (
  <LabelPrimitive.Root ref={ref} className={cn(labelVariants(), className)} {...props} />
));

Label.displayName = LabelPrimitive.Root.displayName;

export { Label };
