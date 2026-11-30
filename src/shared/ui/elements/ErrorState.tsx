import { ReactNode } from 'react';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { ERROR_STATE_RECIPE } from '@baechan/ui/recipes/ErrorState.recipe.gen';

export interface ErrorStateProps {
  children: ReactNode;
  className?: string;
}

/**
 * 목록/상세 조회 실패 시 보여주는 중앙 정렬 에러 문구
 *
 * `AsyncBoundary`의 `errorFallback`에 쓰는 것을 기본 형태로 상정한다.
 *
 * @example
 * ```tsx
 * <AsyncBoundary errorFallback={() => <ErrorState>{TEXTS.messages.error.fetchPosts}</ErrorState>}>
 * ```
 */
export function ErrorState({ children, className }: ErrorStateProps) {
  // 글자색과 위아래 여백은 부품 토큰(error-state.tokens.json)의 ERROR_STATE_RECIPE, 여기에는 가운데 정렬만 둔다
  return <div className={cn('text-center', ERROR_STATE_RECIPE.base, className)}>{children}</div>;
}
