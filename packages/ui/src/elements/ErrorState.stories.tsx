import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '@baechan/ui/atoms/button';
import { ErrorState } from '@baechan/ui/elements/ErrorState';

const meta = {
  title: 'Shared/UI/Elements/ErrorState',
  component: ErrorState,
  tags: ['ready'],
  argTypes: {
    className: { control: 'text' },
  },
} satisfies Meta<typeof ErrorState>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: '목록을 불러오지 못했어요.',
  },
};

export const WithAction: Story = {
  args: {
    children: (
      <>
        <p>목록을 불러오지 못했어요.</p>
        <Button variant="outline" className="mt-4" onClick={() => {}}>
          다시 시도
        </Button>
      </>
    ),
  },
};
