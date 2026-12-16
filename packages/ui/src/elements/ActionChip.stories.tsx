import type { Meta, StoryObj } from '@storybook/react-vite';
import { ActionChip } from '@baechan/ui/elements/ActionChip';

const meta = {
  title: 'Shared/UI/Elements/ActionChip',
  component: ActionChip,
  tags: ['experimental'],
  argTypes: {
    label: { control: 'text' },
  },
  args: {
    label: '개발',
    onClick: () => {},
  },
} satisfies Meta<typeof ActionChip>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Colors: Story = {
  render: () => (
    <div className="flex flex-wrap gap-between-chips">
      <ActionChip
        label="개발"
        labelClassName="bg-bg-informative-solid text-fg-on-informative-solid"
        onClick={() => {}}
      />
      <ActionChip
        label="디자인"
        labelClassName="bg-bg-positive-solid text-fg-on-positive-solid"
        onClick={() => {}}
      />
      <ActionChip
        label="AI"
        labelClassName="bg-bg-neutral-weak text-fg-neutral"
        onClick={() => {}}
      />
    </div>
  ),
};
