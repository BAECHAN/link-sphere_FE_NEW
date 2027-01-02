# 테스트 가이드

> Link-Sphere FE 테스트 환경 사용 방법

## 목차

1. [스택 개요](#스택-개요)
2. [빠른 시작](#빠른-시작)
3. [테스트 파일 위치 규칙](#테스트-파일-위치-규칙)
4. [FE와 BE의 테스트 구성 (업계 기준과 비교)](#fe와-be의-테스트-구성-업계-기준과-비교)
5. [무엇에 테스트를 쓰는가 (테스트 범위 기준)](#무엇에-테스트를-쓰는가-테스트-범위-기준)
6. [패턴 A — 유틸 함수 테스트](#패턴-a--유틸-함수-테스트)
7. [패턴 B — Zod 스키마 테스트](#패턴-b--zod-스키마-테스트)
8. [패턴 C — 커스텀 훅 테스트](#패턴-c--커스텀-훅-테스트)
9. [패턴 D — 컴포넌트 테스트](#패턴-d--컴포넌트-테스트)
10. [MSW 핸들러 추가 및 오버라이드](#msw-핸들러-추가-및-오버라이드)
11. [픽스처 추가](#픽스처-추가)
12. [테스트 강제 실행 (pre-push / CI)](#테스트-강제-실행)
13. [커버리지 리포트](#커버리지-리포트)
14. [뮤테이션 테스트 (PR 비차단 보고)](#뮤테이션-테스트-pr-비차단-보고)
15. [Playwright e2e 자동화 테스트](#playwright-e2e-자동화-테스트)
16. [자주 발생하는 문제](#자주-발생하는-문제)
17. [브라우저 수동 테스트 — DevTools 기기 에뮬레이션 주의사항](#브라우저-수동-테스트--devtools-기기-에뮬레이션-주의사항)
18. [Playwright MCP로 로그인 필요 화면 시각 검증하기](#playwright-mcp로-로그인-필요-화면-시각-검증하기)

---

## 스택 개요

| 역할          | 도구                                                                                    |
| ------------- | --------------------------------------------------------------------------------------- |
| 테스트 러너   | [Vitest](https://vitest.dev/) 4.x                                                       |
| DOM 환경      | jsdom                                                                                   |
| 컴포넌트 렌더 | [@testing-library/react](https://testing-library.com/docs/react-testing-library/intro/) |
| 사용자 이벤트 | [@testing-library/user-event](https://testing-library.com/docs/user-event/intro/)       |
| API 모킹      | [MSW](https://mswjs.io/) 2.x (Mock Service Worker)                                      |
| DOM 매처      | [@testing-library/jest-dom](https://github.com/testing-library/jest-dom)                |
| 커버리지      | @vitest/coverage-v8                                                                     |

공통 준비는 `src/test/setup.ts`가 한다(MSW 서버, jsdom에 없는 브라우저 API 대역, `sonner` 토스트 모킹). 렌더 함수는
`src/test/utils.tsx`에 있다(`render()`는 문구 Provider만, `renderWithProviders()`는 쿼리·라우터까지, `createTestQueryClient()`). 목 응답은
`src/mocks/server.ts`와 그 옆의 `handlers/`·`fixtures/`에 둔다.

`vitest.config.ts`는 프로젝트를 3개로 나눈다 — `pnpm test`가 함께 도는 `unit`(앱, jsdom, 이
문서가 다루는 대상)과 `ui`(공용 UI 패키지 `packages/ui`, jsdom, 아래 "패턴 D"의 패키지 항목), 그리고
Storybook 스토리를 실제 컴포넌트 테스트로 실행해 a11y 검사를 도는 `storybook`(브라우저 provider,
`pnpm test:storybook`으로만 명시 실행. 같은 스토리를 밝은 테마와 어두운 테마로 한 번씩 돈다). `unit`과 `storybook`은 `extends: true`로 공통 설정을 공유하되
`environment`·`setupFiles`가 서로 다르다. `ui`는 앱 설정을 물려받지 않고 `packages/ui/vitest.config.ts`를 그대로 쓴다.

```
테스트 요청
    │
    ▼
Vitest (테스트 러너)
    │
    ├─ jsdom (DOM 시뮬레이션)
    │
    ├─ @testing-library/react (컴포넌트 렌더/쿼리)
    │
    └─ MSW (fetch 인터셉트) ──→ src/mocks/handlers/ (가짜 응답)
```

**API URL 처리 방식**

Vitest 실행 시 `NODE_ENV`가 기본값 `'test'`로 설정되어 `isProduction`이 `false`가
되고, 그 결과 `import.meta.env.DEV`는 **`true`**로 평가됩니다(`.env.test`의
`VITE_API_BASE_URL`은 Vitest에서는 이 분기에 가려 읽히지 않습니다 —
2026-09-21, MSW 핸들러 접두사 버그를 조사하며 확인했습니다. 다만 e2e의 `vite --mode test`
dev 서버는 이 값을 `/api` 프록시 target으로 읽어 운영 API로 새는 요청을 막으므로 지우면
안 됩니다 — `vite.config.ts`의 `server.proxy`).

```
shared/config/api.ts: import.meta.env.DEV === true → API_BASE_URL = "/api"
↓
shared/api/client.ts: `${baseURL}${endpoint}` → "/api/post"
↓
jsdom 기본 origin(http://localhost:3000) + 상대경로 → fetch("http://localhost:3000/api/post")
↓
MSW가 인터셉트(핸들러 등록도 같은 origin 기준) → 가짜 응답 반환
```

---

## 빠른 시작

```bash
# 개발 중 — 파일 변경 시 자동 재실행 (TDD 루프)
pnpm test:watch

# 바뀐 파일과 관련된 테스트만 1회 실행 (pre-push와 동일)
pnpm test:related

# 전체 1회 실행 (CI와 동일)
pnpm test

# 커버리지 리포트 생성
pnpm test:coverage
# → coverage/index.html 에서 시각적 확인 가능
```

---

## 테스트 파일 위치 규칙

소스 파일과 **같은 폴더**에 `.test.ts` / `.test.tsx` 파일을 위치시킵니다.

```
src/
├── shared/utils/
│   ├── date.util.ts
│   └── date.util.test.ts          ← 유틸 테스트
├── entities/post/model/
│   ├── post.schema.ts
│   └── post.schema.test.ts        ← 스키마 테스트
└── features/post/update/
    ├── hooks/
    │   ├── useUpdatePost.ts
    │   └── useUpdatePost.test.tsx  ← 훅 테스트
    └── ui/
        ├── UpdatePostForm.tsx
        └── UpdatePostForm.test.tsx ← 컴포넌트 테스트. 위치 규칙만 보여주는 예시일 뿐,
                                      모든 파일에 짝이 있다는 뜻이 아니다(아래 "무엇에
                                      테스트를 쓰는가" 참고)
```

(2026-09-08 정정: 이전엔 `useCreatePost.test.tsx`·`CreatePostForm.test.tsx`를 예시로
들었으나 둘 다 실제로 존재하지 않는 파일이었다 — 이 문서가 자기 레포에 없는 파일을
규범 예시로 쓰고 있었다.)

**예외 — 요청 여러 개를 표로 도는 테스트**: `src/test/mutation-outcome-unknown.test.tsx`는 mutation마다 끊김·실패·계정 변경을 표로
돈다(`docs/FE-ARCHITECTURE.md` §28). 특정 entity에 속하지 않아 `src/test/`에 둔다. 새 mutation을 만들면 표에 더한다.

**예외 — `src/` 밖 코드의 테스트**: `scripts/**`(배포·검사 스크립트)와 `eslint.config.js`의 커스텀
규칙을 검사하는 테스트는 `src/test/scripts/`에 둔다(예: `cloudfront-snapshot.test.ts`,
`prune-assets.test.ts`, `scope-mutation-auth-epoch-rule.test.ts`, `mutation-retry-rule.test.ts`). unit 프로젝트의 `include`가
`src/**/*.{test,spec}.{ts,tsx}`(`vitest.unit.ts`)라 소스 옆에 두면 `pnpm test`가 찾지 못한다.
Claude 훅(`.claude/hooks/*.test.mjs`)과 git 훅(`.husky/scripts/*.test.mjs`)의 회귀 테스트는 vitest가
아니라 `node --test`로 돈다("테스트 강제 실행" 참고).

한 소스에 서로 다른 하네스가 필요하면 `<소스>.<시나리오>.test.tsx`로 나눈다 — 예를 들어
`useCreatePost.test.tsx`는 `useNavigate`를 모듈 단위로 mock하는데, 이탈 가드와의 경합은 실제 데이터
라우터가 있어야 보여서 `useCreatePost.guard.test.tsx`로 따로 둔다(2026-10-21). `.tsx`는 PascalCase,
`use*` 파일은 camelCase 파일명 규칙(`eslint.config.js`)이 첫 점 앞부분만 보므로 이 형식은 통과한다.

---

## FE와 BE의 테스트 구성 (업계 기준과 비교)

FE와 BE는 **같은 원칙**으로 테스트하고, **어느 층을 가장 두껍게 둘지와 층마다 쓰는 도구만 다르게** 가져간다.
원칙은 두 레포가 이미 같은 문장으로 갖고 있다:

- 버그 수정은 재현 테스트를 먼저 쓴다(공통 지침 "테스트", BE도 같은 절).
- 커버리지는 목표가 아니라 테스트가 닿지 않은 곳을 찾는 데만 쓴다(아래 "무엇에 테스트를 쓰는가").
- 상위 층 테스트는 하위 층으로 확인할 수 없는 것만 다룬다(아래 "무엇에 새 e2e 흐름을 추가하는가").

| 층             | FE                                                                                                                     | BE                                                                                         |
| -------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| 정적 검사      | TypeScript, ESLint(커스텀 규칙 포함), Prettier, dependency-cruiser                                                     | Kotlin 컴파일러, ktlint, ArchUnit·리플렉션 규칙 테스트                                     |
| 단위           | Vitest + jsdom — 유틸·스키마·훅                                                                                        | JUnit 5 + Mockito — Service·순수 함수                                                      |
| 통합           | Vitest + Testing Library + MSW — 화면·훅·React Query를 가짜 서버와 함께 돌린다                                         | `@WebMvcTest` 컨트롤러 슬라이스, Testcontainers로 실제 Postgres를 띄우는 `integrationTest` |
| E2E            | Playwright(API는 `page.route` 목, 화면 접근성 검사 포함), Storybook 스토리 접근성 검사                                 | 배포 직후 새 버전 5회 호출(스모크 체크)                                                    |
| FE·BE 계약     | PR: 생성 파일과 계약 상수가 커밋된 스펙과 같은지. 매일: 운영 스펙과 비교([`OPENAPI-CODEGEN.md`](./OPENAPI-CODEGEN.md)) | PR: `api-compat`(oasdiff)가 운영 스펙 대비 깨지는 변경을 막는다                            |
| 가장 두꺼운 층 | 통합                                                                                                                   | 단위                                                                                       |

**왜 가장 두꺼운 층이 다른가.** FE는 사용자가 보는 화면을 사용자처럼 묶어서 테스트할 때 얻는 게 크다. Kent C. Dodds는
_"테스트를 써라. 너무 많이는 말고. 대부분은 통합 테스트로."_ 를 권하고(번역, [Write tests](https://kentcdodds.com/blog/write-tests)),
Testing Library는 _"테스트가 소프트웨어가 실제로 쓰이는 방식을 닮을수록 더 큰 확신을 준다"_ 를 원칙으로 둔다(번역,
[Guiding Principles](https://testing-library.com/docs/guiding-principles)). BE는 비즈니스 로직이 Service에 모여 있어 단위
테스트로 가장 많이 덮는다. Google은 _"좁은 범위의 단위 테스트 약 80%, 중간 범위의 통합 테스트 15%, 전체 시스템을 검증하는
E2E 테스트 5%"_ 정도를 목표로 한다고 쓴다(번역·생략, [Software Engineering at Google 11장](https://abseil.io/resources/swe-book/html/ch11.html)).

**왜 원칙은 같게 두는가.** Microsoft는 테스트 분류를 조직 전체에 같게 적용하며 _"구체적인 규칙은 조직마다 다를 수 있지만,
조직 안의 모든 팀에 같은 기대치를 적용하면 모두가 같은 품질 목표로 나아간다"_ 고 쓴다(번역,
[Shift testing left](https://learn.microsoft.com/en-us/devops/develop/shift-left-make-testing-fast-reliable)). GitLab도 테스트
단계 문서 한 곳에서 FE(Jest)와 BE(RSpec)를 같은 피라미드로 설명한다([Testing levels](https://docs.gitlab.com/development/testing_guide/testing_levels/)).

### 코드가 운영까지 가는 동안 도는 테스트

```mermaid
flowchart LR
  A["커밋 (내 PC)<br/>FE: type-check·ESLint<br/>BE: ktlint(켠 클론만)"] --> B["push (내 PC)<br/>FE: 문서 검사·관련 단위<br/>BE: 없음"]
  B --> C["PR CI (필수 체크)<br/>FE: check·e2e·pr-body<br/>BE: check(단위·통합)·api-compat·serving-path·pr-body"]
  C --> D{"병합<br/>(strict 꺼짐)"}
  D --> E["배포 전 재검증<br/>FE: 정적·단위<br/>BE: 정적·단위·통합"]
  E --> F["배포 직후<br/>FE: version.json sha 확인<br/>BE: 5회 호출 뒤 prod 승격"]
```

두 레포 main 룰셋은 모두 `strict_required_status_checks_policy: false`라, 뒤처진 브랜치에서 통과한 CI 결과로도 병합된다.
GitHub 문서는 이 모드에서 _"기준 브랜치와 호환되지 않는 변경이 있으면 병합한 뒤 상태 검사가 실패할 수 있다"_ 고 쓴다(번역,
[About protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)).
이 틈을 표준적으로 막는 merge queue는 _"조직이 소유한 공개 저장소, 또는 GitHub Enterprise Cloud를 쓰는 조직의 비공개
저장소에서 쓸 수 있다"_ (번역, [Managing a merge queue](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue))
— 개인 소유인 두 레포는 쓸 수 없다. 그래서 병합된 main으로 배포 전에 테스트를 다시 돌린다.

- **BE는 2026-10-31부터 통합 테스트까지 다시 돈다.** 2026-12-21부터는 PR에서 통과한 코드와 다를 때만 돈다. 최근 병합 30개 중 2개(BE #117, #119)가 뒤처진 결과로 병합돼 통합
  테스트 없이 배포됐다. 늘어난 시간은 PR CI 실측 24.7~40.8초다.
- **FE는 정적 검사·단위만 다시 돈다.** 2026-12-20부터는 PR에서 통과한 코드와 다를 때만 돈다. 최근 병합 30개 중 4개가 뒤처진 결과로 병합됐지만, e2e(PR CI 실측 3분 27초)를
  더하면 배포(최근 성공 6회 2분 58초~4분 13초)가 거의 두 배가 된다. 뒤처진 병합에서 e2e로 잡을 수 있었던 회귀가 운영에
  한 번이라도 나가면 다시 검토한다.

결정 과정과 근거 전체는 BE [`docs/plans/2026-10-31-test-process.md`](https://github.com/BAECHAN/link-sphere_BE_NEW/blob/main/docs/plans/2026-10-31-test-process.md)에 있다.

---

## 무엇에 테스트를 쓰는가 (테스트 범위 기준)

**이 레포는 커버리지 목표를 두지 않는다.** `vitest.config.ts`에 coverage threshold가
없고, pre-push/CI는 "기존 테스트가 통과하는가"만 확인하며, 스캐폴딩 커맨드
(`/new-feature`, `/add-entity-api` 등)에도 테스트 파일 생성 스텝이 없다. 2026-09-08
실측(features/widgets/entities 95개 파일 중 20개, 21%) 당시엔 파일 크기·분기 수·훅
vs 컴포넌트 등 코드 성질로는 그 21%의 경계선이 설명되지 않았다(가장 크고 복잡한
컴포넌트 다수가 테스트 없음, 반대로 40~60줄 얇은 파일에 테스트가 있는 경우가 많음).

**실제로 작동하는 기준은 두 가지다.** 하나는 사후적(공통 지침 "테스트"의
"버그 수정은 실패하는 테스트를 먼저 쓴다"), 하나는 사전적(고위험 공백 선별)이다. 테스트가 있는
파일은 대부분 다음 중 하나다:

1. 실제 버그 리포트를 받은 파일(회귀 방지) — 예: `useUpdatePost.test.tsx`는
   "링크 수정 화면 진입 시 관심 분야가 초기화되는" 버그를 고치며 추가됐다.
2. React Query 캐시 무효화·낙관적 업데이트가 얽힌 `*.queries.ts` — 조용히 깨지기
   쉬운 영역이라 entities의 `*.queries.ts`는 모두 테스트를 갖고 있다(무효화·낙관적
   업데이트 없이 옵션 조회 쿼리 하나뿐인 `category`만 없다).
3. Zod 스키마 — BE 응답 계약이 깨지면 파싱 단계에서 조용히 실패하기 쉽다.
4. **호출부가 실제로 있고, 틀릴 수 있는 분기가 있는 코드** — 버그가 나기 전에
   붙이는 사전적 기준. "순수 함수라서" 또는 "인증 코드라서" 자체는 판별 기준이
   아니다 — `common.util.ts`가 정확히 그 반례다: 공개 메서드 전부가 순수
   함수지만 실사용은 `emptyStringToNull` 1개뿐이라 나머지는 테스트 대상에서
   제외했다(2026-09-08 조사 당시 메서드 24개, "순수 함수니까 테스트한다"였다면 이 파일 전체가
   편입됐을 것이다). 반대로 `ProtectedRoute.tsx`처럼 호출부가 확실하고(모든
   보호 페이지) 분기마다 다른 결과(스피너/리다이렉트/통과)가 나오는 코드는
   깨지면 권한 누출이나 화면이 영원히 멈추는 형태로 나타나 회귀가 나기 전에
   잡는 편이 싸다. 판단은 두 조건을 **모두** 확인해서 한다:
   - 호출부가 실제로 존재하는가 (`grep`으로 확인)
   - 경계값·에러 경로·조기 return처럼 틀릴 수 있는 분기가 있는가

   둘 중 하나라도 아니면 쓰지 않는다. 이번에 이 기준으로 추가한 예:
   `search-parser.test.ts`(순수 함수, `usePostList.ts`에서 실사용),
   `src/shared/utils/auth.util.test.ts`(30초 만료 마진 경계 — 대상 함수 `isTokenExpired`와 함께 #252에서
   삭제됐고, 지금 이 파일은 `clearAll`·`isLoggingOut` 유예 경계를 검증한다. 같은 이름의
   `src/entities/auth/utils/auth.util.test.ts`는 `PasswordUtil` 테스트다), `ProtectedRoute.test.tsx`(권한
   분기 케이스 전체 — 두 인증 게이트의 책임 분리는 [`docs/AUTH.md`](AUTH.md) 참고).

   파일 보유율만으로는 실제 검증 범위를 못 읽는다는 점도 이번에 실측했다 —
   테스트 파일 33개(15.2%)였을 때 `pnpm test:coverage` 실측 statements는
   40.15%였다(간접 커버: 예를 들어 `src/shared/store/`는 그 폴더 안에 직접 테스트가
   하나도 없는데도 다른 테스트가 그 스토어들을 거쳐가며 70%가 커버됐다 — 스토어 직접 테스트인
   `imageViewer.store.test.ts`는 이 폴더가 아니라 `src/shared/ui/elements/dialog/image-viewer/`에 있다). "테스트가 없다"가 "검증이 안 됐다"와 같은 말이 아니다.

**따라서 새 컴포넌트/훅을 만들었는데 테스트가 없어도 그 자체로는 이 레포의 관례
위반이 아니다.** 반대로, 로직을 리팩터로 다른 훅에 옮길 때 원래 있던 테스트를
그 훅까지 따라가게 할지는 명시적으로 판단해야 한다 — 이 레포에서 로직 분리 시
테스트가 껍데기 컴포넌트에만 남고 새 훅엔 안 생긴 사례가 실제로 있었다(2026-09-08
`refactor(bookmark): 폴더 고르기 3형제 로직 분리` — `FolderSelector.test.tsx`는
"무수정 유지"됐지만 새로 뽑힌 훅 3개엔 테스트가 안 생겼다). 리팩터 후 테스트가
UI 껍데기에서 로직을 얼마나 실질적으로 커버하는지 스스로 확인하는 습관이,
지금 이 레포에서 유일하게 이 공백을 메우는 방법이다.

### 부품의 동작은 어디서 확인하는가

공용 UI 부품(`packages/ui`)은 문서의 "접근성" 절에 키보드로 무엇이 되는지 적는다. 그 약속을 확인하는 테스트가 아직 없으면
스토리의 `play`에 둔다. `play`는 스토리를 그린 뒤 이어서 도는 코드로, 키를 누르고 결과를 본다. `pnpm test:storybook`이 실제
브라우저에서 밝은 테마와 어두운 테마로 한 번씩 돌리고, 동작이 끝난 화면에 접근성 검사까지 한다.

| 확인할 것                                                                                | 둘 곳                                                              | 예                                      |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | --------------------------------------- |
| 부품 문서가 약속한 동작: Tab·화살표·Esc로 초점이 가는 곳, 이름표를 눌렀을 때, 글의 연결  | 그 부품 스토리의 `play`                                            | `dropdown-menu.stories.tsx`의 `SubMenu` |
| 스토리로 보여 줄 모습이 없는 경우: 콜백이 불린 횟수, 한글 입력 중의 Esc                  | 부품 옆 단위 테스트(`*.test.tsx`, jsdom)                           | `alert-dialog.test.tsx`                 |
| 흉내 낸 입력으로 알 수 없는 것: 브라우저가 스스로 하는 스크롤·뒤로가기, 앱 화면과의 엮임 | `e2e`([아래 기준](#무엇에-새-e2e-흐름을-추가하는가)을 함께 따른다) | `dialog-return-focus.spec.ts`           |

- **같은 동작을 두 곳에서 보지 않는다.** 더하기 전에 부품 옆 테스트뿐 아니라 그 부품을 쓰는 앱 테스트와 `e2e`도 찾아본다. 예를 들어 메뉴를
  Esc로 닫은 뒤의 초점은 `e2e/dropdown-menu-scroll.spec.ts`가 본다.
- **이미 있는 스토리에 더한다.** 테스트만을 위한 스토리를 만들면 공개 Storybook에 그대로 보인다.
- `play`의 키 입력은 흉내 낸 것이다. 브라우저가 키를 받아 스스로 하는 일(Tab으로 주소창까지 나가기, 화면 스크롤)은 일어나지 않는다.
- 열고 닫는 부품은 움직임이 끝나기를 `waitFor`로 기다린다. 부품이 정한 시간(더블클릭을 막는 400ms)은 숫자를 적지 않고
  `DOUBLE_CLICK_GUARD_MS`를 쓴다.
- 새 `play`는 부품을 잠깐 망가뜨려 실패하는지 한 번 본다.
- 부품 문서의 "코드 보기"에는 `play`가 보이지 않는다. `.storybook/preview.tsx`가 바로 위의 `//` 설명까지 함께 뺀다
  (`scripts/lib/story-source.js`).

---

## 패턴 A — 유틸 함수 테스트

순수 함수는 MSW나 React 없이 가장 단순하게 테스트합니다.

<!-- check-docs-ignore: 새로 만들 파일의 예시 경로, 아직 존재하지 않음 -->

```typescript
// src/shared/utils/my-util.test.ts
import { describe, expect, it } from 'vitest';
import { MyUtil } from '@/shared/utils/my-util';

describe('MyUtil.someMethod', () => {
  it('기대하는 결과를 반환한다', () => {
    expect(MyUtil.someMethod('input')).toBe('expected output');
  });

  it('엣지 케이스를 처리한다', () => {
    expect(MyUtil.someMethod('')).toBe('');
    expect(MyUtil.someMethod(null)).toBeNull();
  });
});
```

**시간에 의존하는 함수**는 가짜 타이머를 사용합니다.

```typescript
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

describe('시간 의존 테스트', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2025-03-01T12:00:00.000Z')); // 기준 시간 고정
  });

  afterEach(() => {
    vi.useRealTimers(); // 반드시 복원
  });

  it('"방금 전"을 반환한다', () => {
    const thirtySecondsAgo = new Date('2025-03-01T11:59:30.000Z');
    expect(DateUtil.formatRelativeShort(thirtySecondsAgo)).toBe('방금 전');
  });
});
```

---

## 패턴 B — Zod 스키마 테스트

`safeParse()`로 유효/무효 케이스를 검증합니다.

```typescript
// src/entities/post/model/post.schema.test.ts
import { describe, expect, it } from 'vitest';
import { createPostSchema } from '@/entities/post/model/post.schema';
import { TEXTS } from '@/shared/config/texts';

describe('createPostSchema', () => {
  it('유효한 데이터를 파싱한다', () => {
    const result = createPostSchema.safeParse({
      url: 'https://example.com',
      isPrivate: false,
      bookmark: false,
      folderIds: [],
    });
    expect(result.success).toBe(true);
  });

  it('잘못된 URL 형식은 실패한다', () => {
    const result = createPostSchema.safeParse({
      url: 'not-a-url',
      isPrivate: false,
      bookmark: false,
      folderIds: [],
    });
    expect(result.success).toBe(false);
    // 에러 메시지도 확인 가능
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe(TEXTS.validation.urlFormat);
    }
  });
});
```

> `bookmark`·`folderIds`는 옵셔널이 아니라 필수 필드다 — 빠뜨리면 유효한 입력도 파싱에
> 실패한다. 실제 케이스는 [`post.schema.test.ts`](../src/entities/post/model/post.schema.test.ts) 참고.

> **주의**: 응답 타입은 더 이상 Zod 스키마가 아니라 BE 스펙에서 생성된 dto 타입이다 —
> `Post['author']`는 `UserSummary`([`post.dto.ts`](../src/entities/post/model/post.dto.ts) →
> [`openapi.gen.ts`](../src/shared/api/generated/openapi.gen.ts))이고, 그 `image` 필드는
> `image?: string | null`이다. 즉 `null`과 `undefined` 둘 다 허용한다 — 어느 한쪽만
> 허용하는 것이 아니다.

---

## 패턴 C — 커스텀 훅 테스트

`renderHook`과 MSW를 함께 사용합니다.

```typescript
// src/features/post/create/hooks/useCreatePost.test.tsx (실제 파일을 줄인 예시)
import { renderHook, act } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import type { ReactNode } from 'react';
import { createTestQueryClient } from '@/test/utils';
import { useCreatePost } from '@/features/post/create/hooks/useCreatePost';
import { useAuthStore } from '@/shared/store/auth.store';

// ── Wrapper 팩토리 ──────────────────────────────────────
function createWrapper() {
  const queryClient = createTestQueryClient();
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>{children}</MemoryRouter>
      </QueryClientProvider>
    );
  }
  return Wrapper;
}

// ── useNavigate 모킹 ────────────────────────────────────
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return { ...actual, useNavigate: () => mockNavigate };
});

// ── 테스트 ──────────────────────────────────────────────
describe('useCreatePost', () => {
  beforeEach(() => {
    // 제출은 로그인 상태에서만 보낸다(useAuthGuard) - 셋업이 테스트마다 로그인 상태를 지운다
    useAuthStore.getState().setAuth('test-access-token');
  });

  it('초기 상태에서 isCreating이 false다', () => {
    const { result } = renderHook(() => useCreatePost(), {
      wrapper: createWrapper(),
    });
    expect(result.current.isCreating).toBe(false);
  });

  it('등록이 성공한 뒤에만 목록으로 navigate한다', async () => {
    const { result } = renderHook(() => useCreatePost(), {
      wrapper: createWrapper(),
    });

    act(() => {
      result.current.form.setValue('url', 'https://example.com', { shouldDirty: true });
      result.current.form.setValue('isPrivate', false, { shouldDirty: true });
    });

    await act(async () => {
      await result.current.onSubmit();
    });

    expect(mockNavigate).toHaveBeenCalledWith('/post', { replace: true });
  });
});
```

> `useCreatePost`는 `mutateAsync()`로 **서버 응답을 기다렸다가 성공했을 때만** 폼을 비우고
> navigate한다(`useCreatePost.ts`의 `onSubmit`) — 실패하면 이동하지 않고 입력값을 그대로 둔다.
> 이렇게 성공/실패에 따라 navigate 여부가 갈리는 훅을 테스트할 땐 `server.use()`로 핸들러를
> 오버라이드해 실패 케이스를 만든다. 실제 예시:
> [`useCreatePost.test.tsx`](../src/features/post/create/hooks/useCreatePost.test.tsx)
> (429 응답이면 navigate하지 않고 URL과 버튼 위 안내가 남는 케이스),
> [`useCreateComment.test.tsx`](../src/features/comment/create/hooks/useCreateComment.test.tsx)
> (성공/실패에 따라 폼이 비워지거나 복원되는 케이스를 MSW 오버라이드로 검증).

---

## 패턴 D — 컴포넌트 테스트

`renderWithProviders`로 컴포넌트를 렌더하고 사용자 인터랙션을 테스트합니다.

<!-- check-docs-ignore: 새로 만들 파일의 예시 경로, 아직 존재하지 않음 -->

```typescript
// src/widgets/post/post-card/ui/PostCard.test.tsx
import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/utils';
import { PostCard } from '@/widgets/post/post-card/ui/PostCard';
import { mockPost } from '@/mocks/fixtures/post.fixtures';

describe('PostCard', () => {
  it('포스트 제목을 렌더한다', () => {
    renderWithProviders(<PostCard post={mockPost} />);
    expect(screen.getByText(mockPost.title)).toBeInTheDocument();
  });

  it('특정 경로로 렌더할 수 있다', () => {
    renderWithProviders(<PostCard post={mockPost} />, {
      wrapperOptions: { initialEntries: ['/post/123'] },
    });
    expect(screen.getByText(mockPost.title)).toBeInTheDocument();
  });
});
```

> **공용 UI 부품을 그리는 테스트는 `render`를 `@testing-library/react`가 아니라 `@/test/utils`에서 가져온다** —
> `Spinner`·`Dialog`·`Input` 같은 범용 부품은 스스로 넣는 글자(닫기 라벨 등)를 `useUiTexts()`로 읽고, 문구 Provider 밖에서
> 그리면 `useUiTexts must be used within a UiTextsProvider.` 오류를 낸다. `@/test/utils`의 `render`·`renderWithProviders`·
> `renderWithDataRouter`는 앱과 같은 문구 Provider(`src/app/providers/UiTextsProvider.tsx`)를 씌워 그린다. 이 파일은
> `@testing-library/react`를 통째로 다시 내보내므로 `screen`·`waitFor`도 여기서 가져오면 된다(RTL 공식
> [Custom Render](https://testing-library.com/docs/react-testing-library/setup#custom-render) 방식). 두 가지 예외가 있다.
> ① Provider가 없는 상태 자체를 보는 테스트는 RTL `render`를 직접 쓴다
> ([`UiTextsProvider.test.tsx`](../packages/ui/src/texts/UiTextsProvider.test.tsx)). ② `vi.resetModules()`로 부품을 새로
> 불러오는 테스트는 Provider도 같은 자리에서 동적 import해 감싼다 — 먼저 불러 둔 Provider와 새로 불린 부품은 서로 다른
> 컨텍스트 객체를 보기 때문이다([`AppErrorFallback.test.tsx`](../src/shared/ui/elements/AppErrorFallback.test.tsx)의
> `loadAppErrorFallback`). 배경은 [DESIGN-SYSTEM-PRINCIPLES.md](./DESIGN-SYSTEM-PRINCIPLES.md) §1.2.

> **범용 공용 UI 부품 자신의 테스트는 부품 옆(`packages/ui/src`)에 두고 `#test/render`의 `renderWithUiTexts`로 그린다** —
> 패키지 테스트는 앱 코드(`@/`)를 가져다 쓸 수 없어 `@/test/utils`와 `TEXTS`를 못 쓴다. 기대하는 글자는 패키지의 한국어
> 문구 `KO_UI_TEXTS`에서 읽는다. 예시:
> [`GlobalAlertDialogs.test.tsx`](../packages/ui/src/elements/dialog/alert-dialog/GlobalAlertDialogs.test.tsx).

> **뒤로가기로 닫히는 오버레이(`useBackClosableOverlay`)를 여닫는 컴포넌트는 `renderWithDataRouter`로 렌더한다** —
> 열림을 라우터 구독(`RouterEvents`)에서 읽기 때문에, `renderWithProviders`의 `MemoryRouter`에서는 늘 닫힘으로 읽힌다.
> `renderWithDataRouter`(`src/test/utils.tsx`)는 앱과 같은 데이터 라우터(`createMemoryRouter` + `v7_startTransition` +
> `RouterEvents` 주입)를 만들고 `router`를 돌려준다. 칸이 쌓였는지는 `router.state.location`으로 보고, 뒤로가기는
> `router.navigate(-1)`로 보낸다. 훅만 볼 때는 같은 라우터 위에서 도는 `renderHookWithDataRouter`를 쓴다. 예시:
> [`GlobalPostBookmarkFolderDialog.test.tsx`](../src/features/bookmark/toggle/ui/GlobalPostBookmarkFolderDialog.test.tsx),
> [`useBackClosableOverlay.test.tsx`](../src/shared/hooks/useBackClosableOverlay.test.tsx),
> [`useLoginDialog.test.ts`](../src/widgets/layout/login-dialog/hooks/useLoginDialog.test.ts)(훅). `MemoryRouter` 아래에서는
> "닫혔다"는 단언이 열지 않아도 통과하므로, 오버레이가 닫힌 것을 보는 테스트도 데이터 라우터로 옮긴다. 배경은
> [BACK-NAVIGATION.md](./BACK-NAVIGATION.md) §5.
>
> 여는 버튼만 그리고 창을 그리는 쪽이 없으면 열기가 창의 코드를 기다리기만 한다. `wrapperOptions`의
> `mountedOverlays: ['loginDialogOpen']`처럼 그 키가 화면에 붙어 있는 것으로 치게 한다.

> **좋아요·북마크처럼 아이콘형 액션 버튼은 `getByRole('button', { name: /.../i })`로 특정할 때
> 상태별 라벨을 알아야 한다** — `LikePostButton`(`features/post/like/ui/LikePostButton.tsx`)은
> `aria-label`이 `TEXTS.ariaLabels.likeWithCount(수)`·`unlikeWithCount(수)` 중 하나로,
> `isLiked` 상태와 좋아요 수에 따라 바뀐다 — 고정 텍스트가 아니라서
> 쿼리를 짤 때 지금 상태와 수를 먼저 알아야 한다. 이런 버튼의
> 클릭 인터랙션은 `PostCard` 전체가 아니라 **그 버튼 컴포넌트를 단위로 분리해서** 테스트하면
> props로 상태를 직접 주입할 수 있어 쿼리가 훨씬 단순해진다. 폼 제출·검색 입력처럼 상태와
> 무관하게 고정된 접근 가능한 이름이 있는 인터랙션의 실전 예시는
> [`NavbarSearch.test.tsx`](../src/widgets/layout/navbar/ui/NavbarSearch.test.tsx),
> [`useCreateComment.test.tsx`](../src/features/comment/create/hooks/useCreateComment.test.tsx) 참고.

**쿼리 우선순위** (접근성 좋은 순서대로):

```typescript
// 1순위: 역할 + 이름 (접근성 기반)
screen.getByRole('button', { name: /제출/i });
screen.getByRole('textbox', { name: /이메일/i });

// 2순위: 텍스트 내용
screen.getByText('저장');

// 3순위: placeholder
screen.getByPlaceholderText('URL을 입력하세요');

// 4순위: test id (마지막 수단)
screen.getByTestId('submit-button');
```

---

## MSW 핸들러 추가 및 오버라이드

### 기본 핸들러 추가

새로운 API 엔드포인트가 생기면 `src/mocks/handlers/`에 핸들러를 추가합니다. 아래는 아직
없는 새 도메인(`invitation`)을 추가하는 가정의 예시입니다 — 실존하는 핸들러는
[`src/mocks/handlers/`](../src/mocks/handlers/)를 참고하세요.

기본 핸들러는 스펙 타입 `http`([`src/mocks/http.ts`](../src/mocks/http.ts))와 봉투 헬퍼
[`MockEnvelopeUtil`](../src/mocks/mock-envelope.util.ts)로만 만듭니다(2026-10-30부터).

- **경로**: 스펙 경로 템플릿(`'/invitation/{id}/accept'`)을 그대로 씁니다. 스펙에 없는 경로·메서드,
  스펙과 다른 경로 변수 이름은 `pnpm type-check`에서 실패합니다. 그래서 핸들러를 추가하기 전에 BE 스펙을
  먼저 받아 타입을 생성해 둬야 합니다(`pnpm codegen:fetch` → `pnpm codegen`, `docs/OPENAPI-CODEGEN.md` §5-1).
  `API_BASE_URL`(Vitest에서는 `/api`)은 `http.ts`가 한 번만 붙이므로 핸들러마다 붙이지 않습니다.
- **응답**: 봉투(`{ status, message, data, timestamp }`)는 `MockEnvelopeUtil.json(data, status)`로,
  `ApiResponse<Unit>`(스펙 `ApiResponseUnit`)은 `MockEnvelopeUtil.unit()`으로 만듭니다. `data`가 스펙
  스키마와 다르면 타입 오류가 납니다. 실제 BE는 성공 응답에 204를 쓰지 않으니 `new HttpResponse(null, { status: 204 })`로
  흉내 내지 않습니다. 이 null 본문은 타입 검사를 빠져나가므로, ESLint가 핸들러에서 `msw`의 `http`·`HttpResponse`
  import 자체를 막습니다.
- **스펙 밖 요청**(외부 스토리지 등): `http.untyped`(msw의 `http` 그대로)를 씁니다. 경로를 전체 URL로 적습니다.
  `upload.handlers.ts` 참고.

<!-- check-docs-ignore: 새로 만들 파일의 예시 경로, 아직 존재하지 않음 -->

```typescript
// src/mocks/handlers/invitation.handlers.ts
import { http } from '@/mocks/http';
import { MockEnvelopeUtil } from '@/mocks/mock-envelope.util';
import { mockInvitationList } from '@/mocks/fixtures/invitation.fixtures';

export const invitationHandlers = [
  http.get('/invitation', () => {
    return MockEnvelopeUtil.json(mockInvitationList);
  }),

  http.patch('/invitation/{id}/accept', () => {
    return MockEnvelopeUtil.unit();
  }),
];
```

그리고 `src/mocks/server.ts`에 등록합니다.

```typescript
import { invitationHandlers } from '@/mocks/handlers/invitation.handlers'; // 추가

export const server = setupServer(
  ...authHandlers,
  ...accountHandlers,
  ...postHandlers,
  ...commentHandlers,
  ...bookmarkFolderHandlers,
  ...notificationHandlers,
  ...uploadHandlers,
  ...invitationHandlers // 추가
);
```

### 특정 테스트에서만 핸들러 오버라이드

새 테스트에서 **성공 응답**을 덮어쓸 때는 위와 같은 `@/mocks/http`의 `http`와 `MockEnvelopeUtil`을 쓰면
덮어쓴 응답도 스펙 검사를 받습니다. **오류 응답**은 `MockEnvelopeUtil`이 만드는 성공 봉투와 모양이 다르므로,
아래 예시처럼 msw의 `http`에 `API_BASE_URL`을 붙여 씁니다. 이미 있는 테스트 인라인
핸들러(2026-10-30 기준 49개 파일, 280개)는 스펙과 연결하지 않은 채 그대로 둡니다(`docs/OPENAPI-CODEGEN.md` §11).

```typescript
import { Route, Routes } from 'react-router-dom';
import { server } from '@/mocks/server';
import { http, HttpResponse } from 'msw';
import { renderWithProviders, screen } from '@/test/utils';
import { API_BASE_URL, API_ENDPOINTS } from '@/shared/config/api';
import { TEXTS } from '@/shared/config/texts';

const url = (endpoint: string) => `${API_BASE_URL}${endpoint}`;

it('404 에러 시 주소를 그대로 둔 채 안내 화면을 보여준다', async () => {
  // server.use()로 이 테스트에서만 핸들러를 교체
  server.use(
    http.get(url(`${API_ENDPOINTS.post.base}/:id`), () => {
      return HttpResponse.json(
        { status: 404, code: 'POST_NOT_FOUND', message: '포스트를 찾을 수 없습니다.' },
        { status: 404 }
      );
    })
  );

  // PostDetailPage는 useParams로 id를 읽으므로 라우트 안에서 렌더한다
  renderWithProviders(
    <Routes>
      <Route path="/post/:id" element={<PostDetailPage />} />
    </Routes>,
    { wrapperOptions: { initialEntries: ['/post/999'] } }
  );

  expect(await screen.findByText(TEXTS.post.detail.notFound.title)).toBeInTheDocument();

  // afterEach에서 server.resetHandlers()가 자동으로 원래 핸들러로 복원
});
```

실제 테스트(경로 유지·noindex·목록 이동까지)는 `src/pages/post/PostDetailPage.test.tsx`에 있다.

### 네트워크 오류 시뮬레이션

```typescript
import { http, HttpResponse } from 'msw';
import { API_BASE_URL, API_ENDPOINTS } from '@/shared/config/api';

const url = (endpoint: string) => `${API_BASE_URL}${endpoint}`;

server.use(
  http.post(url(API_ENDPOINTS.post.base), () => {
    return HttpResponse.error(); // 네트워크 연결 실패
  })
);
```

---

## 픽스처 추가

새로운 도메인의 목 데이터는 `src/mocks/fixtures/`에 추가합니다. 위와 같은 가정의
`invitation` 도메인이라면:

<!-- check-docs-ignore: 새로 만들 파일의 예시 경로, 아직 존재하지 않음 -->

```typescript
// src/mocks/fixtures/invitation.fixtures.ts
// 응답 타입은 post.dto.ts·account.dto.ts와 같은 패턴으로 BE 스펙(openapi.gen.ts)에서
// 생성된 dto 타입을 쓴다 — 로컬 Zod 스키마가 아니다.
import type { Invitation } from '@/entities/invitation/model/invitation.dto';

export const mockInvitation: Invitation = {
  id: 'invitation-uuid-1',
  message: '초대를 받았어요.',
  isAccepted: false,
  // 날짜 필드는 Date 객체가 아니라 실제 HTTP 응답과 같은 ISO 문자열로 시딩한다
  // (post.fixtures.ts의 createdAt 참고) — Date 객체로 시딩하면 실제 응답과 타입이
  // 달라져 React Query structural sharing이 깨질 수 있다("자주 발생하는 문제" 12번 참고).
  createdAt: '2025-01-01T00:00:00.000Z',
};
```

**규칙:**

- 픽스처는 BE 스펙에서 생성된 **dto 타입**으로 명시적으로 타입 지정 (`const mockX: MyType = { ... }`,
  `post.dto.ts`·`account.dto.ts` 참고)
- [`account.fixtures.ts`](../src/mocks/fixtures/account.fixtures.ts)의 `mockAccount`와 일관된 ID 사용 (`user-uuid-1`)
- 날짜 필드는 `Date` 객체가 아니라 실제 HTTP 응답과 같은 ISO 문자열로 시딩한다
  ([`post.fixtures.ts`](../src/mocks/fixtures/post.fixtures.ts)의 `createdAt` 참고, "자주
  발생하는 문제" 12번)

---

## 테스트 강제 실행

### git push 시 자동 실행

```bash
git push  # → pre-push 훅이 pnpm check:docs(문서 참조 검사) → pnpm test:related 실행
          # → 실패 시 push 차단
```

`pnpm test:related`는 `origin/main`에서 갈라진 뒤 달라진 파일(커밋하지 않은 것과 새 파일 포함)에 import로 이어진 단위 테스트만
돕니다. 이어진 테스트가 없으면 0개를 돌고 통과합니다. 전체는 PR CI가 돌립니다(2026-12-23, 이유와 측정값은
[CI-CHECK-GATE.md](./CI-CHECK-GATE.md) §9.11).

- **전체를 도는 때**: 테스트 설정·의존성·setup·`src/mocks`가 바뀌면 관련 테스트를 고르지 않고 전체를 돕니다. 목록은
  `scripts/lib/rerun-all-paths.js`에 있습니다.
- **놓치는 것**: import가 아니라 파일을 직접 읽는 테스트(`readFileSync`로 워크플로·훅·설정을 읽는 `src/test/scripts/` 등)는 그
  파일이 바뀌어도 고르지 못합니다. 그런 파일을 고쳤으면 짝이 되는 테스트를 직접 돌리고, 빠뜨린 것은 PR CI의 `check`가 잡습니다.
- **e2e**: 자동으로 고르지 않습니다. 고친 화면의 스펙을 `pnpm test:e2e e2e/<스펙>.spec.ts`로 돌리고 전체는 PR CI의 `e2e`에
  맡깁니다.

### GitHub Actions (CI/CD)

PR을 만들면 `ci.yml`이 `pnpm check`(타입+린트+포맷+의존성 규칙 `check:deps`)와 `pnpm test`를 검증합니다. `main`에
push되면 `deploy.yml`이 같은 검증을 다시 거친 뒤 빌드·배포합니다(PR에서 똑같은 코드가 통과했으면 건너뜁니다,
[DEPLOY.md](DEPLOY.md) "배포 전 재검사 건너뛰기"). PR에는 머지를 막지 않는 뮤테이션 테스트 보고도
붙습니다([뮤테이션 테스트](#뮤테이션-테스트-pr-비차단-보고)).

`ci.yml`의 `check` job은 vitest 밖의 회귀 테스트도 `node --test`로 함께 돌립니다(PR CI에서만, `deploy.yml`·pre-push에는
없음). 이 파일들을 고쳤으면 로컬에서도 같은 명령으로 돌립니다.

| 스텝                    | 명령                                    | 대상                                                                                                                                     |
| ----------------------- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| "Claude 훅 회귀 테스트" | `node --test .claude/hooks/*.test.mjs`  | 모든 세션에 등록된 파일명 검사 훅(`filename-case-check.mjs`), 뮤테이션 자동 보강 루프의 판정 함수, 계획 대조 평가 사례(`.claude/hooks/`) |
| "git 훅 회귀 테스트"    | `node --test .husky/scripts/*.test.mjs` | 경로 지정 커밋(`git commit -- <경로>`) 뒤 인덱스가 lint-staged 이전 내용으로 남지 않는지(`docs/CI-CHECK-GATE.md` §9.8)                   |

```
Install dependencies → Type check/lint/format(check) → Run tests → Build → Deploy to S3
                                                              ↑
                                                        실패 시 여기서 중단
```

### 건너뛰기·단독 실행 금지

건너뛴 테스트는 통과로 보이지만 아무것도 지키지 않고, `.only`가 남으면 나머지 테스트가 조용히 빠진다. 그래서
린트(커밋 시 lint-staged, CI의 `pnpm check`)와 CI 실행 단계에서 둘 다 막는다(근거:
`docs/plans/2026-10-13-test-skip-only-lint.md`).

| 대상                                                       | 막는 것                                                                 | 위치                                                                                |
| ---------------------------------------------------------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| vitest(`src`·`packages/ui/src`의 `**/*.{test,spec}.ts(x)`) | `.only`, `.skip`, `x` 접두사(`xit` 등)                                  | `eslint.config.js`의 `vitest/no-focused-tests`·`vitest/no-disabled-tests`           |
| Playwright(`e2e/**/*.ts`)                                  | `.only`, `.skip`(본문 안 조건부 `test.skip(조건, 이유)` 포함), `.fixme` | `eslint.config.js`의 `playwright/no-focused-test`·`playwright/no-skipped-test`      |
| CI 실행 단계                                               | `.only`가 남은 채 실행                                                  | vitest `allowOnly`(기본값 `!process.env.CI`), `playwright.config.ts`의 `forbidOnly` |

- `.only`는 자동으로 지우지 않는다(`fixable: false`). lint-staged가 `eslint --fix`를 돌리므로, 자동 수정이 켜져 있으면
  커밋할 때 말없이 사라진다.
- `it.todo('...')`는 린트가 막지 않는다. 아직 쓰지 않은 테스트의 자리 표시라 실행 결과에 "todo"로 남는다.
- vitest의 조건부 건너뛰기(`it.skipIf(조건)`·`describe.runIf(조건)`)는 `vitest/no-disabled-tests`가 잡지 못한다(2026-10-13
  재현, 지금 `src`에서 쓰는 곳은 없다). 쓰게 되면 리뷰에서 이유를 확인한다.
- **정당한 예외**(앱이 아니라 실행 환경의 한계 등)만 그 줄에 이유를 달아 둔다. 실제 사례는
  `e2e/dropdown-menu-scroll.mobile.spec.ts`의 조건부 skip이다.

  ```ts
  // eslint-disable-next-line playwright/no-skipped-test -- <왜 이 환경에서만 건너뛰는지>
  test.skip(!baselineScrolled, '...');
  ```

### 테스트를 통과하지 않고 push하는 방법 (비상시)

```bash
git push --no-verify  # pre-push 훅 건너뜀 (비추천)
```

> CI/CD는 `--no-verify`로 우회할 수 없습니다. PR을 통해 merge하는 경우에도 Actions가 실행됩니다.

---

## 커버리지 리포트

```bash
pnpm test:coverage
```

결과는 터미널과 `coverage/index.html` 두 곳에서 확인할 수 있습니다.

```
----------|---------|----------|---------|---------|
File      | % Stmts | % Branch | % Funcs | % Lines |
----------|---------|----------|---------|---------|
All files |   72.5  |   68.3   |   75.0  |   72.1  |
 date.util|   95.2  |   88.0   |  100.0  |   95.2  |
 form.util|   85.0  |   80.0   |  100.0  |   85.0  |
----------|---------|----------|---------|---------|
```

---

## 뮤테이션 테스트 (PR 비차단 보고)

커버리지는 "그 줄이 실행됐는가"만 본다. 뮤테이션 테스트는 코드를 조금씩 바꿔 본 뒤(`+ 1` → `- 1`, 조건 → `true` 등)
테스트가 실패하는지 본다. 바꿔도 테스트가 통과하면 그 동작은 테스트로 지켜지지 않는다는 뜻이다. 도구는
[StrykerJS](https://stryker-mutator.io/docs/stryker-js/introduction/)(vitest 러너)다. 도입 근거는
`docs/plans/2026-10-13-mutation-ci-report.md`.

### CI에서

- PR마다 `ci.yml`의 `mutation` job이 `check`와 나란히 돈다. **머지를 막지 않는다** — 점수 기준이 없고
  (`stryker.config.json`의 `thresholds.break: null`), Stryker 실행이 실패하거나 15분을 넘겨도 job은 통과한다
  (보고에 "보고서가 없다"고 적힌다). 필수 체크가 아니라서, 대상 고르기·설치처럼 다른 스텝이 실패해 job이 빨개져도
  머지는 막히지 않는다.
- 대상은 이 PR이 바꾼 `src/**/*.ts`·`packages/ui/src/**/*.ts` 로직 파일(테스트·스토리·목·테스트 도우미·생성 파일 제외)과, 테스트
  파일만 바뀌었으면 같은 폴더의 짝 원본(`x.test.ts(x)` → `x.ts`)이다. 테스트만 바꾼 PR(단언 삭제 등)도 점수 변화가
  보이게 하려는 것이다. 컴포넌트(`.tsx`)는 넣지 않는다 — 로직은 `hooks/`에 둔다는 규칙(`docs/FE-ARCHITECTURE.md` §6)과
  맞추고, className·문구 뮤턴트 잡음을 피한다.
- 바꾼 줄만이 아니라 **파일 전체**를 돈다. 그 파일에 원래 있던 공백도 보인다.
- 결과는 job의 Step Summary와 PR 댓글 하나(push마다 같은 댓글을 갱신)에 붙는다. 선별·보고 코드는
  `scripts/mutation-report.js`다.

### 보고 읽는 법

| 상태           | 뜻                               | 할 일                                                                |
| -------------- | -------------------------------- | -------------------------------------------------------------------- |
| 죽음           | 바꾼 코드를 테스트가 잡았다      | 없음                                                                 |
| 살아남음       | 바꿔도 테스트가 통과했다         | 그 동작을 요구 기준으로 단언하는 테스트를 더한다. 등가 뮤턴트면 둔다 |
| 테스트 안 닿음 | 그 코드를 실행하는 테스트가 없다 | 테스트로 지킬 동작인지 판단한다                                      |

점수(닿은 것 기준)는 죽음 ÷ (죽음 + 살아남음)이다. 100%를 목표로 하지 않는다.

- **등가 뮤턴트**는 바꿔도 동작이 같아 어떤 테스트로도 구분할 수 없는 것이다. 예를 들어 `setQueryData`는 업데이터
  결과가 `undefined`면 아무것도 하지 않아서, 롤백의 `if (context?.previousPost)`를 `true`로 바꿔도 결과가 같다
  (PR #348에서 분류한 사례).
- 보강 예: PR #348은 좋아요 낙관적 업데이트의 응답 전 중간 상태를, 응답을 붙잡아 둔 채 단언해 살아남음을 59에서
  30으로 줄였다.

### 로컬에서 돌리기

```bash
pnpm test:mutation --mutate src/entities/interaction/api/interaction.queries.ts
# 여러 파일은 쉼표로 잇는다: --mutate a.ts,b.ts
# 결과: 터미널 표 + reports/mutation/mutation.json (gitignore 대상)
```

`--mutate` 없이 돌리면 `src` 전체가 대상이 돼 오래 걸린다. 참고 수치(직접 측정, 2026-10-13 로컬 Apple Silicon):
`interaction.queries.ts` 뮤턴트 221개에 37초.

### 설정과 한계

- 설정: `stryker.config.json`, 뮤테이션 전용 vitest 설정 `vitest.stryker.config.ts`(unit과 공용 UI 패키지 프로젝트). unit 프로젝트 설정은
  `vitest.unit.ts` 한 곳에 두고 `vitest.config.ts`와 같이 쓴다(복사해 두면 한쪽만 바뀌어 어긋난다).
- Stryker vitest 러너는 브라우저 모드를 지원하지 않는다([공식 문서 Limitations](https://stryker-mutator.io/docs/stryker-js/vitest-runner/)).
  그래서 Storybook 프로젝트 테스트는 쓰지 않고 앱과 공용 UI 패키지의 unit 테스트만으로 잰다.
- `ignoreStatic`: 모듈을 불러올 때 한 번만 실행되는 코드(상수 초기화 등)의 뮤턴트는 건너뛴다. 그런 뮤턴트는
  매번 모듈을 다시 불러와야 해서 시간이 많이 든다.
- pnpm에서는 `plugins`를 명시해야 플러그인을 찾는다([공식 troubleshooting](https://stryker-mutator.io/docs/stryker-js/troubleshooting/)).
- Stryker 버전은 2026-11-12부터 Dependabot npm 묶음 PR이 minor·patch만 올린다(`docs/DEPLOY.md` "npm 패키지 업데이트").
  메이저는 직접 올린다.

### 자동 보강 루프

살아남은 뮤턴트를 Claude에게 주고 테스트를 쓰게 한 뒤 Stryker로 다시 재는 스크립트다. 지금은 draft PR까지 여는 단계(L2)다.
검사를 모두 통과하면 테스트 파일 하나를 draft PR로 열고, 머지는 사람이 정한다. 흐름도와 기준은
[L2 계획](./plans/2026-11-06-mutation-loop-l2.md)에, 보고서까지만 만들던 L1은 [L1 계획](./plans/2026-11-06-mutation-loop.md)에 있다.

**클론 준비(한 번만)** — 에이전트가 쓴 코드를 실행하므로 작업 폴더와 분리한다. `.env`는 두지 않는다.

```bash
git clone https://github.com/BAECHAN/link-sphere_FE_NEW.git ~/project/loop-lab/fe
pnpm --dir ~/project/loop-lab/fe install --frozen-lockfile
```

단언·건너뛰기 패턴을 `~/project/claude-base/lib/test-patterns.mjs`에서 읽으므로 그 저장소도 있어야 한다.

**실행** — 한 번에 한 건만 돌린다. Stryker가 프로세스를 여러 개 띄워 다른 세션이 느려진다.

```bash
git -C ~/project/loop-lab/fe fetch origin
git -C ~/project/loop-lab/fe switch --detach origin/main
node ~/project/loop-lab/fe/.claude/scripts/mutation-loop.mjs src/shared/hooks/useMinimumLoading.ts
# 옵션: --model sonnet(기본) --budget 3(기본, 이 실행의 상한) --no-push(커밋까지만 하고 공개하지 않는다)
```

스크립트는 클론 안의 사본으로만 돌고, 클론 작업 트리가 깨끗하지 않으면 시작을 거부한다. 끝나면 클론을 기준 커밋으로 되돌린다.

**시작을 거부하는 경우** — 루프 브랜치(`loop/mutation/*`)의 PR을 세어 판단한다. 우회 플래그는 없고, `--no-push`에도 똑같이 걸린다.

| 조건                                 | 이유                                       |
| ------------------------------------ | ------------------------------------------ |
| 열린 PR이 2개 이상                   | 사람이 읽는 속도보다 쌓이지 않게 한다      |
| 닫히거나 병합된 것까지 모두 5개 이상 | 공개 저장소에 낮은 품질이 쌓이지 않게 한다 |
| 직전 2건이 머지 없이 닫힘            | 품질이 나쁘다는 신호라 멈추고 원인을 본다  |
| `gh pr list` 실패                    | 위 조건을 확인할 수 없다                   |

2026-11-07 PR 5개를 모두 써서(#572·#573·#575·#576·#578) 지금은 새 실행이 거부된다. 더 돌리려면 상한을 다시 승인받는다. 결과는
[L2 계획](./plans/2026-11-06-mutation-loop-l2.md)의 구현 결과에 있다.

**격리** — 어느 하나만 믿지 않고 겹쳐 둔다.

| 단계                  | 수단                                                              | 막는 것                                                                                                                                            |
| --------------------- | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| 에이전트(`claude -p`) | Claude 샌드박스·권한 규칙, `.claude/loops/mutation/settings.json` | 외부 통신, 클론 밖 홈 읽기, 다른 세션 임시 폴더 읽기, 토큰 변수, 키체인, git·gh. Bash는 vitest·eslint·`type-check`만, 쓰기는 테스트 파일 하나      |
| 래퍼의 검증           | Seatbelt(`sandbox-exec`), `.claude/loops/mutation/verify.sb`      | 외부 통신, 클론 밖 홈 읽기, 임시 폴더 읽기, 키체인, 클론·임시 폴더 밖 쓰기, `.git`·`.claude` 쓰기                                                  |
| 에이전트가 끝난 뒤    | 래퍼의 사후 검사(`.claude/scripts/mutation-loop.mjs`)             | 테스트 파일 밖의 변경, `.skip`·`.only`·`.todo`, 줄어든 단언, 위험 문법                                                                             |
| 자식 프로세스 환경    | 래퍼의 `loopEnv`가 최소 목록만 넘긴다                             | 터미널의 `PGPASSWORD`·`AWS_*` 같은 값                                                                                                              |
| 공개 직전             | 래퍼의 `reviewPatch`, 올릴 patch 자체를 검사                      | 파일 2개 이상, 일반 파일이 아닌 것(심볼릭 링크·실행 권한·바이너리), 이름 변경, 다른 경로, 위험 문법, 환경 값·`gh` 토큰과 같은 값, 긴 무작위 문자열 |
| 공개                  | 래퍼만 push, 샌드박스가 쓸 수 없는 새 클론(`loop-lab/publish`)    | 에이전트 코드가 돈 클론의 설정·파일. 브랜치는 `loop/mutation/<대상>`만, force 없음                                                                 |

두 샌드박스 모두 클론 안 쓰기(`src/` 포함)는 허용한다. 그 변경은 사후 검사가 잡는다. `man sandbox-exec`는 이 명령을
`DEPRECATED`로 표시하므로, 제거되면 검증이 실패해 멈춘다.

Claude Code는 에이전트의 Bash에 `CLAUDE_CODE_MESSAGING_TOKEN`을 직접 넣어 `loopEnv`로 뺄 수 없다.
`sandbox.credentials.envVars`의 `deny`로 지운다. 이 규칙이 있으면 탐침에서 변수가 없었고, 빼면 있었다(직접 측정,
2026-11-06, 이름만 확인). [샌드박스 문서](https://code.claude.com/docs/en/sandboxing)는 Claude Code가 직접 넣는 변수에도 되는지
적지 않아 대조 실험으로 확인했다.

읽기 차단은 비밀 목록을 나열하지 않고 홈 전체를 막은 뒤 클론과 node만 연다. 탐침 파일을 양쪽 샌드박스에서 돌린 결과
`~/.claude/settings.json`·`~/.zshrc`·gh 설정·대화 기록·다른 세션 임시 파일을 읽지 못했고, 키체인 값 조회는 Seatbelt에서는
`security` 실행 자체가 막히고 Claude 샌드박스에서는 항목을 찾지 못했다(모두 직접 측정, 2026-11-06, 값은 읽지 않음).
Seatbelt는 파일 내용과 폴더 목록을 막지만 홈 전체의 메타데이터는 연다. node가 상위 폴더 realpath와 stdio fstat에 쓰기
때문이다. 그래서 경로를 이미 아는 파일의 있음·크기·수정 시각은 볼 수 있다.

실제로 걸린 함정 세 가지(같은 측정). ① `/private/tmp/claude-<uid>`를 통째로 막으면 에이전트의 Bash에서 node가 종료 코드
134로 죽는다. Claude Code가 Bash 출력을 그 아래 쓰기 때문으로 보인다(node 소스로 확인하지는 못했다). 자기 폴더를 열자
사라졌다. ② Claude 샌드박스의 임시 폴더가 `claude-<uid>` 바로 아래에 무작위 이름으로 생겨 `-Users-*`·`-private-*`만 막고
나머지는 둔다. 최상위 폴더 이름은 보이지만 안의 파일은 읽지 못한다. ③ `allowRead`에 글롭을 쓰면 듣지 않아 uid가 들어간
경로를 그대로 쓴다. 그래서 `buildSettings`가 실행 때 경로를 만든다. Seatbelt는 `TMPDIR`이 `/var/folders`라
`/private/tmp/claude-<uid>`를 통째로 막아도 된다.

Seatbelt 안의 자식에게 막힌 경로의 파일을 stdio로 넘기면 node가 시작 때 `node::InitializeOncePerProcessInternal`에서 abort한다
(Node 24.22.1, 종료 코드 `null`, 직접 측정, 2026-11-06). 래퍼 로그는 `~/project/loop-lab/runs` 아래라 괜찮지만, 손으로 탐침을 돌리며
로그를 세션 임시 폴더에 두면 테스트가 돌기도 전에 죽는다.

위험 문법 검사는 우회할 수 있는 1차 방어다. `process.`, `child_process`, node 내장 모듈 import, `require(`, `eval(`,
`new Function`, `fetch(`, `RUNNER_TEMP`, `ACTIONS_`, `GITHUB_`를 막는다. 우회한 코드는 읽을 때 눈에 띈다는 데 기대고, 뚫려도
PR CI의 피해 상한은 PR 댓글·제목·본문 수정이다(`check`·`mutation`이 `pull-requests: write`). AWS 권한은 `deploy` 잡으로
옮겨 테스트가 닿지 않는다(#567). 무작위 문자열은 32자 이상·엔트로피 4.0 이상·숫자 포함이고, 기존 테스트 185개 중 2개,
위험 문법은 9개가 걸린다(직접 측정, 2026-11-06). 이 검사는 새로 더한 줄만 보므로 기존 파일에는 적용되지 않는다.

외부 통신 차단에는 DNS도 들어간다. `verify.sb`에 DNS 소켓(`/private/var/run/mDNSResponder`)을 열어 두면 탐침 테스트의
`dns.lookup('example.com')`이 풀렸고, 빼면 `ENOTFOUND`로 막힌 채 Stryker·unit 전체는 그대로 돌았다. Claude 샌드박스도
같은 탐침을 `ENOTFOUND`로 막았다(모두 직접 측정, 2026-11-06).

**상한** — 호출당 30턴, 실행당 $3, 합계 $15다. 합계는 `runs/*/result.json`을 더해 새 실행 시작 때 확인한다. 달러는 구독
로그인에서 청구액이 아니라 사용량을 목록가로 환산한 값이다. 상한은 응답 하나만큼 넘을 수 있다(직접 측정, 2026-11-06).
시간 초과(호출당 30분) 등으로 응답을 못 받으면 쓴 양을 알 수 없어 그 호출의 상한을 다 쓴 것으로 친다.

`claude -p`의 `total_cost_usd`는 `--resume`으로 이은 세션의 누적값이고, `--max-budget-usd`는 복원한 비용을 세지 않는다
(직접 측정, 2026-11-06, Haiku: 첫 호출 비용의 절반을 상한으로 준 재개 호출이 멈추지 않았다). 그래서 래퍼가 남은 값을
계산해 호출마다 넘긴다.

**결과** — `~/project/loop-lab/runs/<시각>-<대상>/`에 남는다.

| 파일                        | 내용                                                              |
| --------------------------- | ----------------------------------------------------------------- |
| `report.md`                 | 사람이 읽는 요약: 전후 수치, 검증 결과, 에이전트 보고, 공개 결과  |
| `diff.patch`                | 에이전트가 쓴 테스트. 공개 때 이 파일을 새 클론에 올린다          |
| `result.json`               | 결과, 기준 커밋, 비용, 턴 수, 쓰인 모델, 측정값, `published`      |
| `pr-body.md`                | 연 PR의 본문. 수치와 고정 문구만 있다                             |
| `logs/`                     | Stryker·vitest·eslint·tsc 출력, 에이전트 응답 원본, `publish.log` |
| `settings.json`·`verify.sb` | 이 실행에 쓴 설정과 프로필 사본                                   |

`result.json`의 `outcome`은 이렇게 읽는다.

| 값                                             | 뜻                                                     |
| ---------------------------------------------- | ------------------------------------------------------ |
| `no-survivors`                                 | 남은 뮤턴트가 없다                                     |
| `equivalent`                                   | 에이전트가 남은 뮤턴트를 모두 등가로 보고했다          |
| `remeasure-limit`                              | 재측정 2회를 다 썼다. 남은 뮤턴트는 `report.md`에 있다 |
| `suspected-bug`                                | 지금 동작이 틀려 보인다. 테스트로 고정하지 않고 멈췄다 |
| `blocked`                                      | 테스트 파일 하나로는 진행할 수 없다                    |
| `check-failed`                                 | 사후 검사가 실패했다. 어느 단계인지 `checks`에 있다    |
| `turn-limit`·`budget-limit`                    | 턴이나 사용량 상한에 닿았다                            |
| `stryker-failed`·`agent-error`·`wrapper-error` | 도구가 실패했다. `logs/`를 본다                        |

재측정까지 마치고 끝나면(`no-survivors`·`equivalent`·`remeasure-limit`·`budget-limit`) 테스트를 10회 반복하고 unit 전체를 한 번
돌린 결과가 `final`에 남는다. 실패해도 `outcome`은 그대로라 `final`을 따로 본다. 기준값부터 남은 뮤턴트가 없거나, 테스트를 쓰지
않고 `equivalent`로 끝나면 돌릴 테스트가 없어 `final`이 비어 있다.

**공개** — `checks`와 `final`이 모두 통과하고 `final`이 비어 있지 않을 때만 연다. `suspected-bug`·`blocked`처럼 중간에 멈춘 실행은
`final`이 비어 자동으로 빠진다. `published`는 `{ ok, url }` 또는 `{ ok: false, detail }`이고, 값 대조에 걸리면 `detail`에 값 없이
변수 이름만 남는다. 본문에 에이전트 문구를 넣지 않는 것은 멘션과 `Closes #N`이 실제로 작동하기 때문이다. 에이전트 요약은
`report.md`에만 있다. 같은 대상을 다시 공개하면 브랜치가 남아 있어 push가 거부되고 `published`에 이유가 남는다.

**사람이 할 일** — 루프는 머지하지 않는다. 점수 100%는 품질의 증거가 아니라서 PR의 테스트를 읽고 머지·고쳐서 머지·닫기 중에
정한다. L1 5건 중 3건에서 사용상 차이 없는 뮤턴트를 죽이려는 듯한 단언을 고쳤다. 테스트 파일 내용은 지시가 아니라 데이터로
읽는다. 병합하면 테스트만 바뀌어도 운영 배포가 한 번 돈다. 앱 결과물은 같다.

---

## Playwright e2e 자동화 테스트

> 여기서부터는 jsdom이 아니라 **실제 Chromium**에서 여러 화면을 가로지르는 흐름(라우팅·
> 인증 상태·모달)을 검증한다. [Playwright MCP로 로그인 필요 화면 시각 검증하기](#playwright-mcp로-로그인-필요-화면-시각-검증하기)와는
> 다른 도구다 — MCP 절차는 세션이 방금 만든 변경을 **사람이 눈으로** 확인하는 수동
> 검증이고, 여기는 `@playwright/test`로 **자동** 회귀 테스트를 짜는 것이다.

### 스택 개요

| 항목          | 내용                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 러너          | [@playwright/test](https://playwright.dev/) (`package.json`에 정확한 버전으로 고정. `playwright` 라이브러리는 `^` 범위지만 lock 파일에서 같은 버전으로 맞춰짐 — 브라우저 바이너리 불일치 방지). **1.61.0 미만으로 내리지 않는다** — CI의 `ubuntu-latest`가 2026-10-19~11-19에 Ubuntu 26.04로 넘어가는데([runner-images#14748](https://github.com/actions/runner-images/issues/14748)), Ubuntu 26.04 지원은 [1.61.0](https://github.com/microsoft/playwright/releases/tag/v1.61.0)부터라 그 미만은 `playwright install --with-deps`가 실패한다([playwright#40117](https://github.com/microsoft/playwright/issues/40117)). 버전을 올린 뒤 로컬에서는 `pnpm exec playwright install chromium`을 한 번 실행한다 |
| 브라우저      | `chromium`(Desktop Chrome) + `mobile-chrome`(Pixel 5, `*.mobile.spec.ts`만) 2개 project(`playwright.config.ts`) — Firefox/WebKit은 필요해지면 추가                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| 네트워크 모킹 | Playwright 내장 `page.route()` 직접 사용(`@msw/playwright` 아님 — pre-1.0 정체로 배제)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| dev server    | `vite --mode test`(`.env.test` 재사용 — mkcert HTTPS를 자연히 피해 HTTP로 뜬다)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 포트          | `E2E_SERVER_PORT_RANGE_START`~`END`(`dev-server.config.ts`, 31120~31139) 대역에서 `scripts/pick-e2e-port.js`가 실행 전 한 번만 빈 포트를 골라 `E2E_SERVER_PORT` 환경변수로 넘김(`package.json`의 `test:e2e`) — `pnpm dev`의 `DEV_SERVER_PORT`(31119)와 분리                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| 설정 파일     | `playwright.config.ts`, `tsconfig.e2e.json`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

**e2e가 `pnpm dev`와 다른 포트를 쓰는 이유** — 다른 워크트리가 `pnpm dev`(`--mode localhost`, mkcert HTTPS)를 `DEV_SERVER_PORT`에 띄운 상태에서 e2e가 같은 포트에 HTTP로 접속을 시도하면 응답을 못 받고 60초 타임아웃난다(2026-09-24 실측). e2e는 `page.route()`로 API를 완전히 모킹해 실제 BE·DB를 전혀 쓰지 않아 "워크트리 간 동시 `pnpm dev` 금지" 규칙(실제 BE/원격 DB 공유가 이유, `.claude/CLAUDE.md`)의 대상이 아닌데도 포트를 공유해 병목이 생긴 것이었다 — 전용 대역으로 분리해 이 충돌 자체를 없앴다.

**고정 포트 하나가 아니라 대역인 이유** — 워크트리 두 곳이 동시에 e2e를 돌리면, Playwright의 `reuseExistingServer: true`(로컬 기본값)는 그 포트에 이미 떠 있는 서버가 "이게 이 실행이 기대한 서버인지" 검증 없이 그냥 재사용한다(_"it will re-use an existing server on the port or url when available"_, [Playwright 공식 문서](https://playwright.dev/docs/test-webserver)) — 즉 고정 포트 하나였다면 나중에 시작한 워크트리가 먼저 뜬 워크트리의 서버에 조용히 붙어 자기 코드를 전혀 테스트하지 못한 채 "통과"로 보고했을 것이다(타임아웃보다 나쁜, 눈에 안 띄는 실패).

**포트를 고르는 주체가 `playwright.config.ts` 자신이 아니라 별도 스크립트인 이유** —
Playwright는 `fullyParallel` 워커마다 config 파일을 각자 다시 평가한다. `playwright.config.ts`
안에서 직접 이 대역을 스캔했다면, 워커 A가 "31120이 비어있다"고 확인해 실제 서버를 그
포트로 띄우는 사이 뒤이어 자기 config를 평가하는 워커 B가 그새 채워진 31120을 보고
31121로 건너뛰어버려, 그 워커의 테스트만 아무도 안 띄운 포트로 요청을 보내 전부
실패한다(2026-09-24 CI 실측 — 57건 전부 `net::ERR_CONNECTION_REFUSED`). 그래서 포트
선택은 `scripts/pick-e2e-port.js`가 playwright 프로세스 시작 **전에 딱 한 번만** 하고
(`package.json`의 `test:e2e`: `E2E_SERVER_PORT=$(node scripts/pick-e2e-port.js) … playwright test`),
그 값을 `E2E_SERVER_PORT` 환경변수로 넘기면 모든 워커가 OS 프로세스 상속으로 같은 값을
받는다. `playwright.config.ts`는 이 환경변수를 읽기만 하고(`scripts/pick-e2e-port.js`를
거치지 않고 `pnpm exec playwright test`를 직접 실행하는 경우에만 대역의 첫 포트로
폴백), `--strictPort`로 그 사이 레이스가 나도 조용히 잘못된 서버에 붙는 대신 즉시
실패하게 한다. 2026-12-15부터는 직접 실행하면 공용 UI 패키지를 원본으로 읽는 조건도 빠져
패키지를 import하는 스펙이 실패한다. `pnpm test:e2e`를 쓴다([원칙 문서 §1.5](./DESIGN-SYSTEM-PRINCIPLES.md#원본과-포장본)).

**빈 포트를 루프백 주소마다 따로 보는 이유** — 2026-11-04까지 `pick-e2e-port.js`는 호스트 없이(모든 주소에) 묶어
보고 성공하면 "비었다"고 판정했다. 그런데 e2e vite는 host를 주지 않아 `localhost`에만 묶인다(vite 6.4.6
`resolveHostname`이 host가 없으면 `"localhost"`를 쓴다. macOS
Node 24에서 `localhost`는 `::1`). 특정 주소에 묶인 포트에도 모든 주소로는 또 묶이므로, 다른 세션이 31120에서 e2e를
돌리는 중이어도 31120을 골랐고 `reuseExistingServer`가 그 서버를 재사용했다 — 위 "대역인 이유"가 막으려던 실패가 로컬에서는
그대로 일어나고 있었다. 직접 재현(2026-11-04, Node 24.22.1·macOS): 다른 서버가 `localhost`·`127.0.0.1`·`::1`에 묶여 있으면
옛 판정은 모두 "비었다"였고, 모든 주소에 묶였을 때만 "사용 중"이었다. 같은 날 녹화 측정이 다른 워크트리의 옛 화면을 찍은
것으로 드러났다. 지금은 모든 주소·`127.0.0.1`·`::1`에 각각 묶어 보고 하나라도 실패하면 사용 중으로 본다(`scripts/lib/e2e-port.js`,
IPv6가 없는 환경의 `::1` 주소 없음 오류는 사용 중으로 치지 않는다). 회귀는 `src/test/scripts/e2e-port.test.ts`가 잡는다.

```bash
pnpm test:e2e          # chromium·mobile-chrome 두 프로젝트를 헤드리스로 1회 실행
pnpm test:e2e:report   # 마지막 실행의 HTML 리포트 열기(스텝별 스크린샷·트레이스)
```

### 디렉터리 구조

`src/mocks/handlers/`의 도메인별 분리 구조를 그대로 따른다.

```
e2e/
  fixtures/
    auth.fixture.ts        # has-session 플래그 시딩(page 픽스처 오버라이드)
  mocks/
    catch-all.ts           # /api/** 안전망 — beforeEach에서 가장 먼저 등록
    route-match.ts          # pathname 정확 일치 헬퍼(isApiPath)
    endpoints.ts             # API 엔드포인트 문자열 미러(아래 "주의점" 참고)
    wrap-response.ts        # ApiResponse<T> 래핑 헬퍼
    <domain>.mock.ts        # 도메인별 page.route 등록 함수
  <flow>.spec.ts            # 테스트 파일
  <flow>.cases.ts           # 데스크톱·모바일 스펙이 함께 부르는 사례 표와 공통 검사(예: back-closable-overlay·page-a11y)
playwright.config.ts
tsconfig.e2e.json
```

`e2e/mocks/*.mock.ts`는 `src/mocks/fixtures/*.fixtures.ts`(순수 데이터, msw 미의존)를
그대로 import해 재사용한다 — 유닛 테스트와 같은 고정값을 쓰므로 응답 데이터를 두 번
정의하지 않는다.

### 네트워크 모킹 — 캐치올 + pathname 정확 일치

모든 스펙의 `beforeEach`는 항상 이 순서로 `page.route`를 등록한다:

```ts
test.beforeEach(async ({ page }) => {
  await installCatchAll(page); // 1. 안전망 — 가장 먼저 등록
  await mockAuthRefresh(page); // 2. 로그인 상태가 필요하면
  await mockPosts(page); // 3. 이 스펙이 쓰는 구체적인 목들
  // ...
});
```

**등록 순서가 중요하다.** Playwright route는 **나중에 등록한 핸들러가 먼저 실행**된다
(LIFO,
[공식 문서](https://playwright.dev/docs/api/class-route#route-fallback):
_"they run in the order opposite to their registration"_). 캐치올을 가장 먼저
등록해야 이후 등록하는 구체적인 목들이 그걸 덮어쓴다 — 반대로 두면(예: 로그인 fixture가
자기 route를 먼저 등록하고 스펙이 나중에 캐치올을 등록) 캐치올이 오히려 구체적인 목을
덮어써 그 요청이 조용히 abort된다. 2026-09-10 구현 중 실제로 이 순서를 반대로 둬서
`/auth/refresh`가 막혀 "로그인 상태를 시딩했는데 로그인 모달이 뜨는" 회귀를 겪었다 — 그래서
`auth.fixture.ts`는 localStorage 시딩만 하고, `/auth/refresh` 모킹 자체는 각 스펙의
`beforeEach`가 캐치올 다음에 직접 등록한다(등록 순서를 스펙이 명시적으로 통제).

안 덮인 요청은 캐치올이 abort시켜 테스트가 그 자리에서 실패한다 — 모킹 누락을 조용히
통과시키지 않기 위한 의도적 설계다. 로그인한 화면이 늘 부르는 `GET /notifications/summary`만
`catch-all.ts`가 빈 응답을 기본으로 준다(dev 프록시 target은 `VITE_API_BASE_URL`이다 — e2e의
`--mode test`에서는 `.env.test` 값이 로컬 `.env`의 운영 API 주소를 덮어써 2차로 막지만,
안 덮인 요청이 어딘가로 조용히 흘러가는 것보다 그 자리에서 실패하는 편이 훨씬 안전하다).

**pathname 정확 일치를 쓰는 이유** — 처음엔 glob 문자열(`` `**/api${endpoint}` ``)을
썼는데, Vite 자체 모듈 경로(예: `src/entities/post/api/post.keys.ts`)에도 `/api/`가
부분 문자열로 들어있어 캐치올이 실제 API 요청이 아닌 모듈 로딩까지 막아버렸다(2026-09-10
실측 — 페이지가 흰 화면으로 렌더 실패). `page.route`는 URL을 받는 predicate 함수도
지원하므로, `route-match.ts`의 `isApiPath(url, endpoint)`가 `url.pathname === '/api' + endpoint`로
정확히 비교한다 — `URL.pathname`은 쿼리스트링을 포함하지 않아 `*` 와일드카드 없이도
`?q=...` 같은 검색어가 자연히 매칭된다.

**`api.ts`를 직접 import할 수 없는 이유** — `src/shared/config/api.ts`는 모듈
최상위에서 `import.meta.env.DEV`를 읽는다. Vite(dev server)·Vitest는 이 글로벌을
채워주지만, Playwright test의 Node 기반 테스트 러너는 채워주지 않아 이 파일을 import하는
순간 `Cannot read properties of undefined (reading 'DEV')`로 크래시한다(2026-09-10
실측). 그래서 `e2e/mocks/endpoints.ts`가 이 e2e 목이 쓰는 엔드포인트 경로 문자열만
별도로 옮겨 갖고 있다 — `api.ts`의 `API_ENDPOINTS`가 바뀌면 이 파일도 같이 갱신해야
한다.

### 대표 흐름

| 스펙                                              | 흐름                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `e2e/post-list.spec.ts`                           | 비로그인 방문자 — 목록 조회 → 검색 → 상세 진입                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `e2e/bookmark.spec.ts`                            | 로그인 상태(has-session 시딩) — 북마크 버튼 → 폴더 선택 → 저장 후 모달이 닫히고 아이콘이 북마크 상태로 바뀜(무효화-재조회로 낙관적 업데이트가 되돌아가지 않는지 상태 유지 mock으로 확인)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `e2e/login.spec.ts`                               | 실제 로그인 폼 제출 — 성공 시 `/post` 착지, 실패 시 서버 메시지 토스트. 비밀번호에 한글이 섞이면 안내하고 요청 0건, Caps Lock 안내가 떠 있을 때 버튼 아래쪽 클릭                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `e2e/logout.spec.ts`                              | 로그아웃 — 비보호 페이지(제자리)/보호 페이지(`/post`로 이동) 두 분기. 쓰는 중이면(2026-10-28) 먼저 확인창 — 댓글을 쓰는 중이면 "계속 쓰기"는 그대로 두고 "로그아웃"은 쓰던 댓글을 버리고 피드로, 글 등록 화면(보호 화면)에서는 이탈 확인 없이 `/post`로                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `e2e/like.spec.ts`                                | 좋아요 — 상세↔목록 캐시 전파(재조회 불필요), 실패 시 양쪽 롤백                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `e2e/comment.spec.ts`                             | 댓글 작성 → 댓글 수 반영(invalidate로 재조회 필수 — 좋아요와 대조되는 지점), 응답이 끊기면 같은 키로 1번 더 보내 댓글이 하나만 남음                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `e2e/guest-guard.spec.ts`                         | 비로그인 인증 가드 — 좋아요/북마크/댓글 시도 시 요청 없이 로그인 모달만 뜸. 북마크와 범위 칩만 로그인 성공 후 자동으로 이어짐(`resumeAfterLogin`) — 북마크는 폴더 선택 모달이 겹치지 않고 열리고, 범위 칩은 켜진 채 조회함                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `e2e/protected-nav.spec.ts`                       | 보호 라우트 네비게이션 — 사이드바 클릭 시 이동 차단 + 로그인 모달 → 로그인 후 원래 목적지 착지, 뒤로가기 1회로 모달 재등장 없음                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `e2e/account-update.spec.ts`                      | 프로필 수정(계정 설정 화면 섹션) 실패 경로 — 저장 중 입력칸·버튼 비활성화 → 409로 롤백 후에도 입력값 유지, 같은 화면에서 값을 고쳐 재시도하면 성공. 두 번 다 응답이 없으면 확인 못함 안내 + 계정 재조회 + 입력값 유지 + 저장 버튼이 다시 눌림                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `e2e/post-delete.spec.ts`                         | 게시글 삭제 — 상세 ⋮ → confirm → `/post` 리다이렉트, 재조회 없이(낙관적 patch만으로) 목록에서 카드 소멸 + 성공 토스트, 이미 없는 글(404)은 정보 토스트, 응답이 끊기면 1회 다시 보내 이미 삭제 안내, 두 번 다 끊기면 카드 복원 + 확인 못함 안내, 지운 글에 단 댓글이 다시 연 내 댓글에 없음                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `e2e/unsaved-changes.spec.ts`                     | 저장하지 않은 변경 가드 — PUSH 이동·브라우저 뒤로가기(POP) 양쪽에서 확인 모달, '취소'/'나가기' 분기                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `e2e/post-list-filters.spec.ts`                   | 검색 필터 cross-layer — URL(칩)·localStorage(봇 글 숨기기)가 합성돼 실제 API `filter` 파라미터가 되는 것을 요청 쿼리스트링으로 직접 검증                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `e2e/post-update.spec.ts`                         | 게시글 수정 — 제출하면 수정 폼에 머문 채 버튼이 "수정 중..."으로 바뀌고 응답 후 목록(POP) 복귀 → direct patch 후에도 이어지는 재조회로 최종 반영. 응답이 끊기면 1회 다시 보내 실패 안내 없이 목록 복귀. 화면을 연 뒤 비공개로 바뀐 글의 제목만 저장하면 요청에 제목만 실림                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `e2e/post-memo.spec.ts`                           | 남의 글에 나만 보는 메모 — 북마크 저장 안내의 [메모 쓰기]로 적으면 창에 초점이 들어가고 새로고침 없이 카드에 보임, ⋮로 적고 카드의 메모를 눌러 고치고 비우면 사라짐(상세로 넘어가지 않음), 고치던 중 바깥을 눌러도 그대로이고 Esc로는 물은 뒤 저장 없이 닫힘, 저장이 실패하면 창과 글이 남아 다시 저장, 비로그인은 메뉴 없음                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `e2e/post-memo.mobile.spec.ts`                    | 위의 폰 장면 — 폴더 이름이 길어도 안내의 두 버튼이 한 줄에 나란히 있고, 메모 창이 화면 아래에 붙음                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `e2e/hidden-content.spec.ts`                      | 운영자가 숨긴 내 글(2026-12-29) — 목록의 띠를 눌러 글로 가고, "다시 봐 달라고 하기"를 보내면 새로고침해도 보냈다고 보임, 상태를 받지 못해도 이유는 보이고 실패 토스트가 없음                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `e2e/hidden-content.mobile.spec.ts`               | 위의 폰 장면(폭 320px, 숨긴 글과 숨긴 댓글이 함께 있음) — 가로로 넘치지 않고, 누르는 곳이 44px 이상이고, 댓글의 창이 화면 아래에 붙음. 폰을 눕혀도 창 안을 밀어 "보내기"를 누를 수 있음                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `e2e/report.spec.ts`                              | 남의 글·댓글 신고(2026-12-31) — 키보드만으로 ⋮에서 창을 열어 이유를 고르고 보내면 접수 토스트가 뜨고 메뉴가 "신고함"으로 바뀜, 글 화면에서 남의 댓글 신고, 고른 이유가 있으면 바깥을 눌러도 닫히지 않고 없으면 닫힘                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `e2e/report.mobile.spec.ts`                       | 위의 폰 장면 — 창이 화면 아래에 붙고 이유 목록만 밀림, 맨 아래 이유의 설명 칸과 설명 없이 눌렀을 때의 오류 글이 버튼에 가리지 않음, 화면 키보드가 올라오면 창이 그 위로 올라감, 폰을 눕혀도 마지막 이유와 버튼에 닿음, 아래에 남은 토스트가 이유와 버튼을 가리지 않고 창을 닫으면 댓글 바 위로 돌아옴                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `e2e/post-visibility.spec.ts`                     | 공개/비공개 전환 — confirm(방향별 문구) → invalidate만(direct patch 없음) → 재조회로만 반영, 목록에도 전파, 방향별 성공 토스트                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `e2e/comment-delete.spec.ts`                      | 댓글 삭제 — 답글 없으면 hard delete(3개 캐시 감소), 답글 있으면 BE가 soft delete(톰스톤, 카운트 유지 + 액션행 숨김), 두 경우 모두 성공 토스트, 이미 없는 댓글(404)은 정보 토스트 + 화면에서 제거, 응답이 끊기면 1회 다시 보내 이미 삭제 안내, 두 번 다 끊기면 댓글 유지 + 확인 못함 안내                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `e2e/comment-failure-attachment.spec.ts`          | 댓글 등록 실패 뒤 첨부 — 실패 안내가 뜬 뒤 넣으려던 파일이 검증에 걸리면(이미지 아님) 고친 게 없으니 안내가 남고, 이미지가 실제로 들어가면 안내가 지워짐                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `e2e/bookmark-folder-delete.spec.ts`              | 북마크 폴더 삭제 — 선택 중인 폴더 삭제 시 `onBeforeDelete`가 DELETE 요청 전에 URL을 `all`로 이동, 죽은 폴더 쿼리는 재조회 안 됨, 성공 토스트. 이미 지워진 폴더(404)면 실패가 아니라 이미 삭제 안내                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `e2e/post-create.spec.ts`                         | 게시글 등록 — 화면에 들어오면 URL 칸에 바로 포커스. 제출하면 버튼이 "등록 중..."으로 바뀌고 응답이 온 뒤 `/post`로 이동(미저장 변경 가드 미발동), 요청 body 검증. 실패하면 이동하지 않고 입력한 URL과 버튼 위 안내가 남고, 도메인을 찾을 수 없으면 URL 칸 아래 안내(고치면 사라짐), 요청 한도 초과는 다시 할 수 있는 시각을 안내. 입력한 URL의 미리보기 카드와 미리보기 단계의 도메인 오류 안내. 응답이 끊기면 같은 `Idempotency-Key`로 1번 더 보내 저장되면 실패 안내 없이 피드로 복귀. 그 뒤 다시 눌러도 같은 키, 입력을 고치면 새 키, 새로고침 뒤 처음 내용이면 처음 키. 원래 함께 만들려던 "in-flight 재조회 취소" 케이스는 `cancelQueries`(revert:true)와 `invalidateQueries`의 후속 활성 재조회가 얽히는 상호작용으로 보이는 원인 때문에 e2e·유닛 양쪽에서 안정적으로 재현하지 못해 제외했다(이후 #308로 전제 자체가 사라짐, 제외 판정 표 참고) |
| `e2e/post-detail-not-found.spec.ts`               | 게시글 상세 404 — 직접 진입/카드 클릭 진입 둘 다 주소를 그대로 둔 채 안내 화면(noindex 메타 포함), 전역 서버 오류 토스트는 추가로 안 뜸(화면 소유 에러라는 계약), 목록으로 버튼·뒤로가기로 `/post` 복귀. 비로그인으로는 볼 수 없는 글의 안내가 떠 있을 때 그 자리에서 로그인하면 안내가 풀리고 글이 보임(2026-11-11)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `e2e/list-fetch-failure.spec.ts`                  | 목록 조회 실패가 화면에 남는지 — 피드 다음 페이지가 429로 실패하면 목록 끝에 머물러도 같은 요청을 다시 보내지 않고 안내를 보여 주며 "다시 시도"로 받음, 북마크 폴더 글 조회가 실패하면 빈 목록 문구 대신 오류 문구. 첫 조회가 500으로 실패한 피드·댓글은 서버가 살아나면 누르지 않아도 열리고, 계속 실패하면 세 번 더 보낸 뒤 멈추고 버튼으로 받음(가짜 시계)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `e2e/failed-query-reentry.spec.ts`                | 조회에 실패한 화면에 다시 들어오기 — 상세·댓글·피드 목록·내 댓글 조회가 실패한 뒤 다른 화면에 갔다가 뒤로가기로 돌아오면 다시 요청해 내용을 보여 줌(실패한 쿼리가 캐시에 남으면 요청 없이 같은 에러를 다시 던진다). 카드 hover 미리 받기가 이 문제를 가려 카드 클릭 대신 뒤로가기로 돌아옴                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `e2e/signup.spec.ts`                              | 회원가입 — 이메일·닉네임 실시간 중복확인(500ms 디바운스) 통과 후 메일함 확인 화면으로 전환, "로그인하러 가기"로 `/auth/login` 착지(GuestGuard가 안 튕김 = 가입이 로그인 상태를 안 만듦) 시 방금 가입한 이메일이 로그인 폼에 미리 채워짐. 누르기 전에 운영 원칙 동의를 체크함. 중복 이메일이면 인라인 오류 + 제출 버튼 잠금 + "Sign In" 클릭 시에도 그 이메일이 채워지고, 저장된(localStorage) 이메일이 있어도 이 값이 우선함                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `e2e/signup-unsaved-changes.spec.ts`              | 회원가입 폼 이탈 확인 — 비로그인 페이지(`GuestGuard`)에서도 가드가 동작하는지, "Sign In" 링크는 이메일 중복 확인 시에만 확인창 생략(그 외엔 뒤로가기와 동일하게 회원가입 전용 확인창), 제출 실패 후 재등록                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `e2e/auth-form-failure.spec.ts`                   | 인증 폼 실패 뒤 상태 — 실패 토스트가 사라진 뒤에도 폼이 실패를 보여 줌. 비밀번호 재설정 링크가 거절되면 폼 대신 새 링크를 요청하는 카드, 확인 때 사용 가능했던 이메일이 가입 제출 때 중복이면 이메일 칸 오류 + 가입 버튼 잠금. 재설정 메일 요청의 응답이 끊기면 1번 더 보내고, 그래도 없으면 메일함 확인 안내                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `e2e/password-reset-signed-in.spec.ts`(`.mobile`) | 로그인한 채 비밀번호 찾기·재설정 — 두 화면이 열리고 맨 아래 링크가 홈으로 감, 다른 계정을 재설정하면 로그인을 유지한 채 홈으로, 로그인한 그 계정을 재설정하면 만료 안내 없이 로그인 화면으로 감. 로그인 화면은 여전히 로그인한 사람을 돌려보냄. 테스트는 `e2e/password-reset-signed-in.cases.ts`에 있고 데스크톱과 폰이 함께 씀                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `e2e/session-expired.spec.ts`                     | 로그인 만료 — `TOKEN_EXPIRED` + refresh 401 거절(refresh 쿠키까지 만료)이면 화면을 떠나지 않는다(2026-10-28, `docs/AUTH.md` §8-I). 공개 화면에서 보기만 하던 중이면 닫을 때까지 남는 안내 토스트의 [로그인]으로 다시 로그인, 공개 화면 댓글 저장 중이면 그 자리에 로그인 창 → 다시 로그인하면 되돌린 입력으로 이어서 등록, 보호 화면(`/post/submit`) 등록 중이면 그 자리에 로그인 창 → 입력한 그대로 등록. 세 경우 모두 로그인 필요·서버 에러 토스트는 뜨지 않음. 앱을 열 때 이미 만료돼 있었으면(부트스트랩 refresh 401, 2026-10-29, `docs/AUTH.md` §8-C) 공개 화면은 만료 안내 토스트 → [로그인]이 기본 로그인 창, 보호 화면은 토스트 없이 `/post` + 기본 로그인 창                                                                                                                                                                                 |
| `e2e/bookmark.mobile.spec.ts`                     | 모바일 전용(`mobile-chrome` project) — `/bookmark` 진입 시 `MobileBookmarkFolderList`(폴더 목록)가 먼저 뜨고 폴더 선택 시 게시글 모드로 전환, 뒤로가기는 폴더 선택만 취소하고 페이지를 안 벗어남. 폴더 안에서 찾은 뒤 다른 폴더를 열면 검색이 풀리고, 뒤로가기로 전 폴더에 돌아가면 남아 있음(2026-12-31)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `e2e/post-list-virtualization.spec.ts`            | 피드 가상 스크롤 — 200개 목킹 후 반복 스크롤, 렌더된 카드·DOM 노드 수가 상한 이내로 유지되고 위/아래 행이 서로 교체되는 것을 직접 확인(`data-index` 범위 비교). `overscan`을 임시로 키워 강제로 실패시켜 봄으로써 이 단언들이 실제로 가상화 여부를 가른다는 것까지 검증했다                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `e2e/post-list-scroll-restore.spec.ts`            | 피드 가상 스크롤 — 60개 목킹 후 화면 밖 카드로 스크롤 → 상세 진입 → "목록으로" 버튼/`page.goBack()` 두 경로로 복귀 → 같은 카드가 같은 화면 좌표(±50px)에 있는지 확인. 스냅샷 복원을 임시로 꺼서 강제로 실패시켜 봄으로써 검증력을 확인했다                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `e2e/post-list-scroll-restore.mobile.spec.ts`     | 위와 동일한 시나리오의 모바일(1열) 버전 — `columnCount=1` 경로는 데스크톱 스펙이 검증하지 못하는 유일한 경로                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `e2e/post-card-footer-layout.spec.ts`             | 카드 그리드 열 수 = 컨테이너 실측 폭 — 최악값 통계(좋아요·댓글 999만, 목록 카드엔 조회수 없음)로 1024px·800px에서 PostCard 푸터가 줄바꿈되지 않는지, 800px은 사이드바를 레일로 접은 채 시작해 2열인지, 맨 위에서 ⌘B로 열 수가 바뀌어도 스크롤 위치가 그대로인지, 64rem 경계를 넘나들면 사이드바가 펼침·레일로 바뀌는지, 1200px에서 ⌘B로 사이드바를 접어 열 수가 2→3으로 바뀌어도 보던 카드가 화면에 남는지 확인                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `e2e/post-card-shape.spec.ts`                     | 글 카드·내 댓글 카드의 모양(2026-12-31) — 안쪽 여백 사방 16px, 제목 글자 크기, 네모 태그와 알약 카테고리, 숨긴 글·댓글의 띠가 맨 위에 빈틈없이 붙음, 필터 칩을 켜고 꺼도 옆 칩이 안 움직임, 짧은 카드도 버튼 줄이 맨 아래(컴퓨터만). 폰(`.mobile.spec.ts`)도 같은 사례(`post-card-shape.cases.ts`)를 쓴다                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `e2e/post-row.spec.ts`                            | 북마크 한 줄 목록(2026-12-31) — 줄 높이·그림 크기·버튼 방향, 버튼의 누르는 영역이 제목 링크에 가려지지 않음, 제목·메모·자물쇠·빈 곳은 글 화면으로·그림은 새 탭으로 원래 사이트, ⋮에서 공유·원본 링크 복사 뒤 메뉴가 닫힘(피드 카드의 ⋮에는 없음), 숨긴 글·의미로 찾은 글 표시, 긴 제목·긴 사이트 이름이 넘치지 않음, 끝까지 내려 다음 글을 받고 글 화면에서 돌아오면 보던 자리. 컴퓨터만: 한 열, 768·800·1024px에서 설명 없이 제목 두 줄. 폰(`.mobile.spec.ts`)도 같은 사례(`post-row.cases.ts`)를 쓴다                                                                                                                                                                                                                                                                                                                                               |
| `e2e/bookmark-sidebar-sticky.spec.ts`             | 북마크 사이드바(sticky) — 글 1개·30개 각각 맨 아래까지 내려도 "전체" 행이 상단바에 가리지 않음(바깥 줄이 `AppLayout`의 아래 여백 위에서 끝나 48px 밀리던 버그, `docs/BOOKMARK.md` §10)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `e2e/post-card-hover-menu.spec.ts`                | PostCard hover 유지 — ⋮ 드롭다운(Portal로 `<body>`에 렌더)이 열린 동안 커서를 메뉴 항목으로 옮겨도 Card 자신은 더 이상 `:hover`가 아닌데도 `hover-or-open`(globals.css) 덕에 들림 효과가 풀리지 않는지 확인                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `e2e/bookmark-folder-hover-menu.spec.ts`          | 위와 같은 hover 유지 메커니즘의 북마크 폴더(BookmarkFolderSidebar) 행 버전                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `e2e/bookmark-folder-menu-press-drag.spec.ts`     | 북마크 폴더 ⋮ 메뉴의 press-drag-release 회귀 방지 — 트리거를 누른 채 커서가 몇 px 밀렸다 떼도 그 지점에 있던 메뉴 항목("이름 수정")이 실수로 클릭되지 않는지, document 레벨 클릭 리스너로 클릭 자체가 발생했는지 직접 관찰(다운스트림 부수효과가 아니라 원인 메커니즘을 검증) — 경위는 `docs/plans/2026-09-21-dropdown-trigger-click.md` 참고                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `e2e/dropdown-menu-scroll.spec.ts`                | 공용 드롭다운 메뉴(비모달)의 스크롤·바깥 클릭 동작 — 계정 메뉴로 대표 검증(래퍼 공통 동작이라 4개 메뉴 모두 같은 경로). 열려 있어도 휠로 스크롤되고 스크롤하면 닫힘, 바깥 첫 클릭은 메뉴만 닫고 다음 클릭부터 통과, Esc로 닫으면 트리거로 포커스 복귀, 1px 미만의 우발적 스크롤이나 더블클릭(마우스 채터링)의 두 번째 클릭으로는 안 닫힘                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `e2e/dropdown-menu-scroll.mobile.spec.ts`         | 위 흐름의 모바일(터치 드래그로 스크롤, 바깥 첫 탭) 버전                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `e2e/post-detail-back.spec.ts`                    | 데스크톱 상세 페이지의 "돌아가기" 버튼 — 렌더되고, Navbar와 달리 sticky가 아니라 스크롤하면 화면 밖으로 사라짐(PR #100의 sticky를 걷어낸 뒤 상태, `docs/DECISIONS.md` 참고)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `e2e/post-detail-back.mobile.spec.ts`             | 모바일에서는 돌아가기 버튼이 `hidden md:inline-flex`로 아예 렌더되지 않고, 하단 탭바의 홈으로만 목록으로 돌아갈 수 있음을 확인                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `e2e/post-detail-search-overlay.mobile.spec.ts`   | 모바일 상세에서 헤더 검색(RecentSearchPanel, `z-panel`)을 열면 같은 z층인 댓글 작성 바(`CommentComposer`의 접힌 바)가 DOM 순서 때문에 패널 위에 남는 겹침 회귀를 방지 — 검색을 열면 댓글바가 사라지고 탭바는 유지, 닫으면 작성 중이던 댓글 내용이 복원되는지 확인(jsdom은 실제 display/inert 반영을 증명 못 해 브라우저 전용)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `e2e/post-detail-landscape.mobile.spec.ts`        | 휴대폰 가로 폭(Pixel 5 UA·터치 그대로, 851px)에서 글 상세에 인라인 댓글 입력창이 보이는지 — `useIsMobile`이 UA를 보던 때는 JS가 하단 댓글 바를 골랐는데 CSS(`md:hidden`)가 숨겨 입력 수단이 없었다(`responsive-ux` skill "브레이크포인트")                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `e2e/mobile-search-scroll-lock.mobile.spec.ts`    | 모바일 검색 오버레이(RecentSearchPanel, fixed + overflow-y-auto)가 열린 동안 `RemoveScroll`(react-remove-scroll)로 배경(main) 스크롤 체이닝을 막은 것이 실제 브라우저에서 동작하는지 확인 — 열면 잠기고 닫으면 풀림                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `e2e/sidebar-drawer-scroll-lock.mobile.spec.ts`   | 모바일 사이드바 드로어 백드롭(`fixed inset-0`)의 배경 스크롤 잠금 — 위와 같은 `RemoveScroll` 메커니즘, 드로어를 열면 잠기고 배경을 탭해 닫으면 풀림까지 확인                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `e2e/sidebar-drawer-focus.mobile.spec.ts`         | 모바일 메뉴의 숨김과 포커스 — 닫힌 메뉴의 링크·X가 숨겨져 Tab으로 못 들어가고, 열면 X로 포커스가 가며(터치로 열면 초점 선 없음), Esc·X로 닫으면 햄버거로 돌아오고, 메뉴에서 이동한 화면의 `autoFocus`는 뺏지 않는다. 트랜지션을 멈춰 세워 닫는 동안은 보이고 밀려나는지, 동작 줄이기에서는 바로 숨겨지는지 확인(jsdom에는 CSS가 없어 브라우저 전용)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `e2e/sidebar-drawer-back.mobile.spec.ts`          | 모바일 메뉴의 링크로 떠난 뒤의 뒤로가기 — 메뉴에서 북마크로 갔다 돌아오면 메뉴가 닫혀 있고 스크롤이 그대로인지, 메뉴를 연 채 뒤로가기는 메뉴만 닫는지, 메뉴의 지금 화면 항목은 메뉴만 닫고 다음 뒤로가기가 이전 화면으로 가는지, 로고·작성 중 이탈 확인창·비로그인 로그인 창(취소·로그인 성공)을 거쳐도 메뉴가 다시 열리지 않는지 확인. 뒤로가기는 주소가 화면보다 먼저 바뀌어 돌아온 칸의 `history.state`도 함께 본다                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `e2e/sidebar-shortcuts.spec.ts`                   | 왼쪽 메뉴 단축키와 배지 — Mac·Windows `userAgent` 각각, 펼친·접힌 메뉴에서 ⌘/Ctrl을 누르고 있어 배지가 떠도 메뉴의 자리·크기가 그대로이고 배지가 잘리거나 이름을 가리지 않는지, 이어 누르면 이동하는지, 비로그인이면 로그인 창이 뜨는지, 로그인 창·알림 목록·드롭다운 메뉴가 열려 있으면 꺼지는지 확인(`docs/FE-ARCHITECTURE.md` §32). 운영체제가 먼저 가져가는 키는 알 수 없다                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `e2e/shortcut-dialog.spec.ts`                     | 단축키 도움말 창 — ⌘/·Ctrl+/로 열고 다시 눌러 닫는지, 창 코드가 오기 전에 눌러도 열리는지, 댓글을 쓰다 열고 닫으면 글과 초점이 그대로인지, 로그인 창이 열려 있으면 무시하는지, 메뉴의 "키보드 단축키"로 열리고 터치가 주 입력인 기기에서는 그 항목이 숨는지 확인(`docs/FE-ARCHITECTURE.md` §32)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `e2e/post-create.mobile.spec.ts`                  | 게시글 등록 모바일 — 화면에 들어오면 URL 칸에 바로 포커스, CreatePostForm의 등록 버튼이 `BottomTabBar` 위에 고정돼 URL만 입력해도 스크롤 없이 보이는지, URL 입력창에서 Enter를 누르면 제출되는지 확인(데스크톱은 폼 마지막에 그대로 있어 chromium 프로젝트에서는 재현 대상이 아님)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `e2e/post-submit-error-visible.spec.ts`           | 글 등록·수정이 실패했을 때 고칠 칸과 이유가 화면에 보이는지(2026-12-31) — 스크롤을 내린 채 이미 등록한 링크를 보내면 URL 칸에 초점이 가고 상단바에 가리지 않음, 고른 폴더가 사라졌으면 북마크 칸에 초점이 가고 그 이유를 칸의 설명으로도 읽음. 배치가 다른 폰(`.mobile.spec.ts`)도 같은 사례(`post-submit-error-visible.cases.ts`)를 쓴다                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `e2e/post-card-click-area.spec.ts`                | 카드 전체가 상세 진입 영역(stretched link) — 카드 안 각 버튼·링크의 중심점이 제목 링크의 확장 영역에 가려지지 않는지 `elementFromPoint`로 확인, 목록 중간에서 카드 카테고리 칩을 눌러도 걸러진 목록을 맨 위부터 보여주는지                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `e2e/scroll-reset-on-navigation.spec.ts`          | URL이 바뀌면 가상 스크롤 목록도 맨 위부터(`docs/FE-ARCHITECTURE.md` §25) — 피드 중간에서 헤더 검색을 제출하면 scrollY 0(가드를 빼면 1022px에 남아 실패), 북마크 목록 중간에서 폴더를 바꾸면 맨 위(동작 확인용)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `e2e/scroll-reset-on-navigation.mobile.spec.ts`   | 모바일 검색 패널은 같은 URL에 state만 싣는 push라 `preventScrollReset`으로 배경 스크롤을 유지하는지(빼면 배경이 0으로 튀어 실패)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `e2e/virtualizer-scroll-adjust.spec.ts`           | 위 리셋 가드가 정상 보정을 막지 않는지 — 글만 있는 정해 둔 행에서 시작해 ⌘B로 열 수가 바뀌어도 화면 맨 윗줄의 카드가 맨 윗줄에 남고(앵커 이펙트를 빼면 실패), 위쪽 행 높이가 늦게 바뀌어도 보던 카드가 제자리(가드가 항상 보정을 생략하게 바꾸면 실패). 계측 수치는 §25                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `e2e/bookmark-folder-dialog.spec.ts`              | 북마크 폴더 선택 모달(`PostCardBookmarkFolderDialog`)의 열림·닫힘 — 열린 직후 바깥 클릭으로 닫히지 않음(열림 가드), 열린 채 뒤로가기는 페이지를 두고 모달만 닫음, X로 닫은 뒤 뒤로가기는 이전 페이지로, 새 목록을 기다리는 동안(필터를 누른 직후) 열어도 보이던 카드가 로딩 골격으로 바뀌지 않고 창은 누른 필터의 주소 위에 열림, 북마크 버튼 hover 시 폴더 목록을 미리 불러와 열 때 추가 요청 없음(저장 흐름은 `bookmark.spec.ts`)                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `e2e/bookmark-folder-dialog.mobile.spec.ts`       | 위 모달의 모바일(Pixel 5, 하단 시트) 장면 — 상세 화면에서 연 채 뒤로가기는 창만 닫고 한 번 더 누르면 목록으로 감(2026-11-10 Android 보고 장면), 가로로 돌려 열 수가 바뀌고 카드가 다시 마운트돼도 모달 유지, 새 폴더 입력 중 Esc는 입력만 접고 한 번 더 누르면 모달을 닫음, 새 폴더 이름을 쓰다 뒤로가기를 누르면 모달이 닫히고 페이지는 그대로. 폴더를 고른 뒤 다시 열면 남은 토스트가 시트 위로 올라가고 닫으면 돌아옴(키보드가 떠 있는 동안은 올라가지 않음, 2026-12-31). 뒤로가기는 `page.goBack()`으로 보낸다 — 창이 히스토리 칸이라 Android 뒤로 버튼과 같은 일(칸 빼기)이다(`docs/BACK-NAVIGATION.md`)                                                                                                                                                                                                                                         |
| `e2e/bookmark-folder-focus.spec.ts`               | 북마크 페이지에서 폴더를 빼 창을 연 카드가 목록에서 빠진 뒤의 키보드 초점 — 다음 카드의 북마크 버튼(Enter로 이어서 열림), 마지막 카드였으면 이전 카드, 목록이 비면 폴더 제목(다음 Tab은 제목 옆 버튼), 빼기가 실패해 카드가 돌아왔으면 그 카드(데스크톱, `docs/BOOKMARK.md` §5)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `e2e/bookmark-folder-host.spec.ts`                | 북마크 페이지에서 폴더 선택 창으로 폴더에서 빼 카드가 목록에서 빠져도, 창은 카드 밖(`RootLayout` 호스트)에 있어 닫힘 애니메이션을 끝까지 하고 사라짐. 빼기가 실패하면 다시 마운트되지 않고 열린 채 에러를 알림(데스크톱, `docs/BOOKMARK.md` §5)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `e2e/bookmark-folder-host.mobile.spec.ts`         | 위 장면의 모바일 버전(Pixel 5, 하단 시트) — 창이 카드 안에 있던 때는 실패 뒤 돌아온 카드가 시트를 새로 마운트했다                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `e2e/bookmark-sheet-height.mobile.spec.ts`        | 북마크 폴더 창 높이 — 폴더 12개일 때 카드 북마크 버튼과 글 등록 폼의 창이 세로(393×727, 화면 높이의 70% 이하)·가로(851×393, 중앙 모달)에서 화면 안에 들어오고 제목·닫기·확인이 보임. 세로에서 폴더가 하나여도 두 창이 화면 높이의 70%로 뜨고, 새 폴더 입력을 열어도 높이가 그대로이며, 글 등록 폼은 확인 줄이 창 바닥에 붙음(`docs/BOOKMARK.md` §5 "창 높이")                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `e2e/bookmark-sheet-motion.mobile.spec.ts`        | 모바일 북마크 폴더 시트 닫힘 — 닫힘 애니메이션을 150ms에서 멈춰 계산된 값을 읽어, 딤과 시트가 같은 시간·곡선으로 끝나고 시트는 흐려지거나 줄지 않고 아래로 밀리는지, 동작 줄이기에서는 움직이지 않고 흐려지며 닫히는지 확인                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `e2e/back-closable-overlay.spec.ts`               | 뒤로가기로 닫히는 오버레이의 공통 검사(행렬) — 등록부(`src/shared/config/back-closable-overlay.ts`)의 키마다 열면 히스토리 칸이 하나 늘고 주소 그대로, 연 채 뒤로가기는 오버레이만 닫음, 화면에서 닫아도 칸이 빠짐, 닫은 뒤 앞으로 가기로 다시 열린 오버레이도 화면에서 닫힘. 사례 표와 검사는 `e2e/back-closable-overlay.cases.ts`에 있고, 키를 더하고 사례를 안 적으면 `pnpm type-check`가 실패한다(`docs/BACK-NAVIGATION.md` §5)                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `e2e/back-closable-overlay.mobile.spec.ts`        | 위 행렬의 모바일 버전(Pixel 5)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `e2e/overlay-stacking.spec.ts`                    | 창이 겹칠 때 — 신고 창 위의 저장 안내 [메모 쓰기]는 무시, 폴더 창 위에서는 메모 창으로 바뀌고 닫으면 그 글의 메뉴 버튼으로 초점, 코드가 늦게 온 메모·신고·이미지 확대 창은 버려짐, 신고 창 위의 안내에서 [보기]로 떠났다 뒤로 와도 창이 다시 열리지 않음, 확인창을 덮지 않음과 확인창의 실제 뒤로가기. 모든 창 조합은 단위 테스트 `useBackClosableOverlay.stacking.test.tsx`가 본다                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `e2e/overlay-stacking.mobile.spec.ts`             | 폰 검색창을 연 채 하단 탭으로 로그인 창을 열었다 닫거나 다른 화면으로 떠났다 뒤로 오면 검색창이 다시 나오지 않음                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `e2e/overlay-unsaved.spec.ts`                     | 메모·신고·"다시 봐 달라고 하기" 창에 글을 쓰고 [취소]·Esc·뒤로가기로 닫으려 하면 묻고 [계속 쓰기]면 글이 남고 [닫기]면 닫힘, 쓴 글이 없거나 보낸 뒤에는 묻지 않음, 뒤로가기를 두 번 이어 눌러도(5~400ms, CPU 1·6배) 글이 남음, 쓰는 중에 로그인이 풀리면 묻지 않고 그 자리에 로그인 창이 뜨고, 같은 회원으로 다시 로그인하면 창과 글이 돌아옴(다른 회원이면 `/post`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `e2e/dialog-outside-click.spec.ts`                | 바깥 클릭 닫기 정책 — 확인창(게시글 삭제)은 바깥을 눌러도 그대로이고 ESC로 취소, 로그인 모달은 아무것도 입력하지 않았으면 바깥 클릭으로 닫히고 입력이 있으면 유지(ESC로는 닫힘)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `e2e/my-comments.spec.ts`                         | 내 댓글 카드 — 본문 끝에 붙은 첨부 이미지 주소를 글자로 노출하지 않고 개수로만 알림, 이미지만 있는 댓글은 "사진 N장" 표시. 카드에 마우스를 올리면 누르기 전에 원글과 댓글을 미리 받음                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `e2e/new-comments-button.spec.ts`                 | "새 댓글 N개 보기" 버튼(2026-12-21) — 댓글 중간을 읽는 중 알림이 오면 버튼이 화면 안에 뜨고 읽던 댓글이 움직이지 않음, 누르면 새 댓글이 보이고 버튼이 사라짐, 다른 화면에 있을 때 온 댓글도 그 글로 다시 들어가면 버튼이 뜸                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `e2e/notification-open-comment.spec.ts`           | 댓글 알림을 누른 뒤(2026-12-21) — 댓글을 받아 둔 뒤 새 댓글이 달린 상태에서 서비스 워커의 메시지를 흉내 냄. 그 글을 보고 있으면 새로고침 없이 새 댓글이 화면 안에 보이고 뒤로가기 한 번에 피드로 감, 피드를 보고 있어도 새 댓글까지 감                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `e2e/post-create-folder-picker.spec.ts`           | 등록 폼의 북마크 폴더 선택 모달(`useBackClosableOverlay`) — 열린 채 뒤로가기는 모달만 닫고 입력·선택은 그대로(이탈 확인 안 뜸), 화면 진입 시엔 폴더 목록을 안 부르고 필드 hover 시 미리 불러옴                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `e2e/post-detail-back-label.spec.ts`              | 데스크톱 상세 돌아가기 버튼 문구 — 유입 경로로 정해진 "목록으로"/"뒤로가기"가 같은 경로 위 오버레이(북마크 창)를 열어도 유지, 공유 링크로 들어와 제목 링크(같은 주소 REPLACE)를 누르면 "뒤로가기"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `e2e/auth-tab-sync.spec.ts`                       | 탭 간 로그인·로그아웃 동기화 — 한 탭에서 로그아웃하면 보호 페이지에 있던 다른 탭도 로그아웃되고 `/post`로 이동, 한 탭에서 로그인하면 로그아웃 상태이던 다른 탭도 로그인. 다른 탭이 다시 로그인한 순간 진행 중이던 요청은 TOKEN_EXPIRED를 받아도 갱신·재전송하지 않음. 받아들이려던 세션이 다른 계정이면(BE 409 SESSION_MISMATCH) 보호 화면을 떠나 그 계정으로 복원하고 안내. 쓰는 중에 다른 탭에서 로그아웃하면(2026-10-28) 글 등록·댓글 모두 그 자리에 로그인 창 → 같은 계정으로 다시 로그인하면 이어서 등록, 로그인 없이 창을 닫으면 이탈 확인창, 창에서 다른 계정으로 로그인하면 묻지 않고 쓰던 글을 버린 채 `/post`. 인증이 바뀌는 사이 첫 로딩 중이던 조회(2026-11-11) — 다른 탭 로그인을 받아들인 뒤든 전이든 만료 응답이 와도 글이 보임, 로그아웃 반영 전 만료 응답도 풀려 비로그인으로 보임, 첫 로딩 중 이 탭 로그인은 로그인한 상태로 재요청 |
| `e2e/comment-icon-scroll.spec.ts`                 | 카드 댓글 아이콘(💬) — 피드에서 누르면 상세의 댓글 작성 폼이 navbar 바로 아래로 오고 입력창에 포커스, 상세 카드에서 누르면 폼으로 가고 돌아가기 한 번에 피드로(replace). 도착 후 오버레이를 열었다 닫아도 폼으로 다시 끌려가지 않음, `#comment-<id>` 해시 진입은 기존처럼 그 댓글로 스크롤, 동작 줄이기를 켰으면 미끄러지지 않고 바로 이동, 피드·상세 숫자가 모두 옛값(0)이어도 댓글이 도착하면 폼이 navbar 바로 아래로 옴, 피드 숫자만 옛값이면 응답 전에 최신 숫자가 보이고 빈 안내 없이 폼까지 오며 늦으면 뼈대가 드러남, 링크 이름은 `댓글 N`이고 안에 버튼이 없어 Tab이 한 번만 멈춤                                                                                                                                                                                                                                                             |
| `e2e/comment-icon-scroll.mobile.spec.ts`          | 위 흐름의 모바일 버전 — 댓글 제목이 navbar 바로 아래로 오고 하단 댓글 바는 접혀 있음, 피드·상세 숫자가 모두 옛값(0)이어도 같음, 피드 숫자만 옛값이면 응답 전에 최신 숫자가 보이고 빈 안내 없음                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `e2e/comment-copied-link.spec.ts`                 | 복사한 글 링크 넣기(2026-11-19) — 피드에서 글 카드의 공유 버튼으로 복사한 뒤 같은 탭에서 다른 글 상세로 가 댓글 입력칸을 누르면 `링크 넣기 · <제목>` 버튼이 보이고, 누르면 그 글 주소와 공백이 들어가며 포커스가 입력칸에 남음(위젯 → 스토어 → 기능의 연결과 실제 브라우저의 blur·click 순서, `docs/COMMENT.md` §5 "복사한 글 링크 넣기"). 헤드리스 Chromium은 클립보드 쓰기 권한이 필요해 스펙이 `clipboard-write`를 준다                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `e2e/comment-sheet-height.mobile.spec.ts`         | 모바일 댓글 시트 높이 — 상한을 넘긴 긴 댓글에도 시트가 화면 안에 있고 글자 수·안내·등록 버튼이 보임, 미리보기를 펼쳐도 화면 안에서 안쪽이 스크롤됨(입력칸이 내용만큼 커지던 때는 한글 2,000자에 시트가 화면보다 커져 위가 잘렸다, `docs/COMMENT.md` §5 "시트 높이")                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `e2e/comment-action-row.mobile.spec.ts`           | 좁은 폰(320·360·375px)에서 내 댓글이 있어도 글 상세가 가로로 넘치지 않음, 수정·삭제가 내 댓글의 이름 줄 ⋮ 메뉴에만 있고 이름 줄 높이가 남의 댓글과 같음, 남의 댓글의 ⋮에는 신고하기만 있음(`docs/COMMENT.md` §5 "내 댓글 메뉴"·"남의 댓글 메뉴"). 폰 에뮬레이션은 내용이 넓으면 `innerWidth`도 늘어나 화면 폭과 `scrollWidth`를 비교한다                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `e2e/whats-new.mobile.spec.ts`                    | 비회원 상단 바(검색·로그인·⋮)가 320·360px 폰에서 가로로 넘치지 않음, 회원이 메뉴의 "새로운 기능"을 열고 나면 메뉴의 점이 사라짐                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `e2e/post-detail-comment-prefetch.spec.ts`        | 상세 댓글 요청 시점 — 상세에 들어가면 게시글 응답을 기다리지 않고 댓글을 요청하고 한 번만 요청. 카드의 댓글 아이콘에 마우스를 올리면 누르기 전에 게시글과 댓글을 미리 받음. 제목이나 카드 빈 곳(설명)에 올리면 게시글을 바로 받고 잠시(100ms) 머물면 댓글도 받으며, 지나가기만 하면 댓글은 받지 않음. 댓글이 0개인 글은 hover에 댓글을 요청하지 않고, 누르면 댓글 응답을 기다리지 않고 상세를 그린 뒤 한 번 다시 받음                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `e2e/post-detail-comment-prefetch.mobile.spec.ts` | 댓글이 0개인 글을 탭해도 댓글 응답을 기다리지 않고 상세를 그린 뒤 한 번 다시 받음(탭할 때 오는 mouseenter로 빈 목록이 심김)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `e2e/post-detail-chunk-preload.spec.ts`           | 상세 페이지 청크 미리 받기(2026-11-04) — 터치 기기는 피드 첫 썸네일이 그려지기 전에는 받지 않다가 그려지면 누르기 전에 상세 페이지 코드를 받음(썸네일이 없으면 잠시 뒤). 마우스 기기와 데이터 절약 모드(Save-Data)는 받지 않음                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `e2e/post-list-category-prefetch.spec.ts`         | 피드 카테고리 칩 요청 시점 — 피드에 들어오면 게시글 응답을 기다리지 않고 카테고리를 한 번만 요청, 칩이 카드와 함께 그려져 범위 필터 행이 밀리지 않음, 카테고리 요청이 429면 미리 받기와 화면이 함께 실패해도 안내 토스트는 하나                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `e2e/post-route-prefetch.spec.ts`                 | 페이지 청크보다 먼저 시작하는 게시글 요청 — 피드 청크가 오기 전에 목록을, 상세 청크가 오기 전에 게시글과 댓글을 요청하고, 청크가 온 뒤에도 각각 한 번만 요청                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `e2e/post-view-record.spec.ts`                    | 조회 기록 — 카드 hover·글 수정 화면은 상세를 받아도 기록하지 않고, 카드를 눌러 들어가거나 URL로 바로 들어가 상세 화면이 뜨면 기록하며 숫자를 기록 응답의 조회수로 바꿈(서버가 세지 않았으면 받은 값 그대로, 1을 더하지 않음). 기록이 실패해도 토스트 없이 받은 값 그대로 화면 유지                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `e2e/reduced-motion.spec.ts`                      | `prefers-reduced-motion` 켬/끔 각각에서 다이얼로그 등장 확대(`zoom-in-95`), 게시글 카드 hover 들림의 트랜지션 대상, 맨 위로 버튼 등장 트랜지션, 스피너 한 바퀴 시간을 확인                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `e2e/scroll-to-top-detail.spec.ts`                | 데스크톱 글 상세에서 300px 넘게 내리면 우하단 맨 위로 버튼이 나타나고, 누르면 scrollY 0으로 돌아가는지(상세의 우하단 플로팅은 이 버튼 하나, `docs/COMMENT.md` "맨 위로 버튼")                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `e2e/scroll-to-top-detail.mobile.spec.ts`         | 모바일 글 상세에서는 300px 넘게 내려도 맨 위로 버튼이 없는지(하단 댓글 바가 있어 두지 않음, jsdom은 `max-md:hidden`을 적용하지 못해 브라우저 전용)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `e2e/bookmark-folder-name.spec.ts`                | 북마크 폴더 이름 — 두 줄까지의 긴 이름은 사이드바와 폴더 제목에서 줄바꿈으로 다 보이고, 3줄이 되는 이름은 사이드바에서 2줄로 잘리고 폴더 제목에서는 다 보임, 평소에는 입력칸 설명이 없고 길이 상한을 넘기면 입력 아래에 이유를 보여 주며 생성·저장을 막음(사이드바 새 폴더·이름 바꾸기, 폴더 화면 제목). 만드는 응답이 끊긴 뒤 다시 보낸 요청이 이름 중복이면 첫 요청이 만든 폴더로 받아들임                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `e2e/bookmark-folder-name.mobile.spec.ts`         | 위 줄바꿈 표시의 모바일 버전 — 360px 폰의 폴더 카드와 폴더 제목에서 두 줄까지의 긴 이름은 잘리지 않고, 3줄이 되는 이름은 카드에서 2줄로 잘림. 이름 줄 수와 상관없이 카드 높이가 같음                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `e2e/outcome-unknown.mobile.spec.ts`              | 응답을 못 받은 쓰기 요청의 터치 기기 경로(`docs/FE-ARCHITECTURE.md` §28) — 글 수정은 1회 다시 보내 실패 안내 없이 목록 복귀, 글 등록은 같은 키로 1회 다시 보내 피드 복귀, 댓글 시트의 등록은 같은 키로 1회 다시 보내 댓글이 하나만 남음, 폴더 카드로 만든 폴더는 다시 보낸 요청이 이름 중복이면 첫 요청이 만든 폴더로 받아들임, 프로필은 두 번 다 응답이 없으면 확인 못함 안내 + 계정 재조회 + 입력값 유지 + 저장 버튼이 다시 눌림, 재설정 메일은 1번 더 보내고 그래도 없으면 메일함 확인 안내                                                                                                                                                                                                                                                                                                                                                        |
| `e2e/bookmark-folder-title-rename.spec.ts`        | 폴더 화면 제목 옆 연필로 이름 바꾸기(데스크톱) — 지금 이름이 든 입력이 열리고 Enter로 저장하면 제목과 사이드바가 함께 바뀜, 입력은 제목과 같은 글자 크기, Escape는 저장 없이 원래 제목으로, 상한을 넘기면 입력 아래 이유를 보여 주고 닫지 않음, 전체·미분류 제목에는 연필 없음                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `e2e/bookmark-folder-title-rename.mobile.spec.ts` | 위 흐름의 모바일 버전 — 연필로 연 입력에 제목에서 두 줄로 보이는 긴 이름이 잘리지 않고 다 보이고, Enter로 저장하면 제목이 바뀜                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `e2e/bookmark-rename-buttons.spec.ts`             | 북마크 폴더 이름 바꾸기 취소·저장 버튼(데스크톱) — 사이드바·제목 취소는 원래 이름으로 돌아가고 PATCH 0건(취소의 포커스 이동 막기가 blur 저장을 막는지), 저장은 PATCH 1건, 빈 이름·상한 초과에서 저장이 꺼짐                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `e2e/bookmark-rename-buttons.mobile.spec.ts`      | 위 버튼의 모바일 버전(`tap()`) — 폰 폴더 이름 창·폴더 화면 제목의 취소는 PATCH 0건, 저장은 1건, 제목을 바꾸는 동안 ←·정렬(↕)이 숨음                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `e2e/bookmark-folder-name-sheet.mobile.spec.ts`   | 폰 폴더 이름 창 — ⋮에서 이름 수정을 고르면 커서가 입력칸에 있고 메뉴가 닫혀도 빠지지 않음, 17자가 잘리지 않고 이유가 한 줄로 나옴, 화면 키보드(높이 흉내) 위에 생성 버튼까지 보임, 바깥을 누르면 PATCH 0건으로 닫힘, 연 채 새로고침하면 빈 창이 뜨지 않음                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `e2e/bookmark-folder-name-search.mobile.spec.ts`  | 폰 폴더 목록의 폴더 이름 검색 — 폴더에 들어갔다 ←로 돌아오면 검색어가 남고 글 상세를 다녀오면 지워짐, 폴더 목록이 늦게 와 검색칸이 나타나도 아래 줄이 밀리지 않음, 검색하다 만들면 검색이 풀리고 새 카드가 하단 탭에 가리지 않음, 360px에서 안내 글자가 잘리지 않음(`docs/BOOKMARK.md` §5 "폴더 이름 검색")                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `e2e/bookmark-sort-icon.mobile.spec.ts`           | 모바일 폴더 화면 정렬 아이콘(↕) — 기본 정렬이면 점이 없고, 제목순을 고르면 URL·버튼 이름(`aria-label`)이 바뀌고 점이 생김, 열린 목록에서 지금 정렬에 체크(`docs/BOOKMARK.md` §5 "모바일 정렬 아이콘")                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `e2e/bookmark-search-clear.spec.ts`               | 북마크 내 검색 — CPU 6배 감속에서 검색어를 다 지우고 바로 친 글자가 URL 반영 뒤에도 입력창에 남고 `q`는 빠짐(`docs/BOOKMARK.md` §10 "검색어를 다 지우고 바로 친 글자가 사라지던 문제")                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `e2e/navbar-search-clear.spec.ts`                 | 헤더 검색 X — 목록 응답을 1.5초 늦춘 채 X를 누르고 친 글자가 응답이 온 뒤에도 입력창에 남고 `q`는 빠짐(`docs/SEARCH.md` §10 "X 버튼을 누른 뒤 친 글자가 사라짐"). 북마크 X의 같은 경우는 위 `bookmark-search-clear.spec.ts`에 있다                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `e2e/navbar-search-clear.mobile.spec.ts`          | 모바일 검색 화면 X — 검색 화면이 열린 채 입력만 비고 `q`는 그대로, 닫은 뒤에도 그대로(`docs/SEARCH.md` §10 "모바일 검색 화면에서 X를 누르면 화면이 닫힘")                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `e2e/font-size-breakpoint.spec.ts`                | 브라우저 기본 글꼴 20px·폭 800px(CSS는 모바일 배치)에서 모바일 검색이 본문을 잠그고 토스트 자리가 탭바 위로 잡히는지 — 경계를 px(768px)로 판정하던 때는 둘 다 데스크톱으로 봤다(`responsive-ux` skill "브레이크포인트", 글꼴을 CDP로 바꿔 Chromium 전용)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `e2e/search-shortcut.spec.ts`                     | 헤더 검색 단축키(2027-01-02) — Mac·Windows 사용자 에이전트로 댓글을 쓰다 누르면 쓰던 글이 남고, 알림 목록이 열려 있으면 닫히고, 로그인 창과 ⋮ 메뉴가 열려 있으면 무시되는지, 글자 키 `/`로는 안 열리는지(`docs/SEARCH.md` §5 "검색 단축키")                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `e2e/recent-search-tab.spec.ts`                   | 헤더 검색 최근 검색어(2027-01-02) — 목록에 스크롤이 생길 만큼 많을 때 검색창에서 Tab 한 번에 다음 버튼으로 가는지, 화살표로 마지막 검색어까지 내려가면 목록이 따라 스크롤되는지(`docs/SEARCH.md` §10 "검색창에서 Tab을 누르면 초점이 사라짐")                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `e2e/tablet-input.mobile.spec.ts`                 | 태블릿 세로 폭(Pixel 5 UA·터치 그대로, 폭만 md 이상)에서 데스크톱 검색창은 보이지만 검색 단축키 힌트는 숨고 Ctrl+K는 그대로 동작, 왼쪽 메뉴의 단축키 배지도 안 보임(`pointer-coarse:hidden`, `responsive-ux` skill "브레이크포인트")                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `e2e/touch-targets.mobile.spec.ts`                | 터치 기기 버튼 44px — 태블릿 세로 폭에서 댓글의 좋아요·답글과 내 댓글 ⋮, 글 등록 폼의 폴더 칸과 폴더 선택 창의 행, 북마크 사이드바 행·⋮·새 폴더 만들기·제목 연필·정렬, 새 폴더·이름 바꾸기 입력 옆 취소·저장이 44px 이상이고 폴더 ⋮가 hover 없이 보임. 폰 세로(393px) 북마크 페이지의 폴더 카드 ⋮와 폴더 이름 창의 취소·생성·저장, 폴더 화면 헤더의 ←·연필·↕와 제목 편집 ✕ ✓도 44px 이상(`docs/BOOKMARK.md` §5 "터치 기기 버튼 44px")                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `e2e/touch-targets.spec.ts`                       | 위 스펙의 짝 — 데스크톱 마우스에서는 댓글 행동 버튼·내 댓글 ⋮와 북마크 사이드바 행·⋮·제목 연필·정렬이 44px로 넓어지지 않음(`md:pointer-fine:min-h-0`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `e2e/pending-display.spec.ts`                     | 버튼 안의 처리 중 표시(2026-12-19) — 응답을 붙잡아 두고 버튼·입력칸의 투명도·마우스 모양·글자를 프레임마다 기록해, 막힌 지 0.5초 전에는 바뀐 프레임이 없고 그 뒤에 표시가 나오는지, 표시 전에 다시 눌러도 요청이 한 번인지 봄. 저장 창의 폴더 만들기·폴더 줄, 사이드바 만들기·이름 바꾸기, 폴더 제목, 글 수정, 자물쇠. 나머지 폼은 `src/app/PendingDisplay.test.tsx`(`docs/FE-ARCHITECTURE.md` §12-A)                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `e2e/double-press.spec.ts`                        | 두 번 눌러도 요청은 한 번(2026-12-23) — 쓰기 요청을 보내는 23곳과 댓글 단축키 2곳에서 마우스로 두 번 누르고 그 사이에 클릭을 하나 더 끼운 다음(단축키는 키보드로 두 번) 응답 전후로 요청 수를 센다. 누를 곳은 `src/test/submit-sites.ts`, 누르는 법은 `e2e/double-press.cases.ts`에 적고, 빠뜨린 곳은 `src/test/submit-sites.test.ts`가 찾는다(`docs/FE-ARCHITECTURE.md` §31)                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `e2e/pending-display-guest.spec.ts`               | 위와 같은 검사의 로그인 화면                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `e2e/pending-display.mobile.spec.ts`              | 위와 같은 검사의 폰 폴더 이름 창(새 폴더·이름 바꾸기)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `e2e/dev-server-file-access.spec.ts`              | dev 서버 파일 접근 — 화면 없이 응답 코드만 봄. `/.env.test`·`/.env.example` 요청이 403. `vite.config.ts`에 `server.fs.deny`를 적으면 Vite 기본 차단 목록(`.env`·`.env.*`·인증서·`.git`)이 통째로 사라지는 회귀를 잡음(2026-11-12)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `e2e/page-a11y.spec.ts`                           | 모든 화면의 접근성 자동 검사(컴퓨터, 2026-12-16) — 라우트 19개와 눌러야 나오는 상태(켠 필터, 펼친 AI 요약, 메뉴, 고른 "삭제", 마우스를 올린 빨간 글자, 확인창, 로그인 창, 폴더 고르기, 검색창, 답글·수정 칸, 검증 오류, 오류 화면 등)를 열고 밝은 테마와 어두운 테마로 한 번씩 axe를 돌린다. 예외 목록이 없어(펼친 메뉴와 종 아래 펼침 창만 그 안쪽을 잰다) 위반이 하나라도 있으면 실패. 화면 목록은 `e2e/page-a11y.cases.ts`, 자세한 것은 아래 ["화면 접근성 검사"](#화면-접근성-검사)                                                                                                                                                                                                                                                                                                                                                               |
| `e2e/page-a11y.mobile.spec.ts`                    | 위 검사의 폰 버전 — 같은 표를 쓰고, 왼쪽 메뉴처럼 폰에만 있는 상태를 더 본다                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `e2e/focus-indicator.spec.ts`                     | 키보드 초점 선이 언제 나오는지(2026-12-31) — 버튼은 누르면 없고 입력칸은 있음, 오류 입력칸은 빨강, 메뉴와 선택 상자는 키보드로 열면 고른 항목에 있고 눌러서 열고 닫으면 어디에도 없음, 창의 닫기 버튼은 키보드로 갔을 때만 있고 흐림이 풀림, 헤더 검색에서 화살표로 내려가면 입력칸의 선이 고른 칸으로 옮겨 감, 토스트와 그 안의 버튼에도 보임(두 테마). 화면마다 잘 보이고 안 잘리는지는 위 화면 접근성 검사가 본다                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `e2e/focus-indicator.mobile.spec.ts`              | 위 흐름의 폰 버전(선택 상자와 헤더 검색은 컴퓨터에서만)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `e2e/document-title.spec.ts`                      | 브라우저 탭 제목 — 피드 → 상세 → 북마크 → 뒤로 두 번에서 화면마다 제목이 맞는지(상세가 떠나면서 새 화면의 제목을 덮지 않는지, `docs/POST.md` "브라우저 탭 제목")                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |

### 아직 만들지 않은 흐름과 판정

위 표에 없는 앱 영역을 전수 조사해(2026-09-10) 만든 카탈로그다. **구현될 때마다 해당
행을 위 "대표 흐름" 표로 옮기는 것이 이 절의 유지 규약이다** — 옮기지 않으면 이 표가
조용히 낡아 다음 조사가 같은 일을 반복하게 된다. 티어 1(4개)·티어 2(5개)에 이어 티어
3(2026-09-14, 게시글 등록·상세 404·회원가입·세션 만료·북마크 폴더 drill-down 5개)까지
구현됐다. 아직 남은 후보는 아래 표에 둔다.

#### 후보 — 사전적 조건이 있어 이번엔 미구현

| #                        | 시나리오                                                                                                                                        | 채택하려면 필요한 조건                                                                                                                                                                                                                    |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 무한 스크롤(피드·북마크) | `usePostList.ts`/`useBookmarkPostList.ts`에서 가상 스크롤의 마지막 렌더 행이 끝에서 `PREFETCH_ROW_LOOKAHEAD`행 안으로 들어오면 다음 페이지 로드 | 가상 스크롤이 실제 레이아웃·스크롤 측정에 의존해 jsdom 유닛으로는 불가능하다. 원래 조건이던 "브라우저 환경 전용" 조항 신설은 2026-09-14에 이뤄졌다(아래 "무엇에 새 e2e 흐름을 추가하는가") — 조항상 걸림돌은 없고 구현 여부 판단만 남았다 |

#### 제외 판정 — 만들지 않기로 한 것과 이유

| 영역                                        | 판정                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 새 버전 감지 → 리로드                       | 불가능 + 불필요 — `vite --mode test`가 `import.meta.env.DEV === true`를 유지해 `if (import.meta.env.DEV) { return; }` 가드에 걸려 e2e에서 코드 자체가 안 돈다. 유닛 11개(2026-09-10 기준)로 이미 두껍게 덮여 있다                                                                                                                                                                                                                                                                              |
| FCM 푸시 알림을 실제로 누르기               | 불가능 — 알림은 OS가 띄워 Playwright가 누를 수 없다. 누른 뒤를 둘로 나눠 본다. 워커가 열린 화면에 메시지를 보내는 것은 유닛(`firebase-sw.test.ts`), 그 메시지를 받은 화면이 새 댓글로 가는 것은 `e2e/notification-open-comment.spec.ts`                                                                                                                                                                                                                                                        |
| 북마크 폴더 재정렬                          | 기능 제거됨 — FE API·BE 엔드포인트 모두 삭제(#155)                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 댓글 수정                                   | 유닛 9개(훅 6 + 캐시 3, 2026-09-10 기준)로 두껍다. 무효화하는 캐시는 그 글의 댓글 목록과 "내 댓글" 목록 둘이다(`comment.keys.ts`의 `handleCommentUpdateSuccess`)                                                                                                                                                                                                                                                                                                                               |
| 댓글 좋아요                                 | `onSuccess` 자체가 없어 invalidate 0건 → 정의상 cross-page가 존재하지 않는다. 유닛이 정확하고 쌈                                                                                                                                                                                                                                                                                                                                                                                               |
| 댓글 답글                                   | 신규 cross-page 어서션이 `comment.spec.ts`와 중복. 안 덮인 부분(들여쓰기, `depth<1`)은 전부 한 컴포넌트 트리 안 → 컴포넌트 테스트가 적합                                                                                                                                                                                                                                                                                                                                                       |
| 북마크 되돌리기(Undo) 토스트                | 유닛 12개(`PostCardBookmarkFolderDialog.test.tsx`, 2026-09-30 기준)가 이미 "마지막 폴더 탭 → 되돌리기 제공", "미분류 재탭 → 완전 삭제 + 되돌리기"를 요청 수준까지 단언한다. 남은 cross-page(복원 후 목록 반영)는 `bookmark.spec.ts`가 이미 검증한 무효화 경로와 동일해 신규 어서션이 없다                                                                                                                                                                                                      |
| 북마크 정렬값마다의 조회                    | URL 쿼리→API 쿼리 변환이 `BookmarkPage.tsx`의 한 화면 안에서 종결된다. `post-list-filters.spec.ts`가 이미 확립한 "URL→쿼리스트링" 관용구의 반복일 뿐이다. 모바일 정렬 아이콘과 검색어 지우기는 위 표의 `bookmark-sort-icon.mobile.spec.ts`·`bookmark-search-clear.spec.ts`가 본다                                                                                                                                                                                                              |
| 이미지 리사이즈·장수 상한·필터링            | 유닛 22개(`resizeImage.test.ts` 10 + `useImageAttachments.test.ts` 12, 2026-09-14 기준)가 이미 덮는다. 고르는 순간 올리는 흐름은 `e2e/image-upload-on-select.spec.ts`가 본다                                                                                                                                                                                                                                                                                                                   |
| `usePostCard` 링크 복사 / `navigator.share` | 한 컴포넌트 안에서 종결된다. 복사한 링크를 다른 글의 댓글 입력칸이 제안하는 연결은 `e2e/comment-copied-link.spec.ts`가 본다                                                                                                                                                                                                                                                                                                                                                                    |
| 최근 검색어 저장/삭제                       | `useRecentSearches.ts`가 localStorage 순수 로직이고, `MobileNavbarSearch.test.tsx` 4개(2026-09-14 기준)가 이미 패널 상호작용을 덮는다                                                                                                                                                                                                                                                                                                                                                          |
| 다크모드 / 사이드바 Cmd+B                   | 전역 상태·CSS 클래스 토글이다. 이미지 뷰어 뒤로가기는 2026-11-10부터 행렬(`e2e/back-closable-overlay.cases.ts`)이 실제 뒤로가기로 검사해 이 표에서 뺐다                                                                                                                                                                                                                                                                                                                                        |
| 404/403/500 에러 라우트                     | 정적 라우트 3개. 렌더 외에 로직이 없다                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `AppErrorFallback` 청크 로드 실패           | `error.util.test.ts` 9개(2026-09-14 기준)가 판별 로직을 덮는다. e2e로 만들려면 Vite dev 모듈 요청을 끊어야 하는데 프로덕션 청크와 dev 모듈의 에러 메시지가 같다는 보장이 없어 투자 대비 확신이 낮다                                                                                                                                                                                                                                                                                            |
| 게시글 등록 — in-flight 재조회 취소         | 전제 소멸 — 원래 후보는 `useCreatePostMutation.onSuccess`의 `cancelQueries`가 등록 완료 전 시작된 피드 재조회를 취소해 direct patch를 지키는지였다(2026-09-14 e2e·유닛 재현 시도 모두 실패). #308(2026-10-03)부터 `useCreatePost`가 `mutateAsync`를 기다렸다 이동하고, `mutateAsync`는 `onSuccess`가 끝난 뒤에야 resolve된다(`@tanstack/query-core`의 `Mutation.execute`). 등록 화면(`/post/submit`)에는 피드 목록이 마운트돼 있지 않아 "등록 완료 전에 시작된 피드 재조회"가 생길 경로가 없다 |

### 화면 접근성 검사

`e2e/page-a11y.cases.ts`가 앱의 모든 화면을 [axe](https://github.com/dequelabs/axe-core)로 검사한다. axe는 흐린 글자, 이름 없는
버튼, 빠진 큰 제목처럼 기계가 알 수 있는 문제를 찾는 도구다. 부품은 Storybook이 스토리마다 검사하지만(`docs/DESIGN-SYSTEM.md`
§10), 부품을 화면에 놓았을 때 생기는 문제(제목 단계, 영역 이름, 겹친 바탕색)는 화면에서만 보인다. 방법은
[Playwright 문서](https://playwright.dev/docs/accessibility-testing)를 따랐다.

```mermaid
flowchart LR
  A["AppRoutes.tsx<br/>라우트 목록"] --> B["page-coverage.test.ts<br/>검사 표·탭 제목과 대조"]
  C["src/test/page-a11y-routes.ts<br/>검사할 경로"] --> B
  C --> D["e2e/page-a11y.cases.ts<br/>화면을 여는 법 + 눌러야 나오는 상태"]
  D --> E["컴퓨터"] & F["폰"]
  E & F --> G["밝은 테마로 axe"] --> H["어두운 테마로 axe"]
  H --> K["두 테마로 초점 표시"] --> I["위반 0이어야 통과"]
```

- **새 화면을 더할 때**: 경로를 `src/test/page-a11y-routes.ts`에, 여는 법을 `PAGE_CASES`에 적는다. 경로를 빠뜨리면
  `page-coverage.test.ts`가, 여는 법을 빠뜨리면 타입 검사가 실패한다.
- **창이나 메뉴를 더할 때**: `STATE_CASES`에 한 줄 더한다. 이쪽은 빠뜨려도 실패하지 않으므로 직접 챙긴다. 마우스를 올리거나 고를 때
  바탕이나 글자색이 바뀌면 그 상태도 더한다(2026-12-17, 빨간 글자 다섯 자리가 이 상태에서만 흐렸다).
- **글자는 두 자 이상으로 둔다**: axe는 글자가 하나뿐이면 대비를 판정하지 않는다. 좋아요 수를 두 자리로 둔 이유다.
- **규칙을 끄거나 위반을 예외로 적어 두지 않는다**: axe가 기본으로 켜 두는 규칙(국제 기준과 권장 규칙)을 모두 쓰고, 걸리면 화면을 고친다.
- **펼친 메뉴와 종 아래 펼침 창은 그 안쪽만 잰다**(`scope`, 재는 범위를 좁힌 곳은 이 둘뿐): 둘 다 `body` 바로 아래에 그려져 전체를 재면 "영역 밖 내용"으로 잡힌다. 뒤의
  화면은 그것을 열지 않은 사례가 전체를 잰다.
- **키보드 초점 표시도 함께 본다**(2026-12-31): axe는 초점 표시를 검사하지 않는다. 같은 화면에서 키보드로 갈 수 있는 요소에 하나씩 초점을 주고
  2px 실선인지, 바로 옆 색과의 대비가 3:1 이상인지, 상자에 잘리지 않는지 확인한다(`e2e/focus-indicator.cases.ts`의
  `findFocusIndicatorProblems`). 잘림으로 걸리면 자르는 상자에 `**:-outline-offset-2`를 준다(`docs/DESIGN-SYSTEM.md` §5 "키보드 초점 표시").
- **못 찾는 것**: axe는 스스로 [평균 57%를 자동으로 찾는다](https://github.com/dequelabs/axe-core)고 한다. 통과가 문제없음을
  뜻하지는 않는다.
- **실패를 읽는 법**: 테스트 이름이 화면, 실패한 단언이 테마다. 출력에 규칙 이름과 걸린 요소, 이유가 나온다. 규칙의 설명은
  [axe 규칙 목록](https://github.com/dequelabs/axe-core/blob/develop/doc/rule-descriptions.md)에서 그 이름으로 찾는다.

### 무엇에 새 e2e 흐름을 추가하는가

이 레포는 유닛 테스트에도 커버리지 목표를 두지 않는다([위 "무엇에 테스트를 쓰는가"](#무엇에-테스트를-쓰는가-테스트-범위-기준)
참고) — e2e는 유닛보다 작성·유지 비용이 훨씬 크므로 같은 선별 원칙을 더 엄격하게
적용한다:

- **사후적** — 여러 화면/레이어를 가로지르는 흐름에서 실제 회귀가 발생했을 때, 그 흐름을
  재현하는 e2e를 추가한다.
- **사전적** — 유닛/컴포넌트 테스트로는 검증 불가능한 영역만: 라우팅 가드, 인증 상태에
  따른 리다이렉트/모달 분기, 여러 페이지를 가로지르는 mutation→invalidate→refetch 체인,
  **브라우저 환경 전용**(jsdom이 구현하지 않는 API — `IntersectionObserver`, 실제
  스크롤·터치 — 이거나, 뷰포트/UA 분기로만 도달 가능한 코드 경로. 2026-09-14 티어 3에서
  `bookmark.mobile.spec.ts`를 추가하며 신설 — `useIsMobile`의 `MobileBookmarkFolderList`
  drill-down은 앞의 세 항목 어디에도 해당하지 않지만 jsdom에서 뷰포트 자체를 흉내
  낼 수 없어 유닛으로 원천 불가능했다).
- **예외: 화면 접근성 검사** — 위 기준으로 고르지 않고 모든 화면을 본다. 화면 하나에 드는 시간이 짧고, 빠진 화면이 있으면
  그 화면의 문제가 조용히 남기 때문이다.
- 이미 유닛으로 잘 덮인 로직을 브라우저에서 한 번 더 확인하는 용도로는 추가하지
  않는다 — 이중 비용만 늘어난다.

### CI 연동

PR마다 `ci.yml`의 job 세 종류가 `check` job과 병렬로 돈다(2026-12-20, 그 전에는 `e2e` job 하나가 차례로 했다).

```mermaid
flowchart LR
  S1["e2e-shard (1)"] --> G["e2e<br/>필수 체크"]
  S2["e2e-shard (2)"] --> G
  S3["e2e-shard (3)"] --> G
  X["e2e-extra<br/>Storybook 검사 ·<br/>바뀐 스펙 반복"] --> G
```

- **`e2e-shard`**: 테스트 전체를 실행 서버 세 대에 나눠 돌린다(Chromium 설치 → `vite --mode test` 자동
  기동(`playwright.config.ts`의 `webServer`) → `pnpm test:e2e --shard=<번호>/3`). 로컬에서 한 대 몫만 보려면 같은 명령을 쓴다.
- **`e2e-extra`**: Storybook 테스트와 아래 "바뀐 e2e 스펙 반복 실행"을 한다.
- **`e2e`**: 위 job이 모두 성공했을 때만 통과한다. main 규칙셋이 보는 이름은 이것 하나다.

대수를 바꾸려면 `e2e-shard`의 `matrix.shard` 목록만 고친다. 세 대로 정한 계산은
[`plans/2026-12-20-deploy-time-reduction.md`](plans/2026-12-20-deploy-time-reduction.md)에 있다.

실패하면 `playwright-report/`·`test-results/`(스크린샷·트레이스·영상)가 job마다 `playwright-report-<번호>`(또는
`playwright-report-extra`) 아티팩트로 업로드된다 — 다운로드해 `npx playwright show-report`로 그대로 열어보면 CI에서
무엇이 실패했는지 로컬에서 재현 없이 확인할 수 있다.

CI에서는 실패한 테스트를 두 번까지 다시 돌린다(`retries: 2`). 다만 **재시도로만 통과한 테스트(flaky)도
실패로 친다**(`failOnFlakyTests: !!process.env.CI`). 재시도는 트레이스·영상을 남기는 진단용이고, 통과로
넘기면 원인이 묻힌다. 2026-10-13에 재보니 최근 성공 run 40건 중 3건이 이렇게 숨어 있었다
(`docs/UNSAVED-CHANGES-GUARD.md` §10). CI에서 flaky로 실패하면 리포트의 "flaky" 표시와 첫 시도의
트레이스를 보고 원인을 고친다. 재시도 횟수를 늘리거나 skip으로 덮지 않는다.

PR에서는 `e2e-extra` job이 **PR이 직접 추가·수정한 스펙만 재시도 없이 10번씩 다시 돌린다**(`ci.yml`의 "바뀐 e2e 스펙
반복 실행" 단계, 2026-11-01). `failOnFlakyTests`는 한 번 돌 때 흔들린 것만 잡아서, 가끔만 실패하는 새 테스트는
그대로 통과해 main에 들어온다. #450이 넣은 `auth-tab-sync.spec.ts`의 두 테스트가 병합 뒤 CI 25회 중 3회 실패했다
(`docs/AUTH.md` §10 "로그아웃 안내 창이 ESC를 놓쳤다"). 비교 기준은 PR 병합 커밋의 첫 부모(`HEAD^1`)라 그 job의
checkout은 `fetch-depth: 2`다. Playwright의 `--only-changed`는 쓰지 않는다 — 바뀐 파일을 import하는 스펙까지
고르는데(설치본 `lib/common/index.js`의 `collectAffectedTestFiles`), 거의 모든 스펙이 `texts.ts`를 import해
문구 하나만 바뀌어도 전체를 10번 반복하게 된다. 그래서 앱 코드만 바뀌어 기존 테스트가 흔들리게 된 경우는 이 단계가
못 잡고, 병합 뒤 `failOnFlakyTests`가 드러낸다. 빈 줄만 바뀐 스펙은 테스트 내용이 그대로라 반복하지 않는다(2026-12-17,
#758이 스펙 78개에 빈 줄을 넣어 3,030번을 돌게 된 것을 보고 뺐다). 바뀐 스펙이 10개를 넘으면 `@critical` 테스트만 10번씩
먼저 돌리고, 나머지는 2번씩 돌린다(2026-12-21, #812가 스펙 73개를 고쳐 이 단계만 48분 54초 걸렸다. 놓칠 확률은
`docs/E2E-FLAKY.md` §7 "반복 횟수 바꾸기").

**`@critical` 태그**는 고장 나면 사용자가 핵심 기능(로그인·가입·글·댓글·북마크)을 못 쓰는 테스트에 붙인다. 위 반복 횟수를
정하는 데만 쓰고, 전체 e2e는 태그와 상관없이 모든 테스트를 돈다. 스펙 파일마다 그 기능이 되는 것을 보는 대표 테스트 하나에
`test('이름', { tag: '@critical' }, async ({ page }) => { … })`로 붙이고, 실패 안내나 배치를 보는 테스트에는 붙이지 않는다.
늘수록 반복이 다시 길어져 15개까지만 붙인다(지금 11개, 넘으면 `src/test/scripts/ci-workflow.test.ts`가 실패한다). 로컬에서
그것만 돌리려면 `pnpm test:e2e --grep @critical`이다.

흔들림을 로컬에서 재현할 때는 그 페이지의 CPU를 느리게 하고(`newCDPSession` →
`Emulation.setCPUThrottlingRate`) `--repeat-each=20 --retries=0`으로 반복한다. 재현용 감속 코드는 커밋하지 않는다.
흔들림이 얼마나 잦았는지, 지금까지의 원인과 고친 곳은 `docs/E2E-FLAKY.md`에 모아 둔다.

### 결과를 눈으로 확인하는 방법

**HTML 리포트** (`pnpm test:e2e:report`)는 `playwright-report/`를 서빙하는
로컬 정적 서버를 띄운다. 서빙 포트는 `playwright.config.ts`의 `reporter` 설정에
명시돼 있지 않아 Playwright 자체의 기본 동작을 그대로 따른다 — [Playwright 공식
문서](https://playwright.dev/docs/test-reporters#html-reporter)의 `html` reporter
옵션 표는 `port` 기본값을 _"`9323` or any available port when `9323` is not
available"_ 라고 명시한다(우리가 정한 값이 아니라 라이브러리 기본값이라 버전이
바뀌면 달라질 수 있다 — 실제 포트는 명령 실행 시 터미널 출력으로 확인한다).
**재실행 후에도 서버를 새로 켤 필요는 없다** — 같은 폴더를 계속 서빙 중이므로
`pnpm test:e2e`를 다시 돌려 리포트 파일이 갱신되면,
브라우저 탭에서 새로고침만 해도 최신 결과가 보인다(2026-09-10, 예전 실행 시점의
리포트를 보고 있어 스펙이 일부만 보인다고 헷갈렸던 사례 — 서버를 새로 켜는 게 아니라
새로고침이 빠져 있었다).

**브라우저 창으로 직접 보고 싶을 때**:

```bash
pnpm test:e2e --headed    # 실제 Chromium 창이 뜨고 클릭하는 걸 그대로 본다
pnpm test:e2e --ui        # Playwright UI 모드 — 스텝별 타임라인을 되감아가며 확인, 가장 자세히 보고 싶을 때 추천
```

**느린 속도로 녹화해서 IDE 탭에서 재생하고 싶을 때** — 기본 설정(`use.video:
'on-first-retry'`)은 통과하는 테스트엔 영상을 안 남긴다. 항상 녹화하고, 액션 사이
간격을 눈으로 따라갈 수 있게 하려면 `playwright.config.ts`를 **일시적으로**(영구
설정으로 두지 않는다 — 모든 실행이 느려진다) 아래처럼 바꿔 돌린 뒤 원복한다:

```ts
use: {
  // ...
  video: 'on',
  launchOptions: { slowMo: 1000 }, // 액션 사이 1초 대기
},
```

결과 영상은 `test-results/<테스트명>/video.webm`에 생긴다. `open -a "Cursor" <경로>`
(또는 `cursor <경로>`)로 열면 별도 창이 아니라 **IDE 탭에서 재생**된다 —
`browser-verification` skill이 세션 검증 영상에 쓰는 것과 같은 이유(창이 따로 뜨면
정신없다는 피드백)다. 재생이 안 되면(빈 화면·재생 버튼 없음) 그 skill의 "알려진
제약"과 같은 원인(Playwright는 VP8 코덱 webm 전용)이니 같은 방식(ffmpeg 변환 또는
스크린샷 대체)으로 대응한다.

---

## 자주 발생하는 문제

### 1. Vitest 환경에서 API_BASE_URL이 항상 `/api`로 고정된다

**원인**: Vitest는 `NODE_ENV`를 기본값 `'test'`로 설정하고, 이는 `'production'`이
아니므로 `import.meta.env.DEV`가 **`true`**로 평가된다([`api.ts:4-6`](../src/shared/config/api.ts)).
`API_BASE_URL`은 `DEV`가 true면 무조건 `/api`이므로, `.env.test`의
`VITE_API_BASE_URL`을 무엇으로 설정해도 읽히지 않는다(2026-09-21 정정 — 예전 버전
문서는 이 값이 실제로 쓰인다고 잘못 서술하고 있었다).

**해결**: Vitest를 위해 `.env.test`를 손댈 필요는 없다(이 파일은 e2e의 `vite --mode test`
전용이다 — 위 "API URL 처리 방식" 참고). MSW 핸들러를 새로 추가할 때는 실제 요청이
`/api`로 시작한다는 것을 기준으로 경로를 등록한다 — 직접 `/api/...`를 하드코딩하지
말고, 기본 핸들러는 `API_BASE_URL`을 한 번 붙여 둔 스펙 타입 `http`(`src/mocks/http.ts`)를,
테스트 인라인의 오류 응답처럼 msw `http`를 직접 쓸 때는 `API_BASE_URL`을 붙이는 로컬 `url()`
헬퍼를 쓴다("MSW 핸들러 추가 및 오버라이드" 절 참고). 그래야 나중에 `API_BASE_URL` 값이
바뀌어도 핸들러가 따라간다.

---

### 2. `screen.getByText()`가 요소를 찾지 못함

**원인**: 비동기 데이터 로딩 중에 쿼리 실행

**해결**: `waitFor` 또는 `findBy*` 사용

```typescript
// ❌ 동기 쿼리 → 데이터 로딩 전에 실행됨
expect(screen.getByText('포스트 제목')).toBeInTheDocument();

// ✅ 비동기 대기 → 렌더될 때까지 기다림
await waitFor(() => {
  expect(screen.getByText('포스트 제목')).toBeInTheDocument();
});

// ✅ 또는 findBy (내부적으로 waitFor 사용)
expect(await screen.findByText('포스트 제목')).toBeInTheDocument();
```

---

### 3. 테스트 간 캐시 오염

**원인**: React Query 캐시가 테스트 간에 공유됨

**해결**: `renderWithProviders`는 자동으로 각 테스트마다 새 `QueryClient`를 생성합니다. `renderHook`을 쓸 때도 반드시 `createTestQueryClient()`를 사용하세요.

```typescript
// ✅ 올바른 사용법
function createWrapper() {
  const queryClient = createTestQueryClient(); // 매번 새로 생성
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>{children}</MemoryRouter>
      </QueryClientProvider>
    );
  };
}
```

---

### 4. MSW 핸들러가 실행되지 않음

**원인**: 핸들러 URL과 실제 요청 URL이 다름

**디버깅**: `server.listen({ onUnhandledRequest: 'warn' })` 설정으로 콘솔 경고 확인

```typescript
// 실제 요청 URL 확인 방법
server.use(
  http.all('*', ({ request }) => {
    console.log('요청:', request.method, request.url);
    return passthrough(); // 원래 핸들러로 넘김
  })
);
```

**실제 사례 (2026-09-20 발견 → 2026-09-21 수정)**: `post.handlers.ts`·`comment.handlers.ts`·
`bookmark-folder.handlers.ts`는 `API_ENDPOINTS.post.base`(`/post`) 등을 그대로 `http.get(...)`에
넘겨 등록했다. 반면 실제 요청은 `API_BASE_URL`("API URL 처리 방식" 절 참고 — Vitest에서는
`/api`) 접두사가 붙는다 — `client.ts`의 `request()`에서 `${this.baseURL}${endpoint}` 계산 결과가
`/api/post`가 되고, jsdom 기본 origin(`http://localhost:3000`)과 합쳐져 실제 요청 URL은
`http://localhost:3000/api/post`다. 세 파일이 등록한 URL은 `http://localhost:3000/post` —
정확히 `/api` 한 구간이 빠져 매칭되지 않았다. `auth`·`account`·`upload` 핸들러는 이미
로컬 `url()` 헬퍼로 `API_BASE_URL`을 붙이고 있었고, 이번에 나머지 세 파일도 같은
헬퍼를 추가해 통일했다. 2026-10-30부터는 핸들러별 `url()` 헬퍼 대신 스펙 타입 `http`
(`src/mocks/http.ts`)가 `baseUrl`로 한 번만 붙인다 — 이 부류의 실수가 파일마다 다시 생길 자리가 없다.

이 버그가 오래 안 잡힌 이유: 그 경로를 타는 테스트 대부분이 자체 `server.use()`
오버라이드로 기본 핸들러를 우회하고 있어 영향이 없었고, 유일하게 영향받은
`useUpdatePost.test.tsx`는 실패한 요청(`onUnhandledRequest: 'warn'` 경고 +
`ECONNREFUSED`)의 응답을 기다리지 않고 끝나 조용히 통과했다. 핸들러를 고치자 그
요청이 실제로 응답하게 되면서 새로운 문제가 드러났다 — 아래 12번 항목 참고.

**정정: 당시 "별개로 발견한 로직 버그"로 적었던 것은 버그가 아니다**(2026-10-27 확인). 2026-09-21에
`bookmark-folder.handlers.ts`의 DELETE 핸들러 2곳(`postFolder`, `postFolders`)이 응답의 `isBookmarked`를
항상 `true`로 돌려주는 것을 삭제 동작과 어긋난다고 봤지만, 두 API 모두 폴더 소속만 지우고 북마크 자체는
남긴다(BE `InteractionService`의 `removeBookmarkFolder`·`clearBookmarkFolders`, FE `bookmark-folder.api.ts`의
JSDoc). 지금 `postFolder` 핸들러는 `removeBookmarkIfEmpty=true`일 때만 `isBookmarked: false`를
돌려주고(#364), `postFolders` 핸들러의 `true`는 BE와 같은 응답이다 — `false`로 바꾸지 않는다.

---

### 5. 픽스처의 `author.image` 등에서 `null`/`undefined` 어느 쪽을 써야 할지 헷갈림

**배경**: `Post`·`Account` 등 응답 타입은 더 이상 이 레포의 Zod 스키마가 아니라 BE
스펙에서 생성된 dto 타입이다([`post.dto.ts`](../src/entities/post/model/post.dto.ts)·
[`account.dto.ts`](../src/entities/account/model/account.dto.ts)). `Post['author']`의
타입인 `UserSummary.image`는 `image?: string | null`로 `null`과 `undefined`를 **둘 다**
허용한다 — 예전에 이 필드가 Zod `z.string().optional()`(undefined만 허용)이던 시절엔
픽스처에 `image: null`을 넣으면 타입 에러가 났지만, dto 타입으로 바뀐 지금은 타입
에러가 나지 않는다.

**현재 컨벤션**: 타입상으로는 둘 다 유효하다. 기존 픽스처 중
[`account.fixtures.ts`](../src/mocks/fixtures/account.fixtures.ts)·
[`post.fixtures.ts`](../src/mocks/fixtures/post.fixtures.ts)는 `image: undefined`를,
[`comment.fixtures.ts`](../src/mocks/fixtures/comment.fixtures.ts)의 작성자는 `image: null`을 쓴다 — 하나로
통일돼 있지 않다. 새 픽스처는 타입 에러를 피하기 위해서가 아니라 같은 도메인의 기존 픽스처와
맞추는 쪽을 따른다(게시글·계정 쪽이면 `undefined`).

```typescript
// account·post 픽스처
author: { id: '...', nickname: '...', image: undefined }

// comment 픽스처(comment.fixtures.ts) — 타입상 둘 다 유효하다
author: { id: '...', nickname: '...', image: null }
```

---

### 6. `useNavigate`를 사용하는 훅 테스트 오류

**원인**: `react-router-dom`의 `useNavigate`는 Router 컨텍스트가 필요

**해결**: `MemoryRouter` 래핑 + `useNavigate` 모킹

```typescript
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return { ...actual, useNavigate: () => mockNavigate };
});
```

---

### 7. `isAuthResolved`가 테스트 사이에 샌다

**원인**: `src/test/setup.ts`의 `afterEach`는 `useAuthStore.getState().clearAuth()`만
호출하는데, `auth.store.ts`의 `clearAuth()`는 `isAuthResolved`를 건드리지 않는다. 앞선 테스트가 `setAuthResolved(true)`로
만들어 놓으면 그 값이 다음 테스트로 그대로 넘어온다.

**해결**: `isAuthResolved`를 다루는 테스트는 명시적으로 `setAuthResolved(false)`로
되돌린다 — `ProtectedRoute.test.tsx`는 `beforeEach`/`afterEach` 양쪽에서,
`useAppInitialization.test.tsx`는 `afterEach`에서. `--sequence.shuffle`로 순서를 무작위 실행해
누수 여부를 확인할 수 있다.

---

### 8. 지연 게이트가 걸린 로딩 UI는 렌더 직후엔 안 보인다

**대상**: `useDelayedLoading`을 내부에 쓰는 모든 로딩 표시 — `CenteredSpinner`,
`DelayedFallback`(및 그걸로 감싼 스켈레톤·스피너), 훅을 직접 쓰는 버튼의 처리 중 표시(예: `LoginForm.tsx`). 로딩 UX 규약은
`docs/FE-ARCHITECTURE.md` §12-A 참고.

**원인**: `useDelayedLoading(true, delay)`은 `delay=0`이어도 내부적으로
`setTimeout(fn, 0)` 매크로태스크를 거쳐야 `true`가 된다. `render()` 직후
동기 `getByRole('status')`나 `getByTestId(...)`는 아직 아무것도 못 찾는다.

**해결 — 실제 타이머로 충분할 때**:
`await waitFor(() => expect(screen.getByRole('status')).toBeInTheDocument())`로 기다린다.

**해결 — 지연 값 자체(경계값, 취소 등)를 검증해야 할 때**: fake timers를 쓴다.
`waitFor`와 fake timers를 같은 테스트에서 섞지 않는다 — 시간 진행은 반드시
`act(() => vi.advanceTimersByTime(n))`으로 감싼다.

```ts
beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers(); // 빼먹으면 뒤 테스트 스위트가 전부 멈춘다
});

it('delay가 지나면 true로 바뀐다', () => {
  const { result } = renderHook(() => useDelayedLoading(true, 300));
  act(() => {
    vi.advanceTimersByTime(300);
  });
  expect(result.current).toBe(true);
});
```

`useClickGuard`·`useOpenClickGuard`처럼 `Date.now()`로 경과 시간을 계산하는 훅은 `vi.useFakeTimers()`가
`Date`도 함께 fake하는지 확인한다(`{ toFake: ['Date', ...] }`로 명시하면 안전). 안 그러면
경과 시간 계산이 실시간을 읽어 케이스가 조용히 무의미해진다. 참고:
`useDelayedLoading.test.ts`, `useMinimumLoading.test.ts`, `DelayedFallback.test.tsx`, `useClickGuard.test.ts`.

⚠️ MSW를 함께 쓰는 테스트(`ProtectedRoute.test.tsx` 등)에서는 네트워크가 관여하는
케이스에 fake timers를 `beforeEach` 전역으로 켜지 않는다 — refresh 요청처럼 fetch가
끼는 흐름에서 요청이 영원히 pending될 수 있다. 해당 `it` 안에서만 켠다.

---

### 9. `act`를 `vitest`에서 import하면 조용히 깨진다

**원인**: `act`는 `@testing-library/react`가 내보내는 함수이고, `vitest`에는 `act` export가 없다.
Vitest는 테스트를 실행할 때 타입을 검사하지 않으므로 `pnpm test`·`pnpm test:watch`만 돌리면 import가
`undefined`로 잡혀 호출 시점에 `TypeError: ... is not a function`으로 터진다. 테스트 파일도
`tsconfig.app.json`의 `include`(`src`)에 들어 있어 `pnpm type-check`(pre-commit·CI)에서는
`TS2305: Module '"vitest"' has no exported member 'act'`로 잡힌다(2026-10-27, 설치된 TypeScript 5.7.3·vitest
4.0.17로 확인) — 타입 검사 전에 테스트만 돌리는 동안 헷갈리는 함정이다.

**해결**: 훅이 `navigate()`처럼 렌더 트리 바깥에서 상태를 바꾸는 호출을 감쌀 때는
`import { act } from '@testing-library/react'`를 쓴다.

---

### 10. `v7_startTransition` 정지 구간을 결정적으로 재현하려면 수동 게이트가 필요하다

**대상**: `RouterProvider.tsx`처럼 `future={{ v7_startTransition: true }}`가 켜진 라우터
아래에서, URL 변경이 Suspense 쿼리를 다시 fetch시켜 커밋이 API 응답까지 미뤄지는(=
"정지 구간") 상황을 검증하는 테스트.

**원인**: `renderWithProviders`의 기본 `MemoryRouter`에는 `future`가 없어 이 정지 구간
자체가 안 생긴다 — `setSearchParams`가 즉시 커밋되므로, mutation 유무에 따른 차이가
드러나지 않는다. `wrapperOptions.future`(또는 직접 `MemoryRouter future={{
v7_startTransition: true }}`)를 켜야 재현되는데, 그러면 이번엔 `userEvent.click()`의
`act()`가 클릭에 대한 동기 렌더까지만 보장하고 그 렌더가 시작한 fetch가 실제로 MSW
핸들러에 도달하는 것까지는 보장하지 않는다 — `setTimeout`/`delay()` 같은 고정 지연으로
게이트를 만들면 fetch가 언제 도달했는지 몰라 release 타이밍을 못 맞춘다.

**해결**: MSW 핸들러를 수동 resolve 가능한 Promise(게이트)로 감싸고, `waitFor`로 게이트가
실제로 생성될 때까지 기다린 뒤에만 resolve한다.

```ts
interface Gate {
  promise: Promise<void>;
  resolve: () => void;
  resolved: boolean;
}
function createGate(): Gate {
  let resolve!: () => void;
  const promise = new Promise<void>((r) => (resolve = r));
  const gate: Gate = {
    promise,
    resolved: false,
    resolve: () => {
      gate.resolved = true;
      resolve();
    },
  };
  return gate;
}

// 핸들러 안에서: await gate.promise; 로 응답을 미룬다.
// 클릭 후: await waitFor(() => expect(gates.length).toBeGreaterThanOrEqual(n)) 로
//          게이트가 등록될 때까지 기다린 뒤에만 release한다.
```

같은 쿼리 키로 재조회가 캐시 히트되면(예: 필터를 다시 꺼서 초기 로드와 같은 키로
돌아가는 경우) 새 게이트 자체가 안 생길 수 있다 — 개수를 강제하지 말고 남은 미해결
게이트만 열어 최종 상태로 `waitFor` 검증한다. 참고:
[`useSearchParamsDraft.test.tsx`](../src/shared/hooks/useSearchParamsDraft.test.tsx)(메커니즘
단위, Suspense throw 직접 제어),
[`usePostList.test.tsx`](../src/widgets/post/post-list/hooks/usePostList.test.tsx)(MSW 게이트,
실제 컴포넌트 통합).

---

### 11. 서드파티 모듈이 건 타이머가 테스트 파일 수명보다 오래 살아남아 다음 실행을 깨뜨린다

**대상**: 서드파티 라이브러리가 내부적으로 `setTimeout`을 걸고 그 콜백이 `document` 같은
jsdom 전역을 참조하는 경우. 2026-09-20 사례는 [`nprogress`](https://www.npmjs.com/package/nprogress)였다.

**증상**: 배포 워크플로우에서 테스트 430개가 **전부 pass**했는데도 프로세스가 exit 1로
실패했다(run `35515311104`, 커밋 `b467774f`). Vitest가 "Unhandled Errors" 1건을 잡았다:

```
ReferenceError: document is not defined
 ❯ Object.NProgress.remove nprogress.js:256:17
 ❯ Timeout._onTimeout nprogress.js:98:23
```

**원인**: [`post.api.ts`](../src/entities/post/api/post.api.ts)의 `fetchPosts`가
`NProgress.start()`/`NProgress.done()`을 호출한다(`done()`은 `finally`라 성공·실패·취소
전부에서 실행됨). nprogress는 `done()` 이후 `setTimeout(200ms)` → `setTimeout(200ms)` →
`NProgress.remove()`를 체이닝하는데, `remove()`(nprogress 패키지 내부 `nprogress.js:255`)가
`document.documentElement`를 가드 없이 참조한다. 이 ~400~600ms 타이머가 그 테스트 파일의
jsdom 환경(Vitest가 파일마다 새로 만들고 정리한다)보다 오래 살아남으면, 이미 정리된
`document`를 참조하다 터진다. `usePostList.test.tsx`가 `fetchPosts`(첫 쪽)를 타는
유일한 테스트 파일이었다.

**진단 시 유의점**: 이런 종류의 실패는 전체 스위트를 반복 실행해도 로컬에서 잘
재현되지 않는다(수정 전 5회 재실행 모두 미재현) — Vitest가 어느 파일이 "실행 중"이었을
때 잡았는지 보고하는 시점이 실제 타이머가 걸린 시점과 다를 수 있고, 워커 스케줄링에
따라 확률이 갈린다. 이때는 전체 스위트에 기대지 말고, 문제되는 라이브러리를 실제로
import해서 (1) 해당 API를 호출하고 (2) `document`/`window`를 즉시 지운 뒤 (3) 라이브러리의
내부 타이머 지연만큼 기다려 예외가 뜨는지 보는 최소 재현 스크립트로 메커니즘 자체를
증명하는 편이 훨씬 결정적이다.

**해결**: 그 라이브러리를 `src/test/setup.ts`에서 전역으로 모킹한다 — `sonner` 모킹과
같은 형태(파일 내 `vi.mock('sonner', ...)` 참고). 실제 로직이 아니라 모듈 자체가 테스트
환경에서 부작용(타이머, DOM 접근)을 일으키는 것이므로, 그 모듈을 쓰는 개별 테스트가
아니라 전역 setup에서 막는다.

```typescript
vi.mock('nprogress', () => ({
  default: { configure: vi.fn(), start: vi.fn(), done: vi.fn() },
}));
```

---

### 12. 죽어있던 MSW 핸들러를 고치면 그동안 실패만 하던 요청이 실제로 응답하면서 새 문제가 드러난다

**대상**: MSW 기본 핸들러의 URL 매칭 버그를 고치는 작업 전반. 2026-09-21 사례는 위
"4. MSW 핸들러가 실행되지 않음"의 `post`/`comment`/`bookmark-folder` 접두사 버그였다.

**증상**: 핸들러 URL을 고치자 `useUpdatePost.test.tsx`가 결정론적으로 실패하기
시작했다. 이 테스트는 `queryClient.setQueryData(postKeys.detail(id), mockPost)`로
캐시를 직접 심어두는데(`useUpdatePost.test.tsx`의 `beforeEach`), `createTestQueryClient()`의
`staleTime: 0` 기본값 때문에 마운트 시 항상 백그라운드 재조회가 걸린다
(`useUpdatePost.ts`가 호출하는 `usePostDetailQuery`). 지금까지는 그 요청이 매번 실패해
시드값이 그대로 유지됐지만, 핸들러를 고치자 요청이 **성공**하면서 문제가 드러났다.

**원인**: `apiClient`는 응답을 zod로 파싱하지 않는다(`client.ts`의 `request()`, `.data`만
언랩). 발견 당시(2026-09-21) 시드한 `mockPost.createdAt`은 `Date` 객체였는데 실제 HTTP
응답은 이를 ISO 문자열로 직렬화하므로, React Query의 structural sharing이 타입이
달라진 필드 때문에 참조 동일성을 지키지 못하고 `post` 객체가 새 참조로 바뀐다.
`useUpdatePost.ts`의 `resetFormWithFetchedPost` effect(`deps [post, form]`)가 재실행되어 `form.reset()`이
한 번 더 호출되면서, 사용자가 그 사이에 입력한 값을 되돌려버린다. MSW로 모킹된 응답은
실제 네트워크 지연이 없어 거의 즉시 resolve되므로, 이런 재요청은 레이스가 아니라
사실상 결정론적으로 재현된다. (`post.fixtures.ts`의 `createdAt`은 이후 ISO 문자열로
정규화됐다 — 지금 이 구체적인 필드로는 더 이상 재현되지 않지만, 시드 데이터의 타입이
실제 응답과 달라지면 같은 구조의 문제가 다른 필드에서 재발할 수 있다는 점은 유효하다. 다만 2026-10-29(#450)부터는 같은 글을 고치는 중이면(`isDirty`)
`resetFormWithFetchedPost`가 덮지 않아, 입력값이 되돌아가지는 않는다.)

**해결**: 이 테스트의 의도(폼 로컬 동작 검증, 네트워크 재조회 타이밍 검증이 아님)에
맞게 배경 재조회 자체를 끈다. `createTestQueryClient`의 `overrides`에 `staleTime`을
추가해(기존 `gcTime` 오버라이드와 같은 패턴) `Infinity`를 넘기면, 데이터가 절대
stale해지지 않아 `refetchOnMount`(기본값 `true`, "stale일 때만 재조회"라는 뜻)가
동작하지 않는다.

```typescript
// src/test/utils.tsx
export function createTestQueryClient(overrides?: {
  gcTime?: number;
  staleTime?: number;
}): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: 0, staleTime: overrides?.staleTime ?? 0, gcTime: overrides?.gcTime ?? 0 },
      mutations: { retry: 0, retryDelay: 0 },
    },
  });
}

// 영향받은 테스트에서
queryClient = createTestQueryClient({ staleTime: Infinity });
```

`server.use()`로 같은 데이터를 반환하는 오버라이드를 추가하는 것으로는 해결되지
않는다 — 응답이 성공하는 건 똑같아서 참조 동일성 문제가 그대로 남는다.

---

### 13. e2e에서 `toHaveURL` 통과는 화면 전환이 끝났다는 뜻이 아니다

**대상**: 목록에서 카드를 눌러 상세로 들어간 뒤 곧바로 상세 화면을 조작하는 e2e — 위 "10."과
같은 `v7_startTransition` 정지 구간의 브라우저판이다.

**증상**: `post-delete.spec.ts`가 CI에서 가끔 ⋮ 메뉴의 "삭제" 항목에서 `element is not
stable` → `element was detached from the DOM`으로 실패했다(재시도로 통과). `post-visibility.spec.ts`도
같은 계열이었고, 둘 다 `waitForLoadState('networkidle')`로 가려 두고 있었다.

**원인**: 라우터는 `history.push`로 URL을 먼저 바꾸고(여기서 `toHaveURL`이 통과한다) 새 화면
렌더는 `startTransition` 안에서 한다([`RouterProvider.tsx`](../src/app/providers/RouterProvider.tsx)의
`v7_startTransition: true`). 상세 페이지는 `lazy()`라 청크가 올 때까지 렌더가 멈추는데, transition
중에는 React가 fallback 대신 옛 화면(목록)을 그대로 보여준다. 목록 카드와 상세 카드는 같은
`PostCard`라 ⋮·좋아요가 둘 다 있어서, 그 사이 테스트가 **목록 카드**의 메뉴를 열고 → 청크 도착 →
목록 언마운트 → 메뉴 항목 detached.

- 직접 확인(2026-09-30, `page.addInitScript`로 `pointerdown` 대상과 목록 언마운트 시각을 기록):
  `networkidle` 없이 20회 중 17회 실패(다른 20회 묶음은 15회 실패), 실패는 전부 목록 카드
  (`[data-index]` 행 안)의 ⋮, 통과는 전부 상세 카드의 ⋮였다. 실패한 쪽은 ⋮를 커밋보다
  28~129ms(중앙값 34ms) 먼저 눌렀고, 카드 클릭부터 커밋까지 중앙값 143ms가 걸렸다(통과 쪽 78ms) —
  전환이 늦을수록 실패한다.
- 상세 `GET /post/:id`는 매번 1회였다 — 예전 스펙 주석의 "onFocus prefetch가 쏜 두 번째 GET이
  Suspense를 재발동해 PostCard가 리마운트된다"는 설명은 틀렸다. prefetch와 상세 조회는 같은 키라
  요청을 공유한다(`post.queries.ts`의 `prefetchPostDetail`).
- 가상 스크롤 보정 가드(#261)와도 무관하다 — 가드 켬/끔 각 50회(`networkidle` 포함 원래 스펙)에서
  실패 1/50 대 0/50, 가드 판정 101회 중 발동 0회.

**진단 시 유의점**: 앞선 조사(2026-09-30, 사용자)에서 경쟁 구간 도중에 `page.evaluate`로 계측하자
재현이 안 됐다 — 타이밍이 바뀌기 때문으로 본다. 그래서 위 계측은 `page.addInitScript`로 기록기를
심고 테스트가 끝난 뒤에만 읽었다.

**해결**: URL 단언 뒤에 상세에만 있는 요소가 보일 때까지 기다린다. 데스크톱은 "목록으로" 버튼이
`PostDetailPage.tsx`에서 `PostCard`와 같은 Suspense 경계 안에 있어 이 버튼이 보이면 상세 카드도
마운트된 상태다(모바일은 이 버튼이 `hidden md:inline-flex`라 다른 상세 전용 표지를 쓴다).
`networkidle`은 청크 요청이 끝나기를 우회적으로 기다릴 뿐 커밋을 보장하지 않는다 — Playwright
문서도 `networkidle`을 _"권장하지 않음 ... 테스트에 쓰지 말고, 준비 여부는 웹 단언으로 판단하라"_
(번역, 생략은 인용자)고 적는다([`page.waitForLoadState`](https://playwright.dev/docs/api/class-page#page-wait-for-load-state)).

```ts
await page.getByRole('link', { name: mockPost.title }).click();
await expect(page).toHaveURL(new RegExp(`/post/${mockPost.id}$`));
await expect(page.getByRole('button', { name: TEXTS.post.detail.backToList })).toBeVisible();
```

결정적 재현: `page.route('**/src/pages/post/PostDetailPage.tsx*', ...)`로 상세 청크를 300ms 늦추면
위 대기를 뺐을 때 20/20 실패한다 — `post-delete.spec.ts`가 이 지연을 상시로 둬 대기가 빠지는
회귀를 잡는다. 같은 흐름을 쓰는 `post-visibility`·`like`·`post-list`·`bookmark-folder-dialog`
스펙도 같은 대기를 쓴다.

---

### 14. 앞 테스트가 보낸 요청이 다음 테스트의 핸들러에 잡힌다

**대상**: 마운트하면서 요청을 보내고 결과를 기다리지 않는 코드를, 그 요청을 세는 테스트와 같은 파일에서 검증하는 경우.
2026-11-07 사례는 `usePostDetail`의 조회 기록 POST다.

**증상**: `usePostDetail.test.tsx`의 "다른 글로 이동하면 그 글의 조회를 새로 기록한다"가 전체 스위트를 돌릴 때 가끔
`['1', '1', '2']`로 실패했다. 기대값은 `['1', '2']`다.

**원인**: 언마운트해도 보낸 요청은 취소되지 않는다(`recordPostView`는 취소 신호를 받지 않는다,
`src/entities/post/api/post.queries.ts:326`). 그 요청을 기다리지 않은 테스트가 끝나면, 다음 테스트가 `server.use`로 건
핸들러가 그 요청을 받는다. effect가 두 번 도는 것이 아니라서 운영 조회수와는 무관하다.

직접 측정(2026-11-07): 훅과 테스트에 기록 코드를 잠깐 넣고 `describe`를 40번 반복해 전체 스위트를 8번 돌렸다. 이 테스트
320번 중 14번 실패했고, effect 중복은 0건, 자기 effect보다 핸들러가 많이 불린 테스트는 31건이었다(아래 2행처럼 수가 같으면
세지 않아 유입 전체의 하한이다). 실패 14건의 순서는 모두 같았다.

```
탭 제목:         effect:1
상세가 뜨면:     handler:1 effect:1                              ← 앞 테스트의 요청으로 waitFor가 바로 통과
다른 글로 이동:  handler:1 effect:1 handler:1 effect:2 handler:2  ← 앞 테스트의 요청까지 세어 ['1', '1', '2']
```

**해결**: 요청을 세지 않는 테스트는 요청을 보내지 않게 한다(`usePostDetail.test.tsx`의 `skipViewRecord`). `MODE`로 갈리는
앱 코드는 이 effect(`src/pages/post/hooks/usePostDetail.ts:89`) 하나뿐이라 라벨·탭 제목 검증에 영향이 없다. 같은 측정을 고친
뒤 다시 돌리면 실패 0이고, 핸들러가 자기 effect보다 먼저 불린 테스트도 0건이다.

`skipViewRecord`가 넣는 `MODE` 값은 개발 서버의 모드 이름인 `localhost`다(`package.json`의 `dev` 스크립트가
`vite --mode localhost`). 2026-11-11 전에는 앱 코드와 테스트가 둘 다 `development`와 비교해, 테스트는 통과하는데 실제
`pnpm dev`에서는 가드가 걸리지 않았다. 모드 이름으로 갈리는 코드를 테스트할 때는 `package.json`의 스크립트가 넘기는 값을
쓴다.

---

### 15. OS가 비어 있다고 준 포트가 "사용 중"으로 나온다

**대상**: 포트 0으로 받은 포트를 닫고 다시 쓰는 테스트. 2026-11-07 사례는 `src/test/scripts/e2e-port.test.ts`다.

**증상**: "아무도 쓰지 않는 포트는 비었다고 본다"가 전체 스위트 8번 중 1번 실패했다. `isPortFree`가 `false`를 냈다.

**원인**: `listen(0, '127.0.0.1')`이 주는 포트는 그 주소에서만 비어 있다. 다른 프로세스의 일부 연결이 같은 번호를 다른 주소에서
쥐고 있으면 모든 주소로 묶을 때 `EADDRINUSE`가 날 수 있다. `isPortFree`의 판정은 맞고 "OS가 줬으니 비었다"는 테스트의 전제가
틀렸다. 위 "빈 포트를 루프백 주소마다 따로 보는 이유"의 `listen` 소켓과는 다른 경우다. `listen` 소켓이 있는 포트에는 모든 주소로 또
묶인다. e2e 대역(31120~31139, `dev-server.config.ts:24-25`)은 이 Mac의 임시 포트 대역(49152~65535,
`sysctl net.inet.ip.portrange`)과 겹치지 않아 실제 e2e 실행과는 무관하다. Linux CI에서는 재지 않았다.

직접 측정(2026-11-07, Node 24.22.1·macOS). 포트를 받아 닫은 뒤 `isPortFree`로 보고, 거절되면 `netstat -anv -p tcp`에서 그 포트를 찾았다.
실패한 전체 스위트 실행의 포트를 직접 본 것은 아니라, 원인은 같은 조건의 반복 측정에서 옮겨 온 판단이다.

| 측정                                          | 결과                                                                                                                                                                                                                                      |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 받은 포트를 바로 쓸 때 판정 거절              | 20,000번 중 20~48번(실행마다 다름). 모두 모든 주소의 `EADDRINUSE`                                                                                                                                                                         |
| 거절된 포트를 쥔 소켓                         | 표본 40개 모두 루프백이 아닌 주소(`ESTABLISHED` 27, `TIME_WAIT` 7, `CLOSE_WAIT` 6). 다른 표본 23개는 모두 다른 프로세스의 바깥 연결이었고, `netstat`의 process 열에는 보이고 `lsof`에는 안 보였다                                         |
| 어떤 소켓이 막는가                            | 임시 포트 대역의 비루프백 소켓 400개에 모든 주소로 묶어 봄. `lsof`에 보이는 286개는 거절 0, 안 보이는 `ESTABLISHED` 55개는 거절 50, 안 보이는 `TIME_WAIT` 59개는 거절 0. Node로 직접 연 연결 40개도 거절 0. 왜 갈리는지는 확인하지 못했다 |
| 거절된 포트를 5초 동안 다시 봄                | 25개 중 24개, 재측정 24개 중 22개가 풀리지 않음                                                                                                                                                                                           |
| OS가 다음에 주는 포트                         | 차례대로 +1, +2, +3                                                                                                                                                                                                                       |
| 빈 포트를 얻기까지 받은 횟수                  | 20,000번 중 1번 19,973 / 2번 24 / 37번 1 / 43번 2. 다른 실행의 최대는 45번                                                                                                                                                                |
| 바로 다시 받되 3번까지만 시도                 | 40,000번 중 48~53번 못 받음                                                                                                                                                                                                               |
| 모든 주소에서 비었을 때만 쓰고 200번까지 시도 | 판정 거절 20,000번 중 0, 다른 서버 묶기 실패 20,000번 중 0, 못 받음 40,000번 중 0                                                                                                                                                         |

**해결**: `osFreePort`가 모든 주소에서 비었을 때만 포트를 쓰고, 아니면 다음 포트를 받는다. 판정이 고장 나 늘 사용 중이라고 하면 상한
200번 뒤 throw해 테스트가 실패한다. Vitest `retry`는 쓰지 않았다. 사용 중인 구간 안에서는 다음 포트도 사용 중이라 몇 번 다시 돌려서는 못
빠져나올 수 있고(위 표의 3번 시도), 단정까지 다시 돌려 판정 결함이 묻힌다. e2e가 재시도로만 통과한 테스트를 실패로 치는 것과 같은 이유다.

---

## 브라우저 수동 테스트 — DevTools 기기 에뮬레이션 주의사항

여기까지는 전부 Vitest 자동화 테스트다. 이 섹션은 **실제 브라우저를 열어 눈으로
확인하는 수동 QA**에 대한 것이다.

**증상 사례**: 모바일 전용 UI(사이드바 드로어, `md:hidden`)를 DevTools의
"기기 툴바 토글"(모바일 기기 에뮬레이션)로 테스트했더니 마우스 뒤로가기(옆면)
버튼을 눌러도 반응이 없었다. `window` 캡처 단계에서 모든 마우스 이벤트를 잡는
계측을 깔아도 아무것도 안 찍혀서 한동안 "브라우저가 이 조합을 막는다"고
오판했다. 그런데 같은 화면을 **기기 에뮬레이션 없이 브라우저 창만 768px
이하로 좁혀서** 열었더니 정상 동작했다. 자세한 경위는
[DECISIONS.md의 2026-08-07 항목](./DECISIONS.md) 참고.

**원인**: DevTools 기기 에뮬레이션은 마우스 입력을 터치 이벤트로 변환해
시뮬레이션한다. 실제 모바일 기기엔 애초에 "마우스 옆면 버튼" 같은 입력이
존재하지 않으니, 에뮬레이터가 이런 입력을 실제 데스크톱과 동일하게 재현해야 할
이유가 없다 — 에뮬레이터 고유의 아티팩트였지 실사용에서 나는 문제가 아니었다.

**규칙**:

- `md:hidden` 같은 **반응형 CSS 브레이크포인트만** 확인하면 되는 경우 → 기기
  에뮬레이션을 켜지 말고 **브라우저 창 자체를 좁혀서** 테스트한다. 입력 경로가
  실제 데스크톱과 동일하게 유지되어 이런 아티팩트가 생기지 않는다.
- 스와이프 등 **터치 전용 제스처**·기기별 user-agent·모바일 전용 브라우저 API를
  확인해야 할 때만 기기 에뮬레이션을 쓴다.
- 기기 에뮬레이션에서만 재현되고 **창을 좁힌 상태(에뮬레이션 없이)나 실기기에서는
  재현되지 않는 증상**은 앱 버그로 단정하기 전에 에뮬레이터 아티팩트일 가능성부터
  의심한다.

---

## Playwright MCP로 로그인 필요 화면 시각 검증하기

이 절은 [Playwright e2e 자동화 테스트](#playwright-e2e-자동화-테스트)(`@playwright/test`
기반 자동 회귀 테스트)와는 다른 도구를 다룬다 — Claude Code 세션이 UI 변경을 그
자리에서 **눈으로** 확인할 때는 대화형 MCP Playwright 도구(`mcp__playwright__*`)로
실제 브라우저를 띄워 직접 조작한다. 북마크·마이페이지처럼 **로그인해야만 보이는 화면**은 매번 사용자에게
비밀번호를 물어보는 대신 아래 방식으로 세션을 재사용한다(2026-09-10 확정 — Playwright
공식 [Authentication 가이드](https://playwright.dev/docs/auth)의 `storageState` 패턴을
이 레포 사정에 맞게 적용했다).

**계정 주의**: 아래 "테스트 계정으로 최초 로그인"은 README.md `## 데모 계정` 섹션의
계정을 가리키는 게 아니다 — 그 계정은 비밀번호가 공개된 공유 계정이라 방문자가 데이터를
바꿔 둘 수 있고 계정 설정은 403이다(2026-11-02 전 README에 있던 수동 QA용 계정도 운영
데이터처럼 쌓인 폴더·북마크가 있어 쓰지 않았다). 이 절차(에이전트 세션의 자동화된 시각 검증)에는 운영 데이터가
없는 `tester_new_999@example.com`을 쓴다(2026-09-11, README 계정으로 검증하다 실제
북마크가 삭제된 사고 이후 구분을 명시함 — 상세: `.claude/skills/browser-verification/SKILL.md`
"로그인 계정" 절).

**핵심 제약**: `shared/store/auth.store.ts`의 리프레시 토큰은 **httpOnly 쿠키**라
JS(`document.cookie`, localStorage, IndexedDB 어느 것으로도)로 읽을 수 없다(XSS
방어, 의도된 설계). 그래서 "로그인 후 토큰을 뽑아 파일에 저장" 같은 JS 레벨 접근은
애초에 불가능하다 — 대신 브라우저 엔진 레벨(CDP)에서 쿠키를 통째로 캡처하는
Playwright의 `context.storageState()`를 쓴다.

**세션 캡처 (테스트 계정으로 최초 로그인한 직후, 1회만)**:

```js
// browser_run_code_unsafe로 실행
async (page) => {
  await page
    .context()
    .storageState({ path: '/Users/<user>/.claude/link-sphere-e2e-auth-state.json' });
};
```

- 저장 위치는 **반드시 이 레포 바깥**(워크트리도 아니고 메인 체크아웃도 아닌, 사용자
  홈 디렉터리)이어야 한다 — git이 추적할 수 있는 경로에 두면 `.gitignore`로 막아도
  실수로 커밋될 위험이 남는다. Playwright 공식 문서도 storageState 파일에는 민감한
  쿠키가 담기니 저장소에 체크인하지 말라고 명시한다.
- 이 파일에는 테스트 계정 비밀번호가 아니라 **로그인 결과로 발급된 세션 쿠키만**
  들어있다. 비밀번호 자체는 세션 캡처 시점에 대화로만 주고받고 어떤 파일에도 저장하지
  않는다.
- 테스트 계정은 운영 데이터가 없는 별도 계정이어야 한다 — 실사용자 계정으로 이
  절차를 수행하지 않는다.

**세션 재사용 (다음 세션 이후, 로그인 없이)**:

새 워크트리/새 세션에서 로그인 필요 화면을 확인해야 할 때, 위 파일이 존재하면
비밀번호를 다시 묻지 않고 그 안의 쿠키를 현재 브라우저 컨텍스트에 주입해 재사용한다.
구체적인 주입 절차(새 컨텍스트 생성 시 `storageState` 옵션으로 넘길지, 기존
컨텍스트에 `addCookies`로 주입할지)는 MCP Playwright 도구가 컨텍스트 생성을 직접
노출하지 않아 다음 실제 사용 시점에 검증이 필요하다 — 아직 재사용 자체를 실측하지는
않았다(2026-09-10 기준, 최초 캡처만 확인됨).

- 세션이 만료됐거나(리프레시 토큰 수명 경과) 재사용 절차가 실패하면, 사용자에게
  테스트 계정 자격증명을 다시 요청한다 — 이때도 받은 비밀번호를 파일에 저장하지
  않고 로그인 1회에만 사용한 뒤 버린다.
