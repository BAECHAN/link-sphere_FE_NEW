import * as React from 'react';
import * as AlertDialogPrimitive from '@radix-ui/react-alert-dialog';
import { X } from 'lucide-react';

import { cn } from '@baechan/ui/lib/tailwind/utils';
import { ALERT_DIALOG_RECIPE } from '@baechan/ui/recipes/alert-dialog.recipe.gen';
import { useOpenClickGuard } from '@baechan/ui/lib/hooks/useOpenClickGuard';
import { useReturnFocus } from '@baechan/ui/lib/hooks/useReturnFocus';
import { useUiTexts } from '@baechan/ui/texts/UiTextsProvider';

// 응답을 받아야 하는 확인창(삭제·이탈 등) 전용 — role="alertdialog"로 렌더돼 스크린리더가
// "경고 대화상자"로 안내한다(W3C APG Alert Dialog 패턴). 모양과 가드는 dialog.tsx를 그대로
// 따른다. 바깥(오버레이) 클릭은 Radix AlertDialog가 항상 막으므로 dialog.tsx의 바깥 클릭용
// 가드(열린 직후 pointerdown·마우스 뒤로가기 버튼)와 dismissOnOutsideClick은 두지 않는다
// (docs/DECISIONS.md 2026-09-30 "확인창을 Radix AlertDialog로 교체").
// 부위마다의 색·테두리·그림자·여백·글자는 부품 토큰(alert-dialog.tokens.json)의 ALERT_DIALOG_RECIPE가 갖는다. 이 파일에는
// 자리와 폭, 겹침 순서, 화면 폭으로 갈리는 모서리 반경, 움직임과 시간, 닫기 버튼의 초점 링과 열림 상태 색(지금은 걸리는 곳이
// 없다, docs/DESIGN-SYSTEM.md §11)만 둔다(같은 문서 §5)

/** 닫기 버튼의 초점 링. 링과 버튼 사이 간격은 창 바탕과 같은 색을 쓴다(dialog.tsx의 CLOSE_FOCUS_RING과 같은 이유) */
const CLOSE_FOCUS_RING =
  // eslint-disable-next-line custom-tailwind/semantic-color-kind -- 링 간격은 선이 아니라 창 바탕을 비워 보이게 하는 칸이라 창 바탕색과 같아야 한다
  'ring-offset-bg-layer-floating focus:outline-none focus:ring-2 focus:ring-stroke-focus-ring focus:ring-offset-2';

interface AlertDialogProps extends React.ComponentPropsWithoutRef<
  typeof AlertDialogPrimitive.Root
> {
  /** 열림 상태예요. 넘기면 여닫는 일을 쓰는 쪽이 맡아요. `onOpenChange`와 함께 써요. */
  open?: boolean;
  /**
   * 처음 그릴 때의 열림 상태예요. 여닫는 일을 `AlertDialog`에 맡길 때만 써요.
   * @default false
   */
  defaultOpen?: boolean;
  /** 열리거나 닫히려 할 때 불려요. 새 열림 상태를 받아요. */
  onOpenChange?: (open: boolean) => void;
}

const AlertDialog: React.FC<AlertDialogProps> = AlertDialogPrimitive.Root;

const AlertDialogTrigger = AlertDialogPrimitive.Trigger;

const AlertDialogPortal = AlertDialogPrimitive.Portal;

/** 딤은 창과 같은 시간(d4)으로 움직인다(dialog.tsx의 DialogOverlay와 같은 이유, 2026-11-26) */
const AlertDialogOverlay = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Overlay
    ref={ref}
    className={cn(
      'fixed inset-0 z-modal duration-d4 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
      ALERT_DIALOG_RECIPE.overlay.base,
      className
    )}
    {...props}
  />
));

AlertDialogOverlay.displayName = AlertDialogPrimitive.Overlay.displayName;

type AlertDialogContentProps = React.ComponentPropsWithoutRef<
  typeof AlertDialogPrimitive.Content
> & {
  /**
   * 오른쪽 위의 닫기 버튼을 보여요.
   * @default true
   */
  showCloseButton?: boolean;
  /** 오른쪽 위의 닫기 버튼을 화면 낭독기가 읽는 이름이에요. 넘기지 않으면 `UiTextsProvider`의 닫기 문구를 읽어요. */
  closeLabel?: string;
};

// dialog.tsx의 DialogContentPanel과 같은 이유로 가드 훅을 Portal(Presence) 안쪽 컴포넌트에
// 둔다 — 닫힌 채 마운트됐다가 나중에 열려도 가드 시계가 "열린 시점"부터 돌게 하기 위해서다.
const AlertDialogContentPanel = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Content>,
  AlertDialogContentProps
>(
  (
    {
      className,
      children,
      showCloseButton = true,
      closeLabel,
      onEscapeKeyDown,
      onOpenAutoFocus,
      onCloseAutoFocus,
      onClickCapture,
      ...props
    },
    ref
  ) => {
    // 열린 직후(더블클릭/더블탭) 확인창 안의 취소·확인 버튼에 두 번째 클릭이 떨어져
    // 의도치 않게 확정되는 것을 막는다 — dialog.tsx의 onClickCapture 가드와 같다. 흐려지며 닫히는 동안의 클릭도
    // 같은 자리에서 막는다.
    const isOpenClickGuarded = useOpenClickGuard(true);
    const uiTexts = useUiTexts();
    const returnFocus = useReturnFocus();

    return (
      <AlertDialogPrimitive.Content
        ref={ref}
        onEscapeKeyDown={(e) => {
          // 한글 등 IME 조합 중 ESC가 두 번 들어와 닫힘이 중복되는 것을 막는다(dialog.tsx와 같다).
          if (e.isComposing) {
            e.preventDefault();

            return;
          }

          onEscapeKeyDown?.(e);
        }}
        onOpenAutoFocus={(e) => {
          onOpenAutoFocus?.(e);

          if (e.defaultPrevented || showCloseButton) {
            return;
          }

          // Radix는 Cancel 부품(여기서는 닫기 버튼)으로만 초점을 보내, 닫기 버튼이 없으면 초점이 창 밖에 남는다
          const panel = e.currentTarget as HTMLElement;
          const firstButton = panel.querySelector<HTMLElement>('button:enabled');

          if (firstButton) {
            e.preventDefault();
            firstButton.focus({ preventScroll: true });
          }
        }}
        onCloseAutoFocus={(e) => {
          onCloseAutoFocus?.(e);
          returnFocus(e);
        }}
        onClickCapture={(e) => {
          if (isOpenClickGuarded() || e.currentTarget.dataset.state === 'closed') {
            e.preventDefault();
            e.stopPropagation();

            return;
          }

          onClickCapture?.(e);
        }}
        className={cn(
          'fixed left-[50%] top-[50%] z-modal grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] duration-d4 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 sm:rounded-lg',
          ALERT_DIALOG_RECIPE.content.base,
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <AlertDialogPrimitive.Cancel
            className={cn(
              'absolute right-4 top-4 transition-opacity disabled:pointer-events-none data-[state=open]:bg-bg-transparent-pressed data-[state=open]:text-fg-neutral-muted',
              ALERT_DIALOG_RECIPE.close.base,
              CLOSE_FOCUS_RING
            )}
          >
            <X className="size-4" />
            <span className="sr-only">{closeLabel ?? uiTexts.common.close}</span>
          </AlertDialogPrimitive.Cancel>
        )}
      </AlertDialogPrimitive.Content>
    );
  }
);

AlertDialogContentPanel.displayName = 'AlertDialogContentPanel';

const AlertDialogContent = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Content>,
  AlertDialogContentProps
>((props, ref) => (
  <AlertDialogPortal>
    <AlertDialogOverlay />
    <AlertDialogContentPanel ref={ref} {...props} />
  </AlertDialogPortal>
));

AlertDialogContent.displayName = AlertDialogPrimitive.Content.displayName;

const AlertDialogHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex flex-col space-y-1.5 text-center sm:text-left', className)}
      {...props}
    />
  )
);

AlertDialogHeader.displayName = 'AlertDialogHeader';

const AlertDialogFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2', className)}
      {...props}
    />
  )
);

AlertDialogFooter.displayName = 'AlertDialogFooter';

const AlertDialogTitle = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Title
    ref={ref}
    className={cn('tracking-tight', ALERT_DIALOG_RECIPE.title.base, className)}
    {...props}
  />
));

AlertDialogTitle.displayName = AlertDialogPrimitive.Title.displayName;

const AlertDialogDescription = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Description
    ref={ref}
    className={cn(ALERT_DIALOG_RECIPE.description.base, className)}
    {...props}
  />
));

AlertDialogDescription.displayName = AlertDialogPrimitive.Description.displayName;

export {
  AlertDialog,
  AlertDialogPortal,
  AlertDialogOverlay,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
};
