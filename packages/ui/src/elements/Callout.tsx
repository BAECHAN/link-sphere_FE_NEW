import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cva } from 'class-variance-authority';
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';

import { cn } from '@baechan/ui/lib/tailwind/utils';
import { CALLOUT_RECIPE } from '@baechan/ui/recipes/Callout.recipe.gen';

// 뜻별 바탕·선·아이콘색, 여백, 글자는 부품 토큰(callout.tokens.json)의 CALLOUT_RECIPE가 갖는다. 여기에는 가로 배치, 아이콘을
// 첫 줄에 맞추는 여백과 줄어듦 막기, 긴 글이 상자를 넘지 않게 하는 최소 너비, 제목·설명·버튼 사이 간격만 둔다
// (docs/DESIGN-SYSTEM.md §5 "부품 토큰"). 고르는 축이 뜻 하나라 이름은 variant다(docs/DESIGN-SYSTEM-PRINCIPLES.md §1.4)
const calloutVariants = cva(`flex items-start ${CALLOUT_RECIPE.root.base}`, {
  variants: {
    variant: CALLOUT_RECIPE.root.variant,
  },
  defaultVariants: {
    variant: 'neutral',
  },
});

const iconVariants = cva(`mt-0.5 shrink-0 [&>svg]:size-full ${CALLOUT_RECIPE.icon.base}`, {
  variants: {
    variant: CALLOUT_RECIPE.icon.variant,
  },
  defaultVariants: {
    variant: 'neutral',
  },
});

// 공개 타입이 밖에 열리지 않은 레시피 경로를 가리키지 않게 값을 직접 적는다. 레시피와 어긋나면 위 cva 호출에서 타입 오류가 난다
type CalloutVariant = 'neutral' | 'informative' | 'positive' | 'warning' | 'critical';

const DEFAULT_ICONS: Record<CalloutVariant, ReactNode> = {
  neutral: <Info />,
  informative: <Info />,
  positive: <CircleCheck />,
  warning: <TriangleAlert />,
  critical: <CircleAlert />,
};

export interface CalloutProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /**
   * 안내의 뜻을 정해요. 바탕·테두리·아이콘 색이 바뀌고 글자는 늘 본문색이에요.
   * @default neutral
   */
  variant?: CalloutVariant;
  /** 설명 글 위에 굵게 보일 제목이에요. 문서 목차에 넣으려면 `<h2>` 같은 제목 요소로 감싸 넘겨요. */
  title?: ReactNode;
  /** 앞에 보일 아이콘이에요. 안 주면 뜻에 맞는 아이콘이 나오고, `null`을 주면 아이콘을 그리지 않아요. */
  icon?: ReactNode;
  /** 설명 글 아래에 둘 버튼이나 링크예요. */
  action?: ReactNode;
  /** 안내 글이에요. */
  children: ReactNode;
}

/** 오류가 아닌 안내를 담는 상자예요. 폼을 보내지 못한 이유는 `FormAlert`로 알려요. */
export const Callout = forwardRef<HTMLDivElement, CalloutProps>(
  ({ variant = 'neutral', title, icon, action, children, className, ...props }, ref) => {
    const shownIcon = icon === undefined ? DEFAULT_ICONS[variant] : icon;

    return (
      <div ref={ref} {...props} className={cn(calloutVariants({ variant }), className)}>
        {shownIcon && (
          <span className={iconVariants({ variant })} aria-hidden="true">
            {shownIcon}
          </span>
        )}
        <div className="min-w-0 flex-1 space-y-1">
          {title && <div className={CALLOUT_RECIPE.title.base}>{title}</div>}
          <div>{children}</div>
          {action && <div className="pt-2">{action}</div>}
        </div>
      </div>
    );
  }
);
Callout.displayName = 'Callout';
