# 첫 조회에 실패한 화면이 스스로 다시 연결하기

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #933 · 2027-01-02 대조 · 이탈 0 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 계획에 없던 변경(승인됨): 다시 받는 사이 글이 삭제되거나 숨겨지면 "없는 글" 안내로 바뀐다. 전에는 소용없는 재시도를 계속 권했다
- 계획에 없던 변경(승인됨): 로그인 갱신 실패로 여러 조회가 같은 오류로 끝나면 걷어 낸 화면의 조회를 고른다. 전에는 계정 조회처럼 엉뚱한 것을 다시 받을 수 있었다
- 계획에 없던 변경(보강): 피드 목록 테스트가 문구 Provider로 감싼 `render`를 쓰게 함. 새 버튼과 진행 표시가 문구를 읽기 때문이고 기대값은 그대로다
- 계획에 없던 변경(보강): 새 부품의 스토리가 가짜 조회를 만들 수 있게 린트 예외 한 줄을 이유와 함께 두고, 필요한 Provider를 스토리 안에서 감싼다고 `docs/FE-ARCHITECTURE.md` §18에 적음
- 계획에 없던 변경(보강): 문서 동기화 — 부품 수와 목록(`README.md`, `docs/DESIGN-SYSTEM-ROADMAP.md`, `docs/FE-ARCHITECTURE.md` §3), 북마크의 버튼 문장(`docs/BOOKMARK.md`), 문구 키(`texts-conventions` skill)
- "창 복귀"의 뜻: 탭이 가려졌다 다시 보일 때다. 탭이 보이는 채로 옆 창을 쓰다 돌아온 것은 세지 않는다(사용자가 그대로 두기로 함)

<!-- plan-result:end -->

> 피드·글 상세·댓글·알림·내 댓글의 첫 조회가 실패하면 "다시 연결하고 있어요."를 보이며 5·15·30초 뒤 다시 요청하고, 성공하면 화면을 연다. FE PR 1개, BE·데이터 계약 변경 없음.

## Context

AI 로봇의 "오류가 발생했습니다. 복구 중입니다." 화면을 보고, 우리 앱에도 자동 복구를 넣을 수 있는지 묻는 데서 시작했다.

**지금 있는 복구**: 청크 로드 실패는 경로마다 한 번 새로고침하고(`src/shared/utils/chunk-reload.util.ts`), 조회는 실패하면 약 1초 뒤 한 번 더 보낸다(`src/shared/lib/react-query/config/retry-policy.ts`).

**비어 있는 곳**: 두 번 다 실패하면 suspense 화면 다섯 곳은 오류 문구에서 멈춘다. 에러 경계가 화면을 걷어 내 쿼리를 보는 관찰자가 없고, 창 복귀·재연결 때의 재조회는 관찰자가 있어야 돌기 때문이다(query-core 5.108.4 `query.js`의 `onFocus`·`onOnline`). 서버가 살아나도 새로고침하거나 다른 화면에 다녀와야 풀린다.

```mermaid
flowchart TD
  A["첫 조회 실패 (기존 재시도 1회 포함)"] --> B{"어떤 실패인가"}
  B -->|"서버 오류·연결 끊김"| C["다시 연결하고 있어요. + 다시 시도 버튼"]
  B -->|"요청 한도·보안 차단 등 다른 조회 실패"| F["잠시 후 다시 시도해주세요. + 버튼"]
  B -->|"조회가 아닌 렌더 오류"| G["문구만"]
  C -->|"5초, 15초, 30초 뒤 또는 버튼"| D{"성공?"}
  D -->|예| E["화면이 열림"]
  D -->|"아니요, 횟수 남음"| C
  D -->|"세 번 모두 실패"| H["멈춤: 잠시 후 다시 시도해주세요. + 버튼"]
  H -->|"창 복귀 또는 버튼"| D
  F -->|버튼| D
```

**빈도는 재지 못했다.** 로컬 AWS 키에 CloudWatch 지표 조회 권한이 없다. 남은 기록은 2026-10-14~15 이틀 동안 URL 요청 5,240건 중 5xx 0건이고(BE `docs/DEPLOY.md`), 사용자 쪽 연결 끊김은 기록되지 않는다. 드물다고 보고 작게 만든다.

## 대화와 달라진 점

- 북마크 글 목록: 피드와 문구 키를 함께 써서 문구와 색이 같이 바뀐다. 자동 재시도는 넣지 않는다. 답(질문 2027-01-02 "달라진 점"): 넣는다.
- 자동으로 복구하지 않는 조회 실패(429·보안 차단 등): 자동 시도 없이 [다시 시도] 버튼만 보인다. 답: 넣는다.
- 댓글 조회 실패: 화면 높이만큼 큰 "문제가 발생했어요" 대신 같은 작은 안내를 쓴다. 답: 넣는다.
- 자동 시도와 버튼 시도가 실패해도 토스트를 다시 띄우지 않는다. 첫 실패의 토스트는 그대로다. 답: 넣는다.

## 판단이 필요했던 항목

### 사용자가 정한 것 (2027-01-02 질문 카드)

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 화면 모양 | 시안 B: 문구 + 진행 표시 + [다시 시도] | 문구만(A): 연결이 돌아온 걸 알아도 최대 30초를 기다린다. 회색 자리(C): 불러오는 중과 구분이 안 되고 화면마다 모양이 필요하다. 버튼을 함께 두라는 공식 지침은 찾지 못했다 |
| 시도 횟수 | 5·15·30초 뒤 세 번 | 두 번: 10초 넘는 장애를 못 넘긴다. 계속: Azure는 _"끝없는 재시도는 절대 만들지 말라"_(번역, [Transient fault handling](https://learn.microsoft.com/en-us/azure/architecture/best-practices/transient-faults))고 한다 |
| 창 복귀 | 멈춘 뒤 돌아오면 한 번 더 | 버튼으로만: 돌아와서 직접 눌러야 한다 |
| 첫 줄 | 기본 글자색 "글을 불러오지 못했어요." | 빨간 "포스트를 불러오는 중 오류가 발생했어요." 유지: 이미 쓰는 "더 불러오지 못했어요."와 말투가 다르다 |
| "새로운 기능" 화면 | 올리지 않음 | 오류 때만 보이는 변화다 |

2026-11-03의 "오류 화면에 [다시 시도]를 두지 않는다"(`docs/POST.md` "조회에 실패한 화면에 다시 들어오기")를 바꾼다. 그때의 이유는 시안이 먼저 필요하다는 것이었다. 같은 날의 "다음 쪽 실패는 자동으로 다시 받지 않는다"는 그대로 둔다.

### Claude가 정한 것 (보이지 않는 구현)

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 다시 보내는 법 | 안내를 띄운 채 실패한 쿼리를 `queryClient.fetchQuery`로 다시 받고, 성공하면 `resetErrorBoundary()` | 지우고 경계를 먼저 풀면 시도마다 회색 자리가 깜빡이고 횟수를 잃는다. 지우면 상세 라우트의 `usePrefetchQuery`가 다시 그려질 때 따로 요청한다 |
| 실패한 쿼리 찾기 | 에러 경계가 받은 `error`와 `query.state.error`가 같은 객체인 쿼리 | 화면마다 키를 넘기면 피드처럼 검색 조건이 든 키를 다섯 곳에서 다시 만든다. 못 찾으면 렌더 오류로 보고 문구만 보인다 |
| 자동 복구 대상 | 기존 `ErrorUtil.isServerError`(5xx·연결 끊김) | 제외 목록을 새로 만들면 새 오류 코드가 생길 때 자동 재시도로 샌다 |
| 한 번에 보내는 양 | 시도마다 요청 1번(`retry: false`), 간격에 0~20%를 무작위로 더함 | 기본 정책을 쓰면 시도마다 2번 나간다. 무작위 간격은 AWS·Google SRE 권고다 |
| 토스트 | `meta.manualErrorHandling: true`로 조용히 | 선례 `src/shared/lib/react-query/prefetch-quietly.ts`. 화면이 쿼리를 넘겨받으면 meta는 화면 것으로 바뀐다. 그 함수를 그대로 쓰지 않는 이유는 실패한 쿼리를 지우기 때문이다(첫 행) |
| 새 훅 `useFailedQueryRecovery` | 찾기·시간표·창 복귀를 맡고 `{ status, retry }`를 돌려준다 | `src/shared/hooks`·`src/shared/lib/react-query`에서 `retry`·`recover`로 찾았지만 없었다. 타이머와 외부 구독이 있어 커스텀 훅 기준(FE-ARCHITECTURE §29)에 맞는다 |
| 새 부품 `QueryErrorFallback` | 앱 전용. 문구, 진행 표시, 버튼 | `ErrorState`는 글만, `LoadMoreError`는 문구가 "더 불러오지 못했어요."로 고정돼 있다. 패키지 부품이 앱의 오류 해석(`ErrorUtil`)을 알 수 없어 `src/shared/ui`에 둔다 |
| 경계에 잇는 법 | `AsyncBoundary`가 `FallbackComponent` 대신 `fallbackRender`로 넘김 | 지금은 부모가 다시 그려질 때마다 인라인 `errorFallback`이 새 부품으로 취급돼 시도 횟수가 0으로 돌아간다(react-error-boundary 5.0.0). 호출부를 모두 모듈 상단으로 옮기면 다음 화면에서 또 빠뜨린다 |

### 깨질 수 있는 것

- **끝없는 요청**: 전에 다음 쪽 실패가 3초에 2,027번 나갔다(#491). 횟수 테스트와 "부모가 다시 그려져도 횟수 유지" 테스트로 막는다.
- **댓글과 상세가 함께 실패**: 경계마다 따로 세므로 자동 요청은 최대 3번씩이다.
- **숨은 탭**: 시간이 됐을 때 창이 숨어 있으면 보내지 않고, 돌아오면 보낸다. 오프라인이면 React Query가 요청을 멈췄다 연결되면 잇는다.
- **화면을 떠남**: 타이머를 지운다. 보내던 요청이 떠난 뒤 실패하면 5분 안에 돌아왔을 때 오류 안내부터 보이지만, 거기서 다시 자동 복구가 시작된다.
- **열린 PR #930**도 `texts.ts`를 고친다. 먼저 병합되면 리베이스한다.

## 세부 계획

`origin/main`에서 새 워크트리를 만들어 작업한다. 로컬 `main`은 뒤처져 있다.

| 위치 | 변경 내용 |
| --- | --- |
| `src/shared/hooks/useFailedQueryRecovery.ts` (신규) | 상태는 `recovering`(자동 진행 중이거나 요청 중), `stopped`(버튼만), `unavailable`(쿼리 없음). 시간표 상수 `[5, 15, 30]`초. `focusManager`를 구독한다. 요청 중에 또 부르면 무시한다. 언마운트 때 타이머와 구독을 푼다 |
| `src/shared/ui/elements/QueryErrorFallback.tsx` (신규) + `.stories.tsx`·`.mdx`·`.test.tsx` | 속성은 `FallbackProps`의 `error`·`resetErrorBoundary`와 `message`. 둘째 줄은 `role="status"` 영역에 두고, `Spinner`는 읽는 이름이 겹치지 않게 숨긴다. 버튼은 `LoadMoreError`와 같은 `outline`·`sm`·`RotateCw`이고 비활성으로 만들지 않는다 |
| `src/shared/ui/elements/AsyncBoundary.tsx`·`.mdx` | `fallbackRender`로 바꾸고, 문서에 `QueryErrorFallback` 사용법을 적는다 |
| `PostList.tsx`, `PostDetailPage.tsx`, `CommentList.tsx`, `NotificationList.tsx`, `MyCommentList.tsx` | 오류 화면을 `QueryErrorFallback`으로 바꾼다. 상세의 404·숨긴 글 안내는 그대로다 |
| `src/widgets/bookmark/bookmark-post-list/ui/BookmarkPostList.tsx` | `ErrorState`에 `text-fg-neutral`을 넘긴다. 패키지는 고치지 않아 changeset이 필요 없다 |
| `src/shared/config/texts.ts` | 아래 문구 표 |
| `scripts/lib/ui-boundary-rule.js`, `src/shared/ui/ApiContract.test.tsx` | 앱 전용 목록과 계약 표에 새 부품을 더한다 |
| `docs/POST.md`, `COMMENT.md`, `FE-ARCHITECTURE.md` §13, `DESIGN-SYSTEM-PRINCIPLES.md` §5, `AUTH.md`(옛 문구 인용), `TESTING.md` | 동작, 규칙, 부품 분류, 테스트 목록을 맞춘다. POST.md의 2026-11-03 결정에는 바뀐 날짜와 이유를 덧붙인다 |
| `CHANGELOG.md`, `docs/plans/`, 계획 색인 | `[Unreleased]` 항목, 계획 사본, `pnpm docs:index` 재생성 |

| 문구 | 변경 전 | 변경 후 |
| --- | --- | --- |
| 피드·상세·북마크 | 포스트를 불러오는 중 오류가 발생했어요. | 글을 불러오지 못했어요. |
| 댓글 | (큰 화면) 문제가 발생했어요 | 댓글을 불러오지 못했어요. |
| 내 댓글 | 내 댓글을 불러오는데 실패했어요. | 내 댓글을 불러오지 못했어요. |
| 알림 | 알림을 불러오는데 실패했어요. | 알림을 불러오지 못했어요. |
| 자동 시도 중 (신규) | 없음 | 다시 연결하고 있어요. |
| 멈춤 (신규) | 없음 | 잠시 후 다시 시도해주세요. |

## 영향 범위

- `AsyncBoundary`를 쓰는 곳은 위 다섯 화면과 `App.tsx`다. `App.tsx`의 최상위 오류 화면은 모양과 동작이 그대로다.
- **기대값이 바뀌는 기존 테스트**: 댓글 실패에서 `errors.unexpected.title`을 찾는 `PostDetailPage.test.tsx`와 `e2e/failed-query-reentry.spec.ts`. 요구가 바뀐 것이라 PR에 따로 적는다. 나머지는 `TEXTS` 키로 찾아 그대로다.
- **바꾸지 않는 것**: 다음 쪽 실패(`LoadMoreError`), 글·댓글 등록의 재전송, 청크 새로고침, `/500` 이동, 전역 재시도 정책, BE, WAF.

## 검증 방법

**완료 조건**: 서버가 실패하다 회복되면 누르지 않아도 다섯 화면이 열리고, 계속 실패하면 자동 요청이 3번에서 멈춘다.

1. **단위 테스트를 먼저 쓰고 실패를 확인한다** (가짜 타이머)
   - 5초 뒤 성공하면 내용이 보인다. 일반 조회와 무한 조회를 모두 본다.
   - 계속 500이면 자동 요청은 정확히 3번이고, 이후 시간이 지나도 늘지 않는다.
   - 부모가 다시 그려져도 횟수가 유지된다. `fallbackRender`를 되돌리면 실패하는지 확인한다.
   - 429는 자동 요청 0번이고 버튼으로 받는다. 렌더 오류에는 버튼이 없다.
   - 숨은 창에서는 보내지 않는다. 멈춘 뒤 창 복귀에는 1번만 보낸다.
   - 자동 시도가 실패해도 토스트가 늘지 않는다. 언마운트 뒤에는 요청이 없다.
2. **e2e**: `e2e/list-fetch-failure.spec.ts`에 피드와 댓글의 자동 회복, 세 번 뒤 멈춤과 버튼을 더한다. `failed-query-reentry`·`auth-tab-sync`·`page-a11y`도 돌린다.
3. **명령**: `pnpm type-check`, `pnpm test:related`, `pnpm lint`, `pnpm check:deps`, `pnpm check:docs`, 위 e2e 스펙.
4. **화면**: `browser-verification` skill대로 실패 → 안내 → 자동 회복을 모킹 환경에서 녹화해 보여 준다. 폰 폭과 다크 모드도 본다.
5. **PR**: `plan-verifier` 대조 → CI `check`·`e2e` 통과 → 병합 승인 → 배포 SHA 확인.

## 남은 것

- 운영 실패 빈도는 이 PR로 알 수 없다. 기록을 새로 모으는 일은 범위에 넣지 않는다.
- 서버 오류가 최상위까지 가면 `/500`으로 옮겨 원래 주소를 잃는 문제는 이번에 고치지 않는다.
