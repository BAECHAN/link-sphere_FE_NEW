// 생성 파일 - 직접 고치지 않는다.
// 원본: packages/ui/tokens/*.tokens.json, 다시 만들기: 저장소 루트에서 pnpm tokens
// 값과 이유를 정리한 표: docs/DESIGN-TOKENS.md

/** drop-target-overlay 부품 토큰을 Tailwind 클래스로 굳힌 것. 부품의 cva가 읽는다 */
export const DROP_TARGET_OVERLAY_RECIPE = {
  root: {
    base: 'gap-1 rounded-md border-[2px] border-stroke-brand-solid bg-bg-brand-solid/10',
  },
  icon: {
    base: 'size-6 text-fg-brand',
  },
  label: {
    base: 'text-[0.875rem] leading-[1.25rem] font-medium text-fg-brand',
  },
} as const;
