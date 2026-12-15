import type { Meta, StoryObj } from '@storybook/react-vite';
import { FormAlert } from '@baechan/ui/elements/FormAlert';

const meta = {
  title: 'Shared/UI/Elements/FormAlert',
  component: FormAlert,
  tags: ['autodocs', 'experimental'],
  args: {
    children: '요청이 많아 잠시 막혔어요. 약 15분 뒤 다시 시도해주세요.',
  },
} satisfies Meta<typeof FormAlert>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LongMessageWithLink: Story = {
  args: {
    children: (
      <>
        응답이 늦어 처리됐는지 확인하지 못했어요. 홈에서 먼저 확인한 뒤 다시 시도해주세요.{' '}
        <a href="#feed" className="underline underline-offset-2">
          홈에서 확인하기
        </a>
      </>
    ),
  },
};
