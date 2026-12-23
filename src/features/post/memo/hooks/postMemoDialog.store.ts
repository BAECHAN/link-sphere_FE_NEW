import { create } from 'zustand';
import type { Post } from '@/entities/post/model/post.schema';

/** 메모 창의 열림 키. 여는 쪽(카드, 북마크 저장 안내)과 RootLayout에서 그리는 쪽이 같은 키를 쓴다 */
export const POST_MEMO_DIALOG_KEY = 'postMemoDialogOpen';

/** 창을 연 글과 지금 메모. 메모가 없으면 빈 글자다 */
export interface PostMemoDialogTarget {
  postId: Post['id'];
  memo: string;
}

interface PostMemoDialogState {
  /** 닫혀도 비우지 않는다 - 닫히는 움직임 도중 내용이 사라지지 않게 한다(postBookmarkFolderDialog.store.ts와 같은 이유) */
  target: PostMemoDialogTarget | null;
  /** 몇 번째로 연 창인지 - 다시 열면 쓰던 글이 남지 않게 입력을 새로 시작한다 */
  openCount: number;
  /** 창을 연 순간 초점이 있던 요소 - 닫을 때 이미 없으면 그 글의 메뉴 버튼으로 초점을 보낸다 */
  opener: Element | null;
  setTarget: (target: PostMemoDialogTarget) => void;
  /** 저장한 메모를 넣는다 - 닫은 뒤 앞으로 가기로 다시 열어도 저장한 글이 보인다 */
  syncMemo: (target: PostMemoDialogTarget) => void;
  clearTarget: () => void;
}

export const usePostMemoDialogStore = create<PostMemoDialogState>()((set, get) => ({
  target: null,
  openCount: 0,
  opener: null,
  setTarget: (target) =>
    set((state) => ({
      target,
      openCount: state.openCount + 1,
      opener: document.activeElement,
    })),
  syncMemo: (saved) => {
    if (get().target?.postId !== saved.postId) {
      return;
    }

    set({ target: saved });
  },
  clearTarget: () => set({ target: null, opener: null }),
}));
