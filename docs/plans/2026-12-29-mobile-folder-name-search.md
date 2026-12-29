# 북마크 폴더 이름 검색 — 모바일 첫 화면

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #898 · 2026-12-29 대조 · 이탈 0 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 계획에 없던 변경(필수): 새 카드로 내려가는 스크롤을 이름 창의 히스토리 칸이 화면에서 빠질 때까지 기다리게 했다. 계획의 "영향
  범위"가 걱정한 대로 스크롤 복원이 덮었고, 로컬 e2e는 통과했지만 느린 CI에서 드러났다(`docs/BOOKMARK.md` §10)
- 계획에 없던 변경(보강): 폴더 이름 창 테스트와 폴더 목록 테스트를 새 속성(`nameSearch`)에 맞춰 잇고, 목록 테스트에서는 창이
  열린 직후의 누르기 가드를 껐다. Enter·Esc와 "검색하지 않고 만들면 빈 이름으로 열리고 스크롤하지 않는다" 테스트를 더했다
- 계획에 없던 변경(보강): 함께 쓰는 훅 `useScrollToCreatedBookmarkFolder`·`useCreateFolderForm`의 쓰는 곳 주석(동작 그대로)
- 계획에 없던 변경(보강): 문서 동기화 — `docs/BOOKMARK.md` §7·§8·§12의 줄 번호, §10 시행착오, §11에 실제 폰 키보드를 확인하지 못한 것

<!-- plan-result:end -->

> 폰의 북마크 첫 화면(폴더 카드 목록)에서도 폴더 이름으로 바로 걸러 찾게 한다. FE만 고치고, 서버 요청은 늘지 않는다.

## Context

폴더 이름 검색은 2026-12-07(#720)에 저장 창과 데스크톱 사이드바에만 넣었다. 그때 모바일 폴더 목록도 선택지에 있었지만 고르지
않았고, 써 보니 불편하다는 요청이 왔다(2026-12-29). 운영 DB 조회(읽기 전용 계정, 2026-12-29)로 회원별 폴더 수는 27·10·3·3개다.
27개면 두 칸 카드로 14줄이라 화면을 여러 번 내려야 한다.

거르는 기능은 이미 있다. 폴더 목록은 한 번에 다 받아 두므로 `useBookmarkFolderNameSearch`를 그대로 쓰고, 검색칸·숨길 구획·새
폴더 이어주기만 모바일 화면에 잇는다.

```mermaid
flowchart LR
  P["useBookmarkPage<br/>검색어를 든다(신규)"] --> L["MobileBookmarkFolderList"]
  L --> A["제목 줄: 북마크 + 검색칸"]
  A -- "검색어 있음" --> R["맞는 폴더만<br/>전체·최근·'내 폴더' 제목 숨김"]
  R -- "카드 누름" --> F["폴더 화면"]
  F -- "←" --> R
  R -- "새 폴더" --> S["이름 창에 검색어 채움"]
  S -- "만듦" --> E["검색을 풀고 새 카드까지 스크롤"]
```

## 대화와 달라진 점

- 돌아왔을 때 검색어: "남기기"로 정했는데, 글 상세를 다녀오면 북마크 화면이 통째로 내려가 지워진다. 답(질문 12-29 "달라진 점 1"): 상세를 다녀오면 지운다. 폴더만 보고 ←로 돌아올 때는 남긴다.
- 검색칸 자리: "맨 위"를 제목 아래 새 줄로 보여 드렸는데, 목록이 늦게 오면 전체·미분류가 밀려 "북마크" 제목과 같은 줄로 바꾼다. 답(질문 12-29 "달라진 점 2"): 제목 옆, 같은 줄.

## 판단이 필요했던 항목

| 항목 | 결정 | 정한 사람 | 근거·기각한 대안 |
| --- | --- | --- | --- |
| 위치 | "북마크" 제목 오른쪽, 같은 줄 | 사용자 | "내 폴더" 아래(사이드바와 같은 자리)는 위에서 약 600px(클래스로 계산)이라 하단 탭에 걸린다. 제목 아래 새 줄은 처음 들어올 때 약 56px 밀린다 |
| 검색 중 목록 | 전체·최근 구획·"내 폴더" 제목을 숨기고 맞는 폴더만 한 번씩. 미분류는 이름이 맞을 때만 | 사용자(미분류 규칙은 저장 창과 같게) | 저장 창과 같은 규칙. 결과가 검색칸 바로 아래에 와 화면 키보드에 덜 가린다 |
| 돌아왔을 때 | ←로 돌아오면 남고, 북마크 화면을 벗어나면 지워진다 | 사용자 | 앱 전체에서 기억하면 나중에 와도 걸러진 목록이 보여 폴더가 사라진 것 같다 |
| 보이는 조건 | 폴더 9개 이상, 또는 검색어가 남아 있을 때 | 사용자("모두 같게") | 기존 `FOLDER_NAME_SEARCH_MIN_COUNT` |
| 새 폴더 | 검색어를 이름 창에 채운다. 만들면 검색을 풀고 새 카드까지 스크롤한다 | 사용자("모두 같게") | 검색하지 않을 때는 지금처럼 스크롤하지 않는다(누른 자리에 새 카드가 생긴다) |
| 만든 뒤 알림 | 띄우지 않는다 | Claude | 폰은 성공 알림이 화면 아래 새 카드를 덮는다. 2026-12-19에 정한 폰 규칙을 따른다 |
| Enter·Esc | Enter는 커서만 빼 키보드를 내리고, Esc는 검색어를 지운다 | 사용자("모두 같게") | 한글 조합 중 Enter는 무시한다 |
| 검색어를 드는 곳 | `useBookmarkPage`에서 `useBookmarkFolderNameSearch`를 불러 목록에 넘긴다 | Claude | 목록 안에 두면 폴더에 들어갈 때 목록이 내려가 지워진다. 목록을 숨긴 채 남기는 안은 `useHeldBookmarkRegions`의 평소 규칙을 바꿔야 해서 뺐다. 기존 훅의 인자·반환은 고치지 않는다 |
| 제목 줄을 그리는 곳 | `h1`을 `BookmarkPage`에서 `MobileBookmarkFolderList` 안으로 옮긴다 | Claude | 이 부품은 `BookmarkPage` 한 곳에서만 쓴다. 검색칸과 결과가 한 파일에 있어 읽기 쉽다 |
| 제목 줄 높이 | 검색칸이 없어도 40px로 잡아 둔다 | Claude | 목록이 와도 아래가 밀리지 않는다. 폴더가 9개 미만인 사람도 제목 줄이 조금 높아진다 |
| 검색칸 높이 | 저장 창·폴더 화면 검색과 같은 기본 높이 | Claude | 폰 검색 입력은 2026-11-04 44px 작업에서도 공용 부품이라 그대로 두었다 |
| 새 폴더까지 스크롤 | 기존 `useScrollToCreatedBookmarkFolder`를 쓴다 | Claude | 새 훅을 만들지 않는다 |
| "새로운 기능" | 올린다 | 사용자 | 본문의 자리 설명만 "제목 옆"으로 맞춘다 |

### 시안 후보

자리는 정해졌다. 구현한 뒤 실제 화면(393px·360px, 평소·검색 중·결과 없음, 밝은·어두운 테마)을 보여 드리고 확인받은 다음 PR을 연다.

## 세부 계획

| 위치 | 변경 내용 |
| --- | --- |
| `src/pages/bookmark/hooks/useBookmarkPage.ts` | `BookmarkFolderUtil.orderPinnedFirst`로 정렬한 폴더로 `useBookmarkFolderNameSearch`를 부르고 `folderNameSearch`로 돌려준다 |
| `src/pages/bookmark/BookmarkPage.tsx` | 폴더 목록 구역의 `h1`을 빼고 `nameSearch={folderNameSearch}`를 넘긴다 |
| `src/widgets/bookmark/folder-nav/ui/MobileBookmarkFolderList.tsx` | 제목 줄(제목, `SearchInput`, 결과 수를 읽는 `role="status"`), 검색 중 구획 숨김, 결과 없음 문구. "내 폴더" 카드에 `data-folder-id`와 하단 탭을 피하는 `scroll-mb` |
| `src/widgets/bookmark/folder-nav/hooks/useMobileBookmarkFolderList.ts` | `nameSearch`를 받아 보일 폴더, 미분류 표시 여부, 결과 없음, 만든 뒤 처리(검색 중이었으면 풀고 스크롤)를 계산한다. 이름 창에는 거르지 않은 전체 폴더를 계속 넘긴다 |
| `src/widgets/bookmark/folder-nav/ui/BookmarkFolderNameSheet.tsx` | 새 폴더 폼에 `initialName`과 `onCreated`를 더해 기존 `useCreateFolderForm`에 넘긴다 |
| `src/entities/bookmark/folder/hooks/useBookmarkFolderNameSearch.ts`, `bookmark-folder.const.ts` | 쓰는 곳을 적은 주석에 모바일 목록을 더한다(동작 그대로) |
| `src/shared/config/whats-new-entries.ts`, `whats-new.ts` | id `mobile-folder-name-search`, 제목 "폰 북마크 화면에서도 폴더 이름을 검색할 수 있어요", 본문 "폴더가 9개 이상이면 북마크 제목 옆에 검색칸이 생겨요.", 링크 "북마크 보기". 최신 id도 고친다 |
| `docs/BOOKMARK.md` | §1 표와 설명, §5 "폴더 이름 검색"·"새 폴더를 만든 뒤"·"폰 폴더 이름 창", §8 코드 지도, §9 검증, 마지막 검토일 |
| `docs/TESTING.md`, `CHANGELOG.md` | e2e 표 한 줄, `[Unreleased]` Added 한 항목 |
| `docs/plans/` | 이 계획을 `2026-12-29-mobile-folder-name-search.md`로 복사하고, 12-07 계획의 결과 블록에 "대체됨(일부)"를 덧붙인 뒤 `pnpm docs:index`로 색인을 다시 만든다 |

화면 문구는 `TEXTS`에 이미 있는 것(`folderNameSearch`, `searchNoMatch`, `folderSearchResultCount`)을 쓴다.

순서: 워크트리 생성(로컬 main이 1커밋 뒤라 `origin/main` 기준) → 실패하는 테스트 → 구현 → 실제 화면 확인 → 문서 → plan-verifier
대조 → PR → 병합 승인 → 배포 확인.

## 영향 범위

- `BookmarkFolderNameSheet`는 모바일 목록만 쓴다. 더하는 속성은 새 폴더에만 쓰고 이름 바꾸기는 그대로다.
- 검색 중 이름을 바꿔 검색어에 안 맞게 되면 그 카드가 목록에서 빠진다. 사이드바와 같은 동작이다.
- 검색 중 고정·삭제를 해도 `useFollowFocusOnReorder`에는 지금 그려진 카드 순서를 넘긴다.
- 새 폴더 창은 뒤로가기 칸을 되돌리며 닫힌다. 이때 스크롤 복원이 새 카드로 내려가는 스크롤을 덮을 수 있어 e2e로 확인한다.
- 바뀌지 않는 것: API·쿼리 키·URL `q`(글 검색), 데스크톱 사이드바, 저장 창, BE.

## 검증 방법

- 단위(`MobileBookmarkFolderList.test.tsx`): 8개면 칸 없음, 9개면 있음, 검색 중 구획 숨김과 미분류 규칙, 결과 없음 문구와 결과 수,
  새 폴더 창에 검색어 채움, 만든 뒤 검색 풀림. 구현을 일부러 깨서 실패하는지 한 번 본다.
- e2e(신규 `e2e/bookmark-folder-name-search.mobile.spec.ts`): 검색 → 폴더 → ←에서 검색어 유지, 상세를 다녀오면 지워짐, 목록이
  늦게 와도 "전체" 줄의 위치가 그대로, 만든 뒤 새 카드가 하단 탭에 가리지 않고 보임, 360px에서 안내 글자가 안 잘림.
- 기존 북마크 e2e 중 관련 스펙: `bookmark.mobile`, `bookmark-folder-name-sheet.mobile`, `bookmark-resize-keeps-input`.
- `pnpm type-check` · `pnpm test:related` · `pnpm lint` · `pnpm check:deps` · `pnpm check:docs`. 전체 검사는 PR CI가 돈다.
- `browser-verification` skill로 모바일 화면을 녹화해 보여 드린다(모킹, 폴더 12개).
- 완료 조건: 위 검사 통과, 녹화에서 네 흐름(거르기, ←로 돌아오기, 결과 없음, 만들기)이 보임, PR CI와 배포 워크플로가 success.

## 남은 것

- 자동 브라우저에는 화면 키보드가 없어 실제 폰에서 키보드가 결과를 얼마나 가리는지는 보지 못한다. 검색칸이 맨 위라 가려질 위험은
  작다고 보고 확인 이슈는 열지 않는다.
- 저장한 **글** 검색을 첫 화면에도 둘지는 이번 범위가 아니다. 지금처럼 폴더(전체 포함)에 들어가면 있다.
