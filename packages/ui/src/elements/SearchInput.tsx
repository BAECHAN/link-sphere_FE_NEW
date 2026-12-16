import { Input, InputProps } from '@baechan/ui/atoms/input';
import { Kbd } from '@baechan/ui/atoms/kbd';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { useKeydown } from '@baechan/ui/lib/hooks/useKeydown';
import { forwardRef, useRef } from 'react';
import { useMergedRef } from '@baechan/ui/lib/hooks/useMergedRef';
import { SearchIcon } from 'lucide-react';

export interface SearchInputProps extends InputProps {
  /** 누르면 검색창으로 초점이 가는 글쇠예요. 오른쪽 끝에 보여요. */
  shortcut?: string;
}

const inputVariant =
  'pl-8 pr-10 bg-bg-neutral-muted/50 border-none transition-all focus:bg-bg-layer-basement focus:ring-1 focus:ring-stroke-brand-solid/20';

const kbdVariant =
  'pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 select-none items-center gap-1 rounded border px-1.5 font-mono font-bold opacity-100 flex';
const kbdVariantSize = 'size-5';

/** 돋보기 아이콘이 든 검색창이에요. */
export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  ({ shortcut, className, ...props }, ref) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const mergedRef = useMergedRef(ref, inputRef);

    useKeydown({ key: shortcut ?? 'unreachable-key' }, () => {
      if (shortcut) {
        inputRef.current?.focus();
      }
    });

    return (
      <div className="relative w-full">
        <SearchIcon className="absolute left-2 top-2.5 size-4 text-fg-neutral-muted" />
        <Input ref={mergedRef} className={cn(inputVariant, className)} {...props} />
        {shortcut && !props.value && (
          <Kbd className={cn(kbdVariant, kbdVariantSize)}>
            <span className="text-xs">{shortcut}</span>
          </Kbd>
        )}
      </div>
    );
  }
);
