# 글자 수를 늘 보이지 않고, 넘쳤을 때 입력칸 아래 문구로 알린다

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #854, #858 · 2026-12-21 대조 · 이탈 2 · 미구현 1 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 대조 범위: 바로 아래 다섯 줄은 PR 1(문구 통일, #854), 그다음부터는 PR 2(폰 폴더 이름 창, #858)다. 미구현 1은 PR 1, 이탈 2는 PR 2의 것이다
- 미구현: `comment-sheet-height.mobile.spec.ts`의 기대값 수정. 이 스펙은 상한을 넘긴 글에서만 숫자를 봐서 새 동작에도 그대로 맞아 고치지 않았다
- 계획에 없던 변경(필수): 새 토큰 파일을 토큰 등록 목록(`tokens.resolver.json`)에 더하고 토큰 목록 생성물을 함께 다시 만들었다
- 계획에 없던 변경(보강): `CharacterCount` 스토리의 "이유와 함께" 견본을 `FieldMessage`로 바꾸고, 짧은 이름 칸에는 글자 수를 쓰지 않는다는 지침을 부품 문서에 더했다
- 계획에 없던 변경(보강): 폰 카드 두 곳과 댓글 수정 폼의 단위 테스트, 사이드바 이름 바꾸기와 문구 위치를 보는 e2e를 더했다
- 계획에 없던 변경(보강): 문서 동기화 — README·디자인 시스템 로드맵·원칙 문서의 부품 수, TESTING의 스펙 설명, BOOKMARK·COMMENT의 검증 기록과 코드 지도, 댓글 시트 높이 주석 한 줄
- 이탈(사용자 승인): 키보드가 덮은 높이를 잴 때 화면 확대 배율을 곱한다. 두 손가락 확대를 키보드로 잘못 보지 않게 하려는 것이고, 확대하지 않았을 때 값은 계획의 식과 같다
- 이탈(절차): 새 테스트의 실패를 먼저 보지 않고 구현을 마친 뒤 옛 코드에서 돌려 봤다. 6건 모두 실패했고 바깥을 누르면 저장되던 것을 확인했다. 취소·Esc·뒤로가기는 옛 코드로 따로 보지 않았다
- 계획에 없던 변경(필수): 새 폴더를 만든 뒤 입력을 비우던 코드를 뺐다. 창이 내려가는 동안 이름이 지워지고 안내 글자가 비쳤다. 기존 테스트의 기대값 하나를 바꿨고 사이드바 동작은 그대로다
- 계획에 없던 변경(필수): 창 아래에 홈 표시줄 여백을 두고 입력칸에 화면 읽기 이름을 달았다
- 계획에 없던 변경(보강): 공용 창이 열린 직후의 누르기를 삼켜 e2e에 대기를 넣고, 목록 테스트를 데이터 라우터로 옮겼다
- 계획에 없던 변경(보강): 문서 동기화 — TESTING·FE-ARCHITECTURE·DECISIONS·COMMENT의 설명과 줄 번호

<!-- plan-result:end -->

> 폴더 이름 입력 6곳은 문구만, 댓글 입력은 넘칠 때만 문구와 숫자를 보인다. 폰 폴더 카드의 입력은 아래에서 올라오는 창으로 옮긴다. 오류 문구는 공용 부품 하나로 모은다. PR 2개.

## Context

- **요청**: 폴더 이름 입력의 `12 / 15자` 표시 자리가 좋지 않다. 시안을 여러 번 비교한 끝에 숫자를 빼고, 넘쳤을 때 다른 입력칸처럼 칸 아래 문구로 알리기로 했다.
- **지금**
  - 폴더 이름 6곳: 숫자(`CharacterCount`)가 자리마다 다른 곳(아이콘 줄, 버튼 줄, 아래 줄)에 늘 있다. 넘치면 "(지금 17자)"가 붙은 문구가 더 나온다.
  - 폰 폴더 카드: 입력 글자 폭이 86px이라 이름이 5자쯤만 보이고, 열면 아래 카드가 24px 밀린다.
  - 댓글 작성·답글·수정: 숫자가 늘 있다. 넘치면 이유 문구도 나오지만 `aria-describedby`는 숫자만 가리킨다.
  - 오류 문구: `FormField`는 자기 안에서 그리고, 폴더·댓글 8곳은 `<p className="text-xs text-fg-critical">`를 손으로 적었다.
- **조사한 나머지 입력칸**: 닉네임·이메일·비밀번호·URL은 이미 "빨간 테두리 + 칸 아래 문구"다. 글 제목·검색은 길이 제한이 없다(서버 포함). 바꾸지 않는다.
- **시안**(git이 무시하는 폴더): `.claude/browser-artifacts/counter-position/`의 `design-message.png`(폴더), `design-phone-dialog.png` 시안 2(폰 창), `design-comment.png` 시안 2(댓글).

```mermaid
flowchart TD
  A["이름·댓글을 친다"] --> B{"상한을 넘었나"}
  B -- "아니오" --> C["숫자도 문구도 없음<br/>생성·저장 가능"]
  B -- "예" --> D["빨간 테두리(aria-invalid)<br/>+ 칸 아래 FieldMessage"]
  D --> E["폴더 이름: 문구만<br/>생성·저장 버튼 막힘"]
  D --> F["댓글: 문구 + 2,015 / 2,000자<br/>막는 방식은 지금 그대로"]
```

## 대화와 달라진 점

- 폰 창에서 바깥 누르기·뒤로가기: 대화에서 정하지 않은 동작이었다. 지금 카드의 이름 바꾸기는 바깥을 누르면 저장된다. 답(질문 12-21 "달라진 점"): 저장하지 않고 닫는다. PC 사이드바와 폴더 제목의 "바깥을 누르면 저장"은 그대로 둔다.

같은 글에서 질문 없이 알린 것: 키보드 높이만큼 창을 올린다, 넓은 화면이 되면 창이 가운데로 옮겨 가고 쓰던 이름은 남는다, 공용 부품을 새로 더해도 설치해 쓰는 쪽 화면은 바뀌지 않는다.

## 판단이 필요했던 항목

### 사용자가 정한 것

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 폴더 이름 표시 | 숫자 없음. 16자부터 바로 문구 "폴더 이름은 15자까지 쓸 수 있어요." | 기각: 숫자 상시(좁은 칸), 칸 안 숫자(이름이 가려짐), 테두리만(KWCAG 2.2 5.4.1·7.3.1에 어긋남), 토스트(NN/g가 검증 오류에 나쁘다고 함), 18자부터 늦게 띄우기(버튼만 막히고 이유가 없는 구간이 생김) |
| 댓글 표시 | 평소엔 없고, 넘칠 때만 문구와 숫자 | 기각: 문구만(2,000자라 얼마나 지울지 모름), 지금대로 상시 |
| 폰 폴더 카드 | 아래에서 올라오는 창에서 새 폴더·이름 바꾸기 | 2026-12-19 #530 "아래 시트로 하지 않는다"를 뒤집는다. 그때는 24px 밀림만 봤고 이번에는 이름이 안 보인다는 이유가 더해졌다. 기각: 가운데 창(버튼이 키보드에서 멀고 폭이 32px 좁음), PC까지 창(흐름을 끊음) |
| 창 닫기 | 바깥·뒤로가기·Esc·취소 모두 저장하지 않고 닫는다 | 기각: 이름 바꾸기만 저장(취소 버튼과 반대로 움직임) |
| 오류 문구 | 공용 부품으로 모으고 패키지 새 버전에 넣는다 | 기각: 화면마다 손으로 적기 |

### Claude가 정한 것

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 새 부품 `FieldMessage` | 입력칸 아래 문구 한 줄. `variant`(`default`·`success`·`error`), `size`(`default` 14px·`sm` 12px), `id`, `className` | 찾아본 것: `FormField.tsx:77-90`은 RHF 컨텍스트가 있어야 해 `useState`로 쓰는 폴더 입력에 못 쓴다. `FormAlert`는 버튼 위 상자다. `FormField`가 새 부품을 쓰게 해 문구를 그리는 곳을 하나로 만든다 |
| 폴더·댓글 문구 크기 | `size="sm"`(지금과 시안의 12px) | 14px이면 좁은 사이드바에서 두 줄이 될 수 있다. 왼쪽 2px 띄움은 `FormField`와 같게 준다 |
| 패키지 버전 단계 | `minor`, 상태 `experimental`. 게시는 이 계획에 없고 쌓아 둔다 | 새 부품이다. `FormField`(`ready`)는 그려지는 클래스가 그대로라 겉모습 약속에 걸리지 않는다. 새 `elements/*` 파일은 저절로 공개 경로가 되고 `publishConfig.exports`는 고치지 않는다 |
| 새 훅 `useKeyboardInset` | 키보드가 화면을 덮은 높이(px). `innerHeight − visualViewport.height − offsetTop`, 0보다 작으면 0 | 찾아본 것: `useScreenKeyboardOpen.ts`는 떴는지만 알려 주고 덮은 높이는 모른다. 화면을 줄이는 브라우저에서는 0이라 두 번 올리지 않는다. 기각: `interactive-widget`(앱 전체 동작이 바뀌어 11-04에도 기각), VirtualKeyboard API(Safari 미지원) |
| 새 훅 `useBookmarkFolderNameSheet` | 창의 대상(새 폴더 / 이름 바꿀 폴더)과 여닫기 | 찾아본 것: `useGlobalPostBookmarkFolderDialog.ts`는 글 북마크 창 전용 스토어에 묶여 있다. 대상 없이 열린 칸을 닫는 방식은 이 훅을 본뜬다 |
| 새 화면 `BookmarkFolderNameSheet` | `SheetDialogContent` 안에 제목·입력·취소/생성(저장) | 찾아본 것: `BookmarkFolderSelectDialog.tsx`는 폴더 고르기 창이다. 시트 부품은 그대로 쓴다 |
| 뒤로가기 | `useBackClosableOverlay`에 키 `bookmarkFolderNameSheetOpen` 하나를 더한다 | `docs/BACK-NAVIGATION.md` "새 오버레이를 더하는 절차". 새 폴더와 이름 바꾸기는 함께 열리지 않아 키 하나면 된다 |
| 기존 훅 인자 | `useRenameBookmarkFolder`에 선택 인자 `onFinished`를 더한다(저장 성공, 또는 바뀐 것이 없어 끝날 때) | 지금은 끝난 것을 밖에서 알 수 없다. 저장 로직을 복사하는 것보다 낫다. 기존 두 사용처는 넘기지 않아 동작이 같다. 이 레포의 "시그니처 변경은 명시적 요청 없이 불가"에 걸리므로 이 계획의 승인으로 받는다 |
| 입력할 때마다 읽기 | live region을 두지 않는다. 넘치면 `aria-describedby`가 문구를 가리킨다 | 2026-11-04 결정과 `FormField`의 지금 방식(ARIA21·ARIA1)을 따른다 |
| PR 나누기 | ① 문구 통일 ② 폰 창 | 되돌리기 쉽게 나눈다. ①만 배포된 동안 폰 카드는 카드 안에서 문구만 보이고, 카드가 좁아 문구가 두 줄이 된다 |

### 위험 관리

- **아이폰 키보드가 창을 가림**: Playwright에는 화면 키보드가 없다. 단위 테스트와 `visualViewport` 대역으로 계산을 보고, 실제 폰은 배포 뒤 확인 이슈 하나로 받는다.
- **늦은 응답이 다른 창을 닫음**(#513과 같은 종류): 요청을 보낸 창의 위치 객체를 기억하고, 응답 뒤 `RouterEvents.getLocation()`이 같을 때만 닫는다(`usePostCardBookmarkFolderDialog.ts`의 `closeIfStillOn`과 같은 방식).
- **창을 연 채 새로고침**: 히스토리 칸은 남고 대상은 사라진다. 칸을 닫는다.

## 세부 계획

### PR 1 — 문구 통일 (`feat(shared)`)

공용 UI 패키지:

| 위치 | 변경 내용 |
| --- | --- |
| `packages/ui/tokens/components/field-message.tokens.json` (신규) | `form-field`의 `message` 값을 옮기고 크기 축(`default`·`sm`)을 더한다 |
| `packages/ui/tokens/components/form-field.tokens.json` | `message`를 뺀다. `pnpm tokens`로 레시피와 `docs/DESIGN-TOKENS.md`를 다시 만든다 |
| `packages/ui/src/elements/FieldMessage.tsx` (신규) + `.stories.tsx`·`.mdx`·`.test.tsx` | 새 부품과 스토리·부품 문서·테스트 |
| `packages/ui/src/elements/form/FormField.tsx` | 안내 글 `<p>`를 `FieldMessage`로 바꾼다. `id`와 최종 클래스는 그대로다 |
| `packages/ui/src/elements/CharacterCount.mdx` | "0부터 늘 보여요" 지침을 "늘 보이거나, 넘었을 때 이유와 함께 보여요"로 고친다 |
| `packages/ui/src/ApiContract.test.tsx` | `FieldMessage` 행을 더한다 |
| `.changeset/<이름>.md` (신규) | `minor` |

앱:

| 위치 | 변경 내용 |
| --- | --- |
| `src/shared/config/texts.ts:523`, `:441` | `folderNameTooLong(max)`에서 "(지금 N자)"를 뺀다. 안 쓰게 된 `nameCountSuffix`를 지운다 |
| `bookmark-folder.util.ts`의 `nameLengthError` | 바뀐 문구 인자에 맞춘다. 세는 법은 그대로다 |
| `useRenameBookmarkFolder.ts`, `useCreateFolderForm.ts`, `useNewFolderInput.ts`와 이를 넘겨주는 `useFolderActions.ts`, `useBookmarkFolderSidebar.ts`, `useMobileBookmarkFolderList.ts` | `nameLength`·`nameCountId`를 빼고 문구 id(`nameErrorId`, `useId`)를 돌려준다 |
| `BookmarkFolderSidebar.tsx`, `BookmarkFolderTitle.tsx`, `BookmarkFolderSelectDialog.tsx`, `MobileBookmarkFolderList.tsx` | `CharacterCount`를 지우고 `FieldMessage size="sm" variant="error"`를 입력칸 왼쪽에 맞춰 바로 아래 둔다. `aria-describedby`는 넘쳤을 때만 준다 |
| `useCreateComment.ts`, `useUpdateComment.ts` | 문구 id `contentErrorId`를 더한다 |
| `CommentForm.tsx`, `CommentEditForm.tsx` | 문구와 숫자 줄을 `isOverLimit`일 때만 그린다. 문구는 `FieldMessage`, `aria-describedby`는 문구 → 숫자 순으로 둘 다 가리킨다 |

문서: `docs/BOOKMARK.md` §5·§8·§11·§12, `docs/COMMENT.md` §5 "입력칸 아래 글자 수"와 시트 높이, `docs/DECISIONS.md` 새 항목(2026-11-04 항목을 가리킨다. 폰 창 결정도 함께 적는다) + `scripts/lib/decision-topics.json`, `docs/DESIGN-SYSTEM-PRINCIPLES.md` §5 분류표, `docs/DESIGN-SYSTEM.md` 폼 조립 묶음, `CHANGELOG.md`, 이 계획의 사본 `docs/plans/2026-12-21-field-limit-message.md`, `pnpm docs:index`.

### PR 2 — 폰 폴더 이름 창 (`feat(bookmark)`)

```mermaid
flowchart LR
  A["새 폴더 카드 / ⋮ 이름 수정"] --> B["대상을 정하고<br/>히스토리 칸을 넣음"]
  B --> C["아래 창 + 입력칸 초점<br/>키보드 높이만큼 위로"]
  C -- "생성·저장, 완료 키" --> D["요청"]
  D -- "성공" --> E["창 닫힘 → 목록 갱신"]
  D -- "실패" --> F["창은 열린 채 토스트"]
  C -- "취소·바깥·뒤로·Esc" --> G["저장 없이 닫힘"]
```

| 위치 | 변경 내용 |
| --- | --- |
| `src/shared/config/back-closable-overlay.ts` | 키 `bookmarkFolderNameSheetOpen` |
| `src/shared/hooks/useKeyboardInset.ts` (신규) + 테스트 | `visualViewport`의 `resize`·`scroll`을 듣고 덮인 높이를 돌려준다 |
| `src/widgets/bookmark/folder-nav/hooks/useBookmarkFolderNameSheet.ts` (신규) + 테스트 | `openCreate`, `openRename(folder)`, 대상, 닫기, 늦은 응답 가드, 닫은 뒤 초점(이름 바꾸기는 그 폴더의 ⋮) |
| `src/widgets/bookmark/folder-nav/ui/BookmarkFolderNameSheet.tsx` (신규) | `SheetDialogContent`에 `style={{ bottom: 덮인 높이 }}`(시트일 때만). 제목은 `TEXTS.bookmark.folder.create`·`rename`, 입력 44px, 취소(`secondary`)·생성/저장 44px, 문구는 `FieldMessage`. `<form onSubmit>`으로 완료 키를 받는다. 요청 중 표시는 지금 카드와 같다 |
| `MobileBookmarkFolderList.tsx`, `useMobileBookmarkFolderList.ts` | 카드 안 입력 두 개와 `useCreateFolderCard`를 지운다. 카드는 창을 열기만 하고 창은 목록에 하나만 둔다 |
| `useRenameBookmarkFolder.ts` | 선택 인자 `onFinished` |
| `useFolderNavHiddenGuard.ts` | 폰 카드는 메뉴 닫기만 쓰므로 `submitRename`을 선택으로 바꾼다 |

문서: `docs/BACK-NAVIGATION.md` 정본 표(새 행, "새 폴더·폴더 이름 바꾸기 입력" 행 고침), `docs/BOOKMARK.md` §5 "터치 기기 버튼 44px"(24px 밀림이 없어짐)·"폭이 바뀌어도 입력이 남는다"·§8·§11, `CHANGELOG.md`.

## 영향 범위

- **화면**: 북마크 페이지(PC 사이드바, 폴더 제목, 폰 카드), 북마크 저장 창, 글 등록 폼의 폴더 창, 댓글 작성·답글·수정. `FormField`를 쓰는 화면은 모습이 그대로여야 한다.
- **바뀌지 않는 것**: 상한 값(15자, 6,000바이트)과 세는 법, 요청·응답, 댓글을 막는 방식, 닉네임·비밀번호 문구, 폴더 제목·사이드바의 "바깥을 누르면 저장". 백엔드 변경과 배포 순서는 없다.
- **요구가 바뀌어 기대값을 고치는 테스트**
  - PR 1: `bookmark-folder-name.spec.ts`(글자 수 두 건은 "평소엔 설명이 없고 16자에 문구가 이어진다"로), `bookmark-rename-buttons.spec.ts`, `bookmark-folder-title-rename.spec.ts`, `comment-sheet-height.mobile.spec.ts`, `CommentForm.test.tsx:206-214`, `bookmark-folder.util.test.ts`, 폴더 훅 테스트, `PostCardBookmarkFolderDialog.test.tsx:1160`.
  - PR 2: 카드 안 입력을 여는 `bookmark-rename-buttons.mobile`, `bookmark-resize-keeps-input`, `touch-targets.mobile`, `pending-display.mobile`, `outcome-unknown.mobile`. 여는 방법과 찾는 범위만 바꾸고 보는 동작(이름 유지, 저장 요청 수, 44px)은 지킨다.

## 검증 방법

- **실패를 먼저 본다**: 새 테스트는 고치기 전 코드에서 실패하는 출력을 남긴다. ① 폴더 6곳 평소에 숫자 없음, 16자에 문구와 `aria-invalid` ② 댓글 평소에 숫자 없음, 넘치면 설명이 문구와 숫자 둘 다 ③ 폰 창에서 바깥·뒤로·Esc·취소가 저장 요청 0건으로 닫힘.
- **PR 2 추가 확인**: `e2e/back-closable-overlay.cases.ts`에 새 창 사례(적기 전에는 타입 검사가 실패한다), 저장이 늦을 때 닫았다 다시 연 창이 닫히지 않음, 새로고침 뒤 빈 창이 뜨지 않음, 폭을 넓혀도 쓰던 이름이 남음, 닫은 뒤 초점, 17자 이름이 창에서 다 보임.
- **명령**: `pnpm check`, `pnpm test`, `pnpm test:storybook`, `pnpm test:e2e`, `pnpm check:docs`, `pnpm check:changeset`, `pnpm build`, PR 1은 `pnpm tokens` 뒤 차이 없음과 `pnpm build:example`.
- **`FormField` 불변**: 바꾸기 전후 스토리의 계산된 스타일(글자 크기, 줄 높이, 두께, 색, 여백)을 비교한다.
- **화면**: `browser-verification` skill로 PC와 폰(393px)을 녹화해 PR마다 보여 준다.
- **실제 폰**: PR 2 배포 뒤 확인 이슈 하나를 연다. "새 폴더를 누르면 키보드가 뜨고, 생성 버튼이 키보드 위에 보이는가" 한 단계다.
- **완료 조건**: 두 PR의 CI 통과, `plan-verifier` 대조, 사용자의 병합 승인, main 배포 워크플로 성공. 확인 이슈의 답은 사용자가 적는다.

## 남은 것

- 패키지 새 버전(2.1.0) 게시는 하지 않는다. 이미 쌓인 `Popover`와 함께 나갈 때 따로 묻는다.
- 치는 도중 넘친 것을 화면 읽기 프로그램이 바로 읽어 주지는 않는다. 입력칸에 다시 들어갈 때 읽는다. 지금도 그렇고, 이번에 바꾸지 않는다.
- `texts.ts:518`의 닉네임 주석은 문구가 라벨 옆에 뜬다고 적혀 있지만 `FormField`는 칸 아래에 그린다. 원래 있던 어긋남이라 고치지 않고 알린다.
- 북마크 저장 창 안에서 새 폴더 이름을 쓰다 뒤로가기를 누르면 이름이 사라지는 것은 그대로다.
