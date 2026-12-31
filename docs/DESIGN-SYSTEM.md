# 디자인 시스템 (토큰 · 컴포넌트 · 강제 규칙)

> **문서 성격**: 독립 기능 문서(서사형)
>
> **대상 독자**: 이 레포 FE의 스타일링 작업을 하는 개발자, 새 컴포넌트를 스타일링할 때
> 참고할 AI 세션.
>
> **읽고 나면**: 색상·반경·z-index·타이포그래피(스케일+역할) 토큰이 어디 정의돼 있고
> 어떻게 확장하는지, ESLint가 어떤 Tailwind className 규칙을 강제하는지, Storybook
> 토큰 카탈로그를 어떻게 보는지, Storybook a11y 게이트가 CI에서 어떻게 도는지 안다.
> 간격 토큰을 왜 칩 사이 간격 하나만 두는지, 지금까지 찾은 a11y 위반을 어떻게 해소했는지도 안다.
>
> **마지막 검토**: 2026-12-31 (§5 "글 카드와 내 댓글 카드의 모양"에서 북마크만. 그 전은 2026-12-28 §5 "부품 토큰"의 폼 조립 묶음에 `FormRadioGroup`을 더한 것만. 그 전은 2026-12-24 토스트의 새 모양을 두는 자리와 §11의 "안내 글에 남은 옛 이름 둘"만. 그 전은 2026-12-23 코드와 어긋난 곳만: §5의 그림·색 개수·부품 토큰 목록·설치본 버전, §10의 위험 배지와 접근성 검사 자리, §11. 2026-12-21에는 §5 "부품 토큰"의 폼 조립 묶음에 `FieldMessage`를 더한 것만. 같은 날 앞서 §11의 북마크 폴더 부품 이름만. 2026-12-17에는 §5 "다른 프로젝트에서 써 보고 고친 셋", §7의 색 개수, §9의 같은 항목, §9·§10의 빨간 글자 대비와 접근성 린트만. 2026-12-16에는 §1·§5 그림과 §8 표의 두 테마 검사, §9·§10의 2026-12-16 항목, §11의 대비 기록만. 2026-12-15에는 §5 "색 이름"의 옛 이름 린트와 "부품 토큰"의 검사 대상·이유 표 자리, 신규 atoms의 자리, §9·§10의 2026-12-15 항목, §10의 예제 앱 복사본 항목만. 그 전 검토는 2026-12-01)

## 1. 쉬운 설명

이 레포는 한글 UI 문자열에 이미 완성된 시스템이 있다 — 모든 문구는
`src/shared/config/texts.ts`의 `TEXTS.*`에 모여 있고, ESLint
`custom-i18n/no-hardcoded-hangul`이 한글을 직접 쓰면 pre-commit(lint-staged)과 CI·배포의
`pnpm check`에서 막는다(`pnpm build` 자체는 ESLint를 돌리지 않는다). 그래서 문구가
일관된다. 스타일에는 색상 축(`globals.css`)에만 이런 사전이 있었고, 그 외(spacing·
타이포·z-index)에는 없었다 — 그래서 같은 파일 안에서도 페이지 제목이 세 가지 크기로
갈리고, 아이콘 크기 지정이 조용히 무시되는 일이 생겼다.

이 문서가 다루는 것은 그 사전(토큰)을 만들고, 반복되는 UI를 컴포넌트로 묶고,
ESLint로 "고를 수 없게" 강제하고, Storybook에 견본책을 두고, 접근성을 CI로
지키는 다섯 겹의 장치다. 색상은 이미 첫 겹이 있었고(2026-09-13), z-index와 색상
결손(딤 오버레이, destructive 글자색)을 채웠다(같은 날). 타이포그래피는 스케일 층
(t1~t14)과 역할 층(페이지 제목 등 12곳)을 화면 미리보기 승인을 거쳐 뒤이어
채웠다(2026-09-16, §4·§11 참고). 같은 날 Storybook의 a11y addon을 CI에 실제로
배선해 axe-core 검사를 자동화했고, 그 과정에서 2026-09-13부터 있던 진짜 버그
(색상 카탈로그의 잘못된 CSS 변수 참조, §10 참고)도 찾아냈다. spacing은 Tailwind
v4의 구조적 제약 때문에 숫자 눈금을 그대로 쓰고(§11), 2026-11-27에 칩 사이 간격 하나에만
이름을 붙였다(§5 "역할 간격").

```mermaid
flowchart TD
    A["개발자/AI가 새 UI 작성"] --> B{"className에<br/>토큰 없는 값을 쓰는가?"}
    B -->|"예: 숫자 z-index, 리터럴 검정/흰색, px 임의값 폰트 크기"| C["ESLint custom-tailwind/*<br/>커밋 시점에 차단"]
    C --> D["에러 메시지가<br/>명명된 토큰 이름을 안내"]
    D --> A
    B -->|"아니오: z-scrim, bg-bg-overlay/40, text-screen-title"| E["pnpm build"]
    E --> F["토큰 CSS(packages/ui)·globals.css의 @theme가<br/>실제 CSS 변수로 출력"]
    F --> G["Storybook Design Tokens<br/>카탈로그에서 시각 확인"]
    G --> I{"컴포넌트에 스토리가 있고<br/>parameters.a11y.test=error인가?"}
    I -->|"위반 있음"| J["CI의 pnpm test:storybook(밝은·어두운 테마)<br/>실패 - axe-core 위반 메시지"]
    J --> A
    I -->|"위반 없음 또는 'todo'로 낮춤"| K{"그 부품을 놓은 화면에<br/>axe 위반이 있는가?"}
    K -->|"있음"| L["CI의 pnpm test:e2e(화면마다 컴퓨터·폰, 두 테마)<br/>실패 - docs/TESTING.md 화면 접근성 검사"]
    L --> A
    K -->|"없음"| H["커밋 → PR → CI green"]
```

## 2. 전제 지식

이 문서는 Tailwind v4의 CSS-first 설정(`@theme` 지시자)과 이 레포의 `cn()`/`cva`
패턴을 이미 안다고 가정한다. 범용 토큰의 값과 정한 이유는 원본에서 만든 토큰 표
[`DESIGN-TOKENS.md`](./DESIGN-TOKENS.md)가, 색을 고르는 법과 다크모드·커서 규칙은
[`design-tokens` skill](../.claude/skills/design-tokens/SKILL.md)이 정본이다
— 여기서 복제하지 않는다. `tailwind.config.ts`가 왜 사라졌는지의 배경은
[`docs/DECISIONS.md`](DECISIONS.md) 2026-09-13 항목 참고.

## 3. 사용한 도구·기술

- **기능 자체**: Tailwind v4 `@theme inline`/`@theme static` 지시자, CSS 커스텀
  프로퍼티, `class-variance-authority`(cva), `tailwind-merge`(`cn()`)
- **강제**: ESLint 커스텀 룰(외부 플러그인 없이 `eslint.config.js`에 직접 정의 —
  기존 `custom-i18n`/`custom-a11y`/`custom-query-rules`와 같은 이 레포의 관례)
- **검증 도구**: `rg`(ripgrep)로 실측 감사, Storybook decorator, `pnpm build` 산출물
  CSS를 직접 grep해 토큰 반영 여부 확인

## 4. 왜 만들었나

2026-09-13 `rg` 실측 감사 결과:

- z-index가 8단계(10/20/40/50/55/60/70/80)로 21곳에 흩어져 있었고, `Sidebar.tsx`
  드로어 백드롭과 `MobileCommentBar.tsx`(지금의 `CommentComposer.tsx`) 확장 댓글 시트가 값(55)을 공유하는 잠재
  충돌이 있었다.
- `button.tsx`·`badge.tsx`가 `--destructive-foreground` 토큰 없이 흰색 글자를
  하드코딩하고 있었다 — 원인은 죽은 `tailwind.config.ts`가 이 토큰을 참조했지만
  `globals.css`엔 끝내 추가되지 않았기 때문(`docs/DECISIONS.md` 2026-09-13 참고).
- 딤(스크림) 오버레이 12곳이 검정·흰색 리터럴을 직접 썼다 — 팔레트 색(`gray-500` 등)은
  이미 프로덕션 0건이었지만, 이 두 색은 grep 규칙에 안 걸려 지나쳤다.
- `_base/FormField.tsx`(2026-12-16부터 `elements/form/FormField.tsx`)가 `cn()` 대신 템플릿 리터럴로 클래스를 조합하는 유일한
  `shared/ui` 컴포넌트였고, 스토리도 유일하게 없었다. `PostCard.tsx`는 보간 없는
  템플릿 리터럴을 14곳에서 습관적으로 쓰고 있었다.
- `SearchInput.tsx`의 클래스 상수(지금은 `searchInputVariants`)가 `cn()`을 거치지 않아, 호출부가
  `className`을 넘기면 기본 스타일을 통째로 덮어써 버리는 확장성 버그가 있었다.

## 5. 구조

```mermaid
flowchart LR
    subgraph tokens ["1. 토큰 (packages/ui 토큰 CSS + 앱 globals.css)"]
        T1["@theme inline<br/>색상 76 + font + radius"]
        T2["@theme static<br/>z-index 8단계 (신규)"]
        T3[":root/.dark<br/>의미 색 45개 + 앱 전용 색"]
        T0[":root --bui-color-palette-*<br/>팔레트 36개 (Primitive)"]
    end
    T0 -->|"var() 참조"| T3
    subgraph components ["2. 컴포넌트 (packages/ui/src + 앱 전용 src/shared/ui)"]
        C1["ErrorState, DropTargetOverlay<br/>(신규 - 중복 흡수)"]
        C2["FormField, SearchInput<br/>(cn() 버그 수정)"]
    end
    subgraph enforce ["3. 강제 (eslint.config.js)"]
        E1["no-raw-z-index"]
        E2["no-raw-color"]
        E3["no-classname-template-literal"]
        E4["no-raw-title (신규)<br/>텍스트 크기+font-semibold/bold 조합"]
        E5["no-raw-text-size<br/>px 임의값 폰트 크기"]
        E6["semantic-color-kind, no-legacy-color<br/>no-raw-motion, no-raw-shadow"]
    end
    subgraph catalog ["4. 카탈로그 (Storybook)"]
        S1["DesignTokens.stories.tsx<br/>Colors·Radius·ZIndex·Typography·RoleTokens(8종)·Motion<br/>Shadow·Spacing·ComponentTokens"]
    end
    subgraph a11y ["5. 접근성 (Storybook + Vitest, 신규)"]
        AX1[".storybook/vitest.setup.ts<br/>+ addon-a11y annotations"]
        AX2["vitest.config.ts<br/>unit / storybook 프로젝트<br/>storybook은 밝은·어두운 테마로 한 번씩"]
        AX3["ci.yml e2e-extra job에<br/>pnpm test:storybook 스텝"]
    end
    tokens --> enforce
    components --> enforce
    tokens --> catalog
    catalog --> a11y
```

**재사용성(이식 친화적 구조)**: `shared/ui/`는 FSD 레이어 규칙(ESLint
`no-restricted-imports`)이 이미 `entities`/`features`/`widgets`/`pages`/`app`을
import하지 못하게 막아, 구조적으로 도메인 로직과 분리돼 있다(범용 부품은 지금 `packages/ui/src`에 있고, 앱
모듈 import는 `custom-design-system/no-app-import-in-generic-ui`가 막는다). `globals.css`의 토큰 중
`--category`(카테고리 칩)는 link-sphere 도메인 고유값이고, 나머지(z-index 스케일,
반경, 딤 오버레이 등)는 범용이다 — 이번 라운드는 실제 레지스트리 인프라를 만들지
않고, 이 구분만 이 문단에 남겨 다음 프로젝트를 시작할 때 그대로 추출할 수 있게 했다
(2026-09-13 대화에서 확정, 레지스트리 자체 구축은 범위 밖으로 결정). `--category-1`~`8`
(2026-09-21 추가)도 같은 분류 - 카테고리 개수·id 기반 배정이 link-sphere 고유
비즈니스 규칙이다. 2026-11-20 분리 리허설에서 범용 토큰을 공용 UI 패키지의
`packages/ui/src/styles/tokens.css`로 옮겼고, 카테고리·사이드바·차트처럼 앱에 묶인 토큰만 `globals.css`에 남았다
(나눈 기준은 [DESIGN-SYSTEM-PRINCIPLES.md](./DESIGN-SYSTEM-PRINCIPLES.md) §1.5). 2026-11-18에 재사용 방식을 npm 패키지로 정했다 — 단계와 진행 상태는 [`DESIGN-SYSTEM-ROADMAP.md`](./DESIGN-SYSTEM-ROADMAP.md), 결정 근거는 [`DECISIONS.md`](./DECISIONS.md) 2026-11-18 항목에 있다.

**색상 2층 — 무채색만 Primitive로 분리(2026-10-29)**: `:root`/`.dark`의 의미 토큰(Semantic,
`--card` 등)은 무채색 값을 숫자 대신 `:root`의 `--palette-*`(Primitive)로 참조한다 —
`--palette-white`·`--palette-black`과 `--palette-neutral-{50,100,200,400,500,800,900,950}`
10개다(`neutral`은 2026-11-26에 `gray`로 바꿨고, 변수 이름은 2026-11-27에 `--bui-color-palette-*`로 바꿨다 — 아래 "색 이름"). 타이포가 이미 스케일(t1~t14) → 역할 2층이라 색도 같은 구조로 맞췄다. 범위와 위치는
이렇게 정했다:

- **무채색만 분리**: 분리 전 무채색 선언 68개가 서로 다른 값 13개(투명도 붙은 2개 포함)에
  몰려 있었다(`oklch(0.205 0 0)` 하나가 17번). 반면 유채색(info·success·category 등)은
  모드마다 한 번씩만 쓰여, 층을 나눠도 1:1 별칭만 늘어난다. 범용 토큰은 2026-11-26에 이 판단을 뒤집었다(아래
  "유채색도 팔레트로").
- **Tailwind `--color-neutral-*`를 참조하지 않고 직접 정의**: 값은 tailwindcss 4.1.18의
  `theme.css` neutral 팔레트와 같지만, 참조하면 Tailwind가 팔레트 값을 바꿀 때 테마가 조용히
  따라 바뀐다.
- **`@theme`가 아니라 `:root`**: `bg-palette-*` 같은 유틸리티가 생기지 않는다. 컴포넌트는
  의미 토큰만 쓴다(명명 팔레트 클래스는 `custom-tailwind/no-raw-color`가 이미 막는다).
- **숫자로 남긴 예외 4개**: `--muted-foreground`(0.542 — a11y 대비 때문에 팔레트 0.556에서
  내린 값), 다크 `--border`·`--input`·`--sidebar-border`(흰색 + 투명도 — `var()` 뒤에 알파를
  붙일 수 없다). 패키지 토큰 셋의 이유는 원본의 설명에 적혀 토큰 표에 실리고, 앱 토큰 `--sidebar-border`의
  이유는 `globals.css` 주석에 있다. 패키지 셋은 2026-11-26에 팔레트로 옮겼다(아래).
- 안 쓰는 단계(300·600·700)는 정의하지 않는다 — 필요해지면 그때 추가한다.

**유채색도 팔레트로 — 2026-11-26(2단계 게이트 2)**: 범용 의미 색은 이제 값을 숫자로 적지 않고 모두 팔레트를 가리킨다.
숫자로 적거나 팔레트가 아닌 토큰을 가리키면 `pnpm tokens`가 그 토큰 경로를 대며 멈춘다(`build-tokens.js`의
`assertColorsUsePalette`). 값은 하나도 바뀌지 않았다. 이름과 번호는 토큰 표 "팔레트"에 있다.

- **당근은** 의미 색이 모두 팔레트를 가리킨다(`$color.fg.critical` → `$color.palette.red-700`). 투명도 색도 팔레트에 따로
  둔다(`static-white-alpha-*`, [`color.yaml`](https://github.com/daangn/seed-design/blob/dev/packages/rootage/color.yaml),
  dev `e174aa7b`에서 직접 읽음). **토스는** `grey50`~`grey900`, `red`·`blue`·`green`·`yellow` 등의 50~900, 회색 투명도
  `greyOpacity50`~`900`을 둔다([TDS Colors](https://tossmini-docs.toss.im/tds-mobile/foundation/colors/), 웹 조회 에이전트로
  읽음). **우리는** 색 이름을 두 곳과 같은 단어(gray·red·blue·yellow·green)로 하고, 번호는 같은 색상의 Tailwind 단계 가운데
  명도(L)가 가장 가까운 것으로 붙였다. **이유**: 2026-10-29의 "1:1 별칭만 늘어난다"는 지금도 맞지만, 2단계에서 당근 규격을
  따르기로 했고(2026-11-24) 뒤 단계의 부품 토큰이 가리킬 대상이 생긴다.
- **번호와 값**: 번호가 같아도 Tailwind와 값이 같은 것은 `red-400`·`red-600`·`red-700`뿐이다. `blue-600`·`green-700`은 2026-09-16 a11y
  게이트에서 대비를 맞추려고 명도를 낮춘 값이다(§11 "색상 토큰 대비 개선"). `blue-400`은 Tailwind 값과 색상각만 다르다
  (254.624 → 254). `yellow-500`·`green-500`은 2026-03-14 의미 색을 처음 정의한 커밋(`c0035550`)에서 적은 값이고, 왜 이 값인지는
  기록에 없다(출처 미상). 다른 다섯 개는 모두 토큰 설명에 Tailwind 값과 다르다고 적었다. 번호 체계를 당근(100~1000)으로 하지 않은 것은 당근 번호가 모드마다
  값이 바뀌는 단계라서다. 우리 팔레트는 모드와 무관하고 의미 색이 모드마다 다른 팔레트를 가리킨다.
- **예외였던 셋**: 흐린 글자는 `gray-550`(500과 600 사이), 다크 테두리·입력은 `white-alpha-10`·`white-alpha-15`가 됐다. 투명도
  번호는 투명도 %다. 당근·토스의 투명도 번호는 %가 아니라 단계지만(당근 `static-white-alpha-50`은 약 5%, `-100`은 약 9%),
  우리는 투명도 값이 둘뿐이라 단계표를 만들 근거가 없었다.
- **`neutral` → `gray`**: 팔레트는 Tailwind 테마 키로 내보내지 않아 Tailwind의 `gray`(푸른 회색) 클래스와 겹치지 않는다. 앱
  CSS(`globals.css`)의 팔레트 참조 22줄도 이름만 바꿨다(2026-11-27 접두사를 붙일 때는 24줄).
- 숫자로 남은 것은 앱 전용 `--sidebar-border` 하나다(앱 전용 토큰은 2단계 범위 밖).

### 토큰 원본과 생성물 (2026-11-25)

범용 토큰(패키지 `@baechan/ui`)의 값은 손으로 쓴 CSS가 아니라 **원본 파일**에 있다. 원본은 사람이 고치는 JSON이고,
CSS·토큰 목록·토큰 표는 원본에서 만드는 **생성물**이라 직접 고치지 않는다. 그 전에는 `tokens.css` 한 파일이 원본이자
결과물이었고, 같은 값을 카탈로그 스토리·skill·문서에 손으로 베껴 적었다. 앱 전용 토큰(`globals.css`)은 이 구조 밖이고
지금처럼 CSS를 직접 고친다. 위 "구조" 그림이 다섯 겹 전체를 보인다면 아래 그림은 그중 토큰 한 겹의 안쪽이다.

- **DTCG**: W3C 커뮤니티 그룹이 정한 토큰 파일 형식이다(2025.10판,
  [Format](https://www.designtokens.org/tr/2025.10/format/)). 색은 `{ colorSpace, components }` 객체로, 크기는
  `{ value, unit }`으로 적는다. 값 자리에 `{palette.gray.900}`처럼 다른 토큰의 경로를 적으면 그 토큰을 가리킨다(별칭).
- **Style Dictionary**: 토큰 파일을 읽어 별칭을 풀고 플랫폼별 코드로 바꾸는 도구다(여기서는 5.8.1,
  `packages/ui`의 `devDependencies`).

```mermaid
flowchart LR
    S["원본 - 사람이 고친다<br/>packages/ui/tokens/*.tokens.json<br/>tokens.resolver.json: 라이트, 다크 파일 목록"]
    B["packages/ui/scripts/build-tokens.js<br/>파일 합치기, 별칭 풀기(Style Dictionary),<br/>값 모양 검사, CSS 글자로 바꾸기"]
    C["tokens.gen.css<br/>테마 블록 9개, :root, .dark"]
    T["tokens.gen.ts<br/>토큰 목록: 이름, 값, 설명"]
    G["scripts/generate-token-docs.js"]
    D["docs/DESIGN-TOKENS.md<br/>토큰 표"]
    S --> B
    B --> C
    B --> T
    C --> E["tokens.css가 import<br/>화면"]
    T --> K["카탈로그 스토리,<br/>cn()에 등록하는 토큰 이름"]
    T --> G --> D
    CI["CI: 토큰 생성물 최신성 확인<br/>pnpm tokens 뒤 git status"] -. "커밋된 것과 다르면 실패" .-> C
```

|             | 당근(SEED)                  | 토스(TDS)                               | 우리                                          | 이유                                                                                                              |
| ----------- | --------------------------- | --------------------------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| 원본        | YAML 파일(자체 형식)        | Figma 플러그인이 GitHub에 커밋하는 파일 | DTCG JSON. 손으로 고친다                      | 당근의 YAML은 당근 생성기만 읽는다. Figma 연동은 하지 않기로 했다(`DECISIONS.md` 2026-11-18)                      |
| 생성 도구   | 자체 생성기                 | Style Dictionary                        | Style Dictionary + 생성 스크립트 하나         | 자체 생성기를 만들 규모가 아니다. 도구 기본 출력은 우리 CSS 구조와 달라 스크립트가 메운다(아래)                   |
| 생성물      | CSS 변수, TS, Tailwind 테마 | CSS, TS 등                              | Tailwind 테마 블록이 든 CSS, TS 목록, 토큰 표 | 표와 카탈로그를 손으로 베끼지 않으려는 것이 이 구조의 목적이다                                                    |
| 생성물 관리 | —                           | —                                       | 커밋하고 CI가 다시 만들어 같은지 본다         | 이 레포의 선례다(`openapi.gen.ts`, `ci.yml` "생성 타입 최신성 확인"). 당근·토스가 어떻게 하는지는 확인하지 않았다 |

당근은 [ARCHITECTURE.md](https://github.com/daangn/seed-design/blob/dev/ARCHITECTURE.md)와
[packages/rootage](https://github.com/daangn/seed-design/tree/dev/packages/rootage)를, 토스는 기술 블로그
[달리는 기차 바퀴 칠하기: 7년만의 컬러 시스템 업데이트](https://toss.tech/article/tds-color-system-update)를 2026-11-24에
읽었다. 토스 저장소는 비공개라 그 글이 근거의 전부다. 도구를 고른 경위와 기각한 쪽은 `DECISIONS.md` 2026-11-24 항목에 있다.

**생성 스크립트가 직접 하는 일** — Style Dictionary 5.8.0의 기본 동작이 우리 CSS와 달라서다(2026-11-24·25에 실제로 돌려 확인):

| 일                            | 기본 동작                                                                              | 그래서                                                                                                                        |
| ----------------------------- | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| 색을 CSS 글자로               | 내장 `css` 변환 묶음은 색을 hex·rgba로 바꾼다(`oklch(0.577 0.245 27.325)` → `#e7000b`) | `oklch()`를 원본 숫자 그대로 적는다. 패키지 색 6개가 sRGB 밖이라(§9 2026-11-25) hex로 바꾸면 넓은 색역 화면에서 색이 달라진다 |
| Tailwind 테마 블록            | `@theme inline`·`@theme static` 블록과 `--text-<이름>--line-height` 하위 키를 모른다   | 블록 배치와 변수 이름을 스크립트가 정한다(`renderCss`, `cssVarName`)                                                          |
| 라이트·다크                   | DTCG의 모드 파일(리졸버)을 읽지 못한다                                                 | 스크립트가 `tokens.resolver.json`을 읽어 라이트 한 번, 다크 한 번 빌드한다                                                    |
| 같은 토큰이 두 파일에 있을 때 | 토큰을 속성 단위로 깊게 합친다                                                         | 스크립트가 토큰을 통째로 바꿔 합친 뒤 넘긴다(§10 "다크 토큰에 라이트 설명이 딸려 왔다")                                       |
| 값 모양 확인                  | 타입과 안 맞는 값(숫자 자리에 `"50px"`, 성분이 2개인 색)을 그대로 통과시킨다           | 스크립트의 변환기가 타입마다 모양을 보고 틀리면 멈춘다                                                                        |
| 오류 문구                     | 끊긴 별칭과 변환 실패를 개수로만 알린다("참조 1개를 찾지 못함")                        | 스크립트가 별칭 대상을 먼저 확인하고 변환기의 문구를 모아, 토큰 경로와 받은 값을 대며 멈춘다                                  |

**값을 고치는 순서**

1. `packages/ui/tokens/<축>.tokens.json`에서 값이나 설명(`$description`)을 고친다. 다크에서만 다른 색은
   `color.dark.tokens.json`에 적는다(다크 파일에는 기본 파일에 있는 토큰만 적을 수 있다).
2. 저장소 루트에서 `pnpm tokens`를 돌린다(패키지 생성 → prettier → 토큰 표).
3. 원본과 생성물(`tokens.gen.css`, `tokens.gen.ts`, 부품 레시피 `recipes/*.recipe.gen.ts`, `docs/DESIGN-TOKENS.md`)을 함께 커밋한다. 생성물만 고치거나
   원본만 고치면 CI "토큰 생성물 최신성 확인"이 실패한다.

**반경은 고정 값이 됐다(사용자 결정, 2026-11-24)**: 전에는 기준 값 하나(`--radius: 0.625rem`)에서
`calc(var(--radius) - 4px)`처럼 계산했다. DTCG 형식은 계산식을 적을 수 없어 브라우저 기본 글자 크기(16px)에서의 계산값을
단계마다 고정 값으로 옮겼다. 16px에서는 화면이 같고, 기본 글자 크기를 바꾼 브라우저에서만 `sm`·`md`·`xl`이 조금 달라진다
(§9 2026-11-25의 표). 반경 전체를 한 번에 바꾸던 `--radius` 변수는 없어졌다.

### 시간과 곡선 (2026-11-26)

트랜지션·애니메이션의 **시간**(지속 시간)과 **가속 곡선**(시간에 따라 빨라지고 느려지는 모양, CSS의 `cubic-bezier()`)도
원본에서 만든다. 값과 쓰는 곳은 [토큰 표](./DESIGN-TOKENS.md) "시간"·"가속 곡선"에, 고르는 법과 함정은 `motion-ux`
skill에 있다. 값은 전과 같아 화면은 바뀌지 않는다(§9 2026-11-26).

- **당근은** 시간을 50ms 간격 눈금 `d1`(50ms)~`d6`(300ms)과 역할(`color-transition`·`pressed-scale` → `d3`)로 둔다. 곡선은
  `linear`, `easing`(0.35, 0, 0.35, 1), `enter`(0, 0, 0.15, 1), `exit`(0.35, 0, 1, 1), `enter-expressive`·`exit-expressive`,
  `pressed-scale`로 둔다([`duration.yaml`](https://github.com/daangn/seed-design/blob/dev/packages/rootage/duration.yaml),
  [`timing-function.yaml`](https://github.com/daangn/seed-design/blob/dev/packages/rootage/timing-function.yaml), dev
  `cd7d84ca`에서 직접 읽음). **토스는** 공개 문서에 시간·곡선 토큰이 없다(2026-11-24 조사,
  [2단계 계획](./plans/2026-11-24-design-tokens-stage2.md) "당근·토스·우리"). **우리는** 당근의 이름 짓는 법(50ms 눈금 번호,
  역할, 곡선 이름)을 따르고, 값은 지금 화면에서 쓰는 것만 올렸다. **이유**: 값까지 당근에 맞추면 화면이 바뀐다.

2026-11-26 게이트 2에서 사용자가 정한 것(③~⑦, 질문과 답은 계획 결과 블록):

| 정한 것   | 내용                                                                                                 | 이유                                                                                                                                                              |
| --------- | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 클래스 꼴 | `duration-d4`, `ease-<이름>`. `transition-*`만 붙였을 때의 Tailwind 기본 시간·곡선도 토큰을 가리킨다 | 당근 꼴이다. 기본값이 토큰을 가리켜, 시간을 적지 않은 트랜지션은 고치지 않아도 토큰을 쓴다                                                                        |
| 린트      | 숫자, Tailwind 기본 이름, 대괄호·괄호 값을 막는다(`custom-tailwind/no-raw-motion`)                   | 겹침 순서(`no-raw-z-index`)·색(`no-raw-color`)과 같은 방식이다                                                                                                    |
| 눈금      | 쓰는 단계만 둔다: d3 150ms, d4 200ms, d6 300ms. 역할은 `color-transition`(→ d3)                      | 안 쓰는 단계는 정의하지 않는다(위 "색상 2층"과 같은 원칙). `color-transition`은 당근과 같은 역할이고 Tailwind 기본 시간과 같은 값이다                             |
| 600ms     | `d12`                                                                                                | 50ms 눈금의 12번째다. 당근 눈금(d6까지) 밖이라 번호를 이어 붙였다                                                                                                 |
| 곡선      | `easing`(0.4, 0, 0.2, 1), `enter`(0, 0, 0.2, 1), `sheet`(0.32, 0.72, 0, 1)                           | 값은 지금 쓰는 곡선 그대로(앞의 둘은 Tailwind 기본 곡선 값, `sheet`는 vaul 값 — `DECISIONS.md` 2026-11-03)이고 이름만 당근 꼴이다. `sheet`는 당근에 없는 이름이다 |

**Tailwind와 잇는 법**

- **테마 키**: 시간은 `--transition-duration-<이름>`, 곡선은 `--ease-<이름>`으로 낸다. Tailwind 4.3.5의 `duration-*`은
  `--transition-duration` 테마 키를 먼저 찾는다(`node_modules/tailwindcss/dist/lib.js`). 공식 문서의 테마 이름 표에 없는
  동작이라, 생성된 CSS로 확인하는 테스트(`src/test/tailwind-motion-theme.test.ts`)를 함께 뒀다.
- **기본값**: `--default-transition-duration`·`--default-transition-timing-function`을 `@theme static`에서 토큰을 가리키게
  다시 정의한다. Tailwind 기본값(150ms, (0.4, 0, 0.2, 1), `tailwindcss/theme.css`)과 값이 같다.
- **`cn()`**: tailwind-merge 3.7.1은 시간은 숫자, 곡선은 Tailwind 기본 이름만 알아 토큰 이름을 등록했다
  (`packages/ui/src/lib/tailwind/utils.ts`, 이름 목록은 생성된 `DURATION_TOKEN_NAMES`·`EASE_TOKEN_NAMES`). 등록이 빠지면
  쓰는 쪽이 넘긴 시간이 부품의 시간을 지우지 못하고 둘 다 남는다.
- **JS**: 생성된 TS가 시간을 밀리초 숫자로 내보내고(`DURATION_MS`), 닫힘을 기다리는 타이머가 그 값을 읽는다.
- 동작 줄이기 전역 블록(토큰 CSS의 `prefers-reduced-motion`)은 바꾸지 않았다.

**못 잡는 것**

- 대괄호 속성으로 `transition-duration`을 직접 적은 꼴, 인라인 `style`, `delay-*`(토큰이 없어 린트 밖이다).
- `animate-in`·`animate-out`(`tw-animate-css`)에 시간을 적지 않으면 그 라이브러리 기본값(150ms, `ease`)으로 움직인다. 이
  라이브러리는 Tailwind 기본값을 읽지 않는다.
- 클래스와 JS 타이머가 같은 토큰을 읽는지. 클래스 이름은 Tailwind가 찾을 수 있게 글자 그대로 적어야 해서 한 값에서 만들 수
  없다.
- Tailwind는 문서·주석·테스트까지 훑어, 거기 글자 그대로 적힌 클래스 이름의 규칙도 CSS에 만든다(§10 첫 항목). 고치지 않는 기록(결정
  로그, 계획, 지난 릴리즈의 CHANGELOG)에 옛 시간·곡선 클래스가 적혀 있어 그 규칙은 운영 CSS에 남는다(쓰는 곳이 없어 화면과는
  무관하다). 고칠 수 있는 문서와 주석에는 쓰지 않는 클래스 이름을 적지 않고, 린트 규칙 테스트는 이름을 조각으로 이어 만든다.

### 그림자 (2026-11-27)

부품의 그림자도 원본에서 만든다. 깊이 순서대로 네 단계 `shadow-s1`~`shadow-s4`이고, 값과 쓰는 곳은
[토큰 표](./DESIGN-TOKENS.md) "그림자"에, 고르는 법은 `design-tokens` skill에 있다. 값은 전과 같아 화면은 바뀌지 않는다
(§9 2026-11-27).

- **당근은** 그림자를 깊이 순서 번호 `s1`~`s3`으로 두고, 단계마다 층 하나와 투명도를 붙인 hex 색을 적는다. 라이트와 다크의
  값이 다르다. 색의 투명도가 라이트는 약 8·10·12%, 다크는 약 50·68·80%다
  ([`shadow.yaml`](https://github.com/daangn/seed-design/blob/dev/packages/rootage/shadow.yaml), dev `cd7d84ca`에서 직접 읽음).
  **토스는** 공개 문서에 그림자 토큰이 없다(2026-11-24 조사, [2단계 계획](./plans/2026-11-24-design-tokens-stage2.md)
  "당근·토스·우리"). **우리는** 이름 짓는 법(깊이 순서 번호)만 따르고, 값은 지금 쓰던 Tailwind 기본값 네 개를 작은 것부터
  옮겼다. 층이 둘인 단계도 그대로 두고, 다크 값은 따로 두지 않는다. **이유**: 값이나 다크 값을 당근에 맞추면 화면이 바뀐다.

2026-11-26 게이트 2에서 사용자가 정한 것(③·④·⑧, 질문과 답은 계획 결과 블록):

| 정한 것   | 내용                                                                                                                                          | 이유                                                 |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| 클래스 꼴 | `shadow-s1`~`shadow-s4`. 그림자를 없애는 `shadow-none`은 그대로 쓴다                                                                          | 당근 꼴이다                                          |
| 린트      | Tailwind 기본 이름(`2xs`~`2xl`, `inner`, 이름 없는 `shadow`)과 대괄호·괄호 값을 막는다(`custom-tailwind/no-raw-shadow`). `shadow-none`은 둔다 | 시간·곡선(`no-raw-motion`)과 같은 방식이다           |
| 옮기는 법 | 지금 쓰는 기본 이름 네 개(`xs`·`sm`·`md`·`lg`)를 순서대로 `s1`~`s4`로 옮기고 값은 그대로 둔다                                                 | 쓰는 곳 29곳(앱 27, 패키지 2)의 화면이 바뀌지 않는다 |

**Tailwind와 잇는 법**

- **테마 키**: `--shadow-<이름>`을 `@theme static`으로 낸다. Tailwind 4.3.5의 `shadow-<이름>`은 변수를 가리키지 않고 값을
  규칙에 그대로 넣어서, 일반 `@theme`이면 변수가 출력에서 빠진다. 카탈로그는 이 변수로 견본을 그린다.
- **색**: 원본에는 검정에 투명도를 붙인 숫자(`oklch(0 0 0 / 10%)`)로 적는다. 우리 팔레트에는 검정 투명도 단계가 없고, 당근도
  그림자 색을 팔레트에서 가져오지 않고 숫자로 적는다. Tailwind는 그 색을 `var(--tw-shadow-color, …)`로 감싸 그림자 색
  클래스가 덮어쓸 수 있게 한다. 생성된 CSS를 설치된 Tailwind로 컴파일해 이 꼴을 보는 테스트가
  `src/test/tailwind-shadow-theme.test.ts`다.
- **`cn()`**: tailwind-merge 3.7.1은 그림자를 크기 이름(`xs`·`sm` 꼴)으로만 알아서, 등록하지 않으면 토큰 클래스를 그림자 색으로
  분류한다. 그러면 쓰는 쪽이 넘긴 `shadow-none`이 부품의 그림자를 지우지 못하고 둘 다 남는다(이미지 보기가 대화상자의 그림자를,
  모바일 북마크 정렬 아이콘이 선택 상자 버튼의 그림자를 이렇게 지운다). 생성된 `SHADOW_TOKEN_NAMES`를 등록했다
  (`packages/ui/src/lib/tailwind/utils.ts`).
- **생성 스크립트**: 층 배열을 `0px 1px 2px 0px <색>` 꼴로 쉼표로 이어 적는다. 안쪽 그림자(`inset`)와 음수 흐림은 멈춘다.

**못 잡는 것**

- 문자열 전체가 `shadow` 한 낱말인 것. 이름 없는 그림자(Tailwind 호환 테마의 기본값으로, 옮기기 전 `sm`과 같은 값이다)는
  다른 클래스와 함께 쓰거나 변형·투명도가 붙으면 린트가 막지만, 한 낱말뿐인 문자열은 토큰 묶음 이름(`group === 'shadow'`)과
  구분하지 못해 보지 않는다. 지금 클래스로 쓰는 곳은 없다(2026-11-27 검색).
- 진행 막대(NProgress)의 대괄호 그림자. `globals.css`의 `@apply`에 있고 CSS 파일은 린트 밖이다. 인라인 `style`,
  `drop-shadow-*`·`inset-shadow-*`·`text-shadow-*`(토큰이 없어 린트 밖이다)도 같다.
- 고치지 않는 기록(지난 릴리즈의 CHANGELOG, 계획 스냅샷)에 옛 그림자 클래스가 적혀 있어 그 규칙은 운영 CSS에 남는다(§9).
  예제 앱 CSS에는 패키지 소스의 글자(`cn()` 설정 키 `shadow`, 병합 테스트 값 `shadow-none`)에서 규칙 2개가 새로 생긴다. 둘 다
  쓰는 곳이 없어 화면과는 무관하다.

### 역할 간격 (2026-11-27)

간격은 Tailwind 숫자 눈금(`--spacing`의 배수)을 그대로 쓰고, 같은 뜻으로 여러 곳에 되풀이되는 간격에만 이름을 붙인다. 지금은
칩 사이 간격 `gap-between-chips`(0.5rem, 브라우저 기본 글자 크기에서 8px) 하나다. 쓰는 곳은 칩 줄 4곳(피드 카드의 카테고리
칩 줄·태그 줄, 피드 위 필터의 카테고리 칩 줄·범위 칩 줄)과 피드 카드를 불러오는 동안 보이는 골격의 칩 자리 1곳이고, 값은
전과 같아 화면은 바뀌지 않는다(§9 2026-11-27 "역할 간격"). 골격은 게이트 2 뒤 구현 중에 찾아 2026-11-27 사용자 결정으로 함께 옮겼다.

- **당근은** 숫자 눈금 `x0_5`(2px)~`x16`(64px)(`xN` = N×4px) 위에 역할 간격 6개를 둔다. 가로는 `spacing-x.between-chips`(칩 사이,
  `x2`)·`global-gutter`(화면 좌우 여백, `x4`), 세로는 `spacing-y.component-default`(`x3`)·`nav-to-title`(`x5`)·
  `screen-bottom`(`x14`)·`between-text`(`x1_5`)다([`dimension.yaml`](https://github.com/daangn/seed-design/blob/dev/packages/rootage/dimension.yaml)
  65~88줄, dev `2e738637`에서 직접 읽음). `between-chips`의 설명은 _"Chip 사이의 수평 간격에 사용합니다."_ 다. **토스는**
  공개 문서에 간격 토큰이 없다(2026-11-24 조사, [2단계 계획](./plans/2026-11-24-design-tokens-stage2.md) "당근·토스·우리").
  **우리는** 숫자 눈금은 Tailwind 것을 그대로 쓰고(당근의 `xN`도 N×4px라 같은 눈금이다), 역할 가운데 우리 코드에서 같은 뜻으로
  되풀이되는 칩 사이 간격만 옮겼다. **이유**: 화면 좌우·아래 여백은 앱 레이아웃 한 곳(`AppLayout.tsx`)에만 있고 화면 폭마다 값이
  달라 이름을 붙여도 다시 쓰는 곳이 없다. 나머지 셋은 같은 뜻으로 되풀이되는 곳이 없다(2026-11-26 조사).

**전에는 간격 토큰을 두지 않기로 했었다(§11, 2026-09-16)**. 그때 판단은 "숫자 눈금(`--spacing`)을 잠그면 클래스 591곳이
무너지고, 고정 숫자 이스케이프도 0건이라 막을 문제가 없다"였다. 이 판단은 지금도 그대로다 — 숫자 눈금은 잠그지 않고 린트로
막지도 않는다. 바뀐 것은 "이름 붙은 간격을 하나도 두지 않는다"는 부분뿐이다. 2단계에서 당근 규격(숫자 눈금 위에 역할 간격을
두는 구조)을 따르기로 하면서([2단계 계획](./plans/2026-11-24-design-tokens-stage2.md) "뒤집힌 전제") 당근 역할 간격과 우리 코드를
대조했고, 같은 뜻으로 되풀이되는 간격이 하나 나왔다. 린트를 두지 않는 것도 그 계획에서 정했다(Phase 3 "간격은 대상이 아니다").

2026-11-26 게이트 2에서 사용자가 정한 것(⑧, 질문과 답은 계획 결과 블록):

| 정한 것 | 내용                                               | 이유                                                                                                        |
| ------- | -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| 토큰    | `between-chips` 하나. 클래스는 `gap-between-chips` | 당근 역할 6개 가운데 우리 코드에서 같은 뜻으로 되풀이되는 것이 칩 사이 4곳뿐이다                            |
| 이름    | 당근의 `spacing-x.between-chips`에서 `x`를 뺐다    | 우리 칩 줄은 줄을 바꿔 쌓여 위아래 간격도 같은 값이다. 가로 간격만 가리키는 이름이면 위아래 쓰임과 어긋난다 |

**Tailwind와 잇는 법**

- **테마 키**: `--spacing-<이름>`을 `@theme static`으로 낸다. Tailwind 문서의 간격 이름공간이고, `gap-*`은 `--gap`·`--spacing`
  테마 키를 읽는다(Tailwind 4.3.5 `node_modules/tailwindcss/dist/lib.js`). 이 키는 `p-*`·`m-*`·`w-*`·`max-w-*` 같은 다른 간격·크기
  유틸리티도 읽어서, 이름이 `xs`~`7xl` 꼴이면 지금 쓰는 크기 클래스의 값이 바뀐다. `between-chips`는 그 꼴이 아니다. 카탈로그가
  변수로 견본을 그려 `static`이다. 생성된 CSS를 설치된 Tailwind로 컴파일해 보는 테스트가 `src/test/tailwind-spacing-theme.test.ts`다.
- **값의 단위**: `rem`으로 적는다. 숫자 간격은 `calc(var(--spacing) * 2)`이고 `--spacing`이 0.25rem이라, 브라우저 기본 글자
  크기를 바꾸면 함께 커진다. 토큰도 rem이어야 어느 글자 크기에서든 옮기기 전과 같다(반경을 px로 옮겨 글자 크기를 바꾼 브라우저에서
  달라진 것과 반대 경우다, 위 "반경은 고정 값이 됐다").
- **눈금을 가리키지 않는다**: 당근의 `between-chips`는 눈금 `x2`를 가리키지만, 우리 원본에는 숫자 눈금 토큰이 없다(눈금은 Tailwind의
  `--spacing`이다). 그래서 역할 토큰은 값을 직접 적는다. Tailwind의 `--spacing`을 다시 정의하지 않는 동안은 눈금 2칸과 같은 값이고,
  다시 정의하면 이 토큰도 함께 고친다. 같은 값인지는 컴파일 테스트(`src/test/tailwind-spacing-theme.test.ts`)가 본다.
- **`cn()`**: tailwind-merge 3.7.1은 간격을 `px`와 숫자로만 알아서, 등록하지 않으면 토큰 클래스를 간격으로 보지 않는다. 그러면
  쓰는 쪽이 넘긴 숫자 간격이 부품의 토큰 간격을 지우지 못하고 둘 다 남는다. 생성된 `SPACING_TOKEN_NAMES`를 테마의 `spacing`에
  등록했다(`packages/ui/src/lib/tailwind/utils.ts`). 이 등록은 `gap` 밖의 간격 유틸리티(`p-*` 등)에도 같은 이름을 알린다.

**못 잡는 것**

- 칩 줄에 숫자 간격을 쓰는 것. 숫자 간격은 칩 줄 밖에서 계속 쓰는 클래스라 칩 줄만 가려 막을 수도 없다. 새 칩 줄은 고를 때 직접
  본다(`design-tokens` skill "역할 간격 토큰").
- 인라인 `style`의 간격, 대괄호 값. 숫자 간격과 같이 린트 밖이다.

### 색 이름 (2026-11-27)

범용 의미 색에 당근 꼴의 새 이름 32개를 더하고, shadcn/ui에서 온 옛 이름 27개는 새 이름(셋은 팔레트)을 가리키는 별칭으로
돌렸다. 이 단계에서는 쓰는 곳을 바꾸지 않아 화면은 같다(§9 2026-11-27 "색 이름"). 앱 층은 PR 7에서 새 이름으로 옮겼고(아래
"앱 층 옮기기"), 공용 UI는 5단계에서 부품 토큰을 넣으며 옮겼다([2단계 계획](./plans/2026-11-24-design-tokens-stage2.md)
Phase 4·5. 마지막 묶음은 2026-11-30 Phase 5b PR 14, 아래 "부품 토큰"). 이름·값은 [토큰 표](./DESIGN-TOKENS.md) "의미 색"에 있다.
별칭 27개는 패키지를 처음 게시하기 전인 2026-12-01에 지웠다([3a단계 계획](./plans/2026-12-01-design-system-packaging-3a.md)
PR 1). 게시한 뒤 지우면 쓰는 앱이 깨지는 변경(major)이 되기 때문이다. 옛 이름과 같은 값의 새 이름은 아래 "옛 이름 대응"에 있다.

- **당근은** 색 이름을 속성·역할·변형·상태 순으로 짓는다. [색 역할 문서](https://seed-design.io/llms/foundations/color/color-role.txt)는
  _"Property(속성), Role(역할), Variant(변형), State(상태)"_ 로 적는다. 속성은 `fg`(글자)·`bg`(배경)·`stroke`(선)이고, Tailwind 4
  테마는 `--color-<속성>-<이름>: var(--seed-color-<속성>-<이름>)` 꼴로 내보내 클래스가 유틸리티 뒤에 속성부터 붙는 꼴이 된다
  ([tailwind4-theme](https://github.com/daangn/seed-design/tree/dev/packages/tailwind4-theme)의 `index.css`·README, 2026-11-27
  직접 읽음). **토스는** 대상·역할·변형 순으로 짓는다고 2단계 계획 "당근·토스·우리" 표에 적었다(예: `fill-brand`). 그 표는 이
  항목에 원문 링크를 달지 않아 출처 미상이다. **우리는** 당근 이름을 그대로 쓴다. 새 이름 32개 가운데 31개가 당근 dev 브랜치
  [`color.yaml`](https://github.com/daangn/seed-design/blob/dev/packages/rootage/color.yaml)에 같은 이름으로 있고(2026-11-27 직접
  대조), 딤 위 글자 `fg.on-overlay`만 우리 이름이다. **이유**: 2단계에서 당근 규격을 따르기로 했고(2026-11-24), 옛 이름은
  `muted-foreground`처럼 무엇에 쓰는 색인지(글자·배경·선)가 이름에 없다.

2026-11-27 게이트 3에서 사용자가 정한 것(질문과 답은 계획 결과 블록):

| 정한 것      | 내용                                                                                                                                                                                                                                      | 이유                                                                                                                                                       |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 브랜드 색    | shadcn의 `primary`는 `brand`가 된다. 배경 `bg.brand-solid`, 글자 `fg.brand`, 선 `stroke.brand-solid`, 그 배경 위 글자 `fg.on-brand-solid`                                                                                                 | 값이 바뀌지 않고, 나중에 브랜드에 색을 넣을 때 한 곳만 고친다. `neutral`로 두면 브랜드 글자가 본문 글자(`fg.neutral`)와 값이 달라 합칠 수 없다             |
| 클래스 꼴    | (가) 당근 그대로. 유틸리티 뒤에 속성부터 붙인다. 배경 클래스는 `bg`가 두 번 나온다                                                                                                                                                        | 당근 공식 테마와 같고 Tailwind 문서에 있는 `--color-*` 이름공간만 쓴다. 대신 속성과 색 종류가 어긋난 짝을 막는 린트를 새로 쓴다                            |
| 변수 접두사  | 색의 원시 변수에 `--bui-`를 붙인다: `--bui-color-fg-neutral`, `--bui-color-palette-gray-900`. 시간·곡선·그림자·간격 변수 이름은 그대로 둔다                                                                                               | 당근의 `--seed-`와 같은 방식이고, 다른 앱에 패키지를 넣어도 변수 이름이 부딪히지 않는다                                                                    |
| 옛 이름 린트 | 층을 다 옮긴 뒤 옛 shadcn 이름을 막는다: 앱 층은 PR 7 끝(`custom-tailwind/no-legacy-color`로 걸었다), 공용 UI는 5단계 끝(2026-11-30 Phase 5b PR 14에서 같은 규칙을 걸었다). 별칭을 지운 2026-12-01부터는 스토리·테스트·예제 앱까지 막는다 | 그때는 별칭이 동작했지만, 옮긴 층에 새 코드가 옛 이름을 다시 들이지 않게 한다. 별칭을 지운 뒤로는 옛 이름 클래스가 오류 없이 CSS만 안 만들어 린트만 잡는다 |

```mermaid
flowchart LR
    P["palette.tokens.json<br/>--bui-color-palette-*"]
    C["color.tokens.json · color.dark.tokens.json<br/>fg 19 · bg 19 · stroke 7<br/>--bui-color-fg-* 등"]
    T["@theme inline<br/>새 이름 45개"]
    U["클래스<br/>앱 층(PR 7), 공용 UI 부품(Phase 5b),<br/>스토리·테스트·예제 앱(3a PR 1)"]
    L["옛 이름 린트<br/>no-legacy-color"]
    P --> C
    C --> T
    T --> U
    L -.->|"옛 이름 27개를 막음"| U
```

**Tailwind와 잇는 법**

- **테마 키**: `@theme inline`에 `--color-<속성>-<이름>: var(--bui-color-<속성>-<이름>)`을 낸다. inline이라 클래스 규칙이 테마
  변수를 거치지 않고 토큰 변수를 바로 읽는다. 생성된 CSS를 설치된 Tailwind 4.3.5로 컴파일해 의미 색마다 규칙이 토큰 변수를 읽는지
  보는 테스트가 `src/test/tailwind-color-theme.test.ts`다.
- **옛 이름**: 2026-11-27부터 2026-12-01까지 `shadcn.tokens.json`의 별칭(변수 `--background` 등, 이름은 예전 그대로)이었고, 쓰는
  곳을 모두 옮긴 뒤 원본·변수·테마 키를 지웠다. 이제 옛 이름 클래스는 오류 없이 CSS만 만들어지지 않아 화면에서 색이 조용히
  빠진다. 그래서 아래 "옛 이름 린트"가 스토리·테스트·예제 앱까지 막는다. 지워졌는지는 `src/test/tailwind-color-theme.test.ts`가
  27개마다 토큰 목록과 컴파일한 CSS에 없음을 본다.
- **안쪽 `.dark`**: CSS 변수 안의 `var()`는 그 변수를 적은 요소에서 풀린다. 다크 파일에 없는 토큰이 다크에서 바뀌는 토큰을
  가리키면, `:root`에만 적었을 때 문서 뿌리(`html`)가 아닌 안쪽 요소에 붙인 `.dark`에서 라이트 값을 내려받는다. 그래서 생성
  스크립트는 그런 토큰을 `.dark` 블록에 다시 적는다. 이 경우는 옛 이름 별칭이었고, 별칭을 지운 뒤로는 `.dark`의 줄이 모두 다크
  파일에 적힌 값이라 해당하는 토큰이 없다(2026-12-01 생성물로 확인). 규칙은 남겨 두고, 빠짐없이 다시 적는지는 위 테스트가 본다.
- **`cn()`**: 등록하지 않는다. tailwind-merge 3.7.1은 `text-`·`bg-`·`border-` 뒤에 오는, 다른 묶음에 등록되지 않은 이름을 색으로
  본다. 새 이름끼리, 옛 이름과 새 이름이 같은 속성이면 뒤에 온 쪽만 남고, 글자 색과 글자 크기 토큰은 서로 지우지 않는다. 이
  동작을 `utils.test.ts`가 고정한다.
- **짝 린트**(`custom-tailwind/semantic-color-kind`): 글자 유틸리티(`text`·`placeholder`·`decoration`·`caret`)에는 `fg`, 배경
  유틸리티(`bg`와 그라데이션 `from`·`via`·`to`)에는 `bg`, 선 유틸리티(`border`와 한쪽 면, `ring`과 그 바깥 여백·안쪽 링,
  `outline`, `divide`)에는 `stroke` 색만 붙인다. 배경 색을 글자에 쓰면 한쪽 값만 고쳐도 다른 쪽 화면이 함께 바뀐다. 일부러 다른
  종류를 쓰는 곳은 그 줄에 이유를 단 `eslint-disable-next-line`을 쓰라고 오류 문구가 알린다. 본체는
  `scripts/lib/semantic-color-kind-rule.js`, 테스트는 `src/test/scripts/semantic-color-kind-rule.test.ts`다.
- **원색 린트 고침**(`custom-tailwind/no-raw-color`): 전에는 원색 이름 앞을 낱말 경계(`\b`)로만 끊어, 새 이름 안의 마디(배경
  클래스의 두 번째 `bg`, 선 클래스의 `stroke`)부터 읽어 원색 `neutral` 클래스로 잡았다(계획 "뒤집힌 전제" 표에서 미리 찾은 것). 앞
  글자가 영숫자나 `-`가 아닐 때만 보게 고쳤다. 이 경계 때문에 하이픈으로 이어진 유틸리티(안쪽 그림자·안쪽 링·드롭 그림자·글자
  그림자)는 뒤 마디만으로 잡히지 않아, 목록에 통째로 적었다(전에는 뒤 마디로 잡혔다). 본체를 `eslint.config.js`에서
  `scripts/lib/no-raw-color-rule.js`로 옮기고, 새 이름은 통과하고 원색은 막히는지 `src/test/scripts/no-raw-color-rule.test.ts`로
  고정했다.
- **카탈로그**: `DesignTokens.stories.tsx`의 `Colors`가 의미 색을 속성별(글자·배경·선)로 먼저 그리고, 그 아래 앱 전용 색
  (도메인·차트·사이드바)을 그린다. 배경 견본은 짝 글자색(`fg.on-…`, 없으면 `fg.neutral`)으로 글자를 얹고, 선 견본은 테두리로
  그린다. 의미 색 목록은 생성된 토큰 목록에서 읽는다. 옛 이름 묶음은 별칭과 함께 지웠다.

**옛 이름 대응** (별칭을 지울 때의 값 기준. 상태색은 쓰는 유틸리티에 따라 글자·배경·선 이름으로 나눈다)

| 옛 이름                                               | 같은 값의 새 이름                                                                                             |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `background`                                          | `bg.layer-basement`                                                                                           |
| `foreground`, `card-foreground`, `popover-foreground` | `fg.neutral`                                                                                                  |
| `card` / `popover`                                    | `bg.layer-default` / `bg.layer-floating`                                                                      |
| `primary` / `primary-foreground`                      | 배경 `bg.brand-solid`, 글자 `fg.brand`, 선 `stroke.brand-solid` / `fg.on-brand-solid`                         |
| `secondary` / `muted` / `accent`                      | `bg.neutral-weak` / `bg.neutral-muted` / `bg.transparent-pressed`                                             |
| `muted-foreground`                                    | `fg.neutral-muted`                                                                                            |
| `secondary-foreground`, `accent-foreground`           | 같은 값 없음(라이트 gray-900). 쓰던 곳은 `fg.neutral`(gray-950)로 합쳤다(PR 7·게이트 5)                       |
| `destructive` / `destructive-foreground`              | 배경 `bg.critical-solid`, 글자 `fg.critical`, 선 `stroke.critical-solid` / `fg.on-critical-solid`             |
| `info` / `info-foreground`                            | 배경 `bg.informative-solid`, 글자 `fg.informative`, 선 `stroke.informative-solid` / `fg.on-informative-solid` |
| `warning` / `warning-foreground`                      | 배경 `bg.warning-solid`, 글자 `fg.warning`, 선 `stroke.warning-solid` / `fg.on-warning-solid`                 |
| `success` / `success-foreground`                      | 배경 `bg.positive-solid`, 글자 `fg.positive` / `fg.on-positive-solid`                                         |
| `scrim` / `scrim-foreground`                          | `bg.overlay` / `fg.on-overlay`                                                                                |
| `border` / `ring`                                     | `stroke.neutral-weak` / `stroke.focus-ring`                                                                   |
| `input`                                               | 채움이면 `bg.neutral-weak-alpha`(같은 값), 선이면 `stroke.neutral-weak`(다크 15% → 10%, 게이트 5)             |

클래스는 유틸리티 뒤에 이 이름의 점을 하이픈으로 바꿔 붙인다(`text-fg-neutral-muted`, `bg-bg-layer-default`).

**못 잡는 것**

- 옛 이름의 종류 어긋남. 옛 이름에는 종류가 없어 짝 린트가 보지 않는다. 앱 층에 8곳 있었다: 피드 카드의 구분선(글자 색을 배경에,
  `PostCard.tsx`), 인증 카드 4곳의 테두리(글자 색을 선에, `features/auth`), 해시로 이동한 댓글 강조 2곳(배경 색을 링에,
  `CommentList.tsx`), 알림 점의 테두리(배경 색을 링에, `Navbar.tsx`). PR 7에서 새 이름으로 옮기며 이유를 단 예외로 뒀다(아래
  "앱 층 옮기기"). 공용 UI의 같은 짝 다섯 가지는 게이트 5 ③에서 정했다(아래 "부품 토큰"의 "화면이 바뀌는 이름 정리").
- SVG의 `fill-*`·`stroke-*`, 그림자 색·`accent` 색, 대괄호·괄호 값, 인라인 `style`의 `var()`, 실행 중에 조각을 이어 만든 클래스
  이름. 짝 린트가 보지 않는다.

**앱 층 옮기기 (PR 7, 2026-11-28)**

- 앱 층(`src/shared` 밖의 app·pages·widgets·features·entities, 그 안의 테스트·스토리 포함)에서 옛 이름을 쓰던 313곳(47개 파일)과
  e2e 단언 2곳을 새 이름으로 바꿨다. 옛 이름은 자기가 가리키는 의미 색으로 옮기되, 상태색(옛 primary·destructive·info·warning·
  success)은 쓰는 유틸리티에 따라 같은 역할의 글자·배경·선 이름으로 나눴다(예: 옛 primary는 배경이면 `bg.brand-solid`, 글자면
  `fg.brand`, 테두리·링이면 `stroke.brand-solid`). 셋은 값이 같다.
- 값이 바뀐 곳은 한 군데다. 최근 검색 드롭다운에서 고른 줄의 글자(옛 accent-foreground, 3곳)를 `fg.neutral`로 합쳐 라이트에서
  gray.900 → gray.950이 됐다(다크는 같음). 그전에는 고른 줄이 고르지 않은 줄(드롭다운에서 물려받은 `fg.neutral`)보다 옅었다.
  **당근은** 눌림 배경 `bg.transparent-pressed` 위 글자색을 따로 두지 않는다(`color.yaml`의 글자색은 `fg.neutral` 계열과
  `fg.on-*-solid`뿐, 2026-11-27 직접 대조). **토스는** TDS 색 문서([모바일](https://tossmini-docs.toss.im/tds-mobile/foundation/colors/))에
  글자 역할 토큰이 없다(가져오기 에이전트가 읽은 재인용). **우리는** 앱 층만 합치고, 별칭 accent-foreground·secondary-foreground와
  그것을 쓰는 공용 UI 11곳(버튼 호버, 메뉴·셀렉트 항목, 배지)은 5단계에서 부품마다 정한다. **이유**: 당근과 같고, 별칭까지 바꾸면 이
  PR이 공용 UI 화면까지 바꾼다(2026-11-27 사용자 결정, 전후 미리보기로 확인).
- 종류가 어긋난 8곳은 값을 지키려고 옛 이름이 가리키던 종류를 그대로 쓴다(구분선·인증 카드 테두리는 `fg.neutral-muted`, 댓글 강조
  링은 `bg.transparent-pressed`, 알림 점 링은 `bg.layer-basement`). 짝 린트가 잡으므로 그 줄마다 이유를 단
  `eslint-disable-next-line custom-tailwind/semantic-color-kind`를 뒀다. 댓글 강조 링은 선이 아니라 배경을 8px 넓혀 칠하는 용도라
  배경 색과 같아야 하고, 알림 점 링은 페이지 바닥색으로 아바타와 점을 떼어 보이게 한다.
- **옛 이름 린트**(`custom-tailwind/no-legacy-color`): 색을 받는 유틸리티 뒤에 옛 이름 27개 가운데 하나가 오면 막는다. PR 7에서는
  앱 층에만 걸었고(`src/shared` 제외), 공용 UI 부품을 다 옮긴 2026-11-30 Phase 5b PR 14에서 공용 UI(`src/shared`,
  `packages/ui/src`)까지 넓혔다. 별칭을 지운 2026-12-01 3a단계 PR 1에서 스토리·테스트의 62곳(스토리 19개 파일, `utils.test.ts`,
  예제 앱 2개 파일)을 위 대응표대로 옮기고 스토리·테스트 제외를 풀어, 예제 앱(`examples/next/app`)까지 넓혔다(`eslint.config.js`
  마지막 블록). 목록은 원본을 지워 규칙 파일에 고정했고, 27개이며 토큰 목록에 없는지를 단위 테스트가 본다. 본체는
  `scripts/lib/no-legacy-color-rule.js`, 테스트는 `src/test/scripts/no-legacy-color-rule.test.ts`다. 못 보는 것: CSS의
  `@apply`(`globals.css`의 다섯 곳은 PR 7에서, 패키지 토큰 CSS의 한 줄은 PR 14에서 옮기고 다시 검색해 0곳임을 봤다), 임의 값 안의
  변수 참조(진행 표시줄 그림자의 옛 이름 변수 하나를 계획 대조 뒤에 찾아 옮겼다), 주석, 실행 중에 조각을 이어 만든 클래스 이름.
  규칙 테스트의 입력 문자열은 조각을 이어 만들어 규칙이 보지 않는다. 옮기는 동안 두 이름이 섞이는 경우를 보던 `cn()` 시험 하나는
  섞일 옛 이름이 없어져 2026-12-15(3a PR 6)에 지웠다.

### 부품 토큰 (2026-11-28)

부품 토큰은 한 부품만의 결정(변형·크기마다의 색, 높이, 여백, 글자)을 적은 토큰이다. 의미 색이 "브랜드 채움"처럼 여러 부품이 함께
쓰는 뜻이라면, 부품 토큰은 "주 버튼의 호버 배경은 브랜드 채움의 90%"처럼 그 부품 안에서만 쓰는 값이다. 지금은 Button(#705),
입력 부품 여섯(input, textarea, select, checkbox, switch, label, Phase 5b PR 10), 폼 조립 셋(FormField, CharacterCount,
RequiredMark, PR 11), 대화창·메뉴·툴팁 다섯(dialog, alert-dialog, dropdown-menu, tooltip, kbd, PR 12), 알림·상태 여덟(sonner,
badge, featured-icon, FormAlert, skeleton, spinner, EmptyState, ErrorState, PR 13), 칩·표면·틀 아홉(ActionChip, FilterChip,
DropTargetOverlay, card, avatar, divider, labeled-divider, link-thumbnail, ImageAttachmentPreviews, PR 14), 그 뒤에 더한 셋(Callout #773, popover #839, FieldMessage #854)에 있다
(`packages/ui/tokens/components/`. 값은 [토큰 표](./DESIGN-TOKENS.md) "부품 토큰"). 후속 계획
([Phase 5b](./plans/2026-11-28-design-tokens-phase5b.md))의 묶음 PR이 2026-11-30 PR 14로 끝나, 그때 공용 UI 부품 59개 가운데 32개가
레시피를 읽고 27개는 토큰 파일 없이 이유를 적었다(아래 "배치만 하는 부품").

- **당근은** 부품마다 명세 파일(`components/action-button.yaml`)에 변형·상태·부위별 값을 적고, 빌드 때 정적 CSS 클래스로
  굳힌다. 부품별 CSS 변수는 두지 않고 클래스가 의미 색 변수를 바로 읽는다(2단계 계획 "당근 근거"에 적은 자료, 굳히는 과정은 웹
  조회 에이전트로 읽음). 배치만 하는 Box·Flex·Stack에는 명세 파일이 없다. 명세 폴더 99개 목록에 없고 속성을 CSS로 바로 넘긴다
  ([rootage/components](https://github.com/daangn/seed-design/tree/dev/packages/rootage/components),
  [react/src/components](https://github.com/daangn/seed-design/tree/dev/packages/react/src/components), 2026-11-28 웹 조회
  에이전트로 읽음). **토스는** 부품이 `--button-background-color` 같은 변수 10개를 열어 두고 쓰는 쪽이 `style`로 덮어쓴다
  ([TDS Button](https://tossmini-docs.toss.im/tds-mobile/components/button/)). **우리는** 당근식으로 Tailwind 클래스로 굳힌다.
  **이유**: Button으로 두 방식을 만들어 비교했다(§9 2026-11-28 "Button 파일럿"). 당근식은 화면이 그대로였고 부품과 토큰의 연결을
  TS 타입이 막는다. 토스식은 다크 포커스 테두리 2곳이 달라졌고 CSS가 4배 넘게 늘었는데, 변수로 덮어쓰는 곳은 지금 0곳이다
  (2026-11-28 게이트 4, 사용자 결정).

```mermaid
flowchart LR
    T["components/button.tokens.json<br/>+ button.dark.tokens.json<br/>색은 의미 색을 가리킨다"]
    G["build-tokens.js<br/>속성 이름 → 유틸리티 표<br/>(STATIC_UTILITIES)"]
    R["packages/ui/src/recipes/<br/>button.recipe.gen.ts<br/>BUTTON_RECIPE: base · variant · size<br/>Tailwind 클래스 문자열"]
    B["atoms/button.tsx<br/>cva가 레시피를 읽는다<br/>배치·포커스·오류 표시만 손으로"]
    W["Tailwind<br/>의미 색 변수를 읽는 규칙"]
    T --> G --> R --> B --> W
```

- **원본 꼴**: `button.<base | variant.<변형> | size.<크기>>.<속성>`. 부위(slot)가 여럿인 부품(대화창의 덮개·본문, 메뉴의 목록·
  항목)은 당근 명세의 slots처럼 부위 단계를 하나 더 둔다: `<부품>.<부위>.<base | variant.<변형> | size.<크기>>.<속성>`. 한 부품의
  토큰은 모두 부위 아래에 있거나 모두 부위 없이 있어야 하고, 부위 아래 칸이 이 셋과 변수 칸 `vars`(2026-11-30에 더함, 아래
  "라이브러리가 읽는 변수") 밖이면 생성이 멈춘다(2026-11-28 Phase 5b, 생성기
  시험은 §9). 상태는 속성 이름 꼬리로 붙인다(`background-hover`는 호버,
  `padding-x-with-icon`은 아이콘이 든 버튼). 색은 의미 색(`color.*`)을 가리킨다. 처음에 `shadcn.*`을 가리키던 옛 이름 셋
  (`accent-foreground`, `secondary-foreground`, `input`)은 게이트 5에서 의미 색으로 옮겼다(아래 "화면이 바뀌는 이름 정리").
  생성 스크립트는 의미 색(`color.*`)만 받는다. 팔레트를 바로 가리키거나 값을 적으면 생성
  스크립트가 멈춘다(`assertComponentsUseSemantic`). 투명도는 DTCG 2025.10에 "별칭 + 투명도" 꼴이 없어
  `$extensions: { "baechan.ui": { "alpha": 0.9 } }`로 적는다. 다크에서 달라지는 값만 다크 파일에 적는다. 그러면 레시피에 다크 변형
  클래스가 따로 붙는다. 다크에서 호버해도 그대로인 값(위험 버튼 배경)도 다크 파일에 호버 값으로 적는다. 지금 화면이 그렇기 때문이다.
- **레시피로 굳히는 규칙**: 생성 스크립트가 속성 이름마다 정해 둔 Tailwind 유틸리티로 바꾼다. 별칭은 그 토큰의 클래스 이름으로,
  rem 값은 Tailwind 간격 눈금(0.25rem 단위)의 숫자로 바꾼다. 눈금에 없는 값은 임의 값이 된다. 글자 두께는 이름(500 → medium)으로,
  투명도는 수식자(/90)로 바꾼다. 표에 없는 속성이 나오면 생성이 멈추므로 새 부품에서 새 속성이 나올 때만 표에 한 줄을 더한다.
  상태 꼬리도 같다. 꼬리 표(`STATE_PREFIXES`)에 없는 꼬리는 속성 이름의 일부로 읽혀 "규칙이 없는 속성"으로 멈춘다. 그래서
  포커스·체크·열림 같은 꼬리는 그 꼬리를 처음 쓰는 부품 PR에서 표에 더한다(Phase 5b 계획 "상태 꼬리"). 입력 부품(PR 10)에서
  일곱을 더했다: 입력칸의 가상 요소인 `-placeholder`·`-selection`·`-file`, Radix 켬·끔인 `-checked`·`-unchecked`, 값을 고르지
  않은 Radix 선택인 `-no-value`, 키보드로 고른 Radix 선택 항목인 `-focus`(가상 클래스 focus. 키보드 초점만 보는 focus-visible과
  다르다). 속성도 여섯을 더했다(왼쪽·오른쪽 여백, 너비, 최소 높이, 위 테두리 두께, 아이콘 색). 줄 높이를 글자 크기의 배수(숫자)로
  적으면 1은 Tailwind의 none 줄 높이, 그 밖은 임의 값이 된다(label). 폼 조립(PR 11)에서는 속성 하나(왼쪽 바깥 여백)만 더했고
  상태 꼬리는 더하지 않았다. 오류·상한 넘김은 가상 클래스가 아니라 부품이 고르는 종류(variant)로 적었기 때문이다.
  대화창·메뉴(PR 12)에서는 꼬리 둘과 속성 넷을 더했다. 꼬리는 하위 메뉴가 열려 있는 Radix 트리거인 `-open`, 왼쪽을 비운 메뉴
  항목(Radix가 아니라 우리 메뉴 부품이 항목에 다는 표시 속성)인 `-inset`이다. 속성은 사방 여백, 최소 너비, 투명도, 그리고 바로 아래 아이콘을 자기 글자색 클래스가
  있어도 칠하는 아이콘 색(`icon-color-forced`, 위험 메뉴 항목)이다. 대화창 제목처럼 글자 크기가 글자 역할(`text.section-title`)을
  가리키면 레시피에서는 역할 클래스 하나가 되어 줄 높이와 두께도 함께 정한다.
  칩·표면·틀(PR 14)에서는 속성 하나(최대 높이)만 더했고 상태 꼬리는 더하지 않았다. 필터 칩의 켜짐·꺼짐은 가상 클래스가 아니라
  쓰는 쪽이 속성으로 고르는 값이라 종류(variant)로 적었다. 2026-12-16에 체크박스의 일부만 고른 상태인 `-indeterminate`를 더했다. 1px이 아닌 테두리 두께(끌어 놓기 덮개의 2px)는 임의 값 클래스가 되고,
  가로와 세로가 같은 크기(아바타, 아이콘)는 정사각 속성 하나로 적는다.
  글자 크기는 Tailwind 기본 크기 sm(0.875rem, 줄 높이 1.25rem)과 같은 값을 적었다. 우리 눈금 t4는 크기가 같지만 줄 높이가 달라
  (1.1875rem) 옮기면 화면이 바뀐다. 그래서 레시피에서는 크기와 줄 높이가 임의 값 클래스 두 개가 된다.
- **라이브러리가 읽는 변수**(2026-11-30, PR 13): 색을 우리 클래스가 아니라 라이브러리의 CSS가 정하는 부품(토스트)은 클래스로
  굳힐 수 없다. 그런 값은 칸 `vars`에 적는다: `<부품>.vars.<변수 이름>`. 레시피에는 클래스 문자열 대신 변수 이름과 CSS 값의
  짝(`SONNER_RECIPE.vars`)이 나오고, 부품이 그것을 라이브러리 뿌리 요소의 인라인 `style`로 넘긴다. 게이트 4의 "부품별 CSS 변수를
  두지 않는다"는 우리 클래스가 읽는 변수 이야기이고, 이 변수들은 라이브러리가 이름을 정해 이미 읽고 있는 것이다. 두 색을 섞는
  값은 `$extensions: { "baechan.ui": { "mix": { "into": "{color.…}", "ratio": 0.08 } } }`로 적는다. 토큰의 색을 그 비율만큼
  `into` 색에 섞은 불투명한 색(`color-mix`)이 된다. 투명도와 달리 뒤가 비치지 않는다. `vars` 칸에는 색 토큰만 둘 수 있고, 다크
  파일에서 다시 정하면 생성이 멈춘다. 인라인 변수에는 다크 변형을 붙일 수 없고, 가리키는 의미 색이 다크에서 바뀌므로 값이
  따라간다. `into`가 의미 색이 아니거나 없는 토큰이면 생성이 멈춘다(시험은 §9).
- **레시피 위치**: `src/generated`는 패키지 CSS가 훑지 않는다(설명 글의 클래스 이름이 쓰지 않는 규칙이 되는 것을 막으려고).
  레시피는 Tailwind가 클래스를 찾아야 해서 훑는 자리인 `src/recipes/`에 둔다. 레시피 파일에는 설명 글 없이 클래스만 든다(변수
  칸이 있는 부품은 변수 이름과 CSS 값의 목록도 든다).
  부위가 여럿이면 레시피도 부위마다 묶음이다(`<부품>_RECIPE.<부위>.base`).
- **파일 등록과 이름**: 부품 목록은 모드 파일(`tokens.resolver.json`)에 등록한 `components/<이름>.tokens.json`에서 읽는다. 폴더에
  있는데 등록하지 않은 파일(다크 파일 포함)이 있거나, 파일의 맨 위 그룹이 파일 이름 하나가 아니면 생성이 멈춘다
  (`assertComponentFiles`). 레시피 파일 이름은 부품 파일 이름과 같다. 부품 파일이 PascalCase(`FormField.tsx`)면 그룹에
  `$extensions: { "baechan.ui": { "file": "FormField" } }`로 적는다. 의존성 규칙이 파일 이름으로 짝을 짓기 때문이다.
- **연결 검사**: 레시피는 `as const`라 부품이 없는 변형·크기 이름을 읽으면 타입 오류다. 의존성 규칙 두 개가 레시피를 같은 이름의
  부품 파일만 import하게 한다(`.dependency-cruiser.cjs`의 `component-recipe-only-in-own-component`,
  `component-recipe-not-outside-components`). 대상은 공용 UI 패키지의 atoms·elements다(`src/shared/ui`는 Phase 5b에서
  더했다가, 범용 부품을 모두 패키지로 옮긴 2026-12-15에 뺐다). 생성물 최신성 확인(CI)이 레시피도 본다. 카탈로그
  스토리(`DesignTokens` → `ComponentTokens`)와 토큰 표 문서는 생성 목록 `COMPONENT_TOKEN_GROUPS`에서 부품마다 표를 만든다.
- **부품에 남는 것**: 배치(정렬, 줄바꿈 막기, 아이콘 크기 고정), 전환, 그리고 입력칸 같은 다른 부품과 함께 쓰는 오류
  테두리와 초점 선의 자리다. 둘 다 부품만의 결정이 아니라 의미 색(`stroke.critical-solid`, `stroke.focus-ring`)을 그대로 쓴다.
  초점 선을 켜는 것은 부품이 아니라 토큰 CSS다(아래 "키보드 초점 표시"). 링크
  변형의 밑줄과 `none` 변형(색을 쓰는 쪽이 정하는 자리)은 토큰이 없다. 입력 부품(PR 10)에서는 셋을 더 남겼다. ① 입력칸과 여러
  줄 입력의 글자 크기다. 모바일에서 16px로 두어 iOS가 화면을 키우지 않게 하는 입력칸 공통 규칙이라 부품 하나의 결정이 아니다
  (선택 트리거는 입력하지 않아 토큰에 넣었다). ② 둥근 모양(스위치 트랙·손잡이, 지우기 버튼)이다. 반경 토큰에 둥근 끝이 없고,
  큰 px 값을 적으면 다른 값이 된다. ③ Radix 속성(선택 항목의 꺼짐)이나 짝 요소(label의 peer·group)로 거는 흐림이다. 꺼짐
  투명도 속성은 가상 클래스 disabled에만 붙기 때문이다. 파일 고르기 버튼의 모양 초기화(테두리·바탕 없앰)도 브라우저 기본값을
  지우는 것이라 부품에 남겼다.
- **쓰는 쪽 덮어쓰기**: 지금처럼 `className`만이다(`cn(자기 클래스, className)`). 레시피 클래스도 tailwind-merge가 같은 묶음으로
  알아본다. 바꾸기 전과 후로 앱의 Button 95곳(#705, PR 10에서 Button 레시피를 고친 뒤 감싼 부품까지 102곳을 다시 비교),
  입력 부품 16곳에서 쓰는 쪽 클래스가 살아남는지 비교해 모두 같았다(§9). 폼 조립(PR 11)은 14가지를 비교해 모두 같았다(§9).
  선택 트리거의 높이는 전에는 크기 속성(data-size)을 보는 클래스 둘이었고, 지금은 레시피가 크기마다 높이 클래스 하나를 준다.
  그래서 쓰는 쪽이 높이 클래스를 넘기면 이제 그쪽이 이긴다(앱에는 넘기는 곳이 없고 북마크 정렬 트리거는 최소 높이를 넘긴다.
  Storybook의 `IconOnly` 스토리만 넘겨서 트리거가 36px → 32px가 됐다).
  선택 트리거에는 라이트 호버 배경(투명) 클래스도 새로 붙는다. 다크 호버 배경을 토큰으로 적으려면 라이트 값이 있어야 해서다.
  쓰는 쪽이 라이트 배경만 덮으면 호버 때 투명으로 돌아가므로 호버 배경도 함께 넘긴다(앱의 두 곳은 해당하지 않는다).
  outline 버튼은 다크 테두리를 따로 적지 않게 되어, 쓰는 쪽이 넘긴 테두리 색이 다크에서도 보인다(전에는 다크 테두리 클래스가
  가렸다. 테두리 색을 넘기는 한 곳은 다크 변형도 함께 넘겨 화면이 같다).
- **화면이 바뀌는 이름 정리**(2026-11-28 게이트 5, 사용자 결정, 넷 모두 추천안): 부품을 옮기기 전에, 값이 의미 색과 다르거나
  종류가 맞지 않는 옛 이름을 실제 토큰 CSS로 그린 전후 미리보기로 한 번에 정했다. 당근 쪽 근거는 menu-item·select-item·
  텍스트 입력·menu·dialog 명세다([rootage/components](https://github.com/daangn/seed-design/tree/dev/packages/rootage/components),
  2026-11-28 웹 조회 에이전트로 읽음). **토스는** 공개 문서에서 Checkbox·TextField 등에 속성만 적고 색 이름을 열지 않아 비교하지
  않았다([TDS Button](https://tossmini-docs.toss.im/tds-mobile/components/button/)만 변수를 연다).
  - ① 보조 글자 둘(`accent-foreground`, `secondary-foreground`) → `fg.neutral`. 라이트만 gray.900 → gray.950. **당근은** 메뉴·선택
    항목 글자가 호버·선택 때도 본문 글자다. **우리는** 같게 한다. **이유**: 앱 층은 PR 7에서 이미 합쳤고 다크는 값이 같다.
  - ② 입력칸 선(`input`) → `stroke.neutral-weak`. 다크만 흰색 15% → 10%(바탕 대비 1.47 → 1.25, 라이트 1.26과 같아짐). **당근은**
    텍스트 입력 명세의 테두리가 `stroke.neutral-weak`다. **우리는** 같게 한다. **이유**: 라이트는 값이 같고, 카드·구분선과 같은 선이 된다.
  - ③ 맞는 새 이름이 없던 짝 다섯. 가: 배경으로 쓴 `input` → 같은 값의 새 의미 색 `bg.neutral-weak-alpha`(화면 그대로, 이름은
    당근의 같은 이름. 당근은 두 모드 모두 반투명이고 우리는 라이트가 불투명 gray.200). 나: 링 간격에 쓴 `background` → 판 바탕
    이름 + 종류 린트 예외 줄. 다: kbd 글자의 `background` → `fg.on-brand-solid`(툴팁 바탕이 브랜드 채움. 라이트 white → gray.50,
    다크 gray.950 → gray.900. 2026-12-17에 `fg.on-neutral-solid`로 다시 바꿨다). 라: 이미지 지우기 버튼 테두리의 `scrim` → 테두리 삭제(호버 때 보이던 1px 고리가 사라짐). 마: 배경으로
    그린 구분선 → 1px 위 테두리 + `stroke.neutral-weak`(화면 그대로).
  - ④ 대화창·확인 창·시트·토스트 배경 → `bg.layer-floating`. 다크만 gray.950 → gray.900. **당근은** dialog 본문이
    `bg.layer-floating`이다. **우리는** 같게 한다. **이유**: 메뉴·선택 목록은 이미 떠 있는 층이라 떠 있는 표면이 한 색이 된다.
    정정(2026-11-30): 토스트는 이 전제가 틀렸다. 토스트 바탕은 우리 클래스가 아니라 sonner의 CSS가 칠하고 있어 "다크 gray.950 →
    gray.900"이 아니었다. 재서 다시 물어 정했다(아래 "알림·상태 묶음").
  - 반영: PR 10에서 ①(선택 항목, Button의 outline·ghost 호버와 secondary), ②(입력 부품, Button outline 다크), ③가(입력 부품,
    Button outline 다크), ③마(선택 구분선). PR 12에서 ①(메뉴의 항목, 체크·라디오 항목, 하위 메뉴를 여는 항목), ③나(대화창·
    확인 창 닫기 버튼의 링 간격), ③다(단축키 칸의 툴팁 안 글자. 그 규칙이 걸리는 곳이 없어 화면은 그대로다, §11), ③마(메뉴
    구분선), ④(대화창·확인 창과 그것으로 만드는 시트·로그인 창). PR 13에서 ①(보조 배지의 글자), ④(토스트. 위 정정대로 다시
    정한 값). PR 14에서 ③라(이미지 빼기 버튼의 테두리 삭제), ③마(구분선과 글이 든 구분선). 이것으로 게이트 5 답은 모두
    반영됐다.
    입력칸 라이트 바탕을 토큰으로 적으려고 당근의 `bg.transparent`(팔레트 `transparent`)도 더했다. 계산값은 전과 같은
    투명이지만 글자 표기가 다르다(§9).
- **배치만 하는 부품**(2026-11-28 게이트 4, 사용자 결정): 부품만의 결정이 없는 부품은 토큰 파일을 만들지 않는다. 대신 계약 표에
  "부품 토큰 없음: 배치만"과 이유를 적는다. 당근의 Box·Flex·Stack과 같다. 빈 파일을 두는 안은 모양은 고르지만 내용 없는 파일이
  생겨 기각했다. Phase 5b에서 기준을 넓혔다(2026-11-28 사용자 결정): 다른 공용 부품을 감싸 덧칠만 하는 조립 부품도 토큰 파일 없이
  색 이름만 바꾸고 이유를 적는다. 그 표가 계약 테스트의 `COMPONENT_TOKENS_OUTSIDE`(`packages/ui/src/ApiContract.test.tsx`, 앱 전용 부품은 `src/shared/ui/ApiContract.test.tsx`)이고, 부품
  파일마다 자기 레시피를 import하거나 표에 이유가 있어야 통과한다. 레시피를 읽게 된 부품이 표에 남아 있어도 실패한다. 묶음
  PR을 하는 동안 아직 옮기지 않은 부품은 "Phase 5b에서 옮긴다"로 있었고, PR 14에서 그 줄이 모두 빠져 표에는 이유만 남았다.
- **폼 조립 묶음**(2026-11-29, Phase 5b PR 11): 입력칸 둘레의 틀과 안내 글(FormField), 글자 수(CharacterCount), 필수 표시
  (RequiredMark)를 토큰으로 옮겼다. 값은 지금 화면 그대로다.
  - **당근은** field 명세 하나에 틀의 간격, 필수 표시, 안내 글, 오류 글, 글자 수를 부위로 함께 둔다. 필수 표시와 오류 글은
    `fg.critical`, 안내 글은 `fg.neutral-subtle`이고 글자 수는 상한을 넘으면 `fg.critical`이 된다
    ([field 명세](https://github.com/daangn/seed-design/blob/dev/packages/rootage/components/field.yaml), 2026-11-29 직접 읽음).
    **토스는** 안내 글과 오류를 TextField의 속성 둘(`help`, `hasError`)로 주고, 필수 표시와 글자 수는 문서에 없으며 색 변수를
    열지 않는다([TDS TextField](https://tossmini-docs.toss.im/tds-mobile/components/TextField/text-field/), 2026-11-29 웹 조회
    에이전트로 읽음). **우리는** 부품 파일이 셋이라 토큰 묶음도 셋으로 나눴다. **이유**: 레시피는 같은 이름의 부품 파일만 읽게
    의존성 규칙이 짝을 짓는다. 그리고 CharacterCount는 FormField 없이 댓글 입력칸과 북마크 폴더 이름 칸에서 따로 쓰인다(import하는
    파일 6개, `pnpm graph:focus`. 폴더 이름 칸은 2026-12-21부터 쓰지 않고, 지금은 댓글 입력칸 두 곳과 `FormTextarea`가 쓴다).
  - 당근과 다른 점 셋. ① 당근은 안내 글과 오류 글이 부위 둘이지만 우리는 한 줄에 하나만 그려서 부위 하나(message)에 종류 셋
    (default·success·error)이다. 성공 글은 당근 명세에 없다. ② 안내 글과 글자 수의 보통 색은 지금 화면대로 `fg.neutral-muted`다.
    우리 의미 색에는 `neutral-subtle`이 없다. ③ 오류와 상한 넘김은 쓰는 쪽이 고르는 값이 아니라 부품이 상태를 보고 고른다. 검증
    오류가 있으면 쓰는 쪽이 고른 종류보다 오류가 먼저다.
  - 2026-12-21에 안내 글을 FormField에서 떼어 부품 `FieldMessage`와 토큰 묶음 `field-message`로 옮겼다. 폴더 이름·댓글처럼
    FormField를 쓰지 않는 칸 여덟 곳이 같은 글을 손으로 그리고 있어서다. FormField도 이 부품을 쓰고, 토큰 묶음에는 틀의 간격만
    남았다. 크기 축을 더했다. `default`는 옮기기 전 값(14px, 줄 높이 20px)이고 `sm`은 좁은 칸용(12px, 줄 높이 16px, 보통
    굵기)이다. FormField를 쓰는 폼 스토리 8개의 계산된 스타일은 옮기기 전후가 같았다(Playwright로 직접 비교).
  - 토큰 파일 없이 이유를 적은 부품은 여덟이다(계약 테스트의 이유 표. 2026-12-23에 Textarea·FormField·CharacterCount를 감싸 배치만 하는
    FormTextarea가, 2026-12-28에 FormRadioGroup이 늘었다). FormInput·FormInputPassword는 입력칸과 FormField를 감싸고
    오류일 때 테두리 색만 덧칠한다. PasswordInput은 보기 버튼의 자리·둥근 모양·글자색을, SearchInput은 검색칸의 배경·테두리
    없앰·초점 색과 아이콘 자리를 덧칠한다(단축키 표시는 2026-12-16에 없앴고, 테두리를 남기고 배경만 채우는 모양 `outline`을
    2026-12-19에 더했다). FormCheckbox는 Checkbox와 Label을 감싸고 안내·오류
    글의 글자와 색을 직접 적는다. FormCheckboxGroup은 칸 배치와 선택지 라벨의 글자(크기·두께·줄 높이), 꺼짐 흐림을 적는다. 계획은
    FormCheckbox를 "감싸 덧칠만", FormCheckboxGroup을 "배치만"으로 분류했는데 읽어 보니 둘 다 글자를 직접 적는다. 둘 다 다른
    공용 부품을 감싸는 조립 부품이라 위 Phase 5b 기준대로 토큰 파일 없이 이유 표에 뒀고, 직접 적는 글자를 한 곳으로 모을지는
    §11에 남겼다. FormRadioGroup은 이 기준의 예외다. 감쌀 공용 라디오가 없어 네이티브 라디오를 직접 그리고, 라디오의 크기·고른
    색과 항목의 여백·호버 바탕을 스스로 정한다. 라디오를 그리는 부품은 아직 이것 하나이고, 만들 때의 계획에서 이유 표에
    두기로 했다.
  - **당근은** 검색 입력과 체크박스 묶음에도 명세를 둔다. 검색 입력은 텍스트 입력을 감싸지 않고 자체 높이·모서리·배경을 적고,
    체크박스 묶음은 세로 간격 하나를 적는다
    ([검색 입력 명세](https://github.com/daangn/seed-design/blob/dev/packages/rootage/components/search-input.yaml),
    [체크박스 묶음 명세](https://github.com/daangn/seed-design/blob/dev/packages/rootage/components/checkbox-group.yaml),
    2026-11-29 직접 읽음). **토스는** SearchField 문서를 TextField와 따로 두고 속성 셋만 적는다
    ([TDS SearchField](https://tossmini-docs.toss.im/tds-mobile/components/search-field/), 2026-11-29 웹 조회 에이전트로 읽음).
    **우리는** 둘 다 토큰 파일을 만들지 않았다. **이유**: 우리 SearchInput은 Input을 감싸서 높이·모서리·글자가 Input 토큰에 이미
    있고, 따로 적으면 같은 결정이 두 곳에 생긴다(위 "배치만 하는 부품"의 Phase 5b 기준).
- **대화창·메뉴·툴팁 묶음**(2026-11-29, Phase 5b PR 12): 대화창(dialog), 확인 창(alert-dialog), 메뉴(dropdown-menu), 툴팁
  (tooltip), 단축키 칸(kbd)을 토큰으로 옮겼다. 보이는 화면이 바뀌는 것은 넷이다. 게이트 5 답 가운데 이 묶음 몫 셋(①의 메뉴
  항목 글자, ③나의 닫기 버튼 링 간격, ④의 대화창·확인 창·시트 바탕)과 툴팁이 커지는 기준점이다. ③마의 메뉴 구분선은 계산값만
  바뀌고(배경 칠 → 1px 위 테두리) 보이는 모양은 그대로다(실측은 §9).
  - **당근은** 대화창 명세에서 덮개를 `bg.overlay`, 본체를 `bg.layer-floating`, 제목을 `fg.neutral`, 설명을 `fg.neutral-muted`로
    둔다. 확인 창은 명세가 따로이고 설명이 `fg.neutral`이다. 메뉴 명세는 목록이 `bg.layer-floating`과 그림자 s3, 묶음 이름이
    `fg.neutral-subtle`, 구분선이 `stroke.neutral-muted` 1px이고, 메뉴 항목 명세는 눌린 바탕이 `bg.transparent-pressed`, 꺼진
    글자·아이콘이 `fg.disabled`다. 툴팁과 단축키 칸은 명세 목록에 없고, 가까운 말풍선(help-bubble) 명세는 바탕이
    `bg.neutral-solid`다([dialog](https://github.com/daangn/seed-design/blob/dev/packages/rootage/components/dialog.yaml),
    [alert-dialog](https://github.com/daangn/seed-design/blob/dev/packages/rootage/components/alert-dialog.yaml),
    [menu](https://github.com/daangn/seed-design/blob/dev/packages/rootage/components/menu.yaml),
    [menu-item](https://github.com/daangn/seed-design/blob/dev/packages/rootage/components/menu-item.yaml),
    [help-bubble](https://github.com/daangn/seed-design/blob/dev/packages/rootage/components/help-bubble.yaml), 2026-11-29 직접
    읽음). **토스는** 확인 창·메뉴·툴팁·바텀시트 문서에 속성만 적고 색 변수와 움직임 시간을 열지 않는다
    ([AlertDialog](https://tossmini-docs.toss.im/tds-mobile/components/Dialog/alert-dialog/),
    [Menu](https://tossmini-docs.toss.im/tds-mobile/components/menu/),
    [Tooltip](https://tossmini-docs.toss.im/tds-mobile/components/tooltip/),
    [BottomSheet](https://tossmini-docs.toss.im/tds-mobile/components/bottom-sheet/), 2026-11-29 웹 조회 에이전트로 읽음).
    **우리는** 부위를 당근처럼 나눴다. 대화창·확인 창은 덮개(overlay)·본체(content)·닫기 버튼(close)·제목(title)·설명
    (description), 메뉴는 목록(content)·항목(item)·체크·라디오 항목(indicator-item)·하위 메뉴를 여는 항목(sub-trigger)·묶음 이름
    (label)·구분선(separator)·단축키 글자(shortcut)다. 툴팁과 단축키 칸은 부위가 하나다. **이유**: 한 파일에 부위가 여럿이고
    부위마다 값이 달라, 부위 없이 적으면 이름 꼬리로 부위를 구분해야 한다.
  - 당근과 다른 점 여섯. ① 대화창과 확인 창은 값이 같지만 토큰 묶음이 둘이다. 레시피는 같은 이름의 부품 파일만 읽게 의존성
    규칙이 짝을 짓고, 당근도 명세가 따로다. ② 창 본체에 1px 테두리가 있다(당근은 없다). 테두리 색은 토큰에 적지 않아 토큰
    CSS의 기본 테두리색이 된다. 메뉴 목록은 선택 목록(PR 10)처럼 테두리 색(`stroke.neutral-weak`)을 토큰에 적어 색 클래스가
    새로 붙는다(값이 기본 테두리색과 같아 계산값은 그대로다). 두 부품이 적는 방식이 다른 채로 뒀다. ③ 확인 창 설명의 부품 기본값은 `fg.neutral-muted`이고, 앱의 확인 창(GlobalAlertDialogs)이
    쓰는 쪽에서 본문 글자로 덮어쓴다(결과는 당근의 확인 창과 같다). ④ 우리 의미 색에 `neutral-subtle`과
    `stroke.neutral-muted`가 없어 묶음 이름은 색을 적지 않고(본문 글자) 구분선은 `stroke.neutral-weak`다. ⑤ 위험 항목이
    초점을 받았을 때의 바탕(위험 채움의 10%, 다크 20%)은 당근 명세에 없는 우리 값이다. ⑥ 툴팁 바탕은 브랜드 채움
    `bg.brand-solid`다. 우리 의미 색에 `bg.neutral-solid`가 없고 브랜드 색이 무채색이다(2026-12-17에 `bg.neutral-solid`를 더해
    바꿨다. 아래 "다른 프로젝트에서 써 보고 고친 셋").
  - 부품에 남긴 것: 자리와 폭, 겹침 순서, 나타나고 사라지는 움직임과 시간(이 PR에서 바꾸지 않았다), 메뉴 목록의 최소 폭,
    메뉴·단축키 칸의 아이콘 크기 고정, Radix 속성으로 거는 꺼짐 흐림, 화면 폭으로 갈리는 값 둘(대화창의 모서리 반경, 툴팁의
    글자 크기)이다. 툴팁 글자는 좁은 화면 0.75rem, 넓은 화면 1rem이라 토큰에 크기와 줄 높이를 적으면 줄 높이 임의 값이 넓은
    화면의 줄 높이까지 덮는다. 닫기 버튼의 키보드 초점 링도 부품의 상수로 남겼다가(게이트 5 ③나) 2026-12-31에
    없앴다. 초점 선은 토큰 CSS가 켜고, 부품에는 초점을 받으면 흐림(70%)을 푸는 클래스만 남았다(아래 "키보드 초점 표시").
  - 쓰는 쪽 덮어쓰기에서 달라진 것은 메뉴의 위험 항목 하나다. 전에는 위험 모양이 종류 속성을 보는 선택자로 모든 항목에 늘 붙어
    있어, 쓰는 쪽이 넘긴 글자색이 선택자 무게에서 졌다. 지금은 레시피가 종류마다 클래스를 주므로 쓰는 쪽이 글자색을 넘기면
    그쪽이 이긴다. 앱에는 위험 종류를 쓰는 곳이 없다. 위험 메뉴 항목 4곳(게시글·댓글 삭제, 폴더 삭제 둘)은 보통 종류에 위험
    글자색 클래스를 넘기고, 그 결과는 전후가 같다(§9).
  - 툴팁의 변수 문법을 대괄호에서 괄호로 고쳤다(2단계 계획 "남은 것"). 전에는 Tailwind 4가 대괄호 안 변수 이름을 `var()` 없이
    그대로 내보내 선언이 무효였고, 툴팁은 가운데를 기준으로 커졌다. 지금은 메뉴·선택 목록처럼 Radix가 계산한 기준점(트리거 쪽
    가장자리)에서 커진다.
  - 토큰 파일 없이 이유를 적은 부품은 일곱이다(계약 테스트의 이유 표). SheetDialogContent는 대화창의 덮개와 본체를 조립해
    모바일 딤 농도·자리·움직임을 덧칠하고, GlobalAlertDialogs는 확인 창과 버튼을 조립해 설명 글을 본문 글자색으로 덧칠한다.
    KebabMenu와 TooltipWrapper는 색이 없다. KebabMenu는 트리거를 숨겼다 보이는 투명도와 아이콘 크기를, TooltipWrapper는
    트리거를 감싼 칸의 배치와 꺼짐 커서를 적는다. RouteAlertDialogs와 GlobalImageViewer는 앱 전용이고 클래스가 없다.
    ImageViewer는 계획이 "감싸 덧칠만"으로 분류했는데, 읽어 보니 이미지의 크기 상한과 모서리 둥글기, 이전·다음·닫기 버튼과
    장수 표시의 모양(둥근 모양, 딤 색과 호버 때의 진한 딤, 딤 위 글자색, 여백, 글자 크기, 꺼진 버튼 숨김)을 스스로 정한다. 대화창을 감싸는 조립 부품이라 위 Phase 5b 기준대로 이유 표에 뒀고, 그 모양을 부품
    토큰이나 Button 변형으로 옮길지는 §11에 남겼다.
- **알림·상태 묶음**(2026-11-30, Phase 5b PR 13): 토스트(sonner), 배지(badge), 아이콘 원(featured-icon), 폼 알림(FormAlert),
  스켈레톤(skeleton), 스피너(spinner), 빈 화면(EmptyState), 오류 화면(ErrorState)을 토큰으로 옮겼다. 보이는 화면이 바뀌는 것은
  셋이다. ① 보조 배지의 글자(게이트 5 ①. 라이트만 gray.900 → gray.950). ② 종류 토스트(성공·오류·경고·안내)의 다크 바탕과
  테두리가 밝아진다. ③ 기본·로딩 토스트와 토스트 안 버튼의 색이 sonner 기본값에서 우리 의미 색으로 바뀐다. ②·③은 아래
  정정대로 2026-11-30에 다시 정한 값이다(실측은 §9).
  - **토스트 전제 정정**: 게이트 5 ④는 토스트 바탕을 "바닥 배경(다크 gray.950)"이라 보고 정했는데, 클래스 이름만 읽은 것이었다.
    sonner 2.0.8은 CSS를 층(`@layer`) 밖 `<style>`로 넣어, Tailwind 유틸리티 층 안에 있는 우리 클래스는 같은 속성에서 진다.
    토스트의 색 클래스 10개(토스트의 바탕·글자·테두리 3, 설명 글 1, 버튼 둘의 바탕·글자 4, 닫기 버튼의 글자와 호버 글자 2)가
    그래서 걸리지 않았다. 실제로는 기본·로딩
    토스트가 sonner 기본값(다크 바탕 순검정)이었고, 종류 토스트는 인라인 변수로 바닥 배경에 섞은 색이었다. 실제 토스트에 후보
    값을 넣은 화면을 라이트·다크로 나란히 보이고 다시 물어 셋을 정했다(2026-11-30 사용자 결정, 셋 모두 추천안,
    [`DECISIONS.md`](./DECISIONS.md) 2026-11-30 "토스트 바탕"). 가: 종류 토스트는 떠 있는 층에 섞는다. 나: 기본·로딩 토스트와
    토스트 안 버튼도 우리 의미 색(떠 있는 층 바탕, 옅은 선, 본문 글자)으로 칠한다. 다: 걸리지 않는 색 클래스는 지운다.
  - **당근은** 스낵바 명세에서 종류와 상관없이 반전 바탕 `bg.neutral-solid` 하나에 글자 `fg.on-neutral-solid`를 쓰고, 종류
    (positive, critical)는 앞 아이콘 색만 바꾼다
    ([snackbar](https://github.com/daangn/seed-design/blob/dev/packages/rootage/components/snackbar.yaml), 2026-11-30 직접 읽음).
    **토스는** Toast 문서에 속성만 적고 색 변수를 열지 않는다([TDS Toast](https://tossmini-docs.toss.im/tds-mobile/components/toast/),
    2026-11-30 웹 조회 에이전트로 읽음). shadcn/ui의 sonner 부품은 기본 토스트 변수 셋을 떠 있는 판 색(popover)·그 글자·테두리에
    잇고 색 클래스를 두지 않는다
    ([sonner.tsx](https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/new-york-v4/ui/sonner.tsx), 2026-11-30 웹 조회
    에이전트로 읽음). **우리는** 종류별로 옅게 물들인 바탕을 유지하고(2026-11-18 결정) 그 바탕을 떠 있는 층에서 만든다. 기본
    토스트는 shadcn/ui와 같은 꼴이다. **이유**: 토스트는 대화창·메뉴와 같은 높이에 뜨는 판이라 같은 층 색이어야 하고, 반전
    바탕으로 가면 종류별 색을 정한 2026-11-18 결정을 뒤집게 된다.
  - 토스트의 값은 클래스가 아니라 변수 목록으로 나간다(위 "라이브러리가 읽는 변수"). 종류 토스트의 테두리도 선 이름이 아니라
    채움 색(`bg.<뜻>-solid`)을 재료로 섞는다. 성공 뜻에는 선 이름이 없어 네 종류를 같은 꼴로 맞췄다. 글자 재료는 그 뜻의 글자색
    (`fg.<뜻>`)이고 값은 전과 같다. 설명 글은 sonner 규칙대로 토스트의 글자색을 물려받아(설치본 `sonner` 2.0.8
    `dist/styles.css:133-135`) 위 변수를 따라간다. 닫기 버튼의 호버 색, 그림자, 간격은 sonner 기본값 그대로다(§11).
  - **당근은** 배지 명세에서 모양(weak, solid, outline)과 뜻(neutral, brand 등 여섯)을 따로 고른다. 브랜드 채움은
    `bg.brand-solid` 위 `fg.on-brand-solid`, 위험 채움은 `bg.critical-solid` 위 `fg.on-critical-solid`, 중립 옅은 채움은
    `bg.neutral-weak` 위 `fg.neutral-muted`다. 스켈레톤 명세는 칸 색이 팔레트 gray-200이고 빛이 지나가는 움직임을 따로 둔다.
    스피너에 가까운 원형 진행 표시 명세는 크기 둘(24, 40)과 색 톤 셋을 둔다. 폼 알림에 가까운 callout 명세는 위험 톤의 바탕이
    `bg.critical-weak`, 글자·아이콘이 `fg.critical-contrast`다. 아이콘 원·빈 화면·오류 화면에 해당하는 명세는 목록(파일 106개)에 없다
    ([badge](https://github.com/daangn/seed-design/blob/dev/packages/rootage/components/badge.yaml),
    [skeleton](https://github.com/daangn/seed-design/blob/dev/packages/rootage/components/skeleton.yaml),
    [progress-circle](https://github.com/daangn/seed-design/blob/dev/packages/rootage/components/progress-circle.yaml),
    [callout](https://github.com/daangn/seed-design/blob/dev/packages/rootage/components/callout.yaml),
    [목록](https://github.com/daangn/seed-design/tree/dev/packages/rootage/components), 2026-11-30 직접 읽음). **토스는** Badge·
    Skeleton·Loader·Result 문서에 속성만 적고 색 변수를 열지 않는다
    ([Badge](https://tossmini-docs.toss.im/tds-mobile/components/badge/),
    [Skeleton](https://tossmini-docs.toss.im/tds-mobile/components/skeleton/),
    [Loader](https://tossmini-docs.toss.im/tds-mobile/components/loader/),
    [Result](https://tossmini-docs.toss.im/tds-mobile/components/result/), 2026-11-30 웹 조회 에이전트로 읽음). **우리는** 지금 화면의
    값을 그대로 옮겼다. 배지는 종류 축 하나(default, secondary, destructive, outline)이고 보조 배지의 글자만 본문 글자로 바뀐다.
    스켈레톤은 옅은 영역 색과 모서리 하나, 스피너는 기본 크기 하나다. **이유**: 이 PR은 값을 옮기는 PR이고, 모양·뜻 두 축이나
    새 의미 색(옅은 상태 바탕)을 들이는 것은 화면과 공개 속성이 바뀌는 다른 결정이다(2026-12-17에 배지에 들였다. 아래 "다른
    프로젝트에서 써 보고 고친 셋").
  - 당근과 다른 점 넷. ① 이때 우리 의미 색에 옅은 상태 바탕(`critical-weak` 같은 이름)이 없어 아이콘 원과 폼 알림은 채움 색에
    투명도를 붙인다(아이콘 원 10%, 경고만 15%. 폼 알림 바탕 8%). 이름은 2026-12-17에 생겼지만 두 부품은 옮기지 않았다. 폼 알림의 테두리는 채움 색이 아니라 선 이름
    `stroke.critical-solid`에 35%를 붙인다. ② 폼 알림의 글자는 위험 색이 아니라 본문 글자다.
    옅은 빨간 바탕 위 빨간 글자는 대비가 4.5:1에 못 미쳤다([`DECISIONS.md`](./DECISIONS.md) 2026-10-03). ③ 스피너는 색을 정하지
    않아 놓인 자리의 글자색을 따른다. ④ 오류 화면의 위아래 여백(3rem)이 빈 화면(2rem)보다 넓은 것은 지금 화면 그대로다.
  - 부품에 남긴 것: 배치(가로 배치, 가운데 정렬, 줄바꿈 막기), 움직임(깜빡임, 돌기), 둥근 모양(배지의 알약, 아이콘 원. 반경
    토큰에 둥근 끝이 없다), 채운 배지의 투명 테두리(투명 선 토큰이 없다), 바로 아래 아이콘의 크기, 다른 부품과 함께 쓰는
    오류 테두리다(키보드 초점 선은 2026-12-31부터 토큰 CSS의 기본 규칙이 켠다). 테두리만 있는 배지의 테두리 색은 토큰에 적지 않아 토큰 CSS의 기본 테두리색이 된다. 토스트는 글꼴 상속,
    제목의 줄바꿈, 닫기 버튼의 자리를 부품 파일에 남겼다.
  - 걸리지 않아 지운 클래스는 열다섯이다(2026-11-30 사용자 결정 다). 토스트의 색 클래스 10개와 배지의 링크 호버 클래스 5개다.
    배지는 늘 `div`로 그려 링크일 때만 걸리는 선택자가 맞을 일이 없었다. 토스트에는 색이 아닌 걸리지 않는 클래스(그림자, 간격,
    닫기 버튼의 바탕·테두리 없앰)가 남아 있고 결정 범위(색) 밖이라 그대로 뒀다(§11).
  - 쓰는 쪽 덮어쓰기는 앱의 사용처에서 뽑은 57가지를 비교해 모두 같았다(§9). 배지의 글자 크기는 묶음 클래스 하나에서 크기와 줄
    높이 임의 값 둘로 풀렸는데, 쓰는 쪽이 글자 크기를 넘기면(게시글 카드의 자동 태그, 댓글의 작성자 표시) tailwind-merge가 둘을
    함께 지워 결과가 같다.
  - 토큰 파일 없이 이유를 적은 부품은 셋이다(계약 테스트의 이유 표). LoadMoreError는 Button을 감싸고 안내 글의 글자 크기와
    글자색을 직접 적는다(색 이름만 새 이름으로 바꿨다). CenteredSpinner는 Spinner를 감싸 부모를 채우는 칸의 가운데에 두고
    스피너 크기를 덧씌우며 회전을 다시 적는다. DelayedFallback은 자식을 지연 뒤에 나타나게 감싸기만 한다. 둘 다 색이 없다.
- **칩·표면·틀 묶음**(2026-11-30, Phase 5b PR 14): 누르는 칩(ActionChip), 필터 칩(FilterChip), 끌어 놓기 덮개(DropTargetOverlay),
  카드(card), 아바타(avatar), 구분선(divider), 글이 든 구분선(labeled-divider), 링크 썸네일(link-thumbnail), 첨부 이미지
  미리보기(ImageAttachmentPreviews)를 토큰으로 옮겼다. 보이는 화면이 바뀌는 것은 하나다. 게이트 5 ③라대로 첨부 이미지의 빼기
  버튼에서 테두리를 지워, 호버 때 옅어진 바탕 둘레에 보이던 1px 고리가 사라진다. ③마의 구분선 둘은 계산값만 바뀌고(배경 칠 →
  1px 위 테두리) 보이는 모양은 그대로다(실측은 §9). 이 묶음으로 공용 UI 부품을 모두 옮겨 옛 이름 린트를 공용 UI까지 넓혔다(위
  "색 이름"의 "옛 이름 린트").
  - **당근은** 칩 명세에서 채운 칩의 바탕을 `bg.neutral-weak-alpha`, 글자를 `fg.neutral`로 두고 고른 칩은 `bg.neutral-solid` 위
    `fg.on-neutral-solid`로 바꾼다. 누르는 칩 명세는 폐기 예정으로 표시돼 있고 채운 칩 버튼을 쓰라고 적는다. 아바타 명세는
    크기 정의 열 가지(20~108px. 고르는 값 목록에는 80·96을 뺀 여덟 가지만 있다)와 1px 둘레 선 `stroke.neutral-subtle`을 두고
    대체 칸 부위는 없다. 구분선 명세는 두께 1px만 적는다.
    첨부 끌어 놓기 칸 명세는 평소 상태에 1px 선(팔레트 회색)을 두고 끌어 올린 동안 선 색을 `stroke.neutral-solid`로 바꾼다(점선
    모양은 주석에 나중에 넣을 수 있다고만 적혀 있다). 첨부 항목 명세는 그림 항목을 80px 정사각형에 1px
    `stroke.neutral-subtle` 테두리로, 그 빼기 버튼 명세는 20px 원에 `bg.layer-default` 바탕과 1px `stroke.neutral-weak` 테두리,
    10px `fg.neutral` 아이콘으로 둔다. 내용 자리 명세는 자리와 안 그림을 팔레트 회색 둘로 칠하고, 그림 틀 명세는 테두리를 켜면
    1px `stroke.neutral-subtle`이다. 카드와 글이 든 구분선에 해당하는 명세는 목록(파일 106개)에 없다
    ([chip](https://github.com/daangn/seed-design/blob/dev/packages/rootage/components/chip.yaml),
    [action-chip](https://github.com/daangn/seed-design/blob/dev/packages/rootage/components/action-chip.yaml),
    [avatar](https://github.com/daangn/seed-design/blob/dev/packages/rootage/components/avatar.yaml),
    [divider](https://github.com/daangn/seed-design/blob/dev/packages/rootage/components/divider.yaml),
    [attachment-input-dropzone](https://github.com/daangn/seed-design/blob/dev/packages/rootage/components/attachment-input-dropzone.yaml),
    [attachment-input-item](https://github.com/daangn/seed-design/blob/dev/packages/rootage/components/attachment-input-item.yaml),
    [attachment-input-item-remove-button](https://github.com/daangn/seed-design/blob/dev/packages/rootage/components/attachment-input-item-remove-button.yaml),
    [content-placeholder](https://github.com/daangn/seed-design/blob/dev/packages/rootage/components/content-placeholder.yaml),
    [image-frame](https://github.com/daangn/seed-design/blob/dev/packages/rootage/components/image-frame.yaml),
    [목록](https://github.com/daangn/seed-design/tree/dev/packages/rootage/components), 2026-11-30 직접 읽음). **토스는** 구분선
    (Border) 문서에 종류와 높이 속성만, 그림 틀(Asset) 문서에 바탕색 속성만, 아이콘 버튼 문서에 속성만 적고 색 변수를 열지
    않는다. 칩·아바타·카드·첨부에 해당하는 문서는 찾지 못했다
    ([Border](https://tossmini-docs.toss.im/tds-mobile/components/border/),
    [Asset 프레임](https://tossmini-docs.toss.im/tds-mobile/components/Asset/frame/),
    [IconButton](https://tossmini-docs.toss.im/tds-mobile/components/icon-button/), 2026-11-30 웹 조회 에이전트로 읽음). **우리는**
    지금 화면의 값을 그대로 옮겼다. 부위는 카드가 여섯(뿌리, 머리, 제목, 설명, 본문, 바닥), 첨부 미리보기가 다섯(목록, 틀, 그림,
    빼기 버튼, 빼기 아이콘), 끌어 놓기 덮개가 셋(덮개, 아이콘, 안내 글), 아바타(뿌리, 대체 칸)·글이 든 구분선(뿌리, 선)·링크
    썸네일(자리, 안내 아이콘)이 둘이고, 칩 둘과 구분선은 부위가 하나다. **이유**: 이 PR은 값을 옮기는 PR이고, 칩 색이나 아바타
    크기 단계를 당근에 맞추는 것은 화면과 공개 속성이 바뀌는 다른 결정이다.
  - 당근과 다른 점 다섯. ① 칩의 색이다. 누르는 칩은 브랜드 채움(`bg.brand-solid` 위 `fg.on-brand-solid`)이 기본이고 쓰는 쪽이
    칩 색을 덧씌운다(게시글 카드의 카테고리 색). 필터 칩은 꺼졌을 때 `bg.neutral-muted` 위 `fg.neutral-muted`이고, 켜졌을 때의
    색은 필터마다 달라 쓰는 쪽이 넘기며 부품은 그림자만 더한다. 그래서 필터 칩의 켜짐·꺼짐은 상태 꼬리가 아니라 종류 칸에
    적었다. ② 아바타는 기본 크기가 하나(2rem)이고 둘레 선이 없다. 다른 크기는 쓰는 쪽이 덧씌운다. ③ 끌어 놓기 덮개는 끌어 올린
    동안에만 그리고, 2px 점선 `stroke.brand-solid`에 브랜드 채움 10%를 깔고 아이콘과 글을 `fg.brand`로 칠한다. ④ 첨부
    미리보기는 그림을 정사각형으로 자르지 않고 높이만 묶는다(최대 8rem). 빼기 버튼은 판 색이 아니라 딤 색(`bg.overlay` 위
    `fg.on-overlay`)이고 테두리가 없다. ⑤ 링크 썸네일의 자리와 안내 아이콘은 팔레트가 아니라 의미 색(`bg.neutral-muted`,
    `fg.neutral-muted`)이다. 카드와 글이 든 구분선은 견줄 명세가 없다.
  - 부품에 남긴 것: 배치(세로·가로 쌓기, 가운데 정렬, 카드 머리의 격자, 줄바꿈), 자리와 겹침 순서(덮개, 빼기 버튼, 카드의 동작
    칸), 둥근 끝(칩, 아바타, 빼기 버튼. 반경 토큰에 둥근 끝이 없다), 칩의 투명 테두리 색(투명 선 토큰이 없다), 덮개의 점선
    모양과 포인터 통과, 전환과 누르거나 호버할 때 크기가 바뀌는 움직임(필터 칩, 빼기 버튼), 필터 칩의 높이를 내용에 맞추는
    덧칠, 누르는 칩의 호버 밑줄·줄바꿈과 글자 선택 막기와 누르는 영역을 넓히는 바깥 버튼의 덧칠, 줄어듦 막기(칩, 아바타, 구분선),
    그림의 비율·맞춤과 넘침 자르기(썸네일, 아바타, 첨부 그림), 구분선의 높이 1px 자리와 폭이다. 카드 머리와
    바닥에는 쓰는 쪽이 구분선 클래스를 붙였을 때만 걸리는 여백도 남겼다. 카드 테두리의 색은 토큰에 적지 않아 토큰 CSS의 기본
    테두리색이 된다(대화창 본체와 같은 방식).
  - 아이콘 크기를 가로·세로 값 둘에서 정사각 값 하나로 적은 곳이 넷이다(썸네일의 안내 아이콘, 덮개의 아이콘, 빼기 버튼, 빼기
    아이콘). 계산값은 같다. 다만 Button, 메뉴·선택 목록의 항목, 단축키 칸은 "크기 클래스가 없는 안쪽 아이콘"에만 기본 아이콘
    크기를 거는 선택자를 쓰므로, 그 안에 놓이는 아이콘이면 정사각 클래스로 바꾸는 순간 그 선택자가 걸리지 않게 된다. 넷은 그런
    부품 안에 놓이지 않는다(썸네일 사용처 4곳과 덮개 사용처 2곳은 링크나 일반 칸 안이고, 빼기 버튼은 Button 부품이 아닌 일반
    버튼이다).
  - 쓰는 쪽 덮어쓰기는 앱의 사용처에서 뽑은 68가지를 비교해 모두 같았다(§9). 카드 제목의 줄 높이(글자 크기의 1배)와 설명의 글자
    크기·줄 높이 임의 값 둘은, 쓰는 쪽이 글자 크기를 넘기면(게시글 등록·수정 화면의 카드 제목) tailwind-merge가 줄 높이까지 함께
    지워 전과 결과가 같다.
  - 토큰 파일 없이 이유를 적은 부품은 열하나다(계약 테스트의 이유 표). EditButton·BackToTopButton·ImageAttachmentButton은
    Button을 감싸 덧칠한다(색 이름만 새 이름으로 바꿨다. Button 종류로 올릴지는 §11). EditButton은 크기·줄어듦 막기·글자색과
    아이콘 크기를, BackToTopButton은 칸의 고정 자리·겹침 순서·나타나고 사라지는 움직임과 버튼의 둥근 모양·크기·그림자·바탕과 호버
    바탕·전환·누를 때 줄어듦·아이콘 크기를, ImageAttachmentButton은 높이·간격·좌우 여백·글자 크기·글자색과 호버 글자색·아이콘
    크기를 적는다. AuthLayout과 ErrorLayout은 페이지 틀이고 판 바탕을(ErrorLayout은 제목·설명의 글자색도) 의미 색으로 칠한다.
    MarkdownContent는 앱 전용이고 본문·링크·이미지와 그 자리·코드 칸·제목의 모양을 직접 적는다(색은 링크 글자색, 이미지 자리와
    코드 칸의 바탕). ActionButton은 Button을 감싸고 색 없이 아이콘과 글의 배치·간격, 높이와 여백 없앰, 색 전환, 아이콘 크기를 적는다.
    ToggleButton, RelativeTime, AppErrorFallback, AsyncBoundary는 자기 클래스가 없다. 이 PR에서 부품 파일 밖의 두 군데(옛 이름
    3곳)도 옮겼다. 패키지 토큰 CSS가 모든 요소에 거는 기본 테두리색·외곽선색 한 줄(옛 이름 둘. 값은 같고 가리키는 변수 이름만
    바뀐다)과 안내 토스트(`NoticeToast.tsx`)의 설명 글자색(옛 이름 하나)이다.
- **다른 프로젝트에서 써 보고 고친 셋**(2026-12-17, `@baechan/ui` 1.2.0): 이 앱에서는 드러나지 않던 문제다. 말풍선은
  이 앱의 브랜드 색이 무채색이라, 버튼과 배지는 이 앱에 그렇게 쓰는 화면이 없어서다. 고친 뒤에도 이 앱의 화면은
  그대로다(실측은 §9).
  - **말풍선과 단축키 칸**: 바탕을 브랜드 채움에서 새 의미 색 `bg.neutral-solid`로, 글자를 `fg.on-neutral-solid`로 바꿨다. 값은
    전과 같다. **당근은** 가까운 말풍선(help-bubble) 명세가 같은 이름을 쓴다. **토스는** 문서에 색을 적지 않는다. **우리는** 당근과
    같다. **이유**: 포인트 색을 바꾸면 설명 글까지 그 색이 됐다.
  - **`outline`·`ghost` 버튼**: 글자색 `fg.neutral`을 적었다. 전에는 감싼 영역의 글자색을 물려받아 흐린 글 안에서 막힌 버튼처럼
    보였다. **당근은** 버튼 명세의 neutralOutline이 글자색을 `fg.neutral`로 정한다. **토스는** 기본 글자색을 적지 않는다. **우리는**
    당근과 같다. 색 바탕 안에서 그 영역의 글자색을 쓰려면 쓰는 쪽이
    `text-inherit`를 넘긴다. 이 앱에는 세 곳이다(`VersionPage.tsx`의 노란 띠 안 "새로고침", 댓글의 좋아요와 답글).
  - **배지의 뜻(`tone`)**: positive, warning, critical, informative를 모양 셋에 쓸 수 있다. 옅은 채움은 새 의미 색 `bg.<뜻>-weak`
    위에 `fg.<뜻>-contrast`, 테두리는 선 `stroke.<뜻>-solid` 45%에 같은 글자색이다. **당근은** 옅은 배지가 같은 이름의 짝이고
    테두리는 `stroke.<뜻>-weak`다. **토스는** `color`로 고르고 색 변수를 열지 않는다. **우리는** 테두리 선만 다르다. **이유**: 그
    선을 쓰는 곳이 배지뿐이라 이름 넷을 더하는 대신 있는 선에 투명도를 붙였다. 다크의 위험 글자는 메뉴가 이미 쓰는
    `fg.critical-contrast`(red.400)라 다른 뜻보다 진하고 대비가 가장 낮다(§9).
  - 아이콘 원과 폼 알림은 지금처럼 채움 색에 투명도를 붙인다. 새 옅은 바탕으로 옮기면 화면이 바뀌어 이번에 하지 않았다.

**신규 atoms**: 위 재사용성 절 이후 `RequiredMark`(`required-mark.tsx`),
`Divider`(`divider.tsx`), `FeaturedIcon`(`featured-icon.tsx`), `LabeledDivider`(`labeled-divider.tsx`),
`AlertDialog`(`alert-dialog.tsx`) 등이 추가됐다(지금 자리는 `packages/ui/src/atoms/`) — 이들을 포함해
공용 UI `atoms`·`elements`의 모든 컴포넌트가 CLAUDE.md의 "스토리 없이 커밋 금지" 규칙에
맞춰 같은 이름의 `.stories.tsx`를 함께 갖고 있다(2026-12-23 재확인, 목록 정본은 디렉터리 자체. 예외는 `GlobalAlertDialogs`에 라우터만 잇는 앱
전용 `RouteAlertDialogs` 하나다).

**타이포그래피 전역 규칙 — `word-break: keep-all`**: `src/app/globals.css`의 `body`
셀렉터가 `word-break: keep-all` + `overflow-wrap: break-word`를 전역으로 건다. 한글은
어절(공백) 안 아무 글자 사이에서나 개행될 수 있어 문장이 부자연스럽게 끊기는 문제를
막기 위해서다 — MDN도 _"CJK(중국어/일본어/한국어) 텍스트에는 word-break를 쓰면 안
된다"_(번역)고 명시한다([MDN, word-break](https://developer.mozilla.org/en-US/docs/Web/CSS/word-break)).
URL처럼 공백 없이 긴 토큰이 넘칠 때만 `overflow-wrap: break-word`가 예외적으로 끊어
넘침을 막는다. `MarkdownContent.tsx`의 `break-all`처럼 더 구체적인 선택자는 이 전역
규칙을 그대로 덮어쓴다(`globals.css` 파일 내 주석 참고).

### 키보드 초점 표시 (2026-12-31)

키보드로 옮긴 자리를 **파란 2px 실선**으로 알린다. 전에는 회색 테두리를 50% 투명하게 그려(shadcn 기본값) 버튼과 링크의 대비가 밝은 테마
1.54:1, 어두운 테마 1.87:1이었다. 지금은 가장 낮은 곳이 밝은 테마 3.4:1(옅은 파란 바탕의 AI 요약
버튼), 어두운 테마 4.7:1이다(e2e가 도는 모든 화면에서 색 값으로 계산). 모양은 사용자가 시안을 나란히 보고
정했다([계획](./plans/2026-12-31-focus-indicator-blue.md)).

```mermaid
flowchart TD
  T["색 토큰 stroke.focus-ring<br/>밝음 blue.600, 어두움 blue.400"] --> B["tokens.css의 기본 규칙<br/>:focus-visible이면 선을 켠다"]
  B --> G["버튼, 링크, 체크박스, 스위치, 라디오<br/>바깥에 2px 틈을 두고"]
  B --> I["입력칸, 여러 줄 입력, 선택 상자<br/>테두리에 겹쳐, 오류면 빨강"]
  B --> M["메뉴 항목, 넘친 부분을 자르는 상자 안<br/>안쪽에"]
```

- **선은 토큰 CSS(`packages/ui/src/styles/tokens.css`)의 기본 규칙 하나가 켠다.** 부품은 그릴 자리만 정한다. 그래서 새 부품이나 그냥
  링크도 따로 할 일이 없다. 부품에 `outline-none`을 적으면 선이 사라지니 적지 않는다(열릴 때 스스로 초점을 받는 펼침 창처럼 표시가 필요
  없는 상자는 예외다).
- **굵기와 틈은 `*`에, 실선은 `:focus-visible`에 둔다.** `:focus-visible`에 모두 두면 모든 속성에 전환을 건 `Button`에서 선이 자라며
  나타난다.
- **그릴 자리**

| 자리          | 클래스                                    | 쓰는 곳                                                                                                |
| ------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| 바깥, 틈 2px  | 없음(기본)                                | 버튼, 링크, 체크박스 등 대부분                                                                         |
| 테두리에 겹침 | `-outline-offset-1`                       | 입력칸, 여러 줄 입력, 선택 상자. 틈을 두면 회색 테두리와 파란 선이 두 줄로 보인다                      |
| 안쪽          | `-outline-offset-2`                       | 메뉴와 선택 목록의 항목, 폰 하단 탭                                                                    |
| 안쪽(상자째)  | 자르는 상자에 `**:-outline-offset-2` 하나 | AI 요약 상자, 북마크 왼쪽 폴더 목록, 폰 폴더 카드, 북마크 폴더 고르는 창, 종을 누르면 나오는 알림 목록 |

- **오류가 난 입력칸은 선도 빨갛다**(`aria-invalid:outline-stroke-critical-solid`). 선이 테두리를 덮어, 파랗게 그리면 입력하는 동안 빨간
  테두리가 보이지 않는다.
- **마우스나 터치로 누른 버튼과 메뉴에는 선이 없고, 입력칸에는 있다.** 브라우저의 `:focus-visible` 판단이다. 다만 누른 것이 초점을 받지
  못하면 브라우저는 뒤이은 스크립트의 `focus()`를 키보드로 본다(Chromium·WebKit·Firefox에서 직접 확인). Radix의 메뉴 버튼과 선택 상자는
  누르는 순간의 기본 동작을 막아 여기에 걸린다. 그래서 `DropdownMenuTrigger`와 `SelectTrigger`는 Radix 처리만 건너뛰고(`event.defaultPrevented`)
  손을 뗄 때 연다. 선택 상자는 이 때문에 마우스로 누른 채 끌어서 고를 수 없다(사용자 결정).
- **토스트는 따로 켠다.** sonner가 층(`@layer`) 밖 CSS로 선을 끄고 회색 그림자를 그려 기본 규칙이 진다. 그래서 `Toaster`가 묶음에 important
  클래스를 걸어 토스트 상자와 그 안의 버튼에 같은 선을 되살린다. 층 밖 CSS를 넣는 라이브러리를 새로 들이면 같은 일이 생기는지 본다.
- **기준**: WCAG 2.2 [1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)(AA)의 3:1을 따른다. 국내 KWCAG 2.2의
  6.1.2는 "시각적으로 구별"만 요구하고 숫자가 없으며, 참고 부속서가 같은 3:1을 안내한다
  ([비공식 사본](https://a11ykr.github.io/kwcag22/)에서 확인, 표준 원문은 직접 읽지 않았다). 2px 실선에 2px 틈은
  [당근 SEED](https://github.com/daangn/seed-design/blob/dev/packages/css/recipes/chip.css)와 같다.
- **고르지 않은 안**: 진한 회색 선은 어두운 테마에서 3.5:1로 여유가 적고, 검은 선은 입력칸에서 강한 이중선으로 보인다. 메뉴 항목의 왼쪽
  막대는 둥근 모서리에서 휘고, 파란 바탕은 "삭제"의 빨간 글자를 지운다.
- 모든 화면에서 선이 2px 실선인지, 대비가 3:1 이상인지, 상자에 잘리지 않는지를 `e2e/page-a11y.cases.ts`가 `e2e/focus-indicator.cases.ts`의
  함수로 본다. 언제 나오고 나오지 않는지는 `e2e/focus-indicator.spec.ts`가 본다.
- **한계**: 초점이 없을 때의 입력칸 테두리는 여전히 대비 1.25 안팎이다(§11). 윈도우 고대비 모드는 브라우저의 강제 색상 흉내로만 확인했다.
  Alt+T로 토스트에 가면 sonner가 높이 0인 목록에 먼저 초점을 줘 선이 안 보이고, Tab을 한 번 누르면 토스트에 보인다. 선택 상자는 고른 뒤 약 0.3초
  안에 누른 Enter로는 다시 열리지 않는데, 이 변경 전에도 그랬다.

### 글 카드와 내 댓글 카드의 모양 (2026-12-31)

피드와 글 화면이 함께 쓰는 글 카드(`PostCard.tsx`)와 내 댓글 카드(`MyCommentCard.tsx`)의 여백과 글자 크기다. 사용자가
시안을 나란히 보고 정했고, 태그 모서리의 6px과 내 댓글 카드는 질문에 답해 정했다([계획](./plans/2026-12-31-post-card-shape.md)).

- **안쪽 여백은 사방 16px이다.** 전에는 공용 `Card`의 위아래 여백(24px)에 부위 여백(12px)이 더해져 글 카드가 위아래 36px, 좌우 12px이었다.
  카드가 위아래 여백(`py-4`)을, 부위가 좌우 여백(`px-4`)을 맡아 더해지지 않는다. 피드 위 필터 상자의 안쪽 여백과도 같다.
  제목과 설명은 원래 있던 2px 들여쓰기(`pl-0.5`)가 남아 18px에서 시작한다.
- **폰의 북마크 폴더 카드는 12px이다.** 한 줄에 두 개라 좁다. 2026-09-17에 카드 셋을 12px로 통일했던 것(§11)이 이 결정으로 갈렸다.
- **폰의 카드 제목은 16px/22px이다.** 전에는 설명과 같은 14px이었다. `globals.css`의 `@theme`이 역할 토큰 `--text-card-title`을 이 앱에서만
  덮는다. 공용 UI 패키지의 값은 14px 그대로라 [토큰 표](./DESIGN-TOKENS.md)에도 14px로 나온다. 패키지 값을 바꾸면 버전 약속에 따라
  주 버전을 올려야 해서 앱에서만 바꿨다(사용자 결정). 컴퓨터 크기는 지금처럼 쓰는 곳의 `md:text-t6`(18px)이다.
- **누를 수 없는 태그는 네모(6px), 누르는 카테고리는 알약이다.** 전에는 둘 다 알약이라 태그도 눌릴 것처럼 보였다. 글 카드에서만 `Badge`에
  `rounded-sm`을 넘기고, 댓글의 글쓴이 배지는 알약 그대로 둔다.
- **버튼 줄은 카드 맨 아래에 붙는다**(`mt-auto`). 같은 줄의 카드는 높이가 같아서 짧은 카드는 전에 버튼 아래가 비었다.
- 좌우 여백이 늘어 카드 최소 폭이 292px에서 300px이 되었다. 그래서 피드는 창 폭 1212~1235px(사이드바를 접으면 1052~1075px)에서 3열이
  2열로 줄었다(직접 측정, 스크롤바가 자리를 차지하지 않는 Chromium). 북마크도 두 구간에서 2열이 1열로 줄었는데, 같은 날 목록을 한 줄씩으로
  바꿔 없어졌다([`BOOKMARK.md`](./BOOKMARK.md) §5 "한 줄 목록").
- 여백을 바꾸면 `HiddenBand`의 음수 여백과 좌우 여백, 로딩 자리(`PostCardSkeleton.tsx`, `MyCommentCardSkeleton.tsx`), 카드 최소 폭과 행 높이
  추정치(`post-card-grid.const.ts`)를 함께 고친다. 모양은 `e2e/post-card-shape.cases.ts`가 지킨다.

## 6. 상태 모델

이 기능은 Zustand 스토어나 React Query 키를 도입하지 않는다 — 상태는 CSS 커스텀
프로퍼티뿐이다. 새로 추가된 네임스페이스:

| 네임스페이스                                                                                                                                                                        | 정의 위치                                                                                                                                                             | 정본                                                                                                            |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `--z-index-*` (8개)                                                                                                                                                                 | 원본 `packages/ui/tokens/z-index.tokens.json` → 생성 `tokens.gen.css`의 `@theme static` 블록                                                                          | [토큰 표](./DESIGN-TOKENS.md) "겹침 순서"                                                                       |
| `--text-t1`~`--text-t14` (스케일 층, 2026-09-16 추가)                                                                                                                               | 원본 `packages/ui/tokens/font-size.tokens.json`·`line-height.tokens.json` → 생성 `tokens.gen.css`의 `@theme static` 블록                                              | 토큰 표 "글자 크기 눈금"                                                                                        |
| `--text-screen-title`/`section-title`/`subsection-title`/`micro` (역할 층, 2026-09-16 추가)                                                                                         | 원본 `packages/ui/tokens/text.tokens.json` → 생성 `tokens.gen.css`의 (static 아닌) `@theme` 블록                                                                      | 토큰 표 "글자 역할"                                                                                             |
| `--category-1`~`--category-8` (+`-foreground`, 2026-09-21 추가)                                                                                                                     | `src/app/globals.css`의 `:root`/`.dark`. `category.id % 8`로 배정                                                                                                     | [`design-tokens` skill](../.claude/skills/design-tokens/SKILL.md), `entities/category/config/category.const.ts` |
| `--text-card-title`/`group-label`/`display-title` (역할 층, 2026-09-16 추가)                                                                                                        | 위 역할 층과 같은 원본·블록                                                                                                                                           | 토큰 표 "글자 역할"                                                                                             |
| `--text-detail-title` (역할 층, 2026-09-21 추가)                                                                                                                                    | 위 역할 층과 같은 원본·블록                                                                                                                                           | 토큰 표 "글자 역할"                                                                                             |
| `--bui-color-palette-*` (Primitive 36개. 2026-10-29 무채색 10개, 2026-11-26 유채색·투명도 추가, 2026-11-27 `--palette-*`에서 이름 바꿈, 2026-12-17 배지의 옅은 채움·글자 14개 추가) | 원본 `packages/ui/tokens/palette.tokens.json` → 생성 `tokens.gen.css`의 `:root` 맨 앞 (테마 무관, 다크 파일에 없음)                                                   | 이 문서 §5 "색상 2층"·"색 이름", 토큰 표 "팔레트"                                                               |
| `--bui-color-fg-*`(19개)·`--bui-color-bg-*`(19개)·`--bui-color-stroke-*`(7개) (2026-11-27 추가, 개수는 2026-12-17)                                                                  | 원본 `packages/ui/tokens/color.tokens.json`·`color.dark.tokens.json` → 생성 `tokens.gen.css`의 `:root`·`.dark`, Tailwind 키는 `@theme inline`                         | 이 문서 §5 "색 이름", 토큰 표 "의미 색"                                                                         |
| `--transition-duration-*`(5개)·`--ease-*`(3개) (2026-11-26 추가)                                                                                                                    | 원본 `packages/ui/tokens/duration.tokens.json`·`timing-function.tokens.json` → 생성 `tokens.gen.css`의 `@theme static` 블록 2개(Tailwind 기본값 2개를 함께 다시 정의) | 이 문서 §5 "시간과 곡선", 토큰 표 "시간"·"가속 곡선"                                                            |
| `--shadow-*`(4개) (2026-11-27 추가)                                                                                                                                                 | 원본 `packages/ui/tokens/shadow.tokens.json` → 생성 `tokens.gen.css`의 `@theme static` 블록                                                                           | 이 문서 §5 "그림자", 토큰 표 "그림자"                                                                           |
| `--spacing-between-chips`(1개) (2026-11-27 추가)                                                                                                                                    | 원본 `packages/ui/tokens/spacing.tokens.json` → 생성 `tokens.gen.css`의 `@theme static` 블록                                                                          | 이 문서 §5 "역할 간격", 토큰 표 "역할 간격"                                                                     |

패키지 토큰의 "정의 위치"는 2026-11-25부터 원본 파일이다(§5 "토큰 원본과 생성물"). 전체 76개 색상 값 자체는 옮겨적지
않는다 — 범용 45개(의미 색 fg 19·bg 19·stroke 7)는 토큰 원본(`packages/ui/tokens/color.tokens.json`)이, 앱 전용 31개는
`globals.css`가 SSOT다(`--color-*` 선언 개수. 2026-12-17에 생성 CSS와 `globals.css`를 각각
`grep -cE "^\s+--color-[a-z0-9-]+:"`로 셌다. 2026-12-01에는 범용 34개·전체 65개였다. 2026-11-27에는 범용 59개(새 이름 32개, 옛 이름 별칭 27개)였고, 별칭 27개는
2026-12-01에 지웠다(§5 "색 이름"). 2026-11-25에는 범용 27개·전체 58개였고, 그 전에 적혀 있던 범용 28개·전체 59개는 `grep -c`가
토큰 CSS의 주석 한 줄까지 센 값이다).

## 7. 운영 파라미터

없음 — 이 기능에 주기·건수·타임아웃 같은 운영 파라미터는 없다.

## 8. 코드 지도와 자주 하는 수정

| 하려는 것                                                                              | 위치                                                                                                                                                                                    | 방법                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 새 z-index 층 추가                                                                     | 원본 `packages/ui/tokens/z-index.tokens.json`                                                                                                                                           | 토큰을 값이 작은 것부터 순서에 맞춰 더하고 `$description`에 쓰는 곳을 적는다 → `pnpm tokens` → 원본과 생성물을 함께 커밋. 토큰 표와 카탈로그(`DesignTokens.stories.tsx`의 `Z_INDEX_LAYERS`)는 생성 목록을 읽어 따로 고치지 않는다 → `design-tokens` skill의 순서 문장에 이름 추가                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 새 색 토큰 추가                                                                        | 범용이면 원본 `packages/ui/tokens/color.tokens.json`(다크에서 값이 다르면 `color.dark.tokens.json`에도), 이 앱에만 묶이면 `globals.css`의 `:root`/`.dark` + `@theme inline` 매핑        | **범용**: `fg`(글자)·`bg`(배경)·`stroke`(선) 가운데 쓰는 속성의 묶음에 토큰을 더한다(이름은 당근 `color.yaml`에 같은 역할이 있으면 그 이름, §5 "색 이름". 값은 숫자 대신 `{palette.<색>.<단계>}` 별칭 — 필요한 값이 없으면 `palette.tokens.json`에 먼저 추가. 숫자로 적으면 `pnpm tokens`가 멈추고, 세 묶음 밖이면 토큰 표 단계에서 멈춘다) → `pnpm tokens`(Tailwind 키와 토큰 표가 함께 만들어진다) → 카탈로그(`DesignTokens.stories.tsx`의 `Colors`)는 생성 목록을 읽어 따로 고치지 않는다. 지운 옛 shadcn 이름(`custom-tailwind/no-legacy-color`의 27개)은 다시 쓰지 않는다. **앱 전용**: 값 정의(팔레트에 있는 값이면 `var(--bui-color-palette-<색>-<단계>)`) → `--color-<name>: var(--<name>)` 매핑 추가 → skill 문서 표 갱신 |
| 의미 색을 일부러 다른 속성에 쓰기(짝 린트 예외)                                        | 쓰는 줄                                                                                                                                                                                 | 같은 역할의 맞는 종류 색이 있는지 토큰 표 "의미 색"에서 먼저 찾는다 → 없고 일부러 쓰는 것이면 그 줄 위에 `// eslint-disable-next-line custom-tailwind/semantic-color-kind -- <이유>`를 단다(JSX 속성이면 `{/* … */}` 꼴). 같은 짝이 여러 곳에 되풀이되면 그 역할의 토큰을 원본에 더하는 쪽을 먼저 본다                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 새 Tailwind 커스텀 ESLint 룰 추가                                                      | `eslint.config.js`의 `customTailwindRulesPlugin.rules`(정의) + 파일 하단 `custom-tailwind/*` 등록 블록(활성화)                                                                          | 기존 9개 룰(`no-raw-z-index`/`no-raw-color`/`semantic-color-kind`/`no-legacy-color`/`no-raw-motion`/`no-raw-shadow`/`no-raw-text-size`/`no-raw-title`/`no-classname-template-literal`, 2026-11-28 재확인)과 같은 패턴(허용목록 없이 `Literal`/`TemplateLiteral` 방문, 정규식 매칭 — `no-classname-template-literal`만 `JSXAttribute`/`VariableDeclarator` 방문) 따르기. `no-raw-color`·`semantic-color-kind`·`no-legacy-color`·`no-raw-motion`·`no-raw-shadow`처럼 설정 파일 밖(`scripts/lib/`)에 두면 `src/test/scripts/`에서 단위 테스트로 고정할 수 있다. 클래스 앞의 경계는 `\b`가 아니라 "앞 글자가 영숫자나 `-`가 아님"으로 둔다 — `\b`는 긴 클래스 이름의 가운데 마디에서도 맞는다(§5 "색 이름"의 원색 린트 고침)           |
| 새 타이포 역할 토큰 추가                                                               | 원본 `packages/ui/tokens/text.tokens.json`                                                                                                                                              | 역할 아래에 `font-size`·`line-height`(필요하면 `font-weight`) 토큰을 더한다 → `pnpm tokens`(`cn()`이 읽는 글자 크기 이름 목록 `TEXT_SIZE_TOKEN_NAMES`에 함께 등록된다. 등록이 왜 필요한지는 §10) → 실제 사용처에 클래스 적용 → `design-tokens` skill 역할 토큰 표에 대상 예시 추가                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| 새 토큰 축 추가(모션·그림자 등)                                                        | 원본 `packages/ui/tokens/<축>.tokens.json`, `packages/ui/tokens/tokens.resolver.json`, `packages/ui/scripts/build-tokens.js`, `scripts/generate-token-docs.js`                          | 원본 파일을 만들고 `tokens.resolver.json`의 기본 파일 목록에 더한다 → `build-tokens.js`의 `describePath`(경로를 축·이름으로 나눔)·`cssVarName`(변수 이름)·`renderCss`(어느 테마 블록에 낼지)·`toCssValue`(새 값 타입이면)에 축을 더한다 → `generate-token-docs.js`의 `SECTIONS`에 절을 더한다. 어느 하나를 빠뜨리면 `pnpm tokens`가 그 축 이름을 대며 멈춘다                                                                                                                                                                                                                                                                                                                                                                       |
| 시간·곡선 토큰 더하기                                                                  | 원본 `packages/ui/tokens/duration.tokens.json`·`timing-function.tokens.json`                                                                                                            | 토큰을 더한다(시간은 `{ "value": 250, "unit": "ms" }`, 곡선은 숫자 4개 배열이고 첫째·셋째는 0~1) → `pnpm tokens`(`cn()` 등록 목록과 JS 값 `DURATION_MS`가 함께 만들어진다) → 쓰는 곳에 클래스. 닫힘을 기다리는 JS 타이머는 `DURATION_MS.<이름>`을 읽는다(`motion-ux` skill "exit 애니메이션 동기화 함정"). 토큰 표와 카탈로그(`DesignTokens.stories.tsx`의 `Motion`)는 생성 목록을 읽어 따로 고치지 않는다                                                                                                                                                                                                                                                                                                                         |
| 그림자 단계 더하기                                                                     | 원본 `packages/ui/tokens/shadow.tokens.json`                                                                                                                                            | 깊이 순서에 맞는 자리에 토큰을 더한다(값은 층 배열, 층마다 `color`는 `{ "colorSpace": "oklch", "components": [0, 0, 0], "alpha": 0.1 }` 꼴, `offsetX`·`offsetY`·`blur`·`spread`는 `{ "value": 4, "unit": "px" }` 꼴) → `pnpm tokens`(`cn()` 등록 목록 `SHADOW_TOKEN_NAMES`가 함께 만들어진다) → 쓰는 곳에 클래스. 토큰 표와 카탈로그(`DesignTokens.stories.tsx`의 `Shadow`)는 생성 목록을 읽어 따로 고치지 않는다                                                                                                                                                                                                                                                                                                                  |
| 역할 간격 더하기                                                                       | 원본 `packages/ui/tokens/spacing.tokens.json`                                                                                                                                           | 같은 뜻으로 여러 곳에 되풀이되는 간격인지 먼저 본다(한 곳뿐이면 숫자 간격을 그대로 쓴다, §5 "역할 간격") → 토큰을 더한다(값은 `{ "value": 0.75, "unit": "rem" }`처럼 rem, 이름은 `xs`~`7xl` 꼴을 피한다 — 같은 테마 키를 읽는 크기 클래스의 값이 바뀐다) → `pnpm tokens`(`cn()` 등록 목록 `SPACING_TOKEN_NAMES`가 함께 만들어진다) → 쓰는 곳에 `gap-<이름>`. 토큰 표와 카탈로그(`DesignTokens.stories.tsx`의 `Spacing`)는 생성 목록을 읽어 따로 고치지 않는다 → `design-tokens` skill "역할 간격 토큰"에 쓰는 곳 추가                                                                                                                                                                                                              |
| 공용 부품의 색·크기·여백·글자 바꾸기                                                   | 원본 `packages/ui/tokens/components/<부품>.tokens.json`(다크에서만 다른 값은 `<부품>.dark.tokens.json`)                                                                                 | 부품 파일의 클래스가 아니라 토큰 값을 고친다(색은 의미 색 별칭, 길이는 rem) → `pnpm tokens`(레시피 `packages/ui/src/recipes/<부품 파일 이름>.recipe.gen.ts`, 토큰 표, 카탈로그가 함께 바뀐다) → 원본과 생성물을 함께 커밋. 표에 없는 속성이나 상태 꼬리를 쓰면 생성이 멈추므로 `build-tokens.js`의 `STATIC_UTILITIES`·`STATE_PREFIXES`에 한 줄을 더한다(§5 "레시피로 굳히는 규칙"). 화면이 바뀌면 미리보기로 먼저 확인받는다. 토큰 파일이 없는 부품(계약 테스트의 이유 표 `COMPONENT_TOKENS_OUTSIDE`에 있는 부품)은 부품 파일의 클래스를 고친다                                                                                                                                                                                    |
| 새 공용 UI 부품에 부품 토큰을 둘지 정하기                                              | `packages/ui/tokens/components/`, `packages/ui/tokens/tokens.resolver.json`, `packages/ui/src/ApiContract.test.tsx`                                                                     | 색·크기·여백을 스스로 정하는 부품이면 토큰 파일을 만들어 모드 파일에 등록하고(부품 파일 이름이 PascalCase면 `$extensions`의 `file`에 적는다) `pnpm tokens`가 만든 레시피를 그 부품 파일에서만 읽는다. 다른 공용 부품을 감싸 덧칠만 하거나 배치만 하면 토큰 파일 없이 이유 표 `COMPONENT_TOKENS_OUTSIDE`에 한 줄을 적는다. 둘 다 아니면 계약 테스트가 실패한다(§5 "파일 등록과 이름"·"배치만 하는 부품"). 색 클래스는 새 이름만 쓴다(옛 이름은 `custom-tailwind/no-legacy-color`가 막는다)                                                                                                                                                                                                                                          |
| 토스트의 버튼 자리·닫기 X 바꾸기                                                       | `packages/ui/src/lib/toast/toast-layout.ts`                                                                                                                                             | 호출부는 모양 옵션을 넘길 수 없고 래퍼가 정한다(`FE-ARCHITECTURE.md` §14 "버튼 배치"). 새 모양은 `packages/ui/src/lib/toast/`에 함수로 만들고 스토리에 견본을 더한다(선례 `NoticeToast.tsx`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| 토스트 색 바꾸기                                                                       | 원본 `packages/ui/tokens/components/sonner.tokens.json`(칸 `vars`)                                                                                                                      | 토스트의 색은 sonner가 자기 CSS에서 읽는 변수로 정하고, 그 값을 부품 토큰이 만든다(§5 "부품 토큰"의 "라이브러리가 읽는 변수"). 기본·로딩 토스트와 토스트 안 버튼은 `normal-*` 셋(떠 있는 층 바탕, 옅은 선, 본문 글자)을 읽는다. 오류·경고·성공·안내 토스트는 그 뜻의 채움 색을 떠 있는 층에 섞은 바탕(8%)·테두리(30%)와, 그 뜻의 글자색을 본문 글자에 섞은 글자(60%)를 읽는다. 값을 고치고 `pnpm tokens`를 돌린다. 비율이나 가리키는 의미 색을 바꾸면 Storybook `Sonner`의 `Kinds`와 `NoticeToast`의 `Notice`에서 밝은·어두운 테마의 제목 대비(4.5:1 이상)를 다시 잰다. sonner가 문서화하지 않은 변수 이름에 기대므로 sonner를 올릴 때도 같은 스토리를 확인한다(`DECISIONS.md` 2026-11-18 "토스트 색", 2026-11-30 "토스트 바탕")   |
| 범용 부품이 스스로 보여 주는 글자 더하기                                               | `packages/ui/src/texts/`(타입·한국어 묶음·Provider), `src/app/providers/UiTextsProvider.tsx`(이 앱이 넘기는 값)                                                                         | 부품에 `TEXTS`를 import하지 않는다. `ui-texts.ts` 타입 → `ko-ui-texts.ts` 묶음 → `APP_UI_TEXTS` 순서로 키를 더하고 부품에서 `useUiTexts()`로 읽는다. 순서와 묶는 규칙은 `texts-conventions` skill "공용 UI 부품이 스스로 보여 주는 글자", 배경은 [DESIGN-SYSTEM-PRINCIPLES.md](./DESIGN-SYSTEM-PRINCIPLES.md) §1.2                                                                                                                                                                                                                                                                                                                                                                                                                 |
| 새 공용 UI 부품이 경계 린트(`custom-design-system/no-app-import-in-generic-ui`)에 걸림 | `scripts/lib/ui-boundary-rule.js`(규칙과 앱 전용 목록 `APP_ONLY_UI_FILES`)                                                                                                              | 범용 부품이면 걸린 import를 뗀다(글자는 `useUiTexts()`, 라우터·앱 상태는 쓰는 쪽이 속성으로 넘긴다). 이 앱에서만 쓰는 부품이면 `src/shared/ui`에 두고 앱 전용 목록에 파일을 더한 뒤 [DESIGN-SYSTEM-PRINCIPLES.md](./DESIGN-SYSTEM-PRINCIPLES.md) §5 분류표에 "앱 전용"으로 적는다. 부품에 필요한 보조 모듈은 패키지 `lib/`에 만든다(§5.5)                                                                                                                                                                                                                                                                                                                                                                                          |
| 토큰 카탈로그에 새 섹션 추가                                                           | `src/shared/ui/tokens/DesignTokens.stories.tsx`                                                                                                                                         | 새 `export const <Name>: Story` 추가(기존 `Colors`/`Radius`/`ZIndex` 참고)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Storybook에서 다크모드 확인                                                            | `.storybook/preview.tsx`의 툴바 테마 토글                                                                                                                                               | 별도 설정 불필요 — 이미 `.dark` 클래스를 토글하도록 연결됨                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| a11y 위반을 로컬에서 확인                                                              | `pnpm test:storybook` (전체) 또는 `pnpm exec vitest run --project=storybook <파일>` (단일 파일). 두 테마가 함께 돌고, 실패한 쪽은 이름표(`storybook-light`·`storybook-dark`)로 구분한다 | 실패 메시지의 axe 규칙 링크(dequeuniversity.com)로 원인 확인 → 고치거나 `parameters.a11y.test: 'todo'` + 사유 주석으로 낮추고 §11 목록에 추가                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| 새 스토리를 a11y 예외로 낮추기                                                         | 해당 `*.stories.tsx`의 story 객체(또는 파일 전체가 해당하면 `meta`)                                                                                                                     | `parameters: { a11y: { test: 'todo' } }` 추가 + 이유 주석 + `docs/DESIGN-SYSTEM.md` §11 "a11y 잔여 목록" 표에 행 추가                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| CI가 "Storybook 테스트 중 의존성 재최적화"로 실패                                      | `.github/workflows/ci.yml`의 "Run Storybook a11y tests" 단계 로그                                                                                                                       | 출력된 `new dependencies optimized:` 목록 확인 → 스토리가 없는 경로(이미지 `src` 등)를 요청해 `index.html` 폴백이 나지 않았는지 `DEBUG=vite:html-fallback pnpm test:storybook`으로 먼저 확인(§10) → 스토리가 실제로 쓰는 의존성이면 `vitest.config.ts` storybook 프로젝트에 `optimizeDeps.include`로 추가                                                                                                                                                                                                                                                                                                                                                                                                                          |

## 9. 검증 결과

2026-09-13 실측(이 브랜치, 워크트리 `design-system-foundation`):

- `pnpm type-check` — 통과 (0 에러)
- `pnpm lint` — 통과 (0 위반, 신설 룰 3개 포함)
- `pnpm test` — 55개 파일 358개 테스트 전부 통과
- `pnpm format:check` — 통과
- `pnpm build` — 성공. 빌드된 CSS(`dist/assets/index-*.css`)를 직접 grep해 확인:
  - `--z-index-raised:10` ~ `--z-index-popover:80` 8개 모두 정의됨
  - `.z-raised{z-index:var(--z-index-raised)}` 등 8개 유틸리티 클래스 정상 생성
  - `--destructive-foreground:oklch(100% 0 0)`, `--scrim:oklch(0% 0 0)`,
    `--scrim-foreground:oklch(100% 0 0)` 정의됨
  - 기존 숫자 그대로의 raw z-index 리터럴 클래스는 0건(내가 새로 추가한 파일·주석
    기준 — §10 참고)

2026-09-16 실측 (타이포그래피 역할 층 + 12곳 치환, 워크트리
`typography-role-tokens`, PR-1(#108) 위에 스택):

- `pnpm type-check` — 통과 (0 에러)
- `pnpm lint` — 통과 (0 위반, 신설 `no-raw-text-size` 룰 포함). 룰이 실제로 위반을
  잡는지 별도 확인: `text-[13px]`를 임시로 넣어 에러 발생을 확인한 뒤 되돌렸다.
- `pnpm test` — 58개 파일 380개 테스트 전부 통과
- `pnpm build` — 성공. `dist/assets/index-*.css` grep 확인:
  - `--text-screen-title`/`section-title`/`subsection-title`/`micro` 4개 모두
    size·line-height(·`micro` 제외 font-weight)까지 정의됨
  - `.text-screen-title{...}`/`.text-section-title{...}`/`.text-subsection-title{...}`/
    `.text-micro{...}` 유틸리티 4개 모두 정상 생성 — `text-micro`만 font-weight 선언이
    없음(의도대로)
  - 10px 임의값 유틸리티가 여전히 1건 생성됨 — 원인은 §10의 append-only 계획 파일,
    실제 JSX 참조는 0건(화면 영향 없음)

2026-09-16 실측 (CI/skill/Storybook 개선, 워크트리 `typography-scale-tokens`
안 브랜치 `worktree-design-system-ci-fixes`, PR #108·#110 머지 후 신선한 `main`
기준):

- `pnpm type-check`/`pnpm lint`/`pnpm test`/`pnpm format:check`/`pnpm check:docs`
  전부 통과
- `pnpm build` 로컬 실행 — `ci.yml`에 추가한 것과 동일 커맨드가 성공하는지 먼저
  확인
- `pnpm build-storybook` — 신설 `RoleTokens` 스토리 포함 정상 컴파일 확인

2026-09-16 실측 (a11y CI 게이트, 같은 워크트리 안 브랜치 `worktree-a11y-ci-gate`,
PR #108·#110·#111 머지 후 신선한 `main` 기준):

- `pnpm test` — 58개 파일 380개 테스트 전부 통과(unit 프로젝트, 기존과 동일 —
  `vitest.config.ts`를 `projects`로 분리해도 회귀 없음을 확인)
- `pnpm test:storybook` — 스토리 파일 43개, story export 151개(계획이 추정한
  "42개"는 파일 수 기준 오집계, 실제 판정 단위는 export 개수) 전부 통과(exit 0).
  `parameters.a11y.test: 'error'`를 켠 직후 1차 실행에서 14개 실패 확인 → 1건
  수정(아이콘 버튼 `aria-label` 누락), 1건 원인 수정(`AsyncBoundary` 데모의
  raw `red-*` 팔레트를 `--destructive` 토큰으로 교체, 여전히 대비 부족이라 결국
  `'todo'`) → 나머지 12건 `'todo'`로 낮춤(§11 "a11y 잔여 목록" 참고)
- 게이트 실효성 별도 확인: `Icon` 스토리의 `aria-label`을 임시로 제거해
  `pnpm exec vitest run --project=storybook packages/ui/src/atoms/button.stories.tsx`
  실행 → 실패 확인(`button-name` 위반) → 원복 후 재확인(통과) — "걸려 있기만 하고
  안 잡는" 상태가 아님을 실증
- PR을 열어 `pull_request` 트리거(필터 제거 후)가 자동으로 도는지 실측 확인 —
  이전엔 `workflow_dispatch`로만 수동 확인해야 했던 것이 정상 경로로 동작

2026-09-16 실측 (색상 토큰 대비 개선, 같은 워크트리 안 브랜치
`worktree-color-contrast-fix`, PR #108·#110·#111·#112 머지 후 신선한 `main` 기준):

- `pnpm type-check`/`pnpm lint`/`pnpm test`(unit, 380개) 전부 통과
- `pnpm test:storybook` — 151개 전부 통과, `'todo'`였던 7건이 실제로 통과해서
  통과한 것인지 확인하려고 각 파일에서 `parameters.a11y.test: 'todo'`를 지운 뒤
  재실행 → 그대로 151/151 통과(기존엔 `'todo'`라 검사 자체가 스킵됐던 것과 달리
  이번엔 실제 axe 검사를 통과)
- `AsyncBoundary.stories.tsx`·`select.stories.tsx`의 `'todo'`는 이 4개 토큰과
  무관해 그대로 유지, 실제로 손대지 않았음을 diff로 확인

2026-09-16 실측 (남은 a11y `'todo'` 2건 해소, 같은 워크트리 안 브랜치
`worktree-select-a11y-fix`, PR #108·#110·#111·#112·#113 머지 후 신선한 `main`
기준):

- `pnpm exec vitest run --project=storybook packages/ui/src/atoms/select.stories.tsx`
  단독 실행으로 `aria-label` 추가 직후 3/3 통과 확인
- `pnpm test:storybook` 전체 재실행 — 151개 전부 통과
- `rg "a11y.*test.*todo" src/shared/ui/` — 0건, `parameters.a11y.test: 'todo'`가
  코드베이스에서 완전히 사라짐을 확인
- `pnpm type-check`/`pnpm lint`/`pnpm test`(unit, 380개, `texts.test.ts` 톤 검사
  포함) 전부 통과

2026-09-16 실측 (제목+두께 조합 ESLint 룰 도입 + 역할 토큰 2종 추가, 같은
워크트리 안 브랜치 `worktree-title-weight-tokens`, PR #108·#110·#111·#112·
#113·#114·#115 머지 후 신선한 `main` 기준):

- `git grep`으로 `origin/main` 기준 "text-{크기} font-{semibold|bold}" 조합
  22곳 전수 조사(당초 계획의 "26곳"은 이미 정리된 12곳을 포함한 이전 실측치 —
  재조사 결과 22곳으로 확인) — 브랜드 워드마크 4·공용 UI 프리미티브 1·포스트
  제목 1·그룹 라벨 5·콘텐츠 메타데이터 2·배지 2·마크다운 헤딩 4·Storybook 3
  로 분류
- Artifact 미리보기(https://claude.ai/artifact/HFhnbYBfxXTYL2HmbQQY12)로 시각
  변경이 있는 4개 그룹(Dialog 제목·포스트 카드 제목·폴더 그룹 라벨 4곳·최근
  검색 라벨)을 사용자에게 보여주고 전체 반영 승인받음
- `custom-tailwind/no-raw-title` 룰 추가 직후 `pnpm lint` 1차 실행에서 계획에
  없던 `ErrorLayout.tsx:20`(에러 페이지 60px 타이틀)이 추가로 걸림 — 기존
  역할 토큰 어느 것과도 안 맞고 Artifact 승인 범위 밖이라 이번엔 예외 주석만
  달고 별도 라운드로 미룸(§11 참고)
- `pnpm type-check`/`pnpm lint`(신설 `no-raw-title` 포함 0위반)/`pnpm test`
  (380개)/`pnpm test:storybook`(151개)/`pnpm format:check`/`pnpm check:docs`/
  `pnpm build` 전부 통과
- 브라우저 검증(테스트 계정 `tester_new_999`, 실제 화면):
  - Dialog: 폴더 삭제 확인창에서 `.text-section-title` 요소를 직접 조회해
    18px/24px/600 확인(이전 leading-none 18px/18px에서 줄간격만 넓어짐)
  - 포스트 카드 제목: `/post` 데스크톱(1280px)에서 18px/24px/700, 모바일(390px)
    에서 14px/19px/700 확인 — `md:text-t6` 반응형 전환이 실제로 동작함
  - 폴더 그룹 라벨: `/bookmark` 사이드바(FolderSidebar)의 "내 폴더" 라벨에서
    12px/16px/600 확인. `BookmarkFolderSelectDialog.tsx`는 같은
    `text-group-label` 토큰을 쓰므로 별도 실측 없이 동일 계산값으로 간주 —
    실제로 열어 확인하지는 않았다
  - 최근 검색 라벨: `/post`에서 검색 열기 → "최근 검색" 라벨에서 12px/16px/600
    확인(원래 14px에서 실제로 줄어듦)
  - 녹화: `.claude/browser-artifacts/verify-2026-09-16-title-weight-tokens.webm`

2026-09-16 실측 (`ErrorLayout.tsx`의 남은 예외 주석을 `text-display-title`
역할 토큰으로 교체, 같은 워크트리 안 브랜치 `worktree-error-layout-title-token`,
PR #108·#110·#111·#112·#113·#114·#115·#116 머지 후 신선한 `main` 기준):

- `/this-route-does-not-exist`(404 페이지) 실측 — 교체 전 `getComputedStyle`로
  `text-6xl font-bold`가 60px/60px(line-height 1)/700임을 먼저 확인한 뒤,
  `text-display-title`도 동일하게 60px/60px/700로 렌더됨을 재확인 — 계산값
  완전 동일
- 실제 타이틀 콘텐츠도 함께 확인: `pages/404`·`pages/403`·`AppErrorFallback`·
  `AsyncBoundary`의 `DefaultErrorFallback`은 전부 문장형 메시지("페이지를
  찾을 수 없어요" 등)를 넘기고, `pages/500`만 리터럴 `"500"`을 쓴다 —
  스토리 데모("404"/"403" 같은 짧은 코드)와는 다른데도 60px에서 줄바꿈 없이
  깔끔하게 렌더됨을 화면으로 확인, 값을 바꿀 이유가 없다고 판단
- `pnpm type-check`/`pnpm lint`/`pnpm test`(380개)/`pnpm test:storybook`
  (151개)/`pnpm format:check`/`pnpm check:docs`/`pnpm build` 전부 통과

2026-09-16 실측 (`EmptyState` 컴포넌트 신설, 같은 워크트리 안 브랜치
`worktree-empty-state-spacing`, PR #108·#110·#111·#112·#113·#114·#115·#116·
#117·#118 머지 후 신선한 `main` 기준):

- 스크린샷 전/후 비교(`RecentSearchPanel.tsx`의 빈 검색 화면, py-8→py-12
  1차 시도)를 사용자에게 보여준 결과 "이전(32px)이 더 낫다, 대신 통일은
  하자"는 피드백을 받아 방향을 바꿨다 — 다수(4곳)가 쓰던 `py-12`가 아니라
  소수(1곳)가 쓰던 `py-8`을 표준으로 채택
- `EmptyState`를 `py-8`로 변경한 뒤 `/post?q=<존재하지 않는 검색어>`(빈 검색
  결과, 실제 화면)를 스크린샷으로 재확인 — 테두리·배경 있는 변형도 32px에서
  문제없이 렌더됨을 확인
- `pnpm exec vitest run --project=storybook EmptyState.stories.tsx` 2/2 통과 →
  `pnpm test:storybook` 전체 재실행 44개 파일·153개 테스트(신규 스토리 2개
  포함) 전부 통과
- `pnpm type-check`/`pnpm lint`/`pnpm test`(380개)/`pnpm format:check`/
  `pnpm check:docs`/`pnpm build` 전부 통과

2026-09-17 실측 (`PostCard.tsx` 조회수 gap·`PostListFilter.tsx` 필터 카드
정리, 같은 워크트리 안 브랜치 `worktree-postcard-spacing-fixes`, PR #108~
#119 머지 후 신선한 `main` 기준):

- 처음 제시했던 "PostCard 안 gap 4종 불일치"는 재검토 결과 과장이었다 —
  헤더 메타 텍스트 줄(86번째 줄)·헤더 아이콘 버튼 묶음(111번째 줄)은 조회수
  행과 아예 다른 UI 영역이라 비교 대상이 아니었고, 실제로 같은 역할(아이콘+
  숫자 액션)인데 다른 건 조회수 행(`gap-1`) 하나뿐이었다 — 범위를 4곳에서
  1곳으로 좁혔다
- 로딩 스피너 래퍼 패딩도 재검토 결과 제외 — 실측해보니 다른 값을 쓰는
  2곳(모달·사이드바)이 좁은 임베드 공간이라 밀도 차이가 의도에 가까웠다
- 브라우저 실측(`/post`, 데스크톱 1280px): 조회수 행 gap이 4px→6px로
  커져 댓글 수 버튼과 동일해짐을 확인. 필터 카드는 `Card` 컴포넌트 전환 후
  padding 16px·radius 16px·border 1px·box-shadow·배경색 전부 이전과 동일한
  계산값으로 렌더됨을 확인(순수 컴포넌트 재사용 전환)
- `pnpm type-check`/`pnpm lint`/`pnpm test`(380개)/`pnpm format:check`/
  `pnpm check:docs`/`pnpm build` 전부 통과

2026-09-17 실측 (`MyCommentCard.tsx` 패딩을 `p-3`으로 통일, 같은 워크트리 안
브랜치 `worktree-mycommentcard-padding`, PR #108~#120 머지 후 신선한 `main`
기준):

- Artifact 미리보기(`p-4` vs `p-3` before/after)를 사용자에게 보여주고
  승인받은 뒤 반영
- `/my/comments`(실제 화면, 로그인 필요) 실측: `getComputedStyle`로 카드
  padding이 12px(`p-3`)로 렌더됨을 확인, 스크린샷 기록
  (`.claude/browser-artifacts/verify-2026-09-17-mycommentcard-padding.webm`)
- `MyCommentCardSkeleton.tsx`도 같은 값으로 맞춤 — 그 파일 자체 주석이 이미
  "MyCommentCard와 동일해야 레이아웃이 안 튄다"고 명시하고 있어, 실제 카드만
  바꾸면 로딩→렌더 전환에서 시프트가 생기는 걸 미리 막았다
- `pnpm type-check`/`pnpm lint`/`pnpm test`(380개)/`pnpm format:check`/
  `pnpm check:docs`/`pnpm build` 전부 통과

2026-10-29 실측 (무채색 Primitive 층 분리, 워크트리 `color-palette-tokens`, `main` `2d813440`
기준) — 직접 측정:

- 바꾸기 전·후를 각각 `vite build`한 CSS(`dist/assets/index-*.css`)를 Chromium(Playwright)에
  올리고, `:root`·`.dark` 규칙에 선언된 모든 커스텀 프로퍼티의 `getComputedStyle` 값을 라이트와
  `.dark` 클래스를 켠 상태에서 각각 읽어 문자열로 비교했다 — 토큰 200개 × 2모드 = 400건 중
  차이 0건. 추가된 건 `--palette-*` 10개뿐이다. 커스텀 프로퍼티의 계산값은 `var()`가 치환된
  값이라(예: 다크 `--card` = `oklch(20.5% 0 0)`) 참조로 바꿔도 같은 문자열이 나와야 한다.
- 비교가 실제로 틀린 곳을 잡는지 음성 대조: 결과 CSS의 `var(--palette-neutral-900)` 하나를
  `var(--palette-neutral-90)`로 망가뜨리자 `--primary`·`--color-primary`가 빈 값으로 바뀐
  2건이 잡혔다.
- `pnpm type-check`/`pnpm test`(141개 파일 1,590개)/`prettier --check` 통과

2026-11-25 실측 (범용 토큰을 원본에서 생성하도록 전환, 워크트리 `ds-tokens-stage2-source`, `main` `3b0451ad` 기준) —
직접 측정. 스크립트는 커밋하지 않았다(설치된 Tailwind의 내부 API를 쓴다).

- **빌드된 CSS 비교**: 바꾸기 전·후 커밋을 `git archive`로 따로 풀고, 설치된 Tailwind(`@tailwindcss/node`의 `compile`,
  `@tailwindcss/oxide`의 `Scanner` — PostCSS 플러그인이 쓰는 것과 같은 경로)로 진입 CSS를 각각 빌드했다. 클래스 후보도
  트리마다 따로 긁어, 새 파일이나 사라진 글자 때문에 생기거나 없어진 유틸리티까지 보이게 했다. 규칙(선택자 경로) 단위로
  선언을 비교한 결과:

  | 진입 CSS                                | 규칙 수(전 → 후) | 바뀐 규칙    | 전에만 있던 규칙 | 후에만 있는 규칙 |
  | --------------------------------------- | ---------------- | ------------ | ---------------- | ---------------- |
  | 앱 `src/app/globals.css`                | 1,167 → 1,157    | 7(모두 반경) | 11               | 1                |
  | 예제 앱 `examples/next/app/globals.css` | 268 → 268        | 3(모두 반경) | 0                | 0                |
  - 바뀐 규칙: 테마 층의 반경 변수 4개, 반경 유틸리티 5개(`sm`·`md`·`lg`·`xl`과 `sm:` 변형의 `lg`)가 계산식 대신
    `var(--radius-<단계>)`를 쓰고, `:root`의 `--radius`가 없어졌다. 예제 앱은 쓰는 반경 유틸리티가 `md` 하나이고, 전에는
    출력되지 않던 반경 변수 4개가 테마 층에 나온다(반경을 `@theme static`으로 낸다). 색·z-index·글자 크기 규칙은 선언이 한
    글자도 바뀌지 않았고 공통 규칙의 순서도 같다.
  - 전에만 있던 11개: 글자 크기 눈금 t2~t10·t12·t13의 유틸리티 클래스다. 코드에는 쓰는 곳이 없고 `design-tokens` skill의
    눈금 표에 클래스 이름이 적혀 있어 만들어지던 것이다(§10 첫 항목과 같은 현상). 표를 토큰 표 링크로 바꾸면서 사라졌다.
    카탈로그는 클래스가 아니라 변수(`@theme static`이라 늘 출력된다)를 읽어 그대로 그려진다.
  - 후에만 있는 1개: 계획 스냅샷(`docs/plans/2026-11-24-design-tokens-stage2.md`)에 글자 유틸리티에 변수를 괄호로 넘기는
    꼴을 클래스 그대로 적어 생긴 유령 유틸리티다. 쓰는 곳이 없어 화면 영향은 없다. 승인된 계획 원문이라 고치지 않았다
    (§10 "같은 문제가 이번엔 고칠 수 없는 자리에서 재발했다"와 같은 실수다).

- **브라우저 계산값**: 위 앱 빌드 CSS 둘을 Chromium(Playwright, `setContent`라 네트워크 요청 없음)에 올려 읽었다.
  - CSS에 선언된 사용자 지정 속성 287개의 `getComputedStyle` 문자열을 라이트와 `.dark`에서 비교: 차이 4건, 모두 반경이다
    (`--radius`가 없어졌고 `sm`·`md`·`xl`은 `calc(0.625rem - 4px)` 꼴이 `0.375rem` 꼴로 바뀌었다).
  - 패키지 토큰 100개를 탐침 요소의 실제 속성(배경색·반경·z-index·글자 크기·줄 높이·두께)에 입혀 읽은 계산값: 브라우저
    기본 글자 크기 16px에서 라이트·다크 모두 차이 0건.
  - 기본 글자 크기를 20px로 바꾸면(CDP `Page.setFontSizes`, 브라우저 설정에서 글자 크기를 키운 것과 같다) 반경 3단계만
    달라진다. 전에는 "기준 값(rem) ± 고정 px"이었고 이제는 전부 rem이라 글자 크기에 비례한다:

    | 단계 | 16px (전 = 후) | 20px 전 | 20px 후 |
    | ---- | -------------- | ------- | ------- |
    | `sm` | 6px            | 8.5px   | 7.5px   |
    | `md` | 8px            | 10.5px  | 10px    |
    | `lg` | 10px           | 12.5px  | 12.5px  |
    | `xl` | 14px           | 16.5px  | 17.5px  |

- **sRGB 밖 색 6개**: 라이트 `destructive`·`warning`·`success`, 다크 `destructive`·`info`·`warning`. OKLCH 값을 선형 sRGB로
  바꿔 성분이 0~1을 벗어나는지 임시 스크립트로 계산했다(2026-11-24). `oklch()`를 hex로 바꾸면 이 색들이 sRGB 안으로
  잘리므로 생성 스크립트가 숫자를 그대로 적는다(§5 "생성 스크립트가 직접 하는 일").
- **검사가 실제로 막는지**(고쳤다가 되돌림):
  - 원본의 반경 값만 고치고 `pnpm tokens`를 돌리면 CI 단계와 같은 `git status --porcelain <생성물 경로>`가 세 파일을 낸다.
  - 크기 자리에 글자(`"6px"`)를 넣거나, 없는 토큰을 가리키거나(`{palette.whit}`), 다크 파일에만 토큰을 두면 `pnpm tokens`가
    그 토큰의 경로와 이유를 대며 멈춘다.
  - `cn()` 등록에서 이름 하나를 빼면 `utils.test.ts`가 실패한다(`expected 'text-sm text-t1' to be 'text-t1'`).
- **검사 묶음**(같은 커밋, 잠자기를 막으려고 `caffeinate -dims`로 묶음): `pnpm check`, `pnpm test`(파일 219개, 테스트
  3,197개), `pnpm check:docs`, `pnpm build`, `pnpm build-storybook`, `pnpm test:storybook`(파일 60개, 테스트 218개), 예제 앱
  빌드, `pnpm test:e2e`(chromium·mobile-chrome 396개, 재시도 없음)가 모두 통과했다.
- **의존성 감사**: `pnpm audit`의 9건(설정으로 무시한 1건 포함)은 모두 전부터 있던 것이다. Style Dictionary도 경고가 걸린
  `glob` 13.0.7을 거친다 — [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4)의 제목은 _"AbortSignal
  취소 우회로 시간 초과 뒤에도 파일 시스템 탐색이 계속된다"_ (번역)이다. Storybook이 같은 판을 이미 써서 건수는 그대로이고
  감사 표에는 Storybook 경로만 나온다. 설치본 Style Dictionary 5.8.0은 설정에 `include`나 `source`(파일 목록)가 있을
  때만 이 함수를 부르고(`StyleDictionary.js`), 생성 스크립트는 원본을 `tokens` 객체로 넘겨 그 경로를 타지 않는다.

2026-11-26 실측 (의미 색이 모두 팔레트를 가리키게 함, 워크트리 `ds-tokens-stage2-palette`, `main` `9c4db298` 기준) — 직접
측정. 위 2026-11-25와 같은 임시 스크립트로, 바꾸기 전 커밋과 바꾼 작업 트리를 비교했다.

- **빌드된 CSS 비교**: 앱 진입 CSS는 규칙 1,157 → 1,157개, 예제 앱은 268 → 268개이고, 둘 다 전에만 있거나 후에만 있는 규칙이
  없다. 바뀐 규칙은 둘 다 `:root`와 `.dark` 두 개뿐이고 바뀐 선언은 모두 사용자 지정 속성이다. 팔레트 이름
  (`--palette-neutral-*` → `--palette-gray-*`), 새 팔레트 10개, 숫자 값이던 의미 색 11개(라이트 5, 다크 6)가 팔레트 별칭으로
  바뀐 것이다. 유틸리티 규칙은 한 글자도 바뀌지 않았다.
- **브라우저 계산값**: 앱 빌드 CSS 둘에서 사용자 지정 속성 304개의 `getComputedStyle` 문자열을 라이트·다크와 기본 글자 크기
  16px·20px, 네 조건에서 비교했다. 차이는 조건마다 26건이고 모두 팔레트다(옛 이름 8개가 없어지고 새 이름 18개가 생겼다).
  패키지 토큰 110개를 탐침 요소의 실제 속성에 입혀 읽은 값도 차이 18건이 모두 전에 없던 팔레트 이름이다. 의미 색·반경·겹침
  순서·글자 토큰은 네 조건 모두 차이 0건이다. 다크 표본(`--destructive` = `oklch(0.704 0.191 22.216)`)이 라이트와 다른 값인
  것도 확인했다(비교가 빈 것이 아니다).
- **검사가 실제로 막는지**(고쳤다가 되돌림): 의미 색 `info`의 값을 숫자로 적거나 다른 의미 색(`{color.primary}`)을 가리키게
  하면 `pnpm tokens`가 `[tokens] color.info: 의미 색은 값을 직접 적지 않고 팔레트를 가리킨다(…)`로 멈춘다. 되돌린 뒤
  생성물은 검사 때와 같다.
- **검사 묶음**(같은 작업 트리, `caffeinate -dims`로 묶음): 생성물 최신성(`pnpm tokens` 뒤 세 파일이 같음), `pnpm check`,
  `pnpm test`(파일 222개, 테스트 3,208개), `pnpm check:docs`, `pnpm build`, `pnpm build-storybook`, 예제 앱 빌드,
  `pnpm test:storybook`(파일 60개, 테스트 218개), `pnpm test:e2e`(chromium·mobile-chrome 396개, 재시도 없음)가 모두 통과했다.

2026-11-26 실측 (시간·곡선 토큰, 워크트리 `ds-tokens-stage2-motion`, `main` `4372577a` 기준) — 직접 측정. 위와 같은 임시
스크립트로 바꾸기 전 커밋과 바꾼 작업 트리를 비교했다. 규칙 비교가 못 보는 열림·닫힘 시간과 JS 타이머는 임시 브라우저 스펙으로
따로 봤다.

- **빌드된 CSS 비교**: 앱 진입 CSS는 규칙 1,157 → 1,162개이고 공통 규칙의 순서는 같다.
  - 옛 클래스와 새 토큰 클래스의 짝 7개(시간 4, 곡선 3)는 `var()`를 풀어 쓴 선언이 같다. 시트 곡선만 쉼표 뒤 띄어쓰기가
    다르고, 아래 계산값은 같다.
  - 옛 규칙 가운데 150ms·600ms 둘은 없어졌다. 200ms·300ms, Tailwind 기본 곡선 둘, 대괄호로 적은 시트 곡선은 남는다. 고치지
    않는 기록(CHANGELOG, `docs/DECISIONS.md`, 계획 스냅샷)과 `motion-ux` skill의 인용에 그 글자가 있어서다(§10 첫 항목과
    같은 현상). 쓰는 곳이 없어 화면 영향은 없다.
  - 짝으로 설명되지 않는 규칙은 전·후 모두 0개다.
  - 선언이 바뀐 규칙은 테마 층의 `:root, :host` 하나다. Tailwind 기본 시간·곡선 변수 둘이 숫자 대신 토큰을 가리키고(풀어
    쓴 값은 150ms, `cubic-bezier(0.4, 0, 0.2, 1)`로 그대로다), 토큰 변수가 더해졌다.
  - 그 뒤 카탈로그에 `Motion` 스토리를 더하고 다시 비교하면 1,162 → 1,165개다. 더해진 3개는 그 스토리의 재생 예시가 쓰는
    클래스(대괄호로 적은 전환 속성 하나, 동작 줄이기 꺼짐·켜짐 변형 하나씩)다. 스토리 파일도 앱 CSS의 스캔 범위라서 생기고,
    앱 화면에서는 쓰지 않는다. 다른 규칙의 선언과 순서는 그대로다.
  - 예제 앱은 268 → 273개다. 짝 1개(300ms → d6)는 같다. 짝 없이 새로 생긴 것은 유틸리티 규칙 4개(d4, 곡선 셋)와
    `@property --tw-ease`다. 패키지 토큰 CSS의 `@source '..'`가 훑는 패키지 안 테스트·주석의 글자에서 생겼다. 예제 앱은
    빌드만 하고 배포하지 않는다.
- **브라우저 계산값**: 앱 빌드 CSS 둘을 Chromium(`setContent`라 네트워크 요청 없음)에 올렸다. 쓰는 곳의 클래스 조합 13개를
  전은 옛 클래스, 후는 토큰 클래스로 두고 `transition-*`·`animation-*` 계산값과 tw-animate 변수(진입 이동량, 퇴장 확대값)를
  읽었다. 동작 줄이기 꺼짐·켜짐 모두 13/13이 같다. 시간은 조합에 따라 0.15·0.2·0.3·0.6s로 다르게 읽혀 빈 비교가 아니고,
  동작 줄이기를 켜면 퇴장 확대값이 0.95에서 1이 된다(전·후 같다).
- **열림·닫힘 시간과 타이머**(임시 Playwright 스펙, e2e 모킹이라 운영 요청 없음, 커밋하지 않음):

  | 확인                    | 결과                                                                                              |
  | ----------------------- | ------------------------------------------------------------------------------------------------- |
  | 로그인 대화상자         | 내용은 열림·닫힘 200ms, 딤은 150ms. 닫기 시작 241ms 뒤 DOM에서 빠진다                             |
  | 삭제 확인창             | 같은 시간이다. 216ms 뒤 DOM에서 빠지고, 목록에서 지우는 타이머(d6, 300ms)는 그 뒤다               |
  | 맨 위로 버튼            | 0.2s로 사라지고 209ms 뒤 DOM에서 빠진다(타이머 d4)                                                |
  | 해시로 이동한 댓글 강조 | 나타남은 0.2s·`(0, 0, 0.2, 1)`. 1,598ms 뒤 0.6s로 바뀌고, 그 600.6ms 뒤 클래스를 뗀다(타이머 d12) |
  | 폰 크기(393×727) 토스트 | 위 가운데에 뜨고 가로 16~377px·세로 16~70px로 화면 안이다                                         |

  딤 150ms는 이 PR 전부터 그렇다. 데스크톱 대화상자의 딤에는 시간 클래스가 없어 tw-animate 기본값으로 움직이고, 내용보다
  50ms 먼저 끝난다(§5 "시간과 곡선"의 "못 잡는 것"). 이 딤은 #694(2026-11-26)에서 대화상자·확인 창의 딤에
  `duration-d4`를 붙여 창과 같은 0.2s로 맞췄다(브라우저 계산값, Storybook). 모바일 시트의 시간(딤과 시트 모두 300ms·시트 곡선)과 실제 화면의
  동작 줄이기는 따로 스펙을 쓰지 않고 기존 e2e(`e2e/bookmark-sheet-motion.mobile.spec.ts`, `e2e/reduced-motion.spec.ts`)로
  갈음했다. 둘 다 아래 검사 묶음에서 통과했다.

- **검사가 실제로 막는지**(고쳤다가 되돌림):
  - 생성 스크립트의 시간 테마 이름을 `--duration-`으로 바꾸면 `src/test/tailwind-motion-theme.test.ts`의 6개(토큰 5개와
    기본값 1개)가 실패한다.
  - `cn()`의 시간 등록에서 첫 이름(d3)을 빼면 `utils.test.ts`가 실패한다.
  - 린트 규칙이 막는 기본 곡선에서 `linear`를 빼면 규칙 테스트 1개가 실패한다.
- **운영 번들**: `pnpm build`의 JS에 전체 토큰 목록은 없다. `cn()`이 읽는 이름 목록과, 타이머가 읽는 `DURATION_MS`의 쓰는 값
  셋(d4·d6·d12)만 들어간다.
- **검사 묶음**(같은 작업 트리, `caffeinate -dims`로 묶음): 생성물 최신성(`pnpm tokens` 뒤 세 파일이 같음), `pnpm check`,
  `pnpm test`(파일 224개, 테스트 3,249개), `pnpm check:docs`, `pnpm build`, `pnpm build-storybook`, 예제 앱 빌드,
  `pnpm test:storybook`(파일 60개, 테스트 218개), `pnpm test:e2e`(chromium·mobile-chrome 396개, 재시도 없음)가 모두 통과했다.
  카탈로그를 더한 뒤에는 `pnpm test:storybook`(파일 60개, 테스트 219개)을 다시 돌려 통과했다. 재생 예시는 Storybook 화면에서
  재생·되돌리기와 동작 줄이기(점이 움직이지 않고 흐려지기만 함, 계산값 `translate: none`·`opacity: 0.3`)를 확인했다.

2026-11-27 실측 (그림자 토큰, 워크트리 `ds-tokens-stage2-shadow`, `main` `fe73e373` 기준) — 직접 측정. 위와 같은 임시
스크립트로 바꾸기 전 커밋과 바꾼 작업 트리(카탈로그 스토리 포함)를 비교했다.

- **빌드된 CSS 비교**: 앱 진입 CSS는 규칙 1,165 → 1,169개이고 공통 규칙의 순서는 같다.
  - 옛 클래스와 토큰 클래스의 짝 7개(변형이 붙은 것 3개 포함)는 선언이 표기만 다르다. 색은 `rgb(0 0 0 / 0.1)`과
    `oklch(0 0 0 / 10%)`, 0은 `0`과 `0px`이다. 이 둘을 맞추면 7개 모두 같고, 아래 픽셀 비교에서 같은 그림으로 그려진다.
  - 옛 규칙 가운데 셋(`xs`·`md`의 기본 규칙, 토스트 그룹 변형)은 없어졌다. 넷(`sm`·`lg`의 기본 규칙, `md`의 hover 변형,
    `lg`의 `hover-or-open` 변형)은 남는다. 고치지 않는 기록(지난 릴리즈의 CHANGELOG, 계획 스냅샷 `2026-09-21`·`2026-09-24`)에
    그 글자가 있어서다(§10 첫 항목과 같은 현상). 쓰는 곳이 없어 화면 영향은 없다.
  - 짝으로 설명되지 않는 규칙은 전·후 모두 0개다. 카탈로그 `Shadow` 스토리는 인라인 `style`로 그려 규칙을 더하지 않는다.
  - 선언이 바뀐 규칙은 테마 층의 `:root, :host` 하나이고, 토큰 변수 4개가 더해졌다.
  - 예제 앱은 273 → 275개다. 짝 2개는 표기를 맞추면 같다. 짝 없이 새로 생긴 것은 이름 없는 그림자와 그림자를 없애는 규칙
    2개다(§5 "그림자"의 "못 잡는 것").
- **픽셀 비교**(임시 Playwright 스크립트, `setContent`라 네트워크 요청 없음): 짝 4개의 전 값(Tailwind 4.3.5 `theme.css`)과
  후 값(생성 CSS)을 같은 상자에 입혀 밝은 바탕(`oklch(1 0 0)`)과 어두운 바탕(`oklch(0.145 0 0)`)에서 찍었다. 8쌍 모두
  스크린샷 바이트가 같다. 바탕만 찍은 화면과 넷째 단계 그림자를 그린 화면은 달라서 빈 비교가 아니다. 계산값
  (`getComputedStyle`)은 색 표기만 `rgba(0, 0, 0, 0.1)`과 `oklch(0 0 0 / 0.1)`로 다르다.
- **Storybook 계산값**(빌드한 Storybook): 외곽선 버튼·입력칸·체크박스·스위치는 `oklch(0 0 0 / 0.05) 0px 1px 2px 0px`, 카드는
  층 두 개인 `s2` 값, 스위치 손잡이는 `s4` 값이다. 이미지 보기 대화상자에는 `shadow-none`만 남고(`cn()`이 부품의 `shadow-s4`를
  지운다) 그림자는 투명이다. 카탈로그 `Shadow` 스토리는 네 단계를 깊이 순서로 보인다.
- **검사가 실제로 막는지**(고쳤다가 되돌림):
  - 생성 스크립트의 그림자 변수 이름을 `--box-shadow-`로 바꾸거나 블록을 일반 `@theme`으로 바꾸면
    `src/test/tailwind-shadow-theme.test.ts`의 4개가 실패한다.
  - `cn()`에 등록하기 전에는 `utils.test.ts`의 새 병합 테스트 4개가 실패했다(`shadow-s4 shadow-none`이 둘 다 남는다).
  - 린트 규칙에서 앞 글자 조건(다른 유틸리티의 일부가 아닌지)을 빼면 규칙 테스트 1개가, 막는 이름에서 `lg`를 빼면 3개가
    실패한다.
  - 원본 값을 층 배열이 아닌 값, 음수 흐림, `em` 단위로 바꾸면 `pnpm tokens`가 토큰 경로를 대며 멈춘다. 되돌린 뒤 생성물은
    같다.
  - 이름 없는 그림자를 막는 조건을 넣기 전에는 새 규칙 테스트 4개(다른 클래스와 함께, 변형, 투명도, 템플릿 문자열)가 실패했다.
    한 낱말 예외를 빼면 `'shadow'` 한 낱말의 허용 테스트 1개가 실패한다.
- **운영 번들**: `pnpm build`의 JS에는 `cn()` 설정의 그림자 이름 목록만 들어가고, 토큰 목록·설명은 들어가지 않는다.
- **검사 묶음**(같은 작업 트리, `caffeinate -dims`로 묶음): 생성물 최신성(`pnpm tokens` 뒤 세 파일이 같음), `pnpm check`,
  `pnpm test`(파일 226개, 테스트 3,285개), `pnpm check:docs`, `pnpm build`, `pnpm build-storybook`, 예제 앱 빌드,
  `pnpm test:storybook`(파일 60개, 테스트 220개), `pnpm test:e2e`(chromium·mobile-chrome 396개, 재시도 없음)가 모두 통과했다.
  그 뒤 린트 규칙에 이름 없는 그림자를 더하고 `pnpm check`, `pnpm test`(테스트 3,289개), `pnpm check:docs`를 다시 돌려
  통과했다. 앱 CSS는 그 전과 바이트까지 같다.

2026-11-27 실측 (역할 간격 토큰, 워크트리 `ds-tokens-stage2-spacing`, `main` `d328dacc` 기준) — 직접 측정. 위와 같은 임시
스크립트로 바꾸기 전 작업 트리와 바꾼 작업 트리(카탈로그 스토리 포함)를 비교했다.

- **빌드된 CSS 비교**: 앱 진입 CSS는 규칙 1,169 → 1,170개이고 공통 규칙의 순서는 같다.
  - 새 규칙은 칩 간격 클래스 하나(`gap: var(--spacing-between-chips)`)다. 선언이 바뀐 규칙은 테마 층의 `:root, :host` 하나이고
    토큰 변수 1개가 더해졌다. 옮기기 전의 숫자 간격 규칙은 칩 줄 밖에서도 써서 그대로 남는다.
  - 옛 클래스와 토큰 클래스의 짝은 선언 글자가 다르다(`calc(var(--spacing) * 2)`와 변수). 그림자처럼 표기만 맞춰 같다고 볼 수
    없어, 같은 값인지는 아래 계산값과 컴파일 테스트로 보였다.
  - 예제 앱은 275 → 275개이고 테마 변수 하나만 더해졌다. 토큰 설명·병합 테스트·`cn()` 주석에 클래스 이름을 글자 그대로 적지
    않아(§5 "시간과 곡선"의 "못 잡는 것") 새 유틸리티 규칙이 생기지 않았다.
- **브라우저 계산값**(임시 Playwright 스크립트, `setContent`라 네트워크 요청 없음): 전 CSS의 숫자 간격과 후 CSS의 칩 간격을
  너비 240px 칩 줄(칩 7개, 3줄로 줄바꿈)에 입혔다. 루트 글자 크기 16px에서 가로·세로 간격이 모두 8px, 20px에서 모두 10px로
  전후가 같고, 칩 7개의 위치·크기도 같다. 간격 클래스를 뺀 줄은 칩 위치가 달라 빈 비교가 아니다.
- **Storybook 계산값**(빌드한 Storybook을 네트워크 없이 띄움): 동작 칩 `CategoryColors`, 필터 칩 `ActiveVariants`의 칩 줄과
  카탈로그 `Spacing` 견본이 16px에서 8px, 20px에서 10px다. 피드 카드·필터는 스토리가 없어 병합 뒤 운영 화면에서 본다. 카드를
  불러오는 동안의 골격은 잠깐만 보여 운영에서 잡기 어렵고, 같은 클래스 하나를 쓰므로 위 칩 줄 계산값으로 갈음한다.
- **검사가 실제로 막는지**(고쳤다가 되돌림):
  - `cn()`에 등록하기 전에는 `utils.test.ts`의 새 병합 테스트 1개가 실패했다(숫자 간격과 칩 간격이 둘 다 남는다).
  - 생성 스크립트의 간격 변수 이름을 `--space-`로 바꾸면 `src/test/tailwind-spacing-theme.test.ts`의 2개가 실패한다. 되돌린 뒤
    생성물은 같다.
- **운영 번들**: `pnpm build`의 JS에는 `cn()` 설정의 간격 이름 목록과 쓰는 곳의 클래스 글자만 들어가고, 토큰 설명은 들어가지
  않는다.
- **검사 묶음**(같은 작업 트리, `caffeinate -dims`로 묶음): 생성물 최신성(`pnpm tokens` 뒤 세 파일이 같음), `pnpm test`(파일
  227개, 테스트 3,294개), Claude 훅·git 훅 회귀 테스트, `pnpm check:docs`, `pnpm build`, `pnpm build-storybook`, 예제 앱 빌드,
  `pnpm test:storybook`(파일 60개, 테스트 221개), `pnpm test:e2e`(chromium·mobile-chrome 396개, 재시도 없음)가 통과했다.
  `pnpm check`는 이 문서와 로드맵의 표 정렬(Prettier)에서 실패했고, 서식을 맞춘 뒤 `format:check`·`check:deps`를 다시 돌려
  통과했다(타입 검사와 린트는 첫 실행에서 통과).

2026-11-27 실측 (색 이름, 워크트리 `ds-tokens-stage2-color-names`, `main` `f42366d0` 기준) — 직접 측정. 위와 같은 임시
스크립트로 바꾸기 전 커밋과 바꾼 작업 트리(카탈로그 스토리 포함)를 비교했다.

- **토큰 값 비교**(임시 스크립트, 옛 생성 목록과 새 생성 목록의 별칭을 끝까지 풀어 맞춤): 옛 이름 27개의 라이트·다크 최종
  값이 모두 같다. 팔레트 20개(변수 이름만 바뀜)와 다른 축의 토큰 76개도 같고, 새 이름 32개가 더해졌다.
- **빌드된 CSS 비교**: 앱 진입 CSS는 규칙 1,170 → 1,170개, 예제 앱은 275 → 275개다. 둘 다 전에만 있거나 후에만 있는 규칙이 없고
  공통 규칙의 순서도 같다.
  - 바뀐 규칙은 둘 다 `:root`와 `.dark` 두 개이고, 바뀐 선언은 모두 사용자 지정 속성이다. 앱은 `:root`에서 56개가 빠지고 88개가
    더해졌고, `.dark`에서 39개가 빠지고 58개가 더해졌다. 팔레트 변수 이름, 새 의미 색, 옛 이름이 값 대신 의미 색을 가리키게 된 것,
    `.dark`에 다시 적은 별칭이다. 유틸리티 규칙은 한 글자도 바뀌지 않았다.
  - 바이트는 앱 124,904 → 129,343, 예제 앱 34,985 → 39,184다(늘어난 변수 선언만큼).
  - 구현 중에 두 번 규칙이 하나씩 늘었다. 예제 앱은 병합 테스트에 옛 이름 테두리 클래스를 글자 그대로 적어서, 앱은 이 문서 §5에
    선 유틸리티 이름(안쪽 링)을 글자 그대로 적어서다. 조각으로 이어 만들거나 풀어 쓴 뒤 다시 비교한 값이 위 숫자다(§10 첫 항목과
    같은 현상).
- **브라우저 계산값**(임시 Playwright 스크립트, `setContent`라 네트워크 요청 없음): 앱 빌드 CSS 둘을 라이트, `html.dark`, 라이트
  문서 안쪽 요소의 `.dark` 세 조건에 올렸다.
  - 전 CSS의 `:root`·`.dark`가 선언한 사용자 지정 속성 82개(팔레트는 새 이름과 짝지음)와, 옛 이름 색 클래스 59개를 요소에 입혀
    읽은 색 속성(배경·글자·테두리·외곽선·링 색 등)이 세 조건 모두 차이 0건이다.
  - 새 이름 32개는 안쪽 `.dark`의 값이 `html.dark`의 값과 같다. 그중 23개는 라이트와 다크 값이 달라 빈 비교가 아니다.
  - 음성 대조: 후 CSS의 `.dark`에서 `--background` 한 줄을 지우면 `html.dark`는 그대로이고, 안쪽 `.dark`에서만 변수 1개와 클래스
    2개가 라이트 값으로 바뀐다(§5 "색 이름"의 "안쪽 `.dark`").
- **검사가 실제로 막는지**(고쳤다가 되돌림):
  - 원색 린트의 앞 경계를 `\b`로 되돌리면 규칙 테스트의 허용 2개(새 이름)가 실패한다.
  - 원색 린트의 유틸리티 목록에 하이픈으로 이어진 넷(§5 "색 이름"의 원색 린트 고침)을 적기 전에는 그 넷의 막힘 테스트 4개가
    실패했다(테스트를 먼저 쓰고 고침).
  - 짝 린트에서 선 유틸리티를 배경 종류로 옮기면 규칙 테스트 8개가 실패한다.
  - 의미 색 이름 하나를 `cn()`의 글자 크기 묶음에 등록하면 `utils.test.ts`가 실패한다.
  - 생성 스크립트에서 `.dark`에 별칭을 다시 적는 부분을 빼면 `src/test/tailwind-color-theme.test.ts`의 104개 중 17개가
    실패한다. `.dark`의 별칭 20개 가운데 다크 파일에 따로 적지 않고 다시 적던 수다(팔레트를 가리키는 셋은 다크 파일에 있다).
  - 옛 이름이 다른 옛 이름을 가리키게 하면 `pnpm tokens`가 `[tokens] shadcn.scrim: 옛 shadcn 이름은 값을 직접 적지 않고 의미 색을
가리킨다(…)`로 멈춘다.
  - 모두 되돌린 뒤 생성물은 바꾸기 전과 바이트까지 같다.
- **Storybook 화면**(빌드한 Storybook을 네트워크 없이 띄움): 카탈로그 `Colors`가 라이트·다크 모두 의미 색 세 묶음(글자 14, 배경
  12, 선 6)을 먼저 보이고, 옛 이름 묶음 제목에는 "(옛 shadcn 이름)"이 붙는다. 같은 화면에서 탐침에 입힌 카드 배경(`bg.layer-default`)의
  계산값이 라이트 `oklch(1 0 0)`, 다크 `oklch(0.205 0 0)`이다.
- **검사 묶음**(같은 작업 트리, `caffeinate -dims`로 묶음): 생성물 최신성(`pnpm tokens` 뒤 세 파일이 같음), `pnpm test`(파일
  231개, 테스트 3,500개), Claude 훅·git 훅 회귀 테스트, `pnpm check:docs`, `pnpm build-storybook`, 예제 앱 빌드,
  `pnpm test:storybook`(파일 60개, 테스트 221개), `pnpm test:e2e`(chromium·mobile-chrome 396개, 재시도 없음)가 통과했다.
  `pnpm check`와 `pnpm build`는 패키지 타입 검사에서 실패했다. 병합 테스트가 배열을 구조 분해해 `noUncheckedIndexedAccess`에서
  `string | undefined`가 됐다(Vitest는 타입을 보지 않아 테스트 실행은 통과했다). 고친 뒤 `pnpm check`, 그 테스트 파일, `pnpm build`,
  예제 앱 빌드를 다시 돌려 통과했다. 계획 대조 뒤 원색 린트(하이픈 유틸리티)와 문서를 고치고 생성물 최신성, `pnpm check`,
  `pnpm check:docs`, `pnpm test`(파일 231개, 테스트 3,504개), 빌드된 CSS 비교(앱 1,170 → 1,170, 예제 앱 275 → 275)를 다시 돌려
  통과했다.

2026-11-28 실측 (색 이름 앱 층 옮기기, 워크트리 `ds-tokens-pr7-app-color-names`, `main` `745c3423` 기준) — 직접 측정. 위와 같은
임시 스크립트로 바꾸기 전 커밋과 바꾼 작업 트리를 비교했다.

- **옮긴 범위**(임시 스캔 스크립트, 유틸리티 29종 × 옛 이름 27개를 변형·투명도 수식자와 함께 찾음): 바꾸기 전 앱 층(`src/shared`
  밖)에서 313곳, 47개 파일이다. 테스트의 클래스 단언 17곳과 `globals.css`의 `@apply` 5곳이 들어 있다. 계획이 센 311곳(테스트·스토리
  제외, 네 층)과 게이트 3이 센 312곳은 센 방법이 기록에 없어 같은 방법으로 다시 셀 수 없었다. 그래서 빠뜨린 곳이 없다는 근거는 개수가
  아니라 린트다. 바꾼 뒤 같은 스캔과 옛 이름 린트가 앱 층·e2e에서 0곳을 낸다(규칙 테스트의 샘플 문자열은 린트 대상 밖). 스캔과 린트가
  모두 못 보는 임의 값 안의 변수 참조는 따로 검색했다. 계획 대조 뒤에 `globals.css`의 진행 표시줄 그림자가 옛 이름 변수를 읽는 것을
  찾아 같은 값의 새 변수로 옮겼고, 다시 검색해 앱 층에 0곳이다.
- **빌드된 CSS 비교**: 앱 진입 CSS는 규칙 1,083 → 1,128개, 바이트 105,708 → 111,163이다. 선언이 바뀐 규칙은 5개다. body, 진행
  표시줄 막대·끝 그림자·스피너는 같은 값의 새 변수를 읽고, 테마 층 `:root`에는 그림자가 읽는 새 변수 선언 하나가 더해졌다. 그림자 색은
  바꾸기 전 CSS와 라이트 `oklch(0.205 0 0)`, 다크 `oklch(0.922 0 0)`으로 같다(임시 Playwright 스크립트). 빠진 45개는 앱 층만 쓰던 옛 이름 규칙과, `design-tokens` skill 색 표에만 글자 그대로 있던
  규칙 5개(코드에서 쓰는 곳 없음)다. 더해진 90개는 새 이름 규칙과, 공용 UI가 계속 쓰는 옛 이름 규칙이 선택자 묶음에서 갈라져 나온
  것이다. 예제 앱 진입 CSS는 바이트까지 같다(34,754바이트, 패키지에서 바뀐 두 파일만 잠시 `main` 판으로 돌려 빌드해 비교).
  - 구현 중에 문서를 고치자 규칙이 다시 늘었다. skill 색 표, 이 문서 §1 그림과 용어 사전에 새 이름 클래스를 글자 그대로 적어서다(§10
    첫 항목과 같은 현상). skill 표는 복사해 쓰라고 둔 표라 앱 CSS가 그 폴더를 훑지 않게 했고(`globals.css`의 `@source not`, 토큰 표
    문서와 같은 방식), 이 문서는 글을 고쳤다. 위 숫자는 고친 뒤 값이다.
- **브라우저 계산값**(임시 Playwright 스크립트, `setContent`라 네트워크 요청 없음): 옛·새 짝 54개를 라이트·다크에서 요소에 입혀
  읽은 색 속성 108건 가운데 차이는 하나다. 최근 검색 드롭다운의 고른 줄 글자(옛 강조 글자 → fg.neutral)가 라이트에서
  `oklch(0.205 0 0)` → `oklch(0.145 0 0)`이 됐고(사용자 결정), 빈 값은 없다. 실제 앱 빌드(`vite preview`, 외부·API 요청을 모두 막음)에서
  고른 줄을 다시 읽어 글자 `oklch(0.145 0 0)`, 배경 `oklch(0.97 0 0)`을 확인했다.
- **검사가 실제로 막는지**(고쳤다가 되돌림): 옛 이름 린트의 목록에서 링 하나를 빼면 규칙 테스트 2개가 실패한다. 앱 층 파일 하나를
  디스크에서 옛 이름으로 되돌리면 `pnpm lint`가 `custom-tailwind/no-legacy-color`로 막는다.
- **검사 묶음**(같은 작업 트리, `caffeinate -dims`로 묶음): 생성물 최신성(`pnpm tokens` 뒤 세 파일이 같음), `pnpm check`,
  `pnpm test`(파일 232개, 테스트 3,518개), Claude 훅·git 훅 회귀 테스트, `pnpm check:docs`, `pnpm build`, `pnpm build-storybook`,
  예제 앱 빌드, `pnpm test:storybook`(파일 60개, 테스트 221개), `pnpm test:e2e`(chromium·mobile-chrome 396개, 재시도 없음)가
  통과했다. 규칙 비교가 못 보는 것(동작 줄이기, 토스트 위치, 열림·닫힘 시간, JS 타이머)은 임시 브라우저 스펙을 따로 만들지 않고 기존
  e2e로 갈음했다. 이 PR이 JS에서 바꾼 것은 댓글 강조 타이머가 붙이고 떼는 클래스 문자열뿐이고, `e2e/comment-icon-scroll.spec.ts`가
  그 경로를 본다.

2026-11-28 실측 (Button 파일럿과 부품 토큰, 워크트리 `ds-tokens-pr8-button-pilot`, `main` `5d9464d7` 기준) — 직접 측정. 임시
스크립트는 모두 저장소 밖(세션 스크래치패드)에 뒀다.

- **두 방식 비교**(게이트 4 자료): 같은 원본으로 당근식(레시피로 굳힘)과 토스식(`:root`·`.dark`의 부품 변수 68줄을 Button이 읽음)을
  만들어, 기준·당근식·토스식을 각각 Storybook 정적 빌드와 앱 빌드로 쟀다.
  - 화면: Button 스토리 11개의 버튼 26개를 보통·호버·키보드 포커스, 라이트·다크에서 계산 스타일 20개 속성씩, 모두 1,560값을
    읽었다(Playwright, 정적 빌드를 로컬에서 띄움). 당근식은 0곳, 토스식은 2곳이 달랐다. 다크 outline·icon 버튼의 포커스 테두리다.
    지금은 다크 테두리 클래스가 CSS에서 뒤에 와서 포커스 테두리를 이기는데, 변수 방식은 다크 클래스가 없어 포커스 쪽이 이겼다.
  - 앱 진입 CSS(`vite build`, `gzip -9`): 기준 111,163바이트(gzip 18,121), 당근식 113,230(18,293), 토스식 120,638(19,095).
  - 쓰는 쪽 덮어쓰기: Button 여는 태그 95곳에서 `className`으로 색을 덮는 곳 28곳, `style`을 넘기는 곳 0곳이다. 토스식이면 다크에서
    결과가 달라지는 곳이 하나 있었다(버전 화면 outline 버튼의 투명 배경이 지금은 다크 배경 클래스에 진다).
  - Tailwind 4.3.5가 변수만 받은 유틸리티를 무엇으로 푸는지는 설치본 `dist/lib.js`를 읽었다. 값 종류 추론 함수가 `var(`로 시작하는
    값에 종류를 주지 않아 유틸리티마다 기본값으로 간다. 글자(text)와 링(ring)은 색, 글자 두께(font)는 두께, 그림자는 그림자다.
    그래서 글자 크기 변수에는 length 종류 표시가 필요했다.
- **최종 상태**(당근식 + 포커스·오류 표시를 새 색 이름으로): 같은 1,560값이 기준과 모두 같다. 앱 진입 CSS는 114,429바이트(gzip
  18,370)다. 늘어난 것은 새 이름 규칙이다. 공용 UI의 다른 부품이 아직 옛 이름을 써서 옛 규칙도 남는다.
- **쓰는 쪽 클래스 병합**(임시 스크립트, 바꾸기 전 정의와 지금 레시피를 같은 `cn()`에 넣음): 앱의 Button 95곳에서 쓰는 쪽 클래스가
  살아남는지 지워지는지가 모두 같다. 지워지는 바탕 클래스 수가 다른 19곳을 모두 읽었다. 이유는 두 가지다. 하나는 바탕의 글자 크기
  클래스 하나가 크기·줄 높이 임의 값 둘이 된 것이고, 쓰는 쪽이 글자 크기를 주면 둘 다 지워진다. 다른 하나는 쓰는 쪽이 바탕과 같은
  옛 이름 클래스를 다시 적은 곳이다. 그런 곳은 바탕 쪽이 이제 새 이름이라 지워진 것으로 세진다.
- **검사가 실제로 막는지**(고쳤다가 되돌림): 다른 atom(spinner)과 앱 화면 하나에 레시피 import를 넣으면 `pnpm check:deps`가 두 규칙으로
  하나씩, 모두 2건을 막는다. 하위 폴더를 받는 첫 정규식은 dependency-cruiser 18.7.2가 안전하지 않은 정규식이라며 실행을 멈춰 다른
  꼴로 바꿨다(§5 "부품 토큰"의 설정 주석). 생성 스크립트의 세 검사도 원본을 하나씩 고쳤다가 되돌려 멈추는 것을 봤다. 부품 색이
  팔레트를 가리키면 "의미 색을 가리킨다", 값으로 적은 크기에 투명도를 붙이면 "별칭에만 붙인다", 표에 없는 속성 이름이면 "클래스로
  바꿀 규칙이 없는 속성"으로 멈춘다. 원본만 고치고 생성물을 그대로 두면 CI 생성물 최신성 확인과 같은 `git status` 명령에 레시피
  파일이 잡힌다.
- **빌드된 CSS 규칙 비교**(PR 7과 같은 임시 스크립트): 앱 진입 CSS는 규칙 1,128 → 1,151개이고 선언이 바뀐 규칙은 없다. 빠진 4개는
  Button만 쓰던 옛 이름의 호버 배경 규칙이고, 더해진 27개는 레시피의 새 이름 규칙이다. 예제 앱 진입 CSS는 247 → 255개, 34,754 →
  36,259바이트다. Button의 옛 이름 규칙 27개가 새 이름 규칙 35개로 바뀌었고(예제 앱은 다른 부품이 쓰는 옛 이름이 적어 더 많이 빠진다),
  선언이 바뀐 것은 Tailwind의 속성 초기값 목록에 줄 높이 변수 하나가 더해진 것뿐이다(줄 높이 임의 값 클래스가 새로 생겨서).
  - 정정: 처음 돌린 예제 앱 빌드는 이 PR의 Button이 아니라 워크트리를 만들 때의 Button을 빌드했다. 예제 앱은 패키지를 설치할 때
    만든 복사본으로 쓰는데(`injected`, [원칙 문서 §1.5](./DESIGN-SYSTEM-PRINCIPLES.md)) 그 뒤 고친 파일은 복사본에 들어가지 않는다.
    `pnpm install --frozen-lockfile`로 복사본을 다시 만든 뒤 위 비교를 했다(§10). PR 7의 "예제 앱 CSS는 바이트까지 같다"도 같은 꼴로
    잰 것이다. 다만 PR 7 직전 `main`의 예제 앱 CSS(PR 7 세션에 보관한 파일)와 PR 7 뒤 `main`으로 새로 만든 복사본의 CSS가 규칙·바이트
    모두 같아(247개, 34,754바이트) 결론은 맞다.
- **검사 묶음**(같은 작업 트리, `caffeinate -dims`로 묶음): 생성물 최신성(`pnpm tokens`를 한 번 더 돌려도 변경 없음), `pnpm check`,
  `pnpm test`(파일 232개, 테스트 3,518개), `pnpm check:docs`, `pnpm build`, `pnpm build-storybook`, `pnpm test:storybook`(파일 60개,
  테스트 221개), 예제 앱 빌드(복사본을 다시 만든 뒤), `pnpm test:e2e`(chromium·mobile-chrome 396개, 재시도 없음)가 통과했다. 규칙
  비교가 못 보는 것(동작 줄이기, 토스트 위치, 열림·닫힘 시간, JS 타이머)은 임시 브라우저 스펙을 만들지 않았다. 이 PR은 전환 클래스와
  JS를 바꾸지 않았고, 위 Storybook 계산값이 호버·포커스·다크를 봤다.

2026-11-28 실측 (Phase 5b 기반, 워크트리 `ds-tokens-pr9-phase5b-base`, `main` `504cfcad` 기준) — 직접 측정. 기준 빌드는 같은 커밋을
스크래치패드의 임시 워크트리에 받아 만들었고, 임시 스크립트도 저장소 밖에 뒀다. 부품 파일은 바꾸지 않았다.

- **생성기 시험**(패키지의 생성 스크립트와 원본을 스크래치패드에 복사해 시험 부품을 더함): 부위가 둘(root·label)이고 레시피 파일
  이름을 확장에 적은 부품에서 레시피가 부위별 묶음으로 나오고, 다크 값은 그 부위의 다크 변형 클래스가 된다. 막아야 하는 다섯 경우
  — 폴더에 있는데 모드 파일에 등록하지 않은 파일, 다크 파일만 등록하지 않은 경우, 부위 있는 토큰과 없는 토큰을 섞은 경우, 부위 아래
  칸이 셋 밖인 경우, 맨 위 그룹이 파일 이름과 다른 경우 — 에서 모두 어느 파일·토큰인지 짚고 멈췄다. 실제 저장소에서 `pnpm tokens`를
  두 번 돌려 Button 레시피가 바이트까지 그대로이고 두 번째 실행 뒤 바뀐 파일이 없음을 봤다.
- **검사가 실제로 막는지**(고쳤다가 되돌림): `src/shared/ui`의 atom 하나와 앱 화면 하나에 Button 레시피 import를 넣으면
  `pnpm check:deps`가 두 규칙으로 하나씩 막는다. 계약 테스트의 이유 표에서 줄 하나를 지우면 "자기 레시피를 읽거나 이유"가, 레시피를
  읽는 Button을 표에 넣으면 "표에 남은 줄"이 그 이름을 짚어 실패한다. `src/shared/ui` 부품이 자기 레시피를 읽어 통과하는 경우는 그런
  레시피가 처음 생기는 PR 10에서 본다.
- **빌드된 CSS 규칙 비교**(PR 7과 같은 임시 스크립트): 앱 진입 CSS와 Storybook CSS는 규칙 1,151 → 1,153개이고 빠지거나 선언이 바뀐
  규칙은 없다. 더해진 둘은 새 카탈로그 스토리 표의 오른쪽 여백·위 정렬 클래스다. 앱의 Tailwind가 스토리 파일도 훑기 때문이다(§10
  "Tailwind 스캐너"). 예제 앱 진입 CSS는 255개, 36,259바이트로 같다(복사본을 다시 만들고 새 코드가 든 것을 grep으로 본 뒤).
- **카탈로그**: 정적 Storybook의 `DesignTokens` → `ComponentTokens`를 Playwright로 열어 Button 표(토큰 40개, 견본·라이트·다크·설명)가
  원본대로 그려지는 것을 봤다.
- **검사 묶음**(`caffeinate -dims`로 묶음): `pnpm check`, `pnpm check:docs`, `pnpm build`, `pnpm build-storybook`, 예제 앱 빌드,
  `pnpm test`(파일 232개, 테스트 3,521개), `pnpm test:storybook`(파일 60개, 테스트 222개), `pnpm test:e2e`(chromium·mobile-chrome
  396개, 재시도 없음)가 통과했다. 부품 파일·전환 클래스·JS를 바꾸지 않아 임시 브라우저 스펙은 만들지 않았다.

2026-11-29 실측 (Phase 5b PR 10 입력 부품, 워크트리 `ds-tokens-pr10-input-parts`, `main` `765dfa4f` 기준) — 직접 측정. 기준 빌드
(Storybook·앱·예제 앱)는 부품을 고치기 전에 같은 워크트리에서 만들어 스크래치패드에 보관했고, 임시 스크립트도 저장소 밖에 뒀다.

- **Storybook 계산값 전후 비교**(Playwright, 정적 빌드를 로컬에서 띄움): 입력 부품 여섯과 Button의 스토리 35개(input 7, textarea 3,
  select 4, checkbox 4, switch 4, label 2, button 11)에서 찾은 요소는 라이트·다크를 합쳐 74개다. 요소마다 보통·호버·키보드 포커스에서
  계산 스타일 24개 속성(색, 테두리, 그림자, 크기, 여백, 글자 등)을 읽었다. 해당하는 부품은 오류 표시(`aria-invalid`), 가상 요소
  (placeholder·selection·파일 고르기 버튼), 지우기 버튼, 자식(스위치 손잡이·아이콘), 열린 선택 목록(목록·라벨·구분선·초점이 간
  항목과 그 아이콘)도 읽었다. 다른 값은 109개이고 모두 아래 다섯으로 설명된다.
  - 게이트 5 ① 25개: 라이트 글자 gray.900 → gray.950. 선택 목록에서 초점이 간 항목 19개, Button 6개(secondary의 보통·호버·포커스,
    outline·ghost·icon 스토리의 호버)다.
  - 게이트 5 ② 68개: 다크 테두리 흰색 15% → 10%. input 28, textarea 12, select 12, checkbox 8, Button outline 8이다.
  - ②의 결과 4개: 다크 outline 버튼 둘(outline·icon 스토리)의 키보드 포커스 테두리가 흰색 15% → 포커스 링 색(gray.500)이다. 전에는
    다크 테두리 클래스가 CSS에서 뒤에 와 포커스 테두리를 가렸는데(위 "Button 파일럿"에서 토스식이 달랐던 그 2곳이다), 다크 테두리를
    따로 적지 않게 되어 라이트·입력칸과 같아졌다. 3px 포커스 링은 전후 모두 보인다. 전후 화면을 나란히 찍어 묻고 그대로 두기로
    했다(2026-11-29 사용자 결정, [`DECISIONS.md`](./DECISIONS.md) 2026-11-28 "공용 UI 옛 색 이름").
  - 게이트 5 ③마 4개: 선택 구분선이 배경 칠에서 1px 위 테두리로 바뀌어, 라이트·다크에서 배경색이 투명이 되고 위 테두리가 0 →
    1px다. 높이 1px와 선 색은 같다.
  - 스토리 하나의 높이 8개: select `IconOnly` 스토리의 트리거가 36px → 32px다(라이트·다크 × 보통·호버·포커스·오류). 스토리가 넘긴
    크기 클래스가 전에는 크기 속성을 보는 높이 클래스에 졌고 지금은 이긴다(§5 "부품 토큰"의 "쓰는 쪽 덮어쓰기"). 앱에서 높이를
    넘기는 곳은 없고, 북마크 정렬 트리거는 최소 높이를 넘겨 전후 44px다.
  - 입력 부품의 라이트 바탕은 Tailwind의 투명(입력칸·여러 줄 입력·선택 트리거)이나 브라우저 기본값(체크박스)에서 새 의미 색
    `bg.transparent`로 바뀌어 계산값의 글자 표기만 달라진다(알파 0인 oklch). 비교 스크립트는 알파 0인 색을 모두 같은 투명으로
    보았다.
- **쓰는 쪽 클래스 병합**(임시 스크립트, 바꾸기 전 정의와 지금 레시피를 같은 `cn()`에 넣음): 앱에서 입력 부품에 `className`을 넘기는
  16곳(Input 10, PasswordInput을 거치는 1, Textarea 2, SelectTrigger 2, Label 1)을 봤다. 14곳은 쓰는 쪽 클래스가 살아남는지가 모두
  같다. 2곳(북마크 정렬 트리거, FormCheckbox의 라벨)은 지워지는 바탕 클래스 수가 달랐는데, 쓰는 쪽이 바탕과 같은 글자의 클래스를
  다시 넘긴 곳이라 생긴 비교 방식의 차이이고 남는 값은 같다. 대상 파일은 `pnpm graph:focus`가 내는 부품 여섯의 import 사용처
  (파일 16개)를 모두 포함한다(대조 뒤 확인).
  - Button도 레시피가 바뀌어 다시 비교했다(대조에서 짚인 뒤). Button 여는 태그 95곳과 Button을 감싼 ToggleButton·ActionButton
    7곳, 모두 102곳에서 쓰는 쪽 클래스가 살아남는지가 같다. 지워지는 바탕 클래스 수가 다른 2곳(상세 화면 뒤로가기, 카드의 원본
    링크 복사)은 쓰는 쪽이 지금 바탕과 같은 호버 글자 클래스를 이미 넘기던 곳이라 남는 값이 같다. outline 버튼 11곳 가운데
    테두리 색을 넘기는 곳은 댓글 입력칸의 링크 넣기 버튼 하나이고 다크 변형도 함께 넘겨, 다크 테두리 클래스가 사라져도 화면이
    같다. 오류 속성(`aria-invalid`)을 받는 Button은 없다.
- **검사가 실제로 막는지**(고쳤다가 되돌림): 생성기의 상태 꼬리 표에서 `checked`를 빼면 체크박스 토큰에서 "클래스로 바꿀 규칙이 없는
  속성"으로 생성이 멈춘다. checkbox가 select 레시피를 import하면 `pnpm check:deps`가 `component-recipe-only-in-own-component`로
  막고, 자기 레시피만 읽는 지금 상태는 통과한다(PR 9에서 넘어온 확인). 계약 테스트의 이유 표에 `input` 줄을 되살리면 "이유 표에는
  레시피를 읽지 않는 실제 부품 파일만 있다"가 그 이름을 짚어 실패한다. textarea에 옛 테두리 색 이름을 넣고 옛 이름 린트를 그 파일에
  켜서 돌리면 잡는다(공용 UI에 상시로 거는 것은 PR 14다).
- **빌드된 CSS 규칙 비교**(PR 7과 같은 임시 스크립트): 앱 진입 CSS는 규칙 1,153 → 1,155개, 114,504 → 115,355바이트(`gzip -9`
  18,391 → 18,441)다. 빠진 21개는 입력 부품만 쓰던 옛 이름 규칙과 선택 트리거의 크기 속성 높이 규칙 둘이고, 더해진 23개는 레시피의
  새 이름 규칙이다. 선언이 바뀐 규칙은 `:root`와 `.dark` 둘이고 새 변수 넷(팔레트 `transparent`, `bg.transparent`,
  `bg.neutral-weak-alpha`의 라이트·다크)이 더해진 것뿐이다. 예제 앱 진입 CSS는 255 → 289개, 36,259 → 39,822바이트다(복사본을 다시
  만든 뒤). 빠진 7개는 Button이 쓰던 옛 이름 규칙이고, 더해진 41개는 입력 부품 레시피의 규칙이다. 패키지 CSS가 레시피 폴더를
  훑는데 예제 앱에는 아직 입력 부품이 없어, 지금은 쓰지 않는 규칙이 3.5KB쯤 든다(부품이 패키지로 옮겨 가는 3단계에서 쓰인다).
  - 함정: 처음에는 앱 CSS에 쓰지 않는 글자색 규칙 하나가 더 생겼다. 토큰 설명·이 문서·CHANGELOG에 당근 명세 파일 이름을 글자 그대로
    적었는데 그 이름이 Tailwind 클래스 꼴이었다. 세 곳을 "텍스트 입력 명세"로 바꾸자 사라졌다(§10 "Tailwind 스캐너"와 같은 원인).
- **검사 묶음**(`caffeinate -dims`로 묶음): 생성물 최신성(`pnpm tokens`를 한 번 더 돌려도 변경 없음), `pnpm check`, `pnpm check:docs`,
  `pnpm test`(파일 232개, 테스트 3,526개), `pnpm build`, `pnpm build-storybook`, `pnpm test:storybook`(파일 60개, 테스트 222개), 예제
  앱 빌드(복사본을 다시 만든 뒤), `pnpm test:e2e`(chromium·mobile-chrome 396개, 재시도 없음)가 통과했다. 테스트가 5개 는 것은 새
  의미 색 둘이 토큰 표 테스트의 줄로 더해져서다. 클래스 문자열을 단언하는 기존 테스트는 바꾸지 않았다. 규칙 비교가 못 보는 것
  (동작 줄이기, 토스트 위치, 열림·닫힘 시간, JS 타이머)은 임시 브라우저 스펙을 만들지 않았다. 이 PR은 전환 클래스와 JS를 바꾸지
  않았고, 위 Storybook 계산값이 호버·포커스·오류·다크와 열린 선택 목록을 봤다.
  - 검사 묶음 전에 배터리에서 덮개를 닫아 Mac이 잠든 동안 돌린 `pnpm test`는 시간 초과로 실패했다(`pmset -g log`에 잠듦·깨어남이
    반복). 전원을 연결하고 다시 돌린 것이 위 결과다.

2026-11-29 실측 (Phase 5b PR 11 폼 조립, 워크트리 `ds-tokens-pr11-form-parts`, `main` `e6538fc1` 기준) — 직접 측정. 기준 빌드
(Storybook·앱·예제 앱)는 부품을 고치기 전에 같은 워크트리에서 만들어 스크래치패드에 보관했고, 임시 스크립트도 저장소 밖에 뒀다.
이 묶음에는 게이트 5 답으로 값이 바뀌는 곳이 없어 통과 기준은 차이 0이다.

- **옛 이름**: 부품 파일 아홉에서 18곳 → 0곳이다(옛 이름 린트와 같은 정규식으로 셈).
- **Storybook 계산값 전후 비교**(Playwright, 정적 빌드를 로컬에서 띄움): 부품 아홉의 스토리 42개(RequiredMark 2, CharacterCount 6,
  FormField 7, FormInput 6, FormInputPassword 6, FormCheckbox 4, FormCheckboxGroup 4, PasswordInput 3, SearchInput 4)를 라이트·다크로
  열었다. 스토리 안 모든 요소의 계산 스타일 28개 속성(색, 테두리, 그림자, 크기, 여백, 글자 등)과 입력칸의 placeholder 색을, 보통
  상태와 입력칸·버튼·라벨마다의 호버·키보드 포커스에서 읽었다. 상태 448개(보통 84, 호버 262, 포커스 102), 요소 6,560개, 값
  184,878개에서 다른 값은 0개다. 측정에 오류 글·필수 표시의 위험 색, 성공 글 색, 오류 입력칸의 테두리, 검색칸의 반투명 배경과
  초점 배경이 들어 있는 것은 값 종류를 세어 확인했다.
  - 체크·눌림 상태(대조에서 빠졌다고 짚인 뒤 보완): 체크박스나 비밀번호 보기 버튼이 있는 스토리 17개(FormCheckbox 4,
    FormCheckboxGroup 4, PasswordInput 3, FormInputPassword 6)에서 켤 수 있는 체크박스를 모두 체크하고 보기 버튼을 누른 뒤 같은
    방식으로 읽었다(두 모드를 합쳐 체크된 체크박스 36개, 글자가 보이게 된 입력칸 16개). 상태 304개, 요소 8,106개, 값 228,038개에서
    다른 값은 0개다. 이 묶음에는 열리는 부품이 없다.
  - 스토리가 없는 경로가 둘이다: FormInputPassword의 오류 테두리, FormCheckbox의 오류 글. 같은 클래스가 FormInput·FormField의 오류
    스토리에서 측정됐고, 아래 병합 비교와 CSS 규칙 비교가 이 둘을 덮는다.
- **쓰는 쪽 클래스 병합**(임시 스크립트, 바꾸기 전 정의와 지금 정의를 같은 `cn()`에 넣음): 14가지가 모두 같다. CharacterCount 6가지
  (상한 안·넘김 × 쓰는 쪽 클래스 없음과 앱이 넘기는 두 가지), RequiredMark, FormField의 틀과 안내 글 세 종류, 오류 클래스를 받은
  Input, 검색칸 덧칠을 받은 Input, 보기 버튼 덧칠을 받은 Button이다. 앱에서 이 묶음에 `className`을 넘기는 곳은 CharacterCount
  6곳뿐이고(밀어 붙이기와 줄어들지 않기 또는 가운데 맞춤), 나머지 부품에 넘기는 앱 코드는 없다. 대상은 `pnpm graph:focus`가 내는
  부품 아홉의 import 사용처(앱 파일 17개와 공용 부품 4개)다.
- **검사가 실제로 막는지**(고쳤다가 되돌림): 생성기의 속성 표에서 왼쪽 바깥 여백을 빼면 필수 표시 토큰을 짚고 "클래스로 바꿀
  규칙이 없는 속성"으로 생성이 멈춘다. FormField가 CharacterCount 레시피를 import하면 `pnpm check:deps`가
  `component-recipe-only-in-own-component`로 막고, 자기 레시피만 읽는 지금 상태는 통과한다(당시 하위 폴더 `form/_base/`에 있던 부품이
  레시피를 읽는 첫 사례다). 계약 테스트의 이유 표에서 FormInput 줄을 지우고 FormField 줄을 되살리면 검사 둘이 각각 그 이름을
  짚어 실패한다.
- **빌드된 CSS 규칙 비교**(임시 스크립트, 감싼 at 규칙과 선택자 묶음을 키로 셈): 앱 진입 CSS는 규칙 1,155 → 1,150개, 115,355 →
  114,936바이트이고 선언이 바뀐 규칙은 없다. 빠진 9개 가운데 5개는 이 묶음만 쓰던 옛 이름 규칙(흐린 배경 50%, 초점 때 바닥 배경,
  초점 때 브랜드 링 20%)이다. 나머지 4개와 더해진 4개는 같은 선언의 선택자 묶음에서 옛 이름(위험 테두리, 키보드 초점 때 위험
  링)이 빠지고 새 이름이 들어간 것이다. 다른 새 이름 규칙은 기준 빌드에 이미 있었다. 예제 앱 진입 CSS는 289 → 294개, 39,822 →
  40,054바이트다(복사본을 다시 만든 뒤). 더해진 5개는 새 레시피의 규칙(왼쪽 바깥 여백, 최소 높이, 왼쪽 안쪽 여백, 위험 글자색,
  긍정 글자색)이고 예제 앱에는 아직 폼 부품이 없어 쓰이지 않는다.
- **검사 묶음**(`caffeinate -dims`로 묶음, 전원 연결): 생성물 최신성(`pnpm tokens`를 한 번 더 돌려도 변경 없음), `pnpm check`,
  `pnpm check:docs`, `pnpm test`(파일 232개, 테스트 3,526개), `pnpm build`, `pnpm build-storybook`, `pnpm test:storybook`(파일 60개,
  테스트 222개), 예제 앱 빌드(복사본을 다시 만든 뒤), `pnpm test:e2e`(chromium·mobile-chrome 396개, 재시도 없음)가 통과했다. 문서와
  토큰 설명을 고친 뒤 다시 빌드한 앱·Storybook·예제 앱 CSS는 계산값을 잰 빌드와 해시가 같다(문서 글자가 새 규칙을 만들지 않음).
  클래스 문자열을 단언하는 테스트 세 줄은 새 이름으로 바꿨다(CharacterCount 테스트 둘, FormInputPassword 테스트 하나. 옛 이름을
  새 이름으로 바꾸는 것이 이 PR의 요구다). 규칙 비교가 못 보는 것(동작 줄이기, 열림·닫힘 시간, JS 타이머)은 임시 브라우저 스펙을
  만들지 않았다. 이 PR은 전환 클래스와 JS를 바꾸지 않았고(e2e 전에 밝힘), Storybook 계산값이 호버·포커스·오류·다크를 봤다.
- **계획 밖 관찰**(기준 빌드에서도 같음, 고치지 않음): SearchInput이 덧칠하는 것 가운데 라이트 배경만 적용된다. 다크에서는
  보통·초점 모두 Input의 다크 배경이 이기고, 초점 링(1px, 브랜드 20%)은 두 모드 모두 Input의 키보드 초점 링(3px)에 진다(§11).

2026-11-29 실측 (Phase 5b PR 12 대화창·메뉴·툴팁, 워크트리 `ds-tokens-pr12-overlay-parts`, `main` `202979ee` 기준) — 직접 측정. 기준 빌드
(Storybook·앱·예제 앱)는 부품을 고치기 전에 같은 워크트리에서 만들어 스크래치패드에 보관했고, 임시 스크립트도 저장소 밖에 뒀다.
통과 기준은 "게이트 5 답의 이 묶음 몫과 계획에 적은 툴팁 문법 수정 말고는 차이 0"이다.

- **옛 이름**: 부품 파일 여덟(대화창, 확인 창, 메뉴, 툴팁, 단축키 칸, SheetDialogContent, GlobalAlertDialogs, ImageViewer)에서 57곳 →
  0곳이다(옛 이름 린트와 같은 정규식으로 셈). KebabMenu·TooltipWrapper·RouteAlertDialogs·GlobalImageViewer는 원래 0곳이다.
- **Storybook 계산값 전후 비교**(Playwright, 정적 빌드를 로컬에서 띄움): 이 묶음 부품과 그것을 감싼 부품의 스토리 39개(Dialog 2,
  AlertDialog 1, DropdownMenu 5, Tooltip 4, Kbd 4, KebabMenu 3, TooltipWrapper 4, SearchInput 4, SheetDialogContent 4,
  GlobalAlertDialogs 3, ImageViewer 5)와, 스토리에 없는 경우를 모은 임시 스토리 하나(왼쪽을 비운 묶음 이름·항목·하위 트리거, 위험
  종류 항목 셋(아이콘, 자기 색이 있는 아이콘, 꺼짐), 앱이 쓰는 방식의 위험 글자색 항목 둘, 하위 목록의 위험 항목. 기준·구현 뒤
  빌드 양쪽에 넣고 커밋 전에 지웠다)를 라이트·다크로 열었다. 대화창·메뉴·툴팁은 문서 끝에 따로 그려지므로 문서 전체 요소의 계산
  스타일 41개 속성(색, 테두리, 그림자, 크기, 여백, 글자, 투명도, 겹침 순서, 기준점, 애니메이션 이름·시간·곡선, 전환)을 읽었다.
  상태는 646개다: 보통 80, 스토리의 버튼마다 호버 80(툴팁이 뜬다), 키보드 포커스 66, 버튼을 눌러 층을 연 48번마다 보통 48·안쪽
  항목과 버튼 호버 136·키보드 이동 180·닫힌 뒤 48, 키보드로 연 하위 메뉴 8. 요소 25,424개, 값 1,042,384개다.
  - 폭 900에서 다른 값은 699개이고 여섯으로 나뉜다.
    - 게이트 5 ③마 464개: 메뉴 구분선이 배경 칠에서 1px 위 테두리로 바뀌어, 라이트·다크에서 배경색이 투명이 되고 위 테두리가 0 →
      1px다(각 116개씩 넷). 높이 1px와 선 색은 같다.
    - 게이트 5 ① 112개: 라이트에서 포인터나 키보드로 고른 메뉴 항목의 글자가 gray.900 → gray.950이다. 항목 50, 체크 항목 6, 라디오
      항목 7과 그 색을 물려받는 자식 49개(글자 칸, 체크·라디오 표시)다. 고르지 않은 항목과 다크는 차이가 없다.
    - 게이트 5 ④ 64개: 다크에서 창 바탕이 gray.950 → gray.900이다. 확인 창 42, 대화창 22(시트 포함)다.
    - 게이트 5 ③나 19개: 다크에서 닫기 버튼에 키보드 초점이 갔을 때 링 간격(2px) 색이 창 바탕을 따라 gray.950 → gray.900이다.
      바깥 링(gray.500, 4px까지)은 같다.
    - 툴팁의 기준점 28개: `transform-origin`이 가운데(예: 65.7px 18px)에서 Radix가 계산한 트리거 쪽 가장자리(65.7px 0px)로 바뀐다.
      기준 빌드의 CSS는 이 선언이 `var()` 없이 변수 이름만 적혀 무효였다(§5 "대화창·메뉴·툴팁 묶음"). 툴팁의 색·크기·여백·글자는
      차이가 없다.
    - 측정 소음 12개: 이미지 확대 창 스토리가 외부 이미지를 불러와, 읽는 순간에 다 불러왔는지에 따라 이미지 크기가 0으로 읽혔다
      (기준에서 0인 것과 구현 뒤에서 0인 것이 섞여 있다). 아래 보완 측정에서 외부 이미지를 고정 그림으로 바꿔 다시 쟀다.
  - 폭 390에서도 같은 다섯(464·112·64·19·28)과 이미지 소음 15개, 모두 702개다. 동작 줄이기(폭 900, 외부 이미지 고정)에서는 같은
    다섯뿐인 687개다.
  - 보완 측정(외부 이미지를 고정 그림으로 바꾸고, 스토리가 처음부터 열어 두는 층을 Esc로 닫는 순간도 읽음): 시트 4, 앱 확인 창 3,
    이미지 확대 창 5, 스토리 12개를 폭 900·390에서 다시 쟀다. 각각 상태 268개, 값 387,450개에서 다른 값은 51개(다크 창 바탕 42,
    링 간격 9)이고 이미지 크기 차이는 0개다.
  - 닫히는 움직임: 층을 닫은 82번(주 측정 48번, 보완 34번 — 그중 처음부터 열려 있던 시트·확인 창 10번)에서 Esc를 누른 순간의
    애니메이션 이름·시간·곡선이 전후 모두 같다. 대화창·확인 창과 덮개는 0.2초, 메뉴는 0.15초, 시트와 그 덮개는 0.3초에 시트 곡선
    이다. Esc부터 층이 사라질 때까지 걸린 시간은 기준 158~346ms, 구현 뒤 158~341ms이고 같은 층의 전후 차는 최대 62ms다(브라우저
    타이머 오차 범위로 봤다. 이 PR은 움직임 클래스와 시간 토큰을 바꾸지 않았다).
  - 측정에 들어 있는 것을 값 종류로 확인했다: 위험 항목의 글자색과 초점 바탕(라이트 위험 채움 10%, 다크 20%), 자기 색이 있는
    아이콘을 위험색으로 칠하는 경우, 덮개의 딤 80%와 시트의 32%, 이미지 확대 창 버튼의 60%, 목록 그림자, 닫기 버튼의 투명도 0.7.
    모두 전후 개수가 같다.
- **쓰는 쪽 클래스 병합**(임시 스크립트, 바꾸기 전 정의와 지금 정의를 같은 `cn()`에 넣음): 50가지를 봤다. 대화창 18(덮개 2, 본체 4,
  시트 4, 닫기 버튼 2, 제목 3, 설명 3), 확인 창 9, 메뉴 18(목록 3, 항목 10, 체크·라디오 항목, 하위 트리거, 묶음 이름, 구분선, 단축키
  글자), 툴팁 1, 단축키 칸 4다. 48가지는 쓰는 쪽 클래스가 살아남는지와 남는 부품 클래스가 같다. 다른 2가지는 위험 종류 항목에 쓰는
  쪽이 다른 글자색을 넘긴 경우다. 전에는 위험색이 이겼고 지금은 쓰는 쪽 색이 이긴다(§5). 앱에는 그런 곳이 없어 일부러 넣어 본
  경우다. 대상은 `pnpm graph:focus`가 내는 부품 열둘의 import 사용처 22개 파일과 `src/app/App.tsx`다. `App.tsx`는 그래프 도구가
  `src/app/`을 빼서(`scripts/dep-graph.js`) grep으로 찾았고, 툴팁의 Provider만 쓴다. 앱에서 이 묶음에 `className`을 넘기는 곳은
  대화창 본체 1(로그인 창), 시트 1, 대화창 제목·설명 1곳씩(북마크 폴더 고르기), 메뉴 항목 4(위험 글자색), 단축키 칸 3(댓글
  입력·수정, 헤더 검색), TooltipWrapper 3(폭)이다. 공용 부품끼리는 SearchInput이 단축키 칸에, SheetDialogContent·
  GlobalAlertDialogs·ImageViewer가 대화창·확인 창의 부위에 넘긴다.
- **검사가 실제로 막는지**(고쳤다가 되돌림): 생성기의 상태 꼬리 표에서 `open`을 빼면 하위 트리거의 열림 바탕 토큰을, 속성 표에서
  `icon-color-forced`를 빼면 위험 항목의 아이콘 색 토큰을 짚고 "클래스로 바꿀 규칙이 없는 속성"으로 생성이 멈춘다. 대화창이 확인 창
  레시피를 import하면 `pnpm check:deps`가 `component-recipe-only-in-own-component`로 막는다. 계약 테스트의 이유 표에서 KebabMenu 줄을
  지우고 대화창 줄을 되살리면 검사 둘이 각각 그 이름을 짚어 실패한다. 대화창 닫기 버튼의 링 간격 줄에서 종류 린트 예외를 지우면
  `custom-tailwind/semantic-color-kind`가 그 줄을 짚는다.
  - 생성이 중간에 멈추면 이미 있던 레시피 파일 10개가 서식을 맞추기 전 상태로 남아 바뀐 것처럼 보인다. 고친 뒤 `pnpm tokens`를
    다시 돌리면 원래대로 돌아온다(이 PR 전부터 같은 동작이다).
- **빌드된 CSS 규칙 비교**(PR 11과 같은 임시 스크립트): 앱 진입 CSS는 규칙 1,150 → 1,147개, 114,936 → 114,923바이트이고 선언이
  바뀐 규칙은 없다. 빠진 27개는 이 묶음만 쓰던 옛 이름 규칙이다: 메뉴 목록의 바탕·글자 2, 메뉴 항목의 초점 바탕·글자 2, 열림
  상태의 바탕·글자 3, 종류 속성 선택자로 걸던 위험 항목 규칙 7, 메뉴 아이콘의 흐린 색 1, 닫기 버튼의 링 간격·링 색 2, 이미지 확대
  창의 딤 60%와 호버 80% 4, 단축키 칸의 툴팁 안 덧칠 5, 툴팁 기준점의 무효 선언 1. 더해진 24개는 새 이름 규칙이다: 딤
  32%·60%·80%와 호버 80% 8, 링 간격·링 색 2, 열림 상태 3, 위험 항목의 초점 바탕(10%, 다크 20%) 4와 아이콘 색 1, 단축키 칸의 툴팁
  안 덧칠 5, 툴팁 기준점 1. 다른 새 이름 규칙(떠 있는 바탕, 초점 바탕, 흐린 글자 등)은 기준 빌드에 이미 있었다. 문서나 토큰
  설명의 글자가 만든 규칙은 없다.
  - 옛 딤 80%·32% 규칙은 부품이 쓰지 않게 됐는데도 CSS에 남는다. 고치지 않는 기록(결정 로그, 지난 계획)에 그 클래스가 글자 그대로
    적혀 있어서다(§5 "Tailwind는 문서·주석·테스트까지 훑어", 화면과는 무관하다).
  - 예제 앱 진입 CSS는 294 → 313개, 40,054 → 41,577바이트다(복사본을 다시 만든 뒤). 빠진 3개는 툴팁이 쓰던 옛 이름 둘(값이 같은
    새 이름 규칙은 Button 때문에 이미 있었다)과 툴팁 기준점의 무효 선언이다. 더해진 22개는 툴팁 기준점 하나와 새 레시피 넷(대화창,
    확인 창, 메뉴, 단축키 칸)의 규칙이고, 예제 앱에는 그 부품이 아직 없어 쓰이지 않는다(§11).
- **검사 묶음**(`caffeinate -dims`로 묶음, 전원 연결): 생성물 최신성(`pnpm tokens`를 한 번 더 돌려도 변경 없음), `pnpm check:docs`,
  `pnpm test`(파일 232개, 테스트 3,526개), `pnpm build`, `pnpm build-storybook`, `pnpm test:storybook`(파일 60개, 테스트 222개), 예제 앱
  빌드(복사본을 다시 만든 뒤), `pnpm test:e2e`(chromium·mobile-chrome 396개, 재시도 없음)가 통과했다. `pnpm check`는 첫 실행에서
  실패했다. 계약 테스트의 이유 표에 더한 두 줄의 줄바꿈이 서식 규칙과 달라 린트가 멈췄고, 그 뒤의 서식 검사와 의존성 검사는 그
  실행에서 돌지 않았다. 두 줄을 고친 뒤 `pnpm tokens`·`pnpm check`·`pnpm check:docs`·`pnpm test`·`pnpm build`를 다시 돌려 통과했고,
  계획 대조 뒤 이유 표 문구·부품 파일 주석·문서를 고치고 같은 다섯을 한 번 더 돌려 통과했다(Storybook 테스트·예제 앱·e2e는 다시
  돌리지 않았다). 문서를 고친 뒤 다시 빌드한 앱 CSS는 검사 묶음 때의
  빌드와 해시가 같다(문서 글자가 새 규칙을 만들지 않음). 클래스 문자열을 단언하는 테스트 여섯 줄은 새 이름으로 바꿨다(대화창
  테스트의 창 바탕 둘, SheetDialogContent 테스트의 창 바탕 하나와 딤 셋. 옛 이름을 새 이름으로 바꾸는 것이 이 PR의 요구다).
  규칙 비교가 못 보는 것 가운데 동작 줄이기와 열림·닫힘 시간은 위 브라우저 측정으로 봤다. JS 타이머는 이 PR이 바꾸지 않았다.

2026-11-30 실측 (Phase 5b PR 13 알림·상태, 워크트리 `ds-tokens-pr13-feedback-parts`, `main` `e6218466` 기준) — 직접 측정. 기준 빌드
(Storybook·앱·예제 앱)는 부품을 고치기 전에 같은 워크트리에서 만들어 스크래치패드에 보관했고, 임시 스크립트도 저장소 밖에 뒀다.
통과 기준은 "게이트 5 답의 이 묶음 몫(①의 보조 배지 글자)과 2026-11-30에 다시 정한 토스트 색(§5 "알림·상태 묶음") 말고는 차이
0"이다.

- **옛 이름**: 부품 파일 여덟(토스트, 배지, 아이콘 원, 스켈레톤, FormAlert, EmptyState, ErrorState, LoadMoreError)에서 48곳 → 2곳이다
  (옛 이름 린트와 같은 정규식으로 셈). 남은 2곳은 클래스가 아니라 주석의 글자다(§11). 스피너·CenteredSpinner·DelayedFallback은 원래
  0곳이다. 토스트 파일에는 그 밖에 옛 변수 여섯(바닥 바탕, 본문 글자, 상태색 넷)을 읽어 종류 색 변수 12개를 만들던 줄이 있었고,
  레시피의 변수 15개로 바뀌었다.
- **Storybook 계산값 전후 비교**(Playwright, 정적 빌드를 로컬에서 띄움): 이 묶음 부품과 그것을 감싼 부품의 스토리 44개(Badge 5,
  FeaturedIcon 2, Skeleton 2, Sonner 7, Spinner 5, CenteredSpinner 3, DelayedFallback 3, EmptyState 2, ErrorState 1, FormAlert 2,
  LoadMoreError 2, AsyncBoundary 5, AppErrorFallback 2, GlobalAlertDialogs 3)를 라이트·다크로 열어 스토리 안 요소의 계산 스타일 47개
  속성(색, 테두리, 그림자, 외곽선, 크기, 여백, 간격, 모서리, 글자, 투명도, 채움·선 색, 애니메이션 이름·시간·곡선·횟수, 전환)을 읽었다.
  상태는 260개다: 보통 88, 버튼·링크마다 호버 94, 키보드 포커스 78. 요소 6,708개, 값 315,276개다. 끝없이 도는 움직임(스켈레톤의
  깜빡임, 스피너의 회전)은 읽는 순간에 따라 값이 달라져 읽기 전에 멈췄다(이름·시간·횟수는 계산값에 그대로 남는다).
  - 폭 900, 폭 390, 동작 줄이기(폭 900) 셋 모두 다른 값은 2개뿐이다. 게이트 5 ①대로 라이트에서 보조 배지의 글자가 gray.900 →
    gray.950이다(배지 스토리 둘의 보조 배지 하나씩). 다크와 다른 부품은 차이가 없다.
- **토스트 계산값 전후 비교**(임시 스크립트. 토스트는 버튼을 눌러야 떠서 따로 쟀다): 토스트 스토리 넷(종류 모음, 한 줄 버튼, 두 줄
  버튼, 안내 토스트)의 버튼 16개를 라이트·다크에서 눌러 토스트 32개(테마마다 성공 6, 안내 4, 오류 3, 경고 2, 기본 1)를 띄우고, 부위
  여섯(토스트, 아이콘, 제목, 설명, 버튼, 닫기)의 속성 22개와 자리·크기를 읽었다. 값 3,636개다. Storybook에서 sonner는 테마를 OS
  설정에서 읽어, 다크는 `dark` 클래스와 브라우저의 색 구성표를 함께 줬다(앱의 다크와 같은 조합).
  - 폭 900에서 글자가 다른 값은 136개다. 24개는 같은 흰색의 표기 차이이고(기준은 sonner가 적은 `rgb()` 꼴, 지금은 우리 토큰의
    `oklch()` 꼴), sRGB로 바꿔 견주면 색이 다른 값은 112개다.
    - 종류 토스트를 떠 있는 층에 섞은 것 54개: 다크에서 종류 토스트 15개의 바탕·테두리 30개와, 같은 변수를 읽는 닫기 버튼 12개의
      바탕·테두리 24개다. 예: 오류 토스트의 바탕 `rgb(26 17 17)` → `rgb(39 30 29)`, 테두리 `rgb(74 36 35)` → `rgb(86 47 46)`. 라이트는
      떠 있는 층과 바닥이 같은 흰색이라 차이가 없다.
    - 기본 토스트와 토스트 안 버튼을 우리 의미 색으로 칠한 것 58개: 기본 토스트가 18개다(다크 11: 바탕 검정 → gray.900, 테두리
      `rgb(51 51 51)` → 흰색 10%, 글자 `rgb(252 252 252)` → gray.50. 라이트 7: 테두리 `rgb(237 237 237)` → gray.200, 글자
      `rgb(23 23 23)` → gray.950). 종류 토스트 안 버튼이 40개다(다크 30: 바탕 `rgb(252 252 252)` → gray.50, 글자와 테두리색 검정 →
      gray.900. 라이트 10: 바탕 `rgb(23 23 23)` → gray.950). sonner의 버튼은 종류 토스트 안에서도 기본 토스트 변수를 읽는다.
  - 폭 390에서도 같은 112개다. 두 폭 모두 토스트의 자리·크기, 종류, sonner가 읽은 테마는 차이가 없고, 종류 토스트의 글자·아이콘 색과
    그림자·모서리·여백·글자 크기도 차이가 없다.
  - 로딩 토스트는 스토리에 견본이 없어 종류 모음 스토리에 "진행 중" 버튼을 더했다. 위 측정 뒤에 더한 것이라 검사 묶음의 Storybook
    빌드로 토스트 두 폭과 부품 계산값 폭 900을 다시 쟀다. 앞서 잰 토스트 32개의 값 3,636개는 두 폭 모두 그대로이고, 더해진 것은
    로딩 토스트 둘(테마마다 하나)뿐이며 바탕·테두리·글자가 기본 토스트와 같다. 고치기 전 빌드에는 견본이 없어 로딩 토스트의 전
    값은 재지 않았다(기본 토스트와 같은 변수를 읽으므로 전에도 기본 토스트와 같았다고 본 것은 추론이다). 부품 계산값은 버튼이 하나 늘어난 종류 모음 스토리
    말고 43개 스토리에서 차이가 없다(상태 260 → 264개).
- **글자 대비**(임시 스크립트, 계산 스타일의 색을 캔버스에 칠해 sRGB로 바꾼 뒤 WCAG 대비 식에 넣음): 같은 토스트 32개의 제목·설명·
  아이콘·버튼·닫기 글자를 기준과 지금 빌드에서 쟀다. 바탕이 밝아진 다크 종류 토스트의 제목은 8.64~10.29:1(전 9.85~11.78:1)이고, 가장
  낮은 값은 이 PR이 바꾸지 않은 라이트 경고 토스트의 5.29:1이다. 종류별 값은 `docs/DECISIONS.md` 2026-11-30 "토스트 바탕"의 근거에
  적었다.
- **움직임·타이머·자리**(임시 스크립트, 규칙 비교가 못 보는 것): 종류 모음 스토리의 토스트 넷을 폭 900·390, 동작 보통·줄이기로 띄운
  16가지에서 전환의 계산값(위치·투명도·높이 0.4초, 그림자 0.2초. 동작 줄이기에서는 전환 없음), 자리와 크기(폭 900은 가운데 356px,
  폭 390은 좌우 16px를 뺀 358px. 성공은 아래, 나머지 셋은 위), 버튼을 누른 뒤 토스트가 붙기까지와 붙은 뒤 사라지기까지의 시간(0.1초
  단위로 0초, 4.2초)이 기준과 글자까지 같다. 이 PR은 `Toaster`의 시간·자리 속성과 `toast-layout.ts`를 바꾸지 않았다.
- **쓰는 쪽 클래스 병합**(임시 스크립트, 바꾸기 전 정의와 지금 정의를 같은 `cn()`에 넣음): 57가지를 봤고 모두 쓰는 쪽 클래스가
  살아남는지와 남는 부품 클래스가 같다. 배지 6, 아이콘 원 8, 스켈레톤 28, 스피너 7, FormAlert 2, EmptyState 5, ErrorState 1이다.
  사용처는 `pnpm graph:focus`와 grep으로 뽑았다. 이 묶음에 `className`을 넘기는 곳은 배지 2(게시글 카드의 글자 크기, 댓글의 글쓴이
  표시), 아이콘 원 4(인증 화면의 바깥 여백), 스피너 5(크기·색·회전·화면 읽기 전용. 하나는 공용 부품 CenteredSpinner), EmptyState
  4가지 조합이고 스켈레톤은 쓰는 곳마다 크기와 모서리를 넘긴다. FormAlert·ErrorState에 넘기는 곳은 없다. 토스트는 쓰는 쪽이 클래스를
  넘기지 않아 대상이 아니다.
- **검사가 실제로 막는지**(고쳤다가 되돌림, 출력은 파일로 남김): 생성기의 새 기능은 워크트리 대신 생성기와 토큰 원본의 사본에서 여덟
  가지로 봤고 모두 생성이 멈춘다(고치지 않은 사본은 통과). 변수 칸의 토큰을 다크 파일에서 다시 정함, 섞을 색이 없는 토큰을 가리킴,
  섞을 색이 팔레트를 가리킴, 섞는 비율이 0~1 밖, 섞기와 투명도를 함께 적음, 변수 칸에 색이 아닌 토큰, 변수 이름이 두 단계, 섞는 색이
  별칭이 아닌 값이다. 오류는 토큰 이름을 짚는다(예: `sonner.vars.error-bg: 섞는 비율(mix.ratio)은 0과 1 사이 숫자다`). 계약
  테스트의 이유 표에서 LoadMoreError 줄을 지우고 배지 줄을 되살리면 검사 둘이 각각 그 이름을 짚어 실패한다. 스켈레톤이 배지 레시피를
  import하면 `pnpm check:deps`가 `component-recipe-only-in-own-component`로 막는다. 뒤의 둘은 되돌린 뒤 통과를 다시 확인했다.
- **빌드된 CSS 규칙 비교**(PR 11과 같은 임시 스크립트): 앱 진입 CSS는 규칙 1,147 → 1,116개, 114,923 → 111,930바이트이고 선언이
  바뀐 규칙은 없다. 빠진 45개 가운데 41개는 이 묶음만 쓰던 옛 이름 규칙이다: 토스트의 색 규칙 8, 배지의 링크 호버 8·초점과 오류 링
  8·다크 변형 6·보조 바탕과 글자 2, 아이콘 원의 바탕 셋과 경고 글자 6, 폼 알림의 테두리와 바탕 3. 나머지 4개는 선택자 묶음이 다시
  짜인 것이라 같은 선언으로 더해진 쪽에 다시 나온다. 더해진 14개는 그 4개와 새 이름 규칙 10개(폼 알림의 테두리 35%와 바탕 8% 3,
  아이콘 원의 바탕 넷 7)다. 다른 새 이름 규칙(보조 바탕, 초점 링, 상태 글자색 등)은 기준 빌드에 이미 있었다. 문서나 토큰 설명의
  글자가 만든 규칙은 없다.
  - 아이콘 원의 안내 바탕 같은 옛 이름 규칙 몇은 부품이 쓰지 않게 됐는데도 CSS에 남는다. 아직 옮기지 않은 부품이나 고치지 않는
    기록에 그 클래스가 글자 그대로 적혀 있어서다(§5 "Tailwind는 문서·주석·테스트까지 훑어", 화면과는 무관하다).
  - 예제 앱 진입 CSS는 313 → 325개, 41,577 → 42,658바이트다(복사본을 다시 만든 뒤). 빠진 9개는 토스트의 옛 색 규칙 8과 다시 짜인
    묶음 1이다. 더해진 21개는 그 묶음 1과 새 레시피(배지, 아이콘 원, FormAlert, EmptyState, ErrorState)의 규칙 20이고, 예제 앱에는
    그 부품이 아직 없어 쓰이지 않는다(§11).
- **검사 묶음**(`caffeinate -dims`로 묶음, 전원 연결): 생성물 최신성(`pnpm tokens`를 한 번 더 돌려도 변경 없음), `pnpm check`,
  `pnpm check:docs`, `pnpm test`(파일 232개, 테스트 3,526개), `pnpm build`, `pnpm build-storybook`, `pnpm test:storybook`(파일 60개,
  테스트 222개), 예제 앱 빌드(복사본을 다시 만든 뒤), `pnpm test:e2e`(chromium·mobile-chrome 396개, 재시도 없음)가 첫 실행에서 모두
  통과했다. 문서·CHANGELOG·스토리를 고친 뒤에 만든 이 빌드의 앱·예제 앱 CSS는 규칙 비교에 쓴 빌드와 해시가 같다(문서 글자와 스토리의
  로딩 견본이 새 규칙을 만들지 않음). 클래스 문자열을 단언하는 테스트 가운데 이 묶음 몫은 없어 테스트 기대값은 바꾸지 않았다.
  규칙 비교가 못 보는 것(동작 줄이기, 폰 폭의 토스트 자리, 붙고 사라지는 시간)은 위 브라우저 측정으로 봤다. 계획 대조에서 짚인
  문구(테스트 파일의 이유 문구, 부품 파일 주석, 토큰 설명과 생성기 주석, 문서)를 고친 뒤에는 `pnpm tokens`·`pnpm check`·
  `pnpm check:docs`·`pnpm test`·`pnpm build`만 다시 돌렸다(Storybook 테스트·예제 앱·e2e는 다시 돌리지 않았다). 다시 빌드한 앱
  CSS는 검사 묶음 때와 해시가 같다.

2026-11-30 실측 (Phase 5b PR 14 칩·표면·틀, 워크트리 `ds-tokens-pr14-chip-surface-parts`, `main` `955e5923` 기준) — 직접 측정. 기준 빌드
(Storybook·앱·예제 앱)는 부품을 고치기 전에 같은 워크트리에서 만들어 스크래치패드에 보관했고, 임시 스크립트도 저장소 밖에 뒀다.
통과 기준은 "게이트 5 답의 이 묶음 몫(③라의 빼기 버튼 테두리, ③마의 구분선 둘) 말고는 차이 0"이다.

- **옛 이름**: 이 묶음의 부품 파일 열다섯에서 36곳 → 0곳이다(옛 이름 린트와 같은 정규식으로 셈, 주석 줄은 뺌). 카드 3, 아바타 1,
  구분선 1, 글이 든 구분선 3, 링크 썸네일 2, 누르는 칩 2, 필터 칩 2, 끌어 놓기 덮개 4, 첨부 미리보기 5, EditButton 1,
  BackToTopButton 2, ImageAttachmentButton 2, AuthLayout 1, ErrorLayout 3, MarkdownContent 4다. 부품 파일 밖의 3곳(토큰 CSS의
  `@apply` 한 줄에 둘, 안내 토스트 `NoticeToast.tsx`에 하나)과 주석의 3곳(FormAlert, EmptyState, `cn()` 설정 파일)도 0곳이 됐다.
  ActionButton·ToggleButton·RelativeTime·AppErrorFallback·AsyncBoundary는 원래 0곳이다. 린트 밖에 둔 스토리(18개 파일 56곳)는
  그대로이고, 테스트는 5곳 → 4곳이다(§11. 줄어든 하나는 아래 "검사 묶음"의 기대값 변경).
- **Storybook 계산값 전후 비교**(Playwright, 정적 빌드를 로컬에서 띄움): 이 묶음 부품 스무 개의 스토리 57개(Avatar 2, Card 3,
  Divider 2, LabeledDivider 1, LinkThumbnail 5, ActionButton 4, ActionChip 2, AppErrorFallback 2, AsyncBoundary 5, BackToTopButton 1,
  DropTargetOverlay 1, EditButton 2, FilterChip 4, ImageAttachmentButton 2, ImageAttachmentPreviews 1, MarkdownContent 5,
  RelativeTime 4, ToggleButton 2, AuthLayout 2, ErrorLayout 7)를 라이트·다크로 열어 스토리 안 요소의 계산 스타일 77개 속성(배치,
  색, 테두리의 색·두께·모양, 그림자, 외곽선, 크기와 최소·최대·비율, 그림 맞춤, 여백, 간격, 모서리, 글자와 밑줄·줄바꿈, 넘침, 글자
  선택·포인터·커서, 보임·투명도, 크기 변환·이동, 채움·선 색, 애니메이션, 전환)을 읽었다. 상태는 310개다: 보통 114, 버튼·링크마다
  호버 96, 키보드 포커스 98, 맨 위로 버튼이 그려지게 스크롤한 뒤 2. 요소 8,124개, 값 625,548개다. 바깥 그림은 요청을 가로채 고정
  그림으로 답했고(네트워크에 따라 그림과 대체 표시가 갈리지 않게), 끝없이 도는 움직임은 읽기 전에 멈췄다.
  - 폭 900, 폭 390, 동작 줄이기(폭 900) 셋 모두 다른 값은 176개이고 목록이 줄 단위로 같다. 모두 게이트 5 답이다.
    - ③라 160개: 첨부 미리보기 스토리의 빼기 버튼 둘에서 상태 다섯(보통, 호버 둘, 포커스 둘)과 테마 둘마다 테두리 두께 넷이
      1px → 0px, 테두리 색 넷이 검정 → 토큰 CSS의 기본 테두리색(라이트 gray.200, 다크 흰색 10%)이다. 두께가 0이라 그 색은 보이지
      않는다. 버튼의 크기와 바탕·그림자는 차이가 없다.
    - ③마 16개: 구분선 스토리 둘의 선 하나씩과 글이 든 구분선 스토리의 선 둘에서 테마 둘마다 배경색이 기본 테두리색 → 투명, 위
      테두리 두께가 0px → 1px이다. 위 테두리의 색은 전부터 기본 테두리색이어서 차이로 나오지 않고 높이 1px도 그대로라, 같은 색의
      1px 선이 그대로 보인다.
    - 나머지 열일곱 부품은 차이가 없다.
- **나머지 스토리**(같은 스크립트, 보통 상태만): 토큰 CSS의 전역 기본 규칙을 고쳤으므로 이 묶음 밖의 스토리 165개도 라이트·다크로
  열어 같은 77개 속성을 읽었다. 상태 330개, 요소 15,360개, 값 1,179,948개다. 164개 스토리는 차이가 없다. 다른 값 42개는 모두 토큰
  카탈로그의 부품 토큰 스토리 하나에서 나왔고, 새 부품 토큰 70개의 표가 더해져 스토리가 길어진 것이다(요소 3,123 → 3,891개,
  높이 13,510px → 17,360px. 나머지는 뒤따르는 요소 18개의 순번이 밀린 것).
- **토스트**(PR 13의 임시 스크립트. 안내 토스트의 설명 글자색 클래스를 새 이름으로 바꿔서 봤다): 토스트 스토리 넷의 버튼을
  라이트·다크에서 눌러 토스트 34개(테마마다 17개)를 띄우고 부위 여섯의 계산값 3,778개를 읽었다. 폭 900에서 차이가 없다. 클래스
  문자열까지 견주면 다른 것은 안내 토스트 설명 12곳(테마마다 6곳)의 이름뿐이고, 그 글자색의 계산값은 같다.
- **쓰는 쪽 클래스 병합**(임시 스크립트, 바꾸기 전 정의와 지금 정의를 같은 `cn()`에 넣음): 68가지를 봤고 모두 쓰는 쪽 클래스가
  살아남는지와 남는 부품 클래스가 같다. 카드 27(뿌리 9, 머리 5, 제목 2, 설명 1, 본문 6, 바닥 4), 누르는 칩 9, 필터 칩 6, 아바타 5,
  첨부 미리보기 5, 구분선 3, 끌어 놓기 덮개 3, 글이 든 구분선 2, 링크 썸네일 2, EditButton 2, MarkdownContent 2, BackToTopButton 1,
  ImageAttachmentButton 1이다. Button을 감싼 부품은 Button의 클래스를 앞에 두고 견줬다. 쓰는 쪽 클래스는 앱의 실제 사용처에서
  뽑았다(스토리·테스트 제외).
- **검사가 실제로 막는지**(고쳤다가 되돌림, 출력은 파일로 남김): 생성기는 워크트리 대신 생성기와 토큰 원본의 사본에서 이 묶음의
  토큰으로 일곱 가지를 봤고 모두 생성이 멈춘다(고치지 않은 사본은 통과). 속성 표에서 이번에 더한 최대 높이 줄을 뺌, 표에 없는
  속성(카드 뿌리에 자간), 표에 없는 상태 꼬리(필터 칩에 눌림 바탕), 칸 이름이 정해진 넷 밖(필터 칩의 종류 칸을 다른 이름으로), 부위
  있는 토큰과 부위 없는 토큰을 섞음(아바타), 색이 의미 색이 아니라 팔레트를 가리킴(구분선의 선 색), 모드 파일에 등록하지 않은 부품
  토큰 파일이다. 오류는 토큰 이름을 짚는다(예: `divider.base.border-color: 부품 토큰의 색은 의미 색을 가리킨다`). 계약 테스트의
  이유 표에서 EditButton 줄을 지우고 카드 줄을 되살리면 검사 둘이 각각 그 이름을 짚어 실패한다. 구분선이 카드 레시피를 import하면
  `pnpm check:deps`가 `component-recipe-only-in-own-component`로 막는다. 이번에 넓힌 옛 이름 린트는 `src/shared/ui`의 구분선과
  `packages/ui/src`의 링크 썸네일에 옛 이름 클래스를 하나씩 되살려 봤고 둘 다 `custom-tailwind/no-legacy-color`로 막힌다. 대상에서
  뺀 스토리와 테스트(옛 이름이 남아 있는 필터 칩 스토리, `cn()` 테스트)는 같은 명령에서 오류가 없다. 뒤의 셋은 되돌린 뒤 통과를 다시
  확인했다.
- **빌드된 CSS 규칙 비교**(PR 11과 같은 임시 스크립트): 앱 진입 CSS는 규칙 1,116 → 1,114개, 111,930 → 112,042바이트다.
  - 선언이 바뀐 규칙은 둘이다. 토큰 CSS의 전역 기본 규칙(`*`)이 테두리색과 외곽선색을 읽는 변수가 옛 별칭(`--border`, `--ring`)에서
    그 별칭이 가리키던 의미 색 변수로 바뀐 것과, 같은 규칙의 외곽선 50% 짝이다. 별칭이 같은 변수를 가리켜 값은 같다(위 "나머지
    스토리"에서 계산값으로 확인).
  - 빠진 15개 가운데 9개는 이 묶음만 쓰던 옛 이름 규칙이다: 빼기 버튼의 딤 테두리색 1과 호버 딤 70% 2, 끌어 놓기 덮개의 브랜드
    채움 10% 1, 카드의 글자색 1, 본문 링크(MarkdownContent)의 안내 글자색 1과 호버 80% 2, 맨 위로 버튼의 호버 브랜드 채움 90% 1.
    나머지 6개는 선택자 묶음이 다시 짜인 것이라 같은 선언으로 더해진 쪽에 다시 나온다.
  - 더해진 13개는 그 6개와 새 이름 규칙 7개다: 링크 썸네일 아이콘의 정사각 크기 7단계 1, 끌어 놓기 덮개의 브랜드 선 1과 브랜드
    채움 10% 1, 안내 토스트의 본문 글자 1, 빼기 버튼의 호버 딤 70% 2, 본문 링크의 호버 안내 글자 80% 1. 맨 위로 버튼의 호버 바탕
    (새 브랜드 채움 90%)처럼 다른 새 이름 규칙은 기준 빌드에 이미 있었다. 문서나 토큰 설명의 글자가 만든 규칙은 없다.
  - 이 묶음에서 지운 옛 이름 클래스는 23가지인데(부품 파일, 토큰 CSS, 안내 토스트에서 지운 줄을 세어 이 빌드의 CSS에서 찾음)
    규칙이 빠진 것은 위 일곱 가지(규칙 9개)다. 나머지 열여섯 가지(옛 본문·보조 글자색, 옅은 바탕, 브랜드 색, 딤 등)의 규칙은 CSS에
    남는다. 린트 밖에 둔 스토리·테스트나 고치지 않는 기록, 안내 글에 그 글자가 적혀 있어서다(§5 "Tailwind는 문서·주석·테스트까지
    훑어", §11. 화면과는 무관하다).
  - 예제 앱 진입 CSS는 325 → 338개, 42,658 → 44,258바이트다(복사본을 다시 만든 뒤). 빠진 5개는 링크 썸네일이 쓰던 셋(높이·너비
    7단계, 옛 옅은 바탕)과 다시 짜인 묶음 2다. 더해진 18개는 그 묶음 2와 새 레시피의 규칙 16이고, 링크 썸네일의 것(정사각 크기
    7단계) 말고는 예제 앱에 그 부품이 아직 없어 쓰이지 않는다(§11). 바뀐 3개는 위 전역 기본 규칙 둘과, 테마 변수에 글자 두께 둘이
    더해진 것이다.
- **검사 묶음**(`caffeinate -dims`로 묶음, 전원 연결): 위 측정을 마친 뒤 다른 변경(#712, 댓글 링크 카드)이 `main`에 병합돼, 그
  위(`373ba3c8`)로 옮긴 커밋에서 돌렸다(충돌 없음). #712는 공용 UI 부품·스토리·토큰 파일을 고치지 않았고 이 묶음 부품에 넘기는
  클래스도 바꾸지 않아(diff로 확인) 위 전후 측정은 다시 재지 않았다. 생성물 최신성(`pnpm tokens`를 한 번 더 돌려도 변경 없음),
  `pnpm check`, `pnpm check:docs`, `pnpm test`(파일 232개, 테스트 3,547개), `pnpm build`, `pnpm build-storybook`,
  `pnpm test:storybook`(파일 60개, 테스트 222개), 예제 앱 빌드(복사본을 다시 만든 뒤), `pnpm test:e2e`(chromium·mobile-chrome 397개,
  재시도 없음)가 첫 실행에서 모두 통과했다. 이 빌드의 앱·예제 앱 CSS는 규칙 비교에 쓴 빌드와 해시가 같다(그 뒤에 고친 토큰
  설명·주석·문서의 글자와 #712가 새 규칙을 만들지 않음).
  - 테스트 기대값을 바꾼 곳은 1곳이다. 안내 토스트 테스트(`NoticeToast.test.tsx`)가 설명 글자색 클래스를 글자 그대로 단언해, 부품의
    클래스를 새 이름으로 바꾸면서 기대값도 새 이름으로 바꿨다(가리키는 값은 같다). 계획의 "클래스 문자열 단언 7곳" 목록에 빠져
    있던 곳이다. 그 밖의 테스트 기대값은 바꾸지 않았다.
  - 이 묶음은 전환 클래스와 JS를 바꾸지 않아 계획의 임시 브라우저 스펙(PR 12·13 몫)은 만들지 않았다. 전환 속성의 계산값은 위
    77개 속성에 들어 있고 차이가 없다. 스토리를 바꾸지 않아 검사 묶음의 Storybook 빌드로 다시 재지도 않았다.
  - 계획 대조에서 짚인 문구(부품 파일 주석 셋, 토큰 설명 둘과 그 생성물, 문서)를 고친 뒤에는 `pnpm tokens`·`pnpm check`·
    `pnpm check:docs`·`pnpm test`·`pnpm build`만 다시 돌렸다(Storybook 테스트·예제 앱·e2e는 다시 돌리지 않았다). 다시 빌드한 앱
    CSS는 검사 묶음 때와 해시가 같다.

2026-12-15 실측 (3a단계 PR 6 상태 태그와 마무리, 워크트리 `ds-packaging-3a-pr6-wrapup`, `main` `9bd8d0a1` 기준) — 직접 측정. 같은
커밋에서 고치기 전과 뒤를 빌드해 견줬다.

- **앱**: 빌드 결과 164개 파일이 `version.json`(빌드 시각이 든다)만 빼고 바이트까지 같다(`diff -rq`). CSS 162,486바이트, JS
  1,078,716바이트다. 앱 화면은 바뀌지 않았다.
- **Storybook**: 스토리·문서 284개의 주소가 같다. 패키지 것은 241개이고 모두 `experimental` 태그가 붙었다.
- **문서 페이지의 배지**: 버튼과 글자 수 부품의 문서를 밝은·어두운 테마로 열어 계산값을 봤다. 설명 글자색은 두 테마 모두
  `rgb(46, 51, 56)`, 바탕은 흰색이다. 앱 쪽 문서(토큰 카탈로그)에는 배지가 나오지 않는다. 콘솔 오류는 없다.
- **검사가 실제로 막는지**(고쳤다가 되돌림): 버튼 스토리에서 태그를 빼고 빌드하면 `scripts/check-story-status.js`가 그 파일의 항목
  12개를 짚고 종료 코드 1로 끝난다. 옮긴 토스트 테스트는 성공 토스트의 위치를 바꾸면 3개가 실패한다.
- **검사 묶음**: `pnpm check`, `pnpm check:docs`, `pnpm test`(파일 237개, 테스트 3,615개), `pnpm build`, `pnpm build-storybook`,
  `pnpm test:storybook`(파일 62개, 테스트 222개), `pnpm build:example`, `pnpm test:e2e`(402개, 재시도 없음)가 통과했다.
- 3a단계의 앞 PR에서 잰 값은 각 PR 본문과 [3a 계획](./plans/2026-12-01-design-system-packaging-3a.md)의 "구현 결과"에 있다.

### 어두운 테마 검사와 대비 (2026-12-16)

[5단계 계획](./plans/2026-12-16-design-system-stage-5-checks.md)의 PR 1이다. 부품 스토리를 두 테마로 검사하게 하고, 찾은 위반을 모두 고쳤다.

- **스토리 테스트**: 241개를 밝은 테마와 어두운 테마로 한 번씩, 모두 482개를 돈다. 고치기 전 코드에서는 어두운 쪽 4개가 실패했고
  고친 뒤 모두 통과했다. Vitest가 알린 시간은 19.38초다(맥북, 2026-12-16).
- **검사가 실제로 어두운 테마를 보는지**(고쳤다가 되돌림): 테마를 넘기는 줄을 빼면 241개가 실패한다.
- **앱 화면**: 로컬에서 빌드한 파일을 가짜 API로 열고 axe 4.14.1의 `color-contrast`·`link-in-text-block`만 쟀다. 홈(필터 4개를 켠
  상태), 글 상세(AI 요약을 펴기 전과 편 뒤), 배포 확인, 계정, 북마크, 내 댓글, 글쓰기를 두 테마와 컴퓨터·폰으로 봤다. 같은
  방법으로 고치기 전 운영 파일에서는 18건, 고친 뒤에는 0건이다.

바꾼 색의 대비다. 작은 글자의 기준은 4.5:1이다([WCAG 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)).

| 자리                                           | 전                 | 후                       |
| ---------------------------------------------- | ------------------ | ------------------------ |
| 어두운 테마의 빨강·파랑·초록 채운 바탕 위 글자 | 2.89 · 2.65 · 2.10 | 6.85 · 7.48 · 9.43       |
| "AI 요약" 글자(밝은 테마, 마우스를 올렸을 때)  | 4.13(3.42)         | 본문색 글자라 위반 없음  |
| 댓글의 작성자 배지(밝은 테마)                  | 4.41               | 흰 글자로 바꿔 위반 없음 |

첫 줄은 토큰 값으로 계산한 것이고, 나머지 "전"은 axe가 잰 값이다.

### 고르거나 마우스를 올린 빨간 글자 (2026-12-17)

[5단계 계획](./plans/2026-12-16-design-system-stage-5-checks.md)의 PR 4다. 밝은 테마에서 axe 4.14.1로 쟀다. "전"은 운영 화면과 공개
Storybook, "후"는 같은 화면의 색만 바꾼 값이다. 고친 코드가 4.5 이상인지는 앱 화면은 `e2e/page-a11y.cases.ts`가, 메뉴 부품은
`KebabMenu` 스토리가 본다. 댓글 메뉴의 "삭제"는 글 메뉴와 클래스가 같아 따로 재지 않았다.

| 자리                                                   | 전   | 후   |
| ------------------------------------------------------ | ---- | ---- |
| 메뉴 부품의 빨간 항목, 폴더 고르기 창의 "북마크 안 함" | 4.0  | 5.39 |
| 글 메뉴의 "삭제", 댓글 좋아요, 필터 "초기화"           | 4.37 | 5.88 |
| 누른 상태의 글 좋아요                                  | 4.08 | 6.36 |

어두운 테마는 전에도 4.6 이상이라 바꾸지 않았다.

### 배지의 뜻, 말풍선, 버튼 글자색 (2026-12-17)

[계획](./plans/2026-12-17-design-system-stage-8-tone.md)의 PR이다. 배지의 글자와 바탕의 대비를 Storybook의 계산된 색으로 쟀다(두 테마,
페이지 바탕 위). 순서는 성공 · 주의 · 위험 · 안내다.

| 모양   | 밝은 테마                 | 어두운 테마                  |
| ------ | ------------------------- | ---------------------------- |
| 채움   | 4.59 · 9.45 · 4.77 · 4.60 | 9.43 · 9.45 · 6.85 · 7.48    |
| 옅음   | 7.25 · 7.45 · 5.56 · 7.37 | 8.89 · 8.86 · 4.86 · 8.15    |
| 테두리 | 7.99 · 8.27 · 6.42 · 8.43 | 13.08 · 13.31 · 6.85 · 11.77 |

- **이 앱의 화면은 그대로다.** `e2e/page-a11y.cases.ts`가 여는 138상태(화면·상태 69가지, 두 테마)의 요소 73,892개에서 글자·바탕·테두리
  색을 고치기 전후로 비교해 차이가 0이었다. 배포된 빌드에서만 보이는 버전 화면의 노란 띠는 운영용 빌드를 따로 띄워 비교했고 같았다.
- **처음에는 같지 않았다.** 버튼이 감싼 영역의 글자색을 물려받던 자리가 셋 있었다(§5 "다른 프로젝트에서 써 보고 고친 셋"). 앞선 조사는
  글자색 클래스가 있는 버튼을 뺐는데, 마우스를 올렸을 때의 색만 정한 버튼까지 함께 빠져 둘을 놓쳤다. 감싼 영역과 색이 다르면
  오류를 내는 임시 코드를 버튼에 넣고 e2e 전체를 돌려 더 없는 것을 확인했다.

## 10. 시행착오

**Tailwind 스캐너가 CSS/JS 주석·마크다운 문서도 전부 텍스트로 훑는다.** `globals.css`에
z-index 마이그레이션 배경을 설명하며, 옛 값을 나타내려고 "z" 뒤에 숫자를 붙인 실제
클래스 형태 그대로(예: z 뒤에 10을 붙인 문자열) 주석에 적었더니, `pnpm build` 후 dist
CSS에 그 클래스가 다시 나타났다. Tailwind v4는 JIT 스캐너가 프로젝트 전체 파일을
"코드인지 주석인지" 구분하지 않고 문자열 패턴만 찾기 때문에, 주석 안의 문자열도 유효한
클래스 후보로 인식해 미사용 유틸리티를 생성한 것이다. `eslint.config.js`의 새 룰 설명
주석, `docs/DECISIONS.md`의 배경 설명, 그리고 이 문서 초안 자체에서도 같은 방식으로
같은 문제가 재발했다 — 발견할 때마다 클래스 형태를 그대로 쓰지 않고 풀어서 서술하는
방식으로 고쳤다. 반대로 `CHANGELOG.md`와 `.claude/skills/responsive-ux/SKILL.md`에
이미 있던 과거 서술(옛 z-index 값을 그대로 적은 문장)은 같은 현상을 이미 일으키고
있었지만, 이번 작업 범위 밖의 파일이라 손대지 않았다.

**같은 문제가 이번엔 고칠 수 없는 자리에서 재발했다.** 타이포그래피 역할 토큰 작업
(2026-09-16) 계획 초안에 10px 임의값 클래스를 대상 목록으로 설명하며 그 형태 그대로
적었는데, 그 초안이 `docs/plans/2026-09-16-typography-tokens-a11y-gate.md`로 커밋된
뒤에야 발견했다. 이 파일은 `.claude/CLAUDE.md` "계획과 PR 본문" 규칙상 커밋 후 수정하지 않는
append-only 파일이라(CI가 수정 자체를 막는다) 고칠 수 없다 — `pnpm build` 산출물에
그 유령 유틸리티 클래스가 실제로 생성됨을 확인했다(어떤 컴포넌트도 참조하지 않아
화면 영향은 없음). 같은 문서 초안에서 발견한 `docs/DESIGN-SYSTEM.md`(이 문서, 아직
커밋 전)의 같은 서술은 이번에 고쳤다. 교훈: 계획 초안 단계에서부터 클래스 형태를
풀어 쓰는 습관이 필요하다 — 커밋된 뒤엔 늦다.

**a11y 게이트가 켜지자마자 2026-09-13부터 있던 진짜 버그를 잡았다.** `ColorsCatalog`
(`ColorSwatch`)가 `var(--color-<name>)`(Tailwind가 `@theme inline`용으로 붙이는
접두사 이름)를 인라인 style로 직접 읽었는데, 실측 결과 Tailwind v4의 `@theme inline`은
유틸리티 클래스 생성 시 참조값을 직접 인라인하고, `--color-<name>` 간접 변수 자체는
그 이름이 다른 곳에서 리터럴로 더 쓰이는 극소수(예: `destructive-foreground`/`scrim`/
`scrim-foreground`)만 실제로 `:root`에 남긴다 — `primary-foreground`처럼 대부분의
`-foreground` 변수는 `:root`에 존재하지 않는다. `color`는 상속 속성이라 `var()`가
무효가 되면 조용히 `body`의 `text-foreground`로 폴백돼, 스와치마다 다른 배경 위에
전부 같은 어두운 글자색이 깔리고 있었다(`getComputedStyle`로 실측: 모든 `-foreground`
스팬의 실제 `color`가 하나같이 `--foreground`와 동일했다). 시각적으로는 우연히 크게
어색하지 않아 아무도 눈치채지 못했지만, "primary" 스와치는 대비 1.1:1까지 떨어져
a11y 게이트가 첫 실행에서 바로 잡아냈다. 고침: `--color-<name>` 대신 `:root`/`.dark`에
항상 실존하는 원본 이름(`--<name>`)을 직접 읽도록 `ColorSwatch`를 수정했다(화면상
"primary" 등 일부 스와치의 글자색만 올바르게 바뀌고, 이미 우연히 맞았던 나머지는
그대로다 — 순수 버그 수정이라 별도 승인 없이 반영). `ZIndexCatalog`/`RadiusCatalog`는
`@theme static`/`@theme inline`이라도 실제 사용처가 많아 이 문제가 없음을 확인했다.

**"남은 것" 목록이 갱신되지 않아 이미 고친 버그를 "남았다"고 이틀 넘게 잘못 적어뒀다.**
2026-09-13 라운드가 §11에 "화면이 바뀌는 항목들(아이콘 14px→16px 버그·제목/빈상태
여백·`FilterChip` 호버)은 발견만 하고 이번엔 제외한다"고 적었는데, 실제로는 바로
다음 날(2026-09-14) PR #85에서 전부 고쳐졌다. 그런데 이 절이 갱신되지 않아, 이번
세션(2026-09-16)이 타이포 작업 계획을 쓰면서 그 문구를 그대로 `docs/plans/
2026-09-16-typography-tokens-a11y-gate.md`(append-only, 이미 커밋됨)에도 옮겨 적어
오류를 한 번 더 반복했다. 사용자가 "제외된 버그부터 고치자"고 요청한 뒤 `git log
--all -S "activeClassName"`/`-S "h-3.5"`로 실제 히스토리를 대조하고서야 발견했다 —
PR을 닫을 때 그 PR이 해소한 문제를 언급하는 다른 문서(§11 같은)를 갱신하는 절차가
없었던 게 근본 원인이다.

**"전부 해소됨"이라고 적은 PR #85의 `FilterChip` 호버 수정이 실은 라이트 모드
한정이었다.** 당시 방식은 `Button`의 ghost variant가 주는 호버 클래스를 호출부
`activeClassName`의 `hover:bg-X hover:text-X-foreground`로 twMerge를 이용해
덮어쓰는 것이었다. `hover:bg-*`는 같은 modifier 그룹이라 지워지지만, ghost가
함께 주는 `dark:hover:bg-accent/50`은 modifier 그룹이 달라(`dark:hover:` vs
`hover:`) twMerge가 못 지우고 그대로 남았다 — CSS 특이성도 `@custom-variant dark
(&:is(.dark *))`가 얹는 `:is(.dark *)` 한 단계 때문에 다크 쪽이 이겨서, 다크모드
활성 칩이 호버 시 흰 배경(`--primary`)에서 회색(`accent/50`)으로 덮이고 글자
(`--primary-foreground`, 검정)와 거의 구분이 안 됐다. 같은 구조의 버그가
`variant="ghost"` + `className`으로 `hover:bg-*`를 덮는 다른 8곳(`FolderSidebar`
칩, `PostCard` AI 요약 토글·댓글 수 버튼, `BookmarkFolderSelectDialog` 삭제 행,
`LikePostButton`, `CommentForm` 프리뷰 토글, `RecentSearchPanel`, `UserAvatar`)
에도 있었다. 2026-09-21, 덮어쓰기로 지우는 대신 호버 스타일이 애초에 없는
`none` variant를 `button.tsx`에 추가해 9곳 전부 해소했다 — `FilterChip`과
`FolderSidebar`의 비활성/비선택 분기처럼 호버 배경의 출처가 ghost뿐이던 곳은
같은 커밋에 `hover:bg-accent`/`hover:text-foreground`를 명시로 보완했다.

**Storybook a11y CI 간헐 실패 — 원인은 아바타 스토리의 깨진 이미지 경로였다(2026-09-30).**
PR CI `e2e` job(2026-12-20부터 `e2e-extra`)의 "Run Storybook a11y tests" 단계가 변경과 무관한 스토리(`divider`·`required-mark`·
`AppErrorFallback` 등)에서 `Failed to fetch dynamically imported module …/sb-vitest/deps/*.js`로
간헐 실패했다. 최근 CI 60회 중 12건이었고, 재실행하면 통과해 "기존 간헐 실패"로 넘겨 왔다
(2026-09-30 직접 측정: `gh run list --workflow CI --limit 60`에서 재시도한 run 12개를 골라,
`gh api repos/…/actions/runs/<id>/attempts/<n>/jobs`로 앞선 시도의 실패 단계를 셌다 — Storybook
a11y 12건, e2e 3건).

- **로그의 공통점**: 로그를 본 실패 5건 모두 직전에 `new dependencies optimized:`로 같은 11개
  (`react-dom/client`, `@tanstack/react-query`, `@tanstack/react-query-devtools`, `firebase/messaging`,
  `react-remove-scroll`, `dayjs`와 로케일·플러그인 5개)가 찍히고 `optimized dependencies changed. reloading`이
  이어졌다. 통과한 run 중에도 같은 리로드를 겪고 운 좋게 넘어간 경우가 있었다.
- **추적**: 11개는 스토리가 쓰는 것이 아니라 앱 진입점(`src/main.tsx` → `App`·`QueryProvider`·라우터·
  FCM·`date.util.ts`)의 의존성이었다. `DEBUG=vite:html-fallback pnpm test:storybook`으로 돌리자
  `Rewriting GET /broken-image.jpg to /index.html`이 찍혔다.
- **원인 연결**:
  - `avatar.stories.tsx`의 `Fallback` 스토리가 이미지 실패 화면을 보여 주려고 없는 경로를 썼다.
  - 개발 서버는 없는 경로의 GET 요청 중 Accept 헤더가 `text/html`이나 `*/*`를 포함하면 SPA 폴백으로
    `index.html`을 돌려준다(설치된 Vite 6.4.1 `htmlFallbackMiddleware` 조건, 소스 직접 확인).
  - 그 HTML을 변환하며 `<script src="/src/main.tsx">`를 미리 변환했고, 거기서 앱 셸 의존성을 새로
    발견해 재최적화·리로드했다.
  - 로컬은 테스트가 약 5초 만에 끝나 리로드 전에 종료돼 재현되지 않았다(직접 측정: 캐시 없는 새
    워크트리에서 `DEBUG=vite:deps pnpm test:storybook`의 Vitest `Duration` 5.15초, `new dependencies found`
    로그는 테스트 종료 직후 찍힘). 느린 CI에서는 발견이 테스트 도중에 겹쳐 실행 중이던 스토리가 옛 청크를
    못 불러왔다.
- **고침**: 깨진 이미지를 네트워크 요청이 없는 `data:image/png;base64,`로 바꿨다. 같은 콜드 조건
  (캐시 없는 새 워크트리)에서 HTML 폴백 0회, `main.tsx` 변환 0회, 뒤늦은 의존성 발견 0회를
  확인했고, 대체 표시("CN")도 그대로 나온다.
- **기각한 대안**: 경고를 띄우는 Vitest 소스(`browserLoader.ts`([vitest-dev/vitest의 node/plugins 디렉터리](https://github.com/vitest-dev/vitest/tree/main/packages/vitest/src/node/plugins)))는
  _"안정적으로 쓰려면 새로 최적화된 의존성을 설정의 `optimizeDeps.include`에 직접 추가하라"_ (번역)고
  안내한다. 하지만 그렇게 하면 원인은 둔 채 스토리가 쓰지 않는 앱 셸 의존성을 매번 미리 번들하게 된다.
  CI 캐시(캐시 없는 첫 run은 그대로 실패)와 테스트 자동 재시도(진짜 실패까지 가림)도 기각했다.
- **재발 감시**: `ci.yml`의 해당 단계는 로그에 `optimized dependencies changed`가 찍히면 테스트 통과
  여부와 상관없이 실패하고, 발견된 의존성 목록을 출력한다. 이 문구는 Vite optimizer 로그 원문이라
  Vite를 올려 문구가 바뀌면 감시가 조용히 꺼질 수 있다 — Vite 업그레이드 때 확인한다.

**역할 토큰으로 바꾼 4곳이 6주간 다른 크기·색으로 보였다 — `cn()`이 토큰을 글자 색으로 봤다(2026-10-28 발견).**
타이포그래피 토큰 도입(#110, 2026-09-16)은 좋아요·댓글 수 버튼, 댓글 작성자 배지, 검색창 단축키(Kbd)의
`text-[10px]`를 `text-micro`(11px)로 바꿨다. 빌드 CSS에 유틸리티가 생겼는지는 봤지만(§9), 화면 계산값은 재지 않았다.

- **발견**: 북마크 폴더 화면 이름 수정(#440)에서 입력에 `md:text-screen-title`을 줬더니 14px로 나왔다. 같은
  구조를 찾다가 운영(360px)에서 쟀더니 좋아요·댓글 버튼이 11px가 아니라 14px였고, 댓글 버튼은 회색
  (`oklch(0.542 0 0)`)이 아니라 본문색(`oklch(0.145 0 0)`)이었다(직접 측정: `getComputedStyle`).
- **원인**:
  - `cn()`은 설정 없는 tailwind-merge 3.4.0이었다. 기본 설정은 `xs`~`9xl`만 글자 크기로 안다
    (`node_modules/tailwind-merge/dist/bundle-mjs.mjs`의 `'font-size'` 그룹과 `theme.text: [isTshirtSize]`).
  - 그래서 `text-micro`를 글자 색으로 분류했다. 같은 줄의 `text-muted-foreground`를 지웠고, `Button`의 `text-sm`은
    다른 그룹이라 남겼다.
  - 남은 둘 중 무엇이 이기는지는 Tailwind 4.1.18의 유틸리티 정렬이 정한다(`dist/lib.js`). 순서는 변형 → 처음 다른
    속성 → 속성이 많은 쪽 먼저 → 이름순이다. 두께가 없는 `text-micro`는 이름순에서 `text-sm`보다 앞에 놓여
    `text-sm`이 이겼다.
  - 이전 `text-[10px]`는 tailwind-merge가 길이 값으로 알아 `text-sm`을 지웠기에 문제가 없었다.
- **고침**: `packages/ui/src/lib/tailwind/utils.ts`에서 `extendTailwindMerge`로 글자 크기 토큰 22개(`t1`~`t14`, 역할 8개)를
  `theme.text`에 등록했다. 화면은 #110이 의도한 모습(11px·원래 색)으로 돌아왔다. 토큰을 빠뜨리지 않게
  `utils.test.ts`가 토큰 CSS(`packages/ui/src/styles/tokens.css`)의 `--text-*`를 읽어 하나씩 대조한다.
- **반대 방향 부작용**: 이제 역할 토큰 위에 기본 크기를 덮으면 `cn()`이 토큰을 통째로 지워 두께도 빠진다.
  `BookmarkFolderSelectDialog.tsx`의 `DialogTitle className="text-base"`가 그 자리라 `font-semibold`를 함께 줘 지금
  모습(16px·600)을 지켰다. 같은 이유로 #440의 important(`md:text-screen-title!`)는 뺐다.
- **그 뒤(2026-11-25)**: 이름 목록을 손으로 적지 않는다. `utils.ts`는 원본에서 만든 `TEXT_SIZE_TOKEN_NAMES`를 읽고,
  `utils.test.ts`는 토큰 CSS 대신 생성된 토큰 목록(`@baechan/ui/tokens`의 `TOKENS`)과 대조한다(§5 "토큰 원본과 생성물").

**다크 토큰에 라이트 설명이 딸려 왔다 — Style Dictionary가 같은 토큰을 속성 단위로 합친다(2026-11-25 발견).**
토큰 원본을 처음 만들 때 라이트 파일과 다크 파일을 Style Dictionary 5.8.0에 `source` 목록으로 함께 넘겼다.

- **발견**: 생성된 토큰 표의 `info`·`success` 행에서 "다크:" 뒤에 라이트의 설명이 한 번 더 나왔다. 다크 파일의 두
  토큰에는 설명(`$description`)이 없다.
- **원인**: 같은 경로의 토큰이 두 파일에 있으면 뒤 파일이 앞 파일을 통째로 바꾸지 않고 속성 하나씩 덮어쓴다. 다크
  토큰에 없는 속성은 라이트 것이 남는다. 설명만 그런 것이 아니라 값 객체 안쪽도 같다 — 라이트 값이
  `{ components: [0.5, 0.1, 30], alpha: 0.5 }`, 다크 값이 `{ components: [0.9, 0.2, 60] }`인 토큰을 두 파일로 넘기면
  합친 값이 `{ components: [0.9, 0.2, 60], alpha: 0.5 }`가 된다(직접 실행). 지금 패키지 토큰에는 라이트에만 알파가
  있는 색이 없어 값은 틀리지 않았다.
- **고침**: 파일 합치기를 `build-tokens.js`의 `addToTree`가 한다. 토큰을 통째로 놓고, 합친 나무 하나를
  Style Dictionary에 `tokens`로 넘긴다. 다크 파일에만 있는 토큰이나 기본 파일끼리 겹치는 토큰은 실수로 보고 멈춘다.
- **남는 한계**: 그룹에 붙은 `$type`을 다크 파일이 다르게 적어도 잡지 않는다(다크 파일의 `$` 속성은 읽지 않고
  기본 파일 것을 쓴다).

**뮤테이션 테스트만 `@baechan/ui/tokens`를 못 찾았다 — Stryker 설정의 별칭이 공개 경로를 폴더로 풀었다(2026-11-25 발견).**
`cn()`이 생성된 토큰 목록을 읽게 바꾼 PR(#687)에서, 단위 테스트·e2e는 모두 통과했는데 PR의 뮤테이션 댓글만 "보고서가 없다"고
했다(뮤테이션 잡은 정보용이라 실패해도 통과로 표시된다).

- **발견**: CI 로그에서 Stryker가 바꾼 파일 `utils.ts`를 대상으로 골랐고, 변이를 넣기 전 첫 테스트 실행에서 _"One or more
  tests failed in the initial test run"_ 으로 멈췄다. Stryker가 쓰는 Vitest 설정으로 직접 돌리니 테스트 파일 61개가
  _"Failed to resolve import "@baechan/ui/tokens" from "packages/ui/src/lib/tailwind/utils.ts""_ 로 실패했다.
- **원인**: `vitest.stryker.config.ts`는 `@baechan/ui`를 패키지 `src` 폴더로 바꾸는 별칭을 둔다(sandbox 사본을 보게
  하려고, [원칙 문서 §1.5](./DESIGN-SYSTEM-PRINCIPLES.md)). 그러면 `@baechan/ui/tokens`가 없는 폴더 `packages/ui/src/tokens`로
  풀리는데, 패키지 `exports`에서 이 경로는 `packages/ui/src/generated/tokens.gen.ts`를 가리켜 폴더 구조와 다르다. 앱
  테스트(`unit` 프로젝트)만 이 별칭을 물려받고, 패키지 자체 테스트는 패키지 설정으로 풀려 통과했다.
- **고침**: `@baechan/ui/tokens` 별칭을 일괄 별칭보다 먼저 적었다. 설치본 Vite 6.4.6은 객체로 적은 별칭을 키 순서대로
  배열로 바꾸고 import마다 처음 맞는 항목을 쓴다(`normalizeAlias`, 별칭 플러그인의 `entries.find`). 고친 뒤 같은 설정에서
  테스트 파일 219개가 모두 통과한다.
- **남는 한계**: 패키지에 공개 경로를 더할 때 `src` 폴더 구조와 다르면 이 별칭에도 한 줄을 더해야 하고, 검사로는 막지
  않는다. 뮤테이션 댓글이 "보고서가 없다"고 하면 잡 로그의 첫 테스트 실행부터 본다.

**예제 앱이 고치기 전 패키지를 빌드했다 — 복사본은 설치할 때만 만들어진다(2026-11-28 발견).** Button 파일럿(PR 8)에서 예제 앱
빌드가 통과했는데, 진입 CSS에 레시피의 새 이름 클래스가 하나도 없었다.

- **원인**: 예제 앱은 패키지를 링크가 아니라 복사본으로 깐다(pnpm `dependenciesMeta.injected`, `examples/next/package.json`). 복사본은
  `pnpm install` 때 저장소 루트 `node_modules/.pnpm/@baechan+ui@file+packages+ui_…` 아래에 만들어지고, 그 뒤 `packages/ui`에서 고친
  파일은 들어가지 않는다. 이 워크트리의 복사본은 워크트리를 만든 직후의 것이라 새 폴더 `src/recipes`가 없었다. 앱과 Storybook은
  링크(`node_modules/@baechan/ui` → `packages/ui`)라 이 문제가 없다.
- **확인하는 법**: 2026-12-15(3a PR 5)부터 `pnpm build:example`이 포장본 빌드 → `pnpm install --frozen-lockfile` → 예제 앱 빌드를 한 번에
  한다([원칙 문서 §1.5 "예제 앱"](./DESIGN-SYSTEM-PRINCIPLES.md#예제-앱)). 그 전에는 예제 앱을 빌드하거나 비교하기 전에 설치를 따로 돌렸다(lockfile은
  바뀌지 않는다). 복사본 안의 고친 파일에 새 글자가 있는지 grep으로 본다. 전후 비교는 기준 상태로 되돌린 뒤에도 다시 설치한다.
- **남는 한계**: CI는 매번 새로 설치하므로 PR 검사는 맞다. 로컬에서만 생기는 일이라 검사로 막지 않았다. PR 7(#704)의 예제 앱 비교도
  같은 꼴로 쟀다(결론이 맞는 근거는 §9 2026-11-28 항목).

### Storybook 문서 페이지의 바탕은 다크 토글을 따라오지 않는다 (2026-12-15)

부품 문서의 제목 아래에 상태 배지와 설명을 넣었더니, 다크로 바꾸면 설명이 보이지 않았다(글자 `oklch(0.985 0 0)`, 바탕
`rgb(255, 255, 255)`).

- **원인**: 다크 토글은 `<html>`에 `dark` 클래스를 붙여 우리 토큰만 바꾼다(`.storybook/preview.tsx`의 `withTheme`). 문서 페이지의
  바탕은 Storybook 테마가 칠해 늘 흰색이고, 우리가 넣은 글자는 `body`의 글자색을 물려받는다.
- **고침**: 설명 글자를 Storybook 테마의 글자색으로 칠했다(`.storybook/ComponentStatus.tsx`의 `useTheme`).
- **남는 것**: 문서 페이지에 우리 글자색을 쓰는 요소를 더하면 같은 일이 생긴다. 검사로는 막지 않으니 다크로 바꿔 눈으로 본다.

### 어두운 테마의 대비 위반을 검사가 석 달 동안 보지 못했다 (2026-12-16)

- **증상**: 접근성 검사는 늘 통과했는데, 공개 Storybook을 어두운 테마로 재니 스토리 4개가 위반이었다. 켠 칩의 흰 글자(토큰
  카탈로그, 누르는 칩, 필터 칩)와 본문 링크다. 앱의 필터 칩에도 그대로 보였다.
- **원인**: 스토리 테스트는 테마를 고르지 않아 늘 밝은 테마로만 그렸다. 2026-09-16에 대비를 고칠 때 "다크 모드 값은 이미 통과"라고
  적은 것은 어두운 바탕 위에 놓인 글자색을 계산한 것이고, 채운 바탕 위의 흰 글자는 보지 않았다. 어두운 테마에서는 바탕이 밝아지는데
  글자는 흰색 그대로였다.
- **고침**: `vitest.config.ts`가 같은 스토리를 두 테마로 돌리고, `.storybook/vitest.setup.ts`가 정말 그 테마로 그렸는지 스토리마다
  확인한다. 테마가 안 넘어가면 어두운 쪽도 밝은 테마로 돌아 조용히 통과하기 때문이다.
- **색**: 어두운 테마에서 채운 바탕 위의 글자를 거의 검정으로 바꿨다(2026-12-16 사용자가 두 안의 화면을 보고 고름). 진 쪽은 바탕을 밝은
  테마와 같은 진한 색으로 바꾸는 안이다. 대비가 4.6~4.8로 기준에 가깝고 같은 바탕색을 쓰는 다른 곳까지 달라진다.
- **예외 하나**: 삭제 버튼과 위험 배지는 어두운 테마에서 바탕을 60%만 칠해 어둡다. 어두운 글자가 읽히지 않아 부품 토큰에서 흰 글자로
  남겼다(배지의 위험 종류는 #815에서 없애 지금은 삭제 버튼만 그렇다). 채운 바탕색을 옅게 칠하는 부품을 새로 만들면 글자색도 따로 정해야 한다.
- **AI 요약**: 위반은 밝은 테마에만 있었지만 글자를 두 테마 모두 본문색으로 바꿨다(2026-12-16 사용자가 고름). 어두운 테마만 파랑으로
  두면 같은 글자가 테마마다 다른 규칙을 갖는다.
- **링크**: 본문 링크는 색으로만 구분됐고 어두운 테마에서 본문 글자와의 차이가 2.53:1이었다. 늘 밑줄을 긋는다.

### 마우스를 올린 상태의 대비를 검사가 보지 못했다 (2026-12-17)

- **증상**: 메뉴 스토리에 키보드 동작(`play`)을 더하자 초점이 간 빨간 항목이 대비 4.0으로 걸렸다. 같은 까닭으로 앱에서도 다섯 자리가
  기준에 못 미치는 것을 쟀다(§9 "고르거나 마우스를 올린 빨간 글자").
- **원인**: `fg.critical`은 흰 바탕에서 4.76으로 기준을 조금만 넘는다. 고르거나 마우스를 올리면 바탕이 회색이나 옅은 빨강으로 칠해져
  4.5 아래로 내려간다. 글 좋아요는 까닭이 다르다. 마우스를 올리면 글자색을 80%로 옅게 하고 있었다. 화면 검사는 메뉴를 열기만 하고 항목을 고르지 않았다.
- **고침**: 바탕이 칠해진 동안만 더 진한 `fg.critical-contrast`를 쓴다(2026-12-17 사용자가 두 안의 화면을 보고 고름). 진 쪽은 밝은 테마의
  빨간 글자를 모두 진하게 하는 안이다. 이미 기준을 넘는 오류 글까지 달라진다.
- **이름은 당근과 같다**: 당근은 옅은 빨간 바탕의 알림 상자 글자에 `fg.critical-contrast`를 쓴다(§5 "부품 토큰"의 callout). 고른 메뉴
  항목에는 당근도 `fg.critical`을 그대로 쓰므로, 메뉴에 쓴 것은 우리 선택이다.
- **검사가 못 보는 것**: axe는 글자가 하나뿐이면 대비를 판정하지 않는다(`shortTextContent`). 좋아요 수가 "2"이면 걸리지 않아 검사용
  데이터를 두 자리로 바꿨다. 마우스를 올린 상태는 `e2e/page-a11y.cases.ts`에 적어 둔 자리만 본다.

### raw 팔레트 클래스가 공용 UI에 남아 있었다 (2026-09-09)

"하드코딩 색상 금지"가 문서 규칙뿐이던 때, 2026-09-09 감사에서 `ImageAttachmentField.tsx`(2026-11-20에 `packages/ui/src/elements/ImageAttachmentButton.tsx`·`ImageAttachmentPreviews.tsx`로 나뉨)·`SearchInput.tsx`,
`packages/ui/src/layouts/AuthLayout.tsx`·`ErrorLayout.tsx`에 raw gray/zinc 팔레트 클래스가 남아 있는 것을 찾아 같은 날 토큰 기반
클래스로 고쳤다. 2026-09-13부터 ESLint `custom-tailwind/no-raw-color`가 같은 종류의 회귀를 pre-commit과 `pnpm check`에서 막는다.

## 11. 남은 것

- **타이포그래피 역할 층·화면 치환·a11y CI 게이트 전부 완료**: 2026-09-16
  `docs/plans/2026-09-16-typography-tokens-a11y-gate.md`에서 스케일 층(`--text-t1`~
  `--text-t14`)을 화면 무변경으로 먼저 추가한 뒤, Artifact 미리보기로 사용자 승인을
  받아 역할 토큰(`--text-screen-title`/`section-title`/`subsection-title`/`micro`)과
  h1 5곳·h2 3곳·10px 임의값 4곳 = 12곳 치환을 마쳤다 — line-height가 Tailwind
  기본값과 달랐던 만큼 일부 텍스트의 실제 렌더링이 바뀌었다(`--text-section-title`이
  가장 큰 -4px, 페이지 제목 두께는 semibold로 통일). 머지 직후 감사에서 인프라
  갭 4가지를 추가로 발견해 같은 날 고쳤다 — 역할 토큰이 Storybook 카탈로그에 없던
  것(`RoleTokens` 스토리 신설), `design-tokens` skill의 트리거 메타데이터가
  타이포그래피를 안 다루던 것, `ci.yml`의 `pull_request` 트리거가 base를 `main`으로
  제한해 스택 PR(다른 PR 브랜치를 base로 하는 PR)에서 CI가 자동으로 안 돌던 것
  (실제로 이 라운드의 PR #109가 그 사각지대에 걸려 자동 CI 0건이었다), `pnpm build`가
  CI에 없어 토큰의 CSS 생성 실패를 머지 전에 못 잡던 것. 이어서 계획의 PR-4(a11y
  CI 게이트)도 같은 날 완료했다 — `.storybook/vitest.setup.ts` 신설, `vitest.config.ts`를
  `unit`/`storybook` 2개 프로젝트로 분리, `.storybook/preview.tsx`에
  `parameters.a11y.test: 'error'` 전역 설정, `ci.yml`의 `e2e` job에
  `pnpm test:storybook` 스텝 추가(기존 Playwright 브라우저 설치 재사용, 별도
  job 안 만듦). 계획이 "42개 스토리"라고 추정했던 것은 실측 결과 파일 43개·
  story export 151개였다 — 실제로 `test:'error'`를 켜자 14개 테스트가 실패했고
  (예상보다 관리 가능한 규모), 그중 1건(아이콘 버튼 `aria-label` 누락)만 고치고
  나머지 12건은 색상 토큰 대비 부족(`--muted-foreground`/`--info`/`--category`/
  `--success` 등, 앱 전역에 쓰이는 토큰이라 값 조정은 시각 변경 승인 필요)과
  Radix Select 트리거의 접근 가능한 이름 부재(원인 미상, 추가 조사 필요)로
  `parameters.a11y.test: 'todo'` + 사유 주석으로 낮췄다 — 전체 목록은 아래
  "a11y 잔여 목록" 참고. 이 과정에서 `DesignTokens.stories.tsx`의 `ColorSwatch`가
  2026-09-13부터 갖고 있던 실제 버그(§10 참고)도 우연히 발견해 고쳤다.

### a11y 잔여 목록 (`parameters.a11y.test: 'todo'`) — 전부 해소됨

2026-09-16 같은 날 세 라운드에 걸쳐 14건 전부 해소했다. `parameters.a11y.test:
'todo'`는 이제 코드베이스에 0건이다(`rg "a11y.*test.*todo" src packages/ui/src`로
확인).

- **색상 토큰 4종 대비 부족 (7건)**: `--muted-foreground`/`--info`/`--category`/
  `--success`가 원인이던 `DesignTokens`(Colors)·`kbd`(Command, Complex
  Combination)·`FilterChip`(Default, Interactive, Active Variants)·
  `BackToTopButton`·`MarkdownContent`·`FormField`(With Success Description) —
  Artifact 미리보기로 사용자 승인을 받아 `globals.css` 라이트 모드 값(명도만
  조정, 색상·채도 유지)을 전부 4.60:1 이상으로 올렸다(아래 §"색상 토큰 대비
  개선" 참고).
- **`select.stories.tsx`의 `button-name` (3건)**: 원인을 실제로 조사한 결과 —
  `role="combobox"`는 ARIA 스펙상 "name from content"를 지원하지 않는 역할이라
  (버튼과 달리) 화면에 보이는 placeholder/값 텍스트를 접근성 이름으로 자동
  인식하지 않는다. `SelectTrigger`에 `aria-label`이 필요했다. 스토리 3개
  전부와 **실제 앱의 유일한 실사용처**(`BookmarkPage.tsx`의 정렬 Select
  2곳)에도 같은 수정을 적용했다 — 조사해보니 스토리에만 있던 문제가 아니라
  실제 화면에도 있던 진짜 접근성 버그였다.
- **`AsyncBoundary.stories.tsx`의 `/10` 틴트 조합 (1건)**: `--destructive`
  자체는 흰 배경 위에서 4.76:1로 충분하지만, `/10` 틴트 배경 위에서는 4:1로
  떨어졌다 — 틴트를 걷어내고 일반 배경 위 테두리로 바꿔 해결(데모 전용이라
  화면 영향 없음).

### 색상 토큰 대비 개선 (2026-09-16, 위 목록의 후속 라운드)

Storybook a11y 게이트가 실측한 4개 토큰의 라이트 모드 대비 미달을
[Artifact 미리보기](https://claude.ai/artifact/UfsZXFcvR1CXPQY5o5sjiB)로
사용자에게 보여주고 승인받아 고쳤다. OKLCH→sRGB 변환 후 WCAG 상대 휘도 공식으로
직접 계산해, 색상(H)·채도(C)는 그대로 두고 명도(L)만 낮춰 4.60:1(반올림 오차
여유 포함)을 넘기는 최소값을 찾았다. 다크 모드 값은 전부 7:1~9.4:1로 이미
통과라 손대지 않았다(직접 계산 확인).

정정(2026-12-16): 이 계산은 어두운 바탕 위의 글자색만 봤다. 같은 색을 바탕으로 칠하고 흰 글자를 얹은 자리는 2.10~2.89로
기준에 못 미쳤고, 2026-12-16에 고쳤다(§10 "어두운 테마의 대비 위반을 검사가 석 달 동안 보지 못했다").

| 토큰                 | 라이트 L      | 비고                                                                                                        |
| -------------------- | ------------- | ----------------------------------------------------------------------------------------------------------- |
| `--muted-foreground` | 0.556 → 0.542 | `#737373`→`#6f6f6f`, 육안 구분 거의 안 됨                                                                   |
| `--info`             | 0.585 → 0.575 | `#226eff`→`#1e6aff`, 육안 구분 거의 안 됨                                                                   |
| `--category`         | 0.606 → 0.597 | `#8d4fff`→`#8a4cff`, 육안 구분 거의 안 됨                                                                   |
| `--success`          | 0.627 → 0.543 | `#2ba321`→`#008900`, **유일하게 눈에 띄게 진해짐**(원래 3.29:1로 가장 크게 미달했던 만큼 조정 폭도 가장 큼) |

- **spacing 토큰 — 숫자 눈금은 Tailwind 것을 그대로 쓰고, 반복 패턴은 컴포넌트로 하나씩
  해소 중(2026-09-16~17)**. 2026-11-27에 이름 붙은 역할 간격 하나(칩 사이)를 더했다 — 아래의 "숫자 눈금을 잠그지 않는다"는
  판단은 그대로이고, "이름 붙은 간격을 하나도 두지 않는다"는 부분만 뒤집혔다(이유는 §5 "역할 간격"). 아래는 2026-09-16의 기록이다.
  Tailwind v4의 `--spacing`은 `gap-2`·`p-4`·`h-9`·
  `size-4`가 전부 파생되는 단일 배수 변수라, 색상/z-index와 같은 "CSS 커스텀
  프로퍼티 + `no-raw-*` 룰" 해법이 안 맞는다 — `--spacing: initial`로 잠그면
  591개 className이 무너진다. 게다가 padding·margin·gap에 고정 숫자를 넣은 이스케이프
  (`p-[13px]`류)가 0건이라 "하드코딩 색상"에 해당하는 문제도 없다 — 남은 이스케이프
  (`CommentComposer.tsx`·`BottomTabBar.tsx`·`GlobalPostMemoDialog.tsx`·`BookmarkFolderNameSheet.tsx`의 `pb-[…env(safe-area-inset-bottom)…]`,
  `CommentItem.tsx`의 `scroll-mt-[calc(var(--navbar-height)_+_24px)]`)은 safe-area·navbar
  높이처럼 배수 토큰으로 못 바꾸는 값을 계산한다(2026-12-23 재확인). 실제 문제는 같은 의미의
  UI를 여러 곳이 각자 구현하며 서로 다른 숫자를 고른 것 — `EmptyState`(신규,
  `ErrorState`와 대칭 구조)로 빈 상태 문구 패턴 5곳을, 이어서 `PostCard.tsx`
  안 조회수 gap(`gap-1` → `gap-1 md:gap-1.5`, 같은 파일 안 다른 액션 버튼과
  통일)과 `PostListFilter.tsx`의 필터 카드(공용 `Card` 재사용, raw div
  재구현 정리)를 고쳤다.
  - **로딩 스피너 래퍼 패딩(재검토 결과 버그 아님으로 판단)**: `py-10`
    (`BookmarkFolderSelectDialog.tsx`, 모달 내부 — #275 이후 스켈레톤 행으로 바뀌어 지금은
    없다)·`py-4`(`BookmarkFolderSidebar.tsx`,
    좁은 사이드바)는 `py-12`(`BookmarkPostList.tsx`/`MobileBookmarkFolderList.tsx`,
    전체 화면 본문 영역)와 다르지만, 다시 읽어보니 **맥락(좁은 임베드 공간 vs
    본문 영역)이 실제로 달라 의도된 밀도 차이일 가능성이 높다** — 처음엔
    "2곳 불일치"라고 단정했다가 재조사 후 "버그로 확신할 수 없다"로 정정,
    손대지 않기로 했다.
  - **카드 패딩 — `p-3`으로 통일(2026-09-17)**: `PostCard`·
    `MobileBookmarkFolderList` 폴더 카드는 이미 `p-3`였고, `MyCommentCard`만
    `p-4`였다. [Artifact 미리보기](https://claude.ai/artifact/B2V5ovgE93iggx8WqEYRoe)로
    실제 댓글 카드가 `p-3`에서 어떻게 보이는지 확인받은 뒤 반영했다 —
    레이아웃 시프트 방지를 위해 `MyCommentCardSkeleton.tsx`의 패딩도
    함께 맞췄다(그 파일 자체의 주석이 "MyCommentCard와 동일하게 맞춰야
    한다"고 이미 명시하고 있었다). 2026-12-31에 글 카드와 내 댓글 카드는 16px로 바뀌었다(§5 "글 카드와 내 댓글 카드의 모양").
  - **리스트 행 패딩(4종)**: 사용자 요청으로 이번엔 그대로 둔다 — 모달
    (`px-4 py-2.5`)·모바일 검색(`px-4 py-3`)·모바일 폴더 고정 행
    (`px-4 py-3.5`)·데스크톱 사이드바(`px-3 py-2`) 4가지 맥락이 각자
    다르다고 판단, 미착수 상태 유지.
- **화면이 바뀌는 항목들 — 전부 해소됨(2026-09-14, PR #85)**: 아이콘 9곳의 14px
  의도 vs 16px 실제 렌더링 버그(`button.tsx`의 CSS 명시도 문제), 페이지 제목·빈
  상태 여백 통일, `FilterChip`의 호버 불일치 버그 — 이 절이 2026-09-13에 "발견만
  하고 제외"로 적어둔 뒤 갱신되지 않았는데, 실제로는 하루 뒤 PR #85에서 전부
  고쳐졌다(브라우저 검증 포함, 변경 내용은 그 PR의 커밋 메시지 참고). **단,
  `FilterChip` 호버 수정은 라이트 모드 한정이었다** — 다크모드는 2026-09-21에
  별도로 해소됐다(§10의 "전부 해소됨이라고 적은 PR #85의 `FilterChip` 호버 수정이
  실은 라이트 모드 한정이었다" 문단 참고). 같은 구조의 버그를 가진 ghost 버튼
  8곳도 이때 함께 고쳤다.
- **shadcn 커스텀 레지스트리**: 다른 프로젝트로 토큰·컴포넌트를 이식하는 실제
  인프라는 이번에 만들지 않았다 — §5의 "재사용성" 구분만 남겨뒀다. 2026-11-18에 레지스트리 대신 npm 패키지로 방향을 정했다([`DESIGN-SYSTEM-ROADMAP.md`](./DESIGN-SYSTEM-ROADMAP.md) §2).

### 제목+두께 조합 ESLint 룰 (2026-09-16)

`text-{크기} font-{semibold|bold}` 조합을 잡는 `custom-tailwind/no-raw-title`
룰을 도입하고, 실측된 22곳 중 시각 변경이 필요한 4개 그룹(Dialog 제목·포스트
카드 제목·폴더 그룹 라벨 4곳·최근 검색 라벨)을 새 역할 토큰(`text-card-title`/
`text-group-label`)으로 전환했다(Artifact 승인,
https://claude.ai/artifact/HFhnbYBfxXTYL2HmbQQY12). 나머지 15곳(브랜드
워드마크·배지·마크다운 헤딩·외부 링크 메타데이터)은 제목이 아니라는 이유를
남긴 `eslint-disable-next-line` 예외 주석으로 처리했다.

- **`ErrorLayout.tsx:20`의 60px 에러 페이지 타이틀 — 해소됨(2026-09-16 후속
  라운드)**: 룰 도입 직후 처음 걸린 곳인데, 계획했던 22곳 조사(당시
  `text-4xl`까지만 스캔)에 없던 사각지대였다 — 기존 6개 역할 토큰 어디에도
  안 맞고(가장 큰 screen-title도 20px), SEED 스케일의 t13/t14(40px/48px,
  "sm 이상 권장" 대형 제목용)와도 정확히 안 맞았다. 실제 렌더링(404 페이지,
  브라우저 실측)을 확인한 결과 60px 자체는 시각적으로 문제없는 의도된
  스타일이었다 — `pages/*`가 넘기는 실제 타이틀이 스토리 데모("404" 같은
  짧은 코드)와 달리 전부 문장형 메시지("페이지를 찾을 수 없어요" 등)라는
  점도 함께 확인했지만, 60px에서 줄바꿈 없이 깔끔하게 렌더됐다. 값을 바꿀
  이유가 없어 새 역할 토큰 `text-display-title`(60px/60px/bold)을
  `text-6xl font-bold`의 기존 계산값 그대로 신설했다 — group-label과 같은
  "이름만 붙이는 순수 정리"라 별도 Artifact 승인 없이 반영했다.

### 부품 토큰 Phase 5b에서 남은 것 (2026-11-30, PR 14 뒤)

[Phase 5b 계획](./plans/2026-11-28-design-tokens-phase5b.md)의 묶음 PR 여섯(PR 9 기반, PR 10 입력 부품, PR 11 폼 조립, PR 12
대화창·메뉴·툴팁, PR 13 알림·상태, PR 14 칩·표면·틀과 공용 UI 옛 이름 린트)이 모두 끝났다. 게이트 5 답도 모두 반영됐다(§5 "부품
토큰"의 "화면이 바뀌는 이름 정리" 끝 "반영" 줄). 다음은 3단계(패키지화)이고 별도 계획으로 한다. 아래는 옮기면서 보았지만 이
계획의 범위 밖이라 그대로 둔 것이다.

- **입력칸 테두리 대비**: 라이트 1.26, 다크 1.25로 두 모드 모두 3:1에 못 미친다. 게이트 5 ②는 이 한계를 고치지 않았다
  ([`DECISIONS.md`](./DECISIONS.md) 2026-11-28 "공용 UI 옛 색 이름"의 "대가"). 보완할지는 따로 정한다.
- **값이 다른 옛 이름 별칭 셋**(`accent-foreground`, `secondary-foreground`, `input`): 해결됨. 3a단계 PR 1(2026-12-01)에서 별칭
  27개를 모두 지웠다(§5 "색 이름").
- **예제 앱 CSS의 쓰지 않는 규칙**: 패키지 CSS가 레시피 폴더를 훑어 예제 앱에 입력 부품·폼 조립·대화창·메뉴·단축키 칸·알림과
  상태·칩과 표면 부품 레시피 규칙이 8.0KB쯤 든다(36,259 → 44,258바이트). 부품이 패키지로 옮겨 가는 3단계에서 쓰인다.
- **SearchInput의 덧칠이 일부만 적용된다**(PR 11 측정에서 봄, 그 전부터 같음): 검색칸은 반투명 배경과 초점 때 바닥 배경을 Input에
  덧칠하는데 실제로 보이는 것은 라이트 배경(보통·초점)뿐이다. 다크에서는 Input의 다크 배경 클래스가 이긴다. 맞추면 화면이 바뀌므로
  어느 쪽을 의도로 볼지 따로 정한다. 함께 덧칠하던 초점 때 1px 브랜드 링은 2026-12-31에 지웠다(§5 "키보드 초점 표시").
- **FormCheckbox의 안내·오류 글**: FormField를 쓰지 않고 글자와 색을 직접 적는다. FormField의 안내 글과 견주면 안내 글 두께, 최소
  높이, 왼쪽 여백이 다르다. 한 곳으로 모을지는 따로 정한다(모으면 화면이 바뀐다).
- **FormCheckboxGroup의 선택지 라벨**: Label 부품이 아니라 라벨 요소에 글자 크기·두께·줄 높이와 꺼짐 흐림을 직접 적는다(글자
  값은 Label 토큰과 같다).
- **다크에서만 다른 호버 배경**: 다크 전용 토큰을 만들 수 없어 선택 트리거에 라이트 호버 배경(투명) 클래스가 붙는다(§5 "쓰는 쪽
  덮어쓰기"). 없애려면 생성기가 다크 값만 있는 토큰을 받아야 한다(시험하지 않았다).
- **상태 꼬리 `-focus`**: 가상 클래스 focus에 붙였다(키보드로 고른 Radix 선택 항목). 계획 표가 예로 든 focus-visible이 필요한
  부품이 나오면 다른 꼬리 이름을 더한다.
- **걸리는 곳이 없는 클래스 둘**(PR 12에서 봄, 그 전부터 같음. 이름만 새 이름으로 바꿨다): ① 단축키 칸(Kbd)에는 툴팁 안에
  놓였을 때의 바탕·글자 덧칠이 있는데, 조상에서 찾는 표시 속성(`data-slot`의 `tooltip-content`)을 우리 툴팁이 달지 않고 툴팁
  안에 단축키 칸을 넣는 곳도 없다. 그래서 게이트 5 ③다(단축키 칸 글자)는 화면이 바뀌지 않는다. ② 대화창·확인 창 닫기 버튼의
  열림 상태 바탕·글자 클래스는 Radix가 닫기 버튼에 상태 속성을 달지 않아 걸리지 않는다(설치본 `@radix-ui/react-dialog` 1.3.5
  `dist/index.mjs`의 `DialogClose`). 지울지, 툴팁에 표시 속성을 달아 살릴지는 따로 정한다(살리면 화면이 바뀔 수 있다).
- **ImageViewer가 스스로 정하는 모양**: 이전·다음·닫기 버튼과 장수 표시의 둥근 모양, 딤 색(60%, 호버 80%), 딤 위 글자색, 여백,
  글자 크기, 꺼진 버튼 숨김과 이미지의 크기 상한·모서리 둥글기를 부품 파일에 직접 적는다. 계획은 "감싸 덧칠만"으로 분류해 토큰 파일을 만들지 않았다. 부품 토큰이나 Button 변형으로 옮길지는
  따로 정한다.
- **메뉴 항목의 종류 속성**: 다섯 값을 받지만 모양이 있는 것은 위험 하나다(Phase 5b 계획 "남은 것"에서 넘어옴). PR 12에서
  레시피의 종류는 보통과 위험 둘로 두었고, 나머지 셋(`default`가 아닌 값)은 보통 모양이 된다(전과 같다). 해결됨: #744에서 받는
  값을 `default`와 `destructive` 둘로 줄였다.
- **앱의 단축키 칸 변수**: 앱이 브랜드 배경 위 단축키 칸 모양을 변수 둘로 따로 만든다(`src/app/globals.css`, 댓글 입력 2곳.
  Phase 5b 계획 "남은 것"에서 넘어옴). 단축키 칸의 종류로 옮길지는 따로 정한다.
- **토스트에서 걸리지 않는 색 아닌 클래스**(PR 13에서 봄, 그 전부터 같음): sonner의 CSS가 층 밖이라 같은 속성을 sonner가 정하면 우리
  클래스가 진다(§5 "라이브러리가 읽는 변수"). 색 클래스 10개는 지웠고, 색이 아닌 것은 승인 범위 밖이라 남겼다. 계산값으로 본 것은
  넷이다. 토스트의 그림자는 우리 그림자 단계가 아니라 sonner의 값이고, 토스트 안 간격은 `Toaster`와
  `packages/ui/src/lib/toast/toast-layout.ts`에 적은 값이 아니라 sonner의 6px이며, 닫기 X는
  테두리를 없애고 바탕을 투명하게 하는 클래스가 걸리지 않아 1px 테두리와 토스트 바탕색이 그대로다. 지울지, 인라인 `style`이나 변수로
  살릴지는 따로 정한다(살리면 화면이 바뀐다).
- **닫기 X의 호버 색**(PR 13에서 봄): 호버 때의 바탕·테두리는 sonner의 고정 회색(라이트)과 sonner의 다크 호버 변수(우리가 덮지 않는
  변수)에서 온다(설치본 `sonner` 2.0.8 `dist/styles.css:252-255`·`:531-534`). 우리 의미 색으로 옮길지는 따로 정한다.
- **스토리와 테스트에 남은 옛 이름**(PR 14에서 셈, 옛 이름 린트와 같은 정규식, 주석 줄은 뺌): 공용 UI의 부품 파일에는 주석까지
  0곳이지만(PR 13이 넘긴 주석 둘과 `cn()` 주석 하나도 PR 14에서 고쳤다), 린트 밖인 스토리 18개 파일에 56곳, 테스트 1개 파일에
  4곳이 남아 있다. 토큰 카탈로그 스토리의 20곳은 옛 이름 별칭을 보여 주는 것이 목적이고, `cn()` 테스트의 4곳은 병합 시험의
  입력값이다. 나머지 스토리 17개 파일의 36곳은 견본을 감싼 칸이나 쓰는 쪽 예시에 적은 클래스다(필터 칩 스토리 12곳이 가장
  많다). Phase 5b 계획은 "마지막 PR 뒤 별칭 규칙은 카탈로그 스토리만 쓴다"고 적었는데 실제와 다르다. 해결됨: 3a단계 PR 1
  (2026-12-01)에서 별칭을 지우며 이 곳들과 예제 앱 2개 파일을 같은 값의 새 이름으로 옮기고, 카탈로그의 옛 이름 묶음을 지우고,
  옛 이름 린트를 스토리·테스트·예제 앱까지 넓혔다(§5 "색 이름").
- **안내 글에 남은 옛 이름 둘**(PR 14에서 봄, 그 전부터 같음. 린트가 보지 않는 곳이다): ① 소제목 역할 글자의 토큰 설명
  (`packages/ui/tokens/text.tokens.json`)이 옛 보조 글자색 클래스와 함께 쓰라고 안내한다. 이 설명은 토큰 표와 생성 목록에 그대로
  실린다. ② 새 기능을 만드는 명령 문서(`.claude/commands/new-feature.md`)의 예시 코드가 옛 이름 클래스 둘을 쓴다. 앱 층은 옛 이름
  린트가 막으므로 예시를 그대로 따라 쓰면 커밋 때 걸린다. 새 이름으로 고칠지는 따로 정한다. 해결됨: 2026-12-24에 둘 다 새 이름으로
  고쳤다.
- **Button의 결정을 덧칠로 덮는 조립 부품**(Phase 5b 계획 "남은 것"에서 넘어옴): BackToTopButton은 버튼의 둥근 모양·크기·그림자·
  바탕을, EditButton은 크기와 글자색을, ImageAttachmentButton은 높이·간격·여백·글자를 `className`으로 덮는다. Button의 종류나
  크기로 올릴지는 따로 정한다(공개 속성이 늘어난다).
- **필터 칩의 켜짐·꺼짐 높이 차이**(PR 14 측정에서 봄, 그 전부터 같음): 꺼진 칩에만 1px 투명 테두리가 있어 꺼진 칩은 30px, 켜진
  칩은 28px다(Storybook 계산값). 맞추면 화면이 바뀌므로 따로 정한다. 해결됨: 2026-12-31에 테두리를 두 상태에 함께 두어 크기가
  같아졌다. 폭도 2px 달라 켜고 끌 때 옆 칩이 움직이던 것이 함께 없어졌다.
- **`cn()`에 겹침 순서 토큰이 등록돼 있지 않다**([2단계 계획](./plans/2026-11-24-design-tokens-stage2.md) "남은 것"에서 넘어옴):
  겹침 순서 클래스 둘을 함께 넘기면 둘 다 남는다. 그렇게 겹쳐 쓰는 곳이 있는지는 확인하지 않았다.

## 12. 용어 사전

- **스크림(scrim)**: 모달·드로어·이미지 뷰어 등에서 배경을 어둡게 덮는 오버레이.
  이 레포에서는 의미 색 `bg.overlay`/`fg.on-overlay`(옛 이름 `--scrim`/`--scrim-foreground`는 2026-11-27부터 별칭이었다가 2026-12-01에 지움)로 표현하며, 실제 딤 정도(투명도)는
  호출부가 `bg-bg-overlay/50` 같은 Tailwind 투명도 수식자로 정한다 — 토큰 자체는 항상
  완전 불투명한 검정/흰색이다.
- **`@theme static`**: Tailwind v4의 `@theme` 옵션 중 하나. 기본(`inline`이 아닌)
  `@theme`는 실제 사용되지 않는 토큰을 빌드 출력에서 제거하는데, `static`을 붙이면
  사용 여부와 무관하게 항상 CSS 변수로 출력된다. Storybook 카탈로그가
  `getComputedStyle`로 항상 읽을 수 있어야 하는 z-index 토큰에 이 옵션을 썼다.

### UI 컴포넌트 용어

업계에서 뜻이 갈리는 UI 이름을 이 레포에서 어떻게 쓰는지 정리한다. 이름을 정하는 규칙은
[`FE-ARCHITECTURE.md` §18](./FE-ARCHITECTURE.md#18-네이밍-컨벤션)에 있다. 인용은 2026-11-06 서브에이전트가 원문에서 옮긴 문구를 번역한 것이다.

| 용어            | 뜻                                                                                                                                                                     | 우리 코드                                | 출처                                                                                                                                                                                |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Badge           | 누를 수 없는 작은 라벨. 상태나 시스템이 붙인 분류를 보여 준다. Material 계열은 더 좁게, 다른 요소 위에 얹는 숫자·점을 뜻한다                                           | `Badge`(작성자, 자동 태그)               | [Polaris](https://shopify.dev/docs/api/app-home/web-components/feedback-and-status-indicators/badge), [Android](https://developer.android.com/develop/ui/compose/components/badges) |
| Chip            | 누를 수 있는 작은 요소. Material은 Assist·Filter·Input·Suggestion 네 종류로 나눈다                                                                                     | `FilterChip`, `ActionChip`               | [Material Web](https://raw.githubusercontent.com/material-components/material-web/main/docs/components/chip.md)                                                                     |
| Filter chip     | 켜고 끄며 목록을 거르는 칩. Android 문서는 _"선택하거나 해제할 수 있다"_ (번역)고 쓴다                                                                                 | `FilterChip`(필터 카드)                  | [Android](https://developer.android.com/develop/ui/compose/components/chip)                                                                                                         |
| Action chip     | 누르면 동작을 실행하고 켜짐 상태가 없는 칩                                                                                                                             | `ActionChip`(카드 카테고리)              | [Flutter](https://api.flutter.dev/flutter/material/Chip-class.html)                                                                                                                 |
| Input chip      | 사용자가 넣은 값을 보여 주는 칩. Material Web은 _"사용자가 입력한 개별 정보를 나타낸다"_ (번역)고 쓰고 Gmail 연락처를 예로 든다                                        | 없음                                     | [Material Web](https://raw.githubusercontent.com/material-components/material-web/main/docs/components/chip.md)                                                                     |
| Suggestion chip | 고를 만한 값을 제안하는 칩. Material Web은 _"동적으로 생성한 제안을 보여 주어 사용자의 의도를 좁히도록 돕는다"_ (번역)고 쓴다                                          | 없음                                     | [Material Web](https://raw.githubusercontent.com/material-components/material-web/main/docs/components/chip.md)                                                                     |
| Tag             | 시스템마다 뜻이 다르다. Carbon은 분류 라벨, Fluent 2는 사람이 고른 값이다                                                                                              | 컴포넌트 없음. `post.tags`는 데이터 이름 | [Carbon](https://carbondesignsystem.com/components/tag/usage/), [Fluent 2](https://fluent2.microsoft.design/components/web/react/core/tag/usage)                                    |
| Pill            | 역할이 아니라 알약 모양을 가리키는 말이다                                                                                                                              | 없음                                     | [Smart Interface Design Patterns](https://smart-interface-design-patterns.com/articles/badges-chips-tags-pills/)                                                                    |
| Lozenge         | Badge의 다른 이름. component.gallery가 Badge 사례로 Atlassian Design System의 Lozenge를 싣는다. Atlassian 문서 본문은 스크립트 렌더링이라 읽지 못해 뜻을 옮기지 않았다 | 없음                                     | [component.gallery](https://component.gallery/components/badge/)                                                                                                                    |
| Alert           | _"작업을 끊지 않고 주의를 끄는"_ (번역) 안내                                                                                                                           | `FormAlert`                              | [W3C APG](https://www.w3.org/WAI/ARIA/apg/patterns/alert/)                                                                                                                          |
| Alert Dialog    | _"사용자의 작업 흐름을 끊는 모달 다이얼로그"_ (번역). 확인창이 여기 속한다                                                                                             | `GlobalAlertDialogs`, `useAlertDialog`   | [W3C APG](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/)                                                                                                                    |
| Overlay         | 부모나 화면 위에 덮어 그리는 층                                                                                                                                        | `DropTargetOverlay`                      | [Mantine](https://mantine.dev/core/loading-overlay/)                                                                                                                                |
| Scrim           | 모달·드로어 뒤 화면을 어둡게 가리는 층. Flutter 속성 설명은 _"드로어가 열린 동안 주요 콘텐츠를 가리는 스크림"_ (번역)이다(일반 정의는 아니다)                          | `bg.overlay` 토큰(옛 이름 `scrim`)       | [Flutter](https://api.flutter.dev/flutter/material/Scaffold/drawerScrimColor.html)                                                                                                  |
| Tree            | _"계층 목록"_ (번역). 부모·자식이 있고 펼치고 접는다                                                                                                                   | 없음                                     | [W3C APG](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/)                                                                                                                       |
| List            | 항목을 나열한 것. Tree와 달리 부모·자식을 전제하지 않는다. MDN은 list 역할을 _"항목 목록을 식별하는 데 쓴다"_ (번역)고 쓴다                                            | `PostList`                               | [MDN](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/list_role)                                                                                    |
| Filter          | _"콘텐츠 집합을 분석해 일부 항목을 제외하는 모든 것"_ (번역)                                                                                                           | `FilterChip`                             | [NN/g](https://www.nngroup.com/articles/filters-vs-facets/)                                                                                                                         |
| Search          | 찾는 기능. MDN은 search 역할을 _"페이지·사이트·사이트 모음을 검색하는 데 쓰는 페이지 영역"_ (번역)으로 쓴다                                                            | `NavbarSearch`, `BookmarkSearch`         | [MDN](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/search_role)                                                                                  |
| Kebab menu      | 세로 점 세 개(⋮) 버튼으로 여는 메뉴. 외부 정의는 찾지 못했다(출처 미상). NN/g는 이 아이콘을 세로 줄임표로 부른다                                                       | `KebabMenu`                              | [NN/g](https://www.nngroup.com/articles/contextual-menus/)                                                                                                                          |
| Featured icon   | 색 배경 안에 아이콘을 크게 둔 표시. 표준 이름은 없고 Mantine은 ThemeIcon이라 부른다                                                                                    | `FeaturedIcon`                           | [Untitled UI](https://www.untitledui.com/react/components/featured-icons), [Mantine](https://mantine.dev/core/theme-icon/)                                                          |
| Back to top     | 페이지 맨 위로 돌아가는 떠 있는 버튼                                                                                                                                   | `BackToTopButton`                        | [Ant Design](https://ant.design/components/float-button)                                                                                                                            |

## 13. 관련 문서

- [`design-tokens` skill](../.claude/skills/design-tokens/SKILL.md) — 색상·반경·
  z-index·타이포그래피·커서·다크모드·폰트 토큰의 정본 표
- [`docs/DECISIONS.md`](DECISIONS.md) 2026-09-13 항목 — 죽은 `tailwind.config.ts`
  삭제 배경
- [`docs/plans/2026-09-16-typography-tokens-a11y-gate.md`](plans/2026-09-16-typography-tokens-a11y-gate.md)
  — 타이포그래피 역할 층·화면 치환·a11y CI 게이트 전체 계획
- [`docs/FE-ARCHITECTURE.md`](FE-ARCHITECTURE.md) — FSD 레이어 규칙, `cn()`/cva 패턴
