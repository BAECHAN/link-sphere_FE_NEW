# 사용성 점검에서 찾은 다섯 가지 고치기

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #916 · 2026-12-31 대조 · 이탈 0 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 계획에 없던 변경(보강): ⋮ 이름에 폴더 이름이 들어가 폴더 이름만으로는 버튼이 둘 잡힌다. 폴더 줄만 찾는 e2e 도우미를 새로 만들어 함께 쓰고, 단위 테스트 두 파일도 같은 이유로 찾는 방법을 고침
- 계획에 없던 변경(보강): `docs/TESTING.md`의 e2e 스펙 표에 새 스펙을 더하고 폰 북마크 스펙의 설명을 늘림

<!-- plan-result:end -->

> 등록 실패 안내 두 가지, 북마크 폴더 두 가지, 화면 읽기 프로그램이 모르는 상태를 PR 하나로 고친다. API와 데이터는 바꾸지 않는다.

## Context

2026-12-31에 피드·링크 공유·북마크 화면을 사용성 기준으로 점검했다. 찾은 것 가운데 사용자가 먼저 고치기로 한 다섯 가지다.
모두 가짜 서버를 붙인 로컬 화면에서 재현했다. 실제로 얼마나 자주 겪는지는 재지 않았다.

| # | 지금 | 고친 뒤 |
| --- | --- | --- |
| 1 | 중복 링크·없는 도메인·사라진 폴더 때문에 막힌 등록 버튼이 모두 "http:// 또는 https://로 시작하는…"이라고 말한다 | 실제로 뜬 오류를 그대로 말한다 |
| 2 | 등록이 실패하면 URL 칸과 오류가 상단바 뒤에 숨는다. 폴더 오류는 화면 아래에 있고 초점도 안 간다 | 오류가 난 칸이 화면 가운데로 온다 |
| 3 | 폰에서 "개발"을 `react`로 찾고 ←로 나와 "디자인"을 누르면 디자인도 `react`로 걸러진다. 목록에는 표시가 없다 | 새로 연 폴더의 글이 모두 보인다 |
| 4 | 폴더 이름 저장이 실패하면 쓴 이름이 지워진다 | 쓴 이름이 남는다 |
| 5 | 고른 폴더, AI 요약이 펼쳐졌는지, 폴더 선택 창에서 고른 줄이 색과 그림으로만 보인다. ⋮는 모두 "폴더 메뉴"로 들린다 | 화면 읽기 프로그램도 상태와 폴더 이름을 읽는다 |

## 대화와 달라진 점

없음

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 3번 폰 검색어 | 다른 폴더를 열면 푼다 (**사용자**, 12-31 카드) | 이어 가고 목록에 표시하기, 그대로 두기는 고르지 않음. 컴퓨터는 검색칸이 늘 보여 지금처럼 유지한다 |
| 4번 쓴 이름 | 남기고 토스트로 안내한다 (**사용자**, 같은 카드) | 칸 아래 안내, 그대로 두기는 고르지 않음. 새 폴더 만들기와 같은 방식이다 |
| 글 수정 화면 | 2번을 함께 고친다 (**사용자**, 같은 카드) | 같은 코드를 쓴다. 이 화면의 문제는 코드로만 봤으니 고치기 전에 재현부터 한다 |
| ⋮ 이름 | "개발 폴더 메뉴"처럼 폴더 이름을 넣는다 (**사용자**, 같은 카드) | — |
| "새로운 기능" 화면 | 올리지 않는다 (**사용자**, 같은 카드에서 고르지 않음) | 새 기능이 아니라 고친 것이다 |
| 2번을 고치는 방법 | 초점을 준 칸을 `scrollIntoView({ block: 'center' })`로 옮긴다 (Claude) | `CommentEditForm.tsx:71`과 같은 방식이다. 전역 `scroll-padding-top`은 이미 있는 `scroll-mt`와 겹쳐 다른 화면까지 바뀐다. 새 공용 함수는 만들지 않는다. 등록·수정 훅의 `showSubmitError`에 한 문장씩이면 된다 |
| 3번을 고치는 자리 | ←가 아니라 폴더를 고르는 순간 `q`를 지운다 (Claude) | 폴더가 지워져 목록으로 돌아온 경우까지 한곳에서 막는다. 브라우저 뒤로가기로 전 폴더에 돌아가면 검색이 남아 있다 |
| 북마크 칸의 읽는 이름 | 이름표와 고른 값을 함께 잇는다(`aria-labelledby`) (Claude) | 버튼에 `id`를 주면 이름표를 눌러도 창이 열리는 새 동작이 생겨 주지 않는다 |
| PR 수 | 하나 (Claude) | 서로 기대지 않는 작은 수정이고 배포 순서도 없다 |

**4번에서 받아들인 것**: 컴퓨터의 사이드바와 폴더 제목은 바깥을 누르면 저장한다. 이름이 겹친 채 바깥을 누를 때마다 다시 저장하고 같은 안내가 뜬다. Esc나 [취소]로 그만둔다.

## 세부 계획

버그마다 실패하는 테스트를 먼저 쓰고 실패 출력을 남긴 뒤 고친다.

| 위치 | 변경 내용 |
| --- | --- |
| `src/features/post/create/ui/CreatePostForm.tsx:185` | 1번. 막힌 이유를 `errors.url` → `errors.folderIds` → `errors.memo` → 지금 문구 순으로 고른다 |
| `src/features/post/create/hooks/useCreatePost.ts:36` | 2번. `setError` 뒤 초점 받은 요소를 화면 가운데로 옮긴다(`ScrollUtil.getBehavior()`) |
| `src/features/post/update/hooks/useUpdatePost.ts:41` | 2번. 같은 문장 |
| `src/features/post/create/hooks/usePostCreateBookmarkFolderField.ts`, `ui/PostCreateBookmarkFolderField.tsx:58` | 2번. `folderIdsField.ref`를 버튼에 잇는다. 5번. 버튼에 `aria-labelledby`와, 오류가 있을 때만 `aria-describedby` |
| `src/pages/bookmark/hooks/useBookmarkPage.ts:70` | 3번. `setFolderKey`가 폰이면 `q`도 지운다. `sort`는 그대로 |
| `src/features/bookmark/rename/hooks/useRenameBookmarkFolder.ts:76` | 4번. `setName(folder.name)`을 지운다. 사이드바·폴더 제목·폰 이름 창에 함께 적용된다 |
| `src/widgets/bookmark/folder-nav/ui/BookmarkFolderSidebar.tsx` | 5번. `FixedItem`·`FolderItem`에 `aria-current`, ⋮ 이름 |
| `src/widgets/bookmark/folder-nav/ui/MobileBookmarkFolderList.tsx:281` | 5번. ⋮ 이름 |
| `src/features/bookmark/select/ui/BookmarkFolderSelectDialog.tsx:476` | 5번. `FolderRow`에 `aria-pressed` |
| `src/widgets/post/post-card/ui/PostCard.tsx:335` | 5번. AI 요약 버튼에 `aria-expanded` |
| `src/shared/config/texts.ts:1110` | 5번. `folderMenu`를 폴더 이름을 받는 함수로 바꾼다: `${name} 폴더 메뉴` |
| `docs/BOOKMARK.md`(§5, 1088행, 2791행), `docs/POST.md`(§5 "작성") | 바뀐 동작을 적고, 이름이 되돌아간다는 옛 설명을 고친다 |
| `CHANGELOG.md` | `[Unreleased]` Fixed에 항목 |
| `docs/plans/2026-12-31-usability-five-fixes.md` (신규) | 이 계획의 사본. `pnpm docs:index`로 색인을 다시 만든다 |

**기존 테스트에서 바뀌는 것**

- 기대값 변경: `useFolderActions.test.ts:301·327·359`의 "원래 이름으로 복원한다" 3개를 "쓴 이름이 남는다"로 바꾼다. 요구가 바뀐 것이다.
- 찾는 방법 변경
  - `PostCreateBookmarkFolderField.test.tsx`는 버튼 이름이 "북마크 안 함"과 정확히 같다고 찾는다. 이름표가 앞에 붙으니 고친다.
  - `folderMenu`를 쓰는 단위·e2e 테스트는 함수 호출로 바꾼다.
  - e2e에서 폴더 이름 "개발"로 찾으면 "개발 폴더 메뉴"도 함께 잡힌다. 폴더 줄만 찾게 고친다.

## 영향 범위

- 화면: 링크 공유, 글 수정, 북마크(폴더 목록·사이드바·제목·이름 창), 폴더 선택 창, 글 카드의 AI 요약
- 폴더 선택 창은 글 카드의 북마크 버튼도 함께 쓴다. 바뀌는 것은 읽는 상태뿐이고 모양과 저장 방식은 그대로다
- 바뀌지 않는 것: API, 쿼리 키, 운영 데이터, 컴퓨터에서 폴더를 옮길 때의 검색어, 공용 UI 패키지(`packages/ui`, changeset 필요 없음)

## 검증 방법

1. `pnpm type-check`, `pnpm test:related`, `pnpm lint`, `pnpm check:deps`, `pnpm check:docs`
2. e2e(가짜 API). 새로 더할 것
   - 스크롤을 내린 채 중복 링크 등록·수정이 실패하면 URL 칸과 오류가 상단바 아래에 보인다(폰·컴퓨터)
   - 폴더가 사라져 등록이 실패하면 북마크 칸에 초점이 가고 오류가 화면 안에 보인다
   - 폰에서 검색 → ← → 다른 폴더를 누르면 주소와 요청에 `q`가 없다. 뒤로가기로 전 폴더에 돌아가면 `q`가 있다
3. 고친 화면과 닿은 기존 e2e 스펙, `e2e/page-a11y`를 폰과 컴퓨터로 돌린다
4. `browser-verification` skill로 1~4번의 고친 화면을 녹화해 보여 준다
5. `plan-verifier`로 계획과 대조한 뒤 PR을 연다. 병합은 사용자 승인을 받고, 병합 뒤 배포 성공을 확인한다

**완료 조건**: 위 표의 "고친 뒤" 다섯 줄이 테스트와 녹화로 확인되고, PR CI의 `check`·`e2e`가 통과한다. 병합 뒤에는 그 커밋의 배포가 성공한다.

**못 보는 것**: 실제 폰의 화면 키보드가 올라온 상태와, 실제 화면 읽기 프로그램이 읽는 소리는 자동 테스트로 확인하지 못한다.

## 남은 것

- 디자인 쪽 발견(카드 여백, 폰 카드 제목 크기 등)은 이 PR을 끝낸 뒤 시안을 나란히 놓고 하나씩 본다.
- URL을 비운 채 제목만 쓰면 막힌 버튼이 "http:// 또는 https://로 시작하는…"이라고 말한다. 이 계획에서는 그대로 두고, "URL을 입력해주세요."로 바꿀지는 따로 묻는다.
