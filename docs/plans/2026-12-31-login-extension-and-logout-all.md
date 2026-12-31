# 로그인을 쓰는 동안 연장(최대 30일)하고 "모든 기기에서 로그아웃" 버튼 추가

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #919 · 2026-12-31 대조 · 이탈 0 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 범위: Phase 3(FE)와 검증 방법 3~6번을 대조함. Phase 1(BE)은 BE #375에서 따로 대조함
- Phase 2 확인: 12월 29일에 시작한 로그인의 만료가 배포 뒤 첫 갱신에서 1월 5일 → 1월 7일로 늘어남(운영, 읽기 전용 조회)
- 계획에 없던 변경(필수): 결정 색인을 다시 만들려고 주제 분류표에 새 결정 한 줄을 더함
- 계획에 없던 변경(보강): 테스트에서 쓰는 API 경로 상수, 요청 중 표시 테스트에 새 버튼 추가
- 계획에 없던 변경(보강): 문서 동기화 — `docs/MYPAGE.md`, `docs/FE-ARCHITECTURE.md`, FCM 해제 주석, 고친 문서의 마지막 검토 줄
- 정정: "비밀번호 확인" 항목의 "대화에서 알렸다"는 사실이 아니다. FE를 시작하기 전에 물었고, 사용자가 비밀번호를 묻지 않고 확인창만 두기로 정했다(ASVS 7.5.2의 재인증은 지키지 않는다)
- 정정: 되돌릴 때 BE 설정값을 `null`로 바꾸는 방법은 쓸 수 없다(타입이 null을 받지 않는다). BE #375를 revert한다

<!-- plan-result:end -->

> 일반 회원의 로그인을 갱신할 때마다 7일씩 다시 주되 로그인한 때부터 30일을 넘기지 않는다. 대신 늘어난 위험을 사용자가 바로 끊을 수 있게 계정 설정에 "모든 기기에서 로그아웃"을 넣는다. BE PR → FE PR 순서다.

## Context

지금은 매일 써도 로그인한 지 7일이면 로그인이 풀린다. 글을 쓰던 중이어도 마찬가지다. 쓰던 글은 화면에 남지만(FE `docs/AUTH.md` §8-I) 다시 로그인해야 하고, 로그인이 끝나면 푸시 알림도 함께 끊긴다.

사용자가 "작성 중이면 로그인을 조금 연장하는 방법"을 물었고, 업계 사례와 보안 기준을 조사한 뒤 활동 기준 연장으로 정했다.

```mermaid
flowchart LR
  subgraph 지금
    A1["로그인"] -->|"매일 써도"| A2["7일째 끝"]
  end
  subgraph 바꾼_뒤["바꾼 뒤"]
    B1["로그인"] --> B2["갱신할 때마다<br/>그때부터 7일"]
    B2 -->|"7일 동안 안 씀"| B3["끝"]
    B2 -->|"계속 씀"| B4["로그인한 때부터<br/>30일째 끝"]
    B2 -->|"모든 기기에서 로그아웃<br/>비밀번호 변경·재설정"| B5["바로 끝"]
  end
```

확인한 사실(BE·FE `origin/main`, 2026-12-31):

- `SessionSite.MEMBER`는 `maxLifetime = null`이라 갱신해도 만료 시각이 그대로다. `ADMIN`은 이미 "쓰는 동안 연장 + 최대 기간" 방식이고(35분씩, 최대 8시간), 계산은 `MemberSessionService.nextRefreshExpiresAt`가 두 사이트 모두에 대해 한다.
- 상한은 같은 로그인의 가장 오래된 기록(`findFamilyStartedAt`의 `MIN(createdAt)`)부터 센다. `member_sessions` 기록을 지우는 코드는 없다.
- 쿠키 수명은 `AuthController`가 `refreshExpiresInSeconds`로 정하므로 함께 늘어난다.
- `POST /auth/logout-all`은 BE에 있고 FE에서 부르는 곳이 없다. 그 회원의 로그인을 이 기기와 관리자 사이트까지 모두 끊는다. 데모 계정은 403 `ACCESS_DENIED`다.

### 근거

- OAuth 브라우저 앱 표준 초안: 토큰을 쓸 때마다 바꾸고, 최대 기간이나 미사용 만료를 두고, 정해 둔 최대 기간을 넘겨 늘리지 않는다([draft-26](https://www.ietf.org/archive/id/draft-ietf-oauth-browser-based-apps-26.txt)).
- NIST SP 800-63B-4: AAL1은 전체 기간 30일 이내를 권한다([AAL](https://pages.nist.gov/800-63-4/sp800-63b/aal/)).
- OWASP ASVS 5.0 7.3.1·7.3.2(미사용 만료, 최대 기간), 7.5.2(사용자가 로그인을 보고 끊기)([V7](https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x16-V7-Session-Management.md)).
- 국내: KISA 주요정보통신기반시설 가이드는 미사용 10분을 권한다고 한다(원문 미확인, [이글루 글](https://www.igloo.co.kr/security-information/%EC%9B%B9-%EC%B7%A8%EC%95%BD%EC%A0%90-%EC%A0%90%EA%B2%80-%ED%98%84%EB%AA%85%ED%95%98%EA%B2%8C-%ED%95%98%EB%8A%94-%EB%B2%95/)에서 재인용). 지정된 기반시설용이라 우리에게 의무는 아니라고 판단했고, 지금의 7일도 이미 넘는다.

## 대화와 달라진 점

없음

## 판단이 필요했던 항목

### 사용자가 정한 것 (2026-12-31)

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 연장 방식 | 갱신할 때마다 7일, 로그인한 때부터 최대 30일 | **작성 중일 때만 연장**: 서버가 정말 쓰는 중인지 확인할 수 없고, 상태가 늘어나는 데 비해 얻는 것이 작다. **최대 14일**: 더 조심스럽지만 2주마다 로그인한다. **그대로 두기**: 글은 안 잃지만 7일마다 로그인한다 |
| 로그아웃 범위 | 이 기기도 포함해 모두 | **다른 기기만**: 새 서버 기능이 필요하고, 비밀번호 변경이 이미 그렇게 동작한다 |
| 버튼 자리 | "비밀번호 변경"과 "회원 탈퇴" 사이의 따로 구역 | **비밀번호 구역 안**: 비밀번호 변경의 일부로 읽힌다 |
| "새로운 기능" 화면 | 올린다 | 올리지 않기 |

### Claude가 정한 것

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 비밀번호 확인 | 묻지 않고 확인창만 띄운다 | 다른 사람이 눌러도 로그아웃될 뿐이다. 대화에서 알렸다 |
| 새 훅 `useLogoutAllMutation` | 서버 응답을 기다린 뒤 이 탭을 정리한다 | 기존 `useLogoutMutation`(`auth.queries.ts`)은 응답을 기다리지 않고 바로 정리한다. 그대로 쓰면 다른 기기가 안 끊겼는데 끊긴 것처럼 보인다 |
| 이 탭 정리 코드 | `useLogoutMutation`의 정리 부분(상태·캐시, 인증 세대, 멱등 키, FCM 해제)을 같은 파일의 지역 함수로 빼서 둘이 쓴다 | 복사하면 한쪽만 고쳐질 수 있다. 기존 로그아웃의 순서와 동작은 바꾸지 않는다 |
| 새 슬라이스 `features/auth/logout-all` | 훅 `useLogoutAll`과 화면 `LogoutAllSection` | 가장 가까운 `features/account/delete`를 본뜬다. 그 훅은 비밀번호 폼과 탈퇴 요청에 묶여 있어 그대로 쓸 수 없다. `useDelayedLogout`은 상단 메뉴 전용이고 기존 로그아웃을 부른다 |
| 성공 안내 | 토스트 없이 피드로 옮기고 로그인 버튼이 보인다 | 기존 로그아웃과 같다 |
| 배포 순서 | BE → FE | 7일보다 길어진 로그인은 배포 7일 뒤에야 처음 생기므로 버튼이 조금 늦어도 위험이 늘지 않는다. FE 문서와 "새로운 기능" 글이 이미 배포된 사실을 적게 된다 |

### 위험 관리

| 위험 | 대응 |
| --- | --- |
| 훔친 쿠키나 공용 PC에 남은 로그인을 다른 사람이 계속 쓰면 최대 30일까지 산다(지금 7일) | 30일 상한, "모든 기기에서 로그아웃". 토큰 재사용 탐지와 비밀번호 변경 때의 전체 폐기는 그대로다 |
| 나중에 오래된 `member_sessions` 기록을 지우면 상한의 기준이 뒤로 밀린다 | 통합 테스트로 여러 번 갱신해도 상한이 그대로인지 지키고, `findFamilyStartedAt` 주석에 "살아 있는 로그인의 첫 기록은 지우지 않는다"를 적는다 |
| 응답을 못 받으면 처리됐는지 모른다 | `retry: false`, "확인하지 못했어요" 안내. 이미 처리됐으면 다음 요청에서 만료 안내가 뜬다 |
| 되돌리기 | BE 설정값을 `null`로 되돌리면 된다. 이미 연장된 로그인은 그때 정해진 시각(길어야 7일 뒤)에 끝난다 |

## 세부 계획

### Phase 1. BE PR — 로그인 연장

| 위치 | 변경 내용 |
| --- | --- |
| `domain/auth/SessionSite.kt` | `MEMBER`의 `maxLifetime`을 `Duration.ofDays(30)`으로. 두 사이트가 모두 값을 가지므로 `maxLifetime`을 null이 아닌 타입으로 바꾸고 KDoc을 고친다 |
| `domain/auth/MemberSessionService.kt` | `nextRefreshExpiresAt`의 null 분기를 지운다. `rotate` KDoc의 "늘어나지 않는다(7일)"를 새 규칙으로 고친다 |
| `domain/auth/MemberSessionRepository.kt` | `findFamilyStartedAt` 주석에 두 사이트가 쓴다는 것과 기록을 지울 때의 조건 |
| `domain/auth/AuthController.kt` | 로그인 API 설명의 "최대 7일"을 "마지막 갱신부터 7일, 로그인한 때부터 최대 30일"로 |
| `MemberSessionServiceTest.kt` | 만료를 물려받는다고 단정한 두 테스트(정상 갱신, 유예 안 재사용)의 기대값을 새 요구로 바꾼다 |
| `MemberSessionServiceIntegrationTest.kt` | 실제 Postgres로 네 가지: 갱신하면 다시 7일, 7일 동안 갱신하지 않으면 끝, 여러 번 갱신해도 30일을 넘지 않음, 배포 전에 만든 로그인도 다음 갱신부터 늘어남. `AdminAuthIntegrationTest`의 "얼마나 가나"를 본뜬다 |
| `docs/BE-ARCHITECTURE.md` §5 표, `README.md`(관련 설명이 있으면), `CHANGELOG.md` | 7일 설명을 새 규칙으로, 변경 이력 |
| `docs/plans/2026-12-31-login-extension-and-logout-all.md` (신규) | 이 계획 |

DB 구조 변경은 없다.

### Phase 2. BE 배포 확인

배포 워크플로 성공과 health를 확인한다. 사용자가 사이트를 한 번 새로고침하면 읽기 전용 계정으로 그 로그인의 만료 시각이 "그때부터 7일"로 늘었는지 본다.

### Phase 3. FE PR — "모든 기기에서 로그아웃"

```mermaid
flowchart TD
  P["[모든 기기에서 로그아웃]"] --> C{"확인창"}
  C -->|"취소"| S["그대로"]
  C -->|"로그아웃"| R["POST /auth/logout-all<br/>버튼 비활성"]
  R -->|"성공"| O["이 탭 정리 → 피드<br/>다른 탭도 로그아웃 반영"]
  R -->|"데모 계정 403"| D["접근 권한이 없어요"]
  R -->|"실패"| F["실패 안내, 로그인 유지"]
  R -->|"응답 없음"| U["확인하지 못했다는 안내"]
  R -->|"이미 만료된 로그인"| E["기존 만료 안내에 맡김"]
```

| 위치 | 변경 내용 |
| --- | --- |
| `src/entities/auth/api/auth.api.ts` | `logoutAll`(`specClient.post('/auth/logout-all')`) |
| `src/entities/auth/api/auth.queries.ts` | `useLogoutAllMutation`, 이 탭 정리 지역 함수. 오류 처리는 `useDeleteAccountMutation`을 본뜬다 |
| `src/features/auth/logout-all/hooks/useLogoutAll.ts`, `ui/LogoutAllSection.tsx` (신규) | 확인창과 버튼. `Button variant="outline"`, `useDelayedLoading` |
| `src/pages/myaccount/MyAccountPage.tsx` | 비밀번호 변경과 회원 탈퇴 사이에 구역과 `Divider` |
| `src/shared/config/texts.ts` | 아래 문구 |
| `src/shared/config/whats-new-entries.ts`, `whats-new.ts` | 아래 글, 최신 id. 날짜는 병합하는 날 |
| `src/shared/api/generated/*` | BE 배포 뒤 `pnpm codegen:fetch`·`pnpm codegen` |
| 테스트 | 훅·화면 단위 테스트, `submit-sites.ts`, `mutation-outcome-unknown.test.tsx`, `e2e/double-press.cases.ts`, `e2e/logout.spec.ts`(성공하면 피드로, 실패하면 로그인 유지) |
| `docs/AUTH.md` | §3·§6·§8-B의 "최대 7일", §8-F 데모 계정의 "호출하는 곳이 없습니다", 새 버튼의 동작 |
| `docs/FCM-PUSH-NOTIFICATION.md` §7 | 알림을 받을 수 있는 기간 7일 → 새 규칙 |
| `docs/DECISIONS.md` | 연장 방식 결정과 기각한 대안. `pnpm docs:index`로 색인 재생성 |
| `CHANGELOG.md`, `docs/plans/2026-12-31-login-extension-and-logout-all.md` (신규) | 변경 이력, 이 계획 |

문구:

| 자리 | 문구 |
| --- | --- |
| 구역 제목 | 로그인된 기기 |
| 설명 | 기기를 잃어버렸거나 공용 PC에서 로그아웃을 잊었다면 모두 끊을 수 있어요. 이 기기도 로그아웃돼요. |
| 버튼 / 처리 중 | 모든 기기에서 로그아웃 / 로그아웃 중... |
| 확인창 | 모든 기기에서 로그아웃할까요? 이 기기에서도 다시 로그인해야 해요. |
| 확인창 버튼 | 취소 / 로그아웃 |
| 실패 | 모든 기기에서 로그아웃하지 못했어요. 다시 시도해주세요. |
| 응답 없음 | 로그아웃됐는지 확인하지 못했어요. 로그인이 풀리면 처리된 거예요. |
| 새로운 기능 제목 | 모든 기기에서 한 번에 로그아웃할 수 있어요 |
| 새로운 기능 설명 | 계정 설정에서 "모든 기기에서 로그아웃"을 눌러보세요. 이제 자주 쓰는 기기에서는 로그인이 최대 30일까지 유지돼요. |
| 새로운 기능 버튼 | 계정 설정 보기 |

## 영향 범위

- **일반 회원 전체**: 7일 안에 한 번이라도 열면 로그인이 유지되고, 30일마다 다시 로그인한다. 배포 때 로그아웃되는 사람은 없다.
- **관리자 사이트**: 로그인 기간(35분, 최대 8시간)은 그대로다. "모든 기기에서 로그아웃"을 누르면 관리자 로그인도 끊긴다.
- **푸시 알림**: 로그인이 살아 있는 동안 오므로 함께 길어진다.
- **DB**: 갱신마다 색인(`idx_member_sessions_family`)을 쓰는 조회가 하나 늘고, 로그인 하나에 쌓이는 기록의 최대치가 약 4배가 된다.
- **바꾸지 않는 것**: access 1시간, 토큰 회전과 10초 유예, 재사용 탐지, 기존 로그아웃, 비밀번호 변경·탈퇴, API 응답 형태.

## 검증 방법

**완료 조건**: 일반 회원의 로그인이 갱신 때마다 7일로 늘고 30일을 넘지 않는다는 것을 실제 Postgres 테스트로 확인하고, 운영에서 갱신 한 번으로 만료 시각이 늘어난 것을 본다. 계정 설정의 버튼으로 다른 브라우저의 로그인까지 끊긴다.

1. **BE**: 새 통합 테스트가 고치기 전 코드에서 실패하는 출력을 남긴 뒤 구현한다. `./gradlew ktlintCheck test integrationTest`. PR의 `check`·`api-compat`·`serving-path`·`pr-body` 통과.
2. **상한 테스트가 진짜인지**: `minOf`를 잠깐 빼서 30일 테스트가 실패하는지 본다.
3. **FE**: `pnpm type-check`, `pnpm test:related`, `pnpm lint`, `pnpm check:deps`, `pnpm check:docs`, `pnpm test:e2e e2e/logout.spec.ts`와 `double-press`·`page-a11y` 스펙. PR의 `check`·`e2e` 통과.
4. **화면**: 폰과 데스크톱 폭에서 계정 설정, 확인창, 실패 안내를 캡처하고 누르는 과정을 녹화해 병합 전에 보여 준다(`browser-verification` skill).
5. **실제 폐기**: 로컬 BE와 테스트 DB에서 브라우저 두 개로 로그인하고, 한쪽에서 누른 뒤 다른 쪽의 다음 요청이 만료로 끝나는지 본다. 운영 계정으로는 하지 않는다.
6. **대조**: PR마다 열기 전에 `plan-verifier`로 계획과 비교한다.

병합은 PR마다 사용자 승인을 받는다.

## 남은 것

- **로그인된 기기 목록을 보여 주고 하나씩 끊기(ASVS 7.5.2 전체)**: 기기 이름과 접속 정보를 새로 저장해야 해서 이번 범위에 넣지 않는다.
- **오래된 `member_sessions` 기록 정리**: 원래 없던 기능이다. 만들게 되면 위 상한 조건을 지켜야 한다.
