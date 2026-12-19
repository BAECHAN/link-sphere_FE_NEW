import { Input, InputProps } from '@baechan/ui/atoms/input';
import { ToggleButton } from '@baechan/ui/elements/ToggleButton';
import { useUiTexts } from '@baechan/ui/texts/UiTextsProvider';
import { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

// 지우기 버튼은 눈 모양 버튼과 같은 자리라 겹친다. 그래서 지우기 버튼을 켜는 두 속성은 받지 않는다
export type PasswordInputProps = Omit<InputProps, 'onClear' | 'hasValue'>;

/** 입력한 값을 보였다 가렸다 할 수 있는 비밀번호 칸이에요. */
export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ disabled, ...props }, ref) => {
    const uiTexts = useUiTexts();
    const [showPassword, setShowPassword] = useState(false);

    return (
      <div className="relative">
        <Input ref={ref} disabled={disabled} {...props} type={showPassword ? 'text' : 'password'} />
        <ToggleButton
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={() => setShowPassword((prev) => !prev)}
          disabled={disabled}
          className="absolute right-1 top-1/2 -translate-y-1/2 rounded-full text-fg-neutral-muted hover:text-fg-neutral"
        >
          {/* 버튼 이름이 "보기"와 "숨기기"로 바뀌어 상태를 알리므로 aria-pressed를 함께 두지 않는다. 둘 다 두면 "숨기기, 눌림"처럼
              겹쳐 읽힌다. 근거: https://www.w3.org/WAI/ARIA/apg/patterns/button/ (이름을 바꾸는 설계에는 aria-pressed가 필요 없다) */}
          {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          <span className="sr-only">
            {showPassword ? uiTexts.passwordInput.hide : uiTexts.passwordInput.show}
          </span>
        </ToggleButton>
      </div>
    );
  }
);
PasswordInput.displayName = 'PasswordInput';
