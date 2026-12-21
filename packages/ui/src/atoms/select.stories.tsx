import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import { ArrowUpDown } from 'lucide-react';
import { Label } from '@baechan/ui/atoms/label';
import {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
} from '@baechan/ui/atoms/select';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';

const meta = {
  title: 'Shared/UI/Atoms/Select',
  component: Select,
  tags: ['ready'],
  argTypes: {
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof Select>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Select>
      {/* role="combobox"는 시각적으로 보이는 placeholder/값 텍스트를 접근성
          이름으로 자동 인식하지 않는다(combobox는 name-from-content 미지원 역할) -
          aria-label이나 Label이 필수다(2026-09-16 a11y 게이트 실측으로 발견, 실제
          BookmarkPage.tsx의 정렬 Select에도 같은 수정 적용). */}
      <SelectTrigger className="w-[180px]" aria-label="분야">
        <SelectValue placeholder="분야를 고르세요" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="dev">개발</SelectItem>
        <SelectItem value="design">디자인</SelectItem>
        <SelectItem value="product">기획</SelectItem>
      </SelectContent>
    </Select>
  ),
};

export const WithLabel: Story = {
  render: () => (
    <div className="grid gap-1.5">
      <Label htmlFor="sort">정렬</Label>
      <Select defaultValue="latest">
        <SelectTrigger id="sort" className="w-[180px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="latest">최신순</SelectItem>
          <SelectItem value="title">제목순</SelectItem>
        </SelectContent>
      </Select>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('combobox', { name: '정렬' });
    const option = (name: string) => within(document.body).findByRole('option', { name });
    const waitUntilClosed = () =>
      waitFor(() => expect(within(document.body).queryByRole('listbox')).toBeNull());

    await userEvent.tab();
    await expect(trigger).toHaveFocus();

    await userEvent.keyboard('{Enter}');

    const latest = await option('최신순');

    await waitFor(() => expect(latest).toHaveFocus());

    await userEvent.keyboard('{ArrowDown}');
    await expect(await option('제목순')).toHaveFocus();

    await userEvent.keyboard('{Enter}');
    await waitUntilClosed();
    await expect(trigger).toHaveTextContent('제목순');
    await expect(trigger).toHaveFocus();

    // 닫힌 직후의 열기 요청은 일부러 무시한다(select.tsx) - 그 시간이 지난 뒤에 다시 연다
    await new Promise((resolve) => setTimeout(resolve, DOUBLE_CLICK_GUARD_MS));
    await userEvent.keyboard(' ');

    const title = await option('제목순');

    await waitFor(() => expect(title).toHaveFocus());

    await userEvent.keyboard('{ArrowUp}');
    await expect(await option('최신순')).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    await waitUntilClosed();
    await expect(trigger).toHaveTextContent('제목순');
    await expect(trigger).toHaveFocus();
  },
};

export const WithSeparator: Story = {
  render: () => (
    <Select>
      <SelectTrigger className="w-[180px]" aria-label="시간대">
        <SelectValue placeholder="시간대를 고르세요" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>아시아</SelectLabel>
          <SelectItem value="seoul">서울</SelectItem>
          <SelectItem value="tokyo">도쿄</SelectItem>
          <SelectItem value="singapore">싱가포르</SelectItem>
        </SelectGroup>
        <SelectSeparator />
        <SelectGroup>
          <SelectLabel>유럽</SelectLabel>
          <SelectItem value="london">런던</SelectItem>
          <SelectItem value="paris">파리</SelectItem>
          <SelectItem value="berlin">베를린</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  ),
};

export const Disabled: Story = {
  render: () => (
    <Select disabled>
      <SelectTrigger className="w-[180px]" aria-label="분야">
        <SelectValue placeholder="분야를 고르세요" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="dev">개발</SelectItem>
      </SelectContent>
    </Select>
  ),
};

// 북마크 화면 모바일 정렬처럼 글자 없이 아이콘만 두는 트리거 — 지금 값이 안 보이므로 aria-label에 넣는다
export const IconOnly: Story = {
  render: () => (
    <Select defaultValue="title">
      <SelectTrigger
        hideIcon
        className="relative size-8 justify-center border-transparent bg-transparent px-0 shadow-none dark:bg-transparent"
        aria-label="정렬 기준 선택, 지금 제목순"
      >
        <ArrowUpDown className="h-4 w-4 text-fg-neutral-muted" />
        <span
          aria-hidden="true"
          className="absolute top-[5px] right-[5px] size-[7px] rounded-full bg-bg-brand-solid"
        />
      </SelectTrigger>
      <SelectContent align="end">
        <SelectItem value="latest">최신순</SelectItem>
        <SelectItem value="title">제목순</SelectItem>
      </SelectContent>
    </Select>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <Select defaultValue="latest">
        <SelectTrigger className="w-32" aria-label="기본 높이 정렬">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="latest">최신순</SelectItem>
          <SelectItem value="title">제목순</SelectItem>
        </SelectContent>
      </Select>
      <Select defaultValue="latest">
        <SelectTrigger size="sm" className="w-32" aria-label="낮은 정렬">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="latest">최신순</SelectItem>
          <SelectItem value="title">제목순</SelectItem>
        </SelectContent>
      </Select>
    </div>
  ),
};

export const Positions: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Select defaultValue="b">
        <SelectTrigger className="w-44" aria-label="버튼 아래에 뜨는 목록">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">버튼 위에 떠요</SelectItem>
          <SelectItem value="b">버튼 아래에 떠요</SelectItem>
        </SelectContent>
      </Select>
      <Select defaultValue="b">
        <SelectTrigger className="w-44" aria-label="버튼과 겹치게 뜨는 목록">
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="item-aligned">
          <SelectItem value="a">다른 항목</SelectItem>
          <SelectItem value="b">버튼과 겹쳐요</SelectItem>
        </SelectContent>
      </Select>
    </div>
  ),
};
