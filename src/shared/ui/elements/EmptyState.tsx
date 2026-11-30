import { ReactNode } from 'react';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { EMPTY_STATE_RECIPE } from '@baechan/ui/recipes/EmptyState.recipe.gen';

export interface EmptyStateProps {
  children: ReactNode;
  className?: string;
}

/**
 * 목록/검색 결과가 비어있을 때 보여주는 중앙 정렬 안내 문구
 *
 * `ErrorState`와 대칭 구조 — 배경·테두리 등 추가 스타일은 `className`으로 얹는다.
 *
 * @example
 * ```tsx
 * <EmptyState className="border rounded-lg bg-bg-neutral-muted/10">{TEXTS.messages.info.noPosts}</EmptyState>
 * ```
 */
export function EmptyState({ children, className }: EmptyStateProps) {
  // 글자색과 위아래 여백은 부품 토큰(empty-state.tokens.json)의 EMPTY_STATE_RECIPE, 여기에는 가운데 정렬만 둔다
  return <div className={cn('text-center', EMPTY_STATE_RECIPE.base, className)}>{children}</div>;
}
