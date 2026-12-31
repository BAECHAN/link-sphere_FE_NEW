import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { Check, ChevronRight, Circle } from 'lucide-react';

import { cn } from '@baechan/ui/lib/tailwind/utils';
import { DROPDOWN_MENU_RECIPE } from '@baechan/ui/recipes/dropdown-menu.recipe.gen';
import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useRef,
  useState,
  useLayoutEffect,
} from 'react';

interface DropdownMenuOpenContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  // ref 자체가 아니라 ref를 다루는 함수를 넘긴다 - 자식이 context 값을 거쳐 ref를 고치면 React
  // Compiler 린트가 "useContext 반환값 수정"으로 잡는다(react-hooks/immutability)
  setContentNode: (node: HTMLDivElement | null) => void;
  /** 스크롤로 닫혔는지 읽고 바로 false로 되돌린다 */
  consumeClosedByScroll: () => boolean;
}

interface DropdownMenuProps extends React.ComponentPropsWithoutRef<
  typeof DropdownMenuPrimitive.Root
> {
  /** 열림 상태예요. 넘기면 여닫는 일을 쓰는 쪽이 맡아요. `onOpenChange`와 함께 써요. */
  open?: boolean;
  /**
   * 처음 그릴 때의 열림 상태예요. 여닫는 일을 `DropdownMenu`에 맡길 때만 써요.
   * @default false
   */
  defaultOpen?: boolean;
  /** 열리거나 닫히려 할 때 불려요. 새 열림 상태를 받아요. */
  onOpenChange?: (open: boolean) => void;
  /**
   * `true`면 열려 있는 동안 뒤 화면의 스크롤을 잠가요. `false`면 스크롤할 수 있고, 스크롤하면 메뉴가 닫혀요.
   * @default false
   */
  modal?: boolean;
}

/**
 * Radix DropdownMenuTrigger는 onPointerDown에서 즉시 열린다(누르는 순간, 떼기 전) —
 * WCAG 2.2 SC 2.5.2(Pointer Cancellation) 위반이자, 트리거를 누른 채 손이 몇 px만
 * 움직여도 이미 열린 메뉴의 첫 항목 위에서 pointerup이 발생해 그 항목이 강제로
 * 클릭되는 press-drag-release 오발동의 원인이다(docs/DECISIONS.md 참고). 이 open 상태를
 * 우리가 직접 들고 Root에 controlled로 넘겨, Trigger가 click(=pointerup 후)에서만 열게
 * 한다.
 */
const DropdownMenuOpenContext = createContext<DropdownMenuOpenContextValue | null>(null);

/**
 * 스크롤 닫기의 이동 거리 임계값(px). Windows의 드래그 시작 임계값(SM_CXDRAG/SM_CYDRAG)과
 * 같은 값이다 — 둘 다 "우연한 포인터 이동은 무시하고, 의도적인 이동만 별개의 동작으로
 * 인정한다"는 같은 목적의 임계값이라 그 선례를 그대로 가져왔다. 개념 정의는 공식 문서
 * (_"The number of pixels on either side of a mouse-down point that the mouse pointer can
 * move before a drag operation begins. This allows the user to click and release the mouse
 * button easily without unintentionally starting a drag operation."_,
 * https://learn.microsoft.com/en-us/windows/win32/api/winuser/nf-winuser-getsystemmetrics)에서
 * 확인했다. 기본값 4는 공식 문서에 수치로 나오지 않아, 이를 인용한 2차 자료
 * (_"DEFAULT VALUES ARE 4 and 4"_, https://bobobobo.wordpress.com/2011/01/19/disable-drag-and-drop/)로
 * 확인했다 — 1차 문서로 재검증하지는 못했다.
 */
const SCROLL_CLOSE_THRESHOLD_PX = 4;

/** scroll 이벤트 대상의 현재 스크롤 위치(px). document는 scrollingElement 기준이다. */
function getScrollPosition(target: EventTarget): number {
  if (target === document) {
    return document.scrollingElement?.scrollTop ?? window.scrollY;
  }

  if (target instanceof Element) {
    return target.scrollTop;
  }

  return 0;
}

// modal 기본값을 Radix와 반대로 false로 둔다 — modal이면 react-remove-scroll이 걸려 메뉴가
// 열린 동안 페이지 스크롤이 잠긴다. 대신 스크롤하면 메뉴를 닫고, 바깥 클릭은
// DropdownMenuContent의 오버레이가 흡수한다(docs/DECISIONS.md 2026-09-24).
const DropdownMenu = ({
  open: openProp,
  defaultOpen,
  onOpenChange,
  modal = false,
  ...props
}: DropdownMenuProps) => {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen ?? false);
  const open = openProp ?? uncontrolledOpen;
  const contentRef = useRef<HTMLDivElement | null>(null);
  const closedByScrollRef = useRef(false);

  function isScrollInsideMenuContent(target: EventTarget | null): boolean {
    return target instanceof Node && !!contentRef.current?.contains(target);
  }

  const setOpen = (next: boolean) => {
    if (openProp === undefined) {
      setUncontrolledOpen(next);
    }

    onOpenChange?.(next);
  };

  const setOpenRef = useRef(setOpen);

  // 렌더 중이 아니라 레이아웃 effect에서 갱신한다 - 렌더 중 ref 쓰기는 React 규칙 위반이고
  // (https://react.dev/reference/eslint-plugin-react-hooks/lints/refs), 공식 대안인
  // useEffectEvent는 React 19.2부터(https://react.dev/blog/2025/10/01/react-19-2)라 React 18인
  // 이 레포에선 쓸 수 없다. 레이아웃 effect는 일반 effect·이벤트보다 먼저 돌아
  // 읽는 쪽은 항상 최신 값을 본다
  useLayoutEffect(() => {
    setOpenRef.current = setOpen;
  });

  useEffect(() => {
    if (!open) {
      return;
    }

    // 열린 시점 이후 스크롤 대상별로 처음 본 위치를 기준선으로 기억해 두고, 거기서
    // SCROLL_CLOSE_THRESHOLD_PX 이상 움직였을 때만 닫는다. 클릭과 함께 섞여 들어오는
    // 1px 단위의 우발적 스크롤(휠에 손이 스친 경우 등)로 메뉴가 바로 닫히는 문제, 그리고
    // 여는 클릭 직전 스크롤의 관성이 열고 난 뒤에야 도착해 곧바로 닫아버리는 문제를 함께
    // 고친다 — 첫 스크롤 이벤트를 기준선으로 삼으면 그 관성의 "도착 위치"가 기준선이 돼
    // 흡수된다(docs/DECISIONS.md 2026-09-24 "스크롤 닫기 임계값" 참고). 대신 실제로 여러
    // 틱에 걸쳐 이어지는 스크롤 제스처는 두 번째 이벤트부터 기준선과의 차이가 쌓여
    // 거기서 곧바로 닫힌다.
    const scrollBaselines = new Map<EventTarget, number>();

    const handleScroll = (event: Event) => {
      // 메뉴 자신이 overflow-y-auto라 긴 메뉴의 내부 스크롤로는 닫지 않는다.
      if (isScrollInsideMenuContent(event.target)) {
        return;
      }

      const target = event.target;

      if (!target) {
        return;
      }

      const position = getScrollPosition(target);
      const baseline = scrollBaselines.get(target);

      if (baseline === undefined) {
        scrollBaselines.set(target, position);

        return;
      }

      if (Math.abs(position - baseline) < SCROLL_CLOSE_THRESHOLD_PX) {
        return;
      }

      closedByScrollRef.current = true;
      setOpenRef.current(false);
    };

    document.addEventListener('scroll', handleScroll, { capture: true, passive: true });

    return () => {
      document.removeEventListener('scroll', handleScroll, { capture: true });
    };
  }, [open]);

  function setContentNode(node: HTMLDivElement | null) {
    contentRef.current = node;
  }

  function consumeClosedByScroll() {
    const closedByScroll = closedByScrollRef.current;

    closedByScrollRef.current = false;

    return closedByScroll;
  }

  return (
    <DropdownMenuOpenContext.Provider
      value={{ open, setOpen, setContentNode, consumeClosedByScroll }}
    >
      <DropdownMenuPrimitive.Root {...props} modal={modal} open={open} onOpenChange={setOpen} />
    </DropdownMenuOpenContext.Provider>
  );
};

const DropdownMenuTrigger = forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Trigger>
>(({ onPointerDown, onClick, ...props }, ref) => {
  const openContext = useContext(DropdownMenuOpenContext);

  return (
    <DropdownMenuPrimitive.Trigger
      ref={ref}
      {...props}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        // Radix 내부 onPointerDown 열기 핸들러를 항상 건너뛰게 한다 — click에서만 연다. preventDefault()로 막으면
        // 눌러도 트리거가 초점을 받지 않아, 마우스·터치로 연 메뉴와 닫힌 뒤의 트리거에 키보드 초점 선이 나온다
        // (이전 초점이 없으면 브라우저가 focus()를 키보드로 본다, docs/DESIGN-SYSTEM.md §5 "키보드 초점 표시").
        event.defaultPrevented = true;
      }}
      onClick={(event) => {
        onClick?.(event);

        if (!event.defaultPrevented) {
          openContext?.setOpen(!openContext.open);
        }
      }}
    />
  );
});

DropdownMenuTrigger.displayName = DropdownMenuPrimitive.Trigger.displayName;

const DropdownMenuGroup = DropdownMenuPrimitive.Group;

const DropdownMenuPortal = DropdownMenuPrimitive.Portal;

const DropdownMenuSub = DropdownMenuPrimitive.Sub;

interface DropdownMenuRadioGroupProps extends React.ComponentPropsWithoutRef<
  typeof DropdownMenuPrimitive.RadioGroup
> {
  /** 고른 항목의 값이에요. */
  value?: string;
  /** 항목을 고르면 불려요. 고른 값을 받아요. */
  onValueChange?: (value: string) => void;
}

const DropdownMenuRadioGroup: React.ForwardRefExoticComponent<
  DropdownMenuRadioGroupProps & React.RefAttributes<HTMLDivElement>
> = DropdownMenuPrimitive.RadioGroup;

const DropdownMenuSubTrigger = forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.SubTrigger>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubTrigger> & {
    /** 아이콘이 없는 항목의 글자를 아이콘이 있는 항목과 맞추려고 왼쪽을 비워요. */
    inset?: boolean;
  }
>(({ className, inset, children, ...props }, ref) => (
  <DropdownMenuPrimitive.SubTrigger
    ref={ref}
    data-slot="dropdown-menu-sub-trigger"
    data-inset={inset || undefined}
    // 부위마다의 색·테두리·그림자·여백·글자는 부품 토큰(dropdown-menu.tokens.json)의 DROPDOWN_MENU_RECIPE가 갖는다.
    // 이 파일에는 배치, 초점 선의 자리, 아이콘 크기 고정, 최소 폭, 겹침 순서, 움직임, Radix 속성으로 거는 꺼짐 흐림만 둔다(docs/DESIGN-SYSTEM.md §5)
    className={cn(
      "flex items-center -outline-offset-2 select-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      DROPDOWN_MENU_RECIPE['sub-trigger'].base,
      className
    )}
    {...props}
  >
    {children}
    <ChevronRight className="size-4 ml-auto" />
  </DropdownMenuPrimitive.SubTrigger>
));

DropdownMenuSubTrigger.displayName = DropdownMenuPrimitive.SubTrigger.displayName;

const DropdownMenuSubContent = forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.SubContent>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubContent>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.SubContent
    ref={ref}
    data-slot="dropdown-menu-sub-content"
    className={cn(
      'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-popover min-w-[8rem] origin-(--radix-dropdown-menu-content-transform-origin) overflow-hidden',
      DROPDOWN_MENU_RECIPE.content.base,
      DROPDOWN_MENU_RECIPE.content.variant.sub,
      className
    )}
    {...props}
  />
));

DropdownMenuSubContent.displayName = DropdownMenuPrimitive.SubContent.displayName;

interface DropdownMenuContentProps extends React.ComponentPropsWithoutRef<
  typeof DropdownMenuPrimitive.Content
> {
  /**
   * 버튼의 어느 쪽에 띄울지 정해요. 자리가 모자라면 반대쪽에 떠요.
   * @default bottom
   */
  side?: 'top' | 'right' | 'bottom' | 'left';
  /**
   * 버튼의 어느 쪽 끝에 맞출지 정해요.
   * @default center
   */
  align?: 'start' | 'center' | 'end';
  /**
   * 버튼과 메뉴 사이의 간격(px)이에요.
   * @default 4
   */
  sideOffset?: number;
}

const DropdownMenuContent = forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Content>,
  DropdownMenuContentProps
>(({ className, sideOffset = 4, onCloseAutoFocus, onClickCapture, ...props }, ref) => {
  const openContext = useContext(DropdownMenuOpenContext);

  function mergeContentRef(node: HTMLDivElement | null) {
    openContext?.setContentNode(node);

    if (typeof ref === 'function') {
      ref(node);
    } else if (ref) {
      (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
    }
  }

  return (
    <>
      {/* 바깥 첫 클릭은 메뉴만 닫고 아래 요소(게시글 카드 등)로 전달하지 않는다. pointerdown을
          Radix의 document 리스너까지 보내면 그 자리에서 메뉴·오버레이가 사라져 뒤이은 click이
          아래 요소로 떨어지므로, 여기서 멈추고 오버레이 자신의 click에서 닫는다.
          Portal은 asChild(Slot)라 자식을 하나만 받으므로 Content와 별도 Portal에 둔다. */}
      <DropdownMenuPrimitive.Portal>
        <div
          aria-hidden="true"
          className="fixed inset-0 z-popover"
          onPointerDown={(event) => {
            event.stopPropagation();
            event.preventDefault();
          }}
          onClick={(event) => {
            // 더블클릭(또는 마우스 스위치 채터링)의 두 번째 클릭이 이 오버레이에 떨어져
            // 열자마자 닫히는 문제 수정. detail은 OS가 판정한 연속 클릭 횟수다(MDN
            // UIEvent.detail) — 2 이상이면 방금 트리거를 연 클릭과 같은 제스처로 보고
            // 닫지 않는다. 그 뒤에 오는 별개의 단일 클릭(detail=1)은 그대로 닫는다.
            if (event.detail > 1) {
              return;
            }

            openContext?.setOpen(false);
          }}
        />
      </DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Portal>
        <DropdownMenuPrimitive.Content
          ref={mergeContentRef}
          data-slot="dropdown-menu-content"
          sideOffset={sideOffset}
          className={cn(
            'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-popover max-h-(--radix-dropdown-menu-content-available-height) min-w-[8rem] origin-(--radix-dropdown-menu-content-transform-origin) overflow-x-hidden overflow-y-auto',
            DROPDOWN_MENU_RECIPE.content.base,
            DROPDOWN_MENU_RECIPE.content.variant.root,
            className
          )}
          onCloseAutoFocus={(event) => {
            onCloseAutoFocus?.(event);

            // 스크롤로 닫혔을 때 트리거로 포커스를 돌리면 focus()가 트리거 위치로 스크롤을 되돌린다.
            if (openContext?.consumeClosedByScroll()) {
              event.preventDefault();
            }
          }}
          onClickCapture={(event) => {
            // 메뉴가 흐려지며 닫히는 동안 두 번째 클릭이 항목을 한 번 더 실행하는 것을 막는다(dialog.tsx의
            // onClickCapture와 같은 이유, 2026-12-23)
            if (event.currentTarget.dataset.state === 'closed') {
              event.preventDefault();
              event.stopPropagation();

              return;
            }

            onClickCapture?.(event);
          }}
          {...props}
        />
      </DropdownMenuPrimitive.Portal>
    </>
  );
});

DropdownMenuContent.displayName = DropdownMenuPrimitive.Content.displayName;

const DropdownMenuItem = forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item> & {
    /** 아이콘이 없는 항목의 글자를 아이콘이 있는 항목과 맞추려고 왼쪽을 비워요. */
    inset?: boolean;
    /**
     * 항목의 종류를 정해요. `destructive`는 삭제처럼 되돌리기 어려운 항목이고 빨간색으로 보여요.
     * @default default
     */
    variant?: 'default' | 'destructive';
    /** 누르거나 Enter로 고르면 불려요. `event.preventDefault()`를 부르면 메뉴가 닫히지 않아요. */
    onSelect?: (event: Event) => void;
    /**
     * 고르지 못하게 막아요.
     * @default false
     */
    disabled?: boolean;
  }
>(({ className, inset, variant = 'default', ...props }, ref) => (
  <DropdownMenuPrimitive.Item
    ref={ref}
    data-slot="dropdown-menu-item"
    data-inset={inset || undefined}
    data-variant={variant}
    className={cn(
      "relative flex items-center -outline-offset-2 select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      DROPDOWN_MENU_RECIPE.item.base,
      DROPDOWN_MENU_RECIPE.item.variant[variant],
      className
    )}
    {...props}
  />
));

DropdownMenuItem.displayName = DropdownMenuPrimitive.Item.displayName;

interface DropdownMenuCheckboxItemProps extends React.ComponentPropsWithoutRef<
  typeof DropdownMenuPrimitive.CheckboxItem
> {
  /** 켜진 상태예요. */
  checked?: DropdownMenuPrimitive.DropdownMenuCheckboxItemProps['checked'];
  /** 누를 때마다 불려요. 새 상태를 받아요. */
  onCheckedChange?: (checked: boolean) => void;
}

const DropdownMenuCheckboxItem = forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.CheckboxItem>,
  DropdownMenuCheckboxItemProps
>(({ className, children, checked, ...props }, ref) => (
  <DropdownMenuPrimitive.CheckboxItem
    ref={ref}
    data-slot="dropdown-menu-checkbox-item"
    className={cn(
      "relative flex items-center -outline-offset-2 select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      DROPDOWN_MENU_RECIPE['indicator-item'].base,
      className
    )}
    checked={checked}
    {...props}
  >
    <span className="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center">
      <DropdownMenuPrimitive.ItemIndicator>
        <Check className="size-4" />
      </DropdownMenuPrimitive.ItemIndicator>
    </span>
    {children}
  </DropdownMenuPrimitive.CheckboxItem>
));

DropdownMenuCheckboxItem.displayName = DropdownMenuPrimitive.CheckboxItem.displayName;

interface DropdownMenuRadioItemProps extends React.ComponentPropsWithoutRef<
  typeof DropdownMenuPrimitive.RadioItem
> {
  /** 이 항목을 고르면 `onValueChange`로 나가는 값이에요. */
  value: string;
}

const DropdownMenuRadioItem = forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.RadioItem>,
  DropdownMenuRadioItemProps
>(({ className, children, ...props }, ref) => (
  <DropdownMenuPrimitive.RadioItem
    ref={ref}
    data-slot="dropdown-menu-radio-item"
    className={cn(
      "relative flex items-center -outline-offset-2 select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      DROPDOWN_MENU_RECIPE['indicator-item'].base,
      className
    )}
    {...props}
  >
    <span className="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center">
      <DropdownMenuPrimitive.ItemIndicator>
        <Circle className="size-2 fill-current" />
      </DropdownMenuPrimitive.ItemIndicator>
    </span>
    {children}
  </DropdownMenuPrimitive.RadioItem>
));

DropdownMenuRadioItem.displayName = DropdownMenuPrimitive.RadioItem.displayName;

const DropdownMenuLabel = forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Label> & {
    /** 아이콘이 있는 항목의 글자와 맞추려고 왼쪽을 비워요. */
    inset?: boolean;
  }
>(({ className, inset, ...props }, ref) => (
  <DropdownMenuPrimitive.Label
    ref={ref}
    data-slot="dropdown-menu-label"
    data-inset={inset || undefined}
    className={cn(DROPDOWN_MENU_RECIPE.label.base, className)}
    {...props}
  />
));

DropdownMenuLabel.displayName = DropdownMenuPrimitive.Label.displayName;

const DropdownMenuSeparator = forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Separator
    ref={ref}
    data-slot="dropdown-menu-separator"
    className={cn('-mx-1 my-1 h-px', DROPDOWN_MENU_RECIPE.separator.base, className)}
    {...props}
  />
));

DropdownMenuSeparator.displayName = DropdownMenuPrimitive.Separator.displayName;

const DropdownMenuShortcut = forwardRef<
  HTMLSpanElement,
  React.HTMLAttributes<HTMLSpanElement> & {
    /** 항목 오른쪽 끝에 보일 단축키 글자예요. 누르는 일까지 연결해 주지는 않아요. */
    children: React.ReactNode;
  }
>(({ className, ...props }, ref) => (
  <span
    ref={ref}
    data-slot="dropdown-menu-shortcut"
    className={cn('ml-auto tracking-widest', DROPDOWN_MENU_RECIPE.shortcut.base, className)}
    {...props}
  />
));

DropdownMenuShortcut.displayName = 'DropdownMenuShortcut';

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
};
