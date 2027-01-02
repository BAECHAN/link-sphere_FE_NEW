# 검색 단축키 `/`를 ⌘K / Ctrl+K로 바꾸기

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #938 · 2027-01-02 대조 · 이탈 0 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 이탈 → 보완함: 계획의 판단 방법(배경의 `aria-hidden`)으로는 ⋮ 메뉴가 걸리지 않아, 열린 메뉴를 직접 찾는 조건을 더함
- 계획에 없던 변경(승인됨): 한글을 조합하는 중에 누르면 조합이 끝난 직후에 초점을 옮김. 바로 옮기면 마지막 글자가 검색창에도 들어가는 것을 키 확인에서 찾음
- 계획에 없던 변경(보강): 문서와 주석 — `docs/SEARCH.md` §9 검증 기록, `RecentSearchDropdown.tsx` 주석

<!-- plan-result:end -->

> 글자 하나로 듣던 헤더 검색 단축키 `/`를 없애고 Mac은 ⌘K, Windows는 Ctrl+K로 바꾼다. 끄는 설정은 만들지 않는다.

## Context

헤더 검색창은 `/` 한 글자로 초점이 옮겨 가고, 끄거나 바꿀 방법이 없다. 음성 입력을 쓰거나 키를 잘못 누르기 쉬운 사람에게는 검색창이 갑자기 열릴 수 있다.

- **지금 동작**: `src/widgets/layout/navbar/ui/NavbarSearch.tsx:59`의 `useKeydown({ key: '/' })`. 입력 칸 밖이면 어느 화면에서나 켜져 있다. 헤더 검색창은 로그인과 상관없이 그려진다(`Navbar.tsx:119`).
- **기준**: [KS X OT0003 한국형 웹 콘텐츠 접근성 지침 2.2](https://www.rra.go.kr/ko/reference/kcsList_view.do?nb_seq=5247&nb_type=6)(국립전파연구원 게시 docx를 직접 읽음) 6.1.4. _"단일 문자 단축키(예: 대/소문자, 구두점, 기호 등 글자키나 숫자키 또는 특수문자키)를 제공하는 경우, 오류를 방지하기 위하여 다음 중 하나 이상을 충족해야 한다."_ 지금은 비활성화·재설정·초점 조건을 하나도 채우지 못한다.
- **끝 상태**: 글자 하나로 듣는 단축키가 없어 이 항목의 대상이 아니게 된다(원문이 "단일 문자 단축키"만 다룬다는 데서 나온 판단).

```mermaid
flowchart TD
  A["⌘K / Ctrl+K"] --> B{"대화창·메뉴가 열려 있나?"}
  B -->|예| C["아무 일도 하지 않음<br/>(브라우저 주소창으로도 안 감)"]
  B -->|아니요| D["검색창으로 초점 + 기존 검색어 전체 선택<br/>댓글을 쓰던 중이어도 같음, 쓰던 글은 남음"]
  E["/"] --> F["아무 일도 하지 않음<br/>(입력 칸에서는 글자로 들어감)"]
```

### 브라우저 키와 겹치는지

조사 에이전트와 검색 요약으로 본 내용이고, 실제 키 입력은 아직 재지 않았다.

| 브라우저 | ⌘K / Ctrl+K |
| --- | --- |
| Windows [Chrome](https://support.google.com/chrome/answer/157179?hl=en)·[Edge](https://support.microsoft.com/en-us/microsoft-edge/keyboard-shortcuts-in-microsoft-edge-50d3edab-30d9-c7e4-21ce-37fe2713cfad) | 주소창 검색. 같은 일을 하는 Ctrl+E는 남는다 |
| Mac Chrome·Edge·[Safari](https://support.apple.com/guide/safari/keyboard-and-other-shortcuts-cpsh003/mac) | 단축키 목록에 없다 |
| [Firefox](https://support.mozilla.org/en-US/kb/keyboard-shortcuts-perform-firefox-tasks-quickly) | Windows·Mac 모두 브라우저 검색 |
| 네이버 웨일 | 자료를 찾지 못했다 |

### 메뉴 단축키 작업과의 관계

2027-01-02 확인: `docs/plans/2027-01-02-menu-shortcut-hints.md`는 main에 없고 워크트리도 없다. 계획 초안만 있다.

- **키는 겹치지 않는다**(⌘⌥1·2·3, Ctrl+Shift+1·2·3). ⌘를 누르고 있다가 K를 누르면 그쪽 계획대로 배지가 사라진다.
- **겹치는 파일**: `texts.ts`의 `shortcuts`, `whats-new-entries.ts`, `whats-new.ts`, `e2e/tablet-input.mobile.spec.ts`, `docs/TESTING.md`, `CHANGELOG.md`, `docs/PLANS-INDEX.md`. 그쪽은 `useKeydown.ts`도 고친다.

## 대화와 달라진 점

- 대화창이 열려 있을 때: 처음에는 "입력 중에도 어디서나 검색창으로"라고 정했는데, 대화창·메뉴가 열려 있으면 무시하는 것으로 바꿨다. 창이 초점을 되돌리면서 한 줄 입력 칸의 글자를 전부 선택해, 다음 글자에 쓰던 내용이 지워지기 때문이다. 답(질문 2027-01-02 "달라진 점"): 창이 열려 있으면 무시.

## 판단이 필요했던 항목

### 사용자가 정한 것

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 방법 | `/`를 없애고 ⌘K / Ctrl+K로 바꾼다 | 처음부터 모두에게 안전하다. 끄는 스위치([GitHub](https://docs.github.com/en/get-started/accessibility/keyboard-shortcuts)·[Gmail](https://support.google.com/mail/answer/6594?hl=en) 방식)는 문제를 겪는 사람이 찾아 꺼야 하고, 비로그인용 자리가 따로 필요하다. 둘 다 두는 안은 처음에 `/`가 켜져 있어 같은 문제가 남는다. 잃는 것은 `/` 습관과 Windows·Firefox의 브라우저 검색 키다 |
| 입력 중 | 댓글 같은 입력 칸에서도 검색창으로 간다 | 끄면 Windows에서는 입력 중의 Ctrl+K가 브라우저 주소창으로 간다 |
| 표시 모양 | 시안 "나": `⌘ + K` / `Ctrl + K` | 댓글 버튼의 `⌘ + Enter`와 표기가 같다. "가"(`⌘K`)는 짧지만 표기가 달라진다. 운영 화면에서 잰 너비는 50px / 72px, 검색창 448px(화면 768px에서도 같음), 안내 문구 216px라 겹치지 않는다 |
| "새로운 기능" | 올린다(문구는 세부 계획) | `/`를 눌러도 반응이 없어지는 이유를 알린다 |
| 한글 자판 확인 | 구현 전에 사용자가 확인 페이지에서 ⌘K를 두 번 누른다 | 한글 조합은 자동 테스트로 만들 수 없다 |

### Claude가 정한 것

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 키 처리 | 기존 `useKeydown`을 그대로 쓴다: `{ key: 'k', ctrlKey: true }`, `{ ignoreInputFocus: false }` | Mac의 ⌘ 변환과 입력 칸 옵션이 이미 있다(`src/shared/hooks/useKeydown.ts:66-111`). 새 훅은 만들지 않는다 |
| 창이 열렸는지 판단 | 검색창이 `[aria-hidden="true"]` 안에 있으면 무시한다 | Radix 대화창·메뉴는 열릴 때 배경에 이 속성을 붙인다(`react-dialog` 1.3.5 `dist/index.mjs:184`, `react-menu`의 `dist/index.mjs:148`). 글자가 선택되는 원인은 `react-focus-scope` 1.3.4 `dist/index.mjs:62-71`·`265-272`(코드로 확인, 화면 재현은 e2e에서) |
| 화면 읽기 프로그램 | 검색창에 `aria-keyshortcuts`(`Meta+K` / `Control+K`)를 단다 | 메뉴 단축키 계획과 같은 방식이다 |
| 결정 기록 | `docs/SEARCH.md`에 적고 `docs/DECISIONS.md`에는 쓰지 않는다 | 되돌리기 쉬운 결정이다 |

## 세부 계획

워크트리에서 PR 하나로 한다. 시작 전에 `origin/main`에 메뉴 단축키가 병합됐는지 다시 본다.

### 0. 키 확인 (코드 수정 전)

스크래치패드에 확인 페이지를 만들어 사용자 Chrome에서 연다. 페이지는 여러 줄 입력 칸과 검색 칸을 두고, ⌘K를 받으면 검색 칸으로 초점을 옮기며 `key`·`code`·`isComposing`과 두 칸의 글자를 기록한다. 사용자는 한글을 다 친 뒤 한 번, 조합 중에 한 번 누른다.

| 결과 | 다음 |
| --- | --- |
| `key`가 `k`이고 글자가 제자리에 남음 | 그대로 진행 |
| `key`가 `k`가 아니고 `code`가 `KeyK` | `useKeydown`에 선택 항목 `code`를 더해 둘 중 하나가 맞으면 듣게 하고, 알린다 |
| ⌘K가 오지 않거나 마지막 글자가 검색 칸으로 딸려 감 | 멈추고 묻는다 |

### 1. 코드

| 위치 | 변경 내용 |
| --- | --- |
| `src/widgets/layout/navbar/ui/NavbarSearch.tsx:59-62` | 키를 ⌘K / Ctrl+K로 바꾸고 입력 칸에서도 듣는다. 창이 열려 있으면 콜백에서 바로 끝낸다 |
| 같은 파일의 `Input` | `aria-keyshortcuts`를 더한다. Mac 판정은 `PlatformUtil.isMac()`(`src/shared/utils/platform.util.ts`) |
| 같은 파일의 `Kbd` | 글자를 `TEXTS.shortcuts`에서 읽고, 정사각형 고정(`size-5`)을 높이 고정과 글자 너비로 바꾼다. `pointer-coarse:hidden`은 유지하고 주석의 `/`를 고친다 |
| `src/shared/config/texts.ts` `shortcuts` | `searchFocus: 'Ctrl + K'`, `searchFocusMac: '⌘ + K'`. 이름은 `commentSubmit`·`commentSubmitMac`을 따랐다 |
| `src/shared/config/whats-new-entries.ts`, `whats-new.ts` | 병합하는 날짜에 id `search-shortcut`을 올리고 `LATEST_WHATS_NEW_ID`를 바꾼다. 제목 "검색 단축키가 바뀌었어요", 본문 "⌘K(Windows는 Ctrl+K)를 누르면 어디서든 검색창으로 가요. 이제 / 키로는 열리지 않아요." 버튼은 없다 |

### 2. 테스트

실패하는 테스트를 먼저 쓰고, 고치기 전의 실패 출력을 남긴다.

| 위치 | 보는 것 |
| --- | --- |
| `NavbarSearch.test.tsx` | `/`로는 초점이 가지 않음, Mac ⌘K·Windows Ctrl+K로 초점과 전체 선택, 다른 입력 칸에서도 동작, 배경이 `aria-hidden`이면 무시, 표시 글자와 `aria-keyshortcuts` |
| 같은 파일 112행 | 기존 단언 `getByText('/')`를 새 표시로 바꾼다(요구가 바뀜, PR에 적는다) |
| `e2e/search-shortcut.spec.ts` (신규) | Mac·Windows 사용자 에이전트로 각각: 댓글을 쓰다 눌러도 쓰던 글이 남음, 로그인 창에서 이메일을 치다 누르고 이어 쳐도 글자가 남음, 알림 목록이 열린 상태, `/`는 반응 없음 |
| `e2e/tablet-input.mobile.spec.ts` | 힌트는 숨고 Ctrl+K는 동작하는 것으로 바꾼다(요구가 바뀜) |

### 3. 문서

| 위치 | 변경 내용 |
| --- | --- |
| `docs/SEARCH.md` | §5에 단축키 절(키를 고른 이유, 표준 원문, 겹치는 브라우저 키, 창이 열렸을 때). 387행 설명, §7 표, 1026행 알려진 한계, 밀린 줄 번호, "마지막 검토" |
| `docs/TESTING.md` e2e 표 | 태블릿 스펙 설명을 고치고 새 스펙 한 줄을 더한다 |
| `docs/FE-ARCHITECTURE.md` §32 | 메뉴 단축키가 먼저 병합돼 이 절이 있으면 표의 검색 줄을 고친다. 없으면 만들지 않는다 |
| `CHANGELOG.md` `[Unreleased]` | `/`가 없어지고 ⌘K로 바뀐 것 |
| `docs/plans/2027-01-02-search-shortcut-modifier.md`, `docs/PLANS-INDEX.md` | 계획 사본을 넣고 `pnpm docs:index`로 색인을 다시 만든다 |

## 영향 범위

- **바뀌는 것**: 헤더가 있는 모든 화면의 검색 단축키와 검색창 오른쪽 표시. 비로그인도 같다.
- **바꾸면 안 되는 것**: 최근 검색어 목록의 키보드 조작(↑↓·←→·Enter·Esc), 검색창 X 버튼, 폰 검색 화면, ⌘B, 댓글 ⌘Enter, `packages/ui`.
- **`useKeydown` 사용처**는 `NavbarSearch.tsx` 하나뿐이다(`git grep`으로 확인).
- **폰 폭에서는** 헤더 검색창이 숨어 있어 ⌘K가 아무 일도 하지 않는다. 지금의 `/`와 같다.
- API·DB·배포 순서에는 영향이 없다. 되돌릴 때는 PR 하나를 되돌린다.

## 검증 방법

**완료 조건**: 글자 하나로 검색창이 열리지 않고, ⌘K / Ctrl+K가 위 그림대로 동작하며, 아래가 모두 통과하고 운영에서 확인된다.

1. `pnpm type-check` → `pnpm test:related` → `pnpm lint` → `pnpm check:docs`
2. `pnpm test:e2e e2e/search-shortcut.spec.ts e2e/tablet-input.mobile.spec.ts e2e/post-list.spec.ts e2e/page-a11y.spec.ts`
3. 새 테스트는 구현을 일부러 깨서 실패하는지 본다(창 열림 조건 제거, 입력 칸 옵션 제거, 키를 `/`로 되돌림).
4. `git grep -n "useKeydown(" -- src`로 글자 하나짜리 단축키가 남지 않았는지 본다.
5. `browser-verification` skill로 라이트·다크에서 표시와 초점 이동을 녹화해 커밋 전에 보여 준다.
6. `plan-verifier` 대조 → PR → CI의 `check`·`e2e` 확인 → **병합 승인** → 배포 워크플로 success 확인 → 운영 화면 확인.

## 남은 것

- **Windows 실제 키보드, Firefox, 네이버 웨일은 확인하지 못한다.** 기기가 없거나 자료를 찾지 못했다. 자동 테스트는 Windows 사용자 에이전트로 앱의 키 처리만 본다. `docs/SEARCH.md`에 적는다.
- **메뉴 단축키와 병합 순서**: 나중에 병합하는 쪽이 리베이스하면서 겹치는 파일을 맞춘다. "새로운 기능"의 최신 id도 그때 다시 정한다.
