# 배열 값과 목록 함수·훅 이름을 복수형으로 되돌림

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #812 · 2026-12-21 대조 · 이탈 0 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 이 대조는 프론트엔드(PR 1)만 본 것이다. 백엔드(PR 2)는 BE #308에서 따로 대조했고(이탈 0 · 미구현 0) 2026-12-21에 병합됐다. 프론트의 순서 6단계(병합·배포 확인·정리)는 아직 하지 않았다
- 계획에 없던 변경(보강): 표의 14개에 없던 e2e 가짜 목록 함수 `fulfillPostList`도 같은 규칙으로 `fulfillPosts`로 바꿈(가짜 목록 함수는 15개)
- 계획에 없던 변경(보강): 명령 틀의 Query 훅 자리표시자 `useFetch<Entity>ListQuery`도 `useFetch<Entities>Query`로 바꿈
- 계획에 없던 변경(보강): 테스트의 지역 값 `commentList`(타입 `Comment[] | 'fail'`)도 `comments`로 바꿈
- 계획에 없던 변경(보강): 새 결정 항목이 가리키는 옛 기록을 "2026-09-08 항목" 대신 §18 각주와 2026-09-09 "엔티티 파일명 접두사" 항목의 결정 5로 적음. `DECISIONS.md`에 이 규칙을 다룬 2026-09-08 항목이 없다
- 계획에 없던 변경(보강): 문서 동기화 — `docs/COMMENT.md`의 줄 번호

<!-- plan-result:end -->

> 동작은 바꾸지 않고 이름만 바꾼다. 프론트는 `folderList` → `folders`, `fetchPostList` → `fetchPosts`처럼 `List`를 복수형으로 바꾸고,
> 백엔드는 12-20(#292)에 붙인 `List`·`Map`을 복수형으로 되돌린다. 저장소 2개, PR 2개다.

## Context

2026-12-21 대화에서 서버 응답 필드는 `folders`인데 그것을 받는 변수는 `folderList`라 "통일이 안 된다"는 지적이 나왔다.
Next.js 예제와 React·TanStack Query 문서를 조사한 뒤 사용자가 **"`List`가 아니라 복수형으로, Next.js와 똑같게"**로 정했다.

**지금 상황**

- 프론트: `docs/FE-ARCHITECTURE.md` §18이 엔티티 배열을 `<entity>List`로 부르게 한다(2026-09-08 #44, 글·댓글은 12-20 #803).
- 백엔드: `docs/BE-ARCHITECTURE.md` §3이 하나짜리와 짝인 여러 개짜리 함수 끝에 `List`·`Map`·`All`을 붙이게 하고,
  `NamingRulesTest`가 `s` 하나만 다른 함수 짝을 막는다(12-20 #292).

**사전 조사** (12-21, 저장소를 내려받아 `git grep`으로 셌다)

| 출처 | 확인한 것 |
| --- | --- |
| [vercel/commerce](https://github.com/vercel/commerce), [vercel/next-learn](https://github.com/vercel/next-learn) | 배열 값은 `products`·`invoices`, 함수는 `getProduct`/`getProducts`. commerce의 ts·tsx 145개에 `…List` 함수·변수는 0개이고 화면 부품만 `FilterList`·`CollectionList`다 |
| [React "Reusing Logic with Custom Hooks"](https://react.dev/learn/reusing-logic-with-custom-hooks) | 훅 이름 규칙은 `use` + 대문자뿐이다. 예시는 `useData`로 받은 값을 `cities`라 부른다 |
| [TanStack/query](https://github.com/TanStack/query) 문서·예제 | 훅은 `useTodos`·`useItems`이고 `use…List`는 0개다. 조회 함수는 `fetchPosts`(19곳)·`getPosts`(17곳)가 많지만 `fetchTodoList`(16곳)도 있다 |
| [.NET 설계 지침 "Names of Type Members"](https://learn.microsoft.com/en-us/dotnet/standard/design-guidelines/names-of-type-members) | 컬렉션 속성은 `List`·`Collection`을 붙인 단수형 대신 복수형으로 이름 짓게 한다 |

`fetchTodoList`가 있으니 `List`가 틀린 이름은 아니다. 이 저장소가 고르는 쪽이 복수형이라는 뜻이다.

**어떤 이름이 바뀌나** — 아래 그림이 구현 때 쓰는 판정 순서다.

```mermaid
flowchart TD
    A["이름에 List가 든 식별자"] --> B{"값의 타입이 배열인가"}
    B -- "예" --> P1["복수형으로 바꾼다<br/>folderList → folders"]
    B -- "아니오" --> C{"엔티티 여러 개를 서버에서 가져오거나<br/>미리 가져오거나 캐시에 심고 치우거나<br/>그 요청을 흉내 내는 함수·훅인가"}
    C -- "예" --> P2["복수형으로 바꾼다<br/>fetchPostList → fetchPosts<br/>mockPostList → mockPosts"]
    C -- "아니오" --> K["그대로 둔다<br/>화면 부품과 그 훅, 응답 타입과 그 객체,<br/>캐시 키, 문구 키, 화면 상태"]
```

**완료 조건**

- 프론트: 아래 표의 옛 이름이 `src`·`e2e`·고칠 문서·`.claude/commands`에 남아 있지 않다("그대로 두는 것" 제외).
  타입이 배열인데 이름이 `List`·`_LIST`로 끝나는 식별자가 0개다.
- 백엔드: 옛 이름 넷이 계획 문서 밖에 남아 있지 않고, `s` 짝을 막던 검사와 그 도우미가 없다.
- 두 저장소의 머지 게이트 검사가 통과한다. 테스트의 기대값, API 스펙, 캐시 키 값, 화면은 그대로다.
- 병합은 사용자 승인 뒤에 한다.

## 대화와 달라진 점

없음

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 이름 방식 | 복수형 (**사용자**, 12-21 대화) | 기각: `List` 유지(#44·#803). 기각: 변수만 복수형으로 하고 함수는 `List`로 두기(Claude가 먼저 추천했던 안). 근거는 위 사전 조사 |
| 프론트 범위 | ① 배열 값 ② 목록을 가져오는 함수·훅 (**사용자**, 12-21 대화) | ③ 화면 부품·응답 타입은 그대로 두기로 함 |
| 테스트의 가짜 목록 함수 | 바꾼다 (**사용자**, 12-21 질문 카드) | 기각: 그대로 두기. `mockPostList`와 이미 복수형인 `mockComments`가 섞인 채 남는다 |
| 가짜 목록 함수 개수 | 14개 (Claude) | 카드에서는 12개라고 했다. `PostList.test.tsx`에서 같은 종류 2개(`mockSlowCategoryList`·`mockSlowHideBotsList`)를 더 찾아 함께 바꾼다 |
| 백엔드 #292 | 여러 개짜리 함수 끝의 `List`·`Map`만 되돌림 (**사용자**, 12-21 질문 카드) | `to…`·`from` 규칙, `toResponse`, `requireAllVisible`·`requireCanAddAll`은 유지. `s`만 다른 짝을 막던 검사는 지운다 |
| 무엇을 배열로 보나 | 타입이 배열인 변수·인자·반환 필드·객체 키. 엔티티가 아닌 `categoryOptionList`와 e2e 상수 `POST_LIST`·`COMMENT_LIST`도 포함 (Claude) | 글자가 아니라 타입으로 가른다. 일부만 남기면 "배열은 복수형"이라는 규칙에 예외가 생긴다 |
| 목록 응답 객체를 담은 값 | 그대로 (Claude) | `previousFolderList`는 배열이 아니라 `BookmarkFolderListResponse`다. 복수형으로 바꾸면 `previousFolders.folders.map(…)`이 된다. 타입 이름을 그대로 두기로 한 ③을 따른다 |
| 캐시 키 | 그대로 (**사용자**, 12-21 "캐시 이름은 그대로") | `postKeys.lists()`, `erroredLists`, `bookmarkFolderKeys.list()` |
| 캐시를 치우고 심는 훅·함수 | 복수형 (Claude) | 댓글 쪽 셋은 #803 전 이름으로 돌아간다. `useRemoveErroredPostListsOnLeave`는 #803 전부터 `Lists`였지만 같은 가족이라 함께 맞춘다. 기각: 이것만 남기기(같은 종류 훅 셋이 두 모양이 된다) |
| Query 훅의 `Fetch` | 지금 모양에서 `List`만 바꾼다 (Claude) | `Fetch`를 넣고 빼는 것은 12-20에 사용자가 정했다. `useSuspenseCommentListQuery` → `useSuspenseCommentsQuery` |
| 기능 문서의 "마지막 검토" | 프론트 기능 문서는 그대로, `BE-ARCHITECTURE.md`는 갱신 (Claude) | #803이 이름만 바꾼 문서의 날짜를 건드리지 않았다. 백엔드 문서는 규칙 절 자체를 고친다 |
| 옛 기록 | 고치지 않는다 (공통 지침 "기록") | `DECISIONS.md` 옛 항목·`CHANGELOG.md`·옛 계획 본문은 그대로 두고, 새 결정 항목과 옛 계획 두 개의 결과 블록 `대체됨`으로 잇는다 |
| 공용 UI 패키지 | 대상 없음 | `packages/ui/src`·`examples`에 `…List` 배열·함수가 없다(`classList`뿐). changeset이 필요 없다 |

새로 만드는 훅·함수·부품은 없다.

### 비슷한 이름 확인

| 새 이름 | 비슷한 기존 이름 | 판단 |
| --- | --- | --- |
| `useBookmarkFoldersQuery` | `useBookmarkFolders`(`features/bookmark/toggle/hooks/useBookmarkFolders.ts:27`) | `Query` 한 낱말 차이다. 레이어가 다르고(entities / features) 대화에서 두 번 알린 뒤 진행하기로 했다 |
| `postApi.fetchPosts` | `TEXTS.messages.error.fetchPosts` | 철자가 같지만 문구 키다. 그 요청이 실패했을 때의 문구라 뜻이 이어진다 |
| `fetchBookmarkFolders` | `clearBookmarkFolders`, 타입 `BookmarkFoldersResponse` | 동사와 종류가 달라 구분된다. 타입은 이번에 바꾸지 않는다 |
| `mockComments`(`src` 테스트의 지역 함수) | `mockComments`(`e2e/mocks/comment.mock.ts:12`) | 서로 다른 파일이고 같은 일을 한다 |
| `mockPostPages` | `mockPostsPaged` | 앞은 `src` 테스트, 뒤는 e2e다 |
| `myComments`(e2e 배열) | `TEXTS.buttons.myComments`, `failed-query-reentry.spec.ts`의 지역 변수 | 같은 파일에 함께 있지 않다 |
| `folders`·`posts`·`comments` | 서버 응답 필드 `folders` | 일부러 같게 한다. `const folderList = data.folders`가 `const { folders } = data`가 된다 |
| 백엔드 `toResponses`, `countByPostIds` | `toResponse`, `countByPostId` | `s` 하나 차이다. 12-20에 막으려던 모양이고, 이번에 사용자가 Next.js의 `getProduct`/`getProducts`처럼 받아들이기로 했다 |

### 뒤집힌 전제

| 발견 | 그래서 바뀐 것 |
| --- | --- |
| #803은 "배열은 `List`로 통일"을 전제로 글·댓글까지 넓혔다 | 규칙을 뒤집는다. #803이 바꾼 이름은 대부분 그 전 이름으로 돌아간다 |
| #292는 "`s` 한 글자 차이는 헷갈린다"를 전제로 했다 | 검사를 지우고 이름 넷을 복수형으로 되돌린다 |
| 백엔드 변수는 이미 모두 복수형이다(`…List` 변수·인자 0개) | 백엔드는 함수 이름 넷과 검사·문서만 고친다 |

### 위험 관리

- **같은 범위에서 이름이 겹침** — `folders`·`posts`·`comments`가 이미 39곳에 선언돼 있다. 타입 검사와 린트가 잡고, 겹치면 구조분해나
  직접 참조로 푼다.
- **바꾸면 안 되는 이름까지 바뀜** — 이름별 목록으로 단어 단위 치환만 한다. 끝난 뒤 남은 `List` 식별자를 전부 뽑아 "그대로 두는 것"
  표와 대조한다.
- **주석·문서·문자열** — 타입 검사가 못 잡아 검색으로 한 번 더 본다.
- **다른 세션과 겹침** — 프론트 `sentence-text-form-alert` 워크트리가 `FE-ARCHITECTURE.md`·`DECISIONS.md`·색인·
  `CommentComposer.test.tsx`를, 백엔드 `skip-reverify`·`spring-boot-4`가 `BE-ARCHITECTURE.md`·`PostServiceTest.kt`를 고치고 있다.
  먼저 병합된 쪽 위로 rebase하고 다른 워크트리는 건드리지 않는다.
- **백엔드 이름 규칙을 정하는 다른 세션** — 옛 규칙으로 이름을 지을 수 있다. 승인 직후 메모리 `be-naming-rules-user-owned.md`에
  이번 결정을 적는다(저장소 밖 파일).

## 세부 계획

### 프론트엔드 (PR 1)

#### 목록을 가져오는 함수·훅 (21개)

| 위치 | 기존 | 신규 |
| --- | --- | --- |
| `src/entities/post/api/` | `fetchPostList` | `fetchPosts` |
| 〃 | `useSuspenseFetchPostListQuery` | `useSuspenseFetchPostsQuery` |
| 〃 | `usePrefetchPostList` | `usePrefetchPosts` |
| 〃 | `postListInfiniteOptions` | `postsInfiniteOptions` |
| `src/entities/post/hooks/` (파일 2개 `git mv`) | `useRemoveErroredPostListsOnLeave` | `useRemoveErroredPostsOnLeave` |
| `src/entities/comment/api/` | `fetchCommentList` | `fetchComments` |
| 〃 | `fetchMyCommentList` | `fetchMyComments` |
| 〃 | `useSuspenseCommentListQuery` | `useSuspenseCommentsQuery` |
| 〃 | `useSuspenseMyCommentListInfiniteQuery` | `useSuspenseMyCommentsInfiniteQuery` |
| 〃 | `usePrefetchCommentList` | `usePrefetchComments` |
| 〃 | `prefetchCommentList` | `prefetchComments` |
| 〃 | `seedEmptyCommentList` | `seedEmptyComments` |
| `src/entities/comment/hooks/` (파일 4개 `git mv`) | `useRemoveErroredCommentListOnLeave` | `useRemoveErroredCommentsOnLeave` |
| 〃 | `useRemoveErroredMyCommentListOnLeave` | `useRemoveErroredMyCommentsOnLeave` |
| `src/entities/bookmark/folder/api/` | `fetchBookmarkFolderList` | `fetchBookmarkFolders` |
| 〃 | `fetchBookmarkFolderPostList` | `fetchBookmarkFolderPosts` |
| 〃 | `useBookmarkFolderListQuery` | `useBookmarkFoldersQuery` |
| 〃 | `prefetchBookmarkFolderList` | `prefetchBookmarkFolders` |
| 〃 | `useBookmarkFolderPostListInfiniteQuery` | `useBookmarkFolderPostsInfiniteQuery` |
| 〃 | `prefetchBookmarkFolderPostList` | `prefetchBookmarkFolderPosts` |
| 〃 | `bookmarkFolderPostListInfiniteOptions` | `bookmarkFolderPostsInfiniteOptions` |

쓰는 쪽과 주석, 테스트의 `describe` 문구에 적힌 이름도 함께 고친다.

#### 배열 값 (18개)

| 기존 | 신규 | 기존 | 신규 |
| --- | --- | --- | --- |
| `folderList` | `folders` | `postList` | `posts` |
| `recentFolderList` | `recentFolders` | `rowPostList` | `rowPosts` |
| `visibleFolderList` | `visibleFolders` | `commentList` | `comments` |
| `filteredFolderList` | `filteredFolders` | `previousCommentList` | `previousComments` |
| `usedFolderList` | `usedFolders` | `serverCommentList` | `serverComments` |
| `orderedFolderList` | `orderedFolders` | `seededCommentList` | `seededComments` |
| `pinnedFolderList` | `pinnedFolders` | `myCommentList` | `myComments` |
| `unpinnedFolderList` | `unpinnedFolders` | `categoryOptionList` | `categoryOptions` |
| `POST_LIST`(e2e 상수) | `POSTS` | `COMMENT_LIST`(e2e 상수) | `COMMENTS` |

- 변수, 함수 인자, 훅 반환 필드, 구조분해값, 객체 키(예: `bookmark-folder-remove-scene.ts`의 `postList:` 옵션)가 모두 대상이다.
- 서버 필드를 받으며 이름을 갈아 끼우던 4곳(`useBookmarkFolderSelect.ts:47`, `usePostCreateBookmarkFolderField.ts:59`,
  `useBookmarkPage.ts:47`, `useFolderSections.ts:22`)은 `data.folders`를 그대로 받는 모양이 된다.
- 표에 없는 배열이 아래 "순서" 2단계의 목록에서 나오면 같은 규칙으로 바꾸고 결과 블록에 적는다. 배열인지 판단이 갈리면 멈추고 묻는다.

#### 테스트의 가짜 목록 함수 (14개)

| 기존 | 신규 | 기존 | 신규 |
| --- | --- | --- | --- |
| `mockPostList` | `mockPosts` | `mockBookmarkFolderList` | `mockBookmarkFolders` |
| `mockPostListPaged` | `mockPostsPaged` | `mockPostListWithCommentCount` | `mockPostsWithCommentCount` |
| `mockGatedPostList` | `mockGatedPosts` | `mockRecordedPostList` | `mockRecordedPosts` |
| `mockPostListWithThumbnail` | `mockPostsWithThumbnail` | `mockPostListWithLikedLimit` | `mockPostsWithLikedLimit` |
| `mockPostListRejectingGuestScope` | `mockPostsRejectingGuestScope` | `mockDelayedPostList` | `mockDelayedPosts` |
| `mockPostListPages` | `mockPostPages` | `mockCommentList` | `mockComments` |
| `mockSlowCategoryList` | `mockSlowCategoryPosts` | `mockSlowHideBotsList` | `mockSlowHideBotsPosts` |

정의는 `e2e/mocks/post.mock.ts`·`e2e/mocks/bookmark-folder.mock.ts`와 각 테스트 파일의 지역 함수다. 기대값은 바꾸지 않는다.

#### 그대로 두는 것

| 종류 | 예 | 이유 |
| --- | --- | --- |
| 화면 부품과 그 훅 | `PostList`, `CommentList`, `BookmarkPostList`, `MobileFolderList`, `usePostList`, `useCommentList`, `usePostListFilter` | 사용자 결정 ③. 화면의 목록을 가리킨다 |
| 응답·요청 타입 | `PostListResponse`, `BookmarkFolderListResponse`, `MyCommentListResponse`, `PostListRequest`, `PostListPayload`, `toPostListPayload` | 사용자 결정 ③ |
| 목록 응답 객체를 담은 값과 만드는 함수 | `mockPostListResponse`, `mockBookmarkFolderListResponse`, `previousFolderList`, `seedFolderList`, `folderListResponse`, `seededList`, `previousLists`, `mockListResponse`, `mockFolderListResponse`, `mockListFailure`, e2e `postList(count)` | 배열이 아니라 `…ListResponse` 객체다 |
| 캐시 키와 테스트의 캐시 심기 | `postKeys.lists()`, `erroredLists`, `erroredList`, `bookmarkFolderKeys.list()`, `seedList`, `seedLikeList`, `seedDetailAndList` | 사용자 결정(캐시 이름은 그대로) |
| 주소·서버 필드 | `/bookmark/folders/…`, `data.folders`, `content`, `replies` | 서버가 정한다 |
| 화면 상태와 그 처리기, 문구 키, DOM | `isFolderListFailed`, `retryFolderList`, `goToFolderList`, `waitForFolderList`, `isMobileListMode`, `isListOpen`, `folderListRef`, `NARROW_LIST`, `myList`, `backToList`, `classList` | 배열도 조회 함수도 아니다 |
| 옛 기록과 생성물 | `DECISIONS.md` 옛 항목, `CHANGELOG.md`, `HISTORY.md`, 옛 계획 본문, `openapi.gen.ts`, `pages-site/floorplan/index.html` | 당시 기록이거나 따로 만드는 파일이다 |

#### 문서·지침

| 위치 | 변경 내용 |
| --- | --- |
| `docs/FE-ARCHITECTURE.md` §18 1631행 | `<Entity>[]` 배열 행의 규칙을 `<entity>List`에서 복수형(`posts`, `folders`)으로 |
| 〃 1635행 각주 | 다시 쓴다: 배열 값과 목록 함수·훅은 복수형, `List`가 남는 곳(위 표), 2026-09-08 규칙을 뒤집었다는 것과 결정 기록 링크 |
| 〃 1619행 "Query 훅" 행, 740행 예제 | 예시 이름을 새 이름으로 |
| `docs/POST.md`, `docs/COMMENT.md`, `docs/BOOKMARK.md`, `docs/PERFORMANCE.md`, `docs/SEARCH.md`, `docs/TESTING.md` | 본문의 옛 이름과 파일 경로를 새 이름으로 |
| `.claude/commands/add-entity-api.md` 41·137행, `.claude/commands/new-domain.md` 80·176행 | 틀의 `fetch<Entity>List`를 복수형 자리표시자로 바꾸고 뜻을 한 줄 적는다 |
| `.claude/commands/code-review.md` | 옛 이름 예시가 있으면 새 이름으로 |
| `docs/DECISIONS.md` (새 항목) | 규칙을 뒤집은 결정, 기각한 두 안과 이유, 사전 조사 출처, 정해진 경로(12-21 대화·카드). 2026-09-08 항목을 가리킨다 |
| `scripts/lib/decision-topics.json` | 새 항목의 주제 한 줄 |
| `docs/plans/2026-12-21-plural-naming.md` (신규) | 이 계획의 사본. 백엔드에도 같은 사본을 둔다 |
| `docs/plans/2026-12-20-post-comment-list-naming.md` 결과 블록 | `대체됨` 한 줄을 덧붙인다 |
| `docs/DECISIONS-INDEX.md`, `docs/PLANS-INDEX.md` | `pnpm docs:index`로 다시 만든다 |

`CHANGELOG.md`에는 적지 않는다. 사용자가 느끼는 동작이 바뀌지 않는 refactor다.

### 백엔드 (PR 2)

| 위치 | 기존 | 신규 |
| --- | --- | --- |
| `domain/post/PostResponseAssembler.kt`와 쓰는 곳(`PostService`, `PostCandidateService`) | `toResponseList` | `toResponses` |
| `domain/post/PostCommentPort.kt`, `domain/comment/CommentCountAdapter.kt`와 쓰는 곳 | `countMapByPostId` | `countByPostIds` |
| `domain/post/PostInteractionPort.kt`, `domain/interaction/PostInteractionAdapter.kt`와 쓰는 곳 | `findSummaryMap` | `findSummaries` |
| `domain/member/MemberService.kt`와 쓰는 곳(`CommentService` 등) | `findProfileMap` | `findProfiles` |

| 위치 | 변경 내용 |
| --- | --- |
| 테스트 3개(`PostResponseAssemblerTest`, `MemberServiceTest`, `CommentServiceTest`) | 호출하는 이름과 테스트 제목 속 이름을 맞춘다. 단언은 그대로다 |
| `architecture/NamingRulesTest.kt` 114행부터 | `하나짜리와 여러 개짜리 함수를 s만으로 가르지 않는다` 검사와 그 위 주석을 지운다 |
| 〃 174행, 클래스 주석 | 이 검사만 쓰던 `differsOnlyByOneS`와 주석의 해당 문장 둘을 지운다 |
| `docs/BE-ARCHITECTURE.md` §2 215행 | 검사 표에서 그 행을 지운다 |
| 〃 §3 346~358행 | "이름 끝" 단락과 표를 "여러 개짜리 함수는 복수형으로 쓴다"로 바꾼다. `…All`은 지금 있는 이름의 설명으로 남긴다. "막는 검사" 불릿에서 `s` 짝 문장을 뺀다 |
| 〃 790·794행, §10 1005행, 10행 | 함수 이름, 체크 항목, "마지막 검토"를 맞춘다 |
| `docs/ACCOUNT-DELETION.md` 264행 | `toResponseList` → `toResponses` |
| `docs/plans/2026-12-20-single-many-naming.md` 결과 블록 | `대체됨` 한 줄을 덧붙인다 |
| `docs/plans/2026-12-21-plural-naming.md` (신규) | 이 계획의 사본 |

API 스펙, DB, 컨트롤러 함수 이름은 건드리지 않는다.

### 순서

1. 승인 직후 메모리 `be-naming-rules-user-owned.md`를 고친다.
2. 프론트 워크트리를 만든다(`test -s .env`, `pnpm install`). 스크래치패드 스크립트(TypeScript 타입 정보 사용, 저장소에 넣지 않음)로
   "타입이 배열인데 이름이 `List`·`_LIST`로 끝나는 식별자"를 전부 뽑아 위 표와 대조한다.
3. 함수·훅과 파일 이름 → `pnpm type-check`. 배열 값 → `pnpm type-check`. 테스트의 가짜 함수 → `pnpm type-check`.
4. 문서·지침·결정 기록·계획 사본·색인을 고친다 → 아래 검증 → `plan-verifier` 대조 → PR 1.
5. 백엔드 워크트리를 만든다(`git -C <BE> worktree add`, `./scripts/worktree-bootstrap.sh`). 이름 넷 → 검사 삭제 → 문서 → 검증 →
   `plan-verifier` 대조 → PR 2.
6. 두 PR의 CI를 확인하고 보고한다. 사용자 승인 뒤 squash 병합 → 배포 워크플로 성공 확인 → 워크트리 정리.

두 PR은 서로 기다리지 않는다. 주고받는 데이터가 바뀌지 않아 배포 순서가 없다.

## 영향 범위

- **프론트**: `src`·`e2e` 151개 파일 731줄(화면에 실리는 코드 43개, 나머지는 테스트·e2e·목). 문서 8개, 명령 틀 3개, 계획 2개, 색인 2개와
  주제 목록 1개.
- **백엔드**: 코드·테스트 13개 파일(이름을 쓰는 12개와 `NamingRulesTest`), 문서 2개, 계획 2개.
- **그대로인 것**: API 요청과 응답, 캐시 키, 화면, 공용 UI 패키지, DB.
- **배포**: 두 저장소 모두 소스가 바뀌어 배포 워크플로가 돈다. 병합 뒤 성공을 확인한다.
- **PR 크기**: 프론트 PR이 크다. 이름만 바뀐 것임을 아래 "이름 외 차이" 확인으로 증명한다.

## 검증 방법

| 확인 | 방법 |
| --- | --- |
| 프론트 타입·린트·서식·의존성 | `pnpm check` |
| 프론트 단위·화면 테스트 | `pnpm test` |
| 문서 속 경로·줄 번호·이름 | `pnpm check:docs` |
| 실제 화면 흐름 | `pnpm test:e2e` 전체. 도는 동안 파일을 고치지 않는다 |
| 옛 이름이 남았는지 | `git grep -nwE "<옛 이름 전부>" -- src e2e docs .claude`의 결과가 "그대로 두는 것"뿐인지 |
| 배열에 `List`가 남았는지 | 순서 2단계의 스크립트를 다시 돌려 0개인지 |
| 남은 `List`가 모두 허용된 종류인지 | `List`가 든 식별자를 전부 뽑아 "그대로 두는 것" 표와 대조 |
| 이름 외 차이가 없는지 | `origin/main`의 파일에 이름 표를 그대로 적용한 결과와 작업 트리를 공백을 빼고 비교(스크래치패드 스크립트) |
| 백엔드 | `./gradlew ktlintCheck test`. 통합 테스트·`api-compat`·`serving-path`는 PR CI로 확인 |
| 백엔드 옛 이름 | `git grep -nwE "toResponseList\|countMapByPostId\|findSummaryMap\|findProfileMap" -- src docs`가 계획 문서뿐인지 |

새 테스트는 만들지 않는다. 동작이 그대로라 기존 테스트가 기대값 변경 없이 통과하는 것이 증거다. 화면 변화가 없어 녹화도 하지 않는다.

## 남은 것

- **계획 B (별도)**: 백엔드의 `FolderResponse`·`getFolders` 같은 이름을 프론트처럼 `BookmarkFolder…`로 맞추는 일. OpenAPI 스키마 이름이
  바뀌는 계약 변경이라 이 계획을 끝낸 뒤 따로 세운다.
- 응답 타입 이름(`PostListResponse` 등)과 화면 부품 이름은 이번 범위 밖이다. Next.js 예제는 타입도 복수형이지만 12-21에 그대로 두기로 했다.
- "배열 이름에 `List`를 쓰지 않는다"를 막는 린트는 이번에 넣지 않는다.
- 저장소 밖 코드 지도(floorplan)와 공개본의 이름은 다음 "평면도 업데이트" 때 맞춰진다.
