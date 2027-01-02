# 오류 코드를 API 스펙에 실어 화면 코드까지 잇기

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #944 · 2027-01-02 대조 · 이탈 0 · 미구현 0 — PR 2(사용자 앱)만 대조. 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 계획에 없던 변경(보강): 문서 동기화 — `docs/OPENAPI-CODEGEN.md`의 "마지막 검토" 날짜와 응답 미디어 타입 설명, `docs/TESTING.md`의 "스펙에 오류 스키마가 없다"는 설명

<!-- plan-result:end -->

> BE의 `ErrorCode` 목록과 오류 응답 모양을 OpenAPI 스펙에 싣는다. 사용자 앱과 관리자 사이트가 BE에 없는 코드를 쓰면 컴파일이 실패하고, BE가 코드를 지우면 BE PR이 막힌다. PR은 BE → 사용자 앱 → 관리자 사이트 순서로 3개다. 화면과 API 응답은 바뀌지 않는다.

## Context

BE #381에서 오류 코드 56개를 `ErrorCode.kt` 한곳에 모으고 문서 표와 자동으로 대조하게 했다. 화면과는 아직 끊겨 있어 사용자가 이어 달라고 했다.

- **스펙**: 성공 응답(200·201)만 있고 오류 응답은 하나도 없다(커밋된 `openapi.json`을 세어 확인).
- **사용자 앱**: 코드 40개를 `src/shared/config/error-code.ts`에 손으로 적는다. 39개는 BE 목록에 있고, `EDGE_BLOCKED`는 방화벽이 막은 것을 앱이 부르는 이름이다.
- **관리자 사이트**: 코드 10가지를 상수 없이 글자로 비교한다. 오타가 나도 잡지 못한다.
- **이미 어긋난 곳**: 사용자 앱의 e2e 모킹 4곳이 BE에 없는 코드(`INVALID_PASSWORD`, `INTERNAL_ERROR`)를 보낸다. 운영 화면에는 영향이 없다.

```mermaid
flowchart LR
  subgraph now[지금]
    A1["BE ErrorCode.kt"] -.->|끊김| B1["화면이 코드를 손으로 적음"]
  end
  subgraph next[개선 후]
    A2["BE ErrorCode.kt"] --> S["API 스펙<br/>ErrorCode · ErrorResponse"]
    S --> G["생성 타입<br/>openapi.gen.ts"]
    G -->|없는 코드면 컴파일 오류| B2["사용자 앱 · 관리자 사이트"]
    S --> C{"BE PR의 api-compat"}
    C -->|코드를 지움·더함| L["막힘. 의도한 변경이면<br/>breaking-api 라벨"]
  end
```

## 대화와 달라진 점

- 값을 빼는 것을 막는 범위: 대화에서는 오류 코드만 말했는데, 검사 도구의 공식 설정을 쓰면 알림 종류·숨긴 이유 같은 응답 목록 전체에 적용된다. 답(질문 01-02 "달라진 점"): 응답 목록 전체로 한다.

## 판단이 필요했던 항목

### 사용자가 정한 것 (질문 카드, 2027-01-02)

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 스펙 범위 | API마다 오류 응답까지 싣는다 | 업계에서 흔한 모양이고 API 문서에도 보인다. 새 코드를 더할 때마다 `breaking-api` 라벨이 필요한 것은 받아들인다. 기각: 코드 목록만 싣기 |
| 코드를 지우거나 이름을 바꿀 때 | BE PR을 막는다 | 막지 않으면 배포된 뒤에야 스펙 비교 이슈로 안다 |
| 막는 범위 | 응답 목록 전체 | oasdiff 공식 설정 한 줄이다. 기각: 오류 코드만 비교하는 코드를 직접 만들기 |
| 관리자 사이트 | 함께 잇는다 | 글자로 비교해 오타에 가장 약하다 |

### Claude가 정한 것 (보이지 않는 구현)

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 모든 API에 붙이는 방법 | `GlobalExceptionHandler.handleException(Exception)`에 `default` 응답 애노테이션 하나를 단다 | springdoc 3.3.1은 `Exception` 처리기에 적은 응답을 모든 API에 붙인다(`GenericResponseService.java` `isGlobalException` 분기). 컨트롤러마다 적으면 빠뜨린다. `default`는 상태를 따로 적지 않은 나머지 응답이라는 뜻이다 |
| `code`의 스펙 타입 | `ErrorCode` 또는 문자열(`anyOf`) | Spring이 정하는 405·415는 상태 이름이 그대로 나가 목록에 없다. `ErrorCode`만 적으면 스펙이 틀린 말을 한다. 화면은 이름 붙은 `ErrorCode`를 직접 가져다 쓴다 |
| 사용자 앱의 검사 | 지금 상수에 `satisfies`를 붙인다 | 쓰는 쪽을 한 줄도 바꾸지 않는다. 기각: 생성 타입으로 상수를 대신하기. 타입만 생성되어 실행할 때 쓸 값이 없다 |
| 관리자 사이트의 검사 | `ErrorDetails.code`를 `string`에서 `ErrorCode`로 바꾼다 | 글자 비교가 모두 검사된다. 새 상수를 만들지 않는다 |
| 손으로 적은 `ApiErrorResponse` | 그대로 둔다 | 앱이 만드는 코드(`EDGE_BLOCKED`, `"502"` 같은 상태 숫자)도 담아 스펙과 모양이 다르다 |
| CHANGELOG | 세 저장소 모두 적지 않는다 | 사용자가 겪는 동작이 바뀌지 않는다 |

### 깨질 수 있는 것

- **성공 응답의 타입이 섞임**: 모킹 도구(`openapi-msw`)는 모든 응답을 합친 타입으로 검사한다. 오류 모양이 더해져도 기존 타입 테스트 `src/mocks/http.test.ts`의 `@ts-expect-error`가 그대로 통과해야 한다. 성공 응답에는 `code`가 없어 유지될 것으로 본다.
- **라벨이 다른 변경까지 통과시킴**: `breaking-api`는 그 PR의 깨지는 변경을 모두 통과시킨다. 라벨을 붙이기 전에 보고에 새 코드 말고 다른 항목이 없는지 보라고 지침에 적는다.
- **`failedAttempts` 등의 표기**: 실제로는 값이 없으면 키가 빠지는데 스펙에는 `null`일 수도 있다고 실린다(`NullableAwareModelConverter`의 규칙). 실제보다 넓게 적히는 것이고 화면은 이 타입을 쓰지 않아 그대로 둔다.

## 세부 계획

저장소마다 `origin/main`에서 새 워크트리를 만든다. 앞 PR이 운영에 배포된 뒤 다음 저장소의 스펙을 받는다.

### PR 1. 백엔드 (`link-sphere_BE_NEW`)

| 위치 | 변경 내용 |
| --- | --- |
| `global/exception/ErrorCode.kt` | 스펙에 이름 붙은 목록으로 실리게 `@Schema(enumAsRef = true)` |
| `global/exception/ErrorResponse.kt` | `code`의 스펙 타입을 `anyOf`(`ErrorCode`, 문자열)로 적는다. 실제 타입은 `String` 그대로다 |
| `global/exception/GlobalExceptionHandler.kt` | `handleException`에 `default` 응답(`ErrorResponse`, `application/json`)을 단다 |
| `src/test/…/global/config/OpenApiSpecExportTest.kt` | 스펙의 `ErrorCode` 값이 enum과 같은지, 모든 API에 `default` 오류 응답이 있는지 확인한다. 필수 체크 `api-compat`에서 돈다 |
| `.github/oasdiff-levels.txt` (신규), `.github/workflows/api-compat.yml` | `response-property-enum-value-removed    err` 한 줄과, 검사 명령의 `--severity-levels` |
| `docs/CI-CHECK-GATE.md` §4.1, `docs/BE-ARCHITECTURE.md` §4·§10, `.claude/CLAUDE.md` | "오류 응답은 스펙에 없다"를 고친다. 새 코드를 더할 때 라벨을 붙이는 순서와 확인할 것을 적는다 |

애노테이션만으로 `anyOf`에 `ErrorCode` 이름이 실리지 않으면, 기존 `NullableAwareOpenApiCustomizer`처럼 `OpenApiCustomizer`로 그 필드만 채운다. 결과 스펙은 같다.

### PR 2. 사용자 앱 (`link-sphere_FE_NEW`)

| 위치 | 변경 내용 |
| --- | --- |
| `src/shared/api/generated/openapi.json`·`openapi.gen.ts` | `pnpm codegen:fetch && pnpm codegen` |
| `src/shared/config/error-code.ts` | 아래 `satisfies`를 붙인다. 값과 주석은 그대로다 |
| `e2e/mocks/auth.mock.ts`(2곳), `e2e/pending-display-guest.spec.ts`, `e2e/signup-unsaved-changes.spec.ts` | 없는 코드를 실제 코드 상수로 바꾼다. 로그인 실패는 `INVALID_CREDENTIALS`, 서버 오류는 `INTERNAL_SERVER_ERROR`다. 기대값은 바꾸지 않는다 |
| `docs/OPENAPI-CODEGEN.md` §5-2·§5-3·§11 | "오류 코드는 스펙과 연결되지 않았다"를 고친다 |
| `.claude/commands/add-entity-api.md`·`new-domain.md` | 코드를 더할 때 BE 스펙에 먼저 있어야 한다고 적는다 |

```ts
type ServerErrorCode = components['schemas']['ErrorCode'];

// 이름과 값이 같고, BE 목록에 있는 것만 적을 수 있다. EDGE_BLOCKED는 앱이 붙이는 이름이다
export const SERVER_ERROR_CODE = { … } as const satisfies {
  [K in ServerErrorCode | 'EDGE_BLOCKED']?: K;
};
```

### PR 3. 관리자 사이트 (`link-sphere-admin`)

| 위치 | 변경 내용 |
| --- | --- |
| `src/api/openapi.json`·`openapi.gen.ts` | `pnpm codegen:fetch && pnpm codegen` |
| `src/api/errors.ts` | `code?: string`을 `code?: ErrorCode`로 바꾸고, "오류 본문은 서버 스펙에 없어" 주석을 고친다. 목록 밖 코드(405 등)도 올 수 있다고 적는다 |
| 코드를 넘겨받는 함수 | 타입 오류가 나는 곳만 맞춘다 |

세 PR 모두 이 계획의 사본을 `docs/plans/2027-01-02-error-code-to-clients.md`로 싣고, 사용자 앱은 `pnpm docs:index`로 문서 색인을 다시 만든다.

## 영향 범위

- **사용자·관리자 화면**: 바뀌는 것이 없다. DB와 infra도 고치지 않는다.
- **API 응답**: 그대로다. 스펙 JSON과 공개 API 문서에만 오류 응답이 더해진다.
- **배포 순서**: BE가 먼저다. BE만 배포된 상태에서도 두 화면은 지금처럼 돈다. 그 사이 매일 아침 도는 스펙 비교가 이슈를 열 수 있고, PR 2가 병합되면 다음 실행에서 저절로 닫힌다.
- **앞으로 달라지는 일**: 새 오류 코드를 더하거나 지우는 BE PR에는 `breaking-api` 라벨이 필요하다.

## 검증 방법

**완료 조건**: 두 화면에서 BE에 없는 코드를 쓰면 `pnpm type-check`가 실패하고, BE에서 코드를 지우면 `api-compat`의 검사가 실패한다. API 응답과 화면 동작은 그대로다.

1. **BE 스펙**
   - `./gradlew openApiSpec`으로 만든 스펙과 운영 스펙을 비교한다. 더해진 것이 `ErrorCode`·`ErrorResponse`와 `default` 응답뿐이고 200·201은 그대로인지 본다.
   - 새 확인은 애노테이션을 빼서 실패하는 것을 한 번 본다.
2. **BE 호환성 검사**: 스펙 사본을 고쳐 CI와 같은 oasdiff 명령을 돌린다.
   - 이번 변경 자체: 통과해야 한다.
   - 오류 코드 하나를 뺌, 알림 종류 하나를 뺌: 실패해야 한다. 설정을 넣기 전에는 통과하는 것도 함께 남긴다.
   - 오류 코드 하나를 더함: 실패해야 한다(라벨이 필요한 경우).
3. **화면 두 곳**: 없는 코드로 잠깐 고쳐 `pnpm type-check`의 실패 출력을 남기고 되돌린다. 사용자 앱은 이름과 값이 다른 경우도 본다.
4. **로컬 명령**
   - BE: `./gradlew ktlintCheck test integrationTest`
   - 사용자 앱: `pnpm type-check`, `pnpm test:related`, `pnpm lint`, `pnpm check:deps`, `pnpm check:docs`, 바꾼 모킹을 쓰는 e2e 스펙
   - 관리자 사이트: `pnpm check`, `pnpm test`, `pnpm build`, `pnpm test:e2e`
5. **PR마다**: `plan-verifier` 대조 → CI 통과 → 병합 승인 → 배포 성공 확인.
6. **배포 뒤**
   - BE: 운영 스펙에 `ErrorCode`가 있는지, 없는 글 조회가 지금처럼 404 `POST_NOT_FOUND`인지 본다.
   - 사용자 앱: 스펙 비교 워크플로를 한 번 실행해 차이가 없는지 본다.

## 남은 것

- **단위 테스트의 가짜 코드**: 사용자 앱 단위 테스트는 `'SERVER_ERROR'`, `'X'` 같은 글자를 쓴다. 코드와 상관없는 동작을 보는 테스트라 바꾸지 않는다.
- **화면이 안내하지 않는 코드**: BE가 새 코드를 더해도 화면에 안내가 없다는 것은 알려 주지 않는다. 지금처럼 기본 오류 안내가 나온다.
