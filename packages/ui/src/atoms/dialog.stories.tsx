import type { Meta, StoryObj } from '@storybook/react-vite';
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

const meta = {
  title: 'Shared/UI/Atoms/Dialog',
  component: Dialog,
  tags: ['experimental'],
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
