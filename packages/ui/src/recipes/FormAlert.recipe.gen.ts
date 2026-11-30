// 생성 파일 - 직접 고치지 않는다.
// 원본: packages/ui/tokens/*.tokens.json, 다시 만들기: 저장소 루트에서 pnpm tokens
// 값과 이유를 정리한 표: docs/DESIGN-TOKENS.md

/** form-alert 부품 토큰을 Tailwind 클래스로 굳힌 것. 부품의 cva가 읽는다 */
export const FORM_ALERT_RECIPE = {
  root: {
    base: 'gap-2.5 rounded-md border border-stroke-critical-solid/35 bg-bg-critical-solid/8 px-3 py-2.5 text-[0.875rem] leading-[1.25rem] font-medium text-fg-neutral',
  },
  icon: {
    base: 'text-fg-critical size-4',
  },
} as const;
