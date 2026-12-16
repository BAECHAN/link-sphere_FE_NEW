import type { Meta, StoryObj } from '@storybook/react-vite';
import { Textarea } from '@baechan/ui/atoms/textarea';
import { Label } from '@baechan/ui/atoms/label';

const meta = {
  title: 'Shared/UI/Atoms/Textarea',
  component: Textarea,
  tags: ['experimental'],
  argTypes: {
    placeholder: { control: 'text' },
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof Textarea>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    placeholder: '내용을 입력하세요',
  },
  render: (args) => (
    <div className="grid w-full max-w-sm gap-1.5">
      <Label htmlFor="content">내용</Label>
      <Textarea {...args} id="content" />
    </div>
  ),
};

export const Disabled: Story = {
  args: {
    disabled: true,
    placeholder: '지금은 쓸 수 없어요',
  },
};

export const WithLabel: Story = {
  render: (args) => (
    <div className="grid w-full max-w-sm gap-1.5">
      <Label htmlFor="message">문의 내용</Label>
      <Textarea {...args} id="message" aria-describedby="message-help" />
      <p id="message-help" className="text-sm text-fg-neutral-muted">
        답장은 가입한 이메일로 보내요.
      </p>
    </div>
  ),
};

export const Invalid: Story = {
  render: () => (
    <div className="grid w-full max-w-sm gap-1.5">
      <Label htmlFor="invalid-content">내용</Label>
      <Textarea id="invalid-content" aria-invalid aria-describedby="invalid-content-error" />
      <p id="invalid-content-error" className="text-sm text-fg-critical">
        내용을 입력해 주세요.
      </p>
    </div>
  ),
};

export const MaxHeight: Story = {
  render: () => (
    <div className="grid w-full max-w-sm gap-1.5">
      <Label htmlFor="long-content">내용</Label>
      <Textarea
        id="long-content"
        className="max-h-32"
        defaultValue={['첫째 줄', '둘째 줄', '셋째 줄', '넷째 줄', '다섯째 줄', '여섯째 줄'].join(
          '\n'
        )}
      />
    </div>
  ),
};
