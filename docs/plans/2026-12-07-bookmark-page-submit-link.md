# 북마크 화면에서 지금 폴더로 바로 링크 공유

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(.claude/CLAUDE.md "계획과 PR 본문"). 아래는 승인된 계획 원문 -->

## 구현 결과

> #719 · 2026-12-07 대조 · 이탈 0 · 미구현 1 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 미구현 → 보완함: 폰 모킹 녹화가 [링크 공유] 아이콘 → 등록 화면 북마크 칸 확인까지만 찍었다. 대조 뒤 새로고침 → 등록 → 피드까지 다시 찍었다
- 계획에 없던 변경: 폴더를 미리 고르지 않고 들어오면 칸을 열기 전에는 폴더 목록을 요청하지 않는다는 회귀 테스트를 더했다
- 계획에 없던 변경: e2e·녹화에서 북마크 칸 버튼을 등록 폼 안에서만 찾는다. 주소가 바뀐 직후 북마크 사이드바의 같은 이름 폴더 버튼이 잡혔다
- 문서 동기화: `docs/BOOKMARK.md`의 마지막 검토 날짜, §5 "링크 등록 폼의 폴더 선택" 끝의 예외 문장, §8 코드 지도

<!-- plan-result:end -->

> 북마크 화면 헤더에 "링크 공유" 버튼을 두고, 누르면 지금 보던 폴더가 북마크 칸에 미리 골라진 등록 화면을 연다.

## Context

폴더 X에 링크를 넣으려면 지금은 하단 "링크 공유" 탭(또는 메뉴)으로 가서 북마크 칸을 열고 폴더 X를 다시 골라야 한다.
등록 화면(`/post/submit`)은 이미 "북마크 + 폴더" 칸을 갖고 있고(`usePostCreateBookmarkFolderField.ts`), 등록 한 번에
글 생성과 북마크 저장을 함께 보낸다. 비어 있는 것은 북마크 화면의 입구와 "어느 폴더에서 왔는지"를 넘기는 길뿐이다.

```mermaid
flowchart LR
  A["북마크 화면<br/>(폴더 X·전체·미분류)"] -- "헤더 [링크 공유]<br/>navigate(SUBMIT, state)" --> B["등록 화면<br/>북마크 칸이 미리 골라짐"]
  B -- "등록 성공" --> C["피드(지금과 같음)"]
  B -- "북마크 칸을 다시 눌러" --> D["다른 폴더·북마크 안 함으로 변경 가능"]
```

사전 조사(코드로 확인):

- 피드의 "링크 공유" 버튼은 `Button` + `onClick` 이동이다(`PostFeedPage.tsx`).
- 등록 화면은 `location.state`로 값을 받는 선례가 있다(`useCreatePost.ts`의 `PostCreateLocationState.restoredSubmission`).
- 등록이 북마크를 함께 저장하면 성공 때 폴더 목록·폴더별 글 캐시를 다시 받는다(`post.queries.ts`의 `useCreatePostMutation`
  `onSuccess` → `handleBookmarkToggleSuccess`). 그래서 캐시 갱신은 손대지 않는다.
- 폴더 칸의 표시 문구는 폴더 목록 캐시에서 이름을 찾는다. 목록 조회는 칸을 열 때만 켜진다(`enabled: open`). 그래서 캐시가 없으면
  (등록 화면에서 새로고침) 폴더를 골라 둔 상태인데도 "미분류"로 보인다.

## 판단이 필요했던 항목

| 항목                     | 결정                                                         | 근거·기각한 대안                                                                                                                                                                                                         |
| ------------------------ | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 입력 방식                | 기존 등록 화면을 연다                                        | 북마크 화면 안 작은 입력 창(기각): 등록 폼이 두 벌이 돼 검증·실패 안내·이탈 확인을 양쪽에서 맞춰야 한다                                                                                                                  |
| 공개 여부 기본값         | 지금처럼 공개                                                | 사용자 결정(2026-12-07). 비공개 기본(기각): 피드에 올릴 글이 조용히 숨는다                                                                                                                                              |
| 등록한 뒤 갈 곳          | 피드(지금과 같음)                                            | 사용자 결정(2026-12-07)                                                                                                                                                                                                  |
| "전체"·"미분류"에서 누름 | 둘 다 `bookmark: true, folderIds: []`(미분류)                | 사용자 결정(2026-12-07). "전체"에서 미리 고르지 않기(기각): 하단 탭과 같아져 버튼을 둘 이유가 약하다                                                                                                                    |
| 문구                     | "링크 공유"                                                  | 사용자 결정(2026-12-07). 메뉴·피드 버튼과 같은 이름이고, 기본이 공개라 피드에 올라간다는 사실과 맞다. "링크 등록"(기각)                                                                                                 |
| 폴더를 넘기는 길         | `navigate(SUBMIT, { state })`                                | `useCreatePost`의 `restoredSubmission` 선례를 따른다. URL 쿼리(`?folder=`)(기각): 등록 화면 주소에 폴더 id가 남아 공유·북마크된 주소로도 미리 골라지고, 선례가 없다                                                     |
| 미리 고른 값의 자리      | `useForm`의 `defaultValues`                                  | 기본값이라 입력 없이 나가도 이탈 확인이 뜨지 않는다. `setValue`로 넣기(기각): 작성 중(dirty)으로 잡혀 바로 나가도 "작성 중인 내용" 확인이 뜬다                                                                          |
| 폴더 이름 표시           | 미리 고른 폴더가 있으면 목록 조회를 켠다                     | 새로고침 뒤 캐시가 없으면 "미분류"로 잘못 보인다(Context 마지막 줄). 처음부터 늘 조회(기각): 북마크를 안 쓰는 등록에도 매번 요청이 나간다는 이유로 일부러 안 하던 것이다(`docs/BOOKMARK.md` §5)                         |

### 시안 후보

미리보기(모킹 데이터, 실제 컴포넌트를 찍음)로 A 헤더·B 빈 폴더 안내 안·C 사이드바 위를 비교했고 사용자가 **A 헤더만** 골랐다
(2026-12-07). 데스크톱은 정렬 왼쪽에 `variant="outline"` 버튼(＋ 아이콘 + "링크 공유"), 폰은 ✏️와 ↕ 사이에 44px ＋ 아이콘 버튼이다.
플로팅 버튼은 전역 "맨 위로" 버튼(`BackToTopButton`)과 한 화면에 쌓이지 않게 하는 규약(responsive-ux skill "플로팅 버튼") 때문에
후보에서 뺐다.

## 세부 계획

| 위치                                                                  | 변경 내용                                                                                                                                                                                           |
| --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/features/post/create/hooks/useCreatePost.ts`                     | `PostCreateLocationState`에 `bookmarkPreset?: { folderIds: string[] }`를 더해 export. `useLocation`을 `useForm` 앞으로 옮기고, 프리셋이 있으면 `defaultValues`를 `{ ...DEFAULT_VALUES, bookmark: true, folderIds }`로 |
| `src/features/post/create/hooks/usePostCreateBookmarkFolderField.ts`  | 목록 조회를 `enabled: open \|\| folderIds.length > 0`으로                                                                                                                                         |
| `src/pages/bookmark/hooks/useBookmarkPage.ts`                         | `goToSubmit()` 추가 — 실제 폴더면 `[id]`, 전체·미분류면 `[]`를 `bookmarkPreset`으로 실어 `ROUTES_PATHS.POST.SUBMIT`으로 이동                                                                        |
| `src/pages/bookmark/BookmarkPage.tsx`                                 | 헤더에 시안 A 버튼. 폰 아이콘은 이름 바꾸는 동안 숨긴다(`group-has-[[data-renaming]]/header:hidden`, 옆 버튼들과 같음), 데스크톱 버튼은 터치 44px(`min-h-11 md:pointer-fine:min-h-0`)                |
| `src/shared/config/texts.ts`                                          | 버튼 문구·폰 아이콘 이름(`aria-label`) 키. 키 위치는 `texts-conventions` skill대로                                                                                                                 |
| 테스트                                                                | `useCreatePost.test.tsx`(프리셋 → 기본값·dirty 아님·제출 본문), `PostCreateBookmarkFolderField.test.tsx`(캐시 없이 프리셋 폴더 이름 표시), `useBookmarkPage.test.tsx`(폴더·전체·미분류별 state) |
| e2e                                                                   | `e2e/bookmark.spec.ts`(데스크톱)·`e2e/bookmark.mobile.spec.ts`(폰): 폴더 화면에서 버튼 → 등록 화면 북마크 칸에 그 폴더 이름                                                                        |
| `docs/BOOKMARK.md`                                                    | §5에 "북마크 화면에서 링크 공유(2026-12-07)" 절(위 판단 요약·기각 대안)                                                                                                                            |
| `CHANGELOG.md`                                                        | `[Unreleased]` Added 항목                                                                                                                                                                           |
| `docs/plans/2026-12-07-bookmark-page-submit-link.md`(신규)            | 이 계획 사본. 구현 뒤 plan-verifier 대조 결과 블록                                                                                                                                                  |
| 문서 색인                                                             | `pnpm docs:index`로 재생성                                                                                                                                                                          |

순서: 실패하는 단위 테스트 → 훅 두 개 → 페이지 훅·버튼 → e2e → 문서 → 녹화 → 커밋 → plan-verifier 대조 → PR.

## 영향 범위

- `useCreatePost.ts`를 import하는 곳은 `CreatePostForm.tsx` 하나다(`pnpm graph:focus`). 프리셋이 없는 진입(하단 탭·메뉴·피드 버튼)은 기본값이
  지금과 같다.
- `usePostCreateBookmarkFolderField.ts`를 import하는 곳은 `PostCreateBookmarkFolderField.tsx` 하나다. 프리셋이 없으면 `folderIds`가 `[]`라
  조회 조건이 지금과 같다.
- API·데이터 계약·BE는 바뀌지 않는다. 등록 요청 본문의 `bookmark`·`folderIds`는 지금도 보내는 필드다.
- 깨질 수 있는 것: 그사이 폴더가 지워졌으면 등록이 `FOLDER_NOT_FOUND`로 실패한다. 이건 지금도 폴더 칸 안내(`folderNotFound`)와 폴더 목록 갱신으로
  처리된다(`useCreatePostMutation` `onError`). 폰 폴더 제목 칸이 44px 좁아진다. 폴더 이름은 이미 2줄 말줄임이다(`docs/BOOKMARK.md` "폴더 이름 줄 수").

## 검증 방법

완료 조건:

- 폴더 X 화면에서 버튼을 누르면 등록 화면 북마크 칸에 "X"가, 전체·미분류에서는 "미분류"가 보인다(데스크톱·폰).
- 그 상태로 아무것도 입력하지 않고 나가면 이탈 확인이 뜨지 않는다.
- 등록 화면에서 새로고침해도 칸에 "X"가 보인다.
- 하단 탭·메뉴·피드 버튼으로 들어가면 지금처럼 "북마크 안 함"이다.

증거:

- 새 단위 테스트를 먼저 쓰고 고치기 전의 실패 출력을 남긴다. 새 테스트마다 구현을 일부러 되돌려 실패하는지 한 번 확인한다.
- `pnpm type-check` · `pnpm test` · `pnpm lint` · `pnpm check:deps` · `pnpm check:docs` · `pnpm check`(머지 게이트 묶음)
- `pnpm test:e2e -- e2e/bookmark` (chromium + mobile-chrome)
- 모킹 녹화(browser-verification skill "모킹 녹화"): 데스크톱·폰에서 버튼 → 등록 화면 칸 확인 → 새로고침 확인 → 등록 → 피드. 새 코드 표식 단언을 넣는다.
- PR CI 결과, 병합 뒤 `Frontend Deploy (S3 + CloudFront)` 성공 확인.

바꾸면 안 되는 것: 프리셋 없는 등록 화면 동작, 등록 성공 뒤 피드 이동, 등록 요청 본문의 모양.

## 남은 것

없음
