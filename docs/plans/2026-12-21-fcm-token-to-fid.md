# 푸시 알림 주소를 등록 토큰에서 FID로 이전

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #819 · 2026-12-21 대조 · 이탈 2 · 미구현 0 — Phase 1(FE PR)과 배포 순서. Phase 3의 결과는 BE 레포의 같은 이름 계획에 있다(BE #315). 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 이탈(사용자 승인): FE CHANGELOG 항목의 스코프를 `fcm` 대신 `shared`로 씀. FE 스코프 목록에 `fcm`이 없음
- 이탈(절차): Firebase 서비스 계정 키 없애기와 FID 전환을 같은 날 배포하지 않기로 했는데, 키를 뺀 BE #311과 #819가 모두 2026-12-21에
  배포됨. #819를 병합하기 전에 BE 배포 상황을 확인하지 않았다. BE #315도 같은 날 배포함(사용자 승인)
- 계획에 없던 변경(보강): 로그아웃 때 Firebase 해제가 실패해도 로그만 남기는지 보는 테스트를 더함
- 계획에 없던 변경(보강): 검증하다 알게 된 것을 `docs/FCM-PUSH-NOTIFICATION.md`에 적음. `localhost`에서는 Firebase 등록이 403으로 막힌다는 것과,
  앱을 보고 있지 않으면 시스템 알림이 두 개 뜨는 원래 있던 문제다. 그래서 영향 범위의 "알림은 하나만 뜬다"는 지금 맞지 않는다. 두 개
  문제는 이 이전이 끝난 뒤 따로 계획하기로 함(사용자 결정)
- 계획에 없던 변경(보강): 서비스 워커에 버전을 맞춰야 한다는 주석을 더함
- 계획에 없던 변경(보강): 문서 동기화 — `docs/FCM-PUSH-NOTIFICATION.md`의 마지막 검토 줄·§1·§3·§5·§9, `docs/SERVICE-GLOSSARY.md`의 "FCM 토큰" 뜻
- 배포 뒤 확인(#823): FE 배포 뒤(11:43 KST)와 BE #315 배포 뒤(12:04 KST) 실제 댓글로 각각 알림이 떴고, 두 번째 발송 로그는
  `success: 1, fail: 0`이다. 로그인이 살아 있는 행 중 옛 주소로 남은 것은 0개였다

<!-- plan-result:end -->

> 없어질 예정인 Firebase 등록 토큰 대신 FID(Firebase Installation ID, 앱이 설치된 브라우저마다 붙는 고유 번호)로 알림을 보낸다. FE를 먼저 배포하고, 옛 토큰만 남은 살아 있는 기기가 0개가 되면 BE를 바꾼다. PR 둘(FE → BE).

## Context

Firebase가 등록 토큰 API를 deprecated로 표시했다. BE는 12-21(#307)부터 컴파일 경고를 오류로 막는데, 이 API만 `@Suppress("DEPRECATION")`
3곳으로 덮어 두었다. `addAllFids`로 이름만 바꾸면 저장된 등록 토큰이 거부돼 알림이 깨지므로 FE부터 옮겨야 한다.

```mermaid
flowchart LR
  subgraph 지금
    A1[FE getToken] -->|등록 토큰| B1[(fcm_tokens.token)] --> C1[BE addAllTokens]
  end
  subgraph PR1[PR 1 뒤 · FE]
    A2[FE onRegistered + register] -->|FID| B2[(fcm_tokens.token<br/>옛 토큰·FID 섞임)] --> C2[BE addAllTokens<br/>둘 다 받음]
  end
  subgraph PR2[PR 2 뒤 · BE]
    A3[FE register] -->|FID| B3[(fcm_tokens.token<br/>살아 있는 행은 FID)] --> C3[BE addAllFids]
  end
  지금 --> PR1 -->|옛 토큰만 남은<br/>살아 있는 행 0개| PR2
```

**확인한 사실**

| 사실 | 근거 |
|---|---|
| BE의 `token`·`tokens`는 이전 기간 동안 옛 토큰과 FID를 모두 받는다. `fid`·`fids`는 FID만 받는다 | [이전 안내](https://firebase.google.com/docs/cloud-messaging/migrate/tokens-to-fids)(서브에이전트가 읽음) |
| 기기가 FID로 등록하면 그 기기의 옛 토큰 발송은 `UNREGISTERED`로 실패한다. 삭제 날짜는 정해지지 않았다 | 같은 문서 |
| 최소 버전(JS 12.14.0, Java 9.10.0)을 이미 넘었다(12.19.0, 9.12.0) | 설치본 |
| `register()`는 값을 돌려주지 않고 `onRegistered` 콜백으로 FID를 준다. 콜백이 없으면 오류다. 부를 때마다 콜백이 불리고, Firebase 서버 등록은 처음·FID 변경·7일마다 한다 | `@firebase/messaging` 0.13.3 `dist/index.cjs.js:1125` |
| FID가 바뀌면 SDK가 스스로 다시 등록하고 콜백을 부른다(등록된 기기이고 콜백이 있을 때) | 같은 파일 `:1187` |
| `unregister()`는 등록한 적이 없어도 삭제 요청을 보낸다. 성공하면 저장된 FID 등록 정보와 옛 토큰 정보를 함께 지운다 | 같은 파일 `:1757` |
| 앱 SDK는 12.19.0인데 서비스 워커는 11.0.0이다. 새 워커는 구독이 바뀌면 FID를 다시 등록하고, 11.0.0은 옛 토큰을 다시 만든다(코드로만 확인, 재현 안 함) | `public/firebase-messaging-sw.js:8-9`, 12.19.0 `index.sw.cjs:1366` |
| 운영 `fcm_tokens`는 26행이고 로그인이 살아 있어 알림이 가는 행은 1개다. 죽은 로그인의 행과 `UNREGISTERED`·`INVALID_ARGUMENT` 행은 발송 때 지워진다 | `linksphere-ro` 조회(12-21), `FcmService.kt` |

## 대화와 달라진 점

- FE·BE를 함께 바꾸는 일 → PR 둘: 앞에서는 "FE와 BE를 함께 바꿔야 한다"고 했는데, 지금 BE 코드가 FID도 받아 FE를 먼저 배포할 수
  있다. 답(질문 12-21 "달라진 점"): 둘로 나눈다.
- 워커 버전 검사: 요청에 없던 추가다. 답(질문 12-21 "버전 검사"): 더한다.
- 실제 알림 확인을 사용자가 한 번 한다. 답(질문 12-21 "알림 확인"): 확인한다.

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
|---|---|---|
| PR 나누기 | FE → BE(사용자 결정) | 한꺼번에 하면 앱을 다시 열지 않은 기기의 알림이 끊긴다. FE만 바꾸면 BE의 deprecated 호출이 남는다 |
| BE로 넘어가는 기준 | 살아 있는 로그인에 묶인 행 중 PR 1 배포 전에 마지막으로 갱신된 행이 0개 + 실제 알림 확인 | 읽기 전용 계정은 `token` 열을 못 읽어 값의 길이로는 셀 수 없다. 앱을 열 때마다 `updated_at`이 갱신되므로 이것으로 센다. 늦어도 refresh 유효기간 7일이면 0이 된다 |
| 저장 위치와 API | `fcm_tokens.token` 열, `POST /fcm/token`의 `token` 필드, 함수 이름을 그대로 둔다 | 둘 다 "이 기기의 주소" 문자열이고 같은 열에 섞여야 PR 1이 성립한다. 이름을 바꾸면 DB 마이그레이션과 API 계약 변경이 생기는데 동작은 같다. 뜻은 주석과 문서에 적는다 |
| 콜백 방식 | `onRegistered`를 등록하고 콜백 안에서 서버에 올린다 | 콜백을 Promise로 감싸 FID 하나만 받으면, 나중에 FID가 바뀔 때 서버에 새 값이 올라가지 않는다. SDK가 콜백을 기다리지 않으므로 콜백 안의 실패는 따로 잡아 지금과 같은 로그를 남긴다 |
| 로그아웃 | `deleteToken` → `unregister`. 알림 권한이 `granted`가 아니면 부르지 않는다 | 등록한 적 없는 기기에서도 삭제 요청이 나가 오류 로그가 날 수 있다. 권한을 나중에 거둔 기기는 Firebase 등록이 남지만, 서버 행이 폐기된 로그인에 묶여 있어 발송되지 않는다 |
| 워커 버전 | 12.19.0으로 올리고, `package.json`의 `firebase`와 다르면 실패하는 테스트를 더한다(사용자 결정) | 번호가 문자열로 적혀 있어 Dependabot이 올리지 못한다. 빌드 때 번호를 넣는 방식은 `public/` 파일을 빌드 단계로 옮겨야 해 이번 범위보다 크다 |
| 새로 만드는 것 | 권한 확인 지역 함수 `isNotificationGranted()`, 테스트 파일 `firebase-sw-version.test.ts` | 권한 확인은 `reregisterFcmTokenIfGranted` 안에만 있어(`fcm.ts`) 두 번째로 쓸 곳이 생겨 같은 파일 안에서 뽑는다. 버전을 비교하는 기존 테스트는 없다(`firebasejs`로 레포 검색, `src/test/scripts/` 목록 확인) |
| CHANGELOG | FE·BE 각각 `Changed`에 `fcm` 한 항목 | 알림을 보내는 동작이 바뀌는 변경이다 |

**위험**

- **BE의 다른 작업과 겹침**: Firebase 서비스 계정 키 없애기(BE #304 뒤 단계)도 발송 경로를 바꾼다. 두 전환을 같은 날 배포하지 않고,
  하나의 알림 확인이 끝난 뒤 다음을 배포한다.
- **원래 있던 틈**: 로그아웃의 백그라운드 해제가 끝나기 전에 바로 다시 로그인하면 등록이 지워진 채 남을 수 있다. 지금 `deleteToken`도
  같은 구조이고, 앱을 다시 열면 재등록된다. 이번에 고치지 않는다.

## 세부 계획

### Phase 1 — FE PR

| 위치 | 변경 내용 |
|---|---|
| `src/shared/lib/firebase/fcm.test.ts` | mock을 `register`·`onRegistered`·`unregister`로 바꾼다. 기존 5개 시나리오(언제 묻고 언제 등록하는가)의 기대는 그대로 두고 FID가 서버로 가는지 본다. 추가: 콜백이 다시 불리면(FID 변경) 새 값도 올린다 / 서버 등록이 실패해도 처리 안 된 rejection이 없다 / 로그인 상태가 아니면 올리지 않는다 / 로그아웃은 권한이 있을 때만 `unregister`를 부른다 |
| `src/shared/lib/firebase/fcm.ts` | `getToken` → `onRegistered(messaging, 콜백)` 뒤 `register(messaging, { vapidKey, serviceWorkerRegistration })`. `deleteToken` → `unregister`. `isNotificationGranted()`를 뽑아 재등록과 로그아웃에서 쓴다. 공개 함수 3개의 이름·인자는 그대로. 주석을 FID 기준으로 고친다 |
| `public/firebase-messaging-sw.js:8-9` | `11.0.0` → `12.19.0`(app·messaging 두 줄) |
| `src/test/scripts/firebase-sw-version.test.ts` (신규) | 워커의 `firebasejs/<버전>`이 두 줄 모두 `package.json`의 `firebase`와 같은지 본다 |
| `scripts/inject-csp.js:35-40` | 주석의 `getToken()`을 `register()`로. 허용 주소는 그대로 |
| `docs/FCM-PUSH-NOTIFICATION.md` | §5 등록·해제 그림과 설명, 코드 발췌, 워커 버전, §12 용어(FID 추가), §11에 "BE는 아직 `addAllTokens`"와 넘어가는 기준 |
| `docs/SERVICE-GLOSSARY.md:437-453` | FCM·VAPID의 `getToken` 설명을 FID로 |
| `docs/DEPLOY.md` "npm 패키지 업데이트" | `firebase`가 올라가면 워커 두 줄도 맞춘다는 한 줄 |
| `CHANGELOG.md`, `docs/plans/2026-12-21-fcm-token-to-fid.md` (신규) | 항목 하나, 이 계획 사본과 `pnpm docs:index` 색인 재생성 |

### Phase 2 — 배포 뒤 확인

1. FE 배포 워크플로가 그 커밋으로 success인지 보고, 배포 완료 시각을 적어 둔다.
2. 사용자가 운영 앱을 새로고침한다. 이어서 탭을 닫아 두거나 다른 창을 본 상태에서, 다른 계정으로 내 글에 댓글을 하나 단다. 알림이
   떴는지 한마디로 알려 주면 된다. 배포 때 제가 순서를 다시 안내한다.
3. 제가 발송 로그(`[FCM] Sent to userId … success: 1`)와 아래 수를 확인한다.

   ```sql
   select count(f.id) from fcm_tokens f
   where f.updated_at < '<FE 배포 완료 시각>'
     and exists (select 1 from member_sessions s where s.family_id = f.session_family_id
                 and s.revoked_at is null and s.refresh_expires_at > now());
   ```

4. 0이면 Phase 3으로 간다. 0이 아니면 기다렸다 다시 센다. 알림이 뜨지 않으면 Phase 3으로 가지 않고 원인을 먼저 찾는다.

### Phase 3 — BE PR

| 위치 | 변경 내용 |
|---|---|
| `src/main/.../infra/fcm/FcmService.kt:45-57` | `addAllTokens` → `addAllFids`, `@Suppress`와 이유 주석 삭제. 실패한 행 정리 로직은 그대로 |
| `src/test/.../infra/fcm/FcmServiceTest.kt` | 추가: Firebase로 나가는 요청 본문이 `message.fid`에 저장된 값을 담고 `message.token`은 없다. 바꾸기 전에 실패하는 것을 먼저 본다 |
| `src/test/.../infra/fcm/FcmWithoutNettyTest.kt`, `AwsWorkloadIdentityTest.kt` | `addToken`·`addAllTokens` → `addFid`·`addAllFids`, `@Suppress` 삭제 |
| `TableFcmToken.kt`, `FcmTokenDTO.kt` | `token`에 이제 FID가 들어온다는 한 줄 주석 |
| `docs/BE-ARCHITECTURE.md:1112` | "없어질 예정인 기능" 항목을 끝난 일로 고친다 |
| `docs/DATA-PROTECTION.md:113` | "FCM 토큰"에 FID가 저장된다는 사실을 더한다 |
| `CHANGELOG.md`, `docs/plans/2026-12-21-fcm-token-to-fid.md` (신규) | `Migration`에 "FE PR 1이 먼저 배포돼 있어야 한다", 이 계획 사본 |
| FE `docs/FCM-PUSH-NOTIFICATION.md` §11 | BE 배포 뒤 작은 FE 문서 PR로 "남은 것"을 지운다 |

PR마다 `plan-pr-procedure` skill대로 대조하고, 병합은 각각 따로 승인받는다.

## 영향 범위

- **사용자**: 화면과 문구, 알림 권한을 묻는 시점은 그대로다. PR 1 뒤 앱을 처음 열면 조용히 FID로 다시 등록된다.
- **데이터**: 행이 기기마다 잠깐 둘(옛 토큰·FID)이 된다. 다음 발송 때 옛 행이 실패해 지워지고, 알림은 하나만 뜬다. 같은 브라우저에서 계정을
  바꾸면 FID가 같아도 `ON CONFLICT (token)`이 소유자를 새 계정으로 옮긴다(지금과 같은 동작).
- **되돌리기**: PR 1만 배포한 상태에서는 FE를 되돌리면 된다. PR 2 뒤에는 BE를 먼저 되돌린다. 옛 토큰을 `addAllFids`가 거부하기 때문이다.
- **앞으로의 PR**: `firebase`가 올라가는 Dependabot PR은 워커 두 줄을 맞춰야 통과한다.
- **바꾸면 안 되는 것**: API 스펙, DB 구조, 워커 등록 URL과 알림 클릭 동작, 알림 문구, CSP 허용 주소, 실패한 행 정리 규칙.

## 검증 방법

**PR 1(FE)**

1. 새 테스트가 지금 코드에서 실패하는 것을 먼저 본다(버전 테스트는 11.0.0 때문에 실패). 바꾼 뒤 통과하고, 콜백의 오류 처리와 권한 확인을
   잠깐 빼면 각각 실패하는지 본다.
2. `pnpm type-check`, `pnpm test`, `pnpm check`, `pnpm check:deps`, `pnpm check:docs`, `pnpm build` 통과.
3. 실제 Chrome(Playwright `channel: 'chrome'`)에서 우리 API만 가짜로 응답하게 하고 Firebase에는 실제로 등록한다. 운영 DB에는 아무것도
   쓰지 않는다. 볼 것: 등록 요청 200, `/fcm/token` 본문에 FID 모양 값, 다시 열어도 같은 값, 로그아웃하면 해제 요청, 새 워커가 오류 없이 켜짐.
   이 환경에서 푸시 구독이 안 되면 그렇게 보고하고 Phase 2의 확인으로 대신한다.
4. PR CI 통과, 병합 승인, 배포 success, 그리고 Phase 2.

**PR 2(BE)**

1. `FcmServiceTest`의 새 테스트가 바꾸기 전에 실패하고 바꾼 뒤 통과한다.
2. `./gradlew ktlintCheck test integrationTest shadowJar --no-daemon` 통과. `src`에 `addAllTokens`·`addToken`과 Firebase용
   `@Suppress("DEPRECATION")`이 0건.
3. PR CI(`check`·`api-compat`·`serving-path`·`pr-body`) 통과, 병합 승인, 배포 success.
4. 배포 뒤 첫 발송 로그가 `success: 1`인지 본다. 발송은 댓글이 달려야 생기므로 Phase 2와 같은 댓글을 한 번 더 부탁드리게 된다. 하지 않으면
   "발송은 확인 안 됨"으로 보고한다.

**완료 조건**: 운영에서 FID로 보낸 알림이 화면에 떴고, 두 레포에 등록 토큰 API 호출이 없고, Firebase용 경고 무시 표시가 0건이다.

## 남은 것

- Phase 3의 시작은 Phase 2의 수가 0이 되는 때에 달려 있다(보통 앱을 한 번 연 직후, 늦어도 7일).
- 죽은 로그인에 묶인 옛 행 25개는 그 회원에게 알림을 보낼 때만 지워진다. 원래 있던 동작이고 발송되지 않아 이번에 다루지 않는다.
