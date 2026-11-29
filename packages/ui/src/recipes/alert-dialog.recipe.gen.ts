// 생성 파일 - 직접 고치지 않는다.
// 원본: packages/ui/tokens/*.tokens.json, 다시 만들기: 저장소 루트에서 pnpm tokens
// 값과 이유를 정리한 표: docs/DESIGN-TOKENS.md

/** alert-dialog 부품 토큰을 Tailwind 클래스로 굳힌 것. 부품의 cva가 읽는다 */
export const ALERT_DIALOG_RECIPE = {
  overlay: {
    base: 'bg-bg-overlay/80',
  },
  content: {
    base: 'bg-bg-layer-floating border shadow-s4 p-6 gap-4',
  },
  close: {
    base: 'rounded-sm opacity-70 hover:opacity-100',
  },
  title: {
    base: 'text-section-title',
  },
  description: {
    base: 'text-fg-neutral-muted text-[0.875rem] leading-[1.25rem]',
  },
} as const;
