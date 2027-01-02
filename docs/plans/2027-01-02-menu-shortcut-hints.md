# ⌘를 누르고 있는 동안 왼쪽 메뉴에 단축키 배지 보여주기

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #936 · 2027-01-02 대조 · 이탈 0 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 미구현 → 보완함: 드롭다운 메뉴가 열려 있을 때 배지와 이동 키를 끄는 것. 계획은 메뉴가 열리면 배경에 `aria-hidden`이 붙는다고 봤지만, 이 저장소의 드롭다운은 배경을 잠그지 않아 붙지 않는다. 초점이 메뉴 안에 있는지로 가린다
- 계획에 없던 변경(보강): 문서 동기화 — `docs/FE-ARCHITECTURE.md` §3 트리와 마지막 검토 날짜, `docs/TESTING.md`의 태블릿 입력 스펙 설명

<!-- plan-result:end -->

> 메뉴 이동 단축키 세 개(Mac ⌘⌥1·2·3, Windows Ctrl+Shift+1·2·3)를 새로 만들고, ⌘(Windows는 Ctrl)를 0.4초 누르고 있으면 왼쪽 메뉴와 접기 버튼에 배지를 겹쳐 보여준다. 평소 화면은 지금과 같다.

## Context

사용자가 다른 사이트처럼 단축키를 누르고 있는 동안 메뉴에 단축키를 보여주고 싶다고 요청했다.

- **지금 있는 단축키**: 검색 `/`, 사이드바 접기 ⌘/Ctrl+B, 댓글 등록 ⌘/Ctrl+Enter. 홈·링크 공유·북마크로 가는 키는 없다.
- **⌘B는 화면 어디에도 안 보인다**(`src/widgets/layout/sidebar/ui/Sidebar.tsx:180-191`).
- **끝 상태**: 키보드를 쓰는 사람이 ⌘를 누르고 있으면 메뉴의 단축키를 보고 바로 이동할 수 있다.

```mermaid
stateDiagram-v2
  [*] --> 숨김
  숨김 --> 대기: ⌘/Ctrl만 누름
  대기 --> 보임: 0.4초 지남
  대기 --> 막힘: 다른 키·마우스
  보임 --> 막힘: 다른 키·마우스
  막힘 --> 숨김: ⌘/Ctrl 뗌
  대기 --> 숨김: ⌘/Ctrl 뗌·창 벗어남
  보임 --> 숨김: ⌘/Ctrl 뗌·창 벗어남
  note right of 보임: 이어 누르는 ⌥(Windows는 Shift)는<br/>다른 키로 치지 않는다
```

### 조사한 것 (조사 에이전트가 읽은 내용, 키 입력은 아직 재지 않음)

- **브라우저 탭 이동과 겹침**: ⌘/Ctrl+숫자는 [Chrome](https://support.google.com/chrome/answer/157179?hl=en)·[Safari](https://support.apple.com/guide/safari/keyboard-and-other-shortcuts-cpsh003/mac)·[Edge](https://support.microsoft.com/en-us/microsoft-edge/keyboard-shortcuts-in-microsoft-edge-50d3edab-30d9-c7e4-21ce-37fe2713cfad)가 탭 이동에 쓴다. 고른 두 조합은 이 목록에 없다.
- **같은 키 조합의 선례**: [Notion](https://www.notion.com/help/keyboard-shortcuts)이 Mac ⌘⌥숫자, Windows Ctrl+Shift+숫자를 쓴다(제목 크기용). [Teams 웹](https://support.microsoft.com/en-us/office/keyboard-shortcuts-for-microsoft-teams-2e8e2a70-e8d8-4a19-949b-4c36dd5292d2)은 메뉴 이동에 Ctrl+Shift+숫자를 쓴다.
- **누르고 있으면 보여주는 선례**: [omnigent](https://github.com/omnigent-ai/omnigent/pull/12101)·[opencode](https://github.com/anomalyco/opencode/pull/77078)는 0.4초, [diri](https://github.com/cristicretu/diri/pull/518)는 0.7초 뒤에 띄운다. 유명 제품의 공식 문서에서는 이 표시를 찾지 못했다.
- **접근성**: 글자 하나짜리 단축키의 요구([KWCAG 2.2](https://a11ykr.github.io/kwcag22/) 6.1.4, 비공식 HTML판)는 보조 키와 함께 누르는 새 단축키에 해당하지 않는다고 판단했다. [MDN](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-keyshortcuts)은 단축키를 화면과 보조 기술 양쪽에 알리라고 한다.

## 대화와 달라진 점

- 배지가 사라지는 때와 화면 읽기 프로그램 처리는 대화에 없던 동작이라 새로 정했다. 다른 키나 마우스를 누르면 배지가 사라지고 ⌘를 다시 눌러야 뜬다. 배지는 읽지 않고 메뉴에 `aria-keyshortcuts`를 단다. 나타나고 사라지는 효과는 없다. 답(질문 2027-01-02 "달라진 점"): 이대로.

## 판단이 필요했던 항목

### 사용자가 정한 것

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 키 | Mac ⌘⌥1·2·3, Windows Ctrl+Shift+1·2·3 | ⌘/Ctrl+숫자는 탭 이동과 겹친다. Mac ⌥ / Windows Alt+숫자는 ⌘B와 함께 못 보여주고 Edge에서 Alt가 메뉴로 초점을 옮긴다. Windows Ctrl+Alt는 [AltGr](https://devblogs.microsoft.com/oldnewthing/20040329-00/?p=40003)과 같다. "G 다음 글자"는 누르고 있는 방식과 안 맞고 KWCAG 6.1.4에 걸린다 |
| 자리 | 홈·링크 공유·북마크, 접기 버튼 | 알림·테마·프로필은 키를 새로 정해야 해 뒤로 미룬다. 글 카드는 여러 장이라 대상을 정할 수 없다. 검색 `/`와 댓글 ⌘Enter는 이미 늘 보인다 |
| 기존 화면 | 바꾸지 않고 겹쳐 그린다 | 메뉴의 크기와 위치가 그대로다 |
| 모양 | 시안 "다": 더 누를 키만(`⌥1`, Windows `Shift+1`, 접기 `B`), 툴팁과 같은 진한 색 | 전체 키는 Windows의 접힌 메뉴(80px)에서 78px이라 잘린다(운영 화면에 얹어 잼). 연한 칸은 지금 있는 메뉴의 바탕과 섞인다 |
| 뜨는 시간 | 0.4초 | 0.7초는 일부러 볼 때 기다려야 한다 |
| "새로운 기능" | 올린다(문구는 세부 계획) | 눌러 보기 전에는 알 길이 없다 |
| 검색 `/`의 기존 문제 | 이번에 고치지 않는다. 새 세션에서 따로 시작한다 | 설정 화면이 필요한 별도 작업이다 |

### Claude가 정한 것

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 꺼지는 조건 | 글 입력 칸에 초점이 있거나, 대화창·메뉴·알림 목록이 열려 있으면 배지와 새 이동 키를 끈다. ⌘B는 지금처럼 늘 된다 | 앞선 글에서 알렸고 이견이 없었다. 쓰던 글을 두고 떠나는 실수를 줄인다 |
| 이동 방법 | 새로 이동 코드를 쓰지 않고 데스크톱 메뉴의 링크를 `click()`한다 | 로그인 창, 쓰던 글 확인, 같은 주소의 기록 처리가 마우스 클릭과 같아진다. `navigate()`를 직접 부르면 이 셋을 다시 만들어야 한다 |
| 새 훅 `useSidebarShortcuts` | 배지가 보일지 판단하고 이동 키를 처리한다 | 기존 `useKeydown`(`src/shared/hooks/useKeydown.ts:66`)은 `event.key`를 비교한다. ⌥나 Shift와 함께 누른 숫자는 `¡`·`!`로 바뀌어 안 맞고, 키를 누르고 있는 시간과 뗀 것도 못 본다. 숫자는 `event.code`로 본다 |
| 배지 부품 | 기존 `Kbd`에 툴팁의 색 클래스(`TOOLTIP_RECIPE`와 같은 이름)를 쓰는 쪽에서 덧칠한다 | `packages/ui`를 고치지 않아 changeset이 필요 없다. 쓰는 곳이 한 파일이라 `Kbd`에 종류를 더하지 않는다 |

## 세부 계획

### 0. 만들기 전 확인

스크래치패드에 키 확인 페이지를 만들어 사용자 Chrome에서 연다. 사용자가 ⌘⌥1·2·3을 한 번씩 누르고, 페이지는 받은 `code`·보조 키와 ⌘를 뗀 신호를 보여준다. **하나라도 안 오면 멈추고 키를 다시 묻는다.**

### 1. 코드 (워크트리, PR 하나)

| 위치 | 변경 내용 |
| --- | --- |
| `src/widgets/layout/sidebar/hooks/useSidebarShortcuts.ts` (신규) | 데스크톱 메뉴 `nav`의 ref를 받고 `isHintVisible`을 돌려준다. `window`의 `keydown`·`keyup`·`pointerdown`을 capture 단계에서 듣고 `blur`·`visibilitychange`도 듣는다. 위 상태 그림대로 움직인다. 이동 키는 `Digit1`~`Digit3`과 정확한 보조 키 조합일 때만 `preventDefault()` 후 그 순서의 링크를 `click()`한다. `event.repeat`은 무시한다 |
| 같은 파일 | 꺼지는 조건: `isInputElement(document.activeElement)`, 초점이 `[role="dialog"]` 안(알림 목록은 배경을 잠그지 않는 팝오버다), `nav`가 `[aria-hidden="true"]` 안(Radix 대화창·메뉴가 열리면 배경에 붙인다. `hideOthers` 호출을 설치본에서 확인), `nav`가 화면에 없음(폰 폭) |
| `src/shared/hooks/useKeydown.ts` | `isInputElement`를 export한다. 동작은 그대로다 |
| `src/widgets/layout/sidebar/ui/Sidebar.tsx` | 훅을 연결한다. 데스크톱 메뉴의 `NavItem`과 접기 버튼에만 배지와 `aria-keyshortcuts`(`Meta+Alt+1` / `Control+Shift+1`, 접기는 `Meta+B` / `Control+B`)를 넣는다. 배지는 `aria-hidden`, `absolute`, `pointer-coarse:hidden`이다. 펼친 메뉴는 줄 오른쪽 끝, 접힌 메뉴는 오른쪽 위, 접기 버튼은 바로 아래다. 폰 메뉴에는 넣지 않는다 |
| `src/shared/config/texts.ts` `shortcuts` | 배지 글자를 더한다: `⌥숫자`, `Shift+숫자`(함수형 키), `B` |
| `src/shared/config/whats-new-entries.ts`, `whats-new.ts` | 병합하는 날짜에 `menu-shortcuts`를 올리고 최신 id를 바꾼다. 제목 "키보드로 메뉴를 바로 열 수 있어요", 본문 "⌘(Windows는 Ctrl)를 잠깐 누르고 있으면 메뉴 옆에 단축키가 보여요." |

### 2. 테스트

| 위치 | 보는 것 |
| --- | --- |
| `useSidebarShortcuts.test.tsx` (신규) | 가짜 시계로 0.4초 전후, 다른 키·마우스·창 벗어남, 막힌 뒤 다시 누르기, ⌥/Shift는 유지, Mac·Windows 키, 입력 칸·창이 열렸을 때 꺼짐 |
| `Sidebar.test.tsx` | 링크 세 개와 접기 버튼의 `aria-keyshortcuts`, 메뉴의 읽는 이름이 그대로인지, 폰 메뉴에는 없는지 |
| `e2e/sidebar-shortcuts.spec.ts` (신규) | 배지가 떠도 메뉴의 위치·크기가 그대로인지, 펼침·접힘에서 배지가 잘리지 않는지, 이동, 비로그인이면 로그인 창, 로그인 창·알림 목록이 열리면 꺼짐. Mac과 Windows 사용자 에이전트로 각각 |
| `e2e/tablet-input.mobile.spec.ts` | 터치 기기에서는 배지가 안 보임 |

### 3. 문서

| 위치 | 변경 내용 |
| --- | --- |
| `docs/FE-ARCHITECTURE.md` §32 (신규 절) | 단축키 표, 키를 고른 기준, 배지를 더하는 순서, 확인 못 한 환경 |
| `docs/TESTING.md` e2e 표 | 새 스펙 한 줄 |
| `CHANGELOG.md` `[Unreleased]` | `feat(layout)` 항목 |
| `docs/plans/2027-01-02-menu-shortcut-hints.md`, `docs/PLANS-INDEX.md` | 계획 사본을 넣고 `pnpm docs:index`로 색인을 다시 만든다 |

## 영향 범위

- **바뀌는 것**: 데스크톱 왼쪽 메뉴. 메뉴가 없는 로그인·가입 화면에서는 새 단축키가 동작하지 않는다.
- **바꾸면 안 되는 것**: 메뉴의 크기·위치와 읽는 이름, ⌘B의 지금 동작, `/`와 댓글 ⌘Enter, 폰 메뉴와 하단 탭, `packages/ui`.
- **깨질 수 있는 것**: 링크를 이름으로 찾는 기존 테스트(배지를 `aria-hidden`으로 두어 막는다), 메뉴 순서가 바뀌면 숫자도 함께 바뀐다.
- API·DB·배포 순서에는 영향이 없다.

## 검증 방법

**완료 조건**: 아래가 모두 통과하고, 병합 뒤 운영에서 배지와 이동이 확인된다.

1. `pnpm type-check` → `pnpm test:related` → `pnpm lint`·`pnpm check:deps` → `pnpm check:docs`
2. `pnpm test:e2e e2e/sidebar-shortcuts.spec.ts e2e/tablet-input.mobile.spec.ts e2e/page-a11y.spec.ts e2e/protected-nav.spec.ts`
3. 새 테스트는 구현을 일부러 깨서 실패하는지 본다(0.4초 대기 제거, 입력 칸 조건 제거, 배지를 `absolute`가 아니게).
4. `browser-verification` skill로 펼친 메뉴·접힌 메뉴, 라이트·다크를 녹화해 커밋 전에 보여준다.
5. `plan-verifier` 대조 → PR → CI의 `check`·`e2e` 확인 → **병합 승인** → 배포 워크플로 success 확인 → 운영 화면 확인.

## 남은 것

- **Windows 실제 키보드, Firefox, 네이버 웨일은 확인하지 못한다.** 기기가 없거나 문서를 열지 못했다. 자동 테스트는 Windows 사용자 에이전트로 키 처리만 본다. §32에 적는다.
- **Windows의 접힌 메뉴에서는 `Shift+1` 배지가 아이콘을 일부 가린다.** 누르고 있는 동안만이고 메뉴 이름은 보인다(시안에서 확인하고 고름).
- **검색 `/` 단축키를 끄거나 바꿀 방법이 없는 문제**는 사용자가 새 세션에서 시작한다. 시작 프롬프트는 대화에서 전달했다.
- 쓰지 않는 문구 `TEXTS.shortcuts.sidebarToggle`·`sidebarToggleMac`은 원래 있던 것이라 지우지 않는다.
