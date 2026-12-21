# Storybook 문서에 빠진 동작 예제 11개 더하기

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #861 · 2026-12-21 대조 · 이탈 0 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 계획에 없던 변경(보강): `GlobalAlertDialogs` 스토리마다 시작 전에 창 목록을 비운다. 앞 스토리가 열어 둔 창이 남아 새 "화면이 바뀌면 닫기" 확인이 실패했다
- 계획에 없던 변경(보강): `Toaster` 문서 가이드라인의 아래 막대 항목을 새 예제로 가는 링크로 바꾸고, CSS 변수 설명은 예제 절로 옮겼다

<!-- plan-result:end -->

> 속성 표나 가이드라인에 글로만 있던 동작을 문서 9개에 눌러 볼 수 있는 예제로 더한다. 부품 코드는 바꾸지 않는다.

<!-- no-diagram: 문서마다 예제 한 절을 더하는 같은 일의 반복이라 흐름이 없다 -->

## Context

**요청**(2026-12-21): 토스트에 시간을 주는 기능이 스토리북에 있는지 물었고, 예제가 없다는 답 뒤에 "예제 추가하고 이런식으로 문서에 예제없는 항목들 맞춰서 반영해줘"라고 했다.

**확인한 것**

- `Toaster` 문서는 가이드라인에 "약 4초 뒤에 사라져서", "`duration: Infinity`"라고 적지만 눌러 볼 예제가 없다. sonner는 `toast.duration || Toaster duration || 4000ms`로 시간을 정한다(`node_modules/sonner/dist/index.mjs:470,505`).
- 문서 66개의 속성과 스토리를 맞춰 보니, 눌러 보면 차이가 보이는데 예제가 없는 동작이 9개 문서에 11개 있었다.
- 바로 앞 작업(#855·#857)은 모양이나 자리가 바뀌는 속성만 채우고 동작·시간 속성은 일부러 뺐다. 이번에 그중 차이가 보이는 것을 더한다.

## 대화와 달라진 점

없음

## 판단이 필요했던 항목

**사용자가 정한 것**

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 예제 범위 | 눌러 보면 차이가 보이는 10개와 `dismissKey`까지 11개 | 질문 12-21 "예제 범위". 처음 상태(`defaultOpen`), 간격 숫자(`sideOffset`), 알림 함수(`onError`), 다른 문서에 같은 예제가 있는 것, 차이가 안 보이는 것은 속성 표로 충분해 뺀다 |

**Claude가 정한 것**

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 예제 형식 | 지금 문서 틀 그대로 `### 제목` + 설명 한두 문장 + `<Canvas>`. 새 스토리 이름만 더하고 기존 이름은 두어 주소를 유지한다 | CI 검사(`scripts/lib/story-docs.js`)와 AI용 글 생성(`pnpm build:example`)이 이 형식을 요구한다 |
| 토스트 예제 | 버튼으로만 띄우고, 닫히지 않는 토스트는 스토리가 사라질 때 `toast.dismiss(id)`로 닫는다 | 토스트 저장소가 페이지에 하나라, 남은 토스트가 다음 스토리 테스트를 깨뜨린 적이 있다(#857) |
| 버튼 글자색 예제 | 새 스토리를 만든다 | 기존 숨은 스토리 `InMutedText`(`button.stories.tsx:139`)는 글자색을 물려받지 않는 반대 상황의 확인용이다 |
| 상태가 필요한 예제 | 스토리 파일 안에 작은 예제 컴포넌트를 둔다(`AlertDemo`, `DropdownMenuCheckboxesComponent`와 같은 방식) | 미리보기 스토리의 `render`는 화면을 바로 돌려주는 화살표 함수여야 한다 |
| 자동 확인(`play`) | 결과가 분명한 것에만 단다: 처리 중→완료, 메뉴가 열린 채 남음, 바깥을 눌러도 창이 남음, 조건이 바뀌면 실패 화면이 풀림, `dismissKey`로 창이 닫힘 | 4초·8초처럼 시간을 기다리는 확인은 느리고 흔들려서 넣지 않는다 |

## 세부 계획

각 항목은 `.stories.tsx`에 스토리를, 같은 이름의 `.mdx`에 예제 절을 더한다.

| 위치 | 더하는 예제 |
| --- | --- |
| `packages/ui/src/atoms/sonner` | ① 떠 있는 시간: 기본 4초, 8초(`duration: 8000`), 닫을 때까지(`Infinity`) 버튼 셋 |
| 〃 | ② 처리 중에서 완료로: `toast.loading`으로 띄우고 같은 `id`로 `toast.success`를 불러 바꾼다 |
| 〃 | ③ 아래 막대 피하기: `--toast-offset-bottom`을 키워 화면 아래 막대 위에 띄운다 |
| `src/shared/lib/toast/NoticeToast` | 떠 있는 시간: 안내 토스트에 `duration`을 준다 |
| `packages/ui/src/atoms/tooltip` | 뜨기까지 기다리는 시간: 바로(`0`), 기본(700), 길게를 나란히 |
| `packages/ui/src/atoms/avatar` | 대신 보이는 글자를 늦게 띄우기: `AvatarFallback`의 `delayMs`. "다시 보기" 버튼으로 되풀이한다 |
| `packages/ui/src/atoms/button` | 바탕의 글자색 물려받기: 색을 칠한 상자 안에서 `className="text-inherit"` |
| `packages/ui/src/atoms/dropdown-menu` | 골라도 닫지 않기: `onSelect`에서 `event.preventDefault()` |
| `packages/ui/src/elements/dialog/SheetDialogContent` | 바깥을 눌러도 닫지 않기: `dismissOnOutsideClick={false}`(`atoms/dialog`의 `NoOutsideDismiss`를 본뜸) |
| `packages/ui/src/elements/dialog/alert-dialog/GlobalAlertDialogs` | 화면이 바뀌면 닫기: 창을 열고 2초 뒤 `dismissKey`가 바뀌게 한다 |
| `src/shared/ui/elements/AsyncBoundary` | 조건이 바뀌면 실패 화면 풀기: 버튼으로 `resetKeys`의 값을 바꾼다 |

계획 사본은 `docs/plans/2026-12-21-storybook-behavior-examples.md`로 같은 PR에 커밋하고 `pnpm docs:index`로 색인을 다시 만든다. PR은 하나다.

## 영향 범위

- **앱 화면과 부품 동작**: 바뀌지 않는다. 부품 `.tsx`는 고치지 않는다.
- **npm 패키지**: 스토리와 문서만 바뀌어 changeset과 CHANGELOG 항목이 필요 없다(#855·#857과 같음). AI용 글은 공개 주소에 바로, 패키지에는 다음 버전에 실린다.
- **Storybook 주소**: 기존 문서·스토리 주소는 그대로다. 스토리가 11개 늘어 스토리 테스트도 그만큼 는다.

## 검증 방법

**완료 조건**: 문서 9개에 예제 11개가 설명·화면과 함께 보이고, 눌렀을 때 적은 대로 움직인다. 부품 코드의 diff는 0줄이다.

1. `pnpm type-check`, `pnpm lint`, `pnpm format:check`, `pnpm check:deps`, `pnpm check:docs`, `pnpm test`.
2. `pnpm test:storybook`(라이트·다크, 접근성 포함). 새 `play`는 부품을 잠깐 깨서 실패하는지 확인하고 되돌린다.
3. `pnpm build-storybook` 뒤 `node scripts/check-story-status.js`·`node scripts/check-story-docs.js`, 그리고 `pnpm build:example`.
4. 빌드한 Storybook에서 문서 9개를 라이트·다크로 열어 오류가 없는지 보고 화면을 보여 준다. 토스트의 떠 있는 시간은 실제로 눌러 사라지는 시각을 잰다.
5. `plan-verifier` 대조와 PR CI. 병합은 따로 승인받고, 병합 뒤 공개 Storybook에서 9개를 다시 연다.

## 남은 것

- 문서 페이지에서 따로 뜨는 미리보기 칸(iframe)은 다크 모드를 따르지 않는다. 원래 있던 한계라 이번에 고치지 않는다.
