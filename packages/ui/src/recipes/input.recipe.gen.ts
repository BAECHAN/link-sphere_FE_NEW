// 생성 파일 - 직접 고치지 않는다.
// 원본: packages/ui/tokens/*.tokens.json, 다시 만들기: 저장소 루트에서 pnpm tokens
// 값과 이유를 정리한 표: docs/DESIGN-TOKENS.md

/** input 부품 토큰을 Tailwind 클래스로 굳힌 것. 부품의 cva가 읽는다 */
export const INPUT_RECIPE = {
  root: {
    base: 'bg-bg-transparent dark:bg-bg-neutral-weak-alpha/30 selection:bg-bg-brand-solid selection:text-fg-on-brand-solid placeholder:text-fg-placeholder file:text-fg-neutral border-stroke-neutral-weak border rounded-md shadow-s1 h-9 pl-3 pr-8 py-1 disabled:opacity-50',
  },
  'clear-button': {
    base: 'text-fg-neutral-muted hover:text-fg-neutral',
  },
} as const;
