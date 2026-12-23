import type { BackClosableOverlayKey } from '@/shared/config/back-closable-overlay';
import { useAuthGuard } from '@/entities/auth/hooks/useAuthGuard';
import {
  useBackClosableOverlayOpen,
  useBackClosableOverlayOpenReplacingCurrent,
} from '@/shared/hooks/useBackClosableOverlay';
import { RouterEvents } from '@/shared/lib/router/router-events';
import {
  POST_MEMO_DIALOG_KEY,
  usePostMemoDialogStore,
  type PostMemoDialogTarget,
} from '@/features/post/memo/hooks/postMemoDialog.store';

// 라우터가 가 있는 위치에서 읽는다(useBackClosableOverlay.ts와 같은 출처)
function isOnEntryOf(key: BackClosableOverlayKey) {
  return Boolean((RouterEvents.getLocation()?.state as Record<string, boolean> | null)?.[key]);
}

/**
 * 메모 창 열기 - 카드의 메뉴와 메모 상자, 북마크 저장 안내의 [메모 쓰기]가 쓴다. 창은 RootLayout의
 * GlobalPostMemoDialog 하나가 그리고, 여기서는 대상을 넣고 열기만 한다(useBookmarkPostButton과 같은 방식).
 */
export function useOpenPostMemoDialog() {
  const guard = useAuthGuard();
  const openOverlay = useBackClosableOverlayOpen(POST_MEMO_DIALOG_KEY);
  const openReplacingCurrent = useBackClosableOverlayOpenReplacingCurrent(POST_MEMO_DIALOG_KEY);
  const setTarget = usePostMemoDialogStore((state) => state.setTarget);

  return (target: PostMemoDialogTarget) => {
    // 저장 안내는 창 위에 떠 있어 메모를 쓰는 중에도 누를 수 있다 - 쓰던 글을 빈 창으로 바꾸지 않는다
    if (isOnEntryOf(POST_MEMO_DIALOG_KEY)) {
      return;
    }

    guard(() => {
      setTarget(target);

      // 저장 안내가 떠 있는 동안 폴더 선택 창을 다시 열었으면 그 칸을 바꾼다 - 남기면 메모 창을 닫을 때 다시 열린다
      if (isOnEntryOf('bookmarkFolderDialogOpen')) {
        openReplacingCurrent();
      } else {
        openOverlay();
      }
    });
  };
}
