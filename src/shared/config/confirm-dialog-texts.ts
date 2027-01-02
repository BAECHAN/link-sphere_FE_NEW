import { TEXTS } from '@/shared/config/texts';
import type { LeaveConfirmTexts } from '@/shared/store/unsavedChanges.store';

/** 확인창 하나의 글자. `openConfirm`에 펼쳐 넘긴다. `cancelText`가 없으면 "취소"다 */
interface ConfirmDialogTexts {
  title?: string;
  message: string;
  confirmText: string;
  cancelText?: string;
}

/** 이탈 확인창 문구(`TEXTS.unsavedChanges`)를 `openConfirm`이 받는 모양으로 바꾼다 */
export function toConfirmTexts({ title, message, confirm, cancel }: LeaveConfirmTexts) {
  return { title, message, confirmText: confirm, cancelText: cancel } satisfies ConfirmDialogTexts;
}

/**
 * 이 앱의 확인창 전부. 글자는 TEXTS에 두고 여기서는 본문과 버튼의 짝만 짓는다. 여는 코드와 Storybook의 모음 페이지
 * (RouteAlertDialogs.mdx)가 같은 값을 읽어 서로 어긋나지 않는다. `openConfirm`에 글자를 직접 적으면 ESLint
 * `custom-dialog/confirm-texts-from-config`가 막고, 모음 페이지에 빠뜨리면 confirm-dialog-texts.test.ts가 실패한다.
 */
export const CONFIRM_DIALOG_TEXTS = {
  // 되돌리기 어렵거나 크게 바뀌는 일
  postDelete: {
    message: TEXTS.messages.warning.postDeleteConfirm,
    confirmText: TEXTS.buttons.delete,
  },
  commentDelete: {
    message: TEXTS.messages.warning.commentDeleteConfirm,
    confirmText: TEXTS.buttons.delete,
  },
  folderDelete: (folderName: string) => ({
    title: TEXTS.bookmark.folder.deleteConfirmTitle(folderName),
    message: TEXTS.bookmark.folder.deleteConfirmMessage,
    confirmText: TEXTS.buttons.delete,
    cancelText: TEXTS.buttons.cancel,
  }),
  accountDelete: {
    message: TEXTS.accountSettings.deleteConfirmMessage,
    confirmText: TEXTS.accountSettings.deleteSubmit,
  },
  logoutAll: {
    message: TEXTS.accountSettings.logoutAllConfirmMessage,
    confirmText: TEXTS.accountSettings.logoutAllConfirmSubmit,
  },
  // 버튼 문구는 본문과 따로 짧게 적는다 - "확인"만으로는 버튼만 보고 무슨 일이 일어나는지 알 수 없다(2026-09-29)
  visibilityToPublic: {
    title: TEXTS.post.card.visibilityConfirmTitle,
    message: TEXTS.post.card.visibilityConfirmMessage(TEXTS.post.card.visibilityToPublic),
    confirmText: TEXTS.post.card.visibilityConfirmButtonToPublic,
    cancelText: TEXTS.buttons.cancel,
  },
  visibilityToPrivate: {
    title: TEXTS.post.card.visibilityConfirmTitle,
    message: TEXTS.post.card.visibilityConfirmMessage(TEXTS.post.card.visibilityToPrivate),
    confirmText: TEXTS.post.card.visibilityConfirmButtonToPrivate,
    cancelText: TEXTS.buttons.cancel,
  },
  // 쓰던 글을 두고 떠날 때
  leavePage: toConfirmTexts(TEXTS.unsavedChanges),
  leaveByLogout: toConfirmTexts(TEXTS.unsavedChanges.logout),
  leaveSignUp: toConfirmTexts(TEXTS.unsavedChanges.signup),
  closeOverlay: toConfirmTexts(TEXTS.unsavedChanges.closeOverlay),
  // 보낸 요청의 답을 기다릴 때
  pendingSignUp: toConfirmTexts(TEXTS.unsavedChanges.pending.signup),
  pendingPostCreate: toConfirmTexts(TEXTS.unsavedChanges.pending.postCreate),
  pendingPostUpdate: toConfirmTexts(TEXTS.unsavedChanges.pending.postUpdate),
} satisfies Record<string, ConfirmDialogTexts | ((name: string) => ConfirmDialogTexts)>;
