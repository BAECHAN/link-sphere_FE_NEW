import type { Meta, StoryObj } from '@storybook/react-vite';
import { RequiredMark } from '@baechan/ui/atoms/required-mark';
import { Input } from '@baechan/ui/atoms/input';
import { Label } from '@baechan/ui/atoms/label';

const meta = {
  title: 'Shared/UI/Atoms/RequiredMark',
  component: RequiredMark,
  tags: ['experimental'],
} satisfies Meta<typeof RequiredMark>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithLabel: Story = {
  render: () => (
    <div className="grid w-full max-w-sm gap-1.5">
      <Label htmlFor="nickname">
        <span>
          이름
          <RequiredMark />
        </span>
      </Label>
      <Input id="nickname" required />
    </div>
  ),
};
