import type { Meta, StoryObj } from '@storybook/react-vite';
import { BackToTopButton } from '@baechan/ui/elements/BackToTopButton';

const meta: Meta<typeof BackToTopButton> = {
  title: 'Shared/UI/Elements/BackToTopButton',
  component: BackToTopButton,
  tags: ['experimental'],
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
