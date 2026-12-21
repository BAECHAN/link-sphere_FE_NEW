import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { SentenceText } from '@baechan/ui/atoms/sentence-text';

const meta = {
  title: 'Shared/UI/Atoms/SentenceText',
  component: SentenceText,
  tags: ['experimental'],
  args: {
    children: '요청이 많아 잠시 막혔어요. 오후 4시 이후에 다시 시도해주세요.',
  },
} satisfies Meta<typeof SentenceText>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

/** 첫 문장과 둘째 문장 조각이 화면에서 차지한 자리를 잰다 */
function measureTwoSentences(canvasElement: HTMLElement) {
  const [first, second] = [...canvasElement.querySelectorAll('span > span')].map((sentence) =>
    sentence.getBoundingClientRect()
  );

  if (!first || !second) {
    throw new Error('문장 조각이 둘보다 적습니다');
  }

  return { first, second };
}

export const Default: Story = {};

/** 두 문장이 한 줄에 다 들어가지 않으면 둘째 문장이 통째로 다음 줄에서 시작한다 */
export const Narrow: Story = {
  render: (args) => (
    <div className="w-72 rounded-md border border-stroke-neutral-weak p-3">
      <SentenceText {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const { first, second } = measureTwoSentences(canvasElement);

    await expect(second.top).toBeGreaterThan(first.top);
    await expect(second.left).toBeCloseTo(first.left, 0);
  },
};

/** 한 줄에 다 들어가면 줄을 바꾸지 않고, 문장 사이는 한 칸 띈다 */
export const Wide: Story = {
  render: (args) => (
    <div className="w-160 rounded-md border border-stroke-neutral-weak p-3">
      <SentenceText {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const { first, second } = measureTwoSentences(canvasElement);

    await expect(second.top).toBeCloseTo(first.top, 0);
    await expect(second.left).toBeGreaterThan(first.right);
  },
};

/** 한 문장이 한 줄보다 길면 그 문장 안에서 줄이 바뀌고, 다음 문장은 그 아래 새 줄에서 시작한다 */
export const LongSentence: Story = {
  args: {
    children:
      '응답이 늦어 글이 등록됐는지 확인하지 못했어요. 홈에서 먼저 확인한 뒤 없으면 다시 시도해주세요.',
  },
  render: (args) => (
    <div className="w-56 rounded-md border border-stroke-neutral-weak p-3">
      <SentenceText {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const { first, second } = measureTwoSentences(canvasElement);

    // 첫 문장이 두 줄 이상을 차지한다 - 둘째 문장은 첫 문장의 마지막 줄 아래에 있다
    await expect(second.top).toBeGreaterThan(first.bottom - 1);
    await expect(second.left).toBeCloseTo(first.left, 0);
  },
};
