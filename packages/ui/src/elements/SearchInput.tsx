import { Input, InputProps } from '@baechan/ui/atoms/input';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { cva } from 'class-variance-authority';
import { forwardRef } from 'react';
import { SearchIcon } from 'lucide-react';

const searchInputVariants = cva('pl-8 pr-10', {
  variants: {
    variant: {
      filled:
        'bg-bg-neutral-muted/50 border-none transition-all focus:bg-bg-layer-basement focus:ring-1 focus:ring-stroke-brand-solid/20',
      // 테두리는 Input의 것을 그대로 쓰고 바탕만 채운다. 어두운 테마의 바탕은 Input의 것이 이긴다
      outline: 'bg-bg-layer-default',
    },
  },
  defaultVariants: {
    variant: 'filled',
  },
});

export interface SearchInputProps extends InputProps {
  /**
   * 칸의 모양이에요. `filled`는 테두리 없이 옅은 회색으로 채우고, `outline`은 흰 바탕에 테두리를 둘러요.
   * @default filled
   */
  variant?: 'filled' | 'outline';
}

/** 돋보기 아이콘이 든 검색창이에요. */
export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  ({ variant, className, ...props }, ref) => (
    <div className="relative w-full">
      <SearchIcon className="absolute left-2 top-2.5 size-4 text-fg-neutral-muted" />
      <Input ref={ref} className={cn(searchInputVariants({ variant }), className)} {...props} />
    </div>
  )
);
