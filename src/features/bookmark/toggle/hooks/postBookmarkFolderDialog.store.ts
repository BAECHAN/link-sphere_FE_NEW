import { create } from 'zustand';
import type { Post } from '@/entities/post/model/post.schema';
import type { BookmarkDialogOrigin } from '@/features/bookmark/toggle/utils/bookmark-return-focus.util';

/** 북마크 폴더 선택 창의 열림 키. 카드의 버튼(열기)과 RootLayout의 호스트(그리기·닫기)가 같은 키를 쓴다 */
export const POST_BOOKMARK_FOLDER_DIALOG_KEY = 'bookmarkFolderDialogOpen';

/** 창을 연 게시글과 그 북마크 상태 - 카드가 넘기던 props와 같은 모양이다 */
export interface PostBookmarkFolderDialogTarget {
  postId: Post['id'];
  isBookmarked: boolean;
  bookmarkFolderIds: string[];
  /** 이 글에 내 메모가 있는지 - 있으면 저장 안내에 [메모 쓰기]를 넣지 않는다 */
  hasMemo: boolean;
}

interface PostBookmarkFolderDialogState {
  /**
   * 닫혀도 비우지 않는다 - 닫힘 애니메이션 도중 내용이 사라져 깜빡이지 않게 한다(imageViewer.store.ts와 같은 이유).
   * 카드가 목록에서 빠진 뒤에도(북마크 페이지에서 폴더 빼기) 창은 이 값으로 끝까지 그려진다.
   */
  target: PostBookmarkFolderDialogTarget | null;
  /** 창을 연 순간의 화면 - 닫을 때 연 카드가 없으면 이웃 카드로 초점을 옮기는 데 쓴다 */
  origin: BookmarkDialogOrigin | null;
  setTarget: (target: PostBookmarkFolderDialogTarget) => void;
  setOrigin: (origin: BookmarkDialogOrigin) => void;
  /** 열린 대상 카드가 최신 북마크 상태를 넣는다. 다른 게시글이면 무시하고, 값이 같으면 갱신하지 않는다 */
  syncTarget: (next: PostBookmarkFolderDialogTarget) => void;
}

function isSameTarget(a: PostBookmarkFolderDialogTarget, b: PostBookmarkFolderDialogTarget) {
  return (
    a.postId === b.postId &&
    a.isBookmarked === b.isBookmarked &&
    a.hasMemo === b.hasMemo &&
    a.bookmarkFolderIds.length === b.bookmarkFolderIds.length &&
    a.bookmarkFolderIds.every((id, index) => id === b.bookmarkFolderIds[index])
  );
}

export const usePostBookmarkFolderDialogStore = create<PostBookmarkFolderDialogState>()(
  (set, get) => ({
    target: null,
    origin: null,
    setTarget: (target) => set({ target }),
    setOrigin: (origin) => set({ origin }),
    syncTarget: (next) => {
      const { target } = get();

      if (!target || target.postId !== next.postId || isSameTarget(target, next)) {
        return;
      }

      set({ target: next });
    },
  })
);
