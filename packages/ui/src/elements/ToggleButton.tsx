import { forwardRef } from 'react';
import { Button, type ButtonProps } from '@baechan/ui/atoms/button';
import { useClickGuard } from '@baechan/ui/lib/hooks/useClickGuard';

// 이런 버튼은 더블클릭하면 원래 상태로 돌아가 "눌렀는데 반영 안 됨"처럼 보이므로, `useClickGuard`(DOUBLE_CLICK_GUARD_MS
// 이내 재클릭 무시)를 내장해 호출부마다 가드를 직접 넣지 않게 한다.
/** 누를 때마다 상태를 뒤집는 버튼이에요. 더블클릭해도 한 번만 바뀌어요. 그 밖에는 `Button`과 같아요. */
export const ToggleButton = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ onClick, ...props }, ref) => {
    const canClick = useClickGuard();

    return (
      <Button
        ref={ref}
        {...props}
        onClick={(e) => {
          if (!canClick()) {
            return;
          }

          onClick?.(e);
        }}
      />
    );
  }
);
ToggleButton.displayName = 'ToggleButton';
