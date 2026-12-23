import { createElement, type MouseEvent, type ReactElement } from 'react';
import { toast as sonnerToast, type Action, type ExternalToast } from 'sonner';
import { cn } from '@baechan/ui/lib/tailwind/utils';

/**
 * 버튼 두 개를 sonner의 버튼 자리 하나에 넣을 한 묶음으로 만든다. sonner의 `cancel`을 두 번째 버튼으로 쓰면 두 버튼이 따로
 * 놓여, 문구가 길 때 서로 다른 줄로 갈라진다.
 *
 * sonner는 버튼 자리에 직접 만든 요소를 받으면 그대로 그리기만 한다(sonner 2.0.8 dist/index.mjs:876). 그래서 자기 버튼에 해
 * 주던 일을 여기서 한다: 배치 클래스 입히기, 누른 뒤 닫기(할 일이 `preventDefault()`를 불렀으면 닫지 않는다). 버튼의 색과
 * 크기는 `data-button`에 걸린 sonner CSS가 정한다.
 */
export function createToastActionPair({
  actions,
  toastId,
  className,
}: {
  actions: readonly [Action, Action];
  toastId: NonNullable<ExternalToast['id']>;
  /** 묶음의 자리 - 버튼이 하나일 때 그 버튼이 받는 클래스와 같다 */
  className?: string;
}): ReactElement {
  const buttons = actions.map(({ label, onClick }, index) =>
    createElement(
      'button',
      {
        key: index,
        type: 'button',
        'data-button': true,
        'data-action': true,
        // sonner가 버튼마다 왼쪽을 밀어내는 여백(margin-left: auto)을 준다. 자리는 묶음이 정하므로 지운다
        className: '!ml-0',
        onClick: (event: MouseEvent<HTMLButtonElement>) => {
          onClick(event);

          if (event.defaultPrevented) {
            return;
          }

          sonnerToast.dismiss(toastId);
        },
      },
      label
    )
  );

  return createElement('div', { className: cn('flex shrink-0 gap-1.5', className) }, buttons);
}
