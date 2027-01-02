import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithUiTexts } from '#test/render';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';
import { KO_UI_TEXTS } from '@baechan/ui/texts/ko-ui-texts';
import {
  getOpenAlertDialogId,
  useAlertDialogStore,
} from '@baechan/ui/elements/dialog/alert-dialog/alertDialog.store';
import { GlobalAlertDialogs } from '@baechan/ui/elements/dialog/alert-dialog/GlobalAlertDialogs';

// 이 부품은 라우터를 모른다 - 모두 라우터 없이 그린다. 라우터 위치와 이은 동작은
// 앱의 RouteAlertDialogs.test.tsx가 본다.

const CONFIRM_MESSAGE = 'confirm-message';

function openConfirm(onCancel?: () => void) {
  act(() => {
    useAlertDialogStore.getState().openConfirm({ message: CONFIRM_MESSAGE, onCancel });
  });
}

describe('GlobalAlertDialogs dismissKey', () => {
  beforeEach(() => {
    useAlertDialogStore.setState({ dialogs: [] });
  });

  it('확인창이 열린 뒤 dismissKey가 바뀌면 취소로 닫힌다', async () => {
    const onCancel = vi.fn();
    const { rerender } = renderWithUiTexts(<GlobalAlertDialogs dismissKey="a" />);

    openConfirm(onCancel);
    await screen.findByText(CONFIRM_MESSAGE);

    rerender(<GlobalAlertDialogs dismissKey="b" />);

    expect(getOpenAlertDialogId()).toBeNull();
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it('dismissKey가 그대로면 다시 그려도 열려 있다', async () => {
    const onCancel = vi.fn();
    const { rerender } = renderWithUiTexts(<GlobalAlertDialogs dismissKey="a" />);

    openConfirm(onCancel);
    await screen.findByText(CONFIRM_MESSAGE);

    rerender(<GlobalAlertDialogs dismissKey="a" />);

    expect(getOpenAlertDialogId()).not.toBeNull();
    expect(onCancel).not.toHaveBeenCalled();
  });

  it('dismissKey를 넘기지 않으면 라우터 없이도 그려지고 다시 그려도 열려 있다', async () => {
    const onCancel = vi.fn();
    const { rerender } = renderWithUiTexts(<GlobalAlertDialogs />);

    openConfirm(onCancel);
    await screen.findByText(CONFIRM_MESSAGE);

    rerender(<GlobalAlertDialogs />);

    expect(getOpenAlertDialogId()).not.toBeNull();
    expect(onCancel).not.toHaveBeenCalled();
  });
});

// 문장 끝 판정은 lib/text/sentence.ts 한 곳에 있다 - 여기서는 확인창이 그 결과를 줄바꿈으로 그리는지만 본다
describe('GlobalAlertDialogs 문구 줄바꿈', () => {
  beforeEach(() => {
    useAlertDialogStore.setState({ dialogs: [] });
  });

  it('두 문장 문구는 문장 끝에서 줄을 바꾼다', async () => {
    renderWithUiTexts(<GlobalAlertDialogs />);

    act(() => {
      useAlertDialogStore
        .getState()
        .openConfirm({ message: '정말 삭제할까요? 삭제된 데이터는 복구할 수 없어요.' });
    });

    const message = await screen.findByText('정말 삭제할까요? 삭제된 데이터는 복구할 수 없어요.');

    expect(message.textContent).toBe('정말 삭제할까요?\n삭제된 데이터는 복구할 수 없어요.');
    expect(message).toHaveClass('whitespace-pre-wrap');
  });

  it('한 문장 문구는 그대로 그린다', async () => {
    renderWithUiTexts(<GlobalAlertDialogs />);

    act(() => {
      useAlertDialogStore.getState().openConfirm({ message: '이 폴더를 삭제할까요?' });
    });

    const message = await screen.findByText('이 폴더를 삭제할까요?');

    expect(message.textContent).toBe('이 폴더를 삭제할까요?');
  });
});

// 확인창(Confirm)의 모양과 기본 동작은 호출부가 바꿀 수 없다 - 취소 쪽이 왼쪽(DOM에서 앞)이고
// 초기 포커스를 받으며, Enter·Esc·X는 모두 취소다(docs/FE-ARCHITECTURE.md §10,
// docs/DECISIONS.md 2026-11-19). 뒤로가기(dismissKey)는 위 describe가 본다. 실제 색과 좌표는
// jsdom이 계산하지 못해 GlobalAlertDialogs.stories.tsx의 Confirm 스토리 play가 본다.
describe('GlobalAlertDialogs 기본 규칙', () => {
  const CONFIRM_TEXT = 'confirm-action';
  const CUSTOM_CANCEL_TEXT = 'custom-cancel';

  beforeEach(() => {
    useAlertDialogStore.setState({ dialogs: [] });
    // 열린 직후 클릭 가드(alert-dialog.tsx)의 시계만 가짜로 돌린다(alert-dialog.test.tsx와 같다)
    vi.useFakeTimers({ toFake: ['Date'] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  async function renderOpenConfirm(cancelText?: string) {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    renderWithUiTexts(<GlobalAlertDialogs />);

    act(() => {
      useAlertDialogStore.getState().openConfirm({
        message: CONFIRM_MESSAGE,
        confirmText: CONFIRM_TEXT,
        cancelText,
        onConfirm,
        onCancel,
      });
    });

    const dialog = await screen.findByRole('alertdialog');

    return { dialog, onConfirm, onCancel };
  }

  it('취소 버튼이 확인 버튼보다 앞(왼쪽)에 있다', async () => {
    const { dialog } = await renderOpenConfirm();

    const cancelButton = within(dialog).getByRole('button', {
      name: KO_UI_TEXTS.alertDialog.cancel,
    });
    const confirmButton = within(dialog).getByRole('button', { name: CONFIRM_TEXT });

    expect(
      cancelButton.compareDocumentPosition(confirmButton) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it('열리면 취소 버튼에 포커스가 있다', async () => {
    const { dialog } = await renderOpenConfirm();

    await waitFor(() =>
      expect(
        within(dialog).getByRole('button', { name: KO_UI_TEXTS.alertDialog.cancel })
      ).toHaveFocus()
    );
  });

  it('포커스를 줄 때 화면을 스크롤하지 않는다', async () => {
    const focus = vi.spyOn(HTMLElement.prototype, 'focus');

    try {
      const { dialog } = await renderOpenConfirm();
      const cancelButton = within(dialog).getByRole('button', {
        name: KO_UI_TEXTS.alertDialog.cancel,
      });

      await waitFor(() => expect(cancelButton).toHaveFocus());

      const cancelCalls = focus.mock.calls.filter(
        (_, index) => focus.mock.contexts[index] === cancelButton
      );

      expect(cancelCalls).toEqual([[{ preventScroll: true }]]);
    } finally {
      focus.mockRestore();
    }
  });

  it('가드 시간이 지난 뒤 Enter를 누르면 취소만 실행된다', async () => {
    const user = userEvent.setup();
    const { dialog, onConfirm, onCancel } = await renderOpenConfirm();

    await waitFor(() =>
      expect(
        within(dialog).getByRole('button', { name: KO_UI_TEXTS.alertDialog.cancel })
      ).toHaveFocus()
    );

    vi.advanceTimersByTime(DOUBLE_CLICK_GUARD_MS);
    await user.keyboard('{Enter}');

    expect(onCancel).toHaveBeenCalledOnce();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('Esc를 누르면 취소가 실행된다', async () => {
    const { dialog, onConfirm, onCancel } = await renderOpenConfirm();

    fireEvent.keyDown(dialog, { key: 'Escape' });

    expect(onCancel).toHaveBeenCalledOnce();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('닫기(X)를 누르면 취소가 실행된다', async () => {
    const { dialog, onConfirm, onCancel } = await renderOpenConfirm();

    vi.advanceTimersByTime(DOUBLE_CLICK_GUARD_MS);
    fireEvent.click(within(dialog).getByRole('button', { name: KO_UI_TEXTS.common.close }));

    expect(onCancel).toHaveBeenCalledOnce();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('취소 버튼 이름은 넘기지 않으면 "취소"이고, 넘기면 그 문구다', async () => {
    const { dialog } = await renderOpenConfirm(CUSTOM_CANCEL_TEXT);

    expect(within(dialog).getByRole('button', { name: CUSTOM_CANCEL_TEXT })).toBeInTheDocument();
    expect(
      within(dialog).queryByRole('button', { name: KO_UI_TEXTS.alertDialog.cancel })
    ).not.toBeInTheDocument();
  });

  it('확인 버튼 문구가 닫기(X)와 같으면 X는 취소 문구로 읽혀, "닫기"는 확인 버튼 하나다', async () => {
    renderWithUiTexts(<GlobalAlertDialogs />);

    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    act(() => {
      useAlertDialogStore.getState().openConfirm({
        message: CONFIRM_MESSAGE,
        confirmText: KO_UI_TEXTS.common.close,
        cancelText: CUSTOM_CANCEL_TEXT,
        onConfirm,
        onCancel,
      });
    });

    const dialog = await screen.findByRole('alertdialog');

    vi.advanceTimersByTime(DOUBLE_CLICK_GUARD_MS);

    expect(
      within(dialog).getByRole('button', { name: KO_UI_TEXTS.common.close })
    ).toHaveTextContent(KO_UI_TEXTS.common.close);
    expect(within(dialog).getAllByRole('button', { name: CUSTOM_CANCEL_TEXT })).toHaveLength(2);

    fireEvent.click(within(dialog).getByRole('button', { name: KO_UI_TEXTS.common.close }));

    expect(onConfirm).toHaveBeenCalledOnce();
    expect(onCancel).not.toHaveBeenCalled();
  });

  it('버튼이 하나인 알림은 확인 버튼에 포커스가 있다', async () => {
    renderWithUiTexts(<GlobalAlertDialogs />);

    act(() => {
      useAlertDialogStore.getState().openAlert({ message: CONFIRM_MESSAGE });
    });

    const dialog = await screen.findByRole('alertdialog');

    await waitFor(() =>
      expect(
        within(dialog).getByRole('button', { name: KO_UI_TEXTS.alertDialog.confirm })
      ).toHaveFocus()
    );
  });
});
