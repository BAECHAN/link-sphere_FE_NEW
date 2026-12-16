import { ReactNode } from 'react';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { ERROR_STATE_RECIPE } from '@baechan/ui/recipes/ErrorState.recipe.gen';

export interface ErrorStateProps {
  /** 가운데에 보일 안내 글이에요. */
  children: ReactNode;
  /** 감싸는 요소에 더할 클래스예요. */
  className?: string;
}

/** 내용을 불러오지 못했을 때 그 자리 가운데에 안내 글을 보여요. */
export function ErrorState({ children, className }: ErrorStateProps) {
  // 글자색과 위아래 여백은 부품 토큰(error-state.tokens.json)의 ERROR_STATE_RECIPE, 여기에는 가운데 정렬만 둔다
  return <div className={cn('text-center', ERROR_STATE_RECIPE.base, className)}>{children}</div>;
}
