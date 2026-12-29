import type { ReactNode } from 'react';
import { get, useFormContext, useFormState, useWatch, type FieldError } from 'react-hook-form';
import { FieldMessage } from '@baechan/ui/elements/FieldMessage';
import { getFormFieldMessageId } from '@baechan/ui/lib/form/form-field-message';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import type { SelectOptionType } from '@baechan/ui/lib/types/select-option';

export interface FormRadioOption extends SelectOptionType {
  /** 이름 아래에 작게 보일 설명이에요. */
  description?: string;
  /** 이 항목을 고른 동안 바로 아래에 보일 내용이에요. */
  content?: ReactNode;
}

export interface FormRadioGroupProps {
  /** 폼에서 이 묶음을 가리키는 이름이에요. 값은 고른 항목의 `value` 하나예요. */
  name: string;
  /** 묶음의 이름이에요. 항목 위에 보여요. */
  label: string;
  /**
   * 묶음의 이름을 화면에는 보이지 않고 화면 낭독기에만 읽히게 해요. 바로 위의 제목이 같은 말을 할 때 써요.
   * @default false
   */
  hideLabel?: boolean;
  /**
   * 고를 항목이에요. 항목마다 보일 이름(`label`)과 값(`value`)을 적어요. 이름 아래의 설명(`description`)과, 고른 동안 바로
   * 아래에 보일 내용(`content`)은 없어도 돼요.
   */
  options: FormRadioOption[];
  /**
   * 한 줄에 놓을 항목 수예요. `2`는 이름이 짧은 항목이 많을 때 써요.
   * @default 1
   */
  columns?: 1 | 2;
  /**
   * 모든 항목을 누르지 못하게 막아요. 고른 항목의 `content`에 든 입력칸도 함께 막혀요.
   * @default false
   */
  disabled?: boolean;
}

// 값은 register로 DOM이 들고 있다 - FormInput과 같은 방식이다(docs/FE-ARCHITECTURE.md §16). 고른 항목의 content를 그려야 해서
// 값도 구독한다
/** 여러 항목을 펼쳐 보이고 그 가운데 하나를 고르는 라디오 묶음이에요. */
export const FormRadioGroup = ({
  name,
  label,
  hideLabel,
  options,
  columns = 1,
  disabled,
}: FormRadioGroupProps) => {
  const { register } = useFormContext();
  const { errors } = useFormState({ name, exact: true });
  const selectedValue: unknown = useWatch({ name });
  const errorMessage = (get(errors, name) as FieldError | undefined)?.message;
  // 폼 전체를 막으면(useForm의 disabled) register가 disabled를 돌려준다 - 묶음도 함께 막아 흐리게 보인다
  const { disabled: isFormDisabled, ...registration } = register(name);
  const isDisabled = disabled || isFormDisabled;
  const isSingleColumn = columns === 1;

  return (
    <fieldset
      disabled={isDisabled}
      aria-describedby={errorMessage ? getFormFieldMessageId(name) : undefined}
      className="min-w-0"
    >
      <legend className={cn('text-sm font-medium', hideLabel ? 'sr-only' : 'mb-2')}>{label}</legend>
      {/* 오류 글은 항목 위에 둔다 - 검증에 걸리면 초점이 첫 항목으로 가는데, 항목이 많으면 맨 아래는 화면 밖이다 */}
      {errorMessage && (
        <FieldMessage id={getFormFieldMessageId(name)} variant="error" className="mb-2">
          {errorMessage}
        </FieldMessage>
      )}
      <div className={isSingleColumn ? '-mx-2' : 'grid grid-cols-2 gap-x-4 gap-y-2'}>
        {options.map(({ value, label: optionLabel, description, content }, index) => {
          // value로 짓지 않는다 - 공백이 든 값이면 aria-labelledby가 id 여럿으로 읽는다
          const id = `${name}-${index}`;

          return (
            <div key={value}>
              <label
                className={cn(
                  'flex text-sm',
                  description ? 'items-start' : 'items-center',
                  isSingleColumn ? 'gap-3 rounded-lg p-2' : 'gap-2',
                  isSingleColumn && !isDisabled && 'hover:bg-bg-transparent-pressed',
                  isDisabled && 'cursor-not-allowed opacity-50'
                )}
              >
                <input
                  type="radio"
                  id={id}
                  value={value}
                  // 라벨이 설명까지 감싸 눌리는 자리를 넓힌다 - 그대로 두면 설명도 이름으로 읽혀 둘을 나눠 잇는다
                  aria-labelledby={`${id}-label`}
                  aria-describedby={description ? `${id}-description` : undefined}
                  // outline-hidden은 강제 색상 모드에서 테두리를 그린다 - 링이 사라지는 그 모드에서도 초점 받은 하나만 보이게 한다.
                  // scroll-mt는 오류 글이 들어갈 자리다 - 폼은 첫 항목에 초점을 준 다음에 오류 글을 그려(react-hook-form 7.92.0
                  // handleSubmit), 스크롤되는 상자가 동그라미까지만 올라가면 그 위의 글이 가려진다
                  className={cn(
                    'accent-bg-brand-solid dark:scheme-dark shrink-0 rounded-full outline-none focus-visible:outline-hidden',
                    'focus-visible:ring-stroke-focus-ring/50 focus-visible:ring-[3px] disabled:cursor-not-allowed',
                    'scroll-mt-16',
                    isSingleColumn ? 'size-5' : 'size-4',
                    description && 'mt-0.5'
                  )}
                  {...registration}
                />
                <span className="min-w-0">
                  <span id={`${id}-label`} className={cn('block', description && 'font-medium')}>
                    {optionLabel}
                  </span>
                  {description && (
                    <span id={`${id}-description`} className="text-fg-neutral-muted block text-xs">
                      {description}
                    </span>
                  )}
                </span>
              </label>
              {content && selectedValue === value && (
                <div className={isSingleColumn ? 'pt-1 pr-2 pb-2 pl-10' : 'pt-2 pl-6'}>
                  {content}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </fieldset>
  );
};
