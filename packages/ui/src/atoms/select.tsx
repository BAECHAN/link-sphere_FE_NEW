import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';

import { CLICK_GUARD_MS } from '@baechan/ui/lib/hooks/useClickGuard';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { SELECT_RECIPE } from '@baechan/ui/recipes/select.recipe.gen';
import { forwardRef, useRef, useState } from 'react';

interface SelectProps extends React.ComponentPropsWithoutRef<typeof SelectPrimitive.Root> {
  /** 고른 값이에요. 넘기면 값을 쓰는 쪽이 가져요. `onValueChange`와 함께 써요. */
  value?: string;
  /** 처음 그릴 때의 값이에요. 값을 `Select`에 맡길 때만 써요. */
  defaultValue?: string;
  /** 항목을 고르면 불려요. 고른 값을 받아요. */
  onValueChange?: (value: string) => void;
  /**
   * 열지 못하게 막아요.
   * @default false
   */
  disabled?: boolean;
  /** 열림 상태예요. 넘기면 여닫는 일을 쓰는 쪽이 맡아요. `onOpenChange`와 함께 써요. */
  open?: boolean;
  /**
   * 처음 그릴 때의 열림 상태예요. 여닫는 일을 `Select`에 맡길 때만 써요.
   * @default false
   */
  defaultOpen?: boolean;
  /** 열리거나 닫히려 할 때 불려요. 새 열림 상태를 받아요. */
  onOpenChange?: (open: boolean) => void;
}

// 닫힌 직후(CLICK_GUARD_MS 이내)의 열기 요청은 무시한다. 모바일에서 닫으려고 트리거를 다시
// 탭하면, 한 번의 탭을 Radix의 바깥 감지(닫기)와 트리거 click(열기)이 따로 받아 닫혔다가
// 곧바로 다시 열리는 문제가 실기기에서 보고됐다. 닫기는 항상 반영한다.
const Select = ({ open: openProp, defaultOpen, onOpenChange, ...props }: SelectProps) => {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen ?? false);
  const open = openProp ?? uncontrolledOpen;
  const closedAtRef = useRef(0);

  const isReopenSuppressed = () => Date.now() - closedAtRef.current < CLICK_GUARD_MS;

  const setOpen = (next: boolean) => {
    if (next && isReopenSuppressed()) {
      return;
    }

    if (!next) {
      closedAtRef.current = Date.now();
    }

    if (openProp === undefined) {
      setUncontrolledOpen(next);
    }

    onOpenChange?.(next);
  };

  return <SelectPrimitive.Root {...props} open={open} onOpenChange={setOpen} />;
};

const SelectGroup = SelectPrimitive.Group;

interface SelectValueProps extends React.ComponentPropsWithoutRef<typeof SelectPrimitive.Value> {
  /** 아직 고르지 않았을 때 보일 글이에요. */
  placeholder?: React.ReactNode;
}

const SelectValue: React.ForwardRefExoticComponent<
  SelectValueProps & React.RefAttributes<HTMLSpanElement>
> = SelectPrimitive.Value;

const SelectTrigger = forwardRef<
  React.ElementRef<typeof SelectPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger> & {
    /**
     * 높이를 정해요. `sm`이 조금 더 낮아요.
     * @default default
     */
    size?: 'default' | 'sm';
    /**
     * `true`면 오른쪽 화살표를 그리지 않아요. 아이콘만 든 버튼으로 만들 때 써요.
     * @default false
     */
    hideIcon?: boolean;
  }
>(({ className, children, size = 'default', hideIcon = false, onPointerDown, ...props }, ref) => (
  <SelectPrimitive.Trigger
    ref={ref}
    data-slot="select-trigger"
    data-size={size}
    // 부위마다의 색·테두리·크기·여백·글자는 부품 토큰(select.tokens.json)의 SELECT_RECIPE가 갖는다. 여기에는 배치,
    // 다른 입력 부품과 함께 쓰는 초점 선의 자리와 오류 색, Radix 속성으로 거는 흐림만 둔다(docs/DESIGN-SYSTEM.md §5)
    className={cn(
      "flex w-fit items-center justify-between whitespace-nowrap transition-[color] disabled:cursor-not-allowed *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      SELECT_RECIPE.trigger.base,
      SELECT_RECIPE.trigger.size[size],
      // 초점 선은 테두리에 겹쳐 그린다 - 틈을 두면 회색 테두리와 파란 선이 두 줄로 보인다. 선이 테두리를 덮으므로 오류면 선도 빨갛다
      '-outline-offset-1 aria-invalid:outline-stroke-critical-solid aria-invalid:border-stroke-critical-solid',
      className
    )}
    {...props}
    // 마우스로 누르는 순간 여는 Radix 핸들러를 건너뛰어, 터치처럼 손을 뗄 때(click) 열리게 한다. 그 핸들러는 트리거가
    // 초점을 받지 못하게 막아, 마우스로만 써도 키보드 초점 선이 나온다(dropdown-menu.tsx의 DropdownMenuTrigger와 같다)
    onPointerDown={(event) => {
      onPointerDown?.(event);
      event.defaultPrevented = true;
    }}
  >
    {children}
    {!hideIcon && (
      <SelectPrimitive.Icon asChild>
        <ChevronDown className="size-4 opacity-50 transition-transform duration-d4 ease-easing in-data-[state=open]:rotate-180" />
      </SelectPrimitive.Icon>
    )}
  </SelectPrimitive.Trigger>
));

SelectTrigger.displayName = SelectPrimitive.Trigger.displayName;

const SelectScrollUpButton = forwardRef<
  React.ElementRef<typeof SelectPrimitive.ScrollUpButton>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollUpButton>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.ScrollUpButton
    ref={ref}
    data-slot="select-scroll-up-button"
    className={cn('flex cursor-default items-center justify-center py-1', className)}
    {...props}
  >
    <ChevronUp className="size-4" />
  </SelectPrimitive.ScrollUpButton>
));

SelectScrollUpButton.displayName = SelectPrimitive.ScrollUpButton.displayName;

const SelectScrollDownButton = forwardRef<
  React.ElementRef<typeof SelectPrimitive.ScrollDownButton>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollDownButton>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.ScrollDownButton
    ref={ref}
    data-slot="select-scroll-down-button"
    className={cn('flex cursor-default items-center justify-center py-1', className)}
    {...props}
  >
    <ChevronDown className="size-4" />
  </SelectPrimitive.ScrollDownButton>
));

SelectScrollDownButton.displayName = SelectPrimitive.ScrollDownButton.displayName;

interface SelectContentProps extends React.ComponentPropsWithoutRef<
  typeof SelectPrimitive.Content
> {
  /**
   * 목록이 뜨는 방식이에요. `popper`는 버튼 위나 아래에, `item-aligned`는 고른 항목이 버튼과 겹치게 떠요.
   * @default popper
   */
  position?: 'popper' | 'item-aligned';
  /**
   * 목록을 버튼의 어느 쪽 끝에 맞출지 정해요. `position`이 `popper`일 때만 들어요.
   * @default start
   */
  align?: 'start' | 'center' | 'end';
}

const SelectContent = forwardRef<
  React.ElementRef<typeof SelectPrimitive.Content>,
  SelectContentProps
>(({ className, children, position = 'popper', align = 'start', ...props }, ref) => (
  <SelectPrimitive.Portal>
    <SelectPrimitive.Content
      ref={ref}
      data-slot="select-content"
      className={cn(
        'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 relative z-popover max-h-(--radix-select-content-available-height) min-w-[8rem] origin-(--radix-select-content-transform-origin) overflow-x-hidden overflow-y-auto',
        SELECT_RECIPE.content.base,
        position === 'popper' &&
          'data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1',
        className
      )}
      position={position}
      align={align}
      {...props}
    >
      <SelectScrollUpButton />
      <SelectPrimitive.Viewport
        className={cn(
          'p-1',
          position === 'popper' &&
            'h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)] scroll-my-1'
        )}
      >
        {children}
      </SelectPrimitive.Viewport>
      <SelectScrollDownButton />
    </SelectPrimitive.Content>
  </SelectPrimitive.Portal>
));

SelectContent.displayName = SelectPrimitive.Content.displayName;

const SelectLabel = forwardRef<
  React.ElementRef<typeof SelectPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Label
    ref={ref}
    data-slot="select-label"
    className={cn(SELECT_RECIPE.label.base, className)}
    {...props}
  />
));

SelectLabel.displayName = SelectPrimitive.Label.displayName;

interface SelectItemProps extends React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item> {
  /** 이 항목을 고르면 `onValueChange`로 나가는 값이에요. */
  value: string;
  /**
   * 고르지 못하게 막아요.
   * @default false
   */
  disabled?: boolean;
}

const SelectItem = forwardRef<React.ElementRef<typeof SelectPrimitive.Item>, SelectItemProps>(
  ({ className, children, ...props }, ref) => (
    <SelectPrimitive.Item
      ref={ref}
      data-slot="select-item"
      className={cn(
        "relative flex w-full items-center -outline-offset-2 select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2",
        SELECT_RECIPE.item.base,
        className
      )}
      {...props}
    >
      <span className="absolute right-2 flex size-3.5 items-center justify-center">
        <SelectPrimitive.ItemIndicator>
          <Check className="size-4" />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  )
);

SelectItem.displayName = SelectPrimitive.Item.displayName;

const SelectSeparator = forwardRef<
  React.ElementRef<typeof SelectPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Separator
    ref={ref}
    data-slot="select-separator"
    className={cn('pointer-events-none -mx-1 my-1 h-px', SELECT_RECIPE.separator.base, className)}
    {...props}
  />
));

SelectSeparator.displayName = SelectPrimitive.Separator.displayName;

export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
  SelectScrollUpButton,
  SelectScrollDownButton,
};
