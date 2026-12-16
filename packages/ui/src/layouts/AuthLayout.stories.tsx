import type { Meta, StoryObj } from '@storybook/react-vite';
import { AuthLayout } from '@baechan/ui/layouts/AuthLayout';
import { Button } from '@baechan/ui/atoms/button';
import { Input } from '@baechan/ui/atoms/input';
import { Label } from '@baechan/ui/atoms/label';

const meta = {
  title: 'Shared/UI/Layouts/AuthLayout',
  component: AuthLayout,
  tags: ['experimental'],
  parameters: {
    layout: 'fullscreen',
  },
  args: {
    children: <></>,
  },
} satisfies Meta<typeof AuthLayout>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <AuthLayout>
      <div className="mx-auto w-full max-w-sm bg-bg-layer-default rounded-lg shadow-s2 p-8 space-y-4">
        <h1 className="text-screen-title text-center">로그인</h1>
        <div className="space-y-2">
          <Label htmlFor="email">이메일</Label>
          <Input id="email" type="email" placeholder="name@example.com" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">비밀번호</Label>
          <Input id="password" type="password" />
        </div>
        <Button className="w-full">로그인</Button>
      </div>
    </AuthLayout>
  ),
};

export const WithCard: Story = {
  render: () => (
    <AuthLayout>
      <div className="mx-auto w-full max-w-sm bg-bg-layer-default rounded-lg shadow-s2 p-8 text-center space-y-4">
        <h1 className="text-screen-title">회원가입</h1>
        <p className="text-fg-neutral-muted">이메일만 있으면 돼요.</p>
        <Button className="w-full">구글로 시작하기</Button>
        <Button variant="outline" className="w-full">
          이메일로 시작하기
        </Button>
      </div>
    </AuthLayout>
  ),
};
