// 생성 파일 - 직접 고치지 않는다.
// 원본: packages/ui/tokens/*.tokens.json, 다시 만들기: 저장소 루트에서 pnpm tokens
// 값과 이유를 정리한 표: docs/DESIGN-TOKENS.md

/** tooltip 부품 토큰을 Tailwind 클래스로 굳힌 것. 부품의 cva가 읽는다 */
export const TOOLTIP_RECIPE = {
  base: 'bg-bg-neutral-solid text-fg-on-neutral-solid rounded-md px-3 py-1.5',
} as const;
