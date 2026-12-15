# 디자인 시스템 3a단계: 범용 부품을 패키지로 옮기고 포장본(dist)을 만든다 (게시는 3b)

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(.claude/CLAUDE.md "계획과 PR 본문"). 아래는 승인된 계획 원문 -->

## 구현 결과

> #716 · 2026-12-01 대조 · 이탈 2 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 범위: PR 1(옛 색 별칭 삭제)까지 대조했다. PR 2~6은 아직 구현 전이다.
- 이탈(구현 판단): 생성 스크립트에서 "다크에서 값이 바뀌는 토큰을 `.dark`에 다시 적는" 분기를 지우지 않았다. 별칭 전용이 아니라 모든 토큰에 걸리는 규칙이라 남겼고, 별칭을 지운 지금은 이 분기에 걸리는 토큰이 없다.
- 이탈(검증 기대값): 앱 빌드 CSS가 기준과 같지 않고 6.7KB 줄었다. 빠진 것은 별칭 변수·테마 키와, 문서·스토리에만 적혀 Tailwind가 만들던 옛 이름 클래스다. 남은 규칙의 선언은 같고 앱 JS는 바이트까지 같다. 별칭을 지우는 PR이라 "같음"은 성립할 수 없었다.
- 계획에 없던 변경: 토큰 표 생성기에서 옛 이름 절과 열을 뺐다(생성 문서에 빈 절이 남지 않게). 로드맵 §2 "저장소 구조" 행에 이번 결정을 적었다.
- 계획에 없던 변경(문서 동기화): 의미 색 원본 설명, DESIGN-SYSTEM.md §5 옛 이름 대응표·§6·§8·§11·§12, 마지막 검토 날짜, 계획 색인.
- 남은 약속: 별칭 삭제를 DECISIONS.md에 적는 일은 PR 6 마무리에서 한다(이 계획의 DECISIONS 행에는 없던 항목).

> #718 · 2026-12-01 대조 · 이탈 1 · 미구현 2 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 범위: PR 2(보조 모듈 + atoms 18)를 대조했다. PR 3~6은 아직 구현 전이다.
- 계획 안의 선택: 앱의 원래 파일에서 다시 내보내지 않고 쓰는 곳의 import를 바꿨다(값 다시 내보내기는 린트가 막는다). 그래서 앱 `CommonUtil.commaizeNumber` 메서드는 없어졌고, 앱의 한글 단위 변환도 패키지 함수를 쓴다.
- 이탈(문서 경로): DECISIONS.md의 `useClickGuard` 경로 3곳을 새 경로와 옮긴 날로 고쳤다. 계획은 이 파일을 빼기로 했지만, 문서 경로 검사가 이 파일의 `src/` 경로도 실제로 있는지 확인해 그대로 두면 통과하지 못한다(선례 #557).
- 미구현 → 보완함: `select`·`dropdown-menu`를 옮기면서 소스의 `'use client'`를 지우지 않았던 것을 대조 뒤 지웠다.
- 미구현 → 보완함: responsive-ux skill z-index 표의 `z-popover` 행에 남은 옛 폴더 경로를 고쳤다.
- 계획에 없던 변경: 패키지 테스트 전용 내부 경로 `#test/*`, 패키지 테스트 setup의 `matchMedia` 빈 구현, 파일 이름 린트 예외에 패키지 `src/test`, 변이 루프 예시를 앱에 남은 훅 `useMinimumLoading`으로 바꿈.
- 계획에 없던 변경(문서 동기화): 옮긴 경로(기능 문서·skill·원칙 문서 §5.5·로드맵·토큰 원본 설명과 생성 문서), 상수를 빼서 밀린 줄 번호, 코드 주석의 경로.
- 검증 관찰: 앱 CSS는 바이트까지 같고 앱 JS는 74B 줄었다(brotli 같음). 예제 앱 CSS는 41.8KB에서 54.9KB로 늘었다. 패키지 CSS가 패키지 소스 전체를 훑어 새로 옮긴 부품의 클래스가 생긴 것이고, 기존 선언 값은 그대로다.
- 남은 약속: PR 6 마무리 때 `utils.test.ts`의 옛·새 색 이름 섞기 `cn()` 테스트를 지울지 묻는다(#716 본문의 관찰).

> #728 · 2026-12-15 대조 · 이탈 1 · 미구현 1 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 범위: PR 3(대화창·폼이 아닌 elements 20 + layouts 2)을 대조했다. PR 4~6은 아직 구현 전이다.
- 계획 안의 선택: `RelativeTime`이 앱 `date.util`에 기대던 곳은 테스트가 아니라 스토리였다. 스토리 안에 분·시간·일만 글자로 만드는 함수를 두었다.
- 이탈(문서 경로): DECISIONS.md의 `CharacterCount` 경로 1곳을 새 경로와 옮긴 날로 고쳤다. 계획은 이 파일을 빼기로 했지만 문서 경로 검사가 옛 경로를 막는다(#718과 같은 이유).
- 미구현 → 보완함: 파일 트리와 표에 폴더로만 적힌 옛 자리를 고쳤다(BOOKMARK.md의 `shared` 트리, FE-ARCHITECTURE.md의 Atomic Design 행과 앱·패키지 트리). #718 때부터 낡아 있던 같은 트리의 atoms·`scroll` 줄도 함께 맞췄다.
- 계획에 없던 변경: 패키지 공개 경로에 `layouts/*`를 더했다. 계획은 PR 5에 두었지만 앱이 옮긴 layouts를 가져오려면 지금 필요해 앞당겼다.
- 계획에 없던 변경: 패키지 개발 의존성에 `@testing-library/user-event`·`storybook`을 선언했고(옮긴 테스트와 스토리가 쓴다), 계약 테스트가 패키지 `layouts`도 훑게 했다. 상대 시간 린트 안내문의 경로도 바꿨다.
- 계획에 없던 변경(문서 동기화): 옮긴 경로(기능 문서·skill·커맨드·원칙 문서 §5·토큰 원본 설명과 생성 문서), 밀린 줄 번호, 로드맵의 3a 상태와 "지금" 그림의 부품 수, 앱과 패키지가 함께 선언한 의존성 수(9 → 18, #718 때부터 낡아 있던 값).
- 검증 관찰: 앱 빌드 산출물 62개의 이름과 내용이 기준과 같다. 부품 파일에서 바뀐 것은 import 두 줄과 `BackToTopButton`의 `'use client'` 삭제뿐이다.
- 넘기는 것: `components.json`의 shadcn 생성 위치가 아직 `@/shared/ui/atoms`다. PR 4에서 "새 범용 부품은 패키지에"로 바꿀 때 함께 본다.

> #730 · 2026-12-15 대조 · 이탈 1 · 미구현 1 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 범위: PR 4(대화창·폼 묶음 8개와 확인창 스토어, 계약 테스트·경계 린트 정리)를 대조했다. PR 5·6은 아직 구현 전이다.
- 계획 안의 선택: 앱 전용 부품 목록을 린트 설정에서 규칙 파일로 옮겨 경계 린트와 앱 계약 테스트가 같은 목록을 읽는다. 앱 전용 안내 토스트 견본은 토스트 코드 옆 `NoticeToast` 스토리에 두었다. 연결 수는 다시 재니 1,977개라 하한 1,000을 그대로 두었다.
- 이탈(문서 경로): DECISIONS.md의 확인창 경로 4줄을 새 경로와 옮긴 날로 고쳤다. 계획은 이 파일을 빼기로 했지만 문서 경로 검사가 옛 경로를 막는다(#718·#728과 같은 이유).
- 미구현 → 보완함: 문서에 남은 옛 서술을 고쳤다. UNSAVED-CHANGES-GUARD.md의 떠난 뒤 실패 토스트 견본 위치와 파일 트리의 확인창 스토어 자리, DESIGN-SYSTEM.md의 경계 린트 안내(없어진 허용 목록)다.
- 계획에 없던 변경(필수): 확인창 스토어의 공개 경로 한 줄, 패키지 개발 의존성 `@hookform/resolvers`·`vite`·`zod`와 `import.meta.glob` 타입 선언, 앱 타입 설정의 `storybook/internal/csf`(스토리가 옮겨 가며 난 TS2742), 파일 이름 린트에서 없어진 폴더 제거.
- 계획에 없던 변경(필수): #728에서 넘긴 shadcn 생성 위치를 `@baechan/ui/atoms`로 바꿨다. 실제 CLI로는 확인하지 않았다.
- 계획에 없던 변경(보강): 계약 표의 `Toaster` 제외 이유를 sonner 소스 기준으로 다시 적었고, 토스트 린트 안내문에 앱 전용 견본 자리를 더했다.
- 계획에 없던 변경(문서 동기화): 옮긴 경로(기능 문서·skill·커맨드·원칙 문서·토큰 설명과 생성 문서), 스토리 제목 형식 표, 테스트 프로젝트 수, 앱과 패키지가 함께 선언한 의존성 수(19), 로드맵 상태.
- 검증 관찰: 앱 빌드의 CSS·JS 62개는 이름과 내용이 기준과 같다. 공개 Storybook 주소는 계획이 예상한 ImageViewer 앱 배선 2개에 안내 토스트 2개를 더해 4개가 바뀐다.
- 넘기는 것: 토스트 래퍼 테스트 `toast.test.ts`는 원칙 문서가 3단계에 옮긴다고 했지만 이 계획의 PR 행에 없어 앱에 남겼다. PR 6 마무리에서 옮길지 정한다.

> #732 · 2026-12-15 대조 · 이탈 0 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 범위: PR 5(포장본, 예제 앱, 빈 프로젝트)를 대조했다. PR 6은 아직 구현 전이다.
- 계획 안의 선택: 예제 앱의 복사본은 포장본을 만든 뒤 다시 설치해 맞춘다. pnpm의 동기화 설정은 `files`를 따르지 않고 원본까지 복사해 쓰지 않았다. 포장본 빌드부터 예제 앱 빌드까지를 `pnpm build:example` 하나로 묶어 CI가 돌린다. Storybook은 루트 Vite 설정을 읽어 조건을 따로 켜지 않았다.
- 계획에 없던 변경(필수): 묶음에 실리는 공개 경로(`publishConfig.exports`)를 3b에서 앞당겼다. 묶음에 원본이 없어 개발용 조건이 남으면 publint가 실패한다. 개발용 표와 어긋나면 포장본 검사가 실패한다.
- 계획에 없던 변경(필수): e2e에도 원본 조건을 켰다(스펙이 패키지 상수를 가져온다). 패키지의 새 Vite 설정을 타입 검사 대상에 넣었다.
- 계획에 없던 변경(보강): `next-themes`가 peer로 옮겨져 버전 대조 테스트의 단언을 바꿨고, 지시어 금지 린트의 테스트를 더했다. 예제 앱의 서버 컴포넌트에서 훅을 쓰는 부품도 그린다.
- 계획에 없던 변경(문서 동기화): e2e 실행 방법, 검증 녹화 명령, 예제 앱 복사본 안내, 파일 트리, Tailwind 밖 CSS를 만들지 않기로 한 결정.
- 검증 관찰: 조건을 빼면 깨끗한 설치의 타입 검사는 실패한다. ESLint 해석기는 오류 없이 지나가고, 워크트리의 타입 검사는 메인 체크아웃의 패키지를 읽어 통과할 수 있다. 앱 CSS는 포장본이 있든 없든 기준과 같다.
- 발견(고치지 않음): 서버에서 미리 그린 화면에서 `LinkThumbnail`의 이미지가 아주 빨리 실패하면 안내 아이콘 대신 깨진 이미지가 남는다. 이 앱은 서버에서 그리지 않아 해당하지 않으며 원칙 문서에 적었다.
- 넘기는 것: 3a 결정의 DECISIONS.md 기록은 PR 6에서 한다.

> #733 · 2026-12-15 대조 · 이탈 0 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 범위: PR 6(상태 태그, 패키지 README, 3a 마무리)과 3a 끝 조건 (a)~(f)를 대조했다. 이것으로 3a가 끝난다.
- 계획 안의 선택: Experimental 표시는 실제 Storybook 시안 셋 가운데 부품 문서의 제목 아래 배지로 골랐다. 그래서 사이드바 설정 파일을 만들지 않고 문서 페이지를 더했다. 상태별로 골라 보는 것은 Storybook의 기본 거르개가 태그를 읽어 해 준다.
- 넘겨받은 약속: 별칭 삭제와 3a 결정을 DECISIONS.md에 한 항목으로 적었다.
- 계획에 없던 변경(승인됨): 옛·새 색 이름을 섞어 보던 `cn()` 시험을 지웠고, 토스트 래퍼 테스트는 앱 문구 대신 같은 문장을 직접 적어 패키지로 옮겼다.
- 계획에 없던 변경(필수): 배지 옆 설명을 Storybook 테마의 글자색으로 칠했다. 문서 페이지 바탕은 다크에서도 흰색이라 우리 글자색을 물려받으면 보이지 않았다.
- 계획에 없던 변경(보강): 상태 판정의 단위 테스트, 문서 규칙에 패키지 README 자리.
- 계획에 없던 변경(문서 동기화): CI 검사 표, 로드맵 차이 표의 낡은 줄 넷, 묶음에 README가 함께 실린다는 서술, 밀린 줄 번호, 결정 색인.
- 검증 관찰: 패키지 스토리·문서 241개에 상태가 하나씩 있고, 버튼 스토리에서 태그를 빼면 검사가 실패한다. 앱 빌드는 버전 정보 파일만 빼고 기준과 바이트까지 같다.
- 넘기는 것: 문서 페이지의 배지는 `experimental`만 그린다. `deprecated`를 처음 쓸 때 배지를 더한다. 패키지 README의 "아직 npm에 올리지 않았습니다" 안내는 3b에서 첫 버전을 올릴 때 지운다.

<!-- plan-result:end -->

> 로드맵 3단계(패키지화)를 둘로 나눈 앞쪽이다(2026-12-01 사용자 결정). 앱에 남은 범용 부품 49개와 보조 모듈을 `@baechan/ui`로 옮기고, 받는 쪽이 `transpilePackages` 없이 쓸 수 있는 포장본(빌드한 JS·타입·`'use client'`)을 만든다. 이 앱은 계속 원본(소스) 한 갈래로 그리고, 포장본은 예제 앱(매 PR)과 저장소 밖 빈 프로젝트가 확인한다. npm 게시·계정·버전 도구는 3b(별도 계획)다. PR 6개.

## Context

- **왜**: 로드맵 3단계의 목적은 다음 프로젝트(사용자가 앞으로 만들 React 19 Next.js 앱으로 예상, 2026-11-19 사용자)가 이 부품을 설치해 쓰게 하는 것이다. 지금 패키지(`packages/ui`)는 부품 6개만 있고, TS 원본을 그대로 내보내 받는 쪽이 `transpilePackages`를 적어야 한다(`examples/next/next.config.ts:7`). 앱에는 범용 부품 49개가 남아 있다.
- **3a·3b로 나눈 이유**(2026-12-01 사용자 결정): 세 시점 구조 비교(아티팩트 "공용 UI 구조 비교")에서 3단계가 처음으로 저장소 밖 상태(npm 패키지·게시 권한)를 만든다는 것을 보고, 게시 전까지 멈출 수 있게 나눴다. 3a에서 멈추면 저장소 밖 상태가 생기지 않는다.
- **사전 조사**(2026-11-30~12-01. 코드는 탐색 에이전트, 당근·토스·npm은 웹 조회 에이전트, 설계는 설계 에이전트. 구현 때 파일:줄을 다시 확인한다)
  - 앱 `src/shared/ui` 부품 55개 = 범용 49(atoms 18, elements 29, layouts 2) + 앱 전용 6(`eslint.config.js:1776-1782`).
  - 범용 부품이 쓰는 앱 보조 모듈 9개(`scripts/lib/ui-boundary-rule.js:16-33`), 패키지에 선언 안 된 외부 패키지(Radix 8, `react-hook-form`, `zustand`, `dayjs`).
  - 앱 것을 import하는 범용 스토리·테스트 16개(원칙 문서의 15 + `RelativeTime.test.tsx`), 그 밖 `RelativeTime.stories`·`sonner.stories`·`ApiContract.test`.
  - `@/shared/ui/...` import: `src/shared/ui` 밖 75개 파일 172줄, 안 93개 파일.
  - 옛 shadcn 색 별칭 27개, 쓰는 곳 71건(스토리 19개 파일, 테스트 3, 예제 앱 2. 일반 코드 0).
  - 당근(seed-design `dev`): Vite 라이브러리 모드 + `preserveModules`, `'use client'`는 소스에 적지 않고 빌드 banner로 부품 파일마다(목록·namespace 파일 제외), ESM+CJS, peer `react >=18.0.0`. 토스(`@toss/tds-mobile`): ESM+CJS, peer `react ^16.8.3 || ^17 || ^18`.

```mermaid
flowchart LR
    subgraph repo["이 저장소"]
        app["앱 src/<br/>(늘 원본으로 읽음)"]
        pkg["packages/ui<br/>src/ (원본)"]
        dist["packages/ui/dist<br/>.js · .d.ts · 'use client'"]
        ex["examples/next<br/>transpilePackages 없음"]
    end
    smoke["저장소 밖 빈 Next 프로젝트<br/>(pnpm pack 묶음 설치)"]
    app -- "@baechan/source 조건" --> pkg
    pkg -- "vite build + tsc" --> dist
    ex -- "기본 조건" --> dist
    dist -- "pnpm pack" --> smoke
```

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 단계 나누기 | 3a(옮기기·포장·예제 앱·빈 프로젝트, 게시 없음)와 3b(버전 도구·게시)로 나눈다(2026-12-01 사용자, 제 제안) | 3b 전까지 npm 계정·게시 설정이 필요 없다. 기각: 한 번에(첫 게시까지 이어 가 중간에 멈출 곳이 없다) |
| 저장소 구조 | 이 저장소 `packages/ui`에 두고 앱은 워크스페이스 링크로 쓴다(사용자, 추천안) | Storybook·린트·토큰 CI를 한 곳에서 쓰고 패키지를 고치는 PR에서 앱 화면이 함께 검사된다. 기각: 앱도 npm 게시본(PR이 둘씩), 별도 저장소(당근 방식, 도구를 둘로 나눠야 함) |
| 빌드 | 당근식: Vite 라이브러리 모드, 파일마다 출력, 원본이 `.tsx`인 파일에 `'use client'` banner, **ESM만**(사용자, 추천안) | 당근과 다른 점은 CJS를 안 내는 것 하나다. 받는 쪽(Next·Vite)이 ESM이고, 두 형식을 함께 내면 한 앱에서 문구 Provider 컨텍스트가 두 벌이 될 수 있다(제 판단, 재현 안 함). 기각: ESM+CJS(당근·토스 그대로), 빌드 안 함(받는 쪽마다 `transpilePackages`, Node 문서 _"refuses to handle TypeScript files inside folders under a `node_modules` path"_ — 재인용) |
| 이 앱이 읽는 것 | **늘 원본**(개발·테스트·Storybook·운영 빌드 모두). 포장본은 예제 앱과 빈 프로젝트가 확인한다(2026-12-01 사용자, 추천안) | 앱 안에서 같은 부품을 푸는 길이 하나다. 처음 추천은 "운영 빌드만 포장본"이었으나, 감당 부담을 가장 걱정한다는 사용자 말과 3a에서 예제 앱이 매 PR 포장본을 확인한다는 점으로 추천을 바꿨다. 기각: 운영 빌드만 포장본(운영에서만 생기는 문제를 e2e가 못 봄), 앱도 늘 포장본(고칠 때마다 빌드, 뮤테이션 테스트 흐름이 깨짐) |
| 원본과 포장본을 가르는 법 | `exports` 각 항목 맨 앞에 우리만 쓰는 조건 `"@baechan/source": "./src/…"`를 두고, 기본(`types`·`default`)은 `dist`를 가리킨다. 이 저장소 도구(앱 Vite·Vitest·Storybook·tsc·ESLint 해석기·dependency-cruiser·패키지 자체 설정)가 조건을 켠다 | 공개 경로 표가 한 곳뿐이고 예제 앱(복사본 설치)은 기본 조건으로 자연히 `dist`를 읽는다. CSS `@import`는 사용자 정의 조건을 쓰지 않아(Vite·Tailwind CSS 해석기가 `style` 조건 고정 — 설계 에이전트가 설치본에서 확인) `./styles.css`는 한 파일을 가리킨다. 기각: 별칭(도구마다 경로 표가 생김, Stryker에서 이미 겪은 순서 문제), `exports`는 원본 + 게시 때만 `publishConfig.exports`로 교체(예제 앱이 포장본을 매 PR 확인하려면 묶음 설치 잡이 따로 필요) |
| `'use client'`를 붙일 파일 | 원본이 `.tsx`인 모듈(부품, `UiTextsProvider`)에만 붙이고 `lib/**`·`recipes/**`·토큰 목록·문구 데이터(`.ts`)에는 안 붙인다. 소스의 기존 지시어 3곳(`select`, `dropdown-menu`, `BackToTopButton`)은 옮길 때 지우고, 패키지 소스에 지시어를 적으면 린트가 막는다 | 데이터 모듈에 붙이면 서버 컴포넌트가 값을 못 부른다. 당근도 소스에 안 적고 빌드가 붙인다. 대가: 리허설 때 서버 컴포넌트로 그려지던 `Button`도 클라이언트 부품이 된다(원칙 §1.5, 당근과 같은 선택) |
| peer | `react`·`react-dom` `>=18`(그대로), `react-hook-form ^7.91.0`·`next-themes ^0.4.6`을 peer로, 나머지는 `dependencies` | 폼 컨텍스트와 테마는 받는 쪽과 한 벌이어야 한다(`next-themes`는 리허설 때 두 벌로 토스트 테마가 틀림, 원칙 §1.5). 범위 하한은 확인한 판까지만(제 판단) |
| 옛 색 별칭 27개 | 3a 첫 PR에서 지우고 71건을 새 이름으로 옮긴다. `no-legacy-color` 규칙은 남겨 스토리·예제 앱까지 넓힌다(사용자, 추천안) | 게시한 뒤 지우면 major 변경이 된다. 별칭이 없으면 옛 이름 클래스는 오류 없이 CSS만 안 생겨 린트가 더 필요하다. 기각: 남김 |
| Tailwind를 안 쓰는 곳 | 미리 빌드한 CSS를 만들지 않는다(사용자, 추천안) | 사용 대상 "React와 Tailwind v4"(2026-11-18). 나중에 더해도 쓰던 앱은 안 깨진다(원칙 §2의 판단) |
| 부품 상태 | 패키지 부품 스토리에 `experimental` 태그. 보이는 모양은 PR 6에서 실제 Storybook 미리보기로 묻는다 | 원칙 §4 "3단계에서 붙인다". `Ready` 조건 4(부품 문서)는 4단계라 모두 `Experimental` |
| 범용 부품을 만드는 자리 | 3a가 끝나면 새 범용 부품은 `packages/ui`에 만든다(`.claude/CLAUDE.md`의 "3단계 전까지 `src/shared/ui`" 문장을 바꾼다). `src/shared/ui`의 부품 파일이 앱 전용 목록과 같은지 계약 테스트가 본다 | 두 곳에 범용 부품이 다시 섞이지 않게 기계로 막는다 |

### 3b로 넘기는 답 (2026-12-01·11-30 사용자, 다시 묻지 않는다)

- 버전·이력: changesets, `0.1.0`부터, 4단계 끝나면 `1.0.0`. 패키지 이력은 `packages/ui/CHANGELOG.md`, 태그는 앱 `v*`와 겹치지 않는 꼴.
- 게시: npm 공개, 개인 스코프 `@baechan/ui`. 첫 버전만 사용자가 로컬 2FA로 게시 → 신뢰할 게시자(OIDC) 등록 → 그 뒤 CI가 토큰 없이. 근거: `npm trust` 문서 _"The package you're configuring must already exist on the npm registry."_, 토큰 직접 게시는 _"will be removed in January 2027"_ (둘 다 원문 대조함).
- 게시 승인: 버전 PR 병합이 게시 승인이다(environment 관문 없음).
- 라이선스: `Apache-2.0`(당근과 같음), 패키지 폴더에만.
- 설계 메모(3b 계획 때 다시 확인): 버전 PR은 사람이 워크트리에서 연다(`GITHUB_TOKEN`으로 만든 PR은 필수 체크가 돌지 않음 — GitHub 문서 재인용). 게시는 `pnpm pack` 묶음으로(개발용 조건이 든 `exports`를 `publishConfig.exports`로 바꿔 싣는다). 0.x 동안 `major` changeset을 막는 검사.

### 뒤집힌 전제

| 발견 | 그래서 바뀐 것 |
| --- | --- |
| 원칙 문서의 "앱 것을 import하는 스토리·테스트 15개"는 지금 16개다(`RelativeTime.test.tsx`, #680) | 16개와 그 밖 3개(`RelativeTime.stories`, `sonner.stories`, `ApiContract.test`)를 대상으로 삼는다 |
| 로드맵 3단계 증거 "이 앱이 패키지를 설치해 쓰는 PR"은 앱이 늘 원본을 읽는 결정과 맞지 않는다 | 3a 증거를 "예제 앱이 빌드된 패키지를 쓰는 PR"과 "빈 프로젝트에 설치해 버튼 하나를 그린 화면"으로 고친다(로드맵 §5를 이 계획 PR에서 고친다) |
| 앱 태그 `v0.1.0`~`v0.20.0`이 이미 있다 | 3b의 패키지 태그는 `@baechan/ui@x.y.z` 꼴(3b 계획에서 확정) |

### 위험 관리

| 위험 | 대응 |
| --- | --- |
| 이 저장소 도구 한 곳에서 `@baechan/source` 조건이 빠지면 그 도구가 `dist`나 해석 실패로 간다. 로컬에 `dist`가 남아 있으면 가려진다 | CI는 테스트가 빌드보다 먼저 돌아 `dist`가 없을 때 드러난다(설계 판단, PR 5에서 일부러 한 곳을 빼 실패하는지 확인). `clean`에 `packages/ui/dist`를 더한다 |
| `.d.ts`가 선언하지 않은 하위 의존성 타입을 가리키거나 TS2742 | `check-dist` 스크립트가 `.d.ts`·`.js`의 맨이름 import가 선언 안에 있는지 본다. attw로 타입 해석을 본다 |
| Tailwind `@source`: `dist`가 없을 때 오류 없이 넘어가는지, 앱 CSS가 `dist` 유무로 달라지는지 (미확인) | PR 5에서 `dist`가 있을 때·없을 때 앱 CSS 바이트를 비교한다. 달라지면 앱 `globals.css`에서 `dist`를 뺀다 |
| 예제 앱 복사본이 빌드 뒤 `dist`를 따라오는지, `files`를 따르는지 (미확인) | PR 5에서 복사본 폴더 목록으로 확인. 안 되면 CI가 패키지 빌드 뒤 `pnpm install --frozen-lockfile`을 다시 돈다 |
| 부품을 옮기며 앱 화면이 바뀜 | 이동 PR은 클래스를 바꾸지 않는다. 앱 빌드 CSS 바이트가 같은지, e2e·Storybook 테스트로 본다 |
| 공개 Storybook 주소: ImageViewer 앱 배선 스토리 2개의 주소가 바뀐다 | PR 본문에 적는다 |
| `MIN_SRC_DEPENDENCIES` 하한(`scripts/lib/depcruise.js:26`)이 옮긴 뒤 줄어든 연결 수로 오작동 | PR 4에서 실제 수를 재 하한을 다시 정한다 |
| 다른 세션 PR과 문서 색인·CHANGELOG 충돌 | 병합 전 rebase + `pnpm docs:index` |

## 세부 계획

### Phase 1 — PR 1: 옛 색 별칭 삭제 (+ 이 계획 파일 커밋)

| 위치 | 변경 내용 |
| --- | --- |
| `docs/plans/2026-12-01-design-system-packaging-3a.md` (신규) | 이 계획 사본 |
| `packages/ui/tokens/shadcn*.tokens.json`, `tokens.resolver.json` | 별칭 원본 삭제·참조 제거 |
| `packages/ui/scripts/build-tokens.js` | 별칭 처리(`case 'shadcn'`, `assertShadcnUsesColor`, 별칭을 `.dark`에 다시 적는 코드 등) 삭제 → `pnpm tokens` |
| 스토리 19개 파일, `utils.test.ts`, 규칙 테스트 2개, `examples/next/app/page.tsx`·`layout.tsx` | 옛 이름 → 새 이름(`docs/DESIGN-TOKENS.md` 별칭 표대로). 카탈로그의 "옛 shadcn 이름" 묶음 삭제 |
| `eslint.config.js`(no-legacy-color 블록), `scripts/lib/no-legacy-color-rule.js`·테스트 | 스토리 제외를 풀고 `examples/next/app` 추가, 이름 목록을 고정 목록으로, 문구를 "지워진 이름"으로 |
| `src/test/tailwind-color-theme.test.ts` 등 별칭을 단언하는 테스트 | 별칭이 없다는 단언으로(요구 변경, PR 본문에 목록) |
| `docs/DESIGN-SYSTEM.md` §5 "색 이름", `docs/DESIGN-TOKENS.md`(생성), `.claude/CLAUDE.md` 색 규칙, `design-tokens` skill | 별칭 삭제 반영 |

### Phase 2 — PR 2~4: 범용 부품 옮기기

패키지 파일은 `@/`를 가져올 수 없어(`eslint.config.js:1846-1863`) 아래쪽부터 옮긴다. import 경로는 스크래치패드의 일회용 스크립트로 명시적 대응표에 따라 바꾸고(대응표는 PR 본문에), 파일은 `git mv`로 옮긴다. 문서 경로는 `docs/plans/`·`DECISIONS.md`·`CHANGELOG.md`·`HISTORY.md`를 빼고 바꾼다.

| PR | 범위 |
| --- | --- |
| 2 | 보조 모듈(훅 5 → `lib/hooks/`, `scroll.util` → `lib/scroll/`, 상수 2 → `lib/config/timing.ts`, `SelectOptionType` → `lib/types/`, `commaizeNumber` → `lib/format/`. 앱의 원래 파일은 패키지에서 다시 내보내거나 import를 바꾼다) + atoms 18 + 그 스토리·테스트. 패키지 `dependencies`에 Radix 8 등(버전 문자열은 루트와 같게). 패키지 `src/test/render.tsx`(`KO_UI_TEXTS`로 감쌈) |
| 3 | 대화창·폼이 아닌 elements + layouts 2 + 그 스토리·테스트(`RelativeTime`의 `date.util` 의존은 테스트 안 함수로) |
| 4 | dialog·form 묶음 + `alertDialog.store` + `react-hook-form`을 peer로 + 계약 테스트를 패키지로 옮기고 앱에는 앱 전용 6개만 남김(+ `src/shared/ui` 부품이 앱 전용 목록과 같은지 단언) + `ImageViewer`·`sonner` 스토리의 앱 배선을 앱 쪽 스토리로 나눔 + 경계 린트·`ui-boundary-rule.js` 허용 목록 정리 + `.dependency-cruiser.cjs` 레시피 규칙의 `src/shared/ui` 갈래 삭제 + `MIN_SRC_DEPENDENCIES` 재측정 + `.claude/CLAUDE.md`의 "새 범용 부품은 패키지에" |

### Phase 3 — PR 5: 포장본(dist)과 예제 앱·빈 프로젝트

| 위치 | 변경 내용 |
| --- | --- |
| `packages/ui/vite.config.ts` (신규) | 라이브러리 모드: 진입점 = `src/**/*.{ts,tsx}`에서 스토리·테스트·`src/test`·`src/styles` 제외(`fs.globSync`), `formats: ['es']`, `preserveModules`·`preserveModulesRoot: 'src'`, minify 끔, peer·dependencies와 하위 경로 external, `banner`가 `.tsx` 원본 모듈에만 `'use client'` |
| `packages/ui/tsconfig.build.json` (신규) | `.d.ts`만 만드는 설정(`emitDeclarationOnly`, `outDir: dist`, 스토리·테스트 제외, 조건 포함) |
| `packages/ui/package.json` | `build` 스크립트(`vite build && tsc -p tsconfig.build.json`), `exports` 항목마다 `@baechan/source` → `types` → `default`(publint 순서), `layouts/*` 추가, `./package.json`, `files`, `next-themes`를 peer로, devDependencies에 `vite`·`publint`·`@arethetypeswrong/cli`(고정 버전). `private: true`는 그대로(게시는 3b) |
| `packages/ui/src/styles/tokens.css` | `@source '../../dist'`와 `dist/generated`·`*.d.ts` 제외 추가 |
| `packages/ui/scripts/check-dist.js` (신규) | `.tsx` 출처 파일에만 첫 줄 `'use client'`, 맨이름 import가 선언 안에, `exports` 대상 파일이 모두 있음, 묶음에 스토리·테스트 없음 |
| 조건 켜기: `vite.config.ts`, `vitest.unit.ts`, `.storybook/main.ts`, `tsconfig.app.json`(`customConditions`), `packages/ui/{tsconfig.json,vitest.config.ts}`, `eslint.config.js`(import 해석기), `.dependency-cruiser.cjs`(`conditionNames`) | `@baechan/source` 조건 |
| `eslint.config.js` 패키지 블록 | 소스의 `'use client'` 지시어 금지 |
| `examples/next/next.config.ts` | `transpilePackages` 삭제 |
| `pnpm-workspace.yaml` 또는 `ci.yml` | 복사본이 빌드 결과를 따라오게(`syncInjectedDepsAfterScripts` 또는 빌드 뒤 재설치 — 확인 결과로 고름) |
| `ci.yml` | 패키지 빌드 → `check-dist` → `pnpm pack` → publint·attw(`--profile esm-only`) → 예제 앱 빌드 순서. 경로 필터는 지금 예제 앱 단계와 같게 |
| 루트 `package.json` | `pack:ui`(빌드·검사·pack 묶음) 스크립트, `clean`에 `packages/ui/dist` |
| 빈 프로젝트 확인(저장소 밖 스크래치패드, 커밋 안 함) | `create-next-app@16`(React 19, Tailwind 4) → 묶음 파일 설치 → `globals.css`에 패키지 CSS 한 줄 → 서버 컴포넌트 `page.tsx`에서 `Button` → `transpilePackages` 없이 `next build && next start` → 화면 캡처·`'use client'` 첫 줄·CSS 클래스·버튼 계산값 |

### Phase 4 — PR 6: 상태 태그와 3a 마무리

| 위치 | 변경 내용 |
| --- | --- |
| 패키지 스토리 전부 | `tags`에 `experimental` |
| `.storybook/main.ts`·`.storybook/manager.ts`(신규) | 태그 거르개와 표시(모양은 미리보기로 사용자 선택 뒤) |
| `ci.yml` | `storybook-static/index.json`에서 패키지 스토리마다 상태 태그가 정확히 하나인지 |
| `packages/ui/README.md` (신규) | 설치·peer·CSS 한 줄·Provider·Next 메모·Experimental·0.x 약속(한국어). 게시 절차는 3b |
| 문서 | 아래 "문서" 표 |

### 문서 (PR마다, PR 6에서 정리)

| 위치 | 변경 내용 |
| --- | --- |
| `docs/DESIGN-SYSTEM-ROADMAP.md` §5 | 3단계를 3a·3b로 나누고 3a 증거 문구를 고침, PR 6에서 3a "완료" |
| `docs/DESIGN-SYSTEM-PRINCIPLES.md` §1.3·§1.5·§2·§4·§5·§5.5 | `'use client'`는 빌드가 붙임, 패키지 경계(`dist`·조건·peer), 예제 앱 `transpilePackages` 삭제, Tailwind 밖 CSS 안 만듦, 상태 태그, 옮긴 뒤 경로 |
| `docs/DESIGN-SYSTEM.md` §5·§9·§10 | 별칭 삭제, 실측, 알게 된 것 |
| `.claude/CLAUDE.md`, `design-tokens`·`texts-conventions` skill, `docs/TESTING.md` "패턴 D", `docs/FE-ARCHITECTURE.md` §18 | 범용 부품 자리, 계약 테스트 위치, 옛 이름 규칙, 스토리 규칙(패키지 경로·상태 태그), 타입검사 메모 |
| `docs/DECISIONS.md` 새 항목 | 3a·3b 나누기, ESM만 + `'use client'` banner, 앱은 늘 원본 + 개발용 조건 |
| `CHANGELOG.md` | 화면이 바뀌는 PR이 있으면 그 PR에서(이동·포장은 화면 불변이 목표) |
| 계획 결과 블록, `docs/PLANS-INDEX.md`·`DECISIONS-INDEX.md` | PR마다, `pnpm docs:index` |

## 영향 범위

- **화면**: 바뀌지 않는 것이 목표다. 옮기기는 클래스를 안 바꾸고, 앱은 계속 원본을 읽는다.
- **import 경로**: 앱 75개 파일(172줄)의 `@/shared/ui/...`가 `@baechan/ui/...`로 바뀐다. 이미 패키지에 있는 부품의 공개 경로는 그대로다.
- **공용 부품 사용처**: PR마다 `pnpm graph:focus`로 뽑아 본문에 한두 줄로 요약.
- **테스트**: 옮기는 테스트는 앱 setup 대신 패키지 `render`를 쓴다(기대값은 그대로). 별칭 단언·클래스 문자열 단언이 바뀌는 곳은 요구 변경으로 PR 본문에 목록.
- **CI**: 패키지 빌드·pack 검사·예제 앱 빌드 순서가 생긴다. 배포·Storybook 워크플로는 그대로.
- **저장소 밖 상태**: 없다(게시는 3b).
- **배포 순서**: 제약 없음(데이터 계약·API 변경 없음).

## 검증 방법

PR마다(Node 24, 워크트리, 긴 실행은 `caffeinate -dims`, e2e 중 파일을 고치지 않는다):

1. **기준 먼저**: 고치기 전 앱 빌드(`dist`)·Storybook 정적 빌드를 스크래치패드에 보관.
2. **화면이 같은지**: 앱 빌드 CSS 바이트·규칙 비교(같아야 함), JS 합계와 첫 로딩 brotli 비교(바뀌면 이유), 옮긴 부품의 Storybook 계산값(PR 1은 의미 색 라이트·다크).
3. **검사가 실제로 막는지**(고쳤다가 되돌림): PR 1 옛 이름 하나를 스토리에 넣으면 린트 실패, PR 4 `src/shared/ui`에 범용 부품 파일을 두면 계약 테스트 실패, PR 5 조건을 한 도구에서 빼면 `dist` 없는 CI 순서에서 실패·패키지 소스에 `'use client'`를 적으면 린트 실패·선언 안 된 import를 넣으면 `check-dist` 실패, PR 6 상태 태그를 빼면 CI 실패.
4. **검사 묶음**: `pnpm type-check`, `pnpm test`, `pnpm lint`, `pnpm check:deps`, `pnpm check`, `pnpm check:docs`, `pnpm build`, `pnpm build-storybook`, `pnpm test:storybook`, 예제 앱 빌드(복사본을 다시 만든 뒤), `pnpm test:e2e`. PR 5부터 `pnpm pack:ui`.
5. **대조와 PR**: plan-verifier → 결과 블록 → `pnpm docs:index` → `pnpm check:pr-body` → PR → CI → 사용자 병합 승인 → 배포 확인(앱·Storybook) → 워크트리 정리 → 메모 갱신.

**끝 조건**(PR 6 병합 뒤)
- (a) `src/shared/ui`에 앱 전용 6개만 있고 계약 테스트가 이를 지킨다.
- (b) `pnpm pack:ui`가 통과한다: `.tsx` 출처 파일에만 `'use client'`, publint·attw 통과.
- (c) 예제 앱이 `transpilePackages` 없이 포장본으로 CI에서 빌드된다.
- (d) 저장소 밖 빈 Next 16 + React 19 프로젝트가 묶음을 설치해 서버 컴포넌트에서 버튼 하나를 그린 화면.
- (e) 옛 색 별칭이 없고 린트가 스토리·예제 앱까지 막는다.
- (f) 패키지 스토리마다 상태 태그.

**바꾸면 안 되는 것**: 앱 화면, 이미 패키지에 있는 부품의 공개 경로, 부품 공개 속성(`variant`·`size`·`forwardRef`), `private: true`(3b 전까지), 앱 전용 토큰(`globals.css`).

## 남은 것

- **PR 6에서 여쭐 것**: Experimental 표시 모양(사이드바 이름 뒤 글자 / 문서 머리 배지) — 실제 Storybook 미리보기로.
- **3b 계획**(별도 계획·승인): 위 "3b로 넘기는 답"대로 changesets·게시 워크플로·첫 게시·신뢰할 게시자. 사용자 몫(npm 2FA 로그인, 첫 게시, 신뢰할 게시자 등록)은 3b 계획에서 명령과 확인 방법까지 적는다.
- **수락 전 제안**(답을 받지 않아 이 계획에 넣지 않음): 알림 창 스토어의 devtools가 운영에서도 켜져 있는 것(`alertDialog.store.ts:36`), 2단계에서 남긴 제안들(입력칸 테두리 대비, SearchInput 덧칠 등 — 진행 메모).
- **다음 디자인 시스템 계획**: 3b(게시) → 4단계(문서).
