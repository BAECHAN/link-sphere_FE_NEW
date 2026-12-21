import { create } from 'zustand';

interface NotifiedCommentsState {
  /**
   * 알림으로 온 댓글의 id를 글마다 온 순서대로 모은 것. 화면의 목록에 아직 없으면 "새 댓글 N개 보기" 버튼이 뜬다
   * (docs/COMMENT.md §5). 탭 메모리에만 둔다 - 새로고침하면 목록도 새로 받아 새 댓글이 보인다.
   */
  commentIdsByPost: Record<string, string[]>;
  addNotifiedComment: (postId: string, commentId: string) => void;
  removeNotifiedComments: (postId: string, commentIds: string[]) => void;
}

export const useNotifiedCommentsStore = create<NotifiedCommentsState>()((set) => ({
  commentIdsByPost: {},
  // 같은 댓글이 다시 오면 가장 최근에 온 자리로 옮긴다
  addNotifiedComment: (postId, commentId) =>
    set(({ commentIdsByPost }) => {
      const others = (commentIdsByPost[postId] ?? []).filter((id) => id !== commentId);

      return { commentIdsByPost: { ...commentIdsByPost, [postId]: [...others, commentId] } };
    }),
  removeNotifiedComments: (postId, commentIds) =>
    set(({ commentIdsByPost }) => {
      const rest = (commentIdsByPost[postId] ?? []).filter((id) => !commentIds.includes(id));

      return { commentIdsByPost: { ...commentIdsByPost, [postId]: rest } };
    }),
}));
