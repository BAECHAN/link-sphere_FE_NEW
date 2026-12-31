# 키보드 초점 표시를 파란 테두리로 바꾸기

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #927 · 2026-12-31 대조 · 이탈 2 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 이탈(승인됨): 선의 굵기와 틈을 `:focus-visible`이 아니라 모든 요소에 두고, `:focus-visible`은 실선만 켠다. 모든 속성에 전환을 건 버튼에서 선이 자라며 나타나기 때문이다. 보이는 모양은 계획과 같다
- 이탈(승인됨): 자르는 상자의 클래스를 `**:focus-visible:-outline-offset-2` 대신 `**:-outline-offset-2`로 줬다. 위와 같은 이유이고 보이는 모양은 계획과 같다
- 계획에 없던 변경(승인됨): 선이 잘리는 곳이 둘 더 나와(종을 누르면 나오는 알림 목록, 폰 하단 탭) 안쪽에 그렸다
- 계획에 없던 변경(승인됨): 선택 상자가 마우스로 누르면 손을 뗄 때 열린다. 마우스로 열어도 선이 나오던 것을 막으려는 것이고, 누른 채 끌어서 고를 수는 없게 됐다
- 계획에 없던 변경(승인됨): 토스트와 그 안의 버튼에 선을 되살렸다. sonner의 CSS가 기본 규칙을 이겨 선이 나오지 않았다
- 계획에 없던 변경(필수): 메뉴 버튼을 누르면 버튼이 초점을 받게 했다. 받지 못하면 마우스로 연 메뉴에도 선이 나왔다
- 계획에 없던 변경(필수): 폴더 고르는 창의 맨 아래 줄도 안쪽에 그리고, 링이 없어져 쓰이지 않는 그림자 전환을 지웠다
- 계획에 없던 변경(보강): 초점 표시 검사를 화면 접근성 검사에 넣어 계획보다 많은 화면을 본다. Tab을 누르는 대신 요소마다 초점을 준다
- 계획에 없던 변경(보강): 문서 동기화 — 토큰 설명, 계약 테스트의 이유 글, 스토리 주석, 선택 상자 문서, 계획 색인
- 숫자 정정: 계획의 "고친 뒤" 대비는 시안의 버튼·링크 값이다. 최종 코드로 모든 화면을 재면 가장 낮은 곳이 밝은 테마 3.4:1, 어두운 테마 4.7:1이다

<!-- plan-result:end -->

> 버튼, 링크, 입력칸, 메뉴 항목이 초점을 받으면 흐린 회색 대신 파란 2px 선을 보여 준다. PR 하나이고 API와 데이터는 바꾸지 않는다.

## Context

키보드로 이동할 때 지금 위치를 알려 주는 표시가 너무 흐리다. 원인은 회색 테두리를 반투명(50%)으로 그리는 것이다. shadcn 기본값과 같다.

기준은 이렇다.

- 국내 KWCAG 2.2의 6.1.2는 초점이 "시각적으로 구별"돼야 한다고만 하고 숫자가 없다. 참고 부속서는 버튼·링크·입력칸에 3:1 이상을 안내한다([비공식 사본](https://a11ykr.github.io/kwcag22/), 표준 원문은 직접 읽지 않았다).
- WCAG 2.2 [1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)(AA)은 초점 표시에도 3:1 이상을 요구한다.

| 대상 | 지금 대비(밝음 / 어두움) | 고친 뒤 |
| --- | --- | --- |
| 버튼, 링크 | 1.54 / 1.87 | 파란 2px, 바깥으로 2px 틈. 4.4~4.6 / 6.3~7.5 |
| 입력칸 | 2.05 / 2.5~2.6 (가장 진한 1px 선) | 회색 테두리 자리가 파란 2px 선 하나로 바뀐다 |
| 메뉴에서 화살표로 고른 항목 | 1.09 / 1.18 (바탕색만) | 회색 바탕은 두고 안쪽에 파란 2px 선 |
| 최근 검색어에서 화살표로 고른 칸 | 1.14 (밝음만 잼) | 옅은 파란 바탕은 두고 안쪽에 파란 2px 선 |

버튼·링크·입력칸의 "지금" 값은 가짜 데이터로 띄운 화면을 찍어 쟀고, 메뉴 항목은 색 값으로 계산했다. "고친 뒤"의 숫자는 시안을 찍어 잰 값이다.

버튼, 링크, 메뉴는 주로 키보드로 쓸 때만 달라진다. 입력칸은 마우스나 터치로 눌러도 보여서 모든 사용자에게 달라진다.

## 대화와 달라진 점

없음

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 색과 모양 | 파란 2px 선과 2px 틈 (**사용자**) | 당근 SEED와 같은 모양이다. 진한 회색은 어두운 화면에서 3.5:1로 여유가 적고, 검정은 입력칸에서 강한 이중선으로 보인다 |
| 메뉴 항목 | 파란 안쪽 선 (**사용자**) | 왼쪽 막대는 둥근 모서리에서 휘고, 파란 바탕은 "삭제"의 빨간 글자를 지운다 |
| 입력칸 | 테두리에 붙인 선 하나 (**사용자**) | 틈을 두면 회색 선과 파란 선이 겹쳐 보인다 |
| 최근 검색어 | 지금 바탕에 선을 더함 (**사용자**) | 2026-12-19에 고른 바탕은 그대로 둔다 |
| "새로운 기능" 화면 | 올리지 않음 (**사용자**) | 새 기능이 아니라 보이는 정도를 바로잡는 일이다 |
| 선이 잘리는 네 곳 | 안쪽에 그린다 (Claude, 질문 전에 알림) | AI 요약 버튼, 북마크 왼쪽 폴더 목록, 폰 폴더 카드, 북마크 폴더 고르는 창이다. 상자가 넘친 부분을 자른다. 로그인한 화면 12개와 폴더 창을 폰과 컴퓨터 폭으로 훑어 찾았다. 로그인·가입 화면과 댓글이 있는 화면은 아직 못 봐서 새 e2e로 본다 |
| 계정 삭제 버튼 | 다른 버튼과 같은 파랑 (Claude, 질문 전에 알림) | 지금의 옅은 빨강은 1.44:1이다 |
| 창의 닫기(X) 버튼 | 키보드로 쓸 때만 보이고, 그때는 흐림 70%를 푼다 (Claude, 질문 전에 알림) | 흐림을 두면 파란 선의 대비도 함께 떨어진다 |
| 오류가 난 입력칸 | 초점이 있는 동안 파랑 대신 **빨간 2px 선** (Claude) | 선이 테두리를 덮으므로 파랑으로 그리면 입력하는 동안 빨간 테두리가 사라진다. 지금도 초점이 있을 때 빨갛다 |
| 그리는 자리 | 토큰 CSS의 기본 규칙 하나로 모은다 (Claude) | 지금은 부품 아홉 곳이 같은 클래스를 되풀이하고 링크는 브라우저 기본 선을 쓴다. 부품마다 고치면 링크와 새 부품이 빠진다 |
| 색 이름 | 기존 `stroke.focus-ring`의 값만 바꾼다 (Claude) | 밝음 `blue.600`, 어두움 `blue.400`. 안내 색과 같은 값이고, 새 이름을 만들 필요가 없다 |
| 패키지 변경 등급 | `patch` (Claude) | `changelog-release` skill이 대비 미달을 바로잡는 변경을 `patch`로 정한다 |

새로 만드는 부품, 훅, 함수는 없다.

## 세부 계획

실패하는 e2e를 먼저 쓰고 고치기 전의 실패 출력을 남긴다. 기준은 `origin/main`(#922 포함)이고 새 워크트리에서 한다.

```mermaid
flowchart TD
  Token["색 토큰 stroke.focus-ring<br/>회색 → 파랑"] --> Base["tokens.css 기본 규칙<br/>:focus-visible = 2px 선 + 2px 틈"]
  Base --> A["버튼, 링크, 체크박스, 스위치, 라디오<br/>그대로 받음"]
  Base --> B["입력칸, 여러 줄 입력, 선택 상자<br/>테두리에 붙임, 오류면 빨강"]
  Base --> C["메뉴 항목, 잘리는 네 곳<br/>안쪽에 그림"]
```

| 위치 | 변경 내용 |
| --- | --- |
| `packages/ui/tokens/color.tokens.json`, `color.dark.tokens.json` | `stroke.focus-ring`을 `blue.600`, `blue.400`으로 |
| `packages/ui/tokens/components/button.tokens.json`, `button.dark.tokens.json`, `packages/ui/scripts/build-tokens.js` | 삭제 버튼의 `focus-ring` 토큰과, 이제 쓰이지 않는 `STATIC_UTILITIES`의 `focus-ring` 줄을 지운다. `pnpm tokens`로 생성물을 다시 만든다 |
| `packages/ui/src/styles/tokens.css` | `*`의 선 색에서 `/50`을 떼고, `@layer base`에 `:focus-visible` 규칙(실선 2px, 틈 2px)을 둔다 |
| `packages/ui/src/atoms/`의 `button`, `badge`, `checkbox`, `switch`, `elements/form/FormRadioGroup` | `outline-none`과 `focus-visible:ring-*`·`border-*`를 지운다. 틀린 상태의 빨간 테두리는 두고, 링이 없어져 쓰이지 않는 `aria-invalid:ring-*`는 지운다 |
| `packages/ui/src/atoms/`의 `input`, `textarea`, `select`(여는 버튼) | 위와 같이 지우고 `-outline-offset-1`과 `aria-invalid:outline-stroke-critical-solid`를 준다 |
| `packages/ui/src/atoms/`의 `dropdown-menu`(항목 네 종류), `select`(항목) | `outline-hidden`을 지우고 `-outline-offset-2`를 준다 |
| `packages/ui/src/atoms/`의 `dialog`, `alert-dialog` | 닫기 버튼의 `focus:ring-*` 상수를 지우고 `focus-visible:opacity-100`을 준다. 린트 예외 주석도 없어진다 |
| `packages/ui/src/elements/SearchInput.tsx`, 헤더의 `NavbarSearch.tsx`·`MobileNavbarSearch.tsx` | 덧칠한 `focus:ring-*`를 지운다. 목록으로 옮겼을 때 선을 끄는 것은 `data-list-focused:outline-none`으로 바꾼다 |
| `src/widgets/layout/navbar/ui/RecentSearchDropdown.tsx` | `activeCellClass`에 안쪽 파란 선을 더한다 |
| `PostCard.tsx`(AI 요약 상자), `BookmarkFolderSidebar.tsx`, `MobileBookmarkFolderList.tsx`(폴더 카드), `BookmarkFolderSelectDialog.tsx`(목록과 "새 폴더 만들기") | 자르는 상자에 `**:focus-visible:-outline-offset-2` 하나를 준다. 안에 버튼이 늘어도 함께 적용된다 |
| `e2e/focus-indicator.cases.ts`와 스펙 두 개 (신규) | 아래 "검증 방법" 2의 항목 |
| `docs/DESIGN-SYSTEM.md` | "키보드 초점 표시" 소절(모양, 안쪽에 그리는 기준, 기각한 안). "부품에 남는 것"과 닫기 버튼 설명, SearchInput 덧칠 한계의 초점 부분을 고친다. 실측 기록은 고치지 않는다 |
| `docs/SEARCH.md` §5·§11, `docs/TESTING.md`, `design-tokens` skill, 부품 문서(`.mdx`)와 주석 | 링을 말하는 문장을 고친다. `docs/DESIGN-TOKENS.md`는 생성된다 |
| `.changeset/`(신규), `CHANGELOG.md`, `docs/plans/2026-12-31-focus-indicator-blue.md`(신규) | `patch`, `[Unreleased]`의 `Fixed`, 이 계획의 사본. `pnpm docs:index`로 색인을 다시 만든다 |

## 영향 범위

- 초점을 받는 모든 요소. 브라우저가 기본 선을 그리던 링크도 같은 파란 선이 된다.
- 공용 UI 패키지를 쓰는 관리자 사이트는 `@baechan/ui` 2.1.0에 고정돼 있어 버전을 올릴 때 바뀐다.
- 윈도우 고대비 모드에서는 그림자인 링이 사라졌는데, 실제 선으로 바뀌어 따로 처리하지 않아도 보인다.
- 바뀌지 않는 것: 마우스를 올렸을 때의 색, 오류 문구와 테두리, 댓글 폼에 파일을 끌어 올 때의 검은 테두리, 초점이 옮겨 가는 순서, 요소의 크기와 자리.

## 검증 방법

1. `pnpm type-check`, `pnpm test:related`, `pnpm lint`, `pnpm check:deps`, `pnpm check:docs`, `pnpm build:example`
2. 새 e2e(가짜 API, 폰과 컴퓨터, 밝은·어두운 테마)
   - 피드, 댓글이 있는 글, 링크 공유, 북마크, 내 정보, 로그인, 가입 화면을 Tab으로 돌며 초점을 받은 요소마다 2px 실선이고 선과 주변 색의 대비가 3:1 이상이다
   - 선이 상자 가장자리에 잘리지 않는다. 북마크 폴더 고르는 창도 본다
   - 메뉴를 키보드로 열면 고른 항목에 선이 있고, 마우스로 열어 올리면 없다
   - 버튼은 마우스로 누르면 선이 없고, 입력칸은 있다. 오류가 난 입력칸은 빨간 선이다
   - 헤더 검색에서 화살표로 목록에 들어가면 입력칸의 선이 꺼지고 고른 칸에 선이 생기며, 돌아오면 반대가 된다
3. 닿은 기존 e2e: `navbar-search-*`, `bookmark-folder-*`, `dialog-*`, `dropdown-menu-*`, `sidebar-drawer-focus`, `page-a11y`, `touch-targets`, `post-card-*`. Storybook 테스트는 PR CI가 돈다
4. 시안과 같은 자리를 밝은·어두운 테마로 찍고, 오류가 난 입력칸과 알림(토스트)도 함께 찍어 **대조 전에** 보여 준다. Tab으로 이동하는 모습을 녹화한다
5. `plan-verifier`로 계획과 대조한 뒤 PR을 연다. 병합은 사용자 승인을 받고, 병합 뒤 배포 성공을 확인한다

**완료 조건**: Context 표의 "고친 뒤"가 새 e2e와 화면으로 확인되고 PR CI의 `check`·`e2e`가 통과한다. 기존 테스트의 기대값은 바꾸지 않는다. 병합 뒤 그 커밋의 배포가 성공한다.

**멈추고 묻는 조건**: 위 네 곳 말고도 선이 잘리는 데가 나와 모양을 바꿔야 하거나, 파란 바탕 위처럼 3:1을 못 채우는 자리가 나오면 고치기 전에 묻는다.

## 남은 것

- 실제 윈도우 고대비 모드와 실기기는 자동 브라우저로 확인하지 못한다. 고대비는 브라우저의 강제 색상 흉내로만 본다. 확인 이슈는 열지 않는다.
- 초점이 없을 때의 입력칸 테두리(대비 1.25 안팎)는 이번에 고치지 않는다. 2026-11-28에 알고 정한 한계다.
