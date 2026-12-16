import { Input, InputProps } from '@baechan/ui/atoms/input';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { forwardRef } from 'react';
import { SearchIcon } from 'lucide-react';

export type SearchInputProps = InputProps;

const inputVariant =
  'pl-8 pr-10 bg-bg-neutral-muted/50 border-none transition-all focus:bg-bg-layer-basement focus:ring-1 focus:ring-stroke-brand-solid/20';

/** 돋보기 아이콘이 든 검색창이에요. */
export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  ({ className, ...props }, ref) => (
    <div className="relative w-full">
      <SearchIcon className="absolute left-2 top-2.5 size-4 text-fg-neutral-muted" />
      <Input ref={ref} className={cn(inputVariant, className)} {...props} />
    </div>
  )
);
