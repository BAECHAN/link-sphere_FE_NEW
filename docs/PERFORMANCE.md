# 성능 측정 가이드

이 문서는 Lighthouse 측정을 재현하는 절차 문서(how-to)다. "왜 이 방식을 골랐는가"는
`docs/DECISIONS.md`(LHCI assertion 단계, 2026-11-25 "피드 외부 썸네일"), "무엇을 언제
바꿨는가"는 `docs/plans/2026-09-25-lighthouse-perf.md`(계획)와 `CHANGELOG.md`를 본다.
실사용자(필드) 데이터는 이 문서가 아니라 [`docs/RUM.md`](RUM.md)에서 다룬다.

## 개요

- 도구: [`@lhci/cli`](https://github.com/GoogleChrome/lighthouse-ci)(Lighthouse CI). 로컬과
  GitHub Actions CI가 같은 설정 파일을 공유한다.
- 측정 대상은 **이 브랜치의 빌드 결과물**이다(`vite preview`로 로컬에서 서빙) — 배포된
  프로덕션이 아니다. 프로덕션 자체를 재려면 "프로덕션 재측정" 절을 본다.
- 5회 측정 후 중앙값을 쓴다(Best Practices 판정만 5회 중 가장 좋은 실행 — 아래 "CI 게이트"). Lighthouse 공식
  variability 문서: _"5회 실행의 중앙값 점수가 1회보다 2배 안정적이다"_(번역, [출처](https://github.com/GoogleChrome/lighthouse/blob/main/docs/variability.md)).
- assertion은 Best Practices만 `error`(`minScore: 0.9`)이고 나머지는 `warn`이다. 기준 미달이면 job이 실패하지만
  필수 체크가 아니라 병합은 막히지 않는다 — 상세는 아래 "CI 게이트", 처음 전부 `warn`으로 둔 근거는
  `docs/DECISIONS.md`를 본다.

## 빠른 시작

```bash
SKIP_CSP_INJECTION=1 pnpm build   # dist/를 만든다 (lighthouserc.cjs가 이걸 서빙해서 잰다). CSP 주입은 건너뛴다 — 아래 "자주 발생하는 문제"
pnpm perf:lh                      # 공개 페이지 4개 × 5회, 데스크톱 프리셋
```

`pnpm perf:lh`는 내부적으로 `vite preview --port 4173 --strictPort`로 서버를 직접
띄웠다 끄므로, 미리 `pnpm preview`를 따로 실행해둘 필요는 없다(포트가 이미 쓰이고
있으면 `--strictPort` 때문에 명확히 실패한다).

측정이 끝나면 각 URL·실행마다의 리포트 링크가 콘솔에 출력된다
(`upload.target: 'temporary-public-storage'` — 며칠 후 자동 삭제되는 임시 링크다).

## 측정 URL

| 분류        | URL                                                           | 설정 파일               |
| ----------- | ------------------------------------------------------------- | ----------------------- |
| 공개        | `/post`, `/post/:id`, `/auth/login`, `/auth/sign-up`          | `lighthouserc.cjs`      |
| 로그인 필요 | `/post/submit`, `/post/edit/:id`, `/bookmark`, `/my/comments` | `lighthouserc.auth.cjs` |

`:id`는 측정 전용으로 tester_new_999 계정이 등록한 고정 게시글(공개,
`https://tech.kakao.com/`, id `06ec0958-a33c-4c3f-81f6-0481badbbeb7`)이다 — 존재가
보장된 ID가 없어 한 번 뺐던 것을 2026-09-26 이 게시글을 만들어 해소했다. 처음엔
`https://www.inflearn.com/`로 등록했으나 BE 스크래퍼가 이 URL을 일본어로 긁어오는
문제가 반복돼(원인 미확정) 같은 게시글 ID를 유지한 채 URL만 안정적으로 한국어로
스크랩되는 `tech.kakao.com`으로 바꿨다. 이 게시글은 지우지 않는다(지우면 두 설정
파일이 다시 깨진다).

## 로그인 필요 페이지 측정

```bash
export LH_TEST_PASSWORD='...'   # 대화로만 받고 파일에 남기지 않는다
SKIP_CSP_INJECTION=1 pnpm build
pnpm perf:lh:auth
```

- 테스트 계정은 `tester_new_999@example.com`을 쓴다. README `## 데모 계정`의
  계정(비밀번호가 공개된 공유 계정)이 아니다 — 이유는
  `.claude/skills/browser-verification/SKILL.md`의 "로그인 계정" 절과 같다(정정,
  2026-09-29: `docs/TESTING.md`에는 자체 "로그인 계정" 절이 없고, 그 문서도 같은
  skill 파일의 절을 가리킨다).
- 로그인은 `scripts/lighthouse-login.cjs`(LHCI의 `puppeteerScript`)가 자동으로 한다.
  이미 로그인 상태(`has-session` localStorage 플래그가 살아있는 상태로 재실행)면 조용히 건너뛴다.
- `disableStorageReset: true`로 5회 실행 내내 세션 쿠키를 유지한다 — 꺼두면 매
  실행마다 `/auth/refresh`를 한 번씩 더 타서 순수 페이지 성능과 무관한 지연이 섞인다.

## 프로덕션 재측정

배포 후 실제 체감 성능을 확인할 때는 프로덕션 URL을 직접 넘기고, 로컬 설정 파일은 `--no-lighthouserc`로
끈다 — `startServerCommand`가 로컬 빌드를 서빙하는 용도라 프로덕션에는 안 맞는다:

```bash
npx lhci collect --no-lighthouserc --url=https://linksphere.click/post \
  --numberOfRuns=5 --settings.preset=desktop
```

- `--no-lighthouserc`를 빼면 레포 루트에서 실행할 때 `lighthouserc.cjs`가 자동으로 읽혀 `startServerCommand`
  (`vite preview`)·RUM 차단(`blockedUrlPatterns`)·프리셋이 그대로 적용된다(설치본 `@lhci/utils` 0.18.0의
  `lighthouserc.js` 안 `RC_FILE_NAMES`·`hasOptedOutOfRcDetection`, `@lhci/cli` 0.18.0의 `cli.js` 안
  `createYargsConfigArguments`). 환경변수 `LHCI_NO_LIGHTHOUSERC=1`도 같은 효과다.
- 프리셋은 `--settings.preset`으로 넘긴다. `collect`가 Lighthouse에 넘기는 건 `settings` 옵션뿐이라
  (`@lhci/cli` 0.18.0의 `collect/collect.js` 안 `runOnUrl`) `--preset=desktop`은 오류 없이 무시되고,
  설정 파일도 끈 상태면 Lighthouse 기본값(모바일)으로 잰다.

모바일(느린 4G) 프리셋으로 재려면 [PageSpeed Insights](https://pagespeed.web.dev/)를
직접 쓰는 편이 더 간단하다 — Lighthouse 코어와 같은 엔진이고 모바일 스로틀링·CrUX
필드 데이터 유무까지 한 화면에서 보여준다.

## CI 게이트

`.github/workflows/ci.yml`의 `lighthouse` job이 PR마다 공개 페이지 4개를 측정한다.

- **기준**: Best Practices만 `error`(`minScore: 0.9`)이고 나머지는 `warn`이다. 0.9는 가중치 1짜리 감사 2개까지는
  통과하고, 3·5짜리(`paste-preventing-inputs`·`deprecations`·`third-party-cookies` 등)는 하나만 실패해도 걸리는
  선이다. 기준 미달이면 job이 실패하지만(로컬 `pnpm perf:lh`도 종료 코드 1), 필수 체크가 아니라 병합은 막히지
  않는다. 처음엔 전부 `warn`이었는데(`docs/DECISIONS.md` 2026-09-26), Best Practices는 통과/실패형 감사라 타이밍
  지표 같은 노이즈가 없어 2026-10-26에 이 항목만 올렸다(`docs/plans/2026-10-26-lighthouse-best-practices.md`).
- **흔들림 격리**: PR 코드와 무관한 감점으로 빨간 ✗가 뜨지 않게 두 가지를 둔다(2026-10-26, PR #416의 CI에서
  코드는 그대로인데 `/post`가 첫 실행 0.93, 재실행 0.96으로 갈렸다).
  - Best Practices만 5회 중 가장 좋은 실행으로 판정한다(`aggregationMethod: 'optimistic'`). 다른 단언이 쓰는
    `median-run`은 성능 지표가 중간인 실행 하나의 점수를 그대로 써서, 간헐적인 콘솔 에러가 그 실행에 걸리느냐로
    결과가 갈렸다. 5회 내내 나는 문제는 그대로 잡힌다.
  - CloudWatch RUM 전송(`dataplane.rum.ap-northeast-1…`)을 `blockedUrlPatterns`로 막는다. RUM 허용 도메인에
    localhost가 없어 CI에서는 전송이 400으로 거절되고 그 콘솔 에러가 감점이 됐다. 차단된 요청은 Lighthouse가 콘솔
    에러로 세지 않는다. RUM 스크립트 자체는 실제 사용자도 받는 비용이라 막지 않는다.
  - 근거: Lighthouse CI 문서는 결과가 흔들리면 _"외부 의존을 피하라(광고, YouTube 임베드, 애널리틱스 같은 가변적인
    서드파티 연동을 끈다)"_ (번역, [troubleshooting.md](https://github.com/GoogleChrome/lighthouse-ci/blob/main/docs/troubleshooting.md))고
    권한다. 기준(0.9)을 낮추는 방법은 진짜 회귀까지 가려 쓰지 않았다.
  - 남는 흔들림: CI 빌드가 운영 API의 실제 피드를 그리므로, 응답에 `Set-Cookie`를 싣는 외부 썸네일이 피드 첫
    화면에 있으면 `inspector-issues`(가중치 1)가 깎인다(2026-10-26 `skills.sh/og.jpeg`). 2026-11-25부터 목록 카드는
    사본이 있으면 같은 출처(`/og-thumbnails/`, `Set-Cookie` 없음)에서 받으므로, 사본이 없는 글이 첫 화면에 올 때만 남는다
    (아래 "피드 썸네일 사본").
  - 남는 감점: 상세 페이지는 조회 기록 요청(`…/view`)도 막는다(측정이 운영 조회수에 섞이지 않게, `lighthouserc.cjs`).
    막힌 요청을 앱의 transport가 `API 요청 실패`로 `console.error`에 남겨(`src/shared/api/client.ts`) 5회 모두
    `errors-in-console`(가중치 1)이 깎이고 Best Practices가 96이 된다. Lighthouse가 무시하는 것은 브라우저의 차단
    메시지(`ERR_BLOCKED_BY_CLIENT.Inspector`)뿐이다. 운영에서는 막지 않는 요청이라 사용자 문제는 아니다(2026-11-12
    #607·2026-11-25 #687 CI 결과. 그 실행에서 실패한 API 요청이 `…/view` 하나뿐이라 둘을 이었다).
- **결과 보기**: `scripts/lighthouse-report.js`가 페이지별 4개 카테고리 중앙값, 기준을 못 넘은 항목, 실행 과반에서
  실패한 Best Practices 감사를 표로 만들어 PR 댓글 1개(다시 push하면 갱신)와 job Step Summary에 싣는다. 로컬에서는
  `pnpm perf:lh` 뒤 `node scripts/lighthouse-report.js`로 같은 표를 본다.
- **리포트 보관**: 원본 JSON·HTML은 job 아티팩트 `lighthouse-report`(30일)에 있다. `.lighthouseci/`가 숨김 폴더라
  `include-hidden-files: true` 없이는 업로드가 통째로 빠졌다(2026-10-26 이전 run 전부). 댓글의 리포트 링크는 LHCI
  임시 저장소라 며칠 뒤 지워진다.
- **CI가 못 보는 것**: 빈 프로필로 재므로 측정자 쿠키 저장소에 따라 달라지는 감점(아래 "Best Practices 77점 사례")은
  재현되지 않는다. 엔진은 `@lhci/cli` 0.18.0에 묶인 Lighthouse 13.9.0이다(2026-12-19. #618부터 쓴 0.16.x는
  13.6.0, 그 전 0.15.1은 12.6.1이었다). 측정하는 Lighthouse 버전이 다르면 점수가 조금 다를 수 있다(13은 Best Practices에서
  `viewport`·`font-size`를 뺐다).
- **로그인 필요 페이지는 CI에 없다** — 테스트 계정 비밀번호를 GitHub Actions secret으로 등록하는 별도 절차가 필요해
  넣지 않았다(추가하려면 `LH_TEST_PASSWORD`를 레포 secret으로 등록하고 `lighthouserc.auth.cjs`로 job을 하나 더 두면
  된다).

## 실측 결과

### 코드 변경 전후 비교 (직접 측정, 2026-09-26)

`pnpm build` 결과물(`dist/`, `dist/stats.html` — 이 번들 분석 리포트는 2026-10-14부터 로컬 빌드에서만 만들어지고 CI·배포 빌드에는 없다, `vite.config.ts`)을 이 PR의 각 커밋 전후로 직접 비교해서 잰
값이다 — 추정이 아니라 실제 빌드 산출물 크기다. 재현 절차: `pnpm build` 후
`ls -la dist/assets/js/`와 `grep -o 'href="[^"]*"' dist/index.html`로 modulepreload 목록을
확인한다.

**JS 청크 크기**

| 청크                           | 이전                     | 이후                                             | 비고                                                                                            |
| ------------------------------ | ------------------------ | ------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| `vendor`                       | 413.32 KB                | 335.48 KB                                        | Firebase를 별도 청크로 분리하며 그만큼 줄었다                                                   |
| `firebase-vendor`(신규)        | 없음(vendor에 포함)      | 77.66 KB, `index.html` modulepreload 목록에 없음 | 로그인 상태에서만 동적 import되므로 비로그인 방문자는 아예 안 받는다                            |
| `form-vendor`(react-hook-form) | 86.77 KB(zod 포함)       | 30.40 KB                                         | zod를 별도 청크로 뺐다                                                                          |
| `zod-vendor`(신규)             | 없음(form-vendor에 포함) | 56.12 KB, 여전히 modulepreload 목록에 있음       | entities 스키마가 zod를 필요로 해 폼이 없는 페이지도 여전히 받는다(form-vendor와는 분리됐을 뿐) |
| 진입 청크(`index-*.js`)        | 105.52 KB                | 101.45 KB                                        | `LoginDialog`를 정적 렌더에서 뺐다                                                              |

정정(2026-10-28): `zod-vendor` 행의 이유는 틀렸다. entities에는 응답 스키마 검증이 없었고, 첫 로딩 그래프에 있는
`shared/types/common.type.ts`의 쓰이지 않는 스키마 하나가 zod를 끌어오고 있었다. 이 스키마는 아래 "첫 로딩 JS" 절에서
지웠다. `LoginDialog`도 lazy로 바꾼 뒤 항상 렌더해, 열지 않아도 첫 렌더에서 청크를 받는다. 처음 열 때 받게 바꾸는 안을
재 봤지만 LCP 이득이 없어 그대로 뒀다(같은 절).

**폰트 로딩**

| 항목                 | 이전                                                      | 이후                                                                                    |
| -------------------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| 방식                 | 정적 굵기별 subset 9종                                    | 가변 폰트 + unicode-range 92분할(Pretendard 공식 dynamic subset)                        |
| `<link rel=preload>` | 4종, 약 1.07MB                                            | 92개 중 19개(선별), 약 480KB — 2026-10-27 5개로 줄였다, 아래 "폰트 preload 유지보수" 절 |
| 실제 전송량(첫 로딩) | preload된 4종 전부(약 1.07MB), 실제 쓰는 굵기·글자와 무관 | 화면에 실제 쓰인 글자만큼만, 파일당 약 20~40KB                                          |
| 외부 요청            | `fonts.googleapis.com`(Inter, 렌더 차단) + preconnect 2개 | 없음                                                                                    |

**LCP 후보 이미지**

| 항목                                      | 이전                                 | 이후                                                                                |
| ----------------------------------------- | ------------------------------------ | ----------------------------------------------------------------------------------- |
| 피드(`/post`) 목록 첫 행(최대 3장) 썸네일 | `loading="lazy"`, 우선순위 힌트 없음 | `loading="eager"` + `fetchPriority="high"`                                          |
| 상세 페이지 카드 썸네일                   | `loading="lazy"`, 우선순위 힌트 없음 | `loading="eager"` + `fetchPriority="high"`(2026-10-26, 아래 "LCP 데이터 요청 시점") |
| 나머지 썸네일                             | `loading="lazy"`                     | 변경 없음(그대로 lazy)                                                              |

### Lighthouse 지표

| 시점                                         | 대상                              | Performance | LCP       | FCP      | Speed Index | CLS      | 비고                                                                                                                     |
| -------------------------------------------- | --------------------------------- | ----------- | --------- | -------- | ----------- | -------- | ------------------------------------------------------------------------------------------------------------------------ |
| 2026-09-25(개선 전)                          | 프로덕션 `/post`, 데스크톱        | —           | 2.3s      | 0.9s     | 2.9s        | —        | 사용자 제공 Lighthouse 13.4.1 리포트(일부 잘림)                                                                          |
| 2026-09-26(개선 전)                          | 프로덕션 `/post`, 모바일(느린 4G) | 65          | 9.4s      | 2.6s     | 6.2s        | 0.062    | PageSpeed Insights 실측                                                                                                  |
| 2026-09-26(PR #195 배포 후, preload 적용 전) | 프로덕션 `/post`, 데스크톱        | 94          | 1.5s      | 0.8s     | 1.4s        | 0.014    | PageSpeed Insights 실측 — 개선됨                                                                                         |
| 2026-09-26(PR #195 배포 후, preload 적용 전) | 프로덕션 `/post`, 모바일(느린 4G) | 61          | **11.0s** | **4.8s** | 5.5s        | 0.062    | PageSpeed Insights 실측 — **LCP·FCP 악화**(원인: 아래 "폰트 preload 유지보수" 절)                                        |
| 2026-09-26(PR #198 배포 후, preload 적용)    | 프로덕션 `/post`, 모바일(느린 4G) | **70**      | **5.7s**  | **2.4s** | 6.4s        | **0.01** | PageSpeed Insights 실측 — 회귀 전(65/9.4s)보다도 더 좋아짐. 폰트 요청 19개가 전부 343~346ms 안에 동시 시작되는 것도 확인 |

데스크톱은 개선됐지만 모바일(느린 4G)은 폰트 preload가 없어 오히려 나빠졌다가(원인·대응은
아래 "폰트 preload 유지보수" 절), preload 반영 후 재측정에서 회귀 전보다도 더
좋아졌다. 위 "코드 변경 전후 비교"는 애초에 왜 개선을 기대했는지의 근거였을 뿐, 실제
모바일 결과는 그 예상과 한 번 어긋났다가(폰트 fan-out을 놓침) 이번 preload로 바로잡혔다.
계획 대비 구현 전체 대조는 `docs/plans/2026-09-25-lighthouse-perf.md`와 PR 본문의
"계획 대비 구현"을 본다.

### 폰트 preload 비교 (직접 측정, 2026-10-27)

main(307c83f0) 빌드 하나를 복사해 `index.html`의 preload 목록만 바꾼 사본 3개를 만들었다(`diff -rq`로 `index.html`만
다른 것을 확인). A는 그때까지의 19개, M은 87~91번 5개, D는 preload 없음이다. 사본마다 `vite preview`를 띄우고 Lighthouse
12.6.1 Node API로 `/post`와 상세 고정 글을 쟀다. 설정은 모바일(기본)·데스크톱 프리셋 × `throttlingMethod`
`simulate`(PageSpeed Insights와 같은 방식)·`devtools` 4개이고, RUM 전송만 막았다. A→M→D를 한 라운드로 번갈아 5라운드
돌리고, 판정이 애매했던 5개 설정(데스크톱 4개, `/post` 모바일 simulate)은 8라운드를 더 돌렸다.

운영 피드의 첫 글이 측정 중에 바뀌어 묶음끼리 LCP가 2~4초 달랐다. 그래서 그룹 중앙값끼리 빼지 않고, 같은 라운드 안의
차이(M−A, D−A)를 모아 그 중앙값을 봤다. max(100ms, A의 5%) 안이면 노이즈다. 괄호는 A보다 느렸던 짝의 수다.

| 페이지 · 기기 · 방식          | A LCP    | M ΔLCP             | M ΔFCP       | D ΔLCP        | D ΔFCP           |
| ----------------------------- | -------- | ------------------ | ------------ | ------------- | ---------------- |
| `/post` · 모바일 · simulate   | 12,067ms | −1,533 (3/11)      | −1 (4/11)    | −1,619 (4/12) | **+446 (11/12)** |
| `/post` · 모바일 · devtools   | 10,564ms | −1,589 (0/3)       | −2,182 (0/3) | −1,563 (0/4)  | −3,022 (0/4)     |
| `/post` · 데스크톱 · simulate | 1,556ms  | −242 (4/12)        | 0 (5/12)     | −136 (4/12)   | **+120 (12/12)** |
| `/post` · 데스크톱 · devtools | 683ms    | −153 (2/13)        | −6 (4/13)    | −44 (3/12)    | −9 (2/12)        |
| 상세 · 모바일 · simulate      | 7,142ms  | −1,877 (0/4)       | −7 (1/4)     | −1,774 (0/4)  | **+444 (4/4)**   |
| 상세 · 모바일 · devtools      | 8,717ms  | −2,119 (0/4)       | −2,145 (0/4) | −2,205 (0/3)  | −3,024 (0/3)     |
| 상세 · 데스크톱 · simulate    | 1,411ms  | −303 (0/12)        | 0 (2/12)     | −304 (0/12)   | **+119 (12/12)** |
| 상세 · 데스크톱 · devtools    | 508ms    | +31 (7/12, 노이즈) | −8 (0/12)    | +12 (6/12)    | −11 (0/12)       |

- **M**: 8개 조합 어디서도 나빠지지 않았다. CLS는 최대 0.060(A 0.062). 받은 폰트는 `/post` 모바일 21개·548KB →
  12~13개·317~343KB, 상세 모바일 19개·486KB → 7개·182KB였다.
- **D**: simulate에서 FCP가 4개 조합 모두 0.12~0.45초 늦었고, devtools 모바일에서는 반대로 약 3초 빨랐다. 두 방식의
  결론이 엇갈려 뺐다. simulate는 Lighthouse가 요청 의존 관계로 시간을 다시 계산하는 방식이라, CSS를 읽은 뒤에야
  발견되는 조각의 대기가 그대로 드러난 것으로 보인다(해석, 따로 검증하지 않았다).
- 그룹 중앙값으로 판정해도 결론(M 후보, D 제외)은 같았다. 처음 5회만으로는 상세 · 데스크톱 · devtools의 M LCP가
  +266ms로 걸렸는데, 추가 라운드까지 합치면 +24ms였다. 처음 120회 중 14회(프로토콜 타임아웃, NO_FCP, LCP가 썸네일이
  아닌 실행)는 버렸고, 추가 120회에서 버린 실행은 없었다.
- 첫 방문 녹화(Playwright, 모바일 감속)에서 `/post` 본문은 A 6.5초 → M 4.1초, 상세 본문은 6.5초 → 4.5초에 떴다. 두
  변형 모두 글꼴이 바뀌는 순간은 눈에 띄지 않았다.
- 한계: 로컬 `vite preview`는 HTTP/1.1이고 운영은 CloudFront HTTP/2다. 모바일 devtools는 유효한 짝이 3~4개뿐이다.

### 폰트 preload 운영 재측정 (직접 측정, 2026-10-27)

5개로 줄인 배포(#425) 뒤 운영을 다시 쟀다. Playwright Chromium으로 A와 M을 번갈아 열었다. A는 배포본 HTML에 빠진
preload 14개를 `page.route`로 다시 끼운 사본이고, M은 배포본 그대로다. 캐시를 끄고 RUM 전송은 막았다. 모바일 조건은
위 "LCP 데이터 요청 시점"과 같다. 유효한 3라운드의 중앙값이다. 4·5라운드는 운영 방화벽의 요청 빈도 제한에 걸려 버렸다.

| 페이지 · 기기      | FCP A → M       | LCP A → M                          | 받은 폰트 A → M         |
| ------------------ | --------------- | ---------------------------------- | ----------------------- |
| `/post` · 모바일   | 4,820 → 2,756ms | 5,908 → 4,428ms                    | 21개 541KB → 13개 339KB |
| 상세 · 모바일      | 4,720 → 2,736ms | 5,620 → 3,936ms                    | 19개 480KB → 7개 179KB  |
| `/post` · 데스크톱 | 276 → 228ms     | 764 → 632ms(짝 중앙값 −64, 노이즈) | 22개 576KB → 15개 399KB |
| 상세 · 데스크톱    | 268 → 220ms     | 544 → 460ms(짝 중앙값 −52, 노이즈) | 19개 480KB → 9개 228KB  |

같은 날 22:50 KST쯤 운영 Lighthouse 12.6.1(모바일 simulate)도 3회 재서 중앙값을 남긴다. PageSpeed Insights API가 할당량 초과라 로컬
Node API로 대신했다. 같은 조건의 적용 전 값이 없어 절대값만 남긴다.

| 페이지  | 점수 | FCP     | LCP      | CLS | 받은 폰트  |
| ------- | ---- | ------- | -------- | --- | ---------- |
| `/post` | 73   | 1,818ms | 10,130ms | 0   | 13개 345KB |
| 상세    | 83   | 1,697ms | 4,646ms  | 0   | 7개 182KB  |

### 폰트 preload 유지보수

`index.html`은 Pretendard dynamic-subset 조각 92개 중 **87~91번 5개**만 preload한다. 공개 페이지 4개(`/post`, 상세,
로그인, 회원가입)를 데스크톱·모바일로 preload 없이 열었을 때 8개 조합이 모두 요청한 조각이 이 5개였다(2026-10-26,
운영 HTML의 preload를 Playwright로 지우고 잰 요청 기록). 나머지는 화면에 그 글자가 나올 때 CSS의 `unicode-range`대로
받는다.

경위:

- 2026-09-26 preload 없이 배포하자 PSI 모바일에서 `/post` LCP가 9.4s→11.0s, FCP가 2.6s→4.8s로 나빠졌다. 조각
  20개가 CSS 파싱 뒤에야 두 웨이브로 요청됐다. 그래서 최근 300개 게시글의 글자 합집합으로 조각을 골라(당시 스크립트
  `scripts/compute-font-preload-chunks.js`) 19개를 preload했다.
- 2026-10-26 요청 단위로 다시 재보니 19개 중 7개(42·73·75·77·78·79·80번)는 어느 공개 페이지에서도 요청되지 않았고,
  나머지도 페이지마다 달랐다. 위 "폰트 preload 비교"에서 5개로 줄인 M이 두 측정 방식 모두에서 19개보다 나빠지지
  않아 바꿨다(2026-10-27, 계획 `docs/plans/2026-10-26-lcp-prefetch-font-preload.md`). 게시글 합집합 스크립트는 고르는
  기준이 달라 지웠다.

**다시 고를 때**: 폰트 버전을 올리거나(조각 번호·범위가 바뀔 수 있다, `docs/DEPLOY.md` 6번), 공개 페이지의 고정 문구가
크게 바뀌거나, 모바일 FCP·LCP가 다시 나빠졌을 때 한다.

1. 공개 페이지 4개를 데스크톱(1350×940)·모바일(412×823) 새 컨텍스트로 연다. 문서 응답을 `page.route`로 받아 폰트
   `rel="preload"` 태그를 지운 HTML을 돌려준다.
2. 페이지가 안정될 때까지 기다린 뒤 `PretendardVariable.subset.<번호>.woff2` 요청 번호를 조합마다 모은다.
3. 8개 조합 모두에 나온 번호만 preload한다. 일부 페이지에만 나오는 조각은 넣지 않는다.
4. 바꾼 뒤에는 위 "폰트 preload 비교"처럼 simulate·devtools 두 방식으로 이전 목록과 번갈아 재서 나빠지지 않았는지 본다.

- **자동 드리프트 감시는 만들지 않는다**(2026-09-26 결정, 매번 자동 실행되는 파이프라인을 늘리지 않는다). 필요해지면
  `openapi-drift-check.yml` + `scripts/check-openapi-drift.js` 형태(매일 cron, GitHub 이슈로만 보고, PR을 막지 않음)로
  위 1~3을 돌려 `index.html`과 다른지 확인하면 된다.
- **선례를 따라간 게 아니라 직접 내린 판단이다.** 당근마켓 검색 결과 페이지
  (`/kr/search/buy-sell/`, 우리 피드와 같은 "다양한 글이 섞인 목록" 구조)를 2026-09-26
  직접 재보니, 폰트 요청 17개·preload 0개로 우리와 같은 상태였고, 모바일 Performance
  49점·LCP 21.9s로 **우리보다 더 나빴다**. 즉 "당근도 이렇게 하니까 문제없다"는
  근거로 쓸 수 없다 — 이 페이지 유형(다양한 텍스트가 섞인 피드)에서 dynamic subset을
  preload 없이 쓰는 건 업계에서도 안 풀린 문제로 보이고, 우리는 여기서 선례를
  따라가는 대신 직접 풀기로 했다.

### LCP 데이터 요청 시점 (직접 측정, 2026-10-26)

피드와 상세 모두 LCP 요소는 외부 og 썸네일(IMG)이었다. 그 썸네일 주소는 게시글 API 응답에 들어 있다.
그런데 게시글 요청은 lazy 페이지 청크가 도착해 렌더된 뒤에야 나가서, 청크 다운로드 → API → 썸네일이
차례로 이어졌다.

측정 방법은 운영 대상 Playwright Chromium이다. 캐시를 끈 새 페이지에서 `PerformanceObserver('largest-contentful-paint')`와
Resource Timing을 모았다. 모바일은 CDP `Network.emulateNetworkConditions`(지연 150ms, 1.44Mbps)와 CPU 4배 감속,
412×823 조건이다. RUM 전송은 차단했다.

| 관찰(적용 전)                            | 모바일                       | 데스크톱       |
| ---------------------------------------- | ---------------------------- | -------------- |
| `/post` 카테고리 요청 시작(라우트에서)   | 4,734ms                      | 241ms          |
| `/post` 게시글 목록 요청 시작(청크 안)   | 5,273ms                      | 338ms          |
| 상세: 페이지 청크 → `GET /post/:id` 시작 | 청크 4,727~5,329 → API 5,343 | 177~312 → 315  |
| `/post` FCP → LCP                        | 4.7s → 8.2s                  | LCP 0.48~0.70s |

- **바꾼 것**: 피드·상세 라우트가 페이지 청크를 요청하는 같은 렌더에서 목록 첫 페이지·상세·댓글을 요청한다.
  그 경위는 [`SEARCH.md`](SEARCH.md) §10 2026-10-26 항목과 [`POST.md`](POST.md) "상세"에 있다. 아울러 상세 썸네일을
  위 "LCP 후보 이미지" 표대로 우선 로딩한다. web.dev는 _"LCP 이미지는 절대 lazy-load하지 마라"_
  (번역, [Optimize LCP](https://web.dev/articles/optimize-lcp))고 쓴다.
- **기대 효과(추정)**: API 시작이 `/post`는 모바일 약 0.5s·데스크톱 약 0.1s, 상세는 0.2~0.35s 앞당겨진다.
  모바일 LCP는 여전히 썸네일 다운로드(227KB PNG, 2.7~3.5s)와 폰트 바이트가 지배한다.
- **적용 후 운영 재측정**(2026-10-26 KST, PR #421 병합 직전과 배포 직후, 같은 방법, 각 5~6회 중앙값):

  | 페이지 · 기기      | 데이터 요청 시작 − 청크 요청 시작 | 데이터 응답 끝  | LCP             |
  | ------------------ | --------------------------------- | --------------- | --------------- |
  | `/post` · 모바일   | +534 → −1ms                       | 5,553 → 5,390ms | 8,488 → 8,356ms |
  | `/post` · 데스크톱 | +64 → 0ms                         | 551 → 505ms     | 666 → 676ms     |
  | 상세 · 모바일      | +605 → −2ms                       | 5,584 → 5,266ms | 7,104 → 6,812ms |
  | 상세 · 데스크톱    | +73 → 0ms                         | 525 → 515ms     | 644 → 644ms     |

  요청은 계획대로 청크와 같은 때 시작했다. 다만 `/post` 모바일은 요청을 0.5초 당겼는데 응답 끝은 0.16초만 당겨졌다.
  감속된 회선을 청크·카테고리 요청과 나눠 쓰기 때문으로 보인다(해석, 따로 검증하지 않았다). 데스크톱 LCP 차이는
  측정 노이즈 범위다.

- 계획과 다른 후보(폰트 preload, og 썸네일 축소, 첫 로딩 JS)는 `docs/plans/2026-10-26-lcp-prefetch-font-preload.md`에 있다.

### 첫 로딩 JS (직접 측정, 2026-10-28)

비로그인 첫 화면이 쓰지 않는 JS 두 묶음을 첫 로딩에서 빼려 했다(계획 `docs/plans/2026-10-27-first-load-js.md`). zod는
뺐고, 로그인 창은 재 본 뒤 그대로 뒀다.

- **zod(바꿈)**: `shared/types/common.type.ts`는 에러 클래스 때문에 진입 청크에 들어 있다. 거기 있던 쓰이지 않는
  스키마(최상위 `z.object()` 호출) 하나 때문에 진입 청크가 `zod-vendor`를 정적으로 import했고, `zod-vendor`가
  modulepreload 목록에 올랐다. `vite.config.ts`의 `treeshake.moduleSideEffects`(우리 `src` 모듈은 `false`, CSS 제외)는 export를 하나도 쓰지 않는 모듈만
  빼므로, 쓰이는 모듈 안의 최상위 호출은 남았다. 스키마를 지우고 타입만 남겼다. 이제 zod는 폼 훅에서만 쓴다.
- **로그인 창(그대로)**: `RootLayout`이 lazy `LoginDialog`를 항상 렌더해서, 열지 않아도 첫 렌더에서 청크 8개(brotli
  13.94KB)와 `zod-vendor`를 받는다. 처음 열 때 받게 바꾸는 안을 재 봤지만 LCP 이득이 없어 되돌렸다(아래).

**빌드 비교**: main(ddbc8505)과 이 브랜치를 `pnpm exec vite build`로 빌드했다. `index.html`의 진입 스크립트와 modulepreload
청크를 brotli(품질 11)로 압축해 합했다.

| 항목                             | main                           | 이 브랜치       |
| -------------------------------- | ------------------------------ | --------------- |
| 진입 청크의 정적 import          | vendor 청크 5개 + `zod-vendor` | vendor 청크 5개 |
| 첫 로딩 JS(진입 + modulepreload) | 7개 188.16KB                   | 6개 176.75KB    |

`/post`에서 받는 스크립트 총량은 같다(로컬 서버 스크립트 요청 25개). `zod-vendor`는 위 로그인 창 청크와 함께 첫 렌더
뒤에 받는다. 달라진 것은 진입 스크립트가 zod를 다 받을 때까지 기다리지 않고 시작한다는 점이다.

**효과(노이즈 범위)**: Lighthouse 12.6.1 모바일로 main과 번갈아 5라운드씩 쟀다(로컬 `vite preview`, 라운드마다 시작
순서를 돌렸다). 칸은 같은 라운드 안 차이(이 브랜치 − main)의 중앙값이고, 괄호는 그 방향이었던 라운드 수다.

| 페이지 · 방식      | FCP              | LCP                                  |
| ------------------ | ---------------- | ------------------------------------ |
| `/post` · devtools | −75ms(5/5 빠름)  | −89ms(같은 썸네일 3라운드, 3/3 빠름) |
| 상세 · devtools    | −191ms(5/5 빠름) | −121ms(5/5 빠름)                     |
| `/post` · simulate | +59ms(3/5 느림)  | +26ms(4/5 느림)                      |
| 상세 · simulate    | +83ms(4/5 느림)  | −25ms(2/5 느림)                      |

- 계획의 기준 max(100ms, main의 5%) 안이라 모두 노이즈다. 기준에 가장 가까운 것은 상세 devtools FCP(기준 202ms)였다.
- devtools(요청마다 지연 562ms)에서는 두 페이지 모두 빠른 쪽으로 일관됐고, simulate(PageSpeed Insights 방식)에서는 차이가
  없었다. 그래서 이 변경의 근거는 측정된 속도 향상이 아니라, 진입 스크립트가 쓰지 않는 zod(brotli 11.35KB)를 기다리지 않게
  된 구조 변화다.
- `/post` devtools LCP에서 2라운드는 측정 중 피드 첫 글이 바뀌어 썸네일이 달랐고, 5라운드는 main의 썸네일 다운로드가 9.3초
  걸린 이상치라 뺐다.

**로그인 창을 처음 열 때 받는 안(되돌림)**: 처음 계획은 `load` 뒤에 미리 받는 것이었다. 그런데 Playwright로 요청 순서를
재 보니(아래 Playwright 조건), `load`(2,713~2,865ms)와 그 뒤 첫 idle 콜백(2,827~3,002ms)이 게시글 API 응답 끝
(3,229~3,634ms)과 LCP 썸네일 요청(3,375~3,705ms)보다 먼저 왔다. 그래서 미리 받아도 main처럼 썸네일과 같은 구간에 받게 돼,
처음 열 때만 받는 안으로 바꿨다(2026-10-28 사용자 결정). 그 안을 main과 번갈아 잰 결과다(`/post` 모바일, main과의 짝 차이).

| 측정                                             | 로그인 창만 바꾼 빌드         | zod + 로그인 창                                                           |
| ------------------------------------------------ | ----------------------------- | ------------------------------------------------------------------------- |
| Lighthouse devtools LCP(요청마다 지연 562ms)     | 같은 썸네일 3라운드 +8~+370ms | 같은 썸네일 3라운드 +91~+940ms. 따로 잰 5라운드는 중앙값 +448ms, 5/5 늦음 |
| Lighthouse simulate LCP(PageSpeed Insights 방식) | 재지 않음                     | 중앙값 +2,061ms(main은 5.9~10.9초로 흔들렸다)                             |
| Playwright LCP(지연 150ms, 1.44Mbps, CPU 4배)    | 중앙값 +100ms, 3/5 늦음       | 중앙값 −128ms, 2/5 늦음                                                   |
| Playwright LCP 썸네일 요청 시작                  | main과 같음                   | 100~270ms 빠름, 5/5(zod 제거 효과로 본다)                                 |

- simulate의 +2,061ms는 zod 변경에서 온 것이 아니다. zod만 바꾼 최종 빌드는 같은 방식에서 +26ms였다(위 "효과" 표). 다만
  두 값은 다른 실행 묶음이고, +2,061ms 묶음은 main 자체가 5.9~10.9초로 흔들렸다.
- 처음 열 때 받으면 첫 화면에서 청크 8개(13.94KB)가 빠지지만, LCP가 빨라진 측정은 없었다. 처음 열 때는 청크를 받는 데
  모바일 감속에서 약 0.3초가 더 든다(청크 4개를 캐시 없이 동시에 받은 시간 301~305ms, 3회).
- Lighthouse devtools에서 늦어진 원인은 확정하지 못했다. 세 빌드 모두 요청 순서와 시각은 거의 같았고, 18KB 썸네일이 폰트
  조각 16개와 감속된 대역폭을 나눠 받는 시간만 0.8~1.9초로 갈렸다. Chrome의 DevTools 감속은 요청마다 지연을 넣고, 그 순간
  받고 있는 요청 수로 대역폭을 똑같이 나눈다(Chromium `services/network/throttling/throttling_network_interceptor.cc`).
  로그인 창을 늦게 받는 빌드 쪽이 왜 더 자주 지는지는 설명하지 못했다. 로컬 `vite preview`는 HTTP/1.1이라 운영(CloudFront
  HTTP/2)과도 조건이 다르다.
- 다시 시도하려면 운영과 같은 HTTP/2 조건으로 잴 방법부터 찾는다.

**두 번 눌러 히스토리가 쌓이던 문제(고침)**: 로그인 창 청크는 첫 렌더에서 받기 시작하지만, 느린 회선에서는 도착하기 전에
로그인 버튼을 누를 수 있다. 그때 화면에 창이 없어 한 번 더 누르면 `useHistoryOverlay`(2026-11-10부터
`useBackClosableOverlay`)의 `open`이 히스토리 엔트리를 두 칸
쌓아, 닫기를 한 번 눌러도 창이 남았다. 이미 열려 있으면 엔트리를 쌓지 않게 막았다. `LoginDialog` 청크를 4초 늦게 주고 두 번
누른 뒤 닫기를 한 번 누르면 main은 창 1개가 남았고, 이 브랜치는 0개였다(로컬 `vite preview`, Playwright).

**`vendor` 청크 점검(다음 PR)**: 첫 로딩 `vendor` 청크에서 진입 청크의 앱 모듈이 쓰지 않는 패키지를 `dist/stats.html`로
찾았다. 모듈별 gzip 합으로 29.71KB다(청크 gzip과는 다르다).

| 패키지                                               | gzip    |
| ---------------------------------------------------- | ------- |
| `@tanstack/virtual-core` + `@tanstack/react-virtual` | 12.08KB |
| `@radix-ui/react-select`                             | 9.51KB  |
| `idb`                                                | 3.27KB  |
| `@radix-ui/react-switch`                             | 2.16KB  |
| `@radix-ui/react-checkbox`                           | 2.06KB  |
| 그 밖의 3개                                          | 0.62KB  |

가상 스크롤은 `/post` 첫 화면 페이지 청크가 바로 쓰므로, 옮기면 그 페이지의 요청이 늘 수 있다. 다음 PR에서 재고 정한다.
2026-11-16에 재고 반영했다(아래 "vendor 청크 정리와 압축기").

### 상세 첫 진입 빈 화면 (직접 측정, 2026-11-04)

피드에서 카드를 눌러 상세로 처음 들어가면, 피드가 사라진 뒤 상세가 보이기까지 빈 화면이 있었다. 데스크톱은 카드 hover
때 게시글만 미리 받고 댓글은 누른 뒤에 요청했다. 모바일은 hover가 없어서 상세 페이지 코드(청크)도 누른 뒤에 받았다.
두 가지를 바꿨다(2026-11-04 사용자 결정).

- **데스크톱 — 머물면 댓글도**: 카드에서 누르면 상세로 가는 곳(제목 링크의 `::after`가 덮는 카드 전체)에 100ms 머물면
  댓글도 미리 받는다. 게시글은 전처럼 올라가자마자 받고, 100ms 전에 떠나면 댓글 요청을 취소한다
  (`widgets/post/post-card/hooks/usePostCard.ts`의 `COMMENTS_PREFETCH_HOVER_DELAY_MS`).
  - **댓글이 0개인 글은 요청하지 않는다**(같은 날 사용자 결정): 운영 공개 글 327개 중 288개(88.1%), 최근 100개 중 97개가 0개라
    대부분 빈 응답을 받고 있었다(2026-11-04 `linksphere-ro` 직접 조회). 피드 응답의 `stats.commentCount`가 0이면 요청 대신 빈 목록을
    심는다(`entities/comment/api/comment.queries.ts`의 `seedEmptyComments`). 개수와 목록은 둘 다 삭제된 댓글까지 세어 기준이 같다
    (BE `CommentRepository.kt`의 `countByPostIdIn`·`findAllByPostIdOrderByCreatedAtAsc`).
  - **심는 값은 오래된 값으로 둔다**: [TanStack Initial Query Data](https://tanstack.com/query/v5/docs/framework/react/guides/initial-query-data)는
    _"원본 쿼리의 `dataUpdatedAt`을 `initialDataUpdatedAt`에 넘기길 권한다"_ (번역)고 쓴다. 카드는 어느 목록에서 왔는지 몰라 원본 시각을
    구하기 어려워 `updatedAt: 0`을 넣는다. 문서에 없는 값이라 설치본 query-core 5.108.4 `query.js`의 `successState`·`isStaleByTime`, `utils.js`의 `timeUntilStale`,
    `queryObserver.js`의 `shouldFetchOnMount`로 마운트 때 다시 받는 것을 확인했다. 그래서 상세를 열면 요청 1회는 그대로 나간다. 줄어드는 것은 머물렀지만
    누르지 않은 카드의 요청이고, 그 양은 재지 못했다.
- **모바일 — 한가할 때 청크를**: 터치 기기(`(pointer: coarse)`)에서는 피드 첫 썸네일이 그려진 뒤 브라우저가 한가할 때
  상세 청크를 미리 받는다. 데이터 절약 모드(Save-Data)면 받지 않는다(`app/routes/AppRoutes.tsx`의 `usePreloadPostDetailPageOnTouch`).
  비로그인 첫 진입에서 이 청크로 새로 받는 파일은 8개, brotli 약 11.7KB다. 처음에는 `load` 뒤 바로 받았는데, 운영에서 피드
  목록 응답과 회선을 나눠 써 LCP가 늦어져 같은 날 썸네일 뒤로 미뤘다(아래 "배포 뒤 재측정").

**측정 방법**: 운영 `/post`를 비로그인 새 컨텍스트(캐시 없음)로 열고 첫 카드 제목을 눌렀다. 누른 순간부터
`requestAnimationFrame`마다 피드 카드 제목(`h3.text-card-title`), 상세 제목(`h3.text-detail-title`), 스피너(`.animate-spin`)가
있는지 기록했다. "빈 화면"은 피드 카드가 사라진 프레임부터 상세 제목이 처음 보인 프레임까지다.

- 도구는 Playwright Chromium이고 RUM 전송은 막았다.
- 데스크톱은 감속 없이 1350×940에서 hover하고 300ms 뒤에 눌렀다.
- #525 배포 뒤 재측정 스크립트는 피드 네트워크가 잠잠해지고(`networkidle`) 2초 뒤에 hover했다. 이 대기를 빼면 피드가 다음
  페이지를 받는 도중에 눌러 `.animate-spin`이 화면 밖 스피너까지 잡는다(아래 "댓글 0개 글 재측정").
- 모바일은 412×823에서 탭했다. 감속은 Lighthouse 12.6.1 mobileSlow4G의 DevTools 환산값이다(요청마다 지연 562.5ms,
  1.44Mbps, CPU 4배 — `@paulirish/trace_engine` 0.0.53 `models/trace/lantern/simulation/Constants.js:4-17`).
- 구현 전에 흉내 내서 쟀다. 청크 미리 받기는 Vite preload 헬퍼처럼 의존 파일을 modulepreload로 넣고 청크를 import했다.
  댓글 미리 받기는 게시글과 댓글을 함께 받는 💬 링크에 hover한 뒤 제목을 눌렀다.
- 조건마다 5회, 실행 사이에 20초를 쉬었다. 운영 응답이 평소의 몇 배로 느려졌던 약 6분 동안의 3회와 60초 타임아웃 5회는
  빼고 다시 채웠다. WAF 차단이었다면 403이 왔을 텐데 그렇지 않았다.

| 조건                       | 빈 화면 중앙값(범위) | 상세가 보인 시각(누른 뒤) | 스피너가 보인 실행 |
| -------------------------- | -------------------- | ------------------------- | ------------------ |
| 데스크톱 · 바꾸기 전       | 133ms(83~167)        | 164ms                     | 0/5                |
| 데스크톱 · hover 때 청크만 | 150ms(70~183)        | 181ms                     | 0/5                |
| 데스크톱 · hover 때 댓글도 | 19ms(17~20)          | 48ms                      | 0/5                |
| 데스크톱 · 청크 + 댓글     | 0ms(3회)             | 38ms                      | 0/3                |
| 모바일 · 바꾸기 전         | 716ms(703~750)       | 745ms                     | 5/5                |
| 모바일 · 한가할 때 청크    | 600ms(599~612)       | 635ms                     | 0/5                |

- 데스크톱은 청크가 누른 뒤 37~41ms에 도착해 병목이 아니었다. 댓글이 101~183ms에 와서 상세가 그때까지 기다렸다. 그래서
  청크를 미리 받아도 줄지 않았고, 댓글을 미리 받으니 줄었다. "청크 + 댓글"은 나머지 2회가 위 느린 구간에 걸려 3회만 남았다.
- 모바일은 게시글(약 584ms)과 댓글(약 593ms)보다 청크(701~727ms)가 늦게 왔다. 청크를 미리 받으니 데이터를 기다리는 시간만
  남아 600ms가 됐고, 그동안 스피너가 깜빡이지 않았다. 운영에서 미리 받은 청크는 약 0.68초 만에 도착했다.

**원인 — 상세가 댓글을 기다린다**: 누르는 순간 출발하는 요청은 [위 "LCP 데이터 요청 시점"](#lcp-데이터-요청-시점-직접-측정-2026-10-26)대로
청크·게시글·댓글이 함께 나간다. 그런데 상세가 댓글 도착까지(최대 500ms) 첫 화면을 미룬다. react-dom 18.3.1 설치본에서
따라간 경로다.

1. 상세 lazy 페이지는 처음 마운트되는 Suspense 경계라, `v7_startTransition` 안이어도 fallback을 바로 커밋한다
   (`react-dom.development.js:22353-22358`). 피드가 사라지는 때가 이때고, fallback을 커밋한 시각을 남긴다(`:24504-24520`).
2. 청크가 와서 다시 렌더할 때 댓글 영역이 새 fallback을 보여야 하면, 이 재시도 렌더의 커밋을 "마지막 fallback + 500ms"까지
   미룬다(`FALLBACK_THROTTLE_MS = 500`, `:25372`, `:25935-25970`). 그 사이 댓글이 오면 댓글까지 한 번에 그린다.
3. 그래서 상세가 보이는 때는 "댓글 도착"과 "피드가 사라진 때 + 500ms" 중 이른 쪽이다. 데스크톱에서 청크를 hover 때 받고
   댓글 응답만 1,500ms 늦췄더니 빈 화면이 500.3·499.6ms였다(2회).

```mermaid
sequenceDiagram
  participant U as 사용자
  participant R as react-dom 18.3.1
  participant N as 네트워크
  U->>R: 카드 클릭
  R->>N: 청크·게시글·댓글 요청(라우트가 함께 보냄)
  R->>U: 상세 lazy 경계 fallback 커밋<br/>= 피드 사라짐
  N-->>R: 청크 도착
  R->>R: 댓글 영역이 새 fallback을 보여야 함<br/>→ 커밋 보류(fallback + 500ms까지)
  N-->>R: 댓글 도착
  R->>U: 상세와 댓글을 한 번에 커밋(빈 화면 끝)
  Note over U,N: hover 때 댓글을 미리 받으면 "댓글 도착"이 클릭 전으로 당겨져 보류가 사라진다
```

**업계는 어떻게 하나(재인용)**: 아래는 조사 에이전트가 2026-11-04에 각 문서와 설치본 소스에서 확인해 보고한 내용이다.
이 문서 작성자가 원문을 다시 열지는 않았다.

| 도구                                                                                        | 기본 트리거·지연                                    | 받는 것                      | Save-Data                |
| ------------------------------------------------------------------------------------------- | --------------------------------------------------- | ---------------------------- | ------------------------ |
| [React Router](https://reactrouter.com/api/components/Link) framework 모드                  | 기본 없음, `intent`는 hover·focus·touch 뒤 100ms    | 모듈 + 데이터                | Link에는 검사 없음       |
| [TanStack Router](https://tanstack.com/router/latest/docs/framework/react/guide/preloading) | 기본 없음, `intent` 50ms(touch는 즉시)              | 코드 + loader(코드만도 가능) | 찾지 못함                |
| [SvelteKit](https://svelte.dev/docs/kit/link-options)                                       | 템플릿 기본이 데이터 `hover`, 마우스가 멈춘 뒤 20ms | 코드·데이터를 따로 지정      | 켜면 전부 건너뜀         |
| [Astro](https://docs.astro.build/en/guides/prefetch/)                                       | opt-in, 켜면 `hover` 80ms                           | HTML                         | `tap`으로 낮춤           |
| [instant.page](https://instant.page/)                                                       | hover 65ms, 모바일은 touchstart                     | HTML                         | viewport 모드에서만 검사 |
| [Chrome Speculation Rules](https://developer.chrome.com/docs/web-platform/prerender-pages)  | `moderate`는 데스크톱 hover 200ms                   | 문서(prefetch·prerender)     | 켜면 막힘                |
| [Next.js](https://nextjs.org/docs/app/guides/prefetching) App Router                        | 뷰포트 진입(프로덕션만)                             | 라우트 + 데이터              | App Router는 확인 못 함  |
| [Angular `PreloadAllModules`](https://angular.dev/api/router/PreloadAllModules)             | 첫 이동 직후 모든 lazy 모듈                         | 코드만                       | 언급 없음                |

- hover로 미리 받는 도구들은 20~200ms를 기다리고, 데이터와 코드를 함께 받는다. 이 레포의 React Router 6.30.6 데이터 모드에는
  미리 받기 기능이 없다(설치본 `react-router-dom/dist/index.js`에 `prefetch` 0건).
- 뷰포트 진입이 기본인 Next.js는 요청이 불어난 사례가 있다. [next.js#85470](https://github.com/vercel/next.js/issues/85470)에서
  React 팀 acdlite는 _"요청마다 비용을 내거나 페이지에 링크가 많은 사이트에는 실제 문제다"_ (번역)라고 답했다. Next.js
  [Prefetching 가이드](https://nextjs.org/docs/app/guides/prefetching)도 무한 스크롤 같은 큰 목록에서는 hover 때로 미루라고 권한다.
- 코드만 미리 받는 쪽은 Angular 문서가 `PreloadAllModules`를 _"중소형 앱에 잘 맞는다"_ (번역)고 쓴다. SvelteKit, Nuxt, Gatsby,
  Astro, quicklink, Chrome Speculation Rules가 Save-Data를 보고 미리 받기를 건너뛰거나 줄인다.

**고른 것과 버린 것**:

| 안                                       | 결과                                                                                                                                                     |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 카드 전체에 머물면 댓글도(채택)          | 데스크톱 빈 화면 133 → 19ms. 지나가기만 한 카드는 댓글을 받지 않는다                                                                                     |
| 0개 글은 빈 목록 심기(채택)              | hover 요청 없음. 상세가 댓글을 기다리지 않는다                                                                                                           |
| 0개 글은 건너뛰기만                      | 버림 — 상세가 응답을 기다려 133ms로 돌아갈 것으로 예상(같은 경로, 따로 재지 않음)                                                                        |
| 옛 숫자 글은 상세 숫자로 자리 잡기(채택) | 상세 숫자가 0보다 크면 제목 숫자와 숨긴 뼈대로 바로 스크롤, 0.5초 넘으면 뼈대를 드러낸다. 상세 숫자가 0인 글은 그대로다(비교는 `COMMENT.md` "해시 이동") |
| 옛 숫자 글도 빈 안내 뒤 재조정만         | 버림 — 스크롤은 맞지만 "깜빡이는 느낌이 더 강하다"(사용자 피드백). 상세 숫자까지 옛값일 때만 남는다                                                      |
| 상세 응답에 댓글 포함                    | 버림 — 지나가는 카드의 요청은 그대로이고 API가 바뀐다(구조만 보고 판단)                                                                                  |
| 터치 기기 썸네일 뒤 청크(채택)           | 모바일 716 → 600ms, 스피너 깜빡임 5/5 → 0/5. Save-Data면 건너뜀. 운영 LCP 차이 −22ms                                                                     |
| 터치 기기 `load` 직후 청크               | 버림 — 운영에서 피드 목록 응답과 회선을 나눠 써 LCP +128ms(배포 뒤 재측정)                                                                               |
| 제목에 hover할 때만 댓글                 | 버림 — 카드의 빈 곳도 같은 링크라 상세로 간다(사용자 지적)                                                                                               |
| hover 때 청크도                          | 버림 — 데스크톱에서는 청크가 병목이 아니라 줄지 않았다(위 표 133 → 150ms)                                                                                |
| 뷰포트에 보이는 카드를 미리 받기         | 버림 — 무한 스크롤 피드라 요청이 카드 수만큼 는다(위 Next.js 사례)                                                                                       |
| React 19.2 `<Activity>`로 미리 렌더      | 버림 — 이 레포는 React 18.3.1이라 업그레이드가 먼저다                                                                                                    |

- **100ms라는 값**: 위 도구들의 20~200ms 가운데 React Router `intent`와 같은 값이다. instant.page는 _"큰 클릭 영역이 많은
  사이트에서는 65ms 규칙이 맞지 않아, 방문한 페이지마다 두 번 넘게 미리 받는다"_ (번역, 생략, [instant.page](https://instant.page/) — 위 조사 보고에서 재인용)고
  쓴다. 이 피드는 카드 전체가 클릭 영역이라 그보다 긴 쪽을 골랐다. 우리 판단이고, 따로 재지는 않았다.
- **`(pointer: coarse)`**: "모바일"을 주 입력이 터치인 기기로 읽었다. `usePullToRefresh.ts`·`ImageViewer.tsx`가 같은
  미디어 쿼리를 쓴다.

**미리 받기 실패가 피드를 새로고침하지 않게**: `main.tsx`는 `vite:preloadError`마다 새로고침한다. Vite 6.4.6 preload 헬퍼는
본 모듈 import가 실패해도 이 이벤트를 쏜다(설치본 `node_modules/vite/dist/node/chunks/` 안 `preload` 함수의 `baseModule().catch(handlePreloadError)`). 누르지 않은
미리 받기가 실패했다고 보던 피드가 새로고침되면 안 되므로, 미리 받기는 `ChunkReloadUtil.preloadQuietly`로 감싸고 그동안 리스너는
건너뛴다.

- 처음에는 `window`에 capture 리스너를 달아 `main.tsx` 리스너보다 먼저 가로채려 했다. 그런데 `window`에 쏜 이벤트는 capture
  여부와 관계없이 등록 순서대로 리스너가 돌았다(Chromium 156 실측). capture가 먼저 도는 것은 요소가 대상일 때뿐이라 이 방식을 버렸다.
- 실패한 동적 `import()`는 캐시되지 않아, 다시 부르면 새로 요청해 성공했다(Chromium 156 실측). 그래서 미리 받기가 실패해도
  실제로 누를 때 다시 받고, 그때도 실패하면 에러 경계(`AppErrorFallback`)가 `reloadOnce`로 복구한다.
- 빌드로 확인했다(로컬 `vite preview`, API는 운영으로 대신 보냄, 터치 기기). 탭 전까지 상세 청크 요청을 모두 실패시켰더니
  최상위 문서가 1개로 유지됐고, 탭하면 청크를 다시 받아 상세가 열렸다. `preloadQuietly` 없이 같은 실패를 준 대조군은 문서가
  2개였다(피드 새로고침). 성공할 때는 한 번만 받고 탭할 때 다시 받지 않았다.

**피드 LCP에 주는 영향(로컬 빌드, `load` 직후 받던 때)**: 정정: 아래 로컬 결과로 "노이즈 범위"라고 판단했지만, 운영에서는 LCP가
늦어졌다(아래 "배포 뒤 재측정"). 한가할 때 받는 청크가 피드 LCP 썸네일과 대역폭을 나눠 쓰는지 쟀다. 같은 빌드에서
미리 받기를 켠 것과 끈 것(Save-Data 흉내)을 번갈아 5라운드 쟀고, 라운드마다 순서를 돌렸다. 로컬 `vite preview`(HTTP/1.1, gzip),
Pixel 5, 위 모바일 감속이다.

| 항목                       | 켬                          | 끔            |
| -------------------------- | --------------------------- | ------------- |
| LCP 중앙값                 | 6,068ms                     | 6,088ms       |
| LCP 썸네일 요청 시작       | 4,976~5,163ms               | 4,984~5,012ms |
| 상세 청크 요청 시작 → 도착 | 3,725~3,883 → 8,265~8,565ms | 받지 않음     |

- 같은 라운드 안 차이(켬 − 끔)의 중앙값은 −40ms였고, 켠 쪽이 느렸던 라운드는 1/5(+364ms)였다.
- 청크는 `load`(약 3.58초) 직후 출발해 썸네일과 같은 구간에 받았지만, 썸네일이 늦어지지는 않았다. 이 조건에서 청크가
  8초대에 도착해서, 그 전에 누르면 이득이 줄어든다. 운영(HTTP/2, brotli)에서는 위처럼 약 0.68초였다.

**배포 뒤 재측정 (직접 측정, 2026-11-04)**: #525 배포 뒤 운영에서 위 측정 방법 그대로 다시 쟀다(이슈
[#524](https://github.com/BAECHAN/link-sphere_FE_NEW/issues/524)). 이번에는 흉내 없이 배포본 그대로이고, 데스크톱은 카드 제목에
hover한 뒤 300ms 뒤에 눌렀다. 14:07~14:12 KST, 조건마다 5회, 실행 사이에 20초를 쉬었다.

| 조건                     | 빈 화면 중앙값(범위) | 상세가 보인 시각(누른 뒤) | 스피너가 보인 실행 | 구현 전 흉내 측정 |
| ------------------------ | -------------------- | ------------------------- | ------------------ | ----------------- |
| 데스크톱 · hover 뒤 클릭 | 19ms(16~501)         | 49ms                      | 0/5                | 19ms(17~20)       |
| 모바일 감속 · 탭         | 610ms(602~647)       | 638ms                     | 0/5                | 600ms(599~612)    |

- 데스크톱 5회 중 4회는 16~33ms였고, 댓글이 누르기 121~183ms 전에 도착해 있었다.
- 모바일은 5회 모두 상세 청크를 탭 5.8초쯤 전에 이미 받아 두었다(배포본의 미리 받기, 받는 데 1,084~1,093ms). 상세는
  게시글·댓글 응답(약 583~628ms)만 기다렸다.
- 데스크톱 첫 회차만 501ms였다. 피드가 사라진 지 500ms 만에 상세가 떠서 위 원인의 상한(`FALLBACK_THROTTLE_MS`)에 걸린
  모양이고, 그 시점까지 댓글 응답이 끝나지 않았다(Resource Timing에 댓글 항목이 없었다). 같은 시각 BE Lambda 로그
  (ap-northeast-1 `/aws/lambda/link-sphere-api`)를 보면 첫 회차의 피드 요청이 겹칠 때(14:08:03 KST) 새 실행 환경이 SnapStart로
  복원됐고(`Restore Duration: 758.81 ms`), 14:08:06.73 요청이 기존 환경에서 65ms, 63ms 뒤 요청이 새 환경의 첫 요청으로
  578.31ms 걸렸다. 앞이 게시글, 뒤가 100ms 뒤에 나가는 댓글이었다고 보인다. Lambda 로그에 요청 경로가 없어 시각으로
  맞춘 추정이다.

피드 LCP는 위 로컬 측정과 같은 스크립트를 운영 배포본에 돌려, 미리 받기를 켠 것과 끈 것(Save-Data 흉내)을 번갈아 10라운드
쟀다(14:17~14:30 KST, 실행 사이 25초, Pixel 5, 위 모바일 감속). Save-Data를 읽는 곳은 `app/routes/AppRoutes.tsx` 한 곳뿐이라
차이는 미리 받기에서만 나온다. 뒤 5라운드는 피드 목록 API와 긴 작업(long task)도 기록했다.

| 항목                               | 켬                          | 끔            |
| ---------------------------------- | --------------------------- | ------------- |
| LCP 중앙값                         | 7,008ms                     | 6,892ms       |
| LCP 썸네일 요청 시작 중앙값        | 4,803ms                     | 4,672ms       |
| 피드 목록 응답이 끝난 시각(뒤 5회) | 4,720~4,840ms               | 4,609~4,650ms |
| 상세 청크 요청 시작 → 도착         | 3,637~3,787 → 4,729~4,868ms | 받지 않음     |

- 같은 라운드 안 차이(켬 − 끔)의 중앙값은 +128ms였고, 켠 쪽이 느렸던 라운드는 9/10이었다.
- 피드 목록 API는 `load` 직후(3.53~3.57초) 출발한다. 청크(8개 파일)가 바로 뒤에 출발해 같은 회선으로 받으면서 목록 응답이
  약 110ms 늦게 끝났고, 썸네일 요청도 그만큼 늦게 출발했다. 3.4~5.2초 구간의 긴 작업 합계는 켬 163~247ms, 끔 158~215ms로
  비슷해서 메인 스레드 탓은 아니었다.
- 로컬에서 안 보인 이유: HTTP/1.1 로컬에서는 청크가 8초대에야 도착해 목록 응답과 겹치지 않았다(위 로컬 표). 운영 HTTP/2에서는
  청크가 약 1.1초 만에 와서 목록 응답 구간과 그대로 겹쳤다.

**그래서 썸네일 뒤로 미뤘다(2026-11-04 사용자 결정)**: 이미지 LCP 기록(`PerformanceObserver`의 `largest-contentful-paint` 가운데
`url`이 있는 항목)이 온 뒤 한가할 때 받는다. 글자 LCP는 피드 목록이 오기 전에도 그려져서 이미지 항목만 본다.

- `load` 뒤 5초(`PRELOAD_FALLBACK_AFTER_LOAD_MS`) 안에 이미지 LCP가 없으면 그냥 받는다. 첫 카드에 썸네일이 없거나 받지 못한 경우,
  그 전에 사용자가 조작한 경우, LCP 기록이 없는 브라우저가 여기에 든다. web.dev [LCP](https://web.dev/articles/lcp)는 브라우저가
  _"사용자가 페이지와 상호작용하는 즉시(탭, 스크롤, 키 입력) 새 항목 보고를 멈춘다"_ (번역)고 쓴다. 5초는 위 운영 측정에서 썸네일
  LCP가 `load` 약 3.4초 뒤였던 데 여유를 둔 값이다.
- LCP 기록은 Chrome 77, Firefox 122, Safari 26.2부터 있다([MDN browser-compat-data](https://github.com/mdn/browser-compat-data/blob/main/api/LargestContentfulPaint.json),
  커밋 `6c75d9ba` 기준). 그보다 오래된 Safari는 5초 대체 경로로 받는다.
- 고친 뒤 로컬 빌드(위 로컬 측정과 같은 조건) 3라운드에서 청크 요청은 LCP가 그려지고 6~16ms 뒤에 출발했다(LCP 5,800~6,196ms,
  청크 시작 5,814~6,202ms). LCP가 정해진 뒤에 출발하므로 LCP와 다툴 수 없다. 대신 썸네일이 그려지기 전에 탭하면 미리 받기
  효과가 없다. 이 감속 조건에서는 피드를 연 뒤 약 7초 전이다.
- 배포 뒤 운영에서 LCP 차이가 사라졌는지, 모바일 빈 화면이 그대로인지 다시 쟀다(아래 "썸네일 뒤로 미룬 뒤 운영 재측정").

**썸네일 뒤로 미룬 뒤 운영 재측정 (직접 측정, 2026-11-04)**: #529 배포 뒤 위 두 측정을 같은 스크립트로 다시 돌렸다(이슈
[#528](https://github.com/BAECHAN/link-sphere_FE_NEW/issues/528)). 먼저 운영 `version.json`의 `sha`가 병합 커밋 `6558e390`이고 진입
JS에 이미지 LCP를 기다리는 코드가 들어 있는지 확인했다. 피드 LCP는 15:34~15:47 KST에 켬/끔 10라운드(실행 사이 25초), 빈 화면은
그 뒤 15:47~15:50 KST에 모바일 탭만 5회(실행 사이 20초) 쟀다.

| 항목                                        | 켬                                             | 끔            |
| ------------------------------------------- | ---------------------------------------------- | ------------- |
| LCP 중앙값                                  | 6,892ms                                        | 6,916ms       |
| LCP 썸네일 요청 시작(0라운드 켬 제외)       | 4,633~4,671ms                                  | 4,645~4,706ms |
| 피드 목록 응답이 끝난 시각(0라운드 켬 제외) | 4,609~4,642ms                                  | 4,615~4,679ms |
| 상세 청크 요청 시작                         | LCP 2~18ms 뒤(0라운드 95ms), 받는 데 674~681ms | 받지 않음     |

- 같은 라운드 안 차이(켬 − 끔)의 중앙값은 −22ms였고, 켠 쪽이 느렸던 라운드는 3/10이었다(#529 전 +128ms, 9/10). #528에서
  기대한 노이즈 범위다. 피드 목록 응답도 켬·끔이 같은 구간에 끝났다(#529 전에는 켠 쪽이 약 110ms 늦었다).
- 0라운드 켬(8,048ms)만 느렸는데, 청크는 LCP 95ms 뒤에 출발해서 원인이 아니다. 이 회차는 피드 목록 API가 2,216ms 걸렸다(다른
  회차는 약 1,080ms). 같은 시각 BE Lambda 로그(ap-northeast-1 `/aws/lambda/link-sphere-api`)를 보면 15:34:39.99 KST에 새 실행 환경이
  SnapStart로 복원됐고(`Restore Duration: 640.57 ms`) 그 환경의 첫 요청이 1,072.73ms 걸렸다. 그 요청이 피드 목록이었다는 건 Lambda
  로그에 경로가 없어 시각으로 맞춘 추정이다. 이 회차를 빼면 짝 차이 중앙값은 −24ms, 켠 쪽이 느린 라운드는 2/9다.

| 조건                               | 빈 화면 중앙값(범위) | 상세가 보인 시각(누른 뒤) | 스피너가 보인 실행 | #529 전(위 배포 뒤 재측정) |
| ---------------------------------- | -------------------- | ------------------------- | ------------------ | -------------------------- |
| 모바일 감속 · 피드를 다 받은 뒤 탭 | 602ms(585~610)       | 633ms                     | 0/5                | 610ms(602~647)             |

- 5회 모두 상세 청크를 탭 약 2.7초 전에 받아 두었다(받는 데 675~680ms). #529 전(탭 5.8초쯤 전)보다 늦게 받지만 탭 전에 끝났고,
  상세는 게시글·댓글 응답(581~596ms)만 기다렸다.
- 이 스크립트는 피드 네트워크가 잠잠해지고 1.5초 뒤에 탭한다. 썸네일이 그려지기 전에 탭하는 경우는 재지 않았다.

**댓글 0개 글 재측정 (직접 측정, 2026-11-05)**: #536 배포(`ea42b40f`) 뒤 운영에서 위 측정 방법 그대로 재되, 대상만 피드 첫 화면의
댓글 0개 글로 골랐다. 00:13~00:15 KST, 5회, 실행 사이에 20초를 쉬었다.

| 조건                            | 빈 화면 중앙값(범위) | 상세가 보인 시각(누른 뒤) | 스피너가 보인 실행 | hover 중 댓글 요청 | 누른 뒤 댓글 요청 | 댓글 있는 글(위 배포 뒤 재측정) |
| ------------------------------- | -------------------- | ------------------------- | ------------------ | ------------------ | ----------------- | ------------------------------- |
| 데스크톱 · 0개 글 hover 뒤 클릭 | 33ms(20~50)          | 61ms                      | 0/5                | 0회                | 실행마다 1회      | 19ms(16~501)                    |

- 상세는 댓글을 기다리지 않았다. 5회 모두 빈 안내가 상세와 같은 프레임(누른 뒤 52~78ms)에 보였고, 댓글 응답은 그보다 77~160ms
  늦게(누른 뒤 138~225ms) 왔다.
- 댓글 있는 글의 19ms보다 14ms 길다. 1프레임(약 17ms)이 안 되는 차이이고 5회뿐이라 실제 차이인지는 가리지 못했다.
- 처음 5회는 피드가 뜨자마자 hover해서 조건이 달랐고, 스피너가 4/5로 나왔다. 위치를 기록해 3회 더 재니 잡힌 2회는 모두 피드의
  다음 페이지 표시였다(`src/widgets/post/post-list/ui/PostList.tsx`의 `isFetchingNextPage` 스피너). 누른 뒤 14ms의 1프레임뿐이었고 화면 위쪽에서 5,094px
  아래(화면 높이 940px)라 보이지 않았다. 피드는 스크롤하지 않아도 로드 직후 다음 페이지를 미리 받는다
  (`src/widgets/post/post-list/hooks/usePostList.ts:21`의 `PREFETCH_ROW_LOOKAHEAD`, 2초 안에 목록 요청 3회). 이 조건의 빈 화면은
  8회 17~86ms(중앙값 33ms)였고, 66·86ms 회차의 원인은 기록하지 않았다.

**남은 것**:

- iOS Safari와 Firefox에는 Save-Data를 알려 주는 Network Information API가 없어(caniuse-lite 1.0.30001764 `netinfo`) 늘 미리 받는다.
- WebKit에서 실패한 import를 다시 요청하는지는 재지 않았다.
- 조용한 미리 받기가 진행되는 동안에는 다른 청크가 실패해도 `main.tsx` 리스너가 새로고침하지 않는다. 이벤트에 어느 import가
  실패했는지가 없어서다. 그리던 화면의 청크라면 에러 경계가 복구한다.
- 댓글 있는 글은 댓글 요청이 BE의 새 실행 환경에 걸려 500ms 넘게 걸리면 미리 받아도 상한까지 빈다(위 배포 뒤 재측정 첫 회차). FE에서
  줄일 수 있는 몫이 아니라 따로 손대지 않았다.

### 배럴 비교 (직접 측정, 2026-11-07)

배럴 금지의 근거 수치가 이 레포에서 잰 값이 아니어서, 같은 코드에 배럴을 입혀 쟀다. 계획과 판단은
[`docs/plans/2026-11-07-barrel-measurement.md`](plans/2026-11-07-barrel-measurement.md), 스크립트와 원본 값은
[`scripts/barrel-experiment/`](../scripts/barrel-experiment/)에 있다. 결론은 금지 유지다(2026-11-07 사용자 결정).

| 변형 | 형태                                                                                         | 배럴 수 | 바뀐 파일 |
| ---- | -------------------------------------------------------------------------------------------- | ------- | --------- |
| A    | 직접 import(현재)                                                                            | 0       | 0         |
| B    | FSD 공식형. `entities`·`features`·`widgets` 슬라이스마다 `index.ts`, named re-export         | 38      | 156       |
| C    | B + `shared/ui/{atoms,elements,layouts}`·`shared/{utils,config,hooks,lib}`에 `export *` 배럴 | 45      | 435       |

`pages`는 lazy 페이지를 하나로 묶으면 코드 분할이 깨져 배럴을 만들지 않았다.

**재는 법:** 커밋 5395f532(`src` 621개 파일), Apple M4 Pro 한 대, Vite 6.4.1, Vitest 4.1.12다. 라운드마다 변형 순서를 돌렸고,
`/api`는 전부 Playwright로 모킹했으며 localhost 밖 요청은 막았다. [폰트 preload 비교](#폰트-preload-비교-직접-측정-2026-10-27)와
같이 같은 라운드 안의 차이(B−A, C−A)를 모아 중앙값을 봤다. max(100ms, A의 5%)를 넘고 라운드의 80% 이상이 같은 방향일 때만
차이로 치고 굵게 표시했다. 방향 조건은 이번에 더했다. 괄호는 그 방향으로 나온 횟수다.

| 지표                                 | A 중앙값(범위)           | B−A              | C−A                | 라운드 |
| ------------------------------------ | ------------------------ | ---------------- | ------------------ | ------ |
| dev 부팅(캐시 없음)                  | 225ms (182~785)          | +4ms (6/10)      | +1ms (5/10)        | 10     |
| dev 부팅(캐시 있음)                  | 129ms (117~172)          | −1ms (6/10)      | +2ms (6/10)        | 10     |
| `/post` 첫 화면(캐시 없는 서버 직후) | 1,203ms (1,083~1,570)    | −6ms (5/10)      | +24ms (8/10)       | 10     |
| `/post` load                         | 565ms (528~601)          | +57ms (10/10)    | **+118ms (10/10)** | 10     |
| `/post` 첫 화면                      | 798ms (755~838)          | +41ms (8/10)     | +44ms (10/10)      | 10     |
| 새 탭 첫 화면                        | 243ms (226~283)          | +16ms (10/10)    | +52ms (10/10)      | 10     |
| 상세 첫 화면                         | 236ms (217~393)          | +18ms (9/10)     | +44ms (9/10)       | 10     |
| HMR 컴포넌트(`PostCard`)             | 173ms (84~218)           | −2ms (5/10)      | +7ms (6/10)        | 10     |
| HMR 쿼리 키(`post.keys`)             | 219ms (114~229)          | −8ms (6/10)      | +11ms (7/10)       | 10     |
| HMR 문구(`texts`)                    | 176ms (116~308)          | +13ms (8/10)     | **+151ms (9/10)**  | 10     |
| 운영 LCP(preview, CPU 4배 감속)      | 360ms (336~408)          | −12ms (6/10)     | −6ms (6/10)        | 10     |
| `vite build`                         | 2,167ms (2,135~2,259)    | −5ms (3/5)       | −1ms (3/5)         | 5      |
| 타입체크(`tsc -b --force --noEmit`)  | 5,241ms (5,223~5,271)    | **+381ms (5/5)** | +132ms (5/5)       | 5      |
| 단위 테스트 전체                     | 25,569ms (24,859~25,657) | +659ms (3/5)     | **+2,887ms (5/5)** | 5      |

시간 밖의 차이는 아래와 같다.

| 항목                                                   | A              | B              | C                                 |
| ------------------------------------------------------ | -------------- | -------------- | --------------------------------- |
| `/post`·상세 모듈 요청 수                              | 225·244        | 260·295        | 296·314                           |
| `texts.ts` 저장 시                                     | 모듈 44개 갱신 | 모듈 47개 갱신 | **전체 새로고침(10/10)**          |
| 런타임 순환 의존(타입 import·테스트 제외)              | 0              | 0              | **54건**                          |
| 단위 테스트 2,601개                                    | 전부 통과      | 전부 통과      | **138개 실패(18파일)**, 아래 참고 |
| `tsconfig.e2e.json`                                    | 그대로         | 고쳐야 통과    | 고쳐야 통과                       |
| 첫 로딩 JS(brotli)                                     | 180.65KB       | 180.74KB       | 180.46KB                          |
| 전체 JS(brotli)                                        | 279.28KB       | 279.31KB       | 279.03KB                          |
| 첫 로딩 JS, `moduleSideEffects`를 기본값으로 바꾼 경우 | 192.52KB       | 194.04KB       | **207.45KB**                      |

`tsconfig.e2e.json`은 e2e 픽스처의 타입 import가 배럴을 지나면서 슬라이스 전체(`.tsx` 포함)가 e2e 타입 프로젝트로 끌려와 고쳐야 했다.
`jsx` 설정과 `src/vite-env.d.ts`·`src/types/*.d.ts`를 더해야 타입체크가 통과했다(TS6142·TS2552·TS2339). 위 "바뀐 파일" 수에 들어 있다.

**외부 주장과 비교**

| 외부 주장                                                                                                                                            | 이 레포 실측                                  | 결과                     |
| ---------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- | ------------------------ |
| [Vercel 글](https://vercel.com/blog/how-we-optimized-package-imports-in-next-js)(Shu Ding, 2023-10-13): 로컬 개발 부팅 _"15%~70%"_ (번역)            | B +4ms, C +1ms                                | 재현 안 됨               |
| 같은 글: `next build` _"약 28%"_ (번역)                                                                                                              | B −5ms, C −1ms                                | 재현 안 됨               |
| 같은 글: 콜드 스타트 _"최대 40%"_ (번역)                                                                                                             | FE는 S3 정적 파일이라 서버 콜드 스타트가 없음 | 재지 않음                |
| [Vite 문서](https://vite.dev/guide/performance.html#avoid-barrel-files): _"API 하나만 import해도 배럴 안의 파일을 전부 가져와 변환해야 한다"_ (번역) | `/post` 모듈 요청 225 → 260 → 296             | 재현됨, 시간 증가는 작음 |

Vercel 수치는 유명 아이콘·컴포넌트 라이브러리와 Next.js 기준이라, 앱 안에 만든 배럴과는 상황이 다르다.

**번들이 같은 이유:** `vite.config.ts`의 `treeshake.moduleSideEffects`가 측정 당시 CSS·Firebase 밖의 모듈을 부수 효과 없음으로 봤기
때문이다. 2026-11-13부터는 우리 `src`만 그렇게 보지만, 배럴은 `src` 안이라 같은 이유가 성립한다. 이 설정만 Rollup 기본값으로 바꾸면 C의 첫 로딩이 A보다 14.93KB(+7.8%) 커진다. 계획에 없던 보조 측정이다.

**C의 단위 테스트가 깨진 이유:** `src/test/setup.ts`가 불러오는 모듈이 배럴을 지나 늘어난다.

```mermaid
flowchart LR
  S["src/test/setup.ts"] --> B["shared/lib 배럴(C에만 있음)"]
  B --> N["진짜 navigation.ts가 먼저 로드됨"]
  N --> F["테스트의 vi.mock이 먹히지 않음<br/>navigate is not a spy"]
```

`setup.ts`에서 닿는 모듈이 A는 24개, C는 163개다. 이 24개 파일 중 C에서 달라진 11개를 A 내용으로 되돌리자 138개 실패가 사라졌다.
원인 범위는 이 실험으로 확인했고, Vitest 내부에서 왜 그렇게 되는지는 소스를 따라가지 않았다. 되돌린 뒤에도
`usePostDetail.test.tsx`의 테스트 1개가 C에서만 5번 중 2번 실패했다(A·B는 5번씩 모두 통과, 원인 미확인). 재측정 전 단독 실행에서는 시간에
민감한 다른 테스트 3개가 한 번 실패했고, 재측정에서는 다시 나오지 않았다.

**한계**

- 이 기기 한 대, 지금 코드 규모의 값이다. 배럴은 코드모드로 만들어 사람이 고른 형태와 다를 수 있다.
- LCP는 썸네일 없는 목 데이터에 네트워크 감속이 없다.
- 부하가 있는 상태에서 쟀다. 1분 부하 중앙값은 dev 5.4, LCP 4.3, 빌드·타입체크·테스트 14.8이다. 코어 수(12)를 넘은 라운드는 dev 0/10,
  LCP 0/10, 빌드·타입체크·테스트 4/5다. 부하는 각 실행이 끝난 직후에 기록해서 빌드·타입체크·테스트 값에는 자기 자신이 쓴 CPU가 섞여 있고, 다른
  작업과 겹쳤는지는 가려낼 수 없다. 가장 높았던 라운드(28.3)를 빼도(`report.mjs --max-load 20`) 판정은 같다.
- 첫 측정 중 두 번을 버렸다. 다시 잴 때는 macOS면 `caffeinate -i`로 묶는다.
  - 빌드·타입체크·테스트: 기기 잠듦과 부하(1분 평균 최대 125)로 오염됐다(`results/tool-discarded.jsonl`). 그때 C 타입체크가 +1,267ms였지만
    재측정에서 +132ms였다.
  - LCP: 5라운드째에 기기가 15분 잠들었다(`pmset -g log`, 16:11:02 Idle Sleep → 16:26:12 깨어남, `results/lcp-discarded.jsonl`). A가 480ms·1,100ms까지
    튀었지만 차이의 중앙값은 B −6ms, C −10ms로 판정이 같았다. 두 측정의 A 중앙값이 290ms와 360ms로 달라, 절대값보다 같은 라운드 안의 차이를 본다.
- 재측정의 C는 위 11개 파일을 되돌린 상태이고, dev·LCP·번들의 C는 되돌리기 전 상태다. B가 C보다 타입체크가 느린 이유는 찾지 못했다.
- 이 실험은 비용만 쟀다. B가 주는 이득(슬라이스 공개 범위를 파일 하나로 관리)은 재지 않았다.

**재현** (실험 워크트리 `barrel-exp-{a,b,c}`를 같은 커밋에 detached로 만든 뒤, 이 레포 워크트리에서)

```bash
node scripts/barrel-experiment/apply-barrels.mjs --root ../barrel-exp-b --variant b
node scripts/barrel-experiment/apply-barrels.mjs --root ../barrel-exp-c --variant c
caffeinate -i node scripts/barrel-experiment/measure.mjs --suite dev --rounds 10 --out dev.jsonl --exp ..
caffeinate -i node scripts/barrel-experiment/measure.mjs --suite lcp --rounds 10 --out lcp.jsonl --exp ..
caffeinate -i node scripts/barrel-experiment/measure.mjs --suite bundle --out bundle.jsonl --exp ..
node scripts/barrel-experiment/setup-graph.mjs --exp .. --narrow # C의 테스트가 돌도록 11개 파일을 되돌린다
caffeinate -i node scripts/barrel-experiment/measure.mjs --suite tool --rounds 5 --out tool.jsonl --exp ..
node scripts/barrel-experiment/report.mjs dev.jsonl lcp.jsonl tool.jsonl bundle.jsonl
```

순환 의존은 `pnpm --dir ../barrel-exp-c exec depcruise src --config <이 레포>/scripts/barrel-experiment/circular.depcruise.cjs --output-type err`,
`moduleSideEffects` 보조 측정은 `node scripts/barrel-experiment/default-side-effects.mjs --exp ..` 뒤에 bundle 스위트를 다시 돈다.

**원본 값**(`scripts/barrel-experiment/results/`): 시간·번들은 `{dev,lcp,tool,bundle}.jsonl`, 순환 의존은 `circular-{a,b,c}.txt`, 배럴 수와 바뀐 파일은
`codemod-{b,c}.json`, `setup.ts`에서 닿는 모듈과 되돌린 11개는 `setup-graph.txt`·`setup-graph-narrow.txt`, C의 테스트 실패 목록은
`test-c-codemod-failures.txt`(138개)·`test-c-standalone-failures.txt`(재측정 전 단독 실행 3개)다.

### vendor 청크 정리와 압축기 (직접 측정, 2026-11-16)

위 "첫 로딩 JS"의 "`vendor` 청크 점검(다음 PR)"을 마무리했다. `vite.config.ts`의 빌드 옵션을 하나씩 바꿔 빌드해 보고, 두 가지를
반영했다.

- **`vendor`에서 뺀 패키지**: `manualChunks`의 마지막 `return 'vendor'`는 이름을 붙이지 않은 패키지를 전부 한 청크에 넣는다. 진입
  청크의 앱 모듈이 쓰지 않는 `@radix-ui/react-select`·`react-switch`·`react-checkbox`, `@tanstack/react-virtual`·`virtual-core`는 이름을
  붙이지 않아 Rollup이 쓰는 쪽 청크에 넣게 했고, `idb`는 `firebase-vendor`로 옮겼다.
- **압축기**: `build.minify`를 `'esbuild'`에서 `'terser'`로 바꿨다(devDependency `terser` 5.51.2).

**측정 방법**: `origin/main`(dfe0924b)에서 옵션 하나만 바꿔 `CI=true pnpm exec vite build --mode production`으로 빌드했다(`.env` 없이,
Vite 6.4.6). "첫 로딩 JS"는 위 절과 같은 정의다 — `dist/index.html`의 진입 스크립트와 modulepreload 파일을 brotli 품질 11로 압축한 합.
기준 설정으로 3번 빌드한 크기는 바이트까지 같았다. 빌드 시간은 1~3회 값이라 참고만 한다.

| 바꾼 것                                                   | 첫 로딩 JS       | 전체 JS            | `vite build` | 판정                |
| --------------------------------------------------------- | ---------------- | ------------------ | ------------ | ------------------- |
| 기준                                                      | 192,902B, 6개    | 294,346B, 61개     | 2.3~3.9초    |                     |
| `return 'vendor'` 제거                                    | 172,839B(−10.4%) | 298,397B(+1.4%)    | 6.6초(1회)   | 기각                |
| `idb` + Radix 3개만 분리                                  | 185,699B(−3.7%)  | 296,531B(+0.7%)    | 2.3초        | 아래 줄에 포함      |
| 위 + 가상 스크롤 분리                                     | 176,953B(−8.3%)  | 297,047B(+0.9%)    | 2.3초        | 반영                |
| `minify: 'terser'`                                        | 185,308B(−3.9%)  | 284,196B(−3.4%)    | 3.4~4.2초    | 반영                |
| `target`을 es2022·chrome111·safari16.4로(`esnext`도 같음) | 190,120B(−1.4%)  | 290,519B(−1.3%)    | 2.3초        | 기각                |
| `cssMinify: 'lightningcss'`                               | 변화 없음        | CSS 13,521→15,535B | 2.2초        | 기각(CSS +14.9%)    |
| **반영한 조합**(`pnpm build`)                             | 170,158B(−11.8%) | 286,940B(−2.5%)    | 3.5초        | 청크 수 61개 그대로 |

- **`return 'vendor'` 제거를 기각한 이유**: `vendor`가 진입 청크에 합쳐져 진입 청크 원본이 152,684B에서 344,757B가 된다. 진입 청크는
  배포마다 해시가 바뀌므로 재방문자가 라이브러리 코드까지 다시 받는다. 재방문자가 실제로 더 받는 양은 재지 않았다.
- **`target`을 기각한 이유**: 얻는 것이 2,782B인데 그보다 오래된 브라우저에서는 문법 오류로 화면이 뜨지 않는다.
- **`lightningcss`가 커진 원인**은 조사하지 않았다.
- **가상 스크롤이 간 곳**: `PostFeedPage`와 `BookmarkPage`가 함께 쓰던 기존 청크(`post-card-grid.const`)에 들어갔다. 새 청크가 생기지
  않아 `/post`의 요청 수는 늘지 않는다(전체 청크 61개 그대로).

**동작 확인**: 반영한 빌드를 `vite preview`로 띄워 Playwright Chromium으로 봤다(API는 운영으로 프록시, 비로그인). `/post` 카드 9개가
그려졌고, 로그인 창(입력 3개, 뒤로가기로 닫힘)과 첫 카드 상세가 열렸다. 콘솔 에러는 로컬 출처라 거절된 RUM 전송(400)뿐이었다.
`ci.yml`의 zod·dayjs 로케일 검사 명령도 통과했다. `Select`는 로그인이 필요한 북마크 화면에만 있어 운영 빌드로는 열어 보지 못했다.

**CloudFront 압축과의 차이(반영 안 함)**: 운영 `vendor` 청크(원본 362,819B로 로컬 기준 빌드와 같다)의 전송 크기는 105,525B였고
(`curl -H 'Accept-Encoding: br'`, 2026-11-16), 같은 파일을 brotli 품질 11로 누르면 95,667B다. 첫 로딩 6개 합은 운영 212,815B, 로컬
192,902B다(로컬은 `.env`가 없어 진입 청크 원본이 약 1.2KB 작다). CloudFront가 요청 때 하는 압축이 약 10% 덜 줄인다. 미리 압축해
올리려면 S3 업로드와 캐시 헤더를 바꿔야 하고 brotli를 받지 못하는 클라이언트 처리가 필요해 따로 조사한다. → 조사 뒤 아래
"사전 brotli 압축"으로 반영했다.

### 사전 brotli 압축 (직접 측정, 2026-11-16)

배포 때 `/assets/`의 `.js`·`.css`를 brotli 품질 11로 미리 눌러 원본 옆에 `<파일>.br`로 올린다. br을 받는 요청은 CloudFront
Function이 `.br` 주소로 보내고, 나머지 요청은 원본을 CloudFront가 전처럼 실시간 압축한다. 계획과 비교한 안은
[`docs/plans/2026-11-16-precompressed-brotli-assets.md`](./plans/2026-11-16-precompressed-brotli-assets.md), 배포 절차와 되돌리는
순서는 [`DEPLOY.md`](./DEPLOY.md) "사전 brotli 압축".

```mermaid
flowchart TD
    R["GET /assets/js/x.js"] --> F{"spa-fallback.js<br/>Accept-Encoding에 br이 있나<br/>(q=0 제외)"}
    F -- 예 --> B["주소를 /assets/js/x.js.br로 바꿈"] --> S1["S3의 .br 사본을 그대로 전달<br/>Content-Encoding: br<br/>spa-status.js가 Vary: Accept-Encoding 추가"]
    F -- 아니오 --> O["주소 그대로"] --> S2["CloudFront가 원본을 실시간 압축<br/>gzip을 받으면 gzip, 아니면 무압축"]
```

**기대 크기**(운영 `bb8d49e0`, 첫 로딩 JS 6개 + CSS 1개. 운영 값은 `curl`로 받은 전송 크기, 사전 압축 값은 같은 커밋 로컬 빌드를
brotli 품질 11로 누른 합):

| 방식                    | 전송 크기                 |
| ----------------------- | ------------------------- |
| CloudFront gzip         | 217,244B                  |
| CloudFront brotli(이전) | 203,311B                  |
| 사전 brotli 11(이 변경) | 183,679B(−19,632B, −9.7%) |

FCP·LCP가 얼마나 달라지는지는 재지 않았다. 모바일 LCP는 썸네일 다운로드가 대부분이라(위 "LCP 데이터 요청 시점") RUM에서는 보이지
않을 수 있다.

**비교한 안**

| 안                                         | 판정 | 이유                                                                                              |
| ------------------------------------------ | ---- | ------------------------------------------------------------------------------------------------- |
| 그대로 둠(CloudFront 실시간 압축)          | 기각 | 약 10% 차이가 남는다                                                                              |
| `.br`만 올리고 `Content-Encoding: br` 고정 | 기각 | br을 풀지 못하는 클라이언트는 JS가 깨진다. 접근 로그가 없어 그런 요청이 얼마나 되는지 모른다      |
| 원본 + `.br`, Function이 요청마다 선택     | 채택 | br을 받지 않는 요청은 전과 같은 길로 간다                                                         |
| 위에 `.gz` 사전 압축까지                   | 기각 | 지원 브라우저는 모두 br을 보낸다. gzip 요청은 CloudFront가 이미 압축한다. 이득 크기는 재지 않았다 |

원본 옆에 사전 압축본을 두고 요청의 `Accept-Encoding`으로 고르는 형태는 nginx
[`gzip_static`](https://nginx.org/en/docs/http/ngx_http_gzip_static_module.html)·[`brotli_static`](https://github.com/google/ngx_brotli),
Caddy [`precompressed`](https://caddyserver.com/docs/caddyfile/directives/file_server)가 제공하는 방식과 같다(2026-11-16 웹 조회 도구로
읽은 내용이고 문장을 옮기지는 않았다). CloudFront에는 이 기능이 없고
[aws-samples/amazon-cloudfront-functions](https://github.com/aws-samples/amazon-cloudfront-functions)에도 예제가 없어 Function으로
직접 만들었다. `Accept-Encoding`은 브라우저가 정하는 헤더라 앱 코드로는 바꿀 수 없다
([MDN Forbidden request header](https://developer.mozilla.org/en-US/docs/Glossary/Forbidden_request_header), 같은 방법으로 읽음).

**전환 전 시험**(운영 CloudFront, 실제 자산과 겹치지 않는 `assets/_precompress-test/`에 17,201B짜리 시험 JS 2개와 `.br` 사본을 올리고
Function을 그 경로에만 적용해 요청 13회. 본문은 풀어서 원본의 SHA-256과 비교했다):

| 요청의 `Accept-Encoding`  | 받은 `Content-Encoding` | 크기                      | 원본과 같은가 |
| ------------------------- | ----------------------- | ------------------------- | ------------- |
| `gzip, deflate, br, zstd` | br                      | 2,878B(올린 `.br` 그대로) | 같음          |
| `br`                      | br                      | 2,877B(올린 `.br` 그대로) | 같음          |
| `gzip`                    | gzip                    | 4,167B                    | 같음          |
| `br;q=0, gzip`            | gzip                    | 4,167B                    | 같음          |
| `zstd`                    | 없음                    | 17,201B                   | 같음          |
| 헤더 없음                 | 없음                    | 17,201B                   | 같음          |

- **CloudFront는 `.br` 사본을 다시 누르지 않았다.** 받은 크기가 올린 파일과 바이트까지 같다. `.js.br` 주소를 직접 요청해도
  같았고, `content-type`은 13회 모두 올릴 때 준 `text/javascript`였다.
- **br 요청과 그 외 요청의 캐시가 섞이지 않았다.** 한 파일은 br → gzip → br → gzip, 다른 파일은 gzip → br → gzip → br 순으로 보냈고
  매번 요청한 방식대로 나왔다. Function이 주소를 바꾼 뒤에 캐시를 찾는다는 뜻이다. 그 전에는 gzip만 받는 요청이 먼저 오면 그 엣지가
  br 브라우저에도 gzip본을 주는 일이 있었는데(같은 날 운영에서 관찰), br 요청이 다른 주소로 가므로 이 경로에서는 생기지 않는다.
- **`.br` 응답에는 `Vary` 헤더가 없었다.** CloudFront가 직접 누른 gzip 응답에는 `vary: Accept-Encoding`이 붙었다. 그래서
  `spa-status.js`가 `.br` 응답에 이 헤더를 붙인다.

**운영 전환 결과**(2026-11-16, #630 배포 run 43807035636 뒤 Function 두 개를 CloudShell에서 배포. `Accept-Encoding: gzip, deflate, br,
zstd`로 `curl` 1회씩 받은 전송 크기. "전"은 같은 날 `bb8d49e0`에서 CloudFront가 실시간으로 누른 값, "후"는 `e39392ce`의 사전 압축
사본이다. 두 커밋 사이에 앱 소스는 바뀌지 않았다):

| 파일            | 전       | 후                        |
| --------------- | -------- | ------------------------- |
| `vendor`        | 83,484B  | 75,584B                   |
| `index`(진입)   | 43,199B  | 39,161B                   |
| `react-vendor`  | 43,934B  | 39,654B                   |
| `util-vendor`   | 10,337B  | 9,480B                    |
| `router-vendor` | 5,781B   | 5,315B                    |
| `query-vendor`  | 1,454B   | 1,386B                    |
| CSS             | 15,122B  | 13,521B                   |
| **합계**        | 203,311B | 184,101B(−19,210B, −9.4%) |

- 7개 모두 `content-encoding: br`, `vary: Accept-Encoding`으로 나왔고, 풀어 본 본문은 요청 종류(br만, gzip만, `br;q=0, gzip`, 헤더 없음)에
  상관없이 같았다. gzip만 받는 요청의 진입 청크는 47,292B(CloudFront 실시간 gzip), 헤더 없는 요청은 152,631B(무압축)였다.
- 이 변경 이전 빌드의 진입 청크(`.br` 짝 없음)는 br을 받는 요청에 S3 403, gzip만 받는 요청에 200이었다. 예상한 동작이다
  ([`DEPLOY.md`](./DEPLOY.md) "사전 brotli 압축"). 그 403을 받은 옛 탭이 실제로 새로고침되는지는 운영에서 재현하지 않았다(판단 코드는
  `chunk-reload.util.test.ts`가 본다).
- Playwright Chromium으로 운영 `/post`를 열어 글 링크 21개가 그려지고 콘솔 오류·경고가 0건인 것을 봤다. 받은 JS·CSS 32개 중 본문이
  비어 있는 것은 없었다.
- `cloudfront-drift-check.yml`을 수동으로 돌려 LIVE Function 코드가 레포 파일과 같은 것을 확인했다(run 43813379606).
- FCP·LCP 변화는 재지 않았다.

### 피드 썸네일 사본 (직접 측정, 2026-11-25)

목록(피드 카드, 북마크 한 줄)은 BE가 글을 쓸 때 가로 960px로 줄여 둔 사본(`ogImageThumbnail`)을 그리고, 사본이 없으면 원본
(`ogImage`)을 그린다. 상세 화면은 카드를 최대 896px로 크게 그려 원본을 쓴다(`PostCard.tsx`의 `isDetail`). 고른 이유와 기각한
안은 [`DECISIONS.md`](./DECISIONS.md) 2026-11-25 "피드 외부 썸네일", 사본을 만드는 흐름은 BE
[`docs/OG-THUMBNAIL.md`](https://github.com/BAECHAN/link-sphere_BE_NEW/blob/main/docs/OG-THUMBNAIL.md)에 있다. 2026-11-26부터 BE는
줄인 결과가 받은 원본보다 작을 때만 사본을 둔다(아래 "원본보다 큰 사본 정리"). 2026-12-26부터 유튜브 그림은 크기와 상관없이 사본을
두지 않고 원본을 그린다(유튜브 규정, BE `docs/OG-THUMBNAIL.md` §5-3).

```mermaid
flowchart LR
    L["목록 카드"] --> Q{"ogImageThumbnail이 있나"}
    Q -- 예 --> C["linksphere.click/og-thumbnails/…<br/>같은 출처, 1년 캐시, Set-Cookie 없음"]
    Q -- 아니오 --> O["외부 사이트의 원본"]
    D["상세 카드(isDetail)"] --> O
```

**기존 글 소급 결과**(운영, 2026-11-25. 수는 읽기 전용 계정으로 `posts`를 셌고, 실패 이유·사이트는 소급 잡의 CloudWatch 항목별
로그 `[OgThumbnail] 사본 없음`의 `reason`·`host`를 셌다):

| 항목           | 값                               |
| -------------- | -------------------------------- |
| 이미지 있는 글 | 314                              |
| 사본이 생긴 글 | 293(JPEG 289, PNG 4)             |
| 못 만든 글     | 21(아래 표). 원본을 계속 받는다  |
| 첫 사본        | 원본 392,553B → 53,752B, 960×540 |

| 못 만든 이유         | 사이트(글 수)                                                                                             |
| -------------------- | --------------------------------------------------------------------------------------------------------- |
| 읽을 수 없는 형식(8) | `i.ytimg.com`(5), `a.storyblok.com`, `static.api7.ai`, `yt3.ggpht.com`                                    |
| 404(7)               | `i.ytimg.com`(2), `i9.ytimg.com`, `kciter.so`, `claude-code.mintlify.app`, `vercel.com`, `labelstud.io`   |
| 415(3)               | `img1.daumcdn.net`(3)                                                                                     |
| 429(2)               | `opengraph.githubassets.com`(2). 요청 제한 응답이라 소급을 다시 부르면 생길 수 있다(다시 부르지는 않았다) |
| 403(1)               | `repository-images.githubusercontent.com`                                                                 |

**배포 뒤 새 글**(운영, 2026-11-25 22:00~22:14 UTC, 읽기 전용 계정과 CloudWatch): 새 글 5개 가운데 og 이미지가 있는 3개(봇 글
2, 사람 글 1)에 모두 사본이 생겼다. 사람 글은 등록 약 1.8초 뒤 사본이 저장됐다. 그 등록 요청에서 `og-thumbnail` 발행이 먼저
나가 첫 발행 비용(`[LambdaSelfInvoker] 첫 발행 구간` totalMs=712)을 냈고, 이어진 `ai-analysis` 발행은 51ms였다(로그 시각
차이). 첫 발행 비용은 전에도 AI 발행이 내던 것이라, 등록 응답에 더해진 시간은 두 번째 발행 약 51ms로 본다. 표본은 1건이다.

- 사본 하나를 GET하면 200, `content-type: image/jpeg`, `cache-control: public, max-age=31536000, immutable`이고 `Set-Cookie`가
  없다(`curl -D -`, 2026-11-25).
- 500KB를 넘는 원본 22개를 줄였을 때의 합계(원본 31.8MB → 960px 2.36MB)는 계획
  [`plans/2026-11-25-og-thumbnail.md`](./plans/2026-11-25-og-thumbnail.md) "운영 실측"에 있다.

**Lighthouse CI `/post`**(PR CI, 데스크톱 프리셋 5회, job 아티팩트 `lighthouse-report`. 그리는 피드는 측정할 때의 운영 피드다.
두 측정 사이에 새 글 3개가 맨 위에 올라와, #689 첫 화면에 있던 토스·위시켓·카카오 글 3개가 #690 첫 화면에서 빠졌다):

| 측정                                                 | 이미지 합계(`resource-summary.image.size`) | Performance 중앙값 |
| ---------------------------------------------------- | ------------------------------------------ | ------------------ |
| #689 CI(2026-11-25, 사본 전)                         | 1,730,230B(경고 기준 1,000,000 초과)       | 95                 |
| #690 CI(2026-11-26, 이 변경)                         | 595,602~595,814B(5회 모두 기준 안)         | 95                 |
| #691 CI(2026-11-26, 아래 "원본보다 큰 사본 정리" 뒤) | 562,441~562,558B(5회 모두 기준 안)         | 95                 |

첫 화면이 달라 위 두 값의 차이에는 큰 이미지 글이 밀려난 몫도 섞여 있다. 그래서 두 화면을 각각 원본과 사본으로 받았을 때를
셌다. 두 실행에 있는 이미지는 그 전송 크기(`network-requests`의 `transferSize`)를 쓰고, 한쪽에만 있는 6장은 2026-11-26에 원본·
사본을 1회씩 GET한 본문 크기로 채웠다(헤더 몇백 바이트 차이는 무시).

| 첫 화면(썸네일 7장 + 프로필 사진 2장) | 원본으로 받으면  | 사본으로 받으면 |
| ------------------------------------- | ---------------- | --------------- |
| #689 때                               | 1,730,230B(실측) | 약 327,500B     |
| #690 때                               | 약 1,196,900B    | 595,730B(실측)  |

- 두 화면 모두 원본이면 기준을 넘고, 사본이면 기준 안이다.
- 줄어든 몫은 큰 PNG에서 나왔다. 토스 1,443,892 → 32,183, 새 토스 글 914,184 → 373,764(PNG로 저장됨. BE는 투명 픽셀이 있을
  때만 PNG로 저장한다), 네이버 D2 153,676 → 66,856, 카카오 95,026 → 56,605.
- 썸네일 10장 중 5장은 사본이 원본보다 컸다. YouTube `hqdefault.jpg` 4장은 480×360이라 줄이지 않고 JPEG 품질 80으로 다시
  저장만 해 약 45% 커졌고(14,965~23,858 → 22,239~34,676), 위시켓 PNG는 77,263 → 105,871이었다. 그래서 BE 규칙을 바꾸고 기존
  사본을 정리했다(아래 "원본보다 큰 사본 정리").
- 5회 중 첫 실행만 Performance 85였다. LCP(1,352ms)는 다른 실행(1,249~1,684ms)과 비슷했고, TBT 207ms·Speed Index 2,212ms가
  점수를 깎았다(나머지 실행은 TBT 0ms). #688에서 85가 나온 실행들은 LCP가 약 1.2초 길었어서(2,602~2,646ms) 모양이 다르다.
  원인은 확인하지 않았다.

**원본보다 큰 사본 정리**(운영, 2026-11-26). BE는 줄인 결과가 받은 원본보다 작을 때만 사본을 두게 됐다(BE
[#231](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/231), 규칙과 커지는 이유는 BE `docs/OG-THUMBNAIL.md` §5-3). 기존 사본은
원본·사본 크기를 먼저 재고, 사본이 원본보다 작지 않은 149개 글만 사용자가 사본 주소를 비운 뒤 소급을 다시 돌렸다(계획 BE
[`docs/plans/2026-11-26-og-thumbnail-not-smaller.md`](https://github.com/BAECHAN/link-sphere_BE_NEW/blob/main/docs/plans/2026-11-26-og-thumbnail-not-smaller.md)).

| 항목                                                              | 정리 전     | 정리 뒤     | 차이                        |
| ----------------------------------------------------------------- | ----------- | ----------- | --------------------------- |
| 사본이 있는 글(og 이미지가 있는 글 317개 중)                      | 296         | 149         | −147(비움 149, 새로 생김 2) |
| 사본이 원본보다 작지 않은 글                                      | 149         | 0           | −149                        |
| 피드 카드 이미지 합계(같은 305개 글, 카드 한 장 = 사본 또는 원본) | 11,717,484B | 10,601,944B | −1,115,540B(−9.5%)          |
| 그중 YouTube(`i.ytimg.com`) 글 151개                              | 4,075,391B  | 3,087,515B  | −987,876B(−24.2%)           |
| YouTube 글 중 사본이 있는 글                                      | 146         | 13          | −133                        |
| S3 사본 용량(글이 가리키는 사본의 합)                             | 11,284,580B | 7,207,441B  | −4,077,139B                 |

- 재는 법: 글 목록은 읽기 전용 계정으로 뽑았다. 사본은 HEAD 1회의 `content-length`, 원본은 정리 전에 BE와 같은 요청 머리
  (UA·`Accept`)로 GET 1회 한 본문 크기다. 정리 뒤에는 사본만 다시 쟀고, 정리 전에 429로 못 잰 `opengraph.githubassets.com` 원본
  5개만 다시 받았다. 원본이 404·415·403 등이라 카드 크기를 못 잰 글(정리 전 12개, 뒤 11개)은 빼고 두 측정 모두 잰 305개로 비교했다.
- 뺀 사본 149개의 사이트: `i.ytimg.com` 133, `img1.daumcdn.net` 3, `file1.jobkorea.co.kr`·`img1.kakaocdn.net`·`codingeverybody.kr`
  각 2, 그 밖 7곳 각 1. 정리 전 측정 목록과 소급 항목별 로그(`[OgThumbnail] 사본 없음 - … reason: not-smaller`)가 사이트별로 같았다.
- 소급 재실행은 사본이 없는 170개(비운 149 + 전부터 실패하던 21)를 다시 판단했다. 149개는 `not-smaller`, 2개는 지난 소급 때
  429로 빠졌던 GitHub 글이라 사본이 새로 생겼고(둘 다 원본보다 작다), 19개는 같은 이유로 다시 실패했다. 첫 소급 로그부터 마지막
  처리까지 약 9분 45초였다(첫 1건 결과를 확인한 시간 포함).
- BE 요청 머리와 브라우저 요청 머리(`image/avif,image/webp,…`)로 둘 다 받은 원본 301개는 크기와 형식이 모두 같았다. 브라우저가
  받는 원본도 위 숫자와 같다.
- 지운 사본 주소는 CloudFront 엣지에 캐시된 채 한동안 200을 낸다(`x-cache: Hit`, 정리 전 측정의 HEAD가 채웠다. 쿼리 문자열은
  캐시 키에 없어 우회되지 않는다). 그 글의 사본 주소가 비어 있어 피드는 그 주소를 부르지 않는다. S3 삭제는 소급 로그에
  `[OgThumbnail] 사본 지우기 실패`가 한 줄도 없는 것으로 확인했다(로컬 조회 키는 S3 객체를 읽지 못한다).
- Lighthouse CI `/post`(#691, 위 Lighthouse 표): 첫 화면은 #690 때와 같은 글 9장이었다. YouTube 4장이 사본(첫 실행 합
  105,845B) 대신 원본(72,669B)을 받아 33,176B 줄었고, 이미지 합계는 595,602~595,814B에서 562,441~562,558B가 됐다. 중앙값은
  95 그대로다. 5회 중 첫 실행이 66이었는데, LCP(1,754ms)는 다른 실행(1,338~1,749ms)과 비슷하고 TBT 403ms·Speed Index
  4,267ms가 점수를 깎았다(나머지는 TBT 0ms). 이 PR은 문서만 바꿔 앱 코드가 #690과 같고, #690 첫 실행(85)과 같은 모양이다. 원인은
  확인하지 않았다.

### 운영 피드의 Lighthouse 경고 네 가지 (직접 측정, 2026-12-31)

운영 `/post`를 평소 쓰는 Chrome의 Lighthouse로 재면 경고 네 가지가 떴다. 우리가 고칠 수 있는 두 가지(봇 사진 캐시, 확대 코드)만 고치고
나머지는 그대로 뒀다. 계획은 [`docs/plans/2026-12-31-lighthouse-cache-viewer.md`](./plans/2026-12-31-lighthouse-cache-viewer.md).

| 경고                               | 원인                                                                                                                                                                     | 조치                                                               |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| 캐시 기간: `/bots/*.webp`          | `deploy.yml`이 `public/bots/`를 캐시 기간 없이 올렸다(`curl -I`에 `cache-control` 없음)                                                                                  | 1년 캐시로 올린다([`CACHE-STRATEGY.md`](./CACHE-STRATEGY.md) §5.2) |
| 캐시 기간: `cwr.js`, `i.ytimg.com` | AWS와 유튜브가 `max-age=7200`을 준다(`curl -I`)                                                                                                                          | 우리가 바꿀 수 없어 그대로 둔다                                    |
| 안 쓰는 JS 589KB                   | 521KB는 측정한 브라우저의 확장 프로그램, 44KB는 우리 `vendor`                                                                                                            | `vendor`에서 이미지 확대 라이브러리(`react-zoom-pan-pinch`)를 뺀다 |
| 요청 사슬 1,730ms                  | 끝의 `post/{id}`는 카드에 마우스나 초점이 닿으면 상세를 미리 받는 요청(`usePostCard.ts`의 `handlePrefetchDetail`)이다. 측정 중 마우스가 카드 위에 있었다는 것은 추정이다 | 일부러 넣은 동작이라 그대로 둔다                                   |
| LCP 그림을 HTML에서 찾을 수 없음   | 그림 주소가 글 목록 API 응답에 있다. 이 앱은 서버가 HTML을 그리지 않는다                                                                                                 | 그대로 둔다(아래)                                                  |

**첫 로딩 크기**: `RootLayout.tsx`가 `GlobalImageViewer`를 `lazy`로 받고, `vite.config.ts`의 `manualChunks`가 `react-zoom-pan-pinch`를
`vendor`에 넣지 않는다. 둘 중 하나만 하면 라이브러리가 첫 로딩에 남는다. `lazy`만 하면 `vendor`에
남고, `manualChunks`만 고치면 정적 import를 따라 진입 청크로 간다(뒤쪽은 코드로 판단했고 빌드로 재지 않았다).

| 로컬 빌드(brotli 품질 11) | 전       | 후                 |
| ------------------------- | -------- | ------------------ |
| 첫 로딩 JS 6개 + CSS 1개  | 212,773B | 198,868B(−6.5%)    |
| 그중 `vendor`             | 90,758B  | 77,956B            |
| `GlobalImageViewer` 청크  | 없음     | 14,631B(따로 받음) |
| 전체 JS                   | 344,037B | 345,833B(+0.5%)    |

- 재는 법: 같은 커밋(129852df)에서 `CI=true pnpm build`를 변경 전후로 한 번씩 돌리고, `dist/index.html`의 진입 스크립트·modulepreload·
  스타일시트를 brotli 품질 11로 누른 합이다.
- 확대 코드는 앱이 처음 그릴 때 따로 요청한다. 피드가 다 보일 때까지 기다리지는 않는다. 그래서 한 번 방문해 받는 전체 양은 줄지 않고
  HTML이 먼저 받게 하는 양만 준다. FCP·LCP가 얼마나 달라지는지는
  재지 않았고, 비슷한 크기의 `zod`를 뺐을 때는 차이가 측정 오차 안이었다(위 "첫 로딩 JS").
- 코드가 오기 전에 사진을 누르면 도착한 뒤에 창이 열린다. 그 사이 댓글 이미지를 두 번 누르면 히스토리 칸이 두 개 쌓여 두 번 닫아야 했고,
  `MarkdownContent.tsx`의 `openImageViewerFor`에 이미 열렸는지 보는 가드를 더했다(`e2e/image-viewer-zoom.spec.ts`).

**LCP 경고를 그대로 둔 이유**(2026-12-31 사용자 결정): web.dev는 방문의 75% 이상에서 LCP를 2.5초 이하로 권하고, 꾸준히 그 안이면
세부 비율은 크게 중요하지 않다고 설명한다([Optimize LCP](https://web.dev/articles/optimize-lcp)). 실사용자 p75는 2.13초다(2026-10-28 ~ 11-14,
130건, 기기 구분 없음, [`RUM.md`](./RUM.md) §9).

| 안                                 | 판정 | 이유                                                                                            |
| ---------------------------------- | ---- | ----------------------------------------------------------------------------------------------- |
| 서버가 HTML을 그린다(SSR)          | 기각 | HTML을 만드는 서버가 새로 필요하고 라우팅·로그인·캐시를 다시 설계해야 한다                      |
| HTML에서 글 목록 API를 먼저 부른다 | 기각 | 그림 주소는 여전히 HTML에 없어 경고가 남고, 로그인한 사람은 인증 복원을 기다려야 해 효과가 작다 |
| 그대로 둔다                        | 채택 | 실사용자 p75가 권장 범위 안이다                                                                 |

다시 검토할 때: RUM의 LCP p75가 2.5초를 넘거나, 검색으로 들어오는 방문이 중요해질 때.

**운영을 브라우저에서 잴 때**: 시크릿 창에서 확장 프로그램을 끄고(시크릿에서 허용한 확장은 따로 꺼야 한다), 측정하는 동안 마우스를 페이지 밖에
둔다. 그러지 않으면 확장 프로그램의 JS가 "안 쓰는 JS"에, 카드 미리 받기가 요청 사슬에 섞인다.

### Radix 업데이트로 커진 vendor (직접 측정, 2027-01-02)

npm 패키지 43개를 올린 [#931](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/931) 배포 뒤 `vendor`가 brotli 기준 8,250B(10.6%)
커졌다. 원인은 Radix 부품들의 새 버전이고, 옛 버전으로 고정하지 않고 그대로 두기로 했다(2027-01-02 사용자 결정).

| brotli 품질 11                       | 전(335653e6) | 후(050fed76)    |
| ------------------------------------ | ------------ | --------------- |
| `vendor`                             | 77,999B      | 86,249B(+10.6%) |
| 첫 로딩 JS 6개(진입 + modulepreload) | 185,736B     | 194,020B(+4.5%) |
| `/post` 첫 화면이 받는 JS 50개 전체  | 277,158B     | 288,482B(+4.1%) |

- `/post` 전체의 증가분 11,324B 중 `vendor`가 8,250B, 가상 스크롤이 든 청크가 2,356B, `form-vendor`가 510B다. 뒤의 둘은 바로 다음
  [#934](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/934)에서 라이브러리 버전이 또 올라 지금 값과 다를 수 있다.
- FCP·LCP가 얼마나 달라졌는지는 재지 않았다.

**패키지별 증가분**: terser를 거친 `vendor` 안의 원본 바이트다. 합은 파일의 증가분 29,824B와 같고, 그중 Radix가 29,505B(98.9%)다.

| 패키지                              | 전      | 후      | 차이     |
| ----------------------------------- | ------- | ------- | -------- |
| `@radix-ui/utils`                   | 6,221B  | 16,492B | +10,271B |
| `@radix-ui/react-popover`           | 5,147B  | 10,329B | +5,182B  |
| `@radix-ui/react-dismissable-layer` | 6,027B  | 8,797B  | +2,770B  |
| `@radix-ui/react-tooltip`           | 8,390B  | 11,125B | +2,735B  |
| `@radix-ui/react-dialog`            | 5,543B  | 8,099B  | +2,556B  |
| `@radix-ui/react-menu`              | 13,241B | 14,916B | +1,675B  |
| `@radix-ui/react-roving-focus`      | 3,657B  | 5,247B  | +1,590B  |
| `@radix-ui/react-focus-scope`       | 4,537B  | 5,548B  | +1,011B  |
| `@radix-ui/react-portal`            | 672B    | 1,436B  | +764B    |
| 그 밖의 Radix                       |         |         | +951B    |
| `tailwind-merge`                    | 31,013B | 31,733B | +720B    |
| `@floating-ui/*` 4개                | 22,300B | 21,599B | −701B    |
| 나머지                              |         |         | +300B    |

- **패키지 자체의 코드가 늘었다.** 두 버전이 함께 들어간 패키지는 늘지 않았다. 폼 초기화 코드 693B는 select·switch·checkbox(`vendor` 밖)에
  있던 것이 `@radix-ui/utils`(`vendor` 안)로 옮겨 온 것으로 보인다(전·후 코드를 견준 추정).
- **늘어난 이유**: 변경 기록에는 다른 창·iframe·shadow root 안에서의 동작, 겹친 모달이 접근성 트리에서 숨겨지던 문제, Popover의 새
  `loopFocus` 속성이 적혀 있다([popover](https://github.com/radix-ui/primitives/blob/main/packages/react/popover/CHANGELOG.md),
  [utils](https://github.com/radix-ui/primitives/blob/main/packages/core/utils/CHANGELOG.md)). 이 앱 코드에는 iframe·`window.open`·
  shadow root·`loopFocus`가 없다. 늘어난 코드 중 앱이 쓰지 않는 비율은 재지 않았다.
- **되돌려서 확인**: 후 커밋에서 Radix 직접 의존성 12개만 전 버전으로 내리니 `vendor`가 78,245B가 됐다(증가분의 97%가 사라짐).

**비교한 안**(줄어드는 양은 brotli)

| 안                                                   | 판정 | 줄어드는 양            | 이유                                                                                |
| ---------------------------------------------------- | ---- | ---------------------- | ----------------------------------------------------------------------------------- |
| 그대로 둔다                                          | 채택 | 0                      | 새 버전의 버그 수정을 받는다                                                        |
| Radix 12개를 전 버전으로 고정                        | 기각 | `vendor` 8,004B        | 아래 버그 수정을 잃고 업데이트를 계속 막아야 한다                                   |
| Popover 하나만 전 버전으로                           | 기각 | 오히려 1,831B 늘어남   | Radix는 하위 패키지를 정확한 버전으로 고정해, 16개 패키지가 두 버전으로 들어간다    |
| 알림 종의 Popover를 따로 받기                        | 기각 | 첫 로딩 최대 1,878B    | 로그인한 사람에게 종이 늦게 뜰 수 있다. 값은 Popover를 빈 부품으로 바꿔 잰 상한이다 |
| `@radix-ui/utils`의 폼 전용 모듈을 `vendor`에서 빼기 | 기각 | 첫 로딩 437B           | 얻는 것에 비해 `manualChunks` 예외가 는다. 전체 JS는 415B 늘어난다                  |
| Popover나 메뉴를 `vendor`에서 빼기                   | 기각 | 오히려 810~915B 늘어남 | 진입 청크의 앱 모듈이 바로 써서 진입 청크로 옮겨 갈 뿐이다                          |

고정하면 잃는 수정에는 브라우저 탭으로 돌아올 때 툴팁이 열리던 문제
([tooltip 1.5.2](https://github.com/radix-ui/primitives/blob/main/packages/react/tooltip/CHANGELOG.md))와 바깥을 터치하면 탭이 끝나기 전에
창이 닫히던 문제([dismissable-layer 1.3.1](https://github.com/radix-ui/primitives/blob/main/packages/react/dismissable-layer/CHANGELOG.md))가
있다. 이 앱에서 실제로 겪었는지는 확인하지 않았다.

**측정 방법**

- 커밋마다 `pnpm install --frozen-lockfile` 뒤 Node 24.24.0으로 `pnpm exec vite build --mode production`을 돌렸다. 두 커밋의 `vendor`는
  운영 파일과 해시·크기가 같았다.
- `dist/stats.html`의 크기는 terser를 거치기 전 값이라 실제 파일의 증가분과 맞지 않는다. 패키지별 크기는
  `vite build --sourcemap hidden`으로 만든 소스맵에서 압축된 코드의 구간을 원본 패키지별로 더했다. 이 옵션을 켜도 JS 파일은 그대로다.
- `/post` 전체는 빌드를 로컬 서버로 띄우고 API를 목으로 막아 Playwright Chromium으로 비로그인 화면을 열고, 글이 보인 뒤 3초까지 받은 JS를
  더했다. 데스크톱과 모바일(Pixel 7) 값이 같았다.

## Best Practices 77점 사례 (2026-10-26)

사용자가 평소 쓰는 Chrome(로그인 상태)의 DevTools Lighthouse 13.4.1로 운영 `/post/:id`를 재자 Best
Practices가 77점이 나왔다. 감점은 `third-party-cookies`(가중치 5)와 `inspector-issues`(가중치 1) 두 항목뿐이었다.
Lighthouse 13의 적용 대상 가중치 합이 26이라 20/26 = 77점이다.

- **원인**: og 썸네일(`packages/ui/src/atoms/link-thumbnail.tsx`)은 외부 사이트 이미지를 `<img>`로 바로 불러온다.
  그러면 브라우저가 사용자 쿠키 저장소에 이미 있던 그 사이트 쿠키를 함께 보낸다. 2026-11-25부터 목록 카드는 사본이 있으면
  같은 출처에서 받지만, 이 사례의 상세 화면과 사본이 없는 글은 지금도 외부 이미지를 바로 받는다(위 "피드 썸네일 사본"). 리포트에는 jobkorea·thevc
  배너 이미지 요청에 실린 Hotjar(`_hjSession*`)·RTB House(`__rtbh.*`) 쿠키 8개가 찍혔다.
- **CI·headless에서 재현되지 않는 이유**: 쿠키 저장소가 비어 있어 실을 쿠키가 없다. 같은 날 운영을 headless
  Lighthouse 12.6.1로 재면 96~100점이었다. 점수는 "피드에 뜬 외부 이미지 × 측정하는 사람의 쿠키 저장소"에 따라
  달라지므로, 이 감점은 어떤 자동 측정으로도 재현되지 않는다.
- **조치**: 앱 HTML 응답에 `Cross-Origin-Embedder-Policy: credentialless`를 붙인다
  (`infra/cloudfront-functions/spa-status.js`). MDN은 이 값을 _"no-cors 모드로 요청하는 교차 출처 리소스를
  CORP 헤더 없이 불러올 수 있다. 이때 요청은 자격 증명 없이 보내진다: 요청에서 쿠키를 빼고, 응답의 쿠키도
  무시한다"_(번역, [MDN COEP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Embedder-Policy))고
  설명한다. 지원 범위는 Chrome 96·Firefox 119이고 Safari는 미지원이다
  ([MDN BCD](https://github.com/mdn/browser-compat-data/blob/main/http/headers/Cross-Origin-Embedder-Policy.json)).
  쿠키가 있어야만 이미지를 주는 사이트가 있다면 그 썸네일은 대체 아이콘으로 바뀐다.

**검증 결과 (직접 측정, 2026-10-26)** — Playwright Chromium. 외부 이미지 호스트에 더미 쿠키를 심고, 진짜
헤더를 보내는 로컬 서버로 비교했다.

| 비교                                                                                         | 헤더 없음                                   | COEP `credentialless` |
| -------------------------------------------------------------------------------------------- | ------------------------------------------- | --------------------- |
| 외부 이미지 3개 요청의 `Cookie` 헤더                                                         | 3개 모두 실림                               | 없음                  |
| Chrome 쿠키 이슈(`Audits.issueAdded`)                                                        | `WarnThirdPartyPhaseout` 3건 + SameSite 1건 | 없음                  |
| 운영을 중계한 `/post`·`/post/:id`·`/auth/login`의 API 응답·외부 이미지 로드 수·RUM·콘솔 에러 | 기준                                        | 차이 없음             |

`WarnThirdPartyPhaseout`은 Lighthouse `third-party-cookies` 감사가 세는 사유다(설치본
`lighthouse@12.6.1/core/audits/third-party-cookies.js`). Playwright `route.fulfill`로 문서 응답에 헤더를 끼워 넣는
방식은 COEP가 적용되지 않아(쿠키가 그대로 실림) 이 시험에 쓸 수 없었다. 진짜 헤더를 보내는 서버로 재야 한다.

## 자주 발생하는 문제

- **`Error: Unable to connect to Chrome`** — 이 머신에 Chrome/Chromium이 없다.
  `npx playwright install chromium`으로 설치되는 브라우저를 LHCI가 자동으로 찾지
  못하면 `CHROME_PATH` 환경변수로 직접 경로를 지정한다.
- **측정마다 점수가 크게 흔들린다** — 다른 워크트리에서 동시에 `pnpm dev`/`pnpm preview`나
  무거운 빌드를 돌리고 있지 않은지 먼저 확인한다. Lighthouse variability 문서는
  _"같은 머신에서 동시에 여러 측정을 돌리지 말라"_(번역)고 명시한다.
- **API 호출이 전부 막혀 데이터 없는 화면을 잰다(콘솔에 CSP `connect-src` 위반)** —
  `SKIP_CSP_INJECTION=1` 없이 `pnpm build`한 경우다. 로컬 `.env`의 `VITE_API_BASE_URL`은
  운영 API(`https://linksphere.click/api`, `localhost:4173`과 교차 출처)인데,
  `scripts/inject-csp.js`가 주입하는 CSP의 `connect-src`에는 이 도메인이 없어 호출이
  전부 막힌다. 로그인 필요 페이지 측정은 로그인 API부터 막힌다. CI(`ci.yml`의
  `lighthouse` job)도 같은 이유로 이 변수를 준다.
- **CORS 에러로 `/api/*` 호출이 실패한다** — Lighthouse 빌드는 운영 API
  `https://linksphere.click/api`(CloudFront 경유)를 부른다. BE CORS 허용 목록에
  `http://localhost:*`가 있어(`Access-Control-Allow-Origin: <origin>`,
  `Access-Control-Allow-Credentials: true`, 2026-10-02 curl preflight로 확인)
  `localhost:4173`에서 호출해도 정상 동작해야 한다. 그래도 막히면 BE 쪽 CORS 설정이
  바뀌었을 가능성이 높다. Lambda Function URL을 직접 부르면 OAC 잠금(2026-09-29) 이후
  CORS가 아니라 403이다.
- **PR 댓글이 "측정 결과가 없다"인데 job 로그와 아티팩트에는 측정이 있다** — 보고 스크립트가 결과 파일을 못 고른
  경우다. `scripts/lib/lighthouse-report.js`의 `isLhrFile`은 LHCI가 결과를 다시 읽을 때 쓰는 패턴(`@lhci/utils`
  패키지 `saved-reports.js`의 `LHR_REGEX`)과 같아야 한다. `@lhci/cli`를 0.15.1에서 0.16.0으로 올린 #618(2026-11-13)부터
  파일 이름 뒤에 `-<숫자>`가 붙었는데 스크립트가 옛 꼴만 받아, 그때부터 이 수정까지 PR 댓글의 점수 표가 비었다.
  job의 성공·실패는 `lhci autorun`의 기준 검사가 정하므로 그동안에도 Best Practices 판정은 돌았다. LHCI를 올리는
  PR에서는 아티팩트 `lighthouse-report`를 받아 `node scripts/lighthouse-report.js <받은 폴더>`로 표가 나오는지 본다.
