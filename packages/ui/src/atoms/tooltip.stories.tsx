import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from '@baechan/ui/atoms/tooltip';
import { Button } from '@baechan/ui/atoms/button';
import { Kbd } from '@baechan/ui/atoms/kbd';
import { Bookmark } from 'lucide-react';

const meta = {
  title: 'Shared/UI/Atoms/Tooltip',
  component: Tooltip,
  tags: ['ready'],
  decorators: [
    (Story) => (
      <TooltipProvider>
        <Story />
      </TooltipProvider>
    ),
  ],
} satisfies Meta<typeof Tooltip>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline" size="icon" aria-label="저장">
          <Bookmark />
        </Button>
      </TooltipTrigger>
      <TooltipContent>저장</TooltipContent>
    </Tooltip>
  ),
};

export const Sides: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2 p-12">
      {(
        [
          ['top', '위'],
          ['right', '오른쪽'],
          ['bottom', '아래'],
          ['left', '왼쪽'],
        ] as const
      ).map(([side, label]) => (
        <Tooltip key={side}>
          <TooltipTrigger asChild>
            <Button variant="outline">{label}</Button>
          </TooltipTrigger>
          <TooltipContent side={side}>{label}에 떠요</TooltipContent>
        </Tooltip>
      ))}
    </div>
  ),
};

export const Aligns: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2 pt-12">
      {(
        [
          ['start', '왼쪽 끝'],
          ['center', '가운데'],
          ['end', '오른쪽 끝'],
        ] as const
      ).map(([align, label]) => (
        <Tooltip key={align}>
          <TooltipTrigger asChild>
            <Button variant="outline" className="w-44">
              {label}
            </Button>
          </TooltipTrigger>
          <TooltipContent align={align}>{label}에 맞춰요</TooltipContent>
        </Tooltip>
      ))}
    </div>
  ),
};

export const WithShortcut: Story = {
  render: () => (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline">검색</Button>
      </TooltipTrigger>
      <TooltipContent className="flex items-center gap-2">
        검색 열기 <Kbd>/</Kbd>
      </TooltipContent>
    </Tooltip>
  ),
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: '검색' });

    await userEvent.tab();
    await expect(button).toHaveFocus();
    // 마우스를 올렸을 때와 달리 기다리지 않고 바로 뜬다
    await expect(within(document.body).getByRole('tooltip')).toBeInTheDocument();
    await expect(button).toHaveAccessibleDescription('검색 열기 /');

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(within(document.body).queryByRole('tooltip')).toBeNull());
    await expect(button).toHaveFocus();
  },
};

export const WithLongContent: Story = {
  render: () => (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline">공개 범위</Button>
      </TooltipTrigger>
      <TooltipContent className="max-w-60">
        비공개로 바꾸면 다른 사람의 목록에서 보이지 않아요. 저장한 사람에게도 보이지 않아요.
      </TooltipContent>
    </Tooltip>
  ),
};

export const Delays: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2 pt-12">
      {(
        [
          [0, '바로'],
          [700, '0.7초 (기본)'],
          [1500, '1.5초'],
        ] as const
      ).map(([delayDuration, label]) => (
        <Tooltip key={label} delayDuration={delayDuration}>
          <TooltipTrigger asChild>
            <Button variant="outline">{label}</Button>
          </TooltipTrigger>
          <TooltipContent>툴팁이 떴어요</TooltipContent>
        </Tooltip>
      ))}
    </div>
  ),
};
