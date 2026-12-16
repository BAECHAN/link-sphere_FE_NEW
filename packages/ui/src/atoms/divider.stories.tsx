import type { Meta, StoryObj } from '@storybook/react-vite';
import { Divider } from '@baechan/ui/atoms/divider';

const meta = {
  title: 'Shared/UI/Atoms/Divider',
  component: Divider,
  tags: ['experimental'],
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
      <p>프로필</p>
      <Divider {...args} className="my-4" />
      <p>비밀번호</p>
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
