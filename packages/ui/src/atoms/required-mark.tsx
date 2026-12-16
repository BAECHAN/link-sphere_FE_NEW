import { forwardRef } from 'react';

import { cn } from '@baechan/ui/lib/tailwind/utils';
import { REQUIRED_MARK_RECIPE } from '@baechan/ui/recipes/required-mark.recipe.gen';

type RequiredMarkProps = Omit<React.ComponentPropsWithoutRef<'span'>, 'children'>;

// `aria-hidden`을 주어 스크린리더가 "별표"라고 읽지 않게 하고, "필수" 안내 자체는
// 그 필드의 `<input required>` 속성에 맡긴다(W3C WAI: required 속성이 필수임을
// 프로그래밍적으로 알린다).
// 색과 간격은 부품 토큰(required-mark.tokens.json)의 REQUIRED_MARK_RECIPE에 있다.
// 왼쪽 바깥 여백 4px로 직접 간격을 준다 - `Label`(`packages/ui/src/atoms/label.tsx`)의
// 기본 `gap-2`(8px)에 기대지 않는다. 그 `gap-2`는 shadcn/ui 템플릿을 그대로 가져온 값이라
// 이 프로젝트에서 다자식 라벨(아이콘+텍스트 등) 용도로 실제로 쓰이게 되면 이 4px 요구사항과
// 충돌할 수 있다 - 그래서 호출부(`FormField`)가 라벨 텍스트와 이 마커를 하나의 span으로
// 묶어 `Label`에는 항상 단일 자식만 전달한다.
/** 꼭 채워야 하는 칸의 이름표 옆에 붙이는 별표예요. */
export const RequiredMark = forwardRef<HTMLSpanElement, RequiredMarkProps>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      aria-hidden="true"
      className={cn(REQUIRED_MARK_RECIPE.base, className)}
      {...props}
    >
      *
    </span>
  )
);
RequiredMark.displayName = 'RequiredMark';
