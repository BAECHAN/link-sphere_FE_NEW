// 생성 파일 - 직접 고치지 않는다.
// 원본: packages/ui/tokens/*.tokens.json, 다시 만들기: 저장소 루트에서 pnpm tokens
// 값과 이유를 정리한 표: docs/DESIGN-TOKENS.md

/** select 부품 토큰을 Tailwind 클래스로 굳힌 것. 부품의 cva가 읽는다 */
export const SELECT_RECIPE = {
  trigger: {
    base: "bg-bg-transparent dark:bg-bg-neutral-weak-alpha/30 hover:bg-bg-transparent dark:hover:bg-bg-neutral-weak-alpha/50 data-[placeholder]:text-fg-placeholder [&_svg:not([class*='text-'])]:text-fg-neutral-muted border-stroke-neutral-weak border rounded-md shadow-s1 px-3 py-2 gap-2 text-[0.875rem] leading-[1.25rem] disabled:opacity-50",
    size: {
      default: 'h-9',
      sm: 'h-8',
    },
  },
  content: {
    base: 'bg-bg-layer-floating text-fg-neutral border-stroke-neutral-weak border rounded-md shadow-s3',
  },
  label: {
    base: 'text-fg-neutral-muted px-2 py-1.5 text-[0.75rem] leading-[1rem]',
  },
  item: {
    base: "focus:bg-bg-transparent-pressed focus:text-fg-neutral [&_svg:not([class*='text-'])]:text-fg-neutral-muted rounded-sm gap-2 py-1.5 pl-2 pr-8 text-[0.875rem] leading-[1.25rem]",
  },
  separator: {
    base: 'border-stroke-neutral-weak border-t',
  },
} as const;
