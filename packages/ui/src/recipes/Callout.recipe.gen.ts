// 생성 파일 - 직접 고치지 않는다.
// 원본: packages/ui/tokens/*.tokens.json, 다시 만들기: 저장소 루트에서 pnpm tokens
// 값과 이유를 정리한 표: docs/DESIGN-TOKENS.md

/** callout 부품 토큰을 Tailwind 클래스로 굳힌 것. 부품의 cva가 읽는다 */
export const CALLOUT_RECIPE = {
  root: {
    base: 'gap-2.5 rounded-md border px-3 py-2.5 text-[0.875rem] leading-[1.25rem] text-fg-neutral',
    variant: {
      neutral: 'bg-bg-neutral-weak border-stroke-neutral-weak',
      informative: 'bg-bg-informative-weak border-stroke-informative-solid/35',
      positive: 'bg-bg-positive-weak border-stroke-positive-solid/35',
      warning: 'bg-bg-warning-weak border-stroke-warning-solid/35',
      critical: 'bg-bg-critical-weak border-stroke-critical-solid/35',
    },
  },
  icon: {
    base: 'size-4',
    variant: {
      neutral: 'text-fg-neutral-muted',
      informative: 'text-fg-informative',
      positive: 'text-fg-positive',
      warning: 'text-fg-warning',
      critical: 'text-fg-critical',
    },
  },
  title: {
    base: 'font-semibold',
  },
} as const;
