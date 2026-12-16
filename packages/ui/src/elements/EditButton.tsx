import { forwardRef } from 'react';
import { Pencil } from 'lucide-react';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { Button } from '@baechan/ui/atoms/button';

// type·children과 label에서 만드는 aria-label·title은 이 부품이 정한다 - 타입에서 빼고, 아래에서 나머지 속성을 먼저
// 펼친 뒤 다시 적어 넘겨받은 값이 이기지 못하게 한다. 하이픈이 든 aria-label은 타입에서 빼도 JSX에서 타입 오류가
// 나지 않아 펼치는 순서가 막는다(docs/DESIGN-SYSTEM-PRINCIPLES.md §1.4)
export interface EditButtonProps extends Omit<
  React.ComponentPropsWithoutRef<'button'>,
  'type' | 'children' | 'aria-label' | 'title'
> {
  /** 무엇을 고치는지 적어요. 화면 낭독기가 읽는 이름과 마우스를 올렸을 때의 힌트로 함께 써요. */
  label: string;
  /** 누르면 불려요. */
  onClick: () => void;
  /** 버튼에 더할 클래스예요. */
  className?: string;
}

// 호버 힌트는 PostCard 잠금 버튼처럼 브라우저 기본 title로 준다
/** 연필 아이콘만 든 수정 버튼이에요. */
export const EditButton = forwardRef<HTMLButtonElement, EditButtonProps>(
  ({ label, onClick, className, ...props }, ref) => (
    <Button
      ref={ref}
      {...props}
      type="button"
      variant="ghost"
      size="icon"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn('h-8 w-8 shrink-0 text-fg-neutral-muted', className)}
    >
      <Pencil className="h-4 w-4" />
    </Button>
  )
);
EditButton.displayName = 'EditButton';
