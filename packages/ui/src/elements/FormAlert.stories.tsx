import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect } from 'storybook/test';
import { Button } from '@baechan/ui/atoms/button';
import { FormAlert } from '@baechan/ui/elements/FormAlert';

const meta = {
  title: 'Shared/UI/Elements/FormAlert',
  component: FormAlert,
  tags: ['ready'],
  args: {
    children: '요청이 많아 잠시 막혔어요. 약 15분 뒤 다시 시도해 주세요.',
  },
} satisfies Meta<typeof FormAlert>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

/** 상자 안의 첫 문장과 둘째 문장 조각이 화면에서 차지한 자리를 잰다 */
function measureTwoSentences(canvasElement: HTMLElement) {
  const [first, second] = [...canvasElement.querySelectorAll('[role="alert"] span > span')].map(
    (sentence) => sentence.getBoundingClientRect()
  );

  if (!first || !second) {
    throw new Error('문장 조각이 둘보다 적습니다');
  }

  return { first, second };
}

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

/** 폰 화면(393px에서 좌우 여백을 뺀 361px)처럼 좁으면 둘째 문장이 통째로 다음 줄에서 시작한다 */
export const NarrowWidth: Story = {
  render: (args) => (
    <div className="w-[361px]">
      <FormAlert {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const { first, second } = measureTwoSentences(canvasElement);

    await expect(second.top).toBeGreaterThan(first.top);
    await expect(second.left).toBeCloseTo(first.left, 0);
  },
};

/** 두 문장이 한 줄에 다 들어가는 폭(622px)에서는 줄을 바꾸지 않는다 */
export const WideWidth: Story = {
  render: (args) => (
    <div className="w-[622px]">
      <FormAlert {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const { first, second } = measureTwoSentences(canvasElement);

    await expect(second.top).toBeCloseTo(first.top, 0);
    await expect(second.left).toBeGreaterThan(first.right);
  },
};

/** 글 뒤에 링크를 두면 링크도 한 덩어리로 줄을 옮긴다 - 좁아도 문장과 링크가 중간에서 끊기지 않는다 */
export const LongMessageWithLink: Story = {
  render: () => (
    <div className="w-[361px]">
      <FormAlert>
        응답이 늦어 처리됐는지 확인하지 못했어요. 홈에서 먼저 확인한 뒤 다시 시도해 주세요.{' '}
        <a href="#feed" className="underline underline-offset-2">
          홈에서 확인하기
        </a>
      </FormAlert>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const { first, second } = measureTwoSentences(canvasElement);
    const link = canvas.getByRole('link', { name: '홈에서 확인하기' });
    const lineHeight = parseFloat(getComputedStyle(link).lineHeight);

    await expect(second.top).toBeGreaterThan(first.top);
    // 링크 글자가 두 줄에 걸치면 높이가 두 줄이 된다
    await expect(link.getBoundingClientRect().height).toBeLessThan(lineHeight * 1.5);
  },
};
