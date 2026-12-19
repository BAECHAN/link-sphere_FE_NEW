import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { SearchInput } from '@baechan/ui/elements/SearchInput';

const meta = {
  title: 'Shared/UI/Elements/SearchInput',
  component: SearchInput,
  tags: ['ready'],
  argTypes: {
    variant: { control: 'select', options: ['filled', 'outline'] },
    placeholder: { control: 'text' },
    disabled: { control: 'boolean' },
  },
  args: {
    'aria-label': '검색',
    placeholder: '제목으로 검색',
  },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SearchInput>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// 옅은 회색 화면에서는 filled의 칸 경계가 묻힌다. outline은 테두리가 있어 그대로 보인다
export const Outline: Story = {
  args: {
    variant: 'outline',
  },
  decorators: [
    (Story) => (
      <div className="rounded-lg bg-bg-neutral-weak p-4">
        <Story />
      </div>
    ),
  ],
};

export const Disabled: Story = {
  args: {
    disabled: true,
    placeholder: '지금은 검색할 수 없어요',
  },
};

function ControlledSearchInput() {
  const [value, setValue] = useState('');

  return (
    <SearchInput
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onClear={() => setValue('')}
      aria-label="글 검색"
      placeholder="글자를 쓰면 지우기 버튼이 나와요"
    />
  );
}

export const Interactive: Story = {
  render: () => <ControlledSearchInput />,
};
