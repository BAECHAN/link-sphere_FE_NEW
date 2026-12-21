import { useId, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Input } from '@baechan/ui/atoms/input';
import { CharacterCount } from '@baechan/ui/elements/CharacterCount';
import { FieldMessage } from '@baechan/ui/elements/FieldMessage';

const meta = {
  title: 'Shared/UI/Elements/FieldMessage',
  component: FieldMessage,
  tags: ['experimental'],
  args: {
    children: '나중에 바꿀 수 있어요.',
  },
} satisfies Meta<typeof FieldMessage>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Success: Story = {
  args: { variant: 'success', children: '쓸 수 있는 이름이에요.' },
};

export const Error: Story = {
  args: { variant: 'error', children: '이름은 15자까지 쓸 수 있어요.' },
};

export const Small: Story = {
  args: { variant: 'error', size: 'sm', children: '이름은 15자까지 쓸 수 있어요.' },
};

const NAME_MAX_LENGTH = 15;

function FieldMessageWithInput() {
  const [name, setName] = useState('');
  const messageId = useId();
  const isTooLong = [...name].length > NAME_MAX_LENGTH;

  return (
    <div className="flex w-60 flex-col gap-1">
      <Input
        aria-label="이름"
        aria-invalid={isTooLong}
        aria-describedby={isTooLong ? messageId : undefined}
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      {isTooLong && (
        <FieldMessage id={messageId} variant="error" size="sm">
          이름은 15자까지 쓸 수 있어요.
        </FieldMessage>
      )}
    </div>
  );
}

// 넘는 순간 나타나고, 줄이면 사라진다
export const WithInput: Story = {
  render: () => <FieldMessageWithInput />,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: '이름' });

    await userEvent.type(input, '가'.repeat(NAME_MAX_LENGTH));
    await expect(input).not.toHaveAccessibleDescription();

    await userEvent.type(input, '가');
    await expect(input).toHaveAccessibleDescription('이름은 15자까지 쓸 수 있어요.');
  },
};

// 얼마나 지워야 할지 어림하기 어려운 긴 글에서는 글자 수를 오른쪽에 함께 둔다 - CommentForm·CommentEditForm이 이렇게 쓴다
export const BesideCount: Story = {
  render: () => (
    <div className="flex w-80 items-start gap-2">
      <FieldMessage variant="error" size="sm" className="min-w-0 flex-1">
        댓글은 2,000자까지 쓸 수 있어요.
      </FieldMessage>
      <CharacterCount current={2016} max={2000} suffix="자" className="shrink-0" />
    </div>
  ),
};
