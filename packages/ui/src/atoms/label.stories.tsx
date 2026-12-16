import type { Meta, StoryObj } from '@storybook/react-vite';
import { Label } from '@baechan/ui/atoms/label';
import { Checkbox } from '@baechan/ui/atoms/checkbox';
import { Input } from '@baechan/ui/atoms/input';

const meta = {
  title: 'Shared/UI/Atoms/Label',
  component: Label,
  tags: ['experimental'],
  argTypes: {
    htmlFor: { control: 'text' },
  },
} satisfies Meta<typeof Label>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="grid w-full max-w-sm gap-1.5">
      <Label htmlFor="nickname">이름</Label>
      <Input id="nickname" />
    </div>
  ),
};

export const WithControl: Story = {
  render: () => (
    <div className="flex items-center space-x-2">
      <Checkbox id="terms" />
      <Label htmlFor="terms">약관에 동의해요</Label>
    </div>
  ),
};

export const DisabledControl: Story = {
  render: () => (
    <div className="flex items-center space-x-2">
      <Checkbox id="disabled-terms" disabled />
      <Label htmlFor="disabled-terms">고를 수 없는 항목</Label>
    </div>
  ),
};
