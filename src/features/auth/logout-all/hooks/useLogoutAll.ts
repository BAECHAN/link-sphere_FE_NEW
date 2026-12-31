import { useLogoutAllMutation } from '@/entities/auth/api/auth.queries';
import { useAlertDialog } from '@baechan/ui/elements/dialog/alert-dialog/alertDialog.store';
import { TEXTS } from '@/shared/config/texts';

/**
 * 비밀번호는 묻지 않고 확인창만 띄운다 - 남이 눌러도 로그아웃될 뿐이고, 급할 때 바로 끊는 것이 이 버튼의 목적이다
 * (사용자 결정, docs/DECISIONS.md 2026-12-31).
 */
export function useLogoutAll() {
  const { mutate: logoutAll, isPending } = useLogoutAllMutation();
  const { openConfirm } = useAlertDialog();

  const handleLogoutAll = () => {
    openConfirm({
      message: TEXTS.accountSettings.logoutAllConfirmMessage,
      confirmText: TEXTS.accountSettings.logoutAllConfirmSubmit,
      onConfirm: () => {
        logoutAll();
      },
    });
  };

  return { handleLogoutAll, isPending };
}
