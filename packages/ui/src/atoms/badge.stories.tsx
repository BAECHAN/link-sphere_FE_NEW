import type { Meta, StoryObj } from '@storybook/react-vite';
import { Lock } from 'lucide-react';
import { Badge } from '@baechan/ui/atoms/badge';

const meta = {
  title: 'Shared/UI/Atoms/Badge',
  component: Badge,
  tags: ['experimental'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'secondary', 'destructive', 'outline'],
    },
  },
  args: {
    variant: 'default',
    children: '작성자',
  },
} satisfies Meta<typeof Badge>;

// eslint-disable-next-line import/no-default-export
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: {
    variant: 'secondary',
    children: '개발',
  },
};

export const Destructive: Story = {
  args: {
    variant: 'destructive',
    children: '거절됨',
  },
};

export const Outline: Story = {
  args: {
    variant: 'outline',
    children: '비공개',
  },
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex gap-2">
      <Badge variant="default">작성자</Badge>
      <Badge variant="secondary">개발</Badge>
      <Badge variant="destructive">거절됨</Badge>
      <Badge variant="outline">비공개</Badge>
    </div>
  ),
};

export const WithIcon: Story = {
  render: () => (
    <Badge variant="outline">
      <Lock />
      비공개
    </Badge>
  ),
};
