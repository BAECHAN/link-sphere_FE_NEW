# 환경 변수가 빠진 채 배포되지 않게 검사하기

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(.claude/CLAUDE.md "계획과 PR 본문"). 아래는 승인된 계획 원문 -->

## 구현 결과

> #765 · 2026-12-17 대조 · 이탈 0 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 계획에 없던 변경(보강): 값 검사가 `pnpm build`보다 앞에 있는지 보는 테스트
- 계획에 없던 변경(보강): 문서 동기화 — `docs/DEPLOY.md`의 배포 경로 필터 목록, `docs/CI-CHECK-GATE.md`와 `docs/FCM-PUSH-NOTIFICATION.md`의 검토일

<!-- plan-result:end -->

> 운영 배포에 꼭 필요한 환경 변수 값이 비어 있으면 빌드 전에 배포를 멈춘다. 코드가 쓰는 이름을 선언하지 않았거나 배포 설정에 넣지 않았으면 PR에서 막는다. FE PR 1개이고 앱 동작은 바뀌지 않는다.

## Context

**왜**: 운영 배포는 푸시 알림(Firebase) 설정 6개를 GitHub Secret(저장소에 따로 보관하는 비공개 설정값)에서 받는다. 이 값이 빠져도 지금은 배포가 성공하고 알림만 조용히 꺼진다.

- GitHub은 등록되지 않은 Secret을 오류가 아니라 빈 글자로 준다([GitHub 문서](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets) "Using secrets in a workflow").
- 앱은 `src/shared/lib/firebase/fcm.ts`와 `firebase.ts`에서 콘솔에 기록만 남기고 알림을 끈다. 화면이 멀쩡해 알아채기 어렵다.
- 코드에 새 이름을 쓰고 선언이나 `deploy.yml`에 빠뜨려도 타입 검사가 통과한다. Vite가 모르는 이름을 기본으로 허용한다(설치본 6.4.6 `types/importMeta.d.ts:11-15`).

**지금 상태** (2026-12-17 확인): 운영 JS에 6개 값이 모두 들어 있다(길이만 확인). 값이 빠진 사고 기록은 찾지 못했고, 2026-10-02 키 교체 때 알림이 두 번 깨진 기록이 있다(`docs/FCM-PUSH-NOTIFICATION.md` §10.7).

```mermaid
flowchart LR
  A["코드에서 새 환경 변수를 씀"] --> B{"PR: 이름을 선언했고<br/>deploy.yml에도 있나"}
  B -->|없음| C["PR 검사 실패"]
  B -->|있음| D["병합 → 배포 시작"]
  D --> E{"빌드 직전: 값이 채워져 있나"}
  E -->|비어 있음| F["배포 멈춤<br/>지금 사이트 유지 + 실패 이슈"]
  E -->|채워짐| G["빌드·배포"]
```

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
|---|---|---|
| 값이 빠졌을 때 | 배포를 멈춘다 | 2026-12-17 사용자 결정. 경고만 하면 실행 기록을 열어야 보여 지금처럼 놓친다 |
| 검사 범위 | 배포 때 값 + PR에서 이름 | 2026-12-17 사용자 결정. 값만 보면 이름을 빠뜨린 실수를 병합한 뒤에 안다 |
| 필수 목록을 두는 곳 | 이미 있는 `src/vite-env.d.ts`. `?`가 없으면 필수, 있으면 선택 | 목록을 새로 만들면 두 곳을 맞춰야 한다. `VITE_API_BASE_URL`은 운영에서 일부러 넣지 않으며 이미 `?`가 붙어 있다 |
| 선언 안 된 이름 막기 | Vite의 `strictImportMetaEnv` 설정 한 줄 | [Vite 문서](https://vite.dev/guide/env-and-mode)가 안내하는 방법이다. 따로 만들 검사가 없고 `pnpm check`에서 걸린다 |
| 값을 확인하는 자리 | `deploy.yml`의 Build 스텝 안, `pnpm build` 바로 앞 | `pnpm build`나 `vite.config.ts`에 넣으면 Firebase 값 없이 빌드하는 Lighthouse CI와 로컬 빌드가 실패한다. 다른 스텝으로 나누면 `env`를 두 번 적어 서로 어긋날 수 있다 |
| 검사 도구 | 짧은 스크립트 하나 | zod나 전용 패키지로 앱 시작 때 검사하면 알림 값 하나 때문에 화면 전체가 멈추고, 새 의존성이나 첫 로딩 용량이 는다 |

### 위험과 대비

| 위험 | 대비 |
|---|---|
| 값이 채워질 때까지 급한 수정도 배포되지 않는다 | 오류에 빠진 이름과 채우는 방법을 적는다. 사이트는 이전 버전으로 계속 돈다 |
| 로그에 값이 찍힌다 | 이름만 출력하고, 값이 나오지 않는 것을 테스트로 확인한다 |
| 선언 파일을 못 읽어 목록이 비면 검사가 그냥 통과한다 | 필수 이름이 0개면 실패하게 한다 |
| 값이 틀린 경우는 잡지 못한다 | 이 검사의 한계로 문서에 적는다. 키를 바꾼 뒤에는 지금처럼 운영 알림을 확인한다 |

## 세부 계획

| 위치 | 변경 내용 |
|---|---|
| `scripts/lib/build-env.js`, `.d.ts` (신규) | 파일을 읽지 않는 판정 함수 둘: 선언에서 필수 이름 읽기, 비어 있는 이름 찾기(공백만 있어도 빈 값). 구조는 `scripts/lib/precompress-assets.js`를 따른다 |
| `scripts/check-build-env.js` (신규) | `src/vite-env.d.ts`를 읽어 빠진 이름을 `::error::`로 알리고 실패한다 |
| `.github/workflows/deploy.yml` | Build 스텝에서 `pnpm build` 앞에 위 스크립트를 돌린다. 경로 필터에 새 파일 2개를 더한다 |
| `src/vite-env.d.ts` | `ViteTypeOptions`에 `strictImportMetaEnv`를 켠다. 필수·선택을 정하는 법을 주석으로 적는다 |
| `src/test/scripts/build-env.test.ts` (신규) | 판정 함수 테스트와, 필수 이름이 모두 `deploy.yml` Build 스텝에 같은 이름의 Secret으로 있는지 보는 테스트. 워크플로를 읽는 방식은 `deploy-workflow.test.ts`를 따른다 |
| `docs/DEPLOY.md` | Build 단계 설명에 검사를 더하고, "환경 변수 및 Secrets 설정"에 새 변수를 더하는 순서와 검사에 막혔을 때 할 일을 적는다 |
| `docs/CI-CHECK-GATE.md`, `docs/FCM-PUSH-NOTIFICATION.md` "배포 설정" | 검사 위치를 한 줄씩 적고 `DEPLOY.md`로 잇는다 |
| `docs/plans/2026-12-17-build-env-check.md` (신규), `docs/PLANS-INDEX.md` | 이 계획 원문. `pnpm docs:index`로 색인을 다시 만든다 |

새 패키지와 새 Secret은 없다. 사용자에게 보이는 변화가 없어 `CHANGELOG.md`는 쓰지 않는다.

### 순서와 담당

| 순서 | 할 일 | 담당 |
|---|---|---|
| 1 | 워크트리에서 테스트를 먼저 쓰고 실패를 확인한 뒤 구현한다 | Claude |
| 2 | 문서를 고치고 아래 검증과 `plan-verifier` 대조를 한 뒤 PR을 연다 | Claude |
| 3 | 병합을 승인한다 | **사용자** |
| 4 | 병합하고 배포 성공과 운영 반영을 확인한 뒤 정리한다 | Claude |

## 영향 범위

- **사용자 화면**: 바뀌지 않는다. 앱 코드에서는 타입 선언 파일만 고친다.
- **배포**: 값이 다 있으면 지금과 같다. 하나라도 비면 S3에 올리기 전에 멈춘다.
- **PR**: 선언하지 않은 이름이나 `deploy.yml`에 없는 필수 이름이 있으면 필수 검사 `check`가 실패한다.
- **로컬·Lighthouse·Storybook·e2e 빌드**: 값 검사를 돌리지 않아 그대로다.
- **되돌리기**: PR을 되돌리면 된다.

## 검증 방법

**완료 조건**: 필수 값이 하나라도 비면 Build 스텝이 `pnpm build` 전에 실패하고, 모두 있으면 지금처럼 배포된다. 기존 테스트의 단언과 빌드 결과는 바뀌지 않는다.

1. **값 검사**: 가짜 값 6개로 통과하고, 하나를 빼기·빈 글자·공백으로 바꾸면 그 이름만 알리며 실패하는지 본다. 출력에 가짜 값이 없는지도 본다.
2. **이름 검사**: 선언 안 된 `import.meta.env.VITE_…`를 잠깐 써서 지금은 타입 검사가 통과하고 고친 뒤에는 실패하는 출력을 남긴다. `deploy.yml`에서 한 줄을 빼면 테스트가 실패하는지 본다.
3. **일부러 깨기**: 판정 조건을 하나씩 뒤집어 테스트가 실패하는지 본다.
4. **전체 검사**: `pnpm check`, `pnpm test`, `pnpm check:docs`, `pnpm check:pr-body`, 값 없이 돌리는 `pnpm build`, CI 필수 검사 `check`·`e2e`·`pr-body`.
5. **병합 뒤**: `deploy.yml`이 바뀌어 배포가 실제로 돈다. 로그에서 검사 통과를, 운영 `version.json`에서 새 커밋을, 운영 JS에서 값 6개가 그대로 있는지(길이만)를 확인한다.

운영 Secret을 실제로 비워 보는 시험은 하지 않는다. 멈추는 동작은 1번으로 확인한다.

## 남은 것

- **개발 서버**: `VITE_API_BASE_URL`이 없으면 API 요청 때 터미널에 오류가 바로 보여 이번 범위에 넣지 않는다(Vite 6.4.6 소스 확인).
- **백엔드 설정**: 이번 범위에 넣지 않는다.
