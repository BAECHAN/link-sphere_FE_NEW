import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState } from 'react';
import { expect } from 'storybook/test';
import { Input } from '@baechan/ui/atoms/input';
import { Label } from '@baechan/ui/atoms/label';

const meta = {
  title: 'Shared/UI/Atoms/Input',
  component: Input,
  tags: ['ready'],
  argTypes: {
    type: {
      control: 'select',
      options: ['text', 'email', 'number', 'date', 'file'],
    },
    disabled: { control: 'boolean' },
    placeholder: { control: 'text' },
  },
  args: {
    type: 'text',
    placeholder: '이름을 입력하세요',
  },
} satisfies Meta<typeof Input>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div className="grid w-full max-w-sm gap-1.5">
      <Label htmlFor="name">이름</Label>
      <Input {...args} id="name" />
    </div>
  ),
};

export const Email: Story = {
  args: {
    type: 'email',
    placeholder: 'name@example.com',
  },
};

export const File: Story = {
  args: {
    type: 'file',
  },
  render: (args) => (
    <div className="grid w-full max-w-sm gap-1.5">
      <Label htmlFor="attachment">첨부 파일</Label>
      <Input {...args} id="attachment" />
    </div>
  ),
};

export const Disabled: Story = {
  args: {
    disabled: true,
    defaultValue: '바꿀 수 없는 값',
  },
};

export const Invalid: Story = {
  render: () => (
    <div className="grid w-full max-w-sm gap-1.5">
      <Label htmlFor="nickname">이름</Label>
      <Input id="nickname" defaultValue="홍" aria-invalid aria-describedby="nickname-error" />
      <p id="nickname-error" className="text-sm text-fg-critical">
        이름은 두 글자 이상이어야 해요.
      </p>
    </div>
  ),
};

function WithClearStory() {
  const [value, setValue] = useState('지울 수 있는 값');

  return (
    <div className="grid w-full max-w-sm gap-1.5">
      <Label htmlFor="clearable">검색어</Label>
      <div className="relative">
        <Input
          id="clearable"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onClear={() => setValue('')}
        />
      </div>
    </div>
  );
}

export const WithClear: Story = {
  render: () => <WithClearStory />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('textbox', { name: '검색어' })).toHaveFocus();

    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: '입력값 지우기' })).toHaveFocus();
  },
};

// value를 받지 않는 비제어 입력(RHF register 등)은 값 유무를 hasValue로 따로 알려야 X가 보인다
function UncontrolledWithClearStory() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [hasValue, setHasValue] = useState(true);

  return (
    <div className="grid w-full max-w-sm gap-1.5">
      <Label htmlFor="uncontrolled-clearable">검색어</Label>
      <div className="relative">
        <Input
          id="uncontrolled-clearable"
          ref={inputRef}
          defaultValue="지울 수 있는 값"
          hasValue={hasValue}
          onChange={(e) => setHasValue(e.target.value !== '')}
          onClear={() => {
            if (inputRef.current) {
              inputRef.current.value = '';
            }

            setHasValue(false);
          }}
        />
      </div>
    </div>
  );
}

export const UncontrolledWithClear: Story = {
  render: () => <UncontrolledWithClearStory />,
};
