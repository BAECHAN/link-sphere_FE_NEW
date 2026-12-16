import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { TooltipWrapper } from '@baechan/ui/elements/TooltipWrapper';
import { TooltipProvider } from '@baechan/ui/atoms/tooltip';
import { Button } from '@baechan/ui/atoms/button';
import { Input } from '@baechan/ui/atoms/input';
import { Toaster } from '@baechan/ui/atoms/sonner';

const meta = {
  title: 'Shared/UI/Elements/TooltipWrapper',
  component: TooltipWrapper,
  tags: ['experimental'],
  decorators: [
    (Story) => (
      <TooltipProvider>
        <Story />
      </TooltipProvider>
    ),
  ],
  argTypes: {
    content: { control: 'text' },
    disabled: { control: 'boolean' },
    className: { control: 'text' },
  },
  args: {
    content: '제목을 먼저 적어 주세요.',
    disabled: true,
    children: <Button disabled>등록</Button>,
  },
} satisfies Meta<typeof TooltipWrapper>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const NoTooltip: Story = {
  args: {
    content: '',
    disabled: false,
    children: <Button>등록</Button>,
  },
};

// 이유가 있을 때만 막고 알린다. 손가락으로 누르면 토스트로 뜨므로 Toaster를 함께 둔다
function ReasonByInputStory() {
  const [title, setTitle] = useState('');
  const reason = title.trim() === '' ? '제목을 먼저 적어 주세요.' : '';

  return (
    <form noValidate className="flex w-80 gap-2" onSubmit={(event) => event.preventDefault()}>
      <Toaster />
      <Input aria-label="제목" value={title} onChange={(event) => setTitle(event.target.value)} />
      <TooltipWrapper content={reason} disabled={reason !== ''}>
        <Button type="submit" disabled={reason !== ''}>
          등록
        </Button>
      </TooltipWrapper>
    </form>
  );
}

export const ReasonByInput: Story = {
  render: () => <ReasonByInputStory />,
};
