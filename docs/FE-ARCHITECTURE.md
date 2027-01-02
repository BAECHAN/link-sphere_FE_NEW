# Link-Sphere FE — Architecture & Pattern Guide

> **문서 성격**: 레퍼런스 — "지금 무엇으로, 왜 이렇게 구성되어 있는가"
>
> **대상 독자**: 이 레포 FE 코드를 처음 보거나, 새 도메인·기능을 추가하기 전에 구조를 확인하려는 개발자
>
> **읽고 나면**: 이 아키텍처가 정식 FSD와 어디가 같고 다른지 알고, 실제 디렉터리 구조·API 3계층
> 패턴·네이밍 컨벤션에 맞춰 코드를 작성할 수 있다.
>
> **마지막 검토**: 2027-01-02 (§32를 단축키 등록부에 맞춰 다시 쓰고 §3 트리의 `shortcut`·`shortcut-dialog`·`ShortcutHint`만. 같은 날 앞서 §18의 폴더 이름·허용 세그먼트 네 절을 옮겨 온 것만. 같은 날 앞서 §32 표의 검색 단축키만. 같은 날 앞서 §13 "suspense 화면의 오류 안내"와 §18 "허용 범위", §3의 앱 전용 부품만. 같은 날 앞서 §13의 오류 번호만. 같은 날 앞서 §32 "키보드 단축키와 배지" 새로 씀과 §3 트리의 `sidebar`만. 같은 날 앞서 §10의 확인창 문구 자리·테스트 표, §2의 확인창 린트 행, §18의 모음 페이지만. 그 전은 2026-12-31 §3·§4의 `post-card`와 §26 표의 북마크 목록만. 같은 날 앞서 §3의 `logout-all`과 §28 결정 표의 모든 기기에서 로그아웃만. 같은 날 앞서 §25의 오버레이 여는 방법과 린트 표의 뒤로가기 규칙만. 같은 날 앞서 §28 결정 표의 신고하기와 §2·§3의 `@x` 파일 수·공개하는 곳, §3·§4의 `appeal`·`report`만). 그 전 2026-12-29 (§28 결정 표의 다시 봐 달라고 하기만. 그 전은 2026-12-28 §2·§3의 "운영 원칙" 화면만. 같은 날 앞서 §16의 `FormRadioGroup`과 §20의 라디오를 감싼 라벨만. 그 전은 2026-12-24 `shared/lib` 정리에 맞춰 §3 트리와 §14·§17·§18의 경로만. 그 전은 2026-12-23 §31 "두 번 눌러도 한 번만 보낸다" 새로 씀, §12-A의 중복 클릭 문장, §21의 한 줄만. 같은 날 앞서 §14 "버튼 배치"의 두 번째 버튼과 §16의 `FormTextarea`, §3 트리의 메모 슬라이스만. 같은 날 앞서 §19의 `test:related` 줄만. 같은 날 앞서 §3 트리와 §10-A의 테마 버튼, §2의 한글 린트 행만. 그 전 2026-12-21은 §18 "부품 문서"의 예제 규칙과 앱 쪽 문서만. 같은 날 앞서 §18 "Feature 훅"·"Query 훅" 행과 "조회 훅 이름 각주", §2 표의 조회 훅 이름 행, §3·§5·§8의 훅 이름만. 같은 날 앞서 §2의 `custom-zustand/group-store-selectors` 행과 §29의 린트 안내만. 같은 날 앞서 §29 "Zustand 스토어 파일은 어디에 두나"·"한 스토어에서 두 개 이상 꺼내면 `useShallow`로 묶는다" 새로 씀만. 같은 날 따로 §4·§26의 알림함 행만. 같은 날 앞서 §3·§10-A·§24·§26·§29의 북마크 폴더 부품 이름만. 같은 날 따로 §18 "배열 이름 각주"의 백엔드 스키마 이름만. 같은 날 따로 §30 "여러 문장 문구" 새로 씀과 §14의 토스트·확인창 문장 줄바꿈 문단만. 2026-12-20에는 §13의 429 항목과 §14의 문장 끝 판정 문단만. 2026-12-19에는 §29 "상태와 로직을 어디에 둘까" 새로 씀만. 2026-12-17에는 §18 "상태 태그"의 시작 상태, "부품 문서"의 쓸 수 있는 태그·폐기 예정 검사와 §19의 `pack:ui` 줄만. 2026-12-16에는 §16 "필수/선택 표시 규칙"의 안내 글·오류 글, §18 "Storybook 스토리"의 상태 태그·부품 문서, §22의 탭 제목·화면 접근성 검사만. 그 전 검토는 2026-11-19)

시스템 전체 아키텍처(C4, 배포 파이프라인, FE/BE 구조)는 [SYSTEM-ARCHITECTURE.md](./SYSTEM-ARCHITECTURE.md)를
참고하세요. 기술 스택 목록은 루트 [`README.md`](../README.md#기술-스택)를 참고하세요.

---

## 1. 이 프로젝트의 아키텍처 — FSD 변형

이 프로젝트는 **Feature-Sliced Design(FSD)을 뼈대로 쓰되, FSD의 핵심 규칙 중 하나(Public
API)는 직접 측정을 거쳐 채택하지 않았고**, 그 위에 도메인 그룹핑·3-Layer API 등 여러 패턴을
얹은 변형이다. "FSD를 그대로 쓴다"고 기대하면 한 가지에서 어긋난다 — 슬라이스는 `index.ts`
배럴로 캡슐화되지 않는다(`index` 파일과 값 re-export를 린트가 막는다, §2).
같은 레이어 슬라이스 격리는 FSD대로 지킨다 — entities는 `@x` 표기로만 서로를 참조하고,
features·widgets는 같은 레이어의 다른 슬라이스를 import하지 않는다(§2·§26).

### 조합된 개념

| 개념                                  | 출처                              | 이 레포에서 담당하는 것                                                                                                              | 대표 위치                                                            |
| ------------------------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| FSD (Feature-Sliced Design)           | feature-sliced.design             | 레이어 6종(`app→pages→widgets→features→entities→shared`) + 하향 의존만 허용                                                          | `eslint.config.js`의 `no-restricted-imports` 5블록(레이어별)         |
| 도메인 우선 슬라이스 그룹핑           | FSD의 "slice group"을 필수 규칙화 | `features/<도메인>/<액션>/`, `widgets/<도메인>/<슬라이스>/` 처럼 한 단계 더 묶음                                                     | `features/post/create/`, `widgets/post/post-card/`                   |
| 3-Layer API 분리                      | 이 레포 자체 규약                 | `*.api.ts`(순수 fetch) → `*.keys.ts`(쿼리 키+무효화) → `*.queries.ts`(React Query 훅) 3단 분리                                       | `entities/post/api/{post.api,post.keys,post.queries}.ts`             |
| Query Key Factory + 중앙 invalidation | TanStack Query 커뮤니티 패턴      | `<entity>Keys`·`<entity>InvalidateQueries`·`handle<Entity><Action>Success`로 캐시 무효화 캡슐화                                      | §5 참고                                                              |
| Container/Presentational (headless)   | 고전 React 패턴                   | `hooks/`에 폼·mutation·상태 전부, `ui/`는 JSX만                                                                                      | §6·§7, ESLint `custom-query-rules/no-direct-query-import`            |
| Schema-first (Zod as SSOT)            | schema-first 설계                 | `z.infer`로 타입을 스키마에서 파생 — 런타임 검증과 타입을 한 소스로 유지                                                             | `entities/*/model/*.schema.ts`                                       |
| Atomic Design 변형                    | atoms/molecules 개념              | 공용 UI `atoms`(shadcn 원자) / `elements`(조합) / `layouts` 3단 분류                                                                 | `packages/ui/src/{atoms,elements,layouts}`, `src/shared/ui/elements` |
| 횡단 관심사 중앙화                    | React Query `meta` 옵션 활용      | 토스트·401·403 처리를 `mutationCache`/`queryCache` 한 곳에서 처리(401 리다이렉트 자체는 `client.ts`의 fetch 인터셉터 담당, §13 참고) | `src/shared/lib/react-query/config/queryClient.ts`                   |
| 상수 단일화                           | —                                 | 문자열·엔드포인트·라우트·에러코드를 각각 하나의 상수 객체로 관리                                                                     | `TEXTS`, `API_ENDPOINTS`, `ROUTES_PATHS`, `SERVER_ERROR_CODE`        |

### 정식 FSD와 다른 점

| FSD 규칙                                                          | 채택 여부                        | 이유 / 실태                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | 강제 수단                                                                                                                                                                               |
| ----------------------------------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 레이어 6종 + 하향 의존만 허용                                     | ✅ 채택                          | FSD 원칙 그대로                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | ESLint `no-restricted-imports` 5블록 (`eslint.config.js`)                                                                                                                               |
| Public API — 슬라이스는 `index.ts` 배럴로만 외부에 노출           | ❌ **미채택** (배럴 자체를 금지) | 2026-11-07 같은 코드에 배럴을 입혀 직접 쟀다([측정 결과](PERFORMANCE.md#배럴-비교-직접-측정-2026-11-07)). 슬라이스별 배럴(FSD 공식형)은 부팅·빌드·번들·LCP 차이가 없고 타입체크 +381ms, `/post` load +57ms로 작지만 그 대가로 얻는 이득을 확인하지 못해 도입하지 않았다. shared까지 묶은 배럴은 문구 저장이 전체 새로고침으로 바뀌고 런타임 순환 54건, 단위 테스트 138개 실패가 생겼다. 처음 근거였던 부팅·빌드 지연([Vercel 글](https://vercel.com/blog/how-we-optimized-package-imports-in-next-js)의 _"15%~70%"_·_"약 28%"_ (번역), 대형 라이브러리 기준)은 이 레포에서 재현되지 않았다                                                                                                                                                                                                                                           | ESLint `custom-barrel-rules/no-index-file`·`no-value-reexport` (`eslint.config.js`) — `index` 파일과 값 re-export에 에러                                                                |
| 동일 레이어 슬라이스 격리 (entities는 `@x` 표기로 교차 참조 허용) | ✅ 채택                          | 2026-09-21부터 `@x` 폴더 표기가 관례다(§5 참고) — `entities/{post,comment,account,auth,bookmark/folder}/@x/`에 18개 파일이 있고, production 코드의 엔티티 간 참조는 전부 이 표기를 거친다(`entities/interaction/api/interaction.queries.ts`도 post·comment·folder의 keys를 전부 `@x`를 통해 가져온다. 테스트 파일이 다른 엔티티의 raw `.keys.ts`를 직접 import하는 건 허용). 마지막 예외였던 `entities/post/model/post.schema.ts`의 comment 스키마 재수출(`export *`)은 쓰는 곳이 없어 2026-10-01에 지웠다. features·widgets에 남아 있던 같은 레이어 교차 참조 5건(목록 위젯 두 개 → `post-card`, 북마크 그리드 상수 → `post-list` 상수, 두 feature → `features/bookmark/select`의 폴더 선택 창)은 2026-10-03 위층이 넘기는 조립(§26)으로 모두 없앴다(`docs/DECISIONS.md` 2026-10-03 "같은 레이어 교차 import를 위층 조립으로 제거") | entities: dependency-cruiser `entities-cross-import-only-via-x`(`pnpm check:deps`, §2). features·widgets: dependency-cruiser `features-widgets-no-cross-slice-import`(테스트 파일 제외) |
| 세그먼트는 목적 기준 명명 (`ui`/`api`/`model`/`lib`/`config`)     | ⚠️ 부분 채택                     | `hooks/`·`utils/`를 세그먼트로도 쓴다(`features/*/hooks/`, `widgets/post/post-list/utils/`, 2026-09-08부터 `entities/*/hooks/`·`entities/*/utils/`도) — 정식 FSD 세그먼트명은 아니지만 레이어 전체에서 일관되게 쓰인다. `entities`의 `model/`은 스키마·타입 전용으로 좁혔다(2026-09-08, 근거는 §18 "레이어별 허용 세그먼트" 참고)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | §18 "레이어별 허용 세그먼트" 표 (문서 규칙, ESLint 미강제)                                                                                                                              |
| 슬라이스 그룹 폴더 허용 (그룹 폴더 자체엔 공유 코드 금지)         | ✅ 채택                          | 그룹 폴더(`features/post/`, `widgets/layout/` 등)에는 파일이 없고 슬라이스만 있음                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | —                                                                                                                                                                                       |

**즉 이 레포에서 실질적으로 강제되는 FSD 규칙은 "레이어 하향 의존", "entities는 `@x`로만
교차 참조", "features·widgets는 같은 레이어 다른 슬라이스 import 금지" 세 가지다.** 나머지는 부분 채택이거나 미채택이다.
아래 §2에 강제 규칙을 모았다.

### 레이어 구조

레이어 간 화살표(실선)는 ESLint로 강제된다. `entities` 슬라이스 간 화살표(점선)는 전부 참조받는
쪽의 `@x` 파일을 거치는 교차 참조다 — `@x`를 거치지 않는 참조는 dependency-cruiser가 막는다(§2).

```mermaid
flowchart TD
  App["app<br/>providers · routes · layouts"] --> Pages["pages<br/>post · auth · bookmark · myaccount · mycomment · notification · version · whatsnew · guidelines · 403 · 404 · 500"]
  Pages --> Widgets["widgets<br/>post · comment · bookmark · notification · layout"]
  Widgets --> Features["features<br/>post · comment · auth · account · bookmark · notification"]
  Features --> Entities["entities<br/>post · comment · interaction · auth · account · user · bookmark/folder · category · notification"]
  Entities --> Shared["shared<br/>api · config · hooks · lib · store · types · ui · utils"]

  EFolder["entities/bookmark/folder"] -.import.-> EPost["entities/post"]
  EComment["entities/comment"] -.import.-> EPost
  EInteraction["entities/interaction"] -.import.-> EPost
  EInteraction -.import.-> EFolder
  EInteraction -.import.-> EComment
  EPost -.import.-> EFolder
  EPost -.import.-> EComment
  EAuth["entities/auth"] -.import.-> EPost
  EAuth -.import.-> EAccount["entities/account"]
  EAccount -.import.-> EPost
  EAccount -.import.-> EComment
  EAccount -.import.-> EFolder
  EAccount -.import.-> EAuth
```

### 정식 FSD로 맞추려면

- **Public API 도입**: 각 슬라이스에 `index.ts`를 두고 외부에는 그것만 노출 — 슬라이스별
  named re-export라면 속도 손해는 작다(위 표). 슬라이스 안쪽 파일을 직접 import하는 일이 실제
  문제가 되면 린트 규칙을 좁혀 다시 검토한다. 지금은 **미채택 상태**다.

---

## 2. ESLint·dependency-cruiser가 강제하는 아키텍처 규칙

레이어 하향 의존 외에, 문서 어디에도 안 적혀 있지만 실제로 커밋을 막는 규칙들이다. 아래를
모르고 코드를 쓰면 린트에서 막힌다.

줄 번호는 리팩터링 때마다 바뀌므로 규칙명으로만 가리킨다 — 정확한 위치는
`grep -n "<규칙명>" eslint.config.js`로 직접 찾는다. 표 끝의 dependency-cruiser 규칙은
`.dependency-cruiser.cjs`에 있고, `pnpm check:deps`(`pnpm check`에 포함 — 로컬·`ci.yml`·
`deploy.yml` 공통)가 검사한다.

| 규칙                                                                                                           | 무엇을 막나                                                                                                                                                                                                                                                                                                                                   |
| -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `custom-barrel-rules/no-index-file`                                                                            | `index.ts`·`index.tsx` 파일                                                                                                                                                                                                                                                                                                                   |
| `custom-barrel-rules/no-value-reexport`                                                                        | `export * from`·`export { a } from`처럼 다른 모듈의 값을 다시 내보내기. 타입 전용, `entities`의 `@x`, `src/test/utils.tsx`는 제외                                                                                                                                                                                                             |
| `custom-query-rules/no-direct-query-import`                                                                    | `@tanstack/react-query` 직접 import — 허용목록(`app/**`·`**/api/*.queries.ts`·`**/hooks/**` 등) 밖에서는 금지                                                                                                                                                                                                                                 |
| `custom-query-rules/no-entity-query-import-outside-hooks`                                                      | `features/**`·`pages/**`에서 entity 쿼리 훅(`*.queries`) import — 각 레이어의 `hooks/**` 밖에서는 금지 (2026-09-29 pages도 대상에 추가, widgets는 대상 아님, §8 참고)                                                                                                                                                                         |
| `custom-query-rules/no-query-client-singleton-import`                                                          | `queryClient` 싱글턴 직접 import — `QueryProvider.tsx`·`auth.util.ts` 두 곳만 예외                                                                                                                                                                                                                                                            |
| `custom-api-rules/no-raw-api-client-import`                                                                    | `apiClient` 값 import — BE 호출은 `specClient`(스펙 경로)로만, `spec-client.ts`·테스트만 예외(타입 import는 허용, §5 Layer 1)                                                                                                                                                                                                                 |
| `custom-query-rules/scope-mutation-auth-epoch`                                                                 | `scope`·`mutationFn`을 함께 가진 객체에서 첫 줄의 `assertMutationAuthEpochUnchanged(context)` 누락 — §11 6번. 본체는 `scripts/lib/`, 옵션을 변수·스프레드로 넘기면 못 잡음                                                                                                                                                                    |
| `custom-query-rules/mutation-retry-declared`                                                                   | `mutationFn`을 가진 객체에서 `retry` 누락, `false`·`shouldRetryIdempotentMutation` 외의 값, 재전송인데 첫 줄의 `assertMutationAuthEpochUnchanged(context)` 누락 — §28. 본체는 `scripts/lib/`, 옵션을 변수·스프레드로 넘기면 못 잡음                                                                                                           |
| `custom-dialog/confirm-texts-from-config`                                                                      | `openConfirm({ … })`에 `title`·`message`·`confirmText`·`cancelText`를 직접 적기 — `CONFIRM_DIALOG_TEXTS`를 펼쳐 넘긴다(§10). `src`만 본다. 본체는 `scripts/lib/`, 변수에 담아 넘긴 글자는 못 잡음                                                                                                                                             |
| `custom-zustand/group-store-selectors`                                                                         | 한 함수에서 같은 스토어 훅(`use…Store`)을 두 번 이상 부르기, 셀렉터 없이 통째로 꺼내기, `useShallow` 없이 새 객체·배열을 돌려주는 셀렉터 — §29. 스토리·테스트는 제외. 본체는 `scripts/lib/`, `useShallow` 안에서 `map` 등으로 새 배열을 만드는 것은 못 잡음                                                                                   |
| `custom-i18n/no-hardcoded-hangul`                                                                              | 한글 UI 문자열 하드코딩 — `TEXTS`·`whats-new-entries.ts`·`guidelines.ts`, 공용 UI 문구 `ko-ui-texts.ts`, 형식 문자열이 든 `date.util.ts`·`common.util.ts`만 허용(테스트·스토리·목은 제외)                                                                                                                                                     |
| `custom-i18n/no-literal-a11y-name`                                                                             | 글자를 직접 적은 `aria-label`·`alt`(객체의 `alt:` 포함)와 `sr-only` 요소 안 글자(영어 포함) — `TEXTS`만 허용. 본체는 `scripts/lib/`, `title`은 못 잡음                                                                                                                                                                                        |
| `custom-i18n/no-literal-jsx-text`                                                                              | JSX 요소 사이에 직접 적은 글자(영어 포함) — `TEXTS`만 허용. 본체는 `scripts/lib/`, `texts.ts` 안의 값은 못 잡음                                                                                                                                                                                                                               |
| `custom-design-system/no-app-import-in-generic-ui`                                                             | 범용 공용 UI 부품(공용 UI 패키지와, `src/shared/ui`에서 앱 전용 목록 밖의 파일)이 앱 모듈(`@/`)이나 라우터를 import. 앱 전용 목록은 `scripts/lib/ui-boundary-rule.js`의 `APP_ONLY_UI_FILES`, 스토리·테스트는 제외. 본체는 `scripts/lib/`(`DESIGN-SYSTEM-PRINCIPLES.md` §3)                                                                    |
| `custom-design-system/cva-variant-keys`                                                                        | `src/shared/ui`·`packages/ui/src`(스토리·테스트 제외)의 cva `variants`에 `variant`·`size`·`tone` 밖의 축 이름, `variant` 없이 혼자 있는 `tone`. 본체는 `scripts/lib/`, cva 없이 직접 받는 속성 이름은 못 잡음(`DESIGN-SYSTEM-PRINCIPLES.md` §1.4)                                                                                             |
| `custom-design-system/classname-last`                                                                          | `src/shared/ui`·`packages/ui/src`(스토리·테스트 제외)에서 `cn()`의 맨 뒤가 아닌 자리에 둔 `className`, 같은 파일의 cva 함수에 넘긴 `className`·`class`. 본체는 `scripts/lib/`, `className`을 다른 이름으로 넘기면 못 잡음(`DESIGN-SYSTEM-PRINCIPLES.md` §1.4)                                                                                 |
| `custom-design-system/no-use-client`                                                                           | `packages/ui/src` 소스에 적은 `'use client'`. 포장본을 만들 때 `.tsx` 파일에 자동으로 붙는다(`DESIGN-SYSTEM-PRINCIPLES.md` §1.5 "포장본(dist)")                                                                                                                                                                                               |
| `custom-tailwind/no-raw-color`                                                                                 | black/white/명명 팔레트(gray-500 등) 리터럴 색상 클래스 금지 — 토큰 CSS(`packages/ui/src/styles/tokens.css`)·`globals.css` 디자인 토큰 클래스만 허용. 본체는 `scripts/lib/`, 의미 색 이름 안의 마디(`neutral` 등)는 원색으로 보지 않음, 하이픈으로 이어진 유틸리티는 통째로 적음(`DESIGN-SYSTEM.md` §5 "색 이름")                             |
| `custom-tailwind/semantic-color-kind`                                                                          | 의미 색의 종류와 유틸리티의 속성이 어긋난 짝 금지 — 글자 유틸리티에는 `fg`, 배경에는 `bg`, 테두리·링·외곽선·구분선에는 `stroke`로 시작하는 색만. 본체는 `scripts/lib/`, 옛 shadcn 이름과 SVG `fill`·`stroke`는 보지 않음(`DESIGN-SYSTEM.md` §5 "색 이름")                                                                                     |
| `custom-tailwind/no-legacy-color`                                                                              | `src`·`packages/ui/src`·`examples/next/app`(스토리·테스트 포함)에서 지운 옛 shadcn 색 이름 클래스 금지 — 새 의미 색 이름만. 별칭을 2026-12-01에 지워 옛 이름은 CSS를 만들지 않는다. 목록(27개)은 규칙 파일에 고정했고 단위 테스트가 개수와 토큰 목록에 없음을 봄. 본체는 `scripts/lib/`(`DESIGN-SYSTEM.md` §5 "색 이름")                      |
| `custom-tailwind/no-raw-z-index`                                                                               | 숫자 그대로 쓰는 raw `z-*` 유틸리티 금지 — 토큰 CSS(`packages/ui/src/styles/tokens.css`)의 명명된 z-index 토큰만 허용                                                                                                                                                                                                                         |
| `custom-tailwind/no-raw-text-size`                                                                             | px 단위 임의값(bracket) 폰트 크기 유틸리티(`text-[16px]` 등) 금지 — 타이포그래피 역할·스케일 토큰만 허용                                                                                                                                                                                                                                      |
| `custom-tailwind/no-raw-motion`                                                                                | 숫자 시간, Tailwind 기본 곡선 이름, 대괄호·괄호 값의 시간·곡선 클래스 금지 — 시간·곡선 토큰 클래스(`duration-d4`, `ease-enter` 등)만 허용. 본체는 `scripts/lib/`, `delay-*`와 대괄호 속성으로 적은 시간은 못 잡음(`DESIGN-SYSTEM.md` §5 "시간과 곡선")                                                                                        |
| `custom-tailwind/no-raw-shadow`                                                                                | Tailwind 기본 이름(이름 없는 그림자 포함), 대괄호·괄호 값의 그림자 클래스 금지 — 그림자 토큰 클래스(`shadow-s1`~`shadow-s4`)와 `shadow-none`만 허용. 본체는 `scripts/lib/`, 문자열 전체가 `shadow` 한 낱말인 것과 CSS 파일의 `@apply`는 못 잡음(`DESIGN-SYSTEM.md` §5 "그림자")                                                               |
| `custom-tailwind/no-raw-title`                                                                                 | 텍스트 크기+`font-semibold`/`font-bold` 조합(제목처럼 보이는 raw 클래스) 금지 — 제목 역할 토큰이나 예외 주석 필요                                                                                                                                                                                                                             |
| `custom-tailwind/no-classname-template-literal`                                                                | `className`에 템플릿 리터럴(백틱) 사용 금지 — `cn()` 경유 강제                                                                                                                                                                                                                                                                                |
| `import/no-default-export`                                                                                     | default export 금지                                                                                                                                                                                                                                                                                                                           |
| `custom-filename/no-non-ascii-filename`                                                                        | 파일명에 비-ASCII 문자(한글 등) 사용 금지                                                                                                                                                                                                                                                                                                     |
| `custom-import/no-sonner-toast-direct-import`                                                                  | `sonner` 직접 import — `@baechan/ui/lib/toast/toast` 경유 강제                                                                                                                                                                                                                                                                                |
| `custom-import/no-toast-unsafe-class-names`                                                                    | 토스트 옵션 `UNSAFE_classNames`를 토스트 폴더(`packages/ui/src/lib/toast/`) 밖에서 쓰기 금지 — §14                                                                                                                                                                                                                                            |
| `no-restricted-imports` (`src/mocks/handlers/**`)                                                              | MSW 기본 핸들러에서 `msw`의 `http`·`HttpResponse` import 금지 — 스펙 타입 `http`(`src/mocks/http.ts`)와 `MockEnvelopeUtil`만 허용, 스펙 밖 요청은 `http.untyped`(`docs/OPENAPI-CODEGEN.md` §5-5)                                                                                                                                              |
| `no-restricted-imports` (`packages/ui/src/**`)                                                                 | 공용 UI 패키지에서 앱 코드(`@/**`) import 금지(`DESIGN-SYSTEM-PRINCIPLES.md` §1.5)                                                                                                                                                                                                                                                            |
| `custom-import/no-relative-import-except-styles`                                                               | 상대 경로 import(`./`·`../`) 모두 금지 — 규칙 이름과 달리 `.styles.ts`도 예외가 아니다. `src/main.tsx`·`src/app/App.tsx`만 제외                                                                                                                                                                                                               |
| `no-restricted-syntax` (Zustand·날짜·클래스 컴포넌트·빈 본문·smooth 스크롤)                                    | 스토어 `getState()` 직접 호출 금지(셀렉터 훅 강제), `new Date()`/`.getTime()` 직접 사용 금지(`dayjs` 강제), 클래스 컴포넌트 금지, `apiClient.post/put/patch/delete`에 빈 본문 `{}` 넘기기 금지, `behavior: 'smooth'` 직접 쓰기 금지(`ScrollUtil.getBehavior()` 강제 — 동작 줄이기 설정 존중)                                                  |
| `no-restricted-syntax` (정규식 lookbehind)                                                                     | 정규식 lookbehind(`(?<=`·`(?<!`) 금지 — 빌드 타깃 safari14가 몰라(Safari 16.4부터) 옛 Safari에서 그 줄이 SyntaxError. 테스트·`src/mocks`는 Node에서만 돌아 제외                                                                                                                                                                               |
| `no-restricted-syntax` (react-hook-form `watch()`)                                                             | props로 받은 `form`의 `watch()`까지 금지 — `incompatible-library`는 `useForm()`의 반환값만 알아봐 놓친다. 값은 `useWatch`, 변경 구독은 `form.subscribe`(§16)                                                                                                                                                                                  |
| `no-restricted-syntax` (HTML 직접 넣기)                                                                        | `dangerouslySetInnerHTML`·`innerHTML`·`outerHTML` 대입·`insertAdjacentHTML()` 금지 — 문자열 속 마크업이 해석돼 XSS. 값은 JSX 텍스트로 넘기고, 꼭 필요하면 그 줄에 `eslint-disable-next-line no-restricted-syntax -- <이유>`. 테스트·`src/mocks`는 제외                                                                                        |
| `no-restricted-syntax` (실행만 시키는 로컬 import)                                                             | `import './x'`·`import '@/x'`처럼 값을 받지 않는 로컬 import 금지(CSS 제외) — `vite.config.ts`가 `src`를 부작용 없음으로 봐서 운영 빌드에서만 빠진다. 쓰는 값을 import하고, 꼭 필요하면 `vite.config.ts` 규칙에 예외를 더한 뒤 그 줄에 `eslint-disable-next-line`. 테스트·`src/mocks`는 제외                                                  |
| `no-restricted-syntax` (조회 훅 이름)                                                                          | `useFetch…`·`useSuspenseFetch…`로 시작하는 훅, `useInfiniteQuery`·`useSuspenseInfiniteQuery`를 부르는데 `InfiniteQuery`로 끝나지 않는 훅 — §18 "조회 훅 이름 각주"                                                                                                                                                                            |
| `no-restricted-syntax` (`matchMedia` px)                                                                       | `matchMedia`에 px 경계 쓰기 금지 — `MOBILE_MEDIA_QUERY`·`DESKTOP_MEDIA_QUERY`(`src/shared/config/const.ts`)나 rem 단위만                                                                                                                                                                                                                      |
| `no-restricted-syntax` (뒤로가기 직접 처리)                                                                    | `CloseWatcher`, `history.pushState`·`replaceState`, `popstate` 리스너, `state`에 직접 적은 `…Open` 키, 정한 세 곳 밖의 `createBackClosableOverlayState` 금지 — `useBackClosableOverlay`·`RouterEvents.onPop`을 쓴다([`BACK-NAVIGATION.md`](./BACK-NAVIGATION.md)). 테스트·`src/mocks`는 제외                                                  |
| `no-restricted-syntax` (JSX 안 상대 시간)                                                                      | JSX에서 `DateUtil.formatRelative…`를 바로 계산하기 금지 — 시간이 지나도 글자가 멈춘다. `RelativeTime`을 쓴다                                                                                                                                                                                                                                  |
| `no-restricted-properties`·`no-restricted-globals` (창 폭)                                                     | `innerWidth`·`outerWidth` 읽기 금지 — 폭 판정은 `matchMedia`로 한다                                                                                                                                                                                                                                                                           |
| 파일명 규칙                                                                                                    | `*.api.ts`·`*.queries.ts`·`*.schema.ts`·`config/`·`utils/` 등 세그먼트별 파일명 패턴                                                                                                                                                                                                                                                          |
| `custom-a11y/clickable-needs-interactive-element`                                                              | `div`/`span`에 `onClick`만 달기 — `role="button"` 없이는 금지                                                                                                                                                                                                                                                                                 |
| `jsx-a11y/*` (`eslint-plugin-jsx-a11y` `flatConfigs.recommended`)                                              | 이름 없는 이미지, 빈 주소 링크, 역할에 맞지 않는 ARIA 속성 등 — 스토리·테스트·예제 앱까지 본다. 규칙은 HTML 요소 이름만 알아보므로 `Button`·`Input`처럼 받은 속성을 그대로 넘기는 부품과 `alt`를 이미지에 넘기는 부품을 `eslint.config.js`의 `settings`에서 그 요소에 잇는다. `no-autofocus`는 끈다. 6.10.2는 ESLint 9까지 지원한다           |
| `curly` (`['error', 'all']`)                                                                                   | 인라인 `if`문 (`if (x) return;`) — 항상 중괄호 블록 강제                                                                                                                                                                                                                                                                                      |
| `@stylistic/padding-line-between-statements`                                                                   | 논리 그룹 사이에 빈 줄 없음 — 제어문 앞뒤, `return` 앞, 변수 선언 묶음 뒤. `files`를 적지 않아 테스트·e2e·스크립트를 포함한 모든 JS·TS에 걸리고 `--fix`가 채운다                                                                                                                                                                              |
| `import/no-cycle`                                                                                              | 순환 참조(A→B→A) 금지 — 동작하려면 `eslint.config.js`의 리졸버 설정 3개가 함께 필요, 그 주석 참고                                                                                                                                                                                                                                             |
| `custom-route/no-hardcoded-route-path`                                                                         | `navigate()`·`window.location.href`·JSX `to=`에 경로 문자열 직접 쓰기 금지 — `ROUTES_PATHS.*`만 허용. 문자열 리터럴만 검사하고 템플릿 리터럴(`` `/post/${id}` ``)은 잡지 못한다                                                                                                                                                               |
| `custom-storybook/title-matches-path`                                                                          | 스토리 `title`이 파일 경로에서 계산한 값과 다르거나 없음 — 형식은 §18 "Storybook 스토리"                                                                                                                                                                                                                                                      |
| `custom-storybook/no-story-name`                                                                               | 스토리 객체에 `name`을 씀 — 사이드바 이름은 export 이름만(§18 "Storybook 스토리")                                                                                                                                                                                                                                                             |
| `storybook/*` (`eslint-plugin-storybook` `flat/recommended`)                                                   | 공식 Storybook 규칙 — export PascalCase, default export, play 함수, `.storybook/main.ts`의 미설치 addon 등                                                                                                                                                                                                                                    |
| `react-hooks/*` (v7 recommended)                                                                               | React 공식 hooks 규칙 위반(`rules-of-hooks`·`refs`·`set-state-in-effect`·`purity` 등) — 기존 위반은 `eslint-suppressions.json`에 기록돼 새 코드만 막는다. `useForm()`의 `watch()`는 `incompatible-library`가 막는다 — 있으면 컴파일러가 그 훅 분석을 멈춰 위 규칙이 그 훅 전체에서 돌지 않는다(값은 `useWatch`, 변경 구독은 `form.subscribe`) |
| `vitest/no-focused-tests`·`vitest/no-disabled-tests`·`playwright/no-focused-test`·`playwright/no-skipped-test` | 단위 테스트(`src/**/*.{test,spec}.{ts,tsx}`)·e2e(`e2e/**/*.ts`)에 `.only`·`.skip`(e2e는 `fixme`·본문 안 조건부 `test.skip`도) 남기기 금지 — 정당한 예외는 그 줄에 `eslint-disable-next-line <규칙> -- <이유>`. vitest의 `it.skipIf`·`runIf`는 못 잡는다                                                                                       |
| `entities-cross-import-only-via-x` (dependency-cruiser)                                                        | entity가 다른 entity를 `@x/` 공개 표면 없이 직접 import — 테스트 파일은 예외(§5의 `@x` 표기 참고)                                                                                                                                                                                                                                             |
| `features-widgets-no-cross-slice-import` (dependency-cruiser)                                                  | features·widgets 슬라이스가 같은 레이어의 다른 슬라이스를 import — 위층이 `render<대상>` 함수로 넘긴다(§26). 테스트 파일은 예외(실제 앱의 위층 역할을 대신해 다른 슬라이스 UI를 직접 넘긴다)                                                                                                                                                  |
| `component-recipe-only-in-own-component` (dependency-cruiser)                                                  | 부품 레시피(`packages/ui/src/recipes/`)를 이름이 다른 부품 파일이 import(`DESIGN-SYSTEM.md` §5 "부품 토큰")                                                                                                                                                                                                                                   |
| `component-recipe-not-outside-components` (dependency-cruiser)                                                 | 부품 레시피를 공용 UI 부품 파일 밖(앱 코드·스토리·테스트 등)에서 import                                                                                                                                                                                                                                                                       |
| `no-non-package-json` (dependency-cruiser)                                                                     | `package.json`에 없는 패키지 import — `.npmrc`가 `shamefully-hoist=true`라 pnpm이 못 막는다                                                                                                                                                                                                                                                   |
| `not-to-dev-dep` (dependency-cruiser)                                                                          | production 코드에서 devDependency import — 테스트·스토리·`src/test`·`src/mocks`·`.d.ts`와 `QueryProvider.tsx`(devtools)는 예외                                                                                                                                                                                                                |
| `not-to-unresolvable` (dependency-cruiser)                                                                     | 디스크에서 찾을 수 없는 모듈 import — 해석에 실패한 import는 `no-non-package-json` 판정을 조용히 건너뛰기 때문에 함께 막는다                                                                                                                                                                                                                  |

**문서 규칙에서 린트로 올린 경위**

- **`dayjs` 강제(`no-restricted-syntax`)** — 2026-03-15에 "날짜는 `dayjs`" 규칙을 문서에만 적어 둔 뒤 5개월간 위반이 잡히지
  않았다(2026-08-12에 쓴 `useRecentFolders.ts`, 지금의 `src/entities/bookmark/folder/hooks/useRecentBookmarkFolders.ts`).
  2026-09-08에 ESLint로 올렸다.
- **`react-hooks/*`** — 2026-10-04 외부에서 받은 "`memo`·`useCallback`을 붙이라"는 분석이 실제 코드(자식이 `memo`가 아니고
  라우터를 구독)와 맞지 않았던 것을 계기로 공식 hooks 규칙을 error로 켜고, #315~#320에서 기존 위반 52건을 정리했다.
- **`@stylistic/padding-line-between-statements`** — "제어문 앞뒤에 빈 줄" 규칙을 문서에만 적어 둔 동안 2,558곳 중 307곳이
  어긋나 있었다(2026-12-17, 모든 JS·TS를 이 규칙으로 검사해 센 값). 같은 날 `return` 앞과 변수 선언 뒤까지 넓혀 ESLint로
  올리고, 기존 코드는 `--fix`로 모두 맞췄다. Prettier는 있는 빈 줄을 유지만 해서 이 일을 대신하지 못한다
  ([계획](./plans/2026-12-17-blank-line-lint.md)).

---

## 3. Directory Structure

```
src/
├── main.tsx                     # 앱 진입점
├── vite-env.d.ts                # 전역 타입 선언
│
├── app/                          # 앱 초기화, providers, routing
│   ├── App.tsx                   # 최상위 App 컴포넌트
│   ├── globals.css               # 앱 전용 토큰(카테고리·사이드바 등) + 패키지 토큰 CSS import
│   ├── hooks/                    # useLeaveOnMemberChange — 다른 회원으로 바뀌면 쓰는 중이거나 보호 화면일 때
│   │                             # 쓰던 글을 버리고 /post로(RootLayout에서 1회 호출, AUTH.md §8-I)
│   │                             # useFcmForegroundMessage·useServiceWorkerMessage — 앱 안 알림 토스트와 서비스 워커의
│   │                             # 메시지를 받는다. 누르면 features/comment/open으로 이동(FCM-PUSH-NOTIFICATION.md §5)
│   │                             # useScreenTitle — 브라우저 탭 제목
│   ├── providers/                # AuthProvider, QueryProvider, RouterProvider, ThemeProvider,
│   │                             # UiTextsProvider(공용 UI 부품이 스스로 넣는 글자를 TEXTS에서 뽑아 넘긴다)
│   ├── routes/                   # 라우트 설정, ProtectedRoute, RouteErrorBoundary, route-handle.ts(RouteHandle 타입)
│   │   └── layouts/              # AppShellLayout, ProtectedLayout, PublicLayout, RootLayout
│   ├── layouts/
│   │   └── app-layout/           # AppLayout — nav shell. app/routes/layouts/AppShellLayout.tsx가 감싸 렌더
│   └── ui/                       # AccountUpdateLoadingToast — 계정 수정 뮤테이션 진행 상태
│                                 # 헤드리스 옵저버(App.tsx 최상단에 마운트. 2026-10-03부터 게시글
│                                 # 등록·수정은 관찰하지 않고 계정 수정만 본다)
│
├── pages/                        # 라우팅 진입점 — widgets/features 조합. hooks/ 세그먼트만 허용
│   ├── post/                     # PostFeedPage, PostDetailPage, PostEditPage, PostSubmitPage
│   │   └── hooks/                # usePostDetail
│   ├── auth/                     # LoginPage, SignUpPage, ForgotPasswordPage, ResetPasswordPage, VerifyEmailPage
│   ├── bookmark/                 # BookmarkPage
│   │   └── hooks/                # useBookmarkPage, useHeldBookmarkRegions
│   ├── myaccount/                # MyAccountPage
│   ├── mycomment/                # MyCommentPage
│   ├── notification/             # NotificationPage
│   ├── version/                  # VersionPage
│   ├── whatsnew/                 # WhatsNewPage ("새로운 기능" 화면)
│   │   └── hooks/                # useWhatsNewPage
│   ├── guidelines/               # GuidelinesPage ("운영 원칙" 화면)
│   ├── 403/                      # ForbiddenPage
│   ├── 404/                      # NotFoundPage
│   └── 500/                      # ServerErrorPage
│
├── widgets/                      # 복합 UI 블록 — 도메인 그룹 → 슬라이스
│   ├── post/
│   │   ├── post-list/
│   │   │   ├── hooks/            # usePostList, usePostListFilter, usePostFeedPrefetch, usePostListLoginGate
│   │   │   ├── ui/               # PostList, PostListFilter, PostCardSkeleton
│   │   │   └── utils/            # search-parser, post-list-payload
│   │   └── post-card/
│   │       ├── config/           # post-card-grid.const.ts, post-row-grid.const.ts (목록에는 페이지가 넘김)
│   │       ├── hooks/            # usePostCard
│   │       └── ui/               # PostCard, PostRow(북마크 한 줄), PostMenu(둘이 함께 쓰는 ⋮)
│   ├── comment/
│   │   ├── comment-list/
│   │   │   ├── hooks/            # useCommentList, useNewCommentNotice
│   │   │   └── ui/               # CommentList, CommentItem, CommentItemSkeleton, NewCommentsButton
│   │   └── my-comment-list/
│   │       ├── hooks/            # useMyCommentList, useMyCommentCard
│   │       └── ui/               # MyCommentList, MyCommentCard, MyCommentCardSkeleton
│   ├── bookmark/
│   │   ├── bookmark-post-list/{hooks,ui}  # useBookmarkPostList, BookmarkPostList
│   │   ├── bookmark-search/{hooks,ui}     # useBookmarkSearch, BookmarkSearch
│   │   ├── post-folder-dialog/ui/         # PostBookmarkFolderDialogHost — 카드 북마크 창 호스트 조립(§26, RootLayout이 lazy로 하나 둔다)
│   │   └── folder-nav/{hooks,ui}         # useBookmarkFolderSidebar 외 7개, BookmarkFolderSidebar, MobileBookmarkFolderList, BookmarkFolderNameSheet
│   ├── notification/
│   │   ├── notification-bell/{hooks,ui}  # useNotificationBell, NotificationBell
│   │   └── notification-list/{hooks,ui}  # useNotificationList, NotificationList, NotificationItem, NotificationListSkeleton
│   └── layout/
│       ├── navbar/
│       │   ├── hooks/            # useRecentSearches, useNavbarSearch, useDelayedLogout, useMobileSearchPanel
│       │   ├── ui/               # Navbar, NavbarSearch, MobileNavbarSearch, RecentSearchPanel, RecentSearchDropdown, ShortcutDialogMenuItem, WhatsNewMenuItem
│       │   └── utils/            # recent-search-combobox
│       ├── bottom-tab-bar/ui/
│       ├── sidebar/
│       │   └── ui/               # Sidebar
│       ├── shortcut-dialog/      # 단축키 도움말 창 — RootLayout이 마운트한다(§32)
│       │   ├── hooks/            # useShortcutDialog, useOpenShortcutDialogByKey
│       │   └── ui/               # ShortcutDialog
│       └── login-dialog/         # LoginDialog(2026-09-29 features/auth/login에서 이동 —
│           │                     # RootLayout이 마운트하는 전역 모달, Navbar·Sidebar·
│           │                     # BottomTabBar와 같은 자리. 2026-09-30 LoginModal에서 개명)
│           ├── hooks/            # useLoginDialog
│           └── ui/               # LoginDialog
│
├── features/                     # 사용자 상호작용 — 도메인 그룹 → 액션 슬라이스
│   ├── post/
│   │   ├── create/{hooks,ui}     # useCreatePost, usePostCreateBookmarkFolderField, CreatePostForm, PostCreateBookmarkFolderField
│   │   ├── update/{hooks,ui,utils} # useUpdatePost, UpdatePostForm, PostUpdateUtil(바꾼 칸 고르기)
│   │   ├── delete/hooks          # useDeletePost
│   │   ├── memo/{hooks,ui}       # useOpenPostMemoDialog, usePostMemoForm, GlobalPostMemoDialog(RootLayout이 마운트)
│   │   └── like/{hooks,ui}       # useLikePost, LikePostButton
│   ├── comment/
│   │   ├── create/{hooks,ui}     # useCreateComment, useCommentComposer, useCopiedPostLinkSuggestion, CommentForm, CommentComposer
│   │   ├── update/{hooks,ui}     # useUpdateComment, CommentEditForm
│   │   ├── delete/hooks          # useDeleteComment
│   │   ├── open/hooks            # useOpenNotifiedComment(알림이 알려 준 댓글을 새로 받고 이동)
│   │   └── like/{hooks,ui}       # useLikeComment, LikeCommentButton
│   ├── auth/
│   │   ├── login/{hooks,ui}      # useLogin, LoginForm
│   │   ├── signup/{hooks,ui}     # useSignUp, useAvailabilityCheck, SignUpForm, GuidelinesAgreementField
│   │   ├── email-verification/{hooks,ui}  # 이메일 인증 확인
│   │   ├── password-change/{hooks,ui}     # 로그인 상태에서 비밀번호 변경
│   │   ├── logout-all/{hooks,ui}          # 모든 기기에서 로그아웃
│   │   └── password-reset/{hooks,ui}      # 비밀번호 찾기(재설정)
│   ├── account/
│   │   ├── update/{hooks,ui}     # useUpdateAccount, UpdateAccountForm
│   │   └── delete/{hooks,ui}     # 계정 삭제
│   ├── notification/
│   │   └── read/hooks            # useMarkNotificationsSeen, useReadListedNotifications
│   ├── appeal/
│   │   └── create/{hooks,ui}     # 숨긴 글·댓글의 안내와 다시 봐 달라고 하는 창, GlobalAppealDialog(RootLayout이 마운트)
│   ├── report/
│   │   └── create/{hooks,ui}     # ReportMenuItem, useReportForm, GlobalReportDialog(RootLayout이 마운트)
│   └── bookmark/                 # 2026-09-08 post/bookmark에서 승격 — entities/widgets/pages와
│       │                         # bookmark 도메인 그룹을 통일(FSD nukeapp 사례 참고)
│       ├── toggle/{hooks,ui,utils} # useBookmarkFolders, useBookmarkPostButton, usePostCardBookmarkFolderDialog,
│       │                         # useGlobalPostBookmarkFolderDialog, BookmarkReturnFocusUtil, BookmarkPostButton,
│       │                         # GlobalPostBookmarkFolderDialog(카드 밖 호스트, 2026-11-03), postBookmarkFolderDialog.store,
│       │                         # PostCardBookmarkFolderDialog(2026-09-08, entities의
│       │                         # BookmarkFolderSelectDialog와 이름이 겹쳐 호출 맥락(PostCard)
│       │                         # 접두사를 붙여 개명. 2026-09-30 …Modal→…Dialog 재개명)
│       ├── rename/{hooks,ui}     # useRenameBookmarkFolder, BookmarkFolderTitle
│       └── select/{hooks,ui}     # useBookmarkFolderSelect, useNewFolderInput, useScreenKeyboardOpen, BookmarkFolderSelectDialog — toggle·
│                                 # post/create 두 feature가 공유하는 폴더 선택 UI. entities/ui는
│                                 # 시각적 표현만 담아야 하는데 CRUD 인터랙션이라 여기로 이동.
│                                 # 두 feature는 이 창을 import하지 않고 위층(PostBookmarkFolderDialogHost·PostSubmitPage)이
│                                 # renderFolderSelect로 넘긴다(§26, 2026-10-03)
│
├── entities/                     # 비즈니스 엔티티 — data layer + basic display
│   ├── post/
│   │   ├── @x/                   # comment·account·auth·bookmark·interaction·appeal·report 각각에 공개하는 표면
│   │   ├── api/                  # post.api.ts, post.keys.ts, post.queries.ts
│   │   ├── model/                # post.dto.ts(응답 타입) + post.schema.ts(폼 검증)
│   │   ├── config/                # post.const.ts (POST_PAGE_SIZE) + post.contract.ts (메모 길이)
│   │   ├── hooks/                # useLinkPreview (등록·수정 폼의 작성 중 링크 미리보기 조회), useSharedTextUrlSplit,
│   │   │                         # useRemoveErroredPostDetailOnLeave·useRemoveErroredPostsOnLeave(§13)
│   │   ├── ui/                   # LinkPreviewCard (링크 미리보기 카드)
│   │   └── utils/                # post.util.ts (PostUtil.resolveSubmitError — 등록·수정 실패 분류)
│   ├── comment/
│   │   ├── @x/                   # account·interaction·post·appeal·report에 공개하는 표면
│   │   ├── api/                  # comment.api.ts, comment.keys.ts, comment.queries.ts
│   │   ├── model/                # comment.dto.ts(응답 타입) + comment.schema.ts(폼 검증)
│   │   ├── hooks/                # useRemoveErroredCommentsOnLeave·useRemoveErroredMyCommentsOnLeave(§13)
│   │   ├── utils/                # comment.util.ts (estimateCommentPayloadBytes)
│   │   └── config/                # comment.const.ts (MAX_COMMENT_CONTENT_BYTES 외) + comment.contract.ts (MAX_COMMENT_IMAGES)
│   ├── interaction/
│   │   ├── api/                  # interaction.api.ts, interaction.keys.ts, interaction.queries.ts (keys.ts에는 mutationKey와
│   │   │                         # 실패 시 무효화 handle*Failure만 있고 자체 쿼리 키는 없다 — 캐시 키는 post/comment/folder의 @x로 가져다 씀)
│   │   └── model/                # interaction.dto.ts(응답 타입)
│   ├── bookmark/                 # entities 최초의 그룹 폴더 — folder라는 이름만으로 북마크
│   │   │                         # 폴더인지 불분명했던 문제를 features/widgets와 같은 방식으로 해소
│   │   └── folder/
│   │       ├── @x/               # account·interaction·post에 공개하는 표면
│   │       ├── api/              # bookmark-folder.api.ts, bookmark-folder.keys.ts, bookmark-folder.queries.ts
│   │       ├── model/            # bookmark-folder.dto.ts(응답 타입) + bookmark-folder.schema.ts(폼 검증)
│   │       ├── config/           # bookmark-folder.const.ts (RECENT_BOOKMARK_FOLDER_COUNT) + bookmark-folder.contract.ts (이름 길이)
│   │       ├── utils/            # bookmark-folder.util.ts (pickRecentFolders)
│   │       └── hooks/            # useRecentBookmarkFolders.ts (순수 데이터 파생 훅이라 entities에 남는다 —
│   │                             # 인터랙션 UI는 features/bookmark/select/로 이동. 2026-09-21 기준
│   │                             # 소비처는 모달(BookmarkFolderSelectDialog) 1곳 — 상시 마운트 화면은
│   │                             # 세션 경계가 없어 이 훅 대신
│   │                             # widgets/bookmark/folder-nav/hooks/useFolderSections.ts가
│   │                             # bookmark-folder.util.ts를 직접 호출), useBookmarkFolderNameSearch,
│   │                             # useScrollToCreatedBookmarkFolder
│   ├── category/
│   │   ├── api/                  # category.api.ts, category.keys.ts, category.queries.ts
│   │   ├── model/                # category.dto.ts(응답 타입). category.schema.ts는 기존 import 경로 호환용 re-export만
│   │   ├── config/               # category.const.ts (CATEGORY_COLOR_CLASSNAME 외)
│   │   └── hooks/                 # useCategoryOptions — 등록·수정 폼 + 목록 검색 카드가 공유
│   ├── auth/                     # 인증(로그인·로그아웃·회원가입·세션) 전용
│   │   ├── @x/                   # account에 공개하는 표면(상수만 — auth.schema가 account.schema를 읽어 스키마를 공개하면 순환이 된다)
│   │   ├── api/                  # auth.api.ts, auth.keys.ts, auth.queries.ts
│   │   ├── model/                # auth.dto.ts(응답 타입) + auth.schema.ts (loginSchema, createAccountSchema 등)
│   │   ├── config/               # auth.const.ts (PASSWORD_REQUIREMENTS) + auth.contract.ts (PASSWORD_MIN·MAX_LENGTH, PASSWORD_ASCII_PATTERN)
│   │   ├── utils/                # auth.util.ts (PasswordUtil — 비밀번호 조건 판정)
│   │   ├── ui/                   # PasswordRequirementList, PasswordConfirmMessage, PasswordFieldNotice
│   │   └── hooks/                 # useAuth, useAppInitialization, useAuthGuard, useAuthEpochSync, useProtectedNavigate, usePasswordFieldsFeedback, useCurrentPasswordFeedback, useCapsLock, useSignedOutNotice
│   ├── account/                  # 내 계정 프로필(닉네임·이미지·이메일) 조회·수정 전용
│   │   ├── @x/                   # auth·report에 공개하는 표면
│   │   ├── api/                  # account.api.ts, account.keys.ts, account.queries.ts
│   │   ├── model/                # account.dto.ts(응답 타입) + account.schema.ts (updateAccountSchema 등)
│   │   ├── config/               # account.contract.ts (NICKNAME_MIN·MAX_LENGTH·PATTERN)
│   │   └── hooks/                 # useAccount
│   ├── notification/             # 받은 알림
│   │   ├── api/                  # notification.api.ts, notification.keys.ts, notification.queries.ts
│   │   ├── model/                # notification.dto.ts(응답 타입)
│   │   ├── config/               # notification.const.ts
│   │   └── hooks/                # useRemoveErroredNotificationsOnLeave(§13)
│   ├── appeal/{api,model,config,utils}  # 숨긴 내 글·댓글을 다시 봐 달라고 한 상태
│   ├── report/{api,model,config,utils}  # 처리 전인 내 신고, 신고 보내기
│   └── user/                     # 공개 사용자 표현 전용(게시글·댓글 작성자 등, 데이터 조회 없음)
│       └── ui/                   # UserAvatar
│
└── shared/                       # 순수 유틸, UI 원자, API client, config
    ├── api/
    │   ├── client.ts             # HTTP 클라이언트 (apiClient) — fetch 기반, axios 아님
    │   ├── spec-client.ts        # specClient — 스펙 경로가 요청·응답 타입을 정하는 apiClient 래퍼(*.api.ts는 이것만)
    │   ├── spec-types.ts         # specClient가 쓰는 경로→요청·응답 타입 헬퍼(타입만)
    │   ├── fcm.api.ts             # fcmApi — FCM 토큰 등록
    │   └── generated/            # openapi.json(스펙 스냅샷) + openapi.gen.ts(생성 타입) — 커밋됨, 직접 편집 금지
    ├── config/
    │   ├── texts.ts               # 모든 UI 문자열 (TEXTS)
    │   ├── whats-new-entries.ts   # "새로운 기능" 화면의 글 — 첫 로딩에 싣지 않으려고 TEXTS와 나눔
    │   ├── whats-new.ts           # LATEST_WHATS_NEW_ID — 메뉴의 점이 읽는 최신 기능 id
    │   ├── guidelines.ts          # "운영 원칙" 화면의 글과 시행일 — whats-new-entries.ts와 같은 이유로 나눔
    │   ├── api.ts                 # API 엔드포인트 상수 (API_ENDPOINTS — client.ts 인증 판별·테스트용, *.api.ts는 specClient)
    │   ├── route-paths.ts         # 라우트 경로 상수 (ROUTES_PATHS)
    │   ├── build-info.ts          # BUILD_INFO — 이 번들이 빌드된 커밋(빌드타임 주입)
    │   ├── image-format.ts        # UPLOAD_IMAGE_MIME_TYPES — 업로드 허용 이미지 형식
    │   ├── nav-items.ts
    │   ├── storage-keys.ts
    │   ├── back-closable-overlay.ts # 뒤로가기로 닫히는 오버레이 등록부(BACK-NAVIGATION.md)
    │   ├── const.ts
    │   └── error-code.ts          # SERVER_ERROR_CODE
    ├── hooks/                     # 재사용 훅 (useDebounce, useIntersectionObserver, usePullToRefresh 등)
    ├── image/                     # 이미지 고르기·줄이기·올리기: useImageAttachments, useImageUploadStates, uploadImageAndGetUrl(리사이즈 + uploadApi 조합),
    │                               # upload.api.ts(uploadApi — 업로드 주소 발급 + PUT + 검사 결과 확인 요청), resizeImage, imageFormat, supabaseImage
    ├── lib/                       # 외부 라이브러리에 붙는 코드만
    │   ├── react-query/
    │   │   └── config/                 # queryClient.ts(중앙 QueryClient 인스턴스), error-toast.ts(resolveErrorToast), retry-policy.ts(shouldRetryQuery·shouldRetryIdempotentMutation),
    │   │                               # mutation-auth-epoch.ts(assertMutationAuthEpochUnchanged — §11 6번)
    │   └── firebase/, router/(React Router), virtual/(TanStack Virtual)
    ├── shortcut/                  # 단축키 등록부(shortcuts.ts)와 그것을 읽는 shortcut.util, useShortcut, useShortcutHint(§32)
    ├── store/                     # appVersion, auth, copiedPostLink, hideBots, loginDialog, notifiedComments, sidebar, unsavedChanges (.store.ts)
    ├── types/
    │   └── common.type.ts
    ├── ui/
    │   ├── elements/              # 앱 전용 부품만(AppErrorFallback, AsyncBoundary, MarkdownContent, QueryErrorFallback, ShortcutHint). 범용은 packages/ui
    │   │   └── dialog/            # alert-dialog/RouteAlertDialogs, image-viewer/GlobalImageViewer·imageViewer.store
    │   └── tokens/                 # DesignTokens.stories.tsx(디자인 토큰 스토리만)
    └── utils/                     # auth, auth-epoch, build-info, chunk-reload, common, date, error, form, idempotency-key, logout-grace, number, platform, storage, text, url, version, whats-new (.util.ts)
```

범용 공용 UI 부품은 모두 `src` 밖의 저장소 안 패키지 `packages/ui`(`@baechan/ui`)에 있다(2026-11-20 분리 리허설로 시작해
2026-12-15에 다 옮겼다). `src/shared/ui`에는 앱 전용 부품만 남는다. 앱은
`@baechan/ui/<폴더>/<파일>`로 import하고, 패키지 안에서는 `@/`와 앱 코드를 import하지 않는다(경계와 옮긴 기준은
[DESIGN-SYSTEM-PRINCIPLES.md](DESIGN-SYSTEM-PRINCIPLES.md) §1.5).

```
packages/ui/
├── package.json                 # @baechan/ui — 이 저장소에는 TS 원본, 밖에는 포장본(dist)을 내보낸다(exports)
├── vite.config.ts               # 포장본(dist)의 JS 빌드. 타입 선언은 tsconfig.build.json
├── vitest.config.ts             # 앱 setup 없이 도는 패키지 전용 테스트 프로젝트(src/test/setup.ts)
├── tokens/                      # 토큰 원본(DTCG 형식 JSON, 사람이 고친다). 고친 뒤 저장소 루트에서 pnpm tokens
├── scripts/build-tokens.js      # 원본 → styles/tokens.gen.css, generated/tokens.gen.ts, recipes/*.recipe.gen.ts (DESIGN-SYSTEM.md §5)
├── scripts/check-dist.js        # 포장본 검사(pnpm pack:ui)
└── src/
    ├── atoms/                   # CVA 기반 Shadcn 기본 컴포넌트
    ├── elements/                # 조합 컴포넌트, form/(React Hook Form 입력칸), dialog/(확인창·시트·이미지 확대 창)
    ├── layouts/                 # AuthLayout, ErrorLayout
    ├── lib/                     # tailwind/utils.ts(cn), toast/(sonner 래퍼 — 직접 import 금지), image/failedImageCache.ts,
    │                            # hooks/, scroll/, config/, form/, format/, text/, types/(부품이 쓰는 훅·상수·함수)
    ├── texts/                   # UiTexts 타입, UiTextsProvider·useUiTexts, 한국어 묶음 KO_UI_TEXTS
    │                            # (부품이 스스로 넣는 글자 — DESIGN-SYSTEM-PRINCIPLES.md §1.2)
    ├── generated/tokens.gen.ts  # 생성된 토큰 목록(직접 고치지 않는다). @baechan/ui/tokens로 import
    ├── recipes/                 # 생성된 부품 레시피(직접 고치지 않는다). 같은 이름의 부품 파일만 import한다(§2)
    ├── test/                    # 패키지 테스트의 setup.ts·render.tsx
    └── styles/
        ├── tokens.css           # 생성 CSS를 가져오고, 손으로 쓰는 규칙(기본 테두리·커서·동작 줄이기)과 tw-animate-css를 둔다.
        │                        # 앱 globals.css가 @baechan/ui/styles.css로 import
        └── tokens.gen.css       # 생성된 범용 토큰 선언(색·반경·z-index·글자 크기·다크). 직접 고치지 않는다
```

이 패키지를 다른 프로젝트에서 받아 쓰는 모습을 확인하는 예제 앱이 `examples/next`에 있다(2026-11-23). 앱 코드(`src/`)를 가져다
쓰지 않고, 배포되지도 않는다. 받는 쪽이 하는 일과 실행 명령은 [DESIGN-SYSTEM-PRINCIPLES.md](DESIGN-SYSTEM-PRINCIPLES.md) §1.5
"예제 앱"이 정본이다.

```
examples/next/                   # @baechan/ui-example — Next.js App Router + React 19
├── package.json                 # @baechan/ui를 복사본으로 깐다(dependenciesMeta.injected)
├── next.config.ts
└── app/
    ├── globals.css              # tailwindcss 다음에 패키지 CSS 한 줄
    ├── layout.tsx, page.tsx     # 서버 컴포넌트(부품 두 개를 직접 그린다)
    ├── providers.tsx            # 클라이언트 경계 — 테마·문구·툴팁 Provider, Toaster
    └── showcase.tsx             # 클라이언트 경계 — 이벤트 함수를 넘기거나 훅을 쓰는 예
```

레이어에 속하지 않는 최상위 디렉터리도 있다 — `src/mocks/`(MSW `handlers/`·`fixtures/`),
`src/test/`(Vitest `setup.ts`·`utils.tsx`, 계약 테스트 헬퍼 `openapi-spec.ts`), `src/types/`(전역 타입 선언), `src/main.tsx`(앱
진입점). ESLint `no-restricted-imports`의 레이어 5블록(줄 번호는 §2 관례대로 생략 — `grep -n
"no-restricted-imports" eslint.config.js`로 찾는다)은
`shared`/`entities`/`features`/`widgets`/`pages` 5개 레이어 디렉터리만 `files`로 잡아 이
넷은 대상 밖이다(2026-09-09 문서-코드 정합성 감사 중 재확인. 같은 rule key의 나머지 블록은
레이어와 무관하게 `src/mocks/handlers/**`의 msw import와 `packages/ui/src/**`의 `@/` import를 막는다 — §2 표) — `mocks`·`types`는 실제로
상위 레이어를 import하는 코드가 없고, `main.tsx`가 `@/app/*`를 import하는 건 진입점이
최상위 레이어(app)를 부트스트랩하는 정상 패턴이라 애초에 레이어 규칙 대상이면 안 된다.

---

## 4. 현재 Entities & Widgets

| Entity         | 위치                        | 설명                               |
| -------------- | --------------------------- | ---------------------------------- |
| `post`         | `entities/post/`            | 포스트 CRUD + 쿼리                 |
| `comment`      | `entities/comment/`         | 댓글 CRUD + 쿼리                   |
| `interaction`  | `entities/interaction/`     | like/bookmark optimistic update    |
| `folder`       | `entities/bookmark/folder/` | 북마크 폴더 CRUD + 쿼리            |
| `category`     | `entities/category/`        | 카테고리 옵션 조회                 |
| `auth`         | `entities/auth/`            | 로그인·로그아웃·회원가입·세션 복원 |
| `account`      | `entities/account/`         | 내 계정 프로필 조회·수정           |
| `user`         | `entities/user/`            | 공개 사용자 표현(UserAvatar)       |
| `notification` | `entities/notification/`    | 알림함 목록·숫자·확인·읽음         |
| `appeal`       | `entities/appeal/`          | 숨긴 내 글·댓글의 이의 상태·보내기 |
| `report`       | `entities/report/`          | 처리 전인 내 신고·신고 보내기      |

| Widget               | 위치                                      | 설명                                                         |
| -------------------- | ----------------------------------------- | ------------------------------------------------------------ |
| `post-list`          | `widgets/post/post-list/`                 | 포스트 목록 (무한스크롤 + 검색)                              |
| `post-card`          | `widgets/post/post-card/`                 | 포스트 카드와 북마크 한 줄 (모든 액션: like, bookmark, 관리) |
| `comment-list`       | `widgets/comment/comment-list/`           | 댓글 목록 (댓글 아이템 + 생성 폼)                            |
| `my-comment-list`    | `widgets/comment/my-comment-list/`        | 내가 쓴 댓글 목록                                            |
| `navbar`             | `widgets/layout/navbar/`                  | 네비게이션 바                                                |
| `bottom-tab-bar`     | `widgets/layout/bottom-tab-bar/`          | 모바일 하단 탭바                                             |
| `sidebar`            | `widgets/layout/sidebar/`                 | 사이드바                                                     |
| `login-dialog`       | `widgets/layout/login-dialog/`            | 로그인 모달 (RootLayout이 마운트하는 전역 모달)              |
| `bookmark-post-list` | `widgets/bookmark/bookmark-post-list/`    | 북마크 포스트 목록                                           |
| `bookmark-search`    | `widgets/bookmark/bookmark-search/`       | 북마크 내 검색                                               |
| `folder-nav`         | `widgets/bookmark/folder-nav/`            | 폴더 사이드바 / 모바일 폴더 목록                             |
| `post-folder-dialog` | `widgets/bookmark/post-folder-dialog/`    | 카드 북마크 창 호스트 (RootLayout이 마운트)                  |
| `notification-bell`  | `widgets/notification/notification-bell/` | 상단 종과 펼침 창                                            |
| `notification-list`  | `widgets/notification/notification-list/` | 알림 목록 (펼침 창·알림 화면 공용)                           |

---

## 5. 3-Layer API 패턴

**절대로 레이어를 건너뛰거나 합치지 않는다.**

**예외 — 실시간 중복확인(디바운스형 유효성 검사)**: `features/auth/signup/hooks/useSignUp.ts`의
이메일·닉네임 중복확인(Layer 1 함수 `authApi.checkEmailAvailability`·`accountApi.checkNicknameAvailability`를
`useAvailabilityCheck.ts`에 `checkFn`으로 넘긴다)과 `features/account/update/hooks/useUpdateAccount.ts`의
닉네임 중복확인(`accountApi.checkNicknameAvailability`)은 Layer 1을 Layer 3 없이 직접 호출한다(2026-09-09
문서-코드 정합성 감사 중 확인). React Query의 `useQuery`가 캐싱을
전제하는데, 이 검증은 매 입력마다 새로 확인해야 하고 결과를 캐시하면 안 되며 디바운스·
요청 취소(`cancelled` flag)·자체 상태머신(`idle/checking/available/duplicate`)이 핵심이라
캐싱 모델과 안 맞는다 — Layer 3로 억지로 감싸는 것보다 Layer 1 직접 호출이 더 단순하다.
뮤테이션(계정 생성·수정)은 두 파일 모두 정상적으로 Layer 3(`useCreateAccountMutation`,
`useUpdateAccountMutation`)를 거친다 — 이 예외는 "실시간 검증"에만 한정된다.

### Layer 0 — `<entity>.dto.ts` (BE 스펙 생성 타입 alias)

응답 타입의 정본은 Zod가 아니라 BE OpenAPI 스펙에서 생성된 타입이다. 배경·마이그레이션
과정은 `docs/OPENAPI-CODEGEN.md` 참고, 새 엔티티 만들 때 절차는 `/add-schema` 슬래시 커맨드
참고.

```typescript
// entities/<entity>/model/<entity>.dto.ts
import type { components } from '@/shared/api/generated/openapi.gen';

export type Entity = components['schemas']['EntityResponse'];
```

BE의 nullable/enum이 스펙에 정확히 안 실리는 경우만 `Omit` + intersection으로 override하고,
반드시 BE 소스 파일:줄을 근거 주석으로 남긴다(`src/entities/account/model/account.dto.ts`의
`role`/`nickname` override 참고). Layer 1이 쓰는 `Entity`/`CreateEntity`/`UpdateEntity` 같은
타입 이름은 이 파일(응답) 또는 아래 Zod 스키마(요청)에서 온다 — Layer 1~3 코드 자체는 바뀌지
않는다.

### Layer 1 — `<entity>.api.ts` (순수 async, React 없음)

```typescript
import { specClient } from '@/shared/api/spec-client';

export const entityApi = {
  createEntity: async (payload: CreateEntity): Promise<Entity> =>
    specClient.post('/entity', { body: payload }),

  fetchEntity: async (id: string): Promise<Entity> =>
    specClient.get('/entity/{id}', { path: { id } }),

  updateEntity: async (id: string, payload: UpdateEntity): Promise<Entity> =>
    specClient.patch('/entity/{id}', { path: { id }, body: payload }),

  deleteEntity: async (id: string): Promise<void> =>
    specClient.delete('/entity/{id}', { path: { id } }),
};
```

BE 호출은 `specClient`(`src/shared/api/spec-client.ts`)로만 한다 — 첫 인자는 BE 스펙의 경로
템플릿 그대로이고, 그 경로가 경로 변수(`path`)·쿼리(`query`)·본문(`body`)·응답 타입을 정한다.
없는 경로·메서드, 빠뜨린 경로 변수, 스펙과 다른 본문은 `pnpm type-check`에서 막힌다.
응답은 `apiClient`가 봉투를 벗긴 `data`이고, `ApiResponseUnit` 응답은 `void`다. 스펙보다 좁힌
도메인 타입(`Account`의 `role` 등)은 두 번째 제네릭으로만 좁힌다
(`specClient.get<'/auth/account', Account>('/auth/account')`) — 스펙 응답의 하위 타입이 아니면
타입 오류다. 상세와 잡는 것·못 잡는 것은 `docs/OPENAPI-CODEGEN.md` §5-2.

### Layer 2 — `<entity>.keys.ts` (쿼리 키 + success handlers)

`.keys.ts`는 React를 모르는 순수 모듈이다 — `QueryClient` 인스턴스를 자기가 들고 있지 않고
**호출자(Layer 3의 훅)가 넘긴 것을 쓴다**. 그래야 provider가 주입한 클라이언트와 항상 같은
인스턴스를 만지고(테스트가 격리된 `createTestQueryClient()`를 써도 캐시 갱신이 싱글턴으로
새지 않는다), `.keys.ts`가 `@/shared/lib/react-query/config/queryClient` 싱글턴에 의존하지
않는다.

```typescript
import type { QueryClient } from '@tanstack/react-query';

const rootKey = ['entity'] as const;

export const entityKeys = {
  root: rootKey,
  listRoot: [...rootKey, 'list'] as const,
  list: (filters?: Record<string, unknown>) => [...rootKey, 'list', filters] as const,
  detail: (id: Entity['id']) => [...rootKey, 'detail', id] as const,
};

export const entityInvalidateQueries = {
  all: (queryClient: QueryClient) => queryClient.invalidateQueries({ queryKey: rootKey }),
  list: (queryClient: QueryClient) =>
    queryClient.invalidateQueries({ queryKey: entityKeys.listRoot }),
  detail: (queryClient: QueryClient, id: Entity['id']) =>
    queryClient.invalidateQueries({ queryKey: entityKeys.detail(id) }),
};

export const handleEntityCreateSuccess = (queryClient: QueryClient) => {
  entityInvalidateQueries.list(queryClient);
};
export const handleEntityUpdateSuccess = (queryClient: QueryClient, id: Entity['id']) => {
  entityInvalidateQueries.detail(queryClient, id);
  entityInvalidateQueries.list(queryClient);
};
```

#### 크로스 엔티티 무효화 (다른 엔티티 캐시까지 갱신해야 할 때)

다른 엔티티의 캐시도 함께 갱신해야 하면, 그 엔티티가 공개한 `<entity>InvalidateQueries.xxx()`
래퍼만 import해서 부른다. 그 엔티티의 raw 쿼리 키를 재구성해서 `queryClient.invalidateQueries`를
직접 호출하지 않는다(캡슐화가 깨지고, 그 엔티티의 키 구조가 바뀌면 여기도 같이 고쳐야 한다).
같은 `queryClient` 인스턴스를 그대로 다음 호출에 넘긴다.

```typescript
// entities/comment/api/comment.keys.ts
import type { QueryClient } from '@tanstack/react-query';
import { Post, postInvalidateQueries } from '@/entities/post/@x/comment';

export const handleCommentCreateSuccess = (queryClient: QueryClient, postId: Post['id']) => {
  // 댓글 목록은 mutation의 onMutate/onSuccess가 낙관적으로 직접 갱신하므로 여기서 다시
  // invalidate하지 않는다 - 그러면 방금 그려진 결과를 지우고 GET을 한 번 더 태우게 된다.
  // commentCount가 걸린 게시글 상세/목록만 갱신한다.
  postInvalidateQueries.detail(queryClient, postId); // 댓글 수가 반영되는 포스트 상세
  postInvalidateQueries.list(queryClient); // 목록의 댓글 수 배지
  // "내 댓글" 목록은 위와 달리 낙관적으로 patch하지 않는다(원글 제목까지 새로 조립해야
  // 해서 비용 대비 이득이 낮음) - 무효화로 다음 진입 시 새로고침되게 한다.
  commentInvalidateQueries.my(queryClient);
};
```

`handle<Event>Success`가 어느 엔티티의 `.keys.ts`에 사는지는 "어떤 이벤트가 트리거인가"가
아니라 "어떤 캐시가 영향받는가"로 정한다 — 트리거가 다른 엔티티(post 삭제, 좋아요/북마크
토글)여도 영향받는 캐시를 소유한 엔티티(folder)가 핸들러를 호스팅할 수 있다
(`bookmark-folder.keys.ts`의 `handlePostDeleteSuccess`, `handleBookmarkToggleSuccess`). 참고
파일: `comment.keys.ts`, `bookmark-folder.keys.ts`, `account.keys.ts`(`handleAccountUpdateSuccess`),
`auth.keys.ts`(`handleAuthRestoreSuccess`).

#### `@x` 표기 (엔티티 간 교차 참조, 2026-09-21 도입)

위처럼 한 엔티티가 다른 엔티티의 값을 참조하는 건 이 레포에서 이미 흔한 패턴이다(`auth`와
`account`가 서로를, `bookmark/folder`·`comment`·`interaction`이 `post`를 참조하는 식). [FSD 공식
문서](https://feature-sliced.design/docs/reference/public-api#the-x-notation)는 같은 레이어
안에서 이런 교차 참조가 생기면 `@x` 폴더로 명시하라고 권장한다 — 참조하는 대상 엔티티 아래
`@x/<참조하는-엔티티>.ts` 파일을 두고, 그 엔티티가 남에게 공개할 것만 거기 모아 재export한다.

```typescript
// entities/post/@x/comment.ts — entities/comment 가 참조하는 post 의 공개 표면
export { postInvalidateQueries } from '@/entities/post/api/post.keys';
export type { Post } from '@/entities/post/model/post.schema';
```

```typescript
// entities/comment/api/comment.keys.ts — @x 를 통해서만 참조한다
import { postInvalidateQueries } from '@/entities/post/@x/comment';
```

**왜 `.api.ts`/`.keys.ts`를 직접 참조하지 않고 한 단계 더 두는가** — 직접 참조하면 그
엔티티의 전체 공개 표면(`api/`·`keys/`·`queries/`의 모든 export)에 접근할 수 있어, 실제로
쓰는 게 뭔지 파일을 열어보기 전엔 알 수 없다. `@x/<참조하는-엔티티>.ts` 하나에 실제로
쓰는 것만 모아두면 `grep -r "@x" src/entities`만으로 엔티티 간 결합 지점 전체가 한눈에
보이고, 그 파일 하나만 보고도 "이 엔티티가 어디에 얼마나 노출돼 있는지"를 알 수 있다.
반대로 참조하는 쪽(`entities/comment`)이 아니라 참조받는 쪽(`entities/post`)에 `@x` 폴더가
있다는 점에 주의 — "누가 나를 참조하는가"를 참조받는 엔티티가 직접 통제하는 구조다.

2026-10-01부터 dependency-cruiser가 이 표기를 강제한다(`entities-cross-import-only-via-x`, §2) —
다른 엔티티를 `@x` 없이 직접 import하면 `pnpm check`가 실패한다(테스트 파일은 예외). 새로 엔티티
간 참조가 생기면 참조받는 엔티티에 `@x/<참조하는-엔티티>.ts`를 추가하고 그 파일을 거쳐
import한다. 규칙은 `@x` 경유 여부만 보고, `@x` 파일 이름이 참조하는 엔티티와 맞는지는 보지
않는다(이름은 컨벤션으로 맞춘다).

### Layer 3 — `<entity>.queries.ts` (얇은 React Query 래퍼)

```typescript
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { entityApi } from '@/entities/<entity>/api/entity.api';
import { entityKeys, handleEntityCreateSuccess } from '@/entities/<entity>/api/entity.keys';
import { TEXTS } from '@/shared/config/texts';

export const useCreateEntityMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    // 응답을 못 받았을 때 다시 보낼지 요청마다 선언한다(§28) - 키 없이 다시 보내면 중복이 생기는 등록은 false
    retry: false,
    mutationFn: (payload: CreateEntity) => entityApi.createEntity(payload),
    meta: {
      successMessage: TEXTS.messages.success.entityCreated,
      errorMessage: TEXTS.messages.error.entityCreateFailed,
    },
    onSuccess: () => handleEntityCreateSuccess(queryClient),
  });
};

export const useEntityQuery = (id: string) =>
  useQuery({
    queryKey: entityKeys.detail(id),
    queryFn: () => entityApi.fetchEntity(id),
    enabled: !!id,
  });
```

> 예외: `entities/interaction/`은 자체 쿼리 키(캐시 키)가 없다 — `interaction.keys.ts`에는
> mutationKey(`interactionMutationKeys`)와 실패 시 무효화 핸들러(`handleLikePostFailure` 등)만 있고,
> 캐시 키·무효화 래퍼는 `entities/{post,comment,bookmark/folder}/@x/interaction.ts`를 거쳐 그 엔티티들의
> 것을 가져다 쓴다(`interaction.keys.ts`·`interaction.queries.ts` 상단 import). §1 "정식 FSD와 다른 점"의
> entities 교차 참조 사례이기도 하다.

---

## 6. Feature Hook 패턴

feature hook = 모든 비즈니스 로직. UI 파일은 훅을 호출하고 JSX만 렌더링.

```typescript
// features/<도메인>/<액션>/hooks/use<FeatureName>.ts
const DEFAULT_VALUES: CreateEntity = { name: '' };

export function useCreateEntity() {
  const navigate = useNavigate();
  const { mutateAsync: createEntity, isPending: isCreating } = useCreateEntityMutation();

  const form = useForm<CreateEntity>({
    resolver: zodResolver(createEntitySchema),
    defaultValues: DEFAULT_VALUES,
    mode: 'onChange',
  });

  const hasLeftPage = useHasLeftPage();

  const onSubmit = form.handleSubmit(async (data: CreateEntity) => {
    try {
      await createEntity(data);
    } catch {
      // 다시 던지지 않는다 — 던지면 handleSubmit 밖으로 처리되지 않은 rejection이 샌다.
      // 일반 에러 토스트는 전역 핸들러가 띄운다(§13). 원인별 안내가 필요하면 여기서 정한다
      return;
    }

    // 응답을 기다리는 사이 다른 화면으로 떠났으면 그 화면을 덮어쓰지 않는다
    if (hasLeftPage()) {
      return;
    }

    form.reset(DEFAULT_VALUES);
    navigate(ROUTES_PATHS.ENTITY.ROOT, { replace: true });
  });

  return { form, onSubmit, isCreating };
}
```

성공 뒤 처리(폼 비우기·이동)는 `mutateAsync(vars, { onSuccess })` 옵션이 아니라 `await` 다음
줄에 둔다 — 호출 단위 `onSuccess`는 컴포넌트가 마운트돼 있을 때만 실행된다(`.claude/CLAUDE.md`
"React Query 라이프사이클 주의"). 실제 형태는 `features/post/create/hooks/useCreatePost.ts`를
본다 — 실패 원인을 입력칸·버튼 위 안내로 나누는 `PostUtil.resolveSubmitError`, 이탈 가드
`useUnsavedChanges`, 떠난 뒤 실패를 토스트로 대신 알리는 `useHasLeftPage` 분기가 함께 있다.

조회가 필요하면 슬라이스 자신의 `hooks/` 커스텀 훅이나 `entities/<entity>/hooks/`의 공용 훅(여러
슬라이스가 같은 조회를 공유할 때, 예: `useCategoryOptions`)에서 한다 — features에는 예외를 두지
않는다(§8의 "query 1개 + trivial 파생" 예외는 widgets 한정). `custom-query-rules/no-entity-query-import-outside-hooks`가
`features/**/hooks/**` 밖에서 entity `*.queries` 모듈 import를 막아 강제한다.

---

## 7. UI Component 패턴 (얇은 레이어)

UI가 직접 호출해도 되는 훅은 세 종류다: 자기 feature의 `hooks/` 커스텀 훅, `entities/<entity>/hooks/`의
공용 훅(예: `useCategoryOptions`, `useAccount`), `shared/hooks/`의 범용 훅. entity의 `*.queries.ts`가
내보내는 React Query 훅을 UI가 직접 부르는 것은 §6의 규칙 위반이다(ESLint로 강제).

```typescript
// features/<도메인>/<액션>/ui/<FeatureName>Form.tsx
export function CreateEntityForm() {
  const { form, onSubmit, isCreating } = useCreateEntity();
  const { isDirty, isValid } = form.formState;
  const canSubmit = isDirty && isValid && !isCreating;
  const showPending = useDelayedLoading(isCreating, MUTATION_PROGRESS_DELAY_MS); // §12-A

  return (
    <FormProvider {...form}>
      <form onSubmit={onSubmit} noValidate data-pending-grace={isCreating && !showPending}>
        <FormInput name="name" label={TEXTS.entity.form.create.nameLabel} required disabled={isCreating} />
        <Button type="submit" disabled={!canSubmit}>
          {showPending ? TEXTS.common.submitting : TEXTS.entity.form.create.submit}
        </Button>
      </form>
    </FormProvider>
  );
}
```

---

## 8. Widget Hook 패턴

widget hook = 여러 entity query 조합 + UI 블록 특화 파생 상태. 원칙적으로 뮤테이션 로직은
포함하지 않는다 — 단, **그 widget에서만 쓰이고 다른 곳에서 재사용되지 않는 CRUD**는 widget
hook에서 직접 mutation을 써도 된다(아래 "뮤테이션 예외" 참고).

```typescript
// widgets/<domain>/<widget>/hooks/use<Widget>.ts — 패턴을 보여주는 간소화 예시(실제 이름
// 아님). 실제 참조 구현은 src/widgets/post/post-list/hooks/usePostList.ts — URL 파라미터
// 관리·로컬 필터 병합·가상 스크롤 기반 다음 페이지 prefetch까지 포함해 이 예시보다 훨씬 복잡하다.
export function useExampleWidget(filter: EntityFilter) {
  const { data, isFetchingNextPage, hasNextPage, fetchNextPage } =
    useSuspenseEntitiesInfiniteQuery(filter);

  const items = data?.pages.flatMap((page) => page.content) ?? [];

  return { items, isFetchingNextPage, hasNextPage, fetchNextPage };
}
```

widget hook이 **불필요한 경우**: entity query 1개 + trivial 파생만이면 컴포넌트에서 직접 사용한다.
**widgets 한정** — features는 §6에 예외가 없다. 이 판단은 "파생이 trivial한가"라는 사람 판단이라
ESLint로 강제하지 않는다(파일 단위로 강제하면 그 파일에 앞으로 들어올 모든 쿼리가 영구 면제된다) —
`/code-review`와 PR 리뷰로 지킨다.

- 예외 해당 (그대로 둔 예): `widgets/comment/comment-list/ui/CommentItem.tsx`가
  `useAccountQuery()`를 직접 호출한다 — 이 쿼리에서 나오는 파생은 `isOwner` 불리언
  하나뿐이고, 파일의 나머지 파생(`isPostAuthor`·`isDeleted` 등)은 props 파생이라 이 쿼리와
  무관하다. 참고로 여기를 이미 entity 훅이 있는 `useAccount()`로 바꾸는 건 안 된다 —
  `persistLastAvatar` localStorage 부수효과가 댓글 개수만큼 실행된다.

### 뮤테이션 예외 — 단일 widget 전용 CRUD

`widgets/post/post-card/hooks/usePostCard.ts`(코드 스타일 레퍼런스의 Widget Hook 예시,
`.claude/CLAUDE.md` 참고)가 실제로 `useUpdatePostVisibilityMutation`을 직접 호출한다 —
포스트 공개/비공개 토글은 `PostCard` 전용 액션이고 다른 위젯이 재사용하지 않아서,
별도 feature로 쪼개는 것보다 widget hook에 두는 쪽이 더 단순하다. 이 예외는 "그 widget
바깥에서 재사용되지 않는가"로 판단한다 — 여러 곳에서 쓰이는 CRUD는 여전히 `features/`로
뺀다.

---

## 9. Zod Schema 패턴

**Zod는 사용자 입력(생성/수정 폼, 검색 필터) 검증에만 쓴다 — 응답 타입은 Layer 0
(`.dto.ts`)이 정본이다.** 과거엔 응답 형태도 Zod로 손으로 옮겨적었지만(`postSchema` 등),
BE와 어긋나는 사고를 구조적으로 막기 위해 응답 쪽은 생성 타입으로 옮겼다(`docs/OPENAPI-CODEGEN.md`
참고). `apiClient`가 응답에 `.parse()`/`safeParse()`를 걸지 않으므로 Zod는 응답 경로에서
실질적인 런타임 검증을 한 적이 없었다.

스키마는 `zod`가 아니라 **`zod/mini`**로 쓴다 — 메서드 체인(`.min()`) 대신 함수(`z.minLength()`)를 `.check()`에 넘기는
tree-shakable 형태라 `zod-vendor` 청크가 작다(classic은 gzip 약 25KB, mini는 약 7KB — 2026-11-15 직접 측정,
`docs/plans/2026-11-15-zod-mini-migration.md`). `import { z } from 'zod'`는 쓰지 않는다. mini에는 기본 영어 오류
문구가 없으므로 검증마다 `TEXTS` 문구를 단다.

```typescript
// entities/<entity>/model/<entity>.schema.ts — 요청/폼 검증만
import * as z from 'zod/mini';
import { TEXTS } from '@/shared/config/texts';

export const createEntitySchema = z.object({
  // 공용 nameRequired 키는 없다 — 필드마다 별도 키(선례: folderNameRequired, categoryNameRequired)
  name: z.string().check(z.minLength(1, TEXTS.validation.entityNameRequired)),
});
export const updateEntitySchema = z.object({ name: z.string().check(z.minLength(1)) });

export type CreateEntity = z.infer<typeof createEntitySchema>;
export type UpdateEntity = z.infer<typeof updateEntitySchema>;

// 기존 import 경로 호환 — 응답 타입은 dto.ts(BE 스펙 생성)에서 가져간다.
export type { Entity } from '@/entities/<entity>/model/<entity>.dto';
```

`.nullable()`은 폼 필드가 null을 명시적으로 보낼 수 있을 때(예: 이미지 제거), `.optional()`은
필드 자체를 생략할 수 있을 때 쓴다 — 응답 필드의 null/undefined 여부에는 적용되지 않는다
(그건 Layer 0의 생성 타입이 스펙대로 표현한다). 날짜를 다루는 폼 필드가 있다면(드묾)
`z.coerce.date()`를 쓸 수 있지만, 응답의 날짜 필드(`createdAt` 등)는 항상 ISO 문자열이고
`z.coerce.date()` 대상이 아니다 — 표시는 `dayjs`/`DateUtil`로 한다.

**BE와 같아야 하는 입력 제약 값(길이·개수·패턴)은 `config/<entity>.contract.ts`에 손으로 두고, 같은 폴더의
`<entity>.contract.test.ts`가 스펙(`shared/api/generated/openapi.json`)의 값과 대조한다.** 스키마는
숫자·정규식을 직접 적지 않고 이 상수를 쓴다(`account.schema.ts`의 `NICKNAME_*`). 예외는 비밀번호 스키마
(`auth.schema.ts`의 `passwordValidationSchema`)다 — 조합 규칙 정규식을 직접 적고 최소 길이도 그 안(`.{8,}`)에
품는다(쓸 수 있는 글자 검사는 `auth.contract.ts`의 `PASSWORD_ASCII_PATTERN`을 쓴다). 대신 `auth.contract.test.ts`가 표본 문자열마다 스펙 규칙과 판정이 같은지 비교한다. 댓글 본문 바이트 상한
(`MAX_COMMENT_CONTENT_BYTES`)도 BE와 같아야 하지만 같은 WAF 대응 상수들과 함께 `comment.const.ts`에 두고, 대조는
`comment.contract.test.ts`가 한다(스펙에는 `x-max-bytes` 확장으로 실린다). 테스트는 `src/test/openapi-spec.ts`의
`specNumber`·`specPattern`으로 값을 operationId에서 읽고, 못 찾으면 throw한다(근거와 측정은 `docs/OPENAPI-CODEGEN.md` §5-6).
BE 값이 바뀌면 FE codegen PR에서 계약 테스트가 실패해 고칠 상수와 TEXTS 문구를 가리킨다.

---

## 10. Delete with Confirm 패턴

**절대로** native `confirm()` 사용 금지. 항상 `useAlertDialog` + `openConfirm` 사용.

```typescript
import { CONFIRM_DIALOG_TEXTS } from '@/shared/config/confirm-dialog-texts';
import { useAlertDialog } from '@baechan/ui/elements/dialog/alert-dialog/alertDialog.store';

const { openConfirm } = useAlertDialog();
const onDelete = (id: string) => {
  openConfirm({
    ...CONFIRM_DIALOG_TEXTS.entityDelete,
    onConfirm: async () => {
      // 확인창은 반환값을 기다리지 않는다 — reject를 여기서 받지 않으면 처리되지 않은 rejection이 샌다
      try {
        await deleteEntity(id);
      } catch {
        return;
      }
    },
  });
};
```

**문구는 한곳에 모은다**(2027-01-02). 글자는 `texts.ts`에 두고, 본문과 버튼의 짝은
`src/shared/config/confirm-dialog-texts.ts`의 `CONFIRM_DIALOG_TEXTS`에 확인창마다 하나씩 짓는다. 여는 코드는 그 묶음을 펼쳐 넘긴다.
`openConfirm`에 글자를 직접 적으면 ESLint `custom-dialog/confirm-texts-from-config`가 막는다. 변수에 담아 넘긴 글자는 잡지 못한다.
Storybook의 [확인창 모음](https://baechan.github.io/link-sphere_FE_NEW/storybook/?path=/docs/shared-ui-elements-dialog-alertdialog-routealertdialogs--docs)이
같은 묶음을 읽어 앱의 확인창을 한 페이지에 모두 보여 준다. 새 확인창을 더하면
`src/shared/ui/elements/dialog/alert-dialog/RouteAlertDialogs.stories.tsx`와 같은 폴더의 `RouteAlertDialogs.mdx`에도 더한다.

**확인창 기본 규칙.** 버튼의 색·자리·초기 포커스는 `GlobalAlertDialogs.tsx`가 고정한다. 호출부는 문구와 동작만 넘기고,
모양을 바꾸는 옵션은 없다(2026-11-19에 `emphasis` 옵션을 없앴다). 새 확인창도 `openConfirm`으로 띄우면 아래 규칙이 그대로
적용된다.

| 규칙      | 내용                                                                                                                                                       |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 모양      | 취소 쪽 버튼이 흰색(`outline`)·왼쪽이고, 창이 묻는 행동(삭제·나가기·전환)이 검은색(채움)·오른쪽이다                                                        |
| 기본 동작 | 열리면 포커스가 취소 쪽 버튼에 간다. 그래서 열린 직후 Enter와 Esc·닫기 X·뒤로가기는 모두 취소다. 행동을 키보드로 확정하려면 Tab으로 옮긴 뒤 Enter를 누른다 |
| 이름      | 취소 쪽 이름은 아래 표처럼 확인창의 종류로 정한다. "취소"면 `cancelText`를 생략해도 된다                                                                   |

| 확인창의 종류                            | 취소 쪽 이름    | 지금 있는 창                                                                            |
| ---------------------------------------- | --------------- | --------------------------------------------------------------------------------------- |
| 되돌리기 어렵거나 크게 바뀌는 일을 할 때 | "취소"          | 글·댓글·폴더 삭제, 회원 탈퇴, 모든 기기에서 로그아웃, 공개 설정 변경                    |
| 쓰던 글을 두고 떠날 때                   | "계속 …"        | 작성 중 이탈·작성 중 로그아웃·쓰던 창 닫기("계속 쓰기"), 회원가입 이탈("계속 가입하기") |
| 보낸 요청의 답을 기다릴 때               | "결과 기다리기" | 가입·글 등록·글 수정 요청 중 이탈                                                       |

쓰던 글이 있을 때 "취소"라고 쓰면 쓰던 일을 취소한다는 뜻으로도 읽힌다. 2026-12-31 전에는 "취소가 두 가지로 읽힐 때만"
다른 이름을 써서 창마다 판단했고, 같은 메모를 두고 이름이 둘로 갈렸다(`docs/DECISIONS.md` 2026-12-31 "머무는 버튼 이름").
닫기 X는 취소와 같은 일을 하므로, 행동 버튼이 "닫기"인 창에서는 화면 낭독기가 X를
취소 쪽 이름으로 읽는다.

행동 쪽 버튼 문구는 결과를 그대로 말한다("확인"은 버튼만 보고는 무슨 일이 일어나는지 알 수 없다, §10-A). 공개 설정
확인창이 방향에 따라 `CONFIRM_DIALOG_TEXTS`의 `visibilityToPublic`·`visibilityToPrivate`로 버튼 이름까지 바꾸는 것이 그 예다
(`usePostCard.ts`).

**테스트가 지키는 것.** 모양과 기본 동작은 문서가 아니라 테스트가 지킨다. 창이 어느 종류인지는 기계가 판단하지 못해 위 표에만
있고, "쓰던 글을 두고 떠날 때"의 이름은 `texts.test.ts`가 본다.

| 테스트                                                                       | 보는 것                                                                                                                        |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `GlobalAlertDialogs.test.tsx`의 `describe('GlobalAlertDialogs 기본 규칙')`   | 버튼의 DOM 순서, 초기 포커스, 열린 직후 Enter·Esc·닫기 X, 기본 이름                                                            |
| `GlobalAlertDialogs.stories.tsx`의 `Confirm` 스토리 `play`(실제 브라우저)    | 취소 버튼이 왼쪽에 그려지는지, 채움 색이 행동 버튼에만 있는지, 포커스                                                          |
| e2e 포커스 단언(게시글·댓글·폴더 삭제, 공개 설정, 이탈·회원가입 이탈)        | 실제 화면의 창마다 초기 포커스가 취소 쪽인지                                                                                   |
| `GlobalAlertDialogs.stories.tsx`의 `PressTwice` 스토리 `play`(실제 브라우저) | 빠르게 두 번 눌러도 확인·취소가 한 번만 실행되는지                                                                             |
| `confirm-dialog-texts.test.ts`                                               | `CONFIRM_DIALOG_TEXTS`의 확인창마다 모음 페이지에 화면이 있는지, `TEXTS.unsavedChanges`의 이탈 문구가 묶음에서 빠지지 않았는지 |

열린 직후 클릭 가드(`DOUBLE_CLICK_GUARD_MS`, `alert-dialog.tsx`의 `onClickCapture`)는 이 규칙과 따로 있다. 가드는 창이 열린 뒤
가드 시간 안에 창 안에서 생긴 클릭(더블클릭·더블탭의 두 번째 클릭)을 삼키고, 이 규칙은 그 시간이 지난 뒤 포커스를 옮기지 않고
누른 Enter가 무엇을 하는지를 정한다.

**닫히는 동안의 클릭도 삼킨다**(2026-12-23). 창은 200ms 동안 흐려지며 사라지고, 그동안 버튼이 화면에 남아 있다. 그전에는 확인 버튼을
빠르게 두 번 누르면 `onConfirm`이 두 번 불려 삭제 요청이 두 번 나가고 "삭제했어요"와 "이미 삭제된 글" 안내가 함께 떴다. 같은
`onClickCapture`가 Radix가 붙이는 `data-state="closed"`를 보고 막는다. `dialog.tsx`와 `dropdown-menu.tsx`에도 같은 조건이 있고,
`PressTwice` 스토리(`GlobalAlertDialogs.stories.tsx`·`dialog.stories.tsx`·`dropdown-menu.stories.tsx`)가 실제 브라우저에서
확인한다(jsdom에는 닫히는 시간이 없어 단위 테스트로는 볼 수 없다). `onConfirm` 안에서 따로 막을 필요는 없다. 저장이 끝난 뒤에 닫는
창은 다르다 - 떠 있는 동안의 클릭은 막지 않으므로 보내는 쪽이 막는다.

근거와 기각한 대안은 `docs/DECISIONS.md` 2026-11-19 항목 참고(2026-09-29 항목 4개를 대체한다).

---

## 10-A. 버튼 배치·정렬 컨벤션

§10이 확인창(Alert/Confirm) **내부** 버튼의 강조(색·위치·포커스) 규칙이라면, 이 절은 **일반
폼·페이지**의 제출 버튼 배치·크기·문구 규칙이다 — 다루는 범위가 다르다. 2026-09-29 사이트
전체 버튼 사용 현황을 전수조사(로그인·회원가입·비밀번호 찾기/재설정·게시글 작성/수정·계정
설정 3폼·댓글 작성/수정·새 폴더 만들기)한 뒤 확정했다.

**단일 제출 버튼(취소가 없는 폼)** — 전체폭 채움, `h-11`:

```typescript
<Button type="submit" className="w-full h-11" disabled={isPending}>
  {showPending ? TEXTS.common.submitting : TEXTS.someForm.submit}
</Button>
```

`showPending`은 누른 지 0.5초가 지나야 참이 된다. 만드는 법은 §12-A "버튼 안의 처리 중 표시"에 있다.

실측 당시 로그인·회원가입·비밀번호 찾기/재설정·게시글 작성/수정 6곳이 이미 이 형태였다.
`ChangePasswordForm`·`DeleteAccountSection`이 왼쪽 정렬·기본 높이(`h-9`)였던 건 감싸는
`<div>`가 없어서 생긴 사고였지 선례가 아니었다 — 2026-09-29에 이 형태로 맞췄다
(`docs/DECISIONS.md` 참고).

**버튼 2개(취소+확정)짜리 인라인 폼** — ghost 취소를 왼쪽에, 채움 확정을 오른쪽에,
`justify-end`로 정렬:

```typescript
<div className="flex justify-end gap-2">
  <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
    {TEXTS.common.cancel}
  </Button>
  <Button type="submit" size="sm" disabled={isPending}>
    {TEXTS.someForm.confirmLabel}
  </Button>
</div>
```

댓글 작성/수정 폼, 새 폴더 만들기(데스크톱·모바일) 4곳이 이미 이 순서(취소 왼쪽, 채움 확정
오른쪽)를 예외 없이 쓴다. 단 모바일 새 폴더 창(`BookmarkFolderNameSheet.tsx`)은 취소가 `secondary`이고, `justify-end` 대신
두 버튼을 `flex-1`로 나눠 폭을 채운다.

**데스크톱·모바일을 다르게 두지 않는 이유**: 확인/생성처럼 사람들이 가장 많이 고를
버튼을 오른쪽에 두는 건 macOS·iOS([Apple HIG](https://developer.apple.com/design/human-interface-guidelines/alerts) —
_"사람들이 가장 많이 누를 버튼은 오른쪽에, 취소 버튼은 항상 왼쪽에 둔다"_(번역))와
Android([Material Design 3](https://m3.material.io/components/dialogs/guidelines) —
가로 배치에서 confirming 액션이 trailing/오른쪽) 양쪽 모두의 공식 가이드다. 이
프로젝트가 쓰는 [shadcn/ui `AlertDialog`](https://ui.shadcn.com/docs/components/base/alert-dialog)
기본값도 `AlertDialogCancel`(왼쪽) 다음에 `AlertDialogAction`(오른쪽)이다. 유일하게
반대인 건 Windows 네이티브 대화상자(확인이 왼쪽) — 웹앱은 특정 OS 크롬을 흉내 내지
않으므로 이 예외를 따를 이유가 약하다고 판단했다. (2026-09-29, 사용자가 "폴더 만들기는
왼쪽이어야 한다"고 제기해 검증한 결과. 이전에 Adam Silver 블로그를 "전체 페이지 폼은
왼쪽" 근거로 인용했었는데, 검색 스니펫만 보고 원문을 직접 확인하지 않은 오독이었다 —
정정: 그 글은 왼쪽/오른쪽이 아니라 "취소 버튼을 확인 버튼 **아래**에 둔다"는 세로 배치
얘기였다. 이 정정과 재검증 경위는 `docs/DECISIONS.md` 참고.)

**저장 중 라벨**: 응답을 기다렸다가 반영하는 폼은 비활성화만 하지 않고 라벨도 "OO 중..."으로
바꾼다(`TEXTS.common.saving`/`submitting`/`updating` 재사용, 없으면 해당 도메인에 새로
추가). 사용자가 클릭이 실제로 접수됐는지 알 수 있어야 한다. 라벨은 0.5초 뒤에 바꾼다(2026-12-19, §12-A
"버튼 안의 처리 중 표시"). 링크 등록(`CreatePostForm`)만 바로 바꾼다.

게시글 작성/수정(`CreatePostForm`·`UpdatePostForm`)도 2026-10-03부터 이 규칙을 따른다 — 그전엔
응답을 기다리지 않고 바로 목록으로 이동해 라벨을 바꿔도 보일 일이 없어 예외였지만, 실패 시
입력이 사라지는 문제와 실측 응답 시간(중앙값 2.7초)을 근거로 응답 대기로 바꿨다
(`docs/DECISIONS.md` 2026-10-03 항목).

**토글 버튼** — 누를 때마다 상태를 뒤집는 버튼(펼침/접힘, 표시/숨김, 테마 전환, 필터 켜기/끄기)은
`Button` 대신 `ToggleButton`(`packages/ui/src/elements/ToggleButton.tsx`)을 쓴다. 더블클릭하면
원래 상태로 돌아가 "눌렀는데 반영 안 됨"처럼 보이는 문제를 막으려고 `useClickGuard`
(`DOUBLE_CLICK_GUARD_MS`=400ms 이내 재클릭 무시)를 내장했다. props·스타일은 `Button`과 같다.

```typescript
<ToggleButton variant="ghost" size="icon" onClick={() => setOpen((prev) => !prev)}>
  ...
</ToggleButton>
```

호출부마다 가드를 직접 넣던 것을 2026-10-01에 이 컴포넌트로 모았다. 지금 쓰는 곳은 사이드바
햄버거(데스크톱), Navbar 테마 토글(회원. 비회원은 누르면 닫히는 ⋮ 메뉴 항목이라 가드가 필요 없다), `FilterChip`, `PasswordInput` 눈 버튼, 댓글 미리보기
펼침, 게시글·댓글 좋아요(2026-10-02 추가)다. 좋아요처럼 서버를 부르고 낙관적 업데이트로 화면을
먼저 바꾸는 토글에는 요청 중 `disabled`를 같이 두지 않는다 — 아이콘은 이미 바뀌어 있는데
`disabled:opacity-50`으로 버튼만 흐려졌다 돌아오는 깜빡임이 생긴다. "닫기"·"지우기"처럼 항상 같은 상태로 만드는 버튼은 토글이 아니므로 대상이 아니다
(예: 모바일 드로어의 X는 일반 `Button`). 열린 직후 다른 요소에 떨어지는 두 번째 클릭은
버튼 하나의 가드로 못 막는다 — 그건 `useOpenClickGuard`(Dialog·AlertDialog에 내장)의 몫이다.

**상태를 알리는 이름** — 화면 읽기 프로그램에 버튼 상태를 어떻게 전할지는 이름이 무엇을 가리키는지로 정한다.

| 버튼                             | 방식                                        | 예                                                 |
| -------------------------------- | ------------------------------------------- | -------------------------------------------------- |
| 글자가 보이는 칩, 이름이 곧 대상 | 이름 고정 + `aria-pressed`                  | `FilterChip`                                       |
| 아이콘 버튼, 이름이 곧 동작      | 동작 이름으로 바꾸고 `aria-pressed`는 안 씀 | `좋아요 취소 3`, `메뉴 접기`, `라이트 모드로 전환` |
| 항상 같은 동작                   | 고정 이름                                   | `닫기`, `메뉴 열기`, `검색 열기`                   |

[APG Button](https://www.w3.org/WAI/ARIA/apg/patterns/button/)은 토글이면 _"라벨이 상태에 따라 바뀌지 않는 것이 매우 중요하다"_ (번역)고 하면서, 라벨을 바꾸는 설계라면 _"aria-pressed 속성은 필요 없다"_ (번역)고 한다. 그래서 두 방식을 한 버튼에 섞지 않는다. 둘 다 허용되니 어느 쪽을 고를지는 이 레포의 판단이다(`docs/plans/2026-11-06-a11y-button-names.md`). 이름이 바뀌는 버튼을 테스트할 때는 요소를 변수에 잡아 다시 누른다 - 다시 찾으면 옛 이름으로는 못 찾는다.

---

## 11. Optimistic Update 패턴

참조: `src/entities/interaction/api/interaction.queries.ts` (`useLikePostMutation`) — 아래 두 스니펫은
단일 요청 기본형이다. 같은 대상을 연달아 누를 수 있으면 아래 "같은 대상의 연속 mutation"까지 적용한
형태가 실제 참조 코드다.

```typescript
const queryClient = useQueryClient(); // 훅 최상단 — mutation 콜백들이 이 클로저를 공유한다

// ...
// 변수로 "원하는 상태"를 받는다 — 뒤집기(!old.isLiked)는 연타에 깨진다(아래 "연속 mutation" 1번)
onMutate: async (nextLiked: boolean) => {
  await queryClient.cancelQueries({ queryKey: entityKeys.detail(id) });
  const previous = queryClient.getQueryData<Entity>(entityKeys.detail(id));

  queryClient.setQueryData<Entity>(entityKeys.detail(id), (old) =>
    old ? { ...old, isLiked: nextLiked } : old
  );

  return { previous };
},
onError: (_err, _nextLiked, context) => {
  queryClient.setQueryData(entityKeys.detail(id), context?.previous);
},
```

목록(InfiniteData)까지 함께 업데이트할 땐 **패치 전 스냅샷도 같이 떠서 onError에서
되돌려야 한다** — 패치만 하고 롤백을 안 남기면 detail은 원복되는데 목록은 낙관적으로
뒤집힌 채 남는다(2026-09-10, `useLikePostMutation`이 실제로 이 상태였다가 e2e 도중
발견돼 고쳐졌다 — 아래가 고친 뒤의 형태):

```typescript
onMutate: async (nextLiked: boolean) => {
  // ...위 detail 스냅샷과 함께
  const previousLists = queryClient.getQueriesData<InfiniteData<EntityListResponse>>({
    queryKey: entityKeys.listRoot,
  });

  queryClient.setQueriesData<InfiniteData<EntityListResponse>>(
    { queryKey: entityKeys.listRoot },
    (oldData) => {
      if (!oldData) return oldData;

      return {
        ...oldData,
        pages: oldData.pages.map((page) => ({
          ...page,
          content: page.content.map((item) =>
            item.id === id ? { ...item, isLiked: nextLiked } : item
          ),
        })),
      };
    }
  );

  return { previous, previousLists };
},
onError: (_err, _nextLiked, context) => {
  queryClient.setQueryData(entityKeys.detail(id), context?.previous);
  context?.previousLists?.forEach(([key, data]) => {
    queryClient.setQueryData(key, data);
  });
},
```

### 같은 대상의 연속 mutation (연타)

같은 대상에 mutation이 겹칠 수 있으면(좋아요 연타 등) 위 패턴만으로는 깨진다 — 응답이 오는 순서대로
`onSuccess`가 화면을 덮어 앞 상태로 깜빡이고, `onError`는 저마다 자기 스냅샷으로 되돌린다. 요청끼리도
동시에 서버에 닿는다(토큰 갱신 큐가 대기 요청을 한꺼번에 재시도하는 경우 포함, [`AUTH.md`](./AUTH.md) §11).
참조: `useLikePostMutation`·`useLikeCommentMutation`, 키는 `interaction.keys.ts`.

1. **서버엔 "원하는 상태"를 보낸다** — 토글 대신 `PUT`/`DELETE`처럼 멱등한 요청이면 같은 요청이 여러 번 가도
   결과가 같다. 낙관적 업데이트도 "뒤집기"가 아니라 "그 상태로 만들기"로 쓴다.
2. **`mutationKey`와 `scope`로 요청을 한 줄로 세운다** — TanStack Query 공식 문서는 `scope`를 _"같은
   `scope.id`를 공유하는 mutation은 시작된 순서대로 직렬 실행된다"_ (번역,
   [useMutation](https://tanstack.com/query/latest/docs/framework/react/reference/useMutation))고 쓴다.
   줄을 서도 `onMutate`(화면 반영)는 바로 실행되고 `mutationFn`만 기다린다(query-core 5.108.4 `mutation.js`의
   `execute`에서 확인).
3. **응답 반영·롤백은 마지막 요청에서만 한다** — `onSuccess`·`onError` 시점엔 자기 자신도 pending이라
   `isMutating({ mutationKey }) === 1`이면 남은 요청이 없다. TanStack 메인테이너 TkDodo의
   [동시 낙관적 업데이트 글](https://tkdodo.eu/blog/concurrent-optimistic-updates-in-react-query)이 같은
   검사(_"`isMutating`이 1일 때만"_, 번역)를 권한다. 중간 실패는 뒤 요청이 상태를 다시 정하니 넘긴다.
4. **마지막 요청이 실패하면 되돌린 뒤 무효화한다** — 앞 요청까지 실패했다면 그 스냅샷도 서버와 다르다
   (연속 실패). 실패할 때만 다시 조회하는 비용이 묶음마다 기준 상태를 따로 저장하는 것보다 작다.
5. **로그아웃 정리에 mutation 캐시도 넣는다** — 끝나지 않는 pending mutation이 줄 맨 앞에 남으면 같은
   scope의 다음 요청이 영원히 안 나간다(`AuthUtil.clearAll`). 로그인 만료는 2026-10-28부터 화면을 떠나지 않아
   `clearAll`을 거치지 않지만, 만료로 끝낸 요청은 리더·대기 요청 모두 `SessionExpiredError`로 끝나 pending으로
   남지 않는다([`AUTH.md`](./AUTH.md) §8-B·§8-I).
6. **`mutationFn` 첫 줄에서 `assertMutationAuthEpochUnchanged(context)`를 부른다** — 줄에서 기다리는 사이 다른
   탭에서 계정이 바뀌면, 차례가 왔을 때 새 계정으로 요청이 나간다. 전역 `MutationCache` `onMutate`가 누른 순간의
   인증 세대를 기록하고(`queryClient.ts`), 이 확인이 달라졌으면 보내지 않고 `SessionChangedError`로 끝낸다 —
   실패로 끝나야 `onError`(롤백)가 돌고 결과를 기다리던 화면이 풀린다(`mutation-auth-epoch.ts`, [`AUTH.md`](./AUTH.md) §8-B).
   scope를 쓰는 mutation 7곳이 모두 부른다. 새 scope mutation이 빠뜨리면 ESLint
   `custom-query-rules/scope-mutation-auth-epoch`가 pre-commit·CI에서 막는다(§2).

```typescript
const mutationKey = interactionMutationKeys.likePost(postId);
const isLastPending = () => queryClient.isMutating({ mutationKey }) === 1;

useMutation({
  mutationKey,
  scope: { id: mutationKey.join(':') },
  retry: shouldRetryIdempotentMutation, // 응답을 못 받으면 1번 더(§28)
  mutationFn: (nextLiked: boolean, context) => {
    assertMutationAuthEpochUnchanged(context);

    return nextLiked ? api.like(postId) : api.unlike(postId);
  },
  onMutate: async (nextLiked) => {
    /* cancel → 스냅샷 → "nextLiked로 만들기" 패치 */
  },
  onSuccess: (server) => {
    if (!isLastPending()) {
      return;
    }
    // 서버 값으로 교정
  },
  onError: (_err, _next, context) => {
    if (!isLastPending()) {
      return;
    }
    // 스냅샷 복원 → handle<Event>Failure(무효화)
  },
});
```

테스트는 두 번이 아니라 **세 번** 누르는 경우로 쓴다 — 두 번이면 "첫 클릭 전 상태"와 "두 번째 클릭 뒤
상태"가 같아져, 잘못 되돌려도 화면이 같아 보여 통과한다(`interaction.queries.test.ts`의 연타 describe).

**종류가 다른 mutation이 한 줄을 나눠 쓸 때**는 `mutationKey`가 서로 달라 `isMutating({ mutationKey })`로는
못 센다. 공유 scope를 만드는 함수를 두고 `predicate`로 `scope.id`를 비교해 센다. 참조: 북마크 저장·해제와
폴더 추가·제거·비우기가 함께 쓰는 `bookmarkPostScope`·`isLastPendingBookmarkMutation`
(`bookmark-folder.keys.ts`, 배경은 [`BOOKMARK.md`](./BOOKMARK.md) §5).

```typescript
export const isLastPendingBookmarkMutation = (queryClient: QueryClient, postId: string) => {
  const scopeId = bookmarkPostScope(postId).id;

  return (
    queryClient.isMutating({ predicate: (mutation) => mutation.options.scope?.id === scopeId }) ===
    1
  );
};
```

---

## 12. React Query 설정

`src/shared/lib/react-query/config/queryClient.ts`

| 설정       | 값                                                                                                                                                                                                                                                                  |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Stale Time | 3분 (`3 * 60 * 1000`)                                                                                                                                                                                                                                               |
| GC Time    | 5분 (`5 * 60 * 1000`)                                                                                                                                                                                                                                               |
| Retry      | 실패 시 1회 재시도 — `SessionChangedError`·`SessionExpiredError`·429·`EDGE_BLOCKED`는 재시도 안 함 (`retry-policy.ts`의 `shouldRetryQuery`). mutation은 요청마다 `retry`로 선언한다 — `false`이거나 응답을 못 받았을 때만 1회(`shouldRetryIdempotentMutation`, §28) |
| Refetch    | 탭이 다시 보일 때(`visibilitychange` — TanStack Query 5의 `focusManager` 기준) 및 마운트 시                                                                                                                                                                         |

싱글턴 `queryClient`는 `QueryProvider`가 마운트 시 한 번 `QueryClientProvider`에 주입하고,
그 아래 앱 코드는 전부 `useQueryClient()`로 그 인스턴스를 Context에서 꺼내 쓴다(같은
인스턴스이므로 프로덕션 동작은 동일 — 테스트에서 격리된 클라이언트를 주입할 수 있게 하려는
목적이다). 싱글턴을 직접 import하는 예외는 두 곳뿐이다:

| 파일                                  | 왜 예외인가                                                                                                                        |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/providers/QueryProvider.tsx` | 싱글턴을 provider에 주입하는 유일한 지점                                                                                           |
| `src/shared/utils/auth.util.ts`       | `clearAll()`/`clearQueries()`/`applySessionExpired()`가 fetch 인터셉터(React 트리 밖)에서 호출되어 `useQueryClient()`를 쓸 수 없다 |

`.keys.ts`처럼 React 훅을 쓸 수 없는 순수 모듈은 `useQueryClient()`로 얻은 인스턴스를 호출자가
인자로 넘긴다(§5 Layer 2 참고).

---

## 12-A. 로딩 UX 규약 — 지연 게이트

**원칙**: 빨리 끝나는 대기에는 인디케이터를 띄우지 않는다. [NN/g 응답시간
3한계](https://www.nngroup.com/articles/response-times-3-important-limits/)의
"0.1초 초과 1.0초 미만의 지연에는 보통 특별한 피드백이 필요 없다"는 구간 안쪽에서만
로딩 표시가 나타나야 깜빡임이 안 생긴다.

### 상수

값을 통일하지 않고 성격별로 이름을 나눈다. 값이 같아도 서로 다른 정책이라 한쪽만
조정할 수 있어야 한다. `LOADING_INDICATOR_DELAY_MS`는 `packages/ui/src/lib/config/timing.ts`에, 나머지 둘은
`src/shared/config/const.ts`에 있다.

| 상수                                | 값    | 대상                                                     |
| ----------------------------------- | ----- | -------------------------------------------------------- |
| `LOADING_INDICATOR_DELAY_MS`        | 500ms | 조회 로딩 — `CenteredSpinner`·`DelayedFallback` 기본값   |
| `MUTATION_PROGRESS_DELAY_MS`        | 500ms | mutation 진행 표시 — 진행 토스트, 카드 오버레이, 버튼 안 |
| `LOADING_INDICATOR_MIN_DURATION_MS` | 400ms | mutation 진행 표시의 최소 노출 시간 (조회 로딩엔 미적용) |

### 조회 로딩 vs mutation 진행 표시 — 비대칭 규약

| 구분                                                                | 지연 게이트 | 최소 노출      | 하드 엣지 처리                                 |
| ------------------------------------------------------------------- | ----------- | -------------- | ---------------------------------------------- |
| **조회 로딩** (Suspense fallback, `isLoading` 분기)                 | ✅          | ❌ 불가·불필요 | CSS 페이드인(`animate-in fade-in duration-d4`) |
| **mutation 진행 표시** (`usePostCard`, `AccountUpdateLoadingToast`) | ✅          | ✅             | — (표시 주체가 계속 마운트돼 있어 불필요)      |
| **버튼 안의 처리 중 표시** (저장·생성·로그인 버튼 등)               | ✅          | ❌             | 아이콘만 CSS 페이드인. 글자는 바로 바뀐다      |

**"Suspense fallback은 자기 노출을 연장할 수 없다"는 기술적 사실**: fallback의 수명은
Suspense 경계가 소유하고, React에는 exit lifecycle이 없어 fallback이 스스로 노출을
연장할 방법이 없다. 경계 바깥에서도 suspend 여부를 관측할 수 없다. 그래서 "지연 500ms

- 응답 501ms = 1ms만 노출"이라는 새 깜빡임이 원리적으로 남는데, 이건 최소 노출이 아니라
  **CSS 페이드인**으로 무해화한다 — opacity가 거의 0인 채로 사라져 눈에 안 띄고, 최소
  노출과 달리 총 대기 시간을 늘리지 않는다. 이 비대칭은 취향이 아니라 표시 주체의
  소유권 차이에서 나온다(자세한 경위는 `docs/DECISIONS.md` 2026-09-10 항목 참고).

### 적용 방법

- **Suspense fallback**: `<AsyncBoundary loadingFallback={<DelayedFallback><PostListSkeleton /></DelayedFallback>}>`
- **`isLoading` 분기**: `if (isLoading) { return <DelayedFallback className="…">…</DelayedFallback>; }`
  — **조기 반환 가드를 그대로 유지한다.** 가드를 지연된 값으로 바꾸면 지연 구간(0~500ms)에
  가드를 통과해 바로 다음 줄의 빈 상태 분기("저장한 게 없어요" 등)에 걸린다 — 스피너
  깜빡임보다 나쁜 회귀다.
- **스피너 하나만 필요하면**: `<CenteredSpinner />`. `CenteredSpinner`는 이미 자체 게이트를
  갖고 있으므로 `DelayedFallback`으로 다시 감싸지 않는다(이중 게이트 금지).

### 버튼 안의 처리 중 표시

저장·생성 버튼을 누르면 버튼 글자가 "저장 중..."이나 도는 아이콘으로 바뀌고, 막힌 버튼·입력칸·[취소]가 흐려진다. 요청이 금방
끝나면 이 변화가 스쳐 지나가 깜빡임으로 보인다. 그래서 **막는 것은 바로, 보이는 것은 0.5초 뒤에** 한다(2026-12-19 사용자 결정,
대안 비교는 `docs/DECISIONS.md` 같은 날 항목).

```mermaid
flowchart TD
  A["버튼을 누름"] --> B["disabled로 바로 막음<br/>data-pending-grace=true라 모양은 그대로"]
  B --> C{"0.5초 안에 끝났나"}
  C -->|예| D["표시 없이 결과로 넘어감"]
  C -->|아니오| E["showPending=true<br/>흐려짐과 아이콘·글자가 함께 나타남"]
  E --> F["끝나면 바로 사라짐"]
```

새 훅을 만들지 않고 이미 있는 `useDelayedLoading`을 쓴다.

```typescript
const showPending = useDelayedLoading(isPending, MUTATION_PROGRESS_DELAY_MS);

<form onSubmit={onSubmit} data-pending-grace={isPending && !showPending}>
  <Input disabled={isPending} />
  <Button type="submit" disabled={isPending}>
    {showPending ? TEXTS.common.saving : TEXTS.mypage.save}
  </Button>
</form>;
```

- **입력칸의 초점 테두리는 바로 사라진다.** 막힌 입력칸은 브라우저가 초점을 빼앗아서, 0.5초 안에 끝나도 이 변화는 남는다. 전에도
  같았다(직접 확인, Chromium).
- **`disabled`에는 `isPending`을 그대로 넘긴다.** `showPending`을 넘기면 0.5초 동안 다시 눌러 요청이 두 번 나갈 수 있다. 로그인·가입·
  비밀번호 변경·재설정·글 등록은 버튼의 중복 클릭을 막는 것이 `disabled`뿐이다([§31](#31-두-번-눌러도-한-번만-보낸다)).
- **흐려짐은 훅으로 막을 수 없다.** `disabled`가 걸리는 순간 CSS(`disabled:opacity-50`)가 만든다. `data-pending-grace="true"`인 요소와
  그 안의 `disabled` 버튼·입력칸은 `globals.css`의 규칙이 투명도와 마우스 모양을 되돌린다.
- **메뉴 항목(`DropdownMenuItem`)에는 붙이지 않는다.** `disabled` 버튼이 아니라 `pointer-events`로만 막혀 있어, 되돌리면 요청 중에 다시
  눌린다(2026-12-19 구현 중 e2e로 재현).
- **속성을 붙이는 자리**: 함께 막히는 입력칸이나 [취소]가 있으면 그것을 감싼 요소(폼, 입력 묶음)에, 버튼만 막히면 버튼에 붙인다.
  감싼 요소에 붙이면 그 안에서 다른 이유로 막힌 버튼도 0.5초 동안 또렷해진다. 댓글 수정의 첨부 버튼처럼 그런 것이 있으면 버튼에 붙인다.
- **도는 아이콘**은 `<span className="animate-in fade-in duration-d4">`로 감싸 서서히 나타나게 한다. 최소 노출 시간은 두지 않는다.
  끝나면 창이 닫히거나 화면이 넘어가서, 붙잡으면 그만큼 늦어진다.
- **예외: 보통 1초 넘게 걸리는 요청은 바로 표시한다.** 깜빡일 일이 거의 없고, 늦추면 반응만 늦어진다. 지금은 링크 등록(`CreatePostForm`,
  중앙값 2.7초) 하나다.
- **빠뜨려도 자동으로 잡히지 않는다.** 새 저장 버튼을 만들면 `e2e/pending-display.spec.ts`나 `src/app/PendingDisplay.test.tsx`의 표에 한
  줄을 더한다.

### 이 규약을 적용하지 않는 것 (논외)

- 낙관적으로 먼저 반영하는 것(좋아요, 댓글 등록) — 기다리는 화면이 없다
- 무한스크롤 다음 페이지 `isFetchingNextPage`
- pull-to-refresh `isRefetching`

### 후속 후보 (이번 범위 밖)

- 북마크 폴더/정렬 전환 시 `placeholderData: keepPreviousData` — `isLoading`의 의미가
  바뀌므로 별도 UX 설계가 필요하다.

---

## 13. 에러 핸들링 전략

### 전역 에러 핸들링

전역 에러 핸들러는 `queryClient.ts`의 `mutationCache.onError`와 `queryCache.onError`에
정의하되, 판정 자체는 두 쪽이 공유하는 순수 함수 `resolveErrorToast()`
(`shared/lib/react-query/config/error-toast.ts`)에 있다. mutation과 query는 각자
`ErrorToastPolicy`(`MUTATION_ERROR_POLICY` / `QUERY_ERROR_POLICY`)를 넘겨 아래 두 지점만
다르게 처리한다 — 나머지 판정은 완전히 동일하다:

- **404**: `policy.skipNotFound`가 query만 `true`다. 404는 서버 장애가 아니라 화면이
  처리할 도메인 상태(삭제·비공개 글 등)이므로 query는 조용히 넘기고 각 화면의
  ErrorBoundary가 안내를 소유한다. mutation의 404는 진짜 실패이므로 토스트를 띄운다.
- **`ApiError`가 아닌 에러**(네트워크 단절 등): `policy.toastOnNonApiError`가 mutation만
  `true`다. query가 조용한 이유는 `refetchOnWindowFocus: true` + 1회 재시도(`shouldRetryQuery`) 조합에서
  화면에 떠 있는 쿼리 수만큼 토스트가 동시에 뜨는 것을 막기 위해서다.

공통 판정(우선순위 순서대로):

- **`meta.manualErrorHandling`**: 조용히 종료. mutation·query 둘 다 지원한다.
- **`SessionExpiredError`**(로그인 만료로 끝낸 요청): `meta.errorMessage`보다 먼저 조용히 종료한다 — 다시
  로그인하라는 안내는 만료 정리(`AuthUtil.applySessionExpired`의 로그인 창·안내 토스트)가 맡고, 폼 안 안내
  (`TEXTS.messages.error.signedOutBeforeSave`)는 이 에러가 아니라 상태를 보고 `useSignedOutNotice`가 띄운다 — 로그인이
  풀린 채 그 화면에 남아 있는 동안 보이고 다시 로그인하면 사라진다. 상세: [`AUTH.md`](./AUTH.md) §8-B·§8-I
- **`SessionChangedError`**(보낸 뒤 인증 세대가 바뀌어 처리하지 않고 끝낸 요청): `meta.errorMessage`보다
  먼저 본다. query이거나 로그아웃을 반영하는 중(`LogoutGraceUtil.isLoggingOut()`)이면 조용히 종료하고 —
  query는 `useAuthEpochSync`가 새 인증으로 다시 불러온다 — 그 밖의 mutation만
  `TEXTS.messages.error.sessionChanged` 토스트를 띄운다. 상세: [`AUTH.md`](./AUTH.md) §8-B
- **로그아웃 레이스**(`LogoutGraceUtil.isLoggingOut()`): 401(`NOT_LOGGED_IN` /
  `INVALID_TOKEN`)이 로그아웃 직후 구간에 온 경우 `meta.errorMessage`보다 먼저 걸러
  조용히 종료한다 — 세션 만료가 아니라 로그아웃 레이스(제자리 로그아웃의 배경 재요청,
  또는 이동 수반 로그아웃 시점에 이미 떠 있던 요청)이기 때문이다. 상세: `docs/AUTH.md` §8-E.
  로그인이 풀린 채 쓰던 화면에 둔 동안(`useAuthStore`의 `signedOutInPlace`)에 온 같은 401도 같은 자리에서
  조용히 종료한다 — 안내는 이미 떠 있는 로그인 창이 맡는다(`docs/AUTH.md` §8-I)
- **`EDGE_BLOCKED`**: `meta.errorMessage`보다 먼저 처리한다(순서 고정 — `docs/DECISIONS.md`
  2026-09-06 참고). 그러지 않으면 게시글 등록처럼 `errorMessage`를 쓰는 mutation이 이
  원인을 일반 메시지로 덮어써 사용자가 실제 원인을 알 수 없다.
- **429(요청 한도 초과)**: `EDGE_BLOCKED`와 같은 이유로 `meta.errorMessage`보다 먼저 전용 토스트를 띄운다. 문구는
  `ErrorUtil.resolveRateLimitMessage`가 고른다. 응답에 `Retry-After`가 있으면 다시 할 수 있는 시각
  (`TEXTS.messages.error.rateLimitedUntil`, "오후 4시 이후에"), 없으면 "잠시 후"(`rateLimited`)다. 에러 코드가 아니라
  HTTP 상태로 판별한다 — BE 레이트리밋뿐 아니라 앱 에러 코드 없이 오는 Lambda 동시 실행 포화 429도 여기서 받는다.
  직접 토스트를 띄우는 곳(가입, 재설정·인증 메일, 프로필 저장)도 같은 함수를 쓴다(2026-12-20).
  `EDGE_BLOCKED`와 429 토스트는 고정 id(`EDGE_BLOCKED_TOAST_ID`·`RATE_LIMITED_TOAST_ID`)를 달아,
  여러 요청이 함께 실패해도 하나만 보인다(id가 같으면 sonner가 새로 띄우지 않고 갱신한다).
- **응답을 못 받은 mutation 실패**(`ErrorUtil.isOutcomeUnknown`, 연결 끊김·504): `meta.outcomeUnknownMessage`, 없으면 공용
  `TEXTS.messages.error.outcomeUnknown`을 사용. 서버에서 처리됐을 수 있어 `errorMessage`의 "실패했어요"가 사실이 아닐 수
  있다(§28). query는 이 분기를 타지 않는다
- **`meta.errorMessage`**: 있으면 그 메시지를 사용
- **401 (`NOT_LOGGED_IN` / `INVALID_TOKEN`)**: 로그인 필요 토스트만 표시한다. 세션 정리
  (`AuthUtil.clearAll()` → `/auth/login` 리다이렉트)는 `client.ts`의 fetch 인터셉터가 이미
  수행했으므로 여기서 다시 하지 않는다(토스트 단일 소유 원칙). 이 분기에 닿는 건 사실상 토큰 없이 보낸
  `NOT_LOGGED_IN`뿐이다 — 토큰을 실어 보낸 `INVALID_TOKEN`은 로그인 만료라 `client.ts`가 `SessionExpiredError`로
  바꿔 던진다(`docs/AUTH.md` §8-B)
- **403 (`ACCESS_DENIED`)**: 접근 거부 토스트만 표시
- **그 외 `ApiError`**: 콘솔에 상세 로깅 + 사용자에게는 일반적인 "서버 에러" 토스트
- **알 수 없는 에러**: mutation은 콘솔 로깅 + 일반적인 에러 토스트, query는 조용히 종료
  (위 "`ApiError`가 아닌 에러" 참고)

**서버 오류 안내 뒤에는 오류 번호가 붙는다**(2027-01-02). `서버 오류가 발생했어요. 오류 번호: 163ba7af`처럼 보이고, 이 번호로 운영
로그에서 그 요청을 바로 찾는다(BE [`docs/DEPLOY.md`](https://github.com/BAECHAN/link-sphere_BE_NEW/blob/main/docs/DEPLOY.md) "운영 로그 읽기").

- **번호**: 응답 헤더 `x-amzn-requestid`의 앞 8자리다. `client.ts`가 `ApiError.requestId`에 담고, 전체 번호는 콘솔에 남긴다. 헤더가 없으면
  번호 없이 지금까지의 문구만 보인다.
- **붙는 때**: 5xx이고 504가 아닐 때만이다(`ErrorUtil.withErrorReference`). 504와 연결 끊김은 처리됐는지 모르는 실패라 전용 문구를 쓰고,
  429·403·404는 이유가 이미 분명하다.
- **붙는 곳**: 위 판정의 `meta.errorMessage`와 "그 외 `ApiError`" 안내, 글·댓글 폼의 버튼 위 `FormAlert`다. 신고와 공개 설정 변경도 같은
  판정을 빌려 써서 붙는다. 직접 띄우는 토스트(가입·로그인·북마크 폴더 등)와 폼을 떠난 뒤의 실패 토스트에는 붙지 않는다.
- **토스트는 8초 떠 있다**: 기본값 4초는 번호를 옮겨 적거나 캡처하기에 짧아, 번호가 붙은 토스트만 늘렸다
  (`ERROR_REFERENCE_TOAST_DURATION_MS`, 2027-01-02 사용자 결정). 공개 설정 변경의 실패 토스트는 지금처럼 닫을 때까지 남는다.
- **댓글 폼에서는 훅이 붙인다**: `CommentUtil.toLeftFormFailureDescription`이 원래 문구와 같은지 비교해 설명을 고르기 때문에, 그 전에
  붙이면 떠난 뒤의 토스트 문구가 바뀐다.
- **국내 기준**: KISA 소프트웨어 개발보안 가이드(2021.11) 287쪽은 _"오류 메시지는 정해진 사용자에게 유용한 최소한의 정보만 포함하도록
  한다"_ 고 쓴다([KISA](https://www.kisa.or.kr/2060204/form?postSeq=5)). 막는 것은 실행 환경·사용자 데이터·예외 이름·스택이고, 요청
  번호를 다룬 문장은 없다. 이 번호는 무작위 값이라 거기에 들지 않는다고 판단했다. 서버 원문 메시지는 지금처럼 보이지 않는다.

**조회 실패 토스트는 문구가 같으면 한 장이다**(2026-11-03). 오류 번호는 요청마다 달라 빼고 비교한다(`messageWithoutReference`). 위 판정이 id를 달지 않았으면 QueryCache `onError`가
문구로 id(`query-error:<문구>`)를 단다(`queryClient.ts`의 `withQueryErrorToastId`). 미리 받기가 실패한 뒤 화면이 다시
요청하거나 여러 조회가 함께 실패해도 같은 안내가 쌓이지 않게 하려는 것이다. 판정이 단 고정 id(`EDGE_BLOCKED`·429)는
그대로 쓴다. mutation은 사용자가 누른 동작마다 결과를 알려야 해 id를 달지 않는다. 다른 토스트 라이브러리·디자인
시스템의 같은 관행은 [`plans/2026-11-03-error-toast-followups-review.md`](./plans/2026-11-03-error-toast-followups-review.md)
"업계 근거"에 있다. 테스트: `query-client.test.ts`. 한계: 토스트가 떠 있는 동안 같은 문구로 또 실패하면(목록의 "다시
시도"가 곧바로 또 실패하는 등) 새 토스트가 따로 뜨지 않고, 떠 있던 토스트가 그 자리에서 사라질 때까지의 시간을 다시
센다(sonner 2.0.8 `dist/index.mjs`의 `startTimer` — 토스트 객체가 바뀌면 타이머를 다시 시작한다). 실패는 화면의 오류 문구가
계속 보여 준다.

**꺼진 구독자만 지켜보는 조회는 실패를 알리지 않게 할 수 있다**(2026-11-03). `meta.silentWhenInactive`를 단 조회가
켜진(enabled) 구독자 없이 실패하면 QueryCache `onError`가 위 판정 전에 조용히 끝낸다(`error-toast.ts`의
`isUnwatchedQueryFailure`). 닫힌 채 마운트된 폴더 선택 창처럼 실패를 보여 줄 화면이 없는 조회용이다([`BOOKMARK.md`](./BOOKMARK.md)
"hover 프리페치"). 창 쪽에서 열림 여부로 meta를 바꾸지 않는 이유: 쿼리 옵션은 쿼리당 한 벌이라 구독자가 다시 그려질
때마다 meta를 덮어써(query-core 5.108.4 `queryObserver.js`의 `setOptions`) 마지막에 그려진 창이 이긴다. 그래서 실패 순간의
`query.isActive()`(`query.js`)로 본다. 이 조회를 쓰는 훅·미리 받기가 모두 같은 meta를 달아야 덮어써도 남는다
(`bookmark-folder.queries.ts`의 `BOOKMARK_FOLDER_LIST_META`). 구독자가 0명이어도 조용해지므로 suspense 조회에는 달지
않는다 — suspense 첫 로딩은 화면이 구독하기 전에 요청한다(`queryObserver.js`의 `fetchOptimistic`). 테스트: `query-client.test.ts`
"꺼진 구독자만 있는 조회".

### 수동 에러 핸들링 (`manualErrorHandling`)

```typescript
const { mutate } = useMutation({
  retry: false,
  mutationFn: someApiFunction,
  meta: { manualErrorHandling: true },
  onError: (error) => {
    if (error instanceof ApiError && error.status === 409) {
      form.setError('email', { message: '이미 존재하는 이메일입니다' });
    }
  },
});
```

**실제 선례**: 게시글 등록·수정(`useCreatePostMutation`·`useUpdatePostMutation`은
`manualErrorHandling`, 분류는 `entities/post/utils/post.util.ts`의 `PostUtil.resolveSubmitError`,
표시는 `useCreatePost`·`useUpdatePost`). 서버 code로 고칠 수 있는 입력칸이면 `form.setError(..., { type:
'server' })`, 아니면 제출 버튼 위 `FormAlert`(`packages/ui/src/elements/FormAlert.tsx`)에 남긴다
(`docs/POST.md` §5 작성 7번, 2026-10-03). 댓글 등록·답글·수정도 같은 방식이다(분류는
`entities/comment/utils/comment.util.ts`의 `CommentUtil.resolveSubmitError`, 입력칸 에러 없이 전부
`FormAlert`, `docs/COMMENT.md` §5 "실패 안내").

### suspense 화면의 오류 안내는 `QueryErrorFallback`으로 그린다 (2027-01-02)

```tsx
<AsyncBoundary
  errorFallback={({ error, resetErrorBoundary }) => (
    <QueryErrorFallback
      error={error}
      resetErrorBoundary={resetErrorBoundary}
      message={TEXTS.notification.loadError}
    />
  )}
>
```

- **규칙**: suspense 조회를 쓰는 화면의 `errorFallback`은 이 부품을 쓰고 첫 줄 문구만 넘긴다. 서버 오류와 연결 끊김이면 5·15·30초
  뒤 스스로 다시 받고, 나머지 조회 실패는 [다시 시도] 버튼으로 받는다. 404처럼 화면이 따로 안내하는 실패는 그 안내를 먼저
  고른다(`PostDetailPage.tsx`).
- **이유**: 에러 경계가 화면을 걷어 내면 조회를 보는 곳이 없어 React Query의 창 복귀·재연결 재조회가 돌지 않는다. 글만 보이는
  오류 화면을 두면 서버가 살아나도 그 자리에서는 열리지 않는다.
- **suspense가 아닌 조회는 대상이 아니다.** 화면이 남아 있어 창에 돌아오면 React Query가 다시 받는다. 목록의 다음 쪽 실패는
  `LoadMoreError`로 둔다.
- **`AsyncBoundary`의 `errorFallback`은 함수로 불린다**(`fallbackRender`). 안에서 훅을 바로 쓰지 않고 부품을 돌려준다.
- 동작과 정한 이유: [`POST.md`](./POST.md) "스스로 다시 연결하기"

### suspense 화면은 떠날 때 데이터 없는 실패를 지운다 (2026-11-03)

suspense 쿼리(`useSuspenseQuery`·`useSuspenseInfiniteQuery`)가 데이터 없이 실패하면 그 쿼리는 gc(5분) 전까지 캐시에
남는다. 에러 경계가 리셋되기 전에는 화면이 이런 쿼리를 마운트할 때 다시 요청하지 않고 그 에러를 그대로 던지고
(react-query 5.108.4 `errorBoundaryUtils.js`의 `retryOnMount=false`, query-core `queryObserver.js`의 `shouldLoadOnMount`), 라우트의
미리 받기(`usePrefetchQuery`)도 상태가 있으면 건너뛴다. 그래서 실패한 화면을 떠났다가 5분 안에 돌아오면 서버가
회복됐어도 요청 없이 같은 에러가 뜬다.

- **규칙**: suspense 쿼리를 쓰는 화면은 떠날 때 그 쿼리가 "실패 + 데이터 없음 + 보는 화면 없음"이면 지운다. 판정은
  `isUnusedFailedQuery`(`shared/lib/react-query/unused-failed-query.ts`) 하나만 쓴다 — 1쪽이 있고 다음 쪽만 실패한
  목록처럼 데이터가 있으면 남긴다(지우면 돌아왔을 때 처음부터 다시 받는다).
- **형태**: 지우는 함수는 `.keys.ts`의 `<entity>RemoveQueries.errored<대상>`(예: `postRemoveQueries.erroredDetail`), 떠날
  때 부르는 훅은 `entities/<entity>/hooks/useRemoveErrored<대상>OnLeave.ts`(`useEffect` cleanup). 훅은 **에러 경계 밖**에서
  부른다 — 경계 안쪽 컴포넌트는 에러를 던진 채라 cleanup 시점을 보장할 수 없다.
- **지금 적용된 곳**: 상세·댓글(`PostDetailRoute`, `app/routes/AppRoutes.tsx`), 피드 목록(`PostList.tsx`), 내 댓글
  (`MyCommentList.tsx`), 알림 목록(`NotificationList.tsx`) — 앱의 suspense 쿼리 전부. 새 suspense 화면을 만들면 같은 훅을 둔다.
- **같은 화면에서 대상이 바뀔 때**(알림으로 상세 → 다른 상세): 컴포넌트가 그대로 남아 에러 경계가 리셋되지 않는다.
  경계에 `resetKeys`로 대상 id를 넘긴다(`PostDetailPage.tsx`·`CommentList.tsx`). 정리 훅과 같이 둬야 실패가 남은 글로
  돌아갔을 때 다시 던지지 않는다.
- **같은 화면에서 인증이 바뀔 때**(다른 탭의 로그인·로그아웃을 이 탭에 반영, 이 탭 로그인): 호출부가 넘길 것은 없다. `AsyncBoundary`가
  `useAuthStore`의 `authSyncedCount`를 `resetKeys` 끝에 더해 스스로 풀린다([`AUTH.md`](./AUTH.md) §8-H "인증이 바뀌는
  사이 첫 로딩 중이던 조회").
- 상세 경위: [`POST.md`](./POST.md) "조회에 실패한 화면에 다시 들어오기"

---

## 14. Toast 알림 (Sonner)

Sonner를 직접 import하지 않는다 — ESLint `custom-import/no-sonner-toast-direct-import`가
막는다. 항상 래퍼 `@baechan/ui/lib/toast/toast`의 `toast`를 사용한다 (성공/액션 확인은
하단, 오류/경고는 상단으로 위치를 분리해서 정책을 캡슐화하고 있다).

래퍼는 두 문장 이상인 문자열 메시지를 문장 조각 부품 `SentenceText`로 감싸 넘긴다 — 토스트 폭(356px)이 좁아 두 문장
문구가 뒷문장 중간에서 줄이 넘어가던 것을, 한 줄에 다 안 들어갈 때만 문장 앞에서 바뀌게 한다(2026-12-21,
[§30](#30-여러-문장-문구--넘칠-때만-문장-앞에서-줄을-바꾼다-sentencetext)). 그 전(2026-11-02 ~ 12-20)에는 문장 사이를 줄바꿈으로 이어
두 문장이면 늘 두 줄이었다. 그래서 문구에 `\n`을 직접 넣지 않는다. 한 문장 문구는 문자열 그대로, `description`과 ReactNode
메시지는 변환하지 않고 넘긴다. 안내 토스트(`packages/ui/src/lib/toast/NoticeToast.tsx`)는 설명을 같은 부품으로 그린다.
`sonner.tsx`의 `style={{ fontFamily: 'inherit' }}`는 sonner CSS가 layer 밖에서 지정한 시스템 글꼴을 덮어 Pretendard를 물려받게 한다.

문장 끝 판정(한글 바로 뒤 `.` `?` `!` 다음 공백)은 `packages/ui/src/lib/text/sentence.ts`의 `splitSentences` 한 곳에 있다.
확인창(`packages/ui/src/elements/dialog/alert-dialog/GlobalAlertDialogs.tsx`)도 같은 함수로 문장을 나눈다 — 자리마다 정규식을 따로
두지 않는다(2026-12-20, 그 전에는 세 곳의 판정이 서로 달랐다. [계획](./plans/2026-12-20-sentence-wrap-unify.md)). 확인창만은 나눈
문장을 줄바꿈으로 이어 문장마다 늘 줄을 바꾼다 — 가운데 정렬 창이라 질문과 결과가 한 줄씩 놓이는 쪽을 미리보기로 보고 골랐다
(2026-12-21, 같은 계획의 결과 블록). 한글로 끝나지 않는 문장(숫자·영문·괄호로 끝난 문장) 뒤에서는 나누지 않는다 —
닉네임 안내의 `_ . -` 같은 기호 나열을 문장 끝으로 잘못 보지 않으려고 좁힌 대가다.
폼 안 오류 상자(`packages/ui/src/elements/FormAlert.tsx`)도 넘칠 때만 줄이 바뀌는 문장 조각으로 그린다.

- **에러**: 전역 에러 핸들러가 자동으로 트리거
- **성공**: `meta.successMessage` 추가 시 자동 트리거

`meta.successMessage`는 **정적 문자열만** 받는다(`mutationSuccessHandler`,
`queryClient.ts`). `variables`에 따라 문구가 갈리는 경우(예:
`useUpdatePostVisibilityMutation`의 공개/비공개 방향)나 응답 결과에 따라 갈리는 경우(예:
`useDeletePostMutation`의 이미 없는 글)는 그 mutation의 `onSuccess(data, variables)`에서
토스트를 직접 부르고 `successMessage`는 비워 둔다 — 둘 다 넣으면 두 번 뜬다.

### 버튼 배치 (2026-11-18)

버튼(`action`)이 달린 토스트의 버튼 자리와 닫기 X 유무는 호출부가 아니라 래퍼가 정한다(`packages/ui/src/lib/toast/toast-layout.ts`의
`resolveActionLayout`). 호출부는 문구와 `action`만 넘긴다.

| 문구                                                               | 배치               | 버튼                                           | 닫기 X    |
| ------------------------------------------------------------------ | ------------------ | ---------------------------------------------- | --------- |
| 버튼 없음                                                          | —                  | —                                              | 줄 끝     |
| 한 줄(문자열 한 문장, `description` 없음)                          | 같은 줄(`inline`)  | 문구 오른쪽(좁아서 안 들어가면 아래 줄 오른쪽) | 없음      |
| 여러 줄(문장이 둘 이상이거나 `description`이 있거나 문자열이 아님) | 아래 줄(`stacked`) | 문구 아래 줄 오른쪽                            | 오른쪽 위 |

- **버튼이 둘일 때**(2026-12-23): `action`에 더해 `secondaryAction`(`{ label, onClick }`)을 넘기면 그 오른쪽에 나란히 놓인다. 자리는
  위 표 그대로고 두 버튼은 한 묶음이라 자리가 좁아도 갈라지지 않고 함께 내려간다. sonner의 `cancel`을 두 번째 버튼으로 쓰면 문구가 길
  때 두 버튼이 서로 다른 줄로 나뉜다. 그래서 sonner의 버튼 자리에 묶음을 직접 그려 넣는다(`toast-actions.ts`). 선례는 북마크 저장
  안내의 [보기] [메모 쓰기]다.
- **왜 래퍼가 정하나**: 여러 줄 문구 옆 세로 가운데에 버튼이 끼는 모양(sonner 기본)은 2026-11-02에 버린 안인데
  ([`UNSAVED-CHANGES-GUARD.md`](UNSAVED-CHANGES-GUARD.md) §5 "모양"), 그 결정이 떠난 뒤 실패 토스트 한 곳에만 들어 있어 다른
  호출부가 `action`을 넘기면 다시 나왔다. 비교한 안은 [`DECISIONS.md`](DECISIONS.md) 2026-11-18 항목.
- **호출부가 못 넘기는 옵션**: `classNames`·`className`·`style`·`closeButton`·`unstyled`. 공개 타입 `ToastOptions`에서 뺐고,
  변수·스프레드로 넘어와 타입이 못 막은 값은 래퍼가 버린다(`toast.test.ts` "toast 버튼 배치").
- **새 모양이 필요하면** `packages/ui/src/lib/toast/` 안에 토스트 함수를 만들고(`showNoticeToast`가 선례) 스토리에 견본을
  더한다. 그 폴더 안에서만 `UNSAFE_classNames`로 배치 클래스 위에 클래스를 합칠 수 있고, 밖에서 쓰면 ESLint
  `custom-import/no-toast-unsafe-class-names`가 막는다.
- **색**: 기본·로딩 토스트와 종류별(오류·경고·성공·안내) 토스트의 배경·테두리·글자색은 sonner 고정 색이 아니라 디자인 토큰에서
  만든다(부품 토큰 `packages/ui/tokens/components/sonner.tokens.json` → `SONNER_RECIPE.vars`). 호출부가 색을 넘기지 않는다.
  바꾸는 법은 [`DESIGN-SYSTEM.md`](DESIGN-SYSTEM.md) §8, 비교한 안은 [`DECISIONS.md`](DECISIONS.md) 2026-11-18 "토스트 색"과
  2026-11-30 "토스트 바탕".
- **견본**: 스토리 `packages/ui/src/atoms/sonner.stories.tsx`의 `Kinds`·`InlineAction`·`StackedAction`과 안내 토스트의
  `packages/ui/src/lib/toast/NoticeToast.stories.tsx`(`Notice`·`NoticeLeftPageFailure`). 스토리에 없는 모양은
  운영에도 없다.
- **좁은 화면의 같은 줄 배치**: 줄 수는 화면 폭을 재지 않고 호출 시점에 정하므로, 한 줄 문구도 좁은 화면에서는 버튼과
  한 줄에 안 들어갈 수 있다. 그때는 문구를 접지 않고 버튼만 다음 줄 오른쪽으로 내린다(`INLINE_ACTION_CLASS_NAMES`의
  `flex-wrap` — 줄을 나눌 때 문구의 접히기 전 폭으로 계산한다). 접힌 문구 옆 세로 가운데에 버튼이 끼지 않는다.
  - 가장 긴 "{15자 폴더 이름}에 저장했어요." + [보기]: 375px은 같은 줄, 360px은 문구 한 줄 + 버튼 아래 줄, 320px은 문구
    두 줄 + 버튼 아래 줄(2026-11-18, 스토리북 `InlineAction`의 "15자 폴더 + 보기"를 Playwright로 폭을 바꿔 가며 잰 값).
  - 회귀 테스트는 `e2e/bookmark-folder-dialog.spec.ts`의 "좁은 화면의 폴더 저장 토스트".

### 모달 위의 토스트 (2026-11-17)

Radix의 모달 Dialog·AlertDialog·드롭다운 메뉴·Select는 열려 있는 동안 `body`에 `pointer-events: none`을 건다
(`@radix-ui/react-dismissable-layer` 1.2.4 `dist/index.mjs`의 `disableOutsidePointerEvents` 처리). sonner는 Radix 밖이라 이 값을 그대로 물려받아,
토스트가 모달 위에 보이면서도 버튼·X가 눌리지 않고 클릭이 뒤의 딤에 떨어졌다. `Toaster`(`packages/ui/src/atoms/sonner.tsx`)가
두 가지로 막는다.

- `className`의 `pointer-events-auto` — 토스트가 다시 클릭을 받는다.
- `DismissableLayer.Branch`로 감싸기 — Branch 안의 클릭·포커스는 "모달 바깥"으로 치지 않는다(`index.mjs`의
  `isPointerDownOnBranch`·`isFocusInBranch`).
  이것이 없으면 토스트를 누를 때 입력 없는 모달과 드롭다운 메뉴가 함께 닫힌다.

토스트마다 따로 할 일은 없다. 모달 안에서 Tab으로 토스트에 가는 것은 여전히 안 된다(모달의 포커스 가두기). 비교한 안과
업계 조사는 [`DECISIONS.md`](DECISIONS.md) 2026-11-17 항목, 회귀 테스트는 `e2e/toast-over-modal.spec.ts`.

폰의 하단 시트는 하단 토스트와 자리가 겹친다. 북마크 폴더 시트는 열려 있는 동안 토스트를 시트 위로 올린다(2026-12-31,
[`BOOKMARK.md`](BOOKMARK.md) §5 "창이 열려 있는 동안의 토스트 자리"). 신고 창은 화면의 92%까지 차서 위에 자리가 없어, 토스트를
화면 맨 위로 보낸다([`POST.md`](POST.md) §5 "신고하기").

### 에러 토스트 유지 시간 (2026-11-02)

에러 토스트는 sonner 2.0.8 기본값대로 4초 뒤 사라진다(`node_modules/sonner/dist/index.mjs`의 `TOAST_LIFETIME = 4000`).
마우스를 올려 두거나 탭이 숨겨진 동안에는 멈춘다(같은 파일의 `pauseTimer`). 다만 **토스트가 사라진 뒤 화면에 실패 흔적이 남지
않는 곳은 닫을 때까지 남긴다.** 칸 아래 에러, 그대로 남은 입력, 되돌아간 상태 같은 흔적이 없으면 토스트를 놓친 사용자는
성공한 줄 안다.

- **근거**: WCAG 2.2.1 이해 문서는 사라지는 알림이 괜찮은 경우로 _"받은편지함을 보는 등 다른 방법으로"_ (번역) 그
  정보를 얻을 수 있을 때를 든다([Understanding 2.2.1](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html),
  [UNSAVED-CHANGES-GUARD.md](./UNSAVED-CHANGES-GUARD.md) §5에서 재인용).
- **방법**: `toast.error(message, { id: '<고정 id>', duration: Infinity })`. 닫기 X는 `Toaster`(`packages/ui/src/atoms/sonner.tsx`)의
  `closeButton`이 단다(한 줄 문구에 버튼이 달린 토스트만 빠진다 — 위 "버튼 배치"). 고정 id는 쌓임을 막는다 — 한 번에 보이는 토스트가 3개(같은 파일의
  `VISIBLE_TOASTS_AMOUNT = 3`)라 같은 실패가 반복돼 쌓이면 다른 안내가 가려진다. 같은 id면 한 장이 새 내용으로 바뀐다.
- **폼을 떠난 뒤 실패**(가입·게시글·댓글)는 제목(무엇이 실패했나)·설명(이유) 모양의 안내 토스트 `showNoticeToast`
  (`packages/ui/src/lib/toast/NoticeToast.tsx`)에 `variant: 'error'`와 고정 id를 넘긴다. 이 함수에서 오류·경고는 지속 시간을 넘기지
  않으면 닫을 때까지 남고, `variant`(오류·경고·성공·안내)와 `icon`으로 다른 용도에도 쓴다
  ([`DECISIONS.md`](DECISIONS.md) 2026-11-18 "안내 토스트").
- **전역 핸들러를 거치는 mutation**에 적용할 때는 `manualErrorHandling: true`로 빼고 `onError`에서
  `resolveErrorToast(error, { errorMessage }, MUTATION_ERROR_POLICY)`의 판정을 그대로 띄운다 — 429·보안 차단 문구와
  로그인 만료 무음이 전역과 같게 유지된다(선례 `useUpdatePostVisibilityMutation`, `entities/post/api/post.queries.ts`).
- **지금 닫을 때까지 남는 에러 토스트**: 폼을 떠난 뒤 실패(가입·게시글 등록·수정·댓글 등록·수정), 비밀번호 재설정 메일
  요청, 인증 메일 다시 보내기, 북마크 [되돌리기] 실패, 폴더 고정·해제 실패, 공개 설정 변경 실패. 곳마다 흔적이 남는지와
  판정(바꿈/그대로)은 [#488](https://github.com/BAECHAN/link-sphere_FE_NEW/issues/488)의 조사 표에 있다 — 파일 줄 번호가
  든 표라 이 문서에 옮기지 않는다. 코드에서는 `duration: Infinity`로 찾는다.

---

## 15. Mutation/Query Meta 옵션

| 키                      | 타입      | 효과                                                                                                 |
| ----------------------- | --------- | ---------------------------------------------------------------------------------------------------- |
| `successMessage`        | `string`  | 자동으로 성공 토스트 표시 (정적 문자열만 — 분기 필요 시 위 §14 예외)                                 |
| `errorMessage`          | `string`  | 기본 대신 커스텀 에러 토스트 표시                                                                    |
| `outcomeUnknownMessage` | `string`  | 응답을 못 받았을 때(연결 끊김·504) `errorMessage` 대신 표시 — 없으면 공용 `outcomeUnknown` 문구(§28) |
| `manualErrorHandling`   | `boolean` | 전역 에러 토스트 억제 (form 필드에 에러 매핑할 때 사용, mutation·query 둘 다 지원)                   |
| `silentWhenInactive`    | `boolean` | query 전용 — 켜진 구독자 없이 실패하면 토스트 억제 (닫힌 채 마운트된 창이 지켜보는 조회, §13)        |

---

## 16. Form 컴포넌트 구조

`packages/ui/src/elements/form/`

| 컴포넌트            | 용도                                                                                                                                                                                                                           |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `FormField`         | 레이블, 설명, 에러 메시지 관리 (모든 form 컴포넌트의 기반)                                                                                                                                                                     |
| `FormInput`         | 일반 텍스트 입력 필드                                                                                                                                                                                                          |
| `FormTextarea`      | 여러 줄 입력 필드. `maxCount`를 주면 칸 아래 오른쪽에 글자 수(`37 / 200`)가 보인다. 넘게 적어도 자르지 않으니 폼 스키마에도 상한을 적는다                                                                                      |
| `FormInputPassword` | 비밀번호 입력 필드 (토글 표시). `deps`(함께 재검증할 필드)·`hideErrorMessage`·`belowInput`(입력칸 아래 자체 안내)으로 비밀번호 조건 체크리스트를 붙인다 — [`AUTH.md`](AUTH.md) §8-G                                            |
| `FormCheckbox`      | 단일 체크박스                                                                                                                                                                                                                  |
| `FormCheckboxGroup` | 체크박스 그룹                                                                                                                                                                                                                  |
| `FormRadioGroup`    | 여러 항목을 펼쳐 보이고 하나를 고르는 라디오 묶음. 항목마다 설명(`description`)과 고른 동안 바로 아래에 보일 내용(`content`)을 넣는다. 값은 고른 항목의 `value`이고, 처음 값을 빈 글자로 두면 아무것도 고르지 않은 채 시작한다 |

### 입력칸을 폼에 연결하는 방식

- **ref가 실제 입력(`input`·`select`·`textarea`)까지 닿으면 `register`**: `FormInput`·`FormInputPassword`·`FormTextarea`·`FormRadioGroup`.
  값은 DOM이 들고 있어서, 입력할 때마다 컴포넌트가 다시 그려지지 않는다. `FormRadioGroup`만 고른 항목에 딸린 내용(`content`)을
  그리려고 `useWatch`로 값까지 구독해, 고를 때마다 다시 그린다.
- **값과 `onChange`로만 다루는 UI는 `useController`**: `FormCheckbox`·`FormCheckboxGroup`(Radix 체크박스는
  `<button>`이라 DOM에 값이 없다), 게시글 북마크 폴더 칸(모달로 고른다, `usePostCreateBookmarkFolderField.ts`).
- **에러만 필요하면 `useFormState({ name, exact: true })`**: `FormField`·`FormInput`처럼 에러 문구·테두리만 그리는
  곳은 값까지 구독하는 `useController`를 쓰지 않는다.
- **`register` 칸의 값을 화면에 써야 하면 `useWatch`의 `compute`**: 필요한 값만 계산해서 그 칸만 구독한다. 예를 들어
  `FormInput`의 `enableClear`는 `Boolean(값)`만 구독해, 빈칸과 값 있음이 바뀔 때만 다시 그린다. 코드로 값을 비울
  때는 `setValue` 대신 `register`의 `onChange`에 넘긴다. 그래야 글자를 지운 것과 같은 dirty·검증 시점·`deps` 처리를
  받는다. [`setValue` 문서](https://react-hook-form.com/docs/useform/setvalue)에 따르면 `setValue`는 기본적으로
  검증하지 않고 dirty도 다시 계산하지 않는다. 같은 문서는 지도 선택기처럼 입력 경로가 없는 위젯에 옵션 3개
  (`shouldDirty`·`shouldTouch`·`shouldValidate`)를 권하지만, `shouldValidate`는 폼 `mode`와 상관없이 바로 검증해서
  (react-hook-form 7.92.0 `setFieldValue`) `onSubmit` 폼에서는 제출 전에 에러가 뜬다. `useController`를 쓰던 때의
  `field.onChange('')`도 안에서 같은 `register` onChange를 탔고, React Aria `useSearchField`·Ant Design `allowClear`도
  지우기를 타이핑과 같은 onChange로 처리한다. `FormInput.test.tsx`의 "제출하기 전에 지우기 버튼으로 비우면…" 테스트가
  이 선택을 지킨다 — `setValue`와 옵션 3개로 바꾸면 이 테스트만 실패하는 것을 2026-11-03 확인했다.
- **값을 읽을 때는 `useWatch`, 값이 바뀔 때 할 일은 `form.subscribe`**: `watch()`는 쓰지 않는다. `useForm()`에서
  바로 꺼낸 `watch()`는 `react-hooks/incompatible-library`가, props로 받은 `form`의 `watch()`는 `no-restricted-syntax`가
  막는다(§2 표). `watch()`가 든 훅은 React 규칙 린트가 그 훅 분석을 통째로 건너뛴다. 또
  [`watch` 문서](https://react-hook-form.com/docs/useform/watch)는 콜백 형태 `watch(callback)`을 Deprecated로 표시하고
  `subscribe`로 옮기라고 한다(요약). 화면에 쓰는 값은 `useWatch`로 읽는다. 입력하면 실패 안내를 지우는 것처럼 다시
  그릴 필요가 없는 일은 `subscribe`로 한다(다시 그리지 않는다). 예: `useCreatePost.ts`의 `titleValue`(`useWatch`)와
  `clearSubmitErrorsOnEdit`(`subscribe`).
- **폼 전체가 다시 그려지는지는 값을 어디서 구독하느냐가 정한다**: `useWatch`는 자기를 부른 컴포넌트를 다시 그린다.
  그래서 폼을 가진 훅(`useCreatePost`·`useSignUp` 등)에서 부르면 그 칸이 바뀔 때마다 폼 전체가 다시 그려지고, 이런
  칸은 `register`로 바꿔도 리렌더가 줄지 않는다. 값을 쓰는 부분을 자식 컴포넌트로 떼면 줄일 수 있다. 하지만 아래
  측정에서 체감할 만한 비용이 아니어서 떼지 않는다. `watch` 문서도 작은 폼은 루트에서 구독해도 괜찮고, 폼이 커지면
  값을 쓰는 부분을 자식으로 옮기라고 안내한다(요약).
- **직접 측정(2026-11-03, `register` 전환)**: `FormInput.test.tsx`·`FormInputPassword.test.tsx`의 Profiler 테스트로
  쟀다. `watch` 없는 폼에 세 글자를 입력하면 `useController`일 때는 3번 다시 커밋됐고, `register`로 바꾼 뒤에는
  0번이다. `enableClear`를 켠 칸은 1번(빈칸에서 값이 생길 때)이다.
- **직접 측정(2026-11-03, 폼 전체 리렌더 비용)**: 측정 방법은 다음과 같다.
  - 운영 빌드(`vite build --mode test`, `VITE_API_BASE_URL=/api`)를 `vite preview`로 띄우고 e2e 목(`page.route`)을
    붙였다.
  - Playwright에서 CPU를 4배 감속했다(`Emulation.setCPUThrottlingRate`,
    [Lighthouse 기본값](https://github.com/GoogleChrome/lighthouse/blob/main/docs/throttling.md)). 칸마다 약 63키를
    150ms 간격으로 입력했다.
  - 키를 누른 시각(`keydown`의 `timeStamp`)부터 다음 프레임 직후(`requestAnimationFrame` 뒤 `MessageChannel`
    태스크)까지를 쟀다.
  - 결과(중앙값/p95, ms): 로그인 email(값 구독 없음) 3.4/6.1, 게시글 작성 title 8.1/12.8, 댓글 7.5/11.4. 같은
    칸에서 값 구독만 끊은 빌드는 4.6/6.5, 3.9/5.0이었다. 폼 전체 리렌더 몫은 키당 약 3ms이고, 모든 칸의 p95가 한
    프레임(16.7ms) 안이었다.
  - 측정 당시 코드는 `watch()`였다. `useWatch`로 바꿔도 같은 컴포넌트에서 구독하므로 다시 그리는 범위는 같다.
  - 측정 스크립트는 커밋하지 않았다. 타이밍에 따라 값이 흔들려 CI에 맞지 않는다.

> 네이티브 입력과, DOM `ref`를 노출하는 커스텀 컴포넌트에는 `register`를 쓰세요. 가장 단순한 방법이고 대개 리렌더가
> 가장 적습니다. 많은 컴포넌트 라이브러리의 셀렉트, 날짜 선택기, 자동완성처럼 `value`와 `onChange`로 제어되는
> 컴포넌트에는 `Controller`나 `useController`를 쓰세요. (번역, 일부)
>
> — React Hook Form FAQ "Should I use register or Controller?", https://react-hook-form.com/faqs

### 필수/선택 표시 규칙

- **필수**: `FormInput`/`FormInputPassword`에 `required`를 넘기면 `FormField`가 라벨 옆에
  `RequiredMark`(`packages/ui/src/atoms/required-mark.tsx`)를 그린다. `required`는 동시에
  input의 native `required` 속성으로도 그대로 전달된다 — 실제 "필수" 안내(스크린리더
  announcement)는 이 속성이 담당하고, `RequiredMark`는 `aria-hidden="true"`라 "별표"로
  읽히지 않는다([W3C WAI](https://www.w3.org/WAI/tutorials/forms/validation/): `required`
  속성이 필수임을 프로그래밍적으로 알린다).
- **안내 글·오류 글**: `FormInput`·`FormInputPassword`·`FormTextarea`가 글을 입력칸의 `aria-describedby`로 잇고, 검증 오류가 있으면
  `aria-invalid`를 켠다(`packages/ui/src/lib/form/form-field-message.ts`,
  [ARIA1](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA1)·[ARIA21](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA21)).
  쓰는 쪽이 넘긴 `aria-describedby`는 함께 이어지고 `aria-invalid`는 넘긴 값이 먼저다. 오류 테두리와 초점 선은
  `Input`의 `aria-invalid:` 클래스가 그리므로 부품마다 따로 칠하지 않는다. `FormCheckbox`도 같은 함수로 잇는다.
  `FormCheckboxGroup`은 항목이 여럿이라 `role="group"` 칸에 이름표(`aria-labelledby`)와 오류 글(`aria-describedby`)을 잇는다.
  `FormRadioGroup`은 `fieldset`에 오류 글을 잇고 `legend`가 이름이 된다. 오류 글은 첫 항목 위에 그린다. 검증에 걸리면 초점이 첫
  항목으로 가는데, 항목이 많으면 맨 아래는 화면 밖이기 때문이다. 폼은 초점을 먼저 옮기고 오류 글을 그 뒤에 그린다. 그래서
  라디오에 위쪽 여유(`scroll-mt-16`)를 둬, 스크롤되는 상자에서도 그 글이 들어갈 자리까지 올라가게 한다.
  두 체크박스 부품은 `useController`의 `ref`를 체크박스(묶음은 첫 항목)에 넘겨, 검증에 걸리면 폼이 초점을 준다(2026-12-16).
- **선택**: 별도 컴포넌트 없이 라벨 텍스트 자체에 "(선택사항)"을 붙인다(예: `texts.ts`의
  `POST_FORM_COMMON.titleLabel`, `categoryLabel`).
- **근거**: 필수·선택 모두 명시하는 이유는
  [NN/g](https://www.nngroup.com/articles/required-fields/)(_"필수 항목은 전부 표시하라"_,
  번역)와 [Baymard](https://baymard.com/blog/required-optional-form-fields)(_"필수와 선택
  둘 다 명시적으로 표시해야 한다"_, 번역) — 채택하지 않은 대안(별표 없이 선택만 표시)은
  [GOV.UK](https://design-system.service.gov.uk/patterns/question-pages/) 참고.
- **마커 간격(4px)**: `RequiredMark`는 `ml-1`(Tailwind spacing 토큰 1 = 4px)을 직접 준다 —
  `Label`(`packages/ui/src/atoms/label.tsx`)의 기본 `gap-2`(8px)에는 기대지 않는다. 이 `gap-2`는
  이 프로젝트가 의도적으로 정한 값이 아니라 shadcn/ui 공식 `label.tsx` 템플릿을 그대로
  가져온 것이다(2026-01-18 `7ce4c30` 커밋에서 구버전 템플릿을 현재 shadcn 레지스트리
  문자열로 통째 교체 — 대조 결과 한 글자까지 동일함을 확인). `Label`이 실제로 자식 2개
  이상(아이콘+텍스트 등)을 감싸는 용도로 쓰이게 되면 그 8px과 이 4px 요구사항이 섞이므로,
  `FormField`는 라벨 텍스트와 마커를 하나의 `<span>`으로 묶어 `Label`에는 항상 단일
  자식만 전달한다. 4px 자체는 [Ant Design 테마 토큰](https://ant.design/docs/react/customize-theme)
  `marginXXS`의 기본값을 참고했다(Ant Design 소스의 `&::before` 필수 마커 규칙이 정확히
  이 토큰을 쓴다 — 다만 Ant Design은 마커를 라벨 **앞**에 붙이고 이 프로젝트는 뒤에
  붙이므로 배치가 아니라 간격 크기만 참고한 것이다).

---

## 17. 핵심 설정 파일 위치

| 목적                 | 파일                                                                | export                 |
| -------------------- | ------------------------------------------------------------------- | ---------------------- |
| 모든 UI 문자열       | `src/shared/config/texts.ts`                                        | `TEXTS`                |
| API 엔드포인트       | `src/shared/config/api.ts`                                          | `API_ENDPOINTS`        |
| 라우트 경로          | `src/shared/config/route-paths.ts`                                  | `ROUTES_PATHS`         |
| HTTP 클라이언트      | `src/shared/api/client.ts`                                          | `apiClient`            |
| 스펙 경로 클라이언트 | `src/shared/api/spec-client.ts`                                     | `specClient`           |
| QueryClient          | `src/shared/lib/react-query/config/queryClient.ts`                  | `queryClient`          |
| Toast 래퍼           | `packages/ui/src/lib/toast/toast.ts`                                | `toast`                |
| Alert/Confirm 모달   | `packages/ui/src/elements/dialog/alert-dialog/alertDialog.store.ts` | `useAlertDialog`       |
| Auth 스토어          | `src/shared/store/auth.store.ts`                                    | `useAuthStore`         |
| 이미지 업로드 요청   | `src/shared/image/upload.api.ts`                                    | `uploadApi`            |
| 리사이즈+업로드 조합 | `src/shared/image/uploadImageAndGetUrl.ts`                          | `uploadImageAndGetUrl` |

---

## 18. 네이밍 컨벤션

| 항목                          | 규칙                                                                                                                                                                                                                                                                                                                                                                                                         | 예시                                                  |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| Feature 디렉토리              | `<도메인>/<액션>` kebab-case                                                                                                                                                                                                                                                                                                                                                                                 | `post/create/`                                        |
| Widget 디렉토리               | `<도메인>/<슬라이스>` kebab-case                                                                                                                                                                                                                                                                                                                                                                             | `post/post-card/`                                     |
| Shared 디렉토리               | camelCase                                                                                                                                                                                                                                                                                                                                                                                                    | `hooks/`, `utils/`                                    |
| 컴포넌트 파일                 | PascalCase.tsx                                                                                                                                                                                                                                                                                                                                                                                               | `CreatePostForm.tsx`                                  |
| Feature 훅                    | `use<FeatureName>.ts` — 사용자 동작을 실행하는 훅은 동사가 먼저인 `use<Action><Entity>`다. 입력칸·화면을 돕는 훅(`useBookmarkFolderSelect`)은 대상이 아니다                                                                                                                                                                                                                                                  | `useCreatePost.ts`, `useDeletePost.ts`                |
| Mutation 훅                   | `use<Action><Entity>Mutation`                                                                                                                                                                                                                                                                                                                                                                                | `useCreatePostMutation`                               |
| Query 훅                      | `use<Entity>Query`, 목록이면 `use<Entities>Query`. 더 불러오는 목록은 `use<Entities>InfiniteQuery`, suspense 훅은 `use` 뒤에 `Suspense`를 넣는다. `Fetch`는 넣지 않는다(ESLint `no-restricted-syntax`) — 아래 각주                                                                                                                                                                                           | `usePostDetailQuery`, `useSuspensePostsInfiniteQuery` |
| 미리 받기(prefetch)           | 렌더 중에 요청을 시작만 하는 훅(`usePrefetchQuery`·`usePrefetchInfiniteQuery`)은 `usePrefetch<Entity>`, hover 등 이벤트에서 `queryClient`를 인자로 받아 부르는 함수는 `prefetch<Entity>` — 둘 다 같은 `.queries.ts`에 둔다                                                                                                                                                                                   | `usePrefetchPostDetail`, `prefetchPostDetail`         |
| 쿼리 키 객체                  | `<entity>Keys`                                                                                                                                                                                                                                                                                                                                                                                               | `postKeys`                                            |
| Invalidate 헬퍼               | `<entity>InvalidateQueries`                                                                                                                                                                                                                                                                                                                                                                                  | `postInvalidateQueries`                               |
| Remove 헬퍼                   | `<entity>RemoveQueries` — 캐시에서 지우는 함수 묶음(`.keys.ts`). 실패 정리는 `errored<대상>`                                                                                                                                                                                                                                                                                                                 | `postRemoveQueries.erroredDetail`                     |
| 떠날 때 실패 정리 훅          | `useRemoveErrored<대상>OnLeave` — `entities/<entity>/hooks/`, `useEffect` cleanup에서 Remove 헬퍼를 부른다(§13)                                                                                                                                                                                                                                                                                              | `useRemoveErroredPostDetailOnLeave`                   |
| Success 핸들러                | `handle<Entity><Action>Success`                                                                                                                                                                                                                                                                                                                                                                              | `handlePostCreateSuccess`                             |
| API 객체                      | `<entity>Api`                                                                                                                                                                                                                                                                                                                                                                                                | `postApi`                                             |
| Zod 스키마 (요청/폼 검증만)   | `create<Entity>Schema`, `update<Entity>Schema`                                                                                                                                                                                                                                                                                                                                                               | `createPostSchema`, `updatePostSchema`                |
| 응답 타입 파일 (Layer 0)      | `<entity>.dto.ts` — BE 생성 타입 alias                                                                                                                                                                                                                                                                                                                                                                       | `post.dto.ts`                                         |
| TS 타입                       | 스키마와 동일 (PascalCase)                                                                                                                                                                                                                                                                                                                                                                                   | `Post`, `CreatePost`                                  |
| `config/` 파일                | `<entity>.const.ts`(그 밖의 값), `<entity>.contract.ts`(BE와 같아야 하는 입력 제약 값, §9) — `api/`·`model/`·`utils/`와 같은 `<entity>.<역할>.ts` 규칙(`const.ts` 단독 금지, `shared/config/const.ts`처럼 도메인이 없는 전역 설정은 예외). `<entity>`는 **엔티티명**이지 디렉터리 세그먼트명이 아니다 — 그룹 폴더(`entities/bookmark/folder/`) 아래에서도 파일 접두사는 엔티티명(`bookmark-folder`)을 따른다 | `bookmark-folder.const.ts`, `post.const.ts`           |
| `<Entity>[]` 배열 변수/반환값 | 복수형(`<entities>`) — 지역변수·인자·훅 반환 필드·구조분해값이 실제로 배열일 때. 그 목록을 가져오는 함수·훅도 복수형이다(`fetch<Entities>`). `List`가 남는 곳은 아래 각주                                                                                                                                                                                                                                    | `folders`, `posts`, `recentFolders`                   |
| 창·오버레이 식별자            | 창 자체(컴포넌트·훅·스토어·타입·경로·히스토리 키)는 `Dialog`, 뒤를 조작 불가로 만드는 성질은 `modal`, alert/confirm 확인창은 `AlertDialog`, 작업을 끊지 않는 안내는 `Alert`(`FormAlert`). 식별자에만 적용하고 한국어 산문의 "모달"은 허용 — 아래 각주                                                                                                                                                        | `LoginDialog`, `modal={false}`, `useAlertDialog`      |
| 작은 라벨·칩 식별자           | 누를 수 없으면 `Badge`, 누를 수 있으면 `*Chip`(상태를 켜고 끄면 `FilterChip`, 동작을 실행하면 `ActionChip`). `Tag`는 컴포넌트 이름으로 쓰지 않는다 — 아래 각주                                                                                                                                                                                                                                               | `Badge`, `FilterChip`, `ActionChip`                   |

**배열 이름 각주** (2026-12-21, 2026-09-08의 `<entity>List` 규칙을 뒤집음) — 배열 값과 그 목록을 서버에서 가져오는 함수·훅은
복수형으로 쓴다(`folders`, `fetchPosts`, `useBookmarkFoldersQuery`, 테스트의 `mockPosts`). `<Entities>`는 엔티티 이름의
복수형이다(`Post` → `Posts`). 서버 응답 필드와 같은 이름이 되는 것(`const folders = data.folders`)은 의도한 것이다.
`List`는 배열이 아닌 것에만 남는다.

- 화면 부품과 그 훅: `PostList`, `CommentList`, `usePostList`
- 응답·요청 타입과 그 객체: `PostListResponse`, `mockPostListResponse`, `previousFolderList`(`bookmark-folder.dto.ts`의
  `BookmarkFolderListResponse`는 BE의 같은 이름 스키마를 가리키는 alias다)
- 캐시 키: `<entity>Keys.list`, `postKeys.listRoot`
- 화면 상태와 문구 키: `isFolderListFailed`, `backToList`

고른 이유와 버린 안은 `docs/DECISIONS.md` 2026-12-21 "배열·목록 함수 이름" 항목에 있다.

**조회 훅 이름 각주** (2026-12-21, `useFetch<Entity>Query` 표준을 뒤집음) — `fetch`는 실제로 요청을 보내는 API 함수(`fetchPostDetail`)에만
쓴다. 조회 훅은 캐시에 새 데이터가 있으면 요청을 보내지 않고 읽기만 하므로 `Fetch`를 넣지 않는다.

- **끝의 `Query`는 빼지 않는다** — 화면에 줄 값을 만드는 훅(`usePostDetail`, `useAccount`, `useLinkPreview`, `useCategoryOptions`)이 같은
  이름을 이미 쓴다.
- **`Infinite`를 넣는다** — 더 불러오는 훅의 `data`는 `pages`를 담아 한 번에 읽는 훅과 모양이 다르다.
- **왜 바꿨나** — 옛 표준은 문서에만 있어 지켜지지 않았고 이름이 6 대 6으로 갈렸다. TanStack Query에 정해진 이름 규칙은 없지만, 문서의
  [`useFooQuery`](https://tanstack.com/query/latest/docs/eslint/prefer-query-options)와 메인테이너 블로그의
  [`useTodosQuery`](https://tkdodo.eu/blog/practical-react-query)가 같은 모양이다. `Fetch`로 통일하는 안은 이름이 길어지고
  `Query`와 뜻이 겹쳐 고르지 않았다([계획](./plans/2026-12-21-query-hook-naming.md)).
- **린트가 보는 것** — `useFetch…`·`useSuspenseFetch…`로 시작하는 이름과, `useInfiniteQuery`·`useSuspenseInfiniteQuery`를 부르는데
  `InfiniteQuery`로 끝나지 않는 이름이다. 기능 훅의 낱말 순서는 린트가 동사인지 알 수 없어 리뷰로 본다.

**`Dialog`·`modal`·`AlertDialog` 각주** (2026-09-30, `Alert` 계열 이름은 2026-11-06 정정) — 세 단어는 동의어가 아니라 층위가 다르다.
Radix `Dialog` 기반 창을 코드에서 `*Modal`·`*Dialog`로 섞어 부르던 것을 이 기준으로
통일했다(`LoginModal`→`LoginDialog`, `shared/ui/elements/modal/`→`dialog/` 등).

- **창 자체 = Dialog** — [W3C APG Dialog (Modal) 패턴](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)의
  정의는 _"다이얼로그는 기본 창이나 다른 다이얼로그 창 위에 겹쳐진 창이다"_ (번역)이다.
- **modal = 다이얼로그의 성질** — 같은 APG 문서는 _"모달 다이얼로그 아래의 창은 비활성(inert)이다"_
  (번역)라고 쓰고, [NN/g](https://www.nngroup.com/articles/modal-nonmodal-dialog/)는 모달
  다이얼로그를 _"사용자가 명시적으로 상호작용하기 전까지 주 콘텐츠를 비활성화하는"_ (번역)
  다이얼로그로 정의해 비모달 다이얼로그와 구분한다. 이 레포에서는 Radix `Dialog.Root`의
  `modal` prop(기본값 `true`), `DropdownMenu`의 `modal={false}`, z-index 토큰 `z-modal`이
  이 자리다.
- **AlertDialog = 특수한 다이얼로그** — [W3C APG Alert Dialog 패턴](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/)은
  _"중요한 메시지를 알리고 응답을 받기 위해 사용자의 작업 흐름을 끊는 모달 다이얼로그"_ (번역)로
  정의한다. 이 레포의 `GlobalAlertDialogs`·`useAlertDialog`·`openConfirm`이 이 자리다 — `GlobalAlertDialogs.tsx`는
  2026-09-30부터 `packages/ui/src/atoms/alert-dialog.tsx`(Radix `AlertDialog`)를 써서 `role="alertdialog"`로
  렌더된다(`docs/DECISIONS.md` 2026-09-30 "확인창을 Radix AlertDialog로 교체").
- **Alert = 끊지 않는 안내** — [W3C APG Alert 패턴](https://www.w3.org/WAI/ARIA/apg/patterns/alert/)은
  _"작업을 끊지 않고 주의를 끄는"_ (번역) 별도 패턴이고, [MUI Alert 문서](https://mui.com/material-ui/react-alert/)도
  둘을 혼동하지 말라고 안내한다. 이 레포에서는 `FormAlert`(`packages/ui/src/elements/FormAlert.tsx`, `role="alert"`)가
  이 자리다. 2026-09-30에는 확인창을 `Alert`로 불렀다가 2026-11-06에 `AlertDialog`로 고쳤다
  (`docs/plans/2026-11-06-ui-term-renames.md`). `openAlert`·`openConfirm`은 창 종류(`type: 'alert' | 'confirm'`)를
  여는 동작 이름이라 그대로 둔다.
- **라이브러리도 같은 층위를 쓴다** — Radix는 컴포넌트 이름이 `Dialog`이고 모달 여부는 `modal`
  prop으로 받으며, alert dialog는 별도 패키지(`@radix-ui/react-alert-dialog`)다.
  [MUI Modal 문서](https://mui.com/material-ui/react-modal/)는 _"모달 다이얼로그를 만든다면
  Modal을 직접 쓰기보다 Dialog 컴포넌트를 쓰는 편이 대개 맞다"_ (번역)고 안내하고,
  [React Aria](https://react-aria.adobe.com/Modal)는 `<ModalOverlay><Modal><Dialog>` 순으로
  감싸는 구조를 쓴다.

적용 범위는 코드 식별자(컴포넌트·훅·스토어·타입·파일/디렉터리 경로·`useBackClosableOverlay` 키·
테스트 ID·스토리 제목)다. 주석·문서·테스트 제목의 한국어 "모달"은 그대로 쓴다 — 위 출처는
영어 용어의 정의이지 한국어 표기를 정하지 않고, 사용자에게 보이는 문구(`texts.ts`)에는 애초에
"모달"이 없다.

**`Badge`·`Chip` 각주** (2026-11-06) — 누를 수 있는가로 가른다. 모양이 비슷한 작은 라벨을 업계가 한 이름으로
부르지는 않는다. [component.gallery](https://component.gallery/components/badge/)의 사례 123개 중 원문으로 센 103개는
Badge 36, Tag 26, Chip 7, Pill 5, Label 5, Status 2, Lozenge 1, 기타 21이다(사례 단위라 한 시스템이 두 번 잡히기도 한다).
이름은 갈려도 나누는 기준은 겹친다.

- **누를 수 없으면 Badge** — [Fluent 2](https://fluent2.microsoft.design/components/web/react/core/tag/usage)는
  _"사람이 바꿀 수 없는 시스템 생성 데이터를 보여주려면 배지를 쓴다"_ (번역)고 쓰고,
  [Polaris](https://shopify.dev/docs/api/app-home/web-components/feedback-and-status-indicators/badge)는 Badge를
  _"시스템이 생성한 분류"_ (번역)에 쓴다. 우리 태그는 URL 메타데이터와 AI가 채우고(BE `PostAIService.kt`), 작성자 표시는
  시스템이 붙인다. 그래서 둘 다 `Badge`다.
- **누를 수 있으면 Chip** — Google [Compose 문서](https://developer.android.com/develop/ui/compose/components/chip)는 칩을
  _"작고 상호작용하는 UI 요소"_ (번역)로 정의한다. 카드의 카테고리는 누르면 피드를 거르므로 칩이다.
- **Material의 Badge는 더 좁다** — [Compose 문서](https://developer.android.com/develop/ui/compose/components/badges)의 배지는
  _"다른 컴포저블 위에 상태나 숫자 값을 표시하는 작은 시각 요소"_ (번역)다. 우리 `Badge`는 shadcn/ui에서 온 이름이라 더 넓게
  쓴다. 다른 요소 위에 얹는 숫자·점 표시가 필요해지면 이 차이를 다시 본다.
- **칩 안의 구분** — 상태를 켜고 끄면 `FilterChip`, 동작을 실행하고 상태가 없으면 `ActionChip`이다. Flutter의
  [ActionChip](https://api.flutter.dev/flutter/material/Chip-class.html)은 _"주요 콘텐츠와 관련된 동작을 나타낸다"_ (번역).

전부 `Chip`으로 바꾸는 안은 작성자·자동 태그까지 눌리는 것처럼 보이게 해 기각했다. 비교 전체는
[계획 문서](./plans/2026-11-06-ui-term-renames.md), 용어 뜻은 [`DESIGN-SYSTEM.md` §12](./DESIGN-SYSTEM.md#12-용어-사전)에 있다.

### 폴더 네이밍 원칙

| 위치                          | 규칙                                                                                                 | ✅                                                 | ❌                                |
| ----------------------------- | ---------------------------------------------------------------------------------------------------- | -------------------------------------------------- | --------------------------------- |
| `features/<domain>/` 슬라이스 | **원칙적으로 동사(액션)만.** 단, 슬라이스 자체가 완결된 사용자 액션/flow일 때는 명사 허용(아래 각주) | `create/`, `like/`, `delete/`, `login/`, `signup/` | `create-post/`, `createPost/`     |
| `widgets/<domain>/` 슬라이스  | **`<entity>-<role>`** kebab-case 명사                                                                | `post-card/`, `post-list/`                         | `postCard/`, `PostCard/`          |
| `app/layouts/`                | **`<name>-layout`**                                                                                  | `app-layout/`                                      | `appLayout/`, `AppLayout/`        |
| 슬라이스 내부                 | **역할명 단수 소문자**                                                                               | `hooks/`, `ui/`, `utils/`                          | `hook/`, `UI/`, `utils-fn/`       |
| 도메인 폴더                   | **단수 소문자**                                                                                      | `post/`, `comment/`, `user/`                       | `posts/`, `Post/`, `user-domain/` |
| 내부 전용 폴더                | **`_` 접두사**                                                                                       | `_base/`                                           | `base/`, `__base__/`              |
| `shared/lib/`                 | **외부 라이브러리에 붙는 코드만, 라이브러리 이름으로**(아래 각주)                                    | `react-query/`, `firebase/`                        | `reactQuery/`, `query/`           |
| 에러 페이지                   | **HTTP 상태코드**                                                                                    | `404/`, `500/`                                     | `not-found/`, `error/`            |
| `pages/` 복합어               | **붙여쓰기**                                                                                         | `myaccount/`, `mycomment/`                         | `my-page/`, `myPage/`             |

**`shared/lib/`에 두는 것 각주** (2026-12-24 사용자 결정) — 이 폴더는 외부 라이브러리에 붙는 코드만 둔다. `router`는 React Router,
`virtual`은 TanStack Virtual을 줄인 이름이다. 라이브러리가 아닌 것은 관리하기 쉬운 쪽으로 정한다: 같이 고치는 것끼리는
`shared/<하는 일>/` 하나에 모으고(예: 이미지 고르기·줄이기·올리기는 `shared/image/`), 따로 고치는 순수 함수는
`shared/utils/<이름>.util.ts`에 둔다.

**`features/<domain>/` 슬라이스의 명사 허용 각주** (2026-09-08 정정) — 이 규칙은
FSD가 강제하는 게 아니다. FSD 공식 정의([FAQ](https://feature-sliced.design/docs/get-started/faq))는
_"엔티티는 앱이 다루는 현실의 개념이다. 피처는 상호작용이다 ... 사람들이 엔티티로 **하고 싶어 하는
일**이다"_ (번역, 생략은 원문 인용 그대로)라고 쓴다 — 즉 feature
슬라이스명은 "무엇을 하는가"를 담으면 되고, 그게 동사형이든 명사형(행위 자체를 가리키는
명사, 예: `login`=로그인하다/로그인)이든 공식 스펙은 구분하지 않는다. 공식
[Authentication 가이드](https://feature-sliced.design/docs/guides/examples/auth)도
`features/login/`을 그대로 쓴다. 이 레포의 `auth/login/`·`auth/signup/`가 실제로
그 형태다 — "완결된 사용자 액션/flow"(로그인, 회원가입처럼 그 자체로 하나의 흐름)일
때만 명사를 허용하고, `post/{create,update,delete,like}`처럼 한 엔티티에 걸린 개별
조작들은 계속 동사를 쓴다.

### 레이어별 허용 세그먼트

위 표가 이름 "형식"(소문자·단수 등) 규칙이라면, 아래는 레이어별로 어떤 세그먼트를
쓸지에 대한 "허용 목록" 규칙이다. 새 슬라이스를 만들 때 이 표부터 확인한다 — 암묵적으로
트리 예시만 보고 유추하면 레이어마다 다른 세그먼트가 섞이게 된다.

> **2026-09-06 `entities/user/hooks/` → `model/` 이동, 실은 근거가 틀렸었다.** 당시 커밋은
> "entities 5개 슬라이스가 훅을 `model/`에 두는데 user만 `hooks/`를 썼다"고 주장했지만,
> 그 시점 실제로 훅을 `model/`에 둔 슬라이스는 `folder`(파일 1개, 2026-08-12 작성) 하나뿐이었고
> 나머지 3개(comment·interaction·post)는 애초에 훅이 없어 비교 대상조차 아니었다. 반대편
> `user/hooks/`는 사람이 2026-01-27부터 유지해온 5개 파일이었다 — 즉 "다수 관례"는 날조였고,
> 실제로는 `hooks/`가 5:1로 우세했다. 2026-09-08 재검토 후 아래처럼 되돌렸다:
> **entities도 `hooks/`를 쓴다.** `model/`은 스키마·타입 전용으로 좁힌다.

| 레이어                | 허용 세그먼트                                                 | 규칙                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| --------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `entities`            | `api/`, `hooks/`, `model/`, `ui/`, `config/`, `utils/`, `@x/` | `model/`은 스키마·타입 정의 전용(`*.schema.ts`, `*.dto.ts`). 훅·비즈니스 로직은 `hooks/`, 상수는 `config/`, 순수 함수는 `<entity>.util.ts`로 `utils/`에(선례: `shared/utils/date.util.ts`·`common.util.ts` — 파일 접미사는 단수 `.util.ts`, 파일명은 함수명이 아니라 엔티티명). `ui/`에는 그 엔티티의 **시각적 표현**만 둔다 — 폼·버튼처럼 사용자가 무언가를 _하는_ 인터랙션 UI는 `features`에 둔다(출처: [FSD 공식 레이어 정의](https://feature-sliced.design/docs/reference/layers) — entities UI는 _"여러 페이지에서 재사용되는 시각적 표현"_ (번역), features UI는 _"폼처럼 상호작용을 수행하는 UI"_ (번역)). `@x/<참조하는-엔티티>.ts`는 다른 엔티티가 이 엔티티를 참조할 때 쓰는 교차 참조 표기(FSD 공식 관례, 2026-09-21 도입) — §5 참고 |
| `widgets`, `features` | `hooks/`, `ui/`, `utils/`, `config/`                          | 컴포넌트가 하나라도 있으면 반드시 `ui/` 아래에 둔다 — 슬라이스 루트에 직접 두지 않는다                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `pages`               | `hooks/`                                                      | 페이지 컴포넌트는 슬라이스 폴더에 바로 둔다. `hooks/`는 그 페이지 전용 오케스트레이션 로직(URL 파싱, 데이터 조회 포함, 리다이렉트 effect 등)만 담는다 — entity 쿼리도 features와 동일하게 `hooks/` 안에서만 호출한다(`custom-query-rules/no-entity-query-import-outside-hooks`가 pages도 대상). 여러 페이지에서 필요해지면 entities/features로 승격한다(2026-09-29, FSD v2.1 "pages first" 원칙 채택 — `PostDetailPage.tsx`가 유일하게 pages에 로직을 인라인으로 갖고 있던 문제를 계기로 도입)                                                                                                                                                                                                                                                  |

### entities의 그룹 폴더

도메인 이름 하나만으로 맥락이 안 드러날 때(예: `folder`가 북마크 폴더인지 다른 폴더인지
불분명했던 사례), `features`·`widgets`가 이미 쓰는 그룹 폴더 패턴(`features/bookmark/toggle/`,
`widgets/bookmark/folder-nav/`)을 entities에도 쓸 수 있다 — 예: `entities/bookmark/folder/`.
그룹을 쓰더라도 그 아래 도메인명 자체는 위 "폴더 네이밍 원칙"의 "단수 소문자" 규칙을
그대로 따른다 — `bookmark-folder/`처럼 도메인명 자체를 복합명으로 만들지 않는다.

### 실제 폴더 구조 예시

```
features/
  post/
    create/       ← 동사만 (create-post ❌)
      hooks/
      ui/
    like/
    delete/
  bookmark/
    toggle/       ← 컬렉션(폴더) 도메인 그룹 — post의 액션이 아니라 bookmark의 액션
      hooks/
      ui/
widgets/
  post/
    post-card/    ← <entity>-<role> kebab-case
      hooks/
      ui/
    post-list/
shared/
  ui/
    atoms/        ← 집합 명사 단수 (atom ❌)
    elements/
      form/
```

---

### Storybook 스토리 — 위치·제목·허용 범위 (2026-10-02)

**위치**: 스토리 파일은 컴포넌트 옆에 `<Component>.stories.tsx`로 둔다. 별도 `stories/`
폴더나 세그먼트를 만들지 않는다.

**제목**: `title`은 항상 직접 적고(auto-title 미사용), 아래 형식을 따른다. 사이드바 루트
순서는 `.storybook/preview.tsx`의 `storySort`가 레이어 순서로 고정한다.

| 레이어            | 형식                                               | 예                                               |
| ----------------- | -------------------------------------------------- | ------------------------------------------------ |
| shared            | `Shared/UI/<세그먼트>/<컴포넌트>`                  | `Shared/UI/Atoms/Button`                         |
| 패키지 `lib/`     | `Shared/UI/Lib/<폴더>/<파일>`                      | `Shared/UI/Lib/Toast/NoticeToast`                |
| entities          | `Entities/<슬라이스>[/<하위 슬라이스>]/<컴포넌트>` | `Entities/Auth/PasswordConfirmMessage`           |
| features, widgets | `<레이어>/<도메인>/<슬라이스>/<컴포넌트>`          | `Widgets/Comment/CommentList/<컴포넌트>`(형식만) |
| pages             | `Pages/<슬라이스>/<컴포넌트>`                      | `Pages/Version/VersionPage`(형식만)              |

features·widgets·pages에는 지금 스토리가 없다 — 하나뿐이던 `Widgets/Comment/CommentList/ScrollToCommentFormButton`이
2026-10-27 컴포넌트와 함께 지워졌다(`docs/COMMENT.md` "맨 위로 버튼").

- 모든 단계는 PascalCase로 쓰고(`comment-list` → `CommentList`, `alert-dialog.stories.tsx` →
  `AlertDialog`), 슬라이스 안의 `ui` 세그먼트는 생략한다. shared만 슬라이스가 없어
  `UI/<세그먼트>`를 남긴다.
- `_` 접두사 내부 폴더는 생략하고(`form/_base/Field` → `Form/Field`), 마지막 폴더명이
  컴포넌트명과 같으면 한 번만 쓴다(`dialog/image-viewer/ImageViewer` → `Dialog/ImageViewer`).
- `Temp`·`WIP`처럼 상태를 뜻하는 임시 루트 그룹을 만들지 않는다. 공개 Storybook
  (https://baechan.github.io/link-sphere_FE_NEW/storybook/)에 그대로 배포된다(2026-09-21 검증용
  `Temp/` 스토리가 이렇게 남았던 것이 이 규칙의 계기).
- **ESLint `custom-storybook/title-matches-path`(`eslint.config.js`)가 강제한다** — 파일 경로에서
  위 규칙으로 계산한 값과 `title`이 다르거나 `title`이 없으면 에러를 내고 기대값을 메시지로
  보여준다. 자동 수정은 하지 않는다(스토리 URL이 `title`에서 나오므로 pre-commit의 `--fix`가
  URL을 조용히 바꾸지 않게 하려는 것). 파일을 옮기면 `title`도 함께 고쳐야 한다.

**이름**: 사이드바의 스토리 이름은 export 이름(PascalCase, 예: `Uncontrolled`·`Controlled`)에서만 나온다.
스토리 객체에 `name`을 쓰지 않는다. 스토리가 무엇을 확인하는지는 export 위 JSDoc에 적는다.

- 공식 `eslint-plugin-storybook`은 export 이름과 같은 `name`만 잡는다(`no-redundant-story-name`).
  그래서 `'비제어형 — click으로 열림'`처럼 설명을 붙인 `name`이 통과했다(2026-11-18 발견).
  `name`을 아예 금지하는 것은 이 레포가 정한 더 엄격한 규칙이다.
  공식 문서는 `name`을 더 설명적인 이름에 쓰라고 허용한다([Writing stories](https://storybook.js.org/docs/writing-stories) "Rename stories").
- **ESLint `custom-storybook/no-story-name`(`scripts/lib/no-story-name-rule.js`)이 강제한다.**
  내보낸 스토리 객체의 최상위 `name`만 보고, `args.name` 같은 컴포넌트 prop은 보지 않는다.
  자동 수정은 없다(스토리 URL이 export 이름에서 나온다).
- export 이름 형식은 공식 `flat/recommended`의 `storybook/prefer-pascal-case`가 본다.
  이 규칙은 수정을 제안(suggest)만 하므로 `--fix`가 이름을 바꾸지 않는다.
  같은 설정이 default export, play 함수, `.storybook/main.ts`의 addon 설치 여부도 검사한다.
  다만 이 설정은 스토리 파일에서 `react-hooks/rules-of-hooks`를 끈다.
  `eslint.config.js`가 그 바로 뒤에서 이 규칙을 다시 켠다.
  그래서 스토리에서 훅을 쓸 때는 `render` 화살표 함수 안이 아니라 PascalCase 컴포넌트 안에서 쓴다(예: `dropdown-menu.stories.tsx`의 `ControlledComponent`).
  계획과 업계 사례는 [`docs/plans/2026-11-18-storybook-story-name-lint.md`](plans/2026-11-18-storybook-story-name-lint.md)에 있다.

**상태 태그**: 공용 UI 패키지(`packages/ui`)의 스토리는 meta의 `tags`에 상태를 하나 적는다
(`tags: ['ready']`). 새 부품은 `experimental`로 시작한다([`DESIGN-SYSTEM-OPERATIONS.md`](./DESIGN-SYSTEM-OPERATIONS.md)). CI가 Storybook을
빌드한 뒤 `scripts/check-story-status.js`로 스토리마다 정확히 하나인지 본다. 앱 쪽 스토리에는 적지 않는다. 상태의 뜻과 보이는 자리는
[`DESIGN-SYSTEM-PRINCIPLES.md`](./DESIGN-SYSTEM-PRINCIPLES.md#4-상태-단계) §4에 있다.

**부품 문서**: 스토리가 있는 부품은 옆에 `<Component>.mdx`를 둔다(공용 UI 패키지는 2026-12-16 디자인 시스템 4단계, 앱 쪽 `src`는
2026-12-21부터. 앱 쪽이 다른 점은 아래 "앱 쪽 문서"). 당근(SEED)과 같은
형식이고, 절의 순서는 토스(TDS)를 따르고 당근의 가이드라인 절을 더했다. 새 문서는 `packages/ui/src/atoms/button.mdx`(속성이 많은
부품)나 `packages/ui/src/atoms/dialog.mdx`(여러 조각으로 된 부품)를 본떠 쓴다.

| 자리            | 담는 것                                                                                           |
| --------------- | ------------------------------------------------------------------------------------------------- |
| `# 부품`        | 이름, 상태 배지(`<ComponentStatus />`), 무엇이고 언제 쓰는지 한두 문장, 미리보기(`<Canvas>`) 하나 |
| `## 쓰는 법`    | import 줄이 든 가장 짧은 코드. 조각이 여럿이면 조각마다 맡은 일을 적은 표                         |
| `## 예제`       | 자주 쓰는 모습마다 `###` 제목, 한두 줄 설명, `<Canvas>`                                           |
| `## 가이드라인` | 언제 쓰고 쓰지 않는지, 비슷한 부품과의 비교                                                       |
| `## 접근성`     | "기본으로 되는 것"과 "쓰는 쪽에서 할 것". 기본으로 되는 것은 브라우저에서 해 본 것만 적는다       |
| `## 속성`       | `<ArgTypes of={부품} />`. 설명과 기본값은 부품 소스의 속성 주석(`/** … @default … */`)에서 온다   |

- 패키지 문서의 독자는 패키지를 설치해 쓰는 사람이다. 이 앱의 화면 이름이나 저장소 안 문서를 적지 않는다. 속성 주석도 같다(편집기 도움말과
  배포된 타입 선언에 나온다). 저장소 사람에게 남길 이유는 `//` 주석으로 적는다.
- 글은 해요체로 쓰고, 예제 글자는 한국어로 쓴다.
- 문서를 쓴 부품의 스토리에서는 `autodocs` 태그를 뺀다. 둘 다 있으면 Storybook이 색인 오류를 낸다(설치본 10.6.9).
- **앱 쪽 문서**: 틀은 같고 세 가지가 다르다. 독자가 이 저장소의 개발자라 어느 화면에서 쓰는지 적어도 된다. "접근성" 절은 적을 것이
  있을 때만 둔다. 상태를 적지 않으므로 `<ComponentStatus />`도 쓰지 않는다. `autodocs` 태그는 토큰 값을 늘어놓은 `DesignTokens`에만
  남긴다(예외 목록은 `scripts/lib/story-docs.js`의 `APP_AUTODOCS_ONLY`).
- "접근성" 절에 키보드 동작을 새로 적으면 그것을 확인하는 테스트도 함께 둔다. 스토리의 `play`, 단위 테스트, `e2e` 중 어디에 둘지는 [`TESTING.md`](./TESTING.md) "부품의
  동작은 어디서 확인하는가"에서 정한다.
- 화면을 나란히 놓고 견주는 모음은 `.storybook/StoryGallery.tsx`의 `StoryGallery`·`StoryFigure`로 감싼다(예:
  `src/shared/ui/elements/dialog/alert-dialog/RouteAlertDialogs.mdx`). 모음의 화면은 보기 전용이라 누르거나 포커스할 수 없고, 눌러 보려면
  사이드바에서 그 스토리를 연다. 열린 확인창이 휠을 막아 문서가 멈추지 않게 한 것이다. 앱 쪽 문서에서만 쓴다.
- 예제의 설명에는 언제 쓰는지나 어떤 속성을 주는지를 적는다. 모양이나 자리가 눈에 띄게 바뀌는 속성은 예제를 하나 둔다.
- CI가 `scripts/check-story-docs.js`로 문서가 있는지, 절이 순서대로 있는지, 예제마다 설명 글과 화면(`<Canvas>`)이 함께 있는지,
  문서가 쓰는 이름을 `import`했는지, 부품이 정한 속성마다 설명이 있는지, 폐기 예정 표시가 상태 태그와 코드(`@deprecated`)에 함께 있는지 본다. `import`가 빠져도
  Storybook 빌드는 통과하고 문서를 열 때만 오류 화면이 나온다. 글 내용이
  맞는지는 보지 못한다.
- 패키지 문서는 AI가 읽을 글로도 바뀌어 npm 패키지와 공개 주소에 실린다([원칙 문서 §1.5](./DESIGN-SYSTEM-PRINCIPLES.md#ai가-읽을-글)). 그래서 쓸 수
  있는 태그는 `<Meta>`·`<ComponentStatus>`·`<Canvas of={…}>`·`<ArgTypes of={…}>`뿐이고, 미리보기에 쓰는 스토리의 `render`는 화면을 바로
  돌려주는 화살표 함수(`() => (…)`)로 쓴다. 벗어나면 CI "공용 UI 포장본 검사와 예제 앱 빌드"가 실패한다. 결과는
  `node scripts/generate-ui-docs.js <폴더>`로 본다.
- 시작하기 문서(`packages/ui/src/getting-started.mdx`)는 패키지 README를 읽어 보여 준다. 설치 방법은 README만 고친다.

**허용 범위**: 레이어가 아니라 "Provider 없이 렌더되는가"로 가른다. props만으로 그려지는
컴포넌트(React Query·라우터·auth 컨텍스트가 필요 없는 것 — 전역 Zustand 스토어는 Provider가
필요 없어 해당)는 어느 레이어든 스토리를 둘 수 있다. Provider가 필요한 컴포넌트는 지금
Storybook에 그 환경(QueryClient·라우터·MSW decorator)이 없어 대상이 아니다. 앱 전용 공용 부품은 스토리가 필수라, 필요한
Provider를 스토리 파일 안에서 직접 감싼다(`QueryErrorFallback.stories.tsx`의 `QueryClientProvider`) — 근거와 기각한
대안은 `docs/DECISIONS.md` 2026-10-02 "Storybook 제목 규칙과 허용 범위" 참고.

---

## 19. 개발 커맨드

```bash
pnpm dev            # 개발 서버 (port 31119, localhost 모드)
pnpm build          # tsc -b && 공용 UI 패키지 타입 검사 && vite build && node scripts/inject-csp.js (CSP 주입 포함)
pnpm type-check     # TypeScript 타입 검사 (tsc -b --noEmit, 이어서 공용 UI 패키지의 tsc --noEmit)
pnpm lint           # ESLint 검사 (--max-warnings 0)
pnpm lint:fix       # ESLint 자동 수정
pnpm format         # Prettier 포맷
pnpm format:check   # Prettier 검사만
pnpm check          # type-check + lint + format:check + check:deps 일괄
pnpm check:fix      # lint:fix + format + type-check
pnpm check:docs     # README/docs/CLAUDE.md가 가리키는 경로·줄 번호·코드 이름 검증 (scripts/check-docs.js)
pnpm check:pr-body <파일>  # PR 본문 형식 검사 (scripts/check-pr-body.js, docs/PR-BODY-CHECK.md)
pnpm check:manual-issue <파일>  # 확인 이슈 본문 형식 검사 (scripts/check-manual-issue.js, docs/MANUAL-CHECK.md)
pnpm check:changeset  # 공용 UI 패키지를 고친 변경에 changeset 파일이 있는지 확인 (scripts/check-changeset.js)
pnpm docs:index  # 문서 색인 다시 만들기 (scripts/generate-doc-index.js)
pnpm check:deps     # 의존성 규칙 검사 — entities @x·미선언 패키지 등 (.dependency-cruiser.cjs, scripts/check-deps.js)
pnpm check:cloudfront  # CloudFront 설정을 커밋된 스냅샷과 비교 (AWS 자격증명 필요, --write로 갱신, docs/DEPLOY.md)
pnpm validate       # .env 존재 확인(check:env) + check
pnpm graph <정규식>  # 그 모듈에 import로 닿는 파일을 레이어별 색 그림으로 (scripts/dep-graph.js, 예: "useClickGuard[.]ts$")
pnpm graph:focus <정규식>  # 그 모듈의 바로 이웃만 — 그 모듈을 import하는 파일(위)과 그 모듈이 import하는 파일(아래)
                    # graph·graph:focus 뒤에 --text를 붙이면 브라우저 없이 목록만 출력(.claude/CLAUDE.md "공통 지침을 이 레포에서 따르는 법")
pnpm graph:archi    # 슬라이스 단위 전체 구조(pages → entities, shared 제외)
node scripts/dep-graph.js --affected <기준 커밋>  # 바뀐 src 파일과 거기 닿는 파일 그림(마크다운) — CI가 PR마다 Step Summary와 PR 댓글(하나를 계속 갱신)에 붙인다
pnpm codegen        # openapi.json → openapi.gen.ts 타입 생성
pnpm tokens  # 토큰 원본 → CSS·토큰 목록·부품 레시피·값 표 생성 (docs/DESIGN-SYSTEM.md §5)
pnpm codegen:fetch  # BE에서 openapi.json 새로 받아오기
pnpm test:related   # 바뀐 파일과 관련된 Vitest 테스트만 실행 (로컬·pre-push)
pnpm test           # Vitest 테스트 전체 실행 (CI)
pnpm test:watch     # Vitest 테스트 감시 모드
pnpm test:coverage  # 커버리지 리포트
pnpm test:storybook # Storybook 스토리 테스트 (vitest --project=storybook)
pnpm test:e2e       # Playwright e2e (chromium + mobile-chrome, docs/TESTING.md §13)
pnpm test:e2e:report  # 마지막 Playwright 실행 결과 보고서 열기
pnpm test:mutation  # StrykerJS 변이 테스트 (stryker.config.json, docs/TESTING.md — --mutate <파일> 없이 돌리면 src 전체라 오래 걸린다)
pnpm perf:lh        # Lighthouse CI — 공개 페이지 (lighthouserc.cjs, docs/PERFORMANCE.md)
pnpm perf:lh:auth   # Lighthouse CI — 로그인 필요 페이지 (lighthouserc.auth.cjs, LH_TEST_PASSWORD 필요)
pnpm storybook      # Storybook (port 6006, 공개본은 https://baechan.github.io/link-sphere_FE_NEW/storybook/)
pnpm pack:ui        # 공용 UI 패키지 포장본(packages/ui/dist) 빌드, AI가 읽을 글(dist/docs) 만들기, 검사, 묶음 파일 만들기 (docs/DESIGN-SYSTEM-PRINCIPLES.md §1.5 "포장본(dist)")
pnpm build:example  # pack:ui를 마친 뒤 예제 앱(examples/next)에 다시 깔고 next build
```

---

## 20. 클릭 가능한 요소와 커서·텍스트 선택 규칙

토큰 CSS(`packages/ui/src/styles/tokens.css`)의 `@layer base`에서 전역으로 처리한다 — 개별 컴포넌트에
`cursor-pointer`나 `select-none`을 직접 붙이지 않는다. 커서 규칙의 배경은
`docs/DECISIONS.md`의 2026-09-03 항목 참고.

### 자동으로 pointer가 붙는 대상

| 분류       | 대상                                                                                                                   |
| ---------- | ---------------------------------------------------------------------------------------------------------------------- |
| 태그       | `button`, `summary`, `select`, `input[type=checkbox\|radio\|file]`                                                     |
| ARIA role  | `button`, `link`, `menuitem`, `menuitemcheckbox`, `menuitemradio`, `option`, `tab`, `switch`, `checkbox`, `radio`      |
| 형제 label | `[role=checkbox]`/`[role=radio]` 뒤따르는 형제 `label`(`~` 결합자, 인접 아님. 예: `FormCheckbox`, `FormCheckboxGroup`) |
| 감싼 label | 막히지 않은 `input[type=radio]`를 감싼 `label`(`:has()`. 예: `FormRadioGroup`)                                         |

태그 셀렉터(`button`/`select`/`input`)는 `:disabled`를, ARIA role 셀렉터는
`aria-disabled="true"`/`[data-disabled]`를 각각 제외한다(`summary`는 제외 조건 없음).
따라서 native `disabled`가 아닌 `<button aria-disabled="true">`는 이 규칙에서 빠지지
않는다.

### 자동으로 select-none이 붙는 대상

같은 이유(드래그해도 라벨 텍스트가 선택되지 않아야 한다)로 커서 규칙 바로 아래에
별도 `@layer base` 블록으로 모아둔다. 셀렉터는 커서 규칙과 다르다:

| 분류      | 대상                                                                                                              |
| --------- | ----------------------------------------------------------------------------------------------------------------- |
| 태그      | `button`, `summary`, `label`                                                                                      |
| ARIA role | `button`, `link`, `menuitem`, `menuitemcheckbox`, `menuitemradio`, `option`, `tab`, `switch`, `checkbox`, `radio` |
| 의사 요소 | `::placeholder`                                                                                                   |

- `select`(native)·`input[type=checkbox|radio|file]`는 뺐다 — `user-select`가 무의미한
  요소라서.
- `label`은 커서 규칙에는 없지만 여기엔 있다 — 체크박스/라디오 형제 label도 클릭
  가능한 라벨 텍스트이기 때문(`FormCheckbox.tsx`의 raw `<label>`에는 없고
  `FormCheckboxGroup.tsx`에는 있던 불일치를 이걸로 해소).
- `:disabled`/`aria-disabled`를 제외하지 않는다 — 비활성 버튼의 라벨도 선택 대상이
  아니긴 마찬가지라서.
- `a[href]`는 **의도적으로 넣지 않는다** — `MyCommentCard.tsx`처럼 `<Link>`가 댓글
  본문 전체를 감싸는 구조가 있어, 여기 넣으면 본문이 복사 불가가 된다. `<a>` 기반
  네비게이션(`BottomTabBar`, `Sidebar` NavItem)은 전역 규칙 대상이 아니라서 각
  컴포넌트에 `select-none`을 직접 붙였다.
- 본문·제목·입력값(`MarkdownContent`, `PostCard` 제목, `input`/`textarea`)은 복사
  대상이므로 이 규칙 밖에 있다 — 단 **placeholder는 입력값이 아니라 안내 문구라
  이 예외에서 빠진다.** `::placeholder`는 pseudo-element라 `:is()`로 `button`/`label`과
  묶을 수 없어 별도 `@layer base` 블록(토큰 CSS, 이 블록 바로 아래)으로 둔다 —
  `input`/`textarea` 요소 자체엔 걸지 않으므로 입력값 선택·타이핑은 그대로 된다.

### 새 컴포넌트를 만들 때

1. `Button`(`packages/ui/src/atoms/button.tsx`) 또는 raw `<button>`을 쓴다 → 커서·선택 방지
   둘 다 아무것도 안 해도 붙는다.
2. Radix 프리미티브를 새로 감쌀 때는 그 프리미티브가 `button`이나 위 role을 렌더링하는지
   확인한다(Radix 소스에서 확인 가능) → 대부분 자동으로 커버된다.
3. 불가피하게 `div`/`span`에 `onClick`을 달아야 하면 `role="button"`을 반드시 함께
   지정한다. ESLint `custom-a11y/clickable-needs-interactive-element`(`eslint.config.js`)가
   이를 강제한다 — `role`도 `aria-hidden="true"`도 없이 `onClick`만 달면 린트가 막는다.
4. 클릭이 아니라 포인터 오버로 발생하는 어포던스(예: `SelectScrollUpButton`/
   `SelectScrollDownButton`의 자동 스크롤)는 대상이 아니다 — `cursor-default`를 유지한다.
5. `<a>`/`<Link>`로 렌더되는 네비게이션 항목은 두 규칙 다 자동으로 안 붙는다 —
   커서는 preflight의 기본 `pointer`(브라우저 기본값)로 이미 되지만, 텍스트 선택
   방지가 필요하면 `select-none`을 직접 붙인다.

### shadcn 컴포넌트 재생성 시 주의

`dropdown-menu.tsx`(`SubTrigger`/`Item`/`CheckboxItem`/`RadioItem`)와 `select.tsx`
(`SelectItem`)는 shadcn 기본값(`cursor-default`)을 의도적으로 제거해뒀다. shadcn
CLI로 이 컴포넌트를 다시 생성하면 `cursor-default`가 되돌아오므로, 재생성 후 해당
클래스를 다시 지워야 한다.

---

## 21. 체크리스트: 기존 엔티티에 새 기능 추가

- [ ] `entities/<entity>/model/<entity>.dto.ts` — 응답 타입이 바뀌었으면 확인/override 추가
- [ ] `entities/<entity>/model/<entity>.schema.ts` — 요청/폼 검증 Zod 스키마 추가/확인
- [ ] `entities/<entity>/api/<entity>.api.ts` — API 함수 추가
- [ ] `entities/<entity>/api/<entity>.keys.ts` — 쿼리 키, invalidation, success handler 추가
- [ ] `entities/<entity>/api/<entity>.queries.ts` — React Query 훅 추가. mutation은 `retry`를 선언한다(§28)
- [ ] `src/shared/config/texts.ts` — 새 TEXTS 키 추가 (success/error/warning 메시지)
- [ ] `src/shared/api/generated/` — 새 BE 경로가 `specClient`에 안 보이면 `pnpm codegen:fetch` → `pnpm codegen`으로 스펙을 갱신(`docs/OPENAPI-CODEGEN.md` §5-1)
- [ ] `features/<도메인>/<액션>/hooks/use<FeatureName>.ts` — 비즈니스 로직
- [ ] `features/<도메인>/<액션>/ui/<FeatureName>Form.tsx`·`<FeatureName>Button.tsx` — 얇은 UI
- [ ] `src/test/submit-sites.ts` — 쓰기 요청을 보내면 두 번 눌러 볼 곳으로 적는다. 빠뜨리면 테스트가 실패한다(§31)
- [ ] `src/pages/<page>/` 페이지에 연결

## 22. 체크리스트: 새 Entity/Widget 추가

- [ ] 위 "새 기능 추가" 체크리스트 전부
- [ ] `src/entities/<entity>/` 디렉토리 구조 생성 (api/, model/)
- [ ] 복합 UI가 필요하면 `src/widgets/<도메인>/<슬라이스>/` 생성 (hooks/, ui/)
- [ ] `src/shared/config/route-paths.ts` — 라우트 상수 추가
- [ ] `src/app/routes/AppRoutes.tsx` — 라우트 등록. `handle: { screenName: … } satisfies RouteHandle`에 브라우저 탭 제목으로
      쓸 화면 이름을 적는다(다른 화면과 겹치지 않게). 화면의 큰 제목은 `<h1>` 하나로 두고, `AppLayout`을 쓰지 않는 화면이면
      본문이 `<main>` 안에 있는지 본다
- [ ] 화면 접근성 검사 — 새 경로를 `src/test/page-a11y-routes.ts`의 `PAGE_A11Y_ROUTES`에 더하고, `e2e/page-a11y.cases.ts`의
      `PAGE_CASES`에 그 화면을 여는 법을 적는다(안 적으면 타입 오류가 난다). 창이나 메뉴처럼 눌러야 나오는 상태는
      `STATE_CASES`에 더한다. 탭 제목이나 경로를 빠뜨리면 `src/app/routes/page-coverage.test.ts`가 실패한다
- [ ] `infra/cloudfront-functions/spa-fallback.js`의 `APP_ROUTES` — 같은 경로 추가(병합하면 `deploy.yml`이 Function을
      게시한다, `docs/DEPLOY.md` "CloudFront Function"). 빠뜨리면 `src/app/routes/cloudfront-functions.test.ts`가
      실패하고, 그대로 배포하면 새 라우트에 직접 접속했을 때 화면은 정상이지만 HTTP 상태가 404가 된다
- [ ] `src/pages/<page>/` — 페이지 파일 생성
- [ ] ESLint 레이어 경계 확인 (상위 레이어 import 없는지)

---

## 23. Util Class 패턴

`*.util.ts`(디렉터리는 복수 `utils/`, 파일 접미사는 단수 `.util.ts`)는 바레 함수를
export하지 않고 `export class <Name>Util { static ... }` 형태로 정적 메서드를 묶는다 —
`shared/utils/`의 모든 `*.util.ts`가 이 형태다(유일한
예외였던 객체 리터럴 `file.util.ts`는 쓰는 곳이 없어 2026-10-01에 지웠다). `entities/*/utils/`도 같은
형태를 따른다.

참조: `src/entities/comment/utils/comment.util.ts`(아래 예시), `src/shared/utils/common.util.ts`

```typescript
export class CommentUtil {
  /**
   * 댓글 등록/수정 요청이 실제로 전송할 JSON 바디와 같은 모양을 만들어 그 UTF-8 바이트를 잰다.
   */
  static estimateCommentPayloadBytes(
    content: string,
    existingImageUrls: string[],
    pendingImageCount: number
  ): number {
    // ...
  }
}

// 호출부
CommentUtil.estimateCommentPayloadBytes(content, existingImageUrls, pendingImageCount);
```

파일에 함수가 하나뿐이어도 클래스로 감싼다 — 나중에 관련 함수가 늘어날 때 같은
`<Name>Util` 네임스페이스에 자연스럽게 모이고, 다른 `*.util.ts`와 import 시
구조분해 없이 `<Name>Util.method()` 형태로 일관되게 호출할 수 있다.

---

## 24. 모바일 키보드 힌트(`enterKeyHint`·`inputMode`) 패턴

두 속성 모두 **가상 키보드에만 영향을 주고 폼 값·제출·검증에는 관여하지 않는다** —
`enterKeyHint`는 Enter 키 라벨(아이콘)만, `inputMode`는 표시되는 자판 종류만 바꾼다
([MDN — enterkeyhint](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/enterkeyhint),
[MDN — inputmode](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inputmode)).
다만 **Android 특정 조건에서는 `enterKeyHint`가 실제 동작도 바꾼다** — 아래 "Android
주의" 참고.

### 언제 `enterKeyHint`를 쓰는가

Enter가 제출·확정으로 이어지는 필드 중 **뒤에 다른 입력칸이 없는 경우(단일 입력
지점)** 에만 단다:

| 상황                                  | 값         | 예시                                                                                                                  |
| ------------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------------- |
| 검색                                  | `"search"` | `NavbarSearch.tsx`, `MobileNavbarSearch.tsx`, `BookmarkSearch.tsx`                                                    |
| 이름 확정(폴더 생성·이름변경, 닉네임) | `"done"`   | `BookmarkFolderSidebar.tsx`, `BookmarkFolderNameSheet.tsx`, `BookmarkFolderSelectDialog.tsx`, `UpdateAccountForm.tsx` |

로그인·회원가입·글 등록/수정 제목처럼 **뒤에 다른 필드가 있는 다중 필드 폼에는 달지
않는다** — 아래 Android 주의 참고. 댓글 textarea처럼 Enter가 실제로 줄바꿈인 곳도
달지 않는다(기본 힌트가 이미 맞다).

### Android 주의 — 단일 입력 지점으로 범위를 좁힌 이유

> Android는 원래 Enter 키를 Blink(페이지)에 보내기 전에 가로채서 다음 필드로
> 포커스를 옮긴다. `enterkeyhint`가 있으면 이제 keydown·keypress·keyup 이벤트를
> 그대로 페이지에 보내게 된다. (번역, 일부 생략)
>
> — Chromium blink-dev, Dave Tapuska, "Intent to Implement and Ship: Enter Key Hint",
> https://groups.google.com/a/chromium.org/g/blink-dev/c/Hfe5xktjSV8/m/Re-SMF3wAwAJ

즉 **뒤에 다른 필드가 있는 폼**에 `enterKeyHint`를 달면 Android에서만 "다음 칸
이동"이 "즉시 제출"로 바뀌는 회귀가 생길 수 있다(iOS는 이 가로채기가 없어 영향
없음). 실제로 `CreatePostForm.tsx`의 URL 필드에 `enterKeyHint="send"`를 달았다가
([PR #206](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/206)) 이 부작용 +
"이미 항상 보이는 고정 등록 바가 있어 중복" + "URL은 타이핑보다 붙여넣기가 많아
흐름과 안 맞음"이라는 이유로 다시 뺐다
([PR #210](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/210)).

### 언제 `inputMode`를 쓰는가

값의 형태가 특정 자판에 맞지만(URL·숫자 등) **네이티브 `type="url"`/`type="number"`을
쓰기엔 이미 자체 검증(zod 등)이 있거나 네이티브 UI(스피너 등)를 원치 않는 경우**
`type="text"` 위에 `inputMode`만 얹는다:

| 상황                                       | 값      | 예시                                       |
| ------------------------------------------ | ------- | ------------------------------------------ |
| URL(자체 zod 검증 사용, 폼에 `noValidate`) | `"url"` | `CreatePostForm.tsx`, `UpdatePostForm.tsx` |

[MDN — inputmode](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inputmode):
_"inputmode 속성은 입력값에 유효성 검증 요건을 부과하지 않는다"_(번역) — 네이티브
검증이 필요하면 `type`을 쓰라고 권장하지만, 이미 zod로 검증하는 필드는 `inputMode`만
으로 키보드만 최적화하는 쪽이 더 단순하다.

### `type="search"`는 왜 안 쓰는가

검색 인풋(`NavbarSearch` 등)은 자체 아이콘·지우기 버튼(`Input`의 `onClear`)·
(`NavbarSearch`는 `role="combobox"`까지) 이미 갖추고 있어 `type="search"`가 주는
네이티브 UI(브라우저별 스타일링, WebKit 전용 비표준 지우기 버튼)를 다시 가져올
이유가 없다:

> Chrome은 검색 필드 좌우에 1px 패딩을 추가하고 macOS에서는 모서리를 둥글게
> 만든다. macOS의 Safari도 모서리를 둥글게 하고 너비를 30px 가까이 늘린다. (…)
> 라벨이나 제출 버튼에 이미 "검색"이라는 단어가 있다면 `<input type="search">`를
> 쓰지 않는 게 낫다. 검색 폼 전체가 `role="search"` 랜드마크 안에 있다면 거의
> 확실히 쓰지 않는 게 낫다. (번역, 일부 생략)
>
> — Adrian Roselli, "Maybe Ignore type=search"(2019),
> http://adrianroselli.com/2019/07/ignore-typesearch.html

그래서 검색 인풋은 `type` 없이(기본값 `text`) `enterKeyHint="search"`만 단다 —
`inputMode="search"`는 MDN 설명(_"검색에 최적화된 가상 키보드. 예를 들어
return/submit 키가 'Search'로 라벨링될 수 있고, 그 외 다른 최적화가 있을 수도
있다"_, 번역)이 `enterKeyHint`와 거의 겹쳐 추가 이득이 불확실해 넣지 않았다.

### 결정 흐름

```mermaid
flowchart TD
  A["새 입력 필드"] --> B{"Enter가 줄바꿈인가?"}
  B -->|"예(textarea)"| C["아무 것도 안 함"]
  B -->|"아니오(제출·확정)"| D{"뒤에 다른 입력칸이 있는가?"}
  D -->|"있음"| C
  D -->|"없음(단일 입력 지점)"| E["enterKeyHint (search/done 등)"]
  A --> F{"값의 형태가 특정 자판에 맞는가?(URL 등)"}
  F -->|"예 + 자체 검증(zod) 사용"| G["type=text + inputMode"]
  F -->|"예 + 네이티브 검증 원함"| H["네이티브 type (url/email/tel)"]
  F -->|"검색인데 커스텀 스타일 컴포넌트"| I["type=text + enterKeyHint=search<br/>(type=search 지양)"]
```

### 참고

- 도입 배경·전체 대상 필드 목록: `docs/plans/2026-09-27-enterkeyhint-inputmode.md`
- 브라우저 지원: 두 속성 모두 Baseline "Widely available"(2021년 하반기부터) —
  [caniuse: enterkeyhint](https://caniuse.com/mdn-html_global_attributes_enterkeyhint),
  [caniuse: inputmode](https://caniuse.com/input-inputmode)

---

## 25. 스크롤 규칙 — URL이 바뀌면 맨 위로

**URL이 바뀌면(PUSH·REPLACE) 맨 위로 가는 것은 전역 규칙이다 — 기능마다 `window.scrollTo`를 넣지 않는다.**
[`RootLayout.tsx`](../src/app/routes/layouts/RootLayout.tsx)의 `<ScrollRestoration />`(react-router-dom)이
담당한다. 키가 `location.key`라 검색 파라미터만 바뀌어도 새 위치로 보고 맨 위로 보내며,
뒤로가기(POP)는 저장된 위치로 복원한다.

| 이동 종류                                                            | 동작                                | 해야 할 일                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| -------------------------------------------------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 경로·검색 파라미터 변경(필터·검색·폴더 전환 등)                      | 맨 위로                             | 없음 — 전역 규칙이 처리                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| 뒤로가기(POP)                                                        | 저장된 위치로 복원                  | 없음                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| 같은 URL에 `state`만 싣는 push(오버레이·모달·패널)                   | **스크롤 유지해야 함**              | `preventScrollReset: true`를 명시한다 — 뒤로가기로 닫히는 오버레이는 직접 push하지 않고 [`useBackClosableOverlay.ts`](../src/shared/hooks/useBackClosableOverlay.ts)로 연다(이 옵션은 [`overlay-entry.ts`](../src/shared/lib/router/overlay-entry.ts)가 준다, [BACK-NAVIGATION.md](./BACK-NAVIGATION.md)). 훅을 쓸 수 없는 자리는 `OverlayEntry`를 직접 부른다: [`MarkdownContent.tsx`](../src/shared/ui/elements/MarkdownContent.tsx), [`auth.util.ts`](../src/shared/utils/auth.util.ts) |
| 지금 보는 화면 안의 해시 이동(상세의 댓글 링크 `/post/:id#comments`) | **맨 위로 올리지 않고 해시 위치로** | `replace`(같은 글 엔트리를 쌓지 않음) + `preventScrollReset`을 함께 준다 — 선례: [`PostCard.tsx`](../src/widgets/post/post-card/ui/PostCard.tsx)의 댓글 `Link`(`isDetail`일 때만), 해시 위치로의 스크롤은 `CommentList`가 맡는다                                                                                                                                                                                                                                                           |

**오버레이 안의 링크로 다른 화면으로 떠날 때는 오버레이 엔트리를 `replace`로 교체한다(2026-11-07).** 엔트리를 남기면 뒤로
왔을 때 오버레이가 다시 열린다. `close()`(`navigate(-1)`)와 다음 이동을 한 핸들러에서 같이 부르면 둘이 겹치므로 쓰지 않는다 —
선례: [`Sidebar.tsx`](../src/widgets/layout/sidebar/ui/Sidebar.tsx)의 `useDrawerLink`,
[`useMobileSearchPanel.ts`](../src/widgets/layout/navbar/hooks/useMobileSearchPanel.ts).

**코드로 스크롤할 때는 `behavior: ScrollUtil.getBehavior()`(2026-10-14).** `scrollIntoView`·`scrollTo`에
`behavior: 'smooth'`를 직접 쓰면 기기에서 "동작 줄이기"를 켠 사용자에게도 화면이 미끄러진다(WCAG 2.3.3).
[`scroll.util.ts`](../packages/ui/src/lib/scroll/scroll.util.ts)가 `prefers-reduced-motion: reduce`면 `'auto'`(즉시)를,
아니면 `'smooth'`를 준다. ESLint `no-restricted-syntax`가 `behavior: 'smooth'` 리터럴을 막는다(`eslint.config.js`
`RESTRICTED_SYNTAX_COMMON`). CSS 애니메이션·트랜지션은 [토큰 CSS](../packages/ui/src/styles/tokens.css) 끝의 동작 줄이기
블록이 전역으로 처리한다(2026-10-15, 규칙은 `motion-ux` skill).

**가상 스크롤 목록의 함정(2026-09-30에 고침).** 피드·북마크 목록은 TanStack Virtual로 그리는데,
새 행을 처음 측정할 때 "현재 스크롤 위쪽 행이 추정보다 커졌으면 그만큼 스크롤을 보정"한다. 이
판단에 쓰는 스크롤 위치 캐시는 scroll 이벤트로만 갱신되므로, `ScrollRestoration`이 방금 맨 위로
보낸 같은 커밋에서 옛 위치 기준으로 보정해 리셋을 되돌렸다(직접 계측: `scrollTo(0,0)` 3ms 뒤
`scrollTo({top:1121})`). [`useWindowGridVirtualizer.ts`](../src/shared/hooks/useWindowGridVirtualizer.ts)의
`shouldAdjustScrollOnItemResize`가 "캐시와 실제 스크롤이 한 화면 이상 벌어졌으면 보정하지 않는다"는
가드로 막는다. 새 가상 스크롤 목록도 이 훅을 쓰면 자동으로 적용된다. 이 콜백은 라이브러리 기본
판정을 통째로 대체해서 기본 판정을 옮겨 적어 두었다 — `@tanstack/virtual-core`를 올려 원본 판정이
바뀌면 `useWindowGridVirtualizer.test.ts`의 차등 테스트(같은 상황에서 라이브러리 기본과 복제본의
보정을 비교)가 실패하니, 그때 원본을 다시 옮겨 적는다. 단, 3.22.5는 첫 측정 판정에 조건이 하나 늘었는데
(`_measuringRemount`, `dist/esm/index.js` 1327행. 사라졌다 다시 그려진 행도 첫 측정으로 본다) 차등 테스트가 잡지 못했고
복제본에도 없다(2027-01-02 확인, 고치지 않음. 화면에 미치는 영향은 재지 않았다). 같은 증상이 업스트림에
[TanStack/virtual#997](https://github.com/TanStack/virtual/issues/997)로 열려 있다. 경위와 대안 비교는
[`DECISIONS.md`](./DECISIONS.md) 2026-09-30 "URL이 바뀌면 맨 위로" 항목, 회귀 테스트는
`e2e/scroll-reset-on-navigation.spec.ts`.

**가드가 정상 보정을 막지 않는지 확인한 경로(2026-09-30).** 가드 조건("한 화면 넘게 벌어짐")에 평소
보정까지 걸리면 보던 카드가 튄다. 두 경로를 실측했고, 둘 다 가드가 한 번도 발동하지 않아 라이브러리
기본 판정과 동작이 같았다. 회귀 테스트는 `e2e/virtualizer-scroll-adjust.spec.ts`.

| 경로                                       | 실측(직접, Playwright chromium)                                                                                                                                                                                                                                                                                                     | 테스트가 헛테스트가 아닌 근거(직접 확인한 변이)                                                                                                |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| ⌘B로 열 수가 바뀔 때(앵커 `scrollToIndex`) | 30회 반복 전부 통과, 가드 발동 0회. 앵커 스크롤이 한 화면 넘게 움직이는 경로라(2→3열에서 1502px) 다음 scroll 이벤트 전에 측정이 끼면 조건이 성립할 수 있다 — 그때 기본 판정도 옛 위치 기준이라 건너뛰는 쪽이 맞다고 본다(추론). 2026-10-28 아래 "열 수가 바뀔 때 보던 카드 위치" 수정 뒤로는 이 경로가 재측정 보정에 기대지 않는다. | 앵커 이펙트 제거 → 10/10 실패. "가드가 항상 보정 생략 → 8/10 실패"는 2026-10-28 수정 뒤 10/10 통과로 바뀌었다 — 가드는 아래 행 테스트가 지킨다 |
| 위쪽 행 높이가 늦게 바뀔 때(재측정)        | 정지 상태 30회 전부 통과. 튕김 스크롤(CDP `Input.synthesizeScrollGesture`, 3000~25000px/s, 데스크톱 mouse·Pixel 5 touch) 중 30ms마다 카드 높이를 바꾼 계측 10회: 판정 7,459건(스크롤 중 5,450건) 모두 발동 0, 캐시와 실제 스크롤 차이 최대 1px(기준 727~900px)                                                                      | 가드가 항상 보정 생략 → 10/10 실패(216px 밀림)                                                                                                 |

썸네일은 `aspect-video`로 로드 전부터 자리를 잡아(`link-thumbnail.tsx`) 늦게 와도 카드 높이가 안
바뀐다. 실제로 늦게 높이를 바꿀 수 있는 건 웹폰트(Pretendard dynamic subset, `font-display: swap`)로
제목 줄 수가 바뀌는 경우라, 테스트는 카드 높이를 직접 늘려 같은 재측정을 결정적으로 일으킨다.
스크롤 중에도 차이가 없는 이유: [HTML 표준의 렌더링 갱신 단계](https://html.spec.whatwg.org/multipage/webappapis.html#update-the-rendering)는
한 프레임 안에서 scroll 단계(scroll 이벤트 발송)를 ResizeObserver 통지보다 먼저 둔다 — 그래서
재측정 판정 시점엔 캐시가 이미 갱신돼 있다(위 계측의 최대 1px과 일치). iOS WebKit의 관성 스크롤
경로는 Playwright 프로젝트에 WebKit이 없어 검증하지 못했다.

**열 수가 바뀔 때 보던 카드 위치(2026-10-28).** ⌘B로 사이드바를 접고 펴거나 폰·태블릿을 돌려 열 수가
바뀌면 행이 다시 묶여 같은 카드가 다른 행으로 간다. 훅은 상단바(`--navbar-height`) 아래에 처음 보이는
행의 기준 카드와, 그 행이 상단바 아래 변에서 떨어진 거리(잘려 보이면 음수)를 기억했다가 새 행을 같은
화면 높이에 놓는다(`scrollToIndex` + `scrollPaddingStart`). 브라우저 스크롤 앵커링·Android
RecyclerView와 같은 "항목 + px 위치" 방식이고, 근거와 대안 비교는 [`DECISIONS.md`](./DECISIONS.md)
2026-10-28 항목에 있다.

- 이전에는 상단바 뒤(scrollY 자리)의 행을 골라 화면 꼭대기(상단바 밑)에 붙였다. 800px 레일에서 펼치면
  보던 카드가 64에서 784로 밀렸다(직접 측정).
- 함께 고친 함정: 컨테이너 폭이 바뀐 직후 한 프레임 동안 옛 열 수의 행이 새 폭으로 측정돼, 그 열 수의
  높이 캐시에 틀린 값이 남았다(800px 2열 행 526px가 481px로). 그 열 수로 돌아오면 위쪽 행 높이가 틀려
  앵커 행이 제자리에 놓인 뒤 90px 밀렸다. 위로 점프한 직후라 virtual-core 3.17.11은 이미 잰 행의
  재측정을 보정하지 않는다(역방향 스크롤, `dist/esm/index.js` `resizeItem`). `measureRow`가 렌더된 열
  수와 지금 폭의 열 수가 다른 측정을 버린다.
- 기준 카드(2027-01-02): 지난번 기준 카드가 지금 맨 윗줄에 있으면 그 카드를 이어 쓰고, 아니면 행의 첫 카드를 쓴다.
  그 전에는 늘 행의 첫 카드라, 폰을 눕혀 오른쪽에 놓인 카드는 다시 세우면 카드 한 장(312~496px)만큼 밀렸고 1200px에서
  사이드바를 두 번 접었다 펴면 22번째 글이 20 → 684px로 내려갔다. 이제 눕혔다 세운 24가지(글 4개 × 위치 3곳 ×
  폰 2종)가 최대 7px이고 사이드바는 20px 그대로다(직접 측정, Chromium).
- 기준을 기억하기 전에 배치 값이 바뀌면 어긋난 위치를 기억한다(2027-01-02). 폰을 눕힐 때 두 값이 그랬다.

  ```mermaid
  flowchart LR
    A["폰을 눕힘"] --> B["고치기 전: 카드 간격 12 → 16px,<br/>resize로 목록 위치 다시 잼"]
    B --> C["update()가 보던 위치를 기억<br/>(이미 어긋난 값)"]
    A --> D["지금: 간격은 늘 16px,<br/>resize로 재지 않음"]
    D --> E["update()가 보던 위치를 기억"] --> F["그다음 목록 위치를 잼"]
  ```

  - **카드 간격**: 768px을 넘으면 위에 있는 행 수 × 4px씩 쌓여, 눕힌 폭 844px에서 60번째 글은 258px, 110번째 글은 화면
    밖(456px)으로 갔다(사진 있는 글과 없는 글을 여섯 개씩 섞은 목록. 어긋난 만큼 다른 행이 기준이 되기도 해, 값은 목록마다 다르다). 간격을 폭과 상관없이 16px로 맞췄다. `CardGridSpec.rowGap`이 숫자 하나라 폭마다 다르게 줄 수 없고,
    클래스의 간격은 `post-card-grid.const.test.ts`가 본다.
  - **목록 위치(`scrollMargin`)**: 눕히면 필터 칩이 한 줄로 펴져 목록이 올라온다. `resize` 이벤트가 `update()`보다 먼저 와서
    38px 어긋났다. 이 구독을 없앴고, `update()`가 기억한 뒤에 잰다.

- 남은 한계(2027-01-02, 직접 측정, Chromium. 실제 폰과 Safari는 재지 않았다):
  - 눕힌 폭이 768px 이상이면 0~8px이 남는다. 필터 칩의 크기가 전환되는 동안 목록이 더 움직인다.
  - 창 폭을 크게 바꾼 뒤 훅이 아는 목록 위치가 최대 8px 틀릴 수 있다. 다음에 목록 폭이 바뀌면 바로잡힌다. 창 폭을
    328번 바꾸며 차이를 쟀고, 크게 바꾸는 32번에서는 빈 화면도 나오지 않았다. 사용자가 그대로 두기로 정했다.
- 남은 한계: 기준 카드가 아직 없거나 맨 윗줄을 벗어났을 때 오른쪽 열 카드를 보고 있었으면 그 카드는 다른 높이로 간다(직접
  측정: 위로 200px 잘린 오른쪽 카드가 1200px 2→3열에서 −136→276, 800px 2→1열에서 −136→236 — 이전엔
  412·372). 어느 카드를 보는지 알 방법이 없다. Android GridLayoutManager도 행의 첫 칸을 앵커로 삼는다.
- 남은 한계: 목록 끝 근처에서는 새 배치의 아래쪽 길이가 모자라 스크롤이 페이지 끝에 막혀 위치를 못 지킨다
  (글 9개·1200px 2→3열에서 scrollY가 최대값 666에 막혀 126px 어긋남, 직접 확인).
- 남은 한계(2027-01-02, 고치지 않기로 함): 화면 꼭대기(상단바 뒤 포함)에 사진 있는 행이 걸리면 위치에 따라 밀린다. 사이드바를
  접거나 펴면 열 수가 바뀌기 직전에 목록 폭만 바뀌어 사진이 커지거나 작아지고, 브라우저의 스크롤 앵커링이 보던 글을
  지키려고 `scrollY`를 먼저 옮긴다. 훅은 옮겨진 위치를 보던 위치로 기억한다.
  - **크기**: 사진이 뜬 화면의 40곳을 재니 9곳이 밀렸다. 6곳은 45px, 1곳은 10px, 2곳은 750px이다(직접 측정, Chromium,
    1200px에서 접기와 800px에서 펴기). Safari도 [27부터 이 기능을 지원](https://caniuse.com/css-overflow-anchor)하지만 재지
    않았다.
  - **고치지 않은 이유**: 대부분 작고, 피드를 내려 본 채 열 수가 바뀌는 폭에서 사이드바를 접거나 펼 때만 생긴다(실제 빈도는
    재지 않았다). 사용자가 2027-01-02에 정했다.
  - **목록에 `overflow-anchor: none`을 주지 않은 이유**: 40곳이 모두 0px이 되지만, 탭에 돌아와 피드를 다시 받을 때
    목록 위에 생기는 44px 새로고침 표시를 지금은 브라우저가 상쇄한다(코드로 본 추정, 재지 않음).
    [TanStack Virtual 문서](https://github.com/TanStack/virtual/blob/main/docs/api/virtualizer.md)의 `scrollMargin`
    절도 목록 위쪽 높이가 바뀔 때 브라우저 앵커링이 행을 제자리에 둔다고 쓴다.
  - **폭이 바뀌기 전 위치를 훅이 따로 기억하지 않은 이유**: 스크롤할 때마다 도는 코드가 는다.
  - **다시 볼 때**: 실제로 불편하다는 말이 나오거나, 이 훅의 위치 계산을 다른 이유로 고칠 때.
- 회귀 테스트는 `e2e/virtualizer-scroll-adjust.spec.ts`의 ⌘B 테스트 세 개(1200px 2↔3열, 800px 2↔1열, 거듭 누르기)와
  폰 눕히기 테스트 세 개(눕힌 폭 768px 미만·이상, 오른쪽에 놓이는 카드),
  맨 위에서 열 수가 바뀌는 경우는 `e2e/post-card-footer-layout.spec.ts`, `measureRow`가 측정을 버리는 것은
  `useWindowGridVirtualizer.test.ts`. 앞의 여섯 테스트는 글만 있는 행에서 시작해 사진 있는 행의 밀림은 보지 못한다.

---

## 26. 위층 조립 패턴 — 같은 레이어 슬라이스를 직접 import하지 않는다

**언제 쓰나.** features·widgets의 한 슬라이스가 같은 레이어의 다른 슬라이스 UI를 그려야 할 때다(예:
목록 위젯이 카드 위젯을 그림). 직접 import하는 대신, 받는 쪽은 "무엇을 그릴지"를 함수 prop으로 받고
두 슬라이스를 모두 import할 수 있는 위층(pages·app, 또는 features 입장에서의 widgets)이 그 함수를 넘긴다.
근거와 기각한 대안은 [`DECISIONS.md`](./DECISIONS.md) 2026-10-03 항목.

FSD [Cross-imports 가이드](https://feature-sliced.design/docs/guides/issues/cross-imports)는 이 방식을
Strategy C로 든다 — _"같은 레이어 슬라이스를 교차 import로 잇지 말고 더 높은 레벨(pages/app)에서
조립하라"_ (번역). React 공식 문서도 목록 아이템 렌더링에는 render prop을 권한다 — _"`renderItem` 같은
render prop을 받는 걸 고려하라 … 더 명시적이라 `cloneElement`보다 낫다"_ (번역,
[cloneElement](https://react.dev/reference/react/cloneElement#passing-data-with-a-render-prop)).

**지금 쓰는 곳**

| 받는 쪽                                                                                      | prop                     | 넘기는 쪽                                                                                                |
| -------------------------------------------------------------------------------------------- | ------------------------ | -------------------------------------------------------------------------------------------------------- |
| `widgets/post/post-list` `PostList`                                                          | `renderPost`             | `pages/post/PostFeedPage.tsx` (`renderFeedPost`)                                                         |
| `widgets/bookmark/bookmark-post-list`                                                        | `renderPost`             | `pages/bookmark/BookmarkPage.tsx` (`renderBookmarkPost`, 카드가 아니라 `PostRow`)                        |
| `features/bookmark/toggle` `GlobalPostBookmarkFolderDialog` → `PostCardBookmarkFolderDialog` | `renderFolderSelect`     | `widgets/bookmark/post-folder-dialog/ui/PostBookmarkFolderDialogHost.tsx` (`renderBookmarkFolderSelect`) |
| `features/post/create` `CreatePostForm` → `PostCreateBookmarkFolderField`                    | `renderFolderSelect`     | `pages/post/PostSubmitPage.tsx` (`renderFolderSelect`)                                                   |
| `widgets/notification/notification-bell` `NotificationBell`                                  | `renderNotificationList` | `app/layouts/app-layout/AppLayout.tsx` (`renderNotificationList`)                                        |

상단 바(`Navbar`)는 종을 몰라도 되므로 함수가 아니라 다 만든 요소를 `notificationBell`로 받는다. 이것도 `AppLayout`이 넘긴다.

카드 치수(`POST_CARD_GRID`, 북마크 한 줄은 `POST_ROW_GRID`. 둘 다 `widgets/post/post-card/config/`)도 카드를 넘기는
페이지가 `grid` prop으로 함께 넘긴다 — 목록은 카드를 모르므로 그 폭·높이도 모른다.

폴더 선택 창(`features/bookmark/select`)은 두 feature가 직접 import하지 않는다. 북마크 버튼 쪽은 바로 위
레이어인 `PostBookmarkFolderDialogHost`(widgets, RootLayout이 마운트 — 2026-11-03 전에는 PostCard)가, 글쓰기 폼 쪽은 페이지가 창을 넘긴다. 가이드 문장은 "pages/app"을 예로 들지만
바로 위 레이어에서 조립해도 같은 원리다(판단 근거는 DECISIONS 2026-10-03).

**강제**: dependency-cruiser `features-widgets-no-cross-slice-import`(§2)가 같은 레이어 다른 슬라이스
import를 `pnpm check:deps`에서 막는다. `import type`도 의존성으로 센다.

**규칙** — 패턴이 퍼지면서 지저분해지지 않게 하는 약속이다.

1. **이름은 `render<그리는 대상>`** (`renderPost`, `renderFolderSelect`). 함수를 받는 prop만 이 이름을 쓴다.
2. **넘기는 함수는 모듈 최상단에 선언한다.** 렌더 안에서 화살표 함수로 만들면 매번 새 함수가 돼, 받는 쪽이
   `memo`라면 무력화된다 — _"함수를 넘길 때는 컴포넌트 밖에 선언하거나 `useCallback`으로 캐시하라"_ (번역,
   [memo](https://react.dev/reference/react/memo#minimizing-props-changes)). 컴포넌트 상태를 써야 하면
   `useCallback`.
3. **render 함수 안에서 컴포넌트를 정의하지 않는다.** 매 렌더마다 새 컴포넌트 타입이 돼 하위 상태가
   초기화된다([preserving state](https://react.dev/learn/preserving-and-resetting-state)). 이미 있는
   컴포넌트를 반환만 한다.
4. **목록이 여러 개를 그릴 때는 받는 쪽이 `Fragment key`로 감싼다** — `key`는 목록이 책임진다
   (`PostList.tsx`의 `<Fragment key={post.id}>`).
5. **함수 인자 타입은 받는 쪽이 선언한다.** 넘기는 쪽 슬라이스의 Props 타입을 import하면 type-only 교차
   import가 다시 생긴다(dependency-cruiser는 `import type`도 센다). 조립 지점에서 실제 컴포넌트에 그대로
   넘기므로 둘이 어긋나면 TypeScript가 잡는다.
6. **로직 공유에는 쓰지 않는다.** 로직은 커스텀 훅으로 나눈다 — React 팀이 _"Hooks가 render props와
   고차 컴포넌트를 대체해, 컴포넌트 계층을 바꾸지 않고 상태 로직을 재사용하게 했다"_ (번역,
   [React Labs 2025-04](https://react.dev/blog/2025/04/23/react-labs-view-transitions-activity-and-more))고
   한 쪽이 이 용도다. 이 패턴은 "무엇을 그릴지"를 위임할 때만 쓴다.

## 27. 등록 요청 멱등 키 패턴 — 같은 요청이 두 번 와도 하나만 만든다

**언제 쓰나.** 서버에서 새 행을 만들어 같은 요청이 두 번 오면 결과가 둘이 되는 요청이다(글·댓글·답글 등록, 비밀번호
재설정·인증 메일 요청). FE의 더블클릭 가드는 저장된 뒤 응답이 끊겨 사용자가 다시 누르는 경우를 막지 못한다. PK·유니크
제약이나 덮어쓰기로 이미 안전한 요청에는 쓰지 않는다.

**어떻게.** `mutationFn`에서 `IdempotencyKeyUtil.send`([`idempotency-key.util.ts`](../src/shared/utils/idempotency-key.util.ts))로
감싸고, `*.api.ts`는 받은 키를 `IDEMPOTENCY_KEY_HEADER` 헤더로 싣는다. 폼 훅은 키를 모른다 — 그래서 폼을 떠난 뒤의
[다시 등록하기]도 추가 코드 없이 같은 키가 된다. 실패하면 키가 남으므로 응답을 못 받았을 때의 자동 재전송(§28)도 같은 키다.

```ts
retry: shouldRetryIdempotentMutation,
mutationFn: async (payload: CreatePost, context) => {
  assertMutationAuthEpochUnchanged(context);

  return await IdempotencyKeyUtil.send(`post:${JSON.stringify(payload)}`, (key) =>
    postApi.createPost(payload, key)
  );
},
```

```mermaid
flowchart TD
  A["mutationFn: 내용 문자열로 send 호출"] --> B{"sessionStorage에<br/>같은 내용의 키?"}
  B -->|"있음"| C["그 키 재사용"]
  B -->|"없음"| D["crypto.randomUUID()"]
  C --> E["저장 후 POST + Idempotency-Key"]
  D --> E
  E -->|"성공(새 결과 또는 기존 결과)"| F["그 항목 삭제<br/>다음 제출은 새 키"]
  E -->|"실패·끊김"| G["항목 유지<br/>자동 재전송·다시 누르기 모두 같은 키"]
```

_"클라이언트가 만든 고유한 값"_ (번역,
[IETF Idempotency-Key 초안](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/) §2, RFC 아님)이라 키는
브라우저가 만든다. 재전송인지 일부러 또 쓴 건지는 보낸 쪽만 알기 때문이다. 키는 무작위 값이라 내용·회원 정보가 담기지
않는다. 비교한 대안과 근거는 [`docs/plans/2026-11-04-idempotent-create.md`](./plans/2026-11-04-idempotent-create.md).

**지금 쓰는 곳**

| 요청            | 내용 문자열                                              | 위치                 |
| --------------- | -------------------------------------------------------- | -------------------- |
| 글 등록         | `post:` + 최종 payload JSON                              | `post.queries.ts`    |
| 댓글 등록       | `comment:{postId}:` + 본문 + 파일 name·size·lastModified | `comment.queries.ts` |
| 답글 등록       | `reply:{commentId}:` + 댓글과 같은 구성                  | `comment.queries.ts` |
| 비밀번호 재설정 | `password-reset:{email}`                                 | `auth.queries.ts`    |
| 인증 메일       | `email-verification:{email}`                             | `auth.queries.ts`    |

**규칙**

1. **새 요청을 더할 때는 BE가 키를 받는지 먼저 본다.** 헤더는 생성 스펙이 타입으로 강제하지 않는다 — api 함수의 필수
   인자로 빠뜨리지 않게 한다. BE가 키를 받기 전에는 `retry: false`로 두고, 받은 뒤에 재전송을 켠다(§28).
2. **내용 문자열에는 다시 보낼 때 달라지는 값을 넣지 않는다.** 이미지 URL은 재시도마다 바뀌어 파일 속성으로 비교한다.
3. **성공 응답이 새 결과가 아닐 수 있다.** 재전송에는 서버가 기존 결과를 돌려준다 — 낙관적 항목을 응답으로 바꾸는 코드는
   그 id가 이미 목록에 있는지 본다(`comment.queries.ts`의 `settleTempComment`).
4. **쌓이지 않게 지운다.** 성공하면 그 항목, 저장할 때 1시간 지난 항목과 20개를 넘는 항목, 명시적 로그아웃·탈퇴 때 전부,
   탭을 닫으면 브라우저가 전부. 로그인 만료는 입력을 남겨 재시도하므로 지우지 않는다.

**지원 브라우저.** `crypto.randomUUID`에 폴백을 두지 않는다 — 지원 범위는
[`VERSION-COMPATIBILITY.md`](./VERSION-COMPATIBILITY.md) "지원 브라우저". 없는 브라우저의 등록은 일반 실패 안내로 끝나고 입력은 남는다.

**BE 쪽 상태.** 2026-11-05 BE #158 배포로 위 5개 요청은 헤더가 필수다(없으면 400 `INVALID_INPUT`). 같은 회원이 같은 키로 다시 보내면
글·댓글·답글은 처음 결과를 201로 돌려주고, 메일은 받은 링크가 아직 유효하면 다시 보내지 않고 200이다. 키가 달라도 같은 URL의 글은
1시간, 이미지 없는 같은 본문의 댓글은 1분 안에 409다.

---

## 28. 응답을 못 받은 쓰기 요청 패턴 — 실패와 "모름"을 나눈다

**언제 쓰나.** 모든 mutation이다. 응답을 못 받으면(연결 끊김·504, `ErrorUtil.isOutcomeUnknown`) 서버가 처리했는지 알 수 없다.
`retry`를 지정하지 않으면 기본값 0이라 한 번으로 끝나(`@tanstack/query-core` 5.108.4 `build/modern/mutation.js`의 `execute`), 저장됐을 수
있는데 "~하지 못했어요"라고 안내하고 화면이 옛 값으로 남아 사용자가 새로고침으로 확인해야 했다. 서버가 답한 4xx·500은 결과를
아는 실패라 다시 보내지 않는다. 비교한 대안은 [`docs/plans/2026-11-05-global-outcome-unknown.md`](./plans/2026-11-05-global-outcome-unknown.md).

```mermaid
flowchart TD
  A["쓰기 요청 보냄"] --> B{"응답"}
  B -->|"2xx"| OK["성공 처리"]
  B -->|"4xx·500"| FAIL["실패 안내<br/>서버가 답한 그대로"]
  B -->|"응답 없음<br/>끊김·504"| C{"이 요청의 retry 선언"}
  C -->|"false"| U["요청별 '확인하지 못했어요' 안내<br/>화면 다시 받기"]
  C -->|"shouldRetryIdempotentMutation"| D["약 1초 뒤 계정 확인<br/>같으면 1번 더"]
  D -->|"계정이 바뀜"| S["보내지 않고 끝냄"]
  D --> E{"두 번째 응답"}
  E -->|"2xx"| OK
  E -->|"404: 삭제류"| GONE["이미 삭제 안내"]
  E -->|"409: 폴더 만들기"| NAME["목록에서 같은 이름 찾기"]
  NAME -->|"있음"| OK
  NAME -->|"없음"| FAIL
  E -->|"그 밖의 4xx·500"| FAIL
  E -->|"또 응답 없음"| U2["공용 '확인하지 못했어요' 안내<br/>화면 다시 받기"]
```

**어떻게.** 요청마다 `retry`를 둘 중 하나로 선언한다. 빠뜨리거나 다른 값을 쓰면 ESLint `custom-query-rules/mutation-retry-declared`
(`scripts/lib/mutation-retry-rule.js`)가 pre-commit·CI에서 막는다.

| 값                              | 언제                                                                        | 함께 넣는 것                                                                                                       |
| ------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `shouldRetryIdempotentMutation` | 다시 보내도 결과가 같은 요청. 응답을 못 받았을 때만 약 1초 뒤 1번 더 보낸다 | 인라인 `mutationFn` 첫 줄의 `assertMutationAuthEpochUnchanged(context)` — 다시 보낼 때는 그 순간의 계정으로 나간다 |
| `false`                         | 다시 보내면 결과가 늘거나, 처리됐어도 두 번째 응답이 실패로 보이는 요청     | 왜 다시 보내지 않는지 한 줄 주석                                                                                   |

```ts
// post.queries.ts의 useUpdatePostMutation - 재전송 + 화면 다시 받기
return useMutation({
  mutationKey: postMutationKeys.update(postId),
  retry: shouldRetryIdempotentMutation,
  mutationFn: async (payload: UpdatePostRequest, context) => {
    assertMutationAuthEpochUnchanged(context);

    return await postApi.updatePost(postId, payload);
  },
  onError: (error) => {
    if (ErrorUtil.isOutcomeUnknown(error)) {
      handlePostUpdateSuccess(queryClient, postId);
      handlePostContentUpdateSuccess(queryClient);
    }
  },
});
```

**끝내 모르면 두 가지를 한다.**

- **사실대로 안내한다.** 전역 토스트에 맡긴 mutation은 `resolveErrorToast`가 `meta.outcomeUnknownMessage ?? outcomeUnknown`을 고른다.
  직접 띄우는 곳은 `ErrorUtil.resolveFailureMessage(error, <실패 문구>)`를 쓴다. 기본은 공용 문구("처리됐는지 확인하지 못했어요. 연결을
  확인하고 다시 시도해주세요.")이고, 다음 행동이 다른 요청(메일함 확인, 새 비밀번호로 로그인)은 요청별 문구를 셋째 인자로 넘긴다. 글·댓글
  등록은 폼 안내(`postSubmit.*`, `commentSubmit.outcomeUnknown`)가 피드·목록에서 먼저 확인하라고 알린다.
- **화면을 서버 기준으로 다시 받는다.** `onError`에서 `isOutcomeUnknown`이면 그 요청의 `.keys.ts` 핸들러를 부른다. 재조회까지
  실패해도 무효화해 둔 쿼리는 탭 복귀·재연결 때 다시 받는다(`queryObserver.js`의 `shouldFetchOnReconnect`·`shouldFetchOnWindowFocus`,
  `query.js`의 `isStaleByTime`). 전역
  `invalidateQueries()`는 쓰지 않는다 — 줄 서 있는 뒤 요청의 낙관적 화면이 깜빡이고 지워진 글을 재조회해 404가 난다.

**두 번째 응답이 실패처럼 보이는 경우.** 첫 요청이 이미 처리했으면 재전송은 4xx일 수 있다. 삭제류의 404는 원하는 상태가 이미 이뤄진
것이라 `{ alreadyDeleted: true }`로 끝낸다(`useDeleteCommentMutation`). 폴더 만들기의 409 `DUPLICATE_FOLDER_NAME`은 회원별 이름이
유일하므로 목록에서 같은 이름 폴더를 찾아 결과로 쓴다(`bookmark-folder.queries.ts`의 `sentOnce`). 처음부터 난 409는 진짜 중복이라
대조하지 않는다. 재시도인지는 `context`로 안다 — 실행 한 번에 한 객체를 만들어 재시도마다 같은 것을 넘기므로(`mutation.js`의 `execute`)
`WeakSet` 키가 된다.

**요청마다의 결정** (처음 27개를 BE 코드까지 추적한 근거는 계획 문서 "요청 27개의 결정")

| 결정               | 요청                                                                                     | 이유                                                               |
| ------------------ | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| 재전송             | 글 좋아요, 글 북마크, 댓글 좋아요, 폴더 고정, 폴더에 담기, 폴더에서 빼기, 폴더 전부 빼기 | 같은 상태로 만드는 요청이다                                        |
| 재전송             | 알림 확인, 알림 읽음                                                                     | 같은 상태로 만드는 요청이다                                        |
| 재전송             | 신고하기                                                                                 | 처리 전인 내 신고가 있으면 바뀌지 않고 그대로 200이다              |
| 재전송             | 다시 봐 달라고 하기                                                                      | 숨겨져 있는 동안 한 번만 저장되고, 이미 보냈으면 그대로 200이다    |
| 재전송             | 폴더 이름 변경, 글 공개 전환, 글 수정, 댓글 수정, 프로필 수정, 글 메모 저장              | 같은 값을 다시 쓴다                                                |
| 재전송 + 404 처리  | 글 삭제, 댓글 삭제, 폴더 삭제                                                            | 첫 요청이 지웠으면 404다                                           |
| 재전송 + 이름 대조 | 폴더 만들기                                                                              | 첫 요청이 만들었으면 409다                                         |
| 재전송 + 같은 키   | 글 등록, 댓글 등록, 답글 등록, 재설정 메일 요청, 인증 메일 요청                          | 서버가 같은 키의 첫 결과를 돌려준다(§27, BE #158)                  |
| `false`            | 가입, 재설정 확정, 이메일 인증 확정, 비밀번호 변경, 탈퇴, 모든 기기에서 로그아웃         | 처리됐으면 두 번째 응답이 실패로 보인다(409, 토큰 만료, 세션 폐기) |
| `false`            | 로그인                                                                                   | 응답을 못 받으면 이 탭은 로그인되지 않아 다시 누르면 된다          |

**알아 둘 동작**

- **늦어지는 시간:** 재전송 중에는 pending이라 약 1초 늦게 끝나고, `scope`로 줄 선 뒤 요청도 그만큼 기다린다. 504 뒤 재전송은 최악으로
  60초 + 60초다.
- **탭이 숨겨졌거나 브라우저가 오프라인을 알면** 재시도와 안내가 복귀까지 미뤄진다(`retryer.js`의 `canContinue`).
- **토큰 갱신 재요청과는 다른 층이다.** 그쪽은 401에서 돌고(`client.ts`) 이쪽은 응답 없음에서 돈다. 겹치면 이론상 최대 4번 전송된다(코드
  구조상 계산).
- **등록을 다시 보낼 때 드는 비용:** 첨부가 있는 댓글은 시도마다 이미지를 다시 올리고 먼저 올린 파일은 BE 정리 작업이 지운다(`docs/COMMENT.md`).
  메일 요청은 요청 한도를 1번 더 쓴다(BE `PasswordResetService`·`AuthService`가 키를 보기 전에 한도를 센다). 글 등록은 같은 키면 한도를 쓰지 않는다(운영 스펙 설명).
- **502·503은 다시 보내지 않는다.** CloudFront가 직접 만든 5xx의 상한이 최근 60일에 8건이라(직접 측정, 코드별로는 나누지 못한다,
  `docs/DEPLOY.md` "CloudFront 5xx 세기와 접근 로그") 지금은 바꿀 근거가 없다.
- **테스트:** `src/test/mutation-outcome-unknown.test.tsx`가 요청별로 끊김·실패·계정 변경을 표로 돈다. 새 요청을 만들면 표에 더한다.
  `createTestQueryClient`는 `mutations: { retry: 0, retryDelay: 0 }`이지만 mutation 옵션의 `retry`가 우선이라 재전송은 그대로 돈다.

**업계 자료**

- [RFC 9110 §9.2.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2)는 멱등 메서드를 _"서버 응답을 읽기 전에 통신 장애가 나면 자동으로 반복할 수 있다"_ (번역)고 구분한다. 비멱등 요청은 멱등임을 알거나 적용되지 않았음을 감지할 수단이 없으면 자동 재시도하지 말라고 하고, _"실패한 자동 재시도를 다시 자동으로 재시도하지 말아야 한다"_ (번역)고 쓴다.
- [Stripe 문서](https://docs.stripe.com/error-low-level)는 _"연결이 복구돼도 원래 요청이 성공했는지는 알 수 없다"_ (번역)고 쓴다. [stripe-node](https://github.com/stripe/stripe-node)는 안전한 요청을 기본 1번 재시도한다.
- [AWS 멱등 API 글](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/)은 재조회(reconciliation)를 큰 수고로 보고 _"그래도 불확실성이 남을 수 있다"_ (번역)고 쓴다. [AWS 재시도 글](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/)은 저비용 작업의 모범 사례로 _"스택의 한 지점에서 재시도하는 것"_ (번역)을 든다.
- [Azure Retry 패턴](https://learn.microsoft.com/en-us/azure/architecture/patterns/retry)은 대화형 웹 앱이라면 _"적은 횟수와 짧은 간격으로 재시도한 뒤 실패하고 사용자에게 알맞은 메시지를 보여 주는 편이 낫다"_ (번역)고 쓴다. [Azure 일시 장애 지침](https://learn.microsoft.com/en-us/azure/architecture/best-practices/transient-faults)은 정책을 한곳에 두라고 한다.
- [Google AIP-194](https://google.aip.dev/194)는 반복해도 의도치 않은 상태 변화가 없는 요청을 자동 재시도 대상으로 둔다. [ky](https://github.com/sindresorhus/ky)·[got](https://github.com/sindresorhus/got/blob/main/documentation/7-retry.md)·[axios-retry](https://github.com/softonic/axios-retry)도 POST를 기본 재시도에서 뺀다.
- [TanStack Query 문서](https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates)는 낙관적 업데이트가 실패하면 대개 _"재조회로 실제 서버 상태로 되돌리면 된다"_ (번역)고 쓴다.

**자료의 한계.** 대부분 서버 간 API·SDK 자료이고 브라우저 화면 상황은 아니다. 사용성 연구와 Slack·Discord의 내부 동작은 찾지 못했다.
횟수·문구·화면 처리는 위 자료를 참고한 우리 판단이다.

## 29. 상태와 로직을 어디에 둘까 — 부품 나누기·리듀서·커스텀 훅

**언제 읽나.** 입력창 + 팝업 목록처럼 상태가 여럿 얽힌 UI를 만들 때, 그리고 "한 파일로 합칠까, 훅으로 뺄까"가 헷갈릴 때다.
2026-12-19 헤더 검색 최근 검색어 작업에서 정했다(경위·비교는 [`docs/plans/2026-12-19-navbar-search-combobox.md`](./plans/2026-12-19-navbar-search-combobox.md)).

```mermaid
flowchart TD
  A["화면에서 역할이 다른 덩어리인가<br/>(입력칸·떠 있는 목록 등)"] -->|"예"| B["부품을 나눈다"]
  A -->|"아니오"| C["한 부품"]
  B --> D{"서로 얽힌 상태를<br/>여러 처리기가 함께 바꾸나"}
  C --> D
  D -->|"예"| E["useReducer로 전이를 모은다<br/>리듀서는 순수 함수"]
  D -->|"아니오"| F["useState"]
  E --> G{"이 로직을 커스텀 훅으로 뺄까"}
  F --> G
  G -->|"features·pages"| H["뺀다 — 레이어 규칙(§6)"]
  G -->|"여러 곳에서 쓰거나<br/>Effect·외부 시스템을 감싼다"| I["뺀다"]
  G -->|"그 밖"| J["컴포넌트에 둔다"]
```

| 상황                                                                                                         | 하는 일                             | 근거                                                                                                                                                                                                                                                                                   |
| ------------------------------------------------------------------------------------------------------------ | ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 화면에서 역할이 다른 덩어리(입력칸·팝업)                                                                     | 부품을 나눈다                       | react.dev [Thinking in React](https://react.dev/learn/thinking-in-react): _"컴포넌트는 이상적으로 한 가지만 신경 써야 한다. 커지면 더 작은 하위 컴포넌트로 나눠야 한다"_ (번역). [APG](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)도 콤보박스를 입력과 팝업 두 요소로 정의한다 |
| 서로 얽힌 상태를 여러 처리기가 함께 바꾼다                                                                   | `useReducer`로 전이를 모은다        | react.dev [Extracting State Logic into a Reducer](https://react.dev/learn/extracting-state-logic-into-a-reducer): _"여러 이벤트 처리기에 흩어진 상태 업데이트가 많은 컴포넌트는 감당하기 어려워질 수 있다"_ (번역)                                                                     |
| 다른 값에서 계산할 수 있는 값(거른 목록 등)                                                                  | 상태로 두지 않고 렌더 중에 계산한다 | react.dev [Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure) "Avoid redundant state"                                                                                                                                                                 |
| 같은 로직을 여러 곳에서 쓰거나, Effect·외부 시스템(브라우저 API·구독·타이머·localStorage·서버 요청)을 감싼다 | 커스텀 훅으로 뺀다                  | react.dev [Reusing Logic with Custom Hooks](https://react.dev/learn/reusing-logic-with-custom-hooks) "When to use custom Hooks": _"자잘하게 겹치는 코드마다 커스텀 훅을 뽑을 필요는 없다"_ (번역), Effect를 쓸 때마다 훅으로 감쌀지 생각해 보라고 한다                                 |
| features·pages의 로직                                                                                        | `hooks/`에 둔다(위 기준과 상관없이) | 이 레포의 레이어 규칙(§6, `custom-query-rules/no-entity-query-import-outside-hooks`)                                                                                                                                                                                                   |

- **리듀서 쓰는 법.** 액션 하나는 사용자 동작 하나다(react.dev _"각 액션은 사용자 상호작용 하나를 나타낸다"_ (번역)). 리듀서는 순수 함수라
  검색 제출·주소 바꾸기 같은 부수 효과는 컴포넌트 처리기에 남기고, 상태 변경만 `dispatch`한다. 파일은 슬라이스의 `utils/`에 케밥 이름으로
  두고 단위 테스트를 옆에 둔다(선례: [`recent-search-combobox.ts`](../src/widgets/layout/navbar/utils/recent-search-combobox.ts)의
  `recentSearchComboboxReducer`, `NavbarSearch.tsx`가 `useReducer`로 부른다).
- **React Spectrum은 왜 다 나누나.** 상태 훅·동작 훅·화면으로 나누는 이유를 _"디자인 시스템 사이에서 동작을 다시 쓰기 위해"_ (번역,
  [Architecture](https://react-spectrum.adobe.com/architecture))라고 쓴다. 여러 곳에서 다시
  쓰는 라이브러리의 기준이라, 한 곳에서만 쓰는 앱 위젯에는 그대로 옮기지 않는다. 공용 UI 패키지(`packages/ui`)의 도구 훅
  (`useMergedRef` 등)은 다시 쓰라고 만든 것이라 지금 한 곳에서만 써도 훅으로 둔다.
- **리듀서는 취향의 문제이기도 하다.** react.dev도 _"리듀서를 좋아하는 사람도 있고 아닌 사람도 있다. 괜찮다. 취향의 문제다"_ (번역)라고
  쓴다. 상태가 두세 개라도 서로 독립이거나 바꾸는 처리기가 한두 곳이면 `useState`로 충분하다.
- **2026-12-19 점검.** 이 기준으로 `src/`·`packages/ui/src` 전체를 훑었다(탐색 에이전트 + 후보 직접 확인). 리듀서 후보는 위 선례 하나였고,
  다른 곳은 상태가 서로 독립이거나 처리기가 두 곳 이하였다. 한 곳에서만 쓰는 훅은 모두 Effect·라우터·React Query·localStorage를 감싸거나
  (예: `useCreateFolderForm.ts`는 폴더 생성 요청을 감싼다) 다시 쓰라고 만든 도구라, 옮길 곳은 없었다.

### Zustand 스토어 파일은 어디에 두나 (2026-12-21)

그 스토어를 가져다 쓰는 파일이 어디까지 퍼져 있는가로 정한다. 파일 이름은 어디에 두든 `<이름>.store.ts`다.

| 쓰는 곳                               | 두는 곳                | 예                                                                                                                                     |
| ------------------------------------- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| 한 슬라이스 안에서만                  | 그 슬라이스의 `hooks/` | `src/features/bookmark/toggle/hooks/postBookmarkFolderDialog.store.ts`                                                                 |
| 여러 슬라이스나 레이어                | `src/shared/store/`    | `auth.store.ts`, `copiedPostLink.store.ts`(widgets가 쓰고 features가 읽는다)                                                           |
| 공용 UI 부품 하나와 그 부품을 여는 쪽 | 그 부품 파일 옆        | `packages/ui/src/elements/dialog/alert-dialog/alertDialog.store.ts`, `src/shared/ui/elements/dialog/image-viewer/imageViewer.store.ts` |

- **처음에는 슬라이스 안에 둔다.** 다른 슬라이스나 레이어에서도 쓰게 되면 그때 `shared/store/`로 옮긴다.
- **`shared/store/`에서는 `entities` 타입을 쓸 수 없다.** 위 레이어라 ESLint가 import를 막는다(§1 "레이어 구조"). 옮길 때 글 번호 같은 값은
  `Post['id']` 대신 `string`으로 적는다(선례: `copiedPostLink.store.ts`).
- **`model/`이 아니라 `hooks/`인 이유.** [FSD 공식 문서](https://feature-sliced.design/docs/reference/slices-segments)는 `model`을
  _"데이터 모델: 스키마, 인터페이스, 스토어, 비즈니스 로직"_ (번역)이라고 쓴다. 이 레포는 `model/`을 entities의 스키마·타입에만
  쓰고 features·widgets에는 두지 않는다. 스토어도 컴포넌트에서 훅(`use<이름>Store`)으로 부르므로 `hooks/`에 둔다.
- **아직 이 기준과 다른 것.** `sidebar.store.ts`는 `widgets/layout/sidebar`, `hideBots.store.ts`는 `widgets/post/post-list`에서만
  쓰지만 `shared/store/`에 있다. 동작에는 문제가 없어 옮기지 않았다. 새 스토어는 이 둘을 따라 하지 않는다.

### 한 스토어에서 두 개 이상 꺼내면 `useShallow`로 묶는다 (2026-12-21)

컴포넌트나 훅 하나가 같은 스토어에서 값·함수를 두 개 이상 꺼내면 `useShallow` 한 번으로 묶는다. 하나만 꺼내면 묶지 않는다.

```ts
import { useShallow } from 'zustand/react/shallow';

// ✅ 두 개 이상 - 한 스토어에서 온 값이라는 것이 모양으로 보인다
const { hideBots, setHideBots } = useHideBotsStore(
  useShallow((state) => ({
    hideBots: state.hideBots,
    setHideBots: state.setHideBots,
  }))
);

// ✅ 하나 - 셀렉터만 쓴다
const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

// ❌ useShallow 없이 객체를 돌려준다 - 부를 때마다 새 객체라 무한 렌더 오류가 난다
const { hideBots, setHideBots } = useHideBotsStore((state) => ({
  hideBots: state.hideBots,
  setHideBots: state.setHideBots,
}));

// ❌ 셀렉터 없이 통째로 꺼낸다 - 스토어의 무엇이 바뀌든 다시 그린다
const { hideBots, setHideBots } = useHideBotsStore();
```

- **왜 묶나.** 한 줄씩 늘어놓으면 다른 훅 호출과 섞여 어디까지가 같은 스토어인지 안 보인다. 읽기 쉽게 하려는 규칙이지 성능
  규칙이 아니다. 두 방식 모두 고른 값이 바뀔 때만 다시 그린다.
- **`useShallow`가 하는 일.** 돌려준 객체의 값을 이전 것과 하나씩 비교해, 모두 같으면 이전 객체를 그대로 준다. 빠뜨리면
  "Maximum update depth exceeded" 오류가 난다([useShallow 문서](https://zustand.docs.pmnd.rs/reference/hooks/use-shallow)).
- **묶음 안에서 새 객체나 배열을 만들지 않는다.** 비교는 한 겹만 한다. `{ ids: state.items.map(…) }`처럼 쓰면 `ids`가 매번
  새 배열이라 같은 오류가 난다. 원본을 꺼내 렌더 중에 계산한다.
- **다른 의견도 있다.** zustand 관리자는 _"내 취향은 두 줄에 훅 두 개를 쓰는 것이다. 대체로 스타일 문제다"_ (번역,
  [zustand #685](https://github.com/pmndrs/zustand/issues/685#issuecomment-1277441403))라고 쓴다. 이 레포는 묶는 쪽으로 정했다(사용자 결정).
- **린트가 막는다.** 위 ❌ 두 가지와, 한 함수에서 같은 스토어를 두 번 이상 부르는 것을 ESLint `custom-zustand/group-store-selectors`가
  잡는다(`scripts/lib/store-selector-rule.js`의 `groupStoreSelectorsRule`). 이름이 `use…Store`인 훅만 보므로 새 스토어 훅도 그렇게
  짓는다. 묶음 안에서 새 배열을 만드는 것과, 셀렉터가 `if`나 삼항식 안에서 돌려주는 객체는 잡지 못한다.
- **선례.** `useAuth.ts`의 `useAuth`, `GlobalAlertDialogs.tsx`가 이 모양이다.

## 30. 여러 문장 문구 — 넘칠 때만 문장 앞에서 줄을 바꾼다 (`SentenceText`)

**언제 읽나.** 두 문장 이상인 안내 문구를 화면에 그릴 때, 그리고 그런 문구를 테스트에서 찾을 때다. 2026-12-20에 정했다(실측과 비교는
[계획](./plans/2026-12-20-sentence-wrap-unify.md), 고른 이유는 [`DECISIONS.md`](./DECISIONS.md) 2026-12-21 "여러 문장 문구는 넘칠 때만
문장 앞에서 줄을 바꾼다").

**무엇이 문제였나.** 좁은 상자에서 두 문장 문구는 뒷문장 중간에서 줄이 넘어간다. 문장마다 늘 줄을 바꾸면 넓은 화면에서 한 줄이면 될
문구까지 두세 줄이 된다.

```text
넓을 때                  | 요청이 많아 잠시 막혔어요. 오후 4시 이후에 다시 시도해주세요.

좁을 때 — 그냥 글         | 요청이 많아 잠시 막혔어요. 오후 4시 이후에 다시
                         | 시도해주세요.

좁을 때 — SentenceText   | 요청이 많아 잠시 막혔어요.
                         | 오후 4시 이후에 다시 시도해주세요.
```

**규칙**

- 여러 문장 문구는 `packages/ui/src/atoms/sentence-text.tsx`의 `SentenceText`로 그린다. 문장 하나를 한 덩어리(`inline-block` 조각)로
  묶어, 한 줄에 다 들어가면 그대로 두고 넘칠 때만 문장 앞에서 줄을 바꾼다. 한 문장이 한 줄보다 길면 그 문장 안에서 접힌다.
- 문구(`TEXTS`)에 `\n`을 넣지 않는다. 폭마다 알맞은 줄바꿈 자리가 달라서다.
- 폼 안 오류 상자 `FormAlert`는 문자열로 받은 글을 스스로 `SentenceText`로 그리고 링크도 한 덩어리로 묶는다. 쓰는 쪽에서 감싸지 않는다.
- 문장 끝 판정은 [§14](#14-toast-알림-sonner)의 `splitSentences` 한 곳에 있다. 조각을 직접 만들지 않는다 — 조각 안의 앞뒤 공백은
  브라우저가 지워서, 공백을 조각 밖에 따로 그리지 않으면 옆 문장이나 링크와 붙는다(`SentenceText`가 맡는다).

| 자리                                          | 지금 줄바꿈                                                                                       |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| 폼 안 오류 상자(`FormAlert`)                  | 넘칠 때만(2026-12-21)                                                                             |
| 토스트 제목(버튼 유무 같음), 안내 토스트 설명 | 넘칠 때만(2026-12-21, §14)                                                                        |
| 확인 창(`GlobalAlertDialogs`)                 | 문장마다 늘 바꾼다. 실제 부품 미리보기를 보고 그대로 두기로 했다(2026-12-21, 위 계획의 결과 블록) |

**테스트에서 찾는 법**

| 도구                     | 두 문장 문구를 통째로 찾으면                                                                 | 대신 쓰는 것                                                                                                   |
| ------------------------ | -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Testing Library `ByText` | 못 찾는다. 요소 자신의 글자만 본다(`@testing-library/dom` 10.4.2 `dist/get-node-text.js:12`) | 감싼 요소를 찾아 `toHaveTextContent(문구)`. 오류 상자는 `getByRole('alert')`(선례: `CommentComposer.test.tsx`) |
| Playwright `getByText`   | 찾는다. 조각을 넘어 글자를 잇는다(2026-12-20 Chromium·WebKit 실측, 위 계획 "Context")        | 그대로 쓴다                                                                                                    |
| 줄이 실제로 바뀌는 자리  | jsdom에는 배치가 없어 단위 테스트로 볼 수 없다                                               | 스토리의 `play`가 브라우저에서 잰다(`sentence-text.stories.tsx`의 `Narrow`·`Wide`, `FormAlert.stories.tsx`)    |

**한계**

- 한글로 끝나지 않는 문장(숫자·영문·괄호로 끝난 문장) 뒤에서는 나누지 않는다(§14).
- 화면 읽기 프로그램이 조각마다 끊어 읽는지는 접근성 트리로만 봤다. 실기기 확인은 확인 이슈로 받는다([`MANUAL-CHECK.md`](./MANUAL-CHECK.md)).

## 31. 두 번 눌러도 한 번만 보낸다

**언제 읽나.** 화면에서 쓰기 요청(`use…Mutation`)을 새로 보낼 때, 그리고 `submit-sites.test.ts`나 `double-press.spec.ts`가 실패했을 때다.
2026-12-23에 정했다(실측과 고른 이유는 [계획](./plans/2026-12-23-double-submit-guard.md)).

**어떻게 걸리나.** 새로 보내는 곳을 더하면 아래 둘 중 하나를 적을 때까지 테스트가 실패한다.

```mermaid
flowchart TD
  A["화면 코드에서 새 쓰기 요청을 보냄"] --> B{"두 번 가도 결과가 같나?"}
  B -->|"같다(상태 지정)"| C["submit-sites.test.ts의<br/>NOT_PRESSED_TWICE에 이유를 적는다"]
  B -->|"다르다"| D["submit-sites.ts에 이름을 적는다"]
  D --> E["double-press.cases.ts에<br/>여는 법과 누를 버튼을 적는다<br/>(빠뜨리면 type-check 실패)"]
  E --> F["브라우저가 두 번 누르고<br/>요청이 한 번인지 센다"]
  F -->|"두 번 나감"| G["아래 '막는 법'대로 고친다"]
```

이름은 `화면 쪽 파일 › 쓰기 요청 훅`이다(예: `useDeletePost › useDeletePostMutation`). 같은 요청이라도 다른 파일에서 보내면 따로 적는다.

**막는 법**

| 무엇을 누르나                          | 막는 것                                                                                                                                           |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| 누르면 바로 닫히는 확인 창·메뉴의 버튼 | 공용 부품이 닫히는 동안의 클릭을 무시한다(§10). 따로 할 일이 없다                                                                                 |
| 응답을 기다리는 동안 남아 있는 버튼    | `disabled={isPending}`. 테스트가 실패하면 바로 바뀌는 값(`submittingRef`)으로 한 번 더 막는다(선례: `useCreateFolderForm.ts`, `useUpdatePost.ts`) |
| 단축키(⌘/Ctrl+Enter)로도 보내기        | 막힌 버튼을 거치지 않으므로 `submittingRef`를 쓰고, `double-press.cases.ts`의 `SHORTCUT_CASES`에도 적는다(선례: `useUpdateComment.ts`)            |
| 켜고 끄는 버튼                         | `ToggleButton`(§10-A)과 "이 상태로"를 보내는 요청                                                                                                 |

**왜 `isPending`만으로 모자랄 때가 있나.** React Query는 요청이 시작된 것을 `setTimeout` 뒤에 알린다(`@tanstack/query-core` 5.108.4
`build/modern/notifyManager.js`의 `defaultScheduler`). 그래서 다음 클릭이 그보다 먼저 오면 버튼이 아직 열려 있다. 로그인·가입처럼 제출하면서
폼이 다시 그려지는 화면은 그때 함께 잠겨 두 번째 클릭을 받지 않는다. 어느 쪽인지는 코드로 알기 어려워 실제로 눌러 본다(2026-12-23 실측,
Chromium, CPU 보통과 6배 느림에서 3번씩: 글 수정·메모·프로필 수정·재설정 메일 요청·인증 메일 재발송이 열려 있어 `submittingRef`를 더했다).

**두 테스트가 못 잡는 것**

- 이미 적힌 기능에 버튼만 하나 더 붙인 경우. 누를 버튼을 사례에 하나 더 적는다(`SHORTCUT_CASES`처럼).
- `use…Mutation` 훅을 거치지 않고 `*.api.ts`를 바로 부른 쓰기 요청(예: 사진을 고르자마자 올리기).
- 한 파일에서 같은 훅을 두 번 부르거나 이름이 같은 파일이 둘인 경우. 이름이 같아 한 곳으로 센다.
- 탭 두 개에서 누르거나 응답이 끊겨 다시 보낸 요청. 화면에서는 막을 수 없어 서버가 멱등 키로 거른다(§27).

## 32. 키보드 단축키 등록부

**언제 읽나.** 단축키를 새로 정하거나 바꿀 때, 왼쪽 메뉴에 항목을 더하거나 순서를 바꿀 때다. 키와 배지는 2027-01-02에
정했고([계획](./plans/2027-01-02-menu-shortcut-hints.md)), 같은 날 네 곳에 흩어져 있던 단축키를 목록 하나로
모았다([계획](./plans/2027-01-02-shortcut-registry.md)).

**등록부**는 이 앱의 단축키를 모두 적어 둔 고정 목록이다(`src/shared/shortcut/shortcuts.ts`의 `SHORTCUTS`). 키, 이름, 꺼지는 때를 여기에만
적고 나머지는 모두 읽어 간다. 화면은 눌렀을 때 할 일만 넘긴다.

```mermaid
flowchart LR
  R[("SHORTCUTS<br/>키 · 이름 · 꺼지는 때")]
  R --> U["useShortcut<br/>키 듣기"]
  R --> H["ShortcutHint<br/>⌘를 누르는 동안 뜨는 배지"]
  R --> Y["aria-keyshortcuts<br/>화면 읽기 프로그램"]
  R --> D["ShortcutDialog<br/>단축키 도움말 창"]
  R --> T["shortcuts.test.ts<br/>겹치는 키 검사"]
  S["각 화면"] -- "할 일" --> U
```

화면이 뜰 때 스스로 등록하는 방식은 쓰지 않는다. 지금 화면에 없는 단축키가 도움말 창과 겹침 검사에서 빠지기 때문이다.

**지금 있는 단축키**

| 이름(`ShortcutId`)               | 하는 일                  | Mac     | Windows 등       | 꺼지는 때(`blockedBy`)              | 할 일을 넘기는 곳                                      |
| -------------------------------- | ------------------------ | ------- | ---------------- | ----------------------------------- | ------------------------------------------------------ |
| `goHome`·`goSubmit`·`goBookmark` | 홈·링크 공유·북마크 열기 | ⌘⌥1·2·3 | Ctrl+Shift+1·2·3 | `typing`·`dialog`·`menu`·`popover`  | `Sidebar.tsx`의 `NavItem`                              |
| `focusSearch`                    | 검색 칸으로 가기         | ⌘K      | Ctrl+K           | `dialog`·`menu`                     | `NavbarSearch.tsx`([SEARCH.md](./SEARCH.md) §5)        |
| `submitComment`·`saveComment`    | 댓글 등록·수정           | ⌘Enter  | Ctrl+Enter       | 없음. 그 입력 칸 안에서만 된다      | `CommentForm.tsx`·`CommentEditForm.tsx`                |
| `toggleSidebar`                  | 왼쪽 메뉴 접기·펼치기    | ⌘B      | Ctrl+B           | 없음                                | `Sidebar.tsx`                                          |
| `toggleShortcutDialog`           | 단축키 도움말 창 여닫기  | ⌘/      | Ctrl+/           | `dialog`·`menu`. 자기 창이면 닫는다 | `useOpenShortcutDialogByKey.ts`·`useShortcutDialog.ts` |

- 화면에 적은 단축키는 터치가 주 입력인 기기에서 모두 숨긴다(`pointer-coarse:hidden`). 키보드를 연결하면 키는 듣는다.
- ⌘B와 댓글 단축키는 운영체제를 가리지 않아 Mac에서 Ctrl로도 된다(`acceptsEitherModifier`). 등록부를 만들기 전 동작을 그대로 둔
  것이고, 새 단축키에는 쓰지 않는다.
- 이미지 확대 창의 ←→, 검색 목록의 화살표, 창을 닫는 Esc는 그 부품 안에서만 되는 키라 등록부에 넣지 않는다.

**꺼지는 때**

| 값        | 꺼지는 상황                                    | 알아보는 방법                                                                                |
| --------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `typing`  | 글을 쓰는 칸에 초점이 있다                     | 초점이 `input`·`textarea`·`contenteditable`에 있다                                           |
| `dialog`  | 대화창이 배경을 가렸다                         | 단축키가 다루는 요소(없으면 `#root`)가 `aria-hidden="true"` 안에 있다. Radix가 배경에 붙인다 |
| `menu`    | 드롭다운 메뉴가 열려 있다                      | 열린 `role="menu"`가 있거나 초점이 그 안에 있다                                              |
| `popover` | 배경을 가리지 않는 창(알림 목록)에 초점이 있다 | 초점이 `role="dialog"` 안에 있다                                                             |

- **꺼져 있어도 브라우저 동작은 막는다.** 대화창 위에서 누른 Ctrl+K가 주소창으로 가지 않게 한다. 메뉴 이동만 예외로,
  꺼져 있으면 누른 키를 브라우저에 넘긴다(등록부를 만들기 전 동작이다. `Sidebar.tsx`의 `canUseNavShortcuts`).
- **쓸 수 없는 화면이면 막지 않고 넘긴다.** `useShortcut`의 `isAvailable`이 `false`면 누른 키를 건드리지 않는다(왼쪽 메뉴가 없는 폭).
- **메뉴 이동은 글을 쓰는 중에 꺼진다.** 쓰던 글을 두고 떠나는 실수를 줄인다. 화면을 떠나지 않는 검색과 도움말 창은 켜 둔다.

**단축키를 더하는 순서**

1. `TEXTS.shortcuts.labels`에 도움말 창에 적을 이름을 더한다.
2. `SHORTCUTS`에 키, 꺼지는 때, 묶음(`group`), 이름을 적는다. 도움말 창에는 적은 순서대로 나온다.
3. 화면에서 `useShortcut('<이름>', 할 일)`을 부른다. 누르고 있으면 반복해서 불리므로 한 번만 해야 하면 `event.repeat`를 본다. 초점을 옮기는
   일이면 `ShortcutUtil.runAfterComposition`으로 감싼다(한글 조합, [SEARCH.md](./SEARCH.md) §5).
4. 한 입력 칸 안에서만 되는 키면 `onlyIn`을 적고, `useShortcut` 대신 그 칸의 `onKeyDown`에서 `ShortcutUtil.matches`로 가린다.
5. 화면에 키를 적을 때는 `ShortcutUtil.getLabel`, 읽는 이름은 `getAriaKeyShortcuts`로 만든다. 글자를 직접 적지 않는다.

**키를 고르는 기준**

| 기준                                       | 이유                                                       | 테스트가 막나(`shortcuts.test.ts`)        |
| ------------------------------------------ | ---------------------------------------------------------- | ----------------------------------------- |
| 이미 있는 단축키와 겹치지 않는다           | 한 번 눌러 두 가지가 일어난다                              | 막는다. Mac과 Windows를 따로 본다         |
| ⌘/Ctrl+숫자는 쓰지 않는다                  | 브라우저가 탭 이동에 쓴다                                  | 막는다                                    |
| ⌥·Shift와 함께 누르는 키는 `code`도 적는다 | 함께 누르면 `event.key`가 `¡`·`!`로 바뀌어 알아보지 못한다 | 막는다                                    |
| 글자 하나짜리는 만들지 않는다              | 끄거나 바꾸는 방법을 함께 줘야 한다(KWCAG 2.2의 6.1.4)     | 등록부에 적을 수 없다. ⌘/Ctrl이 늘 붙는다 |
| Windows에서 Ctrl+Alt는 쓰지 않는다         | 여러 나라 자판에서 글자를 넣는 AltGr과 같다                | 등록부에 적을 수 없다. 둘째 키가 Shift다  |
| 브라우저나 운영체제가 쓰는 키인지 본다     | 페이지까지 오지 않거나 다른 일이 함께 일어난다             | 못 막는다. 실제 키보드로 눌러 본다        |

**배지가 뜨는 조건**(`useShortcutHint`). ⌘(Windows는 Ctrl)만 0.4초 누르고 있으면 뜨고, 떼거나 창을 벗어나면 사라진다. 다른 키나 마우스를
누르면 바로 사라지고 ⌘를 다시 눌러야 뜬다. 이어 누르는 ⌥(Windows는 Shift)는 다른 키로 치지 않는다. 메뉴의 배지는 메뉴 이동이 꺼지는
때에 함께 꺼진다(⌘B는 늘 된다).

**메뉴에 항목을 더하거나 배지를 붙일 때**

- `NAV_ITEMS`의 항목마다 `shortcut`에 등록부의 이름을 적는다. 숫자는 메뉴의 순서와 같아야 하고 테스트가 본다. 순서를 바꾸면 손에 익은
  단축키도 바뀌므로 새 항목은 뒤에 더한다.
- 이동은 `navigate()`가 아니라 메뉴의 링크를 누르는 방식(`click()`)이다. 로그인 창, 쓰던 글 확인, 같은 주소의 기록 처리가
  마우스로 누를 때와 같아진다. 폰 메뉴의 링크는 듣지 않는다. 함께 들으면 한 번 누를 때 두 번 이동한다.
- 배지는 `ShortcutHint`(`src/shared/ui/elements`)를 쓴다. 겹쳐 그려(`absolute`) 메뉴가 밀리지 않고, `aria-hidden`이라 메뉴의 읽는 이름에 섞이지
  않는다.
- 배지에는 더 누를 키만 적는다. `Ctrl+Shift+1`을 다 적으면 접힌 메뉴(80px)에서 잘린다.

**단축키 도움말 창**(`widgets/layout/shortcut-dialog`). ⌘/와 메뉴의 "키보드 단축키"로 연다. 창 코드는 늦게 받으므로 여는 키는 창이 아니라
`RootLayout`에서 듣는다. 코드가 오기 전에 눌러도 오는 대로 열린다. 닫는 키는 창이 듣는다. 창이 열리면 배경이 가려져 여는 쪽은
꺼지기 때문이다.

**확인하지 못한 환경**

- ⌘⌥1·2·3과 ⌘/는 Mac Chrome에서 실제 키보드로 눌러 페이지까지 오는 것을 봤다(2027-01-02, ⌘/는 영문·한글 자판과 한글 조합 중 모두).
  Safari·Firefox·네이버 웨일은 눌러 보지 않았다.
- Windows의 실제 키보드는 눌러 보지 않았다. e2e는 `userAgent`만 Windows로 바꿔 키 처리와 배치를 본다. 운영체제나 브라우저가 먼저 가져가는
  키는 이 방법으로 알 수 없다.
- 브라우저 확장 프로그램이나 다른 앱이 같은 키를 쓰면 단축키가 안 될 수 있다.
