# 창 겹침 정책 — 창은 하나만, 확인창만 예외, 쓰던 글은 지키기

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #918·#922 · 2026-12-31 대조 · 이탈 1 · 미구현 0 — PR 1(#918, R1~R4·R6)과 PR 2(#922, R7·R8)를 대조했다. PR 3(R5)은 진행 전이다. 판정 근거(파일:줄)는 각 PR 본문 "계획 대비 구현"

PR 1(#918)

- 이탈: 새 모듈의 테스트 초기화를 `setup.ts`가 아니라 테스트용 라우터를 잇는 함수에 뒀다. `setup.ts`에 두면 이동 모듈을 모킹하는 기존 테스트 11건이 실패한다
- 계획에 없던 변경(필수): 만료 안내의 [로그인]을 누른 뒤 창 코드가 오기 전에 다른 화면으로 가거나 확인창이 떠서 창이 버려지면 안내를 다시 띄운다. 코드를 기다리는 단계가 새로 생겨 안내가 창 없이 사라질 수 있었다
- 계획에 없던 변경(필수): 여는 함수가 옵션을 받게 돼, 내비게이션 바의 메뉴·검색 버튼이 클릭 이벤트를 넘기지 않게 감쌌다
- 계획에 없던 변경(보강): 만료 안내 테스트 한 곳의 기대값에 `replace: false`를 더했다. 기본값을 드러낸 것이라 동작은 같다
- 계획에 없던 변경(보강): 테스트 지원 코드(그리는 쪽이 붙은 것으로 치는 옵션, 창 코드를 붙잡는 e2e 도구)
- 계획에 없던 변경(보강): 문서 동기화 — `docs/SEARCH.md`, `docs/TESTING.md`, 이미지 확대 창 부품 문서, 결정 색인 분류

PR 2(#922, 이탈·미구현 없음)

- 계획에 없던 변경(승인됨): 글·댓글을 쓰다 나가거나 로그아웃할 때의 머무는 버튼도 "취소"에서 "계속 쓰기"로 바꿨다. 같은 메모를 두고 창을 닫을 때와 떠날 때의 이름이 갈리는 것을 사용자가 짚었다
- 계획에 없던 변경(승인됨): 창을 닫는 확인창의 오른쪽 위 X를 화면 낭독기가 "계속 쓰기"로 읽는다. X는 취소와 같은데 [닫기]와 이름이 같았다. 공용 UI에 선택 속성을 더해 minor changeset이 붙는다
- 계획에 없던 변경(승인됨): 세 창에 글을 쓰는 중에 다른 탭에서 로그아웃해도 그 자리에 로그인 창이 뜬다. 글이 되살아나는 것은 PR 3부터다
- 계획에 없던 변경(필수): 가입 실패 안내의 [로그인]과 데스크톱 사이드바의 링크도 창의 칸을 바꿔 떠난다. 빠뜨리면 그 자리에서 R7이 남는다
- 계획에 없던 변경(필수): 링크용 훅을 따로 뒀다. 링크에 `replace={false}`를 넘기면 같은 주소일 때 교체하던 기본 동작이 꺼진다
- 계획에 없던 변경(필수): 떠 있는 확인창의 전제를 그 창의 글로 본다. 저장이 끝난 창의 확인창이 남지 않게 한다
- 계획에 없던 변경(보강): 기존 테스트의 기대값·준비, 문서 동기화, 흔들리는 테스트 기록
- 한계: 뒤로가기 두 번이 동시에(0ms) 오면 글은 남지만 주소가 어긋난다. 사람이 낼 수 없는 간격이라 고치지 않고 기록했다

- 진행 전: PR 3(로그인이 풀린 뒤 되살리기). 그때까지 로그인이 풀리면 메모·신고·"다시 봐 달라고 하기" 창의 글은 사라진다. 그 로그인 창에서 다른 계정으로 들어오면 글 상세에서는 `/post`로 옮기지 않고 그 자리에 남는다

<!-- plan-result:end -->

> 창(모달)이 겹칠 때의 규칙을 한곳에서 정하고, 어기면 타입·린트·테스트가 실패하게 한다. 쓰던 글은 떠날 때와 닫을 때 묻고, 로그인이 풀리면 되살린다. PR 3개, FE 저장소만 바뀐다(BE·데이터 계약 변경 없음).

## Context

`docs/BACK-NAVIGATION.md`는 "오버레이 위의 오버레이는 만들지 않는다"고 정해 뒀지만, 강제하는 코드가 없다. 그래서 창 두 개가 차례로 나오거나, 창이 확인창을 덮거나, 뒤로 왔을 때 창이 다시 열린다. 업계 방식을 조사해 비교했고 정책은 사용자가 골랐다.

### 재현 절차

운영 정적 파일에 `/api`를 모두 가짜 응답으로 바꾼 브라우저에서 확인했다(2026-12-31).

| 번호 | 하는 일 | 지금 결과 | 확인 수준 |
|---|---|---|---|
| R1 | 폰 검색창 → 하단 탭 → 로그인 창 닫기 | 검색창이 다시 나온다 | 재현 |
| R2 | 신고 창 위의 저장 안내에서 [메모 쓰기] → 메모 닫기 | 신고 창이 다시 나온다 | 재현 |
| R3 | 창 코드가 오기 전에 다른 창을 누름 | 먼저 누른 창이 나중에 나온다 | 메모→북마크, 신고→북마크, 북마크→신고, 사진→북마크 재현. "다시 봐 달라고 하기"는 코드만 |
| R4 | 메모 코드가 오기 전에 삭제 확인창을 엶 | 메모 창이 확인창을 덮고, 그 뒤 Esc·[취소]로 닫히지 않는다 | 재현 |
| R5 | 메모 저장 중 로그인 만료 | 메모 글이 사라진다 | 재현(로그인을 마친 뒤는 코드만) |
| R6 | 확인창이 떠 있는데 다른 창이 열려야 함 | 확인창만 닫히고 새 창은 안 뜬다 | 코드만 |
| R7 | 신고 창을 연 채 [보기] → 뒤로 | 신고 창이 다시 열린다 | 재현 |
| R8 | 메모 창에 글을 쓰고 [취소]·Esc·뒤로가기 | 묻지 않고 글을 버린다 | 코드만 |

### 근본 원인

- 여는 코드가 "같은 창이 이미 열렸는가"만 본다. 다른 창이 열려 있으면 히스토리 칸을 하나 더 쌓는다(`useBackClosableOverlay.ts:35-44`). R1·R2·R3의 원인이다.
- 창 코드가 오기 전에도 칸부터 넣는다. 코드가 늦게 오면 칸을 보고 뒤늦게 그린다(`RootLayout.tsx:88-105`). R3·R4의 원인이다.
- 확인창이 열려 있으면 이탈 가드가 모든 이동을 막는다(`useUnsavedChangesGuard.ts:35`). 새 창도 이동으로 열리므로 함께 막힌다. R6의 원인이다.
- 닫기를 보냈다는 기록(`backSentLocation`)이 막힌 뒤에도 남는다. R4에서 창이 안 닫히는 원인으로 보인다. **코드로 짐작한 것**이라 PR 1에서 실패하는 테스트로 먼저 확인한다.
- 예외 처리가 호출부마다 흩어져 있다(메모, 로그인 유도, 폰 메뉴, 폰 검색, 북마크 [보러가기]). 빠진 곳에서 R7이 생긴다.

### 업계 조사 요약

- **창은 하나만:** [KRDS 바텀시트](https://www.krds.go.kr/html/site/component/component_12_03.html)와 [Apple Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets)가 같은 방향이다. [Primer](https://primer.style/product/components/dialog/guidelines/)는 두 겹까지 허용한다.
- **확인창만 예외:** [당근 SEED](https://seed-design.io/foundations/elevation)와 [Apple Modality](https://developer.apple.com/design/human-interface-guidelines/modality)가 같다. [Carbon](https://carbondesignsystem.com/patterns/dialog-pattern)은 이것도 금지한다.
- **쓰던 글이 사라질 때:** [KRDS 뒤로가기 버튼](https://www.krds.go.kr/html/site/component/component_12_02.html)은 _"작성 중인 내용이 사라지는 경우에는 항상 경고하여야 한다."_ 고 한다. Apple·[Cloudscape](https://cloudscape.design/patterns/general/unsaved-changes/)·[SEED Dialog](https://github.com/daangn/seed-design/blob/44db1e4c005ddaa4b49f7c2c836c823a31b443e0/docs/content/react/components/dialog.mdx)가 같은 방향이다.
- **다시 로그인한 뒤:** [WCAG 2.2.5](https://www.w3.org/WAI/WCAG22/Understanding/re-authenticating.html)(AAA)는 입력을 잃지 않고 이어 갈 수 있어야 한다고 한다.
- **확인창이 떠 있는데 로그인이 풀릴 때:** 직접 다룬 권장은 찾지 못했다. [Element](https://github.com/element-hq/element-web/blob/483f34012c0506e551b944bea85fb8b6656fe015/apps/web/src/components/structures/MatrixChat.tsx#L1680-L1707)는 창을 모두 닫고 알린다.
- **늦게 온 창 버리기:** [Discourse](https://github.com/discourse/discourse/blob/548410225ad5947af603fea17831cc986d45a26a/frontend/discourse/app/services/modal.js#L51-L105)가 앞 창을 닫고, 늦게 온 코드는 지금 창과 비교해 버린다.

## 대화와 달라진 점

아래는 처음 정책 카드(창 하나만, 확인창 예외, 쓰던 창 유지, 되살리기)에 없던 동작이고, 2026-12-31 질문 카드로 답을 받았다.

- 쓰던 글이 있는데 다른 화면으로 떠날 때: 처음 카드에 없던 경우다. 답("달라진 점 1"): 쓴 글이 있으면 묻는다. 새로고침은 브라우저가 경고한다.
- 확인창이 떠 있는데 다른 창이 열려야 할 때: 처음 카드에 없던 경우다. 답("달라진 점 2"): 확인창을 취소로 닫고 새 창을 연다.
- 쓰던 글이 있는 창을 닫을 때(R8): 추천은 따로 정하기였다. 답("달라진 점 3"): 이번에 함께 고친다. 2026-09-30 결정의 "ESC와 뒤로가기는 막지 않는다"를 이 세 창에서 바꾼다.
- 닫을 때의 문구: 답("달라진 점 4"): "창을 닫으면 입력한 내용이 사라져요. 그래도 닫을까요?"와 [계속 쓰기]·[닫기].

## 판단이 필요했던 항목

### 사용자가 정한 것

| 항목 | 결정 | 근거·기각한 대안 |
|---|---|---|
| 겹침 정책 | 창은 하나만. 새 창은 앞 창을 바꿔 연다. 확인창만 위에 뜬다. 늦게 온 창은 버린다 | 기각: 스택으로 쌓기(뒤로가기 한 번에 무엇이 닫히는지 헷갈림), 확인창까지 금지(삭제 확인을 못 씀) |
| 쓰는 창 위에서 다른 창을 누름 | 무시하고 쓰던 창을 둔다. 메모, 신고, "다시 봐 달라고 하기", 폴더 이름, 로그인 | 기각: 바꿔 열기(쓰던 글이 사라짐) |
| 로그인 만료 | 같은 계정으로 다시 로그인하면 창과 글을 되살린다. 다른 계정이거나 로그인하지 않고 떠나면 지운다 | 기각: 지금처럼 버리기(WCAG 2.2.5와 어긋남) |
| 함께 고칠 것 | 뒤로 왔을 때 창이 다시 열리는 문제. 로딩 표시는 넣지 않는다 | — |
| 떠날 때·닫을 때·확인창 위·문구 | 위 "대화와 달라진 점"의 네 답 | 기각: 묻지 않고 버리기(KRDS와 어긋남), 로그인 창을 나중에 띄우기(사례 없음), [취소]·[닫기](메모 창의 [취소]와 헷갈림) |
| "새로운 기능" 화면 | 올리지 않는다 | 새 기능이 아니라 문제를 고치는 일 |

### Claude가 정한 것

| 항목 | 결정 | 근거·기각한 대안 |
|---|---|---|
| 정책을 적는 자리 | 키 유니온을 `BACK_CLOSABLE_OVERLAYS` 객체로 바꾸고, 창마다 `whenAnotherOpens: 'replace' \| 'keep'`을 적는다 | 정책을 빠뜨리면 타입 검사가 실패한다. 기각: 호출부에서 고르기(지금 흩어진 상태가 된다) |
| 새 모듈 `overlay-entry.ts` | 열기·바꾸기·떠나기를 판단한다. 훅과 React 밖(`auth.util.ts`)이 함께 쓴다 | 찾아본 것: `useBackClosableOverlay.ts:27`(훅이라 React 밖에서 못 씀), `router-events.ts:45`(위치 알림만 맡음), `NavigationService`(이동만 맡음) |
| 늦게 온 창 | 그리는 쪽이 준비되기 전이면 칸을 넣지 않고 기억만 한다. 다른 창·이동·확인창이 생기면 버린다 | 기각: 칸부터 넣고 나중에 빼기(확인창이 열려 있으면 빼는 이동도 막혀 R4가 남는다) |
| 새 훅 `useIsOverlayOpen` | 열림만 읽는 4곳이 쓴다(`AppLayout.tsx:36,43`, `useCommentComposer.ts:54`, `CreatePostForm.tsx:58`) | `useBackClosableOverlay`를 그대로 쓰면 읽기만 하는 곳까지 "그릴 준비가 됐다"로 세어진다 |
| 닫을 때 묻는 자리 | 이탈 가드(`shouldBlockNavigation`)에서 판정한다. [취소]·Esc·뒤로가기가 모두 같은 이동이라 한 곳에서 잡힌다 | 기각: 창마다 닫기 전에 묻기(뒤로가기를 못 잡는다). `popstate` 직접 처리(2026-08-07 결정이 금지) |
| 무엇을 "쓴 글"로 보나 | 메모는 바뀐 글, 신고는 설명 글, "다시 봐 달라고 하기"는 이유 글. 신고 이유만 고른 것은 묻지 않는다 | 답 "쓴 글이 있으면"을 그대로 따른다. 확인창이 잦으면 읽지 않게 된다([NN/g](https://www.nngroup.com/articles/confirmation-dialog/)) |
| 폴더 이름·로그인 창을 닫을 때 | 지금처럼 묻지 않는다 | 질문 카드가 메모, 신고, "다시 봐 달라고 하기"만 다뤘다 |
| 되살리는 방법 | 창 부품을 닫힌 채 남겨 폼의 글을 메모리에 둔다. 브라우저 저장소에는 넣지 않는다 | 남의 기기에 글이 남지 않는다. 기각: 글을 저장소에 옮겨 담기(지울 곳이 늘어난다) |
| 새 훅 `useRestoreOverlayAfterSignIn` | 같은 회원이면 창을 다시 연다 | 찾아본 것: `useLeaveOnMemberChange.ts`(다른 회원일 때 떠나는 일만 맡음), 로그인 스토어의 `pendingAction`(회원이 같은지 알기 전에 실행됨) |
| 돌아갈 초점 | 창을 바꿔 열면 앞 창이 기억한 "처음 연 버튼"을 물려받는다(`useReturnFocus.ts`) | 앞 창 안의 버튼은 사라져 초점이 화면 맨 앞으로 빠진다(R2에서 관찰). 공용 UI라 changeset(patch)이 필요하다 |

### 위험 관리

| 위험 | 대비 |
|---|---|
| 여는 버튼만 그리는 단위 테스트는 "그릴 준비"가 안 돼 창이 안 열린다 | 그리는 쪽을 함께 띄운다. 기대값은 바꾸지 않는다. 바꿔야 하면 이유를 PR에 적는다 |
| 만료 때 로그인 창을 여는 이동을, 새로 넣는 "닫을 때 묻기"가 막는다 | 로그인 창으로 바뀌는 이동은 묻지 않는다. PR 2에 테스트를 둔다 |
| 뒤로가기를 막으면 라우터가 앞으로 되돌린다. 그 사이 한 번 더 누르면 어긋날 수 있다 | 지금 글쓰기 화면도 같은 방식이다. 두 번 연달아 누르는 e2e를 넣고, CPU를 늦춰서도 본다 |
| 로그인 창을 누른 뒤 버려지면 "로그인 후 할 일"이 남아 나중에 실행된다 | 버릴 때 함께 비운다 |

되돌릴 때는 PR 3 → 2 → 1 순서로 되돌린다. 서버와 저장된 데이터는 바뀌지 않는다.

## 세부 계획

새 창을 열 때의 판단은 아래 하나로 모은다.

```mermaid
flowchart TD
    A["창 열기 요청"] --> B{"같은 창이<br/>이미 열렸나"}
    B -- 예 --> X["무시"]
    B -- 아니요 --> C{"쓰는 창이<br/>열려 있나"}
    C -- "예 (로그인 만료 제외)" --> X
    C -- 아니요 --> D["확인창이 떠 있으면<br/>취소로 닫음"]
    D --> E{"창을 그릴<br/>코드가 왔나"}
    E -- 아니요 --> F["칸을 넣지 않고 기억만"]
    F --> G{"그 사이 다른 창·이동·<br/>확인창이 생겼나"}
    G -- 예 --> Y["버림"]
    G -- "아니요, 코드 도착" --> H
    E -- 예 --> H{"다른 창 칸이<br/>있나"}
    H -- 예 --> R["그 칸을 바꿔 연다 (replace)"]
    H -- 아니요 --> P["칸을 하나 넣는다 (push)"]
```

### Phase 1 — PR 1: 겹침 정책을 한곳에서 (R1~R4, R6)

| 위치 | 변경 내용 |
|---|---|
| `src/shared/config/back-closable-overlay.ts:7` | 유니온을 정책이 든 객체로 바꾸고 키 타입은 거기서 뽑는다 |
| `src/shared/lib/router/overlay-entry.ts` (신규) | 위 그림의 판단, 준비된 창 목록, 기억해 둔 열기, 확인창이 열릴 때 버리기, 테스트 초기화 함수 |
| `src/shared/hooks/useBackClosableOverlay.ts` | 새 모듈을 쓰게 바꾼다. 열기는 "열기 직전에 할 일"(대상 넣기)을 받아, 무시될 때 대상이 바뀌지 않게 한다. `...OpenReplacingCurrent`를 없애고 `useIsOverlayOpen`을 더한다. 막힌 닫기 기록을 푼다 |
| `src/shared/hooks/useUnsavedChangesGuard.ts:89` | 이동을 막았을 때 닫기 기록을 풀어 다시 닫을 수 있게 한다 |
| `src/shared/utils/auth.util.ts:319,339`, `MarkdownContent.tsx:154`, `imageViewer.store.ts:77` | 칸을 직접 넣던 것을 새 모듈로 바꾼다. 만료 로그인 창은 쓰는 창도 바꿔 연다 |
| `useOpenPostMemoDialog.ts`, `useOpenReportDialog.ts`, `useOpenAppealDialog.ts`, `useBookmarkPostButton.ts`, `useProtectedNavigate.ts`, `useBookmarkFolderNameSheet.ts` | 호출부마다 있던 예외를 지우고 공통 열기를 쓴다 |
| 열림만 읽는 4곳 | `useIsOverlayOpen`으로 바꾼다 |
| `packages/ui/src/lib/hooks/useReturnFocus.ts`, `.changeset/` | 바꿔 연 창이 처음 연 버튼을 물려받는다. changeset은 patch |
| `eslint.config.js:116` | `createBackClosableOverlayState`는 새 모듈, `loginDialog.store.ts`, `ProtectedRoute.tsx`에서만 쓰게 막는다 |
| `src/test/setup.ts` | 새 모듈의 상태를 테스트마다 비운다 |

### Phase 2 — PR 2: 떠날 때와 닫을 때 쓰던 글 지키기 (R7, R8)

| 위치 | 변경 내용 |
|---|---|
| `overlay-entry.ts` | 지금 칸이 창이면 `replace`로 떠나는 옵션을 돌려주는 함수를 더한다 |
| `usePostCardBookmarkFolderDialog.ts`([보기]·[보러가기]), `useOpenNotifiedComment.ts`, `BottomTabBar.tsx`, `useProtectedNavigate.ts`, `useCreatePost.ts`·`useUpdatePost.ts`·`useSignUp.ts`의 [다시] | 그 함수를 써서 창 칸을 남기지 않는다. `Sidebar.tsx`·`useMobileSearchPanel.ts`의 같은 처리도 여기로 모은다 |
| `usePostMemoForm.ts`, `useReportForm.ts`, `useAppealForm.ts` | 창이 열려 있고 쓴 글이 있으면 `useUnsavedChanges`에 등록한다. 저장하면 닫기 전에 바로 푼다 |
| `src/shared/hooks/useUnsavedChangesGuard.ts:23` | 같은 주소 안에서도, 쓴 글이 있는 창의 칸을 떠나는 이동이면 막고 묻는다. 로그인 창으로 바뀌는 이동은 뺀다 |
| `src/shared/store/unsavedChanges.store.ts` | 특정 창에 쓴 글이 있는지 읽는 함수를 더한다 |
| `src/shared/config/texts.ts:991` | 창을 닫을 때의 문구를 더한다. 다른 화면으로 떠날 때는 기존 문구를 쓴다 |

회원가입 링크로 로그인 창을 떠난 뒤 뒤로 오면 로그인 창이 다시 열리는 것은 의도한 동작이라 그대로 둔다.

### Phase 3 — PR 3: 로그인 만료 뒤 되살리기 (R5)

```mermaid
sequenceDiagram
    participant U as 사용자
    participant M as 메모 창
    participant L as 로그인 창
    participant R as 되살리기 훅
    U->>M: 글을 쓰고 저장
    M-->>L: 401 만료 → 메모 칸을 로그인 창으로 바꿈
    Note over M: 창은 닫히지만 글은 메모리에 남음
    U->>L: 다시 로그인
    L->>R: 창이 닫히고 계정을 불러옴
    alt 같은 회원
        R->>M: 메모 창을 다시 엶 (쓰던 글 그대로)
    else 다른 회원
        R->>M: 글을 지움
    end
```

| 위치 | 변경 내용 |
|---|---|
| `overlay-entry.ts` | 로그인 때문에 잠시 닫은 창 하나를 기억한다. 메모, 신고, "다시 봐 달라고 하기"만 대상이다 |
| `src/shared/utils/auth.util.ts:136,167` | 로그인 정보를 비우기 전에 그 창을 기억한다 |
| `useGlobalPostMemoDialog.ts:25`, `useGlobalReportDialog.ts:25`, `useGlobalAppealDialog.ts:25` | 로그인이 풀리면 대상을 지우되, 기억해 둔 창이면 남긴다 |
| `src/app/hooks/useRestoreOverlayAfterSignIn.ts` (신규), `RootLayout.tsx` | 같은 회원이고 로그인 창이 닫혔으면 다시 연다. 다른 회원, 직접 로그아웃, 화면 이동이면 지운다 |
| 세 폼 훅 | 잠시 닫힌 동안에도 쓴 글을 등록해 둔다. 로그인하지 않고 떠나려 하면 묻고, 나가면 지운다 |

다른 계정으로 로그인하면 댓글을 쓰던 때와 같이 피드로 간다(`useLeaveOnMemberChange.ts`의 기존 동작). 저장은 자동으로 다시 보내지 않는다. 되살아난 창에서 사용자가 [저장]을 다시 누른다.

### 문서 (각 PR에 함께)

| 위치 | 변경 내용 |
|---|---|
| `docs/BACK-NAVIGATION.md` | 5장 정본 표·검사 표·새 오버레이 절차, 8장 코드 지도, 10장 시행착오(R1~R8의 증상과 원인), 11장에서 풀린 항목 정리 |
| `docs/DECISIONS.md` | 새 항목 하나를 덧붙인다. 비교한 대안과 기각 이유를 적고 2026-08-07, 2026-09-30, 2026-11-10 항목을 가리킨다. 옛 항목은 고치지 않는다 |
| `docs/UNSAVED-CHANGES-GUARD.md` | 판정 순서, 폼별 기준, 의도적으로 막지 않는 경우 |
| `docs/AUTH.md` 8-I | 만료 뒤 창 되살리기 |
| `docs/FE-ARCHITECTURE.md` | 스크롤 규칙 절의 오버레이 설명, 없앤 훅 이름 |
| `CHANGELOG.md`, `docs/plans/`, `pnpm docs:index` | PR마다 항목, 계획 사본, 색인 재생성 |

## 영향 범위

- **바뀌는 화면:** 뒤로가기로 닫히는 창 10개 전부의 여는 길, 확인창, 하단 탭, 저장 안내.
- **데이터:** 읽고 쓰는 API와 저장 형식은 바뀌지 않는다. 쓰던 글은 메모리에만 둔다.
- **바꾸면 안 되는 것:** 창을 하나만 열고 닫는 지금 동작과 e2e 행렬 4개, 폰 메뉴·검색에서 떠날 때의 동작, 로그인 뒤 원래 하려던 일로 이어지는 동작, 댓글·글쓰기의 이탈 확인.
- **공용 UI 패키지:** `useReturnFocus`의 안쪽 동작만 바뀐다. 공개 경로는 그대로다.

## 검증 방법

**완료 조건:** R1~R8이 모두 정한 대로 동작하고, 아래 검사가 통과하고, 위 "바꾸면 안 되는 것"의 기존 테스트가 기대값 변경 없이 통과한다.

1. **먼저 실패하는 테스트:** PR마다 해당 R 번호의 테스트를 먼저 쓰고, 고치기 전의 실패 출력을 PR에 남긴다.
2. **정책 단위 테스트:** 창 10개의 모든 쌍(10×10)과 확인창을 조합해, 칸이 두 개로 늘지 않고 등록부의 정책대로 되는지 본다. 구현을 일부러 깨서 실패하는지도 한 번 본다.
3. **e2e:** 실제 `page.goBack()`을 쓴다. 창 코드를 붙잡는 방법은 `e2e/image-viewer-zoom.spec.ts:106`을 따른다.
   - PR 1: R1, R2, R3(메모·신고·사진), R4, 확인창 뒤로가기, 바꿔 연 창을 닫은 뒤의 초점
   - PR 2: R7, R8([취소]·Esc·뒤로가기 각각, 글이 없으면 안 묻기, 저장하면 안 묻기, 뒤로가기 두 번)
   - PR 3: R5(같은 회원, 다른 회원, 로그인하지 않고 떠나기)
   - R6은 확인창이 떠 있는 동안 만료를 일으켜야 해서 단위 테스트로 보고, e2e로 가능하면 더한다
4. **검사가 실제로 막는지:** 정책을 뺀 키는 `pnpm type-check`, 금지한 자리의 직접 사용은 `pnpm lint`가 실패하는 출력을 남긴다.
5. **로컬 명령:** `pnpm type-check`, `pnpm test:related`, `pnpm lint`, `pnpm check:deps`, `pnpm check:docs`, 관련 e2e 스펙. PR 1은 `pnpm build:example`도 돌린다. 전체는 PR CI에서 본다.
6. **화면 확인:** PR마다 폰·데스크톱 녹화를 보여 준다.
7. **진행 순서:** PR마다 `plan-verifier` 대조 → CI 확인 → 사용자 병합 승인 → 배포 확인 → 다음 PR.

## 남은 것

- 새로 만드는 링크가 창 칸을 남기는 것은 자동으로 잡지 못한다. 절차 문서에 적고, 지금 있는 자리는 e2e로 지킨다.
- 폰의 댓글 입력 시트를 뒤로가기로 접는 일은 이슈 #590에 그대로 둔다.
- 폴더 이름·로그인 창을 닫을 때 묻는 것은 이번 범위가 아니다.
- 창 코드를 기다리는 동안의 로딩 표시는 넣지 않는다(사용자 결정).
