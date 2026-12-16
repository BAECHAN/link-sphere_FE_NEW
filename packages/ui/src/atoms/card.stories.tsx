import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  CardAction,
} from '@baechan/ui/atoms/card';
import { Button } from '@baechan/ui/atoms/button';
import { Input } from '@baechan/ui/atoms/input';
import { Label } from '@baechan/ui/atoms/label';
import { X } from 'lucide-react';

const meta = {
  title: 'Shared/UI/Atoms/Card',
  component: Card,
  tags: ['experimental'],
} satisfies Meta<typeof Card>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Card className="w-[350px]" {...args}>
      <CardHeader>
        <CardTitle>새 폴더</CardTitle>
        <CardDescription>저장한 링크를 모아 둘 폴더를 만들어요.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="folder-name">이름</Label>
            <Input id="folder-name" placeholder="예: 읽을거리" />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="folder-memo">메모</Label>
            <Input id="folder-memo" />
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="outline">취소</Button>
        <Button>만들기</Button>
      </CardFooter>
    </Card>
  ),
};

export const WithAction: Story = {
  render: (args) => (
    <Card className="w-[350px]" {...args}>
      <CardHeader>
        <CardTitle>알림</CardTitle>
        <CardDescription>최근 7일 동안 받은 알림이에요.</CardDescription>
        <CardAction>
          <Button variant="ghost" size="icon-sm" aria-label="알림 카드 닫기">
            <X />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-fg-neutral-muted">읽지 않은 알림이 3개 있어요.</p>
      </CardContent>
      <CardFooter>
        <Button className="w-full">모두 읽음으로 표시</Button>
      </CardFooter>
    </Card>
  ),
};

export const Simple: Story = {
  render: (args) => (
    <Card {...args}>
      <CardHeader>
        <CardTitle>이번 주 기록</CardTitle>
        <CardDescription>월요일부터 오늘까지예요.</CardDescription>
      </CardHeader>
      <CardContent>
        <p>링크 12개를 저장했어요.</p>
      </CardContent>
      <CardFooter>
        <p>지난주보다 4개 많아요.</p>
      </CardFooter>
    </Card>
  ),
};

export const WithBorders: Story = {
  render: (args) => (
    <Card className="w-[350px]" {...args}>
      <CardHeader className="border-b">
        <CardTitle>저장 공간</CardTitle>
      </CardHeader>
      <CardContent>
        <p>10GB 가운데 3GB를 썼어요.</p>
      </CardContent>
      <CardFooter className="border-t">
        <Button variant="outline">늘리기</Button>
      </CardFooter>
    </Card>
  ),
};
