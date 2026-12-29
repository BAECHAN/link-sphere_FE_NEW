# 북마크 폴더 이름 검색 (저장 모달·데스크톱 사이드바)

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(.claude/CLAUDE.md "계획과 PR 본문"). 아래는 승인된 계획 원문 -->

## 구현 결과

> #720 · 2026-12-07 대조 · 이탈 3 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 이탈(사용자 선택): 저장 창 검색칸의 Enter는 "아무것도 하지 않음" 대신 커서만 빼 화면 키보드를 내린다. 첫 결과에
  저장하지 않는 것은 계획 그대로다
- 이탈(절차): "시안을 고른 뒤 반영" 대신 문구·화면을 먼저 넣고 실제 화면 미리보기로 물었다. 간격은 따로 묻지 않았다.
  고른 결과가 모두 "그대로"라 다시 고친 곳은 없다
- 이탈(검증 범위): 녹화는 폴더 26개가 아니라 12개(9개 기준을 넘고 한 화면을 넘는 수)로 찍었다. 네 흐름(저장 창 ESC 두
  번 포함, 모바일 시트, 사이드바, 8개면 칸 없음)은 모두 담았다
- 미구현 → 보완함: `useCreateFolderFromQuery` 단위 테스트, 걸러진 사이드바 목록에서 고정 뒤 포커스 행 따라가기 테스트,
  `docs/BOOKMARK.md` §1 표 아래 "폴더 이름 검색칸은 별개" 한 줄
- 계획에 없던 변경: 사이드바 검색칸의 ESC로 검색어 지우기(사용자 확인), 저장 창 검색칸의 `enterKeyHint="search"`, 사이드바
  결과 수 `role="status"`, 사이드바 "내 폴더" 라벨을 걸러지기 전 목록 기준으로 보이기, `docs/BOOKMARK.md` §7·§9·§11 갱신,
  데스크톱 저장 창 높이 고정을 지키는 e2e 1건
- 남은 것의 결정: 실기기 화면 키보드 확인은 하지 않기로 했다(사용자 결정). `manual-check` 이슈는 열지 않았다
- 대체됨(일부): `docs/plans/2026-12-19-bookmark-sheet-keyboard.md`(#783) — 결과가 없을 때의 `"검색어" 폴더 만들기`와
  `useCreateFolderFromQuery`를 없애고, 여기서 기각했던 "새 폴더 만들기 입력칸에 검색어 채우기"로 바꿨다
- 대체됨(일부): `docs/plans/2026-12-29-mobile-folder-name-search.md`(#898) — 여기서 두지 않기로 한 모바일 폴더 목록에도 폴더 이름
  검색을 넣었다

<!-- plan-result:end -->

> 폴더가 많아도 저장 모달과 데스크톱 사이드바에서 폴더 이름으로 바로 걸러 찾게 한다. FE만 고치고, 서버 요청은 늘지 않는다.

## Context

폴더가 많아지면서 원하는 폴더가 한눈에 안 들어온다는 사용자 요청(2026-12-07)이다. 글 검색(폴더 안 `?q=`)은
2026-07-11부터 있지만, 폴더 **이름**으로 찾는 수단은 없다.

- 운영 DB 조회(읽기 전용 `linksphere-ro`, `bookmark_folders`를 회원별로 셈, 2026-12-07): 폴더가 있는 회원 4명,
  최대 26개, 중앙값 6.5개, 10개 이상 2명. 폴더 개수 한도는 없다(BE `BookmarkFolderLimits`는 이름 길이만 정함).
- 데스크톱 저장 모달의 목록은 최대 384px(`max-h-96`)라 한 화면에 9줄쯤 보인다. 26개면 세 화면 가까이 스크롤한다.
- 세 화면(저장 모달·사이드바·모바일 그리드)은 모두 `useBookmarkFolderListQuery`로 폴더 전체를 한 번에 받는다.
  쪽 나눔이 없어서 화면에서 거르기만 하면 된다.

```mermaid
flowchart LR
  Q[useBookmarkFolderListQuery<br/>폴더 전체] --> F[BookmarkFolderUtil.filterByName<br/>신규]
  F --> M[저장 모달<br/>BookmarkFolderSelectDialog]
  F --> S[데스크톱 사이드바<br/>FolderSidebar · 내 폴더 목록만]
  M -->|결과 없음| MC["'검색어' 폴더 만들기<br/>→ 만들고 그 폴더에 저장(선택)"]
  S -->|결과 없음| SC["'검색어' 폴더 만들기<br/>→ 만들고 검색 풀기"]
```

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 넣을 곳 | 저장 모달, 데스크톱 사이드바 | 사용자 선택(2026-12-07). 모바일 폴더 그리드는 넣지 않는다 |
| 거르는 곳 | 화면(클라이언트) | 폴더 전체를 이미 받아 온다. 서버 검색은 요청과 BE 변경이 늘 뿐이다 |
| 보이는 조건 | 폴더 9개 이상, 또는 검색어가 남아 있을 때 | 사용자 선택("N개 이상일 때만"). 9는 데스크톱 모달 한 화면의 줄 수다. 검색어가 남아 있는데 칸을 숨기면 걸러진 목록을 풀 수 없다 |
| 결과 없음 | "'검색어' 폴더 만들기" 바로가기 | 사용자 선택. 모달은 기존 새 폴더 흐름처럼 만들고 그 폴더를 고른다(즉시 저장이면 저장, 등록 폼이면 선택) |
| 사이드바 위치 | "내 폴더" 라벨 바로 아래, 스크롤 목록 바로 위 | 사용자 선택. 걸러지는 목록 바로 위라 무엇을 거르는지 분명하다. 맨 위 안은 전체·미분류도 걸러야 하는지 헷갈려서 기각 |
| 사이드바 만들기 | 만들고 검색을 푼다(폴더 이동 없음) | 사용자 선택. "만들고 열기"는 빈 폴더 화면으로 떠나고, "입력칸 채워 열기"는 한 번 더 눌러야 해서 기각 |
| 모달 ESC | 검색어가 있으면 지우기, 비어 있으면 닫기 | 사용자 선택. 지금 "새 폴더 입력 접기"와 같은 방식이다 |
| 모달 검색 중 목록 | 최근 구획과 "내 폴더" 제목을 없애고 맞는 폴더만 한 번씩. 미분류도 이름이 맞을 때만 | 사용자 선택. 지금은 최근 구획과 본 목록에 같은 폴더가 중복으로 나온다 |
| 맞추는 방식 | 대소문자 무시, 공백 제거 뒤 부분 일치 | BE 글 검색도 공백을 지우고 맞춘다(`PostSearchQuery.kt`). 초성 검색은 넣지 않는다(요청 밖) |
| Enter 동작 | 아무것도 하지 않음 | 모달은 행을 누르는 순간 저장된다. "Enter로 첫 결과 저장"은 실수 저장 위험이 있다 |
| 처음 열 때 커서 | 지금 포커스 동작을 유지하고 검색칸에 자동 포커스하지 않는다 | 모바일은 자동 포커스하면 화면 키보드가 목록을 가린다. 데스크톱도 지금 동작을 바꾸지 않는다 |
| 검색어 보관 | 화면 안 상태. 모달은 닫으면 비운다. URL에 넣지 않는다 | 사이드바와 같은 페이지의 글 검색이 `?q=`를 쓴다. 다시 열었을 때 걸러진 목록이 보이면 폴더가 사라진 것처럼 보인다 |
| 다른 서비스 선례 | 확인 못 함 | Pinterest·Gmail 도움말 검색으로는 저장 창의 검색칸 유무를 확인하지 못했다. 구현 전에 다시 찾고, 못 찾으면 "확인 못 함"으로 문서에 남긴다 |

### 시안 후보 (반영 전 승인)

문구(입력칸 안내 글, 결과 없음 문구, 만들기 줄 문구)와 간격은 실제 스타일로 그린 화면을 데스크톱 모달·모바일
시트·사이드바별로 나란히 보여 주고 사용자가 고른 뒤 확정한다. 검색어가 15자를 넘을 때(만들 수 없는 이름) 만들기
줄을 어떻게 보일지도 이 단계에서 함께 고른다.

## 세부 계획

| 위치 | 변경 내용 |
| --- | --- |
| `src/entities/bookmark/folder/utils/bookmark-folder.util.ts` | `static filterByName(folders, query)`와 이름 정규화(소문자, 공백 제거)를 더한다 |
| `src/entities/bookmark/folder/config/bookmark-folder.const.ts` | `FOLDER_NAME_SEARCH_MIN_COUNT = 9` |
| `src/entities/bookmark/folder/hooks/useFolderNameSearch.ts` (신규) | 검색어 상태, 걸러진 목록, `isSearching`, `showSearch`(9개 이상 또는 검색어 있음), `clear`를 돌려준다. 모달과 사이드바가 함께 쓴다 |
| `src/entities/bookmark/folder/hooks/useCreateFolderFromQuery.ts` (신규) | 검색어로 폴더를 만드는 한 번 누르기 동작. 중복 제출 막기, 세션 만료 무시, 실패 토스트는 `useNewFolderInput`·`useCreateFolderForm` 패턴을 따른다. 실패 문구는 호출하는 쪽이 넘긴다 |
| `src/features/bookmark/select/hooks/useBookmarkFolderSelect.ts` | 모달이 닫히면 검색어를 비우고, 검색 중 목록(최근 구획·미분류 처리)을 돌려준다 |
| `src/features/bookmark/select/ui/BookmarkFolderSelectDialog.tsx` | 헤더 아래 고정 영역에 `SearchInput`(X 포함)을 둔다. 검색 중에는 맞는 행만 보인다. 결과 없음 안내와 만들기 줄, 결과 수를 읽어 주는 `role="status"`를 둔다. `onEscapeKeyDown`은 새 폴더 입력 접기 → 검색어 지우기 → 닫기 순서로 처리한다 |
| `src/widgets/bookmark/folder-nav/hooks/useFolderSidebar.ts` | 사이드바에서 `useFolderNameSearch`를 쓰고, 만들기에 성공하면 검색어를 비운다 |
| `src/widgets/bookmark/folder-nav/ui/FolderSidebar.tsx` | "내 폴더" 라벨 아래에 검색칸을 둔다. 스크롤 목록만 걸러지고, 결과 없음 안내와 만들기 줄을 둔다 |
| `src/shared/config/texts.ts` | 안내 글, 결과 없음, `createFromQuery(name)`, 결과 수(화면 읽기용) 키를 더한다(`texts-conventions` skill) |
| 테스트 | util·두 훅 단위 테스트, `PostCardBookmarkFolderDialog.test.tsx`·`FolderSidebar.test.tsx`에 걸러짐·ESC·만들기·닫았다 열면 초기화 케이스를 더한다 |
| `docs/BOOKMARK.md` §5 | "폴더 이름 검색" 절과 결정 경위를 쓴다. §1 표와 마지막 검토일도 고친다 |
| `CHANGELOG.md` | `[Unreleased]` Added 항목 |
| `docs/plans/2026-12-07-bookmark-folder-name-search.md` | 이 계획을 복사하고 `pnpm docs:index`로 색인을 다시 만든다 |

## 영향 범위

- `BookmarkFolderSelectDialog`는 카드 즉시 저장(`PostCardBookmarkFolderDialog`·`GlobalPostBookmarkFolderDialog`)과
  등록 폼 지연 선택(`PostCreateBookmarkFolderField`)이 함께 쓴다. 등록 폼에서 "만들기"를 누르면 저장이 아니라 선택이
  된다. 기존 `handleFolderCreated` 흐름을 그대로 쓴다. 정확한 사용처는 구현 때 `pnpm graph:focus`로 뽑는다.
- `BookmarkFolderUtil`은 여러 곳에서 import한다. 메서드만 더하고 기존 메서드는 건드리지 않는다.
- 폴더가 8개 이하인 사람에게는 화면 변화가 없다(검색칸이 안 보임).
- 사이드바를 걸러 둔 상태에서도 고정·이름 바꾸기·삭제는 그대로 된다. `useFollowFocusOnReorder`가 걸러진 목록에서도
  깨지지 않는지 테스트로 확인한다.
- 바뀌지 않는 것: API·쿼리 키·URL `q`(글 검색)·모바일 폴더 그리드·BE.

## 검증 방법

- `pnpm type-check` · `pnpm test` · `pnpm lint` · `pnpm check:deps` · `pnpm check:docs`(머지 게이트와 같은 묶음)
- 새 테스트는 구현을 일부러 깨서 실패하는지 한 번 확인한다.
- `browser-verification` skill로 녹화한다(MSW 모킹, 폴더 26개): 데스크톱 모달(걸러짐 → ESC 두 번 → 결과 없음 → 만들고
  저장), 모바일 시트 393px, 사이드바(걸러짐 → 만들기 → 검색 풀림), 폴더 8개일 때 칸 없음.
- 완료 조건: 위 명령이 모두 통과하고, 녹화에서 네 흐름이 보이고, PR CI와 배포 워크플로가 success.

## 남은 것

- 실기기 화면 키보드가 모바일 시트 목록을 얼마나 가리는지는 에뮬레이션으로 볼 수 없다. 사람이 직접 확인할지는
  구현 뒤에 묻는다(확인하기로 하면 `manual-check` 이슈를 연다).
