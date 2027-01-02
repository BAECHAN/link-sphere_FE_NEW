# FCM 푸시 알림 구현 가이드

> **문서 성격**: 독립 기능 문서(서사형)
>
> **대상 독자**: 이 레포 FE·BE를 처음 보거나 오랜만에 돌아온 개발자.
>
> **읽고 나면**: 토큰 등록/해제부터 알림 클릭 시 딥링크까지 전체 경로를 이해하고,
> 새 알림 타입을 추가하거나 배포 관련 문제를 진단할 수 있다.
>
> **마지막 검토**: 2027-01-02 (BE 환경변수의 정본 링크만). 그 전 2026-12-31 (§7의 알림을 받을 수 있는 기간과 로그아웃할 때 토큰을 해제하는 곳만). 같은 날 앞서 (볼 수 없게 된 글의 답글은 보내지 않는 것과 `RootLayout.tsx` 코드 예시만). 그 전 2026-12-23

댓글·답글 작성 시 포스트 작성자 또는 원댓글 작성자에게 FCM(Firebase Cloud
Messaging) 푸시 알림을 전송하는 기능의 전체 구현 내역과 운영 중 마주친 삽질
기록을 담은 문서입니다.

> **관련 커밋**
>
> - FE: `eddc49b feat: 댓글, 답글 FCM 푸시 알림 기능 추가`
> - FE: `d476605 fix: SW 파일 압축 제외 / no-cache 배포 / mkcert CI 조건부 실행`
> - BE: `a746636 feat: 댓글, 답글 FCM 푸시 알림 기능 추가`

## 1. 쉬운 설명

카카오톡으로 치면, 상대가 앱을 꺼둔 상태에서도 메시지가 오면 휴대폰 알림창에
뜨는 것과 같은 원리다. **앱을 안 보고 있어도**(백그라운드) 브라우저가 대신
알림을 띄워주는 역할을 **서비스워커**(Service Worker — 탭이 닫혀 있어도 백그라운드에서
실행되는 스크립트)가 맡고, **앱을 보고 있을 때는**(포그라운드) 앱이 직접 토스트로
보여준다. 어느 쪽이든 누르면 앱이 그 글의 댓글을 새로 받고 그 댓글 위치로 이동한다.

2026-09-29부터는 여기에 "이 기기의 로그인 세션이 살아있는 동안에만 온다"는 조건이
하나 더 붙었다 — 세션이 죽으면(로그아웃·비밀번호변경·자연만료 등) 그 기기의 등록은
다음 발송 시도 때 자동으로 정리되고, 알림 자체도 닉네임·댓글 내용 없이 "새 댓글이
달렸어요" 같은 일반 문구만 담는다(§5 "왜 이렇게 바뀌었나" 참고).

전체 그림:

```mermaid
flowchart TD
  subgraph Browser["브라우저 (FE)"]
    App["React App(포그라운드)"]
    SW["Service Worker(백그라운드)"]
    App -- "onMessage()" --> Toast["toast '보러가기' 버튼"]
    SW -- "showNotification()" --> SysNotif["시스템 알림(OS 레벨)"]
    App -- "댓글 id 기억" --> NewBtn["'새 댓글 N개 보기' 버튼"]
    SW -- "postMessage()" --> NewBtn
  end

  subgraph FCM["Firebase Cloud Messaging"]
    FCMServer["FCM 서버"]
  end

  subgraph BE["백엔드 (Spring Boot)"]
    CommentAPI["POST /post/{postId}/comment<br/>또는 POST /comment/{commentId}/reply"]
    CommentSvc["CommentService"]
    Job["CommentPostProcessService<br/>(AFTER_COMMIT, 별도 Lambda job)"]
    FcmNotiSvc["FcmNotificationService<br/>(일반 문구만 조립)"]
    FcmSvc["FcmService(sendToUser)"]
    FcmTokenDB[("fcm_tokens 테이블<br/>(session_family_id 포함)")]
    SessionDB[("member_sessions 테이블")]
    AdminSDK["Firebase Admin SDK"]
    CommentAPI --> CommentSvc
    CommentSvc -- "저장 완료(커밋) 후" --> Job
    Job -- "조건 체크" --> FcmNotiSvc
    FcmNotiSvc --> FcmSvc
    FcmSvc -- "죽은 세션에 묶인 토큰 삭제" --> FcmTokenDB
    FcmSvc -- "살아 있는 회전 계열 조회" --> SessionDB
    FcmSvc -- "남은 토큰만 MulticastMessage" --> AdminSDK
  end

  AdminSDK --> FCMServer
  FCMServer -- "포그라운드" --> App
  FCMServer -- "백그라운드/앱 종료" --> SW
```

토큰 등록·발송 흐름의 시퀀스 다이어그램은 §5 구조에 있다.

## 2. 전제 지식

React 훅·Service Worker의 기본 개념(탭이 닫혀도 백그라운드에서 도는 별도
스크립트라는 정도)은 안다고 가정한다. Firebase Cloud Messaging 자체를 몰라도
읽을 수 있게 썼다.

가정하지 않는 것:

- 처음 나오는 용어(`vapidKey`, compat 버전, `auth.store` 등) → §12 용어 사전
- FE 인증 상태 관리 전반 → `entities/auth`, `shared/store/auth.store.ts`
- 이 레포의 자동 배포 파이프라인 자체 → [`DEPLOY.md`](./DEPLOY.md)

## 3. 사용한 도구·기술

**기능 자체를 이루는 것**

- **Firebase Cloud Messaging(Web SDK)** — FID 등록·포그라운드 메시지 수신
- **Service Worker**(`public/firebase-messaging-sw.js`) — 백그라운드/탭 종료
  상태에서 시스템 알림 표시
- **Firebase Admin SDK**(BE) — 서버에서 특정 사용자에게 푸시 발송
- **Zustand**(`auth.store`) — 토큰 등록 시점에 필요한 `accessToken` 조회
- **`vite-plugin-mkcert`** — 로컬 HTTPS 빌드 설정(§10 시행착오에서 문제를 일으킨 적
  있다). 같이 적혀 있던 `vite-plugin-compression`은 2026-10-14 제거했다(§10.1)

**구현·검증 과정에서 쓴 도구**: Vitest — 포그라운드 "보러가기" 클릭 이동 경로
(`useFcmForegroundMessage.test.tsx`), 서비스 워커가 띄우는 알림과 클릭(`firebase-sw.test.ts`), 누른 뒤 새 댓글로 가는지
(`useOpenNotifiedComment.test.tsx`, `useServiceWorkerMessage.test.tsx`, e2e `notification-open-comment.spec.ts`), 누르지 않았을 때 버튼이 남는지(e2e `new-comments-button.spec.ts`), 토큰 등록 시 권한을 묻는지/묻지 않는지(`fcm.test.ts`,
`useAuth.test.tsx`, `auth.queries.test.ts`). 실제 Google 발송과 기기 표시는 자동화 테스트가 없다 — §9 참고.

## 4. 왜 만들었나

댓글·답글이 달려도 포스트 작성자나 원댓글 작성자가 앱을 다시 열어보기 전까지는
알 방법이 없었다. 브라우저 푸시로 실시간에 가깝게 알려주기 위해 도입했다.

## 5. 구조

### 왜 이렇게 바뀌었나 — 세션 바인딩·알림 내용 최소화 (2026-09-29)

FCM 토큰은 원래 로그인 세션과 완전히 분리된 수명주기를 가졌다 - 로그아웃해야만
서버에서 지워지고, 세션이 자연 만료돼도 그대로 남아 계속 푸시를 받았다. 실제로
오래전 로그인한 계정에서 "알림 클릭 → 이미 로그아웃 상태"를 겪은 사례가 있었다.
별개로 알림 본문(`"{닉네임}: {댓글 내용}"`)은 세션이 **살아있는** 동안에도 잠금화면
등에 댓글 내용을 그대로 노출했다.

- **세션 바인딩**: `fcm_tokens.session_family_id`에 그 토큰을 등록한 세션의 회전
  계열(`member_sessions.family_id`)을 기록해두고, 댓글 발송 시점마다 그 계열이
  아직 살아있는지 확인해 죽은 계열에 묶인 토큰은 지우고 발송 대상에서 제외한다.
  다만 이건 업계 표준(로그아웃/전송실패를 트리거로 삼는 것)을 넘어서는 이 레포
  맞춤 보강이다.
- **알림 내용 최소화**: 알림 본문에서 닉네임·댓글 내용을 완전히 제거하고 일반
  문구로 바꿨다 - OWASP MASTG·[EFF](https://www.eff.org/deeplinks/2026/04/how-push-notifications-can-betray-your-privacy-and-what-do-about-it)가
  공통으로 권고하는 "세부 내용은 앱을 열어야만" 패턴.

근거·대안 비교의 전체 기록은 [`docs/plans/2026-09-29-fcm-session-binding.md`](./plans/2026-09-29-fcm-session-binding.md)에 있다.

### 토큰의 값은 FID다 (2026-12-21)

이 문서와 코드에서 "FCM 토큰"은 **이 브라우저로 알림을 보내기 위한 주소**를 뜻한다. 2026-12-21부터 그 값은 Firebase 등록 토큰이
아니라 **FID**(Firebase Installation ID, 앱이 설치된 브라우저마다 붙는 고유 번호)다. Firebase가 등록 토큰 API(`getToken`·
`deleteToken`)를 deprecated로 표시했기 때문이다([이전 안내](https://firebase.google.com/docs/cloud-messaging/migrate/tokens-to-fids)).
FE의 함수 이름, `POST /fcm/token`의 `token` 필드, `fcm_tokens.token` 열은 그대로 두었다.

- **등록**: `register()`는 FID를 돌려주지 않고 `onRegistered` 콜백으로 넘긴다. 부를 때마다 콜백이 불리고, 나중에 FID가 바뀌면
  SDK가 스스로 다시 등록해 콜백을 또 부른다. 그래서 콜백 안에서 서버에 올린다.
- **옛 토큰 행**: 앱을 한 번 열면 FID 행이 새로 생기고, 같은 기기의 옛 토큰 행은 다음 발송이 실패할 때(`UNREGISTERED`·`INVALID_ARGUMENT`) 지워진다.
- **BE**: `FcmService`가 `addAllFids`로 FID에 보낸다(2026-12-21, BE #315). 이 함수는 옛 토큰을 거부하므로 되돌릴 때는 BE를 먼저 되돌린다.
  옮긴 순서는 [`2026-12-21-fcm-token-to-fid.md`](./plans/2026-12-21-fcm-token-to-fid.md)에 있다.
- **로컬에서는 등록되지 않는다**: `localhost`에서는 Firebase Installations가 403(`ACCESS_DENIED`)을 준다. 같은 키로 운영 주소에서는
  200이라 키를 쓸 수 있는 주소가 제한된 것으로 보인다(추정, 2026-12-21 새 Chrome 프로필로 확인).

### 토큰 라이프사이클

```mermaid
sequenceDiagram
  participant User as 사용자 브라우저
  participant FE as React App
  participant BE as Spring Boot BE
  participant SessDB as member_sessions DB
  participant DB as fcm_tokens DB

  Note over User,DB: 등록(로그인 성공 / 비밀번호 변경 성공 / 앱 부팅 세션복원 성공)
  User->>FE: 위 세 이벤트 중 하나
  alt 로그인
    FE->>User: Notification.requestPermission()
    User-->>FE: "granted"
  else 비밀번호 변경·앱 부팅 세션 복원
    FE->>FE: Notification.permission이 "granted"일 때만 계속(권한을 묻지 않음)
  end
  FE->>FE: navigator.serviceWorker.register('/firebase-messaging-sw.js?apiKey=…&appId=…')
  FE->>FE: await navigator.serviceWorker.ready (활성 워커 대기)
  FE->>FE: onRegistered(messaging, 콜백) 뒤 register(messaging, { vapidKey, serviceWorkerRegistration })
  FE->>FE: 콜백으로 FID를 받음
  FE->>BE: POST /fcm/token { token: FID, platform: "WEB" } (X-Access-Token 헤더 포함)
  BE->>BE: SessionAuthenticationFilter가 access 토큰 → familyId 판정
  BE->>DB: INSERT ... ON CONFLICT(token) DO UPDATE user_id, session_family_id
  BE-->>FE: 200 OK

  Note over User,DB: 로그아웃 시 토큰 해제
  User->>FE: 로그아웃
  FE->>BE: POST /auth/logout
  BE->>SessDB: 그 세션 계열 revoked_at 채움
  FE->>FE: auth 상태 비움(accessToken = null)
  FE->>FE: 알림을 허용한 기기면 unregister(messaging) - 이 기기의 FCM 등록 해제
  Note right of DB: 서버 DELETE는 보내지 않는다(accessToken이 이미 없다) -<br/>fcm_tokens 행은 폐기된 계열에 묶여 발송 대상에서 빠지고<br/>다음 "발송 흐름"(아래)에서 정리된다

  Note over User,DB: 세션이 자연 만료·비밀번호변경 등으로 죽는 경우(로그아웃 아님)
  BE->>SessDB: revoked_at 채워짐 또는 refresh_expires_at 지남
  Note right of DB: 이 시점엔 아무 일도 안 일어난다 - fcm_tokens 행은<br/>그대로 남아있고, 다음 "발송 흐름"(아래)에서<br/>비로소 정리된다
```

### 알림 발송 흐름(댓글 → 수신)

```mermaid
sequenceDiagram
  participant Commenter as 댓글 작성자
  participant BE as Spring Boot BE
  participant Job as CommentPostProcessService<br/>(AFTER_COMMIT, 별도 Lambda job)
  participant SessDB as member_sessions DB
  participant TokenDB as fcm_tokens DB
  participant FCM as Firebase FCM
  participant PostOwner as 포스트 작성자 브라우저

  Commenter->>BE: POST /post/{postId}/comment { content }<br/>또는 POST /comment/{commentId}/reply { content }
  BE->>BE: CommentService.createComment()<br/>또는 createReply()
  BE->>BE: commentRepository.save() (트랜잭션 커밋)
  BE-->>Commenter: 응답 반환 (알림 발송을 기다리지 않음)
  BE->>Job: 커밋 후 이벤트 → 별도 Lambda 호출로 위임

  alt 루트 댓글 AND 작성자 ≠ 포스트 작성자
    Job->>Job: sendCommentNotification(postAuthorId, postId, commentId)
    Note right of Job: title: "새로운 댓글"<br/>body: "회원님의 게시글에 새 댓글이 달렸어요."<br/>data: { title, body, type, postId, commentId }
  else 답글 AND 작성자 ≠ 원댓글 작성자 AND 원댓글 작성자가 볼 수 있는 글
    Job->>Job: sendReplyNotification(parentCommentAuthorId, postId, commentId)
    Note right of Job: title: "새로운 답글"<br/>body: "회원님의 댓글에 새 답글이 달렸어요."<br/>data: { title, body, type, postId, commentId }
  end

  Job->>TokenDB: deleteStaleTokens(userId) - 이 회원의 토큰을 읽음
  Job->>SessDB: findLiveFamilyIds(userId) - 살아 있는 계열을 물음
  Job->>TokenDB: 살아 있는 계열에 안 묶인 토큰(레거시 NULL 포함) 삭제
  Note right of TokenDB: 이 기기로는 더 이상 발송 안 됨
  Job->>FCM: 남은 토큰만 MulticastMessage 발송

  FCM-->>PostOwner: Push Message

  alt 포그라운드 (탭 열려 있음)
    PostOwner->>PostOwner: onMessage() → toast
    PostOwner->>PostOwner: 댓글 id 기억 → 목록에 없으면 "새 댓글 N개 보기"
    Note right of PostOwner: "보러가기" 버튼 클릭 시<br/>댓글을 새로 받고 /post/:postId#comment-:commentId로 이동
  else 백그라운드 / 탭 닫힘
    PostOwner->>PostOwner: SW onBackgroundMessage()<br/>→ showNotification()<br/>→ 열린 화면에 어느 댓글인지 postMessage()
    Note right of PostOwner: 알림 클릭 시<br/>열린 화면이 있으면 그 화면에 메시지를 보내고 focus<br/>→ 화면이 "보러가기"와 같은 일을 한다<br/>없으면 openWindow로 그 댓글 주소를 연다
  end
```

§6 상태 모델에 `data` 페이로드(`{title, body, type, postId, commentId}`)의 전체 계약을
정리했다 — 이 다이어그램의 Note에 흩어져 있는 필드들이 그 표의 근거다.

**제목·내용을 `notification`이 아니라 `data`에 담는 이유** — 메시지에 `notification`이 있으면 앱을 보고 있지 않을 때 Firebase
SDK가 시스템 알림을 스스로 하나 띄운다(`@firebase/messaging` 0.13.3 `index.sw.cjs`의 `onPush`). 우리 `onBackgroundMessage`도 하나를
띄우므로 댓글 하나에 알림이 두 개가 되고, SDK가 띄운 쪽은 BE가 링크를 보내지 않아 눌러도 닫히기만 한다. 2026-12-21까지 실제로
그랬고, BE가 `notification`을 빼서 고쳤다(#825,
[BE #318](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/318)). FE가 `data`에 없을 때 `notification`을 읽는 것은 BE를 되돌려도
제목이 비지 않게 하려는 것이다.

### FE 구현

```
src/shared/lib/firebase/
├── firebase.ts                  # Firebase 앱 초기화 + messaging 인스턴스
├── fcm.ts                       # 토큰 등록(fcm.api.ts 호출)·기기 토큰 해제 함수
└── push-support.ts              # 이 브라우저가 푸시를 띄울 수 있는지 판정

src/app/hooks/
├── useFcmForegroundMessage.ts      # 포그라운드 메시지 수신 훅
└── useServiceWorkerMessage.ts      # 서비스 워커의 메시지(알림이 옴·알림을 누름)를 듣는 훅

src/features/comment/open/hooks/
└── useOpenNotifiedComment.ts       # 댓글을 새로 받고 그 댓글로 이동(위 두 훅과 "새 댓글 N개 보기" 버튼이 함께 쓴다)

src/shared/store/
└── notifiedComments.store.ts       # 알림으로 온 댓글 id(COMMENT.md §6)

src/shared/api/
└── fcm.api.ts                   # POST /fcm/token(등록) 호출 (apiClient 경유)

public/
└── firebase-messaging-sw.js     # Service Worker (백그라운드 수신)
```

**Firebase 앱 초기화**(`firebase.ts`)

```typescript
// 중복 초기화 방지 패턴
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Service Worker를 지원하지 않는 환경(SSR, 구형 브라우저)에서 안전하게 null 처리
let messaging: Messaging | null = null;
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  // Firebase 설정값이 비었거나 잘못되면 동기적으로 throw해 앱 전체 렌더가 죽으므로
  // FCM 기능만 비활성화되도록 감싼다
  try {
    messaging = getMessaging(app);
  } catch (error) {
    console.error('[Firebase] getMessaging init failed — FCM disabled:', error);
  }
}
```

> **왜 `null` 체크를 하나?** `getMessaging()`은 브라우저 전용 API다. SSR 환경이나
> Service Worker를 미지원하는 브라우저에서 호출하면 런타임 에러가 발생한다.
> `messaging`이 `null`인 경우 이후 모든 FCM 함수가 early return하여 조용히 skip한다.

**FCM 토큰 등록·해제**(`fcm.ts` + `shared/api/fcm.api.ts`)

토큰 등록은 세 곳에서 일어난다 — ① 로그인 성공
(`auth.queries.ts`의 `useLoginMutation.onSuccess`), ② 비밀번호 변경 성공
(`useChangePasswordMutation.onSuccess`), ③ 앱 부팅 시 세션 복원 성공
(`useAuth.ts`의 `restoreAuthWithResult`). ②·③은 2026-09-29에 추가됐다. 이유는 둘이 다르다.

- ② 비밀번호 변경: BE가 모든 세션을 폐기하고 이 기기에 새 세션 회전 계열(familyId)을
  발급한다(BE `AuthService.changePassword` → `MemberSessionService.createSession`). 재등록하지
  않으면 토큰이 옛 계열에 묶인 채로 남아 다음 알림부터 끊긴다.
- ③ 세션 복원: `/auth/refresh`는 계열을 유지한 채 토큰만 회전한다(BE `MemberSessionService.rotate`,
  §12 `family_id`). 그래도 재등록하는 이유는, 이 기기 토큰이 아직 서버에 없거나 계열 도입 전에
  등록된 레거시 행(`session_family_id` NULL)이면 다음 발송 때 비활성으로 간주돼 지워지기
  때문이다 — 살아 있는 계열로 다시 묶어 둔다.

①은 `requestAndRegisterFcmToken`을 불러 알림 권한을 묻는다. ②·③은 2026-10-26부터
`reregisterFcmTokenIfGranted`를 불러, 이미 권한을 허용한 기기만 묻지 않고 재등록하고
나머지는 Firebase SDK도 불러오지 않고 끝낸다. 사용자가 아무것도 누르지 않은 앱 부팅
시점에 권한을 물으면 맥락 없는 팝업이 되기 때문이다 - web.dev는 _"페이지 로드 시나 사용자
상호작용 없이 절대 묻지 마라"_ (번역, [Permissions best practices](https://web.dev/articles/permissions-best-practices))고
쓰고, Lighthouse도 `notification-on-start` 감사로 감점한다. 비밀번호 변경은 사용자가 누른
직후지만 알림과 무관한 동작이라 같은 방식으로 묻지 않는다. 그래서 아직 권한을 정하지 않은
사용자는 다음 로그인 때 질문을 받는다.

서버 등록은 별도 함수(`registerTokenToServer`)로 분리돼 있다. 예전에는
`sessionStorage`(키는 `STORAGE_KEYS.FCM.TOKEN`)에 같은 토큰 문자열이 있으면
서버 재등록 자체를 건너뛰었지만, 이 캐시는 제거했다 - 세션이 바뀌어도(비밀번호
변경 등) 토큰 문자열 자체는 그대로인 경우가 많아, 캐시가 있으면 새 familyId로
재등록해야 할 때 조용히 스킵돼버린다(정확히 사용자가 "세션 만료 후 같은 탭에서
재로그인해도 알림이 안 온다"로 겪었던 재현 경로다). 그 뒤에도 토큰을
`sessionStorage`에 써두는 것은 남아 있었는데(로그아웃 때 서버에서 지울 토큰을 찾는
용도), 그 서버 삭제가 실행될 수 없는 경로라(아래 "토큰 해제") 2026-10-05에 저장과
키(`STORAGE_KEYS.FCM.TOKEN`)를 함께 없앴다. 등록에는 그 시점의 `accessToken`이 필요한데 로그인
직후 타이밍 문제가 §10.6 시행착오의 원인이었다. 실제 `/fcm/token` 호출은
`shared/api/fcm.api.ts`의 `fcmApi`(다른 엔티티와 같은 3-layer API 규약대로
`apiClient` 경유)가 맡는다 — 인증 헤더·baseURL·401 갱신은 `apiClient`가 이미
처리하므로 `fcm.ts`는 accessToken 존재 여부만 확인한다. familyId는 FE가 보내는
게 아니라 BE가 그 요청의 access 토큰에서 직접 판정한다(§5 참고) - 요청 바디는
전과 동일하다.

```typescript
// src/shared/lib/firebase/fcm.ts (요지만 발췌 — 전체는 파일 직접 확인)
async function registerTokenToServer(token: string): Promise<void> {
  const accessToken = getAccessTokenFromStore(); // useAuthStore.getState().accessToken
  if (!accessToken) return; // 아직 로그인 상태가 스토어에 반영 안 됐으면 조용히 skip

  await fcmApi.registerToken(token); // shared/api/fcm.api.ts → specClient.post('/fcm/token')
}
```

토큰 해제(`unregisterFcmToken`)는 로그아웃과 모든 기기에서 로그아웃(`auth.queries.ts`의 `finishLogout`)이
auth 상태를 비운 **뒤** 백그라운드로 호출되고, Firebase SDK의 `unregister()`로 이
기기의 FCM 등록만 해제한다. FID는 남아 다시 로그인하면 같은 값으로 등록된다. 알림을 허용하지 않은 기기에서는
부르지 않는다 — `unregister()`는 등록한 적이 없어도 삭제 요청을 보내기 때문이다. 허용했다가 거둔 기기는 Firebase 등록이
남지만, 서버 행이 폐기된 세션에 묶여 있어 발송되지 않는다. 예전의 `deleteToken`과 달리 브라우저의 푸시 구독은 해지하지 않는다. 서버 해제 API(`POST /fcm/token/deletion`)는 보내지 않는다 — 이 시점엔
요청에 실을 accessToken이 이미 없고, 서버의 `fcm_tokens` 행은 로그아웃으로 폐기된
세션 계열에 묶여 있어 발송 대상에서 빠진 뒤 다음 발송 직전에 BE가 지운다(§5
"알림 발송 흐름"). 2026-10-05 전에는 서버 삭제 코드(`deleteTokenFromServer`)가 있었지만,
accessToken이 없으면 조용히 return하는 구조라 같은 이유로 요청이 한 번도 나가지
않아 지웠다(BE 엔드포인트는 남아 있다 — 2026-11-02 본문 있는 DELETE가 CloudFront OAC에서 403으로 막혀 `DELETE /fcm/token`에서 `POST /fcm/token/deletion`으로 옮겼다).

**포그라운드 메시지 수신**(`useFcmForegroundMessage.ts`)

앱이 포그라운드(탭 활성화)일 때 FCM 메시지를 받으면 Service Worker 대신 앱 레벨
`onMessage()`가 처리한다. 토스트는 sonner가 아니라 이 레포 공통 래퍼
`@baechan/ui/lib/toast/toast`를 쓴다(§12), 문구는 `TEXTS.notification.*`(하드코딩
아님)이다.

**정정(2026-09-29)**: 이전 버전은 이 훅이 "앱 전체에서 단 한 번만 구독"하고 "항상
구독 상태를 유지한다"고 서술했으나, 실제로는 **로그인 상태(`isAuthenticated`)일
때만** 구독한다 — 비로그인 방문자는 FCM 토큰을 등록할 일이 없어 foreground
리스너 자체가 필요 없는데, 예전에는 방문자 전원이 초기 번들에서 Firebase 전체를
받고 있었다(실측: 2026-09-26 빌드에서 `vendor` 청크에 포함,
`docs/plans/2026-09-25-lighthouse-perf.md` 참고). 그래서 `firebase/messaging`과
`@/shared/lib/firebase/firebase`를 정적 import하지 않고, `isAuthenticated`가
`true`가 되는 시점에만 동적 import한다 — `isAuthenticated`가 바뀔 때마다(로그인·
로그아웃) effect가 재실행돼 구독/해제를 반복한다.

```typescript
export function useFcmForegroundMessage() {
  const queryClient = useQueryClient();
  const openNotifiedComment = useOpenNotifiedComment();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const addNotifiedComment = useNotifiedCommentsStore((state) => state.addNotifiedComment);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    let unsubscribe: (() => void) | undefined;
    let cancelled = false;

    async function subscribe() {
      const [{ onMessage }, { messaging }] = await Promise.all([
        import('firebase/messaging'),
        import('@/shared/lib/firebase/firebase'),
      ]);

      if (!messaging || cancelled) {
        return;
      }

      unsubscribe = onMessage(messaging, (payload) => {
        // 서비스 워커(public/firebase-messaging-sw.js)와 같은 순서로 읽는다
        const title =
          payload.data?.title ?? payload.notification?.title ?? TEXTS.notification.defaultTitle;
        const body = payload.data?.body ?? payload.notification?.body ?? '';
        const postId = payload.data?.postId;
        const commentId = payload.data?.commentId;

        toast(title, {
          description: body,
          ...(postId && {
            action: {
              label: TEXTS.notification.viewAction,
              onClick: () => openNotifiedComment({ postId, commentId }),
            },
          }),
        });

        // 토스트를 놓쳐도 그 글의 댓글 목록에 "새 댓글 N개 보기" 버튼이 남는다(docs/COMMENT.md §5)
        if (postId && commentId) {
          addNotifiedComment(postId, commentId);
        }

        // 종의 숫자와 알림 목록을 다시 받는다
        handleNotificationReceived(queryClient);
      });
    }

    // SDK 청크 로드 실패를 잡는다 - 놓치면 처리되지 않은 rejection이 된다
    subscribe().catch((error: unknown) => {
      console.error('[FCM] Error subscribing to foreground messages:', error);
    });

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [queryClient, openNotifiedComment, addNotifiedComment, isAuthenticated]);
}
```

**알림이 알려 준 댓글로 가기**(`useOpenNotifiedComment.ts`)

토스트의 "보러가기", 시스템 알림, "새 댓글 N개 보기" 버튼이 같은 함수를 부른다. 그 글의 댓글 목록과 상세를 새로 받게 하고
(`src/entities/comment/api/comment.keys.ts`의 `handleCommentNotificationOpen`) `#comment-<id>`로 이동한다. 새로 받지 않으면 3분(전역
`staleTime`) 안에 받아 둔 목록이 그대로 보여 새 댓글이 없다. 댓글이 이동보다 늦게 도착해도 `CommentList`가 그때 스크롤하고
강조한다([`COMMENT.md`](./COMMENT.md) "해시 이동").

- **새로 받는 때는 알림이나 버튼을 누를 때다**(2026-12-21 사용자 결정). 알림이 오는 순간에 받으면 최신 댓글이 맨 위에 붙어, 맨 위를
  읽고 있을 때 화면이 103px 밀린다(중간을 읽을 때는 0px). 누르지 않으면 화면에 "새 댓글 N개 보기" 버튼이 남는다
  ([`COMMENT.md`](./COMMENT.md) §5 "새 댓글 N개 보기").
- **보고 있던 글이면** 방문 기록을 쌓지 않고 맨 위로 올리지도 않는다([`FE-ARCHITECTURE.md`](./FE-ARCHITECTURE.md) §25). 쓰던
  댓글은 남고, 크게 보던 이미지는 닫힌다. 이미지 창이 쓰던 방문 기록 칸만 바뀌므로 그때는 뒤로가기가 같은 글을 한 번 거친다.
- **다른 화면에서 글을 쓰던 중이면** 앱의 이탈 확인 창이 먼저 뜬다([`UNSAVED-CHANGES-GUARD.md`](./UNSAVED-CHANGES-GUARD.md)).

`useFcmForegroundMessage`는 `RootLayout`에서 최상단에 마운트한다 — 호출은 앱 전체에서 한 번뿐이지만,
실제 FCM 구독은 위 설명대로 로그인 상태에서만 활성화된다. `RootLayout`은 이 훅
하나만 쓰는 게 아니라 여러 전역 관심사(저장하지 않은 입력 가드, 쓰는 중 회원 변경 처리(`docs/AUTH.md` §8-I), 앱 버전 체크·새
버전 리로드, 브라우저 탭 제목, 로그인 모달, 북마크 폴더 선택 창, 메모 창, 이미지 뷰어, 알림창)를 함께 마운트하는 자리다.

**정정(2026-09-29)**: `LoginDialog`는 직접 렌더링되지 않는다 — 비로그인 방문자
대다수는 한 번도 열지 않는 모달이라 `lazy()` + 자체 `<Suspense fallback={null}>`로
감싸 초기 번들에서 뺐다(실측: 2026-09-26 빌드에서 진입 청크에 정적으로 포함돼
있었음, `docs/plans/2026-09-25-lighthouse-perf.md` 참고). `Outlet`과 같은 Suspense
경계를 타지 않도록 별도 경계를 둔 이유는, 같은 경계였다면 이 청크가 늦게 도착할 때
페이지 본문까지 함께 멈추기 때문이다.

**정정(2026-10-28)**: 진입 청크에서는 빠졌지만 항상 렌더하므로, 열지 않아도 첫 렌더에서
청크를 받는다. 처음 열 때 마운트하는 안을 재 봤지만 LCP 이득이 없어 그대로 뒀다 — 측정은
`docs/PERFORMANCE.md` "첫 로딩 JS" 절에 있다.

```typescript
// src/app/routes/layouts/RootLayout.tsx
const LoginDialog = lazy(() =>
  import('@/widgets/layout/login-dialog/ui/LoginDialog').then((module) => ({
    default: module.LoginDialog,
  }))
);

export function RootLayout() {
  useFcmForegroundMessage();
  useServiceWorkerMessage();
  useUnsavedChangesGuard();
  useLeaveOnMemberChange();
  useAppVersionCheck();
  useScreenTitle();

  const isReloadingForNewVersion = useNewVersionReload();

  if (isReloadingForNewVersion) {
    return <CenteredSpinner className="h-screen" />;
  }

  return (
    <>
      <ScrollRestoration />
      <Outlet />
      <Suspense fallback={null}>
        <LoginDialog />
      </Suspense>
      {/* 폴더 선택·메모·다시 봐 달라고 하기·신고 창과 이미지 확대 창도 같은 방식(lazy + 자체 Suspense)으로 둔다 */}
      <RouteAlertDialogs />
    </>
  );
}
```

**백그라운드 메시지 수신**(`public/firebase-messaging-sw.js`)

Service Worker는 Vite의 빌드 파이프라인 바깥에 있는 `public/` 폴더에 위치해
`import.meta.env`를 사용할 수 없다(§10.4). 그래서 앱이 빌드 때 주입된 값(`VITE_FIREBASE_*`)을
**등록 URL의 쿼리로 넘기고**(`src/shared/lib/firebase/fcm.ts`의 `buildServiceWorkerUrl`),
Service Worker가 `self.location`에서 읽어 초기화한다. 값이 하나라도 없으면 초기화하지 않는다.

2026-10-03 전까지는 config를 이 파일에 평문으로 하드코딩해 공개 레포에 커밋했다
(2026-03-02부터). 브라우저에 내려가는 값이라도 레포에 대놓고 올리는 것과는 다르다는 판단으로
쿼리 주입으로 바꾸고, 교체 가능한 값은 새로 발급한다 — VAPID 키는 2026-10-02에 교체했고, apiKey·appId(웹 앱)도 교체를 마쳤다(#301 노출 수습, 경위는 §10.7).
등록 URL이 바뀌면 브라우저가 Service Worker를 새로 설치하는데, 설치 직후엔 활성 워커가 없어
구독이 실패하므로 `navigator.serviceWorker.ready`를 기다린 등록으로 `register`를 부른다.

```javascript
// compat 버전을 importScripts로 로드(ES Module 불가 — §12 용어 사전)
// 버전은 package.json의 firebase와 같아야 한다(firebase-sw-version.test.ts가 확인)
importScripts('https://www.gstatic.com/firebasejs/12.19.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/12.19.0/firebase-messaging-compat.js');

const params = new URL(self.location.href).searchParams;
// apiKey·authDomain·projectId·messagingSenderId·appId를 쿼리에서 읽어 initializeApp
const messaging = hasConfig ? firebase.messaging() : null;

// 설정이 없으면 messaging이 null - 옵셔널 체이닝이 없으면 SW 스크립트가 여기서 죽어
// 아래 notificationclick 리스너도 등록되지 않는다
messaging?.onBackgroundMessage((payload) => {
  const data = payload.data ?? {};

  // Promise를 돌려줘야 SDK가 알림이 뜨고 화면에 알릴 때까지 기다린다
  return Promise.all([
    self.registration.showNotification(data.title ?? payload.notification?.title ?? '새로운 알림', {
      body: data.body ?? payload.notification?.body ?? '',
      icon: '/favicons/android-chrome-192x192.png',
      badge: '/favicons/favicon-32x32.png',
      data: data,
      tag: data.commentId ?? data.type ?? 'notification', // 댓글마다 알림이 하나씩 남는다
    }),
    // 열린 화면 모두에 { type: 'NOTIFICATION_RECEIVED', postId, commentId }를 보낸다. 실패해도 알림은 뜬다
    tellOpenWindows(data),
  ]);
});

// 알림 클릭 → 열린 화면이 있으면 어느 댓글인지 알리고, 없으면 그 댓글 주소를 연다
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const { postId, commentId } = event.notification.data ?? {};
  const commentHash = commentId ? `#comment-${commentId}` : '';
  const targetUrl = postId
    ? `${self.location.origin}/post/${postId}${commentHash}`
    : self.location.origin;

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.startsWith(self.location.origin) && 'focus' in client) {
          if (postId) {
            client.postMessage({ type: 'NOTIFICATION_CLICK', postId, commentId });
          }
          return client.focus(); // 이미 탭이 열려 있으면 포커스
        }
      }
      return clients.openWindow(targetUrl); // 탭이 없으면 새 탭
    })
  );
});
```

**열린 화면을 워커가 직접 이동시키지 않는 이유** — `client.navigate`는 워커가 맡지 않은 화면(워커가 설치되기 전에 열린 화면)에서
거절된다([Service Workers 명세](https://w3c.github.io/ServiceWorker/#dom-windowclient-navigate)). 처음 알림을 켠 화면이 바로 이
경우다. 같은 글이 열려 있으면 이동은 되지만 주소 끝(해시)만 바뀌어 새 댓글을 받지 않는다. 그래서 워커는 메시지만 보내고, 이동은
화면의 `useServiceWorkerMessage`가 한다. Firebase SDK도 맡지 않은 화면까지 찾아 같은 통로로 메시지를 보내므로
(`@firebase/messaging` 0.13.3 `index.sw.cjs`의 `sendMessagePayloadInternalToWindows`) 이 훅은 아래 두 가지만 받는다. 겪은 일은 §10.9에 있다.

| `type`                  | 언제                        | 화면이 하는 일                                                                           |
| ----------------------- | --------------------------- | ---------------------------------------------------------------------------------------- |
| `NOTIFICATION_CLICK`    | 시스템 알림을 눌렀을 때     | 댓글을 새로 받고 그 댓글로 이동한다                                                      |
| `NOTIFICATION_RECEIVED` | 앱이 뒤에 있는 동안 왔을 때 | 이동하지 않고 기억하고, 종의 숫자를 다시 센다. 돌아오면 "새 댓글 N개 보기" 버튼이 보인다 |

두 번째가 필요한 이유는 Firebase SDK가 보이는 화면이 하나도 없으면 워커에만 알려 주기 때문이다(같은 파일의 `onPush`). 최소화한
Chrome 창이 이 메시지를 받는 것은 2026-12-21에 확인했다. 폰에서 오래 뒤에 있던 화면은 재지 않았다.

### BE 구현

BE는 별도 git 저장소(`link-sphere_BE_NEW`)라 아래 스니펫은 **작성 당시 기준
기록**이고, 이 문서를 고치는 시점에 재검증하지 않는다 — 최신 상태는 BE 레포를
직접 확인한다.

```
src/main/kotlin/com/example/linksphere/
├── infra/fcm/
│   ├── FcmConfig.kt              # Firebase Admin SDK 초기화(운영은 키 없이, 로컬은 키 파일로 인증)
│   ├── AwsWorkloadIdentity.kt    # AWS 역할의 신분으로 Google에 인증
│   ├── FcmService.kt             # sendToUser() - stale 토큰 정리 + 실제 FCM 발송
│   ├── FcmNotificationService.kt # 알림 타입별 메시지 조립(닉네임·본문 없는 일반 문구)
│   ├── FcmTokenController.kt     # POST /fcm/token, POST /fcm/token/deletion
│   ├── FcmTokenService.kt        # 토큰 CRUD 비즈니스 로직
│   ├── FcmTokenRepository.kt     # upsertToken·죽은 토큰 삭제 쿼리 등
│   ├── FcmTokenDTO.kt            # Request DTO
│   ├── FcmTokenMemberEventListener.kt # 탈퇴 신청·영구 삭제 이벤트를 받아 토큰 삭제
│   └── TableFcmToken.kt          # fcm_tokens 엔티티(session_family_id 포함)
└── domain/comment/
    └── CommentPostProcessService.kt  # 댓글/답글 저장 후(AFTER_COMMIT) 알림 트리거
```

> 이 문서의 §5 "왜 이렇게 바뀌었나"에서 언급한 세션 바인딩은
> `domain/auth/MemberSessionService.kt`·`SessionAuthenticationFilter.kt`·
> `global/common/SecurityUtils.kt`(BE 인증 개편의 일부)와도 맞물려 있다 - FCM
> 전용 코드는 아니지만 `getSessionFamilyId()`를 통해 이 기능이 의존한다.

Firebase Admin SDK 초기화(`FcmConfig.kt`)는 환경에 따라 인증 방식을 고른다. 운영은 서비스
계정 키 없이 Lambda가 가진 AWS 역할의 신분으로 Google에 인증한다(2026-12-21부터, BE #304).
로컬은 키 파일을 읽고, 파일이 없으면 경고만 남기고 알림을 끈다.

`fcm_tokens` 테이블은 `token`에 `UNIQUE`
제약을 걸어 중복 저장을 DB 레벨에서 막고, `platform`(`WEB`/`ANDROID`/`IOS`
고려 설계, 현재는 `WEB`만 사용)과 `session_family_id`(nullable, §6 상태 모델)를
갖는다.

등록(`FcmTokenService.registerToken`)은 네이티브 `INSERT ... ON CONFLICT(token)
DO UPDATE`로 upsert한다 - 같은 토큰이 이미 있으면(기기 재사용·계정 전환 포함)
소유자·`session_family_id`를 덮어쓴다. 발송(`FcmService.sendToUser`)은 먼저
`deleteStaleTokens`로 그 유저의 죽은 회전 계열에 묶인 토큰(레거시 NULL
포함)을 지우고, 남은 토큰만 `MulticastMessage`로 동시 발송한다(최대 500개,
멀티 디바이스). 응답 중 `UNREGISTERED`/`INVALID_ARGUMENT` 에러(만료된 토큰)는
그 후에도 자동으로 DB에서 삭제한다. 그 밖의 이유로 실패하면(예: Google이 인증을 거절)
토큰은 두고 `[FCM] Send failed for a reason other than an invalid token` 경고 로그에 이유를
남긴다.

알림을 보내지 않는 경우:

- 자기 포스트에 자기가 댓글 → 자기 자신에게 알림 없음(`post.userId != userId`)
- 자기 댓글에 자기가 답글 → 자기 자신에게 알림 없음(`parent.userId != userId`)
- 답글(대댓글)에 달리는 대대댓글 → 최대 depth 1 제한으로 원천 차단
- 원댓글 작성자가 볼 수 없게 된 글(비공개로 바뀌었거나 운영자가 숨긴 글)의 답글 → 눌러도 글이 열리지 않으므로 발송 직전에
  확인해 보내지 않음(BE `CommentPostProcessService`, 2026-12-31). 글이 다시 공개돼도 뒤늦게 보내지 않고, 알림함에만 나타난다
- 그 기기의 로그인 세션이 죽어있음(로그아웃·비밀번호변경·자연만료·재사용탐지) →
  `FcmService.deleteStaleTokens`가 발송 직전에 걸러냄(§5 "왜 이렇게 바뀌었나")
- 회원탈퇴를 신청함(14일 유예 진입) → 신청 즉시(퍼지 대기까지 기다리지 않고)
  `AccountDeletionService.requestDeletion`이 `MemberDeletionRequestedEvent`를 발행하고, 같은
  트랜잭션에서 세션이 모두 폐기되고 FCM 토큰도 전부 삭제된다(BE `SessionMemberEventListener`,
  `FcmTokenMemberEventListener`)

### 배포 설정

**FE 환경변수**

| 변수                                | 설명                                                                                    |
| ----------------------------------- | --------------------------------------------------------------------------------------- |
| `VITE_FIREBASE_API_KEY`             | Firebase 프로젝트 API 키                                                                |
| `VITE_FIREBASE_AUTH_DOMAIN`         | Firebase Auth 도메인                                                                    |
| `VITE_FIREBASE_PROJECT_ID`          | Firebase 프로젝트 ID                                                                    |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | FCM Sender ID                                                                           |
| `VITE_FIREBASE_APP_ID`              | Firebase App ID                                                                         |
| `VITE_FIREBASE_VAPID_KEY`           | Web Push VAPID 키(§12 용어 사전) — Firebase Console > Cloud Messaging > Web Push 인증서 |

GitHub Actions에서는 `secrets.*`로 주입한다(`.github/workflows/deploy.yml` 참고). 하나라도 비면 배포가 빌드 전에 멈춘다
([DEPLOY.md](./DEPLOY.md) "빌드에 넣는 환경 변수").

**BE 환경변수/설정** — 운영과 로컬이 다르다.

- **운영**: 환경변수 `FIREBASE_PROJECT_ID`, `FIREBASE_WORKLOAD_IDENTITY_AUDIENCE`,
  `FIREBASE_WORKLOAD_IDENTITY_SERVICE_ACCOUNT_EMAIL`을 비공개 저장소 `link-sphere-infra`의 코드에
  적는다. 비밀이 아닌 식별자다. 동작과 Google 쪽 등록 명령은
  [BE `docs/SECRETS-AND-CONFIG.md` 7장](https://github.com/BAECHAN/link-sphere_BE_NEW/blob/main/docs/SECRETS-AND-CONFIG.md)이 정본이다.
- **로컬**: `application.yml`의 `firebase.service-account-key-path:
classpath:firebase-service-account.json`. 키 파일은 Firebase Console > 프로젝트 설정 > 서비스 계정 >
  새 비공개 키 생성에서 발급받는다. BE `.gitignore`에 있어 커밋되지 않고, 배포하는 JAR에도 담기지 않는다.

**Service Worker S3 배포 설정** — 반드시 지켜야 하는 조건이 있다(왜 필요한지는
§10.1·§10.2 시행착오 참고):

```yaml
# .github/workflows/deploy.yml "Upload to S3" 스텝 — 발췌, 일부 생략
# 실제 순서: assets → fonts → 그 외 파일 sync → SW → index.html → 404.html → version.json
# (순서가 곧 원자성이라 바꾸지 않는다 — 스텝 머리 주석 참고)
- name: Upload to S3
  run: |
    # (assets·fonts 업로드 생략)

    # 그 외 파일 sync에서는 SW를 제외한다(실제로는 index.html·404.html·version.json·assets·fonts·
    # og-thumbnails·uploads 제외도 함께 있다)
    aws s3 sync dist/ s3://${{ secrets.S3_BUCKET_NAME }} --delete \
      --exclude "firebase-messaging-sw.js" \
      ...

    # SW 파일은 no-cache + text/javascript 로 개별 업로드
    aws s3 cp dist/firebase-messaging-sw.js s3://${{ secrets.S3_BUCKET_NAME }}/firebase-messaging-sw.js \
      --cache-control "no-cache, no-store, must-revalidate" \
      --content-type "text/javascript"

    # (index.html·404.html·version.json 업로드 생략)
```

## 6. 상태 모델

FCM 메시지의 `data` 페이로드는 이 기능 전체를 관통하는 계약이다 — 시퀀스
다이어그램의 Note(§5), FE `onMessage`/SW `notificationclick` 핸들러, BE
`FcmNotificationService`의 `mapOf(...)`에 흩어져 등장하지만 한 곳에 정리된 적이
없었다.

| 필드           | 값                     | 만드는 곳                    | 쓰는 곳                                                                                                      |
| -------------- | ---------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `type`         | `'COMMENT' \| 'REPLY'` | `FcmNotificationService`(BE) | FE 앱은 안 씀. SW는 `commentId`가 없을 때만 알림 `tag`로 쓴다                                                |
| `postId`       | 게시글 UUID 문자열     | 〃                           | FE `useOpenNotifiedComment`/SW `notificationclick` — `/post/{postId}` 딥링크                                 |
| `commentId`    | 댓글 UUID 문자열       | 〃                           | 딥링크 해시 `#comment-{commentId}`(2026-10-02~), SW의 알림 `tag`(2026-12-21~, 댓글마다 알림이 하나씩 남는다) |
| `title`·`body` | 알림 제목·내용         | `FcmService.sendToUser`(BE)  | FE `onMessage`/SW — `notification`의 것보다 먼저 읽는다                                                      |

FE 쪽에서 토큰 등록에 필요한 상태는 `useAuthStore`(Zustand)의 `accessToken`
필드 하나뿐이다 — `getAccessTokenFromStore()`(`fcm.ts`)가 React 렌더 사이클과
무관하게 `useAuthStore.getState()`로 직접 읽는다(§10.6).

`fcm_tokens` 테이블(BE, `TableFcmToken.kt`)은 `id`/`userId`/`token`(UNIQUE)/
`platform`(`WEB` 고정 사용 중)/`sessionFamilyId`(nullable — 이 컬럼 도입 이전
레거시 행이거나 세션 정보를 못 읽은 경우 `null`, 즉시 비활성 취급됨)/
`createdAt`/`updatedAt`. `sessionFamilyId`는 BE `member_sessions.family_id`를
가리키지만 JPA 연관관계·FK로 묶여있지 않다(살아 있는 계열은 `MemberSessionService.findLiveFamilyIds`로 묻는다 -
회전한 세션 행들이 함께 쓰는 계열 id라 FK로 걸 대상이 없다). 반면 `fcm_tokens.user_id`는
`members(id)`에 `ON DELETE CASCADE` FK가 있다(BE
`db/migration/V1__baseline.sql`에 있는 `fcm_tokens_user_id_fkey`).

## 7. 운영 파라미터

| 파라미터                                    | 값                                                                                     | 실제 위치                                                                                                                                                                                                                  |
| ------------------------------------------- | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 한 유저 동시 발송 토큰 수                   | 최대 500(멀티 디바이스)                                                                | firebase-admin 9.12.0 `MulticastMessage` 생성자의 제약(2026-12-23 설치본 jar를 javap로 확인). BE `FcmService.sendToUser`는 500개 단위로 나눠 보내지 않는다 — 넘으면 생성 시 예외가 나 그 유저 발송 전체가 catch에 흡수된다 |
| 자동 삭제 대상 에러                         | `UNREGISTERED`, `INVALID_ARGUMENT`                                                     | BE `FcmService.sendToUser`의 실패 응답 필터                                                                                                                                                                                |
| 세션 절대 수명(=알림 수신 가능 기간의 상한) | 갱신할 때마다 다시 7일, 로그인한 때부터 최대 30일(그 뒤에는 다시 로그인해야 알림이 옴) | BE `SessionSite.MEMBER`의 `refreshValidity`·`maxLifetime`                                                                                                                                                                  |

## 8. 코드 지도와 자주 하는 수정

파일 구조는 §5 "FE 구현"·"BE 구현"의 트리를 참고한다(중복하지 않는다).

### 자주 하는 수정

| 하고 싶은 것                         | 방법                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 새 알림 타입 추가(예: 좋아요 알림)   | BE `FcmNotificationService`에 `send*Notification` 함수 추가 + `data.type` 값 추가, FE 앱은 `type`을 안 쓰므로 기본적으로 손댈 곳 없음(딥링크만 되면 됨, SW는 `commentId`를, 없으면 `type`을 알림 `tag`로 쓴다 — `commentId` 없는 새 타입은 같은 타입끼리 소리 없이 대체되고, `commentId`를 실으면(예: 댓글 좋아요) 그 댓글의 기존 알림을 대체하니 `tag`를 따로 정한다). 새 본문에도 닉네임·컨텐츠 내용을 넣지 않는다(§5 "왜 이렇게 바뀌었나") |
| 알림 클릭 시 이동 경로 변경          | FE `src/features/comment/open/hooks/useOpenNotifiedComment.ts`를 고치면 토스트·시스템 알림·"새 댓글 N개 보기"가 함께 바뀐다. 열린 화면이 없을 때 여는 주소는 `public/firebase-messaging-sw.js`의 `notificationclick`에 따로 있으니 같이 고친다                                                                                                                                                                                                |
| 알림 문구 변경                       | `TEXTS.notification.*`(`shared/config/texts.ts`), BE의 `title`/`body` 리터럴(`FcmNotificationService.kt`)                                                                                                                                                                                                                                                                                                                                     |
| 세션 바인딩 기준(family_id) 조정     | BE `MemberSessionRepository.findLiveFamilyIds`의 조회 조건                                                                                                                                                                                                                                                                                                                                                                                    |
| 새 로그인 이벤트에도 FCM 재등록 추가 | FE에서 그 이벤트의 성공 콜백에 추가한다. 로그인 직후처럼 알림 권한을 물어도 되는 시점이면 묻는 `void requestAndRegisterFcmToken()`(선례: 로그인), 그 외에는 묻지 않는 `void reregisterFcmTokenIfGranted()`(선례: 비밀번호 변경·세션 복원)                                                                                                                                                                                                     |
| VAPID 키 로테이션                    | Firebase Console에서 재발급 → `VITE_FIREBASE_VAPID_KEY` GitHub Secret·로컬 `.env` 갱신 → 재배포(Secret만 바꾸면 `deploy.yml`이 돌지 않으므로 `gh workflow run "Frontend Deploy (S3 + CloudFront)" --ref main`) → 운영에서 알림 등록 확인. 키 교체 순서는 새 값 반영 → 재배포 → 운영 확인 → 옛 값 삭제다(공통 지침 "안전·권한", 어긋났던 사례는 §10.7)                                                                                         |

## 9. 검증 결과

브라우저 `Notification` 권한, 실제 Service Worker 등록, 실제 FCM 인프라가
필요한 실제 발송과 기기 표시는 자동화 테스트가 없다 — 배포 환경에서 수동으로 검증하며
실제로 발견한 문제들이 §10 시행착오에 원인·해결과 함께 기록돼 있다. 2026-09-29
세션 바인딩 도입으로 BE `FcmTokenServiceTest`(신규)가 토큰 등록(upsert)·
`FcmTokenService`의 유닛 테스트를 커버하기 시작했다. BE에는 그 밖에 `FcmTokenControllerTest`(등록·해제
응답과 회원 id 위임)와 `FcmServiceIntegrationTest`(토큰 정리가 DB 오류로 실패해도 같은 후처리 잡의
다른 쓰기는 커밋되는지 — `sendToUser`의 `REQUIRES_NEW` 격리), `FcmStaleTokenIntegrationTest`(죽은 계열과 계열
없는 토큰만 지우는지, 실제 Postgres), `FcmServiceTest`(FID와 `data`로 보내는지, 발송 실패 처리, 가짜 전송)가
있다. 실제 발송과 기기 표시는 여전히 수동 검증 대상이다.

FE 테스트:

- `useFcmForegroundMessage.test.tsx`(#297) — 포그라운드 "보러가기" 클릭 이동 경로를 `commentId` 유무
  두 케이스로 검증한다. 2026-12-21부터는 제목·내용이 `data`에만 있어도 토스트에 나오는지, 어느 댓글인지 기억하는지, 종의 숫자를 다시 받게 하는지도 본다.
- `firebase-sw.test.ts` — 서비스 워커를 가짜 전역으로 실행해, 제목·내용을 `data`에서 먼저 읽는지, 댓글마다 알림이 따로 남는지,
  알림이 뜰 때까지 워커가 기다리는지, 뒤에 있을 때 온 알림과 누른 알림을 열린 화면에 알리는지, 열린 화면이 없으면 그 댓글 주소를 여는지 본다.
- `useOpenNotifiedComment.test.tsx` — 그 글의 댓글 목록과 상세만 다시 받게 하는지, 보고 있던 글이면 방문 기록을 쌓지 않는지 본다.
- `useServiceWorkerMessage.test.tsx` — 누른 알림이면 이동하고 온 알림이면 이동 없이 기억하고 종의 숫자를 다시 받게 하는지, Firebase SDK의 메시지나 모양이 다른 메시지는 무시하는지 본다.
- e2e `notification-open-comment.spec.ts` — 댓글을 받아 둔 뒤 새 댓글이 달린 상태에서 워커의 메시지를 흉내 내, 그 글을 보고 있을
  때와 피드에 있을 때 모두 새 댓글이 화면 안에 보이는지 본다.
- e2e `new-comments-button.spec.ts` — 누르지 않으면 읽던 자리를 밀지 않고 버튼이 뜨는지, 누르면 새 댓글로 가는지 본다.
- `fcm.test.ts`(#418) — `reregisterFcmTokenIfGranted`가 권한 미결정·거부·`Notification` 없는 브라우저에서는
  묻지도 등록하지도 않고, 허용한 기기만 묻지 않고 재등록하는지, 로그인 경로(`requestAndRegisterFcmToken`)는
  여전히 권한을 묻는지 본다. 2026-12-21부터는 FID가 바뀌면 새 값도 올리는지, 로그아웃한 뒤에는 올리지 않는지, 서버 등록·해제
  실패를 삼키는지, 알림을 허용한 기기만 해제하는지도 본다.
- `firebase-sw-version.test.ts` — 서비스 워커가 불러오는 Firebase 버전이 `package.json`과 같은지 본다.
- `useAuth.test.tsx`·`auth.queries.test.ts`(#418) — 세션 복원·비밀번호 변경이 권한을 묻지 않는
  재등록(`reregisterFcmTokenIfGranted`)만 부르는지 본다.

## 10. 시행착오

### 10.1. SW 파일 `.gz` 압축으로 MIME 타입 불일치

**증상**: 로컬에서는 정상 동작하지만 배포 환경에서 Service Worker 등록이 차단됨.

```
Failed to register a ServiceWorker for scope ... with script ...
The script has an unsupported MIME type ('application/gzip').
```

**원인**: `vite-plugin-compression`이 `public/` 폴더에서 복사된
`firebase-messaging-sw.js`까지 압축해서 `dist/firebase-messaging-sw.js.gz`를
생성했다. S3/CloudFront 설정에 따라 브라우저가 `.gz` 버전을 응답받으면
`Content-Type: application/gzip`이 되어 Service Worker 등록이 차단된다.

**해결**: `vite.config.ts`에서 해당 파일을 압축 필터에서 제외한다.

```typescript
compression({
  algorithm: 'gzip',
  ext: '.gz',
  // firebase-messaging-sw.js는 SW 특성상 압축 제외
  filter: /^(?!.*firebase-messaging-sw).*\.(js|css|html|json|svg)$/,
}),
```

(2026-10-14 후속: 플러그인 자체를 제거했다. CloudFront가 응답을 직접 압축해서(기본
비헤이비어 `Compress: true`) 미리 만든 `.gz`가 필요 없었고, 업로드만 늘리고 있었다 —
[`docs/plans/2026-10-14-cache-strategy.md`](./plans/2026-10-14-cache-strategy.md). 위 코드는
당시 해결 기록으로 남긴다.)

### 10.2. CloudFront 캐싱으로 SW 갱신 안 됨

**증상**: SW 파일을 수정해서 배포했는데 브라우저가 계속 이전 버전의 SW를 사용함.

**원인**: CloudFront가 `firebase-messaging-sw.js`를 기본 캐싱 정책으로 캐싱하고
있었다. Service Worker는 브라우저가 주기적으로 서버와 파일을 비교해 갱신 여부를
판단하는데, `Cache-Control: max-age`가 설정되어 있으면 서버 요청 자체를 생략한다.

**해결**: `deploy.yml`에서 SW 파일을 `--cache-control "no-cache, no-store,
must-revalidate"` 옵션으로 개별 업로드하고, 나머지 파일 `sync`에서는 해당
파일을 `--exclude`로 제외한다(§5 "배포 설정" 참고).

### 10.3. CI 환경에서 `mkcert()` 빌드 실패

**증상**: GitHub Actions 빌드가 느려지거나 간헐적으로 실패함.

**원인**: `vite.config.ts`에서 `mkcert()` 플러그인이 `mode` 조건 없이 항상
실행되었다. `ubuntu-latest` CI 환경에는 `mkcert` 바이너리가 없어서 플러그인이
자동 설치를 시도하면서 빌드가 지연 또는 실패했다.

**해결**: `mode === 'localhost'`일 때만 활성화한다.

```typescript
mode === 'localhost' && mkcert(),
```

### 10.4. Service Worker에서 `import.meta.env` 사용 불가

**증상**: `public/firebase-messaging-sw.js`에서 환경변수를 읽으려 했더니
`undefined` 반환.

**원인**: Service Worker 파일은 Vite의 빌드 파이프라인 외부(`public/` 폴더)에
있기 때문에 `import.meta.env`가 동작하지 않는다. Vite는 `public/` 폴더의 파일을
변환 없이 그대로 복사한다.

**해결(2026-10-03 #302 이전 방식)**: Firebase 프론트엔드 Config 값은 원래 공개되어도 안전한
값이므로 SW 파일에 직접 하드코딩했다(파일 상단 주석에 이 사실을 명시).

**대안(당시 미채택)**: Vite 플러그인을 사용해 빌드 타임에 환경변수를 SW 파일에
주입하는 방법이 있었지만 설정이 복잡해서 채택하지 않았다.

**현재 방식(2026-10-03 #302~)**: SW 파일에는 설정을 적지 않는다. 앱이 빌드 때 주입된
`VITE_FIREBASE_*` 값을 SW 등록 URL의 쿼리로 넘기고(`src/shared/lib/firebase/fcm.ts`의
`buildServiceWorkerUrl`), SW가 `self.location`에서 읽어 초기화한다(§5 "백그라운드 메시지 수신").
레포에 설정값이 남지 않으므로 SW 파일에 값을 다시 하드코딩하지 않는다.

### 10.5. 포그라운드 메시지가 자동으로 시스템 알림을 띄우지 않음

**증상**: 앱이 포그라운드(탭 활성화)일 때 FCM 메시지를 받았는데 아무것도
표시되지 않음.

**원인**: FCM은 앱이 포그라운드일 때 자동으로 시스템 알림을 띄우지 않는다.
포그라운드 메시지는 Service Worker가 아닌 앱 레벨의 `onMessage()` 핸들러로만
전달된다. 핸들러를 등록하지 않으면 메시지가 그냥 소실된다.

**해결**: `useFcmForegroundMessage` 훅에서 `onMessage()`로 구독하고 토스트로
직접 표시한다. `RootLayout`에서 최상단에 마운트하지만, 실제 구독은 로그인
상태일 때만 활성화된다(§5 "포그라운드 메시지 수신" 참고, 2026-09-29 정정).

### 10.6. 로그인 직후 토큰 등록 시 `accessToken`이 없는 경우

**증상**: 로그인 후 FCM 토큰 서버 등록이 가끔 401로 실패.

**원인**: `requestAndRegisterFcmToken()`은 `onSuccess` 콜백에서 호출되는데, 이
시점에 Zustand `auth.store`의 `accessToken`이 아직 세팅되기 전인 경우가 있었다.

**해결**: `onSuccess` 콜백에서 `setAuth(data.accessToken)`을 먼저 호출한 후
`requestAndRegisterFcmToken()`을 호출하도록 순서를 보장한다. `fcm.ts` 내부의
`getAccessTokenFromStore()`는 React 컴포넌트 외부에서 Zustand `getState()`를
직접 호출하므로 React 렌더링 사이클과 무관하게 최신 상태를 읽는다.

```typescript
// auth.queries.ts onSuccess 순서가 중요
onSuccess: (data) => {
  setAuth(data.accessToken); // 1. 먼저 스토어에 세팅
  void requestAndRegisterFcmToken(); // 2. 그다음 토큰 등록
},
```

### 10.7. `.env.example`에 실제 키를 넣어 공개 레포에 병합 (2026-10-02)

- **무슨 일**: #301에서 `.env.example`에 실제 Firebase 설정과 VAPID 키를 사용자에게 확인하지 않고 넣어 공개 레포에 병합했다.
  "공개돼도 되는 값"이라고 작업자가 혼자 판단한 것이 원인이다.
- **수습**: 커밋 이력은 지울 수 없어 VAPID 키·apiKey·웹 앱(appId)을 모두 교체했다(#302). 수습 중에도 교체 순서가 어긋나 운영
  알림이 두 번 깨졌다.
- **남긴 규칙**: 키처럼 보이는 값은 공개용이라도 넣기 전에 묻고, 예시 파일에는 빈 값만 둔다. 교체는 새 값 반영(시크릿·`.env`) →
  재배포 → 운영 확인 → 옛 값 삭제 순서로 한다(공통 지침 `~/project/claude-base/CLAUDE.md` "안전·권한", 이 레포의 도구는
  `.claude/CLAUDE.md` Critical Rules).

### 10.8. FCM 토큰 등록이 API 레이어 밖에서 raw `fetch()`를 썼다 (2026-09-09)

2026-09-09 감사에서 `src/shared/lib/firebase/fcm.ts`가 raw `fetch()`로 BE를 직접 호출해 "API 호출은 `.api.ts`에서만" 규칙을
어기고 있는 것을 찾았다. 같은 날 `src/shared/api/fcm.api.ts`로 옮겼다. 지금 BE API 호출에는 예외가 없다.

### 10.9. 알림을 눌러도 앱만 앞으로 오거나 새 댓글이 안 보임 (2026-12-21)

**증상**: 삼성 인터넷에서 앱을 뒤로 보내고 시스템 알림을 누르면 앱만 앞으로 오고 댓글로 가지 않았다. 토스트의 "보러가기"는
이동은 했지만 새 댓글이 없어 새로고침해야 보였다.

**원인**: 실제 Chrome에 운영과 같은 워커를 올리고 워커 안에서 클릭 이벤트를 일으켜 재현했다. 삼성 인터넷에서 무엇에 걸렸는지는
직접 재지 않았다.

| 열려 있던 화면                 | 고치기 전 결과                                                                               |
| ------------------------------ | -------------------------------------------------------------------------------------------- |
| 워커가 설치되기 전에 열린 화면 | `client.navigate`가 거절됨(`This service worker is not the client's active service worker.`) |
| 워커가 설치된 뒤 다시 연 화면  | 그 댓글 주소로 이동(페이지 전체를 새로 엶)                                                   |
| 그 글이 이미 열린 화면         | 주소 끝만 바뀌고 댓글을 새로 받지 않음                                                       |

"보러가기"는 이동만 하고 댓글을 새로 받게 하지 않아, 3분 안에 받아 둔 목록이 그대로 보였다.

**해결**: 이동을 화면이 맡고, 이동할 때 댓글을 새로 받게 했다(§5 "알림이 알려 준 댓글로 가기", "열린 화면을 워커가 직접 이동시키지
않는 이유"). `clients.claim()`으로 워커가 열린 화면을 바로 맡게 하는 안은 거절만 풀리고, 같은 글이 열려 있을 때 예전 댓글이 남아
고르지 않았다. 고친 뒤 위 세 경우와 이미지를 크게 보는 중, 댓글을 쓰는 중, 새 글을 쓰는 중을 실제 Chrome에서 다시 확인했다.

## 11. 남은 것

> 2026-09-29 기준 이미 해결된 과거 항목(FCM 발송 동기 실행·`DELETE /fcm/token`
> 인증 미적용·알림 본문 50자 truncation)은 이 절에서 제거했다 — 발송은 이제
> `CommentPostProcessService`의 AFTER_COMMIT 이벤트로 요청 경로 밖에서
> 비동기 처리되고(§5), 토큰 해제(지금은 `POST /fcm/token/deletion`)도 다른 엔드포인트와 동일하게
> `Authentication`을 요구하며, 알림 본문 자체가 닉네임·댓글 내용을 안 실어
> truncation 문제가 성립하지 않는다.

### 11.1. `TableFcmToken.updatedAt` 자동 갱신 없음

`updatedAt`은 엔티티 생성 시점에만 설정되고 `@PreUpdate`가 없다. 다만
2026-09-29 도입한 `upsertToken`(네이티브 `INSERT ... ON CONFLICT DO UPDATE`)이
매 등록 시도마다 `updated_at = now()`를 명시적으로 SET하므로, 실질적으로는
이 문제가 등록 경로에서는 해소됐다 - 다른 경로(예: 발송 성공만으로 갱신)가
추가되면 그때 다시 확인이 필요하다.

### 11.2. 세션 만료로 알림이 끊겨도 사용자에게 안내하지 않음

세션이 자연 만료되면 그 기기로의 알림도 조용히 끊긴다(§5). 재로그인하면
정상 복구되지만, 그 사이 "왜 알림이 안 오지?"를 알 방법은 없다 - 세션이
죽으면 로그인 화면으로 수렴하므로 별도 안내 없이도 재로그인 시 자연스럽게
복구된다는 판단으로 범위 밖에 뒀다(`docs/plans/2026-09-29-fcm-session-binding.md`
"판단이 필요했던 항목" 참고). 필요해지면 배너 등으로 안내를 추가할 수 있다.

### 11.3. 앱 안 브라우저에서는 알림이 오지 않을 수 있음

네이버 앱에서 연 화면에는 알림이 오지 않는다(2026-12-21 사용자 확인. 그 로그인에는 알림 등록 기록도 없었다). 앱이 웹 화면을 Android
WebView로 띄우면 웹 푸시를 쓸 수 없다. MDN 호환성 자료는 WebView Android가
[`PushManager`](https://developer.mozilla.org/en-US/docs/Web/API/PushManager#browser_compatibility)와
[`Notification`](https://developer.mozilla.org/en-US/docs/Web/API/Notification#browser_compatibility)을 지원하지 않는다고 적는다.
네이버 앱이 WebView를 쓰는지는 확인하지 않았다(추정). 우리 코드로는 풀 수 없다. 대신 알림함([NOTIFICATION-INBOX.md](./NOTIFICATION-INBOX.md))에서
같은 알림을 볼 수 있고, 푸시를 띄울 수 없는 브라우저에서는 알림 화면 위에 이 사실을 알린다(2026-12-21).

## 12. 용어 사전

- **FID** — Firebase Installation ID. 앱이 설치된 브라우저마다 Firebase가 붙이는 22자 고유 번호. 2026-12-21부터 알림을 보내는
  주소로 쓴다(§5 "토큰의 값은 FID다")
- **`vapidKey`** — Web Push의 VAPID(Voluntary Application Server Identification)
  공개 키. FCM이 이 서버가 발송을 요청할 자격이 있는지 확인하는 데 쓴다.
  `VITE_FIREBASE_VAPID_KEY` 환경변수(§5 "배포 설정")
- **compat 버전** — Firebase SDK의 비-모듈(non-ES-Module) 빌드. Service
  Worker의 고전적인 `importScripts()` 방식으로만 로드할 수 있어, 일반 앱
  코드가 쓰는 모듈형 SDK와는 별도로 SW 전용으로 불러온다
- **`auth.store`** — `src/shared/store/auth.store.ts`의 Zustand 스토어.
  `accessToken` 필드를 FCM 토큰 등록 시 직접 읽는다(§6). 해제(`unregisterFcmToken`)는 읽지 않는다
- **토스트 래퍼** — 이 문서의 다이어그램·코드에서 "toast"라고만 쓴 것은 sonner
  라이브러리를 직접 부르는 게 아니라 이 레포 공통 래퍼
  `@baechan/ui/lib/toast/toast`를 가리킨다
- **`family_id`/`session_family_id`** — BE `member_sessions.family_id`는 한
  로그인의 refresh 회전 계열을 식별하는 UUID(로그인=새 계열, `/auth/refresh`
  회전=계열 유지, 로그아웃·재사용탐지=계열 전체 폐기). `fcm_tokens.session_family_id`는
  그 값을 그대로 복사해 저장해, 세션이 죽었는지를 FCM 토큰 쪽에서도 판정할 수
  있게 한다(§5 "왜 이렇게 바뀌었나")

## 13. 관련 문서

- [`DEPLOY.md`](./DEPLOY.md) — S3/CloudFront 배포 파이프라인 전반
- [`UNSAVED-CHANGES-GUARD.md`](./UNSAVED-CHANGES-GUARD.md) — `RootLayout`에
  함께 마운트되는 다른 전역 훅
- [`plans/2026-09-29-fcm-session-binding.md`](./plans/2026-09-29-fcm-session-binding.md) —
  세션 바인딩·알림 내용 최소화 도입 계획(업계 관례 조사, 판단 근거 전체 기록)
- [`plans/2026-09-28-auth-hardening.md`](./plans/2026-09-28-auth-hardening.md) —
  이 기능이 의존하는 `member_sessions`·`family_id` 세션 관리 체계 자체의 설계
