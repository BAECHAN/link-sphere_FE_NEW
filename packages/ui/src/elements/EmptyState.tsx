import { ReactNode } from 'react';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { EMPTY_STATE_RECIPE } from '@baechan/ui/recipes/EmptyState.recipe.gen';

export interface EmptyStateProps {
  /** 가운데에 보일 안내 글이에요. */
  children: ReactNode;
  /** 맨 위 옅은 원 안에 보일 아이콘이에요. */
  icon?: ReactNode;
  /** 안내 글 위에 굵게 보일 제목이에요. 문서 목차에 넣으려면 `<h2>` 같은 제목 요소로 감싸 넘겨요. */
  title?: ReactNode;
  /** 안내 글 아래에 둘 버튼이나 링크예요. */
  action?: ReactNode;
  /** 감싸는 요소에 더할 클래스예요. 바탕과 테두리는 여기로 더해요. */
  className?: string;
}

/** 목록이나 검색 결과가 비었을 때 가운데에 안내 글을 보여요. */
export function EmptyState({ children, icon, title, action, className }: EmptyStateProps) {
  const hasSlots = Boolean(icon || title || action);

  // 글자·색·여백은 부품 토큰(empty-state.tokens.json)의 EMPTY_STATE_RECIPE, 여기에는 가운데 정렬과 자리 배치, 자리 사이 간격,
  // 아이콘의 원 모양과 크기만 둔다
  return (
    <div className={cn('text-center', EMPTY_STATE_RECIPE.root.base, className)}>
      {hasSlots ? (
        <div className="flex flex-col items-center gap-4">
          {icon && (
            <span
              className={cn(
                'inline-flex items-center justify-center rounded-full [&>svg]:size-6',
                EMPTY_STATE_RECIPE.icon.base
              )}
              aria-hidden="true"
            >
              {icon}
            </span>
          )}
          <div className="flex flex-col items-center gap-1">
            {title && <div className={EMPTY_STATE_RECIPE.title.base}>{title}</div>}
            <div className={EMPTY_STATE_RECIPE.description.base}>{children}</div>
          </div>
          {action}
        </div>
      ) : (
        children
      )}
    </div>
  );
}
