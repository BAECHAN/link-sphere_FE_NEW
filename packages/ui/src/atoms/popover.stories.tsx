import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@baechan/ui/atoms/popover';
import { Button } from '@baechan/ui/atoms/button';
import { Input } from '@baechan/ui/atoms/input';
import { Label } from '@baechan/ui/atoms/label';

const meta = {
  title: 'Shared/UI/Atoms/Popover',
  component: Popover,
  tags: ['experimental'],
} satisfies Meta<typeof Popover>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">
          <SlidersHorizontal />
          목록 설정
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" aria-label="목록 설정">
        <div className="grid gap-2">
          <Label htmlFor="popover-page-size">한 번에 볼 개수</Label>
          <Input id="popover-page-size" type="number" defaultValue={20} />
        </div>
      </PopoverContent>
    </Popover>
  ),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: '목록 설정' });
    const body = within(document.body);

    await userEvent.tab();
    await expect(trigger).toHaveFocus();

    for (const key of ['{Enter}', ' ']) {
      await userEvent.keyboard(key);
      await body.findByRole('dialog', { name: '목록 설정' });
      await waitFor(() => expect(body.getByLabelText('한 번에 볼 개수')).toHaveFocus());

      // 다음 키는 창이 닫히고 버튼이 다시 초점을 받은 뒤에 눌러야 한다
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
      await waitFor(() => expect(trigger).toHaveFocus());
    }

    await userEvent.click(trigger);
    await body.findByRole('dialog', { name: '목록 설정' });

    // 버튼 자리를 다시 누르면 바깥을 누른 것이다. 그 누름이 버튼에도 닿으면 닫혔다가 다시 열린다
    const { x, y, width, height } = trigger.getBoundingClientRect();
    const pressed = document.elementFromPoint(x + width / 2, y + height / 2);

    await expect(trigger).not.toContainElement(pressed as HTMLElement);
    await userEvent.click(pressed as HTMLElement);
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const LinkList: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">최근에 본 글</Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 p-0" aria-label="최근에 본 글">
        <ul className="divide-y divide-stroke-neutral-weak">
          {['읽기 좋은 코드의 조건', '작은 팀의 배포 방법', '주말에 읽을 글 모음'].map((title) => (
            <li key={title}>
              <a
                href="#popover"
                className="block px-4 py-3 text-sm hover:bg-bg-transparent-pressed focus-visible:bg-bg-transparent-pressed"
              >
                {title}
              </a>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  ),
};

export const Sides: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      {(
        [
          ['top', '위'],
          ['right', '오른쪽'],
          ['bottom', '아래'],
          ['left', '왼쪽'],
        ] as const
      ).map(([side, label]) => (
        <Popover key={side}>
          <PopoverTrigger asChild>
            <Button variant="outline">{label}</Button>
          </PopoverTrigger>
          <PopoverContent side={side} className="w-auto" aria-label={`${label}에 뜨는 창`}>
            <p className="text-sm">{label}에 떠요</p>
          </PopoverContent>
        </Popover>
      ))}
    </div>
  ),
};

const ControlledComponent = () => {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline">이름 바꾸기</Button>
      </PopoverTrigger>
      <PopoverContent align="start" aria-label="이름 바꾸기">
        <div className="grid gap-3">
          <div className="grid gap-2">
            <Label htmlFor="popover-name">새 이름</Label>
            <Input id="popover-name" defaultValue="읽을거리" />
          </div>
          <Button size="sm" onClick={() => setOpen(false)}>
            저장
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export const Controlled: Story = {
  render: () => <ControlledComponent />,
};
