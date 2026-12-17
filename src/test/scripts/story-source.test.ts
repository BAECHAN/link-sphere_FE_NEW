import { describe, expect, it } from 'vitest';
// vitest는 src/만 테스트하므로 scripts/의 코드를 여기서 검증한다(선례: story-docs.test.ts)
// eslint-disable-next-line custom-import/no-relative-import-except-styles -- @/ 별칭은 src/만 가리켜 scripts/를 가리킬 수 없다
import { removePlay } from '../../../scripts/lib/story-source.js';

const PLAY = `  play: async ({
    canvas,
    userEvent
  }) => {
    for (const key of ['{Enter}', ' ']) {
      await userEvent.keyboard(key);
    }
  }`;

describe('부품 문서의 "코드 보기"', () => {
  it('play와 바로 위의 설명 주석을 빼고 나머지는 그대로 둔다', () => {
    const code = `{
  // 보여 줄 모습
  render: () => <Dialog />,
  // 창 안을 돌아도
  // 초점이 새지 않는다
${PLAY}
}`;

    expect(removePlay(code)).toBe(`{
  // 보여 줄 모습
  render: () => <Dialog />,
}`);
  });

  it('play 뒤에 다른 속성이 있으면 그 속성은 남긴다', () => {
    expect(removePlay(`{\n${PLAY},\n  args: {\n    hoverReveal: true\n  }\n}`)).toBe(
      `{\n  args: {\n    hoverReveal: true\n  }\n}`
    );
  });

  it('따로 만든 함수를 넘긴 play는 그 줄만 뺀다', () => {
    expect(removePlay(`{\n  play: openByTrigger,\n  args: {\n    side: 'bottom'\n  }\n}`)).toBe(
      `{\n  args: {\n    side: 'bottom'\n  }\n}`
    );
  });

  it('play가 없는 코드는 바꾸지 않는다', () => {
    const code = `{\n  render: () => <VideoPlayer play={() => {}} />\n}`;

    expect(removePlay(code)).toBe(code);
  });
});
