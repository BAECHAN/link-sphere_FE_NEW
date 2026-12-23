import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
} from '@baechan/ui/atoms/dropdown-menu';
import { Button } from '@baechan/ui/atoms/button';
import { Copy, Folder, Link as LinkIcon, MoreVertical, Pencil, Share2, Trash2 } from 'lucide-react';
import { useState } from 'react';

const meta = {
  title: 'Shared/UI/Atoms/DropdownMenu',
  component: DropdownMenu,
  tags: ['ready'],
} satisfies Meta<typeof DropdownMenu>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="글 메뉴">
          <MoreVertical />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem>수정</DropdownMenuItem>
        <DropdownMenuItem>비공개로 바꾸기</DropdownMenuItem>
        <DropdownMenuItem variant="destructive">삭제</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: '글 메뉴' });

    await userEvent.tab();
    await expect(trigger).toHaveFocus();

    for (const key of ['{Enter}', ' ', '{ArrowDown}']) {
      await userEvent.keyboard(key);

      const first = await within(document.body).findByRole('menuitem', { name: '수정' });

      await waitFor(() => expect(first).toHaveFocus());

      // 다음 키는 메뉴가 닫히고 버튼이 다시 초점을 받은 뒤에 눌러야 한다
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(within(document.body).queryByRole('menu')).toBeNull());
      await waitFor(() => expect(trigger).toHaveFocus());
    }
  },
};

export const Groups: Story = {
  render: () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">폴더 메뉴</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="start">
        <DropdownMenuLabel>읽을거리</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <Pencil />
            이름 바꾸기
            <DropdownMenuShortcut>F2</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Copy />
            복제
            <DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem disabled>
            <Folder />
            다른 폴더로 옮기기
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">
          <Trash2 />
          삭제
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
  // 가운데의 막힌 항목은 화살표로 오갈 때 모두 건너뛴다
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole('button', { name: '폴더 메뉴' }).focus();
    await userEvent.keyboard('{Enter}');

    const item = (name: RegExp) => within(document.body).getByRole('menuitem', { name });

    await waitFor(() => expect(item(/이름 바꾸기/)).toHaveFocus());

    await userEvent.keyboard('{ArrowDown}');
    await expect(item(/복제/)).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}');
    await expect(item(/삭제/)).toHaveFocus();

    await userEvent.keyboard('{ArrowUp}');
    await expect(item(/복제/)).toHaveFocus();
  },
};

export const SubMenu: Story = {
  render: () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">더 보기</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-48" align="start">
        <DropdownMenuItem>
          <Pencil />
          수정
        </DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <Share2 />
            공유
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent>
              <DropdownMenuItem>
                <LinkIcon />
                주소 복사
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Copy />
                내용 복사
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
  play: async ({ canvas, userEvent }) => {
    canvas.getByRole('button', { name: '더 보기' }).focus();
    await userEvent.keyboard('{Enter}');

    const body = within(document.body);
    const share = await body.findByRole('menuitem', { name: '공유' });

    await waitFor(() => expect(body.getByRole('menuitem', { name: '수정' })).toHaveFocus());

    await userEvent.keyboard('{ArrowDown}');
    await expect(share).toHaveFocus();

    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(body.getByRole('menuitem', { name: '주소 복사' })).toHaveFocus());

    await userEvent.keyboard('{ArrowLeft}');
    await waitFor(() => expect(share).toHaveFocus());
    await expect(share).toHaveAttribute('aria-expanded', 'false');
  },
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
        <DropdownMenu key={side}>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">{label}</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side={side}>
            <DropdownMenuItem>수정</DropdownMenuItem>
            <DropdownMenuItem>복제</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ))}
    </div>
  ),
};

export const Inset: Story = {
  render: () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">글 메뉴</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-48" align="start">
        <DropdownMenuItem>
          <Pencil />
          수정
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Copy />
          주소 복사
        </DropdownMenuItem>
        <DropdownMenuItem inset>비공개로 바꾸기</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};

const DropdownMenuCheckboxesComponent = () => {
  const [showThumbnail, setShowThumbnail] = useState(true);
  const [showTag, setShowTag] = useState(false);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">보기 설정</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-48" align="start">
        <DropdownMenuLabel>목록에 보일 것</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuCheckboxItem checked disabled>
          제목
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem checked={showThumbnail} onCheckedChange={setShowThumbnail}>
          미리보기 그림
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem checked={showTag} onCheckedChange={setShowTag}>
          태그
        </DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export const Checkboxes: Story = {
  render: () => <DropdownMenuCheckboxesComponent />,
};

const DropdownMenuRadioGroupComponent = () => {
  const [density, setDensity] = useState('normal');

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">줄 간격</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-40" align="start">
        <DropdownMenuRadioGroup value={density} onValueChange={setDensity}>
          <DropdownMenuRadioItem value="compact">좁게</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="normal">보통</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="wide">넓게</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export const RadioGroup: Story = {
  render: () => <DropdownMenuRadioGroupComponent />,
};

/**
 * 트리거가 click(=pointerup 후)에서 열리는지 확인하는 시나리오. 마우스 down 후 메뉴
 * 영역까지 이동했다가 떼도(press-drag-release) 항목이 오발동하지 않아야 한다 —
 * docs/DECISIONS.md 참고.
 */
export const Uncontrolled: Story = {
  render: () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">메뉴 열기</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56">
        <DropdownMenuItem>수정</DropdownMenuItem>
        <DropdownMenuItem>복제</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};

const ControlledComponent = () => {
  const [open, setOpen] = useState(false);

  return (
    <DropdownMenu open={open} onOpenChange={setOpen} modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">{open ? '메뉴가 열려 있어요' : '메뉴 열기'}</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56">
        <DropdownMenuItem onClick={() => setOpen(false)}>닫기</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

/**
 * PostCard.tsx가 실제로 쓰는 형태(`open`/`onOpenChange` 제어형 + `modal={false}`)가
 * click 기반 트리거로도 그대로 동작하는지 확인한다.
 */
export const Controlled: Story = {
  render: () => <ControlledComponent />,
};

const PressTwiceComponent = () => {
  const [copied, setCopied] = useState(0);

  return (
    <div className="flex flex-col items-start gap-3">
      <p>복사 {copied}번</p>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline">글 메뉴</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-40" align="start">
          <DropdownMenuItem onClick={() => setCopied((count) => count + 1)}>
            주소 복사
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

/** 메뉴가 흐려지며 닫히는 동안 항목을 또 눌러도 다시 실행되지 않는다. */
export const PressTwice: Story = {
  render: () => <PressTwiceComponent />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: '글 메뉴' }));

    const menu = await within(document.body).findByRole('menu');
    const item = within(menu).getByRole('menuitem', { name: '주소 복사' });

    await userEvent.click(item);
    await expect(menu).toHaveAttribute('data-state', 'closed');
    await userEvent.click(item);

    await waitFor(() => expect(menu).not.toBeInTheDocument());
    await expect(canvas.getByText('복사 1번')).toBeInTheDocument();
  },
};

const KeepOpenComponent = () => {
  const [size, setSize] = useState(16);

  const changeSize = (event: Event, next: number) => {
    event.preventDefault();
    setSize(next);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">글자 크기</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-40" align="start">
        <DropdownMenuLabel>지금 {size}px</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={(event) => changeSize(event, size + 1)}>크게</DropdownMenuItem>
        <DropdownMenuItem onSelect={(event) => changeSize(event, size - 1)}>작게</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export const KeepOpen: Story = {
  render: () => <KeepOpenComponent />,
  play: async ({ canvas, userEvent }) => {
    const body = within(document.body);

    await userEvent.click(canvas.getByRole('button', { name: '글자 크기' }));
    await userEvent.click(await body.findByRole('menuitem', { name: '크게' }));
    await userEvent.click(body.getByRole('menuitem', { name: '크게' }));

    await expect(body.getByText('지금 18px')).toBeInTheDocument();
    await expect(body.getByRole('menu')).toHaveAttribute('data-state', 'open');
  },
};
