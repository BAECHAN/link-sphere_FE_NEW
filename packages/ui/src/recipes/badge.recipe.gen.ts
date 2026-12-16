// 생성 파일 - 직접 고치지 않는다.
// 원본: packages/ui/tokens/*.tokens.json, 다시 만들기: 저장소 루트에서 pnpm tokens
// 값과 이유를 정리한 표: docs/DESIGN-TOKENS.md

/** badge 부품 토큰을 Tailwind 클래스로 굳힌 것. 부품의 cva가 읽는다 */
export const BADGE_RECIPE = {
  base: 'border px-2 py-0.5 gap-1 text-[0.75rem] leading-[1rem] font-medium',
  variant: {
    default: 'bg-bg-brand-solid text-fg-on-brand-solid',
    secondary: 'bg-bg-neutral-weak text-fg-neutral',
    destructive:
      'bg-bg-critical-solid dark:bg-bg-critical-solid/60 text-fg-on-critical-solid dark:text-fg-on-overlay focus-visible:ring-stroke-critical-solid/20 dark:focus-visible:ring-stroke-critical-solid/40',
    outline: 'text-fg-neutral',
  },
} as const;
