import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { ActionButton } from '@baechan/ui/elements/ActionButton';
import { Heart, Bookmark, Share2, ThumbsUp } from 'lucide-react';

const meta = {
  title: 'Shared/UI/Elements/ActionButton',
  component: ActionButton,
  tags: ['experimental'],
  argTypes: {
    label: { control: 'text' },
    className: { control: 'text' },
    iconClassName: { control: 'text' },
  },
  args: {
    label: '답글',
    onClick: fn(),
  },
} satisfies Meta<typeof ActionButton>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithIcon: Story = {
  args: {
    label: '좋아요',
    icon: Heart,
  },
};

export const WithIconAndStyling: Story = {
  args: {
    label: '북마크',
    icon: Bookmark,
    className: 'text-fg-neutral-muted',
    iconClassName: 'text-fg-informative',
  },
};

export const Disabled: Story = {
  args: {
    label: '좋아요',
    icon: Heart,
    disabled: true,
  },
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <ActionButton label="좋아요" icon={Heart} onClick={() => {}} />
      <ActionButton label="북마크" icon={Bookmark} onClick={() => {}} />
      <ActionButton label="공유" icon={Share2} onClick={() => {}} />
      <ActionButton label="추천" icon={ThumbsUp} onClick={() => {}} />
      <ActionButton label="답글" onClick={() => {}} />
    </div>
  ),
};
