# 글·댓글 배열 이름을 `<entity>List`로 통일

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #803 · 2026-12-20 대조 · 이탈 0 · 미구현 0 · 미구현 1건은 병합 전에 보완함 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 미구현 → 보완함: e2e의 글·댓글 배열 상수 `POSTS`(`comment-copied-link.spec.ts`)와 `COMMENTS`(`comment-action-row.mobile.spec.ts`)가 옛 이름으로 남아 있어 `POST_LIST`·`COMMENT_LIST`로 바꿈
- 계획에 없던 변경(보강): 문서 동기화 — `docs/POST.md`가 가리키던 배열 이름 `posts` 네 곳도 `postList`로 맞추고, `docs/FE-ARCHITECTURE.md` §18 "Query 훅" 행에서 더는 맞지 않는 과거 이름 설명을 뺌
- 계획에 없던 변경(보강): 문서 동기화 — `useCommentList.ts`가 길어져 밀린 `docs/COMMENT.md`의 줄 번호 세 곳
- 대체됨: `docs/plans/2026-12-21-plural-naming.md`(#812) — 사용자 결정으로 배열 값과 목록 함수·훅 이름을 `List`에서 복수형으로 되돌림. 이 계획이 바꾼 이름은 대부분 그 전 이름으로 돌아갔다

<!-- plan-result:end -->

> 동작은 바꾸지 않고 이름만 바꾼다. `posts`·`comments`와 그것을 가져오는 함수·훅이 대상이다.

<!-- no-diagram: 이름만 바꾸는 작업이라 흐름이나 구조가 달라지지 않는다 -->

## Context

`docs/FE-ARCHITECTURE.md` §18은 엔티티 배열을 `<entity>List`로 부르기로 정했다(2026-09-08, #44). 폴더는 그때 `folderList`로 맞췄다.
글·댓글은 `docs/DECISIONS.md`에 "별도 PR에서 처리 예정"으로 남았고, 지금도 `posts`·`comments`를 쓴다.

조회 함수도 갈려 있다. 글은 `fetchPostList`·`usePrefetchPostList`인데 댓글은 `getComments`·`usePrefetchComments`다.

**완료 조건**

- 아래 "전 → 후" 표의 옛 이름이 `src`·`e2e`와 고칠 문서 6개에 남아 있지 않다(바꾸지 않는 것 제외).
- `pnpm check`, `pnpm test`, `pnpm check:docs`, 관련 e2e가 통과한다.
- 테스트의 기대값, API 주소, 쿼리 키 값, 화면은 그대로다.

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 범위 | 배열 변수와 조회 함수·훅까지 (**사용자 결정**, 질문 카드) | 배열 변수만 바꾸면 `commentList`를 `useSuspenseComments`에서 꺼내게 되어 두 방식이 계속 섞인다 |
| 훅 이름 길이 | `useSuspenseCommentListQuery`처럼 `Fetch`를 뺀다 (**사용자 결정**, 길다는 지적 뒤 다시 고름) | 문서 표준은 `useFetch<Entity>Query`지만 `useSuspenseFetchCommentListQuery`는 32자다. `Fetch` 없는 선례로 `useBookmarkFolderListQuery`가 있다. `Query`까지 빼면 화면용 훅 `useCommentList`와 헷갈린다 |
| 이미 긴 글 쪽 훅 | `useSuspenseFetchPostListQuery`는 그대로 둔다 (Claude) | 이미 `List`가 들어 있어 이번 목적과 무관하다 |
| `get` → `fetch` | `fetchCommentList`·`fetchMyCommentList` (카드의 표로 보여 준 뒤 사용자가 고름) | 글·폴더·계정의 조회 함수가 모두 `fetch*`다 |
| 내 댓글 화면의 배열 | `commentList` (Claude) | `BookmarkFolder[]`를 `folderList`로 줄여 부르는 선례를 따른다 |
| 무엇을 배열로 보나 | 값의 타입이 `Post[]`·`Comment[]`·`MyComment[]`인 변수·인자·반환 필드 (Claude) | 글자만 보고 바꾸면 응답 객체나 훅 결과까지 바뀐다 |
| 비슷한 이름 확인 | 겹치는 이름 없음 | `origin/main`에서 새 이름을 검색했다. `postList`는 `e2e/bookmark-sidebar-sticky.spec.ts`의 지역 함수 하나뿐이고 서로 다른 파일이다. `fetchBookmarkFolderList`(폴더 목록)와 `fetchBookmarkFolderPostList`(폴더 속 글)는 `Post`로 구분한다 |

새로 만드는 훅·함수·부품은 없다.

## 세부 계획

### 전 → 후: 배열 변수

| 위치 | 전 | 후 |
| --- | --- | --- |
| `post.queries.ts`·`bookmark-folder.queries.ts`의 `select` 반환 필드, `usePostList.ts`, `PostList.tsx`, `useBookmarkPostList.ts`, `BookmarkPostList.tsx` | `posts` | `postList` |
| `PostList.tsx`, `BookmarkPostList.tsx` | `rowPosts` | `rowPostList` |
| `comment.queries.ts`, `comment.util.ts`, `interaction.queries.ts`, `useCommentList.ts`, `CommentList.tsx`, `useMyCommentList.ts`, `MyCommentList.tsx` | `comments` | `commentList` |
| `comment.queries.ts`, `interaction.queries.ts` | `previousComments` | `previousCommentList` |

### 전 → 후: 조회 함수·훅

| 위치 | 전 | 후 |
| --- | --- | --- |
| `src/entities/comment/api/comment.api.ts` | `getComments` | `fetchCommentList` |
| 〃 | `getMyComments` | `fetchMyCommentList` |
| `src/entities/comment/api/comment.queries.ts` | `useSuspenseComments` | `useSuspenseCommentListQuery` |
| 〃 | `useSuspenseMyCommentsInfiniteQuery` | `useSuspenseMyCommentListInfiniteQuery` |
| 〃 | `usePrefetchComments` | `usePrefetchCommentList` |
| 〃 | `prefetchComments` | `prefetchCommentList` |
| 〃 | `seedEmptyComments` | `seedEmptyCommentList` |
| `src/entities/comment/hooks/` (파일 이름도 `git mv`, 테스트 파일 포함 4개) | `useRemoveErroredCommentsOnLeave` | `useRemoveErroredCommentListOnLeave` |
| 〃 | `useRemoveErroredMyCommentsOnLeave` | `useRemoveErroredMyCommentListOnLeave` |
| `src/entities/bookmark/folder/api/bookmark-folder.api.ts` | `fetchBookmarkFolderPosts` | `fetchBookmarkFolderPostList` |
| `src/entities/bookmark/folder/api/bookmark-folder.queries.ts` | `prefetchBookmarkFolderPosts` | `prefetchBookmarkFolderPostList` |
| 〃 | `useBookmarkFolderPostsInfiniteQuery` | `useBookmarkFolderPostListInfiniteQuery` |
| 〃 (파일 안에서만 씀) | `bookmarkFolderPostsInfiniteOptions` | `bookmarkFolderPostListInfiniteOptions` |

쓰는 쪽(`AppRoutes.tsx`, `usePostCard.ts`, `useFolderSidebar.ts`, `useMyCommentCard.ts` 등)과 주석 속 이름도 함께 고친다.

### 테스트·e2e

- 바뀐 이름을 쓰는 곳을 고치고, `Post[]`·`Comment[]`·`MyComment[]` 변수도 같은 규칙으로 바꾼다(예: `serverComments` → `serverCommentList`).
- 기대값은 바꾸지 않는다. `result.current.data?.posts`처럼 필드 이름만 `postList`로 바뀐다.
- `describe`에 적힌 함수 이름도 새 이름으로 맞춘다.

### 문서

| 위치 | 변경 내용 |
| --- | --- |
| `docs/COMMENT.md`, `docs/POST.md`, `docs/BOOKMARK.md`, `docs/PERFORMANCE.md` | 본문의 옛 함수·훅 이름과 파일 경로를 새 이름으로 |
| `docs/FE-ARCHITECTURE.md` §18 "Query 훅" 행 | 예시 이름 갱신. 목록 조회의 기존 형태로 `useSuspense<Entity>ListQuery`를 더함 |
| `.claude/commands/code-review.md` 35행 | 예시 `useSuspenseComments`를 새 이름으로 |
| `docs/plans/2026-12-20-post-comment-list-naming.md` (신규) | 이 계획의 사본. 커밋 뒤 `pnpm docs:index`로 색인 재생성 |

`CHANGELOG.md`에는 적지 않는다. 사용자가 느끼는 동작이 바뀌지 않는 refactor다.

### 바꾸지 않는 것

| 이름 | 이유 |
| --- | --- |
| `/bookmark/folders/{folderKey}/posts`, `/my/comments`, `#comments` | 주소 |
| `categories`, `replies`, `folders`, `content` | 서버 응답의 필드 이름 |
| 쿼리 키 값 `'comments'`·`'posts'`, `bookmarkFolderKeys.posts` | 캐시 이름 |
| `previousFolderPosts` | `[쿼리 키, 데이터]` 묶음의 배열이다. 글 배열이 아니다 |
| `countComments`, `updateCommentsRecursively`, `handlePrefetchDetailWithComments`, `isAwaitingComments` | 동작·상태 이름 |
| 북마크 화면 영역 이름 `'posts'`, 문구 키 `TEXTS.buttons.myPosts` | 배열이 아니다 |
| `openapi.gen.ts`·`openapi.json`의 `getComments`, `docs/COMMENT.md` 554행의 `CommentService.getComments` | 백엔드 이름 |
| `docs/plans/`의 옛 계획, `docs/DECISIONS.md`, `CHANGELOG.md`의 옛 항목 | 당시 기록 |
| `pages-site/floorplan/index.html` | 따로 다시 만드는 생성물 |

### 순서

1. `origin/main`에서 새 워크트리를 만들고 `test -s .env`, `pnpm install`.
2. 함수·훅과 파일 이름을 바꾼다 → `pnpm type-check`.
3. 배열 변수를 바꾼다 → `pnpm type-check`.
4. 문서를 고치고 계획 사본과 색인을 더한다.
5. 아래 검증 → `plan-verifier` 대조 → PR. 병합은 사용자 승인 뒤에 한다.

## 영향 범위

- 테스트 제외 소스 21개 파일, 관련 테스트·e2e, 문서 6개. PR 하나로 한다.
- API 요청, 캐시 키, 화면, 공용 UI 패키지(`packages/ui`)는 그대로라 changeset이 필요 없다.
- **놓치기 쉬운 곳**: 타입 검사는 주석·문서·문자열 속 이름을 잡지 못한다. 그래서 검색으로 한 번 더 확인한다.
- **다른 작업과 겹침**: 열린 워크트리 `retry-time-as-clock-time`이 `comment.util.ts`·`docs/COMMENT.md`·`docs/POST.md`를,
  `sentence-wrap-rule`이 `docs/FE-ARCHITECTURE.md`를 고치고 있다. 먼저 병합된 쪽 위로 rebase하고, 다른 워크트리는 건드리지 않는다.

## 검증 방법

| 확인 | 방법 |
| --- | --- |
| 타입·린트·서식·의존성 | `pnpm check` |
| 단위·화면 테스트 | `pnpm test` |
| 문서 속 경로와 이름 | `pnpm check:docs` |
| 옛 이름이 남았는지 | `git grep -nwE "<옛 이름 전부>" -- src e2e docs .claude`의 결과가 "바꾸지 않는 것"뿐인지 확인 |
| 기대값을 안 바꿨는지 | 테스트 diff에서 이름 외의 변경이 없는지 확인 |
| 실제 화면 흐름 | `pnpm test:e2e` (피드, 북마크, 댓글, 내 댓글 포함) |

`pnpm check`와 `pnpm check:docs`는 함께 돌리고, `pnpm test`와 e2e는 부하로 결과가 흔들리지 않게 하나씩 돌린다. e2e가 도는 동안에는
파일을 고치지 않는다. 새 테스트는 만들지 않는다. 동작이 그대로라 기존 테스트가 그대로 통과하는 것이 증거다. 화면 변화가 없어
녹화도 하지 않는다.

## 남은 것

- `bookmark-folder.queries.ts` 173행은 응답의 `folders`를 그대로 꺼내 쓴다. 글·댓글이 아니어서 이번 범위에 넣지 않았다.
- `<entity>List` 규칙을 자동으로 막는 린트는 이번에 만들지 않는다.
