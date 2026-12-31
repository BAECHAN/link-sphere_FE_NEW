---
name: responsive-ux
description: Link-Sphere FE 반응형 UX 규약(모바일+데스크톱). 반응형 분기, 터치 UI, 하단 탭바·safe-area, 데스크톱 sticky·플로팅 버튼, hover 컨테이너 안에 드롭다운·팝오버를 둘 때 관련 작업에 사용.
when_to_use: 모바일/데스크톱 UI를 만들거나 고칠 때, 반응형 분기를 추가할 때, 고정(fixed/sticky) 요소를 배치할 때, hover 스타일이 있는 컨테이너(카드·행) 안에 드롭다운·팝오버 트리거를 둘 때.
paths: src/**/*.tsx, packages/ui/src/**/*.tsx
---

이 코드베이스는 컴포넌트 하나가 Tailwind `md:` 분기로 모바일·데스크톱을 함께 처리한다
(별도 빌드가 아니다). 아래 규약은 두 뷰포트에 공통으로 적용되며, 모바일 전용/데스크톱
전용 규칙은 각 절에서 구분해 표시한다.

## 브레이크포인트

- `md` = 48rem(`tailwindcss/theme.css`의 `--breakpoint-md`, 브라우저 기본 글꼴 16px에서 768px). Tailwind `md:`
  분기를 기본으로 쓴다.
- **같은 경계를 JS나 CSS에서 직접 판정할 때도 px(768px)로 적지 않는다.** 미디어 쿼리의 rem은 페이지 스타일이 아니라
  사용자가 브라우저에서 정한 기본 글꼴 크기를 따른다 — Media Queries 4는 _"미디어 쿼리의 상대 길이 단위는 초기값을
  기준으로 한다"_ (번역, [§1.3](https://www.w3.org/TR/mediaqueries-4/))고 쓴다. 기본 글꼴을 20px로 바꾸면 48rem은
  960px이 돼, `(min-width: 768px)`로 판정하던 `AppLayout`은 폭 768~959px에서 CSS가 모바일 배치인데도 데스크톱으로
  봐 모바일 검색 중 본문을 잠그지 않았다(2026-10-27 Chromium 156 실측, `e2e/font-size-breakpoint.spec.ts`가 회귀를
  잡는다). JS는 `src/shared/config/const.ts`의 `MOBILE_MEDIA_QUERY`·`DESKTOP_MEDIA_QUERY`를, CSS는
  `@variant max-md`처럼 Tailwind 변형을 쓴다. `matchMedia`에 px 경계를 넘기면 ESLint `no-restricted-syntax`가 막고,
  `innerWidth >= 768`처럼 창 폭을 숫자로 비교하는 길은 `innerWidth`·`outerWidth`를 읽는 것 자체를
  `no-restricted-properties`·`no-restricted-globals`가 막는다. 폭 판정이 아닌 측정(가상 스크롤의 첫 창 크기 등)만
  그 줄에 `eslint-disable-next-line`과 이유를 단다(선례: `useWindowGridVirtualizer.ts`의 `initialRect`).
- **데스크톱 배치는 64rem(`lg`)에서 한 번 더 나뉜다.** 48~64rem(세로 태블릿 등)은 사이드바를 레일(`w-20`)로,
  64rem 이상은 펼친 채(`w-60`) 시작하고, 폭이 64rem을 넘나들면 그 폭의 기본값으로 다시 맞춘다(회전 대응,
  `src/shared/store/sidebar.store.ts`·`src/widgets/layout/sidebar/ui/Sidebar.tsx`). 펼친 사이드바가 240px을 가져가면
  갤럭시 탭 S6 Lite 세로(약 800px 추정)에서 피드가 1열이 됐다(2026-10-28). JS 판정은 `WIDE_MEDIA_QUERY`
  (`const.ts`)를 쓴다. 근거와 기각한 대안(하단 탭바 확장, 덮는 사이드바)은 `docs/DECISIONS.md` 2026-10-28 항목,
  회귀는 `e2e/post-card-footer-layout.spec.ts`가 잡는다.
- JS 분기가 꼭 필요할 때만 `useIsMobile()`(`src/shared/hooks/useIsMobile.ts`, `matchMedia(MOBILE_MEDIA_QUERY)` —
  Tailwind `max-md`와 같은 조건). **UA는 보지 않는다.** 2026-10-27까지는 UA에 Android·iPhone 등이 있으면
  폭과 무관하게 모바일로 봐서, 휴대폰 가로 화면·안드로이드 태블릿처럼 CSS는 데스크톱 배치인 폭에서 JS만
  모바일 UI를 골랐다 — 글 상세의 하단 댓글 바는 `md:hidden`으로 숨고 인라인 폼은 그려지지 않아 댓글 입력
  수단이 아예 없었다(`e2e/post-detail-landscape.mobile.spec.ts`가 회귀를 잡는다). MDN은
  _"UA 스니핑(과 클라이언트 힌트)의 흔한 오용은 클라이언트가 모바일 기기인지 알아내는 것이다"_ (번역)라고
  쓰고, 레이아웃 변경은 _"대부분 미디어 쿼리가 맡아야 한다"_ (번역)고 권한다
  ([MDN, Browser detection using the user agent](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Browser_detection_using_the_user_agent)).
- **입력 상태를 가진 화면은 `useIsMobile()`로 서로 다른 부품을 갈아 끼우지 않는다.** 폭이 경계를 넘는 순간(폰 회전,
  창 크기 조절) 한쪽이 내려가며 쓰던 글이 사라진다. 상태를 위로 올려 같은 요소가 클래스만 바꾸게 하고, 반대편 폭에
  자리가 없는 입력은 내리지 않고 숨긴 채 남긴다(2026-11-19, 선례: `src/features/comment/create/ui/CommentComposer.tsx`,
  경위: `docs/COMMENT.md` §10 "창 폭이 경계를 넘으면", 회귀: `e2e/comment-draft-resize.spec.ts`). 숨긴 채 남기는 선례는
  `src/pages/bookmark/hooks/useHeldBookmarkRegions.ts`다. 숨는 구역 안의 열린 메뉴와 "포커스가 빠지면 저장"하는 입력도
  함께 막는다(`useFolderNavHiddenGuard.ts`, 경위: `docs/BOOKMARK.md` §10 "숨긴 입력이 포커스를 잃으며 저장되던 문제",
  회귀: `e2e/bookmark-resize-keeps-input.spec.ts`).
- 터치 제스처처럼 폭이 아니라 입력 장치가 기준인 분기는 `matchMedia('(pointer: coarse)')`로 따로 판정한다
  (선례: `src/shared/hooks/usePullToRefresh.ts` — 폭으로 정하면 넓은 터치 기기에서 당겨서 새로고침이 꺼진다).
- **키보드 단축키 힌트(`Kbd`)는 `pointer-coarse:hidden`으로 숨긴다** — `md:` 같은 폭 조건만으로 띄우지 않는다.
  태블릿 세로(갤럭시 탭 S6 Lite 약 800px 추정)는 폭이 md 이상이라 데스크톱 배치인데 입력은 터치여서, 폭만 보던
  `/`·`⌘ + Enter` 힌트가 키보드 없는 화면에 떴다(2026-10-28). 키보드 존재를 알려 주는 미디어 기능은 없어서 주 입력이
  터치인지로 판정하고, 키보드를 붙인 태블릿에서도 숨는 것은 받아들였다(사용자 결정). 선례:
  `src/widgets/layout/navbar/ui/NavbarSearch.tsx`, `src/features/comment/create/ui/CommentForm.tsx`, 회귀는
  `e2e/tablet-input.mobile.spec.ts`가 잡는다.
- **예외 — 카드 그리드 열 수는 뷰포트 브레이크포인트로 정하지 않는다.** 앱 사이드바·폴더 사이드바처럼
  목록 옆에서 폭을 가져가는 레이아웃이 있으면 뷰포트 기준 `md:grid-cols-2 lg:grid-cols-3`는
  실제로 그리드가 받는 폭을 반영하지 못해 카드가 찌그러진다(2026-09-29, PostCard 푸터
  줄바꿈으로 실측). `PostList`·`BookmarkPostList`는 `useWindowGridVirtualizer`
  (`src/shared/hooks/useWindowGridVirtualizer.ts`)가 목록 컨테이너를 `ResizeObserver`로
  직접 측정해 `minColumnWidth` 기준으로 열 수를 계산한다 — 새 카드 그리드를 추가할 때도
  이 훅을 재사용한다.

## 모바일 규약

### 터치 타깃

- 상호작용 요소(버튼, 링크, 아이콘 버튼)는 주 입력이 터치인 기기에서 최소 44px — 휴대폰뿐 아니라 md 이상
  폭의 터치 태블릿도 포함한다.
- 데스크톱 밀도를 유지해야 하면 `min-h-11 md:pointer-fine:min-h-0` 형태로 넓은 폭이면서 마우스일 때만
  되돌린다. `md:min-h-0`처럼 폭만 보면 태블릿 세로(갤럭시 탭 S6 Lite 약 800px 추정)에서 댓글 버튼이
  20px로 줄었다(2026-10-28, 선례: `CommentItem.tsx`·`LikeCommentButton.tsx`·`BookmarkFolderSelectDialog.tsx`·
  `PostCreateBookmarkFolderField.tsx`).
- 입력 요소(`input`/`textarea`) 폰트는 16px 이상 유지 — 작으면 iOS Safari가 포커스 시 자동 확대(줌)한다. `Textarea`는 `text-base md:text-sm`으로 이미 이 기준을 지킨다.

### 하단 고정 요소 충돌 규칙

`BottomTabBar`(`src/widgets/layout/bottom-tab-bar/ui/BottomTabBar.tsx`)는:

```
// nav
md:hidden fixed bottom-0 inset-x-0 z-nav border-t bg-bg-layer-basement pb-[env(safe-area-inset-bottom)]
// 내부 div — 실제 높이는 여기서 결정된다
flex h-16
```

그 위에 새 고정 UI를 띄울 때:

- 탭바를 피해서 쌓으려면 `bottom-[calc(4rem+env(safe-area-inset-bottom))]`
- 탭바를 덮어야 하면(예: 전체화면 모달·확장 입력바) `z-scrim`(55) 이상 토큰을 쓴다

`AppLayout`(`src/app/layouts/app-layout/AppLayout.tsx`)의 `main`은 하단 패딩이
`pb-28`(모바일)·`md:pb-16`(데스크톱)으로 이미 탭바 높이를 확보해 놓았다 — 새로
스크롤 영역을 만들 때 이 값을 다시 계산하지 않아도 된다.

### 토스트 오프셋

`--toast-offset-bottom`의 기본값 24px은 토큰 CSS(`packages/ui/src/styles/tokens.css`)에 있고, 모바일 값은 `src/app/globals.css`가
탭바 높이를 피해 덮어쓴다:

```css
/* globals.css */
:root {
  @variant max-md {
    --toast-offset-bottom: calc(4rem + env(safe-area-inset-bottom) + 0.75rem);
  }
}
```

하단에 탭바보다 높은 고정 UI(예: 확장형 입력바)를 추가하면, 그 UI가 떠 있는 동안만 이 변수를 늘리고 숨김/언마운트 시 되돌린다. 선례: `useCommentComposer.ts`(댓글 작성 바·시트. ResizeObserver로 실측 높이만큼 조정, CSS로 숨기는 동안엔 가드절로 기본값을 되돌림 — `offsetHeight`가 0이 되어 어긋나는 것을 막는다).

높이가 정해진 시트가 이미 이 값을 쓰는 바 위에 겹쳐 열리면 JS로 바꾸지 않는다 — 닫을 때 바의 값을 되살려야 한다. 시트에 표식을 달고 `globals.css`의 `:root:has(...)` 규칙으로 덮는다. 선례: 북마크 폴더 시트의 `data-lift-toast`(`BookmarkFolderSelectDialog.tsx`, `docs/BOOKMARK.md` §5 "창이 열려 있는 동안의 토스트 자리"). 시트가 커서 위에 토스트가 들어갈 자리가 없으면 화면 맨 위로 보낸다. 선례: 신고 창의 `data-toast-to-top`(`GlobalReportDialog.tsx`, `docs/POST.md` §5 "신고하기").

### 모바일 선례 파일

| 패턴                                  | 파일                                                                                  |
| ------------------------------------- | ------------------------------------------------------------------------------------- |
| 하단 고정 + safe-area                 | `src/widgets/layout/bottom-tab-bar/ui/BottomTabBar.tsx`                               |
| 접힘/펼침 하단 sticky 입력바          | `src/features/comment/create/ui/CommentComposer.tsx`                                  |
| 폭 경계에서 안 보이게 된 구역 남기기  | `src/pages/bookmark/hooks/useHeldBookmarkRegions.ts`                                  |
| 모바일 전용 풀스크린 오버레이         | `src/widgets/layout/navbar/ui/RecentSearchPanel.tsx`                                  |
| 터치 제스처(pull-to-refresh)          | `src/widgets/post/post-list/ui/PostList.tsx` + `src/shared/hooks/usePullToRefresh.ts` |
| 모바일 링크 동작 분기(`target=_self`) | `src/shared/ui/elements/MarkdownContent.tsx`                                          |

## 데스크톱 규약

### hover와 밀도

- 데스크톱은 마우스 hover 상태를 쓸 수 있다(모바일엔 없음) — `hover:` 클래스는 데스크톱 상호작용의 기본.
- 모바일에서 넓힌 터치 타깃(`min-h-11` 등)은 `md:pointer-fine:min-h-0`처럼 되돌려 데스크톱 밀도를 원래대로
  유지한다(위 "터치 타깃" — 폭만 보면 터치 태블릿까지 줄어든다).
- **hover로만 드러나는 요소(`opacity-0 group-hover:opacity-100`)에는 `focus-visible:opacity-100`과
  `pointer-coarse:opacity-100`을 함께 단다.** 터치 기기에는 hover가 없어 영영 안 보이고, 키보드로 포커스해도
  투명한 채라 포커스 테두리까지 안 보였다(2026-10-28, 북마크 폴더 ⋮ — 선례 `KebabMenu.tsx`의 `hoverReveal`).
- **hover 스타일이 있는 컨테이너 안에 드롭다운·셀렉트·팝오버 트리거를 두면 `hover:` 대신
  `hover-or-open:`(`globals.css`)을 쓴다.** `DropdownMenuContent`(`packages/ui/src/atoms/dropdown-menu.tsx`)
  등 팝업 콘텐츠는 Portal로 `<body>`에 렌더돼 커서가 메뉴로 들어가는 순간 컨테이너는 더 이상
  `:hover` 상태가 아니게 된다 — 메뉴를 열고 항목 위로 커서를 옮기면 카드가 원래대로 풀리는
  버그가 이 때문에 생긴다(2026-09-24, `PostCard.tsx`·`BookmarkFolderSidebar.tsx`에서 실제로 발견). `hover-or-open`은
  `:hover` 또는 `:has([aria-haspopup][aria-expanded="true"])`를 함께 보므로, 컨테이너 안의
  트리거가 열려 있는 동안에도 스타일이 유지된다. `hover:`처럼 `@media (hover: hover)` 안에서만
  적용되므로 모바일 동작은 바뀌지 않는다. 선례: `src/widgets/post/post-card/ui/PostCard.tsx`,
  `src/widgets/bookmark/folder-nav/ui/BookmarkFolderSidebar.tsx` — 둘 다 ⋮ 트리거 + `DropdownMenu` 셸을
  `packages/ui/src/elements/KebabMenu.tsx`(compound 컴포넌트, `hoverReveal` prop으로 부모
  `group` hover/열림 시에만 노출)로 통합해 쓴다.

### sticky vs fixed

- **데스크톱**은 문서 흐름을 유지하는 `sticky` 위주 — `Navbar`(`sticky top-0 z-nav`), `Sidebar`(`sticky top-0 h-screen`), `BookmarkPage`의 폴더 패널(`sticky top-[calc(var(--navbar-height)+1rem)] h-[calc(100vh-var(--navbar-height)-2rem)] self-start` — 2026-09-21, 원래 `top-4`만 쓰다 Navbar와 44px 겹치던 버그를 고치며 `top`을 조정하고, 폴더가 많을 때 자체 스크롤하도록 `h-[...]`도 추가했다. `docs/BOOKMARK.md` §10 참고).
- **화면 높이에 맞춘 sticky 요소는 부모 줄이 어디서 끝나는지 본다.** sticky는 부모(containing block) 안에서만 붙어 있다. 부모가 `AppLayout` main의 아래 여백(`md:pb-16`) 위에서 끝나면 맨 아래까지 내렸을 때 그 차이만큼 밀려 올라간다. `BookmarkPage`는 바깥 줄에 `-mb-16`, 게시글 칸에 `pb-16`을 줘 부모를 여백 끝까지 늘렸다(2026-10-27, 폴더 패널이 48px 밀려 "전체"가 상단바 뒤로 숨던 버그. `docs/BOOKMARK.md` §10).
- **모바일**은 뷰포트에 완전히 고정하는 `fixed` + safe-area 위주(위 "하단 고정 요소" 참고).
- 페이지 전체가 스크롤되는 단일 컬럼 레이아웃(게시글 상세 등)에서 데스크톱에 "상시 보이는 sticky 패널"을 새로 넣을지 고민될 때는, 화면 상단을 계속 차지하는 비용과 편의성을 저울질할 것 — 이 코드베이스는 지금까지 이런 경우 아래 "플로팅 버튼" 쪽을 택했다.

### 플로팅 버튼

우측 하단 플로팅 아이콘 버튼 자리(`fixed right-6 z-nav`, `rounded-full h-12 w-12
shadow-s4`, CSS transition + `setTimeout`으로 exit 애니메이션 동안 마운트 유지 —
framer-motion 아님, `package.json`에 없음)를 페이지별로 상호 배타적으로 나눠 쓴다.
세로 위치와 노출 조건은 컴포넌트별로 다르다:

| 컴포넌트                                       | 세로 위치                                   | 노출/게이트                                                                                                                       | 적용 페이지                                                                                              |
| ---------------------------------------------- | ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `packages/ui/src/elements/BackToTopButton.tsx` | `bottom-20 md:bottom-6`(모바일은 탭바 회피) | `window.scrollY > 300`. 상세에서는 `max-md:hidden` 감쌈으로 데스크톱만(모바일은 하단 댓글 바가 있고 버튼이 댓글 수정·삭제를 가림) | 글 등록·수정 제외 전역(`AppLayout.tsx`의 `showBackToTopButton`), 근거는 `docs/COMMENT.md` "맨 위로 버튼" |

상세의 "댓글 쓰기로 이동" 플로팅 버튼(`ScrollToCommentFormButton`)은 2026-10-27 맨 위로 버튼으로 바꾸며
지웠다 — 한 화면에 플로팅 버튼을 둘 쌓지 않는다(Material Design 3 FAB 가이드, 위 문서 참고).

새 플로팅 버튼이 필요하면 이 표에 어느 페이지에서 켜지는지부터 정하고, 기존 버튼과
같은 페이지에서 동시에 뜨지 않게 한다(`z-nav` 하나뿐이라 자리가 겹치면 시각적으로
충돌한다).

## z-index 사다리 (실측, 모바일+데스크톱 공용)

토큰 원본(`packages/ui/tokens/z-index.tokens.json`)이 8단계를 이름 있는 토큰으로 정의하고, `custom-tailwind/no-raw-z-index`
ESLint 룰이 `z-50` 같은 raw 숫자 클래스를 pre-commit에서 차단한다 — 아래 값은 참고용,
실제로는 토큰을 쓴다.

| 토큰        | 값  | 사용처                                                                                                                                                              |
| ----------- | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `z-raised`  | 10  | 카드 내부 오버레이 (`DropTargetOverlay.tsx`, `PostCard.tsx`), 필터 응답 대기 중 목록 위 오버레이(`PostList.tsx`), 새 댓글 보기 버튼(`NewCommentsButton.tsx`)        |
| `z-hitbox`  | 20  | 드롭 히트박스 (`DropTargetOverlay.tsx`)                                                                                                                             |
| `z-panel`   | 40  | `RecentSearchPanel`, `CommentComposer` 접힌 바, `CreatePostForm` 모바일 제출 바                                                                                     |
| `z-nav`     | 50  | `Navbar`(sticky top), `BottomTabBar`, 플로팅 버튼(`BackToTopButton`)                                                                                                |
| `z-scrim`   | 55  | `Sidebar` 모바일 오버레이, `CommentComposer` 펼친 시트                                                                                                              |
| `z-drawer`  | 60  | `Sidebar` 모바일 드로어                                                                                                                                             |
| `z-modal`   | 70  | `Dialog` 오버레이·콘텐츠(`packages/ui/src/atoms/dialog.tsx`) — 로그인 모달, 이미지 뷰어 등, `AlertDialog`(`packages/ui/src/atoms/alert-dialog.tsx`) — Alert/Confirm |
| `z-popover` | 80  | 팝오버 — `tooltip`/`dropdown-menu`/`select`/`popover`(`packages/ui/src/atoms/`), `RecentSearchDropdown.tsx`(widgets, 포털 아님)                                     |

`z-raised`/`z-hitbox`(10~20)는 카드 내부 지역 스택용이라 화면 고정 UI 사다리
(`z-panel`~`z-drawer`, 40~60)와 층이 다르다. 모달(`z-modal`)·팝오버(`z-popover`) 층은
고정 UI 사다리의 최상단 의도를 담고 있다 — 새 고정 UI에 `z-modal` 이상을 쓰지 말 것.
모달이 다른 고정 UI보다 항상 위에 뜨지 못하면(예: 이탈 확인창이 열린 드로어 뒤에
가리는 것) 사용자가 모달을 조작할 수 없게 된다.

## 화면 덮는 오버레이의 배경 스크롤 잠금

배경(main/document)을 완전히 덮는 새 T1 오버레이(모바일 사이드바 드로어·모바일 검색처럼
`docs/DECISIONS.md`가 분류한 것)를 만들 때는 배경 스크롤도 함께 잠가야 한다 — 그러지
않으면 오버레이 자신의 스크롤 영역을 끝까지 스크롤한 뒤 계속 스와이프할 때 배경으로
스크롤이 체이닝되고, 오버레이를 닫으면 배경이 조용히 다른 위치로 튀어 있는 버그가 난다.

- **`packages/ui/src/atoms/dialog.tsx`(Radix `Dialog`) 기반이면 아무것도 안 해도 된다** —
  `modal`(기본 `true`)일 때 내부적으로 `react-remove-scroll`을 걸어 자동으로 잠긴다.
- **순수 `<div>`로 직접 짠다면 `RemoveScroll`(`react-remove-scroll`)로 직접 감싼다** —
  `Dialog`가 내부에서 쓰는 것과 같은 라이브러리를 그대로 재사용한다(#125에서
  `package.json`에 직접 의존성 `2.7.2`로 핀해 뒀다 — Radix 전이 의존성에 기대지 않는다).
  ```tsx
  <RemoveScroll as={Slot} allowPinchZoom>
    <div className="...">...</div>
  </RemoveScroll>
  ```
  `as={Slot}`(`@radix-ui/react-slot`)을 쓰면 별도 wrapper DOM이 안 생긴다. 오버레이의
  스크롤 영역과 시각적 덮개가 같은 요소면 `shards`는 필요 없다. 배경(백드롭)과 실제
  콘텐츠 패널이 DOM상 형제로 분리돼 있다면(예: `Sidebar` 모바일 드로어의 백드롭+`aside`)
  `shards={[패널ref]}`로 패널을 Lock의 일부로 지정해 패널 안쪽 스크롤은 허용해야 한다 —
  선례: `RecentSearchPanel.tsx`(shards 불필요, 자기 자신이 스크롤 영역), `Sidebar.tsx`
  (백드롭에 `shards={[drawerRef]}`).
- 근거·검토한 대안은 [`docs/DECISIONS.md`](../../../docs/DECISIONS.md) "2026-09-17 — T1
  오버레이 배경 스크롤 잠금" 참고.

## 점검 항목

- 375px 뷰포트에서 가로 스크롤 0
- `md:` 이상에서 기존 데스크톱 레이아웃과 시각적으로 동일(반대로 모바일 전용 요소가 데스크톱에 새지 않는지도 확인)
- 고정 UI가 탭바·토스트·다른 플로팅 버튼과 겹치지 않음
- 모바일 터치 타깃 44px, 입력 폰트 16px 이상
- 데스크톱 hover 상태가 자연스럽게 동작
- hover 컨테이너 안에 드롭다운·팝오버가 있다면 `hover:` 대신 `hover-or-open:`을 썼는가
