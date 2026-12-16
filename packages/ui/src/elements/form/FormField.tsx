import { get, useFormState, type FieldError } from 'react-hook-form';
import { Label } from '@baechan/ui/atoms/label';
import { RequiredMark } from '@baechan/ui/atoms/required-mark';
import type { ReactNode } from 'react';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { FORM_FIELD_RECIPE } from '@baechan/ui/recipes/FormField.recipe.gen';
import {
  getFormFieldLabelId,
  getFormFieldMessageId,
  resolveFormFieldMessage,
} from '@baechan/ui/lib/form/form-field-message';

export interface FormFieldProps {
  /** 폼에서 이 칸을 가리키는 이름이에요. 이름표가 이 이름을 `id`로 가진 요소와 이어져요. */
  name: string;
  /** 입력 요소 위의 이름표예요. */
  label?: string;
  /**
   * 이름표 옆에 별표를 붙여요. 화면 낭독기에 알리려면 안에 든 입력 요소에도 `required`를 줘요.
   * @default false
   */
  required?: boolean;
  /** 묶음 전체를 감싸는 요소에 더할 클래스예요. */
  className?: string;
  /** 입력 요소 아래의 안내 글이에요. 검증 오류가 있으면 그 자리에 오류 글이 대신 나와요. */
  description?: string;
  /**
   * 안내 글의 종류를 정해요. `success`는 확인이 끝났음을 초록색으로 알려요.
   * @default default
   */
  descriptionVariant?: 'default' | 'success';
  /**
   * 안내 글이 없을 때도 한 줄 높이를 비워 둬요. 글이 나타날 때 아래 요소가 밀리지 않아요.
   * @default false
   */
  reserveDescriptionSpace?: boolean;
  /**
   * 검증에 걸려도 오류 글을 그리지 않아요. 같은 내용을 안에서 따로 알릴 때 써요. 제출은 그대로 막혀요.
   * @default false
   */
  hideErrorMessage?: boolean;
  /** 이름표와 안내 글 사이에 둘 입력 요소예요. */
  children?: ReactNode;
}

/** 입력 요소 하나에 이름표, 안내 글, 오류 글을 붙이는 틀이에요. */
export const FormField = ({
  name,
  label,
  required,
  children,
  className,
  description,
  descriptionVariant = 'default',
  reserveDescriptionSpace,
  hideErrorMessage,
}: FormFieldProps) => {
  // 에러만 구독한다 - 값을 구독하면(useController) 입력할 때마다 다시 그려진다
  const { errors } = useFormState({ name, exact: true });
  const error = get(errors, name) as FieldError | undefined;

  const visibleError = hideErrorMessage ? undefined : error;
  const message = resolveFormFieldMessage({ error, description, hideErrorMessage });
  // 검증 오류가 있으면 쓰는 쪽이 고른 종류보다 오류 색이 먼저다
  const messageVariant = visibleError ? 'error' : descriptionVariant;

  // 간격과 안내 글의 글자·색은 부품 토큰(form-field.tokens.json)의 FORM_FIELD_RECIPE, 여기에는 세로로 쌓는 배치만 둔다
  return (
    <div className={cn('flex flex-col', FORM_FIELD_RECIPE.root.base, className)}>
      {label && (
        <Label id={getFormFieldLabelId(name)} htmlFor={name}>
          <span>
            {label}
            {required && <RequiredMark />}
          </span>
        </Label>
      )}
      {children}
      {(message || reserveDescriptionSpace) && (
        // 왼쪽 2px 띄움(부품 토큰) - 입력칸 테두리 바로 아래 텍스트가 딱 붙어 시작하면 살짝
        // 답답해 보인다는 지적으로 추가(비밀번호 재설정 화면 검토 중 발견)
        <p
          id={getFormFieldMessageId(name)}
          className={cn(
            FORM_FIELD_RECIPE.message.base,
            FORM_FIELD_RECIPE.message.variant[messageVariant]
          )}
        >
          {message}
        </p>
      )}
    </div>
  );
};
