import { type ReactNode } from 'react';
import { PasswordInput } from '@baechan/ui/elements/PasswordInput';
import {
  get,
  useFormContext,
  useFormState,
  type FieldError,
  type FieldValues,
} from 'react-hook-form';
import { FormField } from '@baechan/ui/elements/form/FormField';
import { getFormFieldInputAria } from '@baechan/ui/lib/form/form-field-message';

export interface FormInputPasswordProps extends React.ComponentProps<'input'> {
  /** 폼에서 이 칸을 가리키는 이름이에요. 입력칸의 `id`로도 써요. */
  name: string;
  /** 입력칸 위의 이름표예요. 누르면 입력칸으로 초점이 가요. */
  label?: string;
  /** 입력칸 아래의 안내 글이에요. 검증 오류가 있으면 그 자리에 오류 글이 대신 나와요. */
  description?: string;
  /**
   * 안내 글이 없을 때도 한 줄 높이를 비워 둬요. 글이 나타날 때 아래 요소가 밀리지 않아요.
   * @default false
   */
  reserveDescriptionSpace?: boolean;
  /**
   * 검증에 걸려도 오류 글을 그리지 않아요. `belowInput`으로 같은 내용을 따로 알릴 때 써요. 제출은 그대로 막혀요.
   * @default false
   */
  hideErrorMessage?: boolean;
  // RHF는 제출 전엔 검증 자체를 건너뛰므로 제출 후에만 동작한다
  /** 이 칸의 값이 바뀔 때 함께 다시 검증할 칸의 이름이에요. 비밀번호를 고치면 확인 칸도 다시 볼 때 써요. */
  deps?: string[];
  /** 입력칸과 안내 글 사이에 그릴 내용이에요. 비밀번호 조건 목록을 둘 때 써요. */
  belowInput?: ReactNode;
  /**
   * 꼭 적어야 하는 칸임을 알려요. 이름표 옆에 별표가 붙어요. 값이 있는지 확인하는 일은 폼의 검증 규칙이 맡아요.
   * @default false
   */
  required?: boolean;
}

/** 이름표, 비밀번호 칸, 안내 글, 오류 글을 한 묶음으로 그려요. 입력한 값을 보는 버튼이 들어 있어요. */
export const FormInputPassword = ({
  name,
  label,
  className,
  description,
  reserveDescriptionSpace,
  hideErrorMessage,
  deps,
  belowInput,
  required,
  onBlur,
  'aria-describedby': describedBy,
  ...props
}: FormInputPasswordProps) => {
  // 값은 register로 DOM이 들고 있어 입력할 때마다 다시 그려지지 않는다(FormInput.tsx와 같은 방식)
  const { register } = useFormContext<FieldValues>();
  const { errors } = useFormState({ name, exact: true });
  const error = get(errors, name) as FieldError | undefined;
  const { onBlur: registerOnBlur, ...registration } = register(name, { deps });

  return (
    <FormField
      name={name}
      label={label}
      required={required}
      className={className}
      description={description}
      reserveDescriptionSpace={reserveDescriptionSpace}
      hideErrorMessage={hideErrorMessage}
    >
      <PasswordInput
        id={name}
        required={required}
        className={error ? 'border-stroke-critical-solid' : ''}
        {...getFormFieldInputAria({ name, error, description, hideErrorMessage, describedBy })}
        {...props}
        {...registration}
        // 호출자가 onBlur를 넘겨도 RHF의 blur 처리(touched)가 덮어써지지 않게 둘 다 부른다. register의
        // onBlur는 이벤트에서 입력칸을 읽으므로 이벤트를 그대로 넘긴다
        onBlur={(event) => {
          void registerOnBlur(event);
          onBlur?.(event);
        }}
      />
      {belowInput}
    </FormField>
  );
};
