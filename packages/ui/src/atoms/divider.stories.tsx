import type { Meta, StoryObj } from '@storybook/react-vite';
import { Divider } from '@baechan/ui/atoms/divider';

const meta = {
  title: 'Shared/UI/Atoms/Divider',
  component: Divider,
  tags: ['autodocs', 'experimental'],
  argTypes: {
    className: { control: 'text' },
  },
} satisfies Meta<typeof Divider>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div className="w-80">
      <Divider {...args} />
    </div>
  ),
};

export const WithMargin: Story = {
  render: (args) => (
    <div className="w-80 bg-bg-neutral-muted/30">
      <Divider {...args} className="my-4" />
    </div>
  ),
};
