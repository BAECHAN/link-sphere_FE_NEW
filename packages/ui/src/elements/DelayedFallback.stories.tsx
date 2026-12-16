import type { Meta, StoryObj } from '@storybook/react-vite';
import { DelayedFallback } from '@baechan/ui/elements/DelayedFallback';
import { Skeleton } from '@baechan/ui/atoms/skeleton';

const meta = {
  title: 'Shared/UI/Elements/DelayedFallback',
  component: DelayedFallback,
  tags: ['experimental'],
  argTypes: {
    className: { control: 'text' },
    delay: { control: 'number' },
  },
  args: {
    delay: 0,
  },
} satisfies Meta<typeof DelayedFallback>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: <div className="p-4 text-sm text-fg-neutral-muted">기다리지 않고 바로 보여요</div>,
  },
};

export const WithDelay: Story = {
  args: {
    delay: 500,
    children: <div className="p-4 text-sm text-fg-neutral-muted">0.5초 뒤에 보여요</div>,
  },
};

export const SkeletonChild: Story = {
  args: {
    delay: 500,
    children: (
      <div className="space-y-2 p-4">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    ),
  },
};
