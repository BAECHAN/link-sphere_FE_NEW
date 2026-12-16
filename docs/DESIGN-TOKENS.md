# 디자인 토큰 표

> `pnpm tokens`가 [`packages/ui/tokens/`](../packages/ui/tokens/)의 원본에서 만든 파일이다. 직접 고치지 않는다.

공용 UI 패키지(`@baechan/ui`)의 토큰 509개(범용 토큰과 부품 토큰)와 값을 정한 이유다.
앱 전용 토큰(카테고리·차트·사이드바 등)은 [`src/app/globals.css`](../src/app/globals.css)에 있고 이 표에 없다.
원본과 생성물이 어떻게 이어지는지, 값을 고치는 순서는
[`DESIGN-SYSTEM.md`](./DESIGN-SYSTEM.md) §5 "토큰 원본과 생성물"에 있다.
rem 옆의 px는 브라우저 기본 글자 크기(16px)일 때의 값이다.

## 팔레트

팔레트(원시 층). 의미 색(color)은 값을 숫자로 적지 않고 모두 이 토큰을 가리킨다(생성 스크립트가 숫자 값을 막는다). 색 이름은 당근 SEED·토스 TDS와 같은 단어(gray, red, blue, yellow, green)이고, 번호는 같은 색상의 Tailwind 기본 팔레트에서 명도(L)가 가장 가까운 단계다. 값이 Tailwind와 같은 것은 따로 적었다. Tailwind 값을 참조하지 않고 직접 정의해 Tailwind 버전이 바뀌어도 테마가 따라 바뀌지 않는다. 실제로 가리키는 단계만 둔다. 모드와 무관해 다크에서 다시 정하지 않는다(모드마다 다른 팔레트를 가리키는 것은 의미 색이다). Tailwind 테마 키로 내보내지 않아 팔레트 이름의 유틸리티 클래스는 생기지 않는다(부품은 의미 색만 쓴다). 2026-11-26 게이트 2에서 정했다(docs/DESIGN-SYSTEM.md §5).

원본: [`palette.tokens.json`](../packages/ui/tokens/palette.tokens.json)

| 이름             | CSS 변수                             | 값                          | 설명                                                                                                                                                                                                                                                                                                                                                                                  |
| ---------------- | ------------------------------------ | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `white`          | `--bui-color-palette-white`          | `oklch(1 0 0)`              |                                                                                                                                                                                                                                                                                                                                                                                       |
| `gray-50`        | `--bui-color-palette-gray-50`        | `oklch(0.985 0 0)`          |                                                                                                                                                                                                                                                                                                                                                                                       |
| `gray-100`       | `--bui-color-palette-gray-100`       | `oklch(0.97 0 0)`           |                                                                                                                                                                                                                                                                                                                                                                                       |
| `gray-200`       | `--bui-color-palette-gray-200`       | `oklch(0.922 0 0)`          |                                                                                                                                                                                                                                                                                                                                                                                       |
| `gray-400`       | `--bui-color-palette-gray-400`       | `oklch(0.708 0 0)`          |                                                                                                                                                                                                                                                                                                                                                                                       |
| `gray-500`       | `--bui-color-palette-gray-500`       | `oklch(0.556 0 0)`          |                                                                                                                                                                                                                                                                                                                                                                                       |
| `gray-550`       | `--bui-color-palette-gray-550`       | `oklch(0.542 0 0)`          | Tailwind에 없는 단계(500과 600 사이). 500(0.556)에서 명도(L)만 0.542로 낮췄다. 500은 muted 배경(#f5f5f5) 위에서 4.34:1로 WCAG AA(4.5:1)에 못 미쳤다(2026-09-16 Storybook a11y 게이트가 kbd, FilterChip, BackToTopButton 등에서 실측). OKLCH를 sRGB로 바꾼 뒤 WCAG 상대 휘도 공식으로 계산해 4.60:1이 되는 최소 조정값을 찾았다(#737373에서 #6f6f6f, Artifact 미리보기로 사용자 승인). |
| `gray-800`       | `--bui-color-palette-gray-800`       | `oklch(0.269 0 0)`          |                                                                                                                                                                                                                                                                                                                                                                                       |
| `gray-900`       | `--bui-color-palette-gray-900`       | `oklch(0.205 0 0)`          |                                                                                                                                                                                                                                                                                                                                                                                       |
| `gray-950`       | `--bui-color-palette-gray-950`       | `oklch(0.145 0 0)`          |                                                                                                                                                                                                                                                                                                                                                                                       |
| `black`          | `--bui-color-palette-black`          | `oklch(0 0 0)`              |                                                                                                                                                                                                                                                                                                                                                                                       |
| `transparent`    | `--bui-color-palette-transparent`    | `oklch(0 0 0 / 0%)`         | 완전히 투명한 색. 당근 SEED의 bg.transparent(#00000000)와 같은 값이다. 모드와 무관하다.                                                                                                                                                                                                                                                                                               |
| `white-alpha-10` | `--bui-color-palette-white-alpha-10` | `oklch(1 0 0 / 10%)`        | 흰색에 투명도 10%를 얹은 색. 번호는 투명도 %다(당근 SEED의 static-white-alpha-*, 토스 TDS의 greyOpacity*는 번호가 투명도가 아니라 단계다. 우리는 투명도 값이 둘뿐이라 단계표를 따로 만들지 않았다). 별칭 뒤에는 투명도를 붙일 수 없어 투명도마다 토큰을 둔다.                                                                                                                         |
| `white-alpha-15` | `--bui-color-palette-white-alpha-15` | `oklch(1 0 0 / 15%)`        | 흰색에 투명도 15%를 얹은 색. 번호를 정한 방법은 white-alpha.10과 같다.                                                                                                                                                                                                                                                                                                                |
| `red-400`        | `--bui-color-palette-red-400`        | `oklch(0.704 0.191 22.216)` | Tailwind red-400과 같은 값.                                                                                                                                                                                                                                                                                                                                                           |
| `red-600`        | `--bui-color-palette-red-600`        | `oklch(0.577 0.245 27.325)` | Tailwind red-600과 같은 값.                                                                                                                                                                                                                                                                                                                                                           |
| `blue-400`       | `--bui-color-palette-blue-400`       | `oklch(0.707 0.165 254)`    | Tailwind blue-400(0.707 0.165 254.624)에서 색상각(H)만 254로 적은 값.                                                                                                                                                                                                                                                                                                                 |
| `blue-600`       | `--bui-color-palette-blue-600`       | `oklch(0.575 0.233 262)`    | Tailwind blue-600(0.546)과 다른 값. 2026-09-16 a11y 게이트 실측에서 원래 값(L 0.585)이 WCAG AA(4.5:1)에 못 미쳐, 명도(L)만 0.575로 낮춰 4.60:1로 넘겼다(다크에서 가리키는 blue.400은 7:1 이상이라 그대로 뒀다). 1%p만 낮춰 눈으로는 거의 같다. Artifact 미리보기로 사용자 승인.                                                                                                       |
| `yellow-500`     | `--bui-color-palette-yellow-500`     | `oklch(0.769 0.188 85)`     | Tailwind yellow-500(0.795 0.184 86.047)과 다른 값.                                                                                                                                                                                                                                                                                                                                    |
| `green-500`      | `--bui-color-palette-green-500`      | `oklch(0.749 0.155 152)`    | Tailwind green-500(0.723 0.219 149.579)과 다른 값.                                                                                                                                                                                                                                                                                                                                    |
| `green-700`      | `--bui-color-palette-green-700`      | `oklch(0.543 0.194 142)`    | Tailwind green-700(0.527 0.154 150.069)과 다른 값. blue.600과 같은 이유로 원래 값(L 0.627)의 명도(L)를 0.543으로 낮췄다. 원래 3.29:1로 가장 크게 못 미쳐 눈에 띄게 진해졌다(#2ba321에서 #008900). Artifact 미리보기로 사용자 승인(2026-09-16).                                                                                                                                        |

## 의미 색

의미 색(라이트). 당근(SEED)의 이름 짓기를 따른다: 종류(fg 글자, bg 배경, stroke 선) 뒤에 역할(neutral, brand, critical, informative, positive, warning)과 변형(muted, weak, solid)을 붙인다. Tailwind 색 이름 fg-…, bg-…, stroke-…로 내보내 text-fg-neutral-muted, bg-bg-layer-default, border-stroke-neutral-weak 같은 클래스가 된다(2026-11-27 게이트 3). 값은 모두 팔레트(palette)를 가리키는 별칭이다. 다크에서 달라지는 값은 color.dark.tokens.json에 있다. 옛 shadcn/ui 이름(별칭)은 패키지를 처음 게시하기 전에 지웠다(2026-12-01). 옛 이름과 같은 값의 새 이름은 docs/DESIGN-SYSTEM.md §5 "색 이름"에 있다.

원본: [`color.tokens.json`](../packages/ui/tokens/color.tokens.json), [`color.dark.tokens.json`](../packages/ui/tokens/color.dark.tokens.json)

| 클래스(예)                        | CSS 변수                               | 라이트                                                      | 다크                                                        | 설명                                                                                                                                                                                                                                                                                                                                                                                                     |
| --------------------------------- | -------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `text-fg-neutral`                 | `--bui-color-fg-neutral`               | `--bui-color-palette-gray-950` → `oklch(0.145 0 0)`         | `--bui-color-palette-gray-50` → `oklch(0.985 0 0)`          | 기본 글자색. 본문과 제목에 쓴다.                                                                                                                                                                                                                                                                                                                                                                         |
| `text-fg-neutral-muted`           | `--bui-color-fg-neutral-muted`         | `--bui-color-palette-gray-550` → `oklch(0.542 0 0)`         | `--bui-color-palette-gray-400` → `oklch(0.708 0 0)`         | 보조 글자색(설명, 날짜, 아이콘). muted 배경 위에서 WCAG AA(4.5:1)를 넘기려고 gray.500 대신 gray.550을 가리킨다. 값을 정한 근거는 palette.gray.550의 설명에 있다.                                                                                                                                                                                                                                         |
| `text-fg-placeholder`             | `--bui-color-fg-placeholder`           | `--bui-color-palette-gray-550` → `oklch(0.542 0 0)`         | `--bui-color-palette-gray-400` → `oklch(0.708 0 0)`         | 입력칸의 안내 글자. 지금은 fg.neutral-muted와 같은 값이다.                                                                                                                                                                                                                                                                                                                                               |
| `text-fg-brand`                   | `--bui-color-fg-brand`                 | `--bui-color-palette-gray-900` → `oklch(0.205 0 0)`         | `--bui-color-palette-gray-200` → `oklch(0.922 0 0)`         | 브랜드 글자색(링크, 선택된 메뉴의 아이콘과 이름). 우리 브랜드 색은 무채색이다(2026-11-27 게이트 3).                                                                                                                                                                                                                                                                                                      |
| `text-fg-on-brand-solid`          | `--bui-color-fg-on-brand-solid`        | `--bui-color-palette-gray-50` → `oklch(0.985 0 0)`          | `--bui-color-palette-gray-900` → `oklch(0.205 0 0)`         | bg.brand-solid 위의 글자색.                                                                                                                                                                                                                                                                                                                                                                              |
| `text-fg-critical`                | `--bui-color-fg-critical`              | `--bui-color-palette-red-600` → `oklch(0.577 0.245 27.325)` | `--bui-color-palette-red-400` → `oklch(0.704 0.191 22.216)` | 오류와 위험을 알리는 글자색.                                                                                                                                                                                                                                                                                                                                                                             |
| `text-fg-on-critical-solid`       | `--bui-color-fg-on-critical-solid`     | `--bui-color-palette-white` → `oklch(1 0 0)`                | `--bui-color-palette-gray-950` → `oklch(0.145 0 0)`         | bg.critical-solid 위의 글자색. 다크에서는 바탕이 밝아져 어두운 글자로 바꾼다(대비 4.5 이상).                                                                                                                                                                                                                                                                                                             |
| `text-fg-informative`             | `--bui-color-fg-informative`           | `--bui-color-palette-blue-600` → `oklch(0.575 0.233 262)`   | `--bui-color-palette-blue-400` → `oklch(0.707 0.165 254)`   | 정보를 알리는 글자색.                                                                                                                                                                                                                                                                                                                                                                                    |
| `text-fg-on-informative-solid`    | `--bui-color-fg-on-informative-solid`  | `--bui-color-palette-white` → `oklch(1 0 0)`                | `--bui-color-palette-gray-950` → `oklch(0.145 0 0)`         | bg.informative-solid 위의 글자색. 다크에서는 바탕이 밝아져 어두운 글자로 바꾼다(대비 4.5 이상).                                                                                                                                                                                                                                                                                                          |
| `text-fg-positive`                | `--bui-color-fg-positive`              | `--bui-color-palette-green-700` → `oklch(0.543 0.194 142)`  | `--bui-color-palette-green-500` → `oklch(0.749 0.155 152)`  | 성공과 완료를 알리는 글자색.                                                                                                                                                                                                                                                                                                                                                                             |
| `text-fg-on-positive-solid`       | `--bui-color-fg-on-positive-solid`     | `--bui-color-palette-white` → `oklch(1 0 0)`                | `--bui-color-palette-gray-950` → `oklch(0.145 0 0)`         | bg.positive-solid 위의 글자색. 다크에서는 바탕이 밝아져 어두운 글자로 바꾼다(대비 4.5 이상).                                                                                                                                                                                                                                                                                                             |
| `text-fg-warning`                 | `--bui-color-fg-warning`               | `--bui-color-palette-yellow-500` → `oklch(0.769 0.188 85)`  | 라이트와 같음                                               | 주의를 알리는 글자색.                                                                                                                                                                                                                                                                                                                                                                                    |
| `text-fg-on-warning-solid`        | `--bui-color-fg-on-warning-solid`      | `--bui-color-palette-gray-950` → `oklch(0.145 0 0)`         | 라이트와 같음                                               | bg.warning-solid 위의 글자색. 노란 배경이라 어두운 글자다.                                                                                                                                                                                                                                                                                                                                               |
| `text-fg-on-overlay`              | `--bui-color-fg-on-overlay`            | `--bui-color-palette-white` → `oklch(1 0 0)`                | 라이트와 같음                                               | bg.overlay(딤) 위의 글자와 아이콘. 모드와 무관해 다크에서 다시 정하지 않는다. 당근에는 없는 이름이라 on-<배경> 꼴을 따라 더했다(2026-11-27 게이트 3).                                                                                                                                                                                                                                                    |
| `bg-bg-layer-basement`            | `--bui-color-bg-layer-basement`        | `--bui-color-palette-white` → `oklch(1 0 0)`                | `--bui-color-palette-gray-950` → `oklch(0.145 0 0)`         | 화면 맨 바닥(페이지 배경). 표면 세 층(basement, default, floating) 가운데 가장 아래다.                                                                                                                                                                                                                                                                                                                   |
| `bg-bg-layer-default`             | `--bui-color-bg-layer-default`         | `--bui-color-palette-white` → `oklch(1 0 0)`                | `--bui-color-palette-gray-900` → `oklch(0.205 0 0)`         | 바닥 위에 놓이는 기본 표면(카드).                                                                                                                                                                                                                                                                                                                                                                        |
| `bg-bg-layer-floating`            | `--bui-color-bg-layer-floating`        | `--bui-color-palette-white` → `oklch(1 0 0)`                | `--bui-color-palette-gray-900` → `oklch(0.205 0 0)`         | 다른 내용 위에 떠 있는 표면(팝오버, 메뉴). 지금 값은 bg.layer-default와 같다.                                                                                                                                                                                                                                                                                                                            |
| `bg-bg-neutral-muted`             | `--bui-color-bg-neutral-muted`         | `--bui-color-palette-gray-100` → `oklch(0.97 0 0)`          | `--bui-color-palette-gray-800` → `oklch(0.269 0 0)`         | 표면 위에서 영역을 나누는 옅은 배경(빈 상태, 미리보기 자리, 검색칸).                                                                                                                                                                                                                                                                                                                                     |
| `bg-bg-neutral-weak`              | `--bui-color-bg-neutral-weak`          | `--bui-color-palette-gray-100` → `oklch(0.97 0 0)`          | `--bui-color-palette-gray-800` → `oklch(0.269 0 0)`         | 옅은 채움(보조 버튼).                                                                                                                                                                                                                                                                                                                                                                                    |
| `bg-bg-neutral-weak-alpha`        | `--bui-color-bg-neutral-weak-alpha`    | `--bui-color-palette-gray-200` → `oklch(0.922 0 0)`         | `--bui-color-palette-white-alpha-15` → `oklch(1 0 0 / 15%)` | 입력칸 꼴 부품의 채움(꺼진 스위치의 트랙, 다크의 입력칸·선택·체크박스 바탕). 옛 shadcn 이름 input을 배경으로 쓰던 자리를 같은 값으로 옮겼다(2026-11-28 게이트 5 ③가). 이름은 당근 SEED의 bg.neutral-weak-alpha(옅은 반투명 회색 채움)를 따랐다. 당근은 두 모드 모두 반투명 회색이지만, 우리는 옛 값을 그대로 둬 라이트는 불투명 gray.200, 다크는 흰색 15%다. 쓰는 곳은 투명도 수식자를 붙여 쓰기도 한다. |
| `bg-bg-transparent`               | `--bui-color-bg-transparent`           | `--bui-color-palette-transparent` → `oklch(0 0 0 / 0%)`     | 라이트와 같음                                               | 칠하지 않은 배경. 입력칸처럼 브라우저가 기본으로 칠하는 요소의 라이트 바탕을 부품 토큰에 적을 때 쓴다. 당근 SEED의 bg.transparent와 같다.                                                                                                                                                                                                                                                                |
| `bg-bg-transparent-pressed`       | `--bui-color-bg-transparent-pressed`   | `--bui-color-palette-gray-100` → `oklch(0.97 0 0)`          | `--bui-color-palette-gray-800` → `oklch(0.269 0 0)`         | 평소 투명한 칸이 호버, 눌림, 키보드 선택, 선택됐을 때의 배경. 당근은 선택된 칸을 transparent-selected로 따로 두지만, 우리는 지금 두 경우가 같은 값이라 하나로 둔다(2026-11-27 게이트 3).                                                                                                                                                                                                                 |
| `bg-bg-brand-solid`               | `--bui-color-bg-brand-solid`           | `--bui-color-palette-gray-900` → `oklch(0.205 0 0)`         | `--bui-color-palette-gray-200` → `oklch(0.922 0 0)`         | 브랜드 채움(주 버튼). 화면에서 가장 중요한 액션에 쓴다.                                                                                                                                                                                                                                                                                                                                                  |
| `bg-bg-critical-solid`            | `--bui-color-bg-critical-solid`        | `--bui-color-palette-red-600` → `oklch(0.577 0.245 27.325)` | `--bui-color-palette-red-400` → `oklch(0.704 0.191 22.216)` | 위험 채움(삭제 버튼, 알림 점).                                                                                                                                                                                                                                                                                                                                                                           |
| `bg-bg-informative-solid`         | `--bui-color-bg-informative-solid`     | `--bui-color-palette-blue-600` → `oklch(0.575 0.233 262)`   | `--bui-color-palette-blue-400` → `oklch(0.707 0.165 254)`   | 정보 채움. 옅은 배경은 투명도 수식자를 붙여 쓴다.                                                                                                                                                                                                                                                                                                                                                        |
| `bg-bg-positive-solid`            | `--bui-color-bg-positive-solid`        | `--bui-color-palette-green-700` → `oklch(0.543 0.194 142)`  | `--bui-color-palette-green-500` → `oklch(0.749 0.155 152)`  | 성공 채움.                                                                                                                                                                                                                                                                                                                                                                                               |
| `bg-bg-warning-solid`             | `--bui-color-bg-warning-solid`         | `--bui-color-palette-yellow-500` → `oklch(0.769 0.188 85)`  | 라이트와 같음                                               | 주의 채움.                                                                                                                                                                                                                                                                                                                                                                                               |
| `bg-bg-overlay`                   | `--bui-color-bg-overlay`               | `--bui-color-palette-black` → `oklch(0 0 0)`                | 라이트와 같음                                               | 딤(scrim) 오버레이 전용. 모드와 무관해 다크에서 다시 정하지 않는다. 쓰는 곳은 투명도 수식자를 붙여 쓴다(docs/DECISIONS.md 2026-09-13).                                                                                                                                                                                                                                                                   |
| `border-stroke-neutral-weak`      | `--bui-color-stroke-neutral-weak`      | `--bui-color-palette-gray-200` → `oklch(0.922 0 0)`         | `--bui-color-palette-white-alpha-10` → `oklch(1 0 0 / 10%)` | 카드, 입력칸 같은 요소의 외곽선과 구분선.                                                                                                                                                                                                                                                                                                                                                                |
| `border-stroke-brand-solid`       | `--bui-color-stroke-brand-solid`       | `--bui-color-palette-gray-900` → `oklch(0.205 0 0)`         | `--bui-color-palette-gray-200` → `oklch(0.922 0 0)`         | 브랜드 선(강조 테두리, 끌어 놓을 때의 링).                                                                                                                                                                                                                                                                                                                                                               |
| `border-stroke-critical-solid`    | `--bui-color-stroke-critical-solid`    | `--bui-color-palette-red-600` → `oklch(0.577 0.245 27.325)` | `--bui-color-palette-red-400` → `oklch(0.704 0.191 22.216)` | 위험 선(잘못된 입력의 테두리와 링).                                                                                                                                                                                                                                                                                                                                                                      |
| `border-stroke-informative-solid` | `--bui-color-stroke-informative-solid` | `--bui-color-palette-blue-600` → `oklch(0.575 0.233 262)`   | `--bui-color-palette-blue-400` → `oklch(0.707 0.165 254)`   | 정보 선.                                                                                                                                                                                                                                                                                                                                                                                                 |
| `border-stroke-warning-solid`     | `--bui-color-stroke-warning-solid`     | `--bui-color-palette-yellow-500` → `oklch(0.769 0.188 85)`  | 라이트와 같음                                               | 주의 선.                                                                                                                                                                                                                                                                                                                                                                                                 |
| `border-stroke-focus-ring`        | `--bui-color-stroke-focus-ring`        | `--bui-color-palette-gray-400` → `oklch(0.708 0 0)`         | `--bui-color-palette-gray-500` → `oklch(0.556 0 0)`         | 키보드 초점 링.                                                                                                                                                                                                                                                                                                                                                                                          |

## 반경

모서리 반경 4단계. 부품은 rounded-<이름> 클래스로 쓴다. 원래는 기준 값 하나(--radius, 0.625rem)에서 calc()로 계산했다(sm = 기준 - 4px 등). DTCG 형식은 계산식을 적을 수 없어 브라우저 기본 글자 크기(16px)에서의 계산값을 고정 값으로 옮겼다(2026-11-24 사용자 결정). 기본 글자 크기를 바꾼 브라우저에서는 sm·md·xl이 예전과 조금 다르다(20px일 때 sm 8.5px에서 7.5px, md 10.5px에서 10px, xl 16.5px에서 17.5px). 기준 값 변수(--radius)는 없앴다.

원본: [`radius.tokens.json`](../packages/ui/tokens/radius.tokens.json)

| 클래스       | CSS 변수      | 값                | 설명 |
| ------------ | ------------- | ----------------- | ---- |
| `rounded-sm` | `--radius-sm` | `0.375rem` (6px)  |      |
| `rounded-md` | `--radius-md` | `0.5rem` (8px)    |      |
| `rounded-lg` | `--radius-lg` | `0.625rem` (10px) |      |
| `rounded-xl` | `--radius-xl` | `0.875rem` (14px) |      |

## 겹침 순서

겹침 순서 8단계. 부품은 숫자 대신 이름 붙은 클래스로 쓴다(숫자를 직접 쓰면 린트가 막는다). 값은 2026-09-13에 흩어져 있던 숫자 8종을 그대로 모은 것이다. scrim은 Sidebar 백드롭과 CommentComposer 펼친 시트가 함께 쓴다. 둘 다 모바일 전용 fixed 요소라 동시에 뜨면 DOM 순서로 위아래가 정해지는 잠재 충돌이 있다(docs/DECISIONS.md 2026-09-13).

원본: [`z-index.tokens.json`](../packages/ui/tokens/z-index.tokens.json)

| 클래스      | CSS 변수            | 값   | 설명                                                      |
| ----------- | ------------------- | ---- | --------------------------------------------------------- |
| `z-raised`  | `--z-index-raised`  | `10` | 카드/폼 내부 오버레이                                     |
| `z-hitbox`  | `--z-index-hitbox`  | `20` | 댓글 첨부 드롭 히트박스                                   |
| `z-panel`   | `--z-index-panel`   | `40` | RecentSearchPanel · CommentComposer 접힌 바               |
| `z-nav`     | `--z-index-nav`     | `50` | Navbar / BottomTabBar / FAB                               |
| `z-scrim`   | `--z-index-scrim`   | `55` | Sidebar 백드롭 · CommentComposer 펼친 시트 (같은 층 공유) |
| `z-drawer`  | `--z-index-drawer`  | `60` | Sidebar 패널                                              |
| `z-modal`   | `--z-index-modal`   | `70` | Dialog                                                    |
| `z-popover` | `--z-index-popover` | `80` | Dropdown / Select / Tooltip                               |

## 글자 크기 눈금

글자 크기 눈금 14단계(t1~t14). 당근 SEED 디자인 시스템의 글자 크기 값을 그대로 가져왔다(https://seed-design.io/foundations/typography 의 $font-size.t1~t14). Tailwind 기본 글자 크기 클래스는 그대로 두고, 이 눈금은 주로 역할 토큰(text)의 재료로 쓴다. 부품이 직접 쓰는 것은 역할 토큰에 묶지 않은 반응형 제목의 데스크톱 크기뿐이다. 글자 두께는 토큰을 두지 않는다(SEED의 medium 500, bold 700이 Tailwind 기본 클래스와 값이 같다). 줄 높이는 line-height의 같은 이름 토큰이 짝이다.

글자 크기 눈금(font-size)의 짝이 되는 줄 높이 14단계. 값 출처는 font-size와 같다(SEED의 $line-height.t1~t14). 같은 이름의 글자 크기 클래스를 쓰면 함께 적용된다.

원본: [`font-size.tokens.json`](../packages/ui/tokens/font-size.tokens.json), [`line-height.tokens.json`](../packages/ui/tokens/line-height.tokens.json)

| 클래스     | 글자 크기          | 줄 높이            | 설명                                      |
| ---------- | ------------------ | ------------------ | ----------------------------------------- |
| `text-t1`  | `0.6875rem` (11px) | `0.9375rem` (15px) |                                           |
| `text-t2`  | `0.75rem` (12px)   | `1rem` (16px)      |                                           |
| `text-t3`  | `0.8125rem` (13px) | `1.125rem` (18px)  |                                           |
| `text-t4`  | `0.875rem` (14px)  | `1.1875rem` (19px) |                                           |
| `text-t5`  | `1rem` (16px)      | `1.375rem` (22px)  |                                           |
| `text-t6`  | `1.125rem` (18px)  | `1.5rem` (24px)    |                                           |
| `text-t7`  | `1.25rem` (20px)   | `1.6875rem` (27px) |                                           |
| `text-t8`  | `1.375rem` (22px)  | `1.875rem` (30px)  |                                           |
| `text-t9`  | `1.5rem` (24px)    | `2rem` (32px)      |                                           |
| `text-t10` | `1.625rem` (26px)  | `2.1875rem` (35px) |                                           |
| `text-t11` | `1.75rem` (28px)   | `2.375rem` (38px)  | sm 이상 화면에서만 쓰기를 권장(SEED 문서) |
| `text-t12` | `2rem` (32px)      | `2.625rem` (42px)  | sm 이상 화면에서만 쓰기를 권장(SEED 문서) |
| `text-t13` | `2.5rem` (40px)    | `3.25rem` (52px)   | sm 이상 화면에서만 쓰기를 권장(SEED 문서) |
| `text-t14` | `3rem` (48px)      | `3.75rem` (60px)   | sm 이상 화면에서만 쓰기를 권장(SEED 문서) |

## 글자 역할

글자 역할 토큰 8종. 눈금(font-size, line-height)에서 실제 화면에 쓰는 값만 골라 이름을 붙였다. 클래스 하나가 글자 크기, 줄 높이, 두께(있는 경우)를 함께 정한다. 제목류는 두께까지 묶어 따로 두께 클래스를 겹쳐 쓰지 않게 했다(screen-title은 2026-09-16에 semibold로 통일). micro는 쓰는 곳마다 두께가 달라 묶지 않는다. card-title과 detail-title은 반응형이라 데스크톱 크기를 역할에 묶지 않고 쓰는 곳에서 눈금 클래스로 올린다. group-label과 display-title은 원래 쓰던 Tailwind 기본 클래스 조합과 계산값이 같다. 처음 4개와 뒤에 더한 것들의 승인 경위는 docs/plans/2026-09-16-typography-tokens-a11y-gate.md에 있다.

원본: [`text.tokens.json`](../packages/ui/tokens/text.tokens.json)

| 클래스                  | 글자 크기          | 줄 높이            | 두께      | 설명                                                   |
| ----------------------- | ------------------ | ------------------ | --------- | ------------------------------------------------------ |
| `text-screen-title`     | `1.25rem` (20px)   | `1.6875rem` (27px) | `600`     | 페이지 최상위 제목 (h1)                                |
| `text-section-title`    | `1.125rem` (18px)  | `1.5rem` (24px)    | `600`     | 섹션 제목 (h2), Dialog 제목                            |
| `text-subsection-title` | `0.875rem` (14px)  | `1.1875rem` (19px) | `600`     | 소제목, 보통 text-muted-foreground와 함께              |
| `text-micro`            | `0.6875rem` (11px) | `0.9375rem` (15px) | 묶지 않음 | 배지·단축키·카운트 같은 최소 라벨 (두께는 토큰에 없음) |
| `text-card-title`       | `0.875rem` (14px)  | `1.1875rem` (19px) | `700`     | 포스트 카드 제목 (md:text-t6과 조합해 반응형)          |
| `text-detail-title`     | `1.5rem` (24px)    | `2rem` (32px)      | `700`     | 상세 페이지 게시글 제목 (md:text-t11과 조합해 반응형)  |
| `text-group-label`      | `0.75rem` (12px)   | `1rem` (16px)      | `600`     | 목록 섹션 라벨 (폴더 그룹, 최근 검색 등)               |
| `text-display-title`    | `3.75rem` (60px)   | `3.75rem` (60px)   | `700`     | 대형 에러 페이지 타이틀 (404/403/500)                  |

## 시간

전환·애니메이션 시간. 부품은 숫자 대신 duration-<이름> 클래스로 쓴다(숫자나 대괄호 값을 쓰면 린트가 막는다). 눈금 이름은 당근(SEED)처럼 50ms를 한 단계로 센 번호이고(d3 = 150ms), 지금 화면에서 쓰는 단계만 둔다(2026-11-26 게이트 2). 시간 클래스 없이 transition만 붙인 곳은 Tailwind 기본 시간이 color-transition을 가리켜 같은 값을 쓴다. tw-animate-css의 animate-in·animate-out은 시간 클래스가 없으면 이 토큰이 아니라 자기 기본값(150ms)을 쓴다. CSS 전환이 끝나기를 기다리는 JS 타이머는 숫자를 따로 적지 않고 생성된 DURATION_MS를 읽는다.

원본: [`duration.tokens.json`](../packages/ui/tokens/duration.tokens.json)

| 클래스                      | CSS 변수                                 | 값                                   | 설명                                                                                                                                                                                                                                                                   |
| --------------------------- | ---------------------------------------- | ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `duration-d3`               | `--transition-duration-d3`               | `150ms`                              | 첨부 이미지 미리보기의 삭제 버튼                                                                                                                                                                                                                                       |
| `duration-d4`               | `--transition-duration-d4`               | `200ms`                              | 대화상자·확인 창과 그 딤의 열림·닫힘, 선택 상자 화살표, 맨 위로 버튼, 지연 표시와 뼈대가 나타날 때, 좁은 화면 메뉴, 댓글 강조가 나타날 때                                                                                                                              |
| `duration-d6`               | `--transition-duration-d6`               | `300ms`                              | 아래에서 올라오는 시트와 그 딤, 댓글 입력칸의 끌어 놓기 테두리, 카드 썸네일 확대. 알림 창을 닫은 뒤 목록에서 지우는 JS 타이머와 이미지 뷰어를 닫은 뒤 커서를 고치는 JS 타이머도 이 값을 읽는다(둘 다 닫힘 애니메이션 d4보다 길게 기다린다. 왜 이 값인지는 기록에 없다) |
| `duration-d12`              | `--transition-duration-d12`              | `600ms`                              | 댓글로 이동했을 때 강조가 흐려지는 시간. 강조를 떼는 JS 타이머도 이 값을 읽는다                                                                                                                                                                                        |
| `duration-color-transition` | `--transition-duration-color-transition` | `--transition-duration-d3` → `150ms` | 색·배경·투명도처럼 모양이 그대로인 짧은 전환. Tailwind 기본 시간(transition만 붙인 곳)이 이 토큰을 가리킨다. 당근의 같은 이름 역할과 같은 단계다                                                                                                                       |

## 가속 곡선

가속 곡선. 부품은 ease-<이름> 클래스로 쓴다(Tailwind 기본 이름 ease-in·ease-out·ease-in-out·ease-linear과 대괄호 값은 린트가 막는다). 이름은 당근(SEED)의 easing·enter를 따랐고 값은 지금 화면 값 그대로라 당근 값과 다르다(당근 easing은 0.35, 0, 0.35, 1). 곡선 클래스 없이 transition만 붙인 곳은 Tailwind 기본 곡선이 easing을 가리켜 같은 값을 쓴다. tw-animate-css의 animate-in·animate-out은 곡선 클래스가 없으면 이 토큰이 아니라 CSS 기본 ease를 쓴다.

원본: [`timing-function.tokens.json`](../packages/ui/tokens/timing-function.tokens.json)

| 클래스        | CSS 변수        | 값                               | 설명                                                                                                                   |
| ------------- | --------------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `ease-easing` | `--ease-easing` | `cubic-bezier(0.4, 0, 0.2, 1)`   | 천천히 시작해 천천히 멈춘다. Tailwind 기본 곡선이 이 토큰을 가리킨다(Tailwind ease-in-out과 같은 값). 선택 상자 화살표 |
| `ease-enter`  | `--ease-enter`  | `cubic-bezier(0, 0, 0.2, 1)`     | 빠르게 시작해 천천히 멈춘다(Tailwind ease-out과 같은 값). 뼈대가 나타날 때, 댓글 강조                                  |
| `ease-sheet`  | `--ease-sheet`  | `cubic-bezier(0.32, 0.72, 0, 1)` | 아래에서 올라오는 시트와 그 딤. vaul이 드로어와 딤에 함께 쓰는 값이다(고른 근거: docs/DECISIONS.md 2026-11-03)         |

## 그림자

그림자 4단계. 부품은 shadow-<이름> 클래스로 쓴다(Tailwind 기본 이름이나 대괄호 값을 쓰면 린트가 막는다. 그림자를 없애는 shadow-none은 그대로 쓴다). 이름은 당근(SEED)처럼 깊이 순서 번호이고(s1이 가장 얕다), 값은 지금 화면에서 쓰던 Tailwind 기본 그림자 네 단계(xs, sm, md, lg)를 그대로 옮겼다(2026-11-26 게이트 2). 한 그림자가 층 여러 개로 이루어질 수 있다. 색은 팔레트를 가리키지 않고 검정에 투명도를 붙여 숫자로 적는다(당근도 그림자 색을 값으로 적는다). 다크 모드 값은 따로 두지 않는다.

원본: [`shadow.tokens.json`](../packages/ui/tokens/shadow.tokens.json)

| 클래스      | CSS 변수      | 값                                                                           | 설명                                                                                                                                                                               |
| ----------- | ------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `shadow-s1` | `--shadow-s1` | `0px 1px 2px 0px oklch(0 0 0 / 5%)`                                          | 바탕에 붙은 조작 부품: 입력칸, 여러 줄 입력칸, 선택 상자 버튼, 체크박스, 스위치, 외곽선 버튼                                                                                       |
| `shadow-s2` | `--shadow-s2` | `0px 1px 3px 0px oklch(0 0 0 / 10%), 0px 1px 2px -1px oklch(0 0 0 / 10%)`    | 바탕에서 조금 뜬 면: 카드, 선택된 필터 칩, 게시글의 링크 미리보기, 첨부 이미지 미리보기의 삭제 버튼, 목록을 다시 불러올 때의 안내                                                  |
| `shadow-s3` | `--shadow-s3` | `0px 4px 6px -1px oklch(0 0 0 / 10%), 0px 2px 4px -2px oklch(0 0 0 / 10%)`   | 펼친 목록(드롭다운 하위 메뉴, 선택 상자 목록, 최근 검색어)과 마우스를 올린 카드(검색 필터, 내 댓글, 링크 미리보기)                                                                 |
| `shadow-s4` | `--shadow-s4` | `0px 10px 15px -3px oklch(0 0 0 / 10%), 0px 4px 6px -4px oklch(0 0 0 / 10%)` | 화면 위에 떠 있는 것: 대화상자, 확인 창, 드롭다운 메뉴, 알림, 맨 위로 버튼, 모바일 댓글 입력, 인증 화면의 카드, 스위치 손잡이. 피드 카드에 마우스를 올리거나 카드 메뉴를 열었을 때 |

## 역할 간격

역할 간격. 숫자로 고르는 간격은 Tailwind 눈금(--spacing의 배수)을 그대로 쓰고, 같은 뜻으로 여러 곳에 되풀이되는 간격에만 이름을 붙인다(2026-11-26 게이트 2). 이름은 당근(SEED)의 역할 간격(dimension.yaml의 spacing-x, spacing-y 묶음)에서 따 왔다. 부품은 gap 클래스 뒤에 이름을 붙여 쓴다.

원본: [`spacing.tokens.json`](../packages/ui/tokens/spacing.tokens.json)

| 클래스              | CSS 변수                  | 값             | 설명                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------- | ------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `gap-between-chips` | `--spacing-between-chips` | `0.5rem` (8px) | 칩 사이 간격. 칩이 줄을 바꿔 쌓일 때 위아래 간격도 같다. 쓰는 곳: 피드 카드의 카테고리 칩 줄과 태그 줄, 그 카드를 불러오는 동안 보이는 골격의 칩 자리, 피드 위 필터의 카테고리 칩 줄과 범위 칩 줄. 값은 옮기기 전에 쓰던 숫자 간격(눈금 2칸, 0.5rem)과 같다. 당근은 가로 간격(spacing-x)으로만 8px을 두지만 우리 칩 줄은 줄바꿈이 있어 가로세로를 함께 쓰고 이름에서 x를 뺐다. |

## 부품 토큰: button

Button(packages/ui/src/atoms/button.tsx)의 부품 토큰(라이트). 당근(SEED)의 부품 명세(action-button.yaml)처럼 변형(variant)·크기(size)마다 부위의 값을 적는다. 상태는 이름 꼬리(-hover, -with-icon)로 붙인다. 색은 의미 색(color)을 가리킨다. 처음에 남겨 둔 옛 이름 셋은 2026-11-28 게이트 5에서 옮겼다(보조 글자 둘은 fg.neutral, 다크 테두리는 stroke.neutral-weak, 다크 바탕은 같은 값의 bg.neutral-weak-alpha). 투명도는 DTCG에 별칭+투명도 꼴이 없어 $extensions의 baechan.ui.alpha로 적는다. 다크에서 달라지는 값은 button.dark.tokens.json에 있다. CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/button.recipe.gen.ts에 쓴다. 그 파일은 button.tsx만 가져다 쓴다(2026-11-28 게이트 4).

원본: [`components/button.tokens.json`](../packages/ui/tokens/components/button.tokens.json), [`components/button.dark.tokens.json`](../packages/ui/tokens/components/button.dark.tokens.json)

| 토큰                                   | 라이트                                                                         | 다크                                                                            | 설명                                                                                                                                   |
| -------------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `base.radius`                          | `--radius-md` → `0.5rem`                                                       | 라이트와 같음                                                                   |                                                                                                                                        |
| `base.font-size`                       | `0.875rem`                                                                     | 라이트와 같음                                                                   | Tailwind 기본 글자 크기 sm과 같은 값이다. 눈금 font-size.t4와 크기는 같지만 줄 높이가 달라(1.25rem 대 1.1875rem) 옮기면 화면이 바뀐다. |
| `base.line-height`                     | `1.25rem`                                                                      | 라이트와 같음                                                                   |                                                                                                                                        |
| `base.font-weight`                     | `500`                                                                          | 라이트와 같음                                                                   |                                                                                                                                        |
| `base.gap`                             | `0.5rem`                                                                       | 라이트와 같음                                                                   |                                                                                                                                        |
| `base.icon-size`                       | `1rem`                                                                         | 라이트와 같음                                                                   |                                                                                                                                        |
| `base.disabled-opacity`                | `0.5`                                                                          | 라이트와 같음                                                                   |                                                                                                                                        |
| `variant.default.background`           | `--bui-color-bg-brand-solid` → `oklch(0.205 0 0)`                              | `--bui-color-bg-brand-solid` → `oklch(0.922 0 0)`                               |                                                                                                                                        |
| `variant.default.background-hover`     | `color-mix(in oklab, var(--bui-color-bg-brand-solid) 90%, transparent)`        | `color-mix(in oklab, var(--bui-color-bg-brand-solid) 90%, transparent)`         |                                                                                                                                        |
| `variant.default.foreground`           | `--bui-color-fg-on-brand-solid` → `oklch(0.985 0 0)`                           | `--bui-color-fg-on-brand-solid` → `oklch(0.205 0 0)`                            |                                                                                                                                        |
| `variant.destructive.background`       | `--bui-color-bg-critical-solid` → `oklch(0.577 0.245 27.325)`                  | `color-mix(in oklab, var(--bui-color-bg-critical-solid) 60%, transparent)`      |                                                                                                                                        |
| `variant.destructive.background-hover` | `color-mix(in oklab, var(--bui-color-bg-critical-solid) 90%, transparent)`     | `color-mix(in oklab, var(--bui-color-bg-critical-solid) 60%, transparent)`      | 다크: 다크에서는 호버해도 배경이 그대로다(지금 화면 그대로 옮겼다).                                                                    |
| `variant.destructive.foreground`       | `--bui-color-fg-on-critical-solid` → `oklch(1 0 0)`                            | `--bui-color-fg-on-overlay` → `oklch(1 0 0)`                                    | 다크: 다크에서는 바탕이 60%만 칠해져 어둡다. 다 칠한 바탕의 어두운 글자(fg.on-critical-solid)는 읽히지 않아 흰 글자를 쓴다.            |
| `variant.destructive.focus-ring`       | `color-mix(in oklab, var(--bui-color-stroke-critical-solid) 20%, transparent)` | `color-mix(in oklab, var(--bui-color-stroke-critical-solid) 40%, transparent)`  |                                                                                                                                        |
| `variant.outline.background`           | `--bui-color-bg-layer-basement` → `oklch(1 0 0)`                               | `color-mix(in oklab, var(--bui-color-bg-neutral-weak-alpha) 30%, transparent)`  |                                                                                                                                        |
| `variant.outline.background-hover`     | `--bui-color-bg-transparent-pressed` → `oklch(0.97 0 0)`                       | `color-mix(in oklab, var(--bui-color-bg-neutral-weak-alpha) 50%, transparent)`  |                                                                                                                                        |
| `variant.outline.foreground-hover`     | `--bui-color-fg-neutral` → `oklch(0.145 0 0)`                                  | `--bui-color-fg-neutral` → `oklch(0.985 0 0)`                                   |                                                                                                                                        |
| `variant.outline.border-color`         | `--bui-color-stroke-neutral-weak` → `oklch(0.922 0 0)`                         | `--bui-color-stroke-neutral-weak` → `oklch(1 0 0 / 10%)`                        |                                                                                                                                        |
| `variant.outline.border-width`         | `1px`                                                                          | 라이트와 같음                                                                   |                                                                                                                                        |
| `variant.outline.shadow`               | `--shadow-s1` → `0px 1px 2px 0px oklch(0 0 0 / 5%)`                            | 라이트와 같음                                                                   |                                                                                                                                        |
| `variant.secondary.background`         | `--bui-color-bg-neutral-weak` → `oklch(0.97 0 0)`                              | `--bui-color-bg-neutral-weak` → `oklch(0.269 0 0)`                              |                                                                                                                                        |
| `variant.secondary.background-hover`   | `color-mix(in oklab, var(--bui-color-bg-neutral-weak) 80%, transparent)`       | `color-mix(in oklab, var(--bui-color-bg-neutral-weak) 80%, transparent)`        |                                                                                                                                        |
| `variant.secondary.foreground`         | `--bui-color-fg-neutral` → `oklch(0.145 0 0)`                                  | `--bui-color-fg-neutral` → `oklch(0.985 0 0)`                                   |                                                                                                                                        |
| `variant.ghost.background-hover`       | `--bui-color-bg-transparent-pressed` → `oklch(0.97 0 0)`                       | `color-mix(in oklab, var(--bui-color-bg-transparent-pressed) 50%, transparent)` |                                                                                                                                        |
| `variant.ghost.foreground-hover`       | `--bui-color-fg-neutral` → `oklch(0.145 0 0)`                                  | `--bui-color-fg-neutral` → `oklch(0.985 0 0)`                                   |                                                                                                                                        |
| `variant.link.foreground`              | `--bui-color-fg-brand` → `oklch(0.205 0 0)`                                    | `--bui-color-fg-brand` → `oklch(0.922 0 0)`                                     |                                                                                                                                        |
| `size.default.height`                  | `2.25rem`                                                                      | 라이트와 같음                                                                   |                                                                                                                                        |
| `size.default.padding-x`               | `1rem`                                                                         | 라이트와 같음                                                                   |                                                                                                                                        |
| `size.default.padding-x-with-icon`     | `0.75rem`                                                                      | 라이트와 같음                                                                   |                                                                                                                                        |
| `size.default.padding-y`               | `0.5rem`                                                                       | 라이트와 같음                                                                   |                                                                                                                                        |
| `size.sm.height`                       | `2rem`                                                                         | 라이트와 같음                                                                   |                                                                                                                                        |
| `size.sm.padding-x`                    | `0.75rem`                                                                      | 라이트와 같음                                                                   |                                                                                                                                        |
| `size.sm.padding-x-with-icon`          | `0.625rem`                                                                     | 라이트와 같음                                                                   |                                                                                                                                        |
| `size.sm.gap`                          | `0.375rem`                                                                     | 라이트와 같음                                                                   |                                                                                                                                        |
| `size.lg.height`                       | `2.5rem`                                                                       | 라이트와 같음                                                                   |                                                                                                                                        |
| `size.lg.padding-x`                    | `1.5rem`                                                                       | 라이트와 같음                                                                   |                                                                                                                                        |
| `size.lg.padding-x-with-icon`          | `1rem`                                                                         | 라이트와 같음                                                                   |                                                                                                                                        |
| `size.icon.square`                     | `2.25rem`                                                                      | 라이트와 같음                                                                   |                                                                                                                                        |
| `size.icon-sm.square`                  | `2rem`                                                                         | 라이트와 같음                                                                   |                                                                                                                                        |
| `size.icon-lg.square`                  | `2.5rem`                                                                       | 라이트와 같음                                                                   |                                                                                                                                        |

## 부품 토큰: input

Input(packages/ui/src/atoms/input.tsx)의 부품 토큰(라이트). 부위는 입력칸(root)과 지우기 버튼(clear-button)이다. 당근 SEED의 텍스트 입력 명세처럼 테두리는 stroke.neutral-weak, 안내 글자는 fg.placeholder를 가리킨다. 옛 shadcn 이름 input을 테두리로 쓰던 자리는 stroke.neutral-weak로 합쳤다(다크 흰색 15%에서 10%, 2026-11-28 게이트 5 ②). 배치, 글자 크기(모바일에서 16px로 두어 iOS가 화면을 키우지 않게 하는 입력칸 공통 규칙), 다른 부품과 함께 쓰는 키보드 초점·오류 표시는 부품 파일에 남긴다(Button과 같다, 2026-11-28 게이트 4). 상태는 이름 꼬리로 붙인다(생성 스크립트의 STATE_PREFIXES). CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/에 쓴다. 다크에서 달라지는 값은 같은 이름의 .dark.tokens.json에 있다.

원본: [`components/input.tokens.json`](../packages/ui/tokens/components/input.tokens.json), [`components/input.dark.tokens.json`](../packages/ui/tokens/components/input.dark.tokens.json)

| 토큰                                 | 라이트                                                 | 다크                                                                           | 설명                                        |
| ------------------------------------ | ------------------------------------------------------ | ------------------------------------------------------------------------------ | ------------------------------------------- |
| `root.base.background`               | `--bui-color-bg-transparent` → `oklch(0 0 0 / 0%)`     | `color-mix(in oklab, var(--bui-color-bg-neutral-weak-alpha) 30%, transparent)` | 다크: 다크에서는 입력칸 바탕을 옅게 칠한다. |
| `root.base.background-selection`     | `--bui-color-bg-brand-solid` → `oklch(0.205 0 0)`      | `--bui-color-bg-brand-solid` → `oklch(0.922 0 0)`                              |                                             |
| `root.base.foreground-selection`     | `--bui-color-fg-on-brand-solid` → `oklch(0.985 0 0)`   | `--bui-color-fg-on-brand-solid` → `oklch(0.205 0 0)`                           |                                             |
| `root.base.foreground-placeholder`   | `--bui-color-fg-placeholder` → `oklch(0.542 0 0)`      | `--bui-color-fg-placeholder` → `oklch(0.708 0 0)`                              |                                             |
| `root.base.foreground-file`          | `--bui-color-fg-neutral` → `oklch(0.145 0 0)`          | `--bui-color-fg-neutral` → `oklch(0.985 0 0)`                                  | 파일 고르기 입력칸의 버튼 글자.             |
| `root.base.border-color`             | `--bui-color-stroke-neutral-weak` → `oklch(0.922 0 0)` | `--bui-color-stroke-neutral-weak` → `oklch(1 0 0 / 10%)`                       |                                             |
| `root.base.border-width`             | `1px`                                                  | 라이트와 같음                                                                  |                                             |
| `root.base.radius`                   | `--radius-md` → `0.5rem`                               | 라이트와 같음                                                                  |                                             |
| `root.base.shadow`                   | `--shadow-s1` → `0px 1px 2px 0px oklch(0 0 0 / 5%)`    | 라이트와 같음                                                                  |                                             |
| `root.base.height`                   | `2.25rem`                                              | 라이트와 같음                                                                  |                                             |
| `root.base.padding-left`             | `0.75rem`                                              | 라이트와 같음                                                                  |                                             |
| `root.base.padding-right`            | `2rem`                                                 | 라이트와 같음                                                                  | 지우기 버튼 자리까지 비운다.                |
| `root.base.padding-y`                | `0.25rem`                                              | 라이트와 같음                                                                  |                                             |
| `root.base.disabled-opacity`         | `0.5`                                                  | 라이트와 같음                                                                  |                                             |
| `clear-button.base.foreground`       | `--bui-color-fg-neutral-muted` → `oklch(0.542 0 0)`    | `--bui-color-fg-neutral-muted` → `oklch(0.708 0 0)`                            |                                             |
| `clear-button.base.foreground-hover` | `--bui-color-fg-neutral` → `oklch(0.145 0 0)`          | `--bui-color-fg-neutral` → `oklch(0.985 0 0)`                                  |                                             |

## 부품 토큰: textarea

Textarea(packages/ui/src/atoms/textarea.tsx)의 부품 토큰(라이트). 입력칸(input)과 같은 테두리·바탕·안내 글자를 쓰고, 높이 대신 최소 높이를 둔다. 배치, 글자 크기(모바일에서 16px로 두어 iOS가 화면을 키우지 않게 하는 입력칸 공통 규칙), 다른 부품과 함께 쓰는 키보드 초점·오류 표시는 부품 파일에 남긴다(Button과 같다, 2026-11-28 게이트 4). 상태는 이름 꼬리로 붙인다(생성 스크립트의 STATE_PREFIXES). CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/에 쓴다. 다크에서 달라지는 값은 같은 이름의 .dark.tokens.json에 있다.

원본: [`components/textarea.tokens.json`](../packages/ui/tokens/components/textarea.tokens.json), [`components/textarea.dark.tokens.json`](../packages/ui/tokens/components/textarea.dark.tokens.json)

| 토큰                          | 라이트                                                 | 다크                                                                           | 설명 |
| ----------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------ | ---- |
| `base.background`             | `--bui-color-bg-transparent` → `oklch(0 0 0 / 0%)`     | `color-mix(in oklab, var(--bui-color-bg-neutral-weak-alpha) 30%, transparent)` |      |
| `base.foreground-placeholder` | `--bui-color-fg-placeholder` → `oklch(0.542 0 0)`      | `--bui-color-fg-placeholder` → `oklch(0.708 0 0)`                              |      |
| `base.border-color`           | `--bui-color-stroke-neutral-weak` → `oklch(0.922 0 0)` | `--bui-color-stroke-neutral-weak` → `oklch(1 0 0 / 10%)`                       |      |
| `base.border-width`           | `1px`                                                  | 라이트와 같음                                                                  |      |
| `base.radius`                 | `--radius-md` → `0.5rem`                               | 라이트와 같음                                                                  |      |
| `base.shadow`                 | `--shadow-s1` → `0px 1px 2px 0px oklch(0 0 0 / 5%)`    | 라이트와 같음                                                                  |      |
| `base.min-height`             | `4rem`                                                 | 라이트와 같음                                                                  |      |
| `base.padding-x`              | `0.75rem`                                              | 라이트와 같음                                                                  |      |
| `base.padding-y`              | `0.5rem`                                               | 라이트와 같음                                                                  |      |
| `base.disabled-opacity`       | `0.5`                                                  | 라이트와 같음                                                                  |      |

## 부품 토큰: select

Select(packages/ui/src/atoms/select.tsx)의 부품 토큰(라이트). 부위는 트리거(trigger), 목록(content), 묶음 이름(label), 항목(item), 구분선(separator)이다. 트리거는 입력칸과 같은 테두리·바탕을 쓴다. 키보드로 고른 항목의 글자는 옛 shadcn 이름 accent-foreground에서 fg.neutral로 합쳤다(라이트 gray.900에서 gray.950, 2026-11-28 게이트 5 ①). 구분선은 배경 칠에서 1px 위 테두리로 바꿨다(화면 그대로, 게이트 5 ③마). 당근 SEED select-box.yaml도 테두리를 stroke.neutral-weak로 둔다. 배치와 키보드 초점·오류 표시, Radix 속성으로 거는 흐림은 부품 파일에 남긴다. 상태는 이름 꼬리로 붙인다(생성 스크립트의 STATE_PREFIXES). CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/에 쓴다. 다크에서 달라지는 값은 같은 이름의 .dark.tokens.json에 있다.

원본: [`components/select.tokens.json`](../packages/ui/tokens/components/select.tokens.json), [`components/select.dark.tokens.json`](../packages/ui/tokens/components/select.dark.tokens.json)

| 토큰                               | 라이트                                                                                     | 다크                                                                           | 설명                                    |
| ---------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ | --------------------------------------- |
| `trigger.base.background`          | `--bui-color-bg-transparent` → `oklch(0 0 0 / 0%)`                                         | `color-mix(in oklab, var(--bui-color-bg-neutral-weak-alpha) 30%, transparent)` |                                         |
| `trigger.base.background-hover`    | `--bui-color-bg-transparent` → `oklch(0 0 0 / 0%)`                                         | `color-mix(in oklab, var(--bui-color-bg-neutral-weak-alpha) 50%, transparent)` | 라이트에서는 호버해도 칠하지 않는다.    |
| `trigger.base.foreground-no-value` | `--bui-color-fg-placeholder` → `oklch(0.542 0 0)`                                          | `--bui-color-fg-placeholder` → `oklch(0.708 0 0)`                              | 값을 고르지 않았을 때 보이는 안내 글자. |
| `trigger.base.icon-color`          | `--bui-color-fg-neutral-muted` → `oklch(0.542 0 0)`                                        | `--bui-color-fg-neutral-muted` → `oklch(0.708 0 0)`                            |                                         |
| `trigger.base.border-color`        | `--bui-color-stroke-neutral-weak` → `oklch(0.922 0 0)`                                     | `--bui-color-stroke-neutral-weak` → `oklch(1 0 0 / 10%)`                       |                                         |
| `trigger.base.border-width`        | `1px`                                                                                      | 라이트와 같음                                                                  |                                         |
| `trigger.base.radius`              | `--radius-md` → `0.5rem`                                                                   | 라이트와 같음                                                                  |                                         |
| `trigger.base.shadow`              | `--shadow-s1` → `0px 1px 2px 0px oklch(0 0 0 / 5%)`                                        | 라이트와 같음                                                                  |                                         |
| `trigger.base.padding-x`           | `0.75rem`                                                                                  | 라이트와 같음                                                                  |                                         |
| `trigger.base.padding-y`           | `0.5rem`                                                                                   | 라이트와 같음                                                                  |                                         |
| `trigger.base.gap`                 | `0.5rem`                                                                                   | 라이트와 같음                                                                  |                                         |
| `trigger.base.font-size`           | `0.875rem`                                                                                 | 라이트와 같음                                                                  |                                         |
| `trigger.base.line-height`         | `1.25rem`                                                                                  | 라이트와 같음                                                                  |                                         |
| `trigger.base.disabled-opacity`    | `0.5`                                                                                      | 라이트와 같음                                                                  |                                         |
| `trigger.size.default.height`      | `2.25rem`                                                                                  | 라이트와 같음                                                                  |                                         |
| `trigger.size.sm.height`           | `2rem`                                                                                     | 라이트와 같음                                                                  |                                         |
| `content.base.background`          | `--bui-color-bg-layer-floating` → `oklch(1 0 0)`                                           | `--bui-color-bg-layer-floating` → `oklch(0.205 0 0)`                           |                                         |
| `content.base.foreground`          | `--bui-color-fg-neutral` → `oklch(0.145 0 0)`                                              | `--bui-color-fg-neutral` → `oklch(0.985 0 0)`                                  |                                         |
| `content.base.border-color`        | `--bui-color-stroke-neutral-weak` → `oklch(0.922 0 0)`                                     | `--bui-color-stroke-neutral-weak` → `oklch(1 0 0 / 10%)`                       |                                         |
| `content.base.border-width`        | `1px`                                                                                      | 라이트와 같음                                                                  |                                         |
| `content.base.radius`              | `--radius-md` → `0.5rem`                                                                   | 라이트와 같음                                                                  |                                         |
| `content.base.shadow`              | `--shadow-s3` → `0px 4px 6px -1px oklch(0 0 0 / 10%), 0px 2px 4px -2px oklch(0 0 0 / 10%)` | 라이트와 같음                                                                  |                                         |
| `label.base.foreground`            | `--bui-color-fg-neutral-muted` → `oklch(0.542 0 0)`                                        | `--bui-color-fg-neutral-muted` → `oklch(0.708 0 0)`                            |                                         |
| `label.base.padding-x`             | `0.5rem`                                                                                   | 라이트와 같음                                                                  |                                         |
| `label.base.padding-y`             | `0.375rem`                                                                                 | 라이트와 같음                                                                  |                                         |
| `label.base.font-size`             | `0.75rem`                                                                                  | 라이트와 같음                                                                  |                                         |
| `label.base.line-height`           | `1rem`                                                                                     | 라이트와 같음                                                                  |                                         |
| `item.base.background-focus`       | `--bui-color-bg-transparent-pressed` → `oklch(0.97 0 0)`                                   | `--bui-color-bg-transparent-pressed` → `oklch(0.269 0 0)`                      |                                         |
| `item.base.foreground-focus`       | `--bui-color-fg-neutral` → `oklch(0.145 0 0)`                                              | `--bui-color-fg-neutral` → `oklch(0.985 0 0)`                                  |                                         |
| `item.base.icon-color`             | `--bui-color-fg-neutral-muted` → `oklch(0.542 0 0)`                                        | `--bui-color-fg-neutral-muted` → `oklch(0.708 0 0)`                            |                                         |
| `item.base.radius`                 | `--radius-sm` → `0.375rem`                                                                 | 라이트와 같음                                                                  |                                         |
| `item.base.gap`                    | `0.5rem`                                                                                   | 라이트와 같음                                                                  |                                         |
| `item.base.padding-y`              | `0.375rem`                                                                                 | 라이트와 같음                                                                  |                                         |
| `item.base.padding-left`           | `0.5rem`                                                                                   | 라이트와 같음                                                                  |                                         |
| `item.base.padding-right`          | `2rem`                                                                                     | 라이트와 같음                                                                  | 고른 항목의 체크 표시 자리까지 비운다.  |
| `item.base.font-size`              | `0.875rem`                                                                                 | 라이트와 같음                                                                  |                                         |
| `item.base.line-height`            | `1.25rem`                                                                                  | 라이트와 같음                                                                  |                                         |
| `separator.base.border-color`      | `--bui-color-stroke-neutral-weak` → `oklch(0.922 0 0)`                                     | `--bui-color-stroke-neutral-weak` → `oklch(1 0 0 / 10%)`                       |                                         |
| `separator.base.border-top-width`  | `1px`                                                                                      | 라이트와 같음                                                                  |                                         |

## 부품 토큰: checkbox

Checkbox(packages/ui/src/atoms/checkbox.tsx)의 부품 토큰(라이트). 꺼졌을 때는 입력칸과 같은 테두리·바탕, 켜졌거나 일부만 골랐을 때(indeterminate)는 브랜드 채움이다. 당근 SEED checkbox.yaml에는 상자 색이 없어 Button의 기본 변형과 같은 짝(bg.brand-solid, fg.on-brand-solid)을 썼다. 키보드 초점·오류 표시는 부품 파일에 남긴다. 상태는 이름 꼬리로 붙인다(생성 스크립트의 STATE_PREFIXES). CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/에 쓴다. 다크에서 달라지는 값은 같은 이름의 .dark.tokens.json에 있다.

원본: [`components/checkbox.tokens.json`](../packages/ui/tokens/components/checkbox.tokens.json), [`components/checkbox.dark.tokens.json`](../packages/ui/tokens/components/checkbox.dark.tokens.json)

| 토큰                              | 라이트                                                 | 다크                                                                           | 설명                                                          |
| --------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| `base.background`                 | `--bui-color-bg-transparent` → `oklch(0 0 0 / 0%)`     | `color-mix(in oklab, var(--bui-color-bg-neutral-weak-alpha) 30%, transparent)` |                                                               |
| `base.background-checked`         | `--bui-color-bg-brand-solid` → `oklch(0.205 0 0)`      | `--bui-color-bg-brand-solid` → `oklch(0.922 0 0)`                              | 다크: 다크의 꺼짐 바탕보다 앞서도록 다크에도 한 번 더 적는다. |
| `base.background-indeterminate`   | `--bui-color-bg-brand-solid` → `oklch(0.205 0 0)`      | `--bui-color-bg-brand-solid` → `oklch(0.922 0 0)`                              | 다크: 다크의 꺼짐 바탕보다 앞서도록 다크에도 한 번 더 적는다. |
| `base.foreground-checked`         | `--bui-color-fg-on-brand-solid` → `oklch(0.985 0 0)`   | `--bui-color-fg-on-brand-solid` → `oklch(0.205 0 0)`                           |                                                               |
| `base.foreground-indeterminate`   | `--bui-color-fg-on-brand-solid` → `oklch(0.985 0 0)`   | `--bui-color-fg-on-brand-solid` → `oklch(0.205 0 0)`                           |                                                               |
| `base.border-color`               | `--bui-color-stroke-neutral-weak` → `oklch(0.922 0 0)` | `--bui-color-stroke-neutral-weak` → `oklch(1 0 0 / 10%)`                       |                                                               |
| `base.border-color-checked`       | `--bui-color-stroke-brand-solid` → `oklch(0.205 0 0)`  | `--bui-color-stroke-brand-solid` → `oklch(0.922 0 0)`                          |                                                               |
| `base.border-color-indeterminate` | `--bui-color-stroke-brand-solid` → `oklch(0.205 0 0)`  | `--bui-color-stroke-brand-solid` → `oklch(0.922 0 0)`                          |                                                               |
| `base.border-width`               | `1px`                                                  | 라이트와 같음                                                                  |                                                               |
| `base.radius`                     | `4px`                                                  | 라이트와 같음                                                                  |                                                               |
| `base.shadow`                     | `--shadow-s1` → `0px 1px 2px 0px oklch(0 0 0 / 5%)`    | 라이트와 같음                                                                  |                                                               |
| `base.square`                     | `1rem`                                                 | 라이트와 같음                                                                  |                                                               |
| `base.disabled-opacity`           | `0.5`                                                  | 라이트와 같음                                                                  |                                                               |

## 부품 토큰: switch

Switch(packages/ui/src/atoms/switch.tsx)의 부품 토큰(라이트). 부위는 트랙(root)과 손잡이(thumb)다. 꺼진 트랙은 옛 shadcn 이름 input을 같은 값의 bg.neutral-weak-alpha로 옮겼다(2026-11-28 게이트 5 ③가). 당근 SEED switch.yaml에는 트랙·손잡이 색이 없다. 둥근 모양, 손잡이의 움직임, 키보드 초점 표시는 부품 파일에 남긴다. 상태는 이름 꼬리로 붙인다(생성 스크립트의 STATE_PREFIXES). CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/에 쓴다. 다크에서 달라지는 값은 같은 이름의 .dark.tokens.json에 있다.

원본: [`components/switch.tokens.json`](../packages/ui/tokens/components/switch.tokens.json)

| 토큰                             | 라이트                                                                                       | 다크                                                       | 설명 |
| -------------------------------- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | ---- |
| `root.base.background-checked`   | `--bui-color-bg-brand-solid` → `oklch(0.205 0 0)`                                            | `--bui-color-bg-brand-solid` → `oklch(0.922 0 0)`          |      |
| `root.base.background-unchecked` | `--bui-color-bg-neutral-weak-alpha` → `oklch(0.922 0 0)`                                     | `--bui-color-bg-neutral-weak-alpha` → `oklch(1 0 0 / 15%)` |      |
| `root.base.height`               | `1.25rem`                                                                                    | 라이트와 같음                                              |      |
| `root.base.width`                | `2.25rem`                                                                                    | 라이트와 같음                                              |      |
| `root.base.shadow`               | `--shadow-s1` → `0px 1px 2px 0px oklch(0 0 0 / 5%)`                                          | 라이트와 같음                                              |      |
| `root.base.disabled-opacity`     | `0.5`                                                                                        | 라이트와 같음                                              |      |
| `thumb.base.background`          | `--bui-color-bg-layer-basement` → `oklch(1 0 0)`                                             | `--bui-color-bg-layer-basement` → `oklch(0.145 0 0)`       |      |
| `thumb.base.square`              | `1rem`                                                                                       | 라이트와 같음                                              |      |
| `thumb.base.shadow`              | `--shadow-s4` → `0px 10px 15px -3px oklch(0 0 0 / 10%), 0px 4px 6px -4px oklch(0 0 0 / 10%)` | 라이트와 같음                                              |      |

## 부품 토큰: label

Label(packages/ui/src/atoms/label.tsx)의 부품 토큰. 글자 크기·줄 높이·두께와 아이콘과의 간격을 둔다. 색은 쓰는 곳의 글자색을 따른다. 짝 입력칸(peer)·묶음(group)이 꺼졌을 때의 흐림은 부품 파일에 남긴다. CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/에 쓴다.

원본: [`components/label.tokens.json`](../packages/ui/tokens/components/label.tokens.json)

| 토큰               | 라이트     | 다크          | 설명               |
| ------------------ | ---------- | ------------- | ------------------ |
| `base.font-size`   | `0.875rem` | 라이트와 같음 |                    |
| `base.line-height` | `1`        | 라이트와 같음 | 글자 크기의 1배다. |
| `base.font-weight` | `500`      | 라이트와 같음 |                    |
| `base.gap`         | `0.5rem`   | 라이트와 같음 |                    |

## 부품 토큰: form-field

FormField(packages/ui/src/elements/form/FormField.tsx)의 부품 토큰. 부위는 라벨·입력칸·안내 글을 세로로 쌓는 틀(root)과 입력칸 아래 안내 글(message)이다. 당근 SEED의 field 명세는 안내 글을 fg.neutral-subtle, 오류 글을 fg.critical로 둔다. 우리는 오류 글이 같은 이름이고, 안내 글은 지금 화면의 색인 fg.neutral-muted를 가리킨다(우리 의미 색에는 neutral-subtle이 없다). 당근은 안내 글과 오류 글을 부위 둘로 두지만 우리는 한 줄에 둘 중 하나만 그려서 부위 하나에 종류(default, success, error)로 나눴다. 성공 글(success)은 당근 명세에 없는 우리 종류다. error는 쓰는 쪽이 고르는 값이 아니라 검증 오류가 있을 때 부품이 고른다. 라벨은 Label, 필수 표시는 RequiredMark의 부품 토큰이 맡는다. CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/에 쓴다.

원본: [`components/form-field.tokens.json`](../packages/ui/tokens/components/form-field.tokens.json)

| 토큰                                 | 라이트                                                  | 다크                                                    | 설명                                                                 |
| ------------------------------------ | ------------------------------------------------------- | ------------------------------------------------------- | -------------------------------------------------------------------- |
| `root.base.gap`                      | `0.5rem`                                                | 라이트와 같음                                           | 라벨, 입력칸, 안내 글 사이.                                          |
| `message.base.font-size`             | `0.875rem`                                              | 라이트와 같음                                           |                                                                      |
| `message.base.line-height`           | `1.25rem`                                               | 라이트와 같음                                           |                                                                      |
| `message.base.font-weight`           | `500`                                                   | 라이트와 같음                                           |                                                                      |
| `message.base.min-height`            | `1.25rem`                                               | 라이트와 같음                                           | 한 줄 높이. 글이 없어도 자리를 잡아 둘 때 아래 요소가 밀리지 않는다. |
| `message.base.padding-left`          | `0.125rem`                                              | 라이트와 같음                                           | 입력칸 테두리 바로 아래에서 글이 딱 붙어 시작하지 않게 2px 띄운다.   |
| `message.variant.default.foreground` | `--bui-color-fg-neutral-muted` → `oklch(0.542 0 0)`     | `--bui-color-fg-neutral-muted` → `oklch(0.708 0 0)`     |                                                                      |
| `message.variant.success.foreground` | `--bui-color-fg-positive` → `oklch(0.543 0.194 142)`    | `--bui-color-fg-positive` → `oklch(0.749 0.155 152)`    |                                                                      |
| `message.variant.error.foreground`   | `--bui-color-fg-critical` → `oklch(0.577 0.245 27.325)` | `--bui-color-fg-critical` → `oklch(0.704 0.191 22.216)` |                                                                      |

## 부품 토큰: character-count

CharacterCount(packages/ui/src/elements/CharacterCount.tsx)의 부품 토큰. 글자 크기·줄 높이와, 상한 안(default)과 상한을 넘었을 때(over)의 글자색을 둔다. 당근 SEED는 글자 수를 field 명세의 부위로 두고 넘으면 fg.critical로 바꾼다. 우리도 넘었을 때는 같은 이름을 가리키되 부품 파일이 따로 있어 묶음을 나눴다. 상한 안의 색은 당근이 지금 글자 수(fg.neutral)와 상한(fg.neutral-subtle)을 부위 둘로 나누는 것과 달리 지금 화면대로 한 색(fg.neutral-muted)이다. over는 쓰는 쪽이 고르는 값이 아니라 지금 길이가 상한을 넘으면 부품이 고른다. 숫자 폭 맞춤과 줄바꿈 막기는 부품 파일에 남긴다. CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/에 쓴다.

원본: [`components/character-count.tokens.json`](../packages/ui/tokens/components/character-count.tokens.json)

| 토큰                         | 라이트                                                  | 다크                                                    | 설명 |
| ---------------------------- | ------------------------------------------------------- | ------------------------------------------------------- | ---- |
| `base.font-size`             | `0.75rem`                                               | 라이트와 같음                                           |      |
| `base.line-height`           | `1rem`                                                  | 라이트와 같음                                           |      |
| `variant.default.foreground` | `--bui-color-fg-neutral-muted` → `oklch(0.542 0 0)`     | `--bui-color-fg-neutral-muted` → `oklch(0.708 0 0)`     |      |
| `variant.over.foreground`    | `--bui-color-fg-critical` → `oklch(0.577 0.245 27.325)` | `--bui-color-fg-critical` → `oklch(0.704 0.191 22.216)` |      |

## 부품 토큰: required-mark

RequiredMark(packages/ui/src/atoms/required-mark.tsx)의 부품 토큰. 라벨 옆 필수 표시(별표)의 글자색과 라벨 글자와의 간격을 둔다. 당근 SEED는 필수 표시를 field 명세의 부위로 두고 fg.critical로 칠한다. 우리도 같은 색을 가리키되 부품 파일이 따로 있어 묶음을 나눴다. CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/에 쓴다.

원본: [`components/required-mark.tokens.json`](../packages/ui/tokens/components/required-mark.tokens.json)

| 토큰               | 라이트                                                  | 다크                                                    | 설명                                                            |
| ------------------ | ------------------------------------------------------- | ------------------------------------------------------- | --------------------------------------------------------------- |
| `base.foreground`  | `--bui-color-fg-critical` → `oklch(0.577 0.245 27.325)` | `--bui-color-fg-critical` → `oklch(0.704 0.191 22.216)` |                                                                 |
| `base.margin-left` | `0.25rem`                                               | 라이트와 같음                                           | 라벨 글자와의 간격 4px. Label의 간격에 기대지 않고 직접 띄운다. |

## 부품 토큰: dialog

Dialog(packages/ui/src/atoms/dialog.tsx)의 부품 토큰. 부위는 뒤 덮개(overlay), 창 본체(content), 닫기 버튼(close), 제목(title), 설명(description)이다. 창 바탕은 옛 페이지 바닥 이름에서 떠 있는 층 bg.layer-floating으로 옮겼다(다크만 gray.950에서 gray.900, 2026-11-28 게이트 5 ④). 당근 SEED의 dialog 명세도 덮개를 bg.overlay, 본체를 bg.layer-floating, 제목을 fg.neutral, 설명을 fg.neutral-muted로 둔다. 당근과 다른 점: 당근은 테두리 없이 모서리 반경만 두고, 우리는 1px 테두리가 있다. 테두리 색은 따로 적지 않아 토큰 CSS의 기본 테두리색(stroke.neutral-weak)이 된다. 제목 색도 적지 않아 본문 글자색을 물려받는다. 화면 폭으로 갈리는 모서리 반경, 자리와 폭, 겹침 순서, 나타나고 사라지는 움직임과 시간, 닫기 버튼의 키보드 초점 링은 부품 파일에 남긴다. 덮개의 투명도는 쓰는 쪽이 덮어쓴다(모바일 시트는 32%). CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/에 쓴다.

원본: [`components/dialog.tokens.json`](../packages/ui/tokens/components/dialog.tokens.json)

| 토큰                           | 라이트                                                                                       | 다크                                                 | 설명                                                                                                   |
| ------------------------------ | -------------------------------------------------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `overlay.base.background`      | `color-mix(in oklab, var(--bui-color-bg-overlay) 80%, transparent)`                          | 라이트와 같음                                        | 창 뒤를 덮는 검정 80%.                                                                                 |
| `content.base.background`      | `--bui-color-bg-layer-floating` → `oklch(1 0 0)`                                             | `--bui-color-bg-layer-floating` → `oklch(0.205 0 0)` |                                                                                                        |
| `content.base.border-width`    | `1px`                                                                                        | 라이트와 같음                                        |                                                                                                        |
| `content.base.shadow`          | `--shadow-s4` → `0px 10px 15px -3px oklch(0 0 0 / 10%), 0px 4px 6px -4px oklch(0 0 0 / 10%)` | 라이트와 같음                                        |                                                                                                        |
| `content.base.padding`         | `1.5rem`                                                                                     | 라이트와 같음                                        |                                                                                                        |
| `content.base.gap`             | `1rem`                                                                                       | 라이트와 같음                                        |                                                                                                        |
| `close.base.radius`            | `--radius-sm` → `0.375rem`                                                                   | 라이트와 같음                                        |                                                                                                        |
| `close.base.opacity`           | `0.7`                                                                                        | 라이트와 같음                                        | 평소에는 흐리게 두고 호버하면 또렷해진다.                                                              |
| `close.base.opacity-hover`     | `1`                                                                                          | 라이트와 같음                                        |                                                                                                        |
| `title.base.font-size`         | `--text-section-title` → `1.125rem`                                                          | 라이트와 같음                                        | 글자 역할 section-title을 가리킨다. 레시피에서는 역할 클래스 하나가 되어 줄 높이와 두께도 함께 정한다. |
| `description.base.foreground`  | `--bui-color-fg-neutral-muted` → `oklch(0.542 0 0)`                                          | `--bui-color-fg-neutral-muted` → `oklch(0.708 0 0)`  |                                                                                                        |
| `description.base.font-size`   | `0.875rem`                                                                                   | 라이트와 같음                                        |                                                                                                        |
| `description.base.line-height` | `1.25rem`                                                                                    | 라이트와 같음                                        |                                                                                                        |

## 부품 토큰: alert-dialog

AlertDialog(packages/ui/src/atoms/alert-dialog.tsx)의 부품 토큰. 응답을 받아야 하는 확인 창이다. 부위와 값은 Dialog와 같다: 뒤 덮개(overlay), 창 본체(content), 닫기 버튼(close), 제목(title), 설명(description). 레시피는 같은 이름의 부품 파일만 읽게 되어 있어 파일을 따로 둔다. 당근 SEED도 dialog와 alert-dialog 명세가 따로다. 창 바탕은 떠 있는 층 bg.layer-floating이다(다크만 gray.950에서 gray.900, 2026-11-28 게이트 5 ④). 당근의 확인 창 명세는 설명 글자를 본문 글자 fg.neutral로 둔다. 우리는 부품 기본값이 fg.neutral-muted이고, 앱의 확인 창(GlobalAlertDialogs)이 쓰는 쪽에서 본문 글자로 덮어쓴다. 테두리 색은 따로 적지 않아 토큰 CSS의 기본 테두리색(stroke.neutral-weak)이 된다. 화면 폭으로 갈리는 모서리 반경, 자리와 폭, 겹침 순서, 움직임과 시간, 닫기 버튼의 키보드 초점 링은 부품 파일에 남긴다. CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/에 쓴다.

원본: [`components/alert-dialog.tokens.json`](../packages/ui/tokens/components/alert-dialog.tokens.json)

| 토큰                           | 라이트                                                                                       | 다크                                                 | 설명                                                                                                   |
| ------------------------------ | -------------------------------------------------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `overlay.base.background`      | `color-mix(in oklab, var(--bui-color-bg-overlay) 80%, transparent)`                          | 라이트와 같음                                        | 창 뒤를 덮는 검정 80%.                                                                                 |
| `content.base.background`      | `--bui-color-bg-layer-floating` → `oklch(1 0 0)`                                             | `--bui-color-bg-layer-floating` → `oklch(0.205 0 0)` |                                                                                                        |
| `content.base.border-width`    | `1px`                                                                                        | 라이트와 같음                                        |                                                                                                        |
| `content.base.shadow`          | `--shadow-s4` → `0px 10px 15px -3px oklch(0 0 0 / 10%), 0px 4px 6px -4px oklch(0 0 0 / 10%)` | 라이트와 같음                                        |                                                                                                        |
| `content.base.padding`         | `1.5rem`                                                                                     | 라이트와 같음                                        |                                                                                                        |
| `content.base.gap`             | `1rem`                                                                                       | 라이트와 같음                                        |                                                                                                        |
| `close.base.radius`            | `--radius-sm` → `0.375rem`                                                                   | 라이트와 같음                                        |                                                                                                        |
| `close.base.opacity`           | `0.7`                                                                                        | 라이트와 같음                                        | 평소에는 흐리게 두고 호버하면 또렷해진다.                                                              |
| `close.base.opacity-hover`     | `1`                                                                                          | 라이트와 같음                                        |                                                                                                        |
| `title.base.font-size`         | `--text-section-title` → `1.125rem`                                                          | 라이트와 같음                                        | 글자 역할 section-title을 가리킨다. 레시피에서는 역할 클래스 하나가 되어 줄 높이와 두께도 함께 정한다. |
| `description.base.foreground`  | `--bui-color-fg-neutral-muted` → `oklch(0.542 0 0)`                                          | `--bui-color-fg-neutral-muted` → `oklch(0.708 0 0)`  |                                                                                                        |
| `description.base.font-size`   | `0.875rem`                                                                                   | 라이트와 같음                                        |                                                                                                        |
| `description.base.line-height` | `1.25rem`                                                                                    | 라이트와 같음                                        |                                                                                                        |

## 부품 토큰: dropdown-menu

DropdownMenu(packages/ui/src/atoms/dropdown-menu.tsx)의 부품 토큰(라이트). 부위는 목록(content), 항목(item), 체크·라디오 항목(indicator-item), 하위 메뉴를 여는 항목(sub-trigger), 묶음 이름(label), 구분선(separator), 단축키 글자(shortcut)다. 목록의 종류는 뿌리 목록(root)과 하위 목록(sub)이고 그림자만 다르다. 항목의 종류는 보통(default)과 위험(destructive)이다. 키보드나 포인터로 고른 항목의 글자는 옛 보조 글자 이름에서 fg.neutral로 합쳤다(라이트 gray.900에서 gray.950, 2026-11-28 게이트 5 ①). 구분선은 배경 칠에서 1px 위 테두리로 바꿨다(화면 그대로, 게이트 5 ③마). 당근 SEED의 menu 명세도 목록을 bg.layer-floating과 그림자 s3으로 두고, menu-item 명세는 눌린 항목 바탕을 bg.transparent-pressed, 글자를 fg.neutral(위험 항목은 fg.critical)로 둔다. 당근과 다른 점: 당근은 묶음 이름을 fg.neutral-subtle, 구분선을 stroke.neutral-muted로 두는데 우리 의미 색에는 둘이 없어 묶음 이름은 색을 적지 않고(본문 글자) 구분선은 stroke.neutral-weak다. 위험 항목의 고른 바탕(위험 채움의 10%, 다크 20%)은 당근 명세에 없는 우리 값이다. 배치, 아이콘 크기 고정, 최소 폭, 겹침 순서, 움직임, Radix 속성으로 거는 꺼짐 흐림은 부품 파일에 남긴다. 상태는 이름 꼬리로 붙인다(생성 스크립트의 STATE_PREFIXES). CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/에 쓴다. 다크에서 달라지는 값은 같은 이름의 .dark.tokens.json에 있다.

원본: [`components/dropdown-menu.tokens.json`](../packages/ui/tokens/components/dropdown-menu.tokens.json), [`components/dropdown-menu.dark.tokens.json`](../packages/ui/tokens/components/dropdown-menu.dark.tokens.json)

| 토큰                                         | 라이트                                                                                       | 다크                                                                       | 설명                                                       |
| -------------------------------------------- | -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `content.base.background`                    | `--bui-color-bg-layer-floating` → `oklch(1 0 0)`                                             | `--bui-color-bg-layer-floating` → `oklch(0.205 0 0)`                       |                                                            |
| `content.base.foreground`                    | `--bui-color-fg-neutral` → `oklch(0.145 0 0)`                                                | `--bui-color-fg-neutral` → `oklch(0.985 0 0)`                              |                                                            |
| `content.base.border-color`                  | `--bui-color-stroke-neutral-weak` → `oklch(0.922 0 0)`                                       | `--bui-color-stroke-neutral-weak` → `oklch(1 0 0 / 10%)`                   |                                                            |
| `content.base.border-width`                  | `1px`                                                                                        | 라이트와 같음                                                              |                                                            |
| `content.base.radius`                        | `--radius-md` → `0.5rem`                                                                     | 라이트와 같음                                                              |                                                            |
| `content.base.padding`                       | `0.25rem`                                                                                    | 라이트와 같음                                                              |                                                            |
| `content.variant.root.shadow`                | `--shadow-s3` → `0px 4px 6px -1px oklch(0 0 0 / 10%), 0px 2px 4px -2px oklch(0 0 0 / 10%)`   | 라이트와 같음                                                              |                                                            |
| `content.variant.sub.shadow`                 | `--shadow-s4` → `0px 10px 15px -3px oklch(0 0 0 / 10%), 0px 4px 6px -4px oklch(0 0 0 / 10%)` | 라이트와 같음                                                              |                                                            |
| `item.base.icon-color`                       | `--bui-color-fg-neutral-muted` → `oklch(0.542 0 0)`                                          | `--bui-color-fg-neutral-muted` → `oklch(0.708 0 0)`                        |                                                            |
| `item.base.radius`                           | `--radius-sm` → `0.375rem`                                                                   | 라이트와 같음                                                              |                                                            |
| `item.base.gap`                              | `0.5rem`                                                                                     | 라이트와 같음                                                              |                                                            |
| `item.base.padding-x`                        | `0.5rem`                                                                                     | 라이트와 같음                                                              |                                                            |
| `item.base.padding-y`                        | `0.375rem`                                                                                   | 라이트와 같음                                                              |                                                            |
| `item.base.padding-left-inset`               | `2rem`                                                                                       | 라이트와 같음                                                              | 왼쪽을 비운 항목(inset)의 왼쪽 여백.                       |
| `item.base.font-size`                        | `0.875rem`                                                                                   | 라이트와 같음                                                              |                                                            |
| `item.base.line-height`                      | `1.25rem`                                                                                    | 라이트와 같음                                                              |                                                            |
| `item.variant.default.background-focus`      | `--bui-color-bg-transparent-pressed` → `oklch(0.97 0 0)`                                     | `--bui-color-bg-transparent-pressed` → `oklch(0.269 0 0)`                  |                                                            |
| `item.variant.default.foreground-focus`      | `--bui-color-fg-neutral` → `oklch(0.145 0 0)`                                                | `--bui-color-fg-neutral` → `oklch(0.985 0 0)`                              |                                                            |
| `item.variant.destructive.foreground`        | `--bui-color-fg-critical` → `oklch(0.577 0.245 27.325)`                                      | `--bui-color-fg-critical` → `oklch(0.704 0.191 22.216)`                    |                                                            |
| `item.variant.destructive.background-focus`  | `color-mix(in oklab, var(--bui-color-bg-critical-solid) 10%, transparent)`                   | `color-mix(in oklab, var(--bui-color-bg-critical-solid) 20%, transparent)` |                                                            |
| `item.variant.destructive.foreground-focus`  | `--bui-color-fg-critical` → `oklch(0.577 0.245 27.325)`                                      | `--bui-color-fg-critical` → `oklch(0.704 0.191 22.216)`                    |                                                            |
| `item.variant.destructive.icon-color-forced` | `--bui-color-fg-critical` → `oklch(0.577 0.245 27.325)`                                      | `--bui-color-fg-critical` → `oklch(0.704 0.191 22.216)`                    | 바로 아래 아이콘은 자기 글자색이 있어도 위험색으로 칠한다. |
| `indicator-item.base.background-focus`       | `--bui-color-bg-transparent-pressed` → `oklch(0.97 0 0)`                                     | `--bui-color-bg-transparent-pressed` → `oklch(0.269 0 0)`                  |                                                            |
| `indicator-item.base.foreground-focus`       | `--bui-color-fg-neutral` → `oklch(0.145 0 0)`                                                | `--bui-color-fg-neutral` → `oklch(0.985 0 0)`                              |                                                            |
| `indicator-item.base.radius`                 | `--radius-sm` → `0.375rem`                                                                   | 라이트와 같음                                                              |                                                            |
| `indicator-item.base.gap`                    | `0.5rem`                                                                                     | 라이트와 같음                                                              |                                                            |
| `indicator-item.base.padding-y`              | `0.375rem`                                                                                   | 라이트와 같음                                                              |                                                            |
| `indicator-item.base.padding-right`          | `0.5rem`                                                                                     | 라이트와 같음                                                              |                                                            |
| `indicator-item.base.padding-left`           | `2rem`                                                                                       | 라이트와 같음                                                              | 체크·라디오 표시 자리까지 비운다.                          |
| `indicator-item.base.font-size`              | `0.875rem`                                                                                   | 라이트와 같음                                                              |                                                            |
| `indicator-item.base.line-height`            | `1.25rem`                                                                                    | 라이트와 같음                                                              |                                                            |
| `sub-trigger.base.background-focus`          | `--bui-color-bg-transparent-pressed` → `oklch(0.97 0 0)`                                     | `--bui-color-bg-transparent-pressed` → `oklch(0.269 0 0)`                  |                                                            |
| `sub-trigger.base.foreground-focus`          | `--bui-color-fg-neutral` → `oklch(0.145 0 0)`                                                | `--bui-color-fg-neutral` → `oklch(0.985 0 0)`                              |                                                            |
| `sub-trigger.base.background-open`           | `--bui-color-bg-transparent-pressed` → `oklch(0.97 0 0)`                                     | `--bui-color-bg-transparent-pressed` → `oklch(0.269 0 0)`                  | 하위 메뉴가 열려 있는 동안의 바탕.                         |
| `sub-trigger.base.foreground-open`           | `--bui-color-fg-neutral` → `oklch(0.145 0 0)`                                                | `--bui-color-fg-neutral` → `oklch(0.985 0 0)`                              |                                                            |
| `sub-trigger.base.icon-color`                | `--bui-color-fg-neutral-muted` → `oklch(0.542 0 0)`                                          | `--bui-color-fg-neutral-muted` → `oklch(0.708 0 0)`                        |                                                            |
| `sub-trigger.base.radius`                    | `--radius-sm` → `0.375rem`                                                                   | 라이트와 같음                                                              |                                                            |
| `sub-trigger.base.gap`                       | `0.5rem`                                                                                     | 라이트와 같음                                                              |                                                            |
| `sub-trigger.base.padding-x`                 | `0.5rem`                                                                                     | 라이트와 같음                                                              |                                                            |
| `sub-trigger.base.padding-y`                 | `0.375rem`                                                                                   | 라이트와 같음                                                              |                                                            |
| `sub-trigger.base.padding-left-inset`        | `2rem`                                                                                       | 라이트와 같음                                                              |                                                            |
| `sub-trigger.base.font-size`                 | `0.875rem`                                                                                   | 라이트와 같음                                                              |                                                            |
| `sub-trigger.base.line-height`               | `1.25rem`                                                                                    | 라이트와 같음                                                              |                                                            |
| `label.base.padding-x`                       | `0.5rem`                                                                                     | 라이트와 같음                                                              |                                                            |
| `label.base.padding-y`                       | `0.375rem`                                                                                   | 라이트와 같음                                                              |                                                            |
| `label.base.padding-left-inset`              | `2rem`                                                                                       | 라이트와 같음                                                              |                                                            |
| `label.base.font-size`                       | `0.875rem`                                                                                   | 라이트와 같음                                                              |                                                            |
| `label.base.line-height`                     | `1.25rem`                                                                                    | 라이트와 같음                                                              |                                                            |
| `label.base.font-weight`                     | `500`                                                                                        | 라이트와 같음                                                              |                                                            |
| `separator.base.border-color`                | `--bui-color-stroke-neutral-weak` → `oklch(0.922 0 0)`                                       | `--bui-color-stroke-neutral-weak` → `oklch(1 0 0 / 10%)`                   |                                                            |
| `separator.base.border-top-width`            | `1px`                                                                                        | 라이트와 같음                                                              |                                                            |
| `shortcut.base.foreground`                   | `--bui-color-fg-neutral-muted` → `oklch(0.542 0 0)`                                          | `--bui-color-fg-neutral-muted` → `oklch(0.708 0 0)`                        |                                                            |
| `shortcut.base.font-size`                    | `0.75rem`                                                                                    | 라이트와 같음                                                              |                                                            |
| `shortcut.base.line-height`                  | `1rem`                                                                                       | 라이트와 같음                                                              |                                                            |

## 부품 토큰: tooltip

Tooltip(packages/ui/src/atoms/tooltip.tsx)의 부품 토큰. 부위는 말풍선 하나다. 바탕은 브랜드 채움 bg.brand-solid, 글자는 그 위 글자 fg.on-brand-solid다(옛 primary 이름과 같은 값). 당근 SEED에는 툴팁 명세가 없고 가까운 help-bubble 명세는 바탕을 bg.neutral-solid, 글자를 fg.on-neutral-solid로 둔다. 우리 의미 색에는 그 둘이 없고 브랜드 색이 무채색이라 브랜드 채움을 쓴다. 글자 크기는 화면 폭으로 갈려(좁은 화면 0.75rem, 넓은 화면 1rem) 부품 파일에 남긴다. 겹침 순서와 움직임도 부품 파일에 남긴다. CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/에 쓴다.

원본: [`components/tooltip.tokens.json`](../packages/ui/tokens/components/tooltip.tokens.json)

| 토큰              | 라이트                                               | 다크                                                 | 설명 |
| ----------------- | ---------------------------------------------------- | ---------------------------------------------------- | ---- |
| `base.background` | `--bui-color-bg-brand-solid` → `oklch(0.205 0 0)`    | `--bui-color-bg-brand-solid` → `oklch(0.922 0 0)`    |      |
| `base.foreground` | `--bui-color-fg-on-brand-solid` → `oklch(0.985 0 0)` | `--bui-color-fg-on-brand-solid` → `oklch(0.205 0 0)` |      |
| `base.radius`     | `--radius-md` → `0.5rem`                             | 라이트와 같음                                        |      |
| `base.padding-x`  | `0.75rem`                                            | 라이트와 같음                                        |      |
| `base.padding-y`  | `0.375rem`                                           | 라이트와 같음                                        |      |

## 부품 토큰: kbd

Kbd(packages/ui/src/atoms/kbd.tsx)의 부품 토큰. 단축키를 보여 주는 작은 칸이고 부위는 하나다. 바탕은 옅은 영역 bg.neutral-muted, 글자는 보조 글자 fg.neutral-muted다. 당근 SEED와 토스 TDS에는 이 부품의 명세가 없다. 배치, 아이콘 크기 고정, 글꼴, 툴팁 안에 놓였을 때의 덧칠(조상 선택자로 건다)은 부품 파일에 남긴다. CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/에 쓴다.

원본: [`components/kbd.tokens.json`](../packages/ui/tokens/components/kbd.tokens.json)

| 토큰               | 라이트                                              | 다크                                                | 설명 |
| ------------------ | --------------------------------------------------- | --------------------------------------------------- | ---- |
| `base.background`  | `--bui-color-bg-neutral-muted` → `oklch(0.97 0 0)`  | `--bui-color-bg-neutral-muted` → `oklch(0.269 0 0)` |      |
| `base.foreground`  | `--bui-color-fg-neutral-muted` → `oklch(0.542 0 0)` | `--bui-color-fg-neutral-muted` → `oklch(0.708 0 0)` |      |
| `base.height`      | `1.25rem`                                           | 라이트와 같음                                       |      |
| `base.min-width`   | `1.25rem`                                           | 라이트와 같음                                       |      |
| `base.gap`         | `0.25rem`                                           | 라이트와 같음                                       |      |
| `base.radius`      | `--radius-sm` → `0.375rem`                          | 라이트와 같음                                       |      |
| `base.padding-x`   | `0.25rem`                                           | 라이트와 같음                                       |      |
| `base.font-size`   | `0.75rem`                                           | 라이트와 같음                                       |      |
| `base.line-height` | `1rem`                                              | 라이트와 같음                                       |      |
| `base.font-weight` | `500`                                               | 라이트와 같음                                       |      |

## 부품 토큰: badge

Badge(packages/ui/src/atoms/badge.tsx)의 부품 토큰. 누를 수 없는 작은 라벨이고 부위는 하나다. 당근 SEED의 badge 명세는 모양(weak, solid, outline)과 뜻(neutral, brand, informative, positive, warning, critical)을 따로 고르고, 브랜드 채움은 bg.brand-solid 위 fg.on-brand-solid, 위험 채움은 bg.critical-solid 위 fg.on-critical-solid, 중립 옅은 채움은 bg.neutral-weak 위 fg.neutral-muted다. 우리는 종류 축 하나(default, secondary, destructive, outline)에 지금 화면의 색을 옮겼다. default와 destructive는 당근의 브랜드·위험 채움과 같은 이름이다. secondary는 바탕이 당근의 중립 옅은 채움과 같고 글자는 본문 글자 fg.neutral이다(2026-11-28 게이트 5 ①에서 보조 글자 이름을 본문 글자로 합쳤다). 토스 TDS의 Badge 문서는 속성만 적고 색 변수를 열지 않는다. 알약 모양, 투명 테두리, 아이콘 크기, 키보드 초점·오류 링은 부품 파일에 남긴다. CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/에 쓴다.

원본: [`components/badge.tokens.json`](../packages/ui/tokens/components/badge.tokens.json), [`components/badge.dark.tokens.json`](../packages/ui/tokens/components/badge.dark.tokens.json)

| 토큰                             | 라이트                                                                         | 다크                                                                           | 설명                                                                                                                        |
| -------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `base.border-width`              | `1px`                                                                          | 라이트와 같음                                                                  | 채운 종류는 테두리 색이 투명이라 보이지 않는다. outline과 높이를 맞추려고 모든 종류에 둔다.                                 |
| `base.padding-x`                 | `0.5rem`                                                                       | 라이트와 같음                                                                  |                                                                                                                             |
| `base.padding-y`                 | `0.125rem`                                                                     | 라이트와 같음                                                                  |                                                                                                                             |
| `base.gap`                       | `0.25rem`                                                                      | 라이트와 같음                                                                  | 아이콘과 글자 사이.                                                                                                         |
| `base.font-size`                 | `0.75rem`                                                                      | 라이트와 같음                                                                  |                                                                                                                             |
| `base.line-height`               | `1rem`                                                                         | 라이트와 같음                                                                  |                                                                                                                             |
| `base.font-weight`               | `500`                                                                          | 라이트와 같음                                                                  |                                                                                                                             |
| `variant.default.background`     | `--bui-color-bg-brand-solid` → `oklch(0.205 0 0)`                              | `--bui-color-bg-brand-solid` → `oklch(0.922 0 0)`                              |                                                                                                                             |
| `variant.default.foreground`     | `--bui-color-fg-on-brand-solid` → `oklch(0.985 0 0)`                           | `--bui-color-fg-on-brand-solid` → `oklch(0.205 0 0)`                           |                                                                                                                             |
| `variant.secondary.background`   | `--bui-color-bg-neutral-weak` → `oklch(0.97 0 0)`                              | `--bui-color-bg-neutral-weak` → `oklch(0.269 0 0)`                             |                                                                                                                             |
| `variant.secondary.foreground`   | `--bui-color-fg-neutral` → `oklch(0.145 0 0)`                                  | `--bui-color-fg-neutral` → `oklch(0.985 0 0)`                                  | 게이트 5 ① 전에는 보조 글자 이름이었다. 라이트에서 gray.900이 gray.950이 된다.                                              |
| `variant.destructive.background` | `--bui-color-bg-critical-solid` → `oklch(0.577 0.245 27.325)`                  | `color-mix(in oklab, var(--bui-color-bg-critical-solid) 60%, transparent)`     |                                                                                                                             |
| `variant.destructive.foreground` | `--bui-color-fg-on-critical-solid` → `oklch(1 0 0)`                            | `--bui-color-fg-on-overlay` → `oklch(1 0 0)`                                   | 다크: 다크에서는 바탕이 60%만 칠해져 어둡다. 다 칠한 바탕의 어두운 글자(fg.on-critical-solid)는 읽히지 않아 흰 글자를 쓴다. |
| `variant.destructive.focus-ring` | `color-mix(in oklab, var(--bui-color-stroke-critical-solid) 20%, transparent)` | `color-mix(in oklab, var(--bui-color-stroke-critical-solid) 40%, transparent)` |                                                                                                                             |
| `variant.outline.foreground`     | `--bui-color-fg-neutral` → `oklch(0.145 0 0)`                                  | `--bui-color-fg-neutral` → `oklch(0.985 0 0)`                                  | 테두리 색은 따로 정하지 않아 전역 기본 테두리 색을 쓴다.                                                                    |

## 부품 토큰: featured-icon

FeaturedIcon(packages/ui/src/atoms/featured-icon.tsx)의 부품 토큰. 안내 화면 맨 위에 두는 옅은 원 안의 아이콘이고 부위는 하나다. 종류(info, success, warning, destructive)마다 바탕은 그 뜻의 채움 색을 옅게(10%, 경고만 15%) 깔고 아이콘은 그 뜻의 글자색으로 칠한다. 경고만 15%인 이유는 기록에 없어 옮기기 전 값을 그대로 둔다. 당근 SEED의 부품 명세 목록과 토스 TDS 문서에는 이 부품에 해당하는 것이 없다. 우리 의미 색에는 당근의 옅은 상태 바탕(critical-weak 같은 이름)이 없어 채움 색에 투명도를 붙였다. 원 모양, 가운데 정렬, 아이콘 크기는 부품 파일에 남긴다. CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/에 쓴다.

원본: [`components/featured-icon.tokens.json`](../packages/ui/tokens/components/featured-icon.tokens.json)

| 토큰                             | 라이트                                                                        | 다크                                                                          | 설명 |
| -------------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ---- |
| `base.height`                    | `2.75rem`                                                                     | 라이트와 같음                                                                 |      |
| `base.width`                     | `2.75rem`                                                                     | 라이트와 같음                                                                 |      |
| `variant.info.background`        | `color-mix(in oklab, var(--bui-color-bg-informative-solid) 10%, transparent)` | `color-mix(in oklab, var(--bui-color-bg-informative-solid) 10%, transparent)` |      |
| `variant.info.foreground`        | `--bui-color-fg-informative` → `oklch(0.575 0.233 262)`                       | `--bui-color-fg-informative` → `oklch(0.707 0.165 254)`                       |      |
| `variant.success.background`     | `color-mix(in oklab, var(--bui-color-bg-positive-solid) 10%, transparent)`    | `color-mix(in oklab, var(--bui-color-bg-positive-solid) 10%, transparent)`    |      |
| `variant.success.foreground`     | `--bui-color-fg-positive` → `oklch(0.543 0.194 142)`                          | `--bui-color-fg-positive` → `oklch(0.749 0.155 152)`                          |      |
| `variant.warning.background`     | `color-mix(in oklab, var(--bui-color-bg-warning-solid) 15%, transparent)`     | 라이트와 같음                                                                 |      |
| `variant.warning.foreground`     | `--bui-color-fg-warning` → `oklch(0.769 0.188 85)`                            | 라이트와 같음                                                                 |      |
| `variant.destructive.background` | `color-mix(in oklab, var(--bui-color-bg-critical-solid) 10%, transparent)`    | `color-mix(in oklab, var(--bui-color-bg-critical-solid) 10%, transparent)`    |      |
| `variant.destructive.foreground` | `--bui-color-fg-critical` → `oklch(0.577 0.245 27.325)`                       | `--bui-color-fg-critical` → `oklch(0.704 0.191 22.216)`                       |      |

## 부품 토큰: form-alert

FormAlert(packages/ui/src/elements/FormAlert.tsx)의 부품 토큰. 폼 제출이 특정 입력칸과 무관하게 실패했을 때 제출 버튼 위에 남기는 안내 상자다. 부위는 상자(root)와 앞 아이콘(icon)이다. 당근 SEED에서 가까운 것은 callout 명세이고, 위험 톤은 바탕 bg.critical-weak에 글자·아이콘을 fg.critical-contrast로 둔다. 우리 의미 색에는 그 두 이름이 없어, 바탕은 위험 채움 색을 옅게(8%) 깔고 테두리는 위험 선을 옅게(35%) 두르고 아이콘만 위험 글자색으로 칠한다. 글자는 본문 글자다. 옅은 빨간 바탕 위 빨간 글자는 대비가 4.5:1에 못 미쳤다(docs/DECISIONS.md 2026-10-03). 토스 TDS 문서에서는 이 부품에 해당하는 것을 찾지 못했다. 가로 배치, 아이콘 위 여백은 부품 파일에 남긴다. CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/에 쓴다.

원본: [`components/form-alert.tokens.json`](../packages/ui/tokens/components/form-alert.tokens.json)

| 토큰                     | 라이트                                                                         | 다크                                                                           | 설명              |
| ------------------------ | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ | ----------------- |
| `root.base.gap`          | `0.625rem`                                                                     | 라이트와 같음                                                                  | 아이콘과 글 사이. |
| `root.base.radius`       | `--radius-md` → `0.5rem`                                                       | 라이트와 같음                                                                  |                   |
| `root.base.border-width` | `1px`                                                                          | 라이트와 같음                                                                  |                   |
| `root.base.border-color` | `color-mix(in oklab, var(--bui-color-stroke-critical-solid) 35%, transparent)` | `color-mix(in oklab, var(--bui-color-stroke-critical-solid) 35%, transparent)` |                   |
| `root.base.background`   | `color-mix(in oklab, var(--bui-color-bg-critical-solid) 8%, transparent)`      | `color-mix(in oklab, var(--bui-color-bg-critical-solid) 8%, transparent)`      |                   |
| `root.base.padding-x`    | `0.75rem`                                                                      | 라이트와 같음                                                                  |                   |
| `root.base.padding-y`    | `0.625rem`                                                                     | 라이트와 같음                                                                  |                   |
| `root.base.font-size`    | `0.875rem`                                                                     | 라이트와 같음                                                                  |                   |
| `root.base.line-height`  | `1.25rem`                                                                      | 라이트와 같음                                                                  |                   |
| `root.base.font-weight`  | `500`                                                                          | 라이트와 같음                                                                  |                   |
| `root.base.foreground`   | `--bui-color-fg-neutral` → `oklch(0.145 0 0)`                                  | `--bui-color-fg-neutral` → `oklch(0.985 0 0)`                                  |                   |
| `icon.base.foreground`   | `--bui-color-fg-critical` → `oklch(0.577 0.245 27.325)`                        | `--bui-color-fg-critical` → `oklch(0.704 0.191 22.216)`                        |                   |
| `icon.base.square`       | `1rem`                                                                         | 라이트와 같음                                                                  |                   |

## 부품 토큰: skeleton

Skeleton(packages/ui/src/atoms/skeleton.tsx)의 부품 토큰. 내용을 불러오는 동안 자리를 잡아 두는 회색 칸이고 부위는 하나다. 당근 SEED의 skeleton 명세는 칸 색을 팔레트 gray-200으로, 모서리를 종류(0, 8, 16, full)로 고르게 하고 빛이 지나가는 움직임(shimmer)을 따로 둔다. 우리는 칸 색이 옅은 영역 bg.neutral-muted이고 모서리는 하나(radius.md)이며, 쓰는 쪽이 원형 같은 다른 모서리를 덧씌운다. 움직임은 빛이 지나가는 대신 깜빡임이고 부품 파일에 남긴다. 토스 TDS의 Skeleton 문서는 속성만 적고 색 변수를 열지 않는다. CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/에 쓴다.

원본: [`components/skeleton.tokens.json`](../packages/ui/tokens/components/skeleton.tokens.json)

| 토큰              | 라이트                                             | 다크                                                | 설명 |
| ----------------- | -------------------------------------------------- | --------------------------------------------------- | ---- |
| `base.background` | `--bui-color-bg-neutral-muted` → `oklch(0.97 0 0)` | `--bui-color-bg-neutral-muted` → `oklch(0.269 0 0)` |      |
| `base.radius`     | `--radius-md` → `0.5rem`                           | 라이트와 같음                                       |      |

## 부품 토큰: spinner

Spinner(packages/ui/src/atoms/spinner.tsx)의 부품 토큰. 돌아가는 로딩 아이콘이고 부위는 하나다. 당근 SEED의 progress-circle 명세는 크기 둘(24, 40)과 색 톤(neutral, brand, staticWhite)을 두고 바탕 원과 도는 호의 색을 따로 정한다. 토스 TDS의 Loader 문서는 속성(size, type)만 적는다. 우리는 아이콘 하나를 돌리고 색을 정하지 않아 놓인 자리의 글자색을 따른다. 그래서 토큰은 기본 크기 하나다. 다른 크기와 색은 쓰는 쪽이 덧씌운다. 도는 움직임은 부품 파일에 남긴다. CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/에 쓴다.

원본: [`components/spinner.tokens.json`](../packages/ui/tokens/components/spinner.tokens.json)

| 토큰          | 라이트 | 다크          | 설명 |
| ------------- | ------ | ------------- | ---- |
| `base.square` | `1rem` | 라이트와 같음 |      |

## 부품 토큰: empty-state

EmptyState(packages/ui/src/elements/EmptyState.tsx)의 부품 토큰. 목록이나 검색 결과가 비었을 때 보이는 가운데 정렬 안내 글이고 부위는 하나다. 글자는 보조 글자 fg.neutral-muted다. 당근 SEED의 부품 명세 목록에는 빈 화면 안내에 해당하는 것이 없다. 토스 TDS의 Result 문서는 그림·제목·설명·버튼을 받는 속성만 적는다. 가운데 정렬은 부품 파일에 남기고, 바탕·테두리는 쓰는 쪽이 덧씌운다. CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/에 쓴다.

원본: [`components/empty-state.tokens.json`](../packages/ui/tokens/components/empty-state.tokens.json)

| 토큰              | 라이트                                              | 다크                                                | 설명 |
| ----------------- | --------------------------------------------------- | --------------------------------------------------- | ---- |
| `base.foreground` | `--bui-color-fg-neutral-muted` → `oklch(0.542 0 0)` | `--bui-color-fg-neutral-muted` → `oklch(0.708 0 0)` |      |
| `base.padding-y`  | `2rem`                                              | 라이트와 같음                                       |      |

## 부품 토큰: error-state

ErrorState(packages/ui/src/elements/ErrorState.tsx)의 부품 토큰. 목록이나 상세를 불러오지 못했을 때 보이는 가운데 정렬 안내 글이고 부위는 하나다. 글자는 위험 글자 fg.critical이다. 위아래 여백이 EmptyState보다 넓은 것은 지금 화면 그대로다. 당근 SEED의 부품 명세 목록에는 오류 화면 안내에 해당하는 것이 없다. 토스 TDS의 Result 문서는 그림·제목·설명·버튼을 받는 속성만 적고 종류를 고르는 속성이 없다. 가운데 정렬은 부품 파일에 남긴다. CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/에 쓴다.

원본: [`components/error-state.tokens.json`](../packages/ui/tokens/components/error-state.tokens.json)

| 토큰              | 라이트                                                  | 다크                                                    | 설명 |
| ----------------- | ------------------------------------------------------- | ------------------------------------------------------- | ---- |
| `base.foreground` | `--bui-color-fg-critical` → `oklch(0.577 0.245 27.325)` | `--bui-color-fg-critical` → `oklch(0.704 0.191 22.216)` |      |
| `base.padding-y`  | `3rem`                                                  | 라이트와 같음                                           |      |

## 부품 토큰: sonner

Toaster(packages/ui/src/atoms/sonner.tsx)의 부품 토큰. 토스트는 sonner 라이브러리가 그리고, 색은 sonner가 자기 CSS에서 읽는 변수로 정한다. sonner의 CSS는 층 밖에 있어 Tailwind 클래스로는 같은 속성을 이기지 못한다. 그래서 다른 부품처럼 클래스로 굳히지 않고 변수 이름과 값의 목록(vars)으로 내고, 부품이 Toaster 요소의 인라인 style로 넘긴다. normal로 시작하는 셋은 기본·로딩 토스트와 토스트 안 버튼이, error·success·warning·info로 시작하는 것은 종류 토스트가 읽는다. 바탕은 떠 있는 층 bg.layer-floating이다(2026-11-30 사용자 결정. 그 전에 기본 토스트는 sonner 기본값, 종류 토스트는 바닥 배경에 섞은 색이었다). 종류 토스트의 바탕과 테두리는 그 뜻의 채움 색을 떠 있는 층에 옅게 섞고, 글자는 그 뜻의 글자색을 본문 글자에 섞어 옅은 바탕 위에서 대비 4.5:1을 넘긴다(docs/DECISIONS.md 2026-11-18 "토스트 색"). 선 이름이 없는 뜻(positive)이 있어 테두리도 네 종류 모두 채움 색을 재료로 쓴다. 당근 SEED의 snackbar 명세는 종류와 상관없이 반전 바탕 bg.neutral-solid 하나를 쓰고 종류는 앞 아이콘 색으로만 나눈다. 토스 TDS의 Toast 문서는 속성만 적고 색 변수를 열지 않는다. 종류별로 바탕을 물들이는 것은 sonner의 richColors를 쓰는 우리 방식이다. sonner가 문서화하지 않은 변수 이름이라 sonner를 올리면 색을 다시 확인한다. 배치, 글꼴, 닫기 버튼 자리는 부품 파일에 남긴다.

원본: [`components/sonner.tokens.json`](../packages/ui/tokens/components/sonner.tokens.json)

| 토큰                  | 라이트                                                                                               | 다크                                                                                                 | 설명                                                                                                                 |
| --------------------- | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `vars.normal-bg`      | `--bui-color-bg-layer-floating` → `oklch(1 0 0)`                                                     | `--bui-color-bg-layer-floating` → `oklch(0.205 0 0)`                                                 | 기본·로딩 토스트의 바탕. 토스트 안 버튼의 글자색도 이 변수를 읽는다. sonner 기본값은 라이트 흰색, 다크 순검정이었다. |
| `vars.normal-border`  | `--bui-color-stroke-neutral-weak` → `oklch(0.922 0 0)`                                               | `--bui-color-stroke-neutral-weak` → `oklch(1 0 0 / 10%)`                                             | 기본·로딩 토스트와 그 닫기 버튼의 테두리.                                                                            |
| `vars.normal-text`    | `--bui-color-fg-neutral` → `oklch(0.145 0 0)`                                                        | `--bui-color-fg-neutral` → `oklch(0.985 0 0)`                                                        | 기본·로딩 토스트의 글자. 토스트 안 버튼의 바탕도 이 변수를 읽는다.                                                   |
| `vars.error-bg`       | `color-mix(in oklab, var(--bui-color-bg-critical-solid) 8%, var(--bui-color-bg-layer-floating))`     | `color-mix(in oklab, var(--bui-color-bg-critical-solid) 8%, var(--bui-color-bg-layer-floating))`     | 종류 토스트의 바탕. 그 뜻의 채움 색을 떠 있는 층에 8% 섞는다.                                                        |
| `vars.error-border`   | `color-mix(in oklab, var(--bui-color-bg-critical-solid) 30%, var(--bui-color-bg-layer-floating))`    | `color-mix(in oklab, var(--bui-color-bg-critical-solid) 30%, var(--bui-color-bg-layer-floating))`    | 종류 토스트의 테두리. 그 뜻의 채움 색을 떠 있는 층에 30% 섞는다.                                                     |
| `vars.error-text`     | `color-mix(in oklab, var(--bui-color-fg-critical) 60%, var(--bui-color-fg-neutral))`                 | `color-mix(in oklab, var(--bui-color-fg-critical) 60%, var(--bui-color-fg-neutral))`                 | 종류 토스트의 글자(제목·아이콘·닫기 버튼). 그 뜻의 글자색을 본문 글자에 60% 섞는다.                                  |
| `vars.success-bg`     | `color-mix(in oklab, var(--bui-color-bg-positive-solid) 8%, var(--bui-color-bg-layer-floating))`     | `color-mix(in oklab, var(--bui-color-bg-positive-solid) 8%, var(--bui-color-bg-layer-floating))`     |                                                                                                                      |
| `vars.success-border` | `color-mix(in oklab, var(--bui-color-bg-positive-solid) 30%, var(--bui-color-bg-layer-floating))`    | `color-mix(in oklab, var(--bui-color-bg-positive-solid) 30%, var(--bui-color-bg-layer-floating))`    |                                                                                                                      |
| `vars.success-text`   | `color-mix(in oklab, var(--bui-color-fg-positive) 60%, var(--bui-color-fg-neutral))`                 | `color-mix(in oklab, var(--bui-color-fg-positive) 60%, var(--bui-color-fg-neutral))`                 |                                                                                                                      |
| `vars.warning-bg`     | `color-mix(in oklab, var(--bui-color-bg-warning-solid) 8%, var(--bui-color-bg-layer-floating))`      | `color-mix(in oklab, var(--bui-color-bg-warning-solid) 8%, var(--bui-color-bg-layer-floating))`      |                                                                                                                      |
| `vars.warning-border` | `color-mix(in oklab, var(--bui-color-bg-warning-solid) 30%, var(--bui-color-bg-layer-floating))`     | `color-mix(in oklab, var(--bui-color-bg-warning-solid) 30%, var(--bui-color-bg-layer-floating))`     |                                                                                                                      |
| `vars.warning-text`   | `color-mix(in oklab, var(--bui-color-fg-warning) 60%, var(--bui-color-fg-neutral))`                  | `color-mix(in oklab, var(--bui-color-fg-warning) 60%, var(--bui-color-fg-neutral))`                  |                                                                                                                      |
| `vars.info-bg`        | `color-mix(in oklab, var(--bui-color-bg-informative-solid) 8%, var(--bui-color-bg-layer-floating))`  | `color-mix(in oklab, var(--bui-color-bg-informative-solid) 8%, var(--bui-color-bg-layer-floating))`  |                                                                                                                      |
| `vars.info-border`    | `color-mix(in oklab, var(--bui-color-bg-informative-solid) 30%, var(--bui-color-bg-layer-floating))` | `color-mix(in oklab, var(--bui-color-bg-informative-solid) 30%, var(--bui-color-bg-layer-floating))` |                                                                                                                      |
| `vars.info-text`      | `color-mix(in oklab, var(--bui-color-fg-informative) 60%, var(--bui-color-fg-neutral))`              | `color-mix(in oklab, var(--bui-color-fg-informative) 60%, var(--bui-color-fg-neutral))`              |                                                                                                                      |

## 부품 토큰: card

Card(packages/ui/src/atoms/card.tsx)의 부품 토큰. 내용을 한 덩어리로 묶는 표면이고 부위는 뿌리(root), 머리(header), 제목(title), 설명(description), 본문(content), 바닥(footer)이다. 당근 SEED의 부품 명세 목록(2026-11-30 dev 브랜치)에는 card가 없고, 토스 TDS 문서에서도 이 부품에 해당하는 것을 찾지 못했다. 그래서 견줄 명세 없이 지금 화면의 값을 옮겼다. 바탕은 판 위 표면 bg.layer-default, 글자는 본문 글자 fg.neutral, 설명은 fg.neutral-muted다. 테두리 색은 따로 정하지 않아 전역 기본 테두리 색을 쓴다. 세로 배치, 머리의 격자, 머리·바닥에 구분선 클래스가 붙었을 때의 여백, 동작 칸(CardAction)의 자리는 부품 파일에 남긴다. CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/에 쓴다.

원본: [`components/card.tokens.json`](../packages/ui/tokens/components/card.tokens.json)

| 토큰                           | 라이트                                                                                    | 다크                                                | 설명                                                                                                                        |
| ------------------------------ | ----------------------------------------------------------------------------------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `root.base.background`         | `--bui-color-bg-layer-default` → `oklch(1 0 0)`                                           | `--bui-color-bg-layer-default` → `oklch(0.205 0 0)` |                                                                                                                             |
| `root.base.foreground`         | `--bui-color-fg-neutral` → `oklch(0.145 0 0)`                                             | `--bui-color-fg-neutral` → `oklch(0.985 0 0)`       |                                                                                                                             |
| `root.base.gap`                | `0.5rem`                                                                                  | 라이트와 같음                                       | 머리, 본문, 바닥 사이.                                                                                                      |
| `root.base.radius`             | `--radius-xl` → `0.875rem`                                                                | 라이트와 같음                                       |                                                                                                                             |
| `root.base.border-width`       | `1px`                                                                                     | 라이트와 같음                                       |                                                                                                                             |
| `root.base.padding-y`          | `1.5rem`                                                                                  | 라이트와 같음                                       | 위아래 안쪽 여백. 좌우 여백은 머리, 본문, 바닥이 저마다 갖는다.                                                             |
| `root.base.shadow`             | `--shadow-s2` → `0px 1px 3px 0px oklch(0 0 0 / 10%), 0px 1px 2px -1px oklch(0 0 0 / 10%)` | 라이트와 같음                                       |                                                                                                                             |
| `header.base.gap`              | `0.5rem`                                                                                  | 라이트와 같음                                       | 제목과 설명 사이.                                                                                                           |
| `header.base.padding-x`        | `1.5rem`                                                                                  | 라이트와 같음                                       |                                                                                                                             |
| `title.base.line-height`       | `1`                                                                                       | 라이트와 같음                                       | 글자 크기의 배수. 글자 크기는 정하지 않아 둘러싼 글자 크기를 따르고, 쓰는 쪽이 글자 크기를 주면 그 크기의 줄 높이로 바뀐다. |
| `title.base.font-weight`       | `600`                                                                                     | 라이트와 같음                                       |                                                                                                                             |
| `description.base.foreground`  | `--bui-color-fg-neutral-muted` → `oklch(0.542 0 0)`                                       | `--bui-color-fg-neutral-muted` → `oklch(0.708 0 0)` |                                                                                                                             |
| `description.base.font-size`   | `0.875rem`                                                                                | 라이트와 같음                                       |                                                                                                                             |
| `description.base.line-height` | `1.25rem`                                                                                 | 라이트와 같음                                       |                                                                                                                             |
| `content.base.padding-x`       | `1.5rem`                                                                                  | 라이트와 같음                                       |                                                                                                                             |
| `footer.base.padding-x`        | `1.5rem`                                                                                  | 라이트와 같음                                       |                                                                                                                             |

## 부품 토큰: avatar

Avatar(packages/ui/src/atoms/avatar.tsx)의 부품 토큰. 사람을 나타내는 둥근 그림 칸이고 부위는 뿌리(root)와 그림이 없을 때의 대체 칸(fallback)이다. 당근 SEED의 avatar 명세는 크기 정의가 열 가지(20~108px. 고르는 값 목록에는 80·96을 뺀 여덟 가지)이고 모서리는 full, 둘레에 1px 선(stroke.neutral-subtle)을 두른다. 우리는 기본 크기가 하나(2rem)이고 쓰는 쪽이 크기를 덧씌우며 둘레 선은 없다. 대체 칸의 바탕은 옅은 영역 bg.neutral-muted다(당근 명세에는 대체 칸 부위가 없다). 토스 TDS 문서에서는 이 부품에 해당하는 것을 찾지 못했다. 둥근 끝, 넘치는 그림 자르기, 그림 비율, 대체 칸의 가운데 맞춤은 부품 파일에 남긴다. CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/에 쓴다.

원본: [`components/avatar.tokens.json`](../packages/ui/tokens/components/avatar.tokens.json)

| 토큰                       | 라이트                                             | 다크                                                | 설명                                                        |
| -------------------------- | -------------------------------------------------- | --------------------------------------------------- | ----------------------------------------------------------- |
| `root.base.square`         | `2rem`                                             | 라이트와 같음                                       | 가로·세로가 같은 기본 크기. 쓰는 쪽이 다른 크기를 덧씌운다. |
| `fallback.base.background` | `--bui-color-bg-neutral-muted` → `oklch(0.97 0 0)` | `--bui-color-bg-neutral-muted` → `oklch(0.269 0 0)` |                                                             |

## 부품 토큰: divider

Divider(packages/ui/src/atoms/divider.tsx)의 부품 토큰. 내용 사이를 가르는 가로 선이고 부위는 하나다. 당근 SEED의 divider 명세는 두께 1px만 적고 색 속성은 두지 않는다(2026-11-30 dev 브랜치). 토스 TDS의 Border 문서는 종류(full, padding24, height16)와 높이를 속성으로 받고 색 변수를 열지 않는다. 우리는 두께 1px에 선 색 stroke.neutral-weak다. 전에는 높이 1px 칸에 배경을 칠해 그렸는데 배경 자리에 선 이름을 쓸 수 없어 1px 위 테두리로 바꿨다(화면 그대로, 2026-11-28 게이트 5 ③마). 높이 1px 자리, 가로 폭, 줄어듦 막기는 부품 파일에 남긴다. CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/에 쓴다.

원본: [`components/divider.tokens.json`](../packages/ui/tokens/components/divider.tokens.json)

| 토큰                    | 라이트                                                 | 다크                                                     | 설명 |
| ----------------------- | ------------------------------------------------------ | -------------------------------------------------------- | ---- |
| `base.border-color`     | `--bui-color-stroke-neutral-weak` → `oklch(0.922 0 0)` | `--bui-color-stroke-neutral-weak` → `oklch(1 0 0 / 10%)` |      |
| `base.border-top-width` | `1px`                                                  | 라이트와 같음                                            |      |

## 부품 토큰: labeled-divider

LabeledDivider(packages/ui/src/atoms/labeled-divider.tsx)의 부품 토큰. 가운데 글을 좌우 선으로 감싸는 구분선이고 부위는 뿌리(root)와 양쪽 선(line)이다. 당근 SEED의 부품 명세 목록(2026-11-30 dev 브랜치)에는 글이 든 구분선이 없고, 토스 TDS 문서에서도 이 부품에 해당하는 것을 찾지 못했다. 그래서 견줄 명세 없이 지금 화면의 값을 옮겼다. 글은 fg.neutral-muted, 선은 Divider와 같은 두께 1px에 stroke.neutral-weak다. 선은 Divider처럼 배경 칠에서 1px 위 테두리로 바꿨다(화면 그대로, 2026-11-28 게이트 5 ③마). 가로 배치와 세로 가운데 맞춤, 선의 높이 1px 자리와 남는 폭 채우기는 부품 파일에 남긴다. CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/에 쓴다.

원본: [`components/labeled-divider.tokens.json`](../packages/ui/tokens/components/labeled-divider.tokens.json)

| 토큰                         | 라이트                                                 | 다크                                                     | 설명          |
| ---------------------------- | ------------------------------------------------------ | -------------------------------------------------------- | ------------- |
| `root.base.gap`              | `0.5rem`                                               | 라이트와 같음                                            | 선과 글 사이. |
| `root.base.font-size`        | `0.75rem`                                              | 라이트와 같음                                            |               |
| `root.base.line-height`      | `1rem`                                                 | 라이트와 같음                                            |               |
| `root.base.foreground`       | `--bui-color-fg-neutral-muted` → `oklch(0.542 0 0)`    | `--bui-color-fg-neutral-muted` → `oklch(0.708 0 0)`      |               |
| `line.base.border-color`     | `--bui-color-stroke-neutral-weak` → `oklch(0.922 0 0)` | `--bui-color-stroke-neutral-weak` → `oklch(1 0 0 / 10%)` |               |
| `line.base.border-top-width` | `1px`                                                  | 라이트와 같음                                            |               |

## 부품 토큰: link-thumbnail

LinkThumbnail(packages/ui/src/atoms/link-thumbnail.tsx)의 부품 토큰. 바깥 링크의 대표 그림을 16:9 자리에 그리고, 그림을 받지 못하면 자리는 그대로 두고 안내 아이콘을 보인다. 부위는 자리(root)와 안내 아이콘(icon)이다. 당근 SEED에서 가까운 것은 content-placeholder 명세이고 자리를 팔레트 gray-200, 안의 그림을 팔레트 gray-400으로 둔다. image-frame 명세는 테두리(stroke.neutral-subtle 1px)를 고르게 한다. 우리는 자리 바탕이 옅은 영역 bg.neutral-muted, 안내 아이콘이 fg.neutral-muted이고 테두리는 없다. 토스 TDS의 Asset 프레임 문서는 바탕색을 속성으로 받고 색 변수를 열지 않는다. 16:9 비율, 가로 폭, 넘치는 그림 자르기, 그림 채우기, 아이콘 가운데 맞춤은 부품 파일에 남긴다. CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/에 쓴다.

원본: [`components/link-thumbnail.tokens.json`](../packages/ui/tokens/components/link-thumbnail.tokens.json)

| 토큰                   | 라이트                                              | 다크                                                | 설명                                            |
| ---------------------- | --------------------------------------------------- | --------------------------------------------------- | ----------------------------------------------- |
| `root.base.background` | `--bui-color-bg-neutral-muted` → `oklch(0.97 0 0)`  | `--bui-color-bg-neutral-muted` → `oklch(0.269 0 0)` | 그림을 받기 전과 받지 못했을 때 보이는 자리 색. |
| `icon.base.square`     | `1.75rem`                                           | 라이트와 같음                                       |                                                 |
| `icon.base.foreground` | `--bui-color-fg-neutral-muted` → `oklch(0.542 0 0)` | `--bui-color-fg-neutral-muted` → `oklch(0.708 0 0)` |                                                 |

## 부품 토큰: action-chip

ActionChip(packages/ui/src/elements/ActionChip.tsx)의 부품 토큰. 누르면 동작을 실행하는 칩이고, 토큰은 눈에 보이는 칩(버튼 안쪽 칸) 하나의 것이다. 바깥 버튼은 누르는 영역만 넓히고 부품 파일에 남는다. 당근 SEED의 action-chip 명세는 폐기 예정으로 표시돼 있고(Chip.Button의 solid 종류를 쓰라고 적혀 있다) 바탕 bg.neutral-weak, 글자 fg.neutral, 글자 두께 medium, 모서리 full이다. 대신 쓰라는 chip 명세의 solid 종류는 바탕 bg.neutral-weak-alpha, 글자 fg.neutral이다. 우리는 브랜드 채움(바탕 bg.brand-solid, 글자 fg.on-brand-solid)이 기본이고 쓰는 쪽이 칩 색을 덧씌운다(게시글 카드의 카테고리 색). 크기와 글자는 Badge와 같은 값이다. 토스 TDS 문서에서는 이 부품에 해당하는 것을 찾지 못했다. 배치, 폭을 내용에 맞춤, 줄어듦 막기, 알약 모양, 투명 테두리 색, 넘침 자르기, 줄바꿈·글자 선택 막기, 호버 때 밑줄, 전환은 부품 파일에 남긴다. CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/에 쓴다.

원본: [`components/action-chip.tokens.json`](../packages/ui/tokens/components/action-chip.tokens.json)

| 토큰                | 라이트                                               | 다크                                                 | 설명                                                        |
| ------------------- | ---------------------------------------------------- | ---------------------------------------------------- | ----------------------------------------------------------- |
| `base.gap`          | `0.25rem`                                            | 라이트와 같음                                        |                                                             |
| `base.border-width` | `1px`                                                | 라이트와 같음                                        | 테두리 색이 투명이라 보이지 않는다. 칩 높이에 2px을 보탠다. |
| `base.background`   | `--bui-color-bg-brand-solid` → `oklch(0.205 0 0)`    | `--bui-color-bg-brand-solid` → `oklch(0.922 0 0)`    |                                                             |
| `base.padding-x`    | `0.5rem`                                             | 라이트와 같음                                        |                                                             |
| `base.padding-y`    | `0.125rem`                                           | 라이트와 같음                                        |                                                             |
| `base.font-size`    | `0.75rem`                                            | 라이트와 같음                                        |                                                             |
| `base.line-height`  | `1rem`                                               | 라이트와 같음                                        |                                                             |
| `base.font-weight`  | `500`                                                | 라이트와 같음                                        |                                                             |
| `base.foreground`   | `--bui-color-fg-on-brand-solid` → `oklch(0.985 0 0)` | `--bui-color-fg-on-brand-solid` → `oklch(0.205 0 0)` |                                                             |

## 부품 토큰: filter-chip

FilterChip(packages/ui/src/elements/FilterChip.tsx)의 부품 토큰. 켜고 끄는 칩이고 부위는 하나다. 켜짐·꺼짐은 속성(isActive)으로 고르므로 종류 칸에 켜짐(active)과 꺼짐(inactive)으로 둔다. 당근 SEED의 chip 명세는 선택 상태를 키(selected)로 나누고, solid 종류는 꺼졌을 때 바탕 bg.neutral-weak-alpha에 글자 fg.neutral, 켜졌을 때 바탕 bg.neutral-solid에 글자 fg.on-neutral-solid이며 글자 두께는 medium, 모서리는 full이다. 우리는 꺼졌을 때 바탕 bg.neutral-muted에 글자 fg.neutral-muted이고, 켜졌을 때의 색은 쓰는 쪽이 넘기며(필터마다 색이 다르다) 부품은 그림자만 더한다. 글자 두께는 bold다. 토스 TDS 문서에서는 이 부품에 해당하는 것을 찾지 못했다. 알약 모양, 높이를 내용에 맞추는 덧칠, 꺼졌을 때의 투명 테두리 색, 누를 때 줄어드는 움직임과 전환은 부품 파일에 남긴다. CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/에 쓴다.

원본: [`components/filter-chip.tokens.json`](../packages/ui/tokens/components/filter-chip.tokens.json)

| 토큰                            | 라이트                                                                                    | 다크                                                | 설명                                                  |
| ------------------------------- | ----------------------------------------------------------------------------------------- | --------------------------------------------------- | ----------------------------------------------------- |
| `base.padding-x`                | `0.75rem`                                                                                 | 라이트와 같음                                       |                                                       |
| `base.padding-y`                | `0.375rem`                                                                                | 라이트와 같음                                       |                                                       |
| `base.font-size`                | `0.75rem`                                                                                 | 라이트와 같음                                       |                                                       |
| `base.line-height`              | `1rem`                                                                                    | 라이트와 같음                                       |                                                       |
| `base.font-weight`              | `700`                                                                                     | 라이트와 같음                                       |                                                       |
| `variant.active.shadow`         | `--shadow-s2` → `0px 1px 3px 0px oklch(0 0 0 / 10%), 0px 1px 2px -1px oklch(0 0 0 / 10%)` | 라이트와 같음                                       | 켜졌을 때의 바탕과 글자색은 쓰는 쪽이 넘긴다.         |
| `variant.inactive.background`   | `--bui-color-bg-neutral-muted` → `oklch(0.97 0 0)`                                        | `--bui-color-bg-neutral-muted` → `oklch(0.269 0 0)` |                                                       |
| `variant.inactive.foreground`   | `--bui-color-fg-neutral-muted` → `oklch(0.542 0 0)`                                       | `--bui-color-fg-neutral-muted` → `oklch(0.708 0 0)` |                                                       |
| `variant.inactive.border-width` | `1px`                                                                                     | 라이트와 같음                                       | 테두리 색이 투명이라 보이지 않는다. 꺼졌을 때만 둔다. |

## 부품 토큰: drop-target-overlay

DropTargetOverlay(packages/ui/src/elements/DropTargetOverlay.tsx)의 부품 토큰. 그림을 끌어 입력칸 위에 올린 동안에만 그리는 안내 덮개이고 부위는 덮개(root), 아이콘(icon), 안내 글(label)이다. 놓는 판정 영역을 넓히는 보이지 않는 칸은 배치뿐이라 부품 파일에 남는다. 당근 SEED에서 가까운 것은 attachment-input-dropzone 명세다. 평소 상태(enabled)에는 1px 선(팔레트 gray-500. 점선 모양은 주석에 나중에 넣을 수 있다고만 적혀 있다)이고 끌어 올린 동안(draggingOver) 선 색이 stroke.neutral-solid로 바뀌며 글은 fg.neutral-subtle, 두께 medium이다. 우리는 끌어 올린 동안에만 그리고, 2px 점선(stroke.brand-solid)에 브랜드 채움을 옅게(10%) 깔고 아이콘과 글을 브랜드 글자색 fg.brand로 칠한다. 토스 TDS 문서에서는 이 부품에 해당하는 것을 찾지 못했다. 자리 잡기, 겹침 순서, 포인터 통과, 가운데 맞춤, 점선 모양은 부품 파일에 남긴다. CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/에 쓴다.

원본: [`components/drop-target-overlay.tokens.json`](../packages/ui/tokens/components/drop-target-overlay.tokens.json)

| 토큰                     | 라이트                                                                  | 다크                                                                    | 설명                   |
| ------------------------ | ----------------------------------------------------------------------- | ----------------------------------------------------------------------- | ---------------------- |
| `root.base.gap`          | `0.25rem`                                                               | 라이트와 같음                                                           | 아이콘과 안내 글 사이. |
| `root.base.radius`       | `--radius-md` → `0.5rem`                                                | 라이트와 같음                                                           |                        |
| `root.base.border-width` | `2px`                                                                   | 라이트와 같음                                                           |                        |
| `root.base.border-color` | `--bui-color-stroke-brand-solid` → `oklch(0.205 0 0)`                   | `--bui-color-stroke-brand-solid` → `oklch(0.922 0 0)`                   |                        |
| `root.base.background`   | `color-mix(in oklab, var(--bui-color-bg-brand-solid) 10%, transparent)` | `color-mix(in oklab, var(--bui-color-bg-brand-solid) 10%, transparent)` |                        |
| `icon.base.square`       | `1.5rem`                                                                | 라이트와 같음                                                           |                        |
| `icon.base.foreground`   | `--bui-color-fg-brand` → `oklch(0.205 0 0)`                             | `--bui-color-fg-brand` → `oklch(0.922 0 0)`                             |                        |
| `label.base.font-size`   | `0.875rem`                                                              | 라이트와 같음                                                           |                        |
| `label.base.line-height` | `1.25rem`                                                               | 라이트와 같음                                                           |                        |
| `label.base.font-weight` | `500`                                                                   | 라이트와 같음                                                           |                        |
| `label.base.foreground`  | `--bui-color-fg-brand` → `oklch(0.205 0 0)`                             | `--bui-color-fg-brand` → `oklch(0.922 0 0)`                             |                        |

## 부품 토큰: image-attachment-previews

ImageAttachmentPreviews(packages/ui/src/elements/ImageAttachmentPreviews.tsx)의 부품 토큰. 첨부한 그림의 작은 미리보기 목록과 하나씩 빼는 버튼이다. 부위는 목록(root), 미리보기 틀(item), 그림(image), 빼기 버튼(remove), 빼기 아이콘(remove-icon), 사진 위 덮개(cover), 덮개 가운데의 도는 표시(cover-spinner)와 경고 아이콘(cover-alert)이다. 당근 SEED의 attachment-input-item 명세는 그림 항목을 80px 정사각형에 1px 테두리(stroke.neutral-subtle)로 두고, attachment-input-item-remove-button 명세는 빼기 버튼을 20px 원에 바탕 bg.layer-default, 1px 테두리 stroke.neutral-weak, 아이콘 10px fg.neutral로 둔다. 우리는 그림을 정사각형으로 자르지 않고 높이만 묶으며(최대 8rem) 틀 테두리는 stroke.neutral-weak다. 빼기 버튼은 크기가 당근과 같은 20px이고 색은 어두운 덮개 색(바탕 bg.overlay, 아이콘 fg.on-overlay)이며 아이콘은 12px, 테두리는 없다. 전에는 버튼에 덮개 색 테두리 1px이 있어 호버 때 옅어진 바탕 둘레에 고리로 보였는데, 덮개 색에는 선 이름이 없어 테두리를 지웠다(호버 때의 고리가 사라진다, 2026-11-28 게이트 5 ③라). 덮개는 사진별 상태(올리는 중·거절)를 받았을 때만 그린다. 어두운 덮개 색을 40%로 깔고 그 위에 흰 표시를 두며, 거절된 사진은 틀 테두리도 위험 색이 된다(2026-12-16 사용자가 시안을 보고 고름). 토스 TDS 문서에서는 이 부품에 해당하는 것을 찾지 못했다. 줄바꿈 배치, 버튼 자리와 둥근 끝, 호버 때 커지는 움직임과 전환, 그림 맞춤, 덮개의 자리, 거절된 틀의 바깥 고리는 부품 파일에 남긴다. CSS 변수로 내보내지 않고 생성 스크립트가 Tailwind 클래스로 굳혀 packages/ui/src/recipes/에 쓴다.

원본: [`components/image-attachment-previews.tokens.json`](../packages/ui/tokens/components/image-attachment-previews.tokens.json)

| 토큰                                 | 라이트                                                                                    | 다크                                                              | 설명           |
| ------------------------------------ | ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | -------------- |
| `root.base.gap`                      | `0.5rem`                                                                                  | 라이트와 같음                                                     | 미리보기 사이. |
| `item.base.border-width`             | `1px`                                                                                     | 라이트와 같음                                                     |                |
| `item.base.border-color`             | `--bui-color-stroke-neutral-weak` → `oklch(0.922 0 0)`                                    | `--bui-color-stroke-neutral-weak` → `oklch(1 0 0 / 10%)`          |                |
| `item.base.radius`                   | `--radius-md` → `0.5rem`                                                                  | 라이트와 같음                                                     |                |
| `item.variant.rejected.border-color` | `--bui-color-stroke-critical-solid` → `oklch(0.577 0.245 27.325)`                         | `--bui-color-stroke-critical-solid` → `oklch(0.704 0.191 22.216)` |                |
| `image.base.max-height`              | `8rem`                                                                                    | 라이트와 같음                                                     |                |
| `image.base.radius`                  | `--radius-md` → `0.5rem`                                                                  | 라이트와 같음                                                     |                |
| `remove.base.square`                 | `1.25rem`                                                                                 | 라이트와 같음                                                     |                |
| `remove.base.background`             | `--bui-color-bg-overlay` → `oklch(0 0 0)`                                                 | 라이트와 같음                                                     |                |
| `remove.base.shadow`                 | `--shadow-s2` → `0px 1px 3px 0px oklch(0 0 0 / 10%), 0px 1px 2px -1px oklch(0 0 0 / 10%)` | 라이트와 같음                                                     |                |
| `remove.base.foreground`             | `--bui-color-fg-on-overlay` → `oklch(1 0 0)`                                              | 라이트와 같음                                                     |                |
| `remove.base.background-hover`       | `color-mix(in oklab, var(--bui-color-bg-overlay) 70%, transparent)`                       | 라이트와 같음                                                     |                |
| `remove-icon.base.square`            | `0.75rem`                                                                                 | 라이트와 같음                                                     |                |
| `cover.base.background`              | `color-mix(in oklab, var(--bui-color-bg-overlay) 40%, transparent)`                       | 라이트와 같음                                                     |                |
| `cover.base.radius`                  | `--radius-md` → `0.5rem`                                                                  | 라이트와 같음                                                     |                |
| `cover-spinner.base.square`          | `1.5rem`                                                                                  | 라이트와 같음                                                     |                |
| `cover-spinner.base.foreground`      | `--bui-color-fg-on-overlay` → `oklch(1 0 0)`                                              | 라이트와 같음                                                     |                |
| `cover-alert.base.square`            | `1.75rem`                                                                                 | 라이트와 같음                                                     |                |
| `cover-alert.base.foreground`        | `--bui-color-fg-on-overlay` → `oklch(1 0 0)`                                              | 라이트와 같음                                                     |                |
