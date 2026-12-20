# 로그인 잠금과 비밀번호 규칙을 국내 기준에 맞춘다

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(.claude/CLAUDE.md "계획과 PR 본문"). 아래는 승인된 계획 원문 -->

## 구현 결과

> #760 · 2026-12-17 대조 · Phase 1(화면)만 · 이탈 1 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 이탈(알 수 없는 값): 비밀번호 재설정 화면은 메일 링크만 들고 있어 이메일을 모르므로, 이메일이 들어간 비밀번호는 서버가 거절한 뒤에 알림. 가입·변경 화면은 입력 중에 알림
- 계획에 없던 변경(승인됨): 위 이탈, 비슷한 글자로 바꾼 단어를 더 넓게 막음(4→a, 3→e, 1·!→i, 1→l, $·5→s, 7→t 추가), 서버가 쉬운 비밀번호라고 거절하면 칸 안내와 함께 알림도 띄우고 가입 화면을 떠난 뒤의 실패 알림에도 같은 문구를 씀
- 계획에 없던 변경(보강): e2e용 인증 응답 목, 다른 문서의 줄 번호와 `docs/UNSAVED-CHANGES-GUARD.md`의 가입 실패 안내
- Phase 2(잠금)·Phase 3(쉬운 비밀번호)은 BE, Phase 4(정책 문서)는 claude-base에서 구현
- 대체됨(일부): docs/plans/2026-12-20-retry-time-as-clock-time.md(#798) — IP 제한용 "약 N분 뒤"를 다시 할 수 있는 시각으로 바꿨다

<!-- plan-result:end -->

> 비밀번호를 연속 5번 틀리면 잠그고, 메일로 본인을 확인해야 풀리게 한다. 틀릴 때마다 몇 번째인지 알리고, 쉬운 비밀번호는 만들 때 막는다. FE PR 1개, BE PR 2개, claude-base 커밋 1개다. DB에 표가 하나 늘어난다.

## Context

2026-12-17에 배포한 로그인 제한(BE #267, FE #757)은 OWASP·NIST만 보고 정했다. 사용자가 국내 기준으로 다시 하라고 했다. 국내 원문을 읽으니 두 가지가 어긋났다.

| 국내 기준 | 말하는 것 | 지금 |
| --- | --- | --- |
| [안전성 확보조치 기준](https://www.law.go.kr/LSW/admRulInfoP.do?admRulSeq=2100000281400) 제5조 6항 | 일정 횟수 이상 인증에 실패하면 접근을 제한한다. 숫자는 없다 | 15분 5번, 하루 100번 |
| [그 안내서 2026.11](https://pipc.go.kr/np/cop/bbs/selectBoardArticle.do?bbsId=BS217&mCode=G010030000&nttId=12611) PDF 73쪽 | 다시 들어오게 할 때는 정당한 사람인지 꼭 확인한다 | **15분 뒤 저절로 풀린다** |
| 같은 안내서 PDF 153쪽 | 쉬운 비밀번호와 유출된 비밀번호를 막는 것을 예로 든다 | **막지 않는다** |
| [KISA 패스워드 안내서 2019](https://www.kisa.or.kr/2060305/form?postSeq=2) 5장 | 8자 이상. 안전하지 않으면 다른 값을 요구한다 | 8자 이상만 |
| [ISMS-P 인증기준 안내서 2023.11](https://isms-p.or.kr/ntcn/rcsrm/selectGnrlRcsrmList.do) 94쪽 | 2종류를 섞어 8자 이상(예시). 반복·연속 글자, 아이디와 비슷한 것을 막는다 | 3종류를 섞어 8자. 막지 않는다 |

안내서 2026.11은 공식 게시글에서 판을 확인하고 [사본](https://pieinc.co.kr/guide/download/personal-information-safety-measures-guide)으로 읽었다. ISMS-P 인증은 우리 의무가 아니라 참고 기준이다.

```mermaid
flowchart TD
  A["비밀번호 입력"] --> B{"이미 5번 틀렸나"}
  B -->|"예"| X["잠김 안내"]
  B -->|"아니오"| C["횟수를 올리고 대조"]
  C -->|"맞음"| D["횟수를 지우고 진행"]
  C -->|"1~4번째 틀림"| E["5회 실패 시 잠긴다고 안내 (2/5)"]
  C -->|"5번째 틀림"| X
  X --> F["메일로 비밀번호를 새로 정함"] --> D
```

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 잠그는 횟수 | 연속 5번(사용자 결정 2026-12-17) | 기각: 10번(Claude 추천). 기각: 15분 5번 유지. 저절로 풀려 안내서와 어긋난다 |
| 푸는 방법 | 비밀번호 찾기 메일로만 푼다(사용자 결정 2026-12-17) | 이미 있는 기능을 쓴다. 시간이 지나도 풀리지 않는다 |
| 횟수 안내 | 첫 번째부터 "5회 실패 시 … (1/5)"로 보인다(사용자 결정 2026-12-17) | 기각: 3번째부터 남은 횟수만 보이기(Claude 추천). 효과를 잰 연구는 찾지 못했다 |
| 쉬운 비밀번호 | 이번에 함께 막는다(사용자 결정 2026-12-17) | 새로 만들 때만 본다. 지금 쓰는 비밀번호로는 그대로 로그인된다 |
| 글자 조합 | 8자 이상, 영문·숫자·특수문자를 유지한다(사용자 결정 2026-12-17) | 국내 예시보다 엄격하다. 앞서 약속한 "15자, 조합 폐지"는 NIST 기준이라 하지 않는다 |
| 변경·탈퇴 화면 | **제 판단**: 로그인과 따로 5번을 세고 같은 방법으로 푼다 | 켜 둔 기기에서 남이 틀려도 주인의 새 로그인은 막히지 않는다(2026-12-16 결정 유지) |
| 횟수 저장 | **제 판단**: 새 표 `password_attempts` | 기각: 지금의 `auth_rate_limits`. 시간이 지나면 지워지는 표라 잠금이 풀린다 |
| 막을 때 응답 | **제 판단**: 429에 새 코드 `PASSWORD_LOCKED`를 넣고 `Retry-After`는 뺀다 | 기각: 423. 옛 화면이 아무 설명 없이 "로그인에 실패했어요."만 띄운다 |
| 쉬운 비밀번호 검사 위치 | **제 판단**: 화면과 서버 둘 다. 서버가 최종 판단한다 | 기각: 서버만. 조건이 모두 초록인데 눌러야 거절된다 |

### 쉬운 비밀번호의 기준

대소문자는 구분하지 않는다. 숫자 4개·3글자 같은 경계는 우리가 정한 값이다.

| 막는 것 | 예 |
| --- | --- |
| 같은 글자 3개 이상 연속 | `aaa12345!` |
| 이어지는 숫자·알파벳·키보드 줄 4개 이상(거꾸로 포함) | `love1234!`, `qwer77!!` |
| 3글자 이상 덩어리가 바로 반복 | `123123a!` |
| 이메일 앞부분 포함(4글자 이상일 때) | `hong@…`의 `hong77!!` |
| 흔한 단어에 숫자·특수문자만 붙임(`@`→a, `0`→o로 바꾼 것 포함) | `password1!`, `P@ssw0rd!` |

### 깨질 수 있는 것

| 위험 | 대응 |
| --- | --- |
| 남이 일부러 5번 틀려 주인을 잠근다 | 이미 로그인된 기기는 그대로 쓴다. 메일로 바로 풀린다. 되풀이될 수 있는 것은 받아들인다 |
| 이메일 미인증 회원 3명의 주소가 가짜면 스스로 못 푼다 | 지금도 비밀번호를 찾을 수 없는 계정이다. 요청이 오면 운영자가 확인한다 |
| 데모 계정이 잠긴다 | 지금처럼 잠그지 않는다. 횟수도 보이지 않는다 |
| 없는 이메일만 다르게 응답한다 | 똑같이 세고 똑같이 안내한다 |
| 동시에 보낸 요청이 5번을 넘겨 대조한다 | 대조 전에 한 문장으로 올리고 읽는다. 지금의 동시 요청 테스트를 유지한다 |
| 실패한 요청이 취소되며 횟수도 사라진다 | 지금처럼 별도 트랜잭션으로 기록한다 |
| 이메일 해시가 계속 쌓인다 | 정리 잡이 30일 지난 행을 지운다. 회원의 잠금만 남긴다. 탈퇴가 끝나면 그 회원의 행도 지운다 |
| `password1!`로 가입하는 기존 테스트 | 규칙이 바뀐 것이라 입력값을 바꾼다. 바꾼 곳은 PR에 적는다 |

## 세부 계획

### Phase 1 — 화면 (FE `feat(auth)` PR, 먼저 배포)

옛 서버와도 맞아야 하므로 횟수나 새 코드가 없으면 지금 문구를 쓴다.

| 위치 | 변경 내용 |
| --- | --- |
| `src/shared/config/texts.ts`, `error-code.ts` | 아래 문구와 `PASSWORD_LOCKED`, `WEAK_PASSWORD` |
| `src/shared/types/common.type.ts` | 오류 응답에 `failedAttempts`, `maxAttempts`(선택) |
| `src/shared/utils/error.util.ts` | 횟수가 든 실패 문구와 잠김 문구를 고른다. 시간 단위 안내는 지우고, IP 제한용 "약 N분 뒤"는 남긴다 |
| `src/entities/auth/api/auth.queries.ts`, `src/entities/account/api/account.queries.ts` | 로그인·비밀번호 변경·탈퇴에 적용 |
| `src/entities/auth/utils/auth.util.ts`, `config/auth.const.ts`, `hooks/usePasswordFieldsFeedback.ts`, `model/auth.schema.ts` | 쉬운 비밀번호 검사. 기존 조건 목록 위 경고 줄에 이유를 바로 보인다. 지금의 `passwordValidationSchema`는 두고 따로 더한다 |
| 가입·변경·재설정 폼의 훅 | 서버가 `WEAK_PASSWORD`로 거절하면 비밀번호 칸에 같은 안내를 띄운다 |
| 테스트, `e2e/login.spec.ts`, `e2e/signup.spec.ts`, 스토리 | 횟수·잠김·쉬운 비밀번호 |
| `docs/AUTH.md` 8-K 등, `CHANGELOG.md`, `docs/plans/` | 바뀐 동작과 계획 원문 |

| 상황 | 문구 |
| --- | --- |
| 로그인 2번째 틀림 | 아이디 또는 비밀번호가 일치하지 않아요. 5회 실패 시 로그인이 잠겨요. (2/5) |
| 로그인 잠김 | 비밀번호를 5회 틀려 로그인이 잠겼어요. 비밀번호 찾기로 새로 정하면 바로 풀려요. |
| 변경·탈퇴 2번째 틀림 | 현재 비밀번호가 일치하지 않아요. 5회 실패 시 비밀번호 변경과 탈퇴가 잠겨요. (2/5) |
| 변경·탈퇴 잠김 | 비밀번호를 5회 틀려 잠겼어요. 로그아웃한 뒤 비밀번호 찾기로 새로 정하면 바로 풀려요. |
| 쉬운 비밀번호 | 추측하기 쉬운 비밀번호예요. 연속된 글자, 이메일, 흔한 단어는 피해주세요. |

### Phase 2 — 잠금 (BE `feat(auth)` PR)

| 위치 | 변경 내용 |
| --- | --- |
| `db/migration/V4__create_password_attempts.sql` (신규) | 이름(`attempt_key`, 기본 키), 횟수, 마지막 실패 시각(`timestamptz`). RLS를 켠다 |
| `domain/member/PasswordAttemptRepository.kt`, `TablePasswordAttempt.kt` (신규) | 횟수를 올리고 읽기, 지우기, 오래된 행 정리. `RateLimitRepository`의 방식을 본뜬다 |
| `domain/member/PasswordAttemptLimiter.kt` | 시간 창을 없애고 연속 5번으로 바꾼다. 호출하는 순서는 그대로다 |
| `AuthService.login`·`changePassword`, `AccountDeletionService.requestDeletion` | 틀리면 몇 번째인지 싣고, 5번째면 잠김으로 답한다 |
| `AccountDeletionService.purge`, `AccountPurgeJobHandler.kt` | 탈퇴가 끝난 회원의 행과 30일 지난 행을 지운다 |
| `global/exception/ErrorResponse.kt`, `InvalidCredentialsException.kt`, `GlobalExceptionHandler.kt` | `failedAttempts`, `maxAttempts`. 값이 없으면 응답에 넣지 않는다 |
| `.github/workflows/db-backup.yml` | 새 표는 구조만 백업한다 |
| `PasswordAttemptLimiterTest`, `PasswordAttemptLimitIntegrationTest` | 시간이 지나도 안 풀림, 재설정하면 풀림, 5번째에 잠김 안내, 정리해도 회원의 잠금은 남음. 15분·하루 상한 테스트는 요구가 바뀌어 교체한다 |
| `docs/TRAFFIC-MANAGEMENT.md` 7-1, `DATA-PROTECTION.md`, `DECISIONS.md`, `CHANGELOG.md`, `docs/plans/` | 새 규칙과 국내 근거. 12-16 계획의 결과 블록에 "대체됨"을 적는다 |

### Phase 3 — 쉬운 비밀번호 (BE `feat(auth)` PR)

| 위치 | 변경 내용 |
| --- | --- |
| `domain/member/PasswordStrengthPolicy.kt` (신규) | 위 다섯 기준. 화면과 같은 예시 표로 테스트한다 |
| `AuthService.signup`·`changePassword`, `PasswordResetService.confirmReset` | 저장하기 전에 검사한다. 재설정은 링크를 쓰기 전에 검사해 같은 링크로 다시 할 수 있다 |
| `GlobalExceptionHandler.kt` | 400 `WEAK_PASSWORD` |
| 테스트와 문서 | 세 경로의 거절, 기존 쉬운 비밀번호로 로그인됨 |

### Phase 4 — 공통 정책 문서 (claude-base)

`docs/AUTH-POLICY.md`를 국내 기준이 먼저 오게 다시 쓴다. 항목마다 국내 기준, 해외 표준, 기본값 순서로 적는다. 기본값은 연속 5번 잠금, 메일로 풀기, 8자 이상, 쉬운 비밀번호 막기다. `docs/DECISIONS.md`에는 2026-12-16 값을 바꾼 이유를 적는다. main 반영은 따로 묻는다.

### 진행 순서

1. FE와 BE를 각각 워크트리에서 만든다. 실패 테스트, 구현, 일부러 깨 보기, 문서, plan-verifier 대조, PR 순서다.
2. 화면 녹화를 보여 문구를 확인받고 FE를 먼저 병합·배포한다.
3. Phase 2를 병합한다. 배포가 멈추면 사용자가 GitHub Actions에서 SQL 실행을 승인한다.
4. Phase 3을 병합하고, 정책 문서를 반영한다. 병합은 PR마다 묻는다.

## 영향 범위

- **사용자가 느끼는 변화**: 15분을 기다리는 일이 없어진다. 5번 틀리면 메일을 확인해야 들어올 수 있다. 새로 정하는 비밀번호가 쉬우면 거절된다.
- **지금 쓰는 사람이 걸릴 가능성**: 운영 기록에서 가장 많이 틀린 횟수는 3번이었다(2026-12-16 조회).
- **API**: 로그인·비밀번호 변경·탈퇴의 401에 횟수가 더해지고 429 코드가 바뀐다. 가입·변경·재설정에 400 `WEAK_PASSWORD`가 생긴다.
- **되돌리기**: 코드만 되돌리면 된다. 새 표는 남아도 쓰이지 않는다.
- **바꾸지 않는 것**: IP 제한(15분 20번), 메일 한도, 글 수정 한도, 최소 길이와 글자 조합, 이미 저장된 비밀번호.

## 검증 방법

**완료 조건**: 새 테스트가 고치기 전 실패하고 고친 뒤 통과한다. 세 저장소에 반영되고 배포가 성공하며 운영에 새 표가 생긴다.

- FE: `pnpm check`, `pnpm type-check`, `pnpm test`, `pnpm check:deps`, `pnpm check:docs`, `pnpm docs:index`, 로그인·가입 e2e, PR CI
- BE: `./gradlew ktlintCheck test integrationTest shadowJar`, PR의 `check`·`api-compat`·`serving-path`
- 일부러 깨 보기: 성공 때 지우기 빼기, 로그인과 변경을 함께 세기, 재설정 때 지우기 빼기, 정리 잡이 회원 잠금까지 지우기, 쉬운 비밀번호 기준을 하나씩 빼기
- 화면 녹화: 모킹한 로컬 앱에서 로그인 1~5번째, 변경·탈퇴 잠김, 가입 때 쉬운 비밀번호
- 운영: 배포 성공, 새 표의 구조(읽기 전용 조회), 오류 로그. 실제 계정을 일부러 잠그지 않고 통합 테스트로 대신한다

## 남은 것

- 유출된 비밀번호 목록과 대조하기는 넣지 않는다. 외부 서비스에 물어봐야 한다.
- 고시의 다른 조항(접속 기록 보관, 관리자 인증 등)은 이번에 살펴보지 않았다.
