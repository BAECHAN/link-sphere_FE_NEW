import { create } from 'zustand';
import { ReactNode } from 'react';
import { devtools } from 'zustand/middleware';
import { useShallow } from 'zustand/react/shallow';
import { DURATION_MS } from '@baechan/ui/tokens';

export interface AlertDialogData {
  id: string;
  title?: ReactNode;
  message: ReactNode | string;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  type: 'alert' | 'confirm';
  isOpen: boolean;
}

type OpenAlertOptions = Pick<AlertDialogData, 'title' | 'message' | 'confirmText' | 'onConfirm'>;
// 버튼의 색·자리·초기 포커스는 호출부가 고를 수 없다 - GlobalAlertDialogs.tsx가 고정한다
// (docs/FE-ARCHITECTURE.md §10). 호출부가 정하는 것은 문구와 동작뿐이다.
type OpenConfirmOptions = Pick<
  AlertDialogData,
  'title' | 'message' | 'confirmText' | 'cancelText' | 'onConfirm' | 'onCancel'
>;

interface AlertDialogStore {
  dialogs: AlertDialogData[];
  openAlert: (data: OpenAlertOptions) => void;
  openConfirm: (data: OpenConfirmOptions) => void;
  close: (id: string) => void;
  remove: (id: string) => void;
  cancelAlertDialog: (id: string) => void;
}

export const useAlertDialogStore = create<AlertDialogStore>()(
  devtools(
    (set, get) => ({
      dialogs: [],
      openAlert: (data) =>
        set((state) => ({
          dialogs: [
            ...state.dialogs,
            { ...data, id: Math.random().toString(36).slice(2), type: 'alert', isOpen: true },
          ],
        })),
      openConfirm: (data) =>
        set((state) => ({
          dialogs: [
            ...state.dialogs,
            { ...data, id: Math.random().toString(36).slice(2), type: 'confirm', isOpen: true },
          ],
        })),
      close: (id) =>
        set((state) => ({
          dialogs: state.dialogs.map((dialog) =>
            dialog.id === id ? { ...dialog, isOpen: false } : dialog
          ),
        })),
      remove: (id) =>
        set((state) => ({
          dialogs: state.dialogs.filter((dialog) => dialog.id !== id),
        })),
      // GlobalAlertDialogs.tsx의 취소 버튼과 동일한 동작을 컴포넌트 바깥(라우터 blocker)에서도 실행할 수 있게 노출한다.
      cancelAlertDialog: (id) => {
        const dialog = get().dialogs.find((a) => a.id === id);

        if (dialog?.type === 'confirm') {
          dialog.onCancel?.();
        }

        get().close(id);
        // 닫힘 애니메이션(alert-dialog.tsx의 duration-d4)보다 길게 기다린 뒤 목록에서 뺀다(GlobalAlertDialogs.tsx와 같은 값)
        setTimeout(() => get().remove(id), DURATION_MS.d6);
      },
    }),
    { name: 'alert-dialog-store' }
  )
);

/**
 * 현재 열려있는 Alert/Confirm의 id를 즉시 읽는다. 리액트 렌더를 구독하지 않는 시점
 * (라우터 blocker 판정 등)에서만 사용한다.
 */
export function getOpenAlertDialogId(): string | null {
  return useAlertDialogStore.getState().dialogs.find((dialog) => dialog.isOpen)?.id ?? null;
}

/**
 * Alert/Confirm을 호출하기 위한 Hook
 */
export function useAlertDialog() {
  // 셀렉터로 액션만 구독한다 - 스토어 전체를 구독하면 알림이 열리고 닫힐 때마다(dialogs 변경)
  // 이 훅을 쓰는 모든 컴포넌트가 다시 렌더된다.
  const { openAlert, openConfirm } = useAlertDialogStore(
    useShallow((state) => ({
      openAlert: state.openAlert,
      openConfirm: state.openConfirm,
    }))
  );

  return {
    openAlert: (options: OpenAlertOptions) => openAlert(options),
    openConfirm: (options: OpenConfirmOptions) => openConfirm(options),
  };
}
