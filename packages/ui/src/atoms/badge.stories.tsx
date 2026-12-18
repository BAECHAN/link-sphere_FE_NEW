import type { Meta, StoryObj } from '@storybook/react-vite';
import { Lock } from 'lucide-react';
import { Badge } from '@baechan/ui/atoms/badge';

const meta = {
  title: 'Shared/UI/Atoms/Badge',
  component: Badge,
  tags: ['ready'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'secondary', 'destructive', 'outline'],
    },
    tone: {
      control: 'select',
      options: [undefined, 'positive', 'warning', 'critical', 'informative'],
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

// 2.0.0에서 없앨 종류다. 그때까지 모양이 그대로인지 보려고 남겨 둔다(docs/DESIGN-SYSTEM-OPERATIONS.md)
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
      <Badge variant="outline">비공개</Badge>
    </div>
  ),
};

export const Tones: Story = {
  render: () => (
    <div className="grid w-fit grid-cols-4 justify-items-start gap-2">
      <Badge tone="positive">완료</Badge>
      <Badge tone="warning">곧 마감</Badge>
      <Badge tone="critical">거절됨</Badge>
      <Badge tone="informative">새 기능</Badge>
      <Badge variant="secondary" tone="positive">
        완료
      </Badge>
      <Badge variant="secondary" tone="warning">
        곧 마감
      </Badge>
      <Badge variant="secondary" tone="critical">
        거절됨
      </Badge>
      <Badge variant="secondary" tone="informative">
        새 기능
      </Badge>
      <Badge variant="outline" tone="positive">
        완료
      </Badge>
      <Badge variant="outline" tone="warning">
        곧 마감
      </Badge>
      <Badge variant="outline" tone="critical">
        거절됨
      </Badge>
      <Badge variant="outline" tone="informative">
        새 기능
      </Badge>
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
