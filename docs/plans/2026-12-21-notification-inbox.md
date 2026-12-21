# 서버에 저장하는 알림함

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #842 · 2026-12-21 대조 · 이탈 1 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현". Phase 1은 BE #328, Phase 2는 #839

- 이탈(사용자 승인): 숫자를 앱을 열 때와 3분이 지나 돌아왔을 때만 세기로 했는데, 3분이 지났으면 글 상세를 열 때와 피드·북마크를 오갈 때도 센다. 글 상세는 안 읽은 알림을 알아야 읽음으로 바꿀 수 있고, 피드와 북마크는 공용 틀이 달라 종이 새로 그려지기 때문이다
- 계획에 없던 변경(승인됨): 알림 줄을 ⌘·Ctrl 클릭하면 새 탭으로 열고, 사진만 있는 댓글은 사진 수를 보이고, "전체 보기" 위에 구분선을 둠
- 계획에 없던 변경(승인됨): 360px보다 좁은 폰에서 상단 아이콘 간격을 줄임. 종이 늘어 320px에서 페이지가 가로로 넘쳤다
- 계획에 없던 변경(필수): 탭이 뒤에 있는 동안 온 알림은 확인으로 바꾸지 않음. 보지 않은 알림이 숫자에서 사라졌다
- 계획에 없던 변경(필수): 같은 레이어 위젯끼리 import할 수 없어 종과 목록을 `AppLayout`에서 조립함
- 계획에 없던 변경(필수): 안내를 띄우는 데 필요한 푸시 지원 판정 함수와, 실패한 알림 목록을 떠날 때 지워 다시 열면 요청하게 하는 훅
- 계획에 없던 변경(보강): 문서 동기화(줄 번호, 온보딩·구조 문서의 알림함 행)와 기존 테스트의 사례 추가

<!-- plan-result:end -->

> 내 글의 댓글과 내 댓글의 답글 알림을 서버에 90일 동안 남기고, 상단 종에서 다시 본다. BE PR 하나, FE PR 둘.

## Context

지금 댓글 알림은 푸시로만 나간다. 토스트나 시스템 알림을 놓치면 무엇이 왔는지 다시 볼 곳이 없고, 네이버 앱처럼 푸시가 안 되는 브라우저에서는 처음부터 알 수 없다(`docs/FCM-PUSH-NOTIFICATION.md` §11.3). 서버에도 알림 기록이 없다.

알림을 서버에 저장하고 어느 기기에서든 같은 목록을 보여 준다. 푸시, 토스트, "새 댓글 N개 보기" 버튼은 그대로 둔다.

```mermaid
flowchart LR
  C["댓글·답글 등록"] --> T["같은 트랜잭션에서<br/>댓글과 알림을 함께 저장"]
  T --> P["커밋 뒤 푸시(지금과 같음)"]
  P --> R["화면이 알림을 받음"] --> S["숫자를 새로 셈"]
  O["앱을 열거나 돌아옴"] --> S
  S --> B["종 위의 빨간 숫자"]
  B -->|"데스크톱"| D["종 아래 펼침 창, 최근 10건"]
  B -->|"모바일"| M["알림 화면"]
  D -->|"전체 보기"| M
```

알림 하나는 상태가 둘이다. 숫자는 **확인**(알림함을 열었나), 줄의 점은 **읽음**(그 댓글을 봤나)을 따른다.

```mermaid
stateDiagram-v2
  state "새 알림: 숫자에 셈, 점 있음" as N
  state "확인함: 숫자에 안 셈, 점 있음" as S
  state "읽음: 숫자에 안 셈, 점 없음" as R
  [*] --> N
  N --> S: 알림함을 엶
  N --> R: 그 댓글을 봄
  S --> R: 알림을 누르거나 그 댓글을 봄
  R --> [*]: 90일 뒤 삭제
```

운영 규모는 작다(읽기 전용 조회, 2026-12-21). 알림이 될 댓글은 모두 74건, 최근 90일은 20건이고, 한 글에 하루 최대 39건이 달렸다.

## 대화와 달라진 점

- 삭제된 댓글: 대화에서 정하지 않았던 것. 쓴 사람이 지운 댓글의 알림은 알림함에서 없앤다. 답(질문 12-21 "달라진 점: 삭제"): 없앤다.
- 숫자를 새로 세는 때: 푸시가 안 되는 곳에서는 앱을 열 때와, 센 지 3분이 지나 화면으로 돌아왔을 때만 센다. 답(질문 12-21 "달라진 점: 숫자"): 열 때와 돌아올 때.
- 펼침 창의 개수: 최근 10건. 답(질문 12-21 "달라진 점: 개수"): 최근 10건.

세 가지를 한 번 더 확인했다. 답(질문 12-21 "달라진 점"): 그대로 확정.

## 판단이 필요했던 항목

### 사용자가 정한 것 (모두 12-21 질문 카드와 답)

| 항목 | 결정 | 근거·기각한 대안 |
|---|---|---|
| 위치 | 상단 종. 데스크톱은 펼침 창과 "전체 보기", 모바일은 알림 화면 | 모바일은 펼침 창이 화면을 거의 덮는다. 데스크톱은 보던 글을 떠나지 않는다 |
| 한 줄 | 누가, 무슨 말, 어느 글, 언제 | "새 댓글이 달렸어요"만 있으면 눌러 봐야 안다 |
| 빨간 표시 | 숫자. 알림함을 열면 사라지고, 줄의 점은 읽을 때까지 남는다 | [Knock](https://docs.knock.app/integrations/in-app/knock)도 배지는 확인 안 한 수를 기본으로 센다 |
| 보관 | 90일 | [GitHub](https://docs.github.com/en/subscriptions-and-notifications/concepts/about-notifications)는 저장하지 않은 알림을 3개월 둔다 |
| 이미 쌓인 댓글 | 최근 90일 20건을 읽은 상태로 넣는다 | 넣지 않으면 배포 직후 비어 있다 |
| 읽음 | 알림을 누르지 않아도 그 글의 댓글을 봤으면 읽음 | 눌러야만 읽음이면 푸시로 본 댓글을 또 눌러야 한다 |
| 푸시가 안 되는 브라우저 | 알림 화면 위에 안내 한 줄 | 안 두면 고장으로 여길 수 있다 |
| "모두 읽음" 버튼 | 이번에는 넣지 않는다 | 글을 보면 그 글의 점이 함께 사라져 쌓일 일이 적다 |

### Claude가 정한 것

| 항목 | 결정 | 근거·기각한 대안 |
|---|---|---|
| 저장 방식 | 새 표 `notifications`. 받는 사람마다 한 행 | 댓글에서 계산하고 마지막 확인 시각만 두는 안은 표가 없어도 되지만, 줄마다 읽음을 둘 수 없다 |
| 저장하는 때 | 댓글 등록과 같은 트랜잭션 | 커밋 뒤 푸시와 함께 저장하면 그 뒷일이 실패할 때 알림도 사라진다. 대신 알림 저장이 실패하면 댓글 등록도 실패한다 |
| 저장하는 것 | 받는 사람, 종류, 글·댓글 id, 시각만. 이름·본문·제목은 볼 때 읽는다 | 복사해 두면 수정, 삭제, 비공개, 탈퇴 뒤에도 옛 내용이 보인다 |
| 읽음으로 바꾸는 범위 | 화면의 댓글 목록에 실제로 있는 댓글만 | 글 단위로 바꾸면 "새 댓글 1개 보기"가 떠 있는, 아직 못 본 댓글도 읽음이 된다 |
| 숫자가 세는 것 | 목록에 나올 수 있는 알림만. 99를 넘으면 "99+" | 비공개로 바뀐 글의 알림까지 세면 열어도 사라지지 않는 숫자가 생긴다 |
| 패키지 방향(BE) | `comment`가 새 `notification`을 직접 부른다. 댓글 내용은 `notification`이 정한 `NotificationCommentPort`를 `comment`가 구현해 준다 | `BE-ARCHITECTURE.md` §3의 규칙. 서로 직접 부르면 순환이라 테스트가 막는다 |
| `NotificationFinder`(BE) | 볼 수 있는 알림으로 한 쪽을 채운다 | `MyCommentFinder`와 흐름은 같지만 읽는 표와 채우는 값이 다르다. 그 모양을 본뜬다 |
| 90일 삭제(BE) | 이미 4일마다 도는 `account-purge`에 얹는다 | 새 일정을 만들지 않아도 된다. 실제로는 최대 약 94일 남는다 |
| 펼침 창 부품 `Popover`(FE) | `packages/ui`에 새로 만들고 **새 의존성 `@radix-ui/react-popover` 1.4.0**을 쓴다 | `DropdownMenu`는 메뉴용이라 화면 읽기 프로그램이 목록을 메뉴 항목으로 읽는다. `Dialog`는 화면을 덮는다. 1.4.1은 이미 설치된 Radix 공통 부품과 버전이 달라 두 벌이 들어온다 |
| 한 줄 부품 `NotificationItem`(FE) | 펼침 창과 알림 화면이 함께 쓴다 | `MyCommentCard`는 내가 쓴 댓글용이라 쓴 사람과 읽음 표시가 없다 |
| 새 훅(FE) | `useNotificationList`(목록), `useMarkNotificationsSeen`(확인), `useReadListedNotifications`(읽음) | `useMyCommentList`는 댓글 전용이다. `useNewCommentNotice`는 이 탭의 메모리만 다뤄 서버 기록을 바꾸는 일을 섞지 않는다 |
| 점의 접근성 | 점, 굵은 글씨, 화면 읽기용 "읽지 않음"을 함께 쓴다 | [KWCAG 2.2](https://a11ykr.github.io/kwcag22/)(비공식 사본) 5.4.1 색에 무관한 콘텐츠 인식 |
| 푸시 발송 중 DB 연결 | 이번에 하지 않는다 | `BE-ARCHITECTURE.md` §9가 알림함 때 다시 정하기로 한 것. 알림 저장은 `FcmService`를 거치지 않아 달라지는 것이 없고, 최근 30일 연결 부족도 0건이다. 그 행의 다시 볼 때를 "연결 부족 로그가 생기면"으로 고친다 |

### 위험과 한계

- **DB 변경이 있다**: BE를 병합하면 배포가 멈추고 사용자가 `production-db`를 승인해야 이어진다. 새 표라 지금 도는 코드에는 영향이 없다.
- **배포 사이의 빈틈**: SQL을 실행하고 새 코드가 나가기까지 몇 분 동안 달린 댓글은 알림함에 들어가지 않는다. 푸시는 온다.
- **숫자가 늦을 수 있다**: 푸시가 안 되는 곳에서 화면을 계속 켜 두면 숫자가 바뀌지 않는다.
- **안내가 뜨는 곳**: 푸시를 지원하지 않는 브라우저에서만 뜬다. 사용자가 알림을 거부한 브라우저에는 뜨지 않는다.

## 세부 계획

### Phase 1 — BE PR (`link-sphere_BE_NEW`, 새 워크트리)

실패하는 테스트를 먼저 쓴다. 새 패키지는 `domain/notification`이다.

| 위치 | 변경 내용 |
|---|---|
| `db/migration/V5__create_notifications.sql` (신규) | 표 `public.notifications`: `id`, `recipient_id`(회원 FK), `type`(`COMMENT`·`REPLY`), `post_id`, `comment_id`, `created_at`, `seen_at`, `read_at`. 받는 사람과 댓글 쌍은 하나뿐. 목록용 인덱스, RLS, 설명 |
| `V6__link_notifications_to_comments.sql` (신규) | 댓글 FK(`ON DELETE CASCADE`). 회원 표와 댓글 표를 한 번에 잠그지 않도록 파일을 나눈다 |
| `V7__fill_recent_notifications.sql` (신규) | 최근 90일 댓글을 읽은 상태로 채운다. 자기 글·자기 댓글, 삭제된 댓글, 탈퇴한 회원은 뺀다 |
| `notification/NotificationController.kt`, `NotificationDTO.kt` (신규) | 아래 API 4개 |
| `notification/NotificationService.kt`, `NotificationFinder.kt`, `NotificationRepository.kt`, `TableNotification.kt`, `NotificationCommentPort.kt` (신규) | 저장, 목록, 개수, 확인, 읽음, 90일 삭제. 글 제목은 `PostLookupService.findVisibleTitles`, 이름과 사진은 `MemberService.findProfiles`로 읽는다 |
| `notification/NotificationMemberEventListener.kt` (신규) | 탈퇴가 끝나면 그 회원이 받은 알림을 지운다 |
| `comment/CommentService.kt` | `createComment`·`createReply`에서 알림을 저장한다. 답글이 있어 자리만 남는 삭제는 `deleteComment`에서 알림을 지운다 |
| `comment/NotificationCommentAdapter.kt` (신규) | 댓글 id로 본문과 작성자를 돌려준다 |
| `auth/AccountPurgeJobHandler.kt` | 90일 지난 알림 삭제를 함께 부른다 |
| `docs/BE-ARCHITECTURE.md`, `DATA-PROTECTION.md`, `ACCOUNT-DELETION.md`, `PAGINATION.md`, `README.md`, `CHANGELOG.md` | 패키지 그림, §9 행, 저장하는 것과 보관 기간, 탈퇴 때 삭제, 새 목록, `Added`와 `Migration` |

| API | 하는 일 |
|---|---|
| `GET /notifications?cursor&size` | 최신순 목록. 종류, 쓴 사람, 본문, 글 제목, 시각, 읽음 |
| `GET /notifications/summary` | 확인 안 한 수와, 안 읽은 알림의 글·댓글 id(최근 100건) |
| `POST /notifications/seen` | 화면에 보인 가장 최근 알림까지 확인함으로 바꾼다. 그 뒤에 온 것은 건드리지 않는다 |
| `POST /notifications/read` | 넘긴 알림을 읽음으로 바꾼다. 남의 알림 id는 무시한다 |

### Phase 2 — FE PR 1: `Popover` 부품

BE와 상관없이 먼저 병합할 수 있다. 앱 화면은 바뀌지 않는다.

| 위치 | 변경 내용 |
|---|---|
| `packages/ui/src/atoms/popover.tsx`·`.stories.tsx`·`.mdx`·`.test.tsx` (신규) | 여는 버튼과 내용. 바깥 누르기와 Esc로 닫히고, 닫히면 초점이 버튼으로 돌아온다. 모양은 `dropdown-menu`와 같은 토큰을 쓴다 |
| `packages/ui/package.json`, `package.json`, `pnpm-lock.yaml`, `.changeset/*.md` | 의존성 추가, changeset `minor`. npm 게시는 이 계획에 넣지 않는다 |
| `docs/DESIGN-SYSTEM-PRINCIPLES.md` §5, `packages/ui/src/ApiContract.test.tsx`(필요하면) | 분류표와 계약 표 |

### Phase 3 — FE PR 2: 알림함

BE가 운영에 배포된 뒤 `pnpm codegen:fetch`와 `pnpm codegen`으로 시작한다.

| 위치 | 변경 내용 |
|---|---|
| `src/entities/notification/` (신규) | `api`·`keys`·`queries`와 타입. 확인과 읽음은 화면에 먼저 반영하고, 실패하면 토스트 없이 다시 받는다 |
| `src/features/notification/read/hooks/` (신규) | `useMarkNotificationsSeen`, `useReadListedNotifications` |
| `src/widgets/notification/notification-list/` (신규) | `useNotificationList`, `NotificationItem`, 목록, 스켈레톤, 빈 상태, 오류 상태. 줄을 누르면 `useOpenNotifiedComment`로 그 댓글까지 간다 |
| `src/widgets/notification/notification-bell/` (신규) | 종과 숫자. `useIsMobile`로 펼침 창과 알림 화면 이동을 고른다 |
| `src/pages/notification/NotificationPage.tsx` (신규) | 제목 "알림", 푸시 미지원 안내, 전체 목록(무한 스크롤) |
| `src/widgets/layout/navbar/ui/Navbar.tsx` | 테마 버튼과 계정 메뉴 사이에 종. 로그인했을 때만 |
| `route-paths.ts`, `AppRoutes.tsx`, `infra/cloudfront-functions/spa-fallback.js`와 케이스 | `/notifications` 경로. CloudFront 쪽을 빠뜨리면 새로고침 때 404 상태로 나간다 |
| `src/widgets/comment/comment-list/ui/CommentList.tsx` | 목록에 보인 댓글의 알림을 읽음으로. 안 읽은 알림이 있을 때만 요청한다 |
| `src/app/hooks/useFcmForegroundMessage.ts`, `useServiceWorkerMessage.ts` | 알림이 오면 숫자와 목록을 새로 받는다 |
| `src/shared/config/texts.ts`, `src/mocks/`, `e2e/mocks/` | 문구와 가짜 응답. 상단 종이 모든 로그인 화면에서 요청하므로 기본 응답을 둔다 |
| `e2e/notification-inbox.spec.ts`·`.mobile.spec.ts` (신규) | 아래 검증 방법의 흐름 |
| `docs/NOTIFICATION-INBOX.md` (신규), `FCM-PUSH-NOTIFICATION.md` §11.3, `COMMENT.md`, `BACK-NAVIGATION.md`, `CHANGELOG.md` | 기능 문서, 안내를 정한 결과, 읽음 처리, 펼침 창 행(뒤로가기를 따로 받지 않음), `Added` |
| `docs/plans/2026-12-21-notification-inbox.md` (신규, BE에도 같은 사본) | 이 계획과 `pnpm docs:index` |

병합은 PR마다 따로 승인받는다. 순서는 BE 병합 → 사용자의 DB 승인 → BE 배포 확인 → FE PR 2 병합이다. FE PR 1은 FE PR 2보다 먼저면 된다.

## 영향 범위

- **사용자**: 로그인하면 상단에 종이 생긴다. 푸시, 토스트, 새 댓글 버튼은 그대로다.
- **댓글 등록·삭제**: 같은 트랜잭션에 쓰기가 하나 늘어난다. 같은 댓글을 다시 보내도 알림은 하나다.
- **요청 수**: 로그인한 사람이 앱을 열 때 숫자 조회가 한 번 늘어난다.
- **개인정보**: 누가 어느 댓글의 알림을 받았고 언제 읽었는지가 90일 남는다. 본문과 이름은 저장하지 않는다. DB 백업에는 포함된다.
- **되돌리기**: FE부터 되돌리고 BE를 되돌린다. 표는 남겨 둬도 된다.
- **바꾸면 안 되는 것**: 댓글마다 시스템 알림 하나, 푸시에 이름과 본문을 넣지 않는 것, 알림을 누르면 새 댓글까지 가는 것, 댓글 등록의 중복 방지.

## 검증 방법

1. **BE 테스트**: 댓글과 답글에 알림이 하나씩 생긴다 / 내 글에 내가 쓰면 안 생긴다 / 같은 요청을 다시 보내도 하나다 / 댓글 등록이 실패하면 알림도 없다 / 댓글 삭제(답글 있음·없음), 글 삭제, 비공개 전환, 탈퇴 뒤에 보이지 않는다 / 남의 알림은 읽거나 바꿀 수 없다 / 확인 요청 뒤에 온 알림은 숫자에 남는다 / 90일 지난 것만 지운다.
2. **마이그레이션**: 테스트 컨테이너에서 V5~V7을 실행해 채운 행과 빠진 행을 본다. 배포 뒤 운영에서 읽기 전용으로 행 수를 확인한다.
3. **FE 테스트와 e2e**: 숫자가 보이고, 열면 사라지고, 점은 남고, 누르면 그 댓글로 가며 점이 사라진다 / 글을 직접 열어도 점이 사라진다 / 아직 화면에 없는 새 댓글은 읽음이 되지 않는다 / 모바일은 알림 화면으로 간다 / 푸시 미지원 안내는 지원하지 않는 브라우저에서만 보인다.
4. **새 테스트 확인**: 저장, 확인 범위, 읽음 범위를 한 번씩 일부러 깨서 테스트가 실패하는지 본다.
5. **키보드와 화면 읽기**: 종을 열고, 줄을 옮겨 다니고, Esc로 닫으면 초점이 종으로 돌아온다. 접근성 자동 검사에 알림 화면을 더한다.
6. **화면**: 데스크톱·모바일, 밝은·어두운 화면을 녹화해 FE PR 2의 병합 승인 전에 보여 준다.
7. **전체 검사**: BE는 `./gradlew check`, FE는 `pnpm type-check`·`test`·`check`·`check:docs`·`build`·`build:example`과 관련 e2e. PR마다 `plan-verifier`로 대조한다.
8. **운영**: 배포 성공과 새 코드 반영을 확인하고, 사용자가 다른 계정으로 댓글 하나를 달아 숫자, 펼침 창, 이동을 본다.

**완료 조건**: 다른 계정이 내 글에 댓글을 달면 토스트를 놓쳐도 종에 숫자가 뜨고, 다른 기기에서도 같은 알림이 보이며, 누르면 그 댓글로 간다.

## 남은 것

- 좋아요 같은 다른 알림, 알림 끄기 설정, "모두 읽음" 버튼은 넣지 않는다.
- `@baechan/ui`의 npm 게시는 다음 게시 때 함께 낼지 그때 묻는다.
