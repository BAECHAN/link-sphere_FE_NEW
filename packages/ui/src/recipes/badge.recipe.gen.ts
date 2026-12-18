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
    'positive-default': 'bg-bg-positive-solid text-fg-on-positive-solid',
    'warning-default': 'bg-bg-warning-solid text-fg-on-warning-solid',
    'critical-default': 'bg-bg-critical-solid text-fg-on-critical-solid',
    'informative-default': 'bg-bg-informative-solid text-fg-on-informative-solid',
    'positive-secondary': 'bg-bg-positive-weak text-fg-positive-contrast',
    'warning-secondary': 'bg-bg-warning-weak text-fg-warning-contrast',
    'critical-secondary': 'bg-bg-critical-weak text-fg-critical-contrast',
    'informative-secondary': 'bg-bg-informative-weak text-fg-informative-contrast',
    'positive-outline': 'border-stroke-positive-solid/45 text-fg-positive-contrast',
    'warning-outline': 'border-stroke-warning-solid/45 text-fg-warning-contrast',
    'critical-outline': 'border-stroke-critical-solid/45 text-fg-critical-contrast',
    'informative-outline': 'border-stroke-informative-solid/45 text-fg-informative-contrast',
  },
} as const;
