import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '@baechan/ui/atoms/button';
import { LabeledDivider } from '@baechan/ui/atoms/labeled-divider';

const meta = {
  title: 'Shared/UI/Atoms/LabeledDivider',
  component: LabeledDivider,
  tags: ['experimental'],
  args: {
    children: '메일이 안 왔나요',
  },
} satisfies Meta<typeof LabeledDivider>;

// eslint-disable-next-line import/no-default-export
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div className="w-80">
      <LabeledDivider {...args} />
    </div>
  ),
};

export const BetweenButtons: Story = {
  render: () => (
    <div className="grid w-80 gap-4">
      <Button>이메일로 계속하기</Button>
      <LabeledDivider>또는</LabeledDivider>
      <Button variant="outline">링크로 계속하기</Button>
    </div>
  ),
};
