# 로그인한 상태에서도 비밀번호 찾기·재설정 화면 열기

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #878 · 2026-12-23 대조 · 이탈 0 · 미구현 1 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 미구현 → 보완함: 비밀번호 변경·탈퇴 잠금 문구의 이유를 문서와 `error.util.ts`에서만 고치고, 그 문구가 있는 `texts.ts`의 주석에는 "비밀번호 찾기는 로그인한 사람을 돌려보낸다"가 남아 있었음
- 계획에 없던 변경(필수): 두 폼이 링크 부품 하나를 함께 쓰면서 쓰이지 않게 된 `TEXTS.auth.resetPassword.backToLogin` 키를 지움. 화면 글자는 그대로
- 계획에 없던 변경(보강): `PasswordResetExitLink` 단위 테스트를 더함
- 계획에 없던 변경(보강): 문서 동기화 — `docs/TESTING.md`의 e2e 목록에 새 스펙을 적고, `e2e/signup-unsaved-changes.spec.ts`의 주석이 가리키던 옛 함수 이름을 고침

<!-- plan-result:end -->

> 로그인해 둔 브라우저에서도 비밀번호 찾기 화면과 재설정 화면이 열리게 한다. 재설정을 마치면 지금 로그인이 살아 있는지에 따라 홈이나 로그인 화면으로 보낸다.

## Context

관리자 사이트에서 "비밀번호 새로 정하기"를 누르면 `linksphere.click/auth/forgot-password`로 간다. 이 브라우저에 평소 계정이 로그인돼 있으면 화면이 열리지 않고 홈으로 보내진다. 메일로 받은 재설정 링크도 마찬가지다. `AppRoutes.tsx`의 `GuestGuard`가 로그인, 가입, 비밀번호 찾기, 재설정 네 화면을 한데 묶어 로그인한 사람을 돌려보내기 때문이다(코드로 확인했고 브라우저로 눌러 보지는 않았다. 구현 첫 단계에서 실패하는 테스트로 재현한다).

2026-12-23에 사용자가 고치기로 했다. 서버는 고치지 않는다. 두 API는 로그인 없이 받고(`SecurityConfig.kt`), 재설정하면 그 계정의 로그인만 모두 끊는다(`PasswordResetService.confirmReset`).

```mermaid
flowchart TD
  M["메일 링크로 재설정 화면을 연다"] --> S["새 비밀번호 저장"]
  S --> Q{"이 브라우저에<br/>로그인해 있나"}
  Q -->|"아니요"| L["로그인 화면 (지금과 같음)"]
  Q -->|"예"| R{"그 로그인이<br/>아직 살아 있나"}
  R -->|"예: 다른 계정을 재설정했다"| H["홈, 로그인 유지"]
  R -->|"아니요: 로그인한 그 계정이었다"| O["로그아웃 정리 뒤 로그인 화면"]
```

## 대화와 달라진 점

없음

## 판단이 필요했던 항목

### 사용자가 정한 것 (2026-12-23 대화)

| 항목 | 결정 | 근거·기각한 대안 |
|---|---|---|
| 재설정을 마친 뒤 | 다른 계정이었으면 로그인을 두고 홈으로, 로그인한 그 계정이었으면 로그인 화면으로 | [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html)는 재설정 뒤 자동 로그인 대신 평소처럼 로그인하게 하라고 한다. [Django](https://github.com/django/django/blob/main/django/contrib/auth/views.py)와 [Rails](https://github.com/rails/rails/blob/main/railties/lib/rails/generators/rails/authentication/templates/app/controllers/passwords_controller.rb.tt)는 화면을 누구에게나 연다. 늘 로그아웃하는 안은 상관없는 계정까지 로그아웃시키고, 늘 홈으로 보내는 안은 홈에서 뒤늦게 만료 안내가 뜬다 |
| 화면 맨 아래 글자 | 로그인한 사람에게만 "로그인으로 돌아가기" 대신 "홈으로 이동" | 이메일 인증 화면(`VerifyEmailStatus.tsx`)과 같은 방식 |
| "새로운 기능" 화면 | 올리지 않는다 | 막혀 있던 화면을 여는 작은 수정이다 |

### Claude가 정한 것

| 항목 | 결정 | 근거·기각한 대안 |
|---|---|---|
| 로그인이 살아 있는지 보는 법 | 기존 `authApi.refresh()`를 한 번 부른다. 성공하면 받은 토큰을 저장하고, 401이면 끊긴 것으로 본다 | 계정 조회 같은 일반 요청으로 보면 공용 만료 처리(`applySessionExpired`)가 먼저 돌아 "로그인이 만료됐어요"가 뜬다. 본뜬 코드는 `useAuthEpochSync.ts`의 `adoptSessionFromCookie` |
| 끊겼을 때 정리 | 기존 `AuthUtil.clearAll()`을 쓴다 | 토큰과 캐시를 지우고 로그인 화면으로 보내는 일을 이미 한다 |
| 확인 요청이 연결 문제로 실패하면 | 로그인을 그대로 두고 홈으로 보낸다 | 연결이나 서버 문제로는 로그아웃시키지 않는다는 기존 결정과 같다(`client.ts`, 2026-10-28 계획의 결정 12) |
| 확인하는 사이 다른 탭에서 로그인이나 로그아웃을 했으면 | 받은 토큰을 버리고 이동만 한다 | 다른 계정의 토큰을 저장하지 않으려는 기존 규칙(`AuthEpochUtil.hasChangedSince`)을 따른다 |
| 아래 글자를 그리는 부품 | `PasswordResetExitLink`를 새로 만들어 두 폼이 함께 쓴다 | 두 폼에 같은 링크가 이미 복사돼 있다. 로그인 여부까지 각각 넣으면 두 벌을 맞춰야 한다. `VerifyEmailStatus`의 버튼은 인증 결과까지 섞여 있어 그대로 쓸 수 없다 |
| 로그인 확인이 끝나기 전의 아래 글자 | 자리는 두고 보이지 않게 한다 | 로그인한 사람에게 "로그인으로 돌아가기"가 잠깐 보였다가 바뀌지 않게 한다. `VerifyEmailStatus`도 확인이 끝날 때까지 버튼을 정하지 않는다 |
| 비밀번호 변경·탈퇴의 잠금 문구 | "로그아웃한 뒤 비밀번호 찾기로 새로 정하면"을 그대로 둔다 | 비밀번호 찾기로 가는 링크가 로그인 화면에만 있어 지금 문구가 맞는 길 안내다. 문서와 주석에 적힌 이유만 고친다 |
| 로그인, 가입 화면 | 지금처럼 로그인한 사람은 못 연다 | 요청 범위 밖이다 |

## 세부 계획

| 위치 | 변경 내용 |
|---|---|
| `src/app/routes/AppRoutes.tsx` | 비밀번호 찾기와 재설정을 `GuestGuard` 밖의 `PublicLayout` 묶음으로 옮긴다 |
| `src/entities/auth/api/auth.queries.ts` | `useConfirmPasswordResetMutation`의 `onSuccess`가 위 그림대로 나눠 보낸다. 로그인하지 않은 사람은 지금과 같다 |
| `src/features/auth/password-reset/ui/PasswordResetExitLink.tsx` (신규) | 로그인 여부로 글자와 가는 곳을 고른다. 글자는 `TEXTS.auth.*.backToLogin`과 `TEXTS.auth.verifyEmail.goToFeed`를 다시 쓴다 |
| `RequestPasswordResetForm.tsx`, `ConfirmPasswordResetForm.tsx` | 맨 아래 링크를 새 부품으로 바꾼다 |
| `src/shared/hooks/useUnsavedChangesGuard.ts`, `src/shared/utils/error.util.ts` | "비로그인 전용이라", "로그아웃해야 열린다"고 적힌 주석과 지역 함수 이름을 사실에 맞춘다. 동작은 그대로다 |
| `docs/AUTH.md`, `docs/UNSAVED-CHANGES-GUARD.md` | 라우트 묶음, 재설정 뒤 이동, 잠금 문구의 이유를 고친다 |
| `CHANGELOG.md` | `Fixed` 항목 |
| `docs/plans/2026-12-23-password-reset-while-signed-in.md`, `docs/PLANS-INDEX.md` | 이 계획의 사본과 색인(`pnpm docs:index`) |

## 영향 범위

- **로그인하지 않은 사람**: 달라지는 것이 없다.
- **로그인한 사람**: 두 주소가 열린다. 재설정을 마칠 때 확인 요청이 한 번 늘어난다.
- **다른 탭**: 로그인한 그 계정을 재설정했으면, 서버가 이미 로그인을 끊었으므로 다른 탭은 지금처럼 다음 요청 때 만료 안내를 받는다.
- **서버, 관리자 사이트**: 바꾸지 않는다.

## 검증 방법

**완료 조건**: 로그인한 브라우저에서 두 화면이 열리고, 다른 계정을 재설정하면 로그인이 유지된 채 홈으로, 로그인한 그 계정을 재설정하면 로그인 화면으로 간다. 로그인하지 않은 사람의 동작과 로그인·가입 화면의 동작은 그대로다.

- **실패하는 테스트 먼저**: 브라우저 테스트(`e2e/`)를 쓰고, 고치기 전에 홈으로 보내져 실패하는 출력을 남긴다.
- **브라우저 테스트**: 로그인한 채 두 화면 열기와 아래 글자, 재설정 뒤 홈과 로그인 유지, 재설정 뒤 로그인 화면(만료 안내가 뜨지 않음), 로그인한 채 로그인 화면을 열면 지금처럼 돌려보내기를 본다. 데스크톱과 폰 크기로 돌린다.
- **단위 테스트**: 확인 요청의 성공, 401, 연결 실패, 다른 탭의 로그인 변경과 비로그인을 본다.
- **일부러 깨기**: 화면을 다시 묶음 안에 넣기, 확인 요청 빼기, 401 구분 빼기를 하나씩 해서 테스트가 잡는지 본다.
- **검사**: `pnpm type-check`, `pnpm check`, 관련 `pnpm test`, `pnpm check:deps`, `pnpm check:docs`, 전체는 CI로 확인한다.
- **화면**: 데스크톱과 폰 크기로 녹화해 보여 준다. API는 흉내 내고 운영에는 요청을 보내지 않는다.
- **대조와 병합**: `plan-verifier`로 이 계획과 비교하고, 병합은 사용자가 승인한 뒤 한다. 병합 뒤 배포 워크플로의 성공을 확인한다.

## 남은 것

- 비밀번호 변경·탈퇴 화면에서 잠겼을 때 비밀번호 찾기로 바로 가는 링크는 넣지 않는다. 원하면 따로 한다.
