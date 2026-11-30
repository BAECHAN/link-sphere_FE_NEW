// 생성 파일 - 직접 고치지 않는다.
// 원본: packages/ui/tokens/*.tokens.json, 다시 만들기: 저장소 루트에서 pnpm tokens
// 값과 이유를 정리한 표: docs/DESIGN-TOKENS.md

/** filter-chip 부품 토큰을 Tailwind 클래스로 굳힌 것. 부품의 cva가 읽는다 */
export const FILTER_CHIP_RECIPE = {
  base: 'px-3 py-1.5 text-[0.75rem] leading-[1rem] font-bold',
  variant: {
    active: 'shadow-s2',
    inactive: 'bg-bg-neutral-muted text-fg-neutral-muted border',
  },
} as const;
