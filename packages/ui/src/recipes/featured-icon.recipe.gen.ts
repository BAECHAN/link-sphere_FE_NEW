// 생성 파일 - 직접 고치지 않는다.
// 원본: packages/ui/tokens/*.tokens.json, 다시 만들기: 저장소 루트에서 pnpm tokens
// 값과 이유를 정리한 표: docs/DESIGN-TOKENS.md

/** featured-icon 부품 토큰을 Tailwind 클래스로 굳힌 것. 부품의 cva가 읽는다 */
export const FEATURED_ICON_RECIPE = {
  base: 'h-11 w-11',
  variant: {
    info: 'bg-bg-informative-solid/10 text-fg-informative',
    success: 'bg-bg-positive-solid/10 text-fg-positive',
    warning: 'bg-bg-warning-solid/15 text-fg-warning',
    destructive: 'bg-bg-critical-solid/10 text-fg-critical',
  },
} as const;
