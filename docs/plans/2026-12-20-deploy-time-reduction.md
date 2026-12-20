# 배포와 PR 검사 시간 줄이기 (재검사 생략, e2e 나누기)

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #804 #805 · 2026-12-21 대조 · 이탈 0 · 미구현 0 — Phase 1·2를 대조했다. 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- Phase 1(프론트 e2e를 3대로 나누기): 구현함(#804)
- Phase 2(프론트 재검사 생략): 구현함(#805)
- Phase 3(백엔드 재검사 생략): 아직 시작하지 않음
- 계획에 없던 변경(필수): `e2e-extra`의 실패 리포트를 `playwright-report-extra`로 따로 올림. 없으면 반복 실행이 실패했을 때 남던 리포트가 사라진다
- 계획에 없던 변경(필수): 본 실행만 취소되고 반복 실행이 끝난 경우에도 흔들림 집계가 반복 실행의 로그를 읽음. 두 실행이 동시에 돌게 되어 생긴 경우다
- 계획에 없던 변경(보강): 나눈 수가 matrix 개수를 따르는지 보는 테스트, 워크플로 파일을 읽는 테스트 도우미
- 계획에 없던 변경(보강): PR 검사의 설치·정적 검사·테스트 스텝이 실패해도 넘어가게 바뀌지 않았는지, 기록 스텝에 실행 조건이 붙지 않았는지, 배포의 확인 스텝이 push일 때만 돌고 실패해도 배포를 막지 않는지 보는 테스트와, 지문·기록 판정의 경계 사례 테스트
- 계획에 없던 변경(보강): 문서 동기화 — `docs/E2E-FLAKY.md`의 흐름 그림과 `playwright.config.ts`·`ci.yml` 줄 번호, `docs/CACHE-STRATEGY.md`·`docs/DEPLOY.md`의 `deploy.yml` 줄 번호(이번 변경 전부터 틀려 있던 것 포함), `docs/CI-CHECK-GATE.md`의 검사 스텝 추가 두 줄, `docs/TESTING.md`의 재검사 범위 문장, `docs/DEPLOY.md` 1번·`docs/SYSTEM-ARCHITECTURE.md` 트리거 행의 경로 목록

<!-- plan-result:end -->

> PR에서 이미 통과한 코드와 똑같으면 배포 전 재검사를 건너뛰고, 프론트 e2e를 서버 3대로 나눠 돌린다. PR 3개(FE 2, BE 1)이고 추가 비용은 없다. 프론트는 PR 검사와 배포를 합쳐 약 20분에서 8분으로, 백엔드 배포는 8분 15초에서 약 4분으로 줄어드는 것이 목표다.

## Context

### 지금 무엇이 문제인가

- **배포 시간의 60%쯤이 배포가 아니라 재검사다.** PR에서 통과한 검사를 병합 뒤에 한 번 더 돌린다.
- **프론트 PR 검사는 e2e 하나 때문에 길다.** 전체 13분 22초 중 e2e 실행이 10분 7초다.

| 구간 (중앙값) | 지금 | 그중 | 잰 방법 |
| --- | --- | --- | --- |
| 프론트 배포 | 6분 59초 | 재검사 4분 18초 | 최근 성공 20건, GitHub API 스텝 시각 |
| 백엔드 배포 | 8분 16초 | 재검사 4분 48초 | 최근 성공 18건, 같은 방법 |
| 프론트 PR 검사 | 13분 22초 | `e2e` 12분 57초, `check` 5분 33초 | 최근 성공 15건, 같은 방법 |

### 재검사를 둔 이유와, 건너뛰어도 되는 경우

재검사는 PR 검사 뒤에 main이 바뀐 채 병합되는 경우를 막으려고 둔 것이다(BE `docs/CI-CHECK-GATE.md` "배포 게이트 커맨드", 2026-10-31). 최근 병합 60건씩을 세어 보니 대부분은 그 경우가 아니었다.

| PR 검사 뒤 main의 변화 | 프론트 | 백엔드 |
| --- | --- | --- |
| 그대로 | 35건 | 50건 |
| 히스토리 봇의 `docs/HISTORY.md`만 바뀜 | 11건 | 해당 없음 |
| 그 밖의 변화(재검사가 필요) | 14건 | 10건 |

- 건너뛸 수 있는 비율은 프론트 46건(77%), 백엔드 50건(83%)이다.
- 프론트 배포 631건 중 재검사의 테스트가 실패한 것은 #135 하나다. 테스트 430개가 모두 통과한 뒤 남은 타이머가 낸 오류였다(`nprogress.js:98`, run 35515311104 로그).

### 바뀌는 흐름

```mermaid
flowchart TB
  subgraph now["지금"]
    A1["PR 검사<br/>check + e2e 1대"] --> A2["병합"] --> A3["재검사<br/>항상 전부"] --> A4["배포"]
  end
  subgraph after["바꾼 뒤"]
    B1["PR 검사<br/>check + e2e 3대"] -->|"통과한 코드의 지문을 남김"| B2["병합"]
    B2 --> B3{"같은 지문의 기록이<br/>있나?"}
    B3 -->|"있음"| B5["배포"]
    B3 -->|"없음 · 확인 실패 · 수동 실행"| B4["재검사<br/>지금과 같음"] --> B5
  end
```

**지문**은 저장소의 모든 파일 경로와 내용 해시(`git ls-tree -r HEAD`)를 하나의 SHA-256 값으로 줄인 것이다. 파일이 한 글자라도 다르면 값이 달라진다.

## 판단이 필요했던 항목

### 사용자가 정한 것

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 할 일의 범위 | 재검사 생략과 e2e 3대로 나누기 | 동시 실행은 검사 안 된 Lambda 버전을 승격하라는 이슈를 만들고(`prod-alias-drift-check.yml`), DB 컨테이너 공유는 효과가 작아 다음으로 미뤘다 |
| 백엔드 | 같은 계획에 넣고, 프론트에서 확인한 뒤 PR을 연다 | 프론트만(백엔드는 8분 15초 그대로)과 동시에(문제가 있으면 두 저장소를 고쳐야 한다)를 기각 |

### Claude가 정한 것

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| PR 순서 | e2e 나누기를 먼저 한다 | 뒤의 프론트 PR부터 검사 시간이 바로 줄어든다. 두 PR이 모두 `ci.yml`을 고쳐 차례로 한다 |
| 기록을 남기는 곳 | PR 검사 `check` 작업의 마지막 스텝이 `verified-<지문>` 이름의 아티팩트(실행 결과에 붙는 파일)를 올린다. 배포는 그 이름으로 조회한다 | Actions 캐시는 PR에서 만든 것을 main에서 읽을 수 없다. "PR 검사 시각의 main"을 되짚어 계산하는 방법은 시각에 기대서 틀릴 수 있다 |
| GitHub 설정으로 푸는 방법 | 쓰지 않는다 | "최신 main 기준으로만 병합"은 main이 바뀔 때마다 PR 검사를 다시 돌려야 한다. 히스토리 봇이 병합 때마다 main에 커밋한다. merge queue는 개인 저장소에서 쓸 수 없다(BE `docs/CI-CHECK-GATE.md`의 GitHub Docs 인용) |
| 비교에서 빼는 파일 | 프론트는 `docs/HISTORY.md` 하나, 백엔드는 없음 | 봇만 고치고 `.prettierignore`에도 있어 재검사가 보지 않는 파일이다. 모든 문서를 빼면 2건이 더 생략되지만 문서 서식 검사를 놓친다 |
| 확인에 실패하면 | 항상 전부 재검사한다 | API 오류, 스크립트 오류, 기록 만료, 수동 실행이 모두 여기에 든다. 잘못돼도 지금보다 느려지지 않는다 |
| 외부 fork의 기록 | 인정하지 않는다 | 공개 저장소라 fork PR이 `ci.yml`을 고쳐 가짜 기록을 올릴 수 있다. 조회 결과의 `head_repository_id`가 이 저장소일 때만 믿는다 |
| 기록 보관 기간 | 7일 | PR 검사 시작부터 병합까지 최근 60건의 최댓값이 23.8시간이다 |
| 생략을 작업 단위로 할지 | `verify`(백엔드는 `test`) 작업은 늘 돌고 안의 스텝만 건너뛴다 | 작업을 통째로 건너뛰면 뒤의 `deploy` 조건과 실패 알림 조건까지 고쳐야 한다 |
| e2e 서버 수 | 3대 | 실제 로그의 테스트별 시간으로 계산하면 2대 5분 19초, 3대 3분 34초, 4대 2분 46초다. 3대부터는 `check`(5분 33초)가 더 길어 4대는 이득이 없다 |
| Storybook 검사와 바뀐 스펙 10번 반복 | 별도 작업 `e2e-extra`로 뺀다 | 세 대 중 하나에 얹으면 그 대만 길어진다. 반복은 길 때 3분이 넘는다(run 50592691841) |
| 필수 검사 이름 | `e2e`를 결과를 모으는 작업의 이름으로 남긴다 | 규칙셋을 고치지 않아도 된다. `if: always()`가 꼭 필요하다. 앞 작업이 실패해 건너뛰어지면 병합을 막지 못할 수 있다([GitHub Docs](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/collaborating-on-repositories-with-code-quality-features/troubleshooting-required-status-checks)) |

### 새로 만드는 것과 찾아본 기존 것

| 새로 만드는 것 | 찾아본 것과 쓰지 못하는 이유 |
| --- | --- |
| FE `scripts/verified-code.js`, `scripts/lib/verified-code.js` | `scripts/`와 `scripts/lib/`에 지문이나 아티팩트를 다루는 것이 없다. 구조는 `scripts/check-build-env.js`와 `scripts/lib/build-env.js`(실행 파일과 판정 함수를 나눔)를 본뜬다 |
| BE `scripts/verified-code.mjs`, `scripts/lib/verified-code.mjs` | 저장소끼리 코드를 나눠 쓰는 길이 없다. FE에서 복사한 선례는 `scripts/lib/unplanned-changes.mjs`다 |
| FE `src/test/workflow-jobs.ts` | `jobsOf()`가 `publish-ui-workflow.test.ts` 안에만 있다. 워크플로 테스트 3개가 쓰게 되어 옮긴다. 기존 단언은 바꾸지 않는다 |

### 깨질 수 있는 것과 막는 방법

| 위험 | 막는 방법 |
| --- | --- |
| PR 검사와 재검사의 내용이 나중에 달라져, 안 한 검사를 한 것으로 친다 | 재검사의 명령이 모두 PR 검사에도 있는지 테스트로 고정한다 |
| 검사가 다 끝나기 전에 기록이 남는다 | 기록 스텝이 `check` 작업의 마지막 스텝인지 테스트로 고정한다 |
| e2e 한 대가 실패했는데 `e2e`가 통과한다 | 결과를 모으는 작업이 `success`가 아닌 결과를 모두 실패로 친다. PR에서 일부러 실패시켜 확인한다 |
| 백엔드에서 운영 SQL 확인까지 건너뛴다 | "운영에 실행할 SQL 확인" 스텝에는 생략 조건을 달지 않는다 |

## 세부 계획

### Phase 1: 프론트 e2e를 3대로 나누기 (FE PR 1)

| 위치 | 변경 내용 |
| --- | --- |
| `.github/workflows/ci.yml` `e2e-shard` 작업(신규) | 지금 `e2e`의 준비 스텝에 `strategy.matrix.shard: [1, 2, 3]`과 `fail-fast: false`를 둔다. `pnpm test:e2e --shard=${{ matrix.shard }}/${{ strategy.job-total }}`을 "Run e2e tests" 이름 그대로 실행한다. 실패 리포트 이름은 `playwright-report-<번호>` |
| `.github/workflows/ci.yml` `e2e-extra` 작업(신규) | "Run Storybook a11y tests"와 "바뀐 e2e 스펙 반복 실행"을 내용 그대로 옮긴다. `fetch-depth: 2`는 여기에만 둔다 |
| `.github/workflows/ci.yml` `e2e` 작업 | `needs: [e2e-shard, e2e-extra]`, `if: always()`. 두 결과가 모두 `success`가 아니면 실패한다 |
| `scripts/e2e-flaky-measure/measure.mjs` `measureRun` | 작업 이름 `e2e` 대신 "Run e2e tests" 스텝이 있는 작업을 모두 찾아 수를 합친다. 옛 실행(작업 하나)도 계속 읽는다 |
| `src/test/workflow-jobs.ts`(신규), `src/test/scripts/publish-ui-workflow.test.ts` | `jobsOf()`를 옮기고 import한다 |
| `src/test/scripts/ci-workflow.test.ts`(신규) | `e2e`가 두 작업을 모두 기다리는지, `always()`가 있는지, 실패한 결과를 거르는지 |
| `docs/TESTING.md` "CI 연동", `docs/CI-CHECK-GATE.md` "e2e job" 행, `docs/E2E-FLAKY.md`(줄 번호 포함), `docs/DESIGN-SYSTEM.md`의 `e2e` 작업 언급 | 나뉜 구조, 리포트 이름, 서버 수 바꾸는 법 |
| `docs/plans/2026-12-20-deploy-time-reduction.md`(신규) | 이 계획 사본. `pnpm docs:index`로 색인을 다시 만든다 |

### Phase 2: 프론트 재검사 생략 (FE PR 2)

| 위치 | 변경 내용 |
| --- | --- |
| `scripts/lib/verified-code.js`·`.d.ts`(신규) | 파일 목록에서 지문을 만드는 함수, 조회한 아티팩트를 믿어도 되는지 정하는 함수(만료 안 됨, 이 저장소의 실행), 비교에서 빼는 파일 목록 |
| `scripts/verified-code.js`(신규) | `--record`는 지문과 파일 목록을 남긴다. `--check`는 `GET /repos/{owner}/{repo}/actions/artifacts?name=`으로 조회해 `verified=true` 또는 `false`를 출력하고, 건너뛰었으면 근거가 된 실행 링크를 실행 요약에 적는다. 파일 이름은 `git ls-tree -r -z`로 읽는다 |
| `.github/workflows/ci.yml` `check` 작업 끝 | "검사한 코드 기록" 스텝과 업로드(`retention-days: 7`, `overwrite: true`). 기록에 실패해도 PR은 막지 않는다(`continue-on-error: true`) |
| `.github/workflows/deploy.yml` `verify` 작업 | 권한에 `actions: read`를 더한다. Checkout 뒤에 "이미 검사한 코드인지 확인" 스텝(push일 때만, `continue-on-error: true`)을 두고, 나머지 스텝은 `verified`가 `true`가 아닐 때만 돈다 |
| `.github/workflows/deploy.yml` `paths` | 새 스크립트 두 개를 더한다 |
| `src/test/scripts/verified-code.test.ts`(신규) | 같은 파일이면 같은 지문, 한 파일이라도 다르면 다른 지문, `docs/HISTORY.md`만 다르면 같은 지문, 만료됐거나 fork의 기록이면 거절. 빼는 파일이 `.prettierignore`에 있는지 |
| `src/test/scripts/deploy-workflow.test.ts` | `verify`의 명령이 모두 `ci.yml` `check`에 있는지, 기록 스텝이 마지막인지, 조건이 빠진 스텝이 없는지 |
| `docs/DEPLOY.md` 3번, `docs/CI-CHECK-GATE.md` "배포 게이트 위치", `docs/SYSTEM-ARCHITECTURE.md` 배포 그림·단계 표, `docs/TESTING.md` "GitHub Actions (CI/CD)" | 생략 조건, 전부 검사하게 하는 법(수동 실행), 되돌리는 법 |

### Phase 3: 백엔드 재검사 생략 (BE PR 1)

**시작 조건**: 프론트 운영 배포에서 생략한 배포 1건과, 지문이 달라 재검사한 배포 1건을 로그로 확인한다. 둘째가 자연히 나오지 않으면 사용자에게 알리고 어떻게 할지 묻는다.

| 위치 | 변경 내용 |
| --- | --- |
| `scripts/verified-code.mjs`, `scripts/lib/verified-code.mjs`·`.test.mjs`(신규) | FE와 같은 동작. 비교에서 빼는 파일은 없다. 출처가 FE라고 적는다 |
| `.github/workflows/ci.yml` `check` 작업 | `node --test`로 위 테스트를 돌리고, 끝에 기록 스텝을 둔다 |
| `.github/workflows/deploy.yml` `test` 작업 | 작업 권한을 `contents: read`·`actions: read`로 적는다. JDK·캐시·Gradle 스텝만 생략 대상이다. "운영에 실행할 SQL 확인"과 `pending` 출력은 그대로다 |
| `docs/CI-CHECK-GATE.md` "배포 게이트 커맨드", `docs/DEPLOY.md` "배포 흐름", `docs/BE-ARCHITECTURE.md`의 2026-10-31 항목 | 재검사가 "항상"에서 "같은 코드가 아닐 때"로 바뀐 것과 이유 |

비밀값 이전 계획의 BE PR 4도 `deploy.yml`을 고치지만 `deploy` 작업의 Firebase 스텝이라 자리가 다르다. 먼저 병합된 쪽 위로 rebase한다.

## 영향 범위

- **사용자 화면과 API**: 바뀌지 않는다. 배포되는 파일과 배포 명령도 그대로다.
- **바꾸지 않는 것**: 필수 검사 이름(`check`·`e2e`·`pr-body`, 백엔드 4개), 규칙셋, 검사 명령, S3 업로드 순서, Lambda 검증·승격, DB 승인 절차.
- **GitHub 사용량**: 프론트 PR마다 동시에 도는 작업이 최대 8개가 된다(지금 5개). 공개 저장소는 기본 실행 서버가 무료이고([GitHub Docs](https://docs.github.com/en/actions/reference/runners/github-hosted-runners)), 동시 실행 한도는 20개다([GitHub Docs](https://docs.github.com/en/actions/reference/limits)). PR 여러 개를 한꺼번에 올리면 대기가 생길 수 있다.
- **되돌리기**: 각 PR을 되돌리면 된다. 생략만 급히 끄려면 확인 스텝을 지우면 전부 재검사로 돌아간다. 저장된 데이터가 없어 배포 순서 제약도 없다.

## 검증 방법

| 무엇을 | 어떻게 |
| --- | --- |
| 각 PR의 기본 검사 | FE `pnpm type-check`, `pnpm test`, `pnpm lint`, `pnpm check:deps`, `pnpm check:docs`. BE `./gradlew ktlintCheck test integrationTest shadowJar`와 `node --test` |
| 새 테스트가 실제로 잡는지 | `always()`, 기록 스텝의 위치, 생략 조건을 하나씩 일부러 빼서 실패를 확인하고 되돌린다 |
| e2e 세 대가 빠짐없이 나눴는지 | 세 대의 테스트 수 합이 나누기 전 전체 수와 같은지 로그로 확인한다(`playwright test --list`와 비교) |
| 한 대가 실패하면 막히는지 | PR 브랜치에 일부러 실패하는 스펙을 잠깐 올려 `e2e`가 빨간지 확인하고, amend로 없앤다 |
| 흔들림 집계 | `measure.mjs`를 나누기 전 실행과 뒤 실행에 돌려 둘 다 읽히는지 본다 |
| 재검사 생략 | FE PR 2를 병합한 배포의 로그에서 판정과 근거 링크를 본다. 기록이 없는 옛 커밋에는 로컬에서 `--check`가 `false`를 내는지 본다. 수동 실행은 전부 검사하는지 본다 |
| 백엔드 | 생략한 배포에서도 "운영에 실행할 SQL 확인"이 돌고, 새 버전 호출 검증과 승격이 성공하는지 본다 |
| 시간 | 병합 뒤 성공 실행을 5건 이상 모아 위 표와 같은 방법으로 다시 잰다 |

### 완료 조건

- 프론트 PR 검사가 7분 이하, 생략한 프론트 배포가 3분 이하, 생략한 백엔드 배포가 4분 30초 이하(중앙값).
- 지문이 다른 배포와 수동 실행은 전부 재검사한다.
- 일부러 실패시킨 e2e가 병합을 막는다.

## 남은 것

- **사용자**: PR마다 병합 승인(3번). 다른 작업은 없다.
- **Phase 3 시작 시점**: 지문이 다른 배포가 언제 나올지는 정해져 있지 않다. 최근 비율로는 배포 네다섯 건에 한 번이다.
- **이번에 하지 않는 것**: 백엔드 DB 컨테이너 공유. 복제본에서 테스트 349개가 통과하는 것까지 확인했고, 효과(40~60초로 추정)는 CI에서 재야 한다.
- **확인하지 못한 것**: 실행 서버에 미리 설치된 Node로 판정 스크립트가 도는지는 첫 실행에서 확인한다. 돌지 않으면 전부 재검사하므로 배포는 막히지 않는다.
