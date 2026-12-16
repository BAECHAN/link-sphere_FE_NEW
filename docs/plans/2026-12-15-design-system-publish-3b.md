# 디자인 시스템 3b단계: `@baechan/ui`를 npm에 올리고, 다음 버전부터는 CI가 토큰 없이 게시한다

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(.claude/CLAUDE.md "계획과 PR 본문"). 아래는 승인된 계획 원문 -->

## 구현 결과

> #735 · 2026-12-15 대조 · 이탈 0 · 미구현 0 — Phase 1(PR 1)만 대조했다. 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"
> #737 · 2026-12-16 대조 · 이탈 0 · 미구현 0 — Phase 3(PR 2)의 파일과 GitHub 환경까지 대조했다. 첫 게시와 병합 뒤 단계는 아직이다

- 계획에 없던 변경(보강): 문서 동기화 — `README.md` 명령 표에 `pnpm check:changeset`을 더했고, PR 2에 있던 로드맵·원칙 문서의 `private` 서술 갱신을 `private`을 지운 이 PR로 앞당겼다
- 대조가 찾아 고침: changeset 검사가 버전을 `1.0.0`으로 올린 PR, 다른 패키지 이름만 적은 changeset, Dependabot PR의 `major`를 통과시키던 것
- 다음 단계: Phase 2(첫 게시)와 Phase 3(PR 2)은 이 PR 병합 뒤에 하고, 그때 이 블록에 덧붙인다
- 계획에 없던 변경(보강, PR 2): 문서 동기화 — 릴리즈 skill에 "버전 PR을 병합하면 npm에 올라간다"는 안내, 배포 문서의 액션 업데이트 절에 새 워크플로, 결정 색인과 주제 분류
- 계획에 없던 변경(필수, PR 2): 댓글 입력 시트 테스트가 요청이 도착하기 전에 응답을 보내려다 느린 CI에서 실패하던 것을, 도착을 기다린 뒤 응답하게 고침
- 대조가 찾아 고침(PR 2): 빌드 실패를 고친 뒤 수동 실행해야 한다는 안내와 npm에 올라간 뒤 잡이 실패했을 때의 절차가 배포 문서에 없던 것, 대기 게시로 바꿀 때 태그 잡도 고쳐야 한다는 점이 결정 기록에 없던 것
- PR 2 다음 단계: 첫 게시(`0.1.0`) 뒤 신뢰할 게시자를 등록하고 병합한다. CI의 `0.1.1` 게시, 출처 증명, 건너뛰기, 앱 "Latest" 유지를 확인한 결과를 이 블록에 덧붙인다
- 병합 뒤 확인(2026-12-16): `0.1.0`은 사용자가, `0.1.1`은 CI가 토큰 없이 올렸다. npm의 출처 증명이 `publish-ui.yml`과 병합 커밋을 가리키고, 빈 프로젝트에 `0.1.1`을 설치해 버튼을 그렸다. 같은 버전으로 다시 돌리면 게시와 태그를 건너뛰고, 저장소의 "Latest" Release는 앱 버전(`v0.20.0`)으로 남았다

<!-- plan-result:end -->

> 첫 버전 `0.1.0`은 사용자가 직접 올리고, `0.1.1`부터는 버전 PR을 병합하면 GitHub Actions가 비밀 토큰 없이 올린다. PR 2개, 사용자가 직접 하는 일 4번. 앱 화면과 동작은 바뀌지 않는다.

## Context

- **왜**: 3a(#716·#718·#728·#730·#732·#733)에서 포장본까지 만들었지만 `packages/ui/package.json`이 `private: true`·`0.0.0`이라 이 저장소 밖에서는 설치할 수 없다.
- **끝 상태**(로드맵 3b의 증거): 공개 저장소에서 설치되는 첫 버전과, CI가 토큰 없이 게시한 버전.
- **지금 있는 것**: `pnpm pack:ui`가 묶음(tgz)을 만들고 publint·attw로 검사한다. 밖에 보일 경로(`publishConfig.exports`)도 이미 있다. 없는 것은 버전 도구, 라이선스 파일, 패키지 소개 정보, 게시 워크플로다.
- **처음 나오는 말**
  - **changeset**: "무엇이 바뀌었고 버전을 얼마나 올릴지"를 적는 짧은 파일. PR마다 쌓였다가 버전을 올릴 때 이력(`packages/ui/CHANGELOG.md`)으로 합쳐진다.
  - **신뢰할 게시자(trusted publisher)**: npm에 "이 저장소의 이 워크플로가 올리는 것은 믿는다"고 등록하는 것. 비밀 토큰을 저장하지 않아 샐 것이 없다.
  - **출처 증명(provenance)**: 이 묶음이 어느 커밋·워크플로에서 만들어졌는지 npm 페이지에 붙는 표시.

```mermaid
flowchart TD
  A["부품을 고친 PR<br/>+ changeset 파일"] -->|"CI: changeset 없으면 실패"| B["main에 병합<br/>(아직 게시 안 함)"]
  B --> C["버전 PR<br/>changeset version으로<br/>버전·CHANGELOG 갱신"]
  C -->|"사용자가 병합 = 게시 승인"| D{"npm에 이미<br/>있는 버전인가"}
  D -->|"예"| E["아무것도 안 함"]
  D -->|"아니오"| F["pack 잡<br/>빌드·검사, 묶음 만들기<br/>(게시 권한 없음)"]
  F --> G["publish 잡<br/>묶음만 받아 npm publish<br/>(저장소 코드 실행 안 함)"]
  G --> H["tag 잡<br/>태그·GitHub Release"]
  G -.->|"실패하면 태그도 없음"| I["원인 고친 뒤<br/>실패한 잡만 재실행"]
```

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 게시 승인 | 버전 PR 병합이 곧 게시 승인 (2026-12-01 결정, 12-15에 다시 확인) | 기각: 대기 게시 뒤 npm에서 2단계 인증 승인. [npm](https://docs.npmjs.com/trusted-publishers)이 가장 안전한 구성으로 권하지만 버전마다 손이 한 번 더 간다. 나중에 워크플로 한 줄과 npm 설정으로 바꿀 수 있다 |
| npm 계정 | 사용자 이름 `baechan`으로 새로 가입 (12-15 사용자) | 기각: 무료 조직. 나중에 개인 계정을 조직으로 바꿀 수 있다. 이름은 먼저 쓰는 사람이 임자라 **PR 1 병합 전에** 가입한다 |
| changeset 강제 | 없으면 필수 체크 `check` 실패 (12-15 사용자) | [changesets 문서](https://github.com/changesets/changesets)는 강제를 권하지 않는다. 여기서는 파일을 Claude가 써서 부담이 작고, 빠지면 이력에서 조용히 사라진다. 예외: 스토리·테스트만 고친 PR, Dependabot, 버전 PR. 사용자에게 닿지 않는 변경은 빈 changeset(`--empty`) |
| 0.x 버전 규칙 | 쓰는 쪽 코드를 깨는 변경·새 부품은 부 버전, 나머지는 수 버전. `major`는 CI가 막는다 | README가 "0.x에서는 부 버전에서 바뀔 수 있다"고 약속했다. `1.0.0`은 4단계가 끝날 때(12-01 결정). 그때 막는 검사를 지운다 |
| 버전 PR을 여는 사람 | Claude 세션이 워크트리에서 `changeset version`을 돌려 연다 | 기각: 공식 action이 자동으로 여는 방식. 기본 `GITHUB_TOKEN`으로 만든 PR은 워크플로가 돌지 않아 필수 체크를 통과할 수 없다 |
| 게시 워크플로 | 직접 쓴 `publish-ui.yml`(잡 3개) | 본뜬 것: `release.yml`(멱등 태그·Release)과 `deploy.yml`(권한 있는 잡 분리). 기각: `changesets/action`. 당근이 쓰지만 게시 권한이 있는 잡에서 의존성을 설치해야 하고, Release가 앱의 "Latest"를 차지할 수 있다 |
| 게시 권한 범위 | GitHub 환경 `npm`을 만들어 main 브랜치로만 제한하고 승인자는 두지 않는다 | 신뢰할 게시자는 저장소·워크플로 파일 이름·환경을 본다. 환경이 없으면 다른 브랜치에서 워크플로를 고쳐 푸시해도 게시할 수 있다. AWS 배포 역할도 main만 허용한다(`docs/DEPLOY.md` "AWS IAM 권한 요구사항") |
| 라이선스 | `packages/ui`에만 Apache-2.0 (12-01 결정) + `NOTICE` 한 파일 | 부품 일부는 shadcn/ui(MIT), 색·그림자 값은 Tailwind(MIT), 글자 크기 값은 당근 SEED(Apache-2.0)에서 왔다. 저작권 표시를 함께 싣는다. 저장소의 앱 코드는 지금처럼 라이선스 없음 |
| 태그·Release | `@baechan/ui@x.y.z`, Release는 `--latest=false` | 앱 태그 `v*`와 겹치지 않고, 저장소 첫 화면의 "Latest"는 앱 버전으로 남는다 |

### 뒤집힌 전제

| 발견 | 그래서 바뀐 것 |
| --- | --- |
| 신뢰할 게시자 등록은 2일 안에 첫 게시가 성공하지 않으면 만료된다(npm 문서) | PR 2의 CI가 통과한 뒤, 병합 직전에 등록한다. `0.1.1`을 PR 2에 함께 담아 병합 즉시 첫 게시가 돈다 |
| 등록은 패키지가 이미 있어야 할 수 있다 | `0.1.0`은 사용자가 직접 올린다(12-01 결정과 같음) |
| 12-01에는 "대기 게시" 방식이 조사에 없었다 | 12-15에 다시 물었고 결정은 그대로다 |

### 위험 관리

| 위험 | 대응 |
| --- | --- |
| 한 번 쓴 버전 번호는 다시 못 쓴다 | 올리기 전에 같은 묶음을 저장소 밖 빈 프로젝트에 설치해 본다. 잘못 올렸으면 72시간 안에 취소하거나 `npm deprecate` 후 다음 번호로 올린다 |
| 가입 이메일이 패키지 정보에 공개된다 | 공개돼도 괜찮은 주소로 가입한다 |
| `baechan` 이름을 쓸 수 없다 | 멈추고 묻는다. 패키지 이름을 바꿔야 하는 결정이다 |
| CI 게시가 실패한다(등록 값이 틀림 등) | npm에는 아무것도 올라가지 않고 앱에도 영향이 없다. 등록을 지우고 다시 만든 뒤 실패한 잡만 재실행한다 |
| 버전 PR이 앱도 다시 배포한다(`deploy.yml`의 `packages/**`) | 앱 코드가 같아 해가 없다. 그대로 둔다 |

## 세부 계획

### Phase 0 — 사용자: npm 가입 (계획 승인 뒤, PR 1 병합 전)

[npmjs.com/signup](https://www.npmjs.com/signup)에서 이름 `baechan`으로 가입하고 2단계 인증을 켠다. 확인은 Claude가 npm 조회로 한다.

### Phase 1 — PR 1: 게시할 수 있는 패키지로 만들기 (`0.1.0`)

| 위치 | 변경 내용 |
| --- | --- |
| `package.json`, `pnpm-lock.yaml` | 개발 의존성 `@changesets/cli` 3.2.0, 스크립트 `check:changeset` |
| `.changeset/config.json` (신규) | `access: public`, `baseBranch: main`, `changedFilePatterns`에서 스토리·테스트·`src/test` 제외 |
| `packages/ui/package.json` | `private` 삭제, `version` `0.1.0`, `description`·`license`·`repository`(`directory: packages/ui`)·`homepage`·`bugs`, `publishConfig.access: public`, `files`에 `NOTICE`·`CHANGELOG.md` |
| `packages/ui/LICENSE`, `packages/ui/NOTICE` (신규) | Apache-2.0 전문, 가져온 코드·값의 저작권 표시 |
| `packages/ui/CHANGELOG.md` (신규) | `changeset version`이 만든 `0.1.0` 항목 |
| `scripts/check-changeset.js`, `scripts/lib/changeset-check.js`·`.d.ts` (신규) | `changeset status --since`의 결과를 읽어 누락과 0.x의 `major`를 실패로 알린다. 예외 판정(버전 PR·Dependabot) 포함. 형태는 `check-story-status.js`를 따른다 |
| `src/test/scripts/changeset-check.test.ts` (신규) | 누락·빈 changeset·`major`·버전 PR·Dependabot 사례 |
| `.github/workflows/ci.yml` `check` 잡 | "공용 UI changeset 확인" 스텝. PR에서만 돈다 |
| `docs/CI-CHECK-GATE.md`, `.claude/CLAUDE.md`, `changelog-release` skill, `.claude/rules/docs-format.md` | changeset 규칙, 패키지 이력 파일의 자리, 앱 CHANGELOG와의 구분 |
| `docs/DEPLOY.md` "npm 패키지 업데이트" | Dependabot이 패키지의 실행 의존성을 올렸을 때 changeset을 더하는 순서 |
| `docs/plans/2026-12-15-design-system-publish-3b.md` (신규), `docs/PLANS-INDEX.md` | 이 계획의 사본, `pnpm docs:index`로 색인 다시 만들기 |

### Phase 2 — 첫 게시 (PR 1 병합 뒤)

| 누가 | 할 일 |
| --- | --- |
| Claude | 병합된 커밋에서 `pnpm pack:ui`로 묶음을 만들고 빈 프로젝트에 설치해 확인한 뒤 절대경로를 준다 |
| 사용자 | `npm login` → `npm publish <절대경로> --access public`. 뜨는 화면과 넣을 값은 그때 단계별로 안내한다 |
| Claude | 등록소의 해시와 묶음 대조, 빈 프로젝트에 `npm install @baechan/ui`, 태그·Release `@baechan/ui@0.1.0` 만들기 |

### Phase 3 — PR 2: CI가 게시하기 (`0.1.1`)

| 위치 | 변경 내용 |
| --- | --- |
| `.github/workflows/publish-ui.yml` (신규) | main push(`packages/ui/package.json`, 자기 파일)와 수동 실행. `pack`(읽기 권한, 이미 게시된 버전이면 건너뜀) → `publish`(`id-token: write`만, 환경 `npm`, 체크아웃 없이 묶음만 받아 `npm publish`) → `tag`(`contents: write`, 이미 있으면 건너뜀). 액션은 커밋 SHA로 고정 |
| `src/test/scripts/publish-ui-workflow.test.ts` (신규) | `id-token: write`가 `publish` 잡에만 있고 그 잡에 체크아웃·설치가 없는지 확인. 형태는 `deploy-workflow.test.ts`를 따른다 |
| `packages/ui/README.md` | "아직 npm에 올리지 않았습니다" 안내 삭제 |
| `packages/ui/package.json`, `packages/ui/CHANGELOG.md` | `changeset version`으로 `0.1.1` |
| GitHub 저장소 설정 | 환경 `npm` 생성, 배포 브랜치 main만 (Claude가 `gh api`로) |
| `docs/DEPLOY.md` 새 절 "공용 UI 패키지 게시 (npm)" | 버전 PR 여는 순서, 게시 확인, 실패했을 때, 게시 취소, 신뢰할 게시자 등록 값 |
| `docs/DECISIONS.md` 새 항목 | 게시 승인 방식·권한 범위·직접 쓴 워크플로와 기각한 대안 |
| `docs/DESIGN-SYSTEM-ROADMAP.md`, `docs/DESIGN-SYSTEM-PRINCIPLES.md` §1.5, `docs/DESIGN-SYSTEM.md` | `private`·게시 전 서술 갱신, 스코프 재확인 결과. 로드맵 3b "완료"는 게시를 확인한 뒤 4단계 첫 PR에서 적는다 |

병합 순서는 다음과 같다.

1. CI 통과를 확인하고 병합 승인을 받는다.
2. **사용자**: npm의 패키지 설정에서 신뢰할 게시자를 등록한다(저장소 `BAECHAN/link-sphere_FE_NEW`, 파일 `publish-ui.yml`, 환경 `npm`, `npm publish` 허용).
3. 병합하면 CI가 `0.1.1`을 올린다.
4. **사용자**: 게시를 확인한 뒤 npm 패키지 설정에서 "2단계 인증 필수, 토큰 금지"를 켠다. 켜지 않으면 계정 토큰이 샜을 때 그 토큰으로도 게시할 수 있다.

## 영향 범위

- **앱**: 원본(`workspace:*`)을 그대로 읽으므로 화면·동작·번들이 바뀌지 않는다.
- **저장소 밖에 처음 생기는 것**: npm 계정과 패키지, 신뢰할 게시자 등록, GitHub 환경 `npm`, 패키지 태그·Release.
- **앞으로의 PR**: `packages/ui`를 고치면 changeset이 하나 필요하다.
- **`generate-history.js`**: 최신 태그를 읽는 곳이 있지만 push 커밋 범위를 모를 때만 쓰는 대체 경로다. 평소 실행에는 영향이 없어 고치지 않는다.

## 검증 방법

**완료 조건**

1. 빈 프로젝트(저장소 밖)에서 `npm install @baechan/ui@0.1.0`과 `@0.1.1`이 되고, 버튼을 그린 화면이 나온다.
2. `0.1.1`을 `publish-ui.yml`이 게시했고 저장소 비밀에 npm 토큰이 없다(`gh secret list`). `npm audit signatures`로 출처 증명을 확인한다.
3. `gh release list`에서 "Latest"가 여전히 앱 버전이다.

**PR마다**

- `pnpm check`, `pnpm test`, `pnpm check:docs`, `pnpm build:example`, `pnpm check:pr-body`, plan-verifier 대조
- 검사가 실제로 막는지 확인: changeset을 뺀 상태와 `major`를 적은 상태에서 `pnpm check:changeset`이 실패하는 출력을 남긴다. 스토리만 고친 상태는 통과해야 한다
- `changeset version`을 돌린 뒤 루트 `package.json`의 버전이 그대로인지 확인
- 묶음 안에 `LICENSE`·`NOTICE`·`README.md`·`CHANGELOG.md`가 있고 원본 `.tsx`가 없는지 목록으로 확인
- PR 1 전후 앱 빌드 결과 비교(커밋 번호를 가리면 차이 0)
- PR 2 병합 뒤 워크플로를 수동 실행해 "이미 게시됨"으로 건너뛰는지 확인

**바꾸면 안 되는 것**: 앱 화면과 번들, 앱 태그·`release.yml`, 패키지의 공개 경로(`exports`), 규칙셋의 필수 체크 목록, 기존 테스트의 기대값.

## 남은 것

- 패키지의 정확히 고정된 실행 의존성(Radix 일부·dayjs·lucide-react·sonner)은 받는 쪽에서 두 벌이 깔릴 수 있다. 앱과 버전을 맞추는 테스트가 있고 겹침 순서 문제로 고정한 것도 있어 이번에는 그대로 둔다.
- 다음은 4단계(부품 문서)이고, 끝나면 `1.0.0`을 올린다.
