import type { ReactNode } from 'react';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { FIELD_MESSAGE_RECIPE } from '@baechan/ui/recipes/FieldMessage.recipe.gen';

export interface FieldMessageProps {
  /** 입력 요소의 `aria-describedby`가 가리킬 이름이에요. */
  id?: string;
  /**
   * 글의 종류를 정해요. `error`는 고쳐야 할 이유를, `success`는 확인이 끝났음을 알려요.
   * @default default
   */
  variant?: 'default' | 'success' | 'error';
  /**
   * 글자 크기를 정해요. `sm`은 목록이나 좁은 칸처럼 이름표 없이 입력 요소만 둔 자리에 써요.
   * @default default
   */
  size?: 'default' | 'sm';
  /** 글에 더할 클래스예요. */
  className?: string;
  /** 보여 줄 글이에요. 비워 두면 한 줄 높이만 차지해요. */
  children?: ReactNode;
}

// role은 주지 않는다 - 칠 때마다 바뀌는 글을 화면 읽기 프로그램이 매번 읽지 않도록, 입력칸의 aria-describedby로만 잇는다
// (CharacterCount와 같은 방식). 왼쪽 2px 띄움은 입력칸 테두리 바로 아래에서 글이 딱 붙어 시작하면 답답해 보인다는 지적으로
// 넣었다(비밀번호 재설정 화면 검토 중 발견, FormField에서 옮겨 옴)
/** 입력 요소 바로 아래에 안내나 고칠 이유를 한 줄로 보여요. */
export function FieldMessage({
  id,
  variant = 'default',
  size = 'default',
  className,
  children,
}: FieldMessageProps) {
  // 글자·색·왼쪽 띄움은 모두 부품 토큰(field-message.tokens.json)의 FIELD_MESSAGE_RECIPE에 있다
  return (
    <p
      id={id}
      className={cn(
        FIELD_MESSAGE_RECIPE.base,
        FIELD_MESSAGE_RECIPE.size[size],
        FIELD_MESSAGE_RECIPE.variant[variant],
        className
      )}
    >
      {children}
    </p>
  );
}
