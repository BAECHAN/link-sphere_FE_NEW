import { ReactNode } from 'react';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { EMPTY_STATE_RECIPE } from '@baechan/ui/recipes/EmptyState.recipe.gen';

export interface EmptyStateProps {
  /** 가운데에 보일 안내 글이에요. */
  children: ReactNode;
  /** 감싸는 요소에 더할 클래스예요. 바탕과 테두리는 여기로 더해요. */
  className?: string;
}

/** 목록이나 검색 결과가 비었을 때 가운데에 안내 글을 보여요. */
export function EmptyState({ children, className }: EmptyStateProps) {
  // 글자색과 위아래 여백은 부품 토큰(empty-state.tokens.json)의 EMPTY_STATE_RECIPE, 여기에는 가운데 정렬만 둔다
  return <div className={cn('text-center', EMPTY_STATE_RECIPE.base, className)}>{children}</div>;
}
