import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { SearchInput } from '@baechan/ui/elements/SearchInput';

const meta = {
  title: 'Shared/UI/Elements/SearchInput',
  component: SearchInput,
  tags: ['experimental'],
  argTypes: {
    placeholder: { control: 'text' },
    shortcut: { control: 'text' },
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

export const WithShortcut: Story = {
  args: {
    shortcut: 'K',
    placeholder: 'K를 누르면 여기로 와요',
  },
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
      shortcut="K"
      aria-label="글 검색"
      placeholder="글자를 쓰면 지우기 버튼이 나와요"
    />
  );
}

export const Interactive: Story = {
  render: () => <ControlledSearchInput />,
};
