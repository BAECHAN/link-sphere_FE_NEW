import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Checkbox } from '@baechan/ui/atoms/checkbox';
import { Label } from '@baechan/ui/atoms/label';

const CheckboxWithState = (args: React.ComponentProps<typeof Checkbox>) => {
  const [checked, setChecked] = useState<boolean | 'indeterminate'>(false);

  return (
    <div className="flex items-center space-x-2">
      <Checkbox id="terms" checked={checked} onCheckedChange={setChecked} {...args} />
      <Label htmlFor="terms">약관에 동의해요</Label>
    </div>
  );
};

const meta = {
  title: 'Shared/UI/Atoms/Checkbox',
  component: Checkbox,
  tags: ['experimental'],
  argTypes: {
    checked: {
      control: 'boolean',
    },
    disabled: {
      control: 'boolean',
    },
  },
} satisfies Meta<typeof Checkbox>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => <CheckboxWithState {...args} />,
};

export const Checked: Story = {
  render: (args) => (
    <div className="flex items-center space-x-2">
      <Checkbox id="checked" {...args} checked />
      <Label htmlFor="checked">고른 항목</Label>
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div className="flex items-center space-x-2">
      <Checkbox id="disabled" disabled />
      <Label htmlFor="disabled">고를 수 없는 항목</Label>
    </div>
  ),
};

export const DisabledChecked: Story = {
  render: () => (
    <div className="flex items-center space-x-2">
      <Checkbox id="disabled-checked" disabled checked />
      <Label htmlFor="disabled-checked">풀 수 없는 항목</Label>
    </div>
  ),
};

export const Group: Story = {
  render: () => (
    <fieldset className="grid gap-3">
      <legend className="mb-3 text-sm font-medium">관심 분야</legend>
      {['개발', '디자인', '기획'].map((name) => (
        <div key={name} className="flex items-center space-x-2">
          <Checkbox id={`interest-${name}`} defaultChecked={name === '개발'} />
          <Label htmlFor={`interest-${name}`}>{name}</Label>
        </div>
      ))}
    </fieldset>
  ),
};

export const Invalid: Story = {
  render: () => (
    <div className="grid gap-2">
      <div className="flex items-center space-x-2">
        <Checkbox id="required-terms" aria-invalid aria-describedby="required-terms-error" />
        <Label htmlFor="required-terms">약관에 동의해요</Label>
      </div>
      <p id="required-terms-error" className="text-sm text-fg-critical">
        약관에 동의해야 가입할 수 있어요.
      </p>
    </div>
  ),
};
