import type { Meta, StoryObj } from '@storybook/react-vite';
import dayjs from 'dayjs';
import { RelativeTime } from '@baechan/ui/elements/RelativeTime';

// 스토리를 연 순간을 기준으로 삼는다 - 열어 두면 1분마다 글자가 바뀌는 것을 볼 수 있다
const OPENED_AT = dayjs();

// 문구는 쓰는 쪽이 정한다 - 여기서는 스토리에 나오는 구간(분·시간·일)만 글자로 만든다
function formatRelativeShort(date: string, now: number) {
  const minutes = dayjs(now).diff(dayjs(date), 'minute');

  if (minutes < 1) {
    return '방금 전';
  }

  if (minutes < 60) {
    return `${minutes}분 전`;
  }

  const hours = Math.trunc(minutes / 60);

  return hours < 24 ? `${hours}시간 전` : `${Math.trunc(hours / 24)}일 전`;
}

const meta = {
  title: 'Shared/UI/Elements/RelativeTime',
  component: RelativeTime<string>,
  tags: ['autodocs', 'experimental'],
  args: {
    date: OPENED_AT.toISOString(),
    format: formatRelativeShort,
    className: 'text-xs text-fg-neutral-muted',
  },
} satisfies Meta<typeof RelativeTime<string>>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

/** 방금 쓴 글 - 열어 둔 채 1분이 지나면 "1분 전"으로 바뀐다 */
export const Default: Story = {};

export const MinutesAgo: Story = {
  args: { date: OPENED_AT.subtract(3, 'minute').toISOString() },
};

export const HoursAgo: Story = {
  args: { date: OPENED_AT.subtract(18, 'hour').toISOString() },
};

export const DaysAgo: Story = {
  args: { date: OPENED_AT.subtract(3, 'day').toISOString() },
};
