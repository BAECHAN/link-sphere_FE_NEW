# 디자인 시스템 후속: 시험에서 적어만 둔 다섯 가지

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(.claude/CLAUDE.md "계획과 PR 본문"). 아래는 승인된 계획 원문 -->

## 구현 결과

> #773, #776, #779 · 2026-12-19 대조 · 이탈 3 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- PR 1(Phase 0 미리보기 + Phase 1 `Callout`, #773), PR 2(Phase 2, #776), PR 3(Phase 3 버전 PR, #779)을 대조했다. npm 게시는 PR 3을 병합하면 CI가 하고, `npm view` 확인은 그 뒤에 한다
- 계획에 없던 변경(필수): 1.3.0에는 이 계획 밖에서 `main`에 쌓인 이미지 확대 창 변경(#771)과 아래에서 올라오는 창의 움직임 수정(#778)도 함께 담긴다. 버전을 올리는 명령이 쌓인 변경을 모두 모아서다
- 이탈(사용자 결정): `Callout`의 뜻 속성 이름을 `tone` 대신 `variant`로 했다. 기존 원칙 §1.4와 린트 `custom-design-system/cva-variant-keys`가 "고르는 축이 하나면 `variant`"로 정해 두어서다. 그래서 이메일 인증 안내도 `variant="warning"`으로 쓰고, §1.4에 "`tone`만 고르는 첫 사례" 줄은 더하지 않았다
- 미리보기에서 `Callout`은 시안 A(테두리 + 옅은 바탕)로 골랐다
- 이탈(사용자 결정): `SearchInput`의 `outline`은 "`Input`의 바탕을 그대로" 대신 흰색(`bg-bg-layer-default`)을 기본으로 채우고 `className`으로 바꾸게 했다. 어두운 테마의 바탕은 `Input`과 같다. 다른 입력칸과 기본 모양이 다르다는 점은 부품 문서에 적었다
- 이탈(측정 방법): `providers.tsx`만 바꾸면 예제 화면이 이미 같은 부품을 가져와 차이가 나지 않는다. 재는 동안 `page.tsx`도 글자 한 줄로 바꿨다가 되돌렸다
- JS 용량은 Provider를 모두 연결할 때 39.9KB(gzip) 늘었고 `TooltipProvider`가 28.2KB다. 따로 떼면 `Button`을 쓰는 화면에서는 1.5KB, 부품을 하나도 안 쓰는 화면에서는 10.4KB가 준다. 계획대로 고치기 전에 물었고 떼지 않기로 했다(사용자 결정)
- 계획에 없던 변경(승인됨): `EmptyState`에 부위를 나누면서 공개 토큰 목록에 있던 값 두 개의 이름(`id`·`name`·`cssVar`)이 바뀌었다(`empty-state.base.*` → `empty-state.root.base.*`). 버전 약속의 예외로 부 버전에 넣기로 했다(사용자 결정). 생성기가 한 부품의 토큰을 모두 부위 아래에 두거나 모두 부위 없이 두게 해서다. 값은 그대로다
- 계획에 없던 변경(보강): `SearchInput.test.tsx`를 더하고 `DESIGN-SYSTEM.md` §5의 `SearchInput` 설명을 맞췄다
- 계획에 없던 변경(필수): 공개 타입이 열리지 않은 레시피 경로를 가리켜 포장본 검사가 실패해서, 뜻 값 목록을 부품 파일에 직접 적었다. 레시피와 어긋나면 타입 오류가 난다
- 계획에 없던 변경(필수): 새 토큰 파일을 resolver에 등록하고 `pnpm tokens` 생성물(토큰 목록, 값 표)을 함께 커밋했다
- 계획에 없던 변경(보강): 루트 `CHANGELOG.md`에 이메일 인증 안내의 겉모습 변경 항목을 더했다
- 계획에 없던 변경(보강): 문서 동기화 — 원칙·로드맵의 부품 수(54→55, 59→60)와 `'use client'` 파일 수, 측정 ⑥의 부품 문서 수

<!-- plan-result:end -->

> 8단계 시험에서 고치지 않고 적어 둔 다섯 가지를 처리한다. 안내 상자 `Callout`을 새로 들이고, `EmptyState`에 제목·아이콘·버튼 자리를, `SearchInput`에 테두리 모양을 더한다. 비밀번호 보기 버튼은 지금 방식이 표준에 맞아 근거만 적는다. 부품 묶음이 둘일 때 늘어나는 JS는 예제 앱에서 재서 README에 적는다. PR 2개로 고치고, 1.2.0 때(#769)처럼 버전 PR로 `1.3.0`을 낸다.

## Context

- **왜 하나**: 8단계 시험에서 찾은 문제 가운데 다섯 가지는 고치지 않고 [로드맵 §5](../DESIGN-SYSTEM-ROADMAP.md#5-단계)의 "다른 프로젝트에서 써 본 결과"에 적어만 두었다(2026-12-18). 사용자가 2026-12-19에 이 다섯 가지를 고치는 계획을 요청했다.
- **이 앱에도 이미 쓰는 화면이 있다**. 운영 규칙은 "쓰는 화면이 없으면 만들지 않는다"고 정한다([`DESIGN-SYSTEM-OPERATIONS.md`](../DESIGN-SYSTEM-OPERATIONS.md) "새 부품을 들일 때").
  - 안내 상자: `EmailVerificationBanner.tsx`가 노란 테두리와 옅은 바탕을 손으로 칠해 쓴다.
  - 빈 화면의 제목·버튼: `PostList.tsx`의 `PostListLoginNotice`가 `EmptyState` 안에 아이콘·제목·설명·버튼을 손으로 쌓는다.
- **끝 상태**: 다섯 가지가 각각 "고쳤다 / 고칠 것 없음(근거) / README에 적음" 가운데 하나로 로드맵에 적혀 있다. npm `latest`가 `1.3.0`이다.

| 문제 | 지금 | 당근 SEED | 토스 TDS | 처리 |
| --- | --- | --- | --- | --- |
| 오류가 아닌 안내를 담는 상자가 없다 | `FormAlert`(위험 전용, `role="alert"`)뿐이다 | [`Callout`](https://seed-design.io/llms/components/callout.txt): `tone` 하나(neutral·informative·positive·warning·critical·magic), 부위는 root·content·title·description·link·closeButton | — | `Callout`을 새로 들인다(Experimental) |
| 빈 화면에 제목·버튼 자리가 없다 | `children` 한 칸뿐이다 | (빈 화면 부품 없음) | [`Result`](https://tossmini-docs.toss.im/tds-mobile/components/result/): `figure`·`title`·`description`·`button` | `icon`·`title`·`action`을 더한다 |
| 비밀번호 보기 버튼에 `aria-pressed`가 없다 | 이름이 "보기"↔"숨기기"로 바뀐다 | — | — | 고칠 것 없음. 근거만 적는다 |
| `SearchInput`의 회색 바탕이 옅은 회색 화면에서 묻힌다 | `bg-bg-neutral-muted/50 border-none` 고정이다 | [Text Input](https://seed-design.io/llms/components/text-input.txt)은 Outline·Underline 스타일이다 | [Search Field](https://tossmini-docs.toss.im/tds-mobile/components/search-field/) 문서에는 모양을 고르는 속성이 없다 | `variant`(`filled` 기본·`outline`)를 더한다 |
| 부품 묶음이 둘이면 JS가 38KB(gzip) 는다 | 원인을 재지 않았다 | — | — | 예제 앱에서 Provider별로 재서 README에 적는다 |

```mermaid
flowchart LR
  P0["미리보기<br/>Callout 시안 둘·EmptyState·SearchInput"] --> A["PR 1<br/>Callout + 이메일 인증 안내"]
  A --> B["PR 2<br/>EmptyState 자리·SearchInput variant<br/>비밀번호 근거·JS 측정"]
  B --> C["PR 3<br/>버전 PR 1.3.0 → npm 게시"]
  C --> D["로드맵에 다섯 가지 처리 결과"]
```

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 안내 상자 | `Callout`을 `Experimental`로 들이고, 이메일 인증 안내를 이것으로 바꾼다. `FormAlert`는 그대로 둔다 (12-19 사용자) | 기각: 만들지 않음. `FormAlert`를 바꾸지 않는 이유는 `role="alert"`와 폼 전용 문구 규칙이 달라서다 |
| 비밀번호 보기 버튼 | 코드는 그대로 둔다 (12-19 사용자) | W3C APG는 *"토글의 이름은 상태가 바뀔 때 바뀌지 않아야 한다"* (번역)고 하면서, 이름을 "Mute"에서 "Unmute"로 바꾸는 설계라면 `aria-pressed`가 필요 없다고 적는다([APG Button](https://www.w3.org/WAI/ARIA/apg/patterns/button/)). GOV.UK [Password input](https://design-system.service.gov.uk/components/password-input/)도 `aria-pressed` 없이 이름으로 상태를 알린다. 국내 기준(KWCAG 2.2)에서 이 수준을 정한 조항은 찾지 못했다(원문 확인 안 함). 기각: 이름 고정 + `aria-pressed` |
| `SearchInput` | `variant?: 'filled' \| 'outline'`. 기본은 지금 모습 (12-19 사용자) | README의 버전 약속상 겉모습 변경은 주 버전이다. 새 값은 부 버전이라 이 앱의 3곳은 그대로다. 기각: 기본 모습에 테두리(2.0.0), 고치지 않음 |
| JS 용량 | 예제 앱에서 재고 README에 적는다. 피할 수 있는 원인이 나오면 고칠지 따로 묻는다 (12-19 사용자) | 기각: 이번에 빼기 |
| `EmptyState`에 더할 이름 | `icon`·`title`·`action`. `children`은 설명 글로 그대로 둔다 | 기존 사용처 6곳을 고치지 않아도 된다. TDS의 `figure`·`button` 대신 `icon`·`action`을 쓰는 것은 `Callout`과 이름을 맞추기 위해서다(버튼이 아닌 링크도 들어갈 수 있다). 승인 때 바꿀 수 있다 |
| 제목의 요소 | 부품은 제목을 `div`로 감싸 글자 모양만 정한다. 목차에 넣을 제목이면 쓰는 쪽이 `<h2>` 등으로 감싸 넘긴다 | 부품이 제목 수준을 정하면 놓이는 화면에 따라 목차가 틀어진다. Tailwind preflight는 h1~h6의 글자 크기·굵기를 `inherit`로 두므로 감싼 `div`의 모양이 그대로 이어진다(구현 때 계산된 스타일로 확인). `PostListLoginNotice`의 `h2`는 그대로 남는다. `Callout`의 `title`도 같다 |
| `Callout`의 `tone` 값 | `neutral`(기본)·`informative`·`positive`·`warning`·`critical` | SEED의 값에서 `magic`(그라데이션)을 뺐다. 색 토큰 `bg.<뜻>-weak`·`fg.<뜻>`·`stroke.<뜻>-solid`가 이미 있다. 글자는 `FormAlert`처럼 본문색(`fg.neutral`)으로 둬 대비를 지킨다 |
| `Callout`의 동작 | 보여 주기만 한다(Display). 닫기 버튼과 상자 전체 링크는 넣지 않는다 | 쓰는 화면이 없다. `action` 자리에 버튼을 넣는 것은 된다 |
| `Callout`의 접근성 역할 | 기본은 역할 없음. 받은 속성을 바깥 `div`에 넘겨 필요하면 `role="status"`를 줄 수 있다 | 늘 떠 있는 안내라 읽기 흐름을 끊으면 안 된다. 급한 오류는 `FormAlert`를 쓴다 |
| 모양(테두리 유무, 아이콘 기본값) | 미리보기 시안 둘을 나란히 보여 드리고 고른 뒤 반영한다 | 정답이 없는 선택이다(공통 지침 "사용자가 정할 것"). 시안: A 테두리 + 옅은 바탕 / B 옅은 바탕만 |
| 버전 | `1.3.0`(부 버전) | 새 부품과 새 속성뿐이다 |

### 위험 관리

| 위험 | 대응 |
| --- | --- |
| 이메일 인증 안내의 겉모습이 달라진다 | 의도한 변경이다. 전후 화면을 PR에 싣는다. 지금은 옅은 노란 바탕에 `text-fg-on-warning-solid`라 대비를 함께 잰다 |
| `PostListLoginNotice`를 바꾸면서 모양이 미묘하게 달라진다 | 바꾸기 전과 후의 계산된 스타일(간격·글자 크기·색)을 비교해 같게 맞춘다 |
| `SearchInput`의 `variant`를 cva로 만들면서 `className` 합치는 순서가 틀어진다 | `cn(자기 클래스, className)` 규칙을 린트(`custom-design-system/classname-last`)가 잡는다 |
| 측정이 예제 앱이라 다른 프로젝트의 38KB와 다를 수 있다 | README에 잰 곳과 방법을 함께 적는다. 38KB를 그대로 재현했다고 쓰지 않는다 |

## 세부 계획

시작 전에 `git log origin/main..main`으로 미푸시 커밋을 보고 워크트리에서 작업한다(`EnterWorktree` → `test -s .env` → `pnpm install`).

### Phase 0 — 미리보기

Storybook에서 실제 토큰 클래스로 `Callout` 시안 A·B(뜻 다섯 가지 × 제목 있음·없음 × 버튼 있음), `EmptyState`의 새 자리, `SearchInput` `outline`을 밝은·어두운 테마로 찍어 나란히 보여 드린다. 고르신 것으로 PR 1·2를 만든다. 이 단계에서는 커밋하지 않는다.

### Phase 1 — PR 1: `Callout`

| 위치 | 변경 내용 |
| --- | --- |
| `packages/ui/tokens/components/callout.tokens.json` (신규) | `tone`별 바탕·선·아이콘색, 본문 글자 `fg.neutral`, 반경·여백. 설명에 SEED 근거를 적는다. `pnpm tokens`로 레시피 생성 |
| `packages/ui/src/elements/Callout.tsx` (신규) | `tone`·`title`·`icon`·`action`·`children`·`className`과 나머지 `div` 속성. 레시피를 읽는다 |
| `Callout.stories.tsx`(`tags: ['experimental']`, 뜻별·자리별 스토리, 대비 검사), `Callout.mdx`, `Callout.test.tsx` | 언제 `FormAlert` 대신 쓰는지, 제목을 목차에 넣는 법 |
| `packages/ui/src/ApiContract.test.tsx` | 계약 표에 한 줄 |
| `packages/ui/package.json`의 내보내기 경로, 포장본 검사 | 새 경로. `pnpm build:example`로 확인 |
| `src/features/auth/email-verification/ui/EmailVerificationBanner.tsx` | `<Callout tone="warning" action={…}>`로 바꾼다 |
| `docs/DESIGN-SYSTEM-PRINCIPLES.md` §5 분류표, §1.4(`tone`만 고르는 부품의 첫 사례) | 한 줄씩 |
| `.changeset/*.md` (신규) | `minor` |
| `docs/plans/2026-12-19-design-system-followups.md` (신규), `docs/PLANS-INDEX.md` | 이 계획의 사본, `pnpm docs:index` |

### Phase 2 — PR 2: `EmptyState`·`SearchInput`·비밀번호 근거·JS 측정

| 위치 | 변경 내용 |
| --- | --- |
| `packages/ui/tokens/components/empty-state.tokens.json`, `EmptyState.tsx` | 부위에 아이콘·제목·버튼 자리를 더하고 `icon`·`title`·`action`을 받는다. 안 주면 지금과 같은 DOM이다 |
| `EmptyState.stories.tsx`·`.mdx`, 새 `EmptyState.test.tsx` | 자리별 스토리와 테스트. 안 주면 예전과 같은 구조라는 단언 |
| `src/widgets/post/post-list/ui/PostList.tsx` | `PostListLoginNotice`를 새 자리로 바꾼다. 겉모습은 같게 |
| `packages/ui/src/elements/SearchInput.tsx`, 스토리·`.mdx` | `variant` 추가(cva, 기본 `filled`). `outline`은 `Input`의 테두리와 바탕을 그대로 쓴다. `COMPONENT_TOKENS_OUTSIDE`의 이유를 고친다 |
| `packages/ui/src/elements/PasswordInput.tsx` 주석, `PasswordInput.mdx` | 이름이 바뀌는 방식이라 `aria-pressed`를 두지 않는다는 근거와 링크 |
| `packages/ui/README.md` "용량" (신규 절) | 아래 측정 결과. 무엇을 연결하면 얼마나 느는지, 잰 곳과 방법 |
| `docs/DESIGN-SYSTEM-ROADMAP.md` | "적어만 둔 것" 다섯 줄을 처리 결과로 바꾼다 |
| `.changeset/*.md` (신규) | `minor` |

**JS 측정 방법**: 예제 앱(`examples/next`, Next.js 16·React 19)을 `pnpm build:example`로 빌드하고 `next start`로 띄운다. Playwright로 같은 페이지를 열어 받은 스크립트의 전송량(gzip) 합을 잰다. 조건은 다섯 가지다: Provider 없음 / `UiTextsProvider` / + `TooltipProvider` / + `Toaster` / + `ThemeProvider`. 조건마다 `providers.tsx`를 Edit로 잠깐 고쳤다 되돌리고, 조건당 3번 잰다. 피할 수 있는 원인(예: 쓰지 않는 모듈까지 따라옴)이 보이면 고치기 전에 멈추고 묻는다.

### Phase 3 — PR 3: 1.3.0

1.2.0 때(#769)와 같다. `pnpm changeset version`으로 버전 PR을 열고, 병합되면 `publish-ui.yml`이 게시한다. `npm view @baechan/ui version`이 `1.3.0`인지 확인한다.

## 완료 조건

| 끝 상태 | 증명 |
| --- | --- |
| `Callout`이 패키지에 있고 이메일 인증 안내가 그것으로 그려진다 | Storybook 스토리·a11y 검사 통과, 브라우저 녹화(e2e 모킹으로 미인증 계정) |
| `EmptyState`의 새 자리가 동작하고 기존 6곳은 그대로다 | 테스트, 로그인 안내 전후 계산된 스타일 비교 |
| `SearchInput variant="outline"`이 옅은 회색 위에서 경계가 보인다 | 스토리 스크린샷(밝은·어두운) |
| README에 Provider별 JS 양이 있다 | 측정 표와 방법 |
| 로드맵에 다섯 가지 처리 결과가 있다 | `docs/DESIGN-SYSTEM-ROADMAP.md` diff |
| npm `latest`가 `1.3.0`이다 | `npm view @baechan/ui dist-tags` |
| 매 PR: 로컬 검사 묶음과 CI 통과, 앱을 고친 PR은 배포 성공 | `pnpm type-check`·`pnpm test`·`pnpm lint`·`pnpm check:deps`·`pnpm check:docs`·`pnpm build:example`, `gh run list` |

**바꾸면 안 되는 것**: `EmptyState`·`SearchInput`을 지금처럼 쓰는 곳의 겉모습과 DOM, `FormAlert`, `PasswordInput`의 동작.

## 검증

- PR마다 plan-verifier로 대조하고, PR 본문에 "계획 대비 구현"과 "계획에 없던 변경" 표를 둔다.
- UI가 바뀌는 두 화면(이메일 인증 안내, 로그인 안내)은 `browser-verification` skill로 녹화해 바로 보이게 연다. 운영 API로 쓰기 요청이 나가지 않도록 e2e 모킹으로 띄운다.
- 사람이 직접 해 봐야 하는 확인은 없다(실기기·체감 동작이 바뀌지 않는다).
