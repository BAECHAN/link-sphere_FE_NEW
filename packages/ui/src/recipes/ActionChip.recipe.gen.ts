// 생성 파일 - 직접 고치지 않는다.
// 원본: packages/ui/tokens/*.tokens.json, 다시 만들기: 저장소 루트에서 pnpm tokens
// 값과 이유를 정리한 표: docs/DESIGN-TOKENS.md

/** action-chip 부품 토큰을 Tailwind 클래스로 굳힌 것. 부품의 cva가 읽는다 */
export const ACTION_CHIP_RECIPE = {
  base: 'gap-1 border bg-bg-brand-solid px-2 py-0.5 text-[0.75rem] leading-[1rem] font-medium text-fg-on-brand-solid',
} as const;
