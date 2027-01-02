import { useEffect } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { expect, waitFor, within } from 'storybook/test';
import {
  useAlertDialog,
  useAlertDialogStore,
} from '@baechan/ui/elements/dialog/alert-dialog/alertDialog.store';
import { CONFIRM_DIALOG_TEXTS } from '@/shared/config/confirm-dialog-texts';
import { RouteAlertDialogs } from '@/shared/ui/elements/dialog/alert-dialog/RouteAlertDialogs';

// 이 앱의 확인창을 모두 그린다. 글자는 앱과 같은 CONFIRM_DIALOG_TEXTS에서 읽는다. 창의 모양과 조작은 패키지의
// GlobalAlertDialogs 스토리가 본다. 스토리 이름은 CONFIRM_DIALOG_TEXTS의 이름을 PascalCase로 적은 것이다
// (confirm-dialog-texts.test.ts가 빠진 것을 찾는다).

const meta = {
  title: 'Shared/UI/Elements/Dialog/AlertDialog/RouteAlertDialogs',
  component: RouteAlertDialogs,
  parameters: {
    docs: {
      // 확인창은 화면 전체를 덮어 한 화면에 하나만 그릴 수 있다. 스토리마다 iframe으로 나눈다
      story: { inline: false, height: '280px' },
      canvas: { sourceState: 'none' },
    },
  },
  // 글자가 맞는지가 아니라 창이 떴는지만 본다. 빈 화면도 접근성 검사를 통과하기 때문이다
  play: async () => {
    const dialog = await within(document.body).findByRole('alertdialog');

    // 서서히 나타나는 첫 순간은 투명해 보이지 않는 것으로 잡힌다
    await waitFor(() => expect(dialog).toBeVisible());
  },
} satisfies Meta<typeof RouteAlertDialogs>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

type ConfirmTexts = Parameters<ReturnType<typeof useAlertDialog>['openConfirm']>[0];

/** 그려지면 바로 확인창을 연다. 다른 스토리로 옮기면 열린 창이 전역 스토어에 남지 않게 비운다 */
function OpenedConfirm({ texts }: { texts: ConfirmTexts }) {
  const openConfirm = useAlertDialogStore((state) => state.openConfirm);

  useEffect(() => {
    openConfirm(texts);

    return () => useAlertDialogStore.setState({ dialogs: [] });
  }, [openConfirm, texts]);

  return <RouteAlertDialogs />;
}

function storyOf(texts: ConfirmTexts): Story {
  return {
    render: () => (
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <OpenedConfirm texts={texts} />
      </MemoryRouter>
    ),
  };
}

// 되돌리기 어렵거나 크게 바뀌는 일
export const PostDelete: Story = storyOf(CONFIRM_DIALOG_TEXTS.postDelete);
export const CommentDelete: Story = storyOf(CONFIRM_DIALOG_TEXTS.commentDelete);
export const FolderDelete: Story = storyOf(CONFIRM_DIALOG_TEXTS.folderDelete('개발'));
export const AccountDelete: Story = storyOf(CONFIRM_DIALOG_TEXTS.accountDelete);
export const LogoutAll: Story = storyOf(CONFIRM_DIALOG_TEXTS.logoutAll);
export const VisibilityToPublic: Story = storyOf(CONFIRM_DIALOG_TEXTS.visibilityToPublic);
export const VisibilityToPrivate: Story = storyOf(CONFIRM_DIALOG_TEXTS.visibilityToPrivate);

// 쓰던 글을 두고 떠날 때
export const LeavePage: Story = storyOf(CONFIRM_DIALOG_TEXTS.leavePage);
export const LeaveByLogout: Story = storyOf(CONFIRM_DIALOG_TEXTS.leaveByLogout);
export const LeaveSignUp: Story = storyOf(CONFIRM_DIALOG_TEXTS.leaveSignUp);
export const CloseOverlay: Story = storyOf(CONFIRM_DIALOG_TEXTS.closeOverlay);

// 보낸 요청의 답을 기다릴 때
export const PendingSignUp: Story = storyOf(CONFIRM_DIALOG_TEXTS.pendingSignUp);
export const PendingPostCreate: Story = storyOf(CONFIRM_DIALOG_TEXTS.pendingPostCreate);
export const PendingPostUpdate: Story = storyOf(CONFIRM_DIALOG_TEXTS.pendingPostUpdate);
