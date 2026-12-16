import { forwardRef } from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { Button } from '@baechan/ui/atoms/button';

// type·children은 이 부품이 정한다 - 쓰는 쪽이 바꿀 수 없게 타입에서 뺀다(docs/DESIGN-SYSTEM-PRINCIPLES.md §1.4)
export interface ActionButtonProps extends Omit<
  React.ComponentPropsWithoutRef<'button'>,
  'type' | 'children'
> {
  /** 버튼에 보일 글이에요. */
  label: string;
  /** 누르면 불려요. */
  onClick: () => void;
  /** 버튼에 더할 클래스예요. */
  className?: string;
  /** 글 앞에 둘 `lucide-react` 아이콘이에요. */
  icon?: LucideIcon;
  /** 아이콘에 더할 클래스예요. 기본 크기는 16px이에요. */
  iconClassName?: string;
}

/** 바탕 없이 아이콘과 글만 보이는 버튼이에요. */
export const ActionButton = forwardRef<HTMLButtonElement, ActionButtonProps>(
  ({ label, onClick, className, icon: Icon, iconClassName, ...props }, ref) => (
    <Button
      ref={ref}
      {...props}
      type="button"
      variant="ghost"
      onClick={onClick}
      className={cn('flex items-center gap-1 transition-colors h-auto p-0', className)}
    >
      {Icon && <Icon className={cn('size-4', iconClassName)} />}
      <span>{label}</span>
    </Button>
  )
);
ActionButton.displayName = 'ActionButton';
