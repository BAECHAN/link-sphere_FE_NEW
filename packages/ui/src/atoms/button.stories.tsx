import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '@baechan/ui/atoms/button';
import { Mail, Loader2 } from 'lucide-react';
import { expect } from 'storybook/test';

const meta = {
  title: 'Shared/UI/Atoms/Button',
  component: Button,
  tags: ['ready'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'destructive', 'outline', 'secondary', 'ghost', 'link', 'none'],
    },
    size: {
      control: 'select',
      options: ['default', 'sm', 'lg', 'icon', 'icon-sm', 'icon-lg'],
    },
    disabled: { control: 'boolean' },
    asChild: { control: false },
  },
  args: {
    variant: 'default',
    size: 'default',
    children: '저장',
  },
} satisfies Meta<typeof Button>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: {
    variant: 'secondary',
    children: '나중에',
  },
};

export const Destructive: Story = {
  args: {
    variant: 'destructive',
    children: '삭제',
  },
};

export const Outline: Story = {
  args: {
    variant: 'outline',
    children: '취소',
  },
};

export const Ghost: Story = {
  args: {
    variant: 'ghost',
    children: '더 보기',
  },
};

export const Link: Story = {
  args: {
    variant: 'link',
    children: '약관 보기',
  },
};

// 호버해도 색이 변하지 않는 variant — 배경·글자색을 호출부가 정하는 FilterChip 같은
// 컴포넌트용이라 여기선 배경 없이 렌더된다(base의 레이아웃·포커스 링은 그대로 적용).
export const None: Story = {
  args: {
    variant: 'none',
    children: '모양 없음',
  },
};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Button>저장</Button>
      <Button variant="secondary">나중에</Button>
      <Button variant="outline">취소</Button>
      <Button variant="ghost">더 보기</Button>
      <Button variant="link">약관 보기</Button>
      <Button variant="destructive">삭제</Button>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-2">
      <Button size="sm">작게</Button>
      <Button size="default">기본</Button>
      <Button size="lg">크게</Button>
    </div>
  ),
};

export const Icon: Story = {
  args: {
    size: 'icon',
    variant: 'outline',
    children: <Mail />,
    // 아이콘만 있는 버튼은 스크린리더가 읽을 텍스트가 없다 - aria-label 필수
    // (a11y 게이트가 실측으로 발견, 2026-09-16)
    'aria-label': '메일 보내기',
  },
};

export const WithIcon: Story = {
  render: (args) => (
    <Button {...args}>
      <Mail /> 메일 보내기
    </Button>
  ),
};

export const Loading: Story = {
  render: (args) => (
    <Button disabled {...args}>
      <Loader2 className="animate-spin" />
      저장하는 중
    </Button>
  ),
};

export const AsLink: Story = {
  render: () => (
    <Button asChild variant="outline">
      <a href="https://seed-design.io">당근 디자인 시스템</a>
    </Button>
  ),
};

// 감싼 영역의 글자색을 물려받으면 막힌 버튼처럼 흐려 보인다(2026-12-17 다른 프로젝트에서 써 보며 찾음)
export const InMutedText: Story = {
  render: () => (
    <div className="flex items-center gap-2 text-sm text-fg-neutral-muted">
      12개를 골랐어요
      <Button variant="outline">모두 해제</Button>
      <Button variant="ghost">더 보기</Button>
      <span className="text-fg-neutral">본문</span>
    </div>
  ),
  play: async ({ canvas }) => {
    const { color } = getComputedStyle(canvas.getByText('본문'));

    await expect(getComputedStyle(canvas.getByRole('button', { name: '모두 해제' })).color).toBe(
      color
    );
    await expect(getComputedStyle(canvas.getByRole('button', { name: '더 보기' })).color).toBe(
      color
    );
  },
};

export const OnColoredBackground: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2 rounded-lg bg-bg-warning-weak p-3 text-sm text-fg-warning-contrast">
      저장 공간이 거의 찼어요
      <Button variant="outline" size="sm" className="bg-transparent text-inherit">
        정리하기
      </Button>
      <Button variant="ghost" size="sm" className="text-inherit">
        나중에
      </Button>
    </div>
  ),
};
