import { ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { FORM_ALERT_RECIPE } from '@baechan/ui/recipes/FormAlert.recipe.gen';

export interface FormAlertProps {
  children: ReactNode;
  className?: string;
}

/**
 * 폼 제출이 실패했는데 특정 입력칸과는 무관할 때(요청 한도·네트워크·서버 오류 등) 제출 버튼 바로
 * 위에 남기는 안내. 입력칸 아래 에러(FormField의 text-destructive 문구)와 모양을 달리해 "폼 전체에
 * 대한 안내"로 읽히게 한다 - 시안 비교 후 박스 안(A안)으로 결정(docs/DECISIONS.md 2026-10-03).
 * 글자는 본문색이다 - 연한 빨간 배경 위 빨간 글자는 대비 4.14:1로 WCAG AA(4.5:1)에 못 미쳐
 * Storybook a11y 검사에 걸렸다. 위험 신호는 테두리·틴트·빨간 아이콘이 맡는다(A2 보정).
 *
 * 토스트와 달리 사라지지 않고 다음 제출이나 입력 수정까지 남는다. role="alert"라 화면 읽기
 * 프로그램이 나타나는 즉시 읽는다.
 *
 * @example
 * ```tsx
 * {submitError && <FormAlert>{submitError.message}</FormAlert>}
 * ```
 */
export function FormAlert({ children, className }: FormAlertProps) {
  // 상자의 색·테두리·여백·글자와 아이콘의 색·크기는 부품 토큰(form-alert.tokens.json)의 FORM_ALERT_RECIPE,
  // 여기에는 가로 배치, 아이콘을 첫 줄에 맞추는 여백과 줄어듦 막기, 긴 글이 상자를 넘지 않게 하는 본문 최소 너비만 둔다
  // (docs/DESIGN-SYSTEM.md §5 "부품 토큰")
  return (
    <div role="alert" className={cn('flex items-start', FORM_ALERT_RECIPE.root.base, className)}>
      <CircleAlert
        className={cn('mt-0.5 shrink-0', FORM_ALERT_RECIPE.icon.base)}
        aria-hidden="true"
      />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
