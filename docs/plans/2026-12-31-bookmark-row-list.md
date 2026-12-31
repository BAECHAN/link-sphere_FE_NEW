# 북마크 글 목록을 한 줄 목록으로 바꾸기

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #923 · 2026-12-31 대조 · 이탈 3 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 이탈(사용자 승인): 컴퓨터 줄은 제목 한 줄·설명 한 줄로 하기로 했는데, 줄의 안쪽 폭이 576px보다 좁으면(폴더 사이드바가 옆자리를 차지하는 태블릿 세로 등) 설명을 빼고 제목을 두 줄까지 보여 줌. 한 줄로는 제목이 너무 일찍 잘렸음
- 이탈(절차) → 보완함: 다음 글을 5줄 전에 받는 단위 테스트는 구현한 뒤에 씀. 코드를 일부러 깨서 실패하는 것을 확인함
- 이탈(절차) → 보완함: 768·800·1180·1280px의 어두운 테마는 대조 뒤에 찍음. 시안과 나란히 놓은 것은 시안이 있는 390px과 1180px뿐임
- 계획에 없던 변경(승인됨): 위의 좁은 폭 배치와 그 e2e
- 계획에 없던 변경(필수): 글 카드가 받는 유입 경로 값에서 북마크를 뺌. 북마크가 카드를 쓰지 않아 쓰이지 않는 값이 됨(동작은 그대로)
- 계획에 없던 변경(보강): 북마크 목록을 카드로 적은 다른 문서와 주석 동기화(`docs/COMMENT.md`, `docs/DEPLOY.md`, `docs/MYPAGE.md` 등)

<!-- plan-result:end -->

> 북마크 화면의 글을 카드 대신 한 줄씩 보여 준다. 피드와 글 화면의 카드는 그대로 둔다. PR 하나이고 API와 데이터는 바꾸지 않는다.

## Context

북마크는 저장해 둔 글을 다시 찾는 화면인데 피드와 같은 큰 카드를 써서, 한 화면에 글이 한두 개만 보인다. 2026-12-31 디자인
점검에서 시안을 나란히 보고 한 줄 목록을 골랐다. NN/g도 카드는 목록보다 훑어보기 어렵고, 비슷한 항목을 찾는 화면에는 세로 목록을 고려하라고
한다([Cards](https://www.nngroup.com/articles/cards-component/)).

| | 지금(카드) | 고친 뒤(줄) |
| --- | --- | --- |
| 폰 | 글 하나에 541px쯤(추정치) | 105px. 72px 정사각 그림, 제목 두 줄, `사이트 · 날짜`, 오른쪽에 ⋮와 북마크를 세로로 |
| 컴퓨터 | 1~3열 카드 | 88~105px 한 열. 112×63 그림, 제목 한 줄, 설명 한 줄, `사이트 · 날짜`, 오른쪽에 북마크와 ⋮를 가로로 |
| 그림 | 누르면 원래 사이트가 새 탭으로 열림 | 같은 동작. 모서리에 작은 ↗ 표시. 그림이 없으면 링크 아이콘 자리 |
| 제목과 빈 곳 | 글 화면 | 같다 |
| 상태 표시 | 비공개, 숨긴 글, 의미로 찾은 글, 내 메모 | 모두 남는다. 자물쇠는 날짜 옆, 나머지는 있을 때만 작은 한 줄 |
| 공유, 원본 링크 복사 | 카드의 버튼 | ⋮ 메뉴 |
| AI 요약, 태그, 카테고리, 글쓴이, 좋아요, 댓글 수 | 있음 | 줄에는 없다. 글 화면에서 본다 |

높이는 가짜 데이터로 그린 시안에서 잰 값이다. 숨긴 글, 메모, 의미 표시가 한 글에 겹치면 줄이 그만큼 높아진다.

## 대화와 달라진 점

- 상태 표시, 폰 버튼 44px과 줄 높이 105px, 제목 굵기 700은 처음 고른 시안에 없었다. 답(질문 12-31 "달라진 점"): 새 그림대로.
- 메모 줄과 자물쇠: 카드에서는 누르면 메모 창이 열리거나 글이 공개로 바뀐다. 줄에서는 어떻게 할지 시안에서 알리지 않았다. 답(질문 12-31 "달라진 점"): 보여 주기만. 누르면 글 화면으로 가고, 메모 수정과 공개 전환은 ⋮에서 한다.

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 그림을 누르면 | 원래 사이트, 새 탭 (**사용자**) | 글 화면으로 보내는 안은 저장한 링크까지 두 번 눌러야 한다 |
| ⋮ 메뉴 | 공유와 원본 링크 복사를 넣음 (**사용자**) | 줄에는 버튼을 둘 자리가 없다. 카드의 ⋮에는 넣지 않는다(카드에는 버튼이 있다) |
| "새로운 기능" 화면 | 올림 (**사용자**) | 제목 "북마크를 한눈에 훑어볼 수 있어요", 설명 "저장한 글이 한 줄씩 보여요. 그림을 누르면 원래 사이트가 열리고, 공유는 ⋮에 있어요." |
| 날짜 | 지금처럼 글이 올라온 날 | 저장한 날은 서버 응답에 없다. 대화에서 알렸다 |
| 설명을 못 가져온 글 | 컴퓨터에서는 설명 자리에 지금 카드의 안내 문구를 그대로 쓴다 (Claude) | 폰 줄에는 설명 자리가 없어 나오지 않는다 |
| 새 부품 `PostRow` | `widgets/post/post-card/ui/`에 둔다 (Claude) | `PostCard`에 줄 모양을 끼우면 상세·목록에 이어 세 번째 분기가 생겨 읽기 어렵다. `widgets/bookmark`에 두면 `usePostCard`를 쓰려고 같은 층끼리 import하게 된다 |
| 새 부품 `PostMenu` | `PostCard`의 ⋮ 메뉴를 그대로 옮겨 카드와 줄이 함께 쓴다 (Claude) | 복사해 두면 메뉴를 고칠 때 한쪽을 빠뜨린다 |
| 새 치수 `POST_ROW_GRID` | 한 열, 간격 0, 높이 추정 105px (Claude) | `POST_CARD_GRID`는 열 폭 300px과 카드 높이에 맞춘 값이다. 타입 `CardGridSpec`과 가상 스크롤 훅은 그대로 쓴다 |
| 새 함수 `UrlUtil.getSiteName` | 주소에서 `www.`를 뗀 사이트 이름 (Claude) | 같은 일을 하는 `siteHostOf`(`url.util.ts:5`)는 호스트만 받고 밖에서 쓸 수 없다. 그것을 감싸 잘못된 주소를 처리한다 |
| 다음 글 미리 받기 | 끝에서 2줄 → 5줄 전 (Claude) | 2줄은 카드로 1,000px이 넘지만 줄로는 210px이라 빨리 내리면 기다리게 된다. 피드도 5줄이다 |
| 이름 겹침 확인 | `PostRow`, `PostMenu`, `POST_ROW_GRID` | `src`와 `packages`에 같은 이름이 없다. 가상 스크롤의 `rowPosts`·`virtualRow`는 "격자의 한 줄"이라 뜻이 가깝지만 부품 이름과 섞여 읽히지 않는다 |

## 세부 계획

실패하는 테스트를 먼저 쓰고 고치기 전의 실패 출력을 남긴다.

```mermaid
flowchart TD
  Feed["피드·글 화면"] --> Card["PostCard"]
  Bookmark["BookmarkPage"] -->|"renderPost로 넘김"| Row["PostRow (새 부품)"]
  Card --> Menu["PostMenu (⋮, 옮긴 것)"]
  Row --> Menu
  Card --> Hook["usePostCard (그대로)"]
  Row --> Hook
```

| 위치 | 변경 내용 |
| --- | --- |
| `src/widgets/post/post-card/ui/PostRow.tsx` (신규) | 줄 하나. 제목 링크를 줄 전체로 늘리고 그림·버튼만 그 위에 올린다(`PostCard`와 같은 방법). 제목은 `h2`와 `text-card-title`, 상세로 갈 때 `backSource: 'bookmark'`. 수정 중 덮개도 옮긴다 |
| 같은 파일, 그림 | `LinkThumbnail`에 크기를 `className`으로 넘긴다. 그림이 없으면 링크 아이콘. 링크의 읽는 이름은 "react.dev 새 탭에서 열기" 꼴 |
| 같은 파일, 상태 줄 | 숨긴 글은 `HiddenLabel`, 메모와 의미 표시는 카드의 문구와 아이콘. 자물쇠에는 "비공개" 읽는 이름을 준다 |
| `src/widgets/post/post-card/ui/PostMenu.tsx` (신규), `PostCard.tsx` | ⋮ 메뉴를 옮긴다. 공유·원본 링크 복사 항목은 줄에서만 켠다. 복사 뒤 메뉴가 닫히게 한다(`handleCopyOriginalUrl`이 기본 동작을 막아 그대로 이으면 열린 채 남을 수 있다). 메모 창의 초점 표시 `data-post-menu-id`도 유지 |
| `src/widgets/post/post-card/config/post-row-grid.const.ts` (신규) | `POST_ROW_GRID` |
| `src/features/bookmark/toggle/ui/BookmarkPostButton.tsx` | 선택 속성 `className`을 더한다. 넘기지 않는 카드는 그대로다 |
| 줄의 버튼 크기 | 44px. 마우스를 쓰는 768px 이상에서만 36px(`md:pointer-fine:`) |
| `src/pages/bookmark/BookmarkPage.tsx` | `PostRow`와 `POST_ROW_GRID`를 넘긴다 |
| `src/widgets/bookmark/bookmark-post-list/hooks/useBookmarkPostList.ts` | `PREFETCH_ROW_LOOKAHEAD` 2 → 5 |
| `src/shared/utils/url.util.ts`, `src/shared/config/texts.ts` | `getSiteName`, 그림 링크의 읽는 이름 |
| `src/shared/config/whats-new-entries.ts`, `whats-new.ts` | 병합하는 날의 묶음 맨 위에 항목을 더하고 `LATEST_WHATS_NEW_ID`를 맞춘다. 북마크 화면 링크 포함 |
| 단위 테스트 | `PostRow.test.tsx`(신규), `url.util.test.ts`, `useBookmarkPostList.test.tsx`. `PostCard.test.tsx`는 고치지 않고 통과해야 한다 |
| `e2e/post-row.cases.ts`와 스펙 두 개 (신규) | 아래 "검증 방법" 2의 항목 |
| `e2e/bookmark-card-footer-layout.spec.ts` | 지운다. 북마크에 카드 버튼 줄이 없어진다. 줄의 배치는 위 새 스펙이 보고, 피드 카드는 `post-card-footer-layout`이 계속 본다 |
| `e2e/comment-icon-scroll.spec.ts` | "북마크 페이지에서 눌러도 같다" 하나를 지운다. 줄에는 댓글 버튼이 없다 |
| 문서 | `docs/BOOKMARK.md`(새 소절, 코드 지도), `docs/POST.md`(카드를 쓰는 곳), `docs/FE-ARCHITECTURE.md` §1·§26, `docs/DESIGN-SYSTEM.md` §5, `docs/SEARCH.md`·`docs/POST-DETAIL-BACK-NAVIGATION.md`(줄 번호), `docs/ONBOARDING.md`, `docs/PERFORMANCE.md`, `docs/TESTING.md` |
| `CHANGELOG.md`, `docs/plans/2026-12-31-bookmark-row-list.md` (신규) | `[Unreleased]` 항목, 이 계획의 사본. `pnpm docs:index`로 색인을 다시 만든다 |

공용 UI 패키지는 고치지 않는다. 고칠 일이 생기면 changeset이 필요하므로 멈추고 알린다.

## 영향 범위

- 화면: 북마크의 전체·미분류·폴더 글 목록과 북마크 내 검색 결과
- 북마크 창과 메모 창을 닫은 뒤 초점이 돌아갈 버튼. 줄에도 같은 표시를 둔다
- 글 화면의 "뒤로가기" 문구와 돌아왔을 때의 스크롤 자리
- iPad 가로(1180px)에서 북마크 카드가 한 열로 줄던 문제가 없어진다
- 바뀌지 않는 것: 피드와 글 화면의 카드, 그 ⋮ 메뉴, 폴더 사이드바와 폰 폴더 카드, 정렬, 북마크 검색, 첫 로딩과 빈 화면, API

## 검증 방법

1. `pnpm type-check`, `pnpm test:related`, `pnpm lint`, `pnpm check:deps`, `pnpm check:docs`
2. 새 e2e(가짜 API, 폰과 컴퓨터)
   - 폰 줄 높이 105px, 그림 72px. 컴퓨터는 한 열이고 그림 112×63
   - 제목·메모·자물쇠·빈 곳을 누르면 글 화면, 그림을 누르면 새 탭으로 원래 사이트
   - 버튼의 누르는 영역이 터치 44px 이상이고 제목 링크에 가려지지 않는다
   - ⋮에서 공유와 원본 링크 복사가 되고 메뉴가 닫힌다. 카드의 ⋮에는 두 항목이 없다
   - 비공개, 숨긴 글, 의미로 찾은 글, 메모가 보인다. 320px 폭과 긴 제목·긴 사이트 이름에서 넘치지 않는다
   - 끝까지 내려 다음 글을 받고, 글 화면에 갔다 돌아오면 보던 자리다
3. 닿은 기존 e2e: `/bookmark`를 여는 스펙 전체, `post-memo`, `dialog-return-focus`, `overlay-stacking`, `double-press`, `page-a11y`, `touch-targets`, `list-fetch-failure`, `post-card-*`
4. 768·800·1180·1280px과 390px에서 밝은·어두운 테마로 찍어 시안과 나란히 **대조 전에** 보여 준다. 누르는 동작은 녹화한다
5. `plan-verifier`로 계획과 대조한 뒤 PR을 연다. 병합은 사용자 승인을 받고, 병합 뒤 배포 성공을 확인한다

**완료 조건**: Context 표의 "고친 뒤"가 새 e2e나 화면으로 확인되고, PR CI의 `check`·`e2e`가 통과한다. 피드 카드의 단위 테스트와 e2e는
기대값을 바꾸지 않고 통과한다. 병합 뒤에는 그 커밋의 배포가 성공한다.

**멈추고 묻는 조건**: 어느 폭에서든 시안과 다른 배치가 필요하거나, 공용 UI 패키지 또는 API를 고쳐야 하면 고치기 전에 묻는다.

## 남은 것

- 실제 폰과 iPad에서 보이는 모습은 자동 브라우저로 확인하지 못한다. 배포 뒤 편할 때 한 번 봐 달라고 알리고, 확인 이슈는 열지 않는다.
- 저장한 날짜 표시는 서버 응답을 바꿔야 해서 넣지 않았다. 원하면 따로 계획한다.
