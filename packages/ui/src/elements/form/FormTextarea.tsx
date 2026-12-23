import { get, useFormContext, useFormState, useWatch, type FieldError } from 'react-hook-form';
import { Textarea } from '@baechan/ui/atoms/textarea';
import { CharacterCount } from '@baechan/ui/elements/CharacterCount';
import { FieldMessage } from '@baechan/ui/elements/FieldMessage';
import { FormField } from '@baechan/ui/elements/form/FormField';
import {
  getFormFieldInputAria,
  getFormFieldMessageId,
  resolveFormFieldMessage,
} from '@baechan/ui/lib/form/form-field-message';

export interface FormTextareaProps extends React.ComponentProps<'textarea'> {
  /** 폼에서 이 칸을 가리키는 이름이에요. 입력칸의 `id`로도 써요. */
  name: string;
  /** 입력칸 위의 이름표예요. 누르면 입력칸으로 초점이 가요. */
  label?: string;
  /** 입력칸 아래의 안내 글이에요. 검증 오류가 있으면 그 자리에 오류 글이 대신 나와요. */
  description?: string;
  /**
   * 가장 긴 길이예요. 주면 입력칸 아래 오른쪽에 `37 / 200`처럼 글자 수가 보여요. 앞뒤 공백은 빼고 세요. 넘게 적는 것을
   * 막지는 않으니 폼의 검증 규칙에도 적어요.
   */
  maxCount?: number;
  /**
   * 꼭 적어야 하는 칸임을 알려요. 이름표 옆에 별표가 붙어요. 값이 있는지 확인하는 일은 폼의 검증 규칙이 맡아요.
   * @default false
   */
  required?: boolean;
}

const getCountId = (name: string) => `${name}-count`;

/** 앞뒤 공백을 뺀 글자 수. `length`는 이모지 하나를 둘로 세서 글자(코드포인트) 단위로 센다 */
const countCharacters = (value: unknown) =>
  typeof value === 'string' ? [...value.trim()].length : 0;

// 글자 수는 입력할 때마다 바뀐다 - 값을 구독하는 일을 여기로 좁혀 입력칸은 다시 그리지 않는다
function FieldCharacterCount({ name, max }: { name: string; max: number }) {
  const current = useWatch({ name, compute: countCharacters });

  return (
    <CharacterCount
      id={getCountId(name)}
      current={current}
      max={max}
      className="ml-auto shrink-0"
    />
  );
}

// 값은 register로 DOM이 들고 있다 - FormInput과 같은 방식이다(docs/FE-ARCHITECTURE.md §16)
/** 이름표, 여러 줄 입력칸, 안내 글, 오류 글을 한 묶음으로 그려요. */
export const FormTextarea = ({
  name,
  label,
  className,
  description,
  maxCount,
  required,
  'aria-describedby': describedBy,
  ...props
}: FormTextareaProps) => {
  const { register } = useFormContext();
  const { errors } = useFormState({ name, exact: true });
  const error = get(errors, name) as FieldError | undefined;
  const hasCount = maxCount !== undefined;
  const message = resolveFormFieldMessage({ error, description });
  const countAndDescribedBy = [hasCount && getCountId(name), describedBy].filter(Boolean).join(' ');

  // 글과 글자 수를 한 줄에 나란히 두려고 글을 FormField 대신 여기서 그린다
  return (
    <FormField name={name} label={label} required={required} className={className} hideErrorMessage>
      <Textarea
        id={name}
        required={required}
        {...getFormFieldInputAria({ name, error, description, describedBy: countAndDescribedBy })}
        {...props}
        {...register(name)}
      />
      {(message || hasCount) && (
        <div className="flex items-start gap-2">
          {message && (
            <FieldMessage
              id={getFormFieldMessageId(name)}
              variant={error ? 'error' : 'default'}
              className="min-w-0 flex-1"
            >
              {message}
            </FieldMessage>
          )}
          {hasCount && <FieldCharacterCount name={name} max={maxCount} />}
        </div>
      )}
    </FormField>
  );
};
