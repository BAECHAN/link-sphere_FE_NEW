import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect } from 'storybook/test';
import { FilterChip } from '@baechan/ui/elements/FilterChip';

const meta = {
  title: 'Shared/UI/Elements/FilterChip',
  component: FilterChip,
  tags: ['autodocs', 'experimental'],
  argTypes: {
    label: { control: 'text' },
    isActive: { control: 'boolean' },
  },
  args: {
    label: '북마크한',
    isActive: false,
    activeClassName: 'bg-bg-brand-solid text-fg-on-brand-solid',
    onClick: () => {},
  },
} satisfies Meta<typeof FilterChip>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { pressed: false })).toBeInTheDocument();
  },
};

export const Active: Story = {
  args: {
    isActive: true,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { pressed: true })).toBeInTheDocument();
  },
};

export const ActiveVariants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-between-chips">
      <FilterChip
        label="카테고리"
        isActive
        activeClassName="bg-bg-brand-solid text-fg-on-brand-solid"
        onClick={() => {}}
      />
      <FilterChip
        label="북마크한"
        isActive
        activeClassName="bg-bg-warning-solid text-fg-on-warning-solid"
        onClick={() => {}}
      />
      <FilterChip
        label="좋아요한"
        isActive
        activeClassName="bg-bg-critical-solid text-fg-on-critical-solid"
        onClick={() => {}}
      />
      <FilterChip
        label="내가 작성한"
        isActive
        activeClassName="bg-bg-informative-solid text-fg-on-informative-solid"
        onClick={() => {}}
      />
      <FilterChip
        label="나만 볼 수 있는"
        isActive
        activeClassName="bg-category text-category-foreground"
        onClick={() => {}}
      />
    </div>
  ),
};

function ToggleableChip() {
  const [isActive, setIsActive] = useState(false);
  return (
    <FilterChip
      label="북마크한"
      isActive={isActive}
      activeClassName="bg-bg-brand-solid text-fg-on-brand-solid"
      onClick={() => setIsActive((prev) => !prev)}
    />
  );
}

export const Interactive: Story = {
  render: () => <ToggleableChip />,
};
