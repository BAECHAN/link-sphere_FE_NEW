import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { ToggleButton } from '@baechan/ui/elements/ToggleButton';

const meta = {
  title: 'Shared/UI/Elements/ToggleButton',
  component: ToggleButton,
  tags: ['experimental'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'destructive', 'outline', 'secondary', 'ghost', 'link', 'none'],
    },
    disabled: { control: 'boolean' },
  },
  args: {
    variant: 'outline',
    children: '토글',
  },
} satisfies Meta<typeof ToggleButton>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

function CountingToggleButton() {
  const [isOn, setIsOn] = useState(false);
  const [count, setCount] = useState(0);
  return (
    <div className="flex items-center gap-3">
      <ToggleButton
        variant="ghost"
        size="icon"
        aria-pressed={isOn}
        onClick={() => {
          setIsOn((prev) => !prev);
          setCount((prev) => prev + 1);
        }}
      >
        {isOn ? <EyeOff /> : <Eye />}
        <span className="sr-only">미리보기</span>
      </ToggleButton>
      <span className="text-sm text-fg-neutral-muted">
        더블클릭해도 한 번만 바뀌어요. 바뀐 횟수: {count}
      </span>
    </div>
  );
}

export const Interactive: Story = {
  render: () => <CountingToggleButton />,
};
