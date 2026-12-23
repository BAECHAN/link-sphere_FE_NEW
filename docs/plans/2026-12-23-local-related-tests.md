# 로컬에서는 관련 테스트만, 전체는 CI에서 돌리기

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #870 · 2026-12-23 대조 · 이탈 2 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 이탈(승인됨): 전체를 다시 돌릴 경로 목록을 `vitest.unit.ts`의 `rerunAllTriggers`가 아니라 `scripts/lib/rerun-all-paths.js`의 `RERUN_ALL_PATHS`에 둠. 계획 위치에 두고 새 테스트가 읽게 하면 타입 검사가 실패하고(앱 타입 설정에 그 파일이 없다) 테스트도 실행되지 않았다. 담긴 경로와 도는 동작은 계획과 같고, 절대경로로 바꾸는 일은 `vitest.config.ts`가 한다
- 이탈(절차): 계획은 구현 전에 새 테스트 ①~③의 실패를 모두 확인하기로 했는데, ①(CI와 배포가 전체를 돈다)은 이미 그런 상태라 처음부터 통과했다. ①의 실패는 구현 뒤 임시 복제본에서 두 워크플로를 각각 바꿔 확인했다
- 계획에 없던 변경(보강): 지침 명령 목록의 `test:e2e` 줄에 로컬에서는 스펙 경로를 붙인다고 적음
- 계획에 없던 변경(보강): 문서 동기화 — `ONBOARDING`·`DESIGN-SYSTEM-PRINCIPLES`·`OPENAPI-CODEGEN`의 로컬 테스트 설명, `CI-CHECK-GATE` §9.11의 기각한 대안, "마지막 검토" 날짜

<!-- plan-result:end -->

> 세션 여러 개가 같은 Mac에서 전체 테스트를 동시에 돌려 CPU가 몰린다. push와 세션의 로컬 검증을 관련 테스트로 줄이고,
> 전체는 이미 돌고 있는 PR CI에 맡긴다. 레포는 FE 하나, PR 하나다.

## Context

2026-12-23 16:22에 CPU를 100% 쓰고 있었다. `whats-new` 세션의 전체 단위 테스트, `post-memo` 세션의 e2e, BE Gradle 작업이
겹친 것이었다. 테스트 도구는 저마다 컴퓨터를 혼자 쓴다고 보고 작업 프로세스를 띄운다(12코어에서 Vitest 11개, Playwright 6개,
설치본 소스로 확인).

최근 7일 FE 로컬 실행(세션 기록을 명령 문구로 센 어림값):

| 돌린 것 | 횟수 | 합친 시간 |
| --- | --- | --- |
| push (전체 단위 테스트 포함) | 202 | 194분 |
| 전체 단위 테스트를 직접 | 101 | 140분 |
| e2e 일부 | 270 | 160분 |
| e2e 전체 | 48 | 24분 이상(백그라운드 실행은 시간이 안 잡힘) |

- push 202번 중 81번은 같은 세션이 15분 안에 전체 단위 테스트를 이미 돌린 뒤였다.
- PR CI의 `check`가 전체 단위 테스트를, `e2e`가 전체 e2e를 컴퓨터 3대로 돌린다. 둘 다 병합 필수 체크다.
- 회사 사례도 같은 방향이다. Stripe는 push 때 5초 안에 끝나는 린트만 돌리고 테스트는 CI가 골라 돌린다
  ([Stripe](https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents)).

```mermaid
flowchart LR
  subgraph now["지금"]
    A1["세션의 검증<br/>전체 단위 + e2e"] --> A2["git push<br/>전체 단위 또 한 번"] --> A3["PR CI<br/>전체 단위 + 전체 e2e"]
  end
  subgraph after["바꾼 뒤"]
    B1["세션의 검증<br/>관련 단위 + 고친 화면 e2e"] --> B2["git push<br/>관련 단위만"] --> B3["PR CI<br/>전체 단위 + 전체 e2e"]
  end
```

**얼마나 주나**: 최근 PR 60개를 import로 거슬러 계산하면 19개는 코드 변경이 없어 0개, 나머지 41개는 가운데값이 전체의 8%,
최대 56%다. 고르는 데는 2~3초 걸린다(`vitest list --filesOnly --changed`로 잼. #865부터의 변경은 계산과 실측 모두 160개).

## 대화와 달라진 점

- 범위: 대화에서는 push 때 테스트만 줄이기로 했는데, 오늘 CPU를 올린 것은 세션이 직접 돌린 테스트라 넓혔다. 답(질문 12-23
  "달라진 점"): push·단위·e2e 모두 줄인다.
- 공통 지침: "FE만"을 고를 때는 공통 지침에 예외 문장을 더하기로 했는데, claude-base에 이미 "프로젝트가 바꿀 때는 '공통 X 대신
  Y'를 명시한다"는 약속이 있어 뺐다. 답(질문 12-23 "달라진 점"): FE 지침에만 적는다.

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 줄이는 범위 (사용자) | push·세션 단위 테스트·세션 e2e 모두 | push만: 오늘 같은 일을 막지 못한다 |
| 적용 레포 (사용자) | FE만, FE 지침에 "공통 규칙 대신"으로 적는다 | 모든 레포: 잰 것이 FE뿐이고 BE에서 관련 테스트를 고르는 방법은 확인하지 않았다 |
| 새 명령 `test:related` (Claude) | `vitest run --project=unit --project=ui --changed origin/main` | 기존 `pnpm test`: 전체를 돈다. CI가 쓰므로 그대로 둔다. `scripts/dep-graph.js --affected`: CI 댓글용 그림이라 테스트를 돌리지 않는다. Vitest에 고르는 기능이 있어 직접 만들지 않는다 |
| 전체를 다시 돌릴 조건 (Claude) | 설정·준비 파일을 **절대경로**로 `forceRerunTriggers`에 적는다 | Vitest 기본값(`**/package.json/**`): `.claude/worktrees/` 안에서는 맞지 않는다(점으로 시작하는 폴더, picomatch로 시험). 의존성을 바꾼 push에서 테스트가 거의 안 돈다 |
| e2e를 고르는 방법 (Claude) | 지침으로 "고친 화면의 스펙만" | Playwright `--only-changed`: 바뀐 테스트 파일만 고르고, 앱 코드가 어느 화면에 닿는지는 모른다 |
| 파일을 직접 읽는 테스트 14개 (Claude) | 놓치는 것을 받아들이고 문서에 적는다 | 늘 함께 돌리기: 목록을 손으로 관리해야 한다. 놓쳐도 필수 체크 `check`가 병합 전에 막는다 |
| 전체 실행을 막는 훅 (Claude) | 만들지 않는다 | 지침만으로 줄어드는지 1주 뒤에 세어 보고 정한다 |

**단점**: 관련 테스트가 놓친 실패는 push 때가 아니라 CI에서 안다. 최근 성공한 PR 검사 8번은 5~10분 걸렸다. 사용자가 이 점을
듣고 진행하기로 했다.

## 세부 계획

작업은 새 워크트리 `local-related-tests`에서 한다.

| 위치 | 변경 내용 |
| --- | --- |
| `package.json:39` 아래 | `test:related` 스크립트 추가. `test`는 그대로 |
| `vitest.unit.ts` | 전체를 다시 돌릴 경로 목록 `rerunAllTriggers`를 export. 루트·`packages/ui`의 `package.json`, `pnpm-lock.yaml`, `vitest.config.ts`, `vitest.unit.ts`, `packages/ui/vitest.config.ts`, 두 `src/test/setup.ts`, `src/mocks/**`(setup이 불러오는 가짜 서버) |
| `vitest.config.ts` | 루트 `test`에 `forceRerunTriggers: rerunAllTriggers` |
| `.husky/scripts/pre-push` | `pnpm test` → `pnpm test:related`. 안내 문구에 전체는 PR CI가 돈다고 적는다. `check:docs`는 그대로 |
| `src/test/scripts/related-tests.test.ts` (신규) | ① `ci.yml`의 `check`와 `deploy.yml`이 전체 `pnpm test`를 돈다 ② pre-push는 `pnpm test:related`를 돈다 ③ `rerunAllTriggers`의 경로가 모두 실제로 있다(파일을 옮기면 조용히 안 맞는 것을 막음). `src/test/workflow-jobs`의 `jobsOf`·`readWorkflow`를 쓴다 |
| `.claude/CLAUDE.md:276-287` "작업 후 검증" | 2번을 `pnpm test:related`로 바꾸고 e2e 항목을 더한다. "공통 지침의 '로컬 검증은 머지 게이트와 같은 검사 묶음으로 한다' 대신 이 절을 따른다"를 적는다. 전체를 로컬에서 돌리는 때는 CI 실패를 재현할 때와 테스트 설정을 고칠 때뿐이라고 적는다 |
| `.claude/CLAUDE.md:538-545` | 명령 목록에 `test:related`를 더하고 `pnpm test`의 "pre-push" 표기를 뺀다 |
| `docs/TESTING.md:86, 690` | 실행 명령과 push 때 도는 것을 새 동작으로 고친다. 놓치는 테스트 종류를 적는다 |
| `docs/CI-CHECK-GATE.md` | §1 그림의 pre-push 칸, §6 표에 "로컬 단위 테스트 범위" 행, §9.11에 경위·측정값·점 폴더 함정을 적는다 |
| `README.md:124, 189, 193`, `docs/FE-ARCHITECTURE.md:1849` | 명령 표와 pre-push 설명 |
| `CHANGELOG.md` | `[Unreleased]` "Changed"에 1개(`changelog-release`·`changelog-format` skill을 먼저 읽는다) |
| `docs/plans/2026-12-23-local-related-tests.md` (신규) | 이 계획의 사본. `pnpm docs:index`로 색인을 다시 만든다 |

순서: 워크트리 → 테스트 먼저(①~③ 실패 확인) → 설정·훅 → 문서 → 아래 검증 → `plan-verifier` 대조 → PR → CI 확인 → 병합은 승인을
받고 한다.

## 영향 범위

- **CI·배포**: 바꾸지 않는다. 전체 `pnpm test`와 `pnpm test:e2e`가 그대로 돈다.
- **화면·API·데이터**: 없음.
- **열려 있는 워크트리**(`admin-page`, `post-memo`, `whats-new`): 훅은 각 워크트리의 `.husky/scripts/pre-push`를 쓴다. main을
  받기 전까지는 옛 동작(전체)이 돈다.
- **`forceRerunTriggers`**: 목록에 든 파일을 고치면 `test:related`가 전체를 돈다. 최근 PR 60개 중 5개가 여기 든다.
  `pnpm test:watch`에도 같은 조건이 적용된다.

## 검증 방법

워크트리에서 파일을 잠깐 고쳤다가 되돌리며, 훅은 push 없이 `sh -e .husky/scripts/pre-push`로 직접 돌린다.

| 확인 | 기대 |
| --- | --- |
| 문서만 바꿈 | 단위 테스트 0개, 종료 코드 0 |
| 한 화면에서만 쓰는 부품을 바꿈 | 관련 테스트만 돌고 개수가 전체보다 적다 |
| `package.json`을 바꿈 | 전체가 돈다. 설정을 넣기 전에는 전체가 돌지 않는 것도 남긴다 |
| `src/mocks`의 파일을 바꿈 | 전체가 돈다 |
| 관련 테스트를 일부러 깨뜨림 | 훅이 0이 아닌 코드로 끝나 push가 막힌다 |
| 새 테스트 ①~③ | 구현을 되돌리면 각각 실패한다 |
| `pnpm type-check`·`pnpm lint`·`pnpm check:docs` | 통과 |
| PR CI | `check`·`e2e`·`pr-body` 통과, `check` 로그에 전체 테스트 파일 수가 찍힌다 |

**완료 조건**: 위 확인이 모두 증거와 함께 끝나고, 실제 push 한 번에서 관련 테스트만 돈 출력이 남는다. CI가 도는 검사는 줄지 않는다.

## 남은 것

- (제가) 병합 1주 뒤인 2026-12-30 이후에 같은 방법으로 로컬 실행 횟수와 시간을 다시 센다 — 1주치 기록이 쌓여야 비교할 수 있다.
  메모리에 적어 두고, 그때도 e2e가 자주 겹치면 줄 세우기(`lockf`)를 제안한다.
