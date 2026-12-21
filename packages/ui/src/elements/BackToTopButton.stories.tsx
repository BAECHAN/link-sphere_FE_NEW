import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { BackToTopButton } from '@baechan/ui/elements/BackToTopButton';

const meta: Meta<typeof BackToTopButton> = {
  title: 'Shared/UI/Elements/BackToTopButton',
  component: BackToTopButton,
  tags: ['ready'],
  decorators: [
    (Story) => (
      <div className="min-h-[200vh] w-full p-4">
        <div className="bg-bg-neutral-muted p-4 rounded-lg">
          <p className="text-sm text-fg-neutral-muted">
            아래로 300px 넘게 내리면 오른쪽 아래에 버튼이 나타나요.
          </p>
        </div>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof BackToTopButton>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// 문서에서 내린 모습을 바로 보여 준다. 처음에는 버튼이 없다가 300px을 넘게 내리면 나타나는지도 함께 본다
export const Scrolled: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button', { name: '맨 위로' })).toBeNull();

    window.scrollTo(0, document.documentElement.scrollHeight);

    await expect(await canvas.findByRole('button', { name: '맨 위로' })).toBeInTheDocument();
  },
};
