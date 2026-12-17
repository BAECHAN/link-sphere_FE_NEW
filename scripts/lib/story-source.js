// 부품 문서의 "코드 보기"에 보이는 스토리 코드를 다듬는다(.storybook/preview.tsx가 쓴다). 단위 테스트는
// src/test/scripts/story-source.test.ts.

/**
 * 스토리 코드에서 `play`와 바로 위의 설명 주석을 뺀다. `play`는 동작을 확인하는 테스트라 부품을 쓰는 법과 상관없다.
 * Storybook이 스토리 객체를 두 칸 들여쓰기로 다시 찍어 주므로, 같은 들여쓰기의 닫는 괄호까지가 `play`다.
 * 따로 만든 함수를 넘긴 것(`play: openByTrigger`)은 그 줄만이다.
 */
export function removePlay(code) {
  return code.replace(/(?:^ {2}\/\/.*\n)*^ {2}play: (?:[\w.]+,?\n|[\s\S]*?^ {2}\},?\n)/m, '');
}
