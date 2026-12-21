// 생성 파일 - 직접 고치지 않는다.
// 원본: packages/ui/tokens/*.tokens.json, 다시 만들기: 저장소 루트에서 pnpm tokens
// 값과 이유를 정리한 표: docs/DESIGN-TOKENS.md

/** field-message 부품 토큰을 Tailwind 클래스로 굳힌 것. 부품의 cva가 읽는다 */
export const FIELD_MESSAGE_RECIPE = {
  base: 'pl-0.5',
  size: {
    default: 'text-[0.875rem] leading-[1.25rem] font-medium min-h-5',
    sm: 'text-[0.75rem] leading-[1rem] font-normal min-h-4',
  },
  variant: {
    default: 'text-fg-neutral-muted',
    success: 'text-fg-positive',
    error: 'text-fg-critical',
  },
} as const;
