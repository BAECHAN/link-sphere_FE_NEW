import { useBackClosableOverlayOpen } from '@/shared/hooks/useBackClosableOverlay';
import { ShortcutUtil } from '@/shared/shortcut/shortcut.util';
import { useShortcut } from '@/shared/shortcut/useShortcut';

/**
 * ⌘/(Mac 밖은 Ctrl+/)로 단축키 도움말 창을 연다. 창(ShortcutDialog)은 코드를 늦게 받으므로 그 안에서 들으면 받기 전에 누른
 * 키가 사라진다 - 여기서 들으면 코드가 오는 대로 열린다(OverlayEntry). 닫는 키는 창이 듣는다.
 */
export function useOpenShortcutDialogByKey() {
  const open = useBackClosableOverlayOpen('shortcutDialogOpen');

  useShortcut('toggleShortcutDialog', (event) => {
    // 누르고 있으면 창이 열렸다 닫히기를 되풀이한다
    if (!event.repeat) {
      ShortcutUtil.runAfterComposition(event, () => open());
    }
  });
}
