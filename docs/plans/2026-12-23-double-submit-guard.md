# 두 번 눌러도 한 번만 보내기 — 확인 창 수정과 자동 검사

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #873·#877 · 2026-12-23 대조 · Phase 1·2 · 이탈 0 · 미구현 0 — 판정 근거(파일:줄)는 각 PR 본문 "계획 대비 구현". Phase 3은 BE PR에서 대조한다

- 계획에 없던 변경(보강): 문서 동기화 — `GlobalAlertDialogs` 부품 문서의 `onConfirm` 설명과 `docs/FE-ARCHITECTURE.md` §10의 테스트 표에, 두 번 눌러도 한 번만 실행된다는 내용을 한 줄씩 더함. `Dialog` 부품 문서에는 저장이 끝난 뒤에 닫는 창이면 버튼을 잠가야 한다는 줄도 더함
- Phase 2에서 더 고친 곳(계획에 적은 대로): 글 수정·메모·프로필 수정·재설정 메일 요청·인증 메일 재발송은 버튼이 바로 잠겨 1번일 것으로 봤는데, 약 5ms 간격으로 누르면 2번 나감. `submittingRef`로 고침
- 계획에 없던 변경(보강): 두 번 누르기 테스트가 마우스 두 번 사이에 클릭을 하나 더 넣음. 두 번째 클릭이 버튼이 잠기기 전에 오는지가 몇 ms 차이라, 마우스만으로는 결과가 흔들릴 수 있어서다
- 계획에 없던 변경(보강): 문서 동기화 — `docs/FE-ARCHITECTURE.md` §12-A의 중복 클릭 문장, `CHANGELOG.md`의 Fixed 항목
- 고치지 않고 기록: [회원 탈퇴] 버튼을 스크립트로 바로 이어 누르면 확인 창이 두 개 겹침. 사람 간격(20~340ms)으로 36번 눌렀을 때는 모두 하나

<!-- plan-result:end -->

> 확인 창이 닫히는 동안 버튼이 또 눌려 요청이 두 번 나가는 문제를 고친다. 앞으로 새 제출이 생기면 "실제로 두 번 눌러 보는 테스트"나 "두 번 가도 되는 이유"를 적기 전까지 CI가 실패하게 한다. FE PR 2개, BE PR 1개다.

## Context (Motivation)

제출 버튼을 두 번 눌렀을 때의 대처를 조사하다가 확인 창의 버그를 찾았다. 사용자는 재지 않은 곳까지 확인해 조치할 항목을 찾고, 기능을 만들 때마다 사람이 찾는 대신 자동으로 걸리게 하자고 요청했다. 응답이 없을 때 결과부터 조회하는 방식은 하지 않기로 했다.

### 근본 원인

창은 닫힐 때 0.2초 동안 흐려지는데, 그동안 버튼이 화면에 남아 계속 눌린다. 열린 직후 0.4초의 클릭은 이미 무시하지만(`useOpenClickGuard`) 닫히는 동안을 막는 코드는 없다.

```mermaid
sequenceDiagram
  participant U as 사용자
  participant D as 확인 창
  participant S as 서버
  U->>D: [삭제] 첫 번째 클릭
  D->>S: DELETE 1번째
  Note over D: 0.2초 동안 흐려지며 닫힘(버튼은 남아 있음)
  U->>D: [삭제] 두 번째 클릭
  D->>S: 지금 - DELETE 2번째, "이미 삭제된 글" 안내도 뜸
  Note over D: 고친 뒤 - 닫히는 창의 클릭은 무시
```

### 재현 절차와 결과

로컬 앱에 가짜 API를 붙이고 실제 브라우저에서 두 번 눌렀다(간격 0·100·150ms, CPU 6배 느림).

| 자리 | 결과 | 확인 수준 |
|---|---|---|
| 글 삭제·탈퇴 확인 창 | 네 조건 모두 요청 2번, 서로 어긋나는 안내 2개 | 실측 |
| 글 등록·댓글 등록·가입 | 모두 1번 | 실측 |
| 글 수정·폴더 만들기·이름 바꾸기·로그인 | 요청이 나간 뒤 다시 눌러도 1번 | 기존 e2e `pending-display` |
| 댓글 삭제·폴더 삭제·공개 전환·로그아웃 확인 창 | 같은 창이라 2번으로 예상 | 코드로만 봄 |
| 폰의 새 폴더 창(저장 뒤 내려가는 사이), 프로필 메뉴의 로그아웃(메뉴가 닫히는 사이) | 또 눌릴 수 있음 | 코드로만 봄 |
| 댓글 수정·메모·비밀번호 변경·재설정·프로필 수정·인증 메일 재발송 | 버튼이 바로 잠겨 1번으로 예상 | 코드로만 봄 |

### 완료 조건

- **끝 상태**: 표에 있는 제출 22개를 두 번 눌러도 요청이 1번이다. 표에 없는 쓰기 요청을 화면 코드에 더하면 테스트가 실패한다. BE에서 201을 주는 POST가 키도 이유도 없으면 테스트가 실패한다.
- **증명**: 고치기 전 실패 출력과 고친 뒤 통과 출력, 세 PR의 CI 결과.
- **바꾸지 않는 것**: 첫 번째 클릭의 동작, 창이 닫히는 모양과 시간, `close()`를 `onConfirm()`보다 먼저 부르는 순서, 좋아요·북마크 연타, BE API의 동작, 기존 테스트의 기대값.

## 대화와 달라진 점

없음

## 판단이 필요했던 항목 (Alternatives·Drawbacks)

### 사용자가 정한 것 (질문 2026-12-23)

| 항목 | 결정 | 근거·기각한 대안 |
|---|---|---|
| 응답이 없을 때 | 결과부터 조회하는 방식은 넣지 않는다 | 지금의 같은 키 재전송을 유지한다 |
| 앞으로 막는 방법 | 표 + 실제로 두 번 눌러 보는 테스트 | 기각: 린트로 선언 강제(적었는지만 봐서 이번 버그도 통과), 공용 잠금 함수 + 린트(잘 되는 제출 코드 약 22곳을 다시 써야 함) |
| 서버 검사 | BE에도 넣는다 | 기각: FE만. 탭 두 개나 재전송으로 오는 중복은 화면에서 막을 수 없다 |

### Claude가 정한 것

| 항목 | 결정 | 근거·기각한 대안 |
|---|---|---|
| 고치는 자리 | 공용 부품의 `onClickCapture`. 열린 직후 클릭을 막는 코드 바로 옆 | 2026-09-29에 열린 직후 가드를 공용 `DialogContent`에 두기로 한 결정과 같은 자리다. 기각: `GlobalAlertDialogs.handleConfirm`만 고치기(다른 창에 같은 구멍이 남음), `pointer-events-none`(클릭이 뒤 화면으로 통과할 수 있음) |
| 닫히는 중인지 아는 법 | Radix가 붙이는 `data-state="closed"`를 읽는다 | 새 상태나 ref가 필요 없다(설치본 `@radix-ui/react-dialog` 1.3.5 `dist/index.js`의 `getState(context.open)`) |
| 고치는 범위 | `alert-dialog`는 반드시. `dialog`와 `dropdown-menu`는 스토리에서 재현될 때만 같은 조건을 넣는다 | 두 부품은 코드로만 봤다. 재현되지 않으면 넣지 않고 보고한다 |
| 표의 단위 | "화면 쪽 훅 › 쓰기 요청 훅"(예: `useDeletePost › useDeletePostMutation`) | 쓰기 요청 훅만 세면 같은 요청을 다른 화면에서 새로 쓰는 경우를 놓친다. 지금 34개다 |
| 새 파일 `src/test/submit-sites.ts` | 두 번 눌러 볼 자리의 목록 | 본뜬 것: `src/test/page-a11y-routes.ts`. 그 파일은 화면 경로 목록이라 함께 쓸 수 없다 |
| 새 함수 `describeDoublePress` | 표의 사례를 열고 두 번 눌러 요청 수를 센다 | 기존 `describePendingDisplay`(`e2e/pending-display.cases.ts:25`)는 첫 요청이 나간 뒤에 다시 눌러 확인 창 버그를 못 잡고, 0.5초 표시 검사와 묶여 있다. 응답을 붙잡는 `holdResponse`(`e2e/fixtures/pending-recorder.ts:97`)는 그대로 쓴다 |
| BE 검사 대상 | HTTP 201을 주는 POST 6개 | 기각: 모든 POST. 로그인·읽음 표시처럼 상태만 바꾸는 API까지 이유를 적어야 한다. 200을 주는 새 메일 요청은 못 잡는다 |
| "새로운 기능" 화면 | 올리지 않는다 | 빠르게 두 번 누를 때만 보이던 문제다 |

### 뒤집힌 전제

| 발견 | 그래서 바뀐 것 |
|---|---|
| 버튼을 잠그는 코드(`disabled`)가 있는 공개 전환도 확인 창을 거치면 두 번 나갈 수 있는 구조다 | 코드의 모양이 아니라 실제 요청 수를 센다 |
| 단위 테스트 환경(jsdom)에는 닫히는 애니메이션이 없어 창이 바로 사라질 가능성이 크다 | 실제 브라우저(Storybook, Playwright)로 검사한다 |

### 위험 관리

| 위험 | 대비 |
|---|---|
| 닫히는 동안 꼭 눌려야 하는 동작이 막힘 | 메뉴·창 관련 기존 e2e와 Storybook 테스트를 PR CI에서 모두 통과시킨다 |
| 브라우저 테스트가 늘어 CI가 길어짐 | PR에서 전후 시간을 재서 보고한다. 모바일로는 반복하지 않는다 |
| 두 번 누르기 테스트가 가끔 실패함 | 응답을 붙잡아 두고 세어 응답 속도의 영향을 없앤다. 새 스펙은 CI가 재시도 없이 10번 반복한다 |

## 세부 계획 (Detailed design)

### Phase 1 — FE PR 1: 닫히는 창의 클릭 무시

실패하는 스토리를 먼저 쓰고 출력을 남긴 다음 고친다.

| 위치 | 변경 내용 |
|---|---|
| `packages/ui/src/elements/dialog/alert-dialog/GlobalAlertDialogs.stories.tsx` | 확인 버튼을 연달아 두 번 누르면 `onConfirm`이 한 번만 불리는 스토리. 취소 버튼도 같게 |
| `packages/ui/src/atoms/dialog.stories.tsx`, `packages/ui/src/atoms/dropdown-menu.stories.tsx` | 닫히는 동안 안쪽 버튼·항목을 다시 누르는 스토리(재현 확인) |
| `packages/ui/src/atoms/alert-dialog.tsx` `onClickCapture` | `e.currentTarget.dataset.state === 'closed'`면 클릭을 막는 조건 추가 |
| `packages/ui/src/atoms/dialog.tsx`, `packages/ui/src/atoms/dropdown-menu.tsx` | 재현되면 같은 조건 추가. 아래쪽에서 올라오는 창(`SheetDialogContent`)은 `DialogContentPanel`을 써서 함께 적용된다 |
| `packages/ui/src/atoms/alert-dialog.mdx`(고친 부품의 `.mdx` 모두) | "닫히는 동안의 클릭은 무시해요" 한 줄 |
| `.changeset/`(신규) | `@baechan/ui` patch |
| `docs/FE-ARCHITECTURE.md` §10 | 열린 직후 가드 설명 옆에 닫히는 동안의 가드 추가 |
| `CHANGELOG.md` | `[Unreleased]` Fixed 항목 |
| `docs/plans/2026-12-23-double-submit-guard.md`(신규) | 이 계획의 사본. `pnpm docs:index`로 색인 갱신 |

### Phase 2 — FE PR 2: 표와 두 번 눌러 보는 테스트

```mermaid
flowchart TD
  A["화면 훅에서 새 쓰기 요청을 씀"] --> B{"submit-sites 목록이나<br/>이유 표에 있나?"}
  B -->|"없음"| C["단위 테스트 실패<br/>무엇을 적어야 하는지 안내"]
  B -->|"이유 표에 있음"| D["통과"]
  B -->|"목록에 있음"| E{"e2e 사례도 적었나?"}
  E -->|"없음"| F["type-check 실패"]
  E -->|"있음"| G["브라우저가 두 번 누르고<br/>요청이 1번인지 셈"]
```

| 위치 | 변경 내용 |
|---|---|
| `src/test/submit-sites.ts`(신규) | 두 번 눌러 볼 22개의 이름 목록과 타입 `SubmitSite` |
| `src/test/submit-sites.test.ts`(신규) | `src`에서 `use…Mutation(`을 부르는 곳을 모두 찾아(`entities/**/api`와 테스트 제외) 목록 + 이유 표와 같은지 본다. 이유 표 12개도 여기 둔다. 없어진 이름이 남아 있어도 실패 |
| `e2e/double-press.cases.ts`(신규) | `Record<SubmitSite, DoublePressCase>`. 사례마다 누를 버튼까지 여는 법, 셀 요청, 가짜 응답을 적는다. 로그인 전 화면은 `page-a11y.cases.ts`의 `signedOutOnly` 방식을 따른다 |
| 같은 파일의 추가 사례 | 버튼을 거치지 않는 ⌘/Ctrl+Enter 두 번: 댓글 등록, 댓글 수정 |
| `e2e/double-press.spec.ts`(신규) | 표를 돌린다. 응답을 붙잡고 `mouse.dblclick` → 요청 1번 → 응답을 놓아준 뒤에도 1번 |
| `docs/FE-ARCHITECTURE.md` | 새 절 "두 번 눌러도 한 번만 보낸다"(어디에 무엇을 적는지)와 §21 체크리스트 한 줄 |
| `.claude/CLAUDE.md` | 패턴 표에 한 줄. 규칙은 테스트가 막으므로 길게 적지 않는다 |
| `docs/TESTING.md`, `CHANGELOG.md` | 스펙 표에 한 줄, Tests 항목 |

**두 번 눌러 볼 22개**
- 글: 등록, 수정, 삭제, 공개 전환, 메모
- 댓글: 등록, 답글 등록, 수정, 삭제
- 폴더: 사이드바에서 만들기, 저장 창에서 만들기, 이름 바꾸기, 삭제
- 계정: 로그인, 로그아웃, 가입, 프로필 수정, 비밀번호 변경, 재설정 요청, 재설정 확정, 인증 메일 재발송, 탈퇴

**이유를 적을 12개**
- 글 좋아요, 댓글 좋아요, 폴더 고정, 저장 창의 북마크 요청 4개, 알림 읽음 3개: 같은 값을 보내 두 번 가도 결과가 같다.
- 이메일 인증 확정: 누르는 버튼이 없다.
- `useAuth`의 로그인: 부르는 화면이 없다.

실측에서 두 번 나가는 곳이 더 나오면 `useCreateFolderForm.ts`의 `submittingRef` 방식으로 같은 PR에서 고치고 바로 알린다. 화면에 보이는 동작이 달라져야 하면 멈추고 묻는다.

### Phase 3 — BE PR: 만드는 API의 중복 방지 검사

Phase 1·2와 배포 순서가 얽히지 않는다.

| 위치 | 변경 내용 |
|---|---|
| `src/test/kotlin/com/example/linksphere/architecture/ControllerSignatureRulesTest.kt` | 201을 주는 `@PostMapping`은 `@RequestHeader("Idempotency-Key")`를 받거나 이유 표에 있어야 한다. 표에 없는 메서드가 남아도 실패 |
| 같은 파일의 이유 표 | `signup`(같은 이메일은 DB가 거절), `createBookmarkFolder`(회원별 같은 이름은 `uk_bookmark_folders_user_name`이 거절), `createUpload`(업로드 자리는 요청마다 새로 주는 것이 맞고 횟수 제한이 있음) |
| `docs/BE-ARCHITECTURE.md` §2 검사 표, §7-14 | 새 검사 한 줄, 키 없이 만들 때 이유를 적는 곳 |

## 영향 범위

- **공용 확인 창**: 글·댓글·폴더 삭제, 탈퇴, 공개 전환, 로그아웃, 쓰던 글 이탈 확인 창이 모두 함께 바뀐다. 구현 전에 `pnpm graph`로 사용처를 다시 뽑는다.
- **npm 패키지 `@baechan/ui`**: patch 변경이다. 게시는 평소 릴리즈 절차를 따른다.
- **데이터·API 계약**: 바뀌지 않는다.
- **다른 작업**: FE에 다른 세션의 워크트리(`admin-page`)가 있다. 이 작업은 새 워크트리에서 하고 그쪽은 건드리지 않는다.

## 검증 방법

1. **Phase 1**: 새 스토리가 고치기 전에 실패하고 고친 뒤 통과하는지 본다(`pnpm test:storybook`). 포장본은 `pnpm build:example`로 확인한다.
2. **Phase 2 두 번 누르기**: `pnpm test:e2e e2e/double-press.spec.ts`. Phase 1의 조건을 잠깐 빼서 확인 창 사례가 실패하는지도 본다.
3. **Phase 2 빠뜨림 검사**: 목록에서 한 줄을 지우면 단위 테스트가, e2e 사례 하나를 지우면 `pnpm type-check`가 실패하는지 확인하고 되돌린다.
4. **Phase 3**: 이유 표에서 한 줄을 지워 실패하는지 본 뒤 되돌리고 BE 테스트를 돌린다.
5. **공통(FE)**: `pnpm type-check`, `pnpm test:related`, `pnpm lint`, `pnpm check:deps`, `pnpm check:docs`. 전체 테스트는 PR CI 결과로 확인한다.
6. **화면**: 글 삭제를 두 번 눌러 안내가 하나만 뜨는 모습을 고치기 전후로 녹화해 보여 준다.
7. **PR과 배포**: PR을 열기 전에 `plan-verifier`로 대조한다. 병합은 PR마다 사용자 승인을 받고, 배포 성공을 확인한 뒤 보고한다.

## 남은 것 (Unresolved questions)

- **검사가 못 잡는 것**: 이미 표에 있는 기능에 버튼만 하나 더 붙이는 경우. 문서의 새 절에 적는다.
- **그대로 두는 것**: 인증 메일을 보낸 뒤 버튼이 다시 켜져 또 누르는 경우. 두 번 클릭이 아니라 다시 요청하는 동작이고 서버의 횟수 제한이 있다.
- **기록만**: `useAuth`의 로그인 함수를 부르는 화면이 없다. 이 계획에서는 지우지 않는다.
