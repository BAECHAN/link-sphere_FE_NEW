# 한 스토어에서 두 개 이상 꺼내는 코드를 `useShallow`로 묶고 린트로 막기

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #846 · 2026-12-21 대조 · 이탈 1 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 이탈(절차): 계획 사본과 문서 색인을 규칙 작성 전이 아니라 코드 변경 뒤에 넣음. 결과물에는 영향이 없음
- 계획에 없던 변경(보강): 문서 동기화 — `pnpm check:docs`가 잡지 못하는 밀린 줄 번호를 인증·뒤로가기·댓글·검색·이탈 확인 문서와 `motion-ux` skill에서 맞춤

<!-- plan-result:end -->

> 화면과 동작은 그대로 두고, Zustand 스토어에서 값을 꺼내는 모양 21곳을 규칙에 맞춘다. 새 코드가 다시 어긋나지 않게 ESLint 규칙을
> 직접 만든다. 저장소 1개, PR 1개다.

## Context

2026-12-21 대화에서 "한 스토어에서 값을 여러 개 꺼내면 같은 스토어에서 온 것인지 안 보인다"는 지적이 나왔다. 조사 뒤 사용자가
"2개부터 `useShallow`로 묶기"를 규칙으로 정했고, `docs/FE-ARCHITECTURE.md` §29에 적었다(PR #843). 기존 코드는 아직 규칙과 다르다.

**지금 상황** (12-21 main 기준. 스크립트로 세고 해당 줄을 직접 읽음)

- 같은 스토어를 한 줄씩 두 번 이상 부르는 곳: 17곳(16개 파일). `useAuthGuard.ts`는 두 묶음이다.
- 셀렉터 없이 통째로 꺼내는 곳: 4곳. `AppRoutes.tsx`의 `GuestGuard`와 `Navbar.tsx`는 `isAuthenticated` 하나만 쓰고,
  `Sidebar.tsx`와 `useLoginDialog.ts`는 스토어의 값 4개를 모두 쓴다.
- 이미 규칙대로인 곳: `useAuth.ts`, `GlobalAlertDialogs.tsx`. 이 둘의 모양을 본뜬다.

**동작이 같은 근거**: zustand 5.1.0에서 `useShallow`와 한 줄씩 꺼내기를 실행해 비교했다. 다른 값이 바뀔 때 0번, 고른 값이 바뀔 때
1번 다시 그려 횟수가 같았다.

```mermaid
flowchart LR
  A["#843 병합<br/>규칙 문서"] --> B["린트 규칙과 테스트 작성"]
  B --> C["지금 코드에 돌려<br/>21곳만 잡히는지 확인"]
  C --> D["21곳 변경"]
  D --> E["위반 0건 · 테스트 통과"]
  E --> F["PR · CI · 병합 승인"]
```

## 대화와 달라진 점

없음

## 판단이 필요했던 항목

**사용자가 정한 것**

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 묶는 기준 | 같은 스토어에서 2개부터 | 대화 12-21. 한 줄씩 두기, `actions` 객체로 모으기와 비교했다 |
| 막는 방법 | ESLint 규칙을 직접 만든다 | 질문 카드 12-21. `eslint-plugin-zustand-rules` 1.2.1(추천안)과 검사 없음은 고르지 않았다 |

**Claude가 정한 것**

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 새 규칙 `custom-zustand/group-store-selectors` | 규칙 하나가 세 가지를 잡는다: 같은 함수에서 같은 스토어를 두 번 이상 부름, 인자 없이 부름, `useShallow` 없이 객체·배열을 돌려줌 | 기존 린트에는 `getState()` 금지만 있다(`eslint.config.js`의 `RESTRICTED_SYNTAX_COMMON`). `no-restricted-syntax`는 한 함수 안의 호출 수를 못 세어 쓸 수 없다. 파일 구조는 `scripts/lib/ui-api-rule.js`를 본뜬다 |
| 스토어 훅을 알아보는 법 | 이름이 `use…Store`인 호출. React의 `useSyncExternalStore`는 뺀다 | 지금 스토어 훅 11개가 모두 이 모양이다. `useSyncExternalStore`를 빼지 않으면 두 번 부르는 `useLoginDialog.ts`가 잘못 걸린다 |
| 하나만 쓰는 2곳 | `useAuthStore((state) => state.isAuthenticated)`로 바꾼다 | 값이 하나라 묶지 않는다. 로그인 스토어의 다른 값이 바뀔 때는 다시 그리지 않게 된다. 두 부품에 그 다시 그리기에 기대는 코드가 없음을 확인했다 |
| 자동 수정 | 넣지 않는다 | 21곳을 고친 뒤에는 쓸 일이 적고, 주석이 있는 코드를 망가뜨릴 수 있다 |
| 테스트·스토리 | 규칙에서 뺀다 | 다른 커스텀 규칙과 같다 |
| PR 수 | 하나 | 규칙을 `error`로 켜려면 위반이 0건이어야 해서 코드와 함께 들어가야 한다 |

**위험**: 로그인·이탈 확인창처럼 중요한 코드가 들어 있다. 꺼내는 모양만 바꾸고 로직·의존성 배열·변수 이름은 건드리지 않는다.

## 세부 계획

**바꾸는 모양** (변수 이름은 그대로 둔다)

```ts
// 전
const setTarget = usePostBookmarkFolderDialogStore((state) => state.setTarget);
const isTarget = usePostBookmarkFolderDialogStore((state) => state.target?.postId === postId);

// 후
const { setTarget, isTarget } = usePostBookmarkFolderDialogStore(
  useShallow((state) => ({
    setTarget: state.setTarget,
    isTarget: state.target?.postId === postId,
  }))
);
```

| 위치 | 변경 내용 |
| --- | --- |
| `scripts/lib/store-selector-rule.js`, `.d.ts` (신규) | 규칙 본체와 타입 선언 |
| `src/test/scripts/store-selector-rule.test.ts` (신규) | `RuleTester`로 통과·위반 사례를 고정한다. 본뜬 파일: `src/test/scripts/ui-api-rule.test.ts` |
| `eslint.config.js` | 규칙을 `src`와 `packages/ui/src`에 `error`로 건다(테스트·스토리 제외) |
| 로그인: `useAuthGuard.ts`, `auth.queries.ts`, `ProtectedRoute.tsx`, `useLeaveOnMemberChange.ts`, `VerifyEmailStatus.tsx` | 묶기. 값 사이에 있던 설명 주석은 묶음 안의 해당 줄로 옮긴다 |
| 북마크: `useBookmarkPostButton.ts`, `useGlobalPostBookmarkFolderDialog.ts` | 묶기 |
| 댓글·글: `useCopiedPostLinkSuggestion.ts`, `useNewCommentNotice.ts`, `usePostCard.ts`, `usePostListFilter.ts` | 묶기 |
| 공용: `usePendingSubmit.ts`, `useUnsavedChanges.ts`, `useUnsavedChangesGuard.ts`, `GlobalImageViewer.tsx` | 묶기 |
| `packages/ui/.../alertDialog.store.ts`의 `useAlertDialog` | 묶기. 설치해 쓰는 쪽에 닿지 않아 빈 changeset을 함께 커밋한다 |
| `Sidebar.tsx`, `useLoginDialog.ts` | 통째로 꺼내던 4개를 `useShallow`로 묶는다 |
| `AppRoutes.tsx`의 `GuestGuard`, `Navbar.tsx` | `isAuthenticated` 셀렉터 하나로 바꾼다 |
| `docs/FE-ARCHITECTURE.md` §2, §29 | §2 표에 규칙 한 줄을 더하고, §29의 "아직 한 줄씩 꺼낸다" 문장을 린트가 막는다는 내용으로 바꾼다 |
| 줄 번호를 적은 문서 | `pnpm check:docs`가 알려 주는 곳을 맞춘다 |

`CHANGELOG.md`에는 적지 않는다. 사용자가 보는 동작이 바뀌지 않는다.

## 영향 범위

- **데이터**: API 요청, 캐시, 저장소 값은 바뀌지 않는다. 배포 순서도 상관없다.
- **넓게 쓰이는 것**: `useAuthGuard`, `useAlertDialog`, `useUnsavedChanges`는 여러 화면이 쓴다. 돌려주는 값과 인자는 그대로다.
- **기존 테스트**: 기대값을 바꾸지 않는다. 바꿔야 통과한다면 동작이 달라진 것이므로 멈추고 알린다.
- **앞으로의 코드**: 규칙을 어기면 커밋 전 검사와 CI가 막는다.

## 검증 방법

완료 조건은 규칙 위반 0건, 기존 테스트의 기대값 변경 0줄, CI 통과다.

1. 규칙 테스트를 먼저 쓰고, 규칙을 일부러 망가뜨려 테스트가 실패하는지 확인한다.
2. 코드를 고치기 전에 `pnpm lint`를 돌려 **21곳만** 잡히는지 확인하고 출력을 PR에 남긴다. 다르면 규칙이나 목록부터 바로잡는다.
3. 고친 뒤 `pnpm check`, `pnpm test`, `pnpm check:docs`, `pnpm check:changeset`을 돌린다.
4. 전용 테스트가 없는 훅은 이를 쓰는 화면의 테스트로 본다.
   - 북마크 훅 2개: `GlobalPostBookmarkFolderDialog.test.tsx`, `e2e/bookmark-folder-dialog.spec.ts`
   - 링크 제안: `CommentForm.test.tsx` / 새 댓글 버튼: `CommentList.test.tsx`
   - 이탈 확인: 가입·글쓰기·글 수정의 `*.guard.test.tsx`, `e2e/signup-unsaved-changes.spec.ts`
5. e2e 전체는 PR의 CI가 돌린다. 화면이 바뀌지 않아 녹화는 하지 않는다.
6. 병합 뒤 배포 워크플로가 그 커밋으로 성공했는지 확인한다.

## 순서

1. PR #843을 사용자가 병합하면 새 워크트리를 만든다. 이 계획을 `docs/plans/2026-12-21-zustand-selector-grouping.md`로 복사하고 문서 색인을 갱신한다(`pnpm docs:index`).
2. 규칙과 테스트 작성 → 21곳 확인 → 코드 변경 → 문서 변경.
3. `plan-verifier`로 계획과 대조하고 PR을 연다.
4. 사용자가 병합을 승인한다.

## 남은 것

- `useShallow` 안에서 `map` 등으로 새 배열을 만드는 실수는 린트로 잡지 않는다. 화면을 그리자마자 오류가 나서 바로 드러난다.
- `sidebar.store.ts`와 `hideBots.store.ts`를 위젯 폴더로 옮기는 일은 이 계획에 넣지 않는다.
