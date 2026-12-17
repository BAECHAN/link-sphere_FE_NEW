import { useState } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { renderWithUiTexts } from '#test/render';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';
import { KO_UI_TEXTS } from '@baechan/ui/texts/ko-ui-texts';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@baechan/ui/atoms/alert-dialog';

// AlertDialogContent가 role="alertdialog"로 렌더되고, dialog.tsx에서 옮겨 심은 가드
// (열린 직후 안쪽 클릭 무시·IME 조합 중 ESC 무시)가 그대로 동작하는지, 바깥 클릭으로는
// 닫히지 않는지 검증한다(docs/DECISIONS.md 2026-09-30 "확인창을 Radix AlertDialog로 교체").

function ControlledAlertDialog({
  onConfirm,
  onOpenChange,
}: {
  onConfirm: () => void;
  onOpenChange: (open: boolean) => void;
}) {
  const [open, setOpen] = useState(true);

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        onOpenChange(next);
      }}
    >
      <AlertDialogContent>
        <AlertDialogTitle>확인</AlertDialogTitle>
        <AlertDialogDescription>정말 삭제할까요?</AlertDialogDescription>
        <button type="button" onClick={onConfirm}>
          삭제
        </button>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function renderAlertDialog() {
  const onConfirm = vi.fn();
  const onOpenChange = vi.fn();

  renderWithUiTexts(<ControlledAlertDialog onConfirm={onConfirm} onOpenChange={onOpenChange} />);

  return { onConfirm, onOpenChange };
}

async function waitForOpen() {
  await waitFor(() => expect(screen.getByRole('alertdialog')).toBeInTheDocument());
  // Radix DismissableLayer는 바깥 pointerdown 리스너를 setTimeout(0) 뒤에야 document에
  // 붙인다 — 실제 타이머를 한 틱 흘려보내 리스너가 붙을 시간을 준다(dialog.test.tsx와 같다).
  // 바깥 닫기는 pointerdown 뒤 click 때 처리되므로 바깥 클릭은 둘 다 보낸다(dialog.test.tsx 첫 바깥 클릭 테스트 주석).
  await new Promise((resolve) => setTimeout(resolve, 0));
}

describe('AlertDialogContent', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('role="alertdialog"로 렌더되고 제목이 접근명이 된다', async () => {
    renderAlertDialog();
    await waitForOpen();

    expect(screen.getByRole('alertdialog', { name: '확인' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('열린 직후 내부 버튼 클릭은 무시한다', async () => {
    const { onConfirm } = renderAlertDialog();

    await waitForOpen();

    fireEvent.click(screen.getByRole('button', { name: '삭제' }));

    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('가드 시간이 지난 뒤의 내부 버튼 클릭은 정상 동작한다', async () => {
    const { onConfirm } = renderAlertDialog();

    await waitForOpen();

    vi.advanceTimersByTime(DOUBLE_CLICK_GUARD_MS);
    fireEvent.click(screen.getByRole('button', { name: '삭제' }));

    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('가드 시간이 지난 뒤에도 바깥 클릭으로는 닫히지 않는다', async () => {
    const { onOpenChange } = renderAlertDialog();

    await waitForOpen();

    vi.advanceTimersByTime(DOUBLE_CLICK_GUARD_MS);
    fireEvent.pointerDown(document.body);
    fireEvent.click(document.body);
    // 코드로 만든 click은 한 박자 뒤에 처리된다(dialog.test.tsx의 clickOutside 참고)
    await act(async () => {});

    expect(onOpenChange).not.toHaveBeenCalledWith(false);
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
  });

  it('ESC로는 닫힌다', async () => {
    const { onOpenChange } = renderAlertDialog();

    await waitForOpen();

    fireEvent.keyDown(screen.getByRole('alertdialog'), { key: 'Escape' });

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('한글 조합 중인 ESC는 무시한다', async () => {
    const { onOpenChange } = renderAlertDialog();

    await waitForOpen();

    fireEvent.keyDown(screen.getByRole('alertdialog'), { key: 'Escape', isComposing: true });

    expect(onOpenChange).not.toHaveBeenCalledWith(false);
  });

  it('닫기(X) 버튼은 가드 시간이 지난 뒤 닫는다', async () => {
    const { onOpenChange } = renderAlertDialog();

    await waitForOpen();

    vi.advanceTimersByTime(DOUBLE_CLICK_GUARD_MS);
    fireEvent.click(screen.getByRole('button', { name: KO_UI_TEXTS.common.close }));

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  // 실제 사용처(GlobalAlertDialogs)는 확인창마다 새로 마운트하지만, dialog.tsx와 같은 구조로 가드
  // 시계가 "마운트"가 아니라 "열린 시점"에서 시작하는지 확인한다(dialog.test.tsx 선례).
  it('닫힌 채 마운트됐다가 나중에 열려도 열린 직후 내부 클릭은 무시한다', async () => {
    const onConfirm = vi.fn();
    const content = (
      <AlertDialogContent>
        <AlertDialogTitle>확인</AlertDialogTitle>
        <AlertDialogDescription>정말 삭제할까요?</AlertDialogDescription>
        <button type="button" onClick={onConfirm}>
          삭제
        </button>
      </AlertDialogContent>
    );
    const { rerender } = renderWithUiTexts(<AlertDialog open={false}>{content}</AlertDialog>);

    vi.advanceTimersByTime(DOUBLE_CLICK_GUARD_MS * 10);

    rerender(<AlertDialog open>{content}</AlertDialog>);
    await waitForOpen();

    fireEvent.click(screen.getByRole('button', { name: '삭제' }));

    expect(onConfirm).not.toHaveBeenCalled();
  });
});

// 2026-11-26 딤에 시간 클래스가 없으면 tw-animate 기본값(150ms)으로 움직여 창(d4, 200ms)보다 먼저 끝난다
// (dialog.test.tsx "딤 시간"과 같다)
describe('AlertDialogContent — 딤 시간', () => {
  it('딤은 창과 같은 시간(d4)으로 나타나고 사라진다', () => {
    renderWithUiTexts(
      <AlertDialog open>
        <AlertDialogContent>
          <AlertDialogTitle>확인</AlertDialogTitle>
          <AlertDialogDescription>정말 삭제할까요?</AlertDialogDescription>
        </AlertDialogContent>
      </AlertDialog>
    );

    const panel = screen.getByRole('alertdialog');
    const overlay = panel.previousElementSibling;

    if (!(overlay instanceof HTMLElement)) {
      throw new Error('overlay not found');
    }

    const durations = (element: HTMLElement) =>
      [...element.classList].filter((name) => name.startsWith('duration-'));

    expect(durations(panel)).toEqual(['duration-d4']);
    expect(durations(overlay)).toEqual(durations(panel));
  });
});

describe('AlertDialogContent — 처음 초점', () => {
  function renderWithoutCloseButton(onOpenAutoFocus?: (event: Event) => void) {
    renderWithUiTexts(
      <AlertDialog open>
        <AlertDialogContent showCloseButton={false} onOpenAutoFocus={onOpenAutoFocus}>
          <AlertDialogTitle>확인</AlertDialogTitle>
          <AlertDialogDescription>정말 삭제할까요?</AlertDialogDescription>
          <button type="button" disabled>
            막힌 버튼
          </button>
          <button type="button">취소</button>
          <button type="button">삭제</button>
        </AlertDialogContent>
      </AlertDialog>
    );
  }

  it('닫기 버튼이 없으면 누를 수 있는 첫 버튼으로 간다', async () => {
    renderWithoutCloseButton();

    await waitFor(() => expect(screen.getByRole('button', { name: '취소' })).toHaveFocus());
  });

  it('쓰는 쪽이 onOpenAutoFocus에서 직접 정하면 그쪽을 따른다', async () => {
    renderWithoutCloseButton((event) => {
      event.preventDefault();
      screen.getByRole('button', { name: '삭제' }).focus();
    });

    await waitFor(() => expect(screen.getByRole('button', { name: '삭제' })).toHaveFocus());
  });

  it('닫기 버튼이 있으면 지금처럼 닫기 버튼으로 간다', async () => {
    renderAlertDialog();

    await waitFor(() =>
      expect(screen.getByRole('button', { name: KO_UI_TEXTS.common.close })).toHaveFocus()
    );
  });
});
