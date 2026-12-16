// 생성 파일 - 직접 고치지 않는다.
// 원본: packages/ui/tokens/*.tokens.json, 다시 만들기: 저장소 루트에서 pnpm tokens
// 값과 이유를 정리한 표: docs/DESIGN-TOKENS.md

/** checkbox 부품 토큰을 Tailwind 클래스로 굳힌 것. 부품의 cva가 읽는다 */
export const CHECKBOX_RECIPE = {
  base: 'bg-bg-transparent dark:bg-bg-neutral-weak-alpha/30 data-[state=checked]:bg-bg-brand-solid dark:data-[state=checked]:bg-bg-brand-solid data-[state=indeterminate]:bg-bg-brand-solid dark:data-[state=indeterminate]:bg-bg-brand-solid data-[state=checked]:text-fg-on-brand-solid data-[state=indeterminate]:text-fg-on-brand-solid border-stroke-neutral-weak data-[state=checked]:border-stroke-brand-solid data-[state=indeterminate]:border-stroke-brand-solid border rounded-[4px] shadow-s1 size-4 disabled:opacity-50',
} as const;
