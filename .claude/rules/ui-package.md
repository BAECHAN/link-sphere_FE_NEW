---
paths:
  - 'packages/ui/**'
  - 'src/shared/ui/**'
---

# 공용 UI 부품 규칙

> 이 파일은 `packages/ui/**`·`src/shared/ui/**`의 파일을 읽거나 쓸 때만 붙는다(2027-01-02, `.claude/CLAUDE.md` Critical Rules에서 옮김).
> 새 파일은 Write 뒤에야 이 규칙이 붙으므로, 새 부품을 만들기 전에 같은 폴더의 부품을 하나 읽는다. 색·문구·접근성처럼 앱 코드에도
> 걸리는 규칙은 `.claude/CLAUDE.md` Critical Rules에 있다.

- **Never** 범용 공용 UI 부품(`packages/ui`)과 그 보조 모듈에서 앱 문구(`TEXTS`)·라우터(`react-router-dom`)·앱 상태를
  import → 부품이 스스로 넣는 글자는 `useUiTexts()`로 읽고(값은 `src/app/providers/UiTextsProvider.tsx`가
  `TEXTS`에서 뽑아 넘긴다), 링크·이동은 쓰는 쪽이 속성으로 넘긴다(`ErrorLayout`의 `homeAction`, `GlobalAlertDialogs`의
  `dismissKey`). ESLint `custom-design-system/no-app-import-in-generic-ui`가 앱 모듈(`@/`)과 라우터 import를 막는다. 이 앱에서만
  쓰는 부품이면 `src/shared/ui`에 두고 `scripts/lib/ui-boundary-rule.js`의 `APP_ONLY_UI_FILES`에 더한 뒤
  `docs/DESIGN-SYSTEM-PRINCIPLES.md` §5 분류표에 "앱 전용"으로 적는다(목록에 없는 파일이 있으면 앱 계약 테스트가 실패한다). 글자를 더하는 순서는 `texts-conventions` skill "공용 UI 부품이 스스로 보여 주는 글자", 배경은 `docs/DESIGN-SYSTEM-PRINCIPLES.md` §1.1·§1.2
- **Never** 공용 UI 패키지(`packages/ui`, `@baechan/ui`) 안에서 `@/` 경로(앱 코드)를 import하거나, 패키지 파일이 쓰는 외부
  패키지를 `packages/ui/package.json`에 선언하지 않는다 → 패키지 안 파일끼리는 패키지 이름으로 가리키고
  (`@baechan/ui/lib/tailwind/utils`), 앱도 옮긴 모듈을 같은 경로로 import한다. ESLint `no-restricted-imports`(패키지 블록)와
  `custom-design-system/no-app-import-in-generic-ui`가 앱 import를, dependency-cruiser `no-non-package-json`(`pnpm check:deps`)이
  선언 누락을 막는다. 소스에 `'use client'`도 적지 않는다(포장본을 만들 때 붙는다, `custom-design-system/no-use-client`). 공개 경로를
  더하거나 패키지를 빌드하는 쪽을 고쳤으면 `pnpm build:example`로 포장본과 예제 앱을 확인한다. 새 범용 부품은 이 패키지에 만든다(`src/shared/ui`에는 앱 전용 부품만 둔다). 경계와 옮긴 기준은
  `docs/DESIGN-SYSTEM-PRINCIPLES.md` §1.5
- **Never** 공용 UI 부품(`packages/ui`·`src/shared/ui`)에서 종류를 고르는 속성에 `variant` 밖의 이름을 붙이거나, `className`을 `cn()`의 맨 뒤가
  아닌 자리에서 합친다 → 종류는 `variant`, 크기는 `size`다. 모양과 뜻을 따로 골라야 하는 부품에서만 뜻 축을 `tone`으로 더한다.
  `className`은 `cn(자기 클래스, className)`으로 합치고 cva로 만든 함수에는 넘기지 않는다. ESLint
  `custom-design-system/cva-variant-keys`·`custom-design-system/classname-last`가 막는다(cva 없이 직접 받는 속성 이름은 못 잡는다).
  정한 이유와 선례는 `docs/DESIGN-SYSTEM-PRINCIPLES.md` §1.4
- **Never** `packages/ui/src/atoms`에 DOM 요소를 그리는 부품을 `forwardRef` 없이 더하거나, 새 elements·layouts 부품을 계약 표에
  적지 않고 더한다 → 저수준 부품(atoms, 버튼·입력 하나를 감싼 elements)은 `forwardRef`로 `ref`·나머지 속성·`className`을 같은
  대상 요소에 넘긴다(이 앱이 React 18인 동안). 조립 부품은 계약 테스트 `packages/ui/src/ApiContract.test.tsx`의 표에
  (앱 전용 부품은 `src/shared/ui/ApiContract.test.tsx`의 표에) 무엇을 받는지 한 줄로 적고, 자기 DOM 요소가 없는 atoms는 패키지 쪽 파일의
  `ATOMS_OUTSIDE_CONTRACT`에 이유를 적는다. 어기면 그 테스트가
  실패한다(`pnpm test`). 버튼을 감싼 부품은 `{...props}`를 먼저 펼치고 스스로 정하는 속성을 그 뒤에 적는다. 정한 이유와
  테스트가 못 보는 것은 `docs/DESIGN-SYSTEM-PRINCIPLES.md` §1.4
- **Never** 공용 UI(`packages/ui/src`·`src/shared/ui`)에 컴포넌트를 추가하거나 시각적으로 변경하고 스토리 없이 커밋 → 항상 같은 커밋에 `<Component>.stories.tsx`를 함께 만들거나 갱신한다. `.storybook/main.ts`의 글롭이 두 자리의 `*.stories.tsx`를 자동 인식하므로 파일만 만들면 된다 (예시: `checkbox.tsx`+`checkbox.stories.tsx`, `switch.tsx`+`switch.stories.tsx`). 스토리 `title`은 파일 경로에서 계산한 값이어야 한다(ESLint `custom-storybook/title-matches-path`가 차단). 스토리 이름은 export 이름(PascalCase)만 쓰고 `name`을 달지 않는다(`custom-storybook/no-story-name`·공식 `eslint-plugin-storybook` `flat/recommended`가 차단). 패키지(`packages/ui`) 스토리는 `tags`에 상태를 하나 적는다(새 부품은 `experimental`로 시작한다. 들이고 없애는 순서는 `docs/DESIGN-SYSTEM-OPERATIONS.md`, CI의 `scripts/check-story-status.js`가 확인. 뜻은 `docs/DESIGN-SYSTEM-PRINCIPLES.md` §4). 스토리가 있는 부품은 패키지든 앱(`src`)이든 스토리 옆에 부품 문서 `<Component>.mdx`도 함께 만들고 속성마다 설명 주석을 단다(`autodocs` 태그는 쓰지 않는다. 틀은 `docs/FE-ARCHITECTURE.md` §18 "부품 문서", CI의 `scripts/check-story-docs.js`가 확인). 형식과 다른 레이어에 스토리를 둘 수 있는 기준은 `docs/FE-ARCHITECTURE.md` §18 "Storybook 스토리"를 먼저 읽는다
