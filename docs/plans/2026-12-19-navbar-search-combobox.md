# 헤더 검색 최근 검색어: 입력 중 거르기 · 단축키 안내 · 목록 시각 초점

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(.claude/CLAUDE.md "계획과 PR 본문"). 아래는 승인된 계획 원문 -->

## 구현 결과

> #774 · 2026-12-19 대조 · 이탈 1 · 미구현 0 · 이탈은 병합 전에 고침 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 이탈 → 고침: 맞는 최근 검색어가 없어 목록이 안 보이는 채 Esc를 누르면 입력이 비면서 전체 목록이 열렸다. 계획은 ESC 2단계를 바꾸지 않기로 했다. 글자를 치거나 초점이 오면 열림 상태를 늘 켜 둔 탓이라, 그때 보일 줄이 있을 때만 켜게 고쳤다. 같은 원인으로 0개인 채 초점이 있을 때 다른 탭에서 검색어가 생기면 저절로 열리던 것도 함께 막혔다
- 시안에서 정한 것: 고른 칸 강조는 세 시안 가운데 옅은 파란 바탕(흰 바탕과 대비 1.14:1), 안내 줄은 ←→를 넣은 문구
- 계획 문구와 다른 것(이탈 아님): 기존 테스트 "입력을 시작하면 닫히고, 다 지우면 다시 열린다"는 고치지 않았다. 친 글자가 최근 검색어와 맞지 않아 새 규칙에서도 성립하고, "맞는 것 없음 → 닫힘" 확인도 이 테스트가 맡는다
- 계획에 없던 변경(승인됨): 거르는 중에는 "모두 지우기"뿐 아니라 "최근 검색" 제목 줄도 뺌
- 계획에 없던 변경(필수): 입력창 `aria-autocomplete`를 `none`에서 `list`로 바꿈. 거른 목록을 보여 주게 되어서다
- 계획에 없던 변경(필수): 안내 줄의 키 글자를 `TEXTS.shortcuts`에 둠. JSX에 글자를 직접 쓸 수 없어서다
- 계획에 없던 변경(보강): `docs/SEARCH.md` §11 남은 것 두 항목(강조 대비, 폰 화면은 거르지 않음)과 `docs/FE-ARCHITECTURE.md` §29의 전체 코드 점검 문단
- 계획에 없던 변경(보강): 문서 동기화 — `docs/SEARCH.md` §5 열림 조건 문장·§7 줄 번호·§10 옛 위치 표기와 새 시행착오 항목, React Spectrum 링크를 공식 사이트 주소로
- 계획에 없던 변경(보강): PR의 뮤테이션 검사가 짚은 리듀서 단위 테스트 6개(가운데 줄에서 ↑, 닫힌 상태의 ↑, ← 등). 동작은 그대로

<!-- plan-result:end -->

## Context

PC 헤더 검색(`NavbarSearch`)을 쓰다 사용자가 세 가지 불편을 보고했다(2026-12-19).

1. 글자를 치면 최근 검색어 목록이 닫힌다. 한 글자라도 치면 `setIsOpen(false)`가 된다(`NavbarSearch.tsx:107-122`).
2. 화살표·Enter·Esc·←→로 목록을 조작할 수 있는데, 화면에는 `/` 표시 하나만 있다.
3. ↓로 목록에 들어가도 입력창의 초점 테두리가 그대로이고, 고른 줄은 흰 바탕(`oklch(1 0 0)`) 위에 `bg-bg-transparent-pressed`(`oklch(0.97 0 0)`)로만 바뀐다. 그래서 어디로 옮겼는지 보이지 않는다(`RecentSearchDropdown.tsx:100-102`).

함께 물은 것: 두 부품(`NavbarSearch`·`RecentSearchDropdown`)을 하나로 합치는 게 나은가. 사용자는 다음에 같은 기능을 만들 때
참고할 정석을 원했다. 바꾸는 비용은 따지지 않는다.

폰 검색 화면(`RecentSearchPanel`)은 입력과 상관없이 전체 목록을 보여 주고 키보드 이동이 없다. 이번 범위가 아니다.

```mermaid
flowchart LR
  A["입력창 글자 변경·초점·↓"] -->|"dispatch(action)"| R["reducer<br/>열림·고른 줄 계산"]
  R --> S["상태: isOpen · activeRow · activeCol"]
  S --> V["렌더 중 계산:<br/>거른 목록 = 입력값을 포함한 최근 검색어<br/>목록 보임 = 열림 && 거른 목록 1개 이상<br/>시각 초점 = 고른 줄 있음 ? 목록 : 입력창"]
  V --> I["입력창: 목록에 시각 초점이면 초점 링 끔"]
  V --> D["드롭다운: 거른 줄 · 고른 줄 강조 · 단축키 안내 줄"]
```

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 부품 구조 | 입력창 부품과 드롭다운 부품 **둘을 유지**한다 | APG는 콤보박스를 _"연결된 팝업을 가진 입력 위젯"_ (번역)으로 정의하고 두 요소를 `aria-controls`로 잇는다([APG](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)). react.dev "Thinking in React"는 _"컴포넌트는 이상적으로 한 가지만 신경 써야 한다. 커지면 더 작은 하위 컴포넌트로 나눠야 한다"_ (번역, [원문](https://react.dev/learn/thinking-in-react)). React Aria·Headless UI·Downshift도 입력과 팝업을 따로 둔다. 기각: 한 파일로 합치기(관심사 분리에 어긋남) |
| 상태 다루는 법 | 열림·고른 줄 상태(`useState` 3개, 처리기 7곳에서 바뀜)를 **`useReducer` 순수 함수 하나로 모은다**. 이 레포 첫 사용이다(신규 관례) | react.dev: _"여러 이벤트 처리기에 흩어진 상태 업데이트가 많은 컴포넌트는 감당하기 어려워질 수 있다. 이럴 때 모든 상태 업데이트 로직을 컴포넌트 밖의 함수 하나, 리듀서로 모을 수 있다"_ (번역, [원문](https://react.dev/learn/extracting-state-logic-into-a-reducer)). 같은 문서는 리듀서가 _"컴포넌트에 의존하지 않는 순수 함수"_ (번역)라 따로 시험할 수 있다고 쓰고, _"취향의 문제"_ (번역)라고도 쓴다. Downshift는 `stateReducer`, Headless UI는 상태 기계(`combobox-machine`)로 상태 전이를 한곳에 모은다. 기각: `useState` 유지(이번 ①③으로 처리기마다 조건이 더 늘어남) |
| 커스텀 훅으로 뺄지 | **빼지 않는다**. 리듀서는 순수 함수 파일로 두고, 컴포넌트가 `useReducer`로 부른다 | react.dev "When to use custom Hooks"는 _"자잘하게 겹치는 코드마다 커스텀 훅을 뽑을 필요는 없다"_ (번역)고 하고, 한 번만 쓰이는 경우의 이유로 Effect·외부 시스템 숨기기를 든다([원문](https://react.dev/learn/reusing-logic-with-custom-hooks)). 이 컴포넌트에는 Effect가 없다. React Spectrum이 상태 훅·동작 훅·화면으로 나누는 이유는 _"디자인 시스템 사이에서 동작을 다시 쓰기 위해"_ (번역, [architecture.mdx](https://github.com/adobe/react-spectrum/blob/main/packages/dev/docs/pages/architecture.mdx))이고, 이 위젯은 다시 쓰지 않는다 |
| 거른 목록을 상태로 둘지 | 두지 않는다. 입력값과 최근 검색어로 렌더 중에 계산한다 | react.dev "Choosing the State Structure"의 중복 상태 피하기 원칙([원문](https://react.dev/learn/choosing-the-state-structure), 인용 문장은 구현 때 확인해 SEARCH.md에 단다) |
| ① 입력 중 목록 | **부분 일치**로 거른다. 대소문자와 앞뒤 공백은 무시한다. 입력값이 있는 채 클릭이나 ↓로 열 때도 **늘 입력값으로 거른다**. 맞는 게 없으면 닫는다. 거르는 중에는 "모두 지우기"를 숨긴다(↑는 첫 줄에서 입력창으로) | 사용자 선택(2026-12-19). APG 목록 자동완성 예제는 앞글자 일치로 거른다(`combobox-autocomplete.js`의 `filterOptions`, 직접 받아 확인). 한국어 검색어는 뒤쪽 낱말로 찾는 경우가 많아 부분 일치를 골랐다. 2026-11-19에 같은 안을 고르지 않았던 결정을 이번에 사용자가 바꿨다(그때 걱정한 서버 요청은 없다) |
| ② 단축키 안내 | 드롭다운 맨 아래에 한 줄을 둔다(`↑↓ 이동 · ←→ 삭제 · Enter 검색 · Esc 닫기`, 문구는 시안에서 확정). 터치 기기에서는 숨기고(`pointer-coarse:hidden`, 입력창 `/` 표시와 같은 방식), 화면 읽기 프로그램에는 `aria-hidden`으로 감춘다 | 사용자 선택. 기각: 초점마다 툴팁(매번 화면을 가림). `aria-hidden`은 내 판단이다 — 화면 읽기 사용자는 grid 역할과 `aria-activedescendant`로 이미 위치를 듣는다 |
| ③ 시각 초점 | APG 방식: 고른 줄이 있으면 입력창 초점 링을 끄고(`data-list-focused` 속성 + CSS), 고른 칸을 더 분명하게 강조한다. ↑로 입력창에 돌아오면 링이 다시 켜진다 | 사용자 선택. APG 예제 `setVisualFocusListbox`는 목록으로 들어가면 입력 묶음의 `focus` 클래스를 떼고, 고른 옵션에 위아래 2px 테두리와 바탕색을 준다(예제 JS·CSS 직접 받아 확인). 국내 기준(KWCAG 2.2)의 초점 표시 조항 원문은 계획 단계에서 찾지 못했다. 구현 때 다시 찾고, 못 찾으면 SEARCH.md에 그렇게 적는다 |
| PR 나누기 | PR 하나, 커밋 넷: ⓪ 리듀서로 옮기기(동작 동일) → ① 거르기 → ③ 시각 초점 → ② 안내 줄 | 사용자 선택은 "PR 하나, 커밋 셋"이었다. 부품 구조를 물은 뒤 ⓪이 더해졌다 |
| 기준 남기기 | `docs/FE-ARCHITECTURE.md`에 "상태 전이가 여러 처리기에 흩어지면 리듀서, 커스텀 훅은 재사용·Effect일 때" 절을 더하고 `.claude/CLAUDE.md` 패턴 표에 한 줄을 잇는다 | 사용자가 다음 구현 때 참고할 정석을 원했다 |

### 시안 후보 (반영 전 승인)

②③은 색·굵기·문구가 취향을 탄다. 커밋 ③② 전에 실제 Tailwind 클래스와 토큰으로 2~3안을 만들어 나란히 보여 주고, 사용자가 고른
안만 반영한다. 후보 축: 고른 칸 강조(바탕만 진하게 / 바탕 + 왼쪽 막대 / 바탕 + `stroke-focus-ring` 테두리), 안내 줄 문구와 위치.

## 세부 계획

| 위치 | 변경 내용 |
| --- | --- |
| `src/widgets/layout/navbar/utils/recent-search-combobox.ts` (신규) | 상태 타입, 액션(사용자 동작 하나에 하나: 초점·흐림·글자 변경·↓·↑·←·→·Esc·고름·지움·모두 지움), `recentSearchComboboxReducer`, 거르기 함수 `filterRecentSearches`. 선례 `widgets/post/post-list/utils/search-parser.ts`의 형식(케밥 이름·평범한 함수 export)을 따른다 |
| `src/widgets/layout/navbar/utils/recent-search-combobox.test.ts` (신규) | 리듀서·거르기 단위 테스트 |
| `src/widgets/layout/navbar/ui/NavbarSearch.tsx` | ⓪ `useState` 3개 → `useReducer`, 처리기는 `dispatch`만. ① 거른 목록·`isListOpen` 렌더 중 계산. ③ 입력창에 `data-list-focused`와 초점 링 끄는 클래스 |
| `src/widgets/layout/navbar/ui/RecentSearchDropdown.tsx` | ① 거른 목록을 받고, "모두 지우기" 보임 여부 속성. ③ 고른 칸 강조 클래스. ② grid 밖에 안내 줄(`Kbd` 사용) |
| `src/shared/config/texts.ts` | `recentSearch.keyboardHint.*` 키 추가 |
| `src/widgets/layout/navbar/ui/NavbarSearch.test.tsx` | `:299` "입력을 시작하면 닫히고…"는 요구가 바뀌어 기대값을 고친다(보고에 따로 적음). 새 테스트: 부분 일치, 대소문자 무시, 맞는 것 없음 → 닫힘, 입력값 있는 채 ↓ → 거른 목록, 거르는 중 "모두 지우기" 없음과 ↑ 이동, 고른 줄 있을 때 `data-list-focused`, 안내 줄 존재 |
| `docs/SEARCH.md` | §5 거르기·시각 초점·안내 줄·리듀서 구조와 근거, §6 상태 표(리듀서), §8 코드 지도, §9 검증 결과, 마지막 검토 날짜 |
| `docs/FE-ARCHITECTURE.md` · `.claude/CLAUDE.md` | 위 "기준 남기기" |
| `CHANGELOG.md` | `[Unreleased]` feat 항목 |
| 문서 색인 | `pnpm docs:index`로 다시 만든다 |
| `docs/plans/2026-12-19-navbar-search-combobox.md` (신규) | 이 계획의 스냅샷. 워크트리(`git log origin/main..main` 확인 뒤 `EnterWorktree`)에서 작업하고, PR 전에 plan-verifier로 대조한다 |

## 영향 범위

- `NavbarSearch`는 `Navbar.tsx`에서만, `RecentSearchDropdown`은 `NavbarSearch`에서만 쓰인다(구현 전 `pnpm graph:focus`로 확인).
- `texts.ts`는 키 추가만 한다.
- `packages/ui`는 고치지 않는다(changeset 불필요).
- 바꾸면 안 되는 것: 폰 `RecentSearchPanel` 동작, 제출·URL 동작(`submitQuery`), ESC 1·2단계, 닫힌 상태 ↓ 열기, 순환 없는 이동, `NavbarSearch.test.tsx`의 다른 단언 전부.

## 검증 방법

- 커밋 ⓪ 뒤: 테스트 파일을 고치지 않은 채 `pnpm test`가 통과한다(리팩터링이 동작을 바꾸지 않았다는 증거).
- 새 테스트는 거르기 조건을 일부러 깨서 한 번 실패하는지 확인한다.
- `pnpm type-check` · `pnpm test` · `pnpm lint` · `pnpm check:deps` · `pnpm check:docs`.
- `pnpm test:e2e e2e/navbar-search-clear.spec.ts`(기존 e2e).
- `browser-verification` skill로 녹화한다. 글자를 치면 거른 목록이 보이고, ↓에서 입력창 링이 꺼지며 줄이 강조되고, ↑로 돌아오면 링이 켜지고, 안내 줄이 보이는 모습이다.
- 완료 조건: 위 명령 전부 통과, 녹화 확인, PR CI 통과, 병합 뒤 배포 워크플로 success.

## 남은 것

- KWCAG 2.2 초점 표시 조항 원문 확인(구현 중).
