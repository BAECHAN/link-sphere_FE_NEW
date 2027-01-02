# Link-Sphere FE — CI 검사 게이트 정비 (2026-09-03)

> **문서 성격**: 독립 기능 문서(서사형)
>
> **대상 독자**: 이 레포 FE를 처음 보거나 오랜만에 돌아온 개발자.
>
> **읽고 나면**: `pnpm check`가 실제로 어느 시점에 도는지, ignore 패턴을 추가하거나
> PR 게이트에 스텝을 더할 때 어디를 고치면 되는지 안다.
>
> **마지막 검토**: 2027-01-02 (§7 끝의 Prettier prefix와 Node 버전 두 문단만. 그 전은 2026-12-23 §1 그림의 pre-push 칸, §6 표의 "로컬 단위 테스트 범위"·ignore 두 줄·"공용 UI changeset 확인" 줄, §7 표의 "새 중첩 경로" 줄, §9.5의 `check:docs` 개수, §9.11만. 2026-12-21에는 §6 표의 "부품 문서 확인" 줄만. 같은 날 앞서 §6 e2e job 줄의 반복 횟수만. 2026-12-20에는 §6 e2e job·배포 게이트 위치 줄, §7의 검사 스텝 추가 두 줄만. 2026-12-17에는 §6 표의 "부품 문서 확인" 줄, §7 표의 "문서-코드 참조 검사 규칙 추가·수정"·"빌드 환경 변수 추가·필수 여부 변경" 줄, §9.10만. 2026-12-16에는 §6·§7 표의 "공용 UI changeset 확인"·"부품 문서 확인" 줄, §6 e2e job의 Storybook 테스트와 화면 접근성 검사만. 그 전 검토는 2026-12-07)

## 1. 쉬운 설명

맞춤법 검사기를 생각해보자. 폴더 전체를 검사하는 "전체 검사" 버튼이 있는데,
그 버튼을 **사람이 생각날 때 수동으로 눌러야만** 동작하고, 저장할 때 자동으로
도는 검사는 "지금 편집 중인 문서 한 장"만 본다. 그런데 그 폴더 안에 몇 달 전
치워야 했는데 안 치운 "임시 초안 백업" 하위 폴더가 통째로 남아 있었다면?
누군가 오랜만에 "전체 검사" 버튼을 눌렀을 때, 진짜 문서의 오타 몇 개가 아니라
그 임시 폴더 안 낙서까지 전부 오타로 잡혀서 결과가 수천 건으로 뻥튀기된다.

이번에 정확히 그 상황이었다. `pnpm check`(타입 체크+lint+포맷 검사)를 돌렸더니
**2,370건**이 나왔는데, 실제 소스 코드 문제는 **4건**뿐이었고 나머지 2,366건은
전부 `.claude/worktrees/`(Claude Code가 동시 세션 격리를 위해 만들었다가
방치된 작업 폴더) 안에 남아 있던 빌드 산출물(번들된 JS 파일) 하나에서 나온
가짜 오류였다.

검사가 실제로 도는 지점은 4곳이다 — 이번에 고친 건 뒤 두 곳이다.

```mermaid
flowchart LR
  Commit["git commit"] --> PreCommit["pre-commit 훅<br/>type-check 전체 + lint-staged(변경 파일만)"]
  Push["git push"] --> PrePush["pre-push 훅<br/>문서 참조 검사 + 관련 테스트"]
  PR["Pull Request"] --> CI["ci.yml (신규)<br/>pnpm check + test"]
  Merge["main에 merge"] --> Deploy["deploy.yml<br/>pnpm check 게이트 추가 + test + build + 배포"]
```

`pre-commit`·`pre-push`는 이미 있었지만 각각 "변경 파일만" 또는 "테스트만" 봐서
`pnpm check` 전체를 훑는 지점이 아니었다. PR과 배포 단계에도 `pnpm check`가 걸려
있지 않아서, `.claude/worktrees/` 안에 방치된 빌드 산출물이 몇 달째 아무 검사에도
안 걸리고 쌓여 있었다.

## 2. 전제 지식

ESLint·Prettier·pre-commit 훅(`lint-staged`)의 기본 동작(무엇을 검사하고 무엇을
자동 수정하는지)은 안다고 가정한다.

가정하지 않는 것:

- ESLint 9의 flat config(`eslint.config.js`)가 legacy `.eslintrc`와 ignore 패턴을
  다루는 방식이 다르다는 점 → §12 용어 사전
- `EnterWorktree`(Claude Code 워크트리 도구) 자체 → §12 용어 사전
- 배포 파이프라인 전체 구조 → [`DEPLOY.md`](./DEPLOY.md), [`SYSTEM-ARCHITECTURE.md`](./SYSTEM-ARCHITECTURE.md)

## 3. 사용한 도구·기술

**기능 자체를 이루는 것**

- **ESLint**(flat config) + **typescript-eslint** — 기존에 이미 쓰던 검사기,
  새 규칙 추가는 없고 ignore 패턴만 수정
- **Prettier** — 포맷 검사, 기존 그대로
- **Vitest** — 기존 테스트 201개, 새로 작성한 테스트 없음
- **GitHub Actions** — PR 시점 검사(`ci.yml`, 신규)와 배포 시점 검사
  (`deploy.yml` 수정)
- **husky + lint-staged** — 기존 pre-commit/pre-push 훅, `--max-warnings 0`만
  추가

**만들고 검증하는 과정에서 쓴 도구**

- **Node 일회성 스크립트** — `eslint . -f json`으로 뽑은 결과를 파일 경로별·
  규칙별로 집계해, 2,370건 중 몇 건이 워크트리 안 파일이고 몇 건이 진짜
  소스인지 정량적으로 분리(§8)
- **`gh` CLI**(`gh run list`, `gh run watch`) — 새 워크플로우가 실제 배포에서
  게이트로 작동하는지 확인
- **웹 검색** — ESLint flat config의 ignore 패턴 동작 방식, 업계의 pre-commit
  vs CI 게이트 관행을 사전 확인 후 설계에 반영(결론만 이 문서에 남기고, 상세
  근거는 작업 당시 대화에만 남음)

## 4. 왜 만들었나

사용자가 `pnpm check`를 실행했다가 "문제가 엄청 많은데 왜 지금까지 체크 못했는지
확인하고 이런 일 없도록 하라"고 요청한 게 시작이었다. 조사해보니 `pnpm check`가
**사람이 수동으로 칠 때만** 도는 상태였다:

| 검사 지점                    | 실행 대상                                        | `dist/` 산출물이 걸리나?             |
| ---------------------------- | ------------------------------------------------ | ------------------------------------ |
| `.husky/pre-commit`          | type-check 전체 + lint-staged(**staged 파일만**) | ❌ gitignore돼서 영원히 staged 안 됨 |
| `.husky/pre-push`            | 테스트만                                         | ❌                                   |
| 기존 `deploy.yml`(push:main) | 테스트 + 빌드만                                  | ❌ lint/format 미실행                |
| PR                           | **워크플로우 없음**                              | ❌                                   |

`.claude/worktrees/`는 `.gitignore`에 있지만, **ESLint/Prettier는 `.gitignore`를
자동으로 읽지 않는다**(flat config 기준 — [ESLint Ignore Files 공식 문서](https://eslint.org/docs/latest/use/configure/ignore)로
확인). 그 안의
워크트리(`node-lts-update`, 8월 31일 마지막 커밋 이후 방치)에 남아있던
`dist/assets/js/vendor-*.js`(react-vendor 등 minified 번들)가 `eslint.config.js`의
ignore 패턴(`'dist/**/*'`, 루트 상대 경로)에 안 걸려서 그대로 린트 대상이
됐다.

## 5. 구조 — 두 가지 원인, 두 가지 수정

```
[원인 1] ignore 패턴이 중첩 경로를 못 잡음
  eslint.config.js: ignores: ['dist/**/*', ...]
    → 'dist/**/*'는 루트의 dist/만 매칭, .claude/worktrees/*/dist/는 그대로 노출
  수정: '**/dist/**' 형태로 전부 '**/' prefix 사용 + '.claude/worktrees/**' 명시 추가

[원인 2] pnpm check를 자동으로 도는 곳이 없음
  PR              →  (검사 없음)                     →  ci.yml 신설(pnpm check + test)
  push to main     →  test → build (lint/format 없음)  →  pnpm check 게이트 추가
```

두 수정은 독립적이지만 순서가 있다 — 원인 2(CI 게이트)를 원인 1(ignore 버그)
없이 먼저 걸면, 새 PR CI가 걸릴 때마다 워크트리 유령 오류로 즉시 빨간불이 나서
게이트 자체가 무의미해진다. 그래서 ignore 패턴을 먼저 고치고 나서 게이트를
얹었다.

새 `ci.yml`은 기존 `deploy.yml`의 pnpm/Node 셋업 스텝을 그대로 재사용했다
(Node 20 — 이후 Node 24 업그레이드 병합 시 `.nvmrc` 기준(`node-version-file`)으로
함께 맞춰졌다, §10).

## 6. 운영 파라미터

| 파라미터                       | 값                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | 실제 위치                                                                                                                                                                 |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--max-warnings` 임계값        | 0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `package.json`의 `lint`·`lint:fix` 스크립트와 `lint-staged` 설정                                                                                                          |
| ESLint 글로벌 ignore           | `**/dist/**`, `**/storybook-static/**`, `**/node_modules/**`, `.claude/worktrees/**`, `**/*.md`, `**/*.svg`, `infra/**/*`, `**/src/shared/api/generated/**`, `**/packages/ui/src/generated/**`, `**/playwright-report/**`, `**/test-results/**`, `**/.stryker-tmp/**`, `**/.next/**`, `**/next-env.d.ts`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | `eslint.config.js`의 전역 `ignores` 블록(`export default` 배열에서 `prettierConfig` 바로 다음 객체)                                                                       |
| Prettier ignore 추가분         | `.claude/worktrees`, `docs/HISTORY.md`(봇 생성 파일), `pnpm-lock.yaml`(pnpm이 쓰는 서식 그대로, 2026-11-12 — `docs/DEPLOY.md` "npm 패키지 업데이트"), `docs/plans/`(커밋된 계획은 고칠 수 없어 Prettier가 서식을 바꿔도 다시 쓸 수 없음, 2026-11-13), `pages-site/floorplan/`(floorplan 플러그인이 만든 코드 지도)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | `.prettierignore`                                                                                                                                                         |
| PR CI 트리거                   | `pull_request`(base 브랜치 필터 없음 — 스택 PR도 트리거됨, 2026-09-16 정정) + `workflow_dispatch`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `.github/workflows/ci.yml:16-17`                                                                                                                                          |
| 동시 실행 제어                 | 같은 브랜치 새 커밋 push 시 이전 실행 자동 취소                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | `.github/workflows/ci.yml:19-21` `concurrency` 블록                                                                                                                       |
| Node 버전                      | 24(`.nvmrc` 기준, `node-version-file`로 참조)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | `.nvmrc`, `ci.yml`(5개 job)·`deploy.yml`의 "Set up Node.js" 스텝 공통                                                                                                     |
| docs/plans 불변성 검사         | PR merge-base 대비 `docs/plans/` 기존 파일에서 H1 아래 `구현 결과` 블록(`plan-result:start`~`end`)과 빈 줄을 뺀 원문이 바뀌었거나 파일을 지우거나 이름을 바꿨으면 실패 — 원문 append-only 강제, 블록은 병합 뒤에도 수정 가능(2026-11-03, `docs/plans/2026-11-03-plan-result-block.md`). 지우기·이름 바꾸기는 2026-11-12부터 막는다                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | `ci.yml`의 "docs/plans 불변성 확인" 스텝                                                                                                                                  |
| PR 본문 필수 절 검사           | 별도 워크플로 — PR 본문에 요약·영향 범위·의도 대비 결과(또는 계획 대비 구현)·검증 절이 있고 템플릿 안내문 그대로가 아닌지 본다. 계획을 거친 PR은 계획에 없던 변경마다 판정이 있고 승인 없음이 남지 않았는지도 본다(2026-12-15). 본문 수정(`edited`)에도 다시 돌도록 `ci.yml`과 나눴다. 필수 체크다(2026-11-01, `docs/PR-BODY-CHECK.md`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `.github/workflows/pr-body.yml`, `scripts/check-pr-body.js`                                                                                                               |
| 생성 타입(OpenAPI) 최신성 검사 | 커밋된 `openapi.json`으로 `pnpm codegen` 재실행 후 `src/shared/api/generated/`에 변경·새 파일이 없어야 통과(`git status --porcelain`, 2026-11-02 전에는 `openapi.gen.ts`만 `git diff`). 제약 값만 바뀐 스펙은 생성 타입이 그대로라 이 검사를 통과하고 계약 테스트가 잡는다. 네트워크 미사용 — 운영 BE와의 실제 대조는 별도 cron(`openapi-drift-check.yml`)이 담당                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `ci.yml`의 "생성 타입 최신성 확인" 스텝                                                                                                                                   |
| 배포 게이트 위치               | `pnpm install` 직후, `pnpm test` 이전. PR CI가 똑같은 코드를 통과시킨 기록이 있으면 설치부터 테스트까지 건너뛴다(2026-12-20, `docs/DEPLOY.md` "배포 전 재검사 건너뛰기")                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | `deploy.yml` "Type check, lint & format check" 스텝                                                                                                                       |
| 로컬 단위 테스트 범위          | `pre-push` 훅과 세션의 검증은 `pnpm test:related`(`origin/main`과 달라진 파일에 import로 이어진 테스트만, 2026-12-23), 전체 `pnpm test`는 PR CI와 배포가 돈다. 설정·의존성·setup·`src/mocks`가 바뀌면 로컬도 전체를 돈다(§9.11)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | `package.json`의 `test:related`, `.husky/scripts/pre-push`, `scripts/lib/rerun-all-paths.js`, `src/test/scripts/related-tests.test.ts`                                    |
| 문서-코드 참조 게이트          | PR CI는 `pnpm test` 이후(배포는 막지 않음). 로컬은 `pre-push` 훅이 테스트보다 먼저 돌린다(2026-10-14, §9.6)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | `scripts/check-docs.js`, `ci.yml` "Check docs" 스텝                                                                                                                       |
| 의존성 규칙 검사               | `pnpm check`의 마지막 단계 `check:deps`(dependency-cruiser) — PR·배포 양쪽 "Type check, lint & format check" 스텝에서 함께 돈다                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | `package.json`의 `check`·`check:deps` 스크립트, `scripts/check-deps.js`                                                                                                   |
| 운영 의존성 감사               | `pnpm audit --prod --audit-level=high` — PR CI "Check docs" 다음(막는 검사 맨 뒤). 운영 의존성(`dependencies`)의 high 이상만 실패하고 devDependencies·moderate 이하는 통과한다(2026-11-12 사용자 결정). 지금 고칠 수 없는 권고는 이유와 함께 무시 목록에 둔다. 배포 게이트에는 없다                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | `.github/workflows/ci.yml`의 "운영 의존성 보안 감사" 스텝, `pnpm-workspace.yaml`의 `auditConfig.ignoreGhsas`                                                              |
| Claude 훅 회귀 테스트          | `.claude/hooks/*.test.mjs`를 `node --test`로 실행(vitest 범위 밖), `pnpm test` 이후 (PR CI 전용)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | `ci.yml`의 "Claude 훅 회귀 테스트" 스텝                                                                                                                                   |
| git 훅 회귀 테스트             | `.husky/scripts/*.test.mjs`를 `node --test`로 실행 — 임시 레포에서 경로 지정 커밋(`git commit -- <경로>`) 직후 `git status`가 비는지 본다(§9.8). "Claude 훅 회귀 테스트" 다음 (PR CI 전용)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | `ci.yml`의 "git 훅 회귀 테스트" 스텝                                                                                                                                      |
| lint-staged 버전               | 17.5.1 정확 고정. 17.0.4 이상이라야 경로 지정 커밋 뒤 인덱스가 어긋나지 않는다. 17.6.0부터는 작업 전후 워킹트리 diff로 스테이징 범위가 넓어져, 같은 워크트리에서 남이 고친 파일이 섞일 수 있어 올리지 않았다(§9.8)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | `package.json`의 `devDependencies`                                                                                                                                        |
| PR 영향 그래프                 | 정보용 — 바뀐 src 파일과 import로 닿는 파일을 Mermaid로 Step Summary·PR 댓글(PR당 1개를 갱신)에 붙인다. `continue-on-error`라 실패해도 잡은 통과                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | `ci.yml`의 "PR 영향 그래프" 스텝, `scripts/dep-graph.js`                                                                                                                  |
| "마지막 검토" 신선도 기준      | 30일 초과 시 경고(exit 0, 게이트 통과에 영향 없음)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | `scripts/check-docs.js`의 `STALE_REVIEW_DAYS`                                                                                                                             |
| Build 게이트                   | `pnpm build` — `globals.css`의 `@theme` 토큰이 실제 CSS로 정상 생성되는지 등을 머지 전에 확인                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | `ci.yml`의 "Build" 스텝                                                                                                                                                   |
| 진입 청크 zod 검사             | Build 뒤 `dist/index.html`에 `zod-vendor`가 있으면 실패 — 2026-10-28 첫 로딩에서 뺀 zod가 import 하나로 다시 들어오는 회귀를 막는다(2026-11-02 추가). `index.html`만 봐서 지연 청크(목록 페이지 등)가 zod를 끌어오는 건 못 잡는다(`docs/OPENAPI-CODEGEN.md` §5-6)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `ci.yml`의 "진입 청크에 zod 없음 확인" 스텝                                                                                                                               |
| Storybook 정적 빌드 게이트     | PR CI에서 `build-storybook` 실행(dev 서버 기반 `test:storybook`이 못 잡는 프로덕션 빌드 전용 실패 감지)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `ci.yml`의 "Build Storybook" 스텝                                                                                                                                         |
| 공용 UI changeset 확인         | PR CI "Install dependencies" 다음. 공용 UI 패키지(`packages/ui`)를 고친 PR에 changeset(무엇이 바뀌었고 버전을 얼마나 올릴지 적는 파일)이 없으면 실패한다(`pnpm check:changeset`, 2026-12-15 추가). 스토리·부품 문서·테스트만 고친 PR, Dependabot PR, 패키지 버전을 올리는 PR은 통과한다. 쓰는 법은 `.claude/skills/changelog-release/SKILL.md` "공용 UI 패키지 이력"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | `ci.yml`의 "공용 UI changeset 확인" 스텝, `scripts/check-changeset.js`                                                                                                    |
| 공용 UI 부품 상태 태그 확인    | 위 빌드의 `index.json`에서 공용 UI 패키지 스토리마다 상태 태그(`experimental`·`ready`·`deprecated`)가 정확히 하나인지 본다(2026-12-15 추가). 뜻은 `docs/DESIGN-SYSTEM-PRINCIPLES.md` §4                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `ci.yml`의 "공용 UI 부품 상태 태그 확인" 스텝, `scripts/check-story-status.js`                                                                                            |
| 부품 문서 확인                 | 공용 UI 패키지와 앱 쪽(`src`, 2026-12-21 추가)에서 스토리가 있는 부품마다 문서(`<부품>.mdx`)가 있고 절이 순서대로 있는지, 예제마다 설명 글과 화면이 있는지(2026-12-21 추가), 문서가 쓰는 이름을 `import`했는지, 부품이 정한 속성마다 설명이 있는지(2026-12-16 추가), 폐기 예정 표시가 상태 태그와 코드의 `@deprecated`에 함께 있는지(패키지만, 2026-12-17 추가) 본다. 글 내용이 맞는지는 보지 못한다. 틀은 `docs/FE-ARCHITECTURE.md` §18 "부품 문서"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | `ci.yml`의 "부품 문서 확인" 스텝, `scripts/check-story-docs.js`                                                                                                           |
| e2e job                        | `e2e-shard` job 세 개가 `pnpm test:e2e`를 나눠 돌리고(모든 화면의 접근성 검사 포함, 2026-12-16, `docs/TESTING.md` "화면 접근성 검사"), `e2e-extra` job이 Storybook a11y 테스트(`pnpm test:storybook`, 스토리마다 밝은·어두운 테마로 한 번씩)와 아래 반복 실행을 한다. 필수 체크 `e2e`는 이 job들이 모두 성공해야 통과하는 묶음 job이다(2026-12-20, 구조와 대수 바꾸는 법은 `docs/TESTING.md` "CI 연동", 확인은 `src/test/scripts/ci-workflow.test.ts`). 실패 시 job마다 리포트 업로드. Playwright는 CI에서 재시도 2회지만 재시도로만 통과한 테스트도 실패로 친다(`playwright.config.ts`의 `failOnFlakyTests`, 2026-10-13). `test.only`가 남은 채 올라오면 CI에서 실패한다(같은 파일의 `forbidOnly: !!process.env.CI`). Storybook 단계는 로그에 `optimized dependencies changed`(테스트 중 의존성 재최적화 리로드)가 찍히면 통과해도 실패(원인·대처는 `docs/DESIGN-SYSTEM.md` §10). PR이면 직접 바뀐 `e2e/*.spec.ts`만 재시도 없이 10번 더 돈다(10개를 넘으면 `@critical`만 10번, 나머지는 2번, `docs/TESTING.md` "CI 연동") | `ci.yml`의 `e2e-shard`·`e2e-extra`·`e2e` job                                                                                                                              |
| Lighthouse job                 | 별도 job — 공개 페이지만 측정(`pnpm perf:lh`, 페이지마다 5회). Best Practices 점수만 `error`(`minScore` 0.9, 5회 중 최고점으로 판정하는 `aggregationMethod: 'optimistic'`)라 기준 미달이면 job이 빨개지고, 나머지 assertion은 `warn`이다. 필수 체크가 아니라서 빨개져도 머지는 막히지 않는다(아래 "main 규칙셋" 행). 측정 중 RUM 전송은 `blockedUrlPatterns`로 막는다. 결과는 "결과 보고 (Step Summary·PR 댓글)" 스텝이 `scripts/lighthouse-report.js`로 Step Summary와 PR 댓글(PR당 1개를 갱신)에 붙이고, 리포트 artifact는 `include-hidden-files: true`로 올린다. 경고 정책은 `docs/DECISIONS.md` 2026-09-26 "Lighthouse CI" 항목, BP 승격은 `docs/plans/2026-10-26-lighthouse-best-practices.md`                                                                                                                                                                                                                                                                                                                         | `ci.yml`의 `lighthouse` job, `lighthouserc.cjs`                                                                                                                           |
| main 규칙셋(필수 체크)         | GitHub 규칙셋 "Main Branch Protect": 브랜치 삭제 금지, 강제 push 금지, **필수 체크 `check`·`e2e`·`pr-body`**(`pr-body`는 2026-11-01 추가)(GitHub Actions가 보고한 것만 인정, 최신 main 기준 재실행은 요구하지 않음). 사람(관리자)에게는 예외가 없어 빨간 PR 머지·main 직접 push·`--admin` 머지가 모두 서버에서 거절된다. 예외는 히스토리 봇 앱(`link-sphere-history-bot`) 하나뿐이다(`docs/DEPLOY.md` "히스토리 봇 GitHub App"). 릴리즈 커밋도 PR로 머지한다. 되돌리려면 규칙셋에서 필수 체크 규칙을 뺀다(2026-10-14 적용, 근거는 `docs/plans/2026-10-13-required-checks.md`)                                                                                                                                                                                                                                                                                                                                                                                                                                               | GitHub 설정(코드 아님) — 적용 규칙: `gh api repos/BAECHAN/link-sphere_FE_NEW/rules/branches/main`, 예외 목록: `gh api repos/BAECHAN/link-sphere_FE_NEW/rulesets/23733613` |
| 뮤테이션 보고 job              | 별도 job(PR 이벤트만, 20분 제한) — 바뀐 `src/**/*.ts` 로직 파일과 테스트만 바뀐 경우 같은 폴더의 짝 원본에 StrykerJS를 돌려 결과를 Step Summary·PR 댓글(PR당 1개를 갱신)에 붙인다. 점수 기준이 없고(`thresholds.break: null`) 실행 실패도 `continue-on-error`라 PR을 막지 않음                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | `ci.yml`의 `mutation` job, `scripts/mutation-report.js`, `docs/TESTING.md` "뮤테이션 테스트"                                                                              |

## 7. 코드 지도와 자주 하는 수정

| 무엇을 바꾸려면                    | 파일                                                                                                                                                                                                                                                                                                                  |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ignore 패턴 추가·수정              | `eslint.config.js`의 전역 `ignores` 블록(ESLint), `.prettierignore`(Prettier — 별도 파일, ESLint와 문법 공유 안 함)                                                                                                                                                                                                   |
| PR 게이트에 검사 스텝 추가         | `.github/workflows/ci.yml` — `check` job이면 "검사한 코드 기록" 스텝보다 위에 넣는다(기록은 모든 검사가 통과한 뒤에 남아야 한다). 새 `uses:`는 태그가 아니라 커밋 SHA로 고정하고 버전은 같은 줄 주석으로 단다(`docs/DEPLOY.md` "액션 버전 관리", 갱신은 `.github/dependabot.yml`)                                     |
| 배포 게이트에 검사 스텝 추가       | `.github/workflows/deploy.yml`의 "Type check, lint & format check" 스텝. `ci.yml`의 `check` job에도 같은 명령이 있어야 한다(`src/test/scripts/deploy-workflow.test.ts`)                                                                                                                                               |
| 빌드 환경 변수 추가·필수 여부 변경 | `src/vite-env.d.ts`(`?`가 없으면 필수), `deploy.yml` Build 스텝의 `env`. 값은 배포 때 `scripts/check-build-env.js`가 본다(`docs/DEPLOY.md` "빌드에 넣는 환경 변수")                                                                                                                                                   |
| Node 버전 변경                     | `.nvmrc` — `ci.yml`·`deploy.yml` 등 워크플로가 모두 `node-version-file`로 그 값을 읽는다. 24 미만으로 낮출 때는 `package.json`의 `engines.node`(`>=24`, `.npmrc`의 `engine-strict=true`로 강제)도 함께 고친다                                                                                                         |
| `--max-warnings` 임계값 변경       | `package.json`의 `lint`·`lint:fix` 스크립트와 `lint-staged` 설정                                                                                                                                                                                                                                                      |
| 커밋·push 전 검사 내용 바꾸기      | `.husky/scripts/pre-commit`·`.husky/scripts/pre-push` — `.husky/pre-commit`·`pre-push`는 지금 워크트리의 스크립트로 넘기는 중계라 고치지 않는다(§9.7)                                                                                                                                                                 |
| lint-staged 버전 올리기            | `package.json`의 `lint-staged` — 올린 뒤 `node --test .husky/scripts/*.test.mjs`를 돌린다. 17.6 이상이면 스테이징 범위가 넓어진 동작(§9.8)이 같은 워크트리의 남의 변경을 섞지 않는지 먼저 확인한다. Dependabot은 17.6 이상을 올리지 않는다(`.github/dependabot.yml`의 `ignore`) — 확인을 마쳐 올리면 그 항목도 지운다 |
| 문서-코드 참조 검사 규칙 추가·수정 | `scripts/check-docs.js` — 경로 실존/줄 번호 범위/README↔docs 동기화/검토일 신선도/`<details>` 짝(CHANGELOG.md 포함)/파일과 짝지어 적은 이름 6종. 이름 판정과 예외 목록은 `scripts/lib/doc-names.js`(§9.10)                                                                                                            |

### 자주 하는 수정

| 하고 싶은 것                              | 방법                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 새 중첩 경로가 또 lint에 걸린다           | `eslint.config.js`의 ignore 패턴에 `**/` prefix가 빠졌는지 먼저 의심(§5의 원인 1과 같은 패턴)                                                                                                                                                                                                                                                                                                                                                           |
| PR 게이트를 일시적으로 우회해야 한다      | 게이트 자체를 끄지 말고, 무엇이 실패했는지 원인을 먼저 본다 — 우회가 필요한 상황이면 사용자에게 먼저 확인                                                                                                                                                                                                                                                                                                                                               |
| 운영 의존성 감사가 새 권고로 실패한다     | 고친 버전이 있으면 그 패키지를 올린다(간접 의존성은 [DEPLOY.md](DEPLOY.md) "npm 패키지 업데이트 (Dependabot)"의 "간접 의존성 알림"). 지금 못 올리면 `pnpm-workspace.yaml` `auditConfig` 머리말의 두 기준(운영 사용자에게 닿지 않음, 또는 영향이 그 주소를 연 사람의 탭 하나에 그치고 고친 버전이 올리지 않기로 한 메이저에만 있음. 둘째는 2026-12-07 추가) 중 하나일 때만 무시 목록에 GHSA와 이유·지울 때를 주석으로 넣는다 — 넣기 전에 사용자에게 확인 |
| "공용 UI changeset 확인"이 실패한다       | `pnpm changeset add`로 파일을 더해 커밋한다. 패키지를 쓰는 사람에게 닿지 않는 변경(주석·내부 정리)이면 `pnpm changeset add --empty`로 빈 파일을 둔다. 로컬에서는 커밋한 뒤 `pnpm check:changeset`으로 본다. 검사에서 뺄 파일은 `.changeset/config.json`의 `changedFilePatterns`에 적는다                                                                                                                                                                |
| 로컬에서 전체 검사를 미리 돌려보고 싶다   | `pnpm check`                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| 검사 스크립트가 정확히 뭘 실행하는지 확인 | `package.json`의 `check` 스크립트 조합을 직접 확인(이 문서는 "타입체크+lint+포맷"이라고만 요약함)                                                                                                                                                                                                                                                                                                                                                       |

**Prettier에는 `**/` prefix가 필요 없다.** `.prettierignore`는 gitignore 문법이라 슬래시 없는 패턴(`dist`)이 모든 깊이에서 맞는다.
2026-09-09에 중첩 `dist/` 폴더를 실제로 만들어 `prettier --check`가 걸러내는 것을 확인했다. ESLint의 규칙을 옮겨 적용하지 않는다.

**다른 Node 버전이면 설치가 막힌다는 것은 재현하지 않았다.** `engines.node`와 `engine-strict=true`(2026-09-10)의 표준 동작을
npm·pnpm 공식 문서로만 확인했다. 그때 세션이 `source` 명령을 막아 Node 20을 깔 수 없었다.

## 8. 검증 결과

`eslint . -f json` 결과를 노드 스크립트로 집계한 최초 breakdown:

| 구분                           | 건수                           |
| ------------------------------ | ------------------------------ |
| 전체 문제                      | 2,370(2,366 error + 4 warning) |
| `.claude/worktrees/**` 안 문제 | 2,366(전체의 99.8%)            |
| 실제 `src/` 소스 문제          | 0 error, **4 warning**         |

워크트리 안 상위 규칙(`no-unused-expressions` 2,106건이 minified 번들 파일
하나에서 나옴):

```
no-unused-expressions   2106
no-unused-vars           126
import/no-default-export 93
no-explicit-any           30
exhaustive-deps            6
no-this-alias              4
no-require-imports         1
```

실제 소스 warning 4건(모두 수정 완료):

<!-- check-docs-ignore: 당시(개명 전) 경로를 그대로 보여주는 실제 로그라 지금은 존재하지 않는 게 정상 -->

```
src/shared/config/api.ts:4            no-unsafe-assignment
entities/user/api/AuthQueries.test.tsx:28,37   no-unsafe-return ×2  # 당시 경로,
                                                    # 2026-09-08 auth.queries.test.ts로 개명
features/post/bookmark/ui/FolderSelector.tsx:47  exhaustive-deps  # 당시 경로, 2026-09-08
                                                                    # BookmarkFolderModal.tsx로,
                                                                    # 이후 PostCardBookmarkFolderModal.tsx로 개명
                                                                    # (현재 PostCardBookmarkFolderDialog.tsx)
```

ignore 패턴만 고친 시점의 중간 검증: `pnpm exec eslint .` → **0 problems**
(2,370 → 0, 워크트리 배제 확인). 이어서 `package.json`에 `--max-warnings 0`을
걸어도 그대로 0 problems 유지되는 것까지 확인 후 커밋했다.

`pnpm test` — 29개 파일, **201개 테스트 전부 통과**.

실제 `main` push 후 `deploy.yml`이 새 "Type check, lint & format check"
스텝을 포함해 끝까지 성공하는 것도 확인(`gh run watch 33766503151`):

```
✓ deploy in 1m48s
  ✓ Install dependencies
  ✓ Type check, lint & format check   ← 신규
  ✓ Run tests
  ✓ Build
  ✓ Upload to S3
  ✓ CloudFront Invalidation
```

§6 "main 규칙셋(필수 체크)"를 적용한 뒤의 확인(2026-10-14, 직접 관측): PR은 체크가 대기 중일 때 `BLOCKED`,
통과한 뒤 `CLEAN`이었다(FE #360). 예외인 히스토리 앱은 main에
`Bypassed rule violations for refs/heads/main: 2 of 2 required status checks are expected`로 push했다
(`cef0f38`, `docs/DEPLOY.md` "히스토리 봇 GitHub App").

## 9. 시행착오

### 9.1 `react-hooks/exhaustive-deps` disable 주석 위치 실수

`FolderSelector.tsx`(현재 `PostCardBookmarkFolderDialog.tsx`)의 의도적 dep 누락에
`eslint-disable-next-line` 주석을
처음에는 `useEffect` 콜백 **본문 안쪽**(닫는 `}` 바로 위)에 넣었다가 lint가
그대로 잡아냈다. 이 규칙은 콜백 본문이 아니라 **의존성 배열 줄**(`[open]`)에
경고를 앵커링하기 때문에, `eslint-disable-next-line`도 그 배열 줄 바로 위로
옮겨야 했다.

### 9.2 문서를 고치다가 그 문서가 검사에 걸림

`docs/SYSTEM-ARCHITECTURE.md`의 배포 단계 표를 수정한 뒤 `pnpm check`를
돌렸더니 그 파일 자체가 `format:check`(Prettier)에 걸렸다 — 표 안 셀 너비가
안 맞아 재정렬이 필요했다. `prettier --write`로 한 번에 해결됐지만, 지금 막
만들고 있는 바로 그 검사 게이트가 작업 중 실수를 그 자리에서 잡아낸
사례라 기록해둔다.

### 9.3 문단 줄바꿈 들여쓰기 누락 + 경로 필터로 인해 조용히 미배포된 사고 (2026-09-06)

`CHANGELOG.md`에 긴 문단을 추가하면서 한 줄을 수동으로 줄바꿈했는데, 계속줄에
마크다운 리스트 항목이 요구하는 2칸 들여쓰기(이 항목의 `<details>` 블록 전체가
`- ` 리스트 안에 있어, 계속되는 모든 줄이 그 리스트 항목의 들여쓰기를 따라야
한다)를 빠뜨렸다. `git commit` 시 `lint-staged`의 `prettier --write`가 이걸
잡아 고쳐줄 거라 가정했는데(9.2와 같은 기대), 실제로는 그대로 커밋됐다 —
`deploy.yml`의 `pnpm check`(`format:check`)에서야 처음 걸렸다.

여기서 그치지 않고 두 번째 문제가 이어졌다. 수정 커밋(`CHANGELOG.md`만 변경)을
다시 push했는데 **`Frontend Deploy` 워크플로우 자체가 실행되지 않았다.**
`deploy.yml`의 트리거가

```yaml
on:
  push:
    branches: ['main']
    paths:
      - 'src/**'
      - 'public/**'
      - 'package.json'
      - 'pnpm-lock.yaml'
      - 'vite.config.ts'
      - 'postcss.config.js'
      - 'index.html'
      - 'tsconfig*.json'
```

로 경로 제한이 걸려 있어서다(`docs/**`·`CHANGELOG.md`는 이 목록에 없음). 즉
**직전 push(`src/` 변경 포함)의 배포가 이미 실패한 채로 남아있는데, 그걸 고친
커밋이 docs만 건드리면 재배포가 조용히 안 걸린다** — 실패 알림도 없고 성공
알림도 없으니, `gh run list`로 직접 들여다보지 않으면 "고쳤으니 배포됐겠지"라고
착각하기 쉽다. `workflow_dispatch`로 수동 트리거해서 해결했다(§7의 "GitHub
Actions 수동 재실행"과 같은 도구, 다른 상황).

**교훈**: `main`에 push한 뒤에는 `gh run list --branch main --workflow
"Frontend Deploy (S3 + CloudFront)"`로 **그 커밋의 SHA가 실제로 성공했는지**
직접 확인하기 전까지 배포됐다고 보고하지 않는다 — push 명령이 성공한 것과
그 push가 실제로 배포를 완료한 것은 다른 사건이다(`.claude/CLAUDE.md` Critical
Rules에 규칙으로 명문화).

### 9.4 (참고) 같은 세션에서 BE 쪽에 있었던 실수

같은 작업 세션에서 BE 레포 작업 중 (1) `git commit` 인자 순서 실수, (2)
`EnterWorktree`가 셸의 잔여 `cd` 상태 때문에 의도한 레포가 아닌 곳에
워크트리를 만든 사례, (3) 확인 없이 `main`에 직접 push한 프로세스 위반이
있었다. FE 작업에서는 이 경험을 반영해 (3)은 매번 push 전 사용자 확인을
거쳤다. 상세는 BE 레포(`link-sphere_BE_NEW`) `docs/CI-CHECK-GATE.md` 참고.

### 9.5 이 문서가 겪은 것과 같은 패턴이 문서에서도 재현됨 (2026-09-07)

`docs/TESTING.md`가 FSD 도입 이전의 `src/domains/` 레이어를 파일 위치 규칙과
코드 예제 6곳에서 정본처럼 서술한 채로 한 달 넘게(mtime 08-07) 방치돼 있었다.
이 문서(§4 "왜 만들었나")가 이미 겪었던 것과 근본 원인이 같다 — **검사가
없으면 사람이 우연히 다시 읽기 전까지 문제가 존재하는지조차 알 수 없다.**
`docs/FE-ARCHITECTURE.md`의 `eslint.config.js` 줄 번호 인용 9곳이 그 문서를
정합화한 지 몇 시간 뒤(같은 날 `3e6d047` ESLint 규칙 정리 커밋으로) 전부
어긋난 것도 같은 패턴이다.

`pnpm check`에 lint·format·type-check만 있고 "문서가 가리키는 코드가 실제로
있는가"를 보는 검사가 없었다는 점에서 §4의 문제와 사실상 동일해, 새 검사를
따로 만들지 않고 이 문서가 이미 정리해 둔 게이트 구조(§5 "PR 게이트")에
`check:docs` 스텝을 얹었다. 스크립트는 `src/`·`.github/`·`infra/` 경로
실존, `파일:줄` 참조가 파일 범위 안인지, README `## 문서` 목록과 `docs/`
실제 파일의 양방향 동기화, "마지막 검토" 30일 초과 경고 4가지를 본다
(`scripts/check-docs.js`, 지금 보는 것은 §7 표). 줄 번호가 파일 범위 안에 있는지만 볼 뿐 "그
줄에 실제로 그 내용이 있는가"는 검증하지 못하는 정직한 한계가 있어서,
`eslint.config.js`처럼 자주 바뀌는 파일은 애초에 줄 번호 대신 규칙명으로
인용하도록 `FE-ARCHITECTURE.md` 쪽도 함께 고쳤다 — 자동 검사와 인용 방식
변경을 병행해야 한다는 게 이번에 얻은 교훈이다.

### 9.6 rebase가 CHANGELOG 항목의 `</details>`를 조용히 지웠다 (2026-10-14)

여러 워크트리가 `CHANGELOG.md`의 같은 자리(섹션 맨 위)에 항목을 넣은 뒤 rebase하면, 먼저 들어간
항목의 `</details>` 닫는 줄이 사라지는 일이 반복됐다 — `main`에 복구 커밋만 3개(`1c3262e`·`caac4e8`
2026-08-13, `f90968d` 2026-09-11)이고, 2026-10-14 하루에도 PR 두 개(#375·#379)에서 rebase 직후 다시
났다(PR CI의 `check:docs`가 잡아 `main`에는 안 들어감).

원인은 `.gitattributes`의 `CHANGELOG.md merge=union`(2026-08-13, 동시 세션의 충돌을 피하려고 도입)이었다.
임시 저장소에서 두 브랜치가 같은 자리에 `<details>` 항목을 넣고 rebase해 직접 재현했다 — union이면 충돌
없이 자동 병합되면서 `<details>` 3개·`</details>` 2개가 됐고(양쪽에 똑같이 있는 끝부분 줄 "빈 줄·
`</details>`·빈 줄"이 한 번만 남음), union이 없으면 충돌로 멈췄다. 조용히 깨지는 쪽보다 멈추는 쪽이
낫다고 보고 `CHANGELOG.md`·`docs/DECISIONS.md`의 union을 지웠다(DECISIONS.md는 항목이 `---`로 끝나
같은 식으로 구분선이 사라질 수 있다 — 재현은 안 함). 이제 같은 자리면 rebase가 충돌로 멈추고 양쪽 항목을
모두 남기면 된다(`changelog-release` skill).

로컬에서는 PR을 열기 전까지 아무 검사도 없어 깨진 채 push됐으므로, `pre-push` 훅이 테스트보다 먼저
`pnpm check:docs`(직접 측정 0.24초)를 돌리게 했다.

### 9.7 워크트리가 메인 체크아웃의 옛 훅을 돌리고 있었다 (2026-10-14)

§9.6의 pre-push 변경을 push해 보니 새 문서 검사가 돌지 않았다. `.git/config`의 `core.hooksPath`가 메인
체크아웃의 `.husky/_`(절대경로)를 가리키고, husky가 만든 `.husky/_/h`는 자기 위 폴더의 `.husky/<훅>`, 즉 메인
체크아웃의 파일을 실행한다. 메인 체크아웃의 로컬 `main`은 그때 `origin/main`보다 31커밋 뒤처져 있었다 — 모든
워크트리가 그 시점의 훅을 돌리고 있었던 것이다. 워크트리마다 훅 폴더를 두는 husky 기본 방식은 `.npmrc`의
`ignore-scripts=true`(보안 설정) 때문에 `pnpm install`이 `prepare: husky`를 돌리지 않아 워크트리에 `.husky/_`가
생기지 않는다. 절대경로로 바뀐 경위는 기록이 없다(이 때문이라고 추정).

그래서 `.husky/pre-commit`·`pre-push`를 중계로 바꾸고 실제 검사는 `.husky/scripts/`로 옮겼다. git은 훅을 실행하기
전에 작업 디렉터리를 그 작업 트리의 루트로 바꾸므로([githooks 문서](https://git-scm.com/docs/githooks)) 중계는 지금
워크트리의 `.husky/scripts/<훅>`을 실행하고, 없으면(도입 전에 갈라진 브랜치) 자기 옆의 것을 쓴다. 가짜
워크트리·메인 폴더로 흉내 내 ① 지금 위치의 스크립트를 고르고 ② 없으면 메인 것으로 대체하며 ③ 인자·표준입력·
종료 코드를 그대로 넘기는 것을 확인했다(직접 실행). 이제 검사 내용을 바꾸면 그 브랜치에서 바로 적용된다 — 중계
파일 자체를 바꿀 때만 메인 체크아웃을 `git -C <메인 체크아웃> merge --ff-only origin/main`으로 갱신하면 된다.

기각한 대안: husky 기본 방식(상대경로 + 워크트리마다 `pnpm exec husky`) — 부트스트랩 단계가 하나 늘고, 빠뜨린
워크트리는 훅이 조용히 아예 안 돈다. 병합마다 메인 체크아웃 자동 갱신 — 여러 세션이 같이 쓰는 체크아웃을
자동으로 건드린다.

### 9.8 경로 지정 커밋 뒤 인덱스에 prettier 이전 내용이 남았다 (2026-10-16)

새 파일을 `git add -- <파일>`한 뒤 `git commit -m "…" -- <경로>`로 커밋했다(가드 훅 bash-guard가 허용하는 절차).
그러자 lint-staged의 `prettier --write`가 고친 결과는 커밋과 워킹트리에 들어갔는데, 실제 인덱스에는 고치기 전
내용이 남아 `git status`가 `MM`이었다(2026-10-15 #398, 계획 대비 구현 대조 중 발견). 그대로 두면 워크트리 정리가
막힌다. [git-worktree 문서](https://git-scm.com/docs/git-worktree)는 _"깨끗한 워크트리(미추적 파일도, 추적 파일
수정도 없는)만 지울 수 있다"_ (번역)라고 쓴다.

원인은 git의 부분 커밋 방식과 lint-staged 16.2.7의 조합이다. git은 경로 커밋에서 훅을 돌리기 전에 실제 인덱스
잠금 파일(`index.lock`)에 그 경로의 워킹트리 내용을 미리 써 둔다. 훅은 HEAD에 그 경로만 얹은 가짜 인덱스 위에서
돈다.

> (1) 실제 인덱스 파일에 잠금을 건다 (2) 주어진 경로로 the_index를 갱신한다 (3) the_index를 실제 인덱스에
> 쓴다(잠금은 유지) (…) 호출자는 잠긴 가짜 인덱스 위에서 훅을 돌리고 거기서 커밋을 만들어야 한다. 그다음 (A)
> 모두 잘되면 실제 인덱스를 확정한다 (…) (번역, 생략)
>
> — git 소스 `builtin/commit.c`의 `prepare_index()` 주석, https://github.com/git/git/blob/master/builtin/commit.c

lint-staged 16.2.7은 작업 뒤 `git add`를 훅이 물려받은 가짜 인덱스에만 했다. 그래서 커밋에는 정렬 후 내용이,
실제 인덱스에는 정렬 전 내용이 들어갔다. 임시 레포로 재현했더니 새 파일뿐 아니라 add 없이 기존 파일을 경로 커밋해도,
링크드 워크트리에서도 똑같이 `MM`이 남았다(직접 실행: `.husky/scripts/lint-staged-pathspec.test.mjs`를 16.2.7에서
돌리면 4건 모두 실패한다).

lint-staged 17.0.4([#1788](https://github.com/lint-staged/lint-staged/pull/1788))가 이 경우를 고쳤다.

> 활성 인덱스 파일이 기본이 아닌 잠금 파일이면, `git add`를 명시적으로 하지 않고 경로를 지정해 커밋하는
> 중이다. 이 경우 기본 인덱스도 갱신해야 한다. 그러지 않으면 커밋한 뒤에 diff가 남는다. (번역)
>
> — lint-staged v17.5.1 `lib/gitWorkflow.js` 주석, https://github.com/lint-staged/lint-staged/blob/v17.5.1/lib/gitWorkflow.js

그래서 17.5.1로 올려 고정했다(위 테스트 4건 통과). 17.6.0을 쓰지 않은 이유는 이렇다. 17.6.0
([#1854](https://github.com/lint-staged/lint-staged/pull/1854))은 _"작업이 수정한 모든 추적 파일의 변경을
스테이징한다"_ (번역). 작업 전후의 워킹트리 전체 diff를 비교하므로, 같은 워크트리를 쓰는 다른 에이전트가 그 사이에
고친 파일도 커밋에 섞일 수 있다(코드로 추론, 실측 아님). 위 테스트는 CI의 "git 훅 회귀 테스트" 스텝에서 돈다. 버전을
바꿔 이 문제가 되살아나면 PR에서 잡힌다. 다만 17.6의 동시 편집 혼입은 이 테스트로 잡지 못한다.

기각한 대안(상세는 [계획 파일](./plans/2026-10-16-lint-staged-pathspec-index.md)):

- post-commit 훅으로 인덱스를 사후 정리: 업스트림이 고친 것을 셸로 중복 구현하고, 메인 체크아웃 중계가 필요하다(§9.7).
- Claude Code PostToolUse 훅: Claude 세션에서만 돈다.
- add 전에 prettier를 먼저 돌리는 절차: 문서 규칙만 추가하는 안이다.
- `--fail-on-changes`: 고칠 게 있는 커밋이 한 번 실패해서 사용자가 체감하는 동작이 바뀐다.
- 워크트리에서 추적 파일 add 허용: 같은 워크트리를 쓰는 에이전트끼리 인덱스가 섞인다.

BE는 pre-commit이 `ktlintCheck`(검사만)라 파일을 고치지 않으므로 해당 없다.

### 9.9 병합 커밋 하나가 문서 드리프트 카운터를 어긋나게 했다 (#171-173)

`doc-drift-check.yml`(`scripts/check-doc-drift.js`)이 병합된 PR 수를 셀 때 쓰던 정규식(`\(#\d+\)$`)은 squash 커밋 제목만
읽었다. 병합 커밋("Merge pull request #N from ...") 형식을 한 번 썼더니 그 PR이 세어지지 않아 카운터가 조용히 어긋났고,
트래킹 이슈 #99의 상태가 맞지 않는 것으로 발견했다(#171-173). 2026-09-22에 저장소 설정에서 squash 외의 병합 방식을 껐고,
2026-09-25부터 정규식이 두 형식을 모두 읽는다.

### 9.10 문서에 남은 옛 이름을 아무 검사도 못 잡고 있었다 (2026-12-17)

`docs/POST.md`가 #502(2026-11-03)에서 이름이 바뀌고 다른 파일로 옮긴 변수를 한 달 넘게 옛 이름으로 설명하고 있었다.
`check:docs`는 경로와 줄 번호만 봤고, 병합 뒤 도는 문서 드리프트 점검은 `src/entities`와 `texts.ts`의 export만 봤다. 그 점검은 이슈 #99에
남긴 보고 29번 중 23번에서 무언가를 알렸지만 13번은 고치지 않는 기록(계획·결정 로그)만 가리켰고, 다른 파일로 옮겼을 뿐인
이름도 "삭제됨"으로 알렸다.

그래서 둘로 나눴다(판정은 `scripts/lib/doc-names.js`).

- **PR에서 막기**(`check:docs`): 문서가 "`파일`의 `이름`"처럼 파일과 짝지어 적은 이름이 그 파일에 없으면 실패한다. `·`로 이어 적은
  이름도 본다. 쉼표로 이은 이름은 다른 항목일 수 있어 보지 않는다(`docs/AUTH.md`에서 거짓 경보가 났다). 지운 경위를
  적은 글이나 외부 저장소 설명은 `DOC_NAME_EXCEPTIONS`에 이유와 함께 적는다.
- **병합 뒤 알리기**(`check-doc-drift.js`): 지운 이름 중 코드 어디에도 없는 것이 지금 코드와 맞아야 하는 문서에 남았는지 본다.
  올바른 경위 기록도 걸리므로 막지 않는다.

| 방식                     | 2026-12-17에 재 본 결과(과거 값은 2026-09-10 이후 병합 631개에 다시 돌린 것) | 판단        |
| ------------------------ | ---------------------------------------------------------------------------- | ----------- |
| 문서의 모든 이름을 검사  | 230곳이 걸리고 대부분 외부 라이브러리 이름이나 "예전 이름은 X였다"는 기록    | 넣지 않음   |
| 파일과 짝지어 적은 이름  | 병합 8개마다 본 석 달치에서 10개가 걸리고 5개가 실제로 낡은 서술             | PR에서 막음 |
| 병합 5개에서 없어진 이름 | 126번 중 23번에서 걸리고 그중 5번에 실제로 낡은 서술                         | 알리기만    |

이름은 그대로인데 동작만 바뀐 서술은 두 검사 모두 잡지 못한다.

### 9.11 세션 여러 개가 전체 테스트를 동시에 돌려 CPU가 몰렸다 (2026-12-23)

워크트리마다 세션을 하나씩 띄워 일하는데, 16:22에 CPU를 100% 쓰고 있었다(12코어, `top`). 한 세션의 `pnpm test`, 다른 세션의 e2e,
BE Gradle 작업이 겹친 것이었다. 테스트 도구는 저마다 컴퓨터를 혼자 쓴다고 보고 작업 프로세스를 띄운다(설치본 소스로 확인: Vitest는
코어 수 - 1인 11개, Playwright는 절반인 6개). 겹친 단위 테스트는 119초 걸렸다.

최근 7일 FE 로컬 실행을 세션 기록에서 명령 문구로 센 어림값이다.

| 돌린 것                      | 횟수 | 합친 시간                                   |
| ---------------------------- | ---- | ------------------------------------------- |
| push (전체 단위 테스트 포함) | 202  | 194분                                       |
| 전체 단위 테스트를 직접      | 101  | 140분                                       |
| e2e 일부                     | 270  | 160분                                       |
| e2e 전체                     | 48   | 24분 이상(백그라운드 실행은 시간이 안 잡힘) |

push 202번 중 81번은 같은 세션이 15분 안에 전체 단위 테스트를 이미 돌린 뒤였고, PR을 열면 CI가 전체를 또 돌았다. 그래서 로컬은
관련 테스트만 돌고 전체는 CI에 맡겼다(사용자 결정). Stripe도 push 때는 5초 안에 끝나는 린트만 돌리고 테스트는 CI가 골라 돌린다
([Stripe 글](https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents)).

- **줄어드는 양**: 최근 PR 60개를 import로 거슬러 계산하면 19개는 이어진 테스트가 없고, 나머지 41개는 가운데값이 전체의 8%, 최대
  56%다. `texts.ts`처럼 어디서나 쓰는 파일을 고치면 절반을 넘는다.
- **잃는 것**: 관련 테스트가 놓친 실패는 push가 아니라 CI에서 안다(최근 성공한 PR 검사 8번은 5~10분 걸렸다). 놓치는 종류는
  [TESTING.md](./TESTING.md) "git push 시 자동 실행"에 있다.
- **함정 — 점으로 시작하는 폴더**: Vitest는 `package.json`과 설정 파일이 바뀌면 전체를 다시 돌게 돼 있다(`forceRerunTriggers`). 그런데
  기본값 `**/package.json/**`은 `.claude/worktrees/` 안에서 맞지 않는다. 판정에 쓰는 picomatch의 `**`가 점으로 시작하는 폴더를
  건너뛰기 때문이다. 워크트리에서 `package.json`을 고치고 재 보니 295개 중 1개만 골랐고, 절대경로로 바꾸니 295개를 모두 골랐다
  (Vitest 4.1.12). 그래서 `vitest.config.ts`가 `scripts/lib/rerun-all-paths.js`의 목록을 절대경로로 바꿔 넘긴다.

기각한 대안은 두 가지다.

- **작업 프로세스 수 줄이기**: 혼자 돌 때도 느려진다. [MCP Inspector](https://github.com/modelcontextprotocol/inspector/issues/2336)는
  전체 검사가 한 번에 하나씩 돌게 줄을 세운 뒤에 재 보니, 4개로 줄이면 단위 테스트가 14% 느려지고 둘 다 줄여 겹쳐 돌려도 전체
  처리량은 그대로여서 기본값을 유지했다(8코어 Mac).
- **세션끼리 줄 세우기**(`lockf`): 일의 양은 그대로고 기다림이 생긴다. 먼저 일의 양을 줄이고, 그 뒤에도 e2e가 자주 겹치면 다시
  본다.

## 10. 남은 것

- Node 20→24 업그레이드가 병합됐다. `ci.yml`·`deploy.yml` 모두
  `node-version-file: '.nvmrc'`로 바뀌어 이번처럼 한쪽만 버전이 뒤처지는
  드리프트가 재발하지 않는다
- 이번 검증은 직접 `push`로 `deploy.yml` 경로만 확인됐다 — `ci.yml`이 실제
  **PR 이벤트**로 트리거되는 것은 다음 PR에서 처음 확인하게 된다 → 해소됨: 이후 PR마다
  `pull_request`로 실행되고 있다(스택 PR에서 안 돌던 사각지대도 2026-09-16 base 브랜치
  필터 제거로 해소, §6 "PR CI 트리거")
- `docs/SYSTEM-ARCHITECTURE.md`의 FE 배포 단계 표에 있던 기존 오기(`npm
install`/`npm run build`로 표기돼 있지만 실제는 pnpm, `package-lock.json`
  언급, Firebase 관련 시크릿 누락)는 이번 변경과 무관한 기존 문제라 당시엔 손대지
  않았다 — 이후 `SYSTEM-ARCHITECTURE.md`는 pnpm·Firebase Secrets 6종 표기로
  정리됐고, 같은 문제가 남아 있던 `docs/DEPLOY.md`도 2026-09-29 정리됐다(둘 다 해소)
- `deploy.yml`의 경로 필터(§9.3)는 의도된 최적화(문서만 바뀐 push에 매번
  빌드·배포하지 않기 위함)라 없애는 게 답은 아니다. 다만 "직전 배포가 실패한
  채 방치된 상태에서 후속 커밋이 그 경로 필터에 안 걸리는" 조합은 여전히
  재발 가능
- ~~근본 해법(예: 배포 실패를 Slack/이슈로 알림)은 아직 없음~~ → 2026-09-20
  `notify-failure` job으로 해결. `if: failure()`라서 배포 반영 검증 스텝뿐 아니라
  `verify`·`deploy` job의 어느 스텝이든(type-check·lint·test·build·S3 업로드 등) 실패하면
  GitHub 이슈를 자동 생성한다. 반대로 배포가 성공하면 `close-resolved-failures` job(#342)이
  열려 있는 "배포 실패: " 이슈를 자동으로 닫는다. 자세한 배경은
  [`docs/BUILD-VERSION.md`](./BUILD-VERSION.md) 참고

## 11. 용어 사전

- **flat config** — ESLint 9의 설정 형식(`eslint.config.js`). legacy
  `.eslintrc`와 달리 `.gitignore`를 자동으로 읽지 않고, ignore 패턴을 설정
  파일 안에 직접 배열로 적는다 — 이번 사고의 근본 원인이 이 차이다
- **`lint-staged`** — pre-commit 훅에서 **staged된 파일만** 검사·자동수정하는
  도구. 워크트리 산출물은 애초에 git add되지 않으니 이 경로로는 절대 안 잡힌다
- **`node-version-file`** — GitHub Actions `actions/setup-node`의 입력값.
  Node 버전을 워크플로 YAML에 하드코딩하지 않고 `.nvmrc` 파일을 읽게 한다
- **`EnterWorktree`** — Claude Code가 동시 세션을 격리하려고 별도 git
  워크트리를 만드는 도구. 이번 사고의 발단이 된 방치 워크트리도 이걸로
  만들어졌다

## 12. 관련 문서

- [`CHANGELOG.md`](../CHANGELOG.md) — `[Unreleased]`/`Changed`의 `infra` 항목
- [`.claude/CLAUDE.md`](../.claude/CLAUDE.md) — ignore 패턴 `**/` prefix 규칙
- [`docs/SYSTEM-ARCHITECTURE.md`](./SYSTEM-ARCHITECTURE.md) — 배포 단계 표
  (이번에 새 검사 스텝 반영)
- BE 레포(`link-sphere_BE_NEW`) `docs/CI-CHECK-GATE.md` — 같은 작업의 BE
  관점(별도 git 저장소라 링크 대신 경로만 표기)
