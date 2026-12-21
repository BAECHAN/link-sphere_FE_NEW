# 앱을 보고 있지 않을 때 시스템 알림이 두 개 뜨는 문제

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #825 · 2026-12-21 대조 · 이탈 0 · 미구현 1 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현". FE PR 기준 대조다. Phase 2와 Phase 3(BE)은 BE #318이 대조했다

- 배포: FE #825와 BE #318을 2026-12-21에 순서대로 배포했다. 운영에서 알림이 댓글마다 하나씩 뜨는 것을 사용자가 확인했다
- 확인하다 발견한 것: 시스템 알림을 누르면 앱만 앞으로 오는 문제와 "보러가기" 뒤에도 새 댓글이 안 보이는 문제. 전부터 있던 문제라 [2026-12-21-notification-open-comment.md](./2026-12-21-notification-open-comment.md)(#833)에서 따로 고쳤다
- 미구현 → 보완함: 알림 문서 §5의 포그라운드 훅 코드 발췌가 옛 코드로 남아 있던 것
- 계획에 없던 변경(보강): 같은 댓글의 메시지가 두 번 와도 알림이 하나로 남는지 보는 워커 테스트
- 계획에 없던 변경(보강): 문서 동기화 — 알림 문서 §3·§9의 테스트 목록과 마지막 검토 줄, `docs/POST.md`의 줄 번호

<!-- plan-result:end -->

> BE가 제목·내용을 `notification` 대신 `data`에 담아 보내고, 알림은 우리 서비스 워커만 띄운다. 댓글마다 알림이 하나씩 남는다. FE를 먼저 배포하고 BE를 배포한다. PR 둘(FE → BE).

## Context

댓글 하나에 시스템 알림이 두 개 뜬다. 그중 하나는 눌러도 닫히기만 한다. FID 이전(FE #819, BE #315)을 확인하다 발견했고, 이전이 끝나면 따로
고치기로 했다.

```mermaid
flowchart LR
  subgraph 지금
    A1[BE] -->|"notification + data"| W1[서비스 워커]
    W1 --> S1["Firebase SDK가 표시<br/>누르면 닫히기만 함"]
    W1 --> O1["우리 onBackgroundMessage가 표시<br/>누르면 그 댓글로"]
  end
  subgraph 고친 뒤
    A2[BE] -->|"data만"| W2[서비스 워커] --> O2["우리 onBackgroundMessage가 표시<br/>누르면 그 댓글로"]
  end
```

### 근본 원인

| 사실 | 근거 |
|---|---|
| 보이는 탭이 없을 때 메시지에 `notification`이 있으면 SDK가 먼저 알림을 띄우고, 이어서 우리 처리기를 부른다 | `@firebase/messaging` 0.13.3 `index.sw.cjs:1397` `onPush` |
| 우리 처리기는 조건 없이 알림을 하나 더 띄운다 | `public/firebase-messaging-sw.js:33` |
| Google 예제는 _"직접 꾸민 알림에는 data 메시지를 쓰라"_ (번역)고 적는다 | [quickstart-js](https://github.com/firebase/quickstart-js/blob/master/messaging/firebase-messaging-sw.js) |
| SDK 알림을 누르면 열린 탭을 앞으로 가져올 뿐 이동시키지 않고, 페이지의 `onMessage`에도 클릭을 넘기지 않는다 | `index.sw.cjs:1433` `onNotificationClick`, `index.cjs.js:1499` |
| 우리 알림의 `tag`는 종류(`COMMENT`·`REPLY`)라 두 번째 댓글이 첫 알림을 소리 없이 바꾼다. 지금은 `tag` 없는 SDK 알림이 매번 떠서 가려져 있다 | 워커 44줄, [web.dev](https://web.dev/articles/push-notifications-notification-behaviour) |
| 댓글 하나는 한 사람에게만 알린다(글쓴이 또는 원댓글 작성자) | BE `CommentPostProcessService.kt` `sendNotification` |

## 대화와 달라진 점

없음

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
|---|---|---|
| 누가 띄우나 | 우리 워커(사용자 결정, 질문 12-21 "띄우는 쪽") | SDK에 맡기면 열린 탭에서 눌러도 그 댓글로 가지 않는다. Firebase 문서는 data 메시지에 `fcm_options.link`가 없어 `notification`을 함께 넣으라고 권하지만([수신 문서](https://firebase.google.com/docs/cloud-messaging/js/receive)), 우리는 클릭 이동을 직접 처리해 그 기능을 쓰지 않는다 |
| 여러 댓글 | 댓글마다 하나, `tag`는 `commentId`(사용자 결정, 질문 12-21 "알림 묶기") | 글마다 하나는 앞 댓글로 가는 알림이 사라지고, 지금 이름표를 두면 두 번째부터 조용히 바뀐다. `tag`를 없애지 않는 것은 같은 메시지가 두 번 와도 하나만 남게 하려는 것이다 |
| 배포 순서(Claude) | FE → BE | FE가 `data.title`을 먼저 읽고 없으면 `notification.title`을 읽게 하면 어느 BE와도 맞는다. BE가 먼저 나가면 제목이 "새로운 알림"이고 내용이 빈 알림이 뜬다 |
| FE만 고치기(Claude) | 하지 않음 | SDK가 띄운 알림을 우리 코드가 찾아 닫는 방법은 잠깐 두 개가 보이고 SDK 내부 동작에 기댄다 |
| 발송 우선순위(Claude) | `Urgency` 헤더를 넣지 않는다 | 표준은 헤더가 없으면 `normal`이고, 채팅 메시지를 `normal`의 예로 든다([RFC 8030 §5.3](https://www.rfc-editor.org/rfc/rfc8030#section-5.3)). `notification`을 빼면 FCM이 웹 발송 우선순위를 바꾸는지는 문서에서 찾지 못했다. 늦게 오면 그때 `high`를 검토한다 |
| 표시를 기다림(Claude) | `showNotification`의 Promise를 처리기가 돌려준다 | SDK는 처리기를 기다리는데(`index.sw.cjs:1426`) 지금은 값을 돌려주지 않아, 알림을 띄우기 전에 워커가 끝날 수 있다. 앞으로는 이 알림이 유일하므로 고친다 |
| 새로 만드는 것(Claude) | 워커 동작 테스트 파일 하나 | 지금 있는 `firebase-sw-version.test.ts`는 버전만 본다. 파일을 읽어 실행하는 방식은 `src/app/routes/cloudfront-functions.test.ts`의 `loadHandler`를 본뜬다. 새 함수·훅은 없다 |

**위험**

- **옛 워커가 남은 기기**: 새 워커는 앱을 열 때 내려받지만, 옛 워커를 쓰는 탭이 모두 닫혀야 켜진다. 그 전에 BE가 배포되면 그 기기에는
  "새로운 알림"이라는 제목과 빈 내용으로 하나가 뜬다. 누르면 그 댓글로 가는 것은 같다. 그래서 두 배포 사이에 앱 탭을 모두 닫았다 연다.
- **FE만 배포된 동안**: 지금처럼 두 개가 뜬다.

## 세부 계획

### Phase 1 — FE PR

| 위치 | 변경 내용 |
|---|---|
| `src/test/scripts/firebase-sw.test.ts` (신규) | 가짜 `self`·`firebase`로 워커를 실행해 본다: `data`의 제목·내용으로 띄운다 / `data`에 없으면 `notification` 것을 쓴다 / 댓글이 다르면 `tag`가 다르다 / 표시가 끝날 때까지 기다리는 Promise를 돌려준다 / 누르면 그 댓글 주소로 간다 |
| `public/firebase-messaging-sw.js:33-48` | 제목·내용을 `data` → `notification` → 기본값 순으로 읽는다. `tag`는 `commentId`, 없으면 지금 값. `showNotification`을 `return` |
| `src/shared/lib/firebase/useFcmForegroundMessage.test.tsx` | 추가: `data`에만 제목·내용이 있어도 토스트에 나온다. 기존 단언은 그대로 |
| `src/shared/lib/firebase/useFcmForegroundMessage.ts:40-41` | 같은 순서로 읽는다 |
| `docs/FCM-PUSH-NOTIFICATION.md` | §5 코드 발췌, §6 `data` 표(`title`·`body` 추가, `type`·`commentId`의 쓰임), §8 "새 알림 타입 추가", §11.3에 FE를 먼저 바꿨다는 것 |
| `CHANGELOG.md` | `Changed`에 `shared` 한 항목(댓글마다 알림이 따로 남음) |
| `docs/plans/2026-12-21-duplicate-system-notification.md` (신규) | 이 계획 사본과 `pnpm docs:index` |

### Phase 2 — 두 배포 사이

1. FE 배포 success와 운영 주소의 워커 파일이 새 코드인지 확인한다.
2. 사용자가 알림을 받는 기기마다 Link-Sphere 탭(홈 화면 앱 포함)을 모두 닫았다가 다시 연다.

### Phase 3 — BE PR

| 위치 | 변경 내용 |
|---|---|
| `src/test/.../infra/fcm/FcmServiceTest.kt` | 추가: 나가는 요청의 `message.data`에 `title`·`body`와 넘긴 값이 모두 있고 `message.notification`이 없다. 바꾸기 전 실패를 먼저 본다 |
| `src/main/.../infra/fcm/FcmService.kt:45-54` | `setNotification` 삭제, `putData("title", …)`·`putData("body", …)`. 이유와 "FE 워커가 띄운다"는 주석. `sendToUser`의 인자는 그대로 |
| `CHANGELOG.md` | `Fixed`에 `fcm` 한 항목, `Migration`에 "FE PR이 먼저" |
| `docs/plans/2026-12-21-duplicate-system-notification.md` (신규) | 이 계획 사본 |
| FE `docs/FCM-PUSH-NOTIFICATION.md` | BE 배포 뒤 작은 문서 PR: §11.3 삭제, "SDK도 하나 더 띄움" 언급 두 곳(29·223줄)과 §5 그림 정리 |

PR마다 `plan-pr-procedure` skill대로 대조하고, 병합은 각각 승인받는다.

## 영향 범위

- **사용자**: 시스템 알림이 댓글마다 하나 뜨고, 누르면 언제나 그 댓글로 간다. 알림 문구, 앱을 보고 있을 때의 토스트는 그대로다.
- **데이터**: DB와 API 스펙은 바뀌지 않는다. 푸시 메시지의 `data`에 `title`·`body`가 더해지고 `notification`이 빠진다.
- **되돌리기**: BE만 되돌리면 지금처럼 두 개가 뜬다. FE를 되돌려야 하면 BE를 먼저 되돌린다.
- **바꾸면 안 되는 것**: 알림 문구, 닉네임·댓글 내용을 싣지 않는 규칙, 클릭 이동 주소, 실패한 행 정리, 워커 등록 주소와 Firebase 버전.

## 검증 방법

**PR 1(FE)**

1. 새 테스트가 지금 코드에서 실패하고 바꾼 뒤 통과한다. `return`과 `tag`를 잠깐 되돌려 각각 실패하는지 본다.
2. `pnpm type-check`, `pnpm test`, `pnpm check`, `pnpm check:docs`, `pnpm build` 통과.
3. 실제 Chrome에 로컬 워커를 등록하고 개발자 도구 명령(CDP `ServiceWorker.deliverPushMessage`)으로 두 모양의 메시지를 넣어
   `registration.getNotifications()`로 센다. `data`만이면 1개, 댓글 둘이면 2개, 지금 모양이면 2개여야 한다. Firebase와 운영 서버에는 아무것도 보내지 않는다.
4. PR CI 통과, 병합 승인, 배포 success.

**PR 2(BE)**

1. 새 테스트가 바꾸기 전 실패하고 바꾼 뒤 통과. `./gradlew ktlintCheck test integrationTest shadowJar --no-daemon` 통과.
2. PR CI 통과, 병합 승인, 배포 success.
3. 사용자가 앱을 보지 않는 상태에서 다른 계정으로 댓글을 두 개 단다. 알림이 두 개(댓글마다 하나)이고 하나를 누르면 그 댓글로 가는지 한마디로
   알려 준다. 발송 로그의 `success`도 본다.

**완료 조건**: 운영에서 댓글 하나에 알림이 하나만 뜨고, 누르면 그 댓글로 가고, BE 메시지에 `notification`이 없다.

## 남은 것

- 알림함(놓친 알림을 앱에서 다시 보는 화면)의 계획은 이 작업이 끝난 뒤 세운다. 댓글이 몰릴 때 알림을 묶을지는 그때 다시 본다.
