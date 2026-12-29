# 북마크 검색·폴더 수·글당 댓글 수에 상한 두기

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #906 · 2026-12-29 대조 · 이탈 0 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 대조 범위: Phase 2(FE PR)만 대조함. Phase 1은 BE [#366](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/366)에서 대조하고 배포함(이탈 0 · 미구현 1). Phase 3(병합·배포·정리)은 이 PR 뒤에 함
- 미구현 → 보완함: 배포된 스펙 다시 받기. 대조할 때는 신고·이의 제기 API가 함께 들어와 알림 타입이 깨졌고, 그 처리를 한 #905가 병합된 뒤 받음. 설명 글 다섯 곳만 바뀜
- 계획에 없던 변경 없음

<!-- plan-result:end -->

> 한 사람이 끝없이 쓸 수 있던 세 곳에 상한을 둔다. 평소 쓰는 양에는 닿지 않는다. OWASP 점검 후속(심각도 "하")의 두 번째 항목이다.

## Context

글 등록, 댓글 쓰기 속도, 피드 검색에는 이미 한도가 있는데 아래 세 곳에는 없다. 막지 않으면 외부 AI 호출, DB 용량, 한 번에 보내는 응답 크기가 한 사람 때문에 커질 수 있다.

| 곳 | 지금 | 바꾼 뒤 | 운영 최댓값(2026-12-29, 읽기 전용 집계) |
| --- | --- | --- | --- |
| 북마크함 검색의 의미 검색 | 한도 없음 | 회원당 10분 60회. 넘으면 키워드로만 찾음 | 재지 않음 |
| 폴더 수 | 상한 없음 | 회원당 200개 | 27개 |
| 글당 댓글 | 상한 없음 | 500개, 본문 합계 500KB | 45개, 약 10KB |

```mermaid
flowchart TD
  S["북마크함 검색"] --> Q{"10분에 60회 안?"}
  Q -->|예| E["의미 검색 + 키워드"]
  Q -->|아니요| K["키워드만 (오류 없음)"]
  F["폴더 만들기"] --> D{"같은 이름?"}
  D -->|예| F1["409 DUPLICATE_FOLDER_NAME (지금과 같음)"]
  D -->|아니요| N{"200개 미만?"}
  N -->|예| F2["만듦"]
  N -->|아니요| F3["409 BOOKMARK_FOLDER_LIMIT_EXCEEDED"]
  C["댓글·답글 등록, 더 길어지는 수정"] --> T{"글의 상한 안?"}
  T -->|예| C1["저장"]
  T -->|아니요| C2["409 COMMENT_LIMIT_EXCEEDED"]
```

### 확인한 사실

| 사실 | 확인 방법 |
| --- | --- |
| 북마크 검색은 한도 함수를 넘기지 않아 언제나 임베딩을 부른다. 다음 쪽을 받을 때도 부른다 | BE `BookmarkFolderService.kt:229`, `PostSearchFlow.kt` |
| 폴더를 만드는 곳은 `createBookmarkFolder` 하나다 | `TableBookmarkFolder(` 검색 |
| 댓글 행을 만드는 곳은 `createComment`와 `createReply` 둘이고, 본문을 늘리는 곳은 `updateComment`다 | `TableComment(`, `commentRepository.save` 검색 |
| 댓글 목록은 한 글의 것을 한 번에 모두 보낸다. 응답은 `BUFFERED`라 6MB를 넘을 수 없다 | BE `CommentService.getComments`, infra `baseline-stack.ts:193`, AWS 문서(검색 결과로 봄) |
| 화면은 모르는 409 코드를 일반 실패 문구로 보여 준다 | FE `CommentUtil.resolveSubmitError`, `BookmarkFolderUtil.resolveNameSaveErrorMessage` |

### 기준

- 국내: KISA 「주요정보통신기반시설 기술적 취약점 분석·평가 방법 상세가이드」(2026)에서 낱말로 찾았으나 이런 상한을 정한 항목은 찾지 못했다.
- 해외: [OWASP API4:2023](https://api-security.owasp.org/editions/2023/en/0xa4-unrestricted-resource-consumption/)은 한 사용자가 한 작업을 얼마나 많이, 자주 할 수 있는지와 외부 서비스 비용에 한도를 두라고 한다.
- 선례: [GitLab](https://docs.gitlab.com/administration/instance_limits/)과 [Jira](https://support.atlassian.com/jira/kb/workaround-for-per-issue-comment-limits/)는 이슈 하나에 댓글 5,000개까지이고 넘으면 새 댓글이 실패한다. 우리는 한 번에 다 보내므로 더 작게 둔다. 폴더 200개는 선례가 아니라 우리 판단이다([Raindrop](https://help.raindrop.io/premium-features)은 제한이 없다).

## 대화와 달라진 점

- 본문 합계: 대화에서는 1MB라고 했는데 500KB로 낮췄다. 보낼 때 글자가 늘어나는 것을 계산에 넣지 않았기 때문이다. 답(질문 12-29 "달라진 점"): 둘 다 이대로.
- 댓글 수정: 대화에 없었는데, 합계가 찬 글에서 댓글을 더 길게 고치는 것도 막는다. 등록만 막으면 짧게 달고 길게 고쳐 피할 수 있다. 답(질문 12-29 "달라진 점"): 둘 다 이대로.

## 판단이 필요했던 항목

### 사용자가 정한 것 (질문 카드 2026-12-29)

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 북마크 검색 | 회원당 10분 60회, 피드와 따로 | IP로 합쳐 세면 같은 와이파이의 사람들이 한 몫을 나눠 쓴다. "로그인 전용이라 걸지 않았다"(BE `docs/TRAFFIC-MANAGEMENT.md` 11장)를 뒤집는다 |
| 폴더 수 | 200개 | 100개는 잘게 나누는 사람이 닿을 수 있고, 500개는 한 번에 그리는 목록이 너무 길어진다 |
| 글당 댓글 | 500개와 본문 합계 500KB, 더 길게 고치는 수정도 검사 | 나눠 받기는 알림에서 댓글로 가기, 새 댓글 보기, 화면 안 찾기까지 바뀌어 별도 계획감이다 |

### Claude가 정한 것

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 오류 | 409, 새 코드 `BOOKMARK_FOLDER_LIMIT_EXCEEDED`, `COMMENT_LIMIT_EXCEEDED` | 있는 `BOOKMARK_LIMIT_EXCEEDED`(BE `GlobalExceptionHandler.kt:192`)와 같은 상황이라 상태 코드를 맞춘다. 그 코드를 함께 쓰면 "북마크 10,000개" 문구가 잘못 뜬다 |
| 폴더 검사 순서 | 같은 이름 확인이 먼저 | 200번째 폴더를 만들고 응답이 끊겨 다시 보낸 요청은 지금처럼 `DUPLICATE_FOLDER_NAME`이어야 화면이 만든 폴더를 찾아낸다(FE `bookmark-folder.queries.ts`) |
| 댓글 검사 순서 | 멱등 키 확인 뒤, 저장 직전 | 이미 등록된 댓글의 재전송은 상한과 상관없이 그 댓글을 돌려줘야 한다 |
| 세는 댓글 | 답글 포함. 지운 댓글과 숨긴 댓글은 뺀다 | 운영자가 도배 댓글을 숨기면 자리가 다시 난다 |
| 동시 요청 | 잠그지 않는다 | 몇 개 넘을 수 있지만 여유가 크다. `BookmarkLimits`와 같은 판단이다 |
| 한도를 거는 자리 | 검색은 컨트롤러, 폴더와 댓글은 서비스 | 피드 검색(`PostController.kt:104-111`)과 `CommentService`의 있는 방식을 따른다 |
| 새 함수 `requireWithinPostLimit`(가칭, `CommentService` 안) | 등록·답글·수정이 함께 쓴다 | `requireWithinRateLimit`은 회원의 횟수를 세는 것이라 뜻이 다르다. 글의 합계를 세는 함수는 `commentRepository`의 count 함수들에서 찾지 못했다(`countByPostId`는 지운 것과 숨긴 것도 센다) |

### 위험 관리

| 위험 | 막는 방법 |
| --- | --- |
| 이미 상한을 넘은 회원이나 글이 갑자기 막힌다 | 운영 최댓값이 폴더 27개, 댓글 45개라 없다. 넘은 상태여도 읽기, 지우기, 이름 바꾸기, 짧게 고치기는 된다 |
| 한 사람이 도배해 글의 자리를 다 채운다 | 시간당 60개 한도 때문에 8시간 넘게 걸린다. 목록은 계속 열리고, 숨기면 자리가 난다. 완전히 막지는 않는다 |
| 링크 카드까지 모두 최대로 채우면 응답이 여전히 클 수 있다 | 구현 때 실제 크기를 재서 보고한다. 500개와 500KB로 평범하게 채운 목록도 6MB를 넘으면 멈추고 묻는다 |

## 세부 계획

BE와 FE는 서로 기다리지 않는다. 새 BE에 옛 화면이 붙으면 일반 실패 문구가 뜰 뿐이다. BE를 먼저 내보내고, FE는 배포된 스펙을 받아 같은 날 내보낸다. DB 구조는 바뀌지 않는다.

### Phase 1. BE PR

실패하는 테스트를 먼저 쓰고 고치기 전의 실패 출력을 남긴다.

| 위치 | 변경 내용 |
| --- | --- |
| `domain/interaction/BookmarkFolderController.kt` | 회원당 10분 60회 상수, 키 `search-embed:member:<회원 id>`, `tryConsume`을 서비스로 넘김. 폴더 생성과 검색의 API 설명 갱신 |
| `domain/interaction/BookmarkFolderService.kt` | `getBookmarkedPostsByCursor`가 `tryConsumeEmbedding`(기본값 `{ true }`)을 받아 `PostSearchFlow`에 넘김. `createBookmarkFolder`에 개수 검사 |
| `domain/interaction/BookmarkFolderLimits.kt`, `BookmarkFolderRepository.kt` | `MAX_FOLDERS_PER_MEMBER = 200`, `countByUserId` |
| `domain/comment/CommentLimits.kt`, `CommentRepository.kt` | `MAX_COMMENTS_PER_POST = 500`, `MAX_TOTAL_CONTENT_BYTES_PER_POST = 500_000`, 글 하나의 개수와 본문 바이트 합계를 한 번에 읽는 쿼리 |
| `domain/comment/CommentService.kt` | 등록과 답글은 개수와 합계, 수정은 길어질 때만 합계를 검사 |
| `domain/post/PostSearchFlow.kt` | "한도를 쓰는 쪽(피드)만"이라는 주석 고침 |
| `global/exception/` | 예외 두 개(신규)와 `GlobalExceptionHandler.kt` 처리 |
| `domain/comment/CommentController.kt` | API 설명에 새 실패 코드 |
| 테스트 | 아래 "검증 방법" 1. `BookmarkFolderControllerTest`의 가짜 호출은 인자가 늘어난 만큼만 고침(기대 결과는 그대로) |
| `docs/TRAFFIC-MANAGEMENT.md`(6절, 7-1, 11장), `docs/BE-ARCHITECTURE.md`(§3, §4 코드 표, §7-12), `docs/VERSION-COMPATIBILITY.md` | 새 한도와 코드, 11장의 "걸지 않았다" 항목 정리 |
| `CHANGELOG.md`, `docs/plans/2026-12-29-usage-limits.md`(신규) | 변경 이력, 이 계획의 사본 |

### Phase 2. FE PR

| 위치 | 변경 내용 |
| --- | --- |
| `src/shared/config/error-code.ts` | 새 코드 두 개 |
| `src/shared/config/texts.ts` | 아래 문구 세 개 |
| `src/entities/bookmark/folder/utils/bookmark-folder.util.ts` | `resolveNameSaveErrorMessage`가 폴더 상한 코드를 문구로 바꿈. 폴더를 만드는 화면은 모두 이 함수를 쓴다 |
| `src/entities/comment/utils/comment.util.ts` | `resolveSubmitError`가 등록·답글과 수정의 문구를 나눠 돌려줌 |
| `src/shared/api/generated/` | BE 배포 뒤 `pnpm codegen:fetch && pnpm codegen` |
| 위 유틸의 테스트 | 새 코드마다 문구 확인 |
| `docs/BOOKMARK.md`, `docs/COMMENT.md`, `docs/VERSION-COMPATIBILITY.md`, `docs/PLANS-INDEX.md`(`pnpm docs:index`), `CHANGELOG.md`, `docs/plans/2026-12-29-usage-limits.md`(신규) | 상한과 바꿀 때 함께 고칠 자리, 이력, 계획 사본 |

| 언제 | 문구 | 보이는 곳 |
| --- | --- | --- |
| 폴더 201번째 | 폴더는 200개까지 만들 수 있어요. 안 쓰는 폴더를 지운 뒤 다시 시도해 주세요. | 지금 폴더 생성 실패와 같은 자리 |
| 댓글·답글 등록 | 이 글에는 댓글을 더 달 수 없어요. | 등록 버튼 위 오류 상자. 쓴 내용은 남는다 |
| 더 길게 수정 | 이 글의 댓글이 가득 차서 더 길게 고칠 수 없어요. | 수정 칸의 오류 상자 |

### Phase 3. 마무리

PR마다 `plan-verifier`로 대조하고, CI 통과 뒤 병합 승인을 따로 받는다. 배포를 확인하면 워크트리를 정리하고 점검 메모를 갱신한다.

## 영향 범위

- **회원**: 상한에 닿지 않으면 달라지는 것이 없다. 북마크 검색을 10분에 60번 넘게 하면 그 창이 끝날 때까지 단어가 맞는 글만 나온다. 목록을 내려 다음 쪽을 받는 것도 한 번으로 센다.
- **API**: 폴더 생성, 댓글·답글 등록, 댓글 수정에 새 409가 생긴다. 응답 모양은 그대로다.
- **쿼리**: 폴더 생성과 댓글 쓰기에 집계가 하나씩, 북마크 의미 검색에 한도 기록이 하나 는다.
- **바꾸지 않는 것**: 피드 검색 한도, 댓글 속도 한도, 북마크 10,000개 상한, CloudFront WAF 규칙, infra, 관리자 사이트.

## 검증 방법

1. **BE 테스트**(고치기 전 실패 확인, 구현을 깨서 다시 실패하는지 확인)
   - 폴더: 199개에서 만들면 성공, 200개에서 409. 200개일 때 같은 이름은 `DUPLICATE_FOLDER_NAME`. 하나 지우면 다시 만들어진다. 남의 폴더는 세지 않는다.
   - 댓글: 개수와 합계 각각의 경계, 답글 포함, 지운 댓글과 숨긴 댓글 제외, 다른 글과 무관, 찬 글에서 같은 키의 재전송은 기존 댓글을 돌려줌, 짧게 고치기 성공과 길게 고치기 409.
   - 검색: 회원당 60회 뒤에는 임베딩을 부르지 않고 결과가 온다. 다른 회원과 피드의 몫은 줄지 않는다.
2. **응답 크기 측정**: 테스트 DB에서 500개와 500KB를 채운 목록을 만들어 `FunctionUrlResponse`까지 거친 크기를 잰다. 평범한 한글과 늘어나는 글자 두 경우를 결과 블록에 적는다.
3. **BE 전체**: `./gradlew ktlintFormat check integrationTest shadowJar`, `GATE=1 ./scripts/serving-path-experiment/run.sh`.
4. **FE**: `pnpm type-check`, `pnpm test:related`, `pnpm lint`, `pnpm check:docs`. 서버 응답을 흉내 낸 브라우저로 문구 세 개를 띄워 화면을 보여 준다.
5. **배포 뒤**: 두 배포의 성공, health `UP`, 배포 전후 ERROR 로그를 비교한다. 운영에서 상한까지 채워 보지는 않는다(운영 데이터를 쓰게 된다).

### 완료 조건

위 1~5를 모두 확인한다. 운영에서 폴더 만들기, 댓글 쓰기, 북마크 검색이 평소처럼 되는지는 사용자에게 한 번 써 보기를 부탁한다.

## 남은 것

- 댓글이 실제로 수백 개로 늘면 상한을 올리지 말고 나눠 받기를 따로 계획한다.
- 좋아요와 북마크의 회원별 속도 한도는 지금처럼 보류한다(`docs/TRAFFIC-MANAGEMENT.md` 11장).
