import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import { useState } from 'react';
import {
  Dialog,
  DialogTrigger,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from '@baechan/ui/atoms/dialog';
import { Button } from '@baechan/ui/atoms/button';
import { Input } from '@baechan/ui/atoms/input';
import { Label } from '@baechan/ui/atoms/label';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';

const meta = {
  title: 'Shared/UI/Atoms/Dialog',
  component: Dialog,
  tags: ['ready'],
} satisfies Meta<typeof Dialog>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">프로필 고치기</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>프로필 고치기</DialogTitle>
          <DialogDescription>다른 사람에게 보이는 이름이에요.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-2 py-4">
          <Label htmlFor="nickname">이름</Label>
          <Input id="nickname" defaultValue="홍길동" />
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">취소</Button>
          </DialogClose>
          <Button>저장</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
  // Tab과 Shift+Tab으로 창 안을 한 바퀴씩 돌아도 초점이 뒤 화면으로 새지 않는다
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: '프로필 고치기' }));

    const dialog = await within(document.body).findByRole('dialog');

    await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement));

    const start = document.activeElement;
    const visited = new Set<Element | null>();

    for (const shift of [false, true]) {
      for (let i = 0; i < 4; i += 1) {
        await userEvent.tab({ shift });
        await expect(dialog).toContainElement(document.activeElement as HTMLElement);
        visited.add(document.activeElement);
      }

      await expect(start).toHaveFocus();
    }

    await expect(visited.size).toBe(4);
  },
};

function ControlledDialog() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">이름 바꾸기</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>이름 바꾸기</DialogTitle>
          <DialogDescription>저장이 끝나면 창을 닫아요.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button onClick={() => setOpen(false)}>저장</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** 열림 상태를 쓰는 쪽이 가진다. 저장이 성공했을 때만 닫는 것처럼 코드로 여닫아야 할 때 쓴다. */
export const Controlled: Story = {
  render: () => <ControlledDialog />,
};

function PressTwiceDialog() {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(0);

  const save = () => {
    setSaved((count) => count + 1);
    setOpen(false);
  };

  return (
    <div className="flex flex-col items-start gap-3">
      <p>저장 {saved}번</p>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline">이름 바꾸기</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>이름 바꾸기</DialogTitle>
            <DialogDescription>저장을 빠르게 두 번 눌러도 한 번만 저장돼요.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={save}>저장</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** 창이 흐려지며 닫히는 동안 안쪽 버튼을 또 눌러도 다시 실행되지 않는다. */
export const PressTwice: Story = {
  render: () => <PressTwiceDialog />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: '이름 바꾸기' }));

    const dialog = await within(document.body).findByRole('dialog');
    const saveButton = within(dialog).getByRole('button', { name: '저장' });

    // 창이 뜬 직후의 클릭은 따로 무시하므로 그 시간이 지난 뒤에 누른다
    await new Promise((resolve) => setTimeout(resolve, DOUBLE_CLICK_GUARD_MS));
    await userEvent.click(saveButton);
    await expect(dialog).toHaveAttribute('data-state', 'closed');
    await userEvent.click(saveButton);

    await waitFor(() => expect(dialog).not.toBeInTheDocument());
    await expect(canvas.getByText('저장 1번')).toBeInTheDocument();
  },
};

/** 바깥(오버레이)을 눌러도 닫히지 않는다. Esc 키와 닫기 버튼으로만 닫힌다. */
export const NoOutsideDismiss: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">의견 보내기</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]" dismissOnOutsideClick={false}>
        <DialogHeader>
          <DialogTitle>의견 보내기</DialogTitle>
          <DialogDescription>창 바깥을 눌러도 쓰던 글이 사라지지 않아요.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-2 py-4">
          <Label htmlFor="feedback">의견</Label>
          <Input id="feedback" />
        </div>
      </DialogContent>
    </Dialog>
  ),
};

export const WithoutCloseButton: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">새 기능 보기</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>폴더에 담을 수 있어요</DialogTitle>
          <DialogDescription>저장한 링크를 폴더로 나눠 보세요.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button>알겠어요</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};
