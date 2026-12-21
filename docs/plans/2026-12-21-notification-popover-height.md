# 알림 펼침 창 높이 고정과 종 미리 받기

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #856 · 2026-12-21 대조 · 이탈 0 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 계획에 없던 변경(보강): 문서 동기화 — `docs/NOTIFICATION-INBOX.md`의 운영 파라미터 표에 스켈레톤 줄 수와 미리 받기 유효 시간을 더하고, 관련 문서에 이 계획을 이음
- 계획에 없던 변경(승인됨): 0건을 본 뒤 창을 닫은 사이 첫 알림이 오면 "없어요"가 잠깐 보일 수 있는 동작을 고치지 않고 문서에 남김
- 대조 뒤 고침: 문서의 창이 줄어드는 조건, 3분의 예외, 측정 조건을 실제와 맞춤

<!-- plan-result:end -->

> 펼침 창을 400px로 고정해 크기가 흔들리지 않게 하고, 종에 마우스를 올리면 목록을 미리 받는다. FE PR 하나, API 변경 없음.

## Context

느린 회선에서 종을 누르면 펼침 창이 길게 늘었다가 줄어든다. 스켈레톤이 알림 수와 상관없이 5줄이라서다. 받기 전에는 알림 수를 알 수 없어 줄 수를 맞출 수도 없다.

2026-12-21에 로컬 dev 서버, 가짜 응답, Chrome Slow 4G와 같은 값(지연 562.5ms, 180,000B/s)으로 쟀다.

| 위치 | 알림 수 | 빈 칸 | 스켈레톤 | 실제 목록 |
|---|---|---|---|---|
| 펼침 창 | 3건 | 339px | 543px | 353px |
| 펼침 창 | 0건 | 339px | 543px | 183px |
| 펼침 창 | 10건 | 339px | 543px | 579px |
| 알림 화면 | 3건 | 283px | 487px | 297px |

```mermaid
flowchart LR
  H["종에 마우스를 올리거나 초점이 감"] --> P["목록 첫 쪽을 미리 받음<br/>GET /notifications"]
  P --> C["누름: 400px 창이 바로 열림"]
  C --> Q{"목록이 와 있나"}
  Q -->|"예"| L["목록"]
  Q -->|"아니오"| S["0.5초 뒤 스켈레톤 3줄"] --> L
```

## 대화와 달라진 점

- 알림 화면의 스켈레톤: 같은 부품을 써서 함께 3줄이 된다. 답(질문 12-21 "달라진 점: 화면"): 함께 3줄로.
- 0건과 오류일 때 안내 글 위치: 창을 고정하면 아래가 비어 새로 정했다. 답(질문 12-21 "달라진 점: 안내"): 가운데.

## 판단이 필요했던 항목

### 사용자가 정한 것 (12-21 대화)

| 항목 | 결정 | 근거·기각한 대안 |
|---|---|---|
| 펼침 창 높이 | 400px 고정 | [Knock](https://github.com/knocklabs/javascript/blob/main/packages/react/src/modules/feed/components/NotificationFeedPopover/styles.css)은 400px, [Novu](https://github.com/novuhq/novu/blob/next/packages/js/src/ui/components/primitives/Popover/PopoverContent.tsx)는 600px로 고정한다. 받은 뒤 여는 안은 Slow 4G에서 약 0.6초 동안 반응이 없어 기각했다 |
| 로딩 표시 | 스켈레톤을 남기고 3줄로 줄임. 0.5초 지연 유지 | 스피너 안과 둘 다 빼는 안은 높이를 고정하면 필요 없다 |
| 종 미리 받기 | 넣는다 | 기다리는 시간 자체가 줄어든다 |
| "전체 보기" 미리 받기 | 넣지 않는다 | 목록은 이미 캐시에 있고, 남은 화면 코드는 645바이트(운영에서 1회 측정 53ms)다 |

### Claude가 정한 것

| 항목 | 결정 | 근거·기각한 대안 |
|---|---|---|
| 새 함수 `prefetchNotifications` | `prefetchInfiniteQueryQuietly`(`src/shared/lib/react-query/prefetch-quietly.ts`)에 알림 목록 옵션을 넘긴다 | `prefetchBookmarkFolderPosts`를 본떴다. 그 함수는 북마크 전용이다. 실패해도 토스트가 없고, 열 때 새로 요청한다 |
| 새 옵션 묶음 `notificationsInfiniteOptions` | 키, 요청 함수, 쪽 계산을 화면과 미리 받기가 함께 쓴다 | `bookmarkFolderPostsInfiniteOptions`와 같은 방식. 따로 적으면 같은 키에 다른 쪽 계산이 섞일 수 있다 |
| 미리 받기의 유효 시간 | 앱 기본값 3분. 화면 쪽은 지금처럼 `staleTime: 0` | 0으로 하면 창을 닫고 초점이 종으로 돌아올 때마다 다시 요청한다 |
| 미리 받기 시점 | 지연 없이 바로 | 북마크 버튼과 같다. 종은 하나뿐이고 3분에 한 번이라 요청이 쌓이지 않는다 |
| 좁은 화면의 종 | 링크에도 같은 처리를 붙인다 | 좁힌 데스크톱 창에서도 효과가 있다. 터치에서는 효과가 작다 |

### 위험과 한계

- 알림이 많으면 한 번에 보이는 줄이 약 5~6줄에서 3~4줄로 준다.
- 마우스를 올리고 1초가 넘어 열면 최신 확인을 위해 목록을 한 번 더 받는다.
- 종을 지나가기만 해도 3분에 최대 한 번 요청이 나간다.
- 알림 화면은 높이를 고정하지 않아 0~2건이면 스켈레톤보다 조금 줄어든다. 아래에 밀리는 내용은 없다.

## 세부 계획

구현은 새 워크트리에서 한다. 높이 e2e를 먼저 써서 고치기 전의 실패를 남긴다.

| 위치 | 변경 내용 |
|---|---|
| `src/widgets/notification/notification-bell/ui/NotificationBell.tsx` | `PopoverContent`에 `h-100`. 목록 칸은 `max-h-120`을 빼고 `flex flex-1 flex-col`로 남는 높이를 채운다. 종 버튼과 링크에 `onMouseEnter`·`onFocus` |
| `src/widgets/notification/notification-bell/hooks/useNotificationBell.ts` | `handlePrefetch` 추가 |
| `src/entities/notification/api/notification.queries.ts` | `notificationsInfiniteOptions`, `prefetchNotifications` 추가. `useSuspenseNotificationsInfiniteQuery`가 같은 옵션을 쓴다 |
| `src/widgets/notification/notification-list/ui/NotificationList.tsx` | 이유가 없어진 `min-h-60` 칸을 뺀다. 빈 상태와 오류 상태를 `flex grow flex-col justify-center`로 감싼다. 알림 화면은 부모가 flex가 아니라 위치가 그대로다 |
| `src/widgets/notification/notification-list/ui/NotificationListSkeleton.tsx` | 기본 3줄. 위아래 여백 4px을 빼 실제 알림 한 줄(84px)과 맞춘다 |
| `src/entities/notification/api/notification.queries.test.ts` (신규) | 3분 안 재요청 없음, 실패해도 토스트 없이 지워짐 |
| `NotificationBell.test.tsx`, `NotificationList.test.tsx` | 아래 검증 방법의 단위 테스트 추가. 기존 단언은 바꾸지 않는다 |
| `e2e/notification-inbox.spec.ts` | 높이 고정과 미리 받기 흐름 추가 |
| `docs/NOTIFICATION-INBOX.md` | §5 펼침 창, §6 미리 받기, §7 400px과 줄 번호, §9 검증, §10 높이가 흔들린 경위와 비교한 안(#842 참조) |
| `CHANGELOG.md` | `[Unreleased]`의 `Changed` |
| `docs/plans/2026-12-21-notification-popover-height.md` (신규) | 이 계획 사본. `pnpm docs:index`로 `docs/PLANS-INDEX.md` 갱신 |

## 영향 범위

- **사용자**: 펼침 창이 항상 같은 크기로 열린다. 높이가 모자란 화면에서는 `Popover`의 기존 상한(`max-h`)에 맞춰 줄어든다.
- **공유 코드**: `NotificationList`는 펼침 창과 알림 화면 두 곳에서 쓴다. `packages/ui`는 고치지 않아 changeset이 필요 없다.
- **바꾸면 안 되는 것**: 미리 받기만으로 종의 숫자가 지워지지 않는 것(확인 요청은 목록이 보일 때만), 열 때마다 최신 목록을 다시 받는 것, 키보드로 닫으면 초점이 종으로 돌아오는 것.
- **되돌리기**: FE PR 하나만 되돌리면 된다.

## 검증 방법

1. **e2e 높이**: 응답을 붙잡아 둔 채 빈 칸, 스켈레톤, 목록에서 창 높이가 모두 400px인지 0·3·10건으로 본다. 고치기 전 코드에서 실패하는 출력을 남긴다. 낮은 창(높이 360px)에서 창이 화면 안에 있고 "전체 보기"가 보이는지도 본다.
2. **e2e 미리 받기**: 종에 마우스를 올리면 누르기 전에 `GET /notifications`가 한 번 나가고, `POST /notifications/seen`은 나가지 않으며 숫자가 남는다. 이어서 바로 누르면 목록이 보인다.
3. **단위 테스트**: 마우스와 초점, 좁은 화면 링크에서 미리 받는다 / 다시 올려도 3분 안에는 요청하지 않는다 / 실패하면 토스트 없이 열 때 다시 요청한다 / 스켈레톤은 3줄이다.
4. **새 테스트 확인**: 높이 고정, 미리 받기 연결, 유효 시간을 한 번씩 일부러 깨서 실패하는지 본다.
5. **Slow 4G 재측정**: 위 표와 같은 조건으로 다시 재고 전후를 비교한다.
6. **화면**: 0·3·10건과 오류, 밝은·어두운 테마를 녹화해 병합 승인 전에 보여 준다.
7. **전체 검사**: `pnpm type-check`, `pnpm test`, `pnpm check`, `pnpm check:deps`, `pnpm check:docs`, `pnpm build`, 알림 e2e와 접근성 e2e. 서로 의존하지 않는 것은 동시에 돌린다.
8. **PR**: `plan-verifier`로 대조하고 `pnpm check:pr-body`를 통과시킨 뒤 연다. 병합은 따로 승인받고, 병합 뒤 배포 성공을 확인한다.

**완료 조건**: Slow 4G에서 알림이 0·3·10건일 때 펼침 창이 열린 순간부터 목록이 보일 때까지 400px로 유지되고, 종에 마우스를 올리면 누르기 전에 목록 요청이 시작된다.
