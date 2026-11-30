# 댓글 링크 카드: 등록 뒤 썸네일이 스스로 채워지게 한다

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(.claude/CLAUDE.md "계획과 PR 본문"). 아래는 승인된 계획 원문 -->

## 구현 결과

> #712 · 2026-11-30 대조 · 이탈 1 · 미구현 0 — Phase 3(FE PR). 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- Phase 1·2의 결과는 BE 저장소의 같은 계획 스냅샷에 있다(BE #233·#234). Phase 4(운영 확인)는 배포 뒤에 하고 이 블록에 덧붙인다
- 시안 게이트 답(2026-11-30 사용자 결정): 안 2(자리 미리 잡기). 카드가 채워질 때 설명 줄만큼 아래 댓글이 내려가는 것은 그대로 두기로 했다
- 이탈(사용자 요청): 다시 받기 실패의 토스트를 기존 전역 규칙 그대로 두기로 했으나, 크롤링 중인 카드가 목록에 있는 동안의 댓글 목록 조회 실패는 토스트 없이 끝나게 했다. 아무것도 누르지 않고 글을 보던 사람에게도 오류가 뜬다는 지적을 받아 모두에게 조용한 쪽으로 정했다. 그동안에는 창 복귀·수정 뒤 다시 받기의 실패와 요청 한도 초과(429)·보안 차단 안내도 뜨지 않는다
- 계획에 없던 변경: 댓글 한 개 부품(CommentItem)을 memo로 감쌌다. 댓글 45개·CPU 4배 감속에서 다시 받기 한 번의 커밋이 50ms를 넘어 보완안으로 보고했고 사용자가 넣기로 했다
- 계획에 없던 변경: SERVICE-GLOSSARY.md의 댓글 뒷일 시작 조건을 BE #234에 맞췄다. CHANGELOG Notes에 BE 의존·배포 순서 줄, COMMENT.md 용어 사전·관련 문서 항목, 계획 사례 밖 테스트 2개(답글의 카드, 실패 뒤 재개)를 더했다
- 대조에서 짚여 고친 문서: 크롤링 중에는 429·보안 차단 안내도 뜨지 않는다는 점(COMMENT.md §5), 운영에서 댓글 목록 조회 응답 시간도 재겠다는 약속(§9)
- 뒤 계획으로 넘긴 것: 서버가 크롤링 실패를 종류별로 남기는 일. 화면에는 싣지 않고 서버에서만 나눠 관리하기로 했다(2026-11-30 사용자 결정)
- 문서 동기화: motion-ux skill과 COMMENT.md의 줄 번호 참조, 계획 색인

<!-- plan-result:end -->

> 댓글에 외부 링크를 넣어 등록하면 썸네일이 새로고침해야 보이던 것을, 서버가 "크롤링 중" 표시를 응답에 싣고 화면이 그 표시가 있는 동안만 2초 간격으로 댓글 목록을 다시 받아 스스로 채워지게 한다. 함께, 링크가 그대로인 수정에서 썸네일이 사라지지 않게 하고, 썸네일을 저장하는 뒷일이 그 사이의 수정·삭제를 덮어쓰지 않게 한다. BE PR 2개, FE PR 1개, 운영 확인 1회다.

## Context

### 계기

2026-11-29 사용자 보고: 댓글에 링크를 넣어 등록하면 썸네일이 안 보이고, 새로고침하면 보인다. 현재 흐름을 조사하고 등록 뒤 썸네일을 받는 장치가 있는지 확인해 달라는 요청이었다. 조사 결과 그런 장치는 없었다.

### 용어

- **크롤링**: 서버가 링크 주소의 페이지를 읽어 제목·설명·썸네일 주소를 뽑는 일.
- **뒷일(잡)**: 요청에 응답한 뒤 별도 실행에서 처리하는 일. 운영에서는 같은 Lambda 함수를 비동기로 한 번 더 부른다.
- **낙관적 업데이트**: 서버 응답을 기다리지 않고 화면에 먼저 그려 두는 것. 댓글은 등록을 누르면 임시 댓글(id가 `temp-`로 시작)이 먼저 보인다.
- **폴링**: 화면이 일정 간격으로 서버에 다시 묻는 것.
- **톰스톤**: 답글이 달린 댓글을 지울 때 행을 남기고 "삭제된 댓글" 표시만 하는 것.

### 지금 상황

| # | 사실 | 근거 | 확인 수준 |
| --- | --- | --- | --- |
| 1 | 임시 댓글은 `linkMetadata` 없이 만들어진다 | `src/entities/comment/api/comment.queries.ts:53-63` | 직접 읽음 |
| 2 | 등록 응답은 링크 주소만 저장한 상태로 나간다. 외부 링크는 제목 자리에 주소, 썸네일은 비어 있다 | BE `CommentService.kt:225-242`, `:522` | 직접 읽음 |
| 3 | 크롤링은 커밋 뒤 뒷일이 하고 결과를 DB에 저장한다. 화면에 알리는 길은 없다 | BE `CommentPostProcessService.kt:35-39`, `:84-98` | 직접 읽음 |
| 4 | 화면은 등록 응답을 캐시에 넣고 댓글 목록을 일부러 다시 받지 않는다 | `src/entities/comment/api/comment.queries.ts:234-239`, `comment.keys.ts:45-54` | 직접 읽음 |
| 5 | 썸네일 부품은 값이 없으면 아무것도 그리지 않는다 | `packages/ui/src/atoms/link-thumbnail.tsx:45-47` | 직접 읽음 |
| 6 | 목록을 다시 받는 때는 새로고침, 3분 지난 뒤 창 복귀·재진입, 삭제·수정 뒤뿐이다 | `src/shared/lib/react-query/config/queryClient.ts:93-97`, query-core 5.107.1 `queryObserver.js:491-495` | 직접 읽음 |
| 7 | FE에 폴링이 없다. 서버가 밀어 주는 길(SSE)은 Lambda에서 성립하지 않아 걷어 냈다 | `src`에서 `refetchInterval` 0건, BE `docs/AI-ASYNC-PROCESSING.md:101-117`, `docs/POST.md:981-982` | grep, 직접 읽음 |
| 8 | 수정하면 링크가 그대로여도 BE가 저장된 제목·설명·썸네일을 비우고 다시 크롤링한다. 화면은 그 빈 응답을 반영한다 | BE `CommentService.kt:432-437`, `:452`, `src/entities/comment/api/comment.queries.ts:409-419` | 직접 읽음 |
| 9 | 뒷일은 한 트랜잭션 안에서 댓글 행을 읽고, 크롤링하고, 행을 저장한다. 댓글 테이블에는 바뀐 칸만 쓰는 설정이 없다 | BE `CommentPostProcessService.kt:43-61`, `:84-98`, `TableComment.kt:7-9` | 직접 읽음 |
| 10 | 같은 구조(읽은 뒤 다른 커밋이 끼어들면 옛값으로 덮음)를 북마크 폴더에서 재현해 고친 선례가 있다 | BE `TableBookmarkFolder.kt:29-31`, `BookmarkFolderRepositoryIntegrationTest.kt:78-103` | 직접 읽음. 댓글에서는 재현 전 |
| 11 | 운영의 링크 댓글 40건은 모두 크롤링이 끝나 있고, 그중 23건(57.5%)에 썸네일이 있다 | 읽기 전용 계정으로 `comments` 집계(2026-11-29) | 직접 잼 |
| 12 | 우리 글 링크(`/post/<id>`)는 크롤링하지 않아 저장된 제목이 계속 비어 있다. 카드는 응답 때 글에서 읽는다 | BE `CommentPostProcessService.kt:87-91`, `CommentService.kt:515-520` | 직접 읽음 |

보고된 증상은 브라우저로 재현하지 않았다. 운영에 댓글을 써야 해서 계획 단계에서는 하지 않았다.

### 가설

- **A. 등록 직후 썸네일이 없다**: 사실 2·3·4가 겹친 결과다. 응답은 크롤링 전 값이고, 크롤링 결과는 DB에만 들어가고, 화면은 다시 묻지 않는다.
- **B. 수정하면 있던 썸네일이 사라진다**: 사실 8. 수정 직후 목록을 한 번 다시 받지만, 그때 크롤링이 끝나 있을지는 재지 않았다.
- **C. 뒷일이 그 사이의 수정·삭제를 덮어쓴다**: 사실 9·10에서 나온 추측이다. 크롤링하는 몇 초 사이에 커밋된 수정이 뒷일의 저장으로 옛 본문으로 돌아가거나, 톰스톤 삭제가 되살아날 수 있다.

### 재현 절차

- A: Phase 3의 e2e(모킹)와 Phase 4의 운영 확인에서 본다.
- B: Phase 2의 통합 테스트 "링크가 그대로인 수정" 사례를 고치기 전에 돌려 실패를 남긴다.
- C: Phase 1의 통합 테스트를 고치기 전에 돌린다. 실패하면 재현된 것이고, 통과하면 고치지 않고 결과만 보고한다(사용자 결정).

### 근본 원인

A·B는 코드 추적으로 확인했다. C는 Phase 1의 재현 테스트가 실패해야 확정이다.

### 흐름: 지금과 고친 뒤

```mermaid
sequenceDiagram
    participant FE as 브라우저
    participant BE as 서버
    participant JOB as 뒷일(별도 실행)
    Note over FE,JOB: 지금
    FE->>BE: POST 댓글(외부 링크 포함)
    BE-->>FE: 제목=주소, 썸네일 없음
    BE-)JOB: 커밋 뒤 맡김
    JOB->>JOB: 크롤링 후 DB 저장
    Note over FE: 다시 묻지 않음. 새로고침해야 보임
    Note over FE,JOB: 고친 뒤
    FE->>BE: POST 댓글(외부 링크 포함)
    BE-->>FE: 썸네일 없음 + isPending=true
    BE-)JOB: 커밋 뒤 맡김
    loop isPending인 댓글이 있는 동안 2초 간격
        FE->>BE: GET 댓글 목록
        BE-->>FE: isPending=true 또는 채워진 값
    end
    JOB->>JOB: 크롤링 후 링크 세 칸만 저장
    FE->>BE: GET 댓글 목록
    BE-->>FE: 제목·썸네일, isPending=false
    Note over FE: 카드가 채워지고 다시 받기를 멈춤
```

### 사전 조사

- **비동기 작업의 결과를 받는 표준**: _"폴링은 콜백 엔드포인트를 쓸 수 없거나 오래 열어 두는 연결이 지나치게 복잡할 때 클라이언트 쪽 코드에 잘 맞는다"_ (번역, [Asynchronous Request-Reply pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/async-request-reply), Azure Architecture Center). 같은 문서는 _"작업이 진행 중인 동안 상태 엔드포인트는 그 상태를 나타내는 리소스를 돌려준다"_ (번역)고 쓴다.
  - 이 문서는 202 응답과 별도 상태 주소를 전제한다. 여기서는 댓글이 이미 만들어져 있어 상태를 댓글 응답 안에 싣는다. 이 저장소의 `post.aiStatus`와 같은 모양이고, 이 변형은 우리 판단이다.
- **폴링 수단**: `refetchInterval`은 _"함수로 주면 최신 데이터와 쿼리를 넘겨 실행해 주기를 계산한다"_ (번역, query-core 5.107.1 `build/modern/hydration-9_kOYxJM.d.ts:2603-2607`). 주기는 쿼리 상태가 바뀔 때마다 다시 계산되고 타이머도 그때 다시 걸린다(`queryObserver.js:457-459`, `:289-296`). 그래서 "2초"는 마지막 응답이나 캐시 변경부터 2초다. 창이 보일 때만 실제로 요청한다(`queryObserver.js:293-295`, `focusManager.js:104-106`).
- **자리 미리 잡기**: _"잡아 둔 자리를 없애는 것도 콘텐츠를 끼워 넣는 것만큼 레이아웃 밀림을 만들 수 있다"_ (번역, [Optimize Cumulative Layout Shift](https://web.dev/articles/optimize-cls), web.dev). 사실 11과 함께 시안 후보의 근거다.
- **저장소 선례**: 글 등록 폼은 작성 중에 미리 크롤링해 10분 보관하고 등록 때 재사용한다(`src/entities/post/hooks/useLinkPreview.ts`, BE `LinkPreviewService.kt`). 기각한 C안의 선례다.

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 고치는 방식 | 서버가 "크롤링 중" 표시를 싣고, 화면은 그동안만 다시 받는다(사용자 결정 2026-11-29) | 기각 B(FE만 응답 모양으로 짐작): "끝났는데 썸네일 없음"과 "아직"을 구분 못 한다. 기각 C(작성 중 미리 크롤링): 빨리 등록하면 여전히 없고 댓글 폼 화면이 바뀐다. 기각 D(기록만): 증상이 남는다 |
| 수정 때 썸네일 | 링크 주소가 그대로면 저장값을 지우지 않는다(사용자 결정) | 지금은 수정마다 비우고 다시 크롤링한다 |
| 뒷일의 덮어쓰기 | 이번에 함께 다룬다. 재현 테스트를 먼저 쓰고, 재현되면 고친다(사용자 결정) | 기각: 이슈로만 남김. 폴링이 들어가면 되돌아간 값이 몇 초 안에 화면에 보인다 |
| 크롤링 중 화면 | 구현 중에 실제 부품으로 만든 두 안을 나란히 보고 고른다(사용자 결정) | 아래 "시안 후보" |
| 간격과 최대 시간 | 2초 간격, 최대 1분(사용자 결정) | 1분은 BE 주석의 "크롤링 최대 ~30초"(BE `CommentPostProcessService.kt:17`)에 여유를 둔 값. 뒷일이 유실된 최악의 경우 요청 30번. WAF 한도는 5분 1,000건 |
| 운영 확인 | 배포 뒤 Claude가 사용자 Chrome으로 본인 글에 링크 댓글 1건을 쓰고 확인한 뒤 지운다(사용자 결정) | 어느 글에 쓸지는 그때 묻는다 |
| 표시의 모양 | **제 판단**: `LinkMetadata`에 `isPending: Boolean` 하나. DB 컬럼을 더하지 않고 "외부 링크인데 저장된 제목이 없고, 마지막으로 쓴 지 1분 안"으로 계산한다 | 뒷일이 끝나면 크롤링이 실패해도 제목이 채워진다(BE `UrlMetadataExtractor.kt:120-123`, `CommentPostProcessService.kt:93-97`). 이름은 `isLiked`·`isDeleted` 선례. 기각: 상태 enum(`aiStatus` 선례) — 값이 둘뿐이다. 기각: 새 컬럼 — 계산으로 충분하다 |
| 최대 1분을 지키는 곳 | **제 판단**: BE가 `updatedAt` 기준으로 판정한다. FE는 표시만 본다 | 기각: FE 횟수 상한 — 같은 규칙이 두 곳에 생긴다 |
| 우리 글 링크 | **제 판단**: `isPending`은 늘 false | 사실 12. 제외하지 않으면 등록 뒤 1분 동안 헛돈다 |
| 링크가 그대로인 수정의 재크롤링 | **제 판단**: 크롤링으로 얻은 저장값이 있으면 지우지도 다시 크롤링하지도 않는다. "얻은 게 없는 저장값"(제목이 주소 대체값이고 설명·썸네일이 없음)은 저장값이 없는 것으로 보고, 지금처럼 비우고 다시 크롤링한다 | 다시 크롤링이 실패하면 좋은 값이 대체값으로 덮여 "사라지지 않게"가 깨진다. 한편 크롤링이 실패해도 제목 칸은 주소로 채워져(BE `UrlMetadataExtractor.kt:120-123`, `:146`) "제목이 있나"만으로는 성공과 실패를 가르지 못한다. 가르지 않고 유지하면 지금은 수정으로 되던 재시도가 사라진다. 기각: 수정마다 다시 크롤링하되 실패 결과로는 덮지 않기 — 뒷일에 판정이 하나 더 들고 수정마다 크롤링이 돈다. 기각: `WeakTitleDetector`(BE `WeakTitleDetector.kt:17-23`) 재사용 — 사이트 이름뿐인 제목도 약하다고 보는데, 썸네일이 있으면 지킬 값이다 |
| 수정 때 뒷일을 맡기는 조건 | **제 판단**: 크롤링이 필요할 때만 맡긴다(외부 링크이고 지킬 저장값이 없을 때) | 수정의 뒷일은 알림 없이 크롤링만 한다(BE `CommentService.kt:452`의 `notify = false`). 우리 글 링크는 뒷일이 바로 돌아 나온다(BE `CommentPostProcessService.kt:87-91`) |
| 뒷일의 저장 방식 | **제 판단**: 링크 세 칸만, 링크 주소가 읽을 때와 같을 때만 쓰는 UPDATE 한 문장 | 기각: `@DynamicUpdate`(북마크 폴더 선례) — 다른 칸은 지키지만, 그 사이 링크가 바뀌었을 때 옛 주소의 값이 새 주소에 쓰이는 것을 못 막는다 |
| 다시 받는 단위 | **제 판단**: 댓글 목록 쿼리(`useSuspenseComments`)에 `refetchInterval` 함수형을 더한다. 훅의 이름·인자·반환 모양은 그대로다 | 쓰는 곳이 하나다(`src/widgets/comment/comment-list/hooks/useCommentList.ts:15`). 기각: 댓글 한 건의 상태만 묻는 새 엔드포인트 — API가 늘고 캐시 병합 코드가 필요하다. 기각: 직접 만든 `setInterval` — 창 가시성 처리까지 다시 만들게 된다. 기각: 같은 쿼리를 구독하는 폴링 전용 훅 — 한 쿼리의 옵션이 두 훅으로 갈린다 |
| 폴링과 낙관적 업데이트 | **제 판단**: 두 조건에서 쉰다. ① 목록에 임시 댓글이 있는 동안(캐시가 바뀌는 순간 적용) ② 앱 어디서든 쓰기 요청이 진행 중인 동안(`useIsMutating`, 다음 렌더부터 적용) | ①은 "뒤집힌 전제" 1. ②는 댓글 좋아요 때문이다(뒤집힌 전제 10). 그 전에 진행 중이던 조회는 각 쓰기가 이미 끊는다(`src/entities/comment/api/comment.queries.ts:217`, `src/entities/interaction/api/interaction.queries.ts:340`). 기각: 댓글에 닿는 쓰기만 골라 쉬기 — 댓글 쓰기에는 mutationKey가 없어 새로 붙여야 한다. 치르는 값: 다른 쓰기가 길어지면(오프라인 대기 포함) 그동안 쉬고, 쓰기 상태가 바뀔 때마다 댓글 목록이 한 번 더 그려진다 |
| 다시 받기 실패 | **제 판단**: 실패하면 멈추고 지금 동작으로 돌아간다(다음에 목록을 받을 때 채워진다). 토스트는 기존 전역 규칙 그대로다 | 쿼리는 한 번 더 시도한 뒤 실패로 끝난다(`src/shared/lib/react-query/config/retry-policy.ts:11-24`). 이미 받은 목록이 있으면 오류 화면으로 가지 않는다(react-query 5.107.1 `build/modern/suspense.js:9`). 서버가 답한 실패와 429는 토스트가 뜨고 연결 실패는 조용하다(`src/shared/lib/react-query/config/error-toast.ts:121-123`, `:156-163`). 실패한 쿼리는 오래된 것으로 표시돼 창에 돌아오거나 화면에 다시 들어오면 바로 다시 받는다(query-core 5.107.1 `query.js:522-534`, `:245-249`). 같은 화면에 그대로 있으면 다시 시작할 계기가 없다(뒤집힌 전제 7). 기각: 실패해도 계속 — 서버에 닿지 않으면 캐시의 표시가 풀리지 않아 2초마다 끝없이 묻고, 429를 받고도 계속 묻게 된다 |
| PR 나누기 | **제 판단**: BE 2개(덮어쓰기 수정, 표시+수정 유지), FE 1개 | 덮어쓰기는 원인과 CHANGELOG 항목이 따로다 |
| 결정 기록 | **제 판단**: `DECISIONS.md`에 적지 않고 `docs/COMMENT.md`에 대안 비교를 남긴다 | FE PR을 되돌리면 꺼지는 결정이다(공통 지침 "기록") |

### 시안 후보(크롤링 중 화면) — 반영 전 승인

| 안 | 등록 직후 | 크롤링이 끝난 뒤 | 밀림 |
| --- | --- | --- | --- |
| 1. 지금처럼 | 제목 자리에 주소만 있는 카드 | 제목·설명·썸네일이 채워진다 | 썸네일이 있는 링크(57.5%)에서 아래가 최대 225px 내려간다 |
| 2. 자리 미리 잡기 | 16:9 회색 자리(`Skeleton`) + 주소 | 같은 자리에 썸네일이 뜬다 | 썸네일이 없는 링크(42.5%)에서 자리가 접히며 아래가 올라온다 |

Phase 3에서 두 안을 실제 부품과 토큰으로 그린 화면을 나란히 보여 드리고, 고른 안만 남긴다. 225px은 카드 최대 폭 400px(`src/widgets/comment/comment-list/ui/CommentItem.tsx:26`)의 16:9다.

안 2를 고르면 자리 표시는 다시 받기가 살아 있는 동안만 보인다. 마지막 조회가 실패했으면 감추고 안 1 모양으로 돌아간다(뒤집힌 전제 7). 시안 화면에 이 실패 뒤 모습도 함께 넣는다.

### 뒤집힌 전제

| 발견 | 그래서 바뀐 것 |
| --- | --- |
| 1. 다시 받은 목록에는 아직 응답이 안 온 임시 댓글이 없다. 주기 재조회가 등록 도중에 끼면 임시 댓글이 화면에서 사라지고, 응답이 와도 넣을 자리가 없다(`comment.queries.ts:79-89`) | 임시 댓글이 있는 동안과 쓰기 요청 중에는 다시 받지 않는다. 주기는 캐시가 바뀌는 순간 다시 계산된다(`queryObserver.js:457-459`) |
| 2. 수정은 직후에 목록을 다시 받으니 괜찮을 줄 알았으나, BE가 저장값을 먼저 비운다(사실 8) | BE를 고친다(Phase 2) |
| 3. 뒷일이 행 전체를 저장한다(사실 9) | Phase 1을 더했다 |
| 4. 우리 글 링크는 저장된 제목이 영영 비어 있다(사실 12) | 표시 판정에서 뺀다 |
| 5. 기존 통합 테스트의 댓글 넣기 헬퍼는 시각을 DB 기본값에 맡긴다(BE `CommentLinkedPostIntegrationTest.kt:185-210`) | 표시를 단언하는 사례는 시각을 명시해 넣는다 |
| 6. 뒷일의 단위 테스트가 엔티티 필드와 `save` 호출을 단언한다(BE `CommentPostProcessServiceTest.kt:80-87`, `:134`) | Phase 1에서 저장 방식이 바뀌어 단언 대상을 새 저장 메서드 호출로 바꾼다. 요구(저장되는 값)는 같고, 바꾼 사실을 PR에 따로 적는다 |
| 7. 다시 받기가 한 번 실패하면 같은 화면에 있는 동안 다시 시작할 계기가 없고, 캐시에는 표시가 남는다(query-core 5.107.1 `query.js:522-534`, `queryObserver.js:457-460`). 1분 상한은 조회가 성공해야 화면에 닿는다 | 실패하면 지금 동작으로 돌아간다고 정했다. 자리 표시(시안 2)는 표시만 보지 않고 실패 뒤에는 감춘다 |
| 8. 크롤링이 실패해도 제목 칸이 주소로 채워진다(BE `UrlMetadataExtractor.kt:120-123`, `:146`). "제목이 있으면 유지"로는 실패한 저장값이 굳는다 | "얻은 게 없는 저장값"은 유지 대상에서 뺀다 |
| 9. 답글이 없는 댓글은 지우면 행이 사라진다(BE `CommentService.kt:351-359`). 크롤링 도중 그렇게 지워지면 뒷일의 저장이 0행을 고쳐 예외로 끝날 것으로 본다(추측). 뒷일 쪽에는 이 경우의 처리가 없다(BE `CommentPostProcessJobHandler.kt:9-10`, `LambdaHandler.kt:217-220`) | 재현 테스트에 네 번째 사례로 넣는다. 톰스톤 사례는 답글을 먼저 만들어 둔다 |
| 10. 댓글 좋아요는 성공해도 서버 값으로 화면을 맞추지 않는다(`src/entities/interaction/api/interaction.queries.ts:320-321`). 요청 도중 받은 옛 목록이 좋아요를 되돌리면 그대로 남는다 | 쓰기 요청 중에는 쉰다는 조건을 둔다 |
| 11. 표시는 BE가 배포된 뒤의 응답에만 있다. 그 전에 받아 둔 캐시나 옛 응답에는 필드가 없다 | 화면은 표시가 `true`일 때만 크롤링 중으로 본다 |

### 위험 관리

깨질 수 있는 것과 막는 방법이다.

- **등록·답글(생성)**: 폴링이 임시 댓글을 덮는 경우. 뒤집힌 전제 1의 두 조건으로 막고, 등록 요청을 붙잡아 둔 채 타이머를 돌리는 테스트로 확인한다.
- **좋아요·수정·삭제**: 쓰기 요청 도중 받은 옛 목록이 화면을 되돌릴 수 있다. 좋아요는 되돌아간 채 남는다(뒤집힌 전제 10). 쓰기 요청 중에는 쉬는 것으로 막는다. 수정·삭제는 성공 뒤 목록을 다시 받아 맞춰진다(`src/entities/comment/api/comment.keys.ts:63-78`). 지금도 창 복귀 재조회에서 같은 일이 생길 수 있는 종류다.
- **읽기**: 다시 받는 목록에는 다른 사람의 새 댓글·좋아요도 함께 온다. 해시 스크롤은 이미 한 번 맞춘 뒤에는 다시 움직이지 않는다(`CommentList.tsx:63-117`의 `scrolledEntryKeyRef`). 2초마다 `isFetching`이 켜지지만 그 값을 쓰는 곳은 심어 둔 빈 목록 판정뿐이다(`useCommentList.ts:22-25`).
- **요청 수**: 표시가 풀리면 멈춘다. 최악은 1분 30번이다. 다른 탭에 가 있는 동안은 요청하지 않는다. Lambda 동시 실행 한도 10은 API와 뒷일이 나눠 쓴다(`docs/DECISIONS.md:262`). 탭 하나의 폴링은 2초에 한 번이다.
- **그리기 비용**: 폴링 응답마다 댓글 목록이 두 번 다시 그려진다(`useCommentList.ts:15`가 `isFetching`을 읽고 `CommentItem`은 memo가 아니다). 운영에서 댓글이 가장 많은 글은 45개, 중앙값은 1개다(읽기 전용 계정으로 집계, 2026-11-29). 체감되는지는 재지 않았고 Phase 3에서 잰다.
- **응답 없는 요청**: FE에는 요청 타임아웃이 없다(`src/shared/api/client.ts:381`). 응답이 오지 않는 조회가 생기면 다음 주기는 그 요청에 얹힌다(query-core `query.js:354-359`). 지금의 모든 조회가 같고 이번에 바꾸지 않는다.
- **임시 댓글이 남는 기존 버그**: 등록 두 건이 겹치고 뒤의 것이 실패하면 앞의 임시 댓글이 되살아난다(`comment.queries.ts:219`, `:240-243`). 그 상태에서는 폴링도 쉰다. 이번에 고치지 않는다("남은 것").
- **뒷일 유실·지연**: 1분이 지나면 BE가 표시를 내려 화면이 멈춘다. 뒷일이 유실됐으면 카드는 지금처럼 제목 자리에 주소로 남는다. 1분을 넘겨 끝난 크롤링은 지금처럼 다음에 목록을 받을 때 보인다.
- **시각 비교**: `updatedAt`과 지금 시각은 둘 다 앱이 쓴 값끼리 비교한다. DB 기본값으로 들어간 행(테스트 헬퍼)은 단언에서 시각을 명시한다.
- **데이터 계약과 배포 순서**: 응답에 필드가 하나 늘어난다. BE를 먼저 배포한다. 그 사이 옛 FE는 새 필드를 읽지 않아 지금과 같다. FE가 먼저 나가도 필드가 없으면 다시 받지 않으므로 지금과 같다.
- **되돌리기**: FE PR을 되돌리면 폴링이 꺼진다. BE PR 2를 되돌리면 표시가 사라져 화면이 다시 받지 않는다. BE PR 1은 독립이다.
- **이전 동작을 단정하는 테스트·문서**: 뒤집힌 전제 5·6, `docs/COMMENT.md` §5 "링크 카드"(`:276-277`)·"수정", BE `README.md:115`, BE `docs/BE-ARCHITECTURE.md:47`, BE `CommentDTO.kt:78-79`와 `CommentService.kt:434`의 주석, FE `CommentList.test.tsx:272`의 `linkMetadata` 리터럴.

설계 초안은 새 컨텍스트의 검토 에이전트에게 반박을 받았다. 채택한 지적은 뒤집힌 전제 7~11이고, 지적이 가리킨 줄은 직접 읽어 확인했다.

## 세부 계획

### 순서

```mermaid
flowchart TD
    P1["Phase 1: BE PR 1<br/>재현 테스트 → (재현되면) 뒷일 저장 수정"] --> R1{"재현됐나"}
    R1 -- "예" --> M1["병합·배포 확인"]
    R1 -- "아니오" --> S1["고치지 않고 결과 보고"]
    M1 --> P2
    S1 --> P2["Phase 2: BE PR 2<br/>isPending + 링크 그대로면 유지"]
    P2 --> M2["병합·배포 확인<br/>운영 스펙에 isPending 조회"]
    M2 --> P3["Phase 3: FE PR<br/>스펙 동기화 → 폴링 → 시안 게이트"]
    P3 --> G{"시안 선택(사용자)"}
    G --> V["녹화·검사·대조"]
    V --> M3["병합·배포 확인"]
    M3 --> P4["Phase 4: 운영 확인<br/>테스트 댓글 1건 → 삭제"]
```

보고 단계: Phase 1 재현 결과, Phase 3 시안 화면(선택 대기), 각 PR의 CI·배포 결과, Phase 4 운영 결과와 측정값.

각 PR은 워크트리에서 만든다. BE 워크트리는 `git -C <BE> worktree add`로 만들고 `./scripts/worktree-bootstrap.sh`를 돌린다. 병합은 PR마다 사용자 승인을 받는다.

### Phase 1 — BE PR 1 `fix(comment)`: 뒷일이 그 사이의 수정·삭제를 덮어쓰지 않게

| 위치 | 변경 내용 |
| --- | --- |
| BE `src/test/.../comment/CommentPostProcessConcurrencyIntegrationTest.kt` (신규) | 재현 테스트 3개. 본뜬 파일은 둘이다. 구성은 `CommentIdempotencyIntegrationTest.kt:43-60`(실제 Postgres, 테스트 트랜잭션 밖, 뒷일 발행·크롤러·알림을 `@MockitoBean`으로 대체), 끼어드는 커밋은 `BookmarkFolderRepositoryIntegrationTest.kt:78-103`(`REQUIRES_NEW`). 크롤러 대역이 불리는 순간 다른 트랜잭션으로 커밋을 넣어 "크롤링 도중"을 만든다. 뒷일은 서비스의 `processCommentJob`으로 부른다(새 UPDATE는 열린 트랜잭션이 있어야 돈다, 선례 BE `PostAIService.kt:141`). ① 본문 수정이 남는다 ② 톰스톤 삭제가 남는다(답글을 먼저 만들어 둔다) ③ 링크 주소가 바뀌면 옛 주소의 값이 쓰이지 않는다 ④ 댓글이 완전히 지워지면 뒷일이 예외 없이 끝난다. 고친 뒤 통과를 볼 사례 하나를 더 둔다: 설명·썸네일이 없는 크롤링 결과(null)도 저장된다 |
| (게이트) | 고치기 전에 ①~④를 돌려 실패 출력을 남긴다. 하나라도 실패하면 아래 행을 한다. 모두 통과하면 고치지 않고 결과를 보고하며, 계획 스냅샷은 PR 2에 싣는다 |
| BE `CommentRepository.kt` | 링크 세 칸만, `id`와 링크 주소가 같을 때만 쓰는 UPDATE 메서드 하나(`@Modifying`). 바뀐 행 수를 돌려준다 |
| BE `CommentPostProcessService.kt:84-98` | `updateLinkMetadata`가 엔티티를 고쳐 `save`하는 대신 위 메서드를 부른다. 뒷일 안에서 엔티티를 고치지 않는다. 로그 문구 `[Comment PostProcess] Comment가 이미 삭제됨`은 그대로 둔다(BE `scripts/serving-path-experiment/requests.json:84`가 이 문구를 본다) |
| BE `CommentPostProcessServiceTest.kt:80-87`, `:134` | `save` 스텁(`:80`)을 지우고(쓰이지 않는 스텁은 `MockitoExtension`에서 실패한다, `:26`), 엔티티 필드 단언(`:85-87`)과 `save` 미호출 단언(`:134`)을 새 메서드 호출 단언으로 바꾼다(뒤집힌 전제 6) |
| BE `CHANGELOG.md` `[Unreleased]` Fixed | 항목 1개 |
| BE `docs/plans/2026-11-29-comment-link-preview-pending.md` (신규) | 이 계획의 스냅샷. 구현 결과 블록은 대조 뒤 붙인다 |

### Phase 2 — BE PR 2 `feat(comment)`: "크롤링 중" 표시와 링크가 그대로인 수정

| 위치 | 변경 내용 |
| --- | --- |
| BE 통합 테스트(신규 파일 또는 `CommentLinkedPostIntegrationTest.kt`에 사례 추가) | 먼저 쓰고 실패를 남긴다. ① 외부 링크 등록 응답은 `isPending=true` ② 뒷일이 끝난 뒤 목록은 `isPending=false`와 저장값 ③ 저장된 제목이 없어도 1분이 지나면 false(`updated_at`을 SQL로 61초 앞당김, `CommentIdempotencyIntegrationTest.kt:179` 방식) ④ 우리 글 링크는 false ⑤ 링크가 그대로이고 크롤링으로 얻은 저장값이 있는 수정은 제목·설명·썸네일을 유지하고 뒷일을 맡기지 않는다 ⑥ 링크가 바뀐 수정은 비우고 `isPending=true`, 뒷일을 맡긴다 ⑦ 링크를 지운 수정은 카드가 없고 뒷일을 맡기지 않는다 ⑧ 링크가 그대로여도 얻은 게 없는 저장값(제목이 주소 대체값, 설명·썸네일 없음)이면 비우고 `isPending=true`, 뒷일을 맡긴다 ⑨ 우리 글 링크 댓글의 수정은 뒷일을 맡기지 않는다 |
| BE `CommentDTO.kt:15-20` | `LinkMetadata`에 `isPending: Boolean` |
| BE `CommentDTO.kt:78-79` | 이벤트 주석("생성/수정 커밋 후 발행")을 새 조건에 맞춘다 |
| BE `CommentService.kt:49` 부근 | 표시를 유지하는 창 상수(1분) |
| BE `CommentService.kt:515-523` | `toLinkMetadata`: 우리 글 링크는 false, 외부 링크는 "저장된 제목 없음 + `updatedAt`이 1분 안" |
| BE `CommentService.kt:430-452` | `updateComment`: 링크 주소가 바뀌었거나 지킬 저장값이 없을 때만 주소를 바꾸고 세 칸을 비운다. 뒷일은 그때, 외부 링크일 때만 맡긴다. "지킬 저장값이 있나"는 같은 파일의 지역 함수로 둔다(결정 "링크가 그대로인 수정의 재크롤링") |
| BE `CommentLinkedPostIntegrationTest.kt:66`, `:78`, `:139`, `:142`, `:185-210` | 기대 객체에 `isPending`을 더한다. 크롤링 전 사례는 헬퍼가 시각을 명시해 넣게 한다(뒤집힌 전제 5) |
| BE `README.md:115`, `docs/BE-ARCHITECTURE.md:47` | 표시와 수정 동작을 반영한다(수정은 링크가 바뀌었거나 저장값이 없을 때만 뒷일을 맡긴다) |
| BE `CHANGELOG.md` `[Unreleased]` | Added(표시)·Fixed(수정 때 썸네일) |
| BE 계획 스냅샷의 구현 결과 블록 | PR 2 대조 결과를 덧붙인다 |

확인: `./gradlew openApiSpec`으로 만든 스펙에서 `LinkMetadata.isPending`이 boolean이고 `required`에 드는지 본다. PR의 `api-compat`가 운영 스펙과 비교한다(응답 필드 추가).

### Phase 3 — FE PR `fix(comment)`: 표시가 있는 동안 다시 받기

| 위치 | 변경 내용 |
| --- | --- |
| `src/shared/api/generated/openapi.json`, `openapi.gen.ts` | BE PR 2 배포 뒤 `pnpm codegen:fetch && pnpm codegen` |
| `src/entities/comment/utils/comment.util.test.ts` | 먼저 쓴다. 답글 안의 표시도 찾는다, 표시가 없으면 false, 임시 댓글은 답글 안에 있어도 찾는다(답글 등록의 임시 댓글은 부모의 `replies`에 들어간다) |
| `src/entities/comment/utils/comment.util.ts` | `CommentUtil`에 "크롤링 중인 링크 카드가 있나", "임시 댓글이 있나" 정적 함수 2개. 표시는 `true`일 때만 크롤링 중으로 본다(뒤집힌 전제 11) |
| `src/entities/comment/config/comment.const.ts` | 다시 받는 간격 상수(2,000ms) |
| `src/entities/comment/api/comment.queries.test.ts` | 먼저 쓴다(가짜 `setInterval`, 본뜬 파일 `src/widgets/post/post-card/hooks/usePostCard.test.ts:617-641`). ① 표시가 있으면 2초 뒤 다시 받고, 채워진 응답이 오면 멈춘다 ② 표시가 없으면 다시 받지 않는다 ③ 등록 요청이 진행 중(임시 댓글)이면 다시 받지 않고, 끝나면 이어 간다 ④ 다른 쓰기 요청 중에도 쉰다 ⑤ 다시 받기가 실패하면 멈춘다. 각 사례는 구현을 일부러 깨서 실패하는지 한 번 본다 |
| `src/entities/comment/api/comment.queries.ts:125-130` | `useSuspenseComments`에 `refetchInterval` 함수형과 쓰기 요청 진행 여부(`useIsMutating`)를 더한다. 함수 이름·인자는 그대로다 |
| `src/widgets/comment/comment-list/ui/CommentList.test.tsx:272` | `linkMetadata` 리터럴에 `isPending`을 더한다(타입) |
| (게이트) 시안 | 두 안을 실제 부품으로 그린 화면을 나란히 보여 드리고 고른다. 안 2면 `src/widgets/comment/comment-list/ui/CommentItem.tsx:32-50`의 `LinkCard`가 `Skeleton`(`src/shared/ui/atoms/skeleton.tsx`)을 쓰고, `useCommentList`가 "마지막 조회가 실패했나"를 내려 실패 뒤에는 자리 표시를 감춘다. 화면 읽기 문구가 필요하면 `TEXTS`에 더한다 |
| (측정) 그리기 비용 | 댓글 45개를 모킹한 글에서 폴링 응답 한 번에 드는 그리기 시간을 5회 이상 재고 `docs/COMMENT.md` §9에 적는다. 스크롤이 끊길 만큼이면 PR을 열기 전에 보완안과 함께 보고한다 |
| `e2e/comment-link-preview-pending.spec.ts` (신규) | 모킹. 링크 댓글 등록 → 썸네일 없는 카드 → 새로고침 없이 썸네일이 보인다 → 그 뒤 목록 요청이 더 나가지 않는다. 새 코드로 도는지 확인하는 단언을 넣는다 |
| `docs/COMMENT.md` | §5 "링크 카드"(흐름 그림·다시 받기·크롤링 중 화면), §5 "수정", §7 운영 파라미터(간격, BE의 1분), §8 코드 지도, §9 검증 결과, §10 시행착오(증상·원인·대안 비교), §11 남은 것, 마지막 검토 날짜 |
| `CHANGELOG.md` `[Unreleased]` Fixed | 항목 1개 |
| `docs/plans/2026-11-29-comment-link-preview-pending.md` (신규), `docs/PLANS-INDEX.md` | 계획 스냅샷과 `pnpm docs:index` |

브라우저 녹화는 `browser-verification` skill 절차로 찍어 커밋 전에 보여 드린다.

### Phase 4 — 운영 확인

| 단계 | 내용 |
| --- | --- |
| 1 | FE 배포 워크플로가 병합 SHA로 성공했는지 본다 |
| 2 | 어느 글에 쓸지 사용자에게 묻는다(본인 글) |
| 3 | 사용자 Chrome에서 링크 댓글 1건 등록. 썸네일이 새로고침 없이 뜨는지 녹화하고, 등록부터 썸네일까지 걸린 시간과 목록 요청 수를 적는다 |
| 4 | 그 댓글의 본문만 고쳐 썸네일이 유지되는지 본다 |
| 5 | 댓글을 지우고, 지워졌는지 확인한다 |
| 6 | 측정값을 `docs/COMMENT.md` §9에 더한다(문서만 바뀌는 후속 PR) |

## 영향 범위

- **FE**: `useSuspenseComments`를 쓰는 곳은 `src/widgets/comment/comment-list/hooks/useCommentList.ts:15` 하나다. 프리페치(`usePrefetchComments`·`prefetchComments`·`seedEmptyComments`)는 같은 키를 쓰지만 주기 옵션은 구독하는 화면이 있을 때만 돈다. "내 댓글" 화면은 다른 쿼리라 바뀌지 않는다.
- **BE**: `LinkMetadata`를 만드는 곳은 `CommentService.kt:519`, `:522` 둘이다. 응답을 쓰는 클라이언트는 FE 하나다. 댓글 목록의 쿼리 수는 늘지 않는다(표시는 이미 읽은 행으로 계산). "내 댓글" 응답에는 `linkMetadata`가 없어 바뀌지 않는다(BE `CommentDTO.kt:54-60`). 수정이 뒷일을 맡기는 조건이 바뀐다(크롤링이 필요할 때만).
- **계약**: `CommentResponse.linkMetadata.isPending` 추가. 기존 필드는 그대로다.
- **운영 비용**: 링크 댓글을 등록·수정한 뒤 크롤링이 끝날 때까지 2초마다 `GET /post/{id}/comment` 한 번. 링크가 그대로인 수정은 뒷일 호출이 한 번 줄어든다.

## 검증 방법

완료 조건은 아래가 모두 증거로 확인된 상태다. 바꾸면 안 되는 것은 등록 응답 속도(요청 안에서 크롤링하지 않는다), 등록 직후 목록을 다시 받지 않는 기존 동작, 기존 필드의 모양이다.

| 대상 | 명령·관찰 |
| --- | --- |
| BE PR 1·2 로컬 | `./gradlew ktlintCheck test integrationTest`. 새 테스트는 고치기 전 실패 출력과 고친 뒤 통과 출력을 남긴다 |
| BE PR 2 스펙 | `./gradlew openApiSpec` 뒤 `build/openapi/openapi.json`의 `LinkMetadata` |
| BE PR CI | 필수 체크 전부(`api-compat`, `serving-path` 포함) |
| BE 배포 | `deploy.yml`이 병합 SHA로 성공. 운영 `/api/v3/api-docs`에 `isPending`이 보인다 |
| FE 로컬 | `pnpm type-check`, `pnpm test`, `pnpm check`, `pnpm check:docs`, `pnpm test:e2e e2e/comment-link-preview-pending` (e2e 도는 동안 파일을 고치지 않는다) |
| FE 화면 | 시안 화면(선택 전), 녹화(선택 뒤) |
| FE PR CI·배포 | 필수 체크 전부, `Frontend Deploy (S3 + CloudFront)`가 병합 SHA로 성공 |
| 대조 | PR마다 `plan-verifier`에 계획·diff·대화 요약을 넘기고, PR 본문 `## 계획 대비 구현`과 계획의 구현 결과 블록에 남긴다 |
| 운영 | Phase 4의 녹화와 측정값 |

## 남은 것

- 크롤링이 끝나기까지 보통 몇 초 걸리는지는 Phase 4에서 처음 잰다. 2초 간격이 맞는지는 그 값으로 다시 본다.
- 뒷일은 크롤링하는 동안 DB 연결과 트랜잭션을 잡고 있다. 이번에는 저장 방식만 바꾸고 트랜잭션 범위는 그대로 둔다.
- 게시글 AI 요약도 같은 한계가 있다(`docs/POST.md:981-982`). 이번 범위 밖이다.
- 검토 중 찾은 기존 버그: 댓글 등록 두 건이 겹치고 뒤의 것이 실패하면, 실패 처리(`src/entities/comment/api/comment.queries.ts:240-243`)가 뒤 요청을 시작할 때 찍어 둔 목록으로 통째로 되돌려 앞 요청의 임시 댓글이 되살아나고 이미 저장된 앞 댓글은 목록에서 빠진다(답글도 같다, `:320-322`). 코드로만 확인했고 재현하지 않았다. 이번 변경이 만든 것이 아니어서 고치지 않는다. 고칠지는 따로 정한다.
- FE 요청에는 타임아웃이 없다(`src/shared/api/client.ts:381`). 이번에 바꾸지 않는다.
- 다음 릴리즈 때 `docs/VERSION-COMPATIBILITY.md`에 계약 변경(`isPending`) 행을 더한다(BE `.claude/CLAUDE.md`의 릴리즈 규칙).
