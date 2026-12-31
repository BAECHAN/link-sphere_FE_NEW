---
name: design-tokens
description: Link-Sphere FE 디자인 토큰(범용은 `packages/ui/src/styles/tokens.css`, 앱 전용은 `src/app/globals.css`) 색상·반경·z-index·타이포그래피(스케일+역할)·커서·다크모드·폰트 규약. 컴포넌트를 스타일링하거나 색상/텍스트 크기 클래스를 고를 때 사용.
when_to_use: 컴포넌트에 색상/배경/테두리 클래스를 붙일 때, 제목·라벨 등에 텍스트 크기·굵기 클래스를 붙일 때, 클릭 가능한 요소에 커서 스타일이 필요한지 판단할 때, 다크모드·라운딩 값을 정할 때.
paths: src/**/*.tsx, packages/ui/src/**/*.tsx
---

2026-09-09, `.claude/CLAUDE.md`가 984줄로 길어져 [공식 권장 목표치(~200줄)](https://code.claude.com/docs/en/memory)를
크게 넘긴 것을
계기로 CLAUDE.md 본문에서 이 절을 옮겼다 — 매 세션 로드할 필요 없이 스타일링 작업을 할 때만
불러오면 된다. **하드코딩 색상 클래스 사용 금지**라는 원칙 자체는 `.claude/CLAUDE.md`의
"Never" 목록에 남아 있다 — 이 skill은 그 대체 클래스 표를 담고 있다.

## 디자인 토큰 (`packages/ui/src/styles/tokens.css` + `src/app/globals.css`)

Tailwind v4 CSS 변수 기반 테마. **하드코딩 색상 클래스 사용 금지** — 아래 의미론적 클래스를 사용한다.

토큰은 두 파일에 나뉜다. 색·반경·z-index·글자 크기·시간·곡선·그림자·역할 간격·다크 변형·기본 커서·동작 줄이기처럼 어느 앱에서나 쓰는 것은 공용
UI 패키지의 토큰 CSS(`packages/ui/src/styles/tokens.css`)에 있고, 카테고리·사이드바·차트 색과 `hover-or-open`·
`--navbar-height`처럼 이 앱에 묶인 것은 `src/app/globals.css`에 있다. 새 토큰도 같은 기준으로 둔다(기준:
`docs/DESIGN-SYSTEM-PRINCIPLES.md` §1.5).

**범용 토큰의 값은 원본에서 만든다(2026-11-25).** 원본은 `packages/ui/tokens/*.tokens.json`이고, 저장소 루트의
`pnpm tokens`가 토큰 CSS가 가져오는 `tokens.gen.css`, 토큰 목록 `packages/ui/src/generated/tokens.gen.ts`, 부품 레시피 `packages/ui/src/recipes/`, 토큰 표
[`docs/DESIGN-TOKENS.md`](../../../docs/DESIGN-TOKENS.md)를 만든다. 값을 바꾸거나 토큰을 더할 때는 원본을 고치고
`pnpm tokens`를 돌려 생성물을 함께 커밋한다. 생성물을 직접 고치면 CI "토큰 생성물 최신성 확인"이 막는다. **토큰의 값과
정한 이유는 토큰 표가 정본이다** — 아래에는 고르는 법과 쓰는 법만 둔다(구조: `docs/DESIGN-SYSTEM.md` §5 "토큰 원본과
생성물"). 앱 전용 토큰은 원본이 없어 `globals.css`를 직접 고친다.

범용 의미 토큰의 값은 모두 `:root`의 `--bui-color-palette-*`(Primitive 층, 2026-11-27 전에는 `--palette-*`)를 참조한다.
팔레트는 Tailwind 클래스가 없고, 컴포넌트에서 `var(--bui-color-palette-*)`로 직접 쓰지도 않는다 — 항상 아래 의미 토큰을 쓴다
(층 구조와 예외는 `docs/DESIGN-SYSTEM.md` §5 "색상 2층").

**색은 당근 꼴의 새 이름을 쓴다(2026-11-27 게이트 3).** 새 이름은 글자 `fg`, 배경 `bg`, 선 `stroke`로 시작하고, 유틸리티와
종류를 맞춰야 한다(글자 유틸리티에 `fg`, 배경에 `bg`, 테두리·링·외곽선·구분선에 `stroke`). 어긋나면
`custom-tailwind/semantic-color-kind`가 막는다. 앱 층(PR 7)과 공용 UI 부품(`src/shared`, `packages/ui/src`, 2026-11-30 Phase 5b
PR 14)을 모두 새 이름으로 옮겼다. 옛 shadcn 이름 27개는 2026-12-01에 별칭을 지워 클래스를 써도 CSS가 만들어지지 않는다(색이
조용히 빠진다). 그래서 `custom-tailwind/no-legacy-color`가 스토리·테스트·예제 앱까지 막는다. 아래 표의 "옛 이름" 열은 옛 기록이나
shadcn 예시 코드를 옮길 때 쓴다. 값과 설명은 [토큰 표](../../../docs/DESIGN-TOKENS.md) "의미 색"에, 옛 이름 대응 전체와 구조는
`docs/DESIGN-SYSTEM.md` §5 "색 이름"에 있다.

### 주요 색상 토큰 → Tailwind 클래스

| 의미                     | Tailwind 클래스(새 이름)                                                                                                | 옛 이름(지움)                                         | 사용 예                                                                                                                                                                                                                                      |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 페이지 배경              | `bg-bg-layer-basement`                                                                                                  | `background`                                          | 페이지 배경(표면 세 층의 맨 아래)                                                                                                                                                                                                            |
| 카드 배경                | `bg-bg-layer-default`                                                                                                   | `card`                                                | Card 컴포넌트                                                                                                                                                                                                                                |
| 떠 있는 표면             | `bg-bg-layer-floating`                                                                                                  | `popover`                                             | Popover/Dropdown 배경. 대화창·확인 창·시트의 창 바탕도 이것이다(2026-11-28 게이트 5 ④, 다크만 옛 페이지 배경보다 한 단계 밝다)                                                                                                               |
| 기본 글자                | `text-fg-neutral`                                                                                                       | `foreground`, `card-foreground`, `popover-foreground` | 본문 텍스트. 호버·선택된 칸의 글자도 이것이다(당근과 같음. 앱 층은 2026-11-27 PR 7에서 옛 `accent-foreground`를 이것으로 합쳤다)                                                                                                             |
| 보조 글자                | `text-fg-neutral-muted`                                                                                                 | `muted-foreground`                                    | 힌트, 날짜, 아이콘                                                                                                                                                                                                                           |
| 옅은 영역 배경           | `bg-bg-neutral-muted`                                                                                                   | `muted`                                               | 빈 상태, 미리보기 자리, 검색칸                                                                                                                                                                                                               |
| 보조 채움                | `bg-bg-neutral-weak`                                                                                                    | `secondary`                                           | 보조 버튼                                                                                                                                                                                                                                    |
| 호버·눌림·선택 배경      | `bg-bg-transparent-pressed`                                                                                             | `accent`                                              | 호버, 선택 상태                                                                                                                                                                                                                              |
| 브랜드                   | `bg-bg-brand-solid` + 그 위 글자 `text-fg-on-brand-solid`, 글자 `text-fg-brand`, 선 `border-stroke-brand-solid`         | `primary`, `primary-foreground`                       | 주요 버튼, CTA, 링크. 브랜드 색은 무채색이다                                                                                                                                                                                                 |
| 위험                     | `text-fg-critical`, `bg-bg-critical-solid` + `text-fg-on-critical-solid`, 선 `border-stroke-critical-solid`             | `destructive`, `destructive-foreground`               | 삭제 버튼, 에러 상태. 좋아요 켜짐 표시에도 쓴다(`LikePostButton.tsx` 글자색, "좋아요한" 필터 칩 배경). 마우스를 올리거나 골라 바탕이 칠해지는 동안의 글자는 `text-fg-critical-contrast`(`text-fg-critical`은 그 위에서 대비 4.5에 못 미친다) |
| 딤(오버레이)             | `bg-bg-overlay`(테마 무관 검정), `text-fg-on-overlay`(흰색)                                                             | `scrim`, `scrim-foreground`                           | Dialog·Sidebar 백드롭, ImageViewer 컨트롤 배경. 투명도는 호출부가 `/32`~`/80` 수식자로 정하며, 수식자 없이 불투명하게 쓰는 곳도 있다(`ImageAttachmentPreviews.tsx`)                                                                          |
| 성공                     | `text-fg-positive`, `bg-bg-positive-solid` + `text-fg-on-positive-solid`, 선 `border-stroke-positive-solid`             | `success`, `success-foreground`                       | 완료, 성공 상태                                                                                                                                                                                                                              |
| 경고                     | `text-fg-warning`, `bg-bg-warning-solid` + `text-fg-on-warning-solid`, 선 `border-stroke-warning-solid`                 | `warning`, `warning-foreground`                       | 주의 상태                                                                                                                                                                                                                                    |
| 정보                     | `text-fg-informative`, `bg-bg-informative-solid` + `text-fg-on-informative-solid`, 선 `border-stroke-informative-solid` | `info`, `info-foreground`                             | 안내, 정보 칩(배경 + 그 위 글자 조합 실사용: `PostListFilter.tsx`의 `FilterChip`)                                                                                                                                                            |
| 카테고리(공용, 앱 전용)  | `bg-category`, `text-category-foreground`                                                                               | —                                                     | 글쓴이 배지(`CommentItem.tsx`), "나만 볼 수 있는" 필터 칩 — 특정 카테고리를 가리키지 않는 곳                                                                                                                                                 |
| 카테고리별(1~8, 앱 전용) | `bg-category-1`~`bg-category-8` + `-foreground`                                                                         | —                                                     | `PostCard.tsx` 카테고리 칩 전용. `category.id % 8`로 배정(`entities/category/config/category.const.ts`). 라이트는 틴트(색/12%+진한 글자), 다크는 솔리드(L 0.75)+어두운 글자 — 비대칭 설계, 이유는 `globals.css` 주석 참고                    |
| 테두리                   | `border-stroke-neutral-weak`                                                                                            | `border`                                              | 구분선. 색 없이 너비만 준 테두리도 이 색이다(토큰 CSS의 `@layer base`)                                                                                                                                                                       |
| 입력                     | 테두리 `border-stroke-neutral-weak`, 배경으로 쓰던 곳은 같은 값의 `bg-bg-neutral-weak-alpha`                            | `input`                                               | 입력 필드 테두리와 바탕. 2026-11-28 게이트 5에서 옛 `input`을 테두리 이름에 합쳤고(다크 테두리 흰색 15% → 10%) 입력 부품은 #708에서 옮겼다. 입력 부품은 부품 토큰이 정하므로 앱 코드가 직접 쓸 일은 드물다                                   |
| 링                       | `ring-stroke-focus-ring`                                                                                                | `ring`                                                | 포커스 링                                                                                                                                                                                                                                    |

성공·경고·위험·정보에는 **옅은 채움**도 있다(2026-12-17, 배지용): `bg-bg-positive-weak` + `text-fg-positive-contrast` 꼴이고 `positive`
자리에 `warning`·`critical`·`informative`를 넣는다. 상태를 나타내는 라벨은 직접 칠하지 않고 `Badge`의 `tone`을 쓴다. 채움 위 글자의
대비가 4.5 이상인 짝이라, 옅은 바탕에 `text-fg-positive`처럼 `-contrast`가 없는 글자를 쓰지 않는다.

포인트 색을 따라가지 않는 **가장 진한 무채색 채움**은 `bg-bg-neutral-solid` + `text-fg-on-neutral-solid`다(말풍선). 지금은 브랜드
채움과 값이 같지만, 다른 프로젝트가 포인트 색을 바꾸면 갈라지므로 공용 부품에서 둘을 섞어 쓰지 않는다.

종류별 토스트(오류·경고·성공·안내)의 배경·테두리·글자색도 위 위험·경고·성공·정보 의미 색에서 만들어진다(부품 토큰
`packages/ui/tokens/components/sonner.tokens.json`. 채움 색을 떠 있는 층에, 글자색을 본문 글자에 섞는다). 이 의미 색 값을 바꾸면
토스트 색과 글자 대비가 함께 바뀌므로 `docs/DESIGN-SYSTEM.md` §8 "토스트 색 바꾸기"대로 다시 잰다.

### 반경 토큰

`rounded-sm`·`rounded-md`·`rounded-lg`·`rounded-xl` 네 단계다. 값은
[토큰 표 "반경"](../../../docs/DESIGN-TOKENS.md#반경)에 있다. 2026-11-25부터 기준 값 하나(`--radius`)에서 계산하지 않고
단계마다 고정 값이다 — `--radius` 변수는 없어졌으니 `var(--radius)`를 쓰지 않는다.

### z-index 토큰

`z-\d+` 리터럴을 직접 쓰지 않는다 — 8단계가 이름 없이 흩어져 있다가 `Sidebar.tsx`
드로어 백드롭과 `MobileCommentBar.tsx`(지금의 `CommentComposer.tsx`) 확장 댓글 시트가 값(55)이 겹치는 잠재 충돌이
있었다(`docs/DECISIONS.md` 2026-09-13 참고). ESLint `custom-tailwind/no-raw-z-index`가
새 리터럴 사용을 차단한다.

아래에서 위로 `z-raised` < `z-hitbox` < `z-panel` < `z-nav` < `z-scrim` < `z-drawer` < `z-modal` < `z-popover` 순이다.
층마다의 값과 쓰임은 [토큰 표 "겹침 순서"](../../../docs/DESIGN-TOKENS.md#겹침-순서)에 있고, Storybook
`Shared/UI/Tokens/DesignTokens` 스토리의 `ZIndex`에서 8단계를 시각적으로 확인할 수 있다.

### 시간·곡선 토큰

트랜지션·애니메이션의 시간과 곡선은 `duration-d4`·`ease-enter`처럼 토큰 클래스로만 쓴다(2026-11-26, ESLint
`custom-tailwind/no-raw-motion`이 숫자·기본 이름·대괄호 값을 막는다). 값은 [토큰 표 "시간"](../../../docs/DESIGN-TOKENS.md#시간)·
["가속 곡선"](../../../docs/DESIGN-TOKENS.md#가속-곡선)에, 고르는 법과 닫힘 애니메이션에 JS 타이머를 맞추는 법은 `motion-ux`
skill에 있다.

### 그림자 토큰

그림자는 `shadow-s1`~`shadow-s4` 네 단계로만 쓰고, 번호가 클수록 화면에서 더 떠 있는 것이다(2026-11-27, ESLint
`custom-tailwind/no-raw-shadow`가 이름 없는 `shadow`를 포함한 Tailwind 기본 이름과 대괄호·괄호 값을 막는다). 그림자를 없앨
때는 `shadow-none`을 쓴다.

| 단계        | 쓰는 것                                                                                   |
| ----------- | ----------------------------------------------------------------------------------------- |
| `shadow-s1` | 바탕에 붙은 조작 부품(입력칸, 선택 상자 버튼, 체크박스, 스위치, 외곽선 버튼)              |
| `shadow-s2` | 바탕에서 조금 뜬 면(카드, 선택된 필터 칩, 링크 미리보기)                                  |
| `shadow-s3` | 펼친 목록(드롭다운 메뉴, Popover, 선택 상자 목록, 최근 검색어)과 마우스를 올린 카드       |
| `shadow-s4` | 화면 위에 떠 있는 것(대화상자, 드롭다운 하위 메뉴, 알림, 맨 위로 버튼)과 피드 카드의 들림 |

전체 목록과 값은 [토큰 표 "그림자"](../../../docs/DESIGN-TOKENS.md#그림자)에, Storybook `Shared/UI/Tokens/DesignTokens`
스토리의 `Shadow`에서 네 단계를 나란히 볼 수 있다. 다크 모드 값은 따로 없다(라이트와 같은 값). 부품이 그림자를 갖고 쓰는 쪽이
`shadow-none`을 넘겨 지우는 것은 `cn()`이 처리한다. 새 단계가 필요하면 `docs/DESIGN-SYSTEM.md` §8 "그림자 단계 더하기"를 따른다.

### 역할 간격 토큰

간격은 대부분 Tailwind 숫자 눈금(`gap-2`·`p-4`처럼 `--spacing`의 배수)을 그대로 쓴다. 같은 뜻으로 여러 곳에 되풀이되는
간격에만 이름이 있고, 지금은 칩 사이 간격 `gap-between-chips` 하나다(2026-11-27). 칩(필터 칩, 동작 칩, 태그 배지)을
한 줄에 늘어놓는 상자에는 숫자 대신 이 클래스를 쓴다. 칩이 줄을 바꿔 쌓일 때 위아래 간격도 같은 값이다.

간격은 린트로 막지 않는다 — 칩 줄에 숫자 간격을 써도 검사가 잡지 못하니 고를 때 직접 본다. 값과 쓰는 곳은
[토큰 표 "역할 간격"](../../../docs/DESIGN-TOKENS.md#역할-간격)에, Storybook `Shared/UI/Tokens/DesignTokens` 스토리의
`Spacing`에서 견본을 볼 수 있다. 쓰는 쪽이 넘긴 숫자 간격이 이 클래스를 덮는 것은 `cn()`이 처리한다. 새 역할 간격이 필요하면
`docs/DESIGN-SYSTEM.md` §8 "역할 간격 더하기"를 따른다.

### 타이포그래피 토큰

**스케일 층 + 역할 층 (2026-09-16 추가).** 스케일 값은 당근마켓
[SEED Typography](https://seed-design.io/foundations/typography)의 `$font-size.t1`~`t14`
/ `$line-height.t1`~`t14`를 그대로 옮겼다. 새 컴포넌트는 스케일(`text-t*`)을 직접 쓰지
말고 아래 **역할 토큰**을 우선 고려한다 — 역할에 맞는 게 없을 때만 스케일을 직접 쓴다.
전체 배경·결정 과정은
[`docs/plans/2026-09-16-typography-tokens-a11y-gate.md`](../../../docs/plans/2026-09-16-typography-tokens-a11y-gate.md)
참고.

#### 역할 토큰 (우선 사용)

역할마다의 글자 크기·줄 높이·두께와 용도는 [토큰 표 "글자 역할"](../../../docs/DESIGN-TOKENS.md#글자-역할)에 있다. 고르기
전에 그 표를 읽는다. 아래는 역할마다 실제로 쓰는 곳이다.

| 토큰                    | 대상 예시                                                                                                                           |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `text-screen-title`     | `MyCommentPage.tsx`, `BookmarkPage.tsx`, `pages/post/PostFeedPage.tsx`, `VersionPage.tsx`(예시, 전수 아님)                          |
| `text-section-title`    | `CommentList.tsx`, `dialog.tsx`(`DialogTitle`)                                                                                      |
| `text-subsection-title` | `MobileBookmarkFolderList.tsx`                                                                                                      |
| `text-micro`            | `NavbarSearch.tsx`(Kbd), `CommentItem.tsx`(배지), `LikePostButton.tsx`/`PostCard.tsx`(카운트), `PostCard.tsx`(의미 검색 안내)       |
| `text-card-title`       | `PostCard.tsx`(목록 카드의 글 제목, `TitleTag`)                                                                                     |
| `text-detail-title`     | `PostCard.tsx`(`isDetail`일 때)                                                                                                     |
| `text-group-label`      | `BookmarkFolderSidebar.tsx`, `BookmarkFolderSelectDialog.tsx`, `RecentSearchPanel.tsx`, `RecentSearchDropdown.tsx`(예시, 전수 아님) |
| `text-display-title`    | `ErrorLayout.tsx`(404/403/500)                                                                                                      |

`text-micro`만 두께를 토큰에 묶지 않는다 — 호출부의 기존 두께가 제각각(Kbd는
`font-medium`, 나머지는 미지정 상속)이라 하나로 합치면 그중 승인받지 않은 화면 변화가
생긴다. 나머지 일곱 토큰은 두께까지 포함하므로 별도로 `font-semibold`/`font-bold`를
같이 쓰지 않는다 — `custom-tailwind/no-raw-title` ESLint 룰은 Tailwind 기본 크기
유틸리티(`text-xs`~`text-9xl`)와의 조합만 잡는다(`eslint.config.js`의
`TEXT_SIZE_PATTERN`). 역할 토큰·`t*` 스케일과 `font-bold`를 같이 쓰는 건 이 룰이
못 잡으니 사람이 지킨다(제목이 아니라면 `eslint-disable-next-line`에 이유를 남긴다).

**글자 크기 토큰은 원본에 더하고 `pnpm tokens`를 돌리면 `cn()`에 함께 등록된다.** `packages/ui/src/lib/tailwind/utils.ts`가
생성된 이름 목록(`TEXT_SIZE_TOKEN_NAMES`)을 읽는다 — 이름을 손으로 넣지 않는다(2026-11-25 전에는 손으로 넣었다).
`cn()`(tailwind-merge)은 기본 설정으로 `xs`~`9xl`만 글자 크기로 알아, 등록하지 않은 토큰은 글자 색으로 본다 —
그러면 같이 쓴 색 클래스를 지우고 컴포넌트 기본 크기(`Button`의 `text-sm` 등)는 남겨 토큰 크기가 무시된다
(2026-10-28 발견, 경위 `docs/DESIGN-SYSTEM.md` §10). `utils.test.ts`가 토큰 목록의 글자 크기 토큰을 하나씩 확인한다.
반대로 역할 토큰 위에 기본 크기를 덮으면(`DialogTitle className="text-base"`) `cn()`이 토큰을 통째로 지워 두께도
빠지니 두께를 함께 준다.

`--text-screen-title`은 두께를 semibold로 통일했다 — 기존 5곳 중 4곳이 이미
semibold였고, `pages/post/PostFeedPage.tsx`만 유일하게 `font-bold` + 데스크톱에서 더 커지는
반응형(`md:text-2xl`)이었다. 이 한 곳만 다른 4곳과 같은 고정 크기·두께로 맞춰
화면이 실제로 바뀌었다(Artifact 미리보기로 사용자 승인, 2026-09-16).

`text-card-title`은 이 앱에서 16px/22px이다(2026-12-31). `globals.css`가 패키지 값을 덮으므로 토큰 표의 14px과 다르다
(`docs/DESIGN-SYSTEM.md` §5 "글 카드와 내 댓글 카드의 모양"). 이 토큰은 반응형 제목이라 데스크톱 크기까지 역할 토큰에 묶지 않는다 —
아래 "스케일 층" 절의 t11~t14와 같은 선례를 따라 호출부에서 `md:text-t6`처럼 스케일
토큰을 직접 얹는다. `text-group-label`(12px/16px)은 Tailwind 기본 `text-xs`의
계산값과 완전히 같아 2곳(`BookmarkFolderSidebar.tsx`, `BookmarkFolderSelectDialog.tsx`)은
이름만 붙인 순수 정리였고, `RecentSearchPanel.tsx`만 원래 14px라 12px로 줄어드는
실제 화면 변화가 있었다(Artifact 미리보기로 사용자 승인, 2026-09-16,
https://claude.ai/artifact/HFhnbYBfxXTYL2HmbQQY12). `text-display-title`(60px/60px)도
`ErrorLayout.tsx`의 기존 `text-6xl font-bold` 계산값과 완전히 같다 — `no-raw-title`
룰 도입 직후 걸렸던 예외 주석을 실제 토큰으로 교체한 순수 정리, 화면 변화 없음.

#### 스케일 층 (t1~t14, 역할이 안 맞을 때만)

작은 것부터 `text-t1`~`text-t14` 14단계다. 단계마다의 글자 크기와 줄 높이는
[토큰 표 "글자 크기 눈금"](../../../docs/DESIGN-TOKENS.md#글자-크기-눈금)에 있다. `text-t11`~`text-t14`는 sm 이상
화면에서만 쓰기를 권장한다.

폰트 두께는 스케일 층 자체엔 별도 토큰 없음 — SEED medium(500)/bold(700)이 Tailwind
기본 `font-medium`/`font-bold`와 값이 같다. Storybook `Shared/UI/Tokens/DesignTokens`
스토리의 `Typography`에서 스케일 14단계를, `RoleTokens`에서 역할 토큰 8종을 각각
시각적으로 확인할 수 있다.

#### 전역 줄바꿈 규칙

`globals.css`의 `@layer base`가 `body`에 `word-break: keep-all` + `overflow-wrap:
break-word`를 전역으로 건다 — 컴포넌트마다 개별로 붙이지 않는다. 한글은 어절(공백)
안 아무 글자 사이에서나 개행될 수 있어 `keep-all` 없이는 "보내드렸어요"가
"보내드렸"/"어요"로 쪼개지는 식으로 부자연스럽게 끊긴다(MDN: CJK 텍스트엔 word
break를 쓰면 안 된다 — _"Word breaks should not be used for Chinese/Japanese/Korean
(CJK) text."_, [MDN `word-break`](https://developer.mozilla.org/en-US/docs/Web/CSS/word-break)).
URL처럼 공백 없이 긴 토큰이 넘칠 때만 `overflow-wrap: break-word`가 예외적으로 끊어
넘침을 막는다. `MarkdownContent.tsx`의 `break-all`처럼 더 구체적인 선택자는 그대로
이 전역 규칙을 덮어쓴다.

### 인터랙션 커서

Tailwind v4 preflight엔 v3에 있던 `button, [role="button"] { cursor: pointer }`가 없다
(`node_modules/tailwindcss/preflight.css`에 cursor 규칙 자체가 없음). 이걸 컴포넌트마다
개별로 `cursor-pointer`를 붙여 메꾸지 않는다 — 토큰 CSS(`packages/ui/src/styles/tokens.css`)의 `@layer base`가 아래
대상 전체에 전역으로 적용한다.

| 분류       | 대상                                                                                                              |
| ---------- | ----------------------------------------------------------------------------------------------------------------- |
| 태그       | `button`, `summary`, `select`, `input[type=checkbox\|radio\|file]`                                                |
| ARIA role  | `button`, `link`, `menuitem`, `menuitemcheckbox`, `menuitemradio`, `option`, `tab`, `switch`, `checkbox`, `radio` |
| 형제 label | `[role=checkbox]`/`[role=radio]` 뒤따르는 형제 `label`(`~` 결합자, 인접 아님. 예: `FormCheckbox`)                 |
| 감싼 label | 막히지 않은 `input[type=radio]`를 감싼 `label`(`:has()`. 예: `FormRadioGroup`)                                    |

태그 셀렉터(`button`/`select`/`input`)는 `:disabled`를, ARIA role 셀렉터는
`aria-disabled="true"`/`[data-disabled]`를 각각 제외한다(`summary`는 제외 조건 없음).
따라서 native `disabled`가 아닌 `<button aria-disabled="true">`는 이 규칙에서 빠지지
않는다.
`Button asChild`로 `<button>`이 아닌 요소를 감쌀 땐 `role="button"`을 함께 지정해야
이 규칙이 적용된다. 선택자 전체 목록·예외·shadcn 재생성 시 주의사항은
`docs/FE-ARCHITECTURE.md` "클릭 가능한 요소와 커서·텍스트 선택 규칙" 섹션, 배경은
`docs/DECISIONS.md`의 2026-09-03 항목 참고.

같은 이유로 `select-none`(드래그 시 텍스트 선택 방지)도 바로 아래 별도 `@layer base`
블록에 전역으로 모여 있다 — 컴포넌트마다 개별로 붙이지 않는다. 대상 목록·`a[href]`를
일부러 뺀 이유(댓글 본문을 감싸는 `<Link>` 구조와 충돌)는 `docs/FE-ARCHITECTURE.md`
같은 섹션의 "자동으로 select-none이 붙는 대상" 표 참고.

### 다크 모드

- 색 토큰은 대부분 `.dark` 클래스에서 자동 override — 별도 `dark:` prefix 불필요.
  예외: `bg-bg-overlay`/`text-fg-on-overlay`(테마 무관 의도). 경고 채움 `bg-bg-warning-solid`와 그 위 글자처럼
  두 테마의 값이 같은 색도 있다
- ThemeProvider가 `<html>`에 `.dark` 클래스를 토글

### 폰트

- 기본 폰트: `Pretendard` — Pretendard 공식 "dynamic subset"(가변 폰트 + unicode-range
  분할, npm 패키지 `pretendard`의 `dist/web/variable/pretendardvariable-dynamic-subset.css`를
  `font-family`만 `'Pretendard'`로 맞춰 복사한 것). `index.html`의 `<link rel="stylesheet">`가
  `/fonts/pretendard-1.3.9/pretendard-dynamic-subset.css`를 가리키고, `@font-face` 92개가
  화면에 실제 쓰인 글자만큼만 조금씩(파일당 20~40KB) 내려받는다. 당근마켓·
  마켓컬리 프로덕션 실측 결과로 확인한 방식이다(2026-09-26,
  `docs/plans/2026-09-25-lighthouse-perf.md` 참고). 공개 페이지가 모두 쓰는 조각(87~91번)만
  `index.html`에서 preload한다(고르는 절차는 `docs/PERFORMANCE.md` "폰트 preload 유지보수" 참고). 정적 굵기별 파일은
  더 이상 쓰지 않아 2026-10-14 레포에서 지웠다. 폰트 경로에 버전(`pretendard-1.3.9`)이 들어가는
  이유와 교체 절차는 `docs/DEPLOY.md` 6번 참고(파일명에 해시가 없어 경로로 캐시를 깬다)
- Tailwind: `font-sans` → Pretendard > sans-serif
