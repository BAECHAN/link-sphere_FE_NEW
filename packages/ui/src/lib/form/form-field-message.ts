import type { FieldError } from 'react-hook-form';

interface FormFieldMessageSource {
  error: FieldError | undefined;
  description: string | undefined;
  hideErrorMessage?: boolean;
}

interface FormFieldInputAriaSource extends FormFieldMessageSource {
  name: string;
  /** 쓰는 쪽이 입력칸에 직접 넘긴 aria-describedby */
  describedBy: string | undefined;
}

/** 입력칸 아래에 그릴 글. 오류 글이 안내 글보다 먼저다 */
export function resolveFormFieldMessage({
  error,
  description,
  hideErrorMessage,
}: FormFieldMessageSource): string | undefined {
  return (hideErrorMessage ? undefined : error?.message) ?? description;
}

/** FormField가 그리는 글의 id. 입력칸이 name을 id로 쓰므로 거기에 이어 붙인다 */
export function getFormFieldMessageId(name: string): string {
  return `${name}-message`;
}

/** FormField가 그리는 이름표의 id. 입력 요소가 여럿인 묶음(role="group")이 이 이름표를 자기 이름으로 쓴다 */
export function getFormFieldLabelId(name: string): string {
  return `${name}-label`;
}

/**
 * 입력칸이 자기 오류와 글을 화면 낭독기에 알리는 속성. 글이 없으면 빈 줄(reserveDescriptionSpace)을 가리키지 않는다.
 * 오류 글을 aria-describedby로 잇고 aria-invalid를 켜는 방식은 W3C 기법 ARIA21·ARIA1을 따른다
 * (https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA21, https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA1)
 */
export function getFormFieldInputAria({
  name,
  describedBy,
  ...source
}: FormFieldInputAriaSource): Pick<React.AriaAttributes, 'aria-invalid' | 'aria-describedby'> {
  const messageId = resolveFormFieldMessage(source) ? getFormFieldMessageId(name) : undefined;

  return {
    'aria-invalid': Boolean(source.error),
    'aria-describedby': [messageId, describedBy].filter(Boolean).join(' ') || undefined,
  };
}
