// 생성 파일 - 직접 고치지 않는다.
// 원본: packages/ui/tokens/*.tokens.json, 다시 만들기: 저장소 루트에서 pnpm tokens
// 값과 이유를 정리한 표: docs/DESIGN-TOKENS.md

/** card 부품 토큰을 Tailwind 클래스로 굳힌 것. 부품의 cva가 읽는다 */
export const CARD_RECIPE = {
  root: {
    base: 'bg-bg-layer-default text-fg-neutral gap-2 rounded-xl border py-6 shadow-s2',
  },
  header: {
    base: 'gap-2 px-6',
  },
  title: {
    base: 'leading-none font-semibold',
  },
  description: {
    base: 'text-fg-neutral-muted text-[0.875rem] leading-[1.25rem]',
  },
  content: {
    base: 'px-6',
  },
  footer: {
    base: 'px-6',
  },
} as const;
