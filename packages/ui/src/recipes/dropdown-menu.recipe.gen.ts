// 생성 파일 - 직접 고치지 않는다.
// 원본: packages/ui/tokens/*.tokens.json, 다시 만들기: 저장소 루트에서 pnpm tokens
// 값과 이유를 정리한 표: docs/DESIGN-TOKENS.md

/** dropdown-menu 부품 토큰을 Tailwind 클래스로 굳힌 것. 부품의 cva가 읽는다 */
export const DROPDOWN_MENU_RECIPE = {
  content: {
    base: 'bg-bg-layer-floating text-fg-neutral border-stroke-neutral-weak border rounded-md p-1',
    variant: {
      root: 'shadow-s3',
      sub: 'shadow-s4',
    },
  },
  item: {
    base: "[&_svg:not([class*='text-'])]:text-fg-neutral-muted rounded-sm gap-2 px-2 py-1.5 data-[inset]:pl-8 text-[0.875rem] leading-[1.25rem]",
    variant: {
      default: 'focus:bg-bg-transparent-pressed focus:text-fg-neutral',
      destructive:
        'text-fg-critical focus:bg-bg-critical-solid/10 dark:focus:bg-bg-critical-solid/20 focus:text-fg-critical-contrast *:[svg]:!text-fg-critical',
    },
  },
  'indicator-item': {
    base: 'focus:bg-bg-transparent-pressed focus:text-fg-neutral rounded-sm gap-2 py-1.5 pr-2 pl-8 text-[0.875rem] leading-[1.25rem]',
  },
  'sub-trigger': {
    base: "focus:bg-bg-transparent-pressed focus:text-fg-neutral data-[state=open]:bg-bg-transparent-pressed data-[state=open]:text-fg-neutral [&_svg:not([class*='text-'])]:text-fg-neutral-muted rounded-sm gap-2 px-2 py-1.5 data-[inset]:pl-8 text-[0.875rem] leading-[1.25rem]",
  },
  label: {
    base: 'px-2 py-1.5 data-[inset]:pl-8 text-[0.875rem] leading-[1.25rem] font-medium',
  },
  separator: {
    base: 'border-stroke-neutral-weak border-t',
  },
  shortcut: {
    base: 'text-fg-neutral-muted text-[0.75rem] leading-[1rem]',
  },
} as const;
