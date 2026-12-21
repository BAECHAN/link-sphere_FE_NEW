import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogTrigger,
  DialogHeader,
  DialogTitle,
} from '@baechan/ui/atoms/dialog';
import { SheetDialogContent } from '@baechan/ui/elements/dialog/SheetDialogContent';
import { Button } from '@baechan/ui/atoms/button';
import { Input } from '@baechan/ui/atoms/input';
import { Label } from '@baechan/ui/atoms/label';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';

const meta = {
  title: 'Shared/UI/Elements/Dialog/SheetDialogContent',
  component: SheetDialogContent,
  tags: ['ready'],
  args: {
    isMobile: false,
  },
} satisfies Meta<typeof SheetDialogContent>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

// 문서를 열자마자 창이 뜨지 않게 닫아 두고, 테스트에서는 play가 열어 열린 모습까지 접근성 검사를 받게 한다.
// 나타나는 애니메이션은 투명도 0에서 시작하므로 다 나타날 때까지 기다린다
const openByTrigger: Story['play'] = async ({ canvas, userEvent }) => {
  await userEvent.click(canvas.getByRole('button'));
  const dialog = await within(document.body).findByRole('dialog');

  await waitFor(() => expect(dialog).toHaveStyle({ opacity: '1' }));
};

export const Desktop: Story = {
  render: (args) => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">가운데 창 열기</Button>
      </DialogTrigger>
      <SheetDialogContent isMobile={args.isMobile}>
        <DialogHeader className="p-4">
          <DialogTitle>폴더 고르기</DialogTitle>
          <DialogDescription>링크를 담을 폴더를 골라요.</DialogDescription>
        </DialogHeader>
      </SheetDialogContent>
    </Dialog>
  ),
  play: openByTrigger,
};

export const WithCloseButton: Story = {
  render: (args) => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">닫기 버튼이 있는 창 열기</Button>
      </DialogTrigger>
      <SheetDialogContent isMobile={args.isMobile} showCloseButton>
        <DialogHeader className="p-4">
          <DialogTitle>폴더 고르기</DialogTitle>
          <DialogDescription>링크를 담을 폴더를 골라요.</DialogDescription>
        </DialogHeader>
      </SheetDialogContent>
    </Dialog>
  ),
  play: openByTrigger,
};

export const MobileBottomSheet: Story = {
  args: {
    isMobile: true,
  },
  render: (args) => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">아래 시트 열기</Button>
      </DialogTrigger>
      <SheetDialogContent isMobile={args.isMobile}>
        <DialogHeader className="p-4">
          <DialogTitle>폴더 고르기</DialogTitle>
          <DialogDescription>링크를 담을 폴더를 골라요.</DialogDescription>
        </DialogHeader>
      </SheetDialogContent>
    </Dialog>
  ),
  play: openByTrigger,
};

const LONG_ROWS = Array.from({ length: 30 }, (_, i) => `항목 ${i + 1}`);

// 내용이 길 때 창 전체가 보이는 화면의 70%(데스크톱은 화면 높이 − 2rem)에서 멈추고, 위아래 고정 줄 사이의
// 스크롤 영역만 줄어드는지 본다 — 제목이나 아래 버튼이 화면 밖으로 밀리면 회귀다
export const MobileBottomSheetLongContent: Story = {
  args: {
    isMobile: true,
  },
  render: (args) => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">긴 목록 열기</Button>
      </DialogTrigger>
      <SheetDialogContent isMobile={args.isMobile}>
        <DialogHeader className="border-b p-4">
          <DialogTitle>폴더 고르기</DialogTitle>
          <DialogDescription>목록만 스크롤되고 위아래 줄은 그대로 있어요.</DialogDescription>
        </DialogHeader>
        <ul className="min-h-0 overflow-y-auto py-1">
          {LONG_ROWS.map((row) => (
            <li key={row}>
              <Button variant="ghost" className="w-full justify-start rounded-none px-4">
                {row}
              </Button>
            </li>
          ))}
        </ul>
        <div className="border-t p-3">
          <DialogClose asChild>
            <Button className="w-full">확인</Button>
          </DialogClose>
        </div>
      </SheetDialogContent>
    </Dialog>
  ),
  play: openByTrigger,
};

// 닫기를 눌러 딤(32%)과 시트가 같은 300ms 곡선으로 함께 사라지는지 본다 — 딤이 먼저 밝아지면 회귀다
export const MobileBottomSheetClose: Story = {
  args: {
    isMobile: true,
  },
  render: (args) => (
    <Dialog defaultOpen>
      <DialogTrigger asChild>
        <Button variant="outline">시트 열기</Button>
      </DialogTrigger>
      <SheetDialogContent isMobile={args.isMobile}>
        <DialogHeader className="p-4">
          <DialogTitle>모바일: 딤과 시트가 함께 닫힘</DialogTitle>
        </DialogHeader>
        <div className="p-4 pt-0">
          <DialogClose asChild>
            <Button className="w-full">닫기</Button>
          </DialogClose>
        </div>
      </SheetDialogContent>
    </Dialog>
  ),
};

export const NoOutsideDismiss: Story = {
  args: {
    isMobile: true,
  },
  render: (args) => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">폴더 만들기</Button>
      </DialogTrigger>
      <SheetDialogContent isMobile={args.isMobile} dismissOnOutsideClick={false} showCloseButton>
        <DialogHeader className="p-4">
          <DialogTitle>폴더 만들기</DialogTitle>
          <DialogDescription>시트 바깥을 눌러도 적던 이름이 사라지지 않아요.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-2 p-4 pt-0">
          <Label htmlFor="folder-name">폴더 이름</Label>
          <Input id="folder-name" />
        </div>
      </SheetDialogContent>
    </Dialog>
  ),
  play: async (context) => {
    await openByTrigger(context);

    const dialog = within(document.body).getByRole('dialog');
    const overlay = dialog.previousElementSibling;

    await expect(overlay).not.toBeNull();
    // 연 직후의 클릭은 이 속성과 상관없이 무시되므로(useOpenClickGuard) 그 시간이 지난 뒤에 누른다
    await new Promise((resolve) => setTimeout(resolve, DOUBLE_CLICK_GUARD_MS + 100));
    await context.userEvent.click(overlay as Element);
    await expect(dialog).toHaveAttribute('data-state', 'open');
  },
};
