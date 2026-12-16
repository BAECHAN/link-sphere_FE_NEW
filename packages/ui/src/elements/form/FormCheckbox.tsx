import { useController, useFormContext, type FieldValues } from 'react-hook-form';
import { Checkbox } from '@baechan/ui/atoms/checkbox';
import { Label } from '@baechan/ui/atoms/label';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import {
  getFormFieldInputAria,
  getFormFieldMessageId,
} from '@baechan/ui/lib/form/form-field-message';

export interface FormCheckboxProps {
  /** 폼에서 이 칸을 가리키는 이름이에요. 체크박스의 `id`로도 써요. */
  name: string;
  /** 체크박스 옆의 이름표예요. 눌러도 켜지고 꺼져요. */
  label: string;
  /** 아래의 안내 글이에요. 검증 오류가 있으면 그 자리에 오류 글이 대신 나와요. */
  description?: string;
  /** 체크박스와 글을 감싸는 요소에 더할 클래스예요. */
  className?: string;
  /**
   * 누르지 못하게 막아요.
   * @default false
   */
  disabled?: boolean;
}

/** 폼의 켜짐/꺼짐 값 하나를 받는 체크박스예요. 이름표와 안내 글, 오류 글을 함께 그려요. */
export const FormCheckbox = ({
  name,
  label,
  description,
  className,
  disabled,
}: FormCheckboxProps) => {
  const { control } = useFormContext<FieldValues>();
  const { field, fieldState } = useController<FieldValues>({
    name,
    control,
  });
  // ref를 따로 꺼낸다 - field째로 읽으면 React 린트가 field 전체를 ref로 본다(react-hooks/refs)
  const { ref: fieldRef } = field;

  return (
    <div className={cn('space-y-1', className)}>
      <div className="flex items-center space-x-2">
        <Checkbox
          // 검증에 걸리면 폼이 이 ref로 초점을 준다
          ref={fieldRef}
          id={name}
          {...getFormFieldInputAria({
            name,
            error: fieldState.error,
            description,
            describedBy: undefined,
          })}
          checked={field.value as boolean}
          onCheckedChange={field.onChange}
          disabled={disabled}
        />
        <Label
          htmlFor={name}
          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
        >
          {label}
        </Label>
      </div>
      {fieldState.error ? (
        <p id={getFormFieldMessageId(name)} className="text-sm font-medium text-fg-critical">
          {fieldState.error.message}
        </p>
      ) : (
        description && (
          <p id={getFormFieldMessageId(name)} className="text-sm text-fg-neutral-muted">
            {description}
          </p>
        )
      )}
    </div>
  );
};
