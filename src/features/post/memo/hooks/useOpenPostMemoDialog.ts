import { useAuthGuard } from '@/entities/auth/hooks/useAuthGuard';
import { useBackClosableOverlayOpen } from '@/shared/hooks/useBackClosableOverlay';
import {
  POST_MEMO_DIALOG_KEY,
  usePostMemoDialogStore,
  type PostMemoDialogTarget,
} from '@/features/post/memo/hooks/postMemoDialog.store';

/**
 * 메모 창 열기 - 카드의 메뉴와 메모 상자, 북마크 저장 안내의 [메모 쓰기]가 쓴다. 창은 RootLayout의
 * GlobalPostMemoDialog 하나가 그리고, 여기서는 대상을 넣고 열기만 한다(useBookmarkPostButton과 같은 방식). 저장 안내는
 * 창 위에 떠 있어 다른 창이 열린 채로도 누를 수 있다 - 그때의 동작은 OverlayEntry가 정한다.
 */
export function useOpenPostMemoDialog() {
  const guard = useAuthGuard();
  const openOverlay = useBackClosableOverlayOpen(POST_MEMO_DIALOG_KEY);
  const setTarget = usePostMemoDialogStore((state) => state.setTarget);

  return (target: PostMemoDialogTarget) => {
    guard(() => openOverlay({ onAccept: () => setTarget(target) }));
  };
}
