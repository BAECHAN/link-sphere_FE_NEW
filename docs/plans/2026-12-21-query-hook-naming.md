# 조회 훅 이름에서 `Fetch`를 빼고 `usePostDelete`를 `useDeletePost`로 맞춤

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #848 · 2026-12-21 대조 · 이탈 1 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 이탈(사용자 승인): 그대로 두기로 한 `docs/DECISIONS.md`에서 글 삭제 훅의 파일 경로 한 곳을 새 이름으로 고침. 파일을 옮겨 옛 경로를 두면 문서 검사가 실패함

<!-- plan-result:end -->

> 동작은 바꾸지 않고 이름만 바꾼다. 조회 훅 6개, API 함수 1개, 기능 훅 1개다. 같은 기준을 문서에 적고, 조회 훅 이름은 린트로 막는다. 프론트엔드 PR 1개다.

## Context

- **조회 훅** — 서버 데이터를 읽는 훅 12개 중 6개는 `useFetch…Query`, 6개는 `Fetch`가 없다. `docs/FE-ARCHITECTURE.md` §18은 `useFetch<Entity>Query`를
  표준이라 적었지만, 12-21에 더한 알림함 훅(#842)도 따르지 않았다. 문서만으로는 지켜지지 않았다.
- **기능 훅** — 사용자 동작을 실행하는 훅 19개 중 18개가 `useDeleteComment`처럼 동사가 먼저인데 `usePostDelete`만 대상이 먼저다. §18에는
  `use<FeatureName>`이라고만 적혀 있어, 적힌 규칙이 아니라 관례에서 벗어난 이름이다.

**지금 상황** (FE `origin/main` `4082ac19`에서 직접 검색)

- 바꿀 이름은 코드·테스트·e2e 17개 파일과 린트 설정 주석, 문서 4개에 있다. 새 이름과 겹치는 기존 이름은 없다.
- 열린 PR #846(스토어 정리, CI 통과)이 `usePostCard.ts`, `eslint.config.js`, `docs/FE-ARCHITECTURE.md`, `docs/PLANS-INDEX.md`를 함께 고친다.

**완료 조건**

- 옛 이름 8개가 `src`, `e2e`, `packages`, `.claude`, `eslint.config.js`에 0건이다. 문서에는 지난 일을 적은 기록에만 남는다.
- 이름·파일 경로·서식 말고는 앱 코드에 차이가 없고, 테스트의 기대값이 그대로다.
- 새 린트가 어긋난 이름 두 종류를 실제로 막고, 지금 코드에서는 0건이다.
- 머지 게이트가 통과한다. 병합은 사용자 승인 뒤에 한다.

## 대화와 달라진 점

없음

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 조회 훅의 `Fetch` | 뺀다 (**사용자**, 12-21) | TanStack Query 문서의 `useFooQuery`, 메인테이너 블로그의 `useTodosQuery`와 같은 모양이다. 공식 이름 규칙은 없다. 12-20에 댓글 훅도 길이 때문에 뺐다. 기각: `Fetch`로 통일 |
| 뒤의 `Query` | 남긴다 (**사용자**, 12-21) | 빼면 이미 있는 `useAccount`, `usePostDetail`, `useLinkPreview`, `useCategoryOptions`와 겹친다 |
| 더 불러오는 훅 | `…InfiniteQuery`로 끝낸다 (**사용자**, 12-21) | 같은 종류의 다른 3개가 이미 그렇다. 돌려주는 값의 모양이 달라 이름으로 구분한다 |
| 카테고리 | 복수형 `CategoryOptions` (**사용자**, 12-21) | 목록을 돌려준다. 복수형 정리(#812)에서 빠졌다 |
| `usePostDelete` | `useDeletePost` (**사용자**, 12-21) | 안에서 부르는 `useDeletePostMutation`, 짝인 `useDeleteComment`와 순서가 같아진다 |
| 기준을 남기는 곳 | 문서와 린트 (**사용자**, 12-21 카드) | 기각: 문서만. 기능 훅의 낱말 순서는 린트가 동사인지 알 수 없어 문서로만 남긴다 |
| 린트를 두는 자리 | 이미 있는 `no-restricted-syntax` 목록에 항목 2개 (Claude) | 새 규칙 파일이 필요 없다. 두 항목을 지금 코드에 미리 돌려 고칠 훅 6개만 잡히는 것을 확인했다. 기각: `scripts/lib`에 새 규칙 만들기 |
| 캐시 키 `categoryKeys.categoryOption`, 주소 상수, 타입 `CategoryOption` | 그대로 (Claude) | 캐시 키는 #812에서도 바꾸지 않았고, 주소는 서버의 `/common/category-option`을 따른다. 타입은 한 개를 뜻한다 |
| `useAvailabilityCheck`, `useBookmarkFolderSelect` 등 | 그대로 (Claude) | 동작 하나를 실행하는 훅이 아니라 입력칸이나 화면을 돕는 훅이다 |
| 문서의 지난 기록 | 그대로 (Claude) | `CHANGELOG.md`, `DECISIONS.md`, 옛 계획은 당시 이름이다 |

새로 만드는 훅·함수·부품은 없다.

### 비슷한 이름 확인

| 새 이름 | 비슷한 기존 이름 | 판단 |
| --- | --- | --- |
| `useAccountQuery` | `useAccount` | 앞은 캐시에서 읽기만 하고, 뒤는 그것을 써서 화면에 줄 값을 만든다. `Query`로 갈린다. `useBookmarkFoldersQuery`–`useBookmarkFolders`와 같은 짝이다 |
| `usePostDetailQuery`, `useLinkPreviewQuery`, `useCategoryOptionsQuery` | `usePostDetail`, `useLinkPreview`, `useCategoryOptions` | 위와 같다 |
| `useDeletePost` | `useDeletePostMutation` | 앞이 확인 창을 띄우고 뒤를 부른다. `useDeleteComment`–`useDeleteCommentMutation`과 같은 짝이다 |

### 위험 관리

- **PR #846과 충돌** — 먼저 병합되면 rebase하고 다시 검사한다. 그 PR의 변경은 되돌리지 않는다.
- **린트 설정 줄이 밀림** — `docs/BACK-NAVIGATION.md`가 `eslint.config.js:105`를 가리킨다. 새 항목은 그 아래에 둔다.
- **한글 조사가 붙은 이름을 놓침** — `useFetchAccountQuery를`처럼 붙은 곳까지 영문·숫자·`_`를 경계로 찾고, `git grep`으로 다시 센다.

## 세부 계획

### 이름 (8개)

| 위치 | 기존 | 신규 |
| --- | --- | --- |
| `src/entities/account/api/account.queries.ts` | `useFetchAccountQuery` | `useAccountQuery` |
| `src/entities/post/api/post.queries.ts` | `useFetchPostDetailQuery` | `usePostDetailQuery` |
| 〃 | `useSuspenseFetchPostDetailQuery` | `useSuspensePostDetailQuery` |
| 〃 | `useFetchLinkPreviewQuery` | `useLinkPreviewQuery` |
| 〃 | `useSuspenseFetchPostsQuery` | `useSuspensePostsInfiniteQuery` |
| `src/entities/category/api/category.queries.ts` | `useFetchCategoryOptionQuery` | `useCategoryOptionsQuery` |
| `src/entities/category/api/category.api.ts` | `fetchCategoryOption` | `fetchCategoryOptions` |
| `src/features/post/delete/hooks/usePostDelete.ts`와 테스트 | `usePostDelete` | `useDeletePost` (파일도 `git mv`) |

### 따라 고칠 곳

| 위치 | 변경 내용 |
| --- | --- |
| `useAccount.ts`, `useCategoryOptions.ts`, `useLinkPreview.ts`, `useUpdatePost.ts`, `usePostDetail.ts`, `usePostList.ts`, `usePostCard.ts`, `CommentItem.tsx` | import와 부르는 이름 |
| 테스트, `e2e/mocks/account.mock.ts`, `eslint.config.js`의 주석 | 옛 이름을 새 이름으로. 단언은 그대로 |
| `e2e/post-create.spec.ts` 주석 | 이미 없어진 `useFetchPostListQuery`를 `useSuspensePostsInfiniteQuery`로 |
| `eslint.config.js` | 조회 훅 이름 항목 2개를 만들어 앱 코드 블록의 `no-restricted-syntax`에 넣음(아래) |
| `docs/FE-ARCHITECTURE.md` §18 | "Query 훅" 행을 새 표준으로, "Feature 훅" 행에 동작을 실행하는 훅은 `use<Action><Entity>`라고 적음. 고른 이유는 짧은 각주로 |
| 같은 문서 §2·§3·§5·§8 | 린트 표에 한 행, 폴더 트리와 예시 코드의 이름 |
| `docs/POST.md`, `docs/AUTH.md`, `docs/TESTING.md` | 지금 구조를 설명하는 곳의 이름과 경로. "마지막 검토" 줄이 있으면 날짜와 고친 절 |
| `.claude/commands/add-entity-api.md`, `new-domain.md`, `code-review.md`, `new-feature.md` | 새 훅을 만드는 틀과 점검 항목 |
| `docs/plans/2026-12-21-query-hook-naming.md` (신규), `docs/PLANS-INDEX.md` | 이 계획의 사본과 `pnpm docs:index` 결과 |

**린트 항목**

| 막는 것 | 예 | 알려 주는 이름 |
| --- | --- | --- |
| `useFetch…`, `useSuspenseFetch…`로 시작하는 훅 | `useFetchAccountQuery` | `useAccountQuery` |
| 더 불러오는 훅인데 `InfiniteQuery`로 끝나지 않음 | `useSuspensePostsQuery` | `useSuspensePostsInfiniteQuery` |

`CHANGELOG.md`에는 적지 않는다. 사용자가 느끼는 동작이 바뀌지 않는다. 공용 UI 패키지는 고치지 않아 changeset도 없다.

### 순서

1. 프론트 워크트리를 만든다. 린트 항목을 먼저 넣어 옛 이름 6개에서 실패하는 것을 확인한다.
2. 이름을 바꾸고 문서와 명령 틀을 맞춘 뒤 아래 검증을 돌린다.
3. `plan-verifier` 대조 → PR → CI 확인 → 보고.
4. 사용자 승인 뒤 squash 병합 → 배포 성공과 운영 버전 확인 → 워크트리와 로컬 브랜치 정리.

## 영향 범위

- **쓰는 곳**: 글 목록·상세·수정·삭제, 댓글 카드, 상단 메뉴의 계정, 카테고리 칩, 링크 미리보기. 모두 이름만 바뀐다.
- **그대로인 것**: 화면, 문구, API 주소, 캐시 키, 백엔드.
- **앞으로**: 조회 훅 이름이 기준과 다르면 커밋과 CI에서 막힌다.
- **되돌리기**: PR을 되돌리면 된다.

## 검증 방법

| 확인 | 방법 |
| --- | --- |
| 이름 말고 바뀐 것이 없는지 | 바뀐 앱 코드에 이름 표를 거꾸로 적용해 main과 비교. 서식 차이만 남는지 |
| 옛 이름이 남았는지 | 옛 이름 8개를 `git grep -nP`로 검색 |
| 린트가 막는지 | 이름을 바꾸기 전 `pnpm lint`의 실패 출력. 바꾼 뒤 훅 하나를 잠깐 틀린 이름으로 고쳐 두 항목이 각각 실패하는지 보고 되돌림 |
| 타입·린트·서식·의존성 | `pnpm check` |
| 단위 테스트 | `pnpm test`. 기대값 변경 0건인지 diff로도 확인 |
| 문서 | `pnpm check:docs` |
| 화면 동작 | PR CI의 e2e(글 목록·상세·수정·삭제, 댓글) |
| 운영 반영 | Frontend Deploy 성공과 `version.json`의 sha |

새 테스트는 만들지 않는다. 동작이 그대로라 기존 테스트가 기대값 변경 없이 통과하는 것이 증거다. 화면이 바뀌지 않아 녹화도 하지 않는다.

## 남은 것

- `addBookmarkFolder`처럼 글을 폴더에 넣고 빼는 함수(②), 상태 이름(③), 파일 이름 표기(④)는 이번에 하지 않는다. 사용자가 정하면 따로 계획한다.
- 공개된 코드 지도에는 옛 이름이 남는다. 다음에 지도를 갱신할 때 맞춰진다.
