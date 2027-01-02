import { useRef } from 'react';
import { useBackClosableOverlay } from '@/shared/hooks/useBackClosableOverlay';
import { useShortcut } from '@/shared/shortcut/useShortcut';

/** 단축키 도움말 창의 열림 상태와 닫기. 여는 키는 창 코드를 받기 전에도 들어야 해서 useOpenShortcutDialogByKey가 듣는다 */
export function useShortcutDialog() {
  const { isOpen, close } = useBackClosableOverlay('shortcutDialogOpen');
  const contentRef = useRef<HTMLDivElement>(null);

  // 창이 열리면 배경이 가려져 여는 쪽은 꺼진다. 이 창은 가려지지 않으므로 창을 기준으로 들으면 닫을 수 있다
  useShortcut(
    isOpen ? 'toggleShortcutDialog' : undefined,
    (event) => {
      if (!event.repeat) {
        close();
      }
    },
    { targetRef: contentRef }
  );

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      close();
    }
  };

  return { isOpen, contentRef, handleOpenChange };
}
