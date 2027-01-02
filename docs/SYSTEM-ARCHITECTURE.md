# Link-Sphere 시스템 아키텍처

프로젝트 전반의 시스템 구성, 배포 파이프라인, FE/BE 아키텍처를 Mermaid 다이어그램으로 정리한 문서입니다.
상세 패턴·컨벤션은 FE는 [FE-ARCHITECTURE.md](./FE-ARCHITECTURE.md), BE는 BE 레포
[`docs/BE-ARCHITECTURE.md`](https://github.com/BAECHAN/link-sphere_BE_NEW/blob/main/docs/BE-ARCHITECTURE.md)를 참고하세요.

---

## 1. 시스템 컨텍스트

사용자, 프론트엔드, 백엔드, 외부 서비스 간의 관계입니다.

```mermaid
flowchart LR
  subgraph user [User]
    Browser[Browser]
  end
  subgraph dns [Route53 + ACM]
    R53["Route 53<br/>linksphere.click"]
    ACMCert["ACM 인증서<br/>(us-east-1)"]
  end
  subgraph edge [CloudFront]
    WAF["WAF<br/>(Web ACL)"]
    CF[CloudFront]
  end
  subgraph fe [Frontend]
    S3[(S3 정적 호스팅)]
  end
  subgraph be [Backend]
    Lambda["AWS Lambda (SnapStart)<br/>Function URL"]
  end
  subgraph external [External]
    Supabase[(Supabase DB + Storage)]
    Gemini[Gemini API]
    SES[AWS SES]
    FCM[Firebase Cloud Messaging]
    YouTube[YouTube Data API]
  end
  R53 -->|ALIAS| CF
  ACMCert -.인증서.-> CF
  Browser -->|HTTPS| WAF
  WAF --> CF
  CF -->|"/*"| S3
  CF -->|"/api/* (OAC 서명)"| Lambda
  Lambda --> Supabase
  Lambda --> Gemini
  Lambda --> SES
  Lambda --> FCM
  Lambda --> YouTube
  Lambda -->|"og-thumbnails/·uploads/ 쓰기"| S3
```

FE·BE가 **같은 오리진(CloudFront)** 을 쓴다. 브라우저는 BE를 직접 호출하지 않고
CloudFront가 경로로 분기한다(`/api/*` → Lambda, 그 외 → S3). **다만 같은 오리진이어도
CORS 문제가 완전히 없는 건 아니다** — BE가 `Origin` 헤더를 직접 검사해 허용 목록에
없는 도메인의 요청은 막는다(회원 API는 `app.cors.allowed-origins`, 관리자 API는 `app.admin.url` 하나). 커스텀 도메인(`linksphere.click`)
연결 직후 이 허용 목록에 새 도메인을 추가하는 걸 빠뜨려 로그인 자체가 막힌 실제 장애가
있었다 — 새 프론트엔드 도메인을 추가할 때마다 BE의 CORS 허용 목록도 함께 갱신해야
한다(`docs/DEPLOY.md`의 "커스텀 도메인" 절, BE `docs/DEPLOY.md`의 `APP_CORS_ALLOWED_ORIGINS`
절 참고).

CloudFront는 오리진 요청에 OAC(Origin Access Control)로 SigV4 서명을 더해(`SigningBehavior:
Always`) Lambda Function URL이 CloudFront를 거치지 않은 직접 요청을 거부하게 한다 — 이
서명이 오리진 요청의 `Authorization` 헤더를 덮어쓰므로, FE는 실제 인증 토큰을
`Authorization` 대신 `X-Access-Token` 커스텀 헤더로 보낸다(`docs/AUTH.md` 참고). WAF(Web
ACL)는 CloudFront 배포 전체(양쪽 비헤이비어 공통)에 붙어 요청을 필터링한다(수동 관리,
`docs/DEPLOY.md`의 "CloudFront WAF" 절 참고).

Lambda 설정, EventBridge 룰, 알람, IAM 역할, 배포·백업 버킷은 비공개 저장소 `link-sphere-infra`의 CDK 스택으로 관리한다. PR을 병합하면 서울 시험 단계를
거쳐 운영에 적용되고, 매일 실제와 비교한다(`docs/DEPLOY.md` "AWS 설정 코드화(CDK)"). 사용자 사이트의 CloudFront·WAF는 그 대상이 아니다.
관리자 사이트는 CloudFront·WAF까지 이 스택들로 관리한다(아래 "관리자 사이트").

Lambda가 FE 버킷에 쓰는 곳은 `og-thumbnails/`와 `uploads/` 둘이다(API 역할의 권한도 이 접두사의 쓰기·지우기뿐이다). 앱 배포의
`--delete` 동기화는 두 접두사를 건드리지 않는다(`docs/DEPLOY.md` 6번).

- **`uploads/`**(2026-12-16): 회원이 올린 이미지. 브라우저는 비공개 격리 버킷(도쿄 `link-sphere-upload-quarantine`)에 올리고, 외부 통신이
  막힌 검사 함수(`link-sphere-image-processor`)가 내용을 보고 새로 그린 것만 API Lambda가 여기로 복사한다. 흐름은
  [`COMMENT.md`](./COMMENT.md) §5 "올린 파일은 검사를 거쳐 공개된다", 리소스는 infra 저장소 `lib/image-upload.ts`에 있다.
- **`og-thumbnails/`**(2026-11-25): 글을 쓸 때 og 이미지를 가로 960px로 줄인 사본을 두고, 목록 카드가 사이트와 같은
  주소(`/og-thumbnails/…`)로 받는다(BE [`docs/OG-THUMBNAIL.md`](https://github.com/BAECHAN/link-sphere_BE_NEW/blob/main/docs/OG-THUMBNAIL.md)).

### 관리자 사이트 (`admin.linksphere.click`)

관리자만 쓰는 화면은 별도 레포 [`link-sphere-admin`](https://github.com/BAECHAN/link-sphere-admin)에 있다(2026-12-23). 사용자
사이트와 화면·주소·CloudFront·WAF·버킷은 따로 쓰고, 서버와 DB는 같다.

```mermaid
flowchart LR
  U["회원"] --> D1["linksphere.click<br/>CloudFront + WAF"]
  A["관리자"] --> D2["admin.linksphere.click<br/>CloudFront + WAF"]
  D1 -->|"/*"| S1[("S3: 사용자 앱")]
  D2 -->|"/*"| S2[("S3: 관리자 앱")]
  D1 -->|"/api/*"| L["Lambda: 같은 서버"]
  D2 -->|"/api/*"| L
  L --> DB[("Supabase DB")]
```

- **로그인이 섞이지 않는다.** 쿠키가 주소마다 따로이고, 관리자 사이트는 관리자용 로그인 API(`/auth/admin/*`)를 쓴다. 관리자가
  아니면 로그인 자체가 실패하고, 사용자 사이트에서 로그인한 관리자 계정으로는 관리자 기능을 쓸 수 없다.
- **로그인은 두 단계다**(2026-12-28). 비밀번호 다음에 패스키(지문이나 기기 잠금 해제)를 로그인할 때마다 확인하고, 허용한 인터넷 주소에서만
  받는다. 기기를 잃어버렸을 때는 한 번만 쓰는 복구 코드로 들어가 새로 등록한다. 로그인하거나 복구 코드를 쓰면 메일로 알린다. 흐름은 BE
  [`docs/BE-ARCHITECTURE.md`](https://github.com/BAECHAN/link-sphere_BE_NEW/blob/main/docs/BE-ARCHITECTURE.md) §5, 주소를 더하거나
  패스키를 지우는 SQL은 BE [`docs/DEPLOY.md`](https://github.com/BAECHAN/link-sphere_BE_NEW/blob/main/docs/DEPLOY.md) 17장에 있다.
- **배포도 따로다.** 화면은 `link-sphere-admin`의 `main`에 병합하면 배포되고, AWS 리소스는 `link-sphere-infra`의 CDK 스택이
  만든다. 이 레포의 `infra/`와 CloudFront 스냅샷은 사용자 사이트만 다룬다.
- **WAF 규칙은 두 사이트가 같아야 한다.** 같은 서버로 들어가는 문이 둘이라 한쪽이 약하면 그쪽으로 요청 수 제한을 피할 수 있다. 사용자
  사이트의 규칙을 바꾸면 `link-sphere-infra`의 관리자 사이트 규칙도 함께 바꾼다.

기능과 결정은 관리자 레포의 [`README.md`](https://github.com/BAECHAN/link-sphere-admin/blob/main/README.md)와
[`docs/plans/`](https://github.com/BAECHAN/link-sphere-admin/tree/main/docs/plans)에 있다.

### `infra/` — AWS 인프라 직접 배포 코드

저장소 루트의 `infra/`는 Vite 빌드에 포함되지 않고 **AWS 리소스에 직접 배포되는 코드**와 **콘솔에서만
바꾸는 CloudFront 설정의 스냅샷**을 모아두는 디렉토리다. `src/`(앱 코드)와 달리 브라우저에서 실행되지
않는다. 배포되는 코드는 아래 CloudFront Function 두 개(`spa-fallback.js`·`spa-status.js`)이고, 고친 PR이 병합되면
GitHub Actions `deploy.yml`이 실제 런타임에서 시험한 뒤 게시한다(2026-11-16, 그 전에는 AWS CLI로 수동 배포했다 —
[`docs/DEPLOY.md`](./DEPLOY.md) "CloudFront Function").

같은 CloudFront 배포에 WAF(Web ACL)도 콘솔 전용으로 붙어 있다. 소스 코드가 없는 설정값이라 배포할 파일은
없지만, 지금 규칙은 배포 설정·캐시 정책·Function 설명과 함께 `infra/cloudfront/snapshot.json`에 식별자를
가린 채 기록된다. `pnpm check:cloudfront`와 매일 도는 `cloudfront-drift-check.yml`이 이 스냅샷을 지금
설정(배포된 Function 코드 포함)과 비교한다 — [`docs/DEPLOY.md`](./DEPLOY.md)의 "CloudFront 설정 스냅샷과
차이 검사" 절. 룰 구성과 재적용 절차는 같은 문서의 "CloudFront WAF (수동 관리)" 절 참고.

```
infra/
├── cloudfront/
│   └── snapshot.json     # 콘솔 설정 스냅샷(배포 대상 아님) — pnpm check:cloudfront가 비교
└── cloudfront-functions/
    ├── test-cases.json   # 배포 전 test-function 케이스(vitest도 같은 파일을 돌린다)
    ├── spa-fallback.js   # viewer-request: 앱 라우트 → /index.html, 아닌 경로 → /404.html, 미리보기 봇의 글 상세 → BE OG HTML (아래 참고)
    └── spa-status.js     # viewer-response: /404.html 응답의 상태를 404로, 앱 HTML에 COEP·보안 헤더, 모든 응답에 nosniff
```

#### SPA 라우팅 폴백 (CloudFront Function)

`/post/abc123`처럼 실제 S3 오브젝트가 아닌 클라이언트 라우트를 새로고침/직접 진입해도 되도록,
**기본(S3) 비헤이비어의 viewer-request에만** CloudFront Function(`link-sphere-spa-fallback`)을
연결해 확장자 없는 요청 중 앱 라우트는 `/index.html`로, 앱 라우트가 아닌 경로(`/oops`, `/.git/config` 등)는
`/404.html`(배포 때 올리는 index.html 사본)로 리라이트한다. 같은 비헤이비어의 viewer-response에 연결한
`link-sphere-spa-status`가 `/404.html` 응답의 상태만 404로 바꿔, 화면은 앱의 404 페이지 그대로 두고
HTTP 상태는 진짜 404가 된다(2026-10-05, SPA soft 404 해소). 같은 함수가 앱 HTML(`/index.html`·`/404.html`)
응답에 `Cross-Origin-Embedder-Policy: credentialless`도 붙여, 외부 og 썸네일 요청에 사용자 쿠키가 실리지 않게
한다(2026-10-26, [`docs/PERFORMANCE.md`](./PERFORMANCE.md) "Best Practices 77점 사례"). 다른 사이트의 iframe에 뜨지 않게 하는 헤더 등 보안
헤더도 이 함수가 붙인다(2026-12-20, [`docs/DEPLOY.md`](./DEPLOY.md) "CloudFront 응답 헤더 정책"). 메신저 링크 미리보기 봇이 글 상세를 GET하면
`spa-fallback`이 오리진을 BE(Lambda)로 바꿔 그 글의 OG 태그 HTML을 받게 한다 — 이 분기 때문에 `spa-fallback`만 런타임
`cloudfront-js-2.0`이다(2026-11-20, [`docs/DEPLOY.md`](./DEPLOY.md) "메신저 미리보기 봇"). 소스:
[`infra/cloudfront-functions/spa-fallback.js`](../infra/cloudfront-functions/spa-fallback.js),
[`infra/cloudfront-functions/spa-status.js`](../infra/cloudfront-functions/spa-status.js). 경로별 응답 전체 표는
[`docs/DEPLOY.md`](./DEPLOY.md)의 "URL별 에러 응답" 절.

과거에는 배포 레벨 `CustomErrorResponses`(403/404 → `/index.html`)로 이 역할을 했는데, 이 설정은
오리진 구분 없이 **배포 전체**에 걸려 `/api/*`(Lambda) 오리진에서 온 정상적인 403/404 응답까지
`/index.html`(200)로 가려버리는 버그가 있었다(2026-07-28 발견·수정). CloudFront Function은
비헤이비어 단위로 연결되므로 구조적으로 `/api/*`를 건드릴 수 없다 — **이 Function을 `/api/*`
비헤이비어에 연결하거나 `CustomErrorResponses`에 403/404 항목을 다시 추가하지 말 것.**
코드는 이 파일을 고친 PR이 병합되면 `deploy.yml`이 시험한 뒤 게시한다(위 "`infra/`" 절). 런타임·설명은 배포하지 않고
CloudShell에서 바꾼다. 배포된 코드나 설정이 레포와 다르면 매일 도는 차이 검사(`cloudfront-drift-check.yml`)가 이슈를 연다.

### 환경별 동작

| 환경     | 프론트엔드                                                                                         | 백엔드 연동                                                                                                                       |
| -------- | -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| **운영** | CloudFront → S3 정적 배포. `VITE_API_BASE_URL`은 주입하지 않고 `api.ts`가 `/api`(상대 경로)로 폴백 | CloudFront `/api/*` behavior → Lambda Function URL(`prod` alias). context-path `/api`                                             |
| **개발** | Vite dev server (포트 31119). `/api` 요청을 proxy로 BE로 전달                                      | `.env`의 `VITE_API_BASE_URL`: BE 로컬(`http://localhost:8080/api`) 또는 운영 API(`https://linksphere.click/api`, CloudFront 경유) |

개발 시: Browser → Vite(31119) → proxy `/api` → BE(로컬 8080 또는 운영 CloudFront `/api`) → Supabase / Gemini.

---

## 2. 배포 파이프라인

CI/CD는 GitHub Actions로 FE·BE 각각 별도 워크플로우입니다.

```mermaid
flowchart LR
  subgraph fe_deploy [FE Deploy]
    FE_Trigger["push main / paths"]
    FE_Gate["verify job<br/>pnpm check·test(AWS 권한 없음)<br/>PR에서 같은 코드를 검사했으면 건너뜀"]
    FE_Build["deploy job<br/>환경 변수 확인 · pnpm build · 사전 압축"]
    FE_FnPrepare["Function 준비<br/>(코드가 바뀌었으면 시험)"]
    FE_S3["S3 sync"]
    FE_CF["CloudFront Invalidation"]
    FE_FnPublish["Function 게시"]
    FE_Verify["배포 반영 검증<br/>(sha·캐시헤더·entry해시·404.html)"]
    FE_Prune["옛 자산 정리<br/>(실패해도 경고만, run은 성공)"]
    FE_Notify["notify-failure<br/>(옛 자산 정리를 뺀 스텝이 실패 시)"]
    FE_Close["close-resolved-failures<br/>(열린 배포 실패 이슈 종료)"]
    FE_Trigger --> FE_Gate --> FE_Build --> FE_FnPrepare --> FE_S3 --> FE_CF --> FE_FnPublish --> FE_Verify --> FE_Prune
    FE_Verify -.실패.-> FE_Notify
    FE_Prune -.->|deploy job 성공| FE_Close
  end
  subgraph be_deploy [BE Deploy]
    BE_Trigger["push main / paths"]
    BE_Test["test job<br/>ktlintCheck·test·integrationTest<br/>운영에 실행할 SQL 확인"]
    BE_Migrate["migrate job<br/>사람이 승인하면 Flyway가 운영 DB에 실행"]
    BE_Jar["deploy job<br/>shadowJar"]
    BE_S3["S3 업로드"]
    BE_Code["update-function-code"]
    BE_Ver["publish-version<br/>(SnapStart 스냅샷)"]
    BE_Gate["새 버전 5회 연속 호출 검증<br/>데모 계정으로 로그인한 조회 검증<br/>(하나라도 실패하면 prod 유지)"]
    BE_Alias["update-alias prod"]
    BE_Trigger --> BE_Test
    BE_Test -->|실행할 SQL 있음| BE_Migrate --> BE_Jar
    BE_Test -->|없음| BE_Jar
    BE_Jar --> BE_S3 --> BE_Code --> BE_Ver --> BE_Gate --> BE_Alias
  end
```

### FE 배포 (Frontend Deploy)

| 항목            | 내용                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **파일**        | `.github/workflows/deploy.yml` (FE 저장소)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **트리거**      | `push` to `main`, paths: 앱 소스, 공용 UI 패키지, 의존성·빌드 설정, 배포가 쓰는 스크립트, CloudFront Function 코드(전체 목록은 `deploy.yml`의 `on.push.paths`). 수동 실행(`workflow_dispatch`)도 된다                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| **단계**        | `verify` job(권한 `contents: read`·`actions: read`): Checkout → 이미 검사한 코드인지 확인(맞으면 이 job의 나머지를 건너뜀, [`DEPLOY.md`](./DEPLOY.md) "배포 전 재검사 건너뛰기") → Set up pnpm → Set up Node(`.nvmrc`) → `pnpm install --frozen-lockfile` → `pnpm check`(type-check·lint·format·의존성 검사) → `pnpm test`. `deploy` job(`id-token: write`): 같은 준비 스텝 → 필수 환경 변수 확인 → `pnpm build`(env: Firebase 6종) → 사전 압축(JS·CSS의 brotli 사본) → Configure AWS → Function 준비(CloudFront Function 코드가 바뀌었으면 시험) → S3 업로드(순서: assets·fonts 장기 캐시 → 나머지 sync → SW → index.html·404.html(index.html 사본) → version.json, index.html·404.html은 `no-cache`(재검증)·SW·version.json은 무캐시 — HTML이 가리키는 파일을 먼저 올린다, [`DEPLOY.md`](./DEPLOY.md) 6번) → CloudFront invalidation → Function 게시 → 배포 반영 검증(sha·캐시헤더·entry해시·404.html entry해시, [`BUILD-VERSION.md`](./BUILD-VERSION.md)) → 옛 자산 정리(지금 빌드에 없고 7일 지난 assets·fonts 삭제, [`DEPLOY.md`](./DEPLOY.md) 9번) → 실패 시 `notify-failure`(옛 자산 정리를 뺀 verify·deploy job의 어느 스텝이든 실패하면 GitHub 이슈 자동 생성 — 정리는 실패해도 경고 주석만 남기고 run은 성공), 성공 시 `close-resolved-failures`(열린 배포 실패 이슈 자동 종료) |
| **concurrency** | `deploy-main` 그룹, `cancel-in-progress: false`(연속 push는 대기열 처리 — `aws s3 sync --delete` 도중 취소 시 버킷 파손 방지)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| **Secrets**     | `AWS_ROLE_ARN`(OIDC 역할), `S3_BUCKET_NAME`, `CLOUDFRONT_DISTRIBUTION_ID`, `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, `VITE_FIREBASE_VAPID_KEY`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| **리전**        | CLI/배포 워크플로우 리전은 ap-northeast-1. **S3 버킷 자체의 리전은 ap-northeast-2**다(`docs/DEPLOY.md` "커스텀 도메인" 절 — ACM 인증서만 CloudFront 요구사항으로 us-east-1 고정)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |

### BE 배포 (Deploy to AWS Lambda)

| 항목            | 내용                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **파일**        | `.github/workflows/deploy.yml` (BE 저장소)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **트리거**      | `push` to `main`, paths: `src/**`, `build.gradle.kts`, `settings.gradle.kts`, `gradle/**`, `.github/workflows/deploy.yml`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| **단계**        | `test` job: `./gradlew ktlintCheck test integrationTest shadowJar` → 운영에 실행할 SQL 확인. `migrate` job(실행할 SQL이 있을 때만): `production-db` 환경의 승인을 기다렸다가 Flyway가 운영 DB에 실행. `deploy` job: Checkout → JDK 17 → `./gradlew shadowJar` → JAR 검증 → Configure AWS → S3 업로드 → `update-function-code` → `publish-version`(SnapStart 스냅샷) → SnapStart 활성 대기 → 새 버전 5회 연속 호출 검증 → 데모 계정으로 로그인해 내 정보·북마크·알림·내 댓글을 읽는 검증(하나라도 실패하면 워크플로 실패, `prod`는 이전 버전 유지) → `update-alias prod`(정본: BE 저장소 `docs/DEPLOY.md` "배포 흐름"·16장) |
| **concurrency** | `deploy` 그룹, `cancel-in-progress: false`(승인을 기다리는 배포보다 뒤의 코드가 먼저 나가지 않게 한 번에 하나만 돈다)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| **Secrets**     | `AWS_ROLE_ARN`(OIDC 역할), `BACKUP_DATABASE_URL`(실행 기록 조회). `production-db` 환경: `FLYWAY_URL`·`FLYWAY_USER`·`FLYWAY_PASSWORD`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| **런타임**      | java17 / arm64 / 2048MB / SnapStart `PublishedVersions`, 리전 ap-northeast-1                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

> **App Runner·ECR 방식은 더 이상 쓰지 않는다.** 컨테이너 이미지 배포는 SnapStart를 쓸 수 없어
> Shadow JAR 직접 배포로 전환했다. 상세는 BE 저장소 `docs/DEPLOY.md` 참고.

---

## 3. FE 아키텍처

프론트엔드 레이어 구조와 API 호출 흐름입니다.

```mermaid
flowchart TB
  subgraph pages [Pages]
    PagesUI[PostSubmitPage, PostDetailPage, LoginPage, ...]
  end
  subgraph features [Domain Features]
    FeatureUI["features/*/ui (*.tsx)"]
    FeatureHooks["features/*/hooks (use*.ts)"]
    FeatureUI --> FeatureHooks
  end
  subgraph common [Entities]
    Queries["*.queries.ts useQuery/useMutation"]
    Keys["*.keys.ts keys + invalidate + success handlers"]
    Api["*.api.ts async fetch"]
    Schema["*.schema.ts Zod 폼 검증<br/>*.dto.ts 응답 타입(BE 스펙 생성)"]
    Queries --> Keys
    Queries --> Api
    Queries --> Schema
  end
  subgraph shared [Shared]
    SpecClient["specClient (spec-client.ts)"]
    ApiClient["apiClient (client.ts)"]
    QueryClient["queryClient"]
    Config["config: api, texts, route-paths"]
  end
  subgraph backend [Backend]
    BE["Spring Boot /api"]
  end
  pages --> FeatureUI
  FeatureHooks --> Queries
  Api --> SpecClient
  SpecClient --> ApiClient
  Keys --> QueryClient
  ApiClient --> Config
  ApiClient -->|HTTP| BE
```

### 3-Layer API 패턴

| 레이어 | 파일           | 역할                                                       |
| ------ | -------------- | ---------------------------------------------------------- |
| 1      | `*.api.ts`     | 순수 async 함수만. React 의존 없음. `specClient` 사용      |
| 2      | `*.keys.ts`    | 쿼리 키, invalidation 헬퍼, success 시 invalidation 핸들러 |
| 3      | `*.queries.ts` | `useQuery` / `useMutation` 래퍼. keys·api·schema 참조      |

Feature 훅은 `*.queries.ts`의 훅을 사용하고, UI는 Feature 훅만 호출합니다.

### FE 스택 요약

| 항목         | 기술                                                               |
| ------------ | ------------------------------------------------------------------ |
| Framework    | React 18, TypeScript, Vite 6                                       |
| Server State | TanStack Query 5                                                   |
| Client State | Zustand 5                                                          |
| Form         | React Hook Form 7, Zod 4                                           |
| UI           | Shadcn/ui (Radix), TailwindCSS 4, CVA                              |
| 기타         | Sonner, dayjs, firebase(FCM), next-themes, @tanstack/react-virtual |

---

## 4. BE 아키텍처

백엔드 도메인 구조와 외부 연동입니다. 요청 파이프라인(HTTP 경로와 `linksphereJob` 내부 잡 — self-invoke,
EventBridge, 수동 호출)·레이어 규칙·에러 계약·패턴의 정본은 BE 레포
[`docs/BE-ARCHITECTURE.md`](https://github.com/BAECHAN/link-sphere_BE_NEW/blob/main/docs/BE-ARCHITECTURE.md)이고, 아래
그림은 도메인 구조 요약입니다.

```mermaid
flowchart TB
  subgraph layer1 [API Layer]
    CTRL["주요 Controllers(Auth, Member, Post, LinkPreview, Comment, Interaction, BookmarkFolder, Category, Notification, Upload, FcmToken)"]
  end
  subgraph layer2 [Business Layer]
    SVC["주요 Services(Auth, Post, LinkPreview, Comment, Interaction, BookmarkFolder, Category, Member, PostAI, Upload)"]
  end
  subgraph layer3 [Data Layer]
    REPO["주요 Repositories(Post, Comment, PostReaction, CommentReaction, Bookmark, BookmarkFolder, Member, Category, Notification)"]
  end
  subgraph infra [Global / Infra]
    SEC["Security(세션 인증), Exception"]
    EXT["S3, SupabaseStorage, Gemini, SES, FCM, YouTube"]
  end
  subgraph external [External]
    DB[(PostgreSQL)]
    S3_EXT[AWS S3]
    STORAGE["Supabase Storage<br/>(예전 이미지)"]
    GEMINI[Gemini API]
    SES_EXT[AWS SES]
    FCM_EXT[Firebase Cloud Messaging]
    YOUTUBE_EXT[YouTube Data API]
  end
  CTRL --> SVC
  SVC --> REPO
  SVC --> EXT
  CTRL --> SEC
  REPO --> DB
  EXT --> S3_EXT
  EXT --> STORAGE
  EXT --> GEMINI
  EXT --> SES_EXT
  EXT --> FCM_EXT
  EXT --> YOUTUBE_EXT
```

### BE 도메인·패키지

주요 항목만 담는다 — 서비스·컨트롤러 전체 목록은 BE 저장소 `src/main/kotlin/`이 정본이다.

| 도메인      | Controller               | Service                                 | 비고                                                                                                                                                                                                                             |
| ----------- | ------------------------ | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| auth        | AuthController           | AuthService                             | 서버 관리 세션(access/refresh), 로그인/회원가입 — JWT는 PR #42로 폐지                                                                                                                                                            |
| post        | PostController           | PostService, PostAIService              | UrlMetadataExtractor, Jsoup, YouTube Data API                                                                                                                                                                                    |
| post        | LinkPreviewController    | PostService, LinkPreviewService         | 등록 전 링크 미리보기(`GET /link-preview`, 로그인 전용). 읽힌 결과만 10분 캐시해 등록 때 재사용                                                                                                                                  |
| comment     | CommentController        | CommentService                          |                                                                                                                                                                                                                                  |
| interaction | InteractionController    | InteractionService                      | 좋아요, 북마크                                                                                                                                                                                                                   |
| interaction | BookmarkFolderController | BookmarkFolderService                   | 북마크 폴더                                                                                                                                                                                                                      |
| category    | CategoryController       | CategoryService                         |                                                                                                                                                                                                                                  |
| member      | MemberController         | MemberService                           | 내 계정 조회·수정, 닉네임 사용 가능 확인                                                                                                                                                                                         |
| upload      | ImageUploadController    | ImageUploadService                      | 이미지 업로드(격리 S3에서 검사한 뒤 공개)                                                                                                                                                                                        |
| infra/fcm   | FcmTokenController       | FcmTokenService, FcmNotificationService | FCM 토큰 등록/해제, 댓글·답글 알림 발송. `domain/`이 아니라 `infra/`에 위치                                                                                                                                                      |
| infra/mail  | —                        | MailClient                              | AWS SES로 비밀번호 재설정·이메일 인증 메일 발송(BE `docs/DEPLOY.md` §9). 컨트롤러 없음, `AuthService`·`PasswordResetService`에서 호출                                                                                            |
| feed        | FeedAdminController      | FeedAdminService, FeedCrawlService      | 수집은 컨트롤러 없이 EventBridge cron(4일 1회)이 `FeedCrawlService`를 직접 호출. 봇 3명이 AI가 고른 블로그·유튜브 글을 등록. `/admin/feed`는 관리자 사이트가 출처와 봇의 관심사를 관리하는 API. 상세는 BE `docs/RSS-FEED-BOT.md` |
| linkrefresh | —                        | YoutubeRefreshService                   | EventBridge cron(4일 1회)이 잡 `youtube-refresh`로 호출. 글·댓글의 유튜브 제목을 새로 확인하고, 사라진 영상은 받은 정보를 지움. 상세는 BE `docs/YOUTUBE-DATA.md`                                                                 |

### BE 스택·설정 요약

| 항목      | 기술                                                                                                                                                                                 |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Runtime   | Kotlin 2.5, Java 17, Spring Boot 4.2.1                                                                                                                                               |
| 실행 형태 | AWS Lambda (Shadow JAR, SnapStart + CRaC). `LambdaHandler`가 serverless-java-container로 서블릿 필터·`DispatcherServlet`을 호출 — Tomcat 소켓 미사용(2026-11-10부터, 전에는 MockMvc) |
| Web       | spring-boot-starter-webmvc (서블릿 스택)                                                                                                                                             |
| Data      | JPA, Hibernate, PostgreSQL + pgvector(`hibernate-vector`) (Supabase pooler)                                                                                                          |
| Security  | Spring Security, 서버 관리 세션(access/refresh), X-Access-Token 헤더 우선 — JWT(jjwt)는 PR #42로 폐지                                                                                |
| API 문서  | SpringDoc OpenAPI 3.3.0 — 공개 Swagger UI(읽기 전용): https://baechan.github.io/link-sphere_BE_NEW/api-docs/                                                                         |
| 기타      | Jsoup, Actuator (health)                                                                                                                                                             |

| 설정         | 값                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 서버 포트    | 8080 (`application.yml`)                                                                                                                                                                                                                                                                                                                                                                          |
| context-path | `/api` (`application.yml`)                                                                                                                                                                                                                                                                                                                                                                        |
| DDL          | none (마이그레이션 별도)                                                                                                                                                                                                                                                                                                                                                                          |
| CORS         | `app.cors.allowed-origins`(`application.yml`)로 관리. `localhost:*`(http·https), CloudFront 기본 도메인, 커스텀 도메인(`linksphere.click`, `www.linksphere.click`). 관리자 API(`/admin/**`, `/auth/admin/**`)는 관리자 사이트(`app.admin.url`) 하나만 받는다 — 새 프론트엔드 도메인을 추가할 때 이 목록 갱신을 빠뜨리면 로그인이 막힌다(BE `docs/DEPLOY.md`의 `APP_CORS_ALLOWED_ORIGINS` 절 참고) |

---

## 5. 운영 감시·백업

장애를 알아채는 장치와 데이터를 되살리는 장치다. 각 항목의 정본은 오른쪽 문서다.

| 무엇            | 어떻게                                                                                                                                            | 알림·결과                              | 정본                                                                                                                      |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| 사이트·API 응답 | FE `uptime-check.yml`이 하루 몇 번(10분 간격 예약, GitHub가 보장하지 않음) `https://linksphere.click/`와 `/api/actuator/health`를 확인            | 응답이 없으면 `uptime` 이슈            | [DEPLOY.md "업타임 감시"](./DEPLOY.md#업타임-감시)                                                                        |
| BE 오류·제한    | CloudWatch 알람 — 앱 500(`GlobalExceptionHandler` ERROR 로그), Lambda `Errors`, `Throttles`, API 멈춤(15분 동안 실행 없음), 이미지 검사 함수 오류 | SNS `link-sphere-alerts` → 이메일      | BE [`docs/TRAFFIC-MANAGEMENT.md` 8-2](https://github.com/BAECHAN/link-sphere_BE_NEW/blob/main/docs/TRAFFIC-MANAGEMENT.md) |
| DB·Storage 백업 | BE `db-backup.yml`이 매일 public 스키마와 마이그레이션 실행 기록(`flyway`)을 덤프해 빈 컨테이너에 복원 검증 후 비공개 S3로, 이미지도 함께         | 실패하면 `db-backup` 이슈              | BE [`docs/DEPLOY.md` 13장](https://github.com/BAECHAN/link-sphere_BE_NEW/blob/main/docs/DEPLOY.md)                        |
| DB 구조 차이    | BE `schema-drift-check.yml`이 매일 운영 DB의 구조를 저장소의 번호 붙은 SQL로 만든 구조와 비교                                                     | 다르면 `schema-drift` 이슈             | BE [`docs/DEPLOY.md` 16장](https://github.com/BAECHAN/link-sphere_BE_NEW/blob/main/docs/DEPLOY.md)                        |
| AWS 설정 차이   | 비공개 저장소 `link-sphere-infra`의 `drift-check.yml`이 매일 CDK 코드·스택·실제를 비교                                                            | 다르면 `iac-drift` 이슈(비공개 저장소) | [DEPLOY.md "AWS 설정 코드화(CDK)"](./DEPLOY.md)                                                                           |

---

## 관련 문서

- [FE-ARCHITECTURE.md](./FE-ARCHITECTURE.md) — FE 패턴, 3-Layer API, 네이밍, 체크리스트
- [CI-CHECK-GATE.md](./CI-CHECK-GATE.md) — 위 배포 파이프라인에 걸려 있는 PR·배포 검사 게이트
- FE 배포: [.github/workflows/deploy.yml](../.github/workflows/deploy.yml)
- BE 배포: link-sphere_BE_NEW `.github/workflows/deploy.yml`
