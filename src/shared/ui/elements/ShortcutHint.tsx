import { Kbd } from '@baechan/ui/atoms/kbd';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { ShortcutUtil } from '@/shared/shortcut/shortcut.util';
import type { ShortcutId } from '@/shared/shortcut/shortcuts';

interface ShortcutHintProps {
  /** 어느 단축키인지. 등록부(`SHORTCUTS`)의 이름이에요. */
  shortcut: ShortcutId;
  /** 버튼이나 링크의 어느 자리에 겹칠지 정하는 클래스예요. */
  className?: string;
}

/** ⌘(Mac 밖은 Ctrl)를 누르고 있는 동안 버튼이나 링크 위에 겹쳐 보이는 단축키 배지예요. */
export function ShortcutHint({ shortcut, className }: ShortcutHintProps) {
  return (
    <Kbd
      aria-hidden="true"
      className={cn(
        'absolute whitespace-nowrap bg-bg-neutral-solid text-fg-on-neutral-solid pointer-coarse:hidden',
        className
      )}
    >
      {ShortcutUtil.getHintLabel(shortcut)}
    </Kbd>
  );
}
