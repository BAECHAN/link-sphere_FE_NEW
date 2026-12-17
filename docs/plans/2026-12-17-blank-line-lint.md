# 빈 줄 규칙을 ESLint가 검사하고 자동으로 채우게 하기

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(.claude/CLAUDE.md "계획과 PR 본문"). 아래는 승인된 계획 원문 -->

## 구현 결과

> #758 · 2026-12-17 대조 · 이탈 0 · 미구현 1 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 미구현 → 보완함: `docs/AUTH.md`의 앱 시작 코드 예시 안 줄 번호 7개가 빠져 있어 고침
- 계획에 없던 변경(보강): `docs/FE-ARCHITECTURE.md`에 이 규칙을 ESLint로 올린 배경을 덧붙임
- 계획에 없던 변경(보강): 문서 동기화 — 이번 변경 전부터 틀려 있던 줄 번호(`docs/AUTH.md`의 `client.test.ts` 표 등)를 밀린 만큼만 옮기지 않고 실제 위치로 맞춤

<!-- plan-result:end -->

> 지금은 글로만 있는 빈 줄 규칙을 ESLint 규칙으로 옮긴다. `return` 앞과 변수 선언 뒤까지 넓히고, 기존 코드 393개 파일에 빈 줄 2,303개를 자동으로 채운다. FE PR 1개로 하며 앱 동작은 바뀌지 않는다.

## Context

**왜**: `.claude/CLAUDE.md`에 "`if`·`try` 같은 제어문 앞뒤에 빈 줄 1줄"이라는 규칙이 있지만 검사하는 도구가 없다. Prettier는 이미 있는 빈 줄을 유지할 뿐 새로 넣지 않는다. 그래서 2026-12-17에 재 보니 2,558곳 중 307곳(12%)이 어긋나 있었다.

**목표**: 커밋할 때 빈 줄이 자동으로 채워지고, 빠진 코드는 CI에서 막힌다.

```mermaid
flowchart LR
  A["코드 작성"] --> B["커밋: lint-staged"]
  B --> C["eslint --fix<br/>빈 줄을 채움"] --> D["prettier --write"] --> E["PR: pnpm check<br/>빠진 곳이 있으면 실패"]
```

커밋과 CI의 실행 순서는 이미 이렇게 되어 있다. 규칙만 더하면 된다.

**바뀌는 모습**

```ts
// 전
const name = newFolderName.trim();
save(name);
return name;

// 후
const name = newFolderName.trim();

save(name);

return name;
```

**실측** (파일을 고치지 않고 메모리에서 계산, JS·TS 약 920개 파일)

| 항목 | 결과 |
|---|---|
| 바뀌는 파일 | 393개 |
| 늘어나는 빈 줄 | 2,303개 |
| 빈 줄이 아닌 줄이 바뀐 파일 | 0개 |
| 자동 수정 뒤 남는 위반 | 0개 |
| Prettier가 다시 고치는 파일 | 0개 |
| 줄 번호가 밀리는 문서와 코드 주석 | 85곳 (문서 73, 주석 12) |

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
|---|---|---|
| 범위 | 제어문 앞뒤 + `return` 앞 + 변수 선언 뒤 | 2026-12-17 사용자 결정. 제어문만(307곳), `return` 앞까지(787곳)도 비교했다 |
| 도구 | `@stylistic/eslint-plugin` 6.1.0을 개발용 의존성으로 **새로 추가** | ESLint에 내장된 같은 규칙은 폐기 예정이고 ESLint 11에서 사라진다(설치본 9.39.2의 규칙 파일에 적혀 있다). 그 파일이 안내하는 대체 패키지가 이것이다. 앱 번들에는 들어가지 않는다 |
| 연달은 선언 | `const`·`let`끼리는 붙여도 된다 | 관련된 값을 모아 두는 지금 방식을 유지한다 |
| 연달은 `if` | 서로 띄운다 | 지금 글로 적힌 규칙 그대로다 |
| 대상 | ESLint가 검사하는 JS·TS 전체 (테스트·e2e·스크립트 포함) | 폴더마다 규칙이 다르면 헷갈린다. CloudFront Function(`infra/`)과 생성 파일은 지금도 제외되어 있어 그대로 둔다 |
| PR 나누기 | 규칙과 자동 수정을 PR 1개로 | 규칙만 먼저 넣으면 CI가 실패하고, 수정만 먼저 넣으면 그 사이에 새 위반이 생긴다. 커밋은 "규칙·문서"와 "자동 수정"으로 나눠 따로 볼 수 있게 한다 |
| 기존 위반 | 억제 목록에 넣지 않고 모두 고친다 | 자동 수정으로 0개가 된다 |
| 밀리는 줄 번호 | 문서와 코드 주석은 고친다. `docs/plans`(706곳)와 `docs/DECISIONS.md`·`CHANGELOG.md`의 지난 기록(1곳)은 그대로 둔다 | 계획과 기록은 작성 당시의 내용을 보존하는 규칙이 있다. 계획 파일은 CI도 수정을 막는다 |
| 백엔드(Kotlin) | 제외 | 빈 줄 규칙을 정한 적이 없고 도구도 다르다 |

### 위험과 대비

| 위험 | 대비 |
|---|---|
| 열려 있는 PR과 충돌한다 (#756은 TS 파일 18개, #757도 코드 변경) | 두 PR이 병합된 뒤에 이 PR을 병합한다. 직전에 최신 `main`에서 자동 수정을 다시 돌린다 |
| 병합 뒤 다른 작업 브랜치가 충돌한다 | 그 브랜치의 코드를 살리고 `pnpm lint:fix`를 돌리면 된다고 PR 본문에 적는다 |
| 줄 번호를 잘못 고친다 | `pnpm check:docs`는 줄이 있는지만 본다. 고치기 전후에 가리키는 줄의 내용이 같은지 스크립트로 비교한다 |
| 뮤테이션 검사가 시간 안에 안 끝난다 | 바뀐 로직 파일이 80개 안팎이라 15분 제한을 넘을 수 있다. 정보용이라 병합을 막지 않는다. 끝나지 않으면 PR에 그렇게 적는다 |

## 세부 계획

| 위치 | 변경 내용 |
|---|---|
| `package.json`, `pnpm-lock.yaml` | `@stylistic/eslint-plugin` 6.1.0을 `devDependencies`에 추가 |
| `eslint.config.js` | 아래 규칙을 모든 JS·TS에 적용하는 블록 추가 |
| `src/**`, `packages/ui/**`, `e2e/**`, `scripts/**`, `.claude/hooks`·`.claude/scripts`, `.storybook`, 설정 파일, `public/firebase-messaging-sw.js` | `pnpm lint:fix`로 빈 줄만 추가. 손으로 고치지 않는다 |
| `.claude/CLAUDE.md` "문장을 다닥다닥 붙여…" 규칙과 그 예시 | 넓힌 범위, ESLint가 막고 `--fix`가 채운다는 사실로 고친다. 예시에서 선언 뒤와 `return` 앞을 띄운다 |
| `.claude/commands/*.md`, `.claude/skills/*/SKILL.md`, `docs/FE-ARCHITECTURE.md`의 예시 코드 | 새로 쓸 코드의 본보기인 예시만 새 규칙에 맞춘다 |
| `docs/FE-ARCHITECTURE.md` 린트 규칙 표 | 새 규칙 행 추가 |
| 줄 번호가 밀린 문서와 코드 주석 85곳 | 전후 줄 대응표로 번호만 고친다. 스크립트는 임시 폴더에 두고 커밋하지 않는다 |
| `.changeset/*.md` (신규) | 빈 changeset. 패키지를 쓰는 쪽에 바뀌는 것이 없다 |
| `docs/plans/2026-12-17-blank-line-lint.md` (신규), 문서 색인 | 이 계획 원문. `pnpm docs:index`로 색인을 다시 만든다 |

```js
const CONTROL_BLOCKS = ['if', 'for', 'while', 'do', 'switch', 'try'];

'@stylistic/padding-line-between-statements': [
  'error',
  { blankLine: 'always', prev: ['const', 'let'], next: '*' },
  { blankLine: 'any', prev: ['const', 'let'], next: ['const', 'let'] },
  { blankLine: 'always', prev: '*', next: [...CONTROL_BLOCKS, 'return'] },
  { blankLine: 'always', prev: CONTROL_BLOCKS, next: '*' },
]
```

### 순서와 담당

| 순서 | 할 일 | 담당 |
|---|---|---|
| 1 | 워크트리에서 규칙을 넣고, 지금 코드에서 lint가 실패하는 출력을 남긴다 | Claude |
| 2 | 자동 수정, 문서, 줄 번호를 고치고 아래 검증을 한다 | Claude |
| 3 | `plan-verifier`로 계획과 대조하고 PR을 연다 | Claude |
| 4 | #756·#757이 병합되면 최신 `main`으로 맞추고 CI를 다시 확인한다 | Claude |
| 5 | 병합을 승인한다 | **사용자** |
| 6 | 병합하고 배포 성공을 확인한 뒤 워크트리를 정리한다 | Claude |

## 영향 범위

- **사용자 화면**: 바뀌지 않는다. 빈 줄은 운영 빌드에서 사라진다.
- **알림용 파일**: `public/firebase-messaging-sw.js`는 빌드를 거치지 않아 빈 줄 2개가 그대로 배포된다. 브라우저가 이 파일을 한 번 새로 받지만 동작은 같다.
- **개발**: 커밋할 때 빈 줄이 자동으로 들어간다. 코드 줄 수가 2,303줄 늘어난다.
- **`git blame`**: 기존 줄의 작성 기록은 그대로다.
- **배포**: `src`가 바뀌어 배포가 한 번 돈다.
- **되돌리기**: PR을 되돌리면 된다. 데이터나 API는 관련이 없다.

## 검증 방법

**완료 조건**: 모든 JS·TS에서 새 규칙 위반이 0개이고, 빈 줄을 빼먹은 코드는 lint가 막는다. 앱 코드의 동작과 테스트 단언은 바뀌지 않는다.

1. **빈 줄만 바뀌었는지**: 자동 수정 커밋에서 빈 줄을 지운 전후 파일이 모두 같은지 비교한다. 다른 파일은 0개여야 한다.
2. **운영 결과물이 같은지**: 같은 조건으로 전후를 빌드해 `dist`의 JS·CSS 내용을 비교한다. 다르면 이유를 찾을 때까지 PR을 열지 않는다.
3. **규칙이 실제로 막는지**: 제어문 앞, 제어문 뒤, `return` 앞, 선언 뒤의 빈 줄을 하나씩 지워 각각 lint가 실패하는지 본다. `eslint --fix`로 다시 채워지는지도 본다.
4. **전체 검사**: `pnpm check`, `pnpm test`, `pnpm build`, `pnpm build:example`, `pnpm check:docs`, `pnpm check:changeset`이 통과한다.
5. **줄 번호**: 고친 85곳 안팎에서 예전 줄과 새 줄의 내용이 같은지 스크립트로 확인한다. 같은 이름의 파일이 여럿인 곳은 직접 본다.
6. **CI**: 필수 검사 `check`, `e2e`, `pr-body`가 통과한다.
7. **배포**: 병합 커밋의 배포 워크플로가 성공하고 운영 첫 화면이 열린다.

## 남은 것

- **함수 선언 앞의 빈 줄과 import 정렬**: 이번 범위에 넣지 않는다.
