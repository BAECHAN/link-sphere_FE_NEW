# 알림을 누르면 언제나 새 댓글이 보이게 하기

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #833 · 2026-12-21 대조 · 이탈 0 · 미구현 1 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현". 배포와 사용자 기기 확인 전에 대조했다

- 미구현 → 보완함: `docs/FE-ARCHITECTURE.md`. 옮긴 파일을 가리키는 경로는 원래 없었고, 폴더 트리의 `app/hooks/` 설명에 새 훅 세 개를 더했다
- 계획에 없던 변경(보강): 테스트 — 글 정보가 없는 알림이면 앞으로 가져오기만 하는지, 화면이 사라지면 메시지를 더 듣지 않는지, 뒤로가기 한 번에 피드로 가는지(e2e)
- 계획에 없던 변경(보강): 워커의 알림 표시 주석을 BE가 `data`로만 보내는 지금에 맞춤
- 계획에 없던 변경(보강): 문서 동기화 — 알림 문서 §6 `data` 표와 마지막 검토 줄, `docs/BACK-NAVIGATION.md`·`docs/COMMENT.md`의 줄 번호, 계획 색인의 개수

<!-- plan-result:end -->

> 시스템 알림을 누르거나 토스트의 "보러가기"를 누르면, 앱이 그 글의 댓글을 새로 받고 그 댓글로 이동한다. FE PR 하나.

## Context

알림 두 개 문제(#825, BE #318)를 운영에서 확인하다 사용자가 두 가지를 발견했다. 둘 다 전부터 있던 문제다.

1. 앱이 뒤에 있을 때 시스템 알림을 누르면 앱만 앞으로 오고 댓글로 가지 않는다(삼성 인터넷).
2. "보러가기"로 이동해도 새 댓글이 없다. 새로고침해야 보인다.

```mermaid
flowchart LR
  subgraph 지금
    N1[시스템 알림 누름] --> W1["서비스 워커가 화면을 직접 이동시킴"]
    W1 -->|"워커가 맡지 않은 화면"| X1["거절됨<br/>앱만 앞으로 옴"]
    W1 -->|"같은 글이 열려 있음"| X2["주소만 바뀜<br/>예전 댓글"]
    T1["보러가기 누름"] --> X3["이동만 함<br/>3분 안이면 예전 댓글"]
  end
  subgraph 고친 뒤
    N2[시스템 알림 누름] --> W2["서비스 워커가 앱에<br/>이 댓글로 가라고 전달"] --> O
    T2["보러가기 누름"] --> O["앱: 댓글을 새로 받고 이동"] --> S["댓글이 도착하면<br/>스크롤하고 강조"]
  end
```

### 재현

실제 Chrome에 운영과 같은 워커를 올리고 워커 안에서 `notificationclick`을 일으켰다(2026-12-21, localhost).

| 열려 있던 화면 | 결과 |
|---|---|
| 워커가 설치되기 전에 열린 화면 | `navigate` 거절(`This service worker is not the client's active service worker`), 주소 그대로 |
| 워커가 설치된 뒤 다시 연 화면 | 그 댓글 주소로 이동(페이지 전체를 새로 엶) |
| 그 글이 이미 열린 화면 | 주소 끝만 바뀌고 페이지는 그대로 |

### 근본 원인

| 사실 | 근거 |
|---|---|
| 워커가 맡지 않은 화면의 `navigate`는 거절된다. 처음 연 화면은 워커보다 먼저 떠서 여기에 걸린다 | [Service Workers](https://w3c.github.io/ServiceWorker/) 4.2.11, 위 재현, `public/firebase-messaging-sw.js:62-67` |
| 댓글 목록은 3분 동안 다시 받지 않는다 | `src/shared/lib/react-query/config/queryClient.ts:93` |
| "보러가기"는 이동만 하고 댓글을 새로 받으라고 하지 않는다 | `src/shared/lib/firebase/useFcmForegroundMessage.ts:51` |
| 댓글이 늦게 도착하면 그때 스크롤·강조하는 코드는 이미 있다. 목록만 새로 받으면 된다 | `src/widgets/comment/comment-list/ui/CommentList.tsx:66-119` |

문제 2는 코드로만 확인했다. 구현할 때 실패하는 e2e로 먼저 재현한다. 이 한계는 `docs/COMMENT.md` §11 첫 항목에 이미 적혀 있었다.

## 대화와 달라진 점

없음

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
|---|---|---|
| 언제 새로 받나 | 알림을 누를 때(사용자 결정, 질문 12-21 "새로 받을 때") | 알림이 오는 순간에도 받으면 최신 댓글이 맨 위에 붙어 읽던 댓글이 밀린다. 놓친 알림은 알림함이 맡는다 |
| 시스템 알림을 누르면(Claude) | 워커는 앱에 메시지만 보내고 앱이 이동한다 | Firebase SDK도 맡지 않은 화면까지 찾아 같은 방식으로 메시지를 보낸다(`@firebase/messaging` 0.13.3 `index.sw.cjs:1523-1545`). `clients.claim()`으로 워커가 열린 화면을 바로 맡게 하면 거절은 풀리지만, 같은 글이 열려 있을 때 예전 댓글이 남는 것은 그대로다 |
| 열린 화면이 없을 때 | 지금처럼 새로 연다 | 새로 열면 댓글도 새로 받는다 |
| 뒤로가기(Claude) | 같은 글이면 방문 기록을 쌓지 않고, 다른 화면이면 쌓는다 | `docs/FE-ARCHITECTURE.md` §25의 규칙, 선례 `MarkdownContent.tsx`의 `InAppPostLink` |
| 글을 쓰는 중이면(Claude) | 앱의 기존 확인 창("나가시겠어요?" 계열)이 뜬다 | 앱 안 이동이 되면서 `useUnsavedChangesGuard`를 탄다. 지금은 브라우저의 기본 경고가 뜨는 경로다. 같은 글에서 댓글을 쓰는 중이면 막지 않고 쓰던 글도 남는다 |
| 새로 받는 범위(Claude) | 그 글의 댓글 목록과 글 상세(댓글 수) | 피드 목록까지 다시 받으면 요청이 크다. 피드의 댓글 수는 지금처럼 최대 3분 늦을 수 있다 |
| 새 캐시 함수 `handleCommentNotificationOpen`(Claude) | `comment.keys.ts`에 만든다 | 있는 `handleCommentCreateSuccess`는 댓글 목록을 일부러 새로 받지 않고, `handleCommentCreateOutcomeUnknown`은 피드와 내 댓글까지 새로 받는다 |
| 새 훅 `useOpenNotifiedComment`(Claude) | "새로 받고 이동"을 토스트와 시스템 알림이 함께 쓴다 | 찾아본 `InAppPostLink`는 링크 부품이라 메시지를 받아 이동하는 데 쓸 수 없다 |
| 새 훅 `useNotificationClickMessage`(Claude) | 워커의 메시지를 받는다 | `src`에서 `serviceWorker`를 찾으면 등록 코드뿐이고 메시지를 받는 곳은 없다 |
| `useFcmForegroundMessage`의 자리(Claude) | `src/shared/lib/firebase` → `src/app/hooks` | `shared`는 댓글 엔티티를 import할 수 없다. 쓰는 곳은 `RootLayout` 하나다. 함수에 인자를 더하는 안은 기존 테스트의 기대값까지 바꿔야 해서 옮기는 쪽을 골랐다 |

**위험**

- **옛 워커가 남은 기기**: 배포 뒤에도 앱을 모두 닫았다 다시 열기 전까지는 지금과 같이 동작한다. 더 나빠지지는 않는다.
- **메시지가 버려지는 경우**: 옛 화면(메시지를 받는 코드가 없음)에 새 워커가 붙으면 앱만 앞으로 온다. 지금의 문제 1과 같은 모습이고, 새로고침하면 풀린다.
- **네이버 앱**: 알림 자체가 오지 않는 것은 이 PR로 바뀌지 않는다.

## 세부 계획

### Phase 1 — 실패하는 테스트

| 위치 | 변경 내용 |
|---|---|
| `src/test/scripts/firebase-sw.test.ts` | 추가: 열린 화면이 있으면 그 화면에 `{ type, postId, commentId }`를 보내고 앞으로 가져온다 / 화면을 직접 이동시키지 않는다 / 새 창을 열지 않는다. 기존 테스트("열린 화면이 없으면 그 댓글 주소로 연다")는 그대로 |
| `src/app/hooks/useOpenNotifiedComment.test.tsx` (신규) | 댓글 목록과 상세가 오래된 것으로 표시된다 / 다른 화면이면 기록이 쌓이고 같은 글이면 쌓이지 않는다 / `commentId`가 없으면 글로만 간다 |
| `src/app/hooks/useNotificationClickMessage.test.tsx` (신규) | 우리 메시지면 이동한다 / Firebase SDK의 메시지나 모양이 다른 메시지는 무시한다 |
| `e2e/notification-open-comment.spec.ts` (신규) | 상세를 열어 댓글을 받아 둔 뒤 서버 목록에 새 댓글을 더하고 워커 메시지를 흉내 낸다: 같은 글이 열려 있을 때와 피드에 있을 때 모두 새 댓글이 화면 안에 보인다 |

### Phase 2 — 구현

| 위치 | 변경 내용 |
|---|---|
| `public/firebase-messaging-sw.js:52-75` | 열린 화면이 있으면 `client.postMessage(...)` 뒤 `client.focus()`. `client.navigate` 삭제 |
| `src/entities/comment/api/comment.keys.ts` | `handleCommentNotificationOpen(queryClient, postId)`: `commentInvalidateQueries.list`와 `postInvalidateQueries.detail` |
| `src/app/hooks/useOpenNotifiedComment.ts` (신규) | 위 함수를 부른 뒤 `/post/{postId}#comment-{commentId}`로 이동하는 함수를 돌려준다. 같은 글이면 `replace`와 `preventScrollReset` |
| `src/app/hooks/useNotificationClickMessage.ts` (신규) | `navigator.serviceWorker`의 `message`를 듣고 위 함수를 부른다. 서비스 워커가 없는 브라우저에서는 아무것도 하지 않는다 |
| `src/app/hooks/useFcmForegroundMessage.ts`·`.test.tsx` | `src/shared/lib/firebase`에서 옮김. "보러가기"가 위 함수를 부른다. 기존 테스트의 기대값은 그대로 |
| `src/app/routes/layouts/RootLayout.tsx:3,38` | import 자리 변경, `useNotificationClickMessage()` 추가 |

### Phase 3 — 문서

| 위치 | 변경 내용 |
|---|---|
| `docs/FCM-PUSH-NOTIFICATION.md` | §1·§3·§5(그림·코드 발췌·파일 트리)·§8·§9, §10에 이번 시행착오. 이미 고쳐 둔 "알림이 두 개" 정리(§11.3 삭제, `data`로 보내는 이유)를 이 PR에 함께 넣는다. 네이버 앱처럼 앱 안 브라우저에서는 알림이 오지 않는다는 것도 §11에 적는다 |
| `docs/COMMENT.md` §11 | "이미 그 게시글을 보고 있으면 …" 항목 삭제 |
| `docs/TESTING.md:1206` 부근, 스펙 표 | "FCM 푸시 알림 클릭 — 원천 불가" 행을 지금 범위에 맞게 고치고 새 스펙 등록 |
| `docs/POST.md`, `docs/FE-ARCHITECTURE.md` | 옮긴 파일의 경로·줄 번호 |
| `CHANGELOG.md` | `Fixed` 두 항목 |
| `docs/plans/2026-12-21-duplicate-system-notification.md` | 구현 결과 블록에 배포 결과와 발견한 두 문제, 이 계획을 가리키는 링크 |
| `docs/plans/2026-12-21-notification-open-comment.md` (신규) | 이 계획 사본과 `pnpm docs:index` |

PR을 열기 전에 `plan-pr-procedure` skill대로 대조하고, 병합은 따로 승인받는다.

## 영향 범위

- **사용자**: 알림을 누르면 새 댓글이 보이는 자리로 간다. 열려 있던 앱은 페이지를 통째로 다시 열지 않고 이동한다. 알림 문구와 모양은 그대로다.
- **데이터·BE**: 바뀌는 것이 없다. 누를 때마다 댓글 목록과 글 상세 조회가 한 번씩 더 나간다.
- **되돌리기**: FE만 되돌리면 된다.
- **바꾸면 안 되는 것**: 댓글마다 알림 하나, 열린 화면이 없을 때 새로 여는 동작, "내 댓글"과 카드에서 댓글로 가는 스크롤, 쓰던 글 보호.

## 검증 방법

1. 새 단위 테스트와 e2e가 지금 코드에서 실패하고 바꾼 뒤 통과한다. `invalidate`를 빼면 e2e가, `navigate`로 되돌리면 워커 테스트가 실패하는지 한 번씩 본다.
2. 실제 Chrome에서 위 재현 표의 세 경우를 다시 돌린다. 진짜 워커와 로컬 앱(운영에 요청하지 않도록 API는 가짜 응답)을 쓰고, 세 경우 모두 새 댓글이 화면에 보여야 한다. 이미지 뷰어를 연 채로 누르는 경우와 댓글을 쓰는 중에 누르는 경우도 본다.
3. 눌러서 새 댓글로 이동하는 화면을 녹화해 보여 준다.
4. `pnpm type-check`, `pnpm test`, `pnpm check`, `pnpm check:docs`, `pnpm build`, 관련 e2e(`comment`, `my-comments`, `comment-icon-scroll`, `scroll-reset-on-navigation`) 통과.
5. PR CI 통과, 병합 승인, 배포 success, 운영의 워커 파일이 새 코드인지 확인.
6. 사용자가 삼성 인터넷에서 앱을 한 번 열고 모두 닫았다 다시 연 뒤, 앱을 뒤로 보내고 온 알림을 눌러 새 댓글로 가는지 한마디로 알려 준다.

**완료 조건**: 운영에서 시스템 알림과 "보러가기" 모두 새로고침 없이 새 댓글이 보이는 자리로 간다.

## 남은 것

- 알림함의 계획은 이 작업이 끝난 뒤 세운다. 네이버 앱처럼 알림이 오지 않는 곳의 안내도 그때 정한다.
