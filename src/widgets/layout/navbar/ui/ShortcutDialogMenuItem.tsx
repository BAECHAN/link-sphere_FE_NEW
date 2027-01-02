import { DropdownMenuItem } from '@baechan/ui/atoms/dropdown-menu';
import { Kbd } from '@baechan/ui/atoms/kbd';
import { TEXTS } from '@/shared/config/texts';
import { useBackClosableOverlayOpen } from '@/shared/hooks/useBackClosableOverlay';
import { ShortcutUtil } from '@/shared/shortcut/shortcut.util';

/** 프로필 메뉴와 비회원의 ⋮ 메뉴에 함께 두는 "키보드 단축키" 항목. 터치가 주 입력인 기기에서는 숨긴다 */
export function ShortcutDialogMenuItem() {
  const openShortcutDialog = useBackClosableOverlayOpen('shortcutDialogOpen');

  return (
    <DropdownMenuItem
      aria-keyshortcuts={ShortcutUtil.getAriaKeyShortcuts('toggleShortcutDialog')}
      className="justify-between gap-4 pointer-coarse:hidden"
      onClick={() => openShortcutDialog()}
    >
      {TEXTS.shortcuts.dialogTitle}
      <Kbd aria-hidden="true">{ShortcutUtil.getLabel('toggleShortcutDialog')}</Kbd>
    </DropdownMenuItem>
  );
}
