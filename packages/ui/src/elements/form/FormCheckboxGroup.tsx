import { Checkbox } from '@baechan/ui/atoms/checkbox';
import { useController, useFormContext, type FieldValues } from 'react-hook-form';
import type { SelectOptionType } from '@baechan/ui/lib/types/select-option';
import { FormField } from '@baechan/ui/elements/form/FormField';

export interface FormCheckboxGroupProps {
  /** 폼에서 이 묶음을 가리키는 이름이에요. 값은 고른 항목의 `value`를 모은 배열이에요. */
  name: string;
  /** 묶음 위의 이름표예요. */
  label?: string;
  /** 고를 항목이에요. 항목마다 보일 글(`label`)과 값(`value`)을 적어요. */
  options: SelectOptionType[];
  /**
   * 모든 항목을 누르지 못하게 막아요.
   * @default false
   */
  disabled?: boolean;
}

/** 여러 항목을 골라 배열 값 하나로 모으는 체크박스 묶음이에요. */
export const FormCheckboxGroup = ({ name, label, options, disabled }: FormCheckboxGroupProps) => {
  const { control, getValues } = useFormContext<FieldValues>();
  const { field } = useController<FieldValues>({
    name,
    control,
  });

  const selectedValues: string[] = (field.value as string[]) ?? [];

  const handleToggle = (value: string, checked: boolean) => {
    const currentValues: string[] = (getValues(name) as string[]) ?? [];
    const updated = checked ? [...currentValues, value] : currentValues.filter((v) => v !== value);
    field.onChange(updated);
  };

  return (
    <FormField name={name} label={label}>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {options.map((option) => (
          <div key={option.value} className="flex items-center space-x-2">
            <Checkbox
              id={`${name}-${option.value}`}
              name={name}
              checked={selectedValues.includes(option.value)}
              onCheckedChange={(checked) => handleToggle(option.value, !!checked)}
              disabled={disabled}
            />
            <label
              htmlFor={`${name}-${option.value}`}
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 select-none"
            >
              {option.label}
            </label>
          </div>
        ))}
      </div>
    </FormField>
  );
};
