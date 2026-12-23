import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, waitFor, within } from 'storybook/test';
import { GlobalAlertDialogs } from '@baechan/ui/elements/dialog/alert-dialog/GlobalAlertDialogs';
import {
  useAlertDialog,
  useAlertDialogStore,
} from '@baechan/ui/elements/dialog/alert-dialog/alertDialog.store';
import { Button } from '@baechan/ui/atoms/button';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';

const meta = {
  title: 'Shared/UI/Elements/Dialog/AlertDialog/GlobalAlertDialogs',
  component: GlobalAlertDialogs,
  tags: ['ready'],
  // 창 목록은 페이지에 하나인 저장소에 있다 - 앞 스토리에서 연 창이 다음 스토리에 남지 않게 비운다
  beforeEach: () => {
    useAlertDialogStore.setState({ dialogs: [] });
  },
} satisfies Meta<typeof GlobalAlertDialogs>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

function AlertDemo() {
  const { openAlert } = useAlertDialog();

  return (
    <div className="flex flex-col gap-3">
      <GlobalAlertDialogs />
      <Button
        variant="outline"
        onClick={() =>
          openAlert({
            title: '저장했어요',
            message: '바뀐 내용은 다음에 열 때부터 보여요.',
          })
        }
      >
        알림창 열기
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          openAlert({
            message: '제목 없이 글만 보일 수도 있어요.',
          })
        }
      >
        제목 없는 알림창 열기
      </Button>
    </div>
  );
}

export const Default: Story = {
  render: () => <AlertDemo />,
};

// 확인창 데모 - 모든 확인창이 같은 모양이다. 취소 쪽이 흰색·왼쪽·초기 포커스, 창이 묻는 행동이
// 검은색·오른쪽이고 호출부가 바꿀 수 없다(docs/FE-ARCHITECTURE.md §10, docs/DECISIONS.md 2026-11-19).
function ConfirmDemo() {
  const { openConfirm } = useAlertDialog();

  return (
    <div className="flex flex-col gap-3">
      <GlobalAlertDialogs />
      <Button
        variant="outline"
        onClick={() =>
          openConfirm({
            title: '글을 삭제할까요?',
            message: '삭제한 글은 되돌릴 수 없어요.',
            confirmText: '삭제',
            cancelText: '취소',
          })
        }
      >
        확인창 열기
      </Button>
    </div>
  );
}

export const Confirm: Story = {
  render: () => <ConfirmDemo />,
  // 실제 브라우저에서만 볼 수 있는 자리·색을 본다. DOM 순서·Enter·Esc·X는 단위 테스트
  // (GlobalAlertDialogs.test.tsx "기본 규칙")가 본다.
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: '확인창 열기' }));

    // 확인창은 body로 포털돼 canvas 밖에 그려진다
    const dialog = await within(document.body).findByRole('alertdialog');
    const cancelButton = within(dialog).getByRole('button', { name: '취소' });
    const confirmButton = within(dialog).getByRole('button', { name: '삭제' });

    await expect(cancelButton.getBoundingClientRect().left).toBeLessThan(
      confirmButton.getBoundingClientRect().left
    );

    // 채움 색은 값을 적지 않고 의미 색 변수(bg.brand-solid)에서 읽는다 - 테마가 바뀌어도 "어느 쪽이 채움인가"만 본다
    const probe = document.createElement('div');

    probe.style.backgroundColor = 'var(--bui-color-bg-brand-solid)';
    document.body.append(probe);
    const filledColor = getComputedStyle(probe).backgroundColor;

    probe.remove();

    await expect(getComputedStyle(confirmButton).backgroundColor).toBe(filledColor);
    await expect(getComputedStyle(cancelButton).backgroundColor).not.toBe(filledColor);
    await waitFor(() => expect(cancelButton).toHaveFocus());
  },
};

function PressTwiceDemo() {
  const { openConfirm } = useAlertDialog();
  const [confirmed, setConfirmed] = useState(0);
  const [canceled, setCanceled] = useState(0);

  return (
    <div className="flex flex-col items-start gap-3">
      <GlobalAlertDialogs />
      <p>
        삭제 {confirmed}번, 취소 {canceled}번
      </p>
      <Button
        variant="outline"
        onClick={() =>
          openConfirm({
            title: '글을 삭제할까요?',
            message: '버튼을 빠르게 두 번 눌러도 한 번만 실행돼요.',
            confirmText: '삭제',
            onConfirm: () => setConfirmed((count) => count + 1),
            onCancel: () => setCanceled((count) => count + 1),
          })
        }
      >
        확인창 열기
      </Button>
    </div>
  );
}

export const PressTwice: Story = {
  render: () => <PressTwiceDemo />,
  // 창이 흐려지며 닫히는 동안에도 버튼은 화면에 남아 있다. jsdom에는 그 시간이 없어 실제 브라우저에서 본다
  play: async ({ canvas, userEvent }) => {
    for (const [name, result] of [
      ['삭제', '삭제 1번, 취소 0번'],
      ['취소', '삭제 1번, 취소 1번'],
    ] as const) {
      await userEvent.click(canvas.getByRole('button', { name: '확인창 열기' }));

      const dialog = await within(document.body).findByRole('alertdialog');
      const button = within(dialog).getByRole('button', { name });

      // 창이 뜬 직후의 클릭은 따로 무시하므로 그 시간이 지난 뒤에 누른다
      await new Promise((resolve) => setTimeout(resolve, DOUBLE_CLICK_GUARD_MS));
      await userEvent.click(button);
      await expect(dialog).toHaveAttribute('data-state', 'closed');
      await userEvent.click(button);

      await waitFor(() => expect(dialog).not.toBeInTheDocument());
      await expect(canvas.getByText(result)).toBeInTheDocument();
    }
  },
};

function MultipleAlertDialogsDemo() {
  const { openAlert, openConfirm } = useAlertDialog();

  return (
    <div className="flex flex-wrap gap-3">
      <GlobalAlertDialogs />
      <Button variant="outline" onClick={() => openAlert({ message: '첫 번째 알림' })}>
        알림 1
      </Button>
      <Button variant="outline" onClick={() => openAlert({ message: '두 번째 알림' })}>
        알림 2
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          openConfirm({
            title: '계속할까요?',
            message: '지금까지 적은 내용은 남아 있어요.',
          })
        }
      >
        확인
      </Button>
    </div>
  );
}

export const MultipleAlertDialogs: Story = {
  render: () => <MultipleAlertDialogsDemo />,
};

function DismissOnScreenChangeDemo() {
  const { openConfirm } = useAlertDialog();
  const [screen, setScreen] = useState('글 목록');

  const openThenLeave = () => {
    openConfirm({
      title: '글을 삭제할까요?',
      message: '2초 뒤에 화면이 바뀌면 이 창도 닫혀요.',
      confirmText: '삭제',
    });
    // 뒤로 가기 대신 2초 뒤에 화면을 바꾼다
    setTimeout(() => setScreen(screen === '글 목록' ? '글 상세' : '글 목록'), 2000);
  };

  return (
    <div className="flex flex-col items-start gap-3">
      <GlobalAlertDialogs dismissKey={screen} />
      <p>지금 화면: {screen}</p>
      <Button variant="outline" onClick={openThenLeave}>
        창을 열고 2초 뒤에 화면 바꾸기
      </Button>
    </div>
  );
}

export const DismissOnScreenChange: Story = {
  render: () => <DismissOnScreenChangeDemo />,
  play: async ({ canvas, userEvent }) => {
    const body = within(document.body);

    await userEvent.click(canvas.getByRole('button', { name: /화면 바꾸기/ }));
    await expect(await body.findByRole('alertdialog')).toBeInTheDocument();
    await waitFor(() => expect(body.queryByRole('alertdialog')).toBeNull(), { timeout: 4000 });
    await expect(canvas.getByText('지금 화면: 글 상세')).toBeInTheDocument();
  },
};
