# 보안 보완: BE 라이브러리 취약점, 댓글 횟수 제한, 화면 보안 헤더

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #795·#797 · 2026-12-20 대조 · 이탈 0 · 미구현 0 — Phase 3(PR 3)·Phase 4(PR 4) 기준이다. Phase 1·2(BE #287·#289)의 결과는 BE 저장소의 같은 계획 파일에 있다. 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- PR 3, 계획에 없던 변경(보강): 문서 동기화 — `texts-conventions` skill의 문구 키 목록, `docs/COMMENT.md`의 "마지막 검토" 줄과 업로드 한도 설명의 범위, `docs/ONBOARDING.md` 댓글 행의 BE 문서 링크
- PR 4, 계획에 없던 변경(보강): 문서 동기화 — `docs/SERVICE-GLOSSARY.md`의 "마지막 검토" 줄, `docs/DEPLOY.md` 응답 헤더 정책 예시의 `FrameOptions`
- 대체됨(일부): docs/plans/2026-12-20-retry-time-as-clock-time.md(#798) — 댓글 한도 안내 "약 N분 뒤"를 다시 할 수 있는 시각으로 바꿨다

<!-- plan-result:end -->

> 2026-12-20 FE·BE 보안 점검에서 찾은 세 가지를 차례로 고친다. PR은 4개(BE 2, FE 2)다. DB 구조는 바뀌지 않고 추가 비용도 없다.

## Context

이미지 업로드를 국내 기준으로 강화한 것처럼 FE·BE 전체를 점검했다. 바로 뚫리는 구멍은 찾지 못했고, 보완할 곳 세 가지가 나왔다.

| 문제 | 지금 | 근거 |
| --- | --- | --- |
| BE 라이브러리 취약점을 알 길이 없다 | GitHub가 인식한 BE의 Java 라이브러리가 0개라 알림이 올 수 없다. 운영에 들어가는 181개를 취약점 DB(OSV)와 대조하니 15개에 권고 39건이 있다 | KISA [기술적 취약점 분석·평가 상세가이드(2026)](https://www.kisa.or.kr/2060204/form?postSeq=22) WEB-25(347쪽): 최신 보안 패치와 주기적 패치 관리 |
| 댓글을 횟수 제한 없이 쓸 수 있다 | 링크가 든 댓글 하나가 뒷일용 Lambda 자리 하나를 최대 약 30초 쓴다(코드 주석의 값, 실측 안 함). 자리는 모두 10개다. 상대에게 푸시도 간다 | 같은 가이드 웹 20번 "자동화 공격"(중요도 상, 777~778쪽): 게시글 등록 같은 요청에 횟수 제한 |
| 다른 사이트가 우리 화면을 끼워 넣을 수 있다 | 화면(HTML) 응답에 막는 헤더가 없다. 운영 로그인 화면이 다른 페이지의 iframe에 뜨는 것을 재현했다 | 국내 안내서 두 개에서 찾지 못해 [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Clickjacking_Defense_Cheat_Sheet.html)를 따른다. HSTS는 KISA [소프트웨어 개발보안 가이드(2021)](https://www.kisa.or.kr/2060204/form?postSeq=5) 380쪽에 있다 |

상세가이드는 주요 기반시설용이라 우리에게는 의무가 아니라 참고 기준이다.

```mermaid
flowchart LR
    P1["PR 1 (BE)<br/>라이브러리 13개 올리기<br/>+ 취약점 알림"] --> P2["PR 2 (BE)<br/>댓글 횟수 제한"]
    P2 -->|"운영 배포 뒤"| P3["PR 3 (FE)<br/>남은 시간 안내"]
    P3 --> P4["PR 4 (FE)<br/>화면 보안 헤더"]
```

### 미리 시험한 것

저장소 밖 복제본(기준 커밋 `75be22a`)에서 PR 1의 버전을 올려 보았다.

- 권고가 39건에서 3건으로 줄었다. 남은 3건(`spring-web` 1, `spring-webmvc` 2)은 7.0.9에서만 고쳐져 Spring Boot 4가 필요하다.
- CI와 같은 명령(`ktlintCheck test integrationTest shadowJar`)이 통과했다. 단위 924개, 통합 344개, 실패·건너뜀 0.
- #285처럼 `META-INF/versions/`를 뺀 압축 푼 크기는 231,250,857바이트다. Lambda 한도까지 30,893,143바이트 남는다.
- GitHub에 보낼 목록을 로컬에서 만들었다. `productionRuntimeClasspath`로 좁히면 182개이고 테스트 도구는 들어가지 않는다.

## 판단이 필요했던 항목

### 사용자가 정한 것 (2026-12-20 질문 답변)

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 댓글 한도 | 회원당 1분 5개, 1시간 60개 | 지금까지 가장 몰린 때가 1분 4개, 1시간 15개다(운영 DB 읽기 전용 조회). 1분 10개는 한 사람이 자리 10개를 다 채울 수 있다. 1시간 20개만 두면 한 번에 20개가 몰리고 긴 대화도 막힌다 |
| 막혔을 때 문구 | 글 등록처럼 "요청이 많아 잠시 막혔어요. 약 N분 뒤 다시 시도해주세요." | 지금 문구 "잠시 후"는 최대 60분을 기다려야 하는 때에 맞지 않는다 |
| 취약점 확인 범위 | 알림만 | 이번에 놓친 것은 쓰던 버전에서 나중에 발견된 취약점이라 PR 검사로는 잡히지 않는다. PR 차단은 나중에 더할 수 있다 |

### Claude가 정한 것

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 무엇을 세나 | 새 댓글, 답글, 링크를 다시 읽는 수정을 한 카운터로 센다. 본문만 고치는 수정은 세지 않는다 | 글 수정도 다시 크롤링할 때만 센다(`PostService.kt` `updatePost`). 질문할 때 이 방식이라고 알렸다 |
| 어디서 세나 | `CommentService` 한 곳의 비공개 함수에서 기존 `RateLimitService.consume`을 부른다 | 글 등록은 봇이 Service를 직접 불러 Controller에서 센다(`TRAFFIC-MANAGEMENT.md` 5-5). 댓글은 봇 경로가 없고, 수정이 링크를 다시 읽는지는 Service만 안다. 나눠 두면 한도 값이 두 파일에 생긴다 |
| 세는 순서 | 1분 한도를 먼저, 1시간 한도를 나중에 | 이미지 업로드와 같다(`ImageUploadController.kt`). 거꾸로 하면 1분 한도에 막힌 시도가 1시간 몫까지 쓴다 |
| 같은 요청의 재전송 | 세지 않는다 | Controller가 같은 `Idempotency-Key`의 댓글을 먼저 찾아 돌려주므로 Service에 닿지 않는다. 동시에 겹친 재전송은 한 번 더 셀 수 있다 |
| 버전을 올리는 방법 | Spring Boot가 정한 버전 속성을 `extra["…"]`로 바꾼다. `guava`만 `dependencyManagement`에 적는다 | Spring Boot 문서의 [공식 방법](https://docs.spring.io/spring-boot/3.5/gradle-plugin/managing-dependencies.html)이다. 같은 문서가 호환 문제를 주의하라고 해서 위 시험을 먼저 했다. 3.5.x의 무료 지원이 2026-06-30에 끝나 Boot 패치를 기다릴 수 없다 |
| 목록을 보내는 방법 | `gradle/actions/dependency-submission` 워크플로 | GitHub 설정의 자동 제출은 범위를 좁히는 방법을 문서에서 찾지 못했고 설정이 git에 남지 않는다. OSV 예약 검사를 직접 만들면 알림·중복 관리까지 떠안는다 |
| 액션의 캐시 | 끈다(`cache-disabled: true`) | 캐시 이름이 섞여 CI가 실패한 일이 12-19에 있었다(BE #283) |
| 끼워 넣기 범위 | `frame-ancestors 'none'`과 `X-Frame-Options: DENY` | 앱·e2e·Storybook에 우리 화면을 iframe으로 띄우는 곳이 없고 API 응답도 이미 DENY다. 포트폴리오 같은 다른 사이트에 이 서비스를 iframe으로 넣는 것도 막힌다. 나중에 필요하면 그 주소만 허용한다 |
| HSTS 값 | `max-age=31536000; includeSubDomains`, `preload` 없음 | API가 이미 보내는 값과 같다. `preload`는 되돌리기 어렵다 |
| `nosniff` 범위 | 이 Function을 지나는 모든 응답 | 스크립트·스타일·이미지를 선언한 형식으로만 읽게 하는 헤더라 HTML에만 붙이면 효과가 거의 없다. 운영 JS·CSS·폰트·아이콘의 `content-type`이 모두 맞는 것을 확인했다 |
| 계획 사본 | BE는 PR 1, FE는 PR 3에 넣는다 | 아직 안 고친 두 문제가 공개 저장소에 먼저 보인다. 두 문제 모두 이미 공개 문서에 적혀 있어(`TRAFFIC-MANAGEMENT.md` §11, FE `DEPLOY.md` "CloudFront 응답 헤더 정책") 새로 알려지는 것은 거의 없다 |

### 위험 관리

| 깨질 수 있는 것 | 대비 |
| --- | --- |
| 새 라이브러리가 운영에서만 실패 | PR 필수 체크 `serving-path`가 Lambda 경로를 비교한다. 배포도 새 버전을 반복 호출로 검증한 뒤에만 `prod`로 바꾼다. 문제가 나면 이전 버전으로 되돌린다 |
| 한도 카운터가 댓글 실패와 함께 취소됨 | `consume`은 별도 트랜잭션(`REQUIRES_NEW`)이다. 통합 테스트로 확인한다 |
| 댓글 저장 중 DB 연결을 하나 더 씀 | 커넥션 풀은 5개이고 한 실행 환경은 요청 하나만 처리한다. `PostService.recordView`가 같은 방식이다. 등록·답글은 행을 잠그기 전에 센다 |
| 헤더가 정상 화면을 막음 | 배포 전에 CloudFront 실제 런타임에서 케이스를 돌리고, 어긋나면 배포가 멈춘다 |
| 다른 세션의 작업과 충돌 | "운영 비밀값 옮기기" 계획의 BE PR 2·4가 `build.gradle.kts`와 `deploy.yml`을 고친다. PR마다 최신 main에서 시작하고 올리기 직전에 다시 맞춘다 |

## 세부 계획

### Phase 1. PR 1 (BE): 라이브러리 올리기와 취약점 알림

| 위치 | 변경 내용 |
| --- | --- |
| `build.gradle.kts` | `jackson-bom` 2.21.7, `netty` 4.1.137.Final, `tomcat` 10.1.59, `postgresql` 42.7.12, `httpclient5` 5.6.4, `httpcore5` 5.4.3, `commons-lang3` 3.22.0, `log4j2` 2.25.5, `guava` 33.7.2-jre. 왜 덮어쓰는지와 "Spring Boot 4로 옮길 때 지운다"를 주석으로 적는다 |
| `.github/workflows/dependency-submission.yml` (신규) | main에 `build.gradle.kts`·`settings.gradle.kts`·`gradle/**`·이 파일이 바뀌면 실행하고 수동 실행도 둔다. 권한은 `contents: write`, 범위는 `productionRuntimeClasspath`, 액션은 커밋 SHA로 고정(`e8fca55a…` # v6.5.0) |
| `docs/DEPLOY.md` | "Gradle 의존성 업데이트"에 알림이 왔을 때 할 일(어느 속성을 고치나, Boot 4가 필요한 경우)을, "액션 버전 관리" 표에 새 워크플로 행을 더한다 |
| `docs/BE-ARCHITECTURE.md` "Spring Boot 4 이동" | 옮겨야 하는 조건이 채워졌다는 사실과 남은 권고 3건 |
| `CHANGELOG.md`, `docs/plans/` | 항목 추가, 이 계획의 사본 |

### Phase 2. PR 2 (BE): 댓글 횟수 제한

실패하는 테스트를 먼저 쓴다.

| 위치 | 변경 내용 |
| --- | --- |
| `domain/comment/CommentService.kt` | `RateLimitService`를 주입하고 한도 상수와 비공개 함수를 둔다. 키는 `comment-burst:member:<id>`(1분 5)와 `comment:member:<id>`(1시간 60). `createComment`·`createReply`는 입력 검사 바로 뒤에, `updateComment`는 뒷일을 맡기는 조건(`linkUrl != null && !keepsLinkPreview && 우리 글 아님`)일 때만 부른다 |
| `domain/comment/CommentController.kt` | 등록·답글·수정의 API 설명에 `429 RATE_LIMIT_EXCEEDED`를 더한다 |
| `CommentServiceTest.kt` | 생성자 인자 추가. 등록·답글이 두 한도를 순서대로 세는지, 링크를 바꾼 수정만 세고 본문만 고친 수정은 세지 않는지, 한도를 넘으면 저장도 뒷일도 없는지 |
| `CommentRateLimitIntegrationTest.kt` (신규) | 실제 DB에서 여섯 번째 댓글이 429이고 카운터가 남는지, 같은 키의 재전송은 세지 않는지 |
| `docs/TRAFFIC-MANAGEMENT.md` | 5-5, 7-1 표, §11(보류 항목에서 댓글을 빼고 좋아요·북마크만 남김) |
| `docs/DATA-PROTECTION.md`, `docs/BE-ARCHITECTURE.md` §3, `CHANGELOG.md` | 카운터 키 형태, 한도를 두는 위치, 항목 추가 |

응답 형태와 오류 코드는 기존 것(`RATE_LIMIT_EXCEEDED`, `Retry-After`)을 그대로 쓴다. 옛 FE도 429를 이미 처리하므로 BE를 먼저 배포해도 깨지지 않는다.

### Phase 3. PR 3 (FE): 남은 시간 안내

| 위치 | 변경 내용 |
| --- | --- |
| `src/shared/config/texts.ts` | `messages.error.commentSubmit.rateLimitedIn(minutes)`. 문장은 `postSubmit.rateLimitedIn`과 같다 |
| `src/entities/comment/utils/comment.util.ts` `resolveSubmitError` | 429에 `retryAfterSeconds`가 있으면 올림한 분으로 새 문구, 없으면(서버 포화) 지금 문구. "댓글 API에는 앱 레이트리밋이 없어" 주석을 고친다 |
| `comment.util.test.ts` | 남은 시간이 있는 429의 등록·답글·수정 케이스를 더한다. 시간이 없는 429의 기존 단언은 그대로 둔다 |
| `src/shared/api/generated/*` | `pnpm codegen:fetch`와 `pnpm codegen`으로 운영 스펙(설명만 바뀜)을 맞춘다 |
| `docs/COMMENT.md` 실패 안내 표, `CHANGELOG.md`, `docs/plans/` | 한도 행 수정, 항목 추가, 계획 사본과 `pnpm docs:index` 색인 |

### Phase 4. PR 4 (FE): 화면 보안 헤더

| 위치 | 변경 내용 |
| --- | --- |
| `infra/cloudfront-functions/spa-status.js` | 앱 HTML(`/index.html`·`/404.html`)에 `X-Frame-Options: DENY`, `Content-Security-Policy: frame-ancestors 'none'`, `Strict-Transport-Security`, `Referrer-Policy: strict-origin-when-cross-origin`(브라우저 기본값을 명시)을 붙인다. 모든 응답에 `X-Content-Type-Options: nosniff`를 붙인다 |
| `infra/cloudfront-functions/test-cases.json` | HTML 2건에 새 헤더, JS·CSS 케이스에 `nosniff`와 "HTML용 헤더는 없음" |
| `src/app/routes/cloudfront-functions.test.ts` | 새 헤더 테스트. 헤더가 정확히 몇 개인지 보는 기존 단언 3곳은 요구가 바뀌어 `nosniff`를 더한다(PR 본문에 따로 적는다) |
| `docs/DEPLOY.md` | Function 표, "CloudFront 응답 헤더 정책" 절("확인하지 않았다"를 결과로 바꾸고, 요금제를 올려 정책을 쓸 때 Function과 겹치지 않게 하라는 안내) |
| `scripts/inject-csp.js` 주석, `docs/SYSTEM-ARCHITECTURE.md`, `docs/SERVICE-GLOSSARY.md`, `CHANGELOG.md` | `frame-ancestors`를 붙이는 곳과 Function이 하는 일 |

HTML의 나머지 CSP는 지금처럼 `<meta>`에 둔다. 헤더 CSP에는 `frame-ancestors`만 넣어 같은 값을 두 곳에서 관리하지 않는다.

## 영향 범위

- **사용자가 느끼는 변화:** 댓글을 1분에 5개, 1시간에 60개 넘게 쓰면 막히고 남은 시간이 나온다. 다른 사이트의 iframe 안에서는 화면이 뜨지 않는다. 그 밖의 화면은 같다.
- **바꾸지 않는 것:** 댓글 응답 형태, DB 구조, WAF 규칙, CloudFront 배포 설정, 글·업로드 한도, 로그인 방식.
- **배포 순서:** PR 2의 운영 배포를 확인한 뒤 PR 3을 올린다. 나머지는 서로 기대지 않는다.

## 검증 방법

| PR | 완료 조건 |
| --- | --- |
| 공통 | 새 테스트는 고치기 전의 실패 출력을 남긴다. CI의 필수 체크가 모두 통과하고, `plan-verifier` 대조를 마치고, 병합은 사용자가 승인한다. 병합 뒤 그 커밋의 배포 성공을 확인한다 |
| PR 1 | OSV 대조가 39건에서 3건이 된다. 배포 뒤 `docs/DEPLOY.md`의 운영 확인(`GET /api/post`, 로그아웃 쿠키, `GET /api/v3/api-docs`)이 통과한다. 제출 워크플로가 성공하고, GitHub의 BE 라이브러리 수가 0에서 약 180으로 늘고, **남은 권고 3건이 알림으로 실제로 뜬다**(알림이 동작한다는 증거) |
| PR 2 | 단위·통합 테스트. 한도 호출을 일부러 빼면 새 테스트가 실패하는지 본다. 운영에는 댓글을 쓰지 않고 API 문서의 설명으로 반영을 확인한다 |
| PR 3 | `pnpm type-check`·`test`·`lint`·`check:docs`. 모킹한 429로 댓글·답글·수정 화면의 문구를 녹화해 보여 준다 |
| PR 4 | 배포 중 실제 런타임 시험이 통과한다. 배포 뒤 `/`, 글 상세, 없는 주소, JS 파일의 헤더를 조회하고, 점검 때 쓴 iframe 재현을 다시 돌려 **화면이 뜨지 않는 것**을 확인한다. 홈·상세·로그인 화면이 콘솔 오류 없이 열린다 |

## 남은 것

- **Spring Boot 4 이동:** 권고 3건이 남는다. 우리 코드는 문제가 되는 기능(`XsltView`, 서버 전송 이벤트, `EscapedErrors`)을 쓰지 않는 것을 코드 검색으로 확인했다. springdoc 3·Hibernate 7이 함께 바뀌는 큰 작업이라 이 계획이 끝난 뒤 따로 계획을 제안한다. 그때까지 알림 3건은 닫지 않고 둔다.
- **분이 바뀌는 순간:** 시간을 칸으로 나눠 세는 방식이라 경계에서 몰아 쓰면 잠깐 10개까지 들어올 수 있다. 기존 한도와 같은 한계다.
- **급하지 않은 점검 결과:** 운영 CORS의 `localhost`와 옛 주소, 외부 이미지의 IP 노출, 서비스 워커의 firebase 11.0.0, 북마크 폴더 개수, CodeQL. 이번 범위에 넣지 않는다.
