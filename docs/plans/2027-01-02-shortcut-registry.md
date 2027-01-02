# 단축키 등록부와 키보드 단축키 도움말 창

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #946 · 2027-01-02 대조 · 이탈 1 · 미구현 1 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 이탈(사용자 요청): 도움말 창의 묶음은 이동·검색·댓글·도움말 대신 시안에서 고른 이동·댓글·화면
- 미구현: Windows의 Ctrl+Alt와 보조 키 없는 글자 하나를 막는 테스트. 등록부의 타입으로는 그런 키를 적을 수 없어 두지 않았다
- 대조 뒤 보완함: 메뉴 이동이 꺼져 있을 때 누른 키를 브라우저에 넘기던 동작이 바뀌어 있어 되돌렸다. 옛 `useKeydown` 테스트 가운데 빠뜨린 두 가지(할 일이 바뀔 때, `contenteditable="false"`)를 옮겼다
- 계획에 없던 변경(승인됨): 메뉴의 "키보드 단축키" 옆에 여는 키도 적음
- 계획에 없던 변경(승인됨): "운영 원칙"이 "새로운 기능" 바로 아래라는 기존 테스트를 새 메뉴 순서로 고침
- 계획에 없던 변경(필수): `useShortcut`의 옵션은 `enabled` 대신 `targetRef`·`isAvailable`. 대화창에 가려졌는지를 대상 요소로 보고, 폰 폭·반복 입력은 브라우저에 넘기던 동작을 지키려고
- 계획에 없던 변경(보강): 창 겹침 테스트에 새 창의 정책을 더하고, `sidebar-shortcuts` 스펙의 주석에서 파일 이름을 고침
- 계획에 없던 변경(보강): 문서 동기화 — `docs/DESIGN-SYSTEM-ROADMAP.md`의 부품 수, `texts-conventions` skill의 `TEXTS` 목록

<!-- plan-result:end -->

> 네 곳에 흩어진 단축키를 목록 하나(등록부)에 모은다. 키 듣기, 배지, 읽어 주는 이름, 도움말 창, 겹치는 키 검사가 모두 그 목록을 읽는다. 도움말 창은 ⌘/(Windows는 Ctrl+/)와 메뉴 항목으로 연다. 지금 단축키의 동작은 바꾸지 않는다.

## Context

메뉴 단축키(#936)를 만든 뒤 사용자가 "다른 영역으로 늘어나면 로직을 `useSidebarShortcuts`에만 둘 수 없지 않나"라고 물었다. 이어 "학습용이니 등록부도 있으면 나중에 구현할 때 도움이 된다"고 해서 만들기로 했다.

**지금 문제**: 단축키마다 키를 비교하는 코드와 화면에 적는 글자가 따로 있다.

- 메뉴 이동은 `useSidebarShortcuts.ts`, 접기 ⌘B는 `Sidebar.tsx:231-242`, 검색 ⌘K는 `NavbarSearch.tsx:66-90`, 댓글 ⌘Enter는 `CommentForm.tsx:197`·`CommentEditForm.tsx:118`이 처리한다.
- 글자는 `TEXTS.shortcuts`, 읽어 주는 키(`aria-keyshortcuts`)는 각 부품에 직접 적혀 있다. 키를 바꾸면 세 군데를 고쳐야 한다.
- 새 단축키가 기존 것과 겹쳐도 알려 주는 검사가 없고, 전체 목록을 볼 화면도 없다.

```mermaid
flowchart LR
  subgraph 현재
    A1[Sidebar] --> K1[키 비교·글자]
    A2[NavbarSearch] --> K2[키 비교·글자]
    A3[댓글 폼 두 개] --> K3[키 비교·글자]
  end
  subgraph 개선 후
    R[(등록부 SHORTCUTS<br/>키·설명·꺼지는 때)]
    R --> U[useShortcut<br/>키 듣기]
    R --> H[ShortcutHint<br/>배지]
    R --> Y[aria-keyshortcuts]
    R --> D[도움말 창]
    R --> T[겹치는 키 검사]
    U --> S[각 화면은 할 일만 넘김]
  end
```

**끝 상태**: 단축키를 더할 때 등록부에 한 줄을 적고 화면에서 `useShortcut(이름, 할 일)`을 부르면, 도움말 창과 검사까지 따라온다.

### 조사한 것 (조사 에이전트가 읽은 내용)

- [VS Code](https://code.visualstudio.com/docs/configure/keybindings)는 단축키를 키(`key`), 할 일(`command`), 켜지는 때(`when`)로 나눈다. 등록부가 이 구조를 따른다.
- [TanStack Hotkeys](https://tanstack.com/hotkeys/latest/docs/framework/react/guides/hotkeys)는 겹치는 키를 경고하고 등록된 목록을 꺼내 볼 수 있다. [react-hotkeys-hook](https://react-hotkeys-hook.vercel.app/docs/documentation/hotkeys-provider)은 단축키에 설명을 붙인다.
- [GitHub](https://docs.github.com/en/get-started/accessibility/keyboard-shortcuts)은 `?`로 목록 창을 연다. `?` 하나만 쓰는 단축키는 끄거나 바꿀 방법이 필요해([WCAG 2.1.4](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html), KWCAG 2.2 6.1.4) ⌘/를 골랐다.

## 대화와 달라진 점

없음

## 판단이 필요했던 항목

### 사용자가 정한 것 (질문 카드, 2027-01-02)

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 범위 | 등록부, 겹치는 키 검사, 도움말 창. PR 하나 | 키 바꾸기 설정은 넣지 않는다. 등록부가 있으면 나중에 얹을 수 있다 |
| 만드는 법 | 직접 만든다 | 라이브러리는 새 의존성이 생기고 구조를 배우는 목적에 덜 맞는다 |
| 여는 방법 | 메뉴 항목 '키보드 단축키'와 ⌘/·Ctrl+/ | `?`는 위 접근성 기준에 걸린다 |
| 글을 쓰는 중 | 열린다. 다른 창이나 드롭다운 메뉴가 열려 있을 때만 무시한다 | 쓰던 글이 남고, 댓글을 쓰다 찾는 때가 가장 쓸모 있다 |
| 다시 누르면 | 닫는다. Esc·X·뒤로가기로도 닫힌다 | 같은 손으로 열고 닫는다 |
| 터치 기기 | 메뉴 항목을 숨긴다 | 지금 단축키 표시와 같은 규칙. 키보드를 연결하면 ⌘/로는 열린다 |
| "새로운 기능" | 올린다(문구는 세부 계획) | — |
| 창의 모양, 메뉴에서의 자리, 목록의 글 | **승인 뒤 시안을 보고 고른다** | 아래 "0. 만들기 전 확인" |

### Claude가 정한 것

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 등록부 `SHORTCUTS` | 이름, 키, 설명, 꺼지는 때(`blockedBy`)를 적은 고정 목록 | 화면이 뜰 때 등록하는 방식은 지금 화면에 없는 단축키가 도움말과 검사에서 빠진다. 기존 `back-closable-overlay.ts`의 등록부와 같은 모양이다 |
| 꺼지는 때 | 단축키마다 `typing`·`dialog`·`menu`·`popover` 중에서 적는다 | 지금 규칙이 서로 달라(아래 표) 하나로 합치면 동작이 바뀐다 |
| `useShortcut` | `useKeydown`을 바탕으로 새로 만들고, 쓰는 곳이 없어지는 `useKeydown`은 지운다 | `useKeydown`(`src/shared/hooks/useKeydown.ts`)은 키를 쓰는 쪽에서 받고 `event.code`를 못 본다. 쓰는 곳은 `NavbarSearch.tsx` 하나다. 테스트 중 등록부에도 해당하는 것은 새 테스트로 옮기고, 아무도 안 쓰는 `targetRef` 테스트는 기능과 함께 없앤다 |
| `useShortcutHint` | `useSidebarShortcuts`의 "누르고 있는지" 부분을 그대로 옮긴다 | 지금은 사이드바 안에 있어 다른 화면이 못 쓴다. 0.4초와 사라지는 조건은 그대로다 |
| 배지 부품 `ShortcutHint` | `Sidebar.tsx:46-59`의 지역 부품을 `src/shared/ui/elements`로 옮긴다(앱 전용) | 공용 `Kbd`는 키 글자를 모른다. 앱 등록부를 읽으므로 `packages/ui`에는 두지 않는다. changeset이 필요 없다 |
| 폴더 `src/shared/shortcut/` | 등록부, 도우미, 훅 두 개를 함께 둔다 | 같이 고치는 것끼리 모으는 규칙과 선례 `src/shared/image/` |
| 댓글 ⌘Enter | 키 비교만 등록부로 하고 처리는 폼에 둔다 | 그 입력 칸에서만 되는 키이고 한글 조합 처리가 폼 상태와 묶여 있다 |
| 도움말 창 | `widgets/layout/shortcut-dialog`. 껍데기는 기존 `SheetDialogContent`, 여닫기는 `useBackClosableOverlay` | 로그인 창과 같은 자리·같은 방식이다. 다른 창이 열리면 자리를 내준다(`replace`, 쓰는 내용이 없다) |

## 세부 계획

### 0. 만들기 전 확인

1. **키 확인**: 스크래치패드에 확인 페이지를 만들어 사용자 Chrome에서 연다. 영문·한글 자판에서 ⌘/를 한 번씩 누른다. 안 오거나 브라우저가 다른 일을 하면 **멈추고 키를 다시 묻는다.**
2. **시안**: 실제 부품과 색 토큰으로 창 모양 2~3개와 메뉴 자리를 만들어 보여 주고 고른 뒤 구현한다.

### 1. 등록부와 공용 코드

| 위치 | 변경 내용 |
| --- | --- |
| `src/shared/shortcut/shortcuts.ts` (신규) | `SHORTCUTS`와 `ShortcutId`. 단축키 8개: 홈, 링크 공유, 북마크, 메뉴 접기, 검색, 댓글 등록, 댓글 수정 저장, 도움말 열기 |
| `src/shared/shortcut/shortcut.util.ts` (신규) | `ShortcutUtil`: 키 이벤트 비교, 화면 글자(`⌘ + K`), 배지 글자(`⌥1`), `aria-keyshortcuts` 값, 지금 꺼져 있는지 |
| `src/shared/shortcut/useShortcut.ts` (신규) | `useShortcut(id, 할 일, { enabled })`. `window`에서 듣고, 맞으면 기본 동작을 막고 할 일을 부른다 |
| `src/shared/shortcut/useShortcutHint.ts` (신규) | `isHintVisible`을 돌려준다 |
| `src/shared/ui/elements/ShortcutHint.tsx` (신규) | 배지. 스토리·부품 문서, `APP_ONLY_UI_FILES`, 계약 테스트 표에 함께 적는다 |
| `src/shared/hooks/useKeydown.ts`, `useSidebarShortcuts.ts` | 지운다. `isInputElement`는 `shortcut.util.ts`로 옮긴다 |
| `src/shared/config/texts.ts` | 도움말 창 글과 단축키 설명을 더한다. 등록부가 만드는 키 글자(`searchFocus` 등)는 뺀다. 검색 목록 안내의 `↑↓` 등은 둔다 |

### 2. 지금 단축키 옮기기 (동작 그대로)

| 단축키 | 키 비교 | 꺼지는 때 | 지킬 것 |
| --- | --- | --- | --- |
| 메뉴 이동 ⌘⌥1·2·3 / Ctrl+Shift+1·2·3 | `event.code`, 보조 키가 정확히 같아야 함 | `typing`·`dialog`·`menu`·`popover`, 왼쪽 메뉴가 없는 폭 | 링크를 `click()`한다. 누르고 있어도 한 번만. `NavItem`이 자기 링크를 직접 등록한다 |
| 메뉴 접기 ⌘B | 느슨하게: ⌘나 Ctrl | 없음 | Mac의 Ctrl+B, 창이 열려 있을 때도 됨 |
| 검색 ⌘K | 보조 키가 정확히 같아야 함 | `dialog`·`menu` | 한글 조합이 끝난 뒤 초점 이동. 알림 목록이 열려 있으면 됨 |
| 댓글 ⌘Enter 두 개 | 느슨하게: ⌘나 Ctrl | 없음(그 입력 칸 안에서만) | 조합 중 예약 등록 |
| 도움말 ⌘/ (신규) | 보조 키가 정확히 같아야 함 | `dialog`·`menu`, 단 도움말 창이 열려 있으면 닫기 | 조합 중이면 끝난 뒤 연다. 누르고 있어도 한 번만 |

`src/shared/config/nav-items.ts`의 항목마다 단축키 이름을 더한다. 숫자는 메뉴 순서가 아니라 등록부가 정하고, 테스트가 둘이 같은지 본다.

### 3. 도움말 창

| 위치 | 변경 내용 |
| --- | --- |
| `src/widgets/layout/shortcut-dialog/ui/ShortcutDialog.tsx` (신규) | 등록부를 묶음(이동·검색·댓글·도움말)으로 그린다. 지금 운영체제의 키만 보인다 |
| `src/widgets/layout/shortcut-dialog/hooks/useShortcutDialog.ts` (신규) | 열림 상태와 ⌘/ 처리 |
| `src/app/routes/layouts/RootLayout.tsx` | 다른 창처럼 `lazy`와 자체 `Suspense`로 하나 둔다. 첫 화면 코드에 싣지 않는다 |
| `src/shared/config/back-closable-overlay.ts` | `shortcutDialogOpen: { whenAnotherOpens: 'replace' }` |
| `src/widgets/layout/navbar/ui/Navbar.tsx` | 프로필 메뉴와 비로그인 ⋮ 메뉴에 '키보드 단축키'. 터치 기기에서는 숨긴다 |
| `src/shared/config/whats-new-entries.ts`, `whats-new.ts` | 병합하는 날짜에 올리고 최신 id를 바꾼다. 제목 "단축키를 한눈에 볼 수 있어요", 본문 "⌘/(Windows는 Ctrl+/)를 누르거나 메뉴에서 '키보드 단축키'를 누르면 목록이 떠요." |

### 4. 테스트

| 위치 | 보는 것 |
| --- | --- |
| `shortcuts.test.ts` (신규) | Mac·Windows 각각 겹치는 키 없음, ⌘/Ctrl+숫자 없음, Windows의 Ctrl+Alt 없음, 보조 키 없는 글자 하나 없음, 메뉴 순서와 숫자가 같음 |
| `shortcut.util.test.ts`, `useShortcut.test.tsx`, `useShortcutHint.test.tsx` (신규) | `useKeydown`·`useSidebarShortcuts` 테스트의 경우를 옮기고, 꺼지는 때를 단축키마다 확인 |
| 기존 `Sidebar`·`NavbarSearch`·댓글 폼 테스트 | 동작 단언은 그대로 둔다. 없어지는 `TEXTS` 키를 읽던 기대값만 같은 글자(`⌘ + Enter`)로 직접 적는다 |
| `ShortcutDialog.test.tsx` (신규) | 등록부의 모든 단축키가 보임, 운영체제별 키 |
| `e2e/shortcut-dialog.spec.ts` (신규) | ⌘/로 열고 닫기, 댓글을 쓰다 열고 닫으면 글과 초점이 그대로, 로그인 창 위에서는 무시, 메뉴로 열기, 터치 기기에서 항목 숨김 |
| `e2e/back-closable-overlay.cases.ts` | 새 창의 사례(뒤로가기 검사, 안 적으면 타입 검사가 실패한다) |

### 5. 문서

| 위치 | 변경 내용 |
| --- | --- |
| `docs/FE-ARCHITECTURE.md` §32 | 등록부 구조, 단축키를 더하는 순서, 꺼지는 때. 키 기준 중 테스트가 막는 것을 표시한다 |
| `docs/SEARCH.md`, `docs/BACK-NAVIGATION.md`, `docs/DESIGN-SYSTEM-PRINCIPLES.md`, `docs/TESTING.md` | 옮긴 코드의 위치, 새 창, 앱 전용 부품, 새 스펙 |
| `CHANGELOG.md` `[Unreleased]` | `shared` 항목 |
| `docs/plans/2027-01-02-shortcut-registry.md`, `docs/PLANS-INDEX.md` | 계획 사본과 색인(`pnpm docs:index`) |

## 영향 범위

- **바뀌는 것**: 도움말 창과 메뉴 항목이 새로 보인다. 나머지는 코드 위치만 바뀐다.
- **바꾸면 안 되는 것**: 위 표의 기존 단축키 동작, 배지의 모양·시간, 메뉴 크기, 폰 메뉴와 하단 탭, `packages/ui`.
- **깨질 수 있는 것**
  - `Sidebar`는 데스크톱 메뉴와 폰 메뉴가 `NavItem`을 함께 쓴다. 폰 메뉴에서도 등록하면 이동이 두 번 일어난다. 데스크톱에서만 등록하고 테스트로 본다.
  - 검색과 사이드바가 "창이 열렸나"를 보는 방법이 다르다. 공용 함수로 합칠 때 알림 목록(배경을 잠그지 않는 창)의 결과가 바뀌기 쉬워 둘 다 테스트한다.
  - 도움말 창은 늦게 받는 코드라 첫 ⌘/가 무시될 수 있다. 실제로 그런지 네트워크를 늦춰 확인하고, 그러면 키 듣기를 `RootLayout`으로 올린다.
- API·DB·배포 순서에는 영향이 없다.

## 검증 방법

**완료 조건**: 아래가 모두 통과하고, 병합 뒤 운영에서 도움말 창과 기존 단축키가 확인된다.

1. `pnpm type-check` → `pnpm test:related` → `pnpm lint`·`pnpm check:deps` → `pnpm check:docs`
2. `pnpm test:e2e`에 `shortcut-dialog`, `sidebar-shortcuts`, `back-closable-overlay`, `tablet-input`, `page-a11y`와 검색·댓글 스펙을 붙여 실행한다. **`sidebar-shortcuts`와 검색·댓글 스펙은 고치지 않고 통과해야 한다.** 동작이 그대로라는 증거다.
3. 새 테스트는 구현을 일부러 깨서 실패하는지 본다(등록부에 겹치는 키 넣기, `blockedBy`에서 하나 빼기, 폰 메뉴에서도 등록하기).
4. `browser-verification` skill로 도움말 창(라이트·다크), 댓글을 쓰다 열고 닫기, 배지를 녹화해 **커밋 전에 보여 준다.**
5. `plan-verifier` 대조 → PR → CI의 `check`·`e2e` 확인 → **병합 승인** → 배포 워크플로 success 확인 → 운영 화면 확인 → 워크트리 정리.

## 남은 것

- **Windows 실제 키보드, Safari, Firefox, 네이버 웨일의 ⌘/·Ctrl+/는 확인하지 못한다.** 기기가 없어서다. §32에 적는다.
- **키 바꾸기 설정**은 이번에 넣지 않는다(사용자 결정).
- 이미지 확대 창의 ←→, 검색 목록의 화살표, 창을 닫는 Esc는 그 부품 안에서만 되는 키라 등록부에 넣지 않는다.
