import { ArrowUp, Loader2 } from 'lucide-react';
import { Button } from '@baechan/ui/atoms/button';
import { TEXTS } from '@/shared/config/texts';

interface NewCommentsButtonProps {
  count: number;
  isLoading: boolean;
  onClick: () => void;
}

/**
 * 댓글 목록 위에 겹쳐 뜨는 "새 댓글 N개 보기". 목록을 내려 읽어도 보이도록 navbar 바로 아래에 붙어 따라온다(PostList의
 * "적용 중" 알약과 같은 자리). 자리를 차지하지 않아 읽던 댓글이 밀리지 않고, 버튼 옆의 댓글은 그대로 눌린다. 부모가
 * relative여야 한다.
 */
export function NewCommentsButton({ count, isLoading, onClick }: NewCommentsButtonProps) {
  const Icon = isLoading ? Loader2 : ArrowUp;

  return (
    <div className="pointer-events-none absolute inset-x-0 -top-5 bottom-0 z-raised">
      <div className="sticky top-[calc(var(--navbar-height)+0.75rem)] flex justify-center animate-in fade-in duration-d4">
        <Button
          size="sm"
          onClick={onClick}
          aria-busy={isLoading}
          className="pointer-events-auto min-h-11 rounded-full shadow-s2 md:pointer-fine:min-h-0"
        >
          <Icon aria-hidden="true" className={isLoading ? 'animate-spin' : undefined} />
          {TEXTS.comment.list.showNew(count)}
        </Button>
      </div>
    </div>
  );
}
