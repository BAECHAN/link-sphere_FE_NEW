import { create } from 'zustand';
import type { ReportTarget } from '@/entities/report/model/report.dto';

/** 창의 열림 키. 여는 쪽(글·댓글의 메뉴)과 RootLayout에서 그리는 쪽이 같은 키를 쓴다 */
export const REPORT_DIALOG_KEY = 'reportDialogOpen';

interface ReportDialogState {
  /** 닫혀도 비우지 않는다 - 닫히는 움직임 도중 내용이 사라지지 않게 한다(postMemoDialog.store.ts와 같은 이유) */
  target: ReportTarget | null;
  /** 몇 번째로 연 창인지 - 다시 열면 쓰던 내용이 남지 않게 입력을 새로 시작한다 */
  openCount: number;
  /** 지금 대상의 신고가 끝났는지 - 끝났으면 창이 다 닫힌 뒤 대상을 비운다 */
  isDone: boolean;
  setTarget: (target: ReportTarget) => void;
  markDone: () => void;
  clearTarget: () => void;
  /** 그 사이 다른 것을 신고하려고 창을 다시 열었으면 지금 대상은 그대로 둔다 */
  clearTargetIfSame: (target: ReportTarget) => void;
}

export const useReportDialogStore = create<ReportDialogState>()((set) => ({
  target: null,
  openCount: 0,
  isDone: false,
  setTarget: (target) =>
    set((state) => ({ target, openCount: state.openCount + 1, isDone: false })),
  markDone: () => set({ isDone: true }),
  clearTarget: () => set({ target: null, isDone: false }),
  clearTargetIfSame: (target) =>
    set((state) => (state.target === target ? { target: null, isDone: false } : state)),
}));
