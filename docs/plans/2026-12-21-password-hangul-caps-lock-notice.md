# 비밀번호 칸: 한글이 들어오면 안내하고 보내지 않기, Caps Lock이 켜져 있으면 알리기

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #821 · 2026-12-21 대조 · 이탈 2 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 이탈(사용자 승인): Caps Lock 안내를 칸을 벗어날 때 지우지 않고 남겨 둠. 지우면 마우스로 [로그인]을 누르는 순간 안내 줄이 사라져 버튼이 14px 올라가고, 버튼 아래쪽을 누른 클릭이 빗나갔다. 비밀번호 칸에서 다음 키를 칠 때 다시 읽는다
- 이탈(사용자 요청): Caps Lock 안내를 칸마다 따로 두지 않고, 한 폼에서 마지막으로 친 칸에만 보임. 비밀번호와 확인 칸에 안내가 둘 다 남는 것을 화면에서 보고 바꿨다
- 알려 둘 가장자리: 비밀번호 변경에 성공해 칸이 비워진 뒤에도 Caps Lock 안내는 다음 키를 칠 때까지 남는다(`docs/AUTH.md` §8-G)
- 계획에 없던 변경(보강): Caps Lock 안내가 떠 있을 때 로그인 버튼 아래쪽을 눌러도 요청이 나가는지 보는 e2e
- 계획에 없던 변경(보강): 가입·재설정 폼의 안내 연결 테스트, 확인 칸 문구의 한글 스토리
- 계획에 없던 변경(보강): 문서 동기화 — `docs/FE-ARCHITECTURE.md`, `docs/TESTING.md`, `docs/UNSAVED-CHANGES-GUARD.md`, `docs/AUTH.md`의 "자주 하는 수정" 표, `texts-conventions` skill
- 배포 뒤 확인: 실제 키보드로 안내가 뜨고 사라지는 것을 사용자가 확인함(#826). 첫 답은 배포 전에 열어 둔 창에서 본 실패였고 새로고침하니 떴다(`docs/MANUAL-CHECK.md` §10.4)
- 대체됨(일부): `docs/plans/2026-12-23-caps-lock-notice-off.md`(#875) — Caps Lock 키 자체의 `keyup`을 읽지 않던 것을 읽게 바꿨다. Mac의 Chrome·Safari는 끌 때 그 신호만 보내, 꺼도 다음 글자를 칠 때까지 안내가 남았다

<!-- plan-result:end -->

> 비밀번호 칸에 한글이 들어오면 바로 안내하고, 제출해도 서버로 보내지 않는다. Caps Lock이 켜져 있으면 켜져 있다고만 알린다. 모든 비밀번호 칸에 적용한다. FE PR 1개이고 서버와 공용 UI 패키지(`packages/ui`)는 바뀌지 않는다.

## Context

2026-12-21 사용자가 `qlalfqjsgh`를 치려다 `ㅂlalfqjsgh`처럼 한글이 섞인 비밀번호를 업계가 어떻게 다루는지 물었다. 조사 뒤 안내하고 막기로 정했다.

- **지금 문제:** 로그인 칸은 비었는지만 본다(`auth.schema.ts`의 `loginPasswordSchema`). 한글이 섞이면 이유 없이 "틀린 비밀번호"가 되고, 연속 5번이면 계정이 잠긴다. 잠기면 메일로 비밀번호를 새로 정해야 풀린다.
- **한글은 언제나 틀린 값이다:** 새 비밀번호는 2026-09-28(FE #222, BE #44)부터 출력 가능 ASCII만 받는다.
- **대소문자는 구분한다:** 서버가 BCrypt로 비교하므로 Caps Lock이 켜져 있으면 틀린 비밀번호가 된다. 다만 일부러 켠 것일 수 있어 오류는 아니다.
- **이미 되는 곳:** 가입·재설정·변경의 새 비밀번호 칸은 한글을 치는 즉시 안내하고 제출을 막는다(`usePasswordFieldsFeedback.ts`). 없는 칸에 같은 방식을 넣는 일이다.

국내 서비스의 공개 PC 로그인 화면(2026-12-21, 한글과 Caps Lock 신호를 프로그램으로 넣고 전송은 모두 차단해 확인):

| 서비스 | 한글을 쳤을 때 | 로그인을 누르면 | Caps Lock 안내 |
| --- | --- | --- | --- |
| [네이버](https://nid.naver.com/nidlogin.login) | 바로 안내 | 서버로 보냄 | 있음 |
| [카카오계정](https://accounts.kakao.com/login/) | 안내 없음 | 보내지 않음("입력한 비밀번호가 올바르지 않습니다.") | 없음 |
| 토스페이먼츠·토스 비즈니스·토스플레이스 | 안내 없음 | 서버로 보냄 | 없음 |
| 이 계획 | 바로 안내 | 보내지 않음 | 있음 |

```mermaid
flowchart TD
    K["비밀번호 칸에 글자를 침"] --> H{"한글·이모지가 있나"}
    H -- "예" --> R["빨간 안내<br/>Caps Lock 안내는 숨김"]
    R --> S1["제출해도 서버로 보내지 않음<br/>잠금 횟수 그대로"]
    H -- "아니오" --> C{"Caps Lock이 켜져 있나"}
    C -- "예" --> N["회색 안내: Caps Lock이 켜져 있어요."]
    C -- "아니오" --> E["안내 없음"]
    N --> S2["제출하면 서버로 보냄"]
    E --> S2
```

## 대화와 달라진 점

- 확인 칸: 대화에서는 비밀번호 확인 칸에 한글 안내가 "이미 있음"이라고 했는데, 실제로는 "비밀번호가 일치하지 않아요."만 뜬다. 답(질문 12-21 "달라진 점"): 확인 칸에도 한글 안내를 추가한다.
- 문구: 대화에서는 "비밀번호에는 한글을 사용할 수 없어요. …"로 보여 줬는데, 이 검사가 이모지도 막아 지금 문구의 "이모지"를 남긴다. 답(질문 12-21 "문구"): "비밀번호에는 한글이나 이모지를 사용할 수 없어요. 영문 자판인지 확인해주세요."

## 판단이 필요했던 항목

### 사용자가 정한 것 (2026-12-21)

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 한글이 들어왔을 때 | 입력은 되고, 바로 안내하고, 제출하면 보내지 않는다 | 기각: 영문으로 자동 변환(한글 상태에서는 `A`와 `a`가 모두 `ㅁ`이라 대문자를 되살릴 수 없다). 기각: 입력 자체를 막기(점으로 가려져 글자가 빠진 것을 모른다). 기각: 안내만 하기(그대로 누르면 잠금 횟수가 는다) |
| 예전에 한글로 만든 비밀번호 | 있더라도 막는다 | 그런 계정이 있는지는 암호화돼 확인할 수 없다. 로그인이 안 되면 사용자가 처리한다. 비밀번호 찾기 메일로도 풀린다 |
| Caps Lock | 켜져 있을 때 상태만 알리고 제출은 막지 않는다 | 대문자가 맞는 비밀번호일 수 있다 |
| 배포 뒤 확인 | 실제 키보드로 사용자가 한 번 확인한다 | 자동 테스트는 진짜 Caps Lock을 켤 수 없다 |

### Claude가 정한 것

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 한글 판정 | 지금 판정(출력 가능 ASCII가 아니면 위반)을 상수 `PASSWORD_ASCII_PATTERN` 하나로 모아 쓴다 | 같은 정규식이 `auth.schema.ts`와 `PasswordUtil.findViolation`에 따로 있고, 이번에 두 곳이 더 필요하다. 형식은 `account.contract.ts`의 `NICKNAME_PATTERN`을 본떴다 |
| 새 훅 `useCapsLock` | Caps Lock 상태와 키 처리기를 돌려준다 | `getModifierState`·`onKeyUp`을 `src`·`packages/ui/src`에서 찾았지만 기존 것이 없다. 자동 완성이 보내는 키 이벤트에는 이 함수가 없을 수 있는데, React 18.3.1이 없을 때를 처리한다(`react-dom.development.js:7188`) |
| 새 훅 `useCurrentPasswordFeedback` | 이미 있는 비밀번호를 묻는 세 칸(로그인·현재 비밀번호·탈퇴)의 안내를 계산한다 | `usePasswordFieldsFeedback`은 새 비밀번호와 확인 칸 한 쌍, 조건 목록을 전제로 해 한 칸짜리에는 쓸 수 없다 |
| 새 부품 `PasswordFieldNotice` | 칸 아래 빨간 글 한 줄과 Caps Lock 한 줄을 그린다 | `FormField`의 오류 글은 제출한 뒤에만 나온다. `PasswordConfirmMessage`는 정해진 상태만 받는다. 항상 렌더하는 `aria-live` 줄은 그 부품을 본떴다 |
| 두 안내가 겹칠 때 | 한글 안내가 있으면 Caps Lock 안내를 숨긴다. "일치하지 않아요" 같은 다른 오류와는 함께 보인다 | 불일치의 원인이 Caps Lock일 수 있다 |
| 두 문장 문구의 줄바꿈 | 새로 그리는 자리는 `SentenceText`를 쓴다(`docs/FE-ARCHITECTURE.md` §30). `PasswordRequirementList`는 지금대로 둔다 | 그 목록까지 바꾸면 요청에 없는 "쉬운 비밀번호" 문구의 줄바꿈도 달라진다 |
| 놓을 자리 | 앱의 `entities/auth` | 공용 UI 패키지는 앱 문구를 가질 수 없고, 이미 있는 `belowInput`과 키 이벤트 속성으로 충분하다. 패키지 버전도 오르지 않는다 |

## 세부 계획

| 위치 | 변경 내용 |
| --- | --- |
| `src/entities/auth/config/auth.contract.ts` | `PASSWORD_ASCII_PATTERN` 추가 |
| `src/entities/auth/utils/auth.util.ts` | `findViolation`이 새 상수를 쓴다. `resolveConfirmStatus`에 `nonAscii` 상태를 더하고 다른 판정보다 먼저 본다 |
| `src/entities/auth/model/auth.schema.ts` | `passwordValidationSchema`가 새 상수를 쓴다. `loginPasswordSchema`(로그인, 변경의 현재 비밀번호)에 같은 검사를 더한다. 강도 규칙은 더하지 않는다 |
| `src/entities/auth/@x/account.ts` (신규) | `PASSWORD_ASCII_PATTERN`만 내보낸다. `auth.contract.ts`는 import가 없어 순환이 생기지 않는다 |
| `src/entities/account/model/account.schema.ts` | `deleteAccountSchema`에 같은 검사를 더한다 |
| `src/shared/config/texts.ts` | `validation.passwordAsciiOnly`를 정한 문구로 고친다. `auth.password.capsLockOn`("Caps Lock이 켜져 있어요.")을 더한다 |
| `src/entities/auth/hooks/useCapsLock.ts` (신규) | `onKeyDown`·`onKeyUp`에서 상태를 읽고 `onBlur`에서 지운다. Caps Lock 키 자체의 `keyup`은 운영체제마다 값이 달라 읽지 않는다(네이버 스크립트와 같은 처리) |
| `src/entities/auth/hooks/useCurrentPasswordFeedback.ts` (신규) | 값의 위반을 치는 즉시 문구로, 나머지는 폼 오류 문구로 돌려준다. `inputProps`(`hideErrorMessage`, aria 속성, 키 처리기)와 `noticeProps`를 준다 |
| `src/entities/auth/ui/PasswordFieldNotice.tsx`, 스토리 (신규) | 빨간 글은 `text-fg-critical`, Caps Lock은 `text-fg-neutral-muted` |
| `src/entities/auth/hooks/usePasswordFieldsFeedback.ts` | 두 칸에 `useCapsLock`을 잇는다. 확인 칸의 기존 `onBlur`와 함께 부른다 |
| `src/entities/auth/ui/PasswordConfirmMessage.tsx` | `nonAscii` 문구 추가 |
| `useLogin.ts`·`LoginForm.tsx`, `useChangePassword.ts`·`ChangePasswordForm.tsx`, `useDeleteAccount.ts`·`DeleteAccountSection.tsx` | 훅에서 `useCurrentPasswordFeedback`을 불러 비밀번호 칸에 잇는다 |
| `SignUpForm.tsx`, `ConfirmPasswordResetForm.tsx`, `ChangePasswordForm.tsx` | 새 비밀번호 칸과 확인 칸 아래에 Caps Lock 줄을 잇는다 |
| `docs/AUTH.md` §8-G | 대상 칸, 두 안내의 규칙, 위 국내 서비스 비교를 적는다. 확인 칸 판정 표와 그림에 `nonAscii`를 더하고, 줄 번호와 "마지막 검토"를 고친다 |
| `CHANGELOG.md` | `[Unreleased]`에 항목 추가 |
| `docs/plans/2026-12-21-password-hangul-caps-lock-notice.md` (신규) | 이 계획의 사본. `pnpm docs:index`로 색인을 다시 만든다 |

순서는 이렇다.

1. 워크트리를 만든다(`worktree-procedure` skill). 진행 중인 `ui-2-0-0` 워크트리와는 파일이 거의 겹치지 않는다.
2. 실패하는 테스트를 먼저 쓰고, 한글 비밀번호가 요청으로 나가는 실패 출력을 남긴다.
3. 판정과 스키마 → 훅과 부품 → 폼 연결 순으로 고친다.
4. 화면을 찍어 보여 준 뒤 문서와 변경 이력을 고치고, `plan-verifier` 대조 후 PR을 연다. 병합은 사용자 승인을 받는다.

## 영향 범위

- **`LoginForm`**은 로그인 페이지와 로그인 창(`LoginDialog`)이 함께 쓴다. 바깥 클릭으로 닫지 않는 판정(`dirtyFields`)은 건드리지 않는다.
- **탈퇴:** 한글이 있으면 확인 창이 열리기 전에 막힌다.
- **기존 테스트:** 문구는 `TEXTS` 키로 찾아 문구가 바뀌어도 통과한다. 로그인의 "강도 규칙을 만족하지 않아도 통과한다" 테스트는 그대로 지킨다.
- **서버:** 요청과 응답이 그대로라 배포 순서가 없다.
- **바꾸지 않는 것:** 비밀번호 규칙, 잠금 횟수와 푸는 방법, 버튼의 활성 상태, `packages/ui`.

## 검증 방법

**완료 조건:** 모든 비밀번호 칸에서 한글을 치면 바로 안내가 뜨고, 제출해도 요청이 0건이다. Caps Lock 안내는 켜졌을 때만 보이고 제출을 막지 않는다.

| 확인할 것 | 방법 |
| --- | --- |
| 한글이면 로그인·변경·탈퇴 요청이 나가지 않음 | 훅 테스트. 고치기 전에 실패하는 출력을 남긴다 |
| 안내가 치는 즉시 뜨고 지우면 사라짐, 빈 칸 제출 문구는 그대로 | `useCurrentPasswordFeedback`·폼 테스트 |
| 확인 칸 `nonAscii`가 불일치보다 먼저 | `auth.util.test.ts`의 판정 표 |
| Caps Lock이 켜지면 뜨고, 꺼지거나 칸을 벗어나면 사라짐. 한글 안내가 있으면 숨음 | `useCapsLock`·`usePasswordFieldsFeedback` 테스트 |
| 로그인 화면 전체 흐름 | `e2e/login.spec.ts`에 한글 입력 → 안내 → 제출 → 로그인 요청 0건 |
| 새 테스트가 진짜 잡는지 | 스키마 검사 줄을 잠깐 빼서 실패하는지 본다 |
| 화면 | `browser-verification` skill로 PC와 폰 크기를 찍어 보여 준다. 로그인·변경·탈퇴·가입의 확인 칸 |
| 전체 | `pnpm type-check`, `pnpm test`, `pnpm lint`, `pnpm check:deps`, `pnpm check:docs`, `pnpm test:e2e`의 관련 스펙 |

## 남은 것

- (사용자) 배포 뒤 실제 키보드로 Caps Lock 안내 확인 — 자동 테스트는 켜졌다는 신호만 흉내 낸다. 내가 확인 이슈(`manual-check`) 하나를 열고, 단계는 "Caps Lock을 켜고 로그인 비밀번호 칸에 한 글자를 치면 안내가 뜨고, 끄고 한 글자 더 치면 사라진다" 하나로 둔다.
- **알려 둘 한계:** 웹페이지는 키를 눌러야 Caps Lock 상태를 알 수 있어, 칸을 누르자마자가 아니라 첫 글자부터 안내가 뜬다. Mac Chrome에서는 브라우저 자체 표시와 함께 보일 수 있다.
- **재지 않은 것:** 한글이 섞여 틀리는 일이 얼마나 잦은지는 재지 않았다.
