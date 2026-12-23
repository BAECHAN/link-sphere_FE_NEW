import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';

import { cn } from '@baechan/ui/lib/tailwind/utils';
import { DIALOG_RECIPE } from '@baechan/ui/recipes/dialog.recipe.gen';
import { useOpenClickGuard } from '@baechan/ui/lib/hooks/useOpenClickGuard';
import { useReturnFocus } from '@baechan/ui/lib/hooks/useReturnFocus';
import { useUiTexts } from '@baechan/ui/texts/UiTextsProvider';

interface DialogProps extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Root> {
  /** 열림 상태예요. 넘기면 여닫는 일을 쓰는 쪽이 맡아요. `onOpenChange`와 함께 써요. */
  open?: boolean;
  /**
   * 처음 그릴 때의 열림 상태예요. 여닫는 일을 `Dialog`에 맡길 때만 써요.
   * @default false
   */
  defaultOpen?: boolean;
  /** 열리거나 닫히려 할 때 불려요. 새 열림 상태를 받아요. */
  onOpenChange?: (open: boolean) => void;
  /**
   * `false`면 딤 없이 열리고 뒤 화면도 누를 수 있어요. 누르면 창은 닫혀요.
   * @default true
   */
  modal?: boolean;
}

const Dialog: React.FC<DialogProps> = DialogPrimitive.Root;

const DialogTrigger = DialogPrimitive.Trigger;

const DialogPortal = DialogPrimitive.Portal;

const DialogClose = DialogPrimitive.Close;

function isBackForwardMouseButton(button: number): boolean {
  return button === 3 || button === 4;
}

// 부위마다의 색·테두리·그림자·여백·글자는 부품 토큰(dialog.tokens.json)의 DIALOG_RECIPE가 갖는다. 이 파일에는 자리와 폭,
// 겹침 순서, 화면 폭으로 갈리는 모서리 반경, 움직임과 시간, 닫기 버튼의 초점 링과 열림 상태 색(지금은 걸리는 곳이 없다,
// docs/DESIGN-SYSTEM.md §11)만 둔다(같은 문서 §5)

/**
 * 닫기 버튼의 초점 링. 링과 버튼 사이 간격은 선이 아니라 창 바탕이 비쳐 보이는 칸이라, 창 바탕(DIALOG_RECIPE.content)과
 * 같은 색을 쓴다(2026-11-28 게이트 5 ③나).
 */
const CLOSE_FOCUS_RING =
  // eslint-disable-next-line custom-tailwind/semantic-color-kind -- 링 간격은 선이 아니라 창 바탕을 비워 보이게 하는 칸이라 창 바탕색과 같아야 한다
  'ring-offset-bg-layer-floating focus:outline-none focus:ring-2 focus:ring-stroke-focus-ring focus:ring-offset-2';

/**
 * 딤은 창(DIALOG_CONTENT_MOTION)과 같은 시간(d4)으로 나타나고 사라진다. 둘은 형제 요소라 시간이 상속되지 않아
 * 따로 붙인다 — 없으면 tw-animate 기본값 150ms로 움직여 창보다 먼저 끝난다(2026-11-26). 시트는 자기 시간을
 * className으로 넘겨 cn()이 이 값을 덮는다(SheetDialogContent의 SHEET_TIMING).
 */
const DialogOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      'fixed inset-0 z-modal duration-d4 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
      DIALOG_RECIPE.overlay.base,
      className
    )}
    {...props}
  />
));

DialogOverlay.displayName = DialogPrimitive.Overlay.displayName;

type DialogContentProps = React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
  /**
   * 오른쪽 위의 닫기 버튼을 보여요.
   * @default true
   */
  showCloseButton?: boolean;
  // 언제 막는지는 docs/DECISIONS.md 2026-09-30 "바깥 클릭 닫기 정책". 확인 창(alert-dialog.tsx)은 이 속성 없이 늘 막는다
  /**
   * `false`면 창 바깥을 눌러도 닫히지 않아요. Esc 키와 닫기 버튼으로는 닫혀요.
   * @default true
   */
  dismissOnOutsideClick?: boolean;
};

/**
 * 중앙 모달의 등장·퇴장 — 흐림 + 확대·축소 200ms. 패널 기본 클래스에서 떼어 둔 이유는 하단 시트
 * (SheetDialogContent)가 밀기만 쓰기 때문이다. 같이 두면 cn(tailwind-merge)이 tw-animate 클래스를 몰라
 * 시트의 slide-out-to-bottom과 fade-out-0·zoom-out-95가 함께 남아 시트가 흐려지고 줄어들며 내려갔다
 * (2026-11-03, docs/DECISIONS.md).
 */
const DIALOG_CONTENT_MOTION =
  'duration-d4 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95';

// DialogPortal의 자식은 Radix Presence로 감싸져 열릴 때만 마운트된다. 가드 훅을 이 컴포넌트
// 안에 두는 이유가 그것이다 — DialogContent 함수 본문은 닫혀 있어도 항상 실행되므로, 거기서
// useOpenClickGuard(true)를 부르면 시계가 "열린 시점"이 아니라 페이지에 처음 렌더된 시점에
// 한 번 찍히고 끝나 가드가 사실상 꺼진다(2026-09-30 발견, <Dialog open={false}>로 미리
// 마운트해 두는 BookmarkFolderSelectDialog 등에서 열린 직후 바깥 클릭이 그대로 닫았다).
/**
 * 모달 패널 본체 — 등장·퇴장 애니메이션 클래스는 없다(DialogContent가 DIALOG_CONTENT_MOTION을 붙인다).
 * 딤이나 움직임을 바꿔야 할 때만 DialogPortal·DialogOverlay와 직접 조립해 쓴다(SheetDialogContent).
 * 위 주석의 열림 가드 시계 때문에 반드시 DialogPortal 안에 둔다.
 */
const DialogContentPanel = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  DialogContentProps
>(
  (
    {
      className,
      children,
      showCloseButton = true,
      dismissOnOutsideClick = true,
      onPointerDownOutside,
      onEscapeKeyDown,
      onCloseAutoFocus,
      onClickCapture,
      ...props
    },
    ref
  ) => {
    // 모달이 뜬 직후(더블클릭/더블탭 등으로) 들어오는 클릭을 무의식적인 중복 입력으로
    // 보고 무시한다 — 안 그러면 방금 뜬 확인창의 취소/삭제 버튼이나 바깥 오버레이에
    // 두 번째 클릭이 떨어져 "열리자마자 닫히거나 의도치 않게 확정"된다. 원래
    // BookmarkFolderSelectDialog 한 곳에만 배선돼 있던 가드를 모든 Dialog 기반 모달에
    // 적용하기 위해 여기로 올렸다(docs/BOOKMARK.md §5, docs/plans/2026-09-29-dialog-open-click-guard.md 참고).
    const isOpenClickGuarded = useOpenClickGuard(true);
    const uiTexts = useUiTexts();
    const returnFocus = useReturnFocus();

    return (
      <DialogPrimitive.Content
        ref={ref}
        onPointerDownOutside={(e) => {
          // 마우스 뒤로가기/앞으로가기 버튼 클릭은 페이지에도 pointerdown을 발생시킨다.
          // 그 좌표가 다이얼로그 바깥이면 "바깥 클릭으로 닫기"로 오인되어, 브라우저의
          // 실제 back navigation과 별개로 다이얼로그가 먼저 닫히며(오버레이에 따라
          // navigate(-1)까지 실행) 클릭 한 번이 히스토리를 두 단계 소모하게 된다.
          if (isBackForwardMouseButton(e.detail.originalEvent.button)) {
            e.preventDefault();

            return;
          }

          if (isOpenClickGuarded()) {
            e.preventDefault();

            return;
          }

          if (!dismissOnOutsideClick) {
            e.preventDefault();

            return;
          }

          onPointerDownOutside?.(e);
        }}
        onEscapeKeyDown={(e) => {
          // 한글 등 IME 조합 중 ESC는 브라우저가 keydown을 두 번 보낼 수 있다(조합 취소분 +
          // 실제 Escape). 조합 중인 첫 이벤트까지 dismiss로 처리하면 히스토리로 닫는 오버레이는
          // navigate(-1)이 두 번 나가 배경 페이지까지 뒤로 이동해버린다.
          if (e.isComposing) {
            e.preventDefault();

            return;
          }

          onEscapeKeyDown?.(e);
        }}
        onCloseAutoFocus={(e) => {
          onCloseAutoFocus?.(e);
          returnFocus(e);
        }}
        onClickCapture={(e) => {
          // 모달 안(취소/확인/닫기 버튼, 폼 등)에 떨어지는 열린 직후 클릭도 캡처
          // 단계에서 같이 막는다. stopPropagation만으로는 부족하다 — 이 캡처 리스너
          // 자체가 bubble target(버튼 등)의 핸들러를 막지만, react-router Link나
          // <button type="submit">처럼 브라우저 네이티브 동작(네비게이션/제출)까지
          // 겸하는 요소는 React 합성 이벤트 차단만으로는 막히지 않아 preventDefault를
          // 함께 건다.
          // 닫힐 때도 막는다 — 흐려지며 사라지는 200ms 동안 버튼이 남아 있어, 두 번째 클릭이 저장·삭제를 한 번 더
          // 실행했다. data-state는 Radix가 붙인다(2026-12-23, docs/FE-ARCHITECTURE.md §10).
          if (isOpenClickGuarded() || e.currentTarget.dataset.state === 'closed') {
            e.preventDefault();
            e.stopPropagation();

            return;
          }

          onClickCapture?.(e);
        }}
        className={cn(
          'fixed left-[50%] top-[50%] z-modal grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] sm:rounded-lg',
          DIALOG_RECIPE.content.base,
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            className={cn(
              'absolute right-4 top-4 transition-opacity disabled:pointer-events-none data-[state=open]:bg-bg-transparent-pressed data-[state=open]:text-fg-neutral-muted',
              DIALOG_RECIPE.close.base,
              CLOSE_FOCUS_RING
            )}
          >
            <X className="size-4" />
            <span className="sr-only">{uiTexts.common.close}</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    );
  }
);

DialogContentPanel.displayName = 'DialogContentPanel';

const DialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  DialogContentProps
>(({ className, ...props }, ref) => (
  <DialogPortal>
    <DialogOverlay />
    <DialogContentPanel ref={ref} className={cn(DIALOG_CONTENT_MOTION, className)} {...props} />
  </DialogPortal>
));

DialogContent.displayName = DialogPrimitive.Content.displayName;

const DialogHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex flex-col space-y-1.5 text-center sm:text-left', className)}
      {...props}
    />
  )
);

DialogHeader.displayName = 'DialogHeader';

const DialogFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2', className)}
      {...props}
    />
  )
);

DialogFooter.displayName = 'DialogFooter';

const DialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn('tracking-tight', DIALOG_RECIPE.title.base, className)}
    {...props}
  />
));

DialogTitle.displayName = DialogPrimitive.Title.displayName;

const DialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn(DIALOG_RECIPE.description.base, className)}
    {...props}
  />
));

DialogDescription.displayName = DialogPrimitive.Description.displayName;

export {
  DIALOG_CONTENT_MOTION,
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogClose,
  DialogTrigger,
  DialogContent,
  DialogContentPanel,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
};
