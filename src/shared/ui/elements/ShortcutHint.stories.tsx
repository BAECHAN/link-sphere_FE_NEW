import type { Meta, StoryObj } from '@storybook/react-vite';
import { Menu } from 'lucide-react';
import { expect } from 'storybook/test';
import { Button } from '@baechan/ui/atoms/button';
import { ShortcutHint } from '@/shared/ui/elements/ShortcutHint';

const meta = {
  title: 'Shared/UI/Elements/ShortcutHint',
  component: ShortcutHint,
  args: { shortcut: 'goHome' },
} satisfies Meta<typeof ShortcutHint>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const OnNavItem: Story = {
  args: { className: 'right-3 top-1/2 -translate-y-1/2' },
  render: (args) => (
    <Button variant="ghost" className="relative w-60 justify-start" aria-keyshortcuts="Meta+Alt+1">
      홈
      <ShortcutHint {...args} />
    </Button>
  ),
  play: async ({ canvas }) => {
    // 배지가 떠도 읽는 이름은 그대로다
    await expect(canvas.getByRole('button', { name: '홈' })).toBeInTheDocument();
  },
};

export const OnIconButton: Story = {
  args: {
    shortcut: 'toggleSidebar',
    className: 'left-1/2 top-full -translate-x-1/2 -translate-y-1.5',
  },
  render: (args) => (
    <Button variant="ghost" size="icon" className="relative" aria-label="메뉴 접기">
      <Menu className="size-6" />
      <ShortcutHint {...args} />
    </Button>
  ),
};
