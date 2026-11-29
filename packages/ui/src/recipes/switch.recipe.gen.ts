// 생성 파일 - 직접 고치지 않는다.
// 원본: packages/ui/tokens/*.tokens.json, 다시 만들기: 저장소 루트에서 pnpm tokens
// 값과 이유를 정리한 표: docs/DESIGN-TOKENS.md

/** switch 부품 토큰을 Tailwind 클래스로 굳힌 것. 부품의 cva가 읽는다 */
export const SWITCH_RECIPE = {
  root: {
    base: 'data-[state=checked]:bg-bg-brand-solid data-[state=unchecked]:bg-bg-neutral-weak-alpha h-5 w-9 shadow-s1 disabled:opacity-50',
  },
  thumb: {
    base: 'bg-bg-layer-basement size-4 shadow-s4',
  },
} as const;
