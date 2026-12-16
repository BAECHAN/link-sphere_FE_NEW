import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState } from 'react';
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
} from '@baechan/ui/atoms/alert-dialog';
import { Button } from '@baechan/ui/atoms/button';

const meta = {
  title: 'Shared/UI/Atoms/AlertDialog',
  component: AlertDialog,
  tags: ['experimental'],
} satisfies Meta<typeof AlertDialog>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

function DeletePostDialog({ showCloseButton }: { showCloseButton?: boolean }) {
  const [open, setOpen] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="outline">글 삭제</Button>
      </AlertDialogTrigger>
      <AlertDialogContent
        className="sm:max-w-[400px]"
        showCloseButton={showCloseButton}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          cancelRef.current?.focus();
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>글을 삭제할까요?</AlertDialogTitle>
          <AlertDialogDescription>삭제한 글은 되돌릴 수 없어요.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <Button ref={cancelRef} variant="outline" onClick={() => setOpen(false)}>
            취소
          </Button>
          <Button onClick={() => setOpen(false)}>삭제</Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// 취소가 왼쪽 흰색이고 열릴 때 초점을 받는다 - 확인 창의 기본 규칙(docs/DECISIONS.md 2026-11-19)
export const Default: Story = {
  render: () => <DeletePostDialog />,
};

export const WithoutCloseButton: Story = {
  render: () => <DeletePostDialog showCloseButton={false} />,
};
