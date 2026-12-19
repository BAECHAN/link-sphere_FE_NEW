# 북마크 창을 닫을 때 카드가 빠졌으면 초점을 다음 카드로 옮기기 (#512)

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #790 · 2026-12-19 대조 · 이탈 0 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 계획에 없던 변경(승인됨): "남은 것"의 드문 경우(응답 전에 Esc로 닫고 그 요청이 실패)는 브라우저에서 재현됐다. 보완안도 시험했지만 코드를 읽기 어렵고 다른 화면에서 엉뚱한 버튼이 초점을 가져갈 위험이 있어 고치지 않았다. 한계와 다시 볼 조건을 `docs/BOOKMARK.md` §11과 `CHANGELOG.md`에 적었다
- 계획에 없던 변경(보강): `docs/BOOKMARK.md`의 마지막 검토 줄과, 글·댓글 삭제 뒤 초점·화면 낭독기 미확인을 §11에 기록
- 계획에 없던 변경(보강): 문서 동기화 — 이번 변경으로 밀린 `docs/BOOKMARK.md`·`docs/BACK-NAVIGATION.md`·`e2e/bookmark.spec.ts` 주석의 줄 번호

<!-- plan-result:end -->

> 북마크 페이지에서 폴더를 빼 카드가 사라져도, 창을 닫은 뒤 키보드 초점이 다음 카드의 북마크 버튼에 남는다.

## Context

북마크 페이지에서 카드의 북마크 창으로 그 폴더를 빼면 카드가 목록에서 바로 빠진다. 창이 닫힌 뒤 초점을 돌려줄 버튼이 없어 초점이 `body`로 가고, 다음 Tab은 화면 맨 앞부터 시작한다([#512](https://github.com/BAECHAN/link-sphere_FE_NEW/issues/512)).

코드에서 확인한 사실은 다음과 같다. 브라우저 재현은 아직 하지 않았고, 구현의 첫 단계로 한다.

- 공용 훅 `useReturnFocus`(#746)는 연 버튼이 DOM에 남아 있을 때만 동작한다(`packages/ui/src/lib/hooks/useReturnFocus.ts:43-48`).
- 창의 `onCloseAutoFocus`에서 먼저 `preventDefault`하면 쓰는 쪽이 이긴다(`packages/ui/src/atoms/dialog.tsx:174`). 부품 문서도 연 버튼이 사라지는 창은 이렇게 하라고 안내한다.
- 카드가 바로 빠지는 화면은 북마크 페이지뿐이다. 폴더에서 빼기, 전체 해제, 북마크 제거, 미분류에서 폴더로 옮기기가 해당한다. 피드의 "북마크" 필터는 카드를 바로 빼지 않는다.
- 목록은 행의 첫 글 번호로 행을 구분한다(`useWindowGridVirtualizer.ts`의 `getItemKey`). 행의 첫 카드가 빠지면 그 행이 새로 그려져 **이웃 카드의 버튼도 새 요소가 된다**. 요청이 실패해 카드가 돌아올 때도 같다.

```mermaid
flowchart TD
  open["북마크 버튼을 누름"] --> save["화면에 있는 카드들의 글 번호 순서와 주소를 기억"]
  save --> close["창이 닫힘"]
  close --> free{"초점이 body이고<br/>주소가 그대로인가"}
  free -->|"아니오"| keep["건드리지 않음"]
  free -->|"예"| own{"연 글의 버튼이 있나"}
  own -->|"있음"| ownBtn["그 버튼"]
  own -->|"없음"| next{"뒤 카드가 있나"}
  next -->|"있음"| nextBtn["가장 가까운 뒤 카드의 북마크 버튼"]
  next -->|"없음"| prev{"앞 카드가 있나"}
  prev -->|"있음"| prevBtn["가장 가까운 앞 카드의 북마크 버튼"]
  prev -->|"없음"| title["폴더 제목"]
```

## 판단이 필요했던 항목

| 항목 | 결정 | 정한 사람 | 근거·기각한 대안 |
| --- | --- | --- | --- |
| 옮길 곳 | 다음 카드의 북마크 버튼 | 사용자 | 글을 연달아 정리하기 쉽다. 제목 링크는 글 이름을 읽어 주지만 버튼까지 Tab을 여러 번 눌러야 한다. 버튼 이름이 카드마다 같아 어느 글인지 바로 알 수 없는 점은 감수한다 |
| 목록이 빌 때 | 폴더 제목 | 사용자 | 어느 폴더인지 읽어 주고 다음 Tab이 제목 옆 버튼으로 간다. 빈 목록 문구는 화면 끝이라 다음 Tab이 밖으로 나간다 |
| 다음 카드가 없을 때 | 이전 카드 | 질문에 적어 확인받음 | Primer: _"다른 댓글이 없으면 이전 댓글을 쓴다"_ (번역, [Focus management](https://primer.style/accessibility/design-guidance/focus-management/)) |
| 이웃을 기억하는 법 | 글 번호 순서를 기억하고 닫힐 때 DOM에서 다시 찾음 | Claude | 버튼 요소를 기억하면 행이 새로 그려질 때 끊긴다. 목록 위젯이 순서를 넘기는 안은 목록·카드·버튼·창의 계약을 모두 바꿔야 한다 |
| 고칠 층 | 카드 북마크 창(`features/bookmark/toggle`) | Claude | 공용 부품은 "다음 카드"가 무엇인지 모른다. 부품 문서가 안내하는 방식과도 같다 |
| 주소가 바뀌었을 때 | 아무것도 하지 않음 | Claude | 창을 닫으며 다른 화면으로 가면 새 화면에 있는 같은 글로 초점이 튈 수 있다 |
| 스크롤 | 연 글의 버튼은 `preventScroll`, 다른 카드와 제목은 기본 `focus()` | Claude | 옮긴 초점이 화면 밖이면 키보드 사용자가 볼 수 없다. 이미 보이면 화면이 움직이지 않아야 하고, 이는 실측으로 확인한다 |

국내 기준 KWCAG 2.2의 6.1.2는 _"키보드에 의한 초점은 논리적으로 이동해야 하며, 시각적으로 구별할 수 있어야 한다"_ ([비공식 사본](https://a11ykr.github.io/kwcag22/))까지만 정한다. 항목이 사라진 뒤의 자리는 [W3C APG](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)(논리적 흐름을 잇는 다른 요소)와 Primer로 채웠다.

## 세부 계획

PR 하나다. 실패하는 e2e를 먼저 쓰고 고치기 전의 실패 출력을 남긴 뒤 구현한다.

| 위치 | 변경 내용 |
| --- | --- |
| `src/features/bookmark/toggle/utils/bookmark-return-focus.util.ts` (신규) | `BookmarkReturnFocusUtil`. 여는 순간의 순서·주소를 읽는 함수와, 닫힐 때 위 그림대로 초점을 옮기고 `preventDefault`하는 함수. 옮길 곳이 없으면 이벤트를 그대로 둬 `useReturnFocus`가 처리한다 |
| `.../toggle/hooks/postBookmarkFolderDialog.store.ts` | 연 순간의 순서·주소를 담는 필드와 넣는 액션을 추가. `target`·`setTarget`·`syncTarget`은 그대로 |
| `.../toggle/hooks/useBookmarkPostButton.ts` | 창을 열 때 순서·주소를 스토어에 넣음 |
| `.../toggle/ui/BookmarkPostButton.tsx` | 버튼에 `data-bookmark-post-id` 추가 |
| `.../toggle/hooks/useGlobalPostBookmarkFolderDialog.ts` | `handleCloseAutoFocus`를 만들어 돌려줌 |
| `.../toggle/ui/GlobalPostBookmarkFolderDialog.tsx`, `PostCardBookmarkFolderDialog.tsx` | 핸들러를 창까지 전달(`BookmarkFolderSelectRenderProps`에 `onCloseAutoFocus` 추가) |
| `src/features/bookmark/select/ui/BookmarkFolderSelectDialog.tsx` | 선택 prop `onCloseAutoFocus`를 `SheetDialogContent`에 넘김. 등록 폼은 넘기지 않아 그대로 |
| `src/entities/bookmark/folder/config/bookmark-folder.const.ts` | 폴더 제목의 `id` 상수. 같은 레이어의 두 슬라이스(`toggle`·`rename`)가 함께 쓴다 |
| `src/features/bookmark/rename/ui/BookmarkFolderTitle.tsx` | 제목 `h1` 두 곳에 그 `id`와 `tabIndex={-1}`. Tab 순서에는 들어가지 않는다 |

### 테스트

| 위치 | 보는 것 |
| --- | --- |
| `bookmark-return-focus.util.test.ts` (신규) | 뒤 카드, 바로 뒤도 없으면 그다음, 마지막이면 앞 카드, 비면 제목, 연 글이 새 버튼으로 돌아왔으면 그 버튼, 주소가 바뀌었거나 초점이 이미 다른 곳이면 그대로 |
| `GlobalPostBookmarkFolderDialog.test.tsx` | 버튼으로 연 뒤 닫힘 이벤트가 오면 다음 카드로 이어지는지(연결 확인) |
| `e2e/bookmark-folder-focus.spec.ts` (신규) | 아래 장면 네 개를 키보드로 조작 |
| `e2e/mocks/bookmark-folder-remove-scene.ts` | 글이 여러 개인 장면을 만들 수 있게 선택 옵션 추가. 기존 호출은 그대로 |

1. 행의 첫 카드를 뺌 → 다음 카드의 북마크 버튼. 이어서 Enter로 그 글의 창이 열린다.
2. 마지막 카드를 뺌 → 이전 카드의 북마크 버튼.
3. 하나뿐인 카드를 뺌 → 폴더 제목. 다음 Tab은 제목 옆 버튼으로 간다.
4. 빼기가 실패해 카드가 돌아온 뒤 Esc → 그 카드의 북마크 버튼.

### 문서

| 위치 | 변경 내용 |
| --- | --- |
| `docs/BOOKMARK.md` | §5 "시트는 카드 밖 호스트가 그린다"에 초점 규칙, §6 스토어와 §8 폴더 구조에 새 필드·파일, 테스트 목록, §11에서 이 항목 삭제 |
| `docs/TESTING.md` | e2e 표에 새 스펙 |
| `docs/BACK-NAVIGATION.md` | `useGlobalPostBookmarkFolderDialog.ts`를 가리키는 줄 번호 확인 |
| `CHANGELOG.md` | `[Unreleased]` Fixed 항목 |
| `docs/plans/2026-12-19-bookmark-dialog-return-focus.md` (신규) | 이 계획과 구현 결과 블록. `pnpm docs:index`로 색인 재생성 |

`docs/DECISIONS.md`는 쉽게 되돌릴 수 있는 결정이라 쓰지 않는다. `packages/ui`는 고치지 않아 changeset도 없다.

## 영향 범위

- **바뀌는 것**: 카드 북마크 창을 닫은 뒤의 초점(북마크 페이지·피드·상세). 카드가 남아 있으면 지금처럼 그 버튼으로 간다.
- **함께 바뀌는 것**: 로그인 뒤 이어서 열린 창이나, 버튼을 눌러도 초점을 주지 않는 브라우저에서 연 창도 닫으면 그 글의 버튼으로 초점이 간다. 지금은 `body`로 갈 수 있다.
- **요청**: 북마크 버튼은 초점을 받으면 폴더 목록을 미리 받는다. 빼기가 성공하면 그 목록을 이미 다시 받고 있어 요청이 늘지 않을 것으로 보지만, e2e에서 횟수를 센다.
- **그대로인 것**: 카드가 먼저 빠지고 창이 응답 뒤 닫히는 모습, 토스트와 되돌리기, 등록 폼의 폴더 창, API, 공용 UI 패키지.

## 검증 방법

1. e2e 네 장면이 고치기 전 코드에서 실패하는 출력을 남기고, 고친 뒤 통과를 확인한다. 장면 4는 이미 통과하면 회귀 검사로 둔다.
2. 단위 테스트는 대상 순서를 일부러 깨서 실패하는지 한 번 확인한다.
3. `pnpm type-check`, `pnpm test`, `pnpm check`, `pnpm check:deps`, `pnpm check:docs`와 기존 e2e(`dialog-return-focus`, `bookmark-folder-host` 데스크톱·모바일, `bookmark-folder-dialog`, `bookmark-folder-stale-response`)를 돌린다.
4. 브라우저 녹화로 키보드 초점 테두리가 보이는지, 마우스·터치로 닫았을 때 테두리가 새로 생기지 않는지, 닫는 순간 화면이 움직이지 않는지(`scrollY` 전후) 본다. 모두 모킹한 API로 해 운영에 쓰기 요청을 보내지 않는다.
5. 기준과 다르면 보고한다. 마우스·터치에서 테두리가 보이거나 화면이 움직이면 고치기 전에 묻는다.
6. plan-verifier로 대조하고, PR(`Closes #512`)의 CI를 확인한 뒤 병합 승인을 받는다. 병합 뒤 배포 워크플로 성공까지 확인한다.

**완료 조건**: 네 장면의 e2e가 통과하고, 기존 테스트의 기대값을 바꾸지 않았고, 배포가 성공했다.

## 남은 것

- 글이나 댓글을 **삭제**해 ⋮ 버튼이 사라진 뒤의 초점(#746에서 남긴 것)은 넣지 않는다. 같은 방식으로 고칠 수 있지만 다른 창과 목록을 건드린다.
- 응답이 오기 전에 Esc로 닫고 그 요청이 **실패**하면, 카드가 돌아오며 행이 새로 그려져 옮겨 둔 초점이 다시 사라질 수 있다. 구현 중 재현해 보고, 재현되면 보완안(행이 다시 그려질 때 같은 글의 버튼으로 초점 복원)과 함께 PR 전에 묻는다.
- 실제 화면 낭독기(VoiceOver·TalkBack)로는 듣지 않는다. 자동 테스트는 초점의 위치까지만 본다.
