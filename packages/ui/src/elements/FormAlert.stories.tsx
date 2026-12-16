import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '@baechan/ui/atoms/button';
import { FormAlert } from '@baechan/ui/elements/FormAlert';

const meta = {
  title: 'Shared/UI/Elements/FormAlert',
  component: FormAlert,
  tags: ['experimental'],
  args: {
    children: '요청이 많아 잠시 막혔어요. 약 15분 뒤 다시 시도해 주세요.',
  },
} satisfies Meta<typeof FormAlert>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// 제출 버튼 바로 위에 두는 모양. 보낼 때마다 다시 나타나 화면 낭독기가 읽는다
function AboveSubmitStory() {
  const [failed, setFailed] = useState(false);

  return (
    <form
      noValidate
      className="w-80 space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        setFailed(true);
      }}
    >
      {failed && <FormAlert>서버와 연결하지 못했어요. 잠시 뒤 다시 시도해 주세요.</FormAlert>}
      <Button type="submit" className="w-full">
        보내기
      </Button>
    </form>
  );
}

export const AboveSubmit: Story = {
  render: () => <AboveSubmitStory />,
};

export const LongMessageWithLink: Story = {
  args: {
    children: (
      <>
        응답이 늦어 처리됐는지 확인하지 못했어요. 홈에서 먼저 확인한 뒤 다시 시도해 주세요.{' '}
        <a href="#feed" className="underline underline-offset-2">
          홈에서 확인하기
        </a>
      </>
    ),
  },
};
