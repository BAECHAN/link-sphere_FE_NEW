// 생성 파일 - 직접 고치지 않는다.
// 원본: packages/ui/tokens/*.tokens.json, 다시 만들기: 저장소 루트에서 pnpm tokens
// 값과 이유를 정리한 표: docs/DESIGN-TOKENS.md

/** textarea 부품 토큰을 Tailwind 클래스로 굳힌 것. 부품의 cva가 읽는다 */
export const TEXTAREA_RECIPE = {
  base: 'bg-bg-transparent dark:bg-bg-neutral-weak-alpha/30 placeholder:text-fg-placeholder border-stroke-neutral-weak border rounded-md shadow-s1 min-h-16 px-3 py-2 disabled:opacity-50',
} as const;
