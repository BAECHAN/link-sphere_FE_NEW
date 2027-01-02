# 확인창 모음 Storybook — 앱과 같은 문구로 14개를 한 페이지에

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #930 · 2027-01-02 대조 · 이탈 0 · 미구현 1 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 미구현 → 보완함: 밝은 화면과 어두운 화면의 사진을 PR 전에 보여 주기. 대조에 넘긴 기록에는 없었고, PR을 열기 전에 폰 폭 사진과 함께 보여 줌. 문서 페이지 안의 작은 화면은 어두운 테마를 따르지 않아, 어두운 모습은 스토리를 하나씩 찍어 모음
- 계획에 없던 변경(필수): 모음을 두 칸으로 늘어놓고 이름·설명·`inert`를 씌우는 문서용 부품 `.storybook/StoryGallery.tsx`. 계획에 `inert`로 감싸는 일은 있었지만 그 일을 할 파일이 없었음
- 계획에 없던 변경(보강): `/new-feature` 명령의 삭제 확인창 예시를 새 묶음 모양으로 바꿈. 옛 예시는 새 린트에 걸림
- 계획에 없던 변경(보강): 문서 동기화 — `docs/FE-ARCHITECTURE.md` §18의 모음 문서 안내와 §10 테스트 표, `docs/UNSAVED-CHANGES-GUARD.md` §8의 문구 더하는 자리, 다른 문서의 줄 번호

<!-- plan-result:end -->

> 앱의 확인창 14개를 Storybook 한 페이지에 종류별로 펼친다. 문구는 앱과 같은 묶음에서 읽어 서로 어긋나지 않게 하고, 새 확인창이 빠지면 린트나 테스트가 실패한다. PR 1개, FE 저장소만 바뀐다. 앱 화면의 문구와 동작은 그대로다.

## Context

2026-12-31에 확인창 문구를 다듬으면서(#922) 창마다 말투와 버튼 이름이 달라 한눈에 견줄 곳이 필요했다. 그때는 사진을 찍어 비교했는데, 사진은 문구가 바뀌면 낡는다. 사용자가 Storybook 페이지를 별도 PR로 만들기로 했다.

지금 상태(코드로 확인):

- `openConfirm`을 부르는 앱 코드는 8개 파일, 확인창은 14가지다. 공개 설정 변경은 방향마다 문구가 달라 둘로 센다.
- 글·댓글·폴더 삭제, 회원 탈퇴, 모든 기기에서 로그아웃, 공개 설정은 여는 코드가 본문과 버튼 문구를 직접 짝짓는다(예: `src/features/post/delete/hooks/useDeletePost.ts:11`).
- 이탈 확인창 7가지는 `src/shared/config/texts.ts:1001`의 `unsavedChanges`에 이미 묶여 있다.
- 앱의 확인창 자리 `RouteAlertDialogs.tsx`에는 스토리가 없다. 패키지의 `GlobalAlertDialogs` 스토리는 견본 문구만 보여 준다.

### 미리 잰 위험

공개 Storybook에 확인창 14개를 작은 화면(iframe)으로 띄워 쟀다(2027-01-01, Chromium, 읽기만 함).

| 본 것 | 결과 | 막는 방법 |
|---|---|---|
| 여는 순간 페이지 위치 | 1836px 아래로 튄다 | 초점을 줄 때 `preventScroll`을 넘기면 0px |
| 작은 화면 위에서 휠 | 페이지가 안 움직인다 | 감싸는 요소에 `inert`를 달면 400px 움직인다 |
| 14개가 뜨는 시간 | 약 0.7초(파일이 캐시된 상태) | 필요 없음 |

## 대화와 달라진 점

- 문구를 읽는 곳: 전에는 "모음 화면에 따로 적고 빠진 창만 테스트로 잡기"를 추천했다. 그러면 어긋난 문구를 못 잡아 바꿨다. 답(질문 01-01 "달라진 점"): 같은 묶음에서 읽는다.

## 판단이 필요했던 항목

### 사용자가 정한 것

| 항목 | 결정 | 근거·기각한 대안 |
|---|---|---|
| 문구를 읽는 곳 | 앱과 모음 화면이 같은 묶음을 읽는다 | 기각: 따로 적기(버튼 문구를 바꾸면 모음 화면이 옛 문구를 보여 준다) |
| 모음 모양 | 한 페이지에 모두 펼친다 | 기각: 버튼을 눌러 하나씩 열기(두 창을 견줄 수 없다) |
| PR | 창 겹침 정책과 따로 낸다 | 사용자 요청(12-31) |

### Claude가 정한 것

| 항목 | 결정 | 근거·기각한 대안 |
|---|---|---|
| 새 묶음 `CONFIRM_DIALOG_TEXTS` | `src/shared/config/confirm-dialog-texts.ts`에 14개를 둔다. 글자는 `TEXTS`에서 읽고 짝만 짓는다 | 찾아본 것: `TEXTS.unsavedChanges`(이탈 창만 있음), `alertDialog.store.ts`(패키지라 앱 문구를 못 읽음). `TEXTS` 키를 옮기면 이 키를 읽는 테스트까지 고쳐야 해서 옮기지 않는다 |
| 이탈 확인창도 같은 길로 | 가드와 로그아웃까지 8개 파일이 모두 묶음의 모양으로 넘긴다. 이탈 문구를 이 모양으로 바꾸는 함수 `toConfirmTexts`를 같은 파일에 둔다 | 앞서 말한 6개 파일에 2개가 더해진다. 예외를 두면 린트가 그 자리를 못 막는다. 찾아본 것: 같은 변환을 `useUnsavedChangesGuard.ts:181`과 `useDelayedLogout.ts:45`가 각각 적고 있어 하나로 모은다 |
| 새 린트 규칙 | `openConfirm({ … })`에 `title`·`message`·`confirmText`·`cancelText`를 직접 적으면 막는다. `src`에만 건다 | 찾아본 것: `no-restricted-syntax`(`eslint.config.js:1435`)는 패키지와 함께 걸려 패키지 스토리까지 막는다. `scripts/lib/mutation-retry-rule.js`처럼 규칙을 따로 만든다 |
| 스토리 자리 | `RouteAlertDialogs` 옆에 스토리와 문서를 둔다 | "스토리는 부품 옆" 규칙(`docs/FE-ARCHITECTURE.md` §18)을 그대로 따른다. 기각: `ConfirmDialogs`라는 부품 없는 문서(검사 예외를 늘려야 한다) |
| 공용 부품 한 줄 수정 | `GlobalAlertDialogs.tsx`의 초점 이동에 `preventScroll: true`를 넘긴다. changeset은 patch | 같은 부품의 `alert-dialog.tsx`가 이미 이렇게 한다. 앱에서는 확인창이 화면에 고정돼 있어 보이는 차이가 없을 것으로 본다. 기각: 스토리에서만 `focus`를 바꿔치기 |
| 모음 화면은 보기 전용 | 문서의 작은 화면은 누를 수 없다. 눌러 보려면 사이드바에서 그 창을 연다 | 휠이 막히는 문제를 푸는 `inert`의 결과다. 창 이름과 나오는 곳은 바깥 글로 적어 화면 낭독기도 읽는다 |

입력 창(메모·신고 등)은 로그인 정보와 서버 응답이 있어야 그려져 넣지 않는다.

## 세부 계획

```mermaid
flowchart LR
    T["TEXTS<br/>(글자)"] --> C["CONFIRM_DIALOG_TEXTS<br/>(본문과 버튼의 짝 14개)"]
    C --> A["앱의 여는 코드<br/>8개 파일"]
    C --> S["스토리 14개"]
    S --> D["문서 한 페이지<br/>종류별 3묶음"]
    L["린트: 직접 적으면 실패"] -.-> A
    U["테스트: 빠지면 실패"] -.-> S
    U -.-> D
```

| 위치 | 변경 내용 |
|---|---|
| `src/shared/config/confirm-dialog-texts.ts` (신규) | 묶음 14개와 `toConfirmTexts`. 폴더 삭제만 폴더 이름을 받는 함수다 |
| `useDeletePost.ts`, `useDeleteComment.ts`, `useDeleteAccount.ts`, `useLogoutAll.ts`, `useFolderActions.ts`, `usePostCard.ts` | `openConfirm({ ...CONFIRM_DIALOG_TEXTS.postDelete, onConfirm })` 모양으로 바꾼다 |
| `useUnsavedChangesGuard.ts`, `useDelayedLogout.ts` | 같은 모양으로 바꾼다. 언제 어떤 문구를 고르는지는 그대로 둔다 |
| `scripts/lib/confirm-dialog-texts-rule.js`·`.d.ts` (신규), `eslint.config.js` | 위 린트 규칙 |
| `packages/ui/src/elements/dialog/alert-dialog/GlobalAlertDialogs.tsx`, `.changeset/` | 초점 이동에 `preventScroll: true` |
| `src/shared/ui/elements/dialog/alert-dialog/RouteAlertDialogs.stories.tsx` (신규) | 창마다 스토리 하나. 그려지면 바로 열리고, 떠나면 스토어를 비운다. 창이 떴는지 `play`로 본다. 라우터는 `GlobalImageViewer.stories.tsx`처럼 메모리 라우터를 쓴다 |
| `src/shared/ui/elements/dialog/alert-dialog/RouteAlertDialogs.mdx` (신규) | 쓰는 법(새 확인창 더하는 순서) → 예제 세 묶음(되돌리기 어렵거나 크게 바뀌는 일, 쓰던 글을 두고 떠날 때, 보낸 요청의 답을 기다릴 때) → 가이드라인(버튼 이름 규칙) → 속성. 창마다 이름과 나오는 곳을 적는다 |
| `src/shared/config/confirm-dialog-texts.test.ts` (신규) | ① 묶음의 이름마다 스토리와 문서의 화면이 있다 ② `TEXTS.unsavedChanges`의 이탈 문구가 모두 묶음에 있다 |
| `src/test/scripts/` (신규 테스트) | 린트 규칙이 막는 것과 통과시키는 것 |
| `docs/FE-ARCHITECTURE.md` §2·§10, `texts-conventions` skill | 새 린트 규칙, 문구를 적는 자리, 모음 페이지 위치 |
| `docs/plans/`, `pnpm docs:index` | 계획 사본과 색인 |

`CHANGELOG.md`에는 적지 않는다. 앱 사용자에게 닿는 변화가 없다.

## 영향 범위

- **앱:** 확인창을 여는 8곳의 코드. 보이는 문구, 버튼, 동작, 여는 조건은 그대로다.
- **공용 UI 패키지:** 확인창의 초점 이동 한 줄. 공개 경로는 그대로다.
- **공개 Storybook:** 페이지 하나와 스토리 14개가 늘어난다. 문구는 이미 공개된 앱 화면의 글이다.
- **CI:** 스토리 14개를 밝은 화면과 어두운 화면에서 검사해 브라우저 테스트가 28건 늘어난다. 늘어난 시간은 PR에 적는다.
- **바꾸면 안 되는 것:** 확인창 문구와 버튼, 이탈 가드의 판정, 기존 테스트의 기대값.

## 검증 방법

**완료 조건:** 문서 한 페이지에 14개가 모두 열린 채 보이고, 페이지가 튀지 않고, 휠로 끝까지 내려가고, 아래 검사가 통과한다. 기존 테스트는 기대값을 바꾸지 않고 통과한다.

1. **먼저 실패하는 것 확인:** 묶음에서 스토리 하나를 빼면 테스트가, 문구를 직접 적으면 `pnpm lint`가 실패하는 출력을 남긴다. `preventScroll`은 고치기 전에 실패하는 단위 테스트를 먼저 쓴다.
2. **문구가 그대로인지:** 고치기 전후로 14개 확인창의 제목·본문·버튼 글자를 뽑아 같은지 본다.
3. **페이지 확인:** 로컬 Storybook에서 튀는 거리와 휠을 다시 재고, 밝은 화면과 어두운 화면의 스크린샷을 PR 전에 보여 준다.
4. **로컬 명령:** `pnpm type-check`, `pnpm test:related`, `pnpm lint`, `pnpm check:deps`, `pnpm check:docs`, `pnpm build-storybook`과 `node scripts/check-story-docs.js`, 새 스토리의 `pnpm test:storybook`, `pnpm build:example`, 확인창이 나오는 e2e(`post-delete`, `comment-delete`, `bookmark-folder-delete`, `post-visibility`, `logout`, `unsaved-changes`, `overlay-unsaved`, `signup-unsaved-changes`).
5. **순서:** `plan-verifier` 대조 → PR → CI 확인 → 사용자 병합 승인 → 앱과 Storybook 배포 확인 → 워크트리 정리.

## 남은 것

- 린트는 객체를 직접 적은 경우만 본다. 변수에 담아 넘긴 문구는 못 잡는다.
- 어떤 종류의 확인창인지(버튼 이름 규칙)는 지금처럼 사람이 정한다.
- "포스트"·"게시물" 용어와 제목이 있고 없고를 맞추는 일은 답을 받지 않아 넣지 않는다. 모음 페이지가 생기면 보면서 정할 수 있다.
