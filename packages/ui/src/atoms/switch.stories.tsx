import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect } from 'storybook/test';
import { Label } from '@baechan/ui/atoms/label';
import { Switch } from '@baechan/ui/atoms/switch';

const SwitchWithState = (args: React.ComponentProps<typeof Switch>) => {
  const [checked, setChecked] = useState(false);

  return (
    <div className="flex items-center gap-2">
      <Switch id="push" checked={checked} onCheckedChange={setChecked} {...args} />
      <Label htmlFor="push">푸시 알림 받기</Label>
    </div>
  );
};

const meta = {
  title: 'Shared/UI/Atoms/Switch',
  component: Switch,
  tags: ['ready'],
  argTypes: {
    checked: {
      control: 'boolean',
    },
    disabled: {
      control: 'boolean',
    },
  },
} satisfies Meta<typeof Switch>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => <SwitchWithState {...args} />,
  play: async ({ canvas, userEvent }) => {
    const toggle = canvas.getByRole('switch', { name: '푸시 알림 받기' });

    await userEvent.tab();
    await expect(toggle).toHaveFocus();

    await userEvent.keyboard(' ');
    await expect(toggle).toBeChecked();

    await userEvent.keyboard('{Enter}');
    await expect(toggle).not.toBeChecked();

    await userEvent.click(canvas.getByText('푸시 알림 받기'));
    await expect(toggle).toBeChecked();
  },
};

export const Checked: Story = {
  render: (args) => (
    <div className="flex items-center gap-2">
      <Switch id="checked" {...args} checked />
      <Label htmlFor="checked">켜진 설정</Label>
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div className="flex items-center gap-2">
      <Switch id="disabled" disabled />
      <Label htmlFor="disabled">켤 수 없는 설정</Label>
    </div>
  ),
};

export const DisabledChecked: Story = {
  render: () => (
    <div className="flex items-center gap-2">
      <Switch id="disabled-checked" disabled checked />
      <Label htmlFor="disabled-checked">끌 수 없는 설정</Label>
    </div>
  ),
};
