import type { Meta, StoryObj } from '@storybook/react-vite';
import { Lock } from 'lucide-react';
import { Button } from '@baechan/ui/atoms/button';
import { EmptyState } from '@baechan/ui/elements/EmptyState';

const meta = {
  title: 'Shared/UI/Elements/EmptyState',
  component: EmptyState,
  tags: ['ready'],
  argTypes: {
    className: { control: 'text' },
  },
} satisfies Meta<typeof EmptyState>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: '아직 저장한 링크가 없어요.',
  },
};

export const WithBorder: Story = {
  args: {
    children: '아직 저장한 링크가 없어요.',
    className: 'border rounded-lg bg-bg-neutral-muted/10',
  },
};

export const WithTitle: Story = {
  args: {
    title: '저장한 링크가 없어요',
    children: '마음에 드는 글에서 북마크를 눌러 보세요.',
  },
};

export const WithAction: Story = {
  args: {
    icon: <Lock />,
    title: '로그인하면 볼 수 있어요',
    children: '내가 저장한 링크는 로그인한 뒤에 나와요.',
    action: <Button>로그인</Button>,
    className: 'border rounded-lg bg-bg-neutral-muted/10 px-4',
  },
};
