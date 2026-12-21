import { Children, ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';
import { SentenceText } from '@baechan/ui/atoms/sentence-text';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { FORM_ALERT_RECIPE } from '@baechan/ui/recipes/FormAlert.recipe.gen';

export interface FormAlertProps {
  /**
   * 왜 실패했고 무엇을 하면 되는지 적은 글이에요. 링크도 넣을 수 있어요. 문자열로 넘긴 글은 좁을 때 문장 앞에서 줄이 바뀌고,
   * 링크는 한 덩어리로 줄을 옮겨요.
   */
  children: ReactNode;
  /** 상자에 더할 클래스예요. */
  className?: string;
}

// 입력칸 아래 에러(FormField의 위험 글자색 문구)와 모양을 달리해 "폼 전체에 대한 안내"로 읽히게 한다 - 시안 비교 후 박스
// 안(A안)으로 결정(docs/DECISIONS.md 2026-10-03). 글자는 본문색이다 - 연한 빨간 배경 위 빨간 글자는 대비 4.14:1로
// WCAG AA(4.5:1)에 못 미쳐 Storybook a11y 검사에 걸렸다. 위험 신호는 테두리·틴트·빨간 아이콘이 맡는다(A2 보정).
/** 폼을 보내지 못한 이유를 제출 버튼 위에 남겨요. 특정 입력칸의 잘못이 아닐 때 써요. */
export function FormAlert({ children, className }: FormAlertProps) {
  // 상자의 색·테두리·여백·글자와 아이콘의 색·크기는 부품 토큰(form-alert.tokens.json)의 FORM_ALERT_RECIPE,
  // 여기에는 가로 배치, 아이콘을 첫 줄에 맞추는 여백과 줄어듦 막기, 긴 글이 상자를 넘지 않게 하는 본문 최소 너비, 링크를 한
  // 덩어리로 묶는 것만 둔다(docs/DESIGN-SYSTEM.md §5 "부품 토큰")
  //
  // 문장 중간에서 줄이 넘어가지 않게, 맨 위에 놓인 문자열 자식을 문장 조각으로 그린다. 쓰는 쪽이 감싸게 두면 폼마다 빠뜨린다
  // (docs/FE-ARCHITECTURE.md §30). 다른 요소 안에 든 글은 쓰는 쪽이 정한 모양이라 건드리지 않는다
  return (
    <div role="alert" className={cn('flex items-start', FORM_ALERT_RECIPE.root.base, className)}>
      <CircleAlert
        className={cn('mt-0.5 shrink-0', FORM_ALERT_RECIPE.icon.base)}
        aria-hidden="true"
      />
      <div className="min-w-0 [&_a]:inline-block">
        {Children.map(children, (child) =>
          typeof child === 'string' ? <SentenceText>{child}</SentenceText> : child
        )}
      </div>
    </div>
  );
}
