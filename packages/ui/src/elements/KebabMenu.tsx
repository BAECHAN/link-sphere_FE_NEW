import { MoreVertical } from 'lucide-react';
import { ReactNode } from 'react';
import { Button } from '@baechan/ui/atoms/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@baechan/ui/atoms/dropdown-menu';
import { cn } from '@baechan/ui/lib/tailwind/utils';

export interface KebabMenuProps {
  /** 화면 낭독기가 읽을 버튼의 이름이에요. */
  'aria-label': string;
  /** 메뉴에 넣을 항목이에요. `DropdownMenuItem`을 넣어요. */
  children: ReactNode;
  /** ⋮ 버튼에 더할 클래스예요. 자리를 바꿀 때 써요. */
  className?: string;
  /** 펼쳐지는 메뉴에 더할 클래스예요. 폭을 바꿀 때 써요. */
  contentClassName?: string;
  // 부모 `group` 선례: BookmarkFolderSidebar.tsx
  /**
   * `true`면 버튼을 숨겨 뒀다가 감싸는 요소에 마우스를 올리거나, 키보드 초점이 오거나, 메뉴가 열렸을 때 보여요. 감싸는
   * 요소에 `group` 클래스가 있어야 해요. 손가락으로 누르는 기기에서는 늘 보여요.
   * @default false
   */
  hoverReveal?: boolean;
  /** 열림 상태예요. 넘기면 여닫는 일을 쓰는 쪽이 맡아요. `onOpenChange`와 함께 써요. */
  open?: boolean;
  /** 열리거나 닫히려 할 때 불려요. 새 열림 상태를 받아요. */
  onOpenChange?: (open: boolean) => void;
  /** 메뉴가 닫히고 초점을 돌려주기 직전에 불려요. `event.preventDefault()`를 부르면 초점을 버튼으로 돌려주지 않아요. */
  onCloseAutoFocus?: (event: Event) => void;
}

// PostCard·BookmarkFolderSidebar·MobileBookmarkFolderList가 각자 구현하던 거의 같은 마크업(ghost 아이콘 버튼 + MoreVertical +
// DropdownMenu)을 통합했다(2026-09-29, docs/DECISIONS.md 참고). 메뉴 항목(수정·삭제·이름변경 등)은 도메인마다 달라
// 여기서 정의하지 않고 children으로 호출부가 채운다.
/** ⋮ 버튼을 누르면 펼쳐지는 메뉴예요. */
export function KebabMenu({
  'aria-label': ariaLabel,
  children,
  className,
  contentClassName,
  hoverReveal = false,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: KebabMenuProps) {
  return (
    <DropdownMenu open={open} onOpenChange={onOpenChange}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={ariaLabel}
          className={cn(
            hoverReveal &&
              'opacity-0 group-hover:opacity-100 data-[state=open]:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100',
            className
          )}
        >
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className={contentClassName}
        onCloseAutoFocus={onCloseAutoFocus}
      >
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
