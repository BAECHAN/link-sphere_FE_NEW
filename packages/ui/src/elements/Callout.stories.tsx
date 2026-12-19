import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '@baechan/ui/atoms/button';
import { Callout } from '@baechan/ui/elements/Callout';

const meta = {
  title: 'Shared/UI/Elements/Callout',
  component: Callout,
  tags: ['experimental'],
  args: {
    children: '새 글은 저장한 뒤 1분 안에 검색에 나와요.',
  },
} satisfies Meta<typeof Callout>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// 뜻 다섯 가지. 바탕·테두리·아이콘 색만 바뀌고 글자는 본문색이다
export const Variants: Story = {
  render: (args) => (
    <div className="w-96 space-y-3">
      <Callout {...args} variant="neutral">
        neutral — 따로 뜻이 없는 안내예요.
      </Callout>
      <Callout {...args} variant="informative">
        informative — 알아 두면 좋은 정보예요.
      </Callout>
      <Callout {...args} variant="positive">
        positive — 설정을 마쳤어요.
      </Callout>
      <Callout {...args} variant="warning">
        warning — 하지 않으면 쓸 수 없는 기능이 있어요.
      </Callout>
      <Callout {...args} variant="critical">
        critical — 되돌릴 수 없는 일이 있어요.
      </Callout>
    </div>
  ),
};

export const WithTitle: Story = {
  args: {
    variant: 'informative',
    title: '검색에 나오기까지',
    children: '새 글은 저장한 뒤 1분 안에 검색에 나와요. 그 전에는 목록에서만 보여요.',
  },
};

export const WithAction: Story = {
  args: {
    variant: 'warning',
    children: '이메일 인증이 필요해요. 받은 메일함에서 인증 링크를 눌러 주세요.',
    action: (
      <Button variant="outline" size="sm">
        인증 메일 다시 보내기
      </Button>
    ),
  },
};

export const WithoutIcon: Story = {
  args: {
    icon: null,
  },
};
