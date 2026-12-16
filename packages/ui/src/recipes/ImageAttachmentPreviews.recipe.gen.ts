// 생성 파일 - 직접 고치지 않는다.
// 원본: packages/ui/tokens/*.tokens.json, 다시 만들기: 저장소 루트에서 pnpm tokens
// 값과 이유를 정리한 표: docs/DESIGN-TOKENS.md

/** image-attachment-previews 부품 토큰을 Tailwind 클래스로 굳힌 것. 부품의 cva가 읽는다 */
export const IMAGE_ATTACHMENT_PREVIEWS_RECIPE = {
  root: {
    base: 'gap-2',
  },
  item: {
    base: 'border border-stroke-neutral-weak rounded-md',
    variant: {
      rejected: 'border-stroke-critical-solid',
    },
  },
  image: {
    base: 'max-h-32 rounded-md',
  },
  remove: {
    base: 'size-5 bg-bg-overlay shadow-s2 text-fg-on-overlay hover:bg-bg-overlay/70',
  },
  'remove-icon': {
    base: 'size-3',
  },
  cover: {
    base: 'bg-bg-overlay/40 rounded-md',
  },
  'cover-spinner': {
    base: 'size-6 text-fg-on-overlay',
  },
  'cover-alert': {
    base: 'size-7 text-fg-on-overlay',
  },
} as const;
