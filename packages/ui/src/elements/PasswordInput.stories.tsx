import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn } from 'storybook/test';
import { PasswordInput } from '@baechan/ui/elements/PasswordInput';

const meta = {
  title: 'Shared/UI/Elements/PasswordInput',
  component: PasswordInput,
  tags: ['ready'],
  argTypes: {
    placeholder: { control: 'text' },
    disabled: { control: 'boolean' },
  },
  args: {
    'aria-label': '비밀번호',
    placeholder: '비밀번호를 입력하세요',
  },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PasswordInput>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = {
  args: {
    disabled: true,
    defaultValue: 'password1234',
  },
};

const onSubmit = fn((event: React.FormEvent) => event.preventDefault());

function ControlledPasswordInput() {
  const [value, setValue] = useState('');

  return (
    <form onSubmit={onSubmit}>
      <PasswordInput
        value={value}
        onChange={(e) => setValue(e.target.value)}
        aria-label="새 비밀번호"
        placeholder="눈 모양 버튼으로 보였다 가려요"
      />
    </form>
  );
}

export const Interactive: Story = {
  render: () => <ControlledPasswordInput />,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByLabelText('새 비밀번호');

    onSubmit.mockClear();
    await userEvent.type(input, 'password1234');
    await userEvent.click(canvas.getByRole('button', { name: '비밀번호 보기' }));

    await expect(canvas.getByRole('button', { name: '비밀번호 숨기기' })).toBeVisible();
    await expect(input).toHaveAttribute('type', 'text');
    await expect(input).toHaveValue('password1234');
    await expect(onSubmit).not.toHaveBeenCalled();
  },
};
