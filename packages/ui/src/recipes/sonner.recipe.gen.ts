// 생성 파일 - 직접 고치지 않는다.
// 원본: packages/ui/tokens/*.tokens.json, 다시 만들기: 저장소 루트에서 pnpm tokens
// 값과 이유를 정리한 표: docs/DESIGN-TOKENS.md

/** sonner 부품 토큰을 라이브러리가 읽는 CSS 변수의 값으로 굳힌 것. 부품이 인라인 style로 넘긴다 */
export const SONNER_RECIPE = {
  vars: {
    '--normal-bg': 'var(--bui-color-bg-layer-floating)',
    '--normal-border': 'var(--bui-color-stroke-neutral-weak)',
    '--normal-text': 'var(--bui-color-fg-neutral)',
    '--error-bg':
      'color-mix(in oklab, var(--bui-color-bg-critical-solid) 8%, var(--bui-color-bg-layer-floating))',
    '--error-border':
      'color-mix(in oklab, var(--bui-color-bg-critical-solid) 30%, var(--bui-color-bg-layer-floating))',
    '--error-text':
      'color-mix(in oklab, var(--bui-color-fg-critical) 60%, var(--bui-color-fg-neutral))',
    '--success-bg':
      'color-mix(in oklab, var(--bui-color-bg-positive-solid) 8%, var(--bui-color-bg-layer-floating))',
    '--success-border':
      'color-mix(in oklab, var(--bui-color-bg-positive-solid) 30%, var(--bui-color-bg-layer-floating))',
    '--success-text':
      'color-mix(in oklab, var(--bui-color-fg-positive) 60%, var(--bui-color-fg-neutral))',
    '--warning-bg':
      'color-mix(in oklab, var(--bui-color-bg-warning-solid) 8%, var(--bui-color-bg-layer-floating))',
    '--warning-border':
      'color-mix(in oklab, var(--bui-color-bg-warning-solid) 30%, var(--bui-color-bg-layer-floating))',
    '--warning-text':
      'color-mix(in oklab, var(--bui-color-fg-warning) 60%, var(--bui-color-fg-neutral))',
    '--info-bg':
      'color-mix(in oklab, var(--bui-color-bg-informative-solid) 8%, var(--bui-color-bg-layer-floating))',
    '--info-border':
      'color-mix(in oklab, var(--bui-color-bg-informative-solid) 30%, var(--bui-color-bg-layer-floating))',
    '--info-text':
      'color-mix(in oklab, var(--bui-color-fg-informative) 60%, var(--bui-color-fg-neutral))',
  },
} as const;
