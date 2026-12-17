import { forwardRef, useRef } from 'react';

import { cn } from '@baechan/ui/lib/tailwind/utils';
import { INPUT_RECIPE } from '@baechan/ui/recipes/input.recipe.gen';
import { Button } from '@baechan/ui/atoms/button';
import { useMergedRef } from '@baechan/ui/lib/hooks/useMergedRef';
import { useUiTexts } from '@baechan/ui/texts/UiTextsProvider';

import { X } from 'lucide-react';

export interface InputProps extends React.ComponentProps<'input'> {
  /** 넘기면 값이 있을 때 오른쪽에 지우기 버튼이 나와요. 눌렀을 때 불리고, 값은 쓰는 쪽에서 비워요. */
  onClear?: () => void;
  // value를 받지 않는 비제어 입력(RHF register)이 넘긴다
  /** 지우기 버튼을 보일지 직접 정해요. 넘기지 않으면 `value`가 비었는지로 정해요. `defaultValue`로 쓰는 칸에서 필요해요. */
  hasValue?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, onClear, hasValue, ...props }, ref) => {
    const uiTexts = useUiTexts();
    const inputRef = useRef<HTMLInputElement>(null);
    const mergedRef = useMergedRef(ref, inputRef);

    // clear 버튼은 값이 있을 때만 렌더되므로, 클릭한 순간 버튼 자신이 사라지며
    // 포커스가 <body>로 떨어진다 - 그래서 지운 뒤 입력창으로 포커스를 되돌린다.
    // 근거: https://scottaohara.github.io/clear-text-field-button/
    // ("...focus being placed into the text field.")
    const handleClear = () => {
      onClear?.();
      inputRef.current?.focus();
    };

    const showClear = onClear && (hasValue ?? Boolean(props.value));

    return (
      <>
        <input
          ref={mergedRef}
          type={type}
          // 입력칸만의 결정(색·테두리·높이·여백)은 부품 토큰(packages/ui/tokens/components/input.tokens.json)에서 만든
          // INPUT_RECIPE가 갖는다. 여기에는 배치, 입력칸 공통 글자 크기(모바일 16px), 파일 버튼의 모양 초기화, 다른 부품과
          // 함께 쓰는 키보드 초점·오류 표시만 둔다(docs/DESIGN-SYSTEM.md §5 "부품 토큰")
          className={cn(
            'w-full min-w-0 text-base transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed md:text-sm',
            INPUT_RECIPE.root.base,
            'focus-visible:border-stroke-focus-ring focus-visible:ring-stroke-focus-ring/50 focus-visible:ring-[3px]',
            'aria-invalid:ring-stroke-critical-solid/20 dark:aria-invalid:ring-stroke-critical-solid/40 aria-invalid:border-stroke-critical-solid',
            className
          )}
          {...props}
        />
        {showClear && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={handleClear}
            className={cn(
              'absolute right-1 top-1/2 -translate-y-1/2 rounded-full',
              INPUT_RECIPE['clear-button'].base
            )}
          >
            <X className="size-4" />
            <span className="sr-only">{uiTexts.input.clear}</span>
          </Button>
        )}
      </>
    );
  }
);

Input.displayName = 'Input';

export { Input };
