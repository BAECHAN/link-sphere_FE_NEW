import { create } from 'zustand';
import type { AppealTarget } from '@/entities/appeal/model/appeal.dto';

/** 창의 열림 키. 여는 쪽(숨긴 글·댓글의 안내)과 RootLayout에서 그리는 쪽이 같은 키를 쓴다 */
export const APPEAL_DIALOG_KEY = 'appealDialogOpen';

interface AppealDialogState {
  /** 닫혀도 비우지 않는다 - 닫히는 움직임 도중 내용이 사라지지 않게 한다(postMemoDialog.store.ts와 같은 이유) */
  target: AppealTarget | null;
  /** 몇 번째로 연 창인지 - 다시 열면 쓰던 글이 남지 않게 입력을 새로 시작한다 */
  openCount: number;
  /** 창을 연 버튼 - 보내고 나면 사라져, 닫을 때 그 자리의 안내로 초점을 보낸다 */
  opener: Element | null;
  setTarget: (target: AppealTarget) => void;
  clearTarget: () => void;
}

export const useAppealDialogStore = create<AppealDialogState>()((set) => ({
  target: null,
  openCount: 0,
  opener: null,
  setTarget: (target) =>
    set((state) => ({
      target,
      openCount: state.openCount + 1,
      opener: document.activeElement,
    })),
  clearTarget: () => set({ target: null, opener: null }),
}));
