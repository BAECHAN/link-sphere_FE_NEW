import type { Meta, StoryObj } from '@storybook/react-vite';
import { CircleCheck, CircleX, Mail, TriangleAlert } from 'lucide-react';
import { FeaturedIcon } from '@baechan/ui/atoms/featured-icon';

const meta = {
  title: 'Shared/UI/Atoms/FeaturedIcon',
  component: FeaturedIcon,
  tags: ['experimental'],
  argTypes: {
    icon: { control: false },
    variant: {
      control: 'select',
      options: ['info', 'success', 'warning', 'destructive'],
    },
  },
  args: {
    icon: Mail,
    variant: 'info',
  },
} satisfies Meta<typeof FeaturedIcon>;

// eslint-disable-next-line import/no-default-export
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const AllVariants: Story = {
  render: () => (
    <div className="flex gap-4">
      <FeaturedIcon icon={Mail} variant="info" />
      <FeaturedIcon icon={CircleCheck} variant="success" />
      <FeaturedIcon icon={TriangleAlert} variant="warning" />
      <FeaturedIcon icon={CircleX} variant="destructive" />
    </div>
  ),
};

export const WithMessage: Story = {
  render: () => (
    <div className="grid justify-items-center gap-2 text-center">
      <FeaturedIcon icon={Mail} />
      <p className="font-semibold">메일을 보냈어요</p>
      <p className="text-sm text-fg-neutral-muted">메일함에서 링크를 눌러 주세요.</p>
    </div>
  ),
};
