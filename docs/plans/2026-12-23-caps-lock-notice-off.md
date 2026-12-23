# 비밀번호 칸: Caps Lock을 끄는 순간 안내도 사라지게 하기

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #875 · 2026-12-23 대조 · 이탈 0 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 계획에 없던 변경(보강): 문서 동기화 — 이 계획이 일부 뒤집는 `docs/plans/2026-12-21-password-hangul-caps-lock-notice.md`에 "대체됨(일부)" 표시

<!-- plan-result:end -->

> Mac의 Chrome·Safari에서 Caps Lock을 꺼도 "Caps Lock이 켜져 있어요."가 다음 글자를 칠 때까지 남는 문제를 고친다. FE PR 1개이고 서버와 공용 UI 패키지(`packages/ui`)는 바뀌지 않는다. 원래 변경은 #821이다.

## Context

사용자가 실제로 써 보니, Caps Lock을 꺼도 안내가 남아 꺼진 줄 모르고 비밀번호 칸에 글자를 여러 번 쳐 봤다. 그 글자는 가려진 칸에 그대로 섞인다. 못 지우고 제출하면 틀린 비밀번호가 되고, 연속 5번이면 계정이 잠긴다.

### 근본 원인

```mermaid
flowchart LR
  ON["Caps Lock 켬"] -->|"keydown · 켜짐"| R1["훅이 읽음"] --> S1["안내 뜸"]
  OFF["Caps Lock 끔"] -->|"keyup · 꺼짐"| X["훅이 무시함"] --> S2["안내 그대로"]
  K["다음 글자를 침"] -->|"keydown · 꺼짐"| R2["훅이 읽음"] --> S3["안내 사라짐"]
```

| 확인한 것 | 근거 | 확인 수준 |
| --- | --- | --- |
| 훅이 `CapsLock` 키의 `keyup`을 건너뛴다 | `src/entities/auth/hooks/useCapsLock.ts:21-26` | 코드 |
| 지금 테스트가 이 동작을 정답으로 적어 뒀다 | `src/entities/auth/hooks/useCapsLock.test.tsx:48-58` | 코드 |
| Mac Chrome은 Caps Lock이 꺼지면 `keyup`으로 보낸다 | [Chromium `cocoa_event_utils.mm`](https://github.com/chromium/chromium/blob/main/ui/events/cocoa/cocoa_event_utils.mm)의 `IsKeyUpEvent` | 소스 |
| Mac Safari도 같다 | [WebKit `PlatformEventFactoryMac.mm`](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/platform/mac/PlatformEventFactoryMac.mm)의 Caps Lock 분기 | 소스 |
| Mac에서 끌 때 오는 신호는 `keyup` 하나다 | [Kate Morley의 글](https://iamkate.com/code/caps-lock), [TanStack 문서](https://tanstack.com/hotkeys/latest/docs/framework/react/guides/key-lock-state) | 문서 |
| Mac Firefox는 끌 때도 `keydown`을 보낸다 | [Firefox `TextInputHandler.mm`](https://github.com/mozilla-firefox/firefox/blob/main/widget/cocoa/TextInputHandler.mm)의 Caps Lock 분기 | 소스 |

`keyup`을 건너뛴 것은 네이버 로그인 스크립트의 같은 조건을 따른 것인데, Mac에서 그것이 끌 때의 유일한 신호라는 점을 확인하지 않았다. 실제 키보드의 신호는 재지 않았고, 사용자가 본 증상과 위 근거가 맞는다.

## 대화와 달라진 점

없음

## 판단이 필요했던 항목

### 사용자가 정한 것 (2026-12-23)

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 안내가 사라지는 때 | Caps Lock을 끄는 순간 | 기각: 지금처럼 다음 글자까지 두기. 꺼졌는지 보려고 친 글자가 비밀번호에 섞인다 |
| "새로운 기능" 화면 | 올리지 않는다 | `CHANGELOG.md`에만 적는다 |
| 배포 뒤 확인 | 사용자가 실제 키보드로 한 번 눌러 본다 | 자동 테스트는 진짜 Caps Lock을 누를 수 없다. 지난 확인(#826)은 단계가 "끄고 한 글자 더 치면 사라진다"여서 이 문제를 못 잡았다 |

### Claude가 정한 것

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 고치는 방법 | `CapsLock` 키를 건너뛰는 조건을 지우고 `keydown`·`keyup`을 같은 함수로 읽는다 | 위 두 문서가 권하는 방식이다. 기각: Mac인지 가려서 처리. 코드가 늘고, 다른 운영체제에서 나빠진다는 근거가 없다 |
| 새 훅·함수·부품 | 만들지 않는다 | 기존 `useCapsLock`에서 끝난다 |
| 새 e2e | 더하지 않는다 | 훅 단위 테스트로 검증된다. e2e도 진짜 Caps Lock은 누를 수 없다 |

## 세부 계획

| 위치 | 변경 내용 |
| --- | --- |
| `src/entities/auth/hooks/useCapsLock.test.tsx:48-58` | "떼는 순간의 값은 읽지 않는다"를 "끄는 순간 꺼짐이다"로 바꾼다. 켤 때 `keydown`(켜짐), 끌 때 `keyup`(꺼짐)만 보내고 글자 없이 `off`를 기대한다. **훅보다 먼저 고쳐 실패 출력을 남긴다** |
| `src/entities/auth/hooks/useCapsLock.ts:19-27` | `onKeyDown`과 `onKeyUp`에 모두 `readCapsLock`을 넘긴다. 주석은 "Mac의 Chrome·Safari는 끌 때 `keyup`만 보낸다"와 근거 링크로 바꾼다 |
| `docs/AUTH.md` §8-G "한글과 Caps Lock" | 끄는 순간 사라진다는 것과 원인, 남는 한계를 적는다. 맨 위 "마지막 검토"도 고친다 |
| `CHANGELOG.md` `[Unreleased]` | `auth` 수정 항목을 더한다(`changelog-format`·`changelog-release` skill) |
| `docs/plans/2026-12-23-caps-lock-notice-off.md` (신규) | 이 계획의 사본. `pnpm docs:index`로 `docs/PLANS-INDEX.md`를 다시 만든다 |

작업은 `origin/main`에서 새로 만든 워크트리에서 한다.

## 영향 범위

- **적용되는 화면:** 로그인, 가입, 비밀번호 재설정, 비밀번호 변경, 탈퇴. 모두 `useCapsLock` 하나를 쓰므로(`useCurrentPasswordFeedback`, `usePasswordFieldsFeedback`) 다른 파일은 고치지 않는다.
- **바뀌는 기존 테스트 기대값:** `useCapsLock.test.tsx`의 한 건. 요구가 바뀐 것이라 PR에 따로 적는다.
- **그대로여야 하는 것:**
  - 칸을 벗어나도 안내를 지우지 않는다. 지우면 버튼이 움직여 클릭이 빗나간다(`e2e/login.spec.ts`가 지킨다). 이번에는 Caps Lock 키를 누를 때 사라지므로 클릭과 겹치지 않는다.
  - 안내는 마지막으로 친 칸 하나에만 보이고, 한글 안내가 있으면 숨는다.
  - Caps Lock이 켜져 있어도 제출은 막지 않는다.
- **Windows:** `keydown`에서 이미 바뀐 값이 오므로 지금과 같다(Chromium 소스로만 확인).

## 검증 방법

**완료 조건:** 비밀번호 칸에서 Caps Lock을 끄면 글자를 치지 않아도 안내가 사라진다. 위 "그대로여야 하는 것"의 기존 테스트는 고치지 않고 통과한다.

| 단계 | 확인 방법 |
| --- | --- |
| 1. 고치기 전 실패 | 바꾼 테스트를 `pnpm vitest run src/entities/auth/hooks/useCapsLock.test.tsx`로 돌려 실패 출력을 남긴다 |
| 2. 고친 뒤 통과 | 같은 명령, `pnpm type-check`, `pnpm test:related`, `pnpm lint`, `pnpm check:docs` |
| 3. 클릭이 빗나가지 않음 | `pnpm test:e2e e2e/login.spec.ts` |
| 4. 화면 | `browser-verification` skill대로 로그인 화면을 녹화해 보여준다. 켜짐·꺼짐 신호가 든 키 이벤트를 넣는 방식이라고 함께 적는다 |
| 5. PR과 배포 | `plan-verifier` 대조와 PR CI 통과를 보고하고 병합 승인을 받는다. 병합 뒤 배포 워크플로가 그 커밋으로 성공했는지 확인한다 |
| 6. 실제 키보드 | 아래 "남은 것" |

## 남은 것

- (사용자) 배포 뒤 실제 키보드로 확인 — 자동 테스트는 신호를 흉내 낼 뿐이다. 제가 확인 이슈(`manual-check`)를 하나 연다. 단계는 "새로고침한 로그인 화면의 비밀번호 칸에서 Caps Lock을 켰다가 끈다. 글자를 치지 않아도 안내가 사라진다" 하나다.
- **알려 둘 한계:** 다른 창이나 비밀번호가 아닌 칸에서 Caps Lock을 끄면 그 신호가 비밀번호 칸에 오지 않아, 다음 키를 칠 때까지 안내가 남는다. Linux에서 끌 때의 신호는 확인하지 않았다.
