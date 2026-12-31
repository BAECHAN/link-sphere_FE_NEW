import { useController, useFormContext } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { Checkbox } from '@baechan/ui/atoms/checkbox';
import { Label } from '@baechan/ui/atoms/label';
import { FieldMessage } from '@baechan/ui/elements/FieldMessage';
import {
  getFormFieldInputAria,
  getFormFieldMessageId,
} from '@baechan/ui/lib/form/form-field-message';
import type { CreateAccount } from '@/entities/auth/model/auth.schema';
import { ROUTES_PATHS } from '@/shared/config/route-paths';
import { TEXTS } from '@/shared/config/texts';

const FIELD_NAME = 'agreesToGuidelines';

/** 가입할 때 꼭 켜야 하는 운영 원칙 동의. 이름표에 링크가 들어 공용 FormCheckbox(글자만 받는다)로는 그릴 수 없다 */
export function GuidelinesAgreementField({ disabled }: { disabled: boolean }) {
  const { control } = useFormContext<CreateAccount>();
  const { field, fieldState } = useController({ name: FIELD_NAME, control });
  // ref를 따로 꺼낸다 - field째로 읽으면 React 린트가 field 전체를 ref로 본다(react-hooks/refs)
  const { ref: fieldRef } = field;
  const { error } = fieldState;

  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2">
        <Checkbox
          // 검증에 걸리면 폼이 이 ref로 초점을 준다
          ref={fieldRef}
          id={FIELD_NAME}
          {...getFormFieldInputAria({
            name: FIELD_NAME,
            error,
            description: undefined,
            describedBy: undefined,
          })}
          required
          checked={field.value}
          onCheckedChange={field.onChange}
          disabled={disabled}
        />
        <Label htmlFor={FIELD_NAME} className="block py-1 leading-normal font-normal">
          {/* 같은 탭에서 열면 적던 내용이 사라진다 */}
          <Link
            to={ROUTES_PATHS.GUIDELINES}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2"
          >
            {TEXTS.guidelines.pageTitle}
          </Link>
          {TEXTS.auth.signup.agreeToGuidelines}
        </Label>
      </div>
      {error && (
        <FieldMessage id={getFormFieldMessageId(FIELD_NAME)} variant="error">
          {error.message}
        </FieldMessage>
      )}
    </div>
  );
}
