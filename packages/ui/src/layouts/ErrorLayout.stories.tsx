import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '@baechan/ui/atoms/button';
import { ErrorLayout } from '@baechan/ui/layouts/ErrorLayout';

const meta = {
  title: 'Shared/UI/Layouts/ErrorLayout',
  component: ErrorLayout,
  tags: ['experimental'],
  parameters: {
    layout: 'fullscreen',
  },
  argTypes: {
    title: { control: 'text' },
    description: { control: 'text' },
  },
  args: {
    title: '404',
    description: '찾는 화면이 없어요.',
    homeAction: (
      <Button asChild>
        <a href="/">홈으로</a>
      </Button>
    ),
  },
} satisfies Meta<typeof ErrorLayout>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ServerError: Story = {
  args: {
    title: '500',
    description: '서버에 문제가 생겼어요. 잠시 뒤 다시 시도해 주세요.',
  },
};

export const Forbidden: Story = {
  args: {
    title: '403',
    description: '이 화면을 볼 권한이 없어요.',
  },
};

export const WithChildren: Story = {
  args: {
    title: '문제가 생겼어요',
    description: '잠시 뒤 다시 시도해 주세요.',
    children: (
      <p className="mb-4 rounded border p-3 text-sm text-fg-neutral-muted">오류 번호: A-1024</p>
    ),
  },
};

export const NoHomeButton: Story = {
  args: {
    title: '문제가 생겼어요',
    description: '잠시 뒤 다시 시도해 주세요.',
    homeAction: undefined,
  },
};
