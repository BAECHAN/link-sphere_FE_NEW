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
          // 초점 선의 자리와 오류 색만 둔다(input.tsx와 같다)
          'flex field-sizing-content w-full text-base transition-[color] disabled:cursor-not-allowed md:text-sm',
          TEXTAREA_RECIPE.base,
          // 초점 선은 테두리에 겹쳐 그린다 - 틈을 두면 회색 테두리와 파란 선이 두 줄로 보인다. 선이 테두리를 덮으므로 오류면 선도 빨갛다
          '-outline-offset-1 aria-invalid:outline-stroke-critical-solid aria-invalid:border-stroke-critical-solid',
          className
        )}
        {...props}
      />
    );
  }
);

Textarea.displayName = 'Textarea';

export { Textarea };
