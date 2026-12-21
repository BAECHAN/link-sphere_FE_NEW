# 프론트 화면 쪽의 `Folder…` 이름을 `BookmarkFolder…`로 맞춤

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #840 · 2026-12-21 대조 · 이탈 0 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 이탈·미구현·계획에 없던 변경 없음

<!-- plan-result:end -->

> 동작은 바꾸지 않고 이름만 바꾼다. 다른 폴더에서도 불러 쓰는 화면 부품·훅·타입 6개와, 그 부품의 전용 훅 2개다. 프론트엔드 PR 1개다.

## Context

12-21에 백엔드(BE #326)와 프론트의 타입·API 이름(#834, #838)을 `BookmarkFolder…`로 맞췄다. 그 뒤 두 저장소를 다시 검색하니 프론트 화면 쪽에는
`BookmarkFolderSelectDialog`와 `FolderSidebar`처럼 두 방식이 섞여 있었다. 불러 쓰는 쪽에서는 이름만 보이므로 무엇의 폴더인지 바로 알기 어렵다.

**지금 상황** (FE `origin/main` `1830bd2b`에서 직접 검색)

- 옛 이름은 코드·e2e 35개 파일, 공용 UI 패키지 2개 파일(주석), 문서와 skill에 있다. 새 이름과 겹치는 기존 이름은 없다.
- 이름이 문자열로 쓰이는 곳은 `RootLayout.tsx`의 lazy import 경로와 테스트 제목뿐이다. 배포·검사 설정에는 없다.
- 열린 FE PR은 없다. 다른 세션의 워크트리 하나가 `packages/ui/package.json`을 고치는 중인데, 이 계획이 고칠 파일과 겹치지 않는다.

**완료 조건**

- 옛 이름 8개가 `src`, `e2e`, `packages`, `.claude`에 0건이다. 문서에는 지난 일을 적은 기록에만 남는다.
- 이름·파일 경로·서식 말고는 코드에 차이가 없고, 테스트의 기대값이 그대로다.
- 머지 게이트가 통과한다. 병합은 사용자 승인 뒤에 한다.

## 대화와 달라진 점

- 처음 말한 6개에 전용 훅 2개(`useFolderSidebar`, `useMobileFolderList`)를 더해 8개다. 질문 카드로 답을 받았다(12-21).

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 범위 | 다른 폴더에서 불러 쓰는 6개 (**사용자**, 12-21) | 안에서만 쓰는 `FolderItem`, `FolderCard`, `useFolderActions` 등은 경로 `widgets/bookmark/folder-nav`가 북마크 폴더임을 알려 준다. 기각: 모두 바꾸기(길어지기만 함) |
| 전용 훅 2개 | 부품 이름을 따라 함께 바꿈 (**사용자**, 12-21 카드) | `PostList`–`usePostList`처럼 부품과 훅이 짝이다. 기각: 6개만 바꾸기 |
| 딸린 이름 | 함께 바꿈 (Claude) | `FolderSidebarProps`, `MobileFolderListProps`와 테스트 도우미 `renderFolderSidebar`, `renderMobileFolderList`. 부품 이름이 그대로 들어 있다 |
| 폴더 이름 `post-folder-dialog`, `folder-nav` | 그대로 (Claude) | `widgets/bookmark/` 아래라 뜻이 드러난다 |
| 함수 prop `renderFolderSelect`, 지역 변수 `scrollToCreatedFolder`, `folderSearch` | 그대로 (Claude) | 그 부품 안에서만 읽히는 이름이다 |
| 공용 UI 패키지의 주석 | 새 이름으로 맞추고 빈 changeset을 더함 (Claude) | `KebabMenu.tsx`와 스토리의 주석 3줄이 `FolderSidebar.tsx`를 가리킨다. 그대로 두면 없는 파일을 가리킨다. 쓰는 쪽에 닿지 않는 변경은 `--empty`로 적는 것이 규칙이다 |
| 문서의 지난 기록 | 그대로 (Claude) | 지금을 설명하거나 파일 위치를 가리키는 곳만 바꾼다. `DECISIONS.md`와 옛 계획, `BOOKMARK.md`의 당시 검증·수정 기록은 고치지 않는다 |

새로 만드는 부품·훅·타입은 없다.

### 비슷한 이름 확인

| 새 이름 | 비슷한 기존 이름 | 판단 |
| --- | --- | --- |
| `PostBookmarkFolderDialogHost` | `GlobalPostBookmarkFolderDialog`, `PostCardBookmarkFolderDialog` | `Host`가 `Global…`을 그리고 `Global…`이 `PostCard…`를 그리는 한 묶음이라, 같은 말이 들어가는 편이 관계가 잘 보인다 |
| `useBookmarkFolderNameSearch` | `useBookmarkSearch` | 앞은 폴더 이름으로 폴더를 거르고 뒤는 폴더 안의 글을 찾는다. `FolderName`으로 갈린다 |
| `MobileBookmarkFolderList` | `BookmarkFolderListResponse` | 화면 부품과 응답 타입이다. `Mobile`과 `Response`로 갈린다 |
| `PostCreateBookmarkFolderSelectRenderProps` | `BookmarkFolderSelectRenderProps` | 둘 다 폴더 선택 창에 넘기는 값이고, 앞은 글쓰기 폼용이다 |

### 위험 관리

- **이름이 겹쳐 다른 것까지 바뀜** — #838에서 테스트 도우미 이름이 이미 있던 함수와 겹쳐 실패했다. 이번에는 바꾸기 전에 새 이름을 모두 검색했고 0건이다. 영문·숫자·`_`를 경계로 정확히 맞는 이름만 바꾼다.
- **파일을 옮겨 문서의 `파일:줄`이 어긋남** — `pnpm check:docs`로 확인한다.
- **다른 세션과 겹침** — 병합 직전에 main이 움직였으면 rebase하고 다시 검사한다.

## 세부 계획

### 이름 (8개)

| 위치 | 기존 | 신규 |
| --- | --- | --- |
| `src/widgets/bookmark/folder-nav/ui/` | `FolderSidebar` | `BookmarkFolderSidebar` |
| 〃 | `MobileFolderList` | `MobileBookmarkFolderList` |
| `src/widgets/bookmark/folder-nav/hooks/` | `useFolderSidebar` | `useBookmarkFolderSidebar` |
| 〃 | `useMobileFolderList` | `useMobileBookmarkFolderList` |
| `src/widgets/bookmark/post-folder-dialog/ui/` | `PostFolderDialogHost` | `PostBookmarkFolderDialogHost` |
| `src/entities/bookmark/folder/hooks/` | `useFolderNameSearch` | `useBookmarkFolderNameSearch` |
| 〃 | `useScrollToCreatedFolder` | `useScrollToCreatedBookmarkFolder` |
| `src/features/post/create/ui/PostCreateBookmarkFolderField.tsx` | `PostCreateFolderSelectRenderProps` | `PostCreateBookmarkFolderSelectRenderProps` |

마지막 타입을 뺀 7개는 파일 이름도 `git mv`로 바꾼다. 테스트 파일 6개도 함께 옮겨 모두 13개다.

### 따라 고칠 곳

| 위치 | 변경 내용 |
| --- | --- |
| `BookmarkPage.tsx`, `RootLayout.tsx`, `PostSubmitPage.tsx`, `CreatePostForm.tsx`, `useBookmarkFolderSelect.ts` 등 | import와 부르는 이름, `RootLayout.tsx`의 lazy import 경로 |
| `src`와 `e2e`의 주석, 테스트 제목, 테스트 도우미 | 옛 이름을 새 이름으로. 단언은 그대로 |
| `packages/ui/src/elements/KebabMenu.tsx`, `KebabMenu.stories.tsx` | 주석 3줄. `.changeset/`에 빈 changeset 1개 |
| `docs/BOOKMARK.md` | 지금 구조를 설명하는 곳과 파일 위치. 이름 이력을 적은 문장(1714행 부근)에 이번 변경 한 줄을 더함 |
| `docs/FE-ARCHITECTURE.md`, `docs/DESIGN-SYSTEM.md`, `docs/TESTING.md`, `docs/BACK-NAVIGATION.md` | 파일과 부품을 가리키는 곳 |
| 고친 문서의 "마지막 검토" 줄 | 줄이 있는 문서만 날짜와 고친 절을 적음 |
| `.claude/skills/design-tokens/SKILL.md`, `.claude/skills/responsive-ux/SKILL.md` | 예시로 적은 파일 이름 |
| `docs/plans/2026-12-21-bookmark-folder-ui-naming.md` (신규), `docs/PLANS-INDEX.md` | 이 계획의 사본과 `pnpm docs:index` 결과 |

`CHANGELOG.md`에는 적지 않는다. 사용자가 느끼는 동작이 바뀌지 않는다.

### 순서

1. 프론트 워크트리를 만든다. 파일을 옮기고 이름을 바꾼 뒤 주석과 문서를 맞춘다.
2. 아래 검증을 돌린다.
3. `plan-verifier` 대조 → PR → CI 확인 → 보고.
4. 사용자 승인 뒤 squash 병합 → 배포 성공과 운영 버전 확인 → 워크트리와 로컬 브랜치 정리.

## 영향 범위

- **쓰는 곳**: `/bookmark` 화면(사이드바, 모바일 폴더 목록), 카드 북마크 창, 글쓰기 폼의 폴더 선택. 모두 이름만 바뀐다.
- **그대로인 것**: 화면, 문구, API, 캐시 키, 공용 UI 패키지의 동작과 버전.
- **빌드 결과**: 따로 나뉘는 `PostFolderDialogHost` 파일의 이름이 바뀐다. 배포 때마다 파일 이름이 바뀌는 것과 같다.
- **되돌리기**: PR을 되돌리면 된다.

## 검증 방법

| 확인 | 방법 |
| --- | --- |
| 이름 말고 바뀐 것이 없는지 | 바뀐 코드에 이름 표를 거꾸로 적용해 main과 비교. import 줄바꿈 같은 서식 차이만 남는지 |
| 옛 이름이 남았는지 | 옛 이름 8개와 딸린 이름을 `git grep -nP`로 검색 |
| 타입·린트·서식·의존성 | `pnpm check` |
| 단위 테스트 | `pnpm test`. 기대값 변경 0건인지 diff로도 확인 |
| 문서 | `pnpm check:docs` |
| 공용 UI 패키지 | 커밋한 뒤 `pnpm check:changeset` |
| 화면 동작 | PR CI의 e2e(북마크 사이드바·모바일 목록·카드 북마크 창·글쓰기) |
| 운영 반영 | Frontend Deploy 성공과 `version.json`의 sha |

새 테스트는 만들지 않는다. 동작이 그대로라 기존 테스트가 기대값 변경 없이 통과하는 것이 증거다. 화면이 바뀌지 않아 녹화도 하지 않는다.

## 남은 것

- `folder-nav` 안에서만 쓰는 `FolderItem`, `useFolderActions` 등은 그대로 둔다. 다른 폴더에서도 쓰게 되면 그때 이름을 맞춘다.
- 저장소 밖 코드 지도(floorplan)의 이름은 다음 "평면도 업데이트" 때 맞춰진다.
