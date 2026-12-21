# Storybook 문서의 빠진 설명과 예제 채우기

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #855 · #857 · 2026-12-21 대조 · 이탈 1 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- Phase 1(공용 UI 패키지)은 #855, Phase 2(앱 쪽 문서)는 #857에서 대조함
- 이탈(승인됨): `NoticeToast`의 속성 표를 글로 쓰지 않고 `<ArgTypes>`로 만듦. 글로 쓰면 같은 계획이 요구한 문서 검사에 걸려 예외가 필요했음
- 계획에 없던 변경(필수): `FormInput` 스토리를 감싸는 틀을 `<form>`에서 `<div>`로 바꿈. 새 예제의 `<form>`이 겹쳐 브라우저 테스트가 끊겼음
- 계획에 없던 변경(보강): `reserveDescriptionSpace` 예제 세 개에 버튼 자리가 그대로인지 보는 `play`를 더함
- 계획에 없던 변경(보강): `DropdownMenu` 가이드라인의 아이콘 문장을 새 `inset` 예제에 맞춤
- 계획에 없던 변경(보강): 문서 동기화 — `docs/FE-ARCHITECTURE.md`와 `docs/CI-CHECK-GATE.md`의 "마지막 검토" 줄
- 계획에 없던 변경(필수): `NoticeToast`의 `Default` 스토리가 사라질 때 토스트를 닫음. 오류 토스트가 다음 스토리에 남아 테스트가 실패했음
- 계획에 없던 변경(보강): `NoticeToast`의 `Default` 스토리에 토스트가 뜨는지 보는 `play`를 더함
- 계획에 없던 변경(보강): `AppErrorFallback`과 `GlobalImageViewer`의 문서 미리보기를 iframe으로 그림. 화면 높이와 라우터가 문서 안에서 섞이지 않게 함. 대신 이 미리보기는 문서 페이지의 다크 모드를 따르지 않음
- 계획에 없던 변경(보강): `GlobalImageViewer` 예제 이미지의 주소를 `localhost` 고정에서 문서 주소 기준으로 바꿔 공개 Storybook에서도 보이게 함
- 계획에 없던 변경(보강): 실제 동작과 달랐던 `AsyncBoundary`의 `onReset` 설명을 고침
- 계획에 없던 변경(보강): CI 스텝 이름을 "부품 문서 확인"으로 바꿈
- 계획에 없던 변경(보강): 문서 동기화 — 디자인 시스템 운영 문서의 스텝 이름, 로드맵의 문서 수, "마지막 검토" 줄

<!-- plan-result:end -->

> 문서의 틀은 그대로 두고 빈 곳을 채운다. 공용 UI 패키지는 화면·설명·속성 예제를 보태고(PR 1), 앱 쪽 8개는 자동 문서를 직접 쓴 문서로 바꾼다(PR 2). 다시 비지 않게 CI가 검사한다.

## Context

**요청**(2026-12-21): "스토리북을 전반적으로 구조나 예시 같은걸 업계나 공식문서 등을 참고해서 재적용해야할 것 같은데". `Toast`는 설명 없이 예제 위주이고, 예제 없이 설명만 있는 부품도 있는 것 같다는 지적이다. 조사 결과를 보고한 뒤 "틀은 유지하고 1~3번 순서로 채운다"로 동의받았다.

```mermaid
flowchart LR
  subgraph now["지금"]
    P1["패키지 문서 57개<br/>직접 씀, CI가 절만 확인"] --> G1["화면 없는 예제 2개<br/>설명 없는 예제가 있는 부품 26개"]
    A1["앱 쪽 문서 9개<br/>autodocs가 자동 생성"] --> G2["쓰는 법·가이드라인 없음"]
  end
  subgraph after["바꾼 뒤"]
    P2["패키지 문서 57개"] --> C["CI: 예제마다<br/>설명과 화면이 있는지"]
    A2["앱 쪽 문서 8개<br/>직접 씀"] --> C
    T["DesignTokens<br/>자동 문서 그대로"]
  end
  now --> after
```

**확인한 것**(스크립트로 세고, `NoticeToast`·`AsyncBoundary`·`ErrorState`는 화면으로 봄)

| 문제 | 대상 |
| --- | --- |
| 예제 절에 화면이 없음 | `ErrorState`(버튼 넣기가 코드로만 있음), `BackToTopButton` |
| 예제에 제목과 화면만 있음 | 26개 부품(`Callout`, `ErrorLayout`, `Input`, `Select`, `FormField` 등) |
| 눈에 보이는 속성인데 예제가 없음 | `Select`의 `size`·`position`, `Tooltip`의 `align`, `DropdownMenu`의 `side`·`inset`, `Popover`의 `side`, `Dialog`·`SheetDialogContent`의 `showCloseButton`, `FormField`·`FormInput`·`FormInputPassword`의 `reserveDescriptionSpace` |
| 앱 쪽 문서에 글이 없음 | `NoticeToast`, `AsyncBoundary`, `AppErrorFallback`, `MarkdownContent`, `GlobalImageViewer`, `PasswordConfirmMessage`, `PasswordFieldNotice`, `PasswordRequirementList`. `AsyncBoundary`는 예제 글자가 영어다 |

**업계·공식 문서**

- Storybook은 자동 문서를 출발점으로 보고, 설명이 더 필요하면 [MDX를 함께 쓰라고 권한다](https://storybook.js.org/docs/writing-docs/autodocs).
- 토스 [Toast](https://tossmini-docs.toss.im/tds-mobile/components/toast/)는 예제마다 언제 쓰는지 한두 문장과 코드를 붙인다.
- 당근 [Snackbar](https://seed-design.io/llms/react/components/snackbar.txt)는 미리보기, 속성, 예제 순이고 사용 지침은 디자인 문서에 따로 있다.
- 우리 패키지의 틀(소개 → 쓰는 법 → 예제 → 가이드라인 → 접근성 → 속성)은 2026-12-16에 이 둘을 참고해 정했다(`docs/FE-ARCHITECTURE.md` §18 "부품 문서").

## 대화와 달라진 점

없음

## 판단이 필요했던 항목

**사용자가 정한 것**

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 범위 | 틀은 유지하고 빈 곳을 채운다. 앱 쪽도 직접 쓰고 `DesignTokens`는 뺀다. 예제의 설명·화면을 CI가 본다 | 대화 12-21. 전체 재설계는 지금 틀이 이미 토스·당근을 따라 얻는 것이 없다 |
| `NoticeToast`의 첫 화면 | 맨 위 미리보기에만 오류 토스트를 미리 띄운다. 아래 예제는 버튼으로 띄운다 | 질문 12-21 "토스트 예제". 모두 버튼으로 띄우면 열었을 때 빈 칸만 보인다 |

**Claude가 정한 것**

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 앱 쪽 문서의 절 | 패키지와 같은 순서. "접근성"은 적을 것이 있을 때만 두고, "속성"은 지금 자동 문서에 있는 표를 이어 간다 | 다섯 절을 모두 강제하면 내용 없는 절을 억지로 쓰게 된다. 틀을 새로 만들면 문서마다 읽는 법이 달라진다 |
| 앱 쪽 문서의 독자 | 이 저장소의 개발자. 어느 화면에서 쓰는지 적어도 된다 | 패키지 문서는 설치해 쓰는 사람이 독자라 앱 화면 이름을 금지한다. 앱 쪽은 배포되지 않는다 |
| 속성 예제의 범위 | 모양이나 자리가 눈에 띄게 바뀌는 속성만 | `defaultOpen`, `onOpenChange`, `delayDuration`, `sideOffset` 같은 동작·숫자 값까지 넣으면 문서가 길어지고 속성 표와 겹친다 |
| 검사 방식 | 기존 `checkStoryDocs`(`scripts/lib/story-docs.js:130`)에 예제 규칙을 더하고 앱 쪽 문서도 같은 함수로 본다 | 새 검사를 만들면 규칙이 둘로 갈린다. 글이 맞는지는 이 검사도 보지 못한다 |
| 새로 만드는 함수 `readAppDocs` | 앱 쪽 스토리·문서·속성을 읽는다. 속성을 읽는 부분은 `readUiComponents`(`scripts/lib/read-ui-components.js:13`)와 함께 쓰게 나눈다 | `readUiComponents`를 그대로 쓰면 `generate-ui-docs.js`가 앱 쪽 문서까지 npm 패키지에 싣는다 |
| PR 나누기 | 패키지(PR 1)와 앱 쪽(PR 2). 검사는 그 PR에서 채운 대상에 바로 건다 | 한 PR이면 문서 40개쯤을 한 번에 검토해야 한다. 검사만 뒤로 미루면 그 사이에 또 빠질 수 있다 |

위험: 설명을 채우려고 뜻 없는 문장을 쓸 수 있다. 문장마다 **언제 쓰는지나 어떤 속성을 주는지** 중 하나를 담고, 코드에서 확인한 동작만 적는다.

## 세부 계획

시작 조건: `FormField` 문서를 함께 고치므로 PR #853이 병합된 `main`에서 새 워크트리를 만든다.

### Phase 1 — 공용 UI 패키지 (PR 1)

| 위치 | 변경 내용 |
| --- | --- |
| `packages/ui/src/elements/ErrorState.stories.tsx`·`.mdx` | "버튼과 함께" 스토리(`WithAction`)를 더하고 예제 절에 화면을 둔다 |
| `packages/ui/src/elements/BackToTopButton.stories.tsx`·`.mdx` | 내린 상태를 보여 주는 스토리(`Scrolled`)를 더한다. `play`가 화면을 내려 버튼이 나타나는지도 확인한다 |
| 설명 없는 예제가 있는 26개 부품의 `.mdx`(예: `elements/Callout.mdx`, `layouts/ErrorLayout.mdx`, `atoms/input.mdx`) | 제목과 화면 사이에 한두 문장을 넣는다. 부품 코드와 스토리를 읽고 쓴다 |
| `atoms/select`, `atoms/tooltip`, `atoms/dropdown-menu`, `atoms/popover`, `atoms/dialog`, `elements/dialog/SheetDialogContent`, `elements/form/FormField`·`FormInput`·`FormInputPassword`의 `.stories.tsx`·`.mdx` | Context 표에 적은 속성마다 스토리와 예제를 더한다. 자리 속성(`side`·`align`)은 한 스토리에 나란히 둔다 |
| `scripts/lib/story-docs.js` | "예제" 절의 `###`마다 설명 글과 `<Canvas>`가 있는지 본다. `###`가 없으면 절 전체에서 본다. 어긋나면 부품과 예제 제목을 알린다 |
| `src/test/scripts/story-docs.test.ts` | 설명이 빠짐, 화면이 빠짐, `###`가 없는 절, 여러 줄로 쓴 `<Canvas>`의 사례를 더한다. 기본 견본에 예제 설명 한 줄을 넣는다(규칙이 늘어서) |
| `docs/FE-ARCHITECTURE.md` §18, `docs/CI-CHECK-GATE.md` §6 표 | 예제 규칙과 검사 범위 |

### Phase 2 — 앱 쪽 문서 (PR 2)

| 위치 | 변경 내용 |
| --- | --- |
| `src/shared/lib/toast/NoticeToast.mdx`(신규)·`.stories.tsx` | 한 줄 토스트(`Toaster`)와 언제 갈라 쓰는지, `showNoticeToast` 쓰는 법, 종류·줄바꿈·떠난 뒤 실패 예제. 맨 위용 `Default` 스토리는 열리면 오류 토스트를 띄운다. 함수라 속성 표는 글로 쓴다 |
| `src/shared/ui/elements/`의 `AsyncBoundary`·`AppErrorFallback`·`MarkdownContent`, `dialog/image-viewer/GlobalImageViewer`의 `.mdx`(신규)·`.stories.tsx` | 문서를 쓰고 `autodocs` 태그를 뺀다. `AsyncBoundary`의 영어 예제 글자를 한국어로, 직접 적은 초록색(`bg-green-50` 등)을 토큰 클래스로, `<button>`을 `Button`으로 바꾼다 |
| `src/entities/auth/ui/`의 `PasswordConfirmMessage`·`PasswordFieldNotice`·`PasswordRequirementList`의 `.mdx`(신규)·`.stories.tsx` | 문서를 쓰고 `autodocs` 태그를 뺀다. 세 부품이 맡은 일의 차이를 가이드라인에 적는다 |
| 위 부품의 `.tsx` | 설명이 빈 속성에 주석만 더한다 |
| `scripts/lib/read-ui-components.js`, `scripts/lib/story-docs.js`·`.d.ts`, `scripts/check-story-docs.js` | `readAppDocs`를 더하고 앱 쪽 절 규칙("접근성"은 없어도 됨, 상태·폐기 표시는 보지 않음)으로 같은 검사를 돌린다. `DesignTokens`는 이유를 적은 예외 목록에 둔다 |
| `src/test/scripts/story-docs.test.ts` | 앱 쪽 절 규칙과 예외의 사례 |
| `docs/FE-ARCHITECTURE.md` §18, `docs/CI-CHECK-GATE.md`, `.claude/CLAUDE.md`(스토리 규칙 줄), `.github/workflows/ci.yml`(스텝 설명) | 앱 쪽도 문서를 직접 쓴다는 규칙. "앱 쪽 스토리는 지금처럼 `autodocs`"를 고친다 |

계획 파일은 PR 1에서 `docs/plans/2026-12-21-storybook-docs-fill.md`로 커밋하고 `pnpm docs:index`로 색인을 다시 만든다. PR마다 `plan-verifier`로 대조한다.

## 영향 범위

- **앱 화면과 부품 동작**: 바뀌지 않는다. 부품 `.tsx`는 주석만 바뀐다.
- **npm 패키지**: 스토리·MDX만 고쳐 changeset이 필요 없다. AI가 읽을 글은 공개 주소에 바로, 패키지에는 다음 버전에 실린다.
- **Storybook 주소**: 문서 주소(`…--docs`)는 그대로다. 기존 스토리 이름은 바꾸지 않아 스토리 주소도 유지된다.
- **앞으로의 PR**: 예제에 설명이나 화면이 없거나 앱 쪽 스토리에 문서가 없으면 CI "공용 UI 부품 문서 확인"이 실패한다.

## 검증 방법

**완료 조건**: 화면 없는 예제 0개, 설명 없는 예제 0개, `autodocs` 태그는 `DesignTokens`에만 남는다. 앱 화면과 부품 동작은 그대로다.

1. 검사를 먼저 더해 실패를 확인한다. PR 1에서는 `ErrorState`·`BackToTopButton`과 26개 부품이, PR 2에서는 앱 쪽 8개가 나와야 한다. 문서를 채운 뒤 0건이 되는지 본다. 두 출력을 PR에 남긴다.
2. `pnpm check`, `pnpm test`, `pnpm test:storybook`(라이트·다크, 접근성 포함), `pnpm check:docs`.
3. `pnpm build-storybook` 뒤 `node scripts/check-story-status.js`·`node scripts/check-story-docs.js`. PR 1은 `pnpm build:example`도 돌린다.
4. 빌드한 Storybook에서 바뀐 문서를 모두 열어 오류가 없는지 보고, 새 예제와 `NoticeToast` 첫 화면은 라이트·다크 화면을 찍어 보여 준다.
5. 새 `play`는 부품을 일부러 깨서 실패하는지 한 번 확인한다.

## 남은 것

- 글의 내용이 맞는지는 검사로 잡지 못한다. PR 검토에서 사람이 본다.
- PR #853과 PR 1·PR 2의 병합은 각각 따로 승인받는다.
