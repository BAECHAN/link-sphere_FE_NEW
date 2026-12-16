# 디자인 시스템 4단계: 공용 부품 54개에 문서를 쓰고 `@baechan/ui` 1.0.0을 낸다

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(.claude/CLAUDE.md "계획과 PR 본문"). 아래는 승인된 계획 원문 -->

## 구현 결과

> #740 · 2026-12-16 대조 · 이탈 2 · 미구현 0 — PR 1만 대조했다(PR 2~4는 시작 전). 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 이탈 → 고침: `Dialog` 문서가 설치된 Radix에 없는 콘솔 경고를 안내하던 것을 지움
- 이탈 → 고침: 저장소에 근거가 없는 사용 규칙을 묻지 않고 문서에 적었던 것. `placeholder`와 `description`의 구분은 뺐고, `Button`의 `link`는 모양만 적었고, `secondary`는 당근 Neutral Weak의 설명(주요 동작과 함께 쓰는 보조 동작)에 맞춤
- 계획에 없던 변경(필수): 다크 토글에서 문서의 예제 칸 바탕을 앱 바탕색으로 칠함. 흰 바탕에 투명 버튼과 글자가 묻혔다
- 계획에 없던 변경(필수): 속성 표 도구가 패키지 부품의 타입을 찾도록 전용 TypeScript 설정을 둠
- 계획에 없던 변경(필수): 상태 태그 검사가 부품이 아닌 문서 페이지(시작하기)를 세지 않게 함
- 계획에 없던 변경(필수): 패키지에 `@storybook/addon-docs`를 선언하고, 커밋 때 `.mdx` 서식을 맞추고, 속성 표 설정만 바뀌어도 공개 Storybook을 다시 올리게 함
- 계획에 없던 변경(필수): 설명 주석을 달 자리가 생기도록 세 부품의 속성 타입을 풀어 적고, 그 변경의 changeset(patch)을 둠. 동작은 그대로다
- 계획에 없던 변경(보강): 문서에 끼울 스토리 4개를 더하고, 기본 예제와 겹치는 `FormInput`의 `WithLabel` 스토리를 지움
- 계획에 없던 변경(보강): 문서 동기화 — `changelog-release` skill, `docs/DESIGN-SYSTEM.md`

> #742 · 2026-12-16 대조 · 이탈 1 · 미구현 0 — PR 2(나머지 atoms 21개)를 대조했다(PR 3·4는 시작 전)

- 이탈 → 고침: 새 문서 두 곳이 실제 동작과 달랐던 것. `Toaster`의 버튼 자리는 글 길이가 아니라 문장 수와 설명 유무로 정해지고, `DropdownMenuShortcut`은 자기 속성이 있다
- 속성을 따로 정하지 않은 조각과 `Card`에는 속성 표 대신 한 문장을 둠. 표를 두면 비어 있게 된다
- 계획에 없던 변경(필수): 속성 표에 나오도록 Radix와 HTML에서 온 속성을 부품 타입에 다시 적고, 그 변경의 changeset(patch)을 둠. 동작은 그대로다
- 계획에 없던 변경(보강): 문서에 끼울 스토리 18개를 더하고, 겹치는 스토리 3개(`Input`의 이름표, `Tooltip`의 위·아래)를 지움
- 계획에 없던 변경(보강): 예제의 외부 사진과 하드코딩 색을 없애고, 저장소 사정을 적은 주석을 편집기 도움말에 나오지 않게 옮김
- 계획에 없던 변경(보강): 문서 동기화와 PR 3에서 물을 문제 목록 — `docs/DESIGN-SYSTEM-ROADMAP.md`

> #743 · 2026-12-16 대조 · 이탈 1 · 미구현 0 — PR 3(elements 28개와 layouts 2개)을 대조했다(PR 4는 시작 전)

- 이탈 → 고침: 새 문서 세 곳이 실제 동작과 달랐던 것. `ActionButton`은 아이콘이 있으면 좌우 여백이 있고 마우스를 올리면 바탕이 생긴다. `SearchInput`의 단축키 표시는 글과 겹치지 않는다. 이미지 첨부 예시는 부품이 비운 뒤의 파일 목록을 읽어 파일이 빠질 수 있었다
- 미구현 → 보완함: `docs/DESIGN-SYSTEM.md`의 과거 기록 두 곳에 `FormField`가 옮겨졌다고 덧붙임
- 계획에 없던 변경(필수): `FormField`의 import 경로가 바뀌어 changeset(minor)을 둠
- 계획에 없던 변경(필수): 속성 표에 나오도록 네 부품의 속성 타입을 풀어 적음. 동작은 그대로다
- 계획에 없던 변경(필수): 문서를 안 쓴 부품 목록을 없애면서 그 목록만 보던 테스트 1개를 지움
- 계획에 없던 변경(보강): 문서에 끼울 스토리 9개를 더하고, 겹치는 스토리 11개를 지우고, 1개의 이름을 바꿈
- 계획에 없던 변경(보강): `SheetDialogContent` 예제는 닫힌 채 시작하고 테스트가 열어서 확인함. 예제의 외부 사진과 하드코딩 색을 없앰
- 계획에 없던 변경(보강): 문서 동기화와 1.0.0 전에 물을 문제 목록 — `docs/DESIGN-SYSTEM-ROADMAP.md`, `docs/DESIGN-SYSTEM-PRINCIPLES.md`, `docs/FE-ARCHITECTURE.md`, `.claude/CLAUDE.md`

> #747 · 2026-12-16 대조 · 이탈 0 · 미구현 0 — PR 4(1.0.0)를 대조했다

- npm의 `latest`, 저장소의 "Latest" Release, 공개 Storybook에서 문서 54장 다시 재기는 병합 뒤에 확인한다. 올리기 전 빌드에서는 54장 모두 소개 글과 속성 설명이 있다
- 계획에 없던 변경(필수): 결정 색인의 주제 분류에 새 결정을 더하고, 상태 태그 검사의 실패 안내 예시를 `ready`로 바꿈
- 계획에 없던 변경(보강): `major`를 더는 막지 않아, Dependabot PR의 changeset도 검사하는지 보는 테스트의 입력을 잘못된 패키지 이름으로 바꿈. 기대값은 그대로다
- 계획에 없던 변경(보강): 문서 동기화 — `.claude/CLAUDE.md`, `docs/FE-ARCHITECTURE.md`, `docs/DESIGN-SYSTEM-PRINCIPLES.md`
- 대조 뒤 고침: 배지와 패키지 이력의 첫 항목이 새 속성까지 주 버전에서만 바뀐다고 읽히던 것을 README의 약속에 맞추고, 결정 기록에서 사용자가 정한 것과 구현하며 정한 것(잘못된 모양을 바로잡는 변경은 수 버전)을 나눔

> 병합 뒤 확인 · 2026-12-16 — #747까지 병합하고 확인했다

- npm의 `latest`가 1.0.0이고 출처 증명이 붙었다. 빈 프로젝트에 설치해 타입 검사·빌드·그리기가 되고, 닫은 경로는 `ERR_PACKAGE_PATH_NOT_EXPORTED`로 막힌다
- 공개 Storybook의 부품 문서 54장에 소개 글이 없는 장, 설명이 없는 속성, 빈 속성 표가 없다(11장은 속성이 없어 문장으로 적었다)

<!-- plan-result:end -->

> 부품마다 쓰는 법·예제·가이드라인·접근성·속성을 담은 문서 한 장을 공개 Storybook에 둔다. 틀을 부품 3개에 먼저 써서 화면을 확인받은 뒤 나머지 51개로 넓히고, 마지막 PR에서 1.0.0을 npm에 올린다. PR 4개.

## Context

- **왜**: 지금 문서만 보고는 부품을 쓸 수 없다. 2026-12-16에 공개 Storybook의 패키지 부품 문서 54개를 브라우저로 모두 열어 쟀다.

  | 잰 것 | 결과 |
  | --- | --- |
  | 속성에 한국어 설명이 없음 | 154개 중 128개 |
  | 소개 글이 없음 | 54개 중 21개 |
  | 속성 표가 비어 있음 | 7개(`Dialog`·`Card`·`Tooltip`처럼 여러 조각으로 된 부품 등) |

- `Button`의 `variant`는 타입이 `string`으로만 나오고, 어느 종류를 언제 쓰는지는 어디에도 없다. 있는 설명에도 `PostCard`처럼 이 앱 사람만 아는 이름이 섞여 있다.
- **끝 상태**(로드맵 4단계의 증거): 범용 부품마다 틀을 채운 문서가 공개 Storybook에서 보인다. 이어서 1.0.0을 낸다(2026-12-01 결정).
- **처음 나오는 말**
  - **MDX**: 글(마크다운) 사이에 실제 부품 화면을 끼워 넣을 수 있는 문서 파일. 당근의 부품 문서도 이 형식이다.
  - **공개 경로**: 설치한 사람이 `import`할 수 있는 주소. 1.0.0부터는 없애거나 이름을 바꾸면 주 버전을 올려야 한다.

```mermaid
flowchart TD
  A["PR 1: 틀 + 시범 3개<br/>Button · Dialog · FormInput"] --> B{"사용자가 문서 화면을<br/>보고 확인"}
  B -->|"고칠 것 있음"| A
  B -->|"좋음"| C["PR 2: 나머지 atoms 21개"]
  C --> D["PR 3: elements 28개 + layouts 2개"]
  D --> E{"문서를 쓰며 찾은<br/>이름·모양 문제를 묻는다<br/>(1.0.0 전 마지막 기회)"}
  E --> F["PR 4: 공개 경로 좁히기,<br/>상태 Ready, 1.0.0"]
  F -->|"병합 = 게시 승인"| G["CI가 1.0.0을 npm에 올림"]
  H["CI: 문서가 없거나 절이 빠지거나<br/>속성 설명이 없으면 실패"] -.-> C
  H -.-> D
```

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 문서 한 장의 틀 | 소개 → 미리보기 → 쓰는 법 → 예제 → 가이드라인 → 접근성 → 속성 (12-16 사용자) | [토스](https://tossmini-docs.toss.im/tds-mobile/components/button/)는 예제·접근성·속성을 이 순서로 한 장에 담고 접근성을 "기본으로 되는 것 / 추가할 것"으로 나눈다. [당근](https://seed-design.io/llms/components/action-button.txt)의 가이드라인 절을 더했다. 기각: 당근 개발 문서처럼 속성을 예제 앞에 두기 |
| 문서를 두는 곳과 형식 | 스토리 옆의 `<부품>.mdx`, 공개 Storybook에 보인다 | 당근과 같은 형식이고 화면과 글이 같은 폴더에 있다. 기각: 별도 문서 사이트(운영할 것이 늘어남), 스토리 파일 주석에 길게 쓰기(표와 예제를 섞기 어려움) |
| 시작하기 문서 | `packages/ui/README.md`를 Storybook 첫 화면이 그대로 읽어 보여 준다 (12-16 사용자) | 기각: Storybook용을 따로 쓰기. 설치 방법이 바뀌면 두 곳을 고쳐야 한다 |
| 1.0.0의 공개 경로 | 쓰라고 만든 것만 남긴다 (12-16 사용자) | [당근](https://seed-design.io/llms/react/updates/upgrade.txt)도 보장하지 않는 부품 변수 경로를 2.x까지 열어 뒀다가 3.0에서 없앴다 |
| 겉모습 변경의 약속 | 색·간격 같은 겉모습도 주 버전에서만 바꾼다. 대비 미달 같은 잘못을 바로잡는 것은 예외 (12-16 사용자) | 같은 당근 문서의 정책. 기각: 부 버전에서도 바꾸기 |
| 속성 설명을 적는 자리 | 부품 소스의 속성 주석 | 문서의 표와 쓰는 쪽 편집기의 도움말에 함께 나온다. 기각: MDX에 손으로 쓴 표(소스와 어긋남) |
| 속성 표를 만드는 도구 | `react-docgen-typescript`로 바꾼다 | 지금 도구는 `variant`를 `string`으로만 보인다. 바꾸면 선택지(`default`, `outline` …)가 나오는 것을 설치본 2.4.0으로 확인했다. 기본값은 나오지 않아 주석에 `@default`로 적는다(PR 1에서 화면으로 확인) |
| 예제 글자 | 한국어로 맞춘다 | 지금은 영어("Please wait")와 한국어가 섞여 있다. 문서를 읽는 사람이 한국어 사용자다 |
| 문구 묶음의 함수 2개(`removeAt`, `imageAt`) | 그대로 둔다 | 전에 `{order}` 같은 틀 글자로 바꾸는 안을 냈었다. 함수는 순서 값을 빠뜨리면 타입 오류가 나고, 바꿔서 얻는 것이 서버 컴포넌트에서 바로 넘기는 것뿐이다 |

**새 개발 의존성 2개**(둘 다 무료, 설치하는 사람에게는 가지 않는다)

- `remark-gfm`: MDX에서 표를 그리려면 필요하다([Storybook 문서](https://storybook.js.org/docs/writing-docs/mdx#markdown-tables-arent-rendering-correctly)).
- `react-docgen-typescript`: Storybook이 이미 설치해 쓰는 것을 검사 스크립트도 쓰므로 선언한다.

### 뒤집힌 전제

| 발견 | 그래서 바뀐 것 |
| --- | --- |
| 스토리에 `autodocs` 태그가 있는데 MDX도 있으면 Storybook 10.6.9가 색인 오류를 낸다 | MDX를 쓴 부품은 그 태그를 뺀다. 상태 배지는 자동 문서 페이지가 아니라 MDX에 넣는 작은 부품이 그린다 |
| Tailwind가 `packages/ui/src` 전체를 훑는다 | MDX의 글자로 쓰지 않는 CSS가 생기지 않게 `.mdx`를 훑는 대상에서 뺀다 |
| `check-dist.js`는 공개 경로가 내부 경로와 똑같아야 통과한다 | 좁힐 때 "이 저장소만 쓰는 경로" 목록을 검사에 넣는다 |

### 위험 관리

| 위험 | 대응 |
| --- | --- |
| 1.0.0은 올리면 되돌릴 수 없다 | 병합 승인을 받을 때 "1.0.0이 바로 공개된다"고 다시 알린다. 올리기 전에 같은 묶음을 빈 프로젝트에 설치해 본다 |
| 문서에 사실이 아닌 동작을 적는다 | 키보드·읽어 주는 이름 같은 접근성 설명은 브라우저에서 해 본 것만 적는다. 가이드라인은 코드 주석·`DESIGN-SYSTEM.md`·결정 기록에 있는 것을 쓰고, 새로 정해야 하는 규칙이면 묻는다 |
| 틀이 마음에 안 드는데 51개를 다 쓴 뒤에 안다 | 시범 3개의 화면을 보고 나서 PR 2를 시작한다 |
| 문서가 시간이 지나 낡는다 | 새 부품에 문서·절·속성 설명이 빠지면 CI가 실패한다. 글 내용이 맞는지까지는 검사하지 못한다 |

## 세부 계획

### PR 1 — 틀과 시범 3개

시범은 성격이 다른 셋이다. `Button`(속성이 많은 부품), `Dialog`(여러 조각으로 된 부품), `FormInput`(폼과 묶인 부품).

| 위치 | 변경 내용 |
| --- | --- |
| `.storybook/main.ts` | 패키지의 `.mdx` 읽기, `remark-gfm`, 속성 표 도구 교체 |
| `.storybook/ComponentStatus.tsx` (신규) | `StatusDocsPage.tsx`의 배지 부분을 떼어 MDX에서도 쓴다 |
| `.storybook/preview.tsx` | 사이드바 맨 앞에 "시작하기" |
| `packages/ui/src/getting-started.mdx` (신규) | README를 읽어 보여 준다 |
| `packages/ui/src/atoms/button.mdx`, `atoms/dialog.mdx`, `elements/form/FormInput.mdx` (신규) | 틀을 채운 문서 |
| 위 셋의 `.tsx`·`.stories.tsx` | 속성 주석(`@default` 포함, 앱 이름 없이), `autodocs` 태그 빼기, 예제 글자 한국어 |
| `packages/ui/src/styles/tokens.css` | `.mdx`를 Tailwind가 훑지 않게 |
| `scripts/check-story-docs.js`, `scripts/lib/story-docs.js`·`.d.ts` (신규), `src/test/scripts/story-docs.test.ts` (신규) | 부품마다 MDX가 있고 절이 순서대로 있는지, 패키지가 정의한 속성에 설명이 있는지 본다. 형태는 `check-story-status.js`를 따른다. 아직 안 쓴 부품은 목록으로 빼 두고 PR마다 줄인다 |
| `.github/workflows/ci.yml` | "공용 UI 부품 상태 태그 확인" 다음에 위 검사 |
| `.changeset/config.json` | `.mdx`만 고친 PR은 changeset 없이 통과 |
| `docs/FE-ARCHITECTURE.md` §18, `.claude/CLAUDE.md`, `docs/CI-CHECK-GATE.md`, `docs/DESIGN-SYSTEM-PRINCIPLES.md` §4 | 부품 문서의 틀과 새 검사 |
| `docs/DESIGN-SYSTEM-ROADMAP.md`, `docs/plans/2026-12-15-design-system-publish-3b.md` 결과 블록 | 3b "완료"와 병합 뒤 확인 결과, 4단계 "진행 중" |
| `docs/plans/2026-12-16-design-system-docs-stage4.md` (신규), `docs/PLANS-INDEX.md` | 이 계획의 사본, `pnpm docs:index` |

**확인 지점**: PR 1의 문서 3장을 실제 화면으로 보여드리고 답을 받은 뒤 PR 2로 간다.

### PR 2 — 나머지 atoms 21개

`packages/ui/src/atoms/`의 남은 부품마다 PR 1과 같은 변경(MDX, 속성 주석, 태그, 예제 글자)을 하고 검사의 예외 목록에서 뺀다. 여러 조각으로 된 부품(`Card`·`Select`·`AlertDialog`·`Tooltip`·`DropdownMenu`)은 조각마다 속성 표를 둔다.

비슷한 부품 비교를 넣는 곳: `AlertDialog`·`Dialog`, `Checkbox`·`Switch`, `Badge`·칩, `Divider`·`LabeledDivider`.

### PR 3 — elements 28개와 layouts 2개

| 위치 | 변경 내용 |
| --- | --- |
| `packages/ui/src/elements/`, `layouts/` | PR 2와 같은 변경. 검사의 예외 목록이 비면 목록 자체를 지운다 |
| `packages/ui/src/elements/form/_base/FormField.tsx`와 스토리·테스트 | `elements/form/FormField.tsx`로 옮긴다. `_` 폴더는 내부 전용이라는 뜻인데 밖에서 쓰는 부품이고, 1.0.0 뒤에는 주소를 못 바꾼다. 쓰는 곳은 앱 1개와 패키지 3개 파일 |
| `.storybook/StatusDocsPage.tsx`, `preview.tsx` | 앱 전용 부품에는 배지가 없으므로 자동 문서 페이지를 Storybook 기본으로 되돌리고 파일을 지운다 |
| `docs/DESIGN-SYSTEM-PRINCIPLES.md` §5, `docs/FE-ARCHITECTURE.md`, `docs/DESIGN-SYSTEM.md`, `docs/AUTH.md`, 토큰 원본의 `FormField` 설명 | 옮긴 경로. 토큰 표는 `pnpm tokens`로 다시 만든다 |

**확인 지점**: 문서를 쓰며 찾은 이름·모양 문제(예: 부품마다 다른 `className` 자리)를 한 번에 모아 묻는다. 1.0.0 전이 바꾸기 쉬운 마지막 때다. 바꾸기로 한 것은 PR 4 전에 따로 고친다.

### PR 4 — 1.0.0

| 위치 | 변경 내용 |
| --- | --- |
| `packages/ui/package.json` `publishConfig.exports` | `recipes/*`를 닫고, `lib/*`는 `lib/toast/toast`·`lib/tailwind/utils`·`lib/types/select-option`만 남긴다(마지막 것은 `FormCheckboxGroup`의 타입이 가리킨다). 이 저장소가 읽는 `exports`는 그대로다 |
| `packages/ui/scripts/check-dist.js`, `check-pack` 스크립트 | 닫은 경로 목록 확인. 공개된 타입이 닫힌 경로를 가리키면 실패한다 |
| `packages/ui/src/**/*.stories.tsx` 54개 | `experimental` → `ready`. 원칙 문서 §4의 네 조건을 모두 채운다 |
| `.storybook/ComponentStatus.tsx` | `Ready` 배지 |
| `scripts/lib/changeset-check.js`와 테스트 | 0.x에서 `major`를 막던 판정과 그 테스트 2개를 지운다. 1.0.0을 올릴 때 지우기로 코드에 적어 둔 것이다 |
| `packages/ui/README.md` | 상태 안내를 버전 약속(코드·겉모습은 주 버전에서만, 잘못을 바로잡는 것은 예외)으로 바꾸고 공개 경로 표를 고친다 |
| `packages/ui/package.json`·`CHANGELOG.md` | `pnpm changeset version`으로 `1.0.0` |
| `docs/DECISIONS.md` 새 항목, `docs/DECISIONS-INDEX.md` | 1.0.0의 약속 범위와 기각한 대안 |
| `changelog-release` skill, `docs/CI-CHECK-GATE.md`, 원칙 문서 §4 | 1.0.0 뒤의 버전 규칙, 상태 |

로드맵 4단계 "완료"는 게시를 확인한 뒤 다음 작업의 첫 PR에서 적는다.

## 영향 범위

- **앱**: 화면과 동작은 바뀌지 않는다. `FormField`의 import 경로 한 줄만 바뀐다.
- **설치해 쓰는 쪽**: 1.0.0에서 `recipes/*`와 대부분의 `lib/*`를 가져올 수 없고, `FormField`의 경로가 바뀐다. 이 앱은 이 저장소의 원본을 읽으므로 해당하지 않는다.
- **앞으로의 PR**: 공용 부품을 새로 만들면 스토리와 함께 문서가 필요하다. 겉모습을 바꾸면 주 버전이 오른다.
- **공개 Storybook 주소**: 부품 문서의 주소는 그대로다.

## 검증 방법

**완료 조건**

1. 처음과 같은 방법으로 공개 Storybook 문서 54장을 다시 재서 소개 글 없음 0, 설명 없는 속성 0, 속성 표가 필요한데 빈 부품 0이 나온다.
2. npm의 `latest`가 `1.0.0`이고, 빈 프로젝트에 설치해 버튼이 그려지며, 닫은 경로(`recipes/button.recipe.gen`)를 가져오면 실패한다.
3. 저장소의 "Latest" Release는 여전히 앱 버전이다.

**PR마다**

- `pnpm check`, `pnpm test`, `pnpm check:docs`, `pnpm build`, `pnpm build-storybook`, `pnpm test:storybook`, `pnpm build:example`, `pnpm check:changeset`, plan-verifier 대조
- 새 검사가 실제로 막는지: MDX를 뺀 것, 절 하나를 뺀 것, 속성 설명 하나를 지운 것이 각각 실패하는 출력을 남긴다
- 앱 빌드 전후 비교: CSS와 JS가 같은지 본다. 달라지면 이유를 설명한다
- 문서 화면을 밝은 테마와 다크 토글 둘 다에서 열어 글자가 보이는지 확인한다
- 속성 표 도구를 바꾼 뒤 Storybook 빌드와 테스트 시간이 얼마나 늘었는지 잰다(PR 1)

**바꾸면 안 되는 것**: 앱 화면, 부품의 모양과 동작, 앱 태그와 `release.yml`, 필수 체크 목록, PR 4의 0.x 판정을 뺀 기존 테스트의 기대값.

## 남은 것

- 문서를 AI가 읽는 형식(`llms.txt`)으로 내는 일은 로드맵 7단계다.
- 다음은 5단계(검사)이고 따로 계획을 세운다.
