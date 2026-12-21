# 새 댓글 N개 보기 버튼

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #836 · 2026-12-21 대조 · 이탈 0 · 미구현 1 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 미구현(바꿀 것이 없었음): `docs/POST.md` — 옮긴 훅을 경로 없이 이름과 줄로만 적어 두어, 옮긴 뒤에도 그대로 맞음
- 대조 뒤 고침: 버튼을 누르고 받는 동안 좋아요나 댓글 등록이 목록 요청을 취소하면, 새 댓글을 못 봤는데 버튼이 사라지던 문제
- 계획에 없던 변경(필수): 목록에 있는 댓글·답글의 id를 모으는 `CommentUtil.collectIds` — 목록에 없는 댓글을 세는 데 필요함
- 계획에 없던 변경(필수): `useCommentList`가 다시 받는 함수도 돌려줌 — 버튼이 받기 결과를 기다리는 데 필요함
- 계획에 없던 변경(보강): 문서 동기화 — `docs/UNSAVED-CHANGES-GUARD.md`·`docs/COMMENT.md`·`motion-ux` skill의 줄 번호

<!-- plan-result:end -->

> 알림으로 온 댓글이 화면의 댓글 목록에 없으면 "새 댓글 1개 보기" 버튼을 띄운다. 누르면 댓글을 새로 받고 그 댓글로 간다. FE PR 하나.

## Context

#833으로 알림이나 토스트의 "보러가기"를 누르면 새 댓글까지 가게 됐다. 그런데 누르지 않으면 보고 있는 화면에는 아무 변화가 없다. 토스트는 몇 초 뒤 사라지므로, 놓치면 새 댓글이 온 것을 알 수 없다.

목록을 저절로 새로 받으면 읽던 자리가 밀린다. 댓글 맨 위를 읽을 때 103px 밀렸고, 중간을 읽을 때는 0px이었다(2026-12-21, 로컬 Chromium). 그래서 사용자가 누를 때 받는 버튼으로 정했다(사용자 결정, 대화 12-21).

```mermaid
flowchart LR
  P[새 댓글 알림] --> V{"앱 화면이 보이나?"}
  V -->|"예"| F["화면이 받음<br/>토스트도 뜸"]
  V -->|"아니요"| W["서비스 워커가 받음<br/>시스템 알림 + 화면에도 전달(신규)"]
  F --> S["알림으로 온 댓글 id를 기억"]
  W --> S
  S --> C{"화면의 목록에<br/>그 댓글이 있나?"}
  C -->|"없음"| B["버튼: 새 댓글 1개 보기"]
  C -->|"있음"| D["기억에서 지움<br/>버튼 없음"]
  B -->|"누름"| R["댓글을 새로 받음"] --> G["그 댓글로 스크롤하고 강조"] --> C
```

## 대화와 달라진 점

- 버튼이 뜨는 때: 대화에서는 보고 있던 글에서만 띄운다고 했는데, 다른 화면에 있을 때 새 댓글이 온 글로 다시 들어가 예전 목록이 보이는 경우도 넣었다. 답(질문 12-21 "달라진 점"): 이때도 띄운다.

## 판단이 필요했던 항목

### 사용자가 정한 것

| 항목 | 결정 | 근거·기각한 대안 |
|---|---|---|
| 모양 | B. 떠 있는 진한 알약(질문 12-21 "버튼 모양") | 상단 메뉴 아래에 붙어 중간을 읽을 때도 보인다. A(흰 알약)는 자리가 같고 덜 띈다. C(목록 위 가로 버튼)는 중간을 읽을 때 안 보이고 댓글을 민다. B는 "맨 위로" 버튼과 색이 겹치고 댓글 한 줄의 일부를 가린다 |
| 토스트 | 지금처럼 함께 띄운다(질문 12-21 "토스트") | 버튼은 댓글 목록 안에만 있어 본문을 읽는 중에는 보이지 않는다 |
| 뒤에 있던 화면 | 알림을 누르지 않고 돌아와도 띄운다(질문 12-21 "뒤에 있던 화면") | Firebase는 보이는 화면이 없으면 워커에만 알린다(`@firebase/messaging` 0.13.3 `index.sw.cjs:1411-1427`) |

### Claude가 정한 것

| 항목 | 결정 | 근거·기각한 대안 |
|---|---|---|
| 답글 | 새 댓글과 함께 센다 | 제목의 "댓글 14"도 답글을 포함한다 |
| 누르면 가는 곳 | 가장 최근에 온 댓글. 나머지는 목록에 함께 보인다 | #833의 이동·강조를 그대로 쓴다 |
| 받는 동안·실패 | 받는 동안 화살표가 도는 표시로 바뀐다. 실패하면 버튼이 남는다 | 누르자마자 버튼을 지우면 실패했을 때 다시 누를 것이 없다 |
| 버튼이 사라지는 때 | 목록에 그 댓글이 보이면. 이미 지워진 댓글이면 눌러서 받기에 성공했을 때 | 목록을 받은 시각과 비교하는 안은 내 댓글을 등록해도 시각이 바뀌어, 새 댓글을 못 봤는데 버튼이 사라진다 |
| 목록에 보인 id는 기억에서 지움 | 지운다 | 남겨 두면 나중에 그 댓글이 삭제됐을 때 없는 댓글의 버튼이 뜬다 |
| 새 스토어 `notifiedComments.store.ts` | 글마다 알림으로 온 댓글 id를 이 탭의 메모리에만 둔다 | 알림은 `app`이 받고 버튼은 `widgets`가 그려 둘 다 읽는 자리가 필요하다. `src/shared/store`의 7개 스토어에는 맞는 것이 없고, `copiedPostLink.store.ts`의 모양을 본뜬다 |
| 새 훅 `useNewCommentNotice` | 스토어와 목록을 비교해 개수와 누르는 함수를 준다 | `useCommentList`는 목록만 다룬다. 스토어와 이동까지 넣으면 역할이 섞인다 |
| 새 부품 `NewCommentsButton` | 공용 `Button`에 둥근 모양과 자리만 더한다 | `BackToTopButton`은 동그란 아이콘 버튼이고 스크롤 위치로 나타나 맞지 않는다. 자리는 `PostList.tsx:69-85`의 "적용 중" 알약을 본뜬다 |
| `useOpenNotifiedComment`의 자리 | `src/app/hooks` → `src/features/comment/open/hooks` | `widgets`는 `app`을 import할 수 없다. 하는 일은 그대로다 |
| `useNotificationClickMessage`의 이름 | `useServiceWorkerMessage`로 바꾸고 메시지 두 종류를 받는다 | 같은 통로를 듣는 훅을 둘로 나누면 메시지를 가려내는 코드가 겹친다 |

**위험과 한계**

- **버튼이 뜨는 사람**: 푸시 알림을 받는 사람(글쓴이, 답글이 달린 댓글을 쓴 사람)에게만 뜬다. 모두에게 띄우려면 주기적으로 서버에 물어야 해서 이번에는 넣지 않는다.
- **오래 뒤에 있던 폰 화면**: 화면이 메시지를 받는지 확인하지 못했다. 못 받으면 지금처럼 버튼만 안 뜬다.
- **새로고침**: 기억은 사라지지만 목록도 새로 받으므로 새 댓글이 보인다.
- **옛 워커**: 앱을 모두 닫았다 다시 열기 전까지 뒤에 있던 화면에는 버튼이 뜨지 않는다.

## 세부 계획

### Phase 1 — 실패하는 테스트

| 위치 | 변경 내용 |
|---|---|
| `src/widgets/comment/comment-list/ui/CommentList.test.tsx` | 목록에 없는 댓글이 알려지면 개수가 맞는 버튼이 뜬다(같은 id는 한 번, 답글 포함) / 다른 글의 알림에는 뜨지 않는다 / 누르면 새로 받고 그 댓글로 스크롤하며 버튼이 사라진다 / 실패하면 남는다 / 지워진 댓글이면 받은 뒤 사라진다 / 한 번 보인 댓글이 삭제돼도 다시 뜨지 않는다 / 내 댓글을 등록해도 남는다 |
| `src/app/hooks/useFcmForegroundMessage.test.tsx`, `useServiceWorkerMessage.test.tsx` | 알림이 오면 스토어에 기억한다. 글이나 댓글 id가 없으면 기억하지 않는다. 기존 기대값은 그대로 |
| `src/test/scripts/firebase-sw.test.ts` | 뒤에 있을 때 알림을 띄우고 열린 화면에도 `{ type: 'NOTIFICATION_RECEIVED', postId, commentId }`를 보낸다. 화면이 없거나 보내기가 실패해도 알림은 뜬다 |
| `e2e/new-comments-button.spec.ts` (신규) | 댓글 중간을 읽는 중 알림이 오면 버튼이 화면 안에 보이고 읽던 댓글이 움직이지 않는다 / 누르면 새 댓글이 보인다 / 피드에 있을 때 온 댓글도 다시 들어가면 버튼이 뜬다 |

### Phase 2 — 구현

| 위치 | 변경 내용 |
|---|---|
| `src/shared/store/notifiedComments.store.ts` (신규) | 글 id별 댓글 id 목록, 더하기(중복 제외)와 지우기 |
| `src/features/comment/open/hooks/useOpenNotifiedComment.ts`·`.test.tsx` | `src/app/hooks`에서 옮김. 내용은 그대로 |
| `src/app/hooks/useFcmForegroundMessage.ts` | 토스트를 띄울 때 스토어에도 더한다 |
| `src/app/hooks/useServiceWorkerMessage.ts` | 이름을 바꾸고 `NOTIFICATION_RECEIVED`를 받으면 스토어에 더한다. `RootLayout.tsx`의 import도 바꾼다 |
| `public/firebase-messaging-sw.js` | `onBackgroundMessage`에서 알림을 띄우며 열린 화면 모두에 메시지를 보낸다 |
| `src/widgets/comment/comment-list/hooks/useNewCommentNotice.ts` (신규) | 목록(답글 포함)에 없는 id를 세고, 보인 id는 지운다. 누르면 `useOpenNotifiedComment`를 부르고 받기 결과를 기다린다. 이미 나간 요청이 있으면 함께 기다려 요청은 한 번만 나간다 |
| `src/widgets/comment/comment-list/ui/NewCommentsButton.tsx` (신규) | 시안 B: `variant="default"`, `rounded-full`, `shadow-s2`, 터치 44px. `animate-in fade-in duration-d4`로 나타난다 |
| `src/widgets/comment/comment-list/ui/CommentList.tsx` | 댓글 목록 칸 안에 겹쳐 그린다. 자리를 차지하지 않아 댓글이 밀리지 않고, 버튼 옆의 댓글은 그대로 눌린다 |
| `src/shared/config/texts.ts` | `comment.list.showNew(count)`: "새 댓글 N개 보기" |

### Phase 3 — 문서

| 위치 | 변경 내용 |
|---|---|
| `docs/COMMENT.md` | §5에 버튼 절(모양·규칙·기각한 안), §6에 스토어, §8 코드 지도, §11에 버튼이 뜨는 사람의 한계 |
| `docs/FCM-PUSH-NOTIFICATION.md` | §5 그림·코드 발췌·파일 트리, 워커 메시지 두 종류, §8·§9. "읽던 댓글이 밀린다"를 잰 값(맨 위 103px, 중간 0px)으로 정정 |
| `docs/FE-ARCHITECTURE.md`, `docs/POST.md`, `docs/TESTING.md` | 옮긴 파일과 바뀐 이름, 새 스펙 |
| `CHANGELOG.md` | `Added` 한 항목 |
| `docs/plans/2026-12-21-new-comments-button.md` (신규) | 이 계획 사본과 `pnpm docs:index` |

최신 `origin/main`에서 새 브랜치로 시작한다. PR을 열기 전에 `plan-pr-procedure` skill대로 대조하고, 병합은 따로 승인받는다.

## 영향 범위

- **사용자**: 알림으로 온 댓글이 아직 안 보일 때만 버튼이 뜬다. 토스트와 시스템 알림은 그대로다.
- **데이터·BE**: 바뀌는 것이 없다. 버튼을 누를 때 댓글 목록과 글 상세 조회가 한 번씩 나간다.
- **되돌리기**: FE만 되돌리면 된다.
- **바꾸면 안 되는 것**: #833의 이동과 강조, 댓글마다 시스템 알림 하나, 댓글을 쓰던 내용, 링크 카드 채우기의 2초 재조회.

## 검증 방법

1. 새 테스트가 지금 코드에서 실패하고 바꾼 뒤 통과한다. 목록 비교를 빼거나 워커의 메시지를 빼면 해당 테스트가 실패하는지 한 번씩 본다.
2. 실제 Chrome에서 진짜 워커와 가짜 API 응답으로 화면이 뒤에 있을 때 알림을 받고, 누르지 않고 돌아와 버튼이 있는지 본다.
3. 버튼이 뜨는 순간과 누른 뒤를 데스크톱·모바일, 밝은 화면·어두운 화면으로 녹화해 보여 준다. 모바일에서는 댓글 메뉴와 작성 시트가 버튼에 가리지 않는지 본다.
4. 키보드로 버튼에 닿고 누를 수 있는지, 버튼이 사라진 뒤 다음 Tab이 댓글 목록 안에서 이어지는지 본다.
5. `pnpm type-check`, `pnpm test`, `pnpm check`, `pnpm check:docs`, `pnpm build`, 관련 e2e(`comment`, `notification-open-comment`, `scroll-reset-on-navigation`) 통과.
6. PR CI 통과, 병합 승인, 배포 success, 운영의 워커 파일과 앱 번들이 새 코드인지 확인.

**완료 조건**: 글을 보는 중 새 댓글 알림이 오면 읽던 댓글이 움직이지 않은 채 버튼이 뜨고, 누르면 새로고침 없이 그 댓글이 보인다.

## 남은 것

- 서버에 저장하는 알림함의 계획은 이 작업 다음에 세운다.
