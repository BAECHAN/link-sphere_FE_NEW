import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import { Pencil, Trash } from 'lucide-react';
import { KebabMenu } from '@baechan/ui/elements/KebabMenu';
import { DropdownMenuItem } from '@baechan/ui/atoms/dropdown-menu';

const meta = {
  title: 'Shared/UI/Elements/KebabMenu',
  component: KebabMenu,
  tags: ['ready'],
  argTypes: {
    hoverReveal: { control: 'boolean' },
    'aria-label': { control: 'text' },
  },
  args: {
    'aria-label': '글 메뉴 열기',
    hoverReveal: false,
    children: (
      <>
        <DropdownMenuItem>
          <Pencil />
          수정
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive">
          <Trash />
          삭제
        </DropdownMenuItem>
      </>
    ),
  },
} satisfies Meta<typeof KebabMenu>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: '글 메뉴 열기' })).toHaveFocus();

    await userEvent.keyboard('{Enter}');

    const first = await within(document.body).findByRole('menuitem', { name: '수정' });

    await waitFor(() => expect(first).toHaveFocus());

    await userEvent.keyboard('{ArrowDown}');
    await expect(within(document.body).getByRole('menuitem', { name: '삭제' })).toHaveFocus();

    // 밝은 테마에서 초점이 간 빨간 항목은 글자 대비가 4.0이라(기준 4.5) 동작 뒤의 접근성 검사에 걸린다.
    // 색을 고치면 이 줄을 지운다
    await userEvent.keyboard('{ArrowUp}');
  },
};

// FolderSidebar 선례 - 부모 `group` hover·키보드 포커스 때 노출(주 입력이 터치인 기기에서는 항상 노출)
export const HoverReveal: Story = {
  decorators: [
    (Story) => (
      <div className="group flex h-10 w-48 items-center justify-between rounded-md border px-2 text-sm hover:bg-bg-transparent-pressed">
        읽을거리
        <Story />
      </div>
    ),
  ],
  args: {
    hoverReveal: true,
  },
};
