# 서버 오류에 오류 번호 붙이기, BE 배포가 끝날 때 되돌리기 명령 출력하기

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #937 · 2027-01-02 대조 · 이탈 0 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 이 블록은 FE PR(오류 번호)만 대조한 결과다. 되돌리기 명령은 BE 저장소 PR #380에서 했다
- 화면을 본 뒤 확정: 번호를 붙일 범위는 계획 그대로, "새로운 기능" 화면에는 올리지 않음
- 계획에 없던 변경(승인됨): 번호가 붙은 토스트만 4초 대신 8초 띄움. 신고 실패 토스트도 같고, 공개 설정 변경의 실패 토스트는 원래대로 닫을 때까지 남는다
- 계획에 없던 변경(보강): 글 폼을 떠난 뒤의 실패 시험에 요청 번호 헤더를 더해, 번호가 와도 문구가 그대로인지 봄
- 계획에 없던 변경(보강): 문서 동기화 — `docs/FE-ARCHITECTURE.md` §13에 KISA 개발보안 가이드의 원문 인용과 판단을 더함. 요청 번호를 막는 내용은 없었다

<!-- plan-result:end -->

> Summary: ① 서버 오류 안내 뒤에 `오류 번호: 163ba7af`를 붙여 그 번호로 운영 로그를 바로 찾게 한다(FE PR). ② BE 배포 결과 화면에 직전 버전과 되돌리기 명령을 낸다(BE PR). 두 PR은 서로 기다리지 않는다.

## Context

배포 직후 500 오류를 다룬 영상의 점검표를 우리 앱과 비교했더니 9개 중 7개는 이미 있었다. 남은 둘이 이 계획이다.

- **오류와 로그가 이어지지 않는다.** 화면에는 "서버 오류가 발생했어요."만 남아, 로그를 시각으로 어림잡아 찾아야 한다.
- **되돌릴 때 직전 버전을 따로 찾아야 한다.** 배포는 `prod` 별칭을 새 버전으로 옮기지만 직전 버전을 남기지 않는다.

```mermaid
flowchart LR
  subgraph A[① 오류 번호]
    R[서버 500 응답] -->|x-amzn-requestid 헤더| C[client.ts]
    C --> E[ApiError.requestId]
    E --> T[토스트·폼 안내<br/>앞 8자리]
    E --> K[콘솔<br/>전체 번호]
    T -->|번호로 검색| L[CloudWatch 로그<br/>awsRequestId]
  end
  subgraph B[② 되돌리기 명령]
    P[별칭이 가리키는<br/>직전 버전 읽기] --> U[prod 승격]
    U --> S[배포 결과 화면에<br/>직전 버전·확인할 것·명령]
    S -->|사용자가 CloudShell에서| Z[되돌리기]
  end
```

### 사전 조사

| 확인한 것 | 결과 | 확인 수준 |
| --- | --- | --- |
| 헤더 번호가 로그 번호와 같은가 | 운영 `GET /api/post?size=1`의 `x-amzn-requestid`로 로그를 찾으니 같은 요청이 나옴 | 직접 확인(200 응답) |
| 500 응답에도 그 헤더가 오는가 | 못 봄. AWS 문서에도 설명이 없음 | 미확인 → 없으면 지금 문구 그대로 |
| 배포 역할이 별칭을 읽을 수 있는가 | infra `lib/baseline-stack.ts`에 `lambda:GetAlias` 있음 | 코드로 확인 |
| 배포가 직전 버전을 남기는가 | BE `deploy.yml` "Promote prod alias"는 새 버전만 출력 | 코드로 확인 |

업계 자료는 조사 에이전트가 읽은 보고에 기댄 것이다.

- **오류 번호**: [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html)는 예상 못 한 서버 오류에 참조 번호를 보여 주고 같은 번호를 로그에 남기는 예를 든다. [TYPO3](https://docs.typo3.org/typo3cms/extensions/core/Changelog/13.1/Feature-103441-RequestIdAsPublicVisibleErrorReferenceInErrorHandlersOutput.html)와 [Telia](https://engineering.telia.no/blog/troubleshooting-friendly-responses)도 화면에 보여 준다. [Stripe](https://docs.stripe.com/api/request_ids)는 헤더와 대시보드에만 둔다.
- **되돌리기**: [Google CRE](https://cloud.google.com/blog/products/gcp/reliable-releases-and-rollbacks-cre-life-lessons/)는 의심되면 먼저 되돌리고 조사하며, 되돌리기가 쉽고 위험이 낮아야 한다고 쓴다.
- **국내 기준**: KISA 개발보안 가이드의 "오류 메시지 정보노출"은 원문을 얻지 못했다. 이 번호는 요청마다 새로 생기는 무작위 값이라 개인정보나 시스템 구조를 담지 않는다.

## 대화와 달라진 점

없음

## 판단이 필요했던 항목

### 사용자가 정한 것 (질문 카드, 2027-01-02)

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 번호를 어디에 보이나 | 화면에 앞 8자리, 콘솔에 전체 | 콘솔에만 두는 안은 폰에서 번호를 볼 수 없다 |
| 어느 안내에 붙이나 | 일단 공용 오류 토스트와 글·댓글 폼의 버튼 위 안내 상자. **실제 화면을 본 뒤 병합 전에 확정** | 사용자 답: "실제적용해보고 말이야.. 일단은 추천대로" |
| 되돌리기를 어떻게 돕나 | 명령 출력. 실행은 사용자가 CloudShell에서 함 | 실행 버튼(워크플로)은 만들지 않음 |

### Claude가 정한 것

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 번호를 붙일 조건 | 5xx이고, 504가 아니고, 헤더가 있을 때만 | 504·연결 끊김은 처리됐는지 모르는 경우라 전용 문구가 있다. 429·403·404는 이유가 이미 분명하다 |
| `ErrorUtil.withErrorReference(message, error)` 신규 | 조건이 맞으면 문구 뒤에 번호를 붙이고, 아니면 그대로 돌려줌 | `error.util.ts`의 `resolveFailureMessage`는 두 문구 중 하나를 고르기만 한다. 여기에 넣으면 가입·북마크 등 범위 밖 토스트까지 번호가 붙는다 |
| `ApiError.requestId` 신규 필드 | `retryAfterSeconds`와 같은 방식으로 `client.ts`가 채움 | 선례가 하나라 그대로 따른다 |
| 댓글 폼에서 붙이는 자리 | `CommentUtil`이 아니라 훅에서 안내 상자에 넣을 때 | `toLeftFormFailureDescription`이 문구를 `===`로 비교한다. 먼저 붙이면 화면을 떠난 뒤의 토스트 문구가 바뀐다 |
| 글 폼에서 붙이는 자리 | `PostUtil.resolveSubmitError`의 마지막 `unclassified` 반환 | 떠난 뒤 토스트는 `unclassified`면 다른 문구를 써서 영향이 없다. [다시 등록]으로 돌아온 폼에는 번호가 남는다 |
| 공용 토스트 판정을 빌려 쓰는 곳 | 신고·공개 설정 변경에도 번호가 붙음 | 같은 `resolveErrorToast`를 쓴다. 따로 빼면 같은 오류가 화면마다 달라진다 |
| 되돌리기 요약 만들기 | `scripts/lib/rollback-summary.mjs`와 실행 파일 신규 | BE `scripts/`에 같은 일을 하는 것이 없다. 구조는 `verified-code.mjs`를 본뜬다. YAML 안에 직접 쓰면 문구와 명령을 테스트할 수 없다 |
| 직전 버전을 못 읽었을 때 | 배포는 계속하고 요약에 "읽지 못함"을 적음 | 안내 때문에 배포가 막히면 안 된다 |

### 뒤집힌 전제

| 발견 | 그래서 바뀐 것 |
| --- | --- |
| 조회 실패 토스트는 문구로 id를 만들어 한 장으로 합친다 | 번호를 뺀 원래 문구로 id를 만든다. 안 그러면 같은 안내가 요청 수만큼 쌓인다 |
| 되돌린 뒤 `prod-alias-drift-check.yml`이 "승격하세요" 이슈를 연다 | 요약과 문서에 "그 이슈를 따르지 말 것"을 적는다 |

### 위험 관리

- **토스트는 4초 뒤 사라진다.** 번호를 적기에 짧을 수 있다. 전체 번호는 콘솔에 남고, 화면 확인 때 유지 시간도 함께 여쭙는다.
- **되돌리면 안 되는 배포가 있다.** DB 구조 변경, 숨기기 기능, FE와 맞물린 변경이다. 명령보다 먼저 보이게 적는다.
- **BE 저장소는 공개다.** 요약에는 버전 번호와 이미 문서에 있는 함수 이름만 넣는다.

## 세부 계획

### FE PR — 오류 번호

| 위치 | 변경 내용 |
| --- | --- |
| `src/shared/types/common.type.ts` | `ApiError`에 `requestId?: string` |
| `src/shared/api/client.ts` | 마지막 `ApiError`를 만드는 곳에서 `x-amzn-requestid`를 읽어 채움. 5xx면 전체 번호를 콘솔에 남김. 401 갈래는 그대로 |
| `src/shared/config/texts.ts` | 함수형 키 추가: `오류 번호: ${id}` |
| `src/shared/utils/error.util.ts` | `withErrorReference` 추가 |
| `src/shared/lib/react-query/config/error-toast.ts` | `meta.errorMessage`와 `ApiError`의 `serverError` 갈래에 적용. 합치기용 원래 문구도 판정 결과에 담음 |
| `src/shared/lib/react-query/config/queryClient.ts` | `withQueryErrorToastId`가 원래 문구로 id를 만듦 |
| `src/entities/post/utils/post.util.ts` | 마지막 `unclassified` 반환의 문구에 적용 |
| `src/features/comment/create/hooks/useCreateComment.ts`, `src/features/comment/update/hooks/useUpdateComment.ts` | 안내 상자에 넣을 때만 적용. 떠난 뒤 토스트는 그대로 |
| 위 파일의 테스트 | 아래 검증 방법의 사례 |
| `docs/FE-ARCHITECTURE.md` §13, `.claude/CLAUDE.md` 토스트 결정표, `CHANGELOG.md` | 번호가 붙는 조건과 자리 |
| `docs/plans/` | 이 계획 사본, `pnpm docs:index` 재생성 |

`packages/ui`는 고치지 않는다. 번호를 한 문장으로 이어 붙이면 `SentenceText`가 줄을 나눈다.

### BE PR — 되돌리기 명령

| 위치 | 변경 내용 |
| --- | --- |
| `.github/workflows/deploy.yml` 14단계 | 승격 직전에 `get-alias`로 직전 버전을 읽음. 승격 뒤 요약 스텝 추가(`continue-on-error: true`) |
| `scripts/lib/rollback-summary.mjs`, `scripts/rollback-summary.mjs` (신규) | 직전·새 버전을 받아 요약 글을 만들고 `$GITHUB_STEP_SUMMARY`에 씀 |
| `scripts/lib/rollback-summary.test.mjs` (신규), `.github/workflows/ci.yml` | 테스트와 CI 실행 줄 |
| `docs/LAMBDA-CONFIG-ROLLBACK.md` | 배포 요약에서 직전 버전 보는 법. 낡은 "현재 prod는 v122" 정정 |
| `docs/DEPLOY.md` | 배포 단계 표, "운영 로그 읽기"에 앞 8자리로 찾는 쿼리 |
| `CHANGELOG.md`, `docs/plans/` | 항목과 이 계획 사본 |

요약에 담을 순서:

1. 새 버전과 직전 버전. 둘이 같거나 직전 버전을 못 읽었으면 명령 대신 그 사실
2. 먼저 볼 것: DB 구조 변경, 숨긴 글·댓글, FE를 먼저 되돌려야 하는 변경
3. CloudShell에 붙여 넣을 명령: 확인용 요청 파일 만들기 → 직전 버전을 5번 호출 → 모두 200이면 `update-alias` → `get-alias`로 확인
4. 첫 호출이 `SnapStartNotReadyException`이면 버전이 `Active`가 된 뒤 다시 호출
5. 되돌린 뒤: "승격하세요" 이슈를 따르지 말 것. 다음 main 배포가 새 버전을 다시 올리므로 고친 코드를 먼저 병합할 것

### 진행 순서

1. 레포마다 워크트리를 만들고 실패하는 테스트부터 쓴다.
2. FE를 구현하고 폰·데스크톱 화면을 캡처해 보여 드린다.
3. **멈추고 여쭙는다**: 번호를 붙일 범위, 토스트 유지 시간, "새로운 기능" 화면에 올릴지(추천: 올리지 않음).
4. 답을 반영하고 `plan-verifier`로 대조한 뒤 PR을 연다. BE PR은 3번을 기다리지 않는다.
5. CI 통과 뒤 PR마다 병합 승인을 받고 배포를 확인한다.

## 영향 범위

- **FE**: API 오류를 지나는 모든 화면의 공용 토스트. 헤더가 없거나 5xx가 아니면 문구가 지금과 같다.
- **바뀌지 않는 것**: 가입·로그인·비밀번호·북마크 폴더처럼 직접 띄우는 토스트, `/500` 화면, 떠난 뒤의 실패 토스트.
- **BE**: 배포 워크플로와 문서만. 앱 코드, API 계약, DB, infra는 그대로다.
- **배포 순서**: 상관없다. 헤더는 이미 오고 있다.

## 검증 방법

**완료 조건**: 헤더가 있는 500에서 토스트와 글·댓글 폼에 앞 8자리가 보인다. BE 배포 결과 화면에 실제 직전 버전과 명령이 나온다. 기존 테스트의 기대값은 바꾸지 않는다.

| 무엇을 | 어떻게 |
| --- | --- |
| 번호가 붙는 경우 | 500 + 헤더 → 문구 뒤 앞 8자리. 고치기 전 실패 출력을 남김 |
| 붙지 않는 경우 | 헤더 없는 500, 504, 429, 403, 404 → 지금 문구 그대로 |
| 토스트 합치기 | 번호가 다른 같은 조회 실패 2건 → 토스트 1장 |
| 떠난 뒤 토스트 | 글·댓글 모두 제목과 설명이 지금과 같음 |
| FE 검사 | `pnpm type-check` → `pnpm test:related` → `pnpm lint` → `pnpm check:docs` → `e2e/post-create`, `e2e/comment-failure-attachment`, `e2e/list-fetch-failure` |
| 실제 화면 | 모킹한 500에 헤더를 실어 폰·데스크톱에서 토스트와 글·댓글 폼 캡처 |
| BE 요약 | `node --test scripts/lib/rollback-summary.test.mjs`: 정상, 직전 버전 없음, 두 버전이 같음 |
| 로그 쿼리 | 운영 요청 1건의 앞 8자리로 로그를 찾아 확인한 뒤 문서에 적음 |
| 배포 뒤 | BE 배포 결과 화면의 직전 버전이 바로 앞 배포의 버전과 같은지 확인. 되돌리기는 실행하지 않음 |

## 남은 것

- **운영 500에서 헤더가 오는지**: 일부러 오류를 낼 수 없어 첫 실제 500에서 확인된다. 오지 않으면 번호만 빠진다.
- **되돌리기 명령의 실제 실행**: 운영 별칭을 옮기는 일이라 시험하지 않는다. 명령 형태는 지금 배포가 쓰는 것과 같다.
- **KISA 원문**: 얻지 못했다. 구현 때 다시 찾아보고, 번호 표시와 어긋나는 내용이 있으면 멈추고 알린다.
