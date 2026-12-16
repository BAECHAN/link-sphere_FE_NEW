import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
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
  tags: ['experimental'],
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
