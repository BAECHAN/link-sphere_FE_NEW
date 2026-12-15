import type { Meta, StoryObj } from '@storybook/react-vite';
import { Pencil, Trash } from 'lucide-react';
import { KebabMenu } from '@baechan/ui/elements/KebabMenu';
import { DropdownMenuItem } from '@baechan/ui/atoms/dropdown-menu';

const meta = {
  title: 'Shared/UI/Elements/KebabMenu',
  component: KebabMenu,
  tags: ['autodocs', 'experimental'],
  argTypes: {
    hoverReveal: { control: 'boolean' },
    'aria-label': { control: 'text' },
  },
  args: {
    'aria-label': '메뉴 열기',
    hoverReveal: false,
    children: (
      <>
        <DropdownMenuItem>
          <Pencil className="mr-2 h-4 w-4" />
          수정
        </DropdownMenuItem>
        <DropdownMenuItem className="text-fg-critical focus:text-fg-critical">
          <Trash className="mr-2 h-4 w-4" />
          삭제
        </DropdownMenuItem>
      </>
    ),
  },
} satisfies Meta<typeof KebabMenu>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** PostCard 선례 — 항상 노출(hover-reveal 없음) */
export const AlwaysVisible: Story = {
  args: {
    hoverReveal: false,
  },
};

/** FolderSidebar 선례 — 부모 `group` hover·키보드 포커스 때 노출(주 입력이 터치인 기기에서는 항상 노출) */
export const HoverReveal: Story = {
  decorators: [
    (Story) => (
      <div className="group flex h-10 w-48 items-center justify-end rounded-md border px-2 hover:bg-bg-transparent-pressed">
        <Story />
      </div>
    ),
  ],
  args: {
    hoverReveal: true,
  },
};
