import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowUpDown } from 'lucide-react';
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

const meta = {
  title: 'Shared/UI/Atoms/Select',
  component: Select,
  tags: ['autodocs', 'experimental'],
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
          aria-label이 필수다(2026-09-16 a11y 게이트 실측으로 발견, 실제
          BookmarkPage.tsx의 정렬 Select에도 같은 수정 적용). */}
      <SelectTrigger className="w-[180px]" aria-label="과일 선택">
        <SelectValue placeholder="Select a fruit" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Fruits</SelectLabel>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
          <SelectItem value="blueberry">Blueberry</SelectItem>
          <SelectItem value="grapes">Grapes</SelectItem>
          <SelectItem value="pineapple">Pineapple</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  ),
};

export const WithSeparator: Story = {
  render: () => (
    <Select>
      <SelectTrigger className="w-[180px]" aria-label="시간대 선택">
        <SelectValue placeholder="Select a timezone" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>North America</SelectLabel>
          <SelectItem value="est">Eastern Standard Time (EST)</SelectItem>
          <SelectItem value="cst">Central Standard Time (CST)</SelectItem>
          <SelectItem value="mst">Mountain Standard Time (MST)</SelectItem>
          <SelectItem value="pst">Pacific Standard Time (PST)</SelectItem>
          <SelectItem value="akst">Alaska Standard Time (AKST)</SelectItem>
          <SelectItem value="hst">Hawaii Standard Time (HST)</SelectItem>
        </SelectGroup>
        <SelectSeparator />
        <SelectGroup>
          <SelectLabel>Europe & Africa</SelectLabel>
          <SelectItem value="gmt">Greenwich Mean Time (GMT)</SelectItem>
          <SelectItem value="cet">Central European Time (CET)</SelectItem>
          <SelectItem value="eet">Eastern European Time (EET)</SelectItem>
          <SelectItem value="west">Western European Summer Time (WEST)</SelectItem>
          <SelectItem value="cat">Central Africa Time (CAT)</SelectItem>
          <SelectItem value="eat">East Africa Time (EAT)</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  ),
};

export const Disabled: Story = {
  render: () => (
    <Select disabled>
      <SelectTrigger className="w-[180px]" aria-label="과일 선택">
        <SelectValue placeholder="Select a fruit" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="apple">Apple</SelectItem>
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
