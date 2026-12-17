import { forwardRef } from 'react';

import { cn } from '@baechan/ui/lib/tailwind/utils';
import { TEXTAREA_RECIPE } from '@baechan/ui/recipes/textarea.recipe.gen';

const Textarea = forwardRef<HTMLTextAreaElement, React.ComponentProps<'textarea'>>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        data-slot="textarea"
        className={cn(
          // 색·테두리·여백은 부품 토큰(textarea.tokens.json)의 TEXTAREA_RECIPE, 여기에는 배치·입력칸 공통 글자 크기·
          // 키보드 초점·오류 표시만 둔다(input.tsx와 같다)
          'flex field-sizing-content w-full text-base transition-[color,box-shadow] outline-none disabled:cursor-not-allowed md:text-sm',
          TEXTAREA_RECIPE.base,
          'focus-visible:border-stroke-focus-ring focus-visible:ring-stroke-focus-ring/50 focus-visible:ring-[3px]',
          'aria-invalid:ring-stroke-critical-solid/20 dark:aria-invalid:ring-stroke-critical-solid/40 aria-invalid:border-stroke-critical-solid',
          className
        )}
        {...props}
      />
    );
  }
);

Textarea.displayName = 'Textarea';

export { Textarea };
