import type { Meta, StoryObj } from '@storybook/react-vite';
import { CenteredSpinner } from '@baechan/ui/elements/CenteredSpinner';

const meta = {
  title: 'Shared/UI/Elements/CenteredSpinner',
  component: CenteredSpinner,
  tags: ['experimental'],
  argTypes: {
    className: { control: 'text' },
    spinnerClassName: { control: 'text' },
    delay: { control: 'number' },
  },
  args: {
    delay: 0,
  },
  decorators: [
    (Story) => (
      <div className="relative h-48 w-full border border-dashed border-fg-neutral-muted rounded-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CenteredSpinner>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LargeSpinner: Story = {
  args: {
    spinnerClassName: 'size-16',
  },
};

export const CustomBackground: Story = {
  args: {
    className: 'bg-bg-neutral-muted rounded-lg',
  },
};
