# 링크를 붙여넣으면 모바일 키패드 자동으로 닫기

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(.claude/CLAUDE.md "계획과 PR 본문"). 아래는 승인된 계획 원문 -->

## 구현 결과

> #724 · 2026-12-15 대조 · 이탈 2 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 이탈 → 보완함: 수정 폼 단위 테스트에 빠져 있던 `insertText`·잘못된 값·데스크톱 경우를 더함
- 이탈 → 보완함: 모바일 e2e가 [링크 공유하기] 버튼이 실제로 눌리는 상태인지까지 확인함
- 계획에 없던 변경: 붙여넣기 신호 없이 링크가 통째로 들어오는 경우(`insertText`)의 모바일 e2e 추가
- 계획에 없던 변경(문서 동기화): `docs/POST.md`의 마지막 검토 날짜 갱신

<!-- plan-result:end -->

> 터치 기기의 글 등록·수정 화면에서, 등록할 수 있는 링크가 URL 칸에 한 번에 들어오면 키패드를 닫는다.

## Context

휴대폰에서 링크를 붙여넣어도 키패드가 남아, 사용자가 키패드를 직접 닫은 뒤에야 다음 행동(미리보기 확인·등록)을 한다(2026-12-15 사용자 요청).

- `CreatePostForm.tsx`·`useCreatePost.ts`에는 붙여넣은 뒤 포커스를 빼는 코드가 없다(읽어서 확인).
- [등록] 버튼은 모바일에서 화면 아래 고정 바에 있다. Chrome 108부터 키패드는 고정 요소의 기준 화면을 줄이지 않아([Chrome 문서](https://developer.chrome.com/blog/viewport-resize-behavior), 검색 요약으로 확인) 바가 키패드에 가려지는 것으로 본다(실기기 미확인).

```mermaid
flowchart TD
  A["URL 칸에 입력"] --> B{"주 입력이 터치인가<br/>(pointer: coarse)"}
  B -->|아니오| K["그대로 둔다"]
  B -->|예| C{"한 번에 들어왔나<br/>붙여넣기 신호, 또는 넣은 글자에 ://"}
  C -->|"아니오(타이핑)"| K
  C -->|예| D{"등록할 수 있는 URL인가<br/>(공유 문구면 나눈 URL로 판정)"}
  D -->|아니오| K
  D -->|예| E["입력 처리가 끝난 뒤 blur()<br/>키패드가 닫힘"]
```

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 키패드 처리 | 자동으로 닫기 (사용자 결정) | 닫기 버튼은 누르는 횟수가 그대로다. [등록] 바를 키패드 위로 올리면 미리보기가 계속 가려질 수 있고 기기별 위치 계산이 필요하다 |
| 적용 화면 | 등록·수정 모두 (사용자 결정) | 등록만 하면 두 화면의 동작이 갈린다 |
| 닫지 않는 경우 | 타이핑, 등록할 수 없는 값, 터치가 아닌 기기 | 고쳐야 하는 값인데 닫으면 칸을 다시 눌러야 한다. 터치 판정은 `usePullToRefresh.ts`와 같은 `(pointer: coarse)` |
| 알아보는 방법 | `input` 이벤트의 `inputType`이 `insertFromPaste`이거나, `insertText`로 들어온 `data`에 `://`가 있음 | `paste` 이벤트만 보면 Android 키보드의 클립보드 추천을 놓친다는 [사용자 보고](https://discuss.prosemirror.net/t/transformpasted-doesnt-catch-pasted/8157)가 있다. 폼 값 구독은 서버 값으로 채우는 `reset`도 잡아 쓰지 않는다 |
| blur 시점 | 입력 이벤트 처리가 끝난 뒤(`queueMicrotask`) | 바로 빼면 react-hook-form의 blur 처리가 change 처리보다 먼저 돈다. `mode: 'onChange'`에서 blur는 검증을 건너뛴다(7.91.0 `dist/index.esm.mjs:2914-2960`) |

**감수하는 점**: 붙여넣은 주소를 고치려면 칸을 다시 눌러야 한다. 도메인 없음처럼 서버가 나중에 알려 주는 오류는 키패드가 닫힌 뒤에 URL 칸 아래에 뜬다.

## 세부 계획

작업은 새 워크트리에서 하고 PR 하나로 낸다. 실패하는 테스트를 먼저 쓴다.

| 위치 | 변경 내용 |
| --- | --- |
| `src/entities/post/model/post.schema.ts:9` | `postUrlSchema`를 export한다(검증 규칙은 그대로) |
| `src/entities/post/utils/post.util.ts` | `PostUtil.closeKeyboardAfterLinkPaste(event)` 추가. `UrlUtil.splitSharedText`와 `postUrlSchema`를 재사용한다 |
| `src/features/post/create/ui/CreatePostForm.tsx` | URL `FormInput`에 `onInput`으로 연결(`FormInput`은 나머지 속성을 그대로 넘긴다) |
| `src/features/post/update/ui/UpdatePostForm.tsx` | 같은 연결 |
| `CreatePostForm.test.tsx`·`UpdatePostForm.test.tsx` | 아래 검증 방법의 경우들 |
| `e2e/post-create.mobile.spec.ts` | 붙여넣은 뒤 포커스가 빠지고 [등록]이 눌리는지 |
| `docs/POST.md` | "작성"에 10번 항목, "수정"에 한 줄 |
| `CHANGELOG.md` | `[Unreleased]`에 항목 추가 |
| `docs/plans/2026-12-15-close-keyboard-on-link-paste.md`(신규), `docs/PLANS-INDEX.md` | 이 계획 사본, `pnpm docs:index`로 색인 재생성 |

## 영향 범위

- API 요청, 검증 규칙, 화면 모양과 문구는 바뀌지 않는다. 공용 `FormInput`도 고치지 않는다.
- 함께 지켜야 하는 동작: 공유 문구를 URL과 제목으로 나누기, 형식 오류 문구가 깜빡이지 않기, URL 칸에서 Enter로 제출하기, 데스크톱에서 포커스 유지.
- 되돌릴 때는 이 PR만 되돌리면 된다(배포 순서 제약 없음).

## 검증 방법

1. 단위 테스트(두 폼): 터치에서 링크·공유 문구를 붙여넣으면 포커스가 빠진다. 타이핑, 잘못된 값, 데스크톱에서는 남는다. `insertText`로 링크가 통째로 들어와도 빠진다. 구현 전 실패 출력을 남기고, 조건을 하나씩 깨서 실패하는지 본다.
2. `pnpm check`, `pnpm test`, `pnpm check:docs`, 관련 e2e(`e2e/post-create`, `e2e/post-update`).
3. 모바일 크기 브라우저에서 붙여넣기 흐름을 녹화해 보여 준다. 에뮬레이션은 키패드를 띄우지 않아 포커스가 빠지는 것까지만 보인다.
4. PR 전에 `plan-verifier`로 계획과 diff를 대조한다. PR은 CI 통과를 확인하고, **병합은 따로 승인받는다**. 병합 뒤 배포 성공을 확인한다.

**완료 조건**: 위 검사가 모두 통과하고, 배포된 커밋의 워크플로가 success다.

## 남은 것

- 키패드가 실제로 닫히는지는 휴대폰에서만 볼 수 있다. 배포 뒤 확인 이슈(`manual-check`)를 열어 길게 눌러 붙여넣기와 키보드의 클립보드 추천을 각각 한 번씩 해 보는 절차를 적는다. 확인하지 않으면 특정 키보드에서 안 닫혀도 모른 채 남는다.
- 한글 조합처럼 `insertCompositionText`로 링크를 넣는 키보드가 있으면 닫히지 않는다. 실기기에서 드러나면 그때 조건을 더한다.
