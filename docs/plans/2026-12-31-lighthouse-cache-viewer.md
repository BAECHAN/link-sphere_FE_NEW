# 봇 프로필 사진 1년 캐시와 사진 확대 코드 늦게 받기

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #912 · 2026-12-31 대조 · 이탈 0 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 계획에 없던 변경(필수): 확대 창 코드가 오기 전에 댓글 이미지를 두 번 누르면 히스토리 칸이 두 개 쌓여 두 번 닫아야 했다. 창 코드를 늦게 받게 하면서 생긴 문제라, 이미 열려 있으면 칸을 더 넣지 않게 막았다. 이를 위해 뒤로가기 오버레이 훅의 판정 함수를 내보냈다(훅의 동작은 그대로다)
- 계획에 없던 변경(보강): 확대 창 e2e를 한 번이 아니라 두 번 누르는 것으로 넓혔다. 위 문제를 이 테스트가 잡았다
- 계획에 없던 변경(보강): 문서 동기화 — `docs/BACK-NAVIGATION.md`에 직접 칸을 넣는 자리의 가드 안내와 시행착오, `docs/FCM-PUSH-NOTIFICATION.md`의 `RootLayout` 코드 예시
- 계획 서술 정정: 그림은 확대 코드를 화면이 나온 뒤에 받는 것처럼 그렸지만, 실제로는 앱이 처음 그릴 때 요청한다(피드가 보일 때까지 기다리지 않는다)

<!-- plan-result:end -->

> 운영 `/post`의 Lighthouse 경고 네 가지 가운데 우리가 고칠 수 있는 두 가지를 PR 하나로 고친다. 나머지는 그대로 두고 이유를 문서에 남긴다.

## Context

2026-12-31 사용자가 운영 `https://linksphere.click/post`를 자기 Chrome에서 Lighthouse로 재고 경고 네 가지의 원인과 조치를 물었다.

| 경고 | 확인한 원인 | 확인 방법 | 조치 |
| --- | --- | --- | --- |
| 캐시 기간: `/bots/*.webp` 47KB | `deploy.yml`의 "그 외 파일" 동기화가 `bots/`를 `--cache-control` 없이 올린다 | 운영 응답에 `cache-control` 없음(`curl -I`) | **고친다** |
| 캐시 기간: `cwr.js`, `i.ytimg.com` | AWS와 유튜브가 `max-age=7200`을 준다 | `curl -I` | 그대로 둔다 |
| 안 쓰는 JS 589KB | 521KB는 크롬 확장 프로그램, 44KB는 우리 `vendor` | 사용자 리포트 | `vendor`에서 확대 코드를 **뺀다** |
| 요청 사슬 1,730ms | 끝의 `post/{id}`는 카드 hover·focus의 미리 받기(`usePostCard.ts`의 `handlePrefetchDetail`). 측정 중 마우스가 카드 위에 있었다는 것은 추정이다 | 호출하는 곳 추적 | 그대로 둔다 |
| LCP 그림이 HTML에 없음 | 그림 주소가 글 목록 API 응답에 있다(서버가 HTML을 그리지 않는 앱) | 운영 HTML | 그대로 둔다 |

첫 로딩 JS·CSS의 운영 전송 크기(brotli)는 2026-11-16 184,101B에서 지금 212,733B로 늘었다. `vendor`는 75,584B → 90,758B다. 그 가운데
약 9KB가 `react-zoom-pan-pinch`다(12-19 #771에서 추가. 운영 `vendor`에서 그 구간을 잘라 내고 다시 압축한 차이라 추정값이다).
`RootLayout`이 `GlobalImageViewer`를 정적으로 import하고, `vite.config.ts`의 `manualChunks`가 이름 없는 패키지를 모두 `vendor`에 넣어서
사진을 누르지 않는 방문자도 받는다.

```mermaid
flowchart LR
    subgraph now["현재"]
      A1["첫 로딩<br/>앱 + 확대 코드"] --> A2["화면"]
    end
    subgraph next["개선 후"]
      B1["첫 로딩<br/>앱"] --> B2["화면"] --> B3["확대 코드를<br/>이어서 받음"]
    end
```

## 대화와 달라진 점

없음

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 고칠 범위 | 봇 사진 캐시 + 확대 코드 (**사용자**, 질문 12-31) | "캐시만"은 고르지 않았다 |
| LCP 경고 | 그대로 두고 이유를 기록 (**사용자**, 대화 12-31 "냅두자") | 실사용자 LCP p75 2.13초(`docs/RUM.md` §9, 11월, 130건)로 web.dev 권장 2.5초 안이다. SSR은 HTML을 만드는 서버와 라우팅·로그인·캐시 재설계가 필요하다. API를 HTML에서 먼저 부르는 방법은 경고가 남고, 로그인한 사람은 인증 복원을 기다려 효과가 작다 |
| 봇 사진 캐시 값 | `public, max-age=31536000, immutable` (Claude) | `assets/`·`fonts/`·`og-thumbnails/`와 같다. 사진을 바꿀 때 새 이름을 쓰는 규칙이 이미 BE `docs/RSS-FEED-BOT.md`에 있다. 파일 이름에 해시를 넣는 안은 운영 DB의 주소까지 바꿔야 해 기각 |
| 옛 봇 사진 정리 | `--delete`에서 빼고, 자동 정리(`PRUNE_PREFIXES`)에는 넣지 않는다 (Claude) | 옛 사진은 한 장 25KB이고 바꾸는 일이 드물다 |
| 확대 코드를 받는 때 | 첫 렌더 뒤 이어서 받는다 (Claude, 질문에서 설명한 방식) | 새 훅이나 부품 없이 `RootLayout.tsx`의 `LoginDialog`와 같은 `lazy` + `<Suspense fallback={null}>`를 쓴다. 누를 때 받는 안은 누를 때마다 처음 한 번은 늦어 기각 |
| "새로운 기능" 화면 | 올리지 않는다 (Claude) | 새로 쓸 수 있게 되는 기능이 없다 |

**위험 관리**

- **사진을 누를 때 코드가 아직 안 왔으면** 창이 도착한 뒤에 열린다. 열림 상태는 히스토리에 있어 누른 것이 사라지지 않는다. e2e로 확인한다.
- **같은 이름으로 봇 사진을 덮으면** 브라우저에 최대 1년 옛 사진이 남는다. `deploy.yml` 주석과 문서에 적는다.
- **속도 향상은 약속하지 않는다.** 비슷한 크기의 `zod`를 뺐을 때 차이가 측정 오차 안이었다(`docs/PERFORMANCE.md` "첫 로딩 JS").

## 세부 계획

작업 전 새 워크트리를 만든다(`worktree-procedure` skill). 순서는 실패하는 테스트 → 수정 → 문서다.

| 위치 | 변경 내용 |
| --- | --- |
| `src/test/scripts/deploy-workflow.test.ts` | `bots/` 동기화가 1년 캐시로 있고, `--delete` 동기화보다 앞이며, `--delete` 동기화가 `bots/*`를 제외하는지 확인하는 테스트를 더한다 |
| `.github/workflows/deploy.yml` "Upload to S3" | `fonts/` 다음에 `dist/bots/` 동기화를 1년 캐시로 더하고, `--delete` 동기화에 `--exclude "bots/*"`를 더한다. 새 이름 규칙을 주석으로 적는다 |
| `src/app/routes/layouts/RootLayout.tsx` | `GlobalImageViewer`를 `lazy`로 바꾸고 자체 `<Suspense fallback={null}>`로 감싼다 |
| `vite.config.ts` `manualChunks` | `undefined`를 돌려주는 패키지 목록에 `react-zoom-pan-pinch`를 더한다. 이것이 없으면 `lazy`로 바꿔도 `vendor`에 남는다 |
| `e2e/image-viewer-zoom.spec.ts` | 확대 창 모듈을 붙잡아 둔 채 사진을 누르고, 풀면 창이 열리고 한 번에 닫히는지 보는 테스트 1개 |
| `docs/PERFORMANCE.md` | 이번 측정의 원인 표, 전후 크기, LCP를 그대로 둔 이유와 다시 검토할 조건(p75 2.5초 초과, 검색 유입이 중요해질 때), 시크릿 창에서 재는 법 |
| `docs/CACHE-STRATEGY.md`, `docs/DEPLOY.md` | `bots/` 캐시 규칙을 더하고, 밀린 `deploy.yml` 줄 번호를 맞춘다 |
| `docs/BACK-NAVIGATION.md` | "로그인 창만 지연 로딩"이라는 서술과 `RootLayout.tsx` 줄 번호를 맞춘다 |
| `CHANGELOG.md` | `[Unreleased]`에 항목을 더한다(`changelog-format`·`changelog-release` skill) |
| `docs/plans/2026-12-31-lighthouse-cache-viewer.md`(신규) | 이 계획의 사본. `pnpm docs:index`로 색인을 다시 만든다 |

## 영향 범위

- **화면**: 사진 확대를 여는 곳(글쓴이 사진, 댓글 이미지)의 동작과 모양은 같다. 첫 화면 직후에 누를 때만 조금 늦을 수 있다.
- **바꾸지 않는 것**: `packages/ui`(그래서 changeset이 없다), API와 DB, BE·infra 저장소, 다른 파일의 캐시 헤더, 카드 hover 미리 받기.
- **배포 순서**: FE 배포 한 번으로 끝난다. 봇 사진은 배포 때 새 헤더로 다시 올라가고 CloudFront 캐시는 `/*` 무효화로 비워진다.

## 검증 방법

**완료 조건**: 운영의 봇 사진 세 장에 1년 캐시가 붙고, 운영 첫 로딩 파일에 확대 라이브러리가 없으며, 사진 확대가 전처럼 동작한다.

1. `deploy-workflow.test.ts`를 고치기 전에 돌려 실패 출력을 남기고, 고친 뒤 통과를 본다.
2. `CI=true pnpm build`를 전후로 돌린다. `dist/index.html`이 가리키는 JS에 `react-transform-wrapper` 문자열이 있음 → 없음을 확인하고, brotli 합계를 비교한다. 줄지 않으면 멈추고 알린다.
3. `pnpm type-check`, `pnpm test:related`, `pnpm lint`, `pnpm check:deps`, `pnpm check:docs`를 돌린다.
4. `pnpm test:e2e e2e/image-viewer-zoom.spec.ts e2e/image-viewer-zoom.mobile.spec.ts`를 돌린다.
5. 빌드 결과를 띄워 글쓴이 사진과 댓글 이미지를 열고 닫는 화면을 녹화해 보여 준다(`browser-verification` skill).
6. `plan-verifier`로 대조하고 PR을 연다. CI의 `check`·`e2e`·`lighthouse` 결과를 확인한다.
7. 병합은 사용자 승인을 받는다. 배포 성공을 확인한 뒤 `curl -I`로 봇 사진 세 장의 헤더를, `curl`로 운영 첫 로딩 크기를 다시 잰다.

## 남은 것

- 진입 청크도 39,161B → 51,365B로 늘었다. 원인은 추적하지 않았고 이번 범위가 아니다. 크기 상한을 CI로 강제하는 안은 이미 하지 않기로 했으므로 다시 제안하지 않는다.
