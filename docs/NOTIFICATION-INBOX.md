# 알림함 (상단 종과 알림 화면)

> **문서 성격**: 독립 기능 문서(서사형)
>
> **대상 독자**: 이 레포 FE를 처음 보거나 오랜만에 돌아온 개발자.
>
> **읽고 나면**: 종의 숫자와 줄의 점이 왜 따로 사라지는지, 어떤 댓글을 "봤다"고 치는지, 숫자를 언제 다시 세는지 알고, 한 줄의
> 모양·보이는 개수·읽음 조건을 어디서 고치는지 찾을 수 있다.
>
> **마지막 검토**: 2026-12-31 (§5 "알림이 남는 기간"의 표만). 그 전 2026-12-29 (§5 "운영자가 보낸 알림"과 이를 가리키는 읽음 표·§8·§9만). 그 전 2026-12-21

내 글에 달린 댓글과 내 댓글에 달린 답글, 그리고 운영자가 글·댓글을 숨기거나 신고를 처리한 결과를 다시 보는 곳이다. 로그인하면 상단 바에 종이 생긴다. 기기에 뜨는 시스템 알림과
토스트(푸시)는 [FCM-PUSH-NOTIFICATION.md](./FCM-PUSH-NOTIFICATION.md)가, 저장하고 지우는 서버 쪽은 BE `domain/notification`이
맡는다.

## 1. 쉬운 설명

푸시 알림은 **초인종**이고 알림함은 **우편함**이다. 초인종은 그 순간 듣지 못하면 끝이지만, 우편함에는 편지가 남아 있어 나중에,
다른 기기에서도 꺼내 볼 수 있다.

우편함에는 표시가 둘 있다.

- **숫자** — 우편함을 마지막으로 연 뒤 새로 온 편지 수다. 우편함을 열면 사라진다.
- **점** — 아직 뜯지 않은 편지다. 그 댓글을 봐야 사라진다. 편지를 뜯지 않고 글에 직접 들어가 그 댓글을 봐도 사라진다.

```mermaid
flowchart TD
  Open["앱을 엶"] --> Sum["GET /notifications/summary<br/>숫자와 안 읽은 알림(최근 100건)"]
  Push["푸시가 옴"] --> Sum
  Back["숫자를 센 지 3분 지나 화면으로 돌아옴"] --> Sum
  Sum --> Bell["종의 숫자"]
  Bell -->|"넓은 화면: 누르면 창이 펼쳐짐"| List["GET /notifications<br/>누가·무슨 말·어느 글·언제"]
  Bell -->|"좁은 화면: 알림 화면으로 이동"| List
  List --> Seen["POST /notifications/seen<br/>맨 위 알림까지 확인 → 숫자가 사라짐"]
  List -->|"알림을 누름"| Comment["글 상세의 그 댓글로 이동"]
  Direct["글에 직접 들어감"] --> Comment
  Comment --> Read["POST /notifications/read<br/>목록에 있는 댓글의 알림만 → 점이 사라짐"]
```

## 2. 전제 지식

React Query의 쿼리 키·무효화·낙관적 업데이트와 이 레포의 3-Layer API([FE-ARCHITECTURE.md](./FE-ARCHITECTURE.md) §5)는 안다고
가정한다.

가정하지 않는 것:

- 푸시가 화면까지 오는 길 → [FCM-PUSH-NOTIFICATION.md](./FCM-PUSH-NOTIFICATION.md) §5
- 알림을 누르면 새 댓글까지 가는 방식 → [COMMENT.md](./COMMENT.md) "해시 이동", 같은 문서 "새 댓글 N개 보기"
- 처음 나오는 용어 → 아래 §12

## 3. 사용한 도구·기술

**기능 자체를 이루는 것**

- **React Query** — 요약(`useQuery`)과 목록(`useSuspenseInfiniteQuery`), 확인·읽음(`useMutation`)
- **`Popover`**(`@baechan/ui/atoms/popover`) — 종 아래 펼침 창. Radix `@radix-ui/react-popover`를 감싼 공용 부품
- **`IntersectionObserver`** — 알림 화면의 무한 스크롤(`useIntersectionObserver`)

**구현·검증 과정에서 쓴 도구**

- **MSW**(단위 테스트)와 **Playwright**(`e2e/mocks/notification.mock.ts`) — 확인·읽음을 기억하는 가짜 서버

## 4. 왜 만들었나

댓글 알림은 푸시로만 나갔다. 토스트는 몇 초 뒤 사라지고, 시스템 알림은 지우면 끝이라 무엇이 왔는지 다시 볼 곳이 없었다. 네이버 앱처럼
푸시를 띄우지 못하는 브라우저에서는 처음부터 알 방법이 없었다([FCM-PUSH-NOTIFICATION.md](./FCM-PUSH-NOTIFICATION.md) §11.3).

## 5. 구조

위 순서도가 요청의 흐름이라면, 아래 그림은 부품을 누가 조립하는지다.

```mermaid
flowchart TD
  AppLayout["app/layouts AppLayout<br/>종과 목록을 잇는다"] --> Navbar["widgets Navbar<br/>notificationBell 자리"]
  AppLayout --> Bell["widgets NotificationBell<br/>숫자, 창 또는 링크"]
  AppLayout --> List["widgets NotificationList<br/>목록·빈 상태·오류"]
  Page["pages NotificationPage<br/>제목·푸시 안내"] --> List
  List --> Seen["features useMarkNotificationsSeen"]
  CommentList["widgets CommentList"] --> Read["features useReadListedNotifications"]
  Seen --> Entity["entities/notification"]
  Read --> Entity
  Bell --> Entity
```

위젯끼리는 직접 import할 수 없어 `AppLayout`이 종에 목록을 넘긴다([FE-ARCHITECTURE.md](./FE-ARCHITECTURE.md) §26).

### 종 — 넓은 화면은 펼침 창, 좁은 화면은 알림 화면

넓은 화면에서는 종 아래로 창이 펼쳐져 보던 글을 떠나지 않는다. 최근 10건이 보이고 "전체 보기"가 알림 화면(`/notifications`)으로
간다. 좁은 화면에서는 창이 화면을 거의 덮어, 종이 알림 화면으로 가는 링크다(2026-12-21 사용자 결정. 하단 탭에 두는 안, 넓은
화면에서도 화면을 옮기는 안과 시안으로 비교했다).

- **창은 알림 수와 상관없이 높이가 400px이다.** 몇 건이 올지는 받기 전에 알 수 없어서, 내용에 맞추면 로딩 표시에서 목록으로 바뀔
  때 창이 늘었다 줄어든다(§10). 넘치는 알림은 창 안에서 스크롤하고, 알림이 없거나 받지 못했다는 안내는 창 가운데에 놓인다. 종
  아래에 남은 자리가 400px보다 작으면 창도 거기에 맞춰 줄어든다.
- **종에 마우스를 올리거나 초점이 가면 목록을 미리 받는다.** 눌렀을 때 기다리는 시간이 준다. 0.5초 넘게 걸릴 때만 스켈레톤 세 줄이
  보인다. 미리 받기만으로는 확인으로 바뀌지 않아 숫자가 남는다.
- **창 밖을 누르면 창만 닫힌다.** 뒤에 있던 글은 열리지 않는다. 카드의 ⋮ 메뉴와 같은 동작이다.
- **뒤로가기는 창이 따로 받지 않는다.** 페이지가 뒤로 간다([BACK-NAVIGATION.md](./BACK-NAVIGATION.md) 5장 표).
- **알림은 진짜 링크다.** 그냥 누르면 `useOpenNotifiedComment`가 댓글을 새로 받으며 옮기고, ⌘·Ctrl 등을 누른 채 누르면 새 탭에서
  열린다.

### 확인과 읽음 — 숫자와 점을 따로 센다

| 상태    | 화면                  | 언제 바뀌나                                                 | 요청                       |
| ------- | --------------------- | ----------------------------------------------------------- | -------------------------- |
| 새 알림 | 숫자에 셈, 점 있음    | 알림이 왔을 때                                              | —                          |
| 확인함  | 숫자에 안 셈, 점 있음 | 목록이 보일 때. **맨 위에 보인 알림까지만**                 | `POST /notifications/seen` |
| 읽음    | 숫자에 안 셈, 점 없음 | 알림을 눌렀을 때, 또는 그 댓글이 화면의 댓글 목록에 있을 때 | `POST /notifications/read` |

- **확인은 "지금까지 온 것 모두"가 아니라 보인 알림의 id로 보낸다.** 목록을 받은 직후 새 알림이 와도 그 알림은 숫자에 남는다.
- **탭이 뒤에 있는 동안에는 확인으로 바꾸지 않는다.** 알림 화면을 열어 둔 채 다른 탭을 보고 있을 때 온 알림이 보지도 않았는데 모든
  기기의 숫자에서 사라지지 않게, 탭이 앞으로 돌아왔을 때 보낸다.
- **받아 둔 옛 목록이 먼저 보여도 새로 받을 때까지 기다렸다가 한 번만 보낸다**(`useMarkNotificationsSeen`의 `isFetching`).
- **읽음은 글이 아니라 댓글로 판단한다.** 글을 열었다고 그 글의 알림을 모두 읽음으로 바꾸면, "새 댓글 1개 보기" 버튼만 떠 있고
  아직 보지 못한 댓글도 읽음이 된다. `useReadListedNotifications`는 화면의 댓글 목록에 실제로 있는 댓글만 고른다. 스크롤해서 눈에
  들어왔는지까지는 보지 않는다.
- **알림을 누르면 댓글이 나오기 전에 바로 읽음을 보낸다.** 요약에는 안 읽은 알림이 최근 100건만 실려, 그보다 오래된 알림은 댓글
  목록 쪽에서 찾지 못한다.

둘 다 화면을 먼저 바꾸고, 끝나면 서버에서 다시 받아 맞춘다. 사용자가 시킨 일이 아니라서 실패해도 토스트를 띄우지 않는다. 다시
받으면 숫자나 점이 되살아난다.

### 운영자가 보낸 알림(2026-12-29)

운영자가 글·댓글을 숨기거나 되돌리거나 신고에 답하면 알림이 온다. 휴대폰 푸시는 없고 알림함에만 온다. 보낸 사람이 없어 프로필 사진
자리에 아이콘을 둔다.

| 종류(`type`)                                                                                       | 받는 사람   | 아이콘  |
| -------------------------------------------------------------------------------------------------- | ----------- | ------- |
| `CONTENT_HIDDEN`, `APPEAL_REJECTED`                                                                | 쓴 사람     | 가린 눈 |
| `CONTENT_RESTORED`                                                                                 | 쓴 사람     | 뜬 눈   |
| `CONTENT_DELETED`(불법촬영물이라 완전히 지움)                                                      | 쓴 사람     | 휴지통  |
| `REPORT_HIDDEN`, `REPORT_DELETED`, `REPORT_NO_VIOLATION`, `REPORT_ALREADY_GONE`, `REPORT_RESTORED` | 신고한 사람 | 깃발    |

- **글 id가 있으면 그 글이나 댓글이, 없으면 운영 원칙이 열린다.** 받는 사람이 볼 수 없는 글이면 서버가 id와 제목을 비워 보낸다. 그때는
  "다시 봐 달라고 할 수 있어요."처럼 글에서만 할 수 있는 일도 문구에서 뺀다(`moderation-notification.util.ts`).
- **읽음은 눌렀을 때만 바뀐다.** 댓글 알림과 달리 화면에 댓글이 나와도 바뀌지 않으므로, 새 탭으로 여는 클릭(⌘·Ctrl·가운데 버튼)에서도
  읽음을 보낸다.
- **누르면 다시 봐 달라고 한 상태도 새로 받는다.** 보고 있던 글의 알림이면 화면이 그대로라 운영자의 답이 저절로 나타나지 않는다.
- 둘째 줄은 이유를 알리는 글이라 한 줄로 자르지 않는다.

### 숫자를 다시 세는 때

앱을 열 때, 푸시가 왔을 때, 그리고 센 지 3분이 지나 창·탭으로 돌아왔거나, 글 상세를 열었거나, 로그인 없이 보는 화면(피드 등)과
로그인해야 보는 화면(북마크 등)을 오갔을 때다. 푸시가 안 되는 곳에서 화면을 계속 켜 두면 숫자가 바뀌지 않는다. 주기적으로 묻지 않기로 했다(2026-12-21 사용자 결정).

글 상세에서도 다시 세는 이유는 `useReadListedNotifications`가 안 읽은 알림을 알아야 읽음으로 바꾸기 때문이다. 요약은 종과 같은
쿼리라 3분 안에는 요청이 늘지 않는다. 두 종류의 화면을 오갈 때는 공용 틀(`AppLayout`)이 새로 그려지며 종도 새로 그려져 다시
센다.

**푸시가 안 되는 곳에서는 방금 온 댓글을 글에서 직접 봐도 점이 잠시 남을 수 있다.** 숫자를 센 지 3분 안에 온 댓글은 받아 둔
요약에 없어 읽음으로 바꿀 알림을 찾지 못한다. 그 글을 보는 동안 요약을 다시 받거나, 나중에 그 글을 다시 열거나, 알림을 누르면
점이 사라진다.

### 알림이 남는 기간

**개수 제한은 없고, 온 지 90일이 지나면 지운다.** 읽었는지는 따지지 않는다. 10건은 펼침 창에 보이는 수이자 한 번에 받는 수일 뿐이고,
"전체 보기"에서 스크롤하면 남아 있는 알림을 끝까지 본다. 지우는 일은 4일마다 돌아, 길게는 약 94일까지 남는다.

90일이 되기 전에 목록에서 빠지는 경우도 있다.

| 경우                                        | 어떻게 되나                                                                                     |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| 그 댓글이나 글이 지워짐                     | 알림도 함께 지워진다                                                                            |
| 글이 비공개로 바뀌거나 숨겨져 볼 수 없게 됨 | 지우지 않고 목록, 숫자, 안 읽은 알림(요약의 `unread`)에서만 뺀다. 다시 볼 수 있게 되면 나타난다 |

지우고 거르는 일은 모두 서버가 한다. 90일로 정한 근거는 BE
[`DATA-PROTECTION.md`](https://github.com/BAECHAN/link-sphere_BE_NEW/blob/main/docs/DATA-PROTECTION.md)의 "알림 보존"에 있다.

### 푸시를 띄우지 못하는 브라우저의 안내

`isPushSupported()`가 `Notification`·`PushManager`·서비스 워커 중 하나라도 없다고 하면 알림 화면 위에 "이 브라우저는 새 댓글을 바로
알려드리지 못해요."로 시작하는 안내가 뜬다. 사용자가 **알림을 거부한** 브라우저에는 뜨지 않는다. 그건 사용자가 고른 것이다.

### 접근성

- 읽지 않은 알림은 점, 굵은 글씨, 화면 낭독기용 글자("읽지 않음")로 함께 알린다. 한국형 웹 콘텐츠 접근성 지침 2.2의 5.4.1(색에
  무관한 콘텐츠 인식)을 따랐다([비공식 사본](https://a11ykr.github.io/kwcag22/)).
- 종의 이름에는 보이는 숫자가 그대로 들어간다("알림, 새 알림 3"). 음성으로 조작하는 사람이 보이는 글자를 말해도 찾게 한다.
- 창을 Esc로 닫으면 초점이 종으로 돌아온다.

## 6. 상태 모델

새 스토어는 없다. 모두 React Query 캐시다. 응답 모양은 스펙에서 만든 타입
([`notification.dto.ts`](../src/entities/notification/model/notification.dto.ts))이 정본이다.

| 쿼리 키(`notificationKeys`)    | 담는 것                                  | 쓰는 곳                                 |
| ------------------------------ | ---------------------------------------- | --------------------------------------- |
| `['notifications', 'summary']` | 확인 안 한 수, 안 읽은 알림의 글·댓글 id | 종의 숫자, `useReadListedNotifications` |
| `['notifications', 'list']`    | 알림 목록(무한 스크롤). `staleTime` 0    | 펼침 창과 알림 화면이 함께              |

펼침 창과 알림 화면이 같은 캐시를 써서, 창을 열었다가 "전체 보기"로 가면 목록이 바로 보인다. `staleTime`이 0이라 열 때마다 뒤에서
새로 받는다. 숫자는 새 알림을 셌는데 목록에는 없는 상태를 막는다.

종의 미리 받기(`prefetchNotifications`)도 같은 키를 채우지만 유효 시간은 앱 기본값인 3분이다. 0으로 두면 창을 닫아 초점이 종으로
돌아올 때마다 다시 받는다. 미리 받고 1초 안에 열면 그 목록을 그대로 쓰고, 더 지나 열면 받아 둔 목록을 먼저 보여 주고 뒤에서 한 번 더
받는다. 1초는 React Query가 `useSuspenseInfiniteQuery`의 `staleTime`을 최소 1초로 올리기 때문이다(`@tanstack/react-query` 5.108.4의
`ensureSuspenseTimers`). 미리 받기가 실패하면 토스트 없이 그 기록을 지워, 열 때 새로 받는다.

## 7. 운영 파라미터

| 값    | 뜻                                                                                                         | 위치                                                                           |
| ----- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| 10건  | 목록 한 쪽                                                                                                 | `src/entities/notification/config/notification.const.ts:2`                     |
| 10건  | 펼침 창에 보이는 최근 알림                                                                                 | `src/widgets/notification/notification-bell/ui/NotificationBell.tsx:11`        |
| 400px | 펼침 창의 높이. 화면이 낮으면 줄어든다                                                                     | `src/widgets/notification/notification-bell/ui/NotificationBell.tsx:61`        |
| 3줄   | 목록을 기다릴 때의 스켈레톤                                                                                | `src/widgets/notification/notification-list/ui/NotificationListSkeleton.tsx:8` |
| 99    | 넘으면 "99+"                                                                                               | `src/widgets/notification/notification-bell/hooks/useNotificationBell.ts:10`   |
| 3분   | 이 시간 안에는 숫자를 다시 세지 않고, 목록을 다시 미리 받지 않음(새 알림이 오거나 읽음을 보낸 뒤에는 받음) | `src/shared/lib/react-query/config/queryClient.ts:93`(앱 전체 기본값)          |
| 90일  | 알림 보관 기간. 정리는 4일마다 돌아 실제로는 최대 약 94일                                                  | BE `NotificationService.kt`의 `RETENTION`                                      |
| 100건 | 요약에 실리는 안 읽은 알림                                                                                 | BE `NotificationService.kt`의 `MAX_UNREAD`                                     |

펼침 창의 수를 목록 한 쪽보다 크게 하려면 한 쪽도 같이 늘려야 한다. 창은 첫 쪽만 보여 준다.

## 8. 코드 지도와 자주 하는 수정

| 단계           | 파일                                                                                                                                                                            |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 조립           | `src/app/layouts/app-layout/AppLayout.tsx`의 `renderNotificationList`                                                                                                           |
| 종과 펼침 창   | `src/widgets/notification/notification-bell/ui/NotificationBell.tsx`                                                                                                            |
| 목록과 한 줄   | `src/widgets/notification/notification-list/ui/NotificationList.tsx`, `src/widgets/notification/notification-list/ui/NotificationItem.tsx`                                      |
| 알림 화면      | `src/pages/notification/NotificationPage.tsx`                                                                                                                                   |
| 확인·읽음      | `src/features/notification/read/hooks/useMarkNotificationsSeen.ts`, `src/features/notification/read/hooks/useReadListedNotifications.ts`                                        |
| 요청·캐시      | `src/entities/notification/api/notification.api.ts`, `src/entities/notification/api/notification.keys.ts`, `src/entities/notification/api/notification.queries.ts`              |
| 푸시가 왔을 때 | `src/app/hooks/useFcmForegroundMessage.ts`(앱이 앞에 있을 때), `src/app/hooks/useServiceWorkerMessage.ts`(뒤에 있을 때) → `notification.keys.ts`의 `handleNotificationReceived` |

| 이렇게 고치려면                 | 여기를                                                                                                                                                                                   |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 한 줄의 모양이나 문구           | `NotificationItem.tsx`, `texts.ts`의 `notification`. 운영자가 보낸 알림의 문구를 고르는 곳은 `moderation-notification.util.ts`                                                           |
| 알림 종류를 더하기(좋아요 등)   | BE가 `type`을 더한 뒤 `pnpm codegen:fetch`·`pnpm codegen`, 댓글 쪽은 `NotificationItem.tsx`의 `buildTitle`, 운영자가 보낸 것은 `moderation-notification.util.ts`. 누를 때 갈 곳도 정한다 |
| 숫자를 다시 세는 주기           | `notification.queries.ts`의 `useNotificationSummaryQuery`에 `staleTime`                                                                                                                  |
| e2e에서 알림이 있는 상황 만들기 | `e2e/mocks/notification.mock.ts`의 `mockInbox`. 아무것도 안 하면 `catch-all.ts`가 온 알림이 없는 요약을 준다                                                                             |

## 9. 검증 결과

2026-12-21, 가짜 응답으로 확인했다.

- `e2e/notification-inbox.spec.ts` — 열면 숫자만 사라지고 점은 남는다. 누르면 그 댓글로 가며 점이 사라진다. 글에 직접 들어가도 점이
  사라지고, 아직 목록에 없는 새 댓글의 알림은 "새 댓글 1개 보기"를 누른 뒤에야 읽음이 된다. 키보드로 열고 닫으면 초점이 돌아온다.
  펼침 창은 0·3·10건 모두 열린 순간부터 목록이 나올 때까지 400px이고, 종에 마우스를 올리면 누르기 전에 목록을 한 번 받는다.
- `e2e/notification-inbox.mobile.spec.ts` — 종이 알림 화면으로 가고, 푸시 기능이 없는 브라우저에만 안내가 뜬다.
- `e2e/page-a11y.cases.ts` — 알림 화면과 펼침 창을 밝은·어두운 테마로 자동 검사해 위반이 없다.
- `NotificationList.test.tsx` — 운영자가 보낸 알림을 누르면 그 글이나 댓글로, 글을 알려 주지 않는 알림은 운영 원칙으로 간다. 새 탭으로 열어도
  읽음으로 바뀐다(2026-12-29).
- 확인 범위, 읽음 범위, 실패 뒤 되풀이 막기 등 여덟 군데를 일부러 깨서 단위 테스트가 실패하는 것을 확인했다.

## 10. 시행착오

- **읽음 요청이 받는 중인 목록을 취소하면 새 알림이 빠질 수 있었다.** 처음에는 낙관적 업데이트의 흔한 모양대로 `onMutate`에서 알림
  쿼리를 모두 취소했다. 글 상세에서 펼침 창을 연 채 새 알림이 오면 목록을 다시 받는데, 그때 화면의 댓글이 읽음을 보내면 받던 목록이
  취소되고 다시 받지 않는다. 요약만 취소하고, 읽음이 끝나면 목록도 다시 받게 바꿨다. 코드를 읽다 찾은 것으로 화면에서 재현하지는
  않았다.
- **보지 않은 알림이 확인으로 바뀌었다.** 알림 화면을 연 채 다른 탭을 보고 있을 때 알림이 오면 목록을 다시 받고, 맨 위 알림이
  바뀌었으니 확인을 보냈다. 탭이 보일 때만 보내게 고쳤다(`useMarkNotificationsSeen.test.tsx`가 회귀를 잡는다).
- **320px 폰에서 페이지가 가로로 움직였다.** 종이 하나 늘어 상단 바가 333px가 됐다. 360px보다 좁을 때만 아이콘 간격을 줄였다.
  `e2e/comment-action-row.mobile.spec.ts`의 가로 넘침 검사가 잡았다.
- **느린 회선에서 펼침 창이 길게 늘었다가 줄었다.** [#842](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/842)는 창 높이를
  내용에 맞추고 스켈레톤을 늘 다섯 줄 보여 줬다. Chrome Slow 4G와 같은 값(지연 562.5ms, 180,000B/s)과 가짜 응답(서버 지연 300ms)으로 로컬 dev
  서버에서 재니 알림이 3건일 때 창이 339 → 543 → 353px로 바뀌었다. 높이를 고정한 뒤 같은 조건에서 0·3·10건 모두 처음부터
  끝까지 400px이었다. 비교한 안은 아래와 같다(2026-12-21 사용자 결정).
  - 알림 수만큼 스켈레톤을 그리기 — 목록을 받기 전에는 수를 알 수 없다. 종의 숫자는 확인하지 않은 알림만 센다.
  - 스켈레톤을 빼기 — 창이 내용에 맞춰 바뀌는 한, 빈 칸에서 목록으로 넘어갈 때 여전히 크기가 바뀐다.
  - 목록을 받은 뒤 창을 열기 — Slow 4G에서 누른 뒤 약 0.6초 동안 아무 반응이 없다.
  - 높이 고정(채택) — 알림함 부품을 파는 [Knock](https://github.com/knocklabs/javascript)(`NotificationFeedPopover`)은 400px,
    [Novu](https://github.com/novuhq/novu)(`PopoverContent`)는 600px로 고정하고 누르면 바로 연다. 대신 한 번에 보이는 알림이
    5~6줄에서 3~4줄로 줄었다. 읽은 파일의 링크는
    [계획 문서](./plans/2026-12-21-notification-popover-height.md)에 있다.

## 11. 남은 것

- 좋아요 같은 다른 알림, 알림 끄기 설정, "모두 읽음" 버튼은 없다. 글을 보면 그 글의 점이 함께 사라져 쌓일 일이 적다고 보고 이번에는
  넣지 않았다(2026-12-21 사용자 결정).
- **알림이 0건인 것을 보고 창을 닫은 사이 첫 알림이 오면, 다시 열 때 "아직 알림이 없어요."가 잠깐 보일 수 있다.** 받아 둔 목록을 먼저
  보여 주고 뒤에서 새로 받기 때문이다. 푸시가 오면 종에 마우스를 올릴 때 새로 받기 시작해, 가짜 응답이 0.3초면 보이지 않았고
  1.5초면 약 1.2초 보였다(2026-12-21, 마우스를 올리고 약 0.3초 뒤 누름). 로딩 표시로 바꾸면 정말 0건인 사람이 창을 다시 열 때마다
  안내가 늦게 떠서 고치지 않기로 했다(2026-12-21 사용자 결정).

## 12. 용어 사전

- **확인(seen)** — 알림함을 열어 그 알림이 목록에 보였다는 뜻. 종의 숫자가 센다
- **읽음(read)** — 알림이 가리키는 댓글을 봤다는 뜻. 줄의 점이 따른다
- **요약(summary)** — 목록 없이 숫자와 안 읽은 알림의 id만 주는 응답. 종이 모든 화면에서 부르므로 가볍다
- **`InboxNotification`** — 알림 한 건의 타입. 브라우저의 전역 타입 `Notification`(시스템 알림)과 헷갈리지 않게 이름을 나눴다

## 13. 관련 문서

- [FCM-PUSH-NOTIFICATION.md](./FCM-PUSH-NOTIFICATION.md) — 푸시가 오는 길
- [COMMENT.md](./COMMENT.md) — 댓글로 스크롤하는 방식, "새 댓글 N개 보기"
- [BACK-NAVIGATION.md](./BACK-NAVIGATION.md) — 펼침 창과 뒤로가기
- [docs/plans/2026-12-21-notification-inbox.md](./plans/2026-12-21-notification-inbox.md) — 계획과 비교한 안
- [docs/plans/2026-12-21-notification-popover-height.md](./plans/2026-12-21-notification-popover-height.md) — 펼침 창 높이와 미리 받기의 계획
