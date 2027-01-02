# 배포 가이드 (Deployment Guide)

이 문서는 Link Sphere Frontend 애플리케이션의 배포 아키텍처와 GitHub Actions를 이용한 자동화 절차에 대해 설명합니다.
이 파이프라인 위에 걸려 있는 PR·배포 검사 게이트(타입체크·린트·테스트)는 [CI-CHECK-GATE.md](./CI-CHECK-GATE.md)를 참고하세요.
업로드 순서·파일별 캐시 헤더·옛 자산 정리를 왜 이렇게 정했는지(배포 후 옛 화면이 남는 이유)는 [CACHE-STRATEGY.md](./CACHE-STRATEGY.md)를 참고하세요.

## 아키텍처 (Architecture)

본 프로젝트는 AWS S3와 CloudFront를 사용하여 정적 웹 호스팅을 구현하고 있습니다.

- **AWS S3 (Simple Storage Service)**: 빌드된 정적 파일(HTML, CSS, JS, Assets)을 저장하는 원본(Origin) 저장소입니다.
- **AWS CloudFront**: S3에 저장된 정적 파일을 전 세계 엣지 로케이션에서 캐싱하여 빠르게 제공하는 CDN(Content Delivery Network)입니다.

## CI/CD 파이프라인 (GitHub Actions)

이 프로젝트는 `.github/workflows/deploy.yml`에 정의된 워크플로우를 통해 **Main 브랜치에 Push** 될 때 자동으로 배포됩니다.

### 워크플로우 상세 단계

1.  **Trigger**: `main` 브랜치에 푸시되면 워크플로우가 시작됩니다 — 단, 경로 필터가
    걸려 있어 `src/**`·`packages/**`·`pnpm-workspace.yaml`·`public/**`·`package.json`·`pnpm-lock.yaml`·`vite.config.ts`·
    `postcss.config.js`·`index.html`·`tsconfig*.json`·`scripts/inject-csp.js`·
    `scripts/precompress-assets.js`·`scripts/lib/precompress-assets.js`·
    `scripts/check-build-env.js`·`scripts/lib/build-env.js`·
    `scripts/prune-old-assets.js`·`scripts/lib/prune-assets.js`·
    `scripts/verified-code.js`·`scripts/lib/verified-code.js`(배포 전 재검사 건너뛰기)·
    `infra/cloudfront-functions/**`·`scripts/deploy-cloudfront-functions.js`·
    `scripts/lib/cloudfront-function-deploy.js`(CloudFront Function과 그 배포 스크립트)·
    `.github/workflows/deploy.yml`(자기 파일 — 아래 "액션 버전 관리" 참고) 중
    하나라도 바뀐 push에만 실행됩니다(`.github/workflows/deploy.yml`의 `on.push.paths`).
    즉 `CHANGELOG.md`나 `docs/` 아래 파일만 바뀐 push는 이 워크플로우를 **트리거하지
    않습니다** — 직전 배포가 실패해 있던 상태를 문서 수정 커밋으로 고쳤다고 착각하기
    쉬운 지점(사고 사례: [CI-CHECK-GATE.md §9.3](./CI-CHECK-GATE.md)). 이럴 때는 아래
    "GitHub Actions 수동 재실행"으로 직접 트리거해야 합니다.
2.  **Environment Setup**:
    - Ubuntu Latest 환경에서 실행됩니다.
    - Node.js 24 버전을 사용합니다 (`.nvmrc` 기준).
3.  **Install Dependencies**:
    - `pnpm install --frozen-lockfile`로 의존성을 설치합니다.
    - 먼저 `verify` job에서 `pnpm check`(타입 체크·린트·포맷·의존성 검사)와 `pnpm test`가 실행됩니다 —
      하나라도 실패하면 빌드·배포로 넘어가지 않습니다(게이트 상세는
      [CI-CHECK-GATE.md](./CI-CHECK-GATE.md)). 아래 4번부터는 `deploy` job입니다.
    - PR에서 똑같은 코드가 이미 통과했으면 이 검사를 건너뜁니다(아래 "배포 전 재검사 건너뛰기").
    - 두 job을 나눈 이유는 권한입니다. 테스트는 저장소의 코드를 그대로 실행하므로, AWS OIDC 토큰을 받을 수 있는
      `deploy` job과 러너를 나눕니다. `verify` job의 권한은 `contents: read`와, PR 검사 기록을
      조회하는 `actions: read`뿐입니다
      ([계획](./plans/2026-11-06-mutation-loop-l2.md)).
4.  **Build**:
    - `pnpm build`(`package.json`: `tsc -b && pnpm --filter @baechan/ui type-check && vite build && node scripts/inject-csp.js`)로
      프로젝트를 빌드합니다 — 타입 체크(앱, 공용 UI 패키지) → Vite 빌드 → 마지막으로 `dist/index.html`에
      CSP를 `<meta>` 태그로 주입하는 스크립트(`scripts/inject-csp.js`)가 이어서 실행됩니다
      (아래 "CloudFront 응답 헤더 정책" 절 참고).
    - 빌드 시 Firebase(FCM 푸시 알림) 관련 Secrets 6종(`VITE_FIREBASE_*`)이 주입됩니다.
      `VITE_API_BASE_URL`은 주입하지 않습니다 — 값이 없으면 `src/shared/config/api.ts`가
      `/api` 상대 경로로 폴백하고, 운영에서는 FE·BE가 같은 CloudFront 오리진을 쓰므로
      이걸로 충분합니다.
    - 빌드 바로 앞에서 `scripts/check-build-env.js`가 필수 값이 비어 있지 않은지 봅니다. 하나라도 비면 여기서 멈추고
      지금 사이트는 그대로 유지됩니다(아래 "환경 변수 및 Secrets 설정"의 "빌드에 넣는 환경 변수").
5.  **AWS Authentication**:
    - 영구 액세스 키 없이 GitHub OIDC로 IAM 역할(`link-sphere-fe-deploy`)을 맡아, 이 job
      동안만 쓰는 임시 자격증명을 받습니다(`role-to-assume: secrets.AWS_ROLE_ARN`, 기본 1시간
      뒤 만료). 역할의 신뢰 조건·권한은 아래 "AWS IAM 권한 요구사항" 참고(2026-10-13 전환).
    - 리전: `ap-northeast-1` (Tokyo)
    - 이어서 **Function 준비** 스텝이 돕니다. `infra/cloudfront-functions/`의 코드가 배포된 코드와 다를 때만 개발
      단계에 올려 `test-function`으로 시험하고, 어긋나면 S3에 아무것도 올리기 전에 멈춥니다(아래 "CloudFront Function").
6.  **Deploy to S3**:
    - 빌드된 `dist/` 디렉토리의 내용을 S3 버킷에 올립니다. **순서가 곧 원자성**입니다 —
      HTML이 가리키는 파일이 HTML보다 먼저 S3에 있어야 하므로 ① `assets/`(해시 파일명,
      1년 `immutable`) → ② `fonts/`·`bots/`(1년) → ③ 그 외 파일(`--delete` 동기화) → ④ Service
      Worker → ⑤ `index.html`·`404.html` → ⑥ `version.json` 순서로 올립니다. 예전엔
      `index.html`을 맨 먼저 올려, 새 HTML이 아직 없는 entry 청크를 가리키는 공백이
      생겼습니다(2026-10-14 run 38515585972 실측 21.6초 — 그 사이 새 방문자는 청크 403으로
      흰 화면).
    - `assets/`와 `fonts/`는 업로드 때 **지우지 않습니다**(`--delete` 없이 동기화, ③의
      `--delete`도 이 두 접두사를 제외) — 이미 열려 있는 탭이 옛 lazy 청크를 계속 받을 수
      있게 하기 위해서입니다(2026-05-23 `46727dc`부터). 대신 7일 지난 것은 9번이 정리합니다.
    - ①에서 `assets/`의 `.js`·`.css`는 원본과 함께 **사전 압축 사본(`<파일>.br`)**도 올립니다. Build 뒤 "사전 압축"
      스텝(`scripts/precompress-assets.js`)이 brotli 품질 11로 만들고, 사본은 `Content-Encoding: br`과 원본과 같은
      `Content-Type`으로 올립니다. 짝이 하나라도 빠지면 그 스텝에서 배포가 멈춥니다(아래 "사전 brotli 압축").
    - `fonts/`는 파일명에 해시가 없는 대신 **경로에 폰트 버전**이 들어갑니다
      (`public/fonts/pretendard-1.3.9/`). 1년 `immutable`로 캐시되므로, 폰트를 바꿀 땐 같은
      경로의 파일을 덮어쓰지 말고 디렉터리 버전을 올립니다(`index.html`의 preload·stylesheet
      경로도 함께 — 새 버전에서 조각 번호·범위가 같다는 보장이 없어 preload 목록도 다시 고릅니다,
      [`PERFORMANCE.md`](./PERFORMANCE.md) "폰트 preload 유지보수"). ②는 폰트를 매 배포 다시
      올립니다(약 3MB, 2026-10-14 전엔 쓰지 않는 파일 포함 118개·13.7MB). `--size-only`로
      건너뛰지 않는 이유: 업로드 시각이 처음 올린 때에 고정되면, 버전을 올린 배포에서 9번이 옛
      폰트를 7일 기다리지 않고 바로 지워 열린 탭이 아직 안 받은 글자 조각이 403이 됩니다.
    - `bots/`는 글 올리는 봇의 프로필 사진입니다(`public/bots/`, 2026-12-31부터 1년 `immutable`). 파일명에 해시가 없어
      사진을 바꿀 땐 덮어쓰지 말고 새 이름으로 넣습니다. 주소는 BE 회원 정보에 있어 배포 뒤 SQL로 바꿉니다(BE
      [`docs/RSS-FEED-BOT.md`](https://github.com/BAECHAN/link-sphere_BE_NEW/blob/main/docs/RSS-FEED-BOT.md)). ③의 `--delete`에서
      제외하고 9번의 정리 대상에도 넣지 않아, 옛 사진은 버킷에 남습니다. ②가 ③보다 먼저인 것과 제외 줄은
      `src/test/scripts/deploy-workflow.test.ts`가 확인합니다.
    - ⑤ `index.html`(와 사본 `404.html`)은 `no-cache`(저장하되 쓸 때마다 재검증)로 올립니다 —
      `no-store`가 아니어서 뒤로가기가 bfcache로 즉시 복원됩니다(2026-10-14 전환, 이유는
      [`docs/CACHE-STRATEGY.md`](./CACHE-STRATEGY.md) §5.10). ⑥ `dist/version.json`(커밋 sha·배포 시각 등
      빌드 식별자, [`docs/BUILD-VERSION.md`](./BUILD-VERSION.md) 참고)·④ Service Worker는 무캐시
      (`no-cache, no-store, must-revalidate`)로 올립니다. `version.json`은 "배포 완료"
      신호라 맨 마지막이고, 8번 검증의 ①이 이 sha가 바뀌기를 기다립니다.
    - ③의 `--delete`는 버킷에서 `dist/`에 없는 객체를 위 제외 목록 밖에서 전부 지웁니다. 2026-10-30
      전에는 같은 버킷의 `storybook/` 접두사도 제외했지만, Storybook을 GitHub Pages로 옮기면서(아래
      "Storybook 공개 배포") 제외를 지워 남은 객체가 다음 배포 때 지워지게 했습니다.
    - `og-thumbnails/`도 ③에서 제외합니다. 앱 빌드가 아니라 BE가 쓰는 곳이라서입니다. BE가 글을 쓸 때 og:image를
      가로 960px로 줄인 사본을 여기에 두고, 피드 카드와 북마크 한 줄이 그 사본을 사이트와 같은 주소로 받습니다
      (`PostCard.tsx`·`PostRow.tsx`, 2026-11-25. 사본을 만드는 쪽은 BE
      [`docs/OG-THUMBNAIL.md`](https://github.com/BAECHAN/link-sphere_BE_NEW/blob/main/docs/OG-THUMBNAIL.md), 계획은
      [`plans/2026-11-25-og-thumbnail.md`](./plans/2026-11-25-og-thumbnail.md)). 제외 줄이 빠지면 배포할 때마다 사본이 전부
      지워집니다. 그래서 `src/test/scripts/deploy-workflow.test.ts`가 `--delete`가 붙은 모든 동기화에 이 제외가 있는지
      확인합니다.
    - `uploads/`도 같은 이유로 제외합니다(2026-12-15). 검사를 통과한 회원 이미지를 BE가 여기에 두며, 사본이 아니라 원본이라
      지워지면 배포로 되살릴 수 없습니다([`COMMENT.md`](./COMMENT.md) §5 "올린 파일은 검사를 거쳐 공개된다").
7.  **CloudFront Invalidation**:
    - 배포 후 즉시 변경 사항이 반영되도록 CloudFront 캐시를 무효화합니다.
    - 대상 경로: `/*`
    - 이어서 **Function 게시** 스텝이 5번에서 시험한 Function을 LIVE로 게시합니다(바뀐 것이 없으면 지나갑니다).
8.  **배포 반영 검증**:
    - invalidation 직후 실제 CloudFront URL(`vars.SITE_URL`, 미설정 시 하드코딩된
      도메인)을 직접 호출해 ①`/version.json`의 sha가 이번 커밋과 같은지(최대 2분
      재시도) ②`index.html`의 `cache-control`에 `no-cache`가 있고 `no-store`가 다시 붙지 않았는지
      ③라이브 entry 청크 해시가 방금 빌드한 것과 같은지 ④`/404.html`(없는 경로에 쓰는
      `index.html` 사본)의 entry 청크 해시도 같은지 확인합니다. 자세한 근거는
      [`docs/BUILD-VERSION.md`](./BUILD-VERSION.md) 참고.
    - 이어서 entry 청크로 사전 압축을 확인합니다. ⑤`<entry>.br`을 직접 받아 `content-encoding: br`이 있고 본문이 올린
      파일과 바이트까지 같은지 ⑥`Accept-Encoding` 없이 받은 본문이 빌드 파일과 같은지 ⑦`Accept-Encoding: br`로 받은
      본문을 풀면 빌드 파일과 같은지 봅니다. ⑦은 Function이 `.br`로 보내든 CloudFront가 실시간으로 누르든 통과합니다.
9.  **옛 자산 정리**:
    - 8번이 통과한 뒤 `scripts/prune-old-assets.js`가 **지금 빌드(`dist/`)에 없고 마지막
      업로드가 7일 넘은** `assets/`·`fonts/` 객체를 지웁니다(선별 규칙은
      `scripts/lib/prune-assets.js`, 보존 일수 `RETENTION_DAYS`). 6번이 옛 청크를 지우지
      않아 무기한 쌓이던 것을 막습니다(2026-10-14 실측: assets 14,679개·119MB, entry 청크
      624개).
    - 날짜만 보는 S3 lifecycle 규칙을 쓰지 않는 이유: 배포가 7일 끊기면 지금 쓰는 파일까지
      지웁니다. 지금 빌드에 있는 파일은 업로드 시각과 상관없이 남깁니다.
    - "7일"은 그 파일이 **마지막으로 배포에 포함된 뒤** 7일이다(배포마다 지금 빌드 파일을 다시
      올려 업로드 시각이 갱신된다). 그래서 배포 간격이 7일 넘게 벌어지면 다음 배포 직후 직전
      빌드의 청크가 바로 지워진다.
    - 지워진 청크를 열려 있던 탭이 요청하면, 경로별 1회 자동 새로고침으로
      복구됩니다([NEW-VERSION-RELOAD.md](./NEW-VERSION-RELOAD.md) §4).
    - 권한은 기존 `s3:ListBucket`·`s3:DeleteObject`로 충분합니다. 로컬에서 대상만 확인하려면
      빌드 후 읽기 전용으로 `node scripts/prune-old-assets.js --bucket <버킷> --dry-run`. 로컬 키에는 버킷 목록 권한이 없어
      CDK lookup 역할을 위임받아 돌립니다(아래 "CloudFront 설정 스냅샷과 차이 검사").
    - 정리는 부수 작업이라 실패해도 배포 run을 실패로 만들지 않습니다 — 스텝이
      `|| echo "::warning::옛 자산 정리 실패 …"`로 끝나 경고 주석만 남고, 10번 이슈도 열리지 않습니다.
      버킷이 다시 커지면 run 로그에서 이 경고를 찾습니다([CACHE-STRATEGY.md](./CACHE-STRATEGY.md) §5.8).
10. **실패 시 알림** (`notify-failure` job):
    - `verify` job을 포함해 위 스텝 중 9번(옛 자산 정리)을 뺀 어느 스텝이든 실패하면 별도 job이 커밋 sha·run 링크를 담은
      GitHub 이슈를 자동 생성합니다. `deploy` job과 권한을 분리해뒀습니다(AWS 자격증명을 다루는
      job에 `issues: write`를 더하지 않기 위함).
11. **성공 시 실패 이슈 자동 종료** (`close-resolved-failures` job):
    - `deploy` job이 성공하면, 10번이 만든 열린 이슈(작성자 `github-actions[bot]`, 제목이
      `배포 실패: `로 시작)를 이번 커밋 sha·run 링크 코멘트와 함께 닫습니다. 원인을 고친
      PR 없이 재시도만으로 통과한 경우라면 실패 run 로그를 확인하고 이슈를 다시 엽니다.
    - 10번과 같은 이유로 별도 job이고, `continue-on-error: true`라 이 job이 실패해도 배포
      run 결론은 `deploy` job 결과를 따릅니다.
    - 도입 배경: 10번만 있던 시절 첫 실패 이슈(#136)가 원인 수정(#138) 뒤에도 수정 PR과
      연결되지 않아 22일간 열린 채 남았습니다.

### 배포 전 재검사 건너뛰기

2026-12-20부터 PR CI가 통과시킨 코드와 배포할 코드가 똑같으면 `verify` job이 검사를 건너뜁니다. 재검사는 PR 검사 뒤에
main이 바뀐 채 병합된 경우를 막으려고 두는데, 최근 병합 60건 중 46건은 그 사이 코드가 바뀌지 않았습니다.

```mermaid
flowchart LR
  PR["PR CI check job<br/>모든 검사 통과"] -->|"verified-&lt;지문&gt; 기록"| Store["Actions 아티팩트<br/>7일 보관"]
  Push["main에 병합"] --> Look{"verify job<br/>같은 지문의<br/>기록이 있나"}
  Store -.->|"이름으로 조회"| Look
  Look -->|"있음"| Deploy["deploy job"]
  Look -->|"없음 · 조회 실패 · 수동 실행"| Full["pnpm check · pnpm test"] --> Deploy
```

- **지문**: 커밋된 모든 파일의 경로·내용·실행 권한(`git ls-tree -r HEAD`)을 줄인 값입니다. 히스토리 봇이 병합마다 고치는
  `docs/HISTORY.md`만 뺍니다. 검사가 읽지 않는 파일이라 빼도 되고, 넣으면 지문이 늘 달라집니다
  (`scripts/lib/verified-code.js`의 `IGNORED_PATHS`).
- **믿는 기록**: 이 저장소의 브랜치에서 돈 실행이 올렸고 만료되지 않은 것만 봅니다. fork의 PR은 `ci.yml`을 고쳐 검사 없이
  기록만 올릴 수 있기 때문입니다.
- **건너뛰었는지 보기**: push로 돈 배포 run의 Summary에 이유가 한 줄 나옵니다(수동 실행은 확인하지 않고 바로 전부 검사해서 줄이 없습니다). 건너뛰었으면 근거가 된 PR CI run의 링크도 있습니다.
- **전부 다시 검사하게 하기**: 아래 "GitHub Actions 수동 재실행"의 `workflow_dispatch`로 실행합니다. 같은 run의 "Re-run"은
  push로 돈 것이라 기록을 다시 조회합니다.
- **끄기**: `deploy.yml`의 "이미 검사한 코드인지 확인" 스텝을 지우면 늘 전부 검사합니다(`src/test/scripts/deploy-workflow.test.ts`의
  "deploy.yml 재검사 건너뛰기"도 함께 지웁니다).
- **검사를 더할 때**: PR CI의 새 검사는 "검사한 코드 기록" 스텝보다 위에 둡니다. `verify` job에 더하는 검사는 `ci.yml`의 `check`
  job에도 있어야 합니다. 어기면 위 테스트가 실패합니다.

근거와 기각한 방법은 [계획](./plans/2026-12-20-deploy-time-reduction.md)에 있습니다.

### GitHub Actions 수동 재실행

`main` push 시 자동 트리거 외에, `workflow_dispatch`도 열어뒀다 — AWS 자격증명
없이, Actions 탭이나 `gh workflow run deploy.yml`만으로 CI 파이프라인을 그대로
재실행할 수 있다. 손으로 빌드해 올리는 절차는 두지 않는다. 두 가지 실제 상황에서
이걸로 해결했다:

- **GitHub Actions 자체 장애로 push 이벤트가 워크플로우를 못 띄운 경우**
  (2026-08-06)
- **위 경로 필터 때문에 배포가 필요한데 최근 push가 그 필터에 안 걸린 경우**
  (2026-09-06, [CI-CHECK-GATE.md §9.3](./CI-CHECK-GATE.md) — 직전 push의 배포가
  실패해 있었는데, 그걸 고친 커밋이 `CHANGELOG.md`만 건드려 재배포가 안 걸림)

```bash
gh workflow run deploy.yml --repo BAECHAN/link-sphere_FE_NEW --ref main
```

또는 GitHub 저장소 → Actions → "Frontend Deploy (S3 + CloudFront)" → Run workflow.

## 액션 버전 관리 (SHA 고정 + Dependabot)

모든 워크플로(`.github/workflows/*.yml`)의 `uses:`는 태그(`@v4`)가 아니라 커밋 SHA로 고정하고,
사람이 읽을 버전은 같은 줄 주석으로 단다(2026-10-13 도입).

```yaml
- uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
```

**왜**: GitHub 보안 가이드는 _"작성자를 믿더라도 위험이 있다. 공격자가 액션을 보관한
저장소에 접근하면 태그를 옮기거나 지울 수 있기 때문이다"_ (번역,
[GitHub Docs — Secure use reference](https://docs.github.com/en/actions/reference/security/secure-use))라고
쓴다. 배포 job은 AWS 자격증명을 다루므로 태그 바꿔치기 사고(tj-actions/changed-files,
2025-03, [GHSA-mrrh-fwg8-r2c3](https://github.com/advisories/GHSA-mrrh-fwg8-r2c3))와 같은
조건이다. 같은 가이드가 SHA 고정보다 앞에 두는 lockfile은 아직 public preview이고 개인 계정
제공 여부가 확인되지 않아, 그다음 수단인 SHA 고정을 택했다(사용자 결정).

**대가와 보완**:

- SHA는 저절로 안 올라간다 → [`.github/dependabot.yml`](../.github/dependabot.yml)이 한 달에
  한 번, 액션 업데이트를 PR 하나로 묶어 올린다. Dependabot은 새 릴리스가 _"최소 3일"_ (번역,
  [GitHub changelog 2026-07-14](https://github.blog/changelog/2026-07-14-dependabot-version-updates-introduce-default-package-cooldown/))
  지난 뒤에 PR을 연다(기본값, 설정 불필요).
- 같은 보안 가이드에 따르면 Dependabot은 SHA로 고정한 액션에는 취약점 알림을 만들지 않는다 —
  월간 업데이트로 대신 따라간다.
- 액션이 내부에서 쓰는 다른 액션(전이 의존)은 SHA 고정으로 막지 못한다(reviewdog 사례,
  [GHSA-qmg3-hpqr-gqvc](https://github.com/advisories/GHSA-qmg3-hpqr-gqvc)). lockfile을 개인
  계정에서 쓸 수 있게 되면 다시 검토한다.

**Dependabot PR이 오면**:

1. PR의 CI(`ci.yml`)가 통과했는지 본다 — `ci.yml`은 시크릿을 쓰지 않아 Dependabot PR에서도
   그대로 돈다.
2. 메이저가 올라간 액션이 있으면 그 액션 릴리스 노트의 깨지는 변경(Breaking)만 훑는다.
3. squash 병합 후 확인한다. `deploy.yml`·`deploy-storybook.yml`·`publish-ui.yml`은 자기 파일이 바뀌면 병합
   직후 자동 실행되므로 그 run이 성공했는지 본다(`gh run list --branch main`). 수동 실행이
   없는 `history.yml`·`release.yml`은 다음 실제 이벤트 때, `openapi-drift-check.yml`·
   `cloudfront-drift-check.yml`은 다음 예약 실행 때 처음 돈다(둘 다 수동 실행으로 앞당길 수 있다).

**SHA를 손으로 바꿀 때**: 주석 태그(annotated tag)는 태그 객체를 한 번 더 따라가야 커밋 SHA가
나온다. 그리고 그 SHA가 포크가 아니라 원 저장소의 커밋인지 확인한다 — 같은 보안 가이드는
_"SHA를 고를 때는 포크가 아니라 액션 저장소의 것인지 확인해야 한다"_ (번역)고 쓴다.

```bash
gh api repos/<owner>/<repo>/git/ref/tags/<tag> --jq '.object.sha + " " + .object.type'
# type이 tag면 한 번 더: gh api repos/<owner>/<repo>/git/tags/<위 sha> --jq .object.sha
gh api repos/<owner>/<repo>/commits/<커밋 sha> --jq .sha   # 원 저장소에 있는 커밋인지 확인
```

## npm 패키지 업데이트 (Dependabot)

[`.github/dependabot.yml`](../.github/dependabot.yml)의 npm 항목이 한 달에 한 번 minor·patch 업데이트를
PR 하나(`npm` 그룹)로 묶어 올린다(2026-11-12 도입). 새 릴리스가 하루 지난 뒤에 연다(아래 "대기 기간은 1일이다").

- **메이저는 올리지 않는다.** React 19·React Router 7 같은 메이저는 코드를 고쳐야 하는
  마이그레이션이라 계획을 세워 따로 한다(zod 4는 2026-11-15에 그렇게 올렸다 — `post.schema.ts`의
  `z.coerce.number()` 두 곳에 입력 타입 `<number>`를 지정하고, 번들 크기 때문에 스키마를 `zod/mini`로 옮겼다).
  도입한 날 메이저가 밀린 패키지가 28개였다(`pnpm outdated`로
  직접 셈). 거르지 않으면 메이저마다 PR이 따로 열려 버전 업데이트 한도(5개)를 늘 채운다.
- 메이저는 `ignore`가 아니라 `allow`의 `update-types`로 거른다. Dependabot 문서는 이 값이 _"버전 업데이트에만
  영향을 주고 보안 업데이트에는 주지 않는다"_ (번역,
  [options reference](https://docs.github.com/en/code-security/dependabot/working-with-dependabot/dependabot-options-reference)
  "`update-types` (`allow`)")고 쓴다. 반면 `ignore`는 같은 문서에서 보안 업데이트에도 걸리는 옵션으로
  표시돼 있어, 메이저를 막으면 메이저로만 고칠 수 있는 보안 수정까지 막힌다.
- `allow`에는 `dependency-type: direct`를 함께 적는다. 비워 두면 Dependabot 본체가 `all`로 읽고
  ([dependabot-core `allowed_update.rb`](https://github.com/dependabot/dependabot-core/blob/fe4849492ce9f8b30213b718abaea99dfc581ded/updater/lib/dependabot/job/allowed_update.rb#L17)),
  `direct`·`production`·`development`일 때만 간접 의존성을 거른다([`job.rb`](https://github.com/dependabot/dependabot-core/blob/fe4849492ce9f8b30213b718abaea99dfc581ded/updater/lib/dependabot/job.rb#L376-L380)).
  `allow`를 쓰지 않으면 API가 `direct`를 넣어 준다고 같은 자리 주석이 적고 있다. 2026-11-12 첫 run은 이 값이 빠져
  직접 의존성 84개를 31분에 검사한 뒤 `package.json`에 없는 간접 의존성을 하나씩 검사했고(결과는 모두 "No update
  possible"), 149개째에서 55분 만에 취소돼 PR이 열리지 않았다(run 로그에서 직접 셈). 위 options reference 표는
  npm의 `all`을 직접 적은 의존성으로만 설명해, 이 검사 시간은 문서로는 드러나지 않는다.
- 일부러 고정한 패키지는 `ignore`의 `versions`로 뺀다. 지금은 lint-staged `>=17.6.0` 하나다 — 17.6부터 스테이징 범위가
  넓어져 17.5.1에 고정해 뒀다([CI-CHECK-GATE.md](CI-CHECK-GATE.md) §9.8). 2026-11-13 첫 묶음 PR(#615)에 17.6.0이 들어온 뒤
  더했다. 커밋 훅에서만 쓰는 개발 도구라 `ignore`가 보안 업데이트까지 막아도 운영 영향이 없다.
- **대기 기간은 1일이다**(`cooldown.default-days: 1`, 2027-01-02 사용자 결정. 액션 쪽은 기본값 3일 그대로다). 기본값 3일에서는
  봇이 `pnpm`에 "나온 지 3일이 안 된 버전은 받지 않는다"는 조건을 걸어, 잠금 파일에 그런 버전이 하나만 있어도 다른 패키지까지
  모두 실패한다. 2027-01-01 월간 실행이 취약점 때문에 직접 올린 지 얼마 안 된 `minimatch` 11.0.31에 걸려 PR을 열지 못했다
  (로그의 `ERR_PNPM_NO_MATCHING_VERSION`). 값은
  [1에서 90 사이](https://docs.github.com/en/code-security/tutorials/secure-your-dependencies/optimizing-pr-creation-version-updates)라
  1일이 가장 짧다. 대신 갓 나온 버전의 문제가 알려질 시간이 짧아진다. 관리자 사이트도 2026-12-31에 같은 이유로 1일로 줄였다.
- **실패한 실행은 `gh run rerun`으로 다시 돌릴 수 없다**("This workflow run cannot be retried"). 저장소 Insights → Dependency graph →
  Dependabot에서 `package.json`의 "Recent update jobs"로 들어가 "Check for updates"를 누른다. 2027-01-02에는 PR이 열리기까지 약 36분 걸렸다.
- `firebase`가 올라간 PR은 `public/firebase-messaging-sw.js`의 `importScripts` 두 줄도 같은 버전으로 고친다. 워커는 CDN 주소에
  버전을 문자열로 적어 Dependabot이 올리지 못한다. 안 맞으면 `src/test/scripts/firebase-sw-version.test.ts`가 실패한다(2026-12-21).
- 공용 UI 패키지의 `dependencies`(`packages/ui/package.json`) 가운데 루트 `package.json`도 선언한 패키지는 두 곳을 같은 버전으로
  올린다. 한쪽만 올리면 `src/test/workspace-shared-deps.test.ts`가 실패한다(2026-11-23, 이유는
  [DESIGN-SYSTEM-PRINCIPLES.md](DESIGN-SYSTEM-PRINCIPLES.md) §1.5 "알게 된 것"). Dependabot은 `directory: /` 하나로도
  워크스페이스 안의 `package.json`(`packages/ui`, `examples/next`)을 함께 고친다 — 2026-12-01 묶음 PR(#717)이 루트와
  `packages/ui`의 `tailwind-merge`를 같은 버전으로 올렸다.
- `pnpm-lock.yaml`은 pnpm이 쓰는 서식 그대로 둔다(`.prettierignore`). 그 전에는 Prettier 서식이라 pnpm이나
  Dependabot이 lockfile을 다시 쓰면 수천 줄이 바뀌고 `format:check`가 실패했다. 서식을 바꾼 날 두 파일을
  YAML로 읽어 비교해 내용이 같은 것을 확인했다.
- 취약점 알림과 보안 업데이트 PR은 이 파일이 아니라 저장소 설정을 따른다. 지금 상태는
  `gh api repos/BAECHAN/link-sphere_FE_NEW --jq .security_and_analysis`(보안 업데이트)와
  `gh api repos/BAECHAN/link-sphere_FE_NEW/vulnerability-alerts`(204면 알림 켜짐, 404면 꺼짐)로 본다.
- **간접 의존성 알림은 자동으로 안 고쳐진다.** 위 `direct` 제한 때문에 버전 업데이트가 안 건드리고, 보안 업데이트는
  꺼 둔 채다(2026-11-16 사용자 결정). 알림이 쌓이면 `pnpm update --depth Infinity <패키지...>`로 락만 갱신한다
  (`package.json`은 안 바뀐다). 부모가 범위를 막아 안 풀리는 것은 `pnpm-workspace.yaml`의 `overrides`에 이유와
  지울 조건을 적어 올린다 — 2026-11-16에 minimatch 10.x(typescript-estree·glob 13·stryker가 10 계열에 묶음)와
  qs(typed-rest-client 2.3.1이 6.15.1로 고정)가 그랬다.
  - 작업 공간이 된 뒤(2026-11-20)에는 이 명령이 그대로 통하지 않는다. 2026-12-07 pnpm 10.20.0에서 websocket-driver
    0.7.5 → 0.8.3(부모 faye-websocket 0.11.4가 `>=0.5.1`이라 범위는 열려 있음)으로 시험했다. `-r` 없이, 또는
    `--filter link-sphere-fe`로 돌리면 대상은 그대로이고 상관없는 storybook·ws 사본만 락에 더해진다. `-r`을 붙이면
    대상은 오르지만 `packages/ui`의 `react: '>=18'`까지 19.3.1로 다시 풀린다. 그래서 그날은 `-r`로 만든 락에서
    대상 패키지의 줄(버전·무결성 해시·엔진·의존성)만 원래 락에 옮겼다. 해시가 `npm view <패키지>@<버전> dist.integrity`와
    같은지, `pnpm install --frozen-lockfile`이 통과하고 `pnpm install`이 락을 다시 쓰지 않는지 확인한다.
- **glob 알림(#136·#146)은 부모 둘을 올리고 `overrides` 한 줄을 더해 풀었다(2026-12-19).** 고친 버전이 14.0.6부터라
  옛 glob을 끌어오던 곳마다 방법이 달랐다.
  - Lighthouse CI(glob 7.2.3): `@lhci/cli` 0.18.0으로 올렸다. glob 7을 쓰던 chrome-launcher 0.13이 빠졌다.
  - 토큰 생성(glob 13.0.7): style-dictionary 5.8.1로 올렸다. 이 버전부터 glob 15를 쓴다.
  - Storybook(glob 13.0.7): 속성 표를 만드는 `@joshwooding/vite-plugin-react-docgen-typescript` 0.7.0이 13 계열에 묶여 있어
    `overrides`로 14.0.6 이상을 쓰게 했다. Storybook 11로 올려도 풀리지 않는다 — 11.0.7도 이 플러그인을 `^0.7.0`으로만
    받고, `reactDocgen: 'react-docgen-typescript'`(`.storybook/main.ts`)면 불러온다. 지울 조건은 `pnpm-workspace.yaml` 주석에 있다.
  - 2026-12-31에 알림 네 건(#153·#154·#157·#160)이 더 열려 같은 `overrides` 줄을 15.0.14 이상으로 올렸다. 두 건은 14.x에
    고친 버전이 없다. 이 플러그인은 `globSync`에 `cwd`·`ignore` 같은 기본 옵션만 넘겨 15에서 없어진 기능에 걸리지 않는다.
    14와 15로 각각 빌드한 Storybook의 속성 설명 796개가 같았다.

**Dependabot PR이 오면**:

1. CI(`ci.yml`)가 통과했는지 본다. 운영 의존성 감사(`docs/CI-CHECK-GATE.md` §6)도 여기서 돈다. Prettier가 올라가면
   서식 규칙이 바뀌어 `check`가 실패할 수 있다(#615, 3.5→3.9에서 유니언 타입 줄바꿈). 그 PR 브랜치에서
   `prettier --write`로 맞춰 커밋한다 — main에 따로 넣으면 옛 Prettier 쪽이 실패한다. 커밋된 계획(`docs/plans/`)은
   고칠 수 없어 Prettier 대상에서 뺐다(`.prettierignore`, 같은 PR #618에서 계획 3개가 걸려 더함).
2. 0.x 패키지는 minor에도 깨지는 변경이 있을 수 있어 그 릴리스 노트만 훑는다.
3. `packages/ui/package.json`의 `dependencies`가 올라갔으면 그 PR 브랜치에 changeset(`patch`)을 하나 더한다. Dependabot은
   changeset을 쓰지 못해 CI "공용 UI changeset 확인"에서 빼 뒀다. 잊어도 병합은 되지만 패키지 이력에서 빠진다(쓰는 법은
   `.claude/skills/changelog-release/SKILL.md` "공용 UI 패키지 이력").
4. squash 병합하면 `pnpm-lock.yaml`이 바뀌어 배포가 돈다. 그 run이 성공했는지 본다(위 "Trigger").

## Storybook 공개 배포

컴포넌트 스토리(2026-10-27 기준 55개 파일·192개 케이스 — `shared/ui` 52개 + Provider 없이 렌더되는 entities·widgets
컴포넌트, 범위 기준은 [`FE-ARCHITECTURE.md`](FE-ARCHITECTURE.md) §18)를 이 저장소의 GitHub Pages
(https://baechan.github.io/link-sphere_FE_NEW/storybook/)에 공개한다. 워크플로:
[`.github/workflows/deploy-storybook.yml`](../.github/workflows/deploy-storybook.yml)
(`Storybook Deploy (GitHub Pages)`). BE의 Swagger UI도 같은 방식으로 BE 저장소 Pages에 올린다
(https://baechan.github.io/link-sphere_BE_NEW/api-docs/).

- **왜 운영 도메인이 아닌가**: `linksphere.click`에서 도는 스크립트는 refresh 쿠키(`__Host-refreshToken`,
  `Path=/`)를 붙여 `/api/auth/refresh`를 부를 수 있다. 앱이 아닌 코드(Storybook과 그 npm 의존성)를 그 출처에
  두지 않으려고 다른 사이트로 뗐다. `github.io`는 Public Suffix List에 올라 있어 `baechan.github.io`는
  `linksphere.click`과 다른 사이트다. 2026-10-30까지는 같은 S3 버킷의 `storybook/` 접두사 + 같은 CloudFront
  배포로 `/storybook/`에 올렸다 — 바꾼 이유와 비교한 대안은 [`DECISIONS.md`](DECISIONS.md) 2026-10-30 항목.
- **주소 구조**: 저장소 하나에 Pages 사이트는 하나뿐이라, 문서마다 하위 경로(`storybook/`)를 쓰고 루트에는
  첫 화면 [`pages-site/index.html`](../pages-site/index.html)을 둔다. 첫 화면은 FE·BE 저장소 Pages의 문서(Storybook,
  코드 지도, BE API 문서)를 카드로 함께 보여 주고, BE 저장소 첫 화면도 같은 목록이다 — 그래서 문서를 더하거나 옮기면 두 저장소의
  `pages-site/index.html`을 같이 고친다(저장소를 넘는 링크는 `pnpm check:docs`가 검사하지 못한다). 2026-10-31 전까지는
  첫 화면이 `storybook/`으로 바로 넘겼다. 그때 루트에 Storybook이 있던 2026-10-30 첫 배포 때의 링크(`?path=…`)는 이제
  넘기지 않고 첫 화면을 보여 준다(2026-10-31 사용자 결정). Pages
  배포는 사이트 전체를 바꾼다 — deploy-pages 기여자는 _"모든 콘텐츠를 배포 시점에 줘야 한다. 나중 배포가 모든 것을
  대체한다"_ 고 답했다(번역, [actions/deploy-pages#50 댓글](https://github.com/actions/deploy-pages/issues/50#issuecomment-1252593074)).
  그래서 문서를 더할 때는 다른 워크플로로 따로 올리지 않고 이 워크플로의 "사이트 조립" 단계에서 함께 만들어
  `_site/<경로>/`에 넣는다.
- **왜 별도 워크플로우인가**: `paths` 필터는 워크플로우 단위로만 걸 수 있다.
  `deploy.yml`에 job으로 얹으면 `.storybook/**` 변경만으로도 앱 프로덕션 배포가 함께 돈다.
- **권한**: AWS 역할을 쓰지 않는다. 게시 권한(`pages: write`·`id-token: write`)은 게시하는 `deploy` 잡에만 있고, npm
  의존성 코드가 도는 `build` 잡은 `contents: read`만 갖는다(`actions/upload-pages-artifact` → `actions/deploy-pages`).
- **잡 구조와 실패 복구**(2026-11-24): 산출물(워크플로 실행이 GitHub에 올려 두는 파일 묶음)을 올리는 `build` 잡과 그
  산출물을 게시하는 `deploy` 잡을 나눈다. deploy-pages
  [README "Usage"](https://github.com/actions/deploy-pages/tree/368f82528645a54fb793d4d04e342629a3f51346#usage)는
  _"이 액션은 전용 잡에서 쓰기를 권한다"_ (번역)고 쓴다.
  - **왜 나눴나**: 그 전에는 한 잡에서 올린 직후 게시했다. 2026-11-24 #676 병합 뒤 실행부터 실행 3개가 연달아 게시
    단계에서 `Found 0 artifact(s)` → `No artifacts named "github-pages" were found`로 실패했다. 산출물은 올라가 있었고(수 분
    뒤 같은 이름으로 조회하면 1개), 올린 지 0.29~0.40초 뒤의 목록 조회만 비어 있었다(실행 로그의 시각 차이). 전날 성공한
    실행도 간격은 0.35초였으니 간격만으로 갈리는 것은 아니다. `actions/deploy-pages` v5.0.1은 목록을 한 번만 조회하고
    0개면 바로 실패한다(그 액션 소스의 `getArtifactMetadata` 함수, 재시도 없음). 액션 SHA·러너 이미지·워크플로 파일은 전날
    성공한 실행과 같았다. 같은 증상의 보고가
    [actions/deploy-pages#451](https://github.com/actions/deploy-pages/issues/451)에 있다. GitHub 안에서 목록이 왜 늦게
    보이는지는 확인하지 못했다. 잡을 나누면 조회가 다음 잡이 시작된 뒤로 밀린다.
  - **한 잡일 때 재실행으로 못 고친 이유**: 실패한 잡을 다시 돌리면 같은 실행에 산출물이 하나 더 올라가
    `Found 2 artifact(s)` → `Multiple artifacts named "github-pages"`로 다시 실패했다(같은 날 직접 겪음).
  - **지금 게시가 실패하면**: `gh run rerun <실행 번호> --failed`로 실패한 `deploy` 잡만 다시 돌린다. GitHub 문서는 재실행에
    _"포함되지 않은 잡은 이전 시도의 출력을 유지한다"_ (번역,
    [Re-running workflows and jobs](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs))고
    쓴다. `build` 잡이 다시 돌지 않으면 산출물은 하나로 남는다. 이 워크플로에서 `deploy` 잡만 재실행해 본 결과는 #677
    본문 "검증"에 있다. 산출물 보존 기간(1일, `upload-pages-artifact`의 기본값)이 지났으면 아래 "롤백"의 수동 실행
    명령으로 새 실행을 돌린다.
  - 계획과 실패한 실행들의 관찰 표:
    [`plans/2026-11-24-pages-deploy-split-jobs.md`](plans/2026-11-24-pages-deploy-split-jobs.md).
- **저장소 설정(1회, 2026-10-30)**: Pages 소스를 "GitHub Actions"로 켜고
  (`gh api -X POST repos/BAECHAN/link-sphere_FE_NEW/pages -f build_type=workflow`), 게시 환경 `github-pages`는
  main 브랜치만 배포하도록 둔다. 다른 브랜치에서 수동 실행하면 환경 보호 규칙에 막힌다.
- **캐시·한도**: 응답 헤더는 Pages가 정한다(우리가 바꿀 수 없다). Pages 한도는 사이트 1GB·월 대역폭 100GB(소프트)이고,
  넘으면 GitHub이 연락하거나 제공을 제한한다 — 별도 과금 항목은 없다
  ([GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)).
  2026-10-30 S3에 있던 빌드는 253개 파일·13.2MB였다(`aws s3 ls --recursive --summarize`로 직접 측정).
- **자산 경로**: Storybook의 Vite 빌더(`@storybook/builder-vite`)는 프로젝트 루트의
  `vite.config.ts`를 자동으로 읽어 병합하지만 `base`만은 `'./'`로 덮어쓴다(설치된
  builder-vite 소스로 직접 확인, 2026-10-05) — 그래서 정적 빌드는 상대경로(`./assets/...`)를 생성하고
  `/link-sphere_FE_NEW/storybook/` 같은 하위 경로에서도 그대로 동작한다. 별도 `base` 설정이 필요 없다.
- **AI가 읽을 부품 문서**(`/ui/`, 2026-12-17): "사이트 조립" 단계가 `node scripts/generate-ui-docs.js _site/ui`로 만든다. 목차 주소는
  https://baechan.github.io/link-sphere_FE_NEW/ui/llms.txt 이고 npm 패키지의 `dist/docs`와 같은 글이다. 저장소 최신 기준이라 npm에 올라간 버전보다
  앞설 수 있다. 사람이 고르는 문서가 아니라 첫 화면의 카드에는 넣지 않고 패키지 README에서 링크한다. 부품 문서를 글로 바꾸지 못하면 이
  단계가 실패해 Storybook도 올라가지 않는다(같은 검사를 PR의 "공용 UI 포장본 검사와 예제 앱 빌드"가 먼저 한다). 바꾸는 규칙은
  [원칙 문서 §1.5 "AI가 읽을 글"](./DESIGN-SYSTEM-PRINCIPLES.md#ai가-읽을-글).
- **코드 지도**(`/floorplan/`, 2026-11-21): FE·BE 코드를 쉬운 말로 그린 지도(floorplan 플러그인 공유용 내보내기본)를
  [`pages-site/floorplan/index.html`](../pages-site/floorplan/index.html)에 커밋해 두면 "사이트 조립" 단계가
  `pages-site/`를 통째로 복사하면서 함께 올라간다(빌드 단계 없음). README의 스크린샷은 같은 폴더의 `preview.png`다.
  4.3MB 생성물이라 `.prettierignore`에서 뺐다. 원본(설명·구조 파일)은 저장소 바깥, 이 개발 기계의 세 저장소 상위
  폴더(`floorplan/`)에만 있어 CI가 다시 만들 수 없다 — 갱신은 그 기계에서 지도를 새로 고친 뒤 **비공개 infra 저장소의
  칸을 뺀 설정으로** 빌드·내보내기(`node floorplan/serve.mjs --export`)해 두 파일을 바꾸는 PR로 한다. 내보내기본에는
  질문 창·로컬 경로·보안 점검 목록이 빠지고 파일 이름과 설명은 실린다. 내보낸 HTML을 손으로 고치면 지도 데이터가
  깨져 "No data"만 보인다(2026-11-21 직접 확인). infra를 뺄 때는 스캔 제외(`ignore`)와 묶음·흐름·안내뿐 아니라
  `architecture.json`의 시작 파일 목록(`project.entrypoints`)도 지운다. 2026-12-21에 이 목록으로 infra 파일 경로 하나가
  내보내기본에 실려 다시 내보냈다. 커밋하기 전에 파일에서 `link-sphere-infra/`가 0건인지 센다.
- **롤백**: 되돌릴 PR을 revert해 main에 병합하면 다시 게시된다. revert가 경로 필터에 걸리지 않으면
  `gh workflow run "Storybook Deploy (GitHub Pages)" --ref main`으로 수동 실행한다(수동 실행은 main 최신 커밋을
  빌드한다). 공개를 멈추려면 저장소 Settings → Pages에서 끄거나 `gh api -X DELETE repos/BAECHAN/link-sphere_FE_NEW/pages`.

## 공용 UI 패키지 게시 (npm)

공용 UI 패키지 `@baechan/ui`(`packages/ui`)를 npm에 올리는 절차다. 첫 버전 `0.1.0`만 사용자가 직접 올리고, 그 뒤로는 버전 PR을
병합하면 [`.github/workflows/publish-ui.yml`](../.github/workflows/publish-ui.yml)(`Publish UI (npm)`)이 올린다. 저장소에 npm
토큰은 없다. 이렇게 정한 이유와 버린 대안은 [`DECISIONS.md`](DECISIONS.md) 2026-12-16 항목에 있다.

```mermaid
flowchart TD
  A["부품을 고친 PR<br/>+ changeset 파일"] --> B["main에 병합<br/>(게시 안 함)"]
  B --> C["버전 PR<br/>pnpm changeset version"]
  C -->|"병합 = 게시 승인"| D{"pack 잡<br/>npm에 있는 버전인가"}
  D -->|"있음"| E["건너뜀"]
  D -->|"없음"| F["묶음 만들기·검사<br/>(게시 권한 없음)"]
  F --> G["publish 잡<br/>묶음만 받아 npm publish<br/>(환경 npm, OIDC)"]
  G --> H["tag 잡<br/>태그·GitHub Release<br/>@baechan/ui@x.y.z"]
  G -.->|"실패"| I["태그 없음<br/>아래 게시가 실패했을 때 표"]
```

- **신뢰할 게시자(trusted publisher)**: npm에 "이 저장소의 이 워크플로가 올리는 것은 믿는다"고 등록해 두는 것이다. npm CLI가
  GitHub이 이 실행에 발급한 OIDC 토큰(실행의 신분증)을 게시용 임시 토큰으로 바꾼다([npm 문서](https://docs.npmjs.com/trusted-publishers)).
- **출처 증명(provenance)**: 이 묶음이 어느 커밋·워크플로에서 만들어졌는지 npm 페이지에 붙는 표시다. 증명을 못 만들면 올리지 않고
  실패하도록 `--provenance`를 적었다.

### 새 버전 올리기

1. 워크트리에서 `pnpm changeset version`을 돌린다. `.changeset/`에 쌓인 파일이 `packages/ui/CHANGELOG.md`로 합쳐지고
   `packages/ui/package.json`의 버전이 오른다(올리는 정도는 `.claude/skills/changelog-release/SKILL.md` "공용 UI 패키지 이력").
2. 그 변경으로 PR을 연다. **이 PR을 병합하면 바로 공개된다.** 한 번 쓴 버전 번호는 다시 쓸 수 없다(아래 "잘못 올렸을 때").
3. 병합 뒤 실행이 성공했는지, npm에 올라갔는지 확인한다.

```bash
gh run list --workflow "Publish UI (npm)" --limit 3
npm view @baechan/ui version dist.attestations.url   # 버전과 출처 증명 주소
gh release list --limit 5                            # "Latest"는 앱 버전(v*)에 남아 있어야 한다
```

- 게시가 성공해도 바로 설치되지는 않는다. npm이 접수(HTTP 202)한 뒤 따로 처리하고, 로그에 _"패키지를 처리하고 있으며 쓸 수 있기까지 몇
  분 걸릴 수 있다"_ (번역)고 남긴다. 버전 정보가 파일보다 먼저 보이므로 `npm view`만으로 판단하지 않고 빈 폴더에서 설치해 본다. 패키지를
  처음 올릴 때는 그사이 임시 버전 `0.0.0-stage`도 보였다(2026-12-16 `0.1.0` 게시에서 직접 봄). 다시 올리지 말고 기다린다.
- `packages/**`가 바뀌므로 버전 PR은 앱 배포(`deploy.yml`)도 한 번 돌린다. 앱 코드가 같아 해가 없다.

### 잡 구조와 권한

| 잡        | 하는 일                                                            | 권한                          |
| --------- | ------------------------------------------------------------------ | ----------------------------- |
| `pack`    | npm에 있는 버전이면 건너뜀. 아니면 의존성 설치·빌드·포장본 검사    | `contents: read`              |
| `publish` | 묶음만 받아 `npm publish`. 저장소를 받지 않고 설치도 하지 않는다   | `id-token: write`, 환경 `npm` |
| `tag`     | 태그와 GitHub Release(`--latest=false`, 내용은 패키지 `CHANGELOG`) | `contents: write`             |

- **왜 나눴나**: `id-token: write`가 있는 잡에서 도는 코드는 패키지를 올릴 수 있다. npm 의존성 코드가 도는 `pack`에는 그 권한을 주지
  않는다. [`publish-ui-workflow.test.ts`](../src/test/scripts/publish-ui-workflow.test.ts)가 이 모양을 지킨다.
- **환경 `npm`**: 배포 브랜치를 main으로 제한한 GitHub 환경이다(승인자는 없다). 다른 브랜치에서 워크플로를 고쳐 돌려도 `publish`
  잡이 시작되지 않는다. 저장소 설정이라 코드에는 없다. 아래 명령으로 만들었다(2026-12-16).

```bash
printf '{"deployment_branch_policy":{"protected_branches":false,"custom_branch_policies":true}}' |
  gh api -X PUT repos/BAECHAN/link-sphere_FE_NEW/environments/npm --input -
gh api -X POST repos/BAECHAN/link-sphere_FE_NEW/environments/npm/deployment-branch-policies -f name=main -f type=branch
```

### 신뢰할 게시자 등록 (사용자, 1회)

등록하려면 패키지가 npm에 있고 계정에 2단계 인증이 켜져 있어야 한다. 아래 명령은 npm 11.15.0 이상이 필요하다
([npm trust 문서](https://docs.npmjs.com/cli/v11/commands/npm-trust)). 등록한 뒤 2일 안에 첫 게시가 성공하지 않으면 만료된다
([npm 문서 "Trusted publisher configuration expiry"](https://docs.npmjs.com/trusted-publishers#trusted-publisher-configuration-expiry)).
그래서 게시할 PR을 병합하기 직전에 등록한다.

```bash
npm trust github @baechan/ui --file publish-ui.yml --repo BAECHAN/link-sphere_FE_NEW --env npm --allow-publish
npm trust list @baechan/ui   # 등록된 값 확인
```

npmjs.com의 패키지 **Settings → Trusted Publisher**에서 같은 값을 넣어도 된다. npm은 저장할 때 값이 맞는지 확인하지 않으므로 파일
이름·저장소·환경 이름의 철자와 대소문자를 맞춘다. 워크플로 파일이나 환경의 이름을 바꾸면 등록도 다시 해야 한다.

CI가 처음 올린 것을 확인한 뒤에는 패키지 **Settings → Publishing access**에서 "Require two-factor authentication and disallow tokens"를
켠다. 계정 토큰이 새어도 그 토큰으로는 올릴 수 없고, 신뢰할 게시자는 그대로 동작한다.

### 게시가 실패했을 때

| 증상                                     | 원인과 할 일                                                                                                                                                                                                                                                                                                                                                                                                     |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `publish` 잡이 `ENEEDAUTH`로 실패        | 등록이 없거나 값이 다르거나 만료됐다. 로그의 `oidc` 줄에 이유가 있다. 등록은 고칠 수 없으니 `npm trust list @baechan/ui`로 id를 보고 `npm trust revoke --id <id> @baechan/ui`로 지운 뒤 다시 등록하고 실패한 잡만 재실행한다                                                                                                                                                                                     |
| `pack` 잡 실패                           | 포장본 검사나 빌드가 깨졌고 npm에는 아무것도 올라가지 않았다. `pnpm pack:ui`로 재현해 PR로 고치고, 병합한 뒤 `gh workflow run "Publish UI (npm)" --ref main`으로 직접 돌린다. `packages/ui/package.json`이 바뀌지 않은 병합으로는 이 워크플로가 돌지 않고, 실패한 잡을 재실행하면 고치기 전 커밋을 다시 빌드한다. 수동 실행은 main 최신 커밋을 올리므로 그사이 병합된 패키지 변경이 있으면 버전 PR부터 다시 연다 |
| `publish` 잡이 실패했는데 npm에는 올라감 | 올린 직후 연결이 끊긴 경우다. `npm view @baechan/ui@<버전> version`으로 확인한다. 재실행은 npm이 중복이라 거절하고 새 실행은 건너뛰어 둘 다 태그를 만들지 못한다. 그 실행의 커밋에 직접 만든다: `gh release create "@baechan/ui@<버전>" --target <커밋> --title "@baechan/ui@<버전>" --notes "<패키지 CHANGELOG의 그 버전 내용>" --latest=false`                                                                 |
| `tag` 잡만 실패                          | npm에는 올라갔다. 같은 실행에서 실패한 잡만 재실행한다. 새로 실행하면 "이미 게시됨"으로 건너뛰어 태그가 생기지 않는다                                                                                                                                                                                                                                                                                            |
| 병합했는데 "이미 게시됨"으로 건너뜀      | `packages/ui/package.json`의 버전이 오르지 않았다. `pnpm changeset version`을 돌렸는지 본다                                                                                                                                                                                                                                                                                                                      |

실패한 잡만 재실행하는 명령은 `gh run rerun <실행 번호> --failed`다. 묶음은 7일 동안 남아 있다.

### 잘못 올렸을 때

- 고친 버전을 다음 번호로 올리는 것이 먼저다. npm은 _"한 번 쓴 `package@version`은 다시 쓸 수 없다"_ (번역,
  [npm Unpublish Policy](https://docs.npmjs.com/policies/unpublish))고 쓴다. 지워도 그 번호는 돌아오지 않는다.
- 설치하는 사람에게 경고만 띄우려면 `npm deprecate @baechan/ui@<버전> "<이유>"`.
- 지워야 하면 `npm unpublish @baechan/ui@<버전>`. 같은 정책에 따르면 올린 지 72시간 안에는 이 패키지에 기대는 다른 공개 패키지가 없을
  때, 그 뒤에는 추가로 지난주 내려받기가 300회 미만이고 관리자가 한 명일 때 지울 수 있다. 모든 버전을 지우면 24시간 동안 새 버전을
  올리지 못한다.
- `npm deprecate`와 `npm unpublish`는 npm에 로그인한 사용자가 직접 한다.

## 환경 변수 및 Secrets 설정

GitHub Repository의 **Settings > Secrets and variables > Actions** 메뉴에서 다음 Secrets를 설정해야 합니다.

| Secret 이름                         | 설명                      | 비고                          |
| :---------------------------------- | :------------------------ | :---------------------------- |
| `AWS_ROLE_ARN`                      | OIDC로 맡을 IAM 역할 ARN  | 아래 "AWS IAM 권한 요구사항"  |
| `S3_BUCKET_NAME`                    | 배포할 S3 버킷 이름       | 예: `link-sphere-frontend`    |
| `CLOUDFRONT_DISTRIBUTION_ID`        | CloudFront 배포 ID        | 예: `E1234567890ABC`          |
| `VITE_FIREBASE_API_KEY`             | Firebase(FCM) 설정값      | 빌드 시점에 주입됨            |
| `VITE_FIREBASE_AUTH_DOMAIN`         | Firebase(FCM) 설정값      | 빌드 시점에 주입됨            |
| `VITE_FIREBASE_PROJECT_ID`          | Firebase(FCM) 설정값      | 빌드 시점에 주입됨            |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase(FCM) 설정값      | 빌드 시점에 주입됨            |
| `VITE_FIREBASE_APP_ID`              | Firebase(FCM) 설정값      | 빌드 시점에 주입됨            |
| `VITE_FIREBASE_VAPID_KEY`           | Firebase(FCM) 설정값      | 빌드 시점에 주입됨            |
| `HISTORY_APP_PRIVATE_KEY`           | 히스토리 앱 개인 키(.pem) | 아래 "히스토리 봇 GitHub App" |
| `GEMINI_API_KEY`                    | 히스토리 요약용 Gemini 키 | `history.yml`이 사용          |

**Variables**(Secret이 아닌 레포 Variable — Settings > Secrets and variables > Actions > Variables 탭):

| Variable 이름           | 설명                        | 비고                                                                                                                                                                        |
| :---------------------- | :-------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SITE_URL`              | 배포 반영 검증이 호출할 URL | 미설정 시 커스텀 도메인(`linksphere.click`)으로 하드코딩된 폴백 사용. Secret으로 두면 로그가 `***`로 마스킹돼 디버깅이 어려워 Variable로 둔다(이미 `README.md`에 공개된 값) |
| `HISTORY_APP_CLIENT_ID` | 히스토리 앱 Client ID       | 아래 "히스토리 봇 GitHub App". 비밀 값은 아니지만 값은 문서에 적지 않는다                                                                                                   |

### 빌드에 넣는 환경 변수

GitHub은 등록되지 않은 Secret을 오류로 보지 않고 빈 글자로 넘긴다
([GitHub 문서](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets) "Using secrets in a workflow").
그대로 두면 배포는 성공하고 푸시 알림만 조용히 꺼져, 2026-12-17부터 세 곳에서 막는다(`docs/plans/2026-12-17-build-env-check.md`).

| 빠뜨린 것                       | 걸리는 곳                                                                                      |
| ------------------------------- | ---------------------------------------------------------------------------------------------- |
| `src/vite-env.d.ts`의 선언      | `pnpm check`의 타입 검사. `ViteTypeOptions`의 `strictImportMetaEnv`가 선언 안 된 이름을 막는다 |
| `deploy.yml` Build 스텝의 `env` | `pnpm test`의 `src/test/scripts/build-env.test.ts`                                             |
| GitHub Secret의 값              | 배포의 Build 스텝. `scripts/check-build-env.js`가 빌드 전에 멈춘다                             |

**새 환경 변수를 더하는 순서**

1. `src/vite-env.d.ts`의 `ImportMetaEnv`에 이름을 적는다. 운영에 없어도 되는 값에만 `?`를 붙인다.
2. 필수 값이면 병합하기 전에 같은 이름의 Secret을 등록한다(`gh secret set <이름>`, 값은 뜨는 프롬프트에 넣는다).
3. `deploy.yml` Build 스텝의 `env`와 위 Secrets 표에 같은 이름을 더한다.

**"배포에 필요한 환경 변수가 비어 있다"로 배포가 멈췄으면** 오류에 적힌 이름의 Secret을 채우고
`gh workflow run "Frontend Deploy (S3 + CloudFront)" --ref main`으로 다시 배포한다. 채울 때까지 다른 변경도 배포되지 않는다.

이 검사는 값이 있는지만 본다. 틀린 값은 잡지 못하므로 키를 바꾼 뒤에는 운영에서 알림 등록을 직접 확인한다
(`docs/FCM-PUSH-NOTIFICATION.md`의 "VAPID 키 로테이션").

### 히스토리 봇 GitHub App

`history.yml`(Gemini History Updater)은 main에 `docs/HISTORY.md`를 직접 push하는 유일한 자동화다. main 규칙셋이
필수 체크(`check`·`e2e`·`pr-body`)를 요구하고 사람에게는 예외가 없어서(`docs/CI-CHECK-GATE.md` §6), 이 봇은 규칙셋 예외로
등록된 사용자 소유 GitHub App의 설치 토큰으로 push한다. 기본 `GITHUB_TOKEN`은 개인 계정 레포에서 규칙셋 예외로
등록할 수 없다(2026-10-13 실측: HTTP 422 `Actor GitHub Actions integration must be part of the ruleset source or owner organization`).

- **앱**: `link-sphere-history-bot`(사용자 계정 소유, "Only on this account"). App ID·Client ID는 앱 설정 페이지에서 확인한다
  - 권한: Repository permissions의 Contents 읽기·쓰기만 있다. Webhook은 끄고, 설치 범위는 `link-sphere_FE_NEW` 하나다.
  - 규칙셋 "Main Branch Protect"의 예외 목록에 이 앱 하나만 "항상 허용"으로 들어 있다.
- **토큰**: `actions/create-github-app-token`이 실행마다 짧은 수명의 설치 토큰을 받는다(`permission-contents: write`).
- **키 교체 순서**: 앱 설정에서 새 개인 키 생성 → `gh secret set HISTORY_APP_PRIVATE_KEY -R BAECHAN/link-sphere_FE_NEW < 새키.pem`
  → 다음 히스토리 실행이 성공하는지 확인 → 앱 설정에서 옛 키 삭제. 키 파일은 `~/Downloads`처럼 macOS가 보호하는
  폴더에 두면 터미널에서 `operation not permitted`가 나므로 홈 폴더로 옮겨서 등록한다.
- **실측(2026-10-13, 직접 측정)**: 이 앱을 예외로 둔 임시 규칙셋(필수 체크 미충족 브랜치)에 앱 토큰으로 push하자
  `Bypassed rule violations`로 통과했다. 상세는 공통 지침 저장소 `docs/RESEARCH.md` §7.5.
- **main 실동작(2026-10-14)**: 규칙셋 적용 뒤 첫 `src` 머지(#360)의 히스토리 run이 main에 push했다(`cef0f38`). 로그에
  `Bypassed rule violations for refs/heads/main: 2 of 2 required status checks are expected`가 찍혔다 — 필수 체크 없이
  예외 앱이라 통과했다는 뜻이다.
- **Gemini가 429·503이면 그 머지의 항목이 빠진다**: `scripts/generate-history.js`는 쿼터 소진·과부하면 요약을 건너뛰고
  run은 성공으로 끝난다. 생성 스텝 로그에 "Gemini 요약 실패, HISTORY.md 갱신을 건너뜁니다", Commit & Push 스텝에
  "No changes to commit"이 찍힌다. 항목이 필요하면 `gh run rerun <run id> -R BAECHAN/link-sphere_FE_NEW`로 다시 돌린다
  — 같은 push 이벤트의 커밋 범위(`BEFORE_SHA`·`CURRENT_SHA`)로 다시 요약하고, 건너뛴 run은 아무것도 쓰지 않았으므로
  항목이 겹치지 않는다. 2026-10-14 #360 머지 run은 503(`This model is currently experiencing high demand`)으로 두 번
  건너뛰고, 약 10분 뒤 세 번째 실행에서 성공했다.

## AWS IAM 권한 요구사항

배포(`deploy.yml`)는 IAM 사용자의 영구 키가 아니라, GitHub OIDC로 맡는 역할
`link-sphere-fe-deploy`로 한다(2026-10-13 전환). `deploy-storybook.yml`도 2026-10-30 GitHub Pages로 옮기기 전까지
이 역할을 썼다. GitHub 문서가 꼽는 이유는 _"클라우드 자격증명을 수명이
긴 GitHub 시크릿으로 복제할 필요가 없다"_ 는 것과 _"단일 job에서만 유효하고 자동으로 만료되는
토큰"_ 이다(번역, [GitHub Docs — OpenID Connect](https://docs.github.com/en/actions/concepts/security/openid-connect)).

- **신뢰 조건**: 제공자 `token.actions.githubusercontent.com`, `aud`=`sts.amazonaws.com`,
  `sub`=`repo:BAECHAN/link-sphere_FE_NEW:ref:refs/heads/main` — 이 레포의 main 브랜치에서 도는 job만
  맡을 수 있다(push·수동 실행 모두 해당). 다른 브랜치를 골라 수동 실행하면 역할을 못 맡아 실패한다.
- **권한**(인라인 정책 `deploy`):
  - **S3**: `s3:ListBucket`(버킷), `s3:PutObject`·`s3:DeleteObject`(버킷 안 객체) — 동기화용
  - **CloudFront**: `cloudfront:CreateInvalidation`(이 배포 하나) — 캐시 무효화용
  - **CloudFront Function**: `cloudfront:UpdateFunction`·`TestFunction`·`PublishFunction`(`link-sphere-spa-fallback`·
    `link-sphere-spa-status` 두 개만, 2026-11-16 `link-sphere-infra` #46) — 아래 "CloudFront Function"의 자동 배포용.
    배포 설정·Function 연결·WAF를 바꾸는 권한은 없다
- **권한**(인라인 정책 `cloudfront-drift-read`, 2026-10-15 추가 — 아래 "CloudFront 설정 스냅샷과 차이 검사"의
  매일 검사용, 모두 읽기):
  - `cloudfront:ListDistributions`(`*` — 목록 API라 리소스를 지정할 수 없다), `cloudfront:GetDistributionConfig`(이 배포)
  - `cloudfront:GetCachePolicy`·`GetOriginRequestPolicy`(`*` — 쓰는 정책이 AWS 관리형이라 계정 ARN으로 좁힐 수
    있는지 확인하지 못했다. 민감하지 않은 설정 읽기다)
  - `cloudfront:DescribeFunction`·`GetFunction`(이 계정의 Function), `wafv2:GetWebACL`(us-east-1의 CloudFront용 WAF)
  - `deploy` 정책과 이름을 나눠, 부록 A 스크립트를 다시 돌려 `deploy`를 덮어써도 이 정책은 남는다. 추가 스크립트는
    아래 "CloudFront 설정 스냅샷과 차이 검사"에 있다.
- **만든 방법**: 콘솔 CloudShell 스크립트로 OIDC 제공자와 역할을 만들었다(스크립트 원문:
  [`docs/plans/2026-10-13-github-oidc-aws.md`](./plans/2026-10-13-github-oidc-aws.md) 부록 A — 여러 번
  실행해도 안전했다. 지금은 역할이 `link-sphere-infra` 스택 안에 있어 권한을 그 저장소 PR로 바꾼다). 역할 ARN은 레포 Secret `AWS_ROLE_ARN`.
- **로컬 IAM 사용자로는 바꿀 수 없다**: 로컬 프로필(`link-sphere-user`)은 2026-11-06부터 조회 전용이다(아래 "AWS 설정 코드화(CDK)").
- **전제 — 도쿄 리전 STS 활성화**: IAM → Account settings → Security Token Service (STS) → Endpoints에서
  Asia Pacific (Tokyo)가 Active여야 한다. 전환 첫 배포(#345 병합 직후)가 _"이 리전에서 STS가 활성화돼 있지
  않다"_ (번역)로 실패해 콘솔에서 켰다. AWS 문서는 _"기본으로 켜진 리전은 임시 자격증명이 만들어지는 계정에서
  그 리전의 STS 창구를 활성화해야 한다"_ (번역,
  [Manage AWS STS in an AWS Region](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_temp_enable-regions.html))고
  쓴다. 로컬의 `aws sts get-caller-identity`는 임시 자격증명을 만들지 않아 이 설정과 무관하게 성공하므로 확인
  수단이 되지 못한다. BE 역할(`link-sphere-be-deploy`, BE `docs/DEPLOY.md` "AWS 초기 설정")도 같은 전제다.

## CloudFront 설정 스냅샷과 차이 검사

아래 절들(OAC·커스텀 도메인·Function 연결·WAF·응답 헤더 정책)은 콘솔·CLI로만 바꾸고 이 레포 파이프라인이
배포하지 않는다. 그래서 무엇이 언제 바뀌었는지 git에 남지 않는다(Function **코드**만 2026-11-16부터 `deploy.yml`이
배포한다 - 아래 "CloudFront Function"). 지금 설정을 가려서
[`infra/cloudfront/snapshot.json`](../infra/cloudfront/snapshot.json)에 커밋해 두고 `pnpm check:cloudfront`로
비교한다(2026-10-14 도입).

```bash
pnpm check:cloudfront            # 지금 설정과 커밋된 스냅샷 비교 - 다르면 경로별 차이를 출력하고 exit 1(AWS 오류는 exit 2)
pnpm check:cloudfront --write    # 스냅샷을 지금 설정으로 갱신(콘솔에서 바꾼 뒤 같은 PR로 커밋)
```

로컬 키 `link-sphere-user`에는 CloudFront·WAF 조회 권한이 없다. 로컬에서 돌릴 때는 읽기 전용인 CDK lookup 역할을 위임받는다(위임 명령은
BE [`docs/DEPLOY.md`](https://github.com/BAECHAN/link-sphere_BE_NEW/blob/main/docs/DEPLOY.md) 13-3).

- **담는 것**: 배포 설정 전체(오리진·비헤이비어·Function 연결·인증서·WAF 연결), 쓰는 캐시·오리진 요청 정책의
  설정, Function의 런타임·설명과 **배포된(LIVE) 코드가 `infra/cloudfront-functions/`의 파일과 같은지**, WAF
  기본 동작과 규칙.
- **가리는 것**: 버킷 이름, 계정 ID, 배포 ID, Lambda Function URL, 인증서·WAF·OAC 식별자, `CallerReference`를
  자리표시자(`<BUCKET>` 등)로 바꾼다. 그래서 이 값들이 바뀐 것은 잡지 못한다. 규칙은
  [`scripts/lib/cloudfront-snapshot.js`](../scripts/lib/cloudfront-snapshot.js).
- **매일 CI에서 돈다**(2026-10-15, 그 전엔 로컬 전용): [`cloudfront-drift-check.yml`](../.github/workflows/cloudfront-drift-check.yml)이
  매일 01:00 UTC(수동 실행도 가능)에 배포 역할로 같은 스크립트를 돌린다. 차이가 있으면 라벨 `cloudfront-drift`로
  이슈를 열고(이미 열려 있으면 생략), 없어지면 닫는다. 차이 내용은 그 실행의 Summary에 있다. 권한·네트워크 오류(exit 2)는
  이슈 대신 워크플로 실패로 알린다. 배포 역할은 main 브랜치 job만 맡을 수 있어(위 "AWS IAM 권한 요구사항") PR
  CI에는 넣지 않았다. 형태는 `openapi-drift-check.yml`(매일, 이슈 열고 닫기)과 BE `prod-alias-drift-check.yml`
  (배포와 같은 역할에 조회 권한)을 따랐다.
- **Function 코드 차이는 `--write`로 사라지지 않는다** — 레포 파일을 고친 PR이 병합되면 `deploy.yml`이 게시해
  맞춘다(아래 "CloudFront Function"). 병합부터 게시까지 몇 분 동안만 다르다. 그 밖에 차이가 보이면 배포 run이
  실패했거나 누군가 콘솔·CloudShell로 Function을 바꾼 것이다.

### 읽기 권한 추가 스크립트

배포 역할에 위 읽기 정책 `cloudfront-drift-read`를 넣는다. IAM 권한이 있는 계정으로 콘솔 CloudShell에 붙여넣는다
(로컬 IAM 사용자는 IAM을 바꿀 수 없다). 같은 이름의 정책을 덮어쓰므로 여러 번 실행해도 안전하다.

```bash
ROLE=link-sphere-fe-deploy
ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
DIST_ID=$(aws cloudfront list-distributions \
  --query "DistributionList.Items[?Aliases.Items && contains(Aliases.Items, 'linksphere.click')].Id | [0]" \
  --output text)
echo "account=$ACCOUNT distribution=$DIST_ID"   # 둘 다 None이 아닌지 확인

cat > /tmp/cloudfront-drift-read.json <<EOF
{
  "Version": "2012-10-17",
  "Statement": [
    { "Sid": "ListDistributions", "Effect": "Allow", "Action": "cloudfront:ListDistributions", "Resource": "*" },
    { "Sid": "ReadDistribution", "Effect": "Allow", "Action": "cloudfront:GetDistributionConfig",
      "Resource": "arn:aws:cloudfront::${ACCOUNT}:distribution/${DIST_ID}" },
    { "Sid": "ReadPolicies", "Effect": "Allow",
      "Action": ["cloudfront:GetCachePolicy", "cloudfront:GetOriginRequestPolicy"], "Resource": "*" },
    { "Sid": "ReadFunctions", "Effect": "Allow", "Action": ["cloudfront:DescribeFunction", "cloudfront:GetFunction"],
      "Resource": "arn:aws:cloudfront::${ACCOUNT}:function/*" },
    { "Sid": "ReadWebAcl", "Effect": "Allow", "Action": "wafv2:GetWebACL",
      "Resource": "arn:aws:wafv2:us-east-1:${ACCOUNT}:global/webacl/*" }
  ]
}
EOF

aws iam put-role-policy --role-name "$ROLE" --policy-name cloudfront-drift-read \
  --policy-document file:///tmp/cloudfront-drift-read.json
aws iam list-role-policies --role-name "$ROLE"   # deploy와 cloudfront-drift-read 둘 다 보이면 끝
```

추가한 뒤 Actions에서 "CloudFront Drift Check"를 수동 실행해 성공하는지 본다.

## AWS 설정 코드화(CDK) — 변경은 PR로 (2026-11-06)

AWS 설정 일부를 비공개 저장소 `BAECHAN/link-sphere-infra`의 CDK 스택 두 개, `link-sphere-baseline`(도쿄)과 관리자 사이트의 `link-sphere-admin-site`(us-east-1)로 관리한다. **스택 안 리소스는 그 저장소의 PR로 바꾼다.** 병합하면 GitHub Actions가 같은 계정 서울 리전의 시험 단계를 거쳐 운영에 적용한다. 근거는 [`DECISIONS.md`](./DECISIONS.md) 2026-11-06 항목, 비상 절차와 명령 전체는 그 저장소의 `README.md`, 다른 프로젝트에 같은 구조를 만드는 순서는 `docs/PLAYBOOK.md`다.

```mermaid
flowchart LR
  A["코드 수정, PR<br/>운영과의 차이 표시"] --> B["main 병합"]
  B --> C["시험 단계 배포(서울)"]
  C -->|"성공"| D{"운영 실제 = 스택인가"}
  D -->|"예"| E["운영 배포(도쿄·버지니아)"]
  D -->|"아니오: 콘솔 변경"| F["중단, 코드를 실제 값으로 고친 뒤 revert_drift"]
  C -->|"실패"| G["자동 롤백, 운영으로 안 감, 실패 이슈"]
  H["매일 검사"] -->|"다르면 이슈(라벨 iac-drift)"| F
```

| 구분 | 리소스                                                                                                                                                                                                                                                                                  |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 편입 | Lambda 설정·URL·호출 권한, EventBridge 룰, 알람, SNS 토픽·구독, 로그 그룹, IAM 역할 6개(Lambda 실행·FE 배포·BE 배포·infra 3개)와 정책 3개, 로컬 사용자, OIDC 제공자, 배포·백업 S3 버킷, 이미지 업로드 검사(격리 버킷·검사 함수·VPC), 관리자 사이트(CloudFront·WAF·인증서·DNS·버킷 포함) |
| 제외 | API Lambda 코드·별칭·버전, 사용자 사이트의 CloudFront·WAF·ACM·Route 53·FE 버킷, SES·RUM                                                                                                                                                                                                 |

- **콘솔·CloudShell로 바꿨다면**: 다음 인프라 배포가 드리프트 확인에서 멈추고, 매일 검사(01:30 UTC)가 이슈를 연다. 코드를 실제 값으로 고쳐 병합한 뒤 그 저장소에서 `gh workflow run deploy.yml --ref main -f revert_drift=true`를 실행하면 닫힌다. 코드와 다른 채 실행하면 실제 값이 코드 값으로 되돌아간다.
- **Lambda 메모리·타임아웃·환경변수도 PR로 바꾼다(2026-12-21부터)**: 비밀값을 Parameter Store로 옮기고 비밀이 아닌 환경변수를 코드에 적었다(목록은 그 저장소 `lib/config.ts`의 `apiEnvironment`, BE [`docs/SECRETS-AND-CONFIG.md`](https://github.com/BAECHAN/link-sphere_BE_NEW/blob/main/docs/SECRETS-AND-CONFIG.md) 6장). 그 전에는 CloudFormation이 함수를 갱신하면 코드에 없는 환경변수가 `$LATEST`에서 모두 지워져 코드로만 바꾸지 못했다(서울 시험 함수로 측정). 지금도 코드에 없는 환경변수는 함수가 갱신될 때 지워진다(2026-12-21, 서울 시험 함수에 넣어 둔 가짜 값이 지워지는 것을 확인). 가드 테스트가 값을 고정해 두었고, `prod`에는 다음 BE 배포로 적용된다. 운영에서 메모리·타임아웃을 PR로 바꿔 본 적은 아직 없다. 코드를 실제 값에 맞춘 뒤 `revert_drift`를 실행하면 함수를 건드리지 않는다(같은 함수로 1회 측정).
- **인프라 배포가 실패하면**: 그 저장소에 `배포 실패: <커밋>` 이슈가 열리고, 다음 배포가 성공하면 닫힌다.
- **일반 FE·BE 배포는 영향이 없다**: 코드·별칭·버전은 코드에 없어 배포로 차이가 생기지 않는다. 환경변수는 코드에 있지만 BE 배포가 바꾸지 않는다. 권한 경계를 단 뒤 FE·BE 배포로 확인했다.
- **쓸 수 있는 권한**: CloudFormation 실행 역할은 `AdministratorAccess` + 권한 경계다. 로컬 키는 조회와 CDK lookup 역할 위임만 된다. 쓰기와 Lambda 호출은 PR이나 CloudShell이다. 이 문서의 CloudFront·RUM·로그 명령도 CloudShell에서 실행한다.
- **못 잡는 것**: 코드 밖에 새로 만든 리소스, 코드에 적지 않은 속성, SnapStart(쓰기 전용 속성), SNS 구독(CloudFormation 드리프트 검사 미지원).
- **콘솔 변경을 기술적으로 막지는 못한다**: 규칙과 매일 검사로 찾을 뿐이다. CloudTrail 90일 설정 변경 92건 중 40건(WAF·RUM·CloudFront·Route 53)은 코드 범위 밖이라 계속 손으로 한다(고른 이벤트 종류만 집계).
- **CloudFront는 그대로**: 위 "CloudFront 설정 스냅샷과 차이 검사"가 계속 맡는다.

## CloudFront 5xx 세기와 접근 로그 (수동 관리)

504처럼 CloudFront가 직접 만드는 응답은 Lambda 로그에 남지 않는다. 이 계정은 Free 플랜이라 접근 로그를 켤 수 없어, 추가 비용이 없는
기본 지표로 센다(2026-11-05 사용자 결정, 이슈 [#534](https://github.com/BAECHAN/link-sphere_FE_NEW/issues/534)).

### 기본 지표로 세기

[AWS 문서](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/viewing-cloudfront-metrics.html)에 따르면 5xx 비율과
요청 수는 모든 배포에 추가 비용 없이 들어 있다. 둘을 곱해 5xx 건수를 구하고, Lambda가 돌려준 5xx(`Url5xxCount`)와 시간대별로 맞춘다.
로컬에서 돌릴 때는 CDK lookup 역할을 위임받는다(위 "CloudFront 설정 스냅샷과 차이 검사". `date -v`는 macOS 문법이다).

```bash
DIST_ID=$(aws cloudfront list-distributions \
  --query "DistributionList.Items[?Aliases.Items && contains(Aliases.Items, 'linksphere.click')].Id | [0]" \
  --output text)
FROM=$(date -u -v-60d +%Y-%m-%dT%H:%M:00Z)
TO=$(date -u +%Y-%m-%dT%H:%M:00Z)

# CloudFront 5xx 건수(5분 단위)
aws cloudwatch get-metric-data --region us-east-1 --start-time "$FROM" --end-time "$TO" --output json \
  --metric-data-queries '[
    {"Id":"rate","ReturnData":false,"MetricStat":{"Metric":{"Namespace":"AWS/CloudFront","MetricName":"5xxErrorRate","Dimensions":[{"Name":"DistributionId","Value":"'"$DIST_ID"'"},{"Name":"Region","Value":"Global"}]},"Period":300,"Stat":"Average"}},
    {"Id":"req","ReturnData":false,"MetricStat":{"Metric":{"Namespace":"AWS/CloudFront","MetricName":"Requests","Dimensions":[{"Name":"DistributionId","Value":"'"$DIST_ID"'"},{"Name":"Region","Value":"Global"}]},"Period":300,"Stat":"Sum"}},
    {"Id":"count5xx","Expression":"rate/100*req"}
  ]' \
  | jq -r '.MetricDataResults[0] | [.Timestamps, .Values] | transpose[] | select(.[1] > 0.5) | "\(.[0]) \(.[1] | round)"' | sort

# Lambda가 돌려준 5xx 건수(같은 5분 단위)
aws cloudwatch get-metric-data --region ap-northeast-1 --start-time "$FROM" --end-time "$TO" --output json \
  --metric-data-queries '[{"Id":"url5xx","MetricStat":{"Metric":{"Namespace":"AWS/Lambda","MetricName":"Url5xxCount","Dimensions":[{"Name":"FunctionName","Value":"link-sphere-api"}]},"Period":300,"Stat":"Sum"}}]' \
  | jq -r '.MetricDataResults[0] | [.Timestamps, .Values] | transpose[] | select(.[1] > 0) | "\(.[0]) \(.[1] | round)"' | sort
```

- **같은 시간대에 Lambda 5xx가 같은 수만큼 있으면** 서버가 답한 오류다.
- **Lambda 5xx가 없는 시간대의 수**는 CloudFront가 직접 만든 5xx의 상한이다. 502·503·504를 나누지 못하고 경로도 모른다.

**측정 결과(직접 측정, 2026-11-05, 위 명령).** 최근 60일 요청 187,396건 중 CloudFront 5xx는 25건이다.

| 구분                         | 건수 | 내용                                                                                                                                          |
| ---------------------------- | ---- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Lambda 5xx와 같은 수         | 17   | 서버가 답한 오류다. 10-05의 5+1건은 `.claude/CLAUDE.md`에 적힌 운영 DB 세션 설정 사고의 500 6건과 일치해 계산이 맞는지 대조하는 근거가 된다   |
| Lambda 5xx 없음              | 8    | 10-24 07:05~07:14 KST 7건은 공격성 트래픽 구간이다(요청 약 3,046건 중 WAF 차단 2,991건, Lambda 실행 2건). 09-30 00:10 KST 1건은 원인을 모른다 |
| CloudFront에 없는 Lambda 5xx | 5    | 합계 25건에 들지 않는다. 전부 09-14다. OAC 잠금(09-29) 전이라 CloudFront를 거치지 않은 직접 호출로 보인다(추정)                               |

앞서 잰 Lambda 실행 94,494건 중 60초(`OriginReadTimeout`)를 넘은 건도 0건이다(이슈 #534, 2026-03-07~11-04).

**판단.** 상한이 60일에 8건이고 그중 7건은 공격성 트래픽 구간이라 돈을 들여 더 재지 않는다. 504가 나면 이미 다시 보내거나 "확인하지
못했어요"로 안내해(`docs/FE-ARCHITECTURE.md` §28) 건수를 정확히 알아도 사용자가 겪는 동작은 달라지지 않는다. 5xx가 늘어 코드별로 나눠야
하면 추가 지표를 켠다. 지표 8개가 [CloudWatch 요금](https://aws.amazon.com/cloudwatch/pricing/)의 지표당 $0.30(시간 단위 계산)이라 월 약
$2.40이고, 켠 뒤부터 쌓인다. [플랜 문서](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/flat-rate-pricing-plan.html)는 이
지표를 별도 과금 항목으로 적지만, Free 플랜에서 실제로 켜지는지는 실행해 보지 않았다.

```bash
aws cloudfront create-monitoring-subscription --distribution-id "$DIST_ID" \
  --monitoring-subscription 'RealtimeMetricsSubscriptionConfig={RealtimeMetricsSubscriptionStatus=Enabled}'
```

### 접근 로그를 켜려면 (Pro 플랜 이상)

**Free 플랜에서는 켜지지 않는다.** 2026-11-05 CloudShell에서 아래 "켜기"를 실행하니 `put-delivery-source`가 `ValidationException`으로
거절했다 — _"Free 요금제 배포에는 표준 접근 로그 전달을 켤 수 없습니다. 유료 요금제로 올린 뒤 다시 시도하세요."_ (번역, AWS API 오류
메시지). [AWS 요금표](https://aws.amazon.com/cloudfront/pricing/)도 로깅을 Pro(월 $15)부터 적는다. 계획을 세울 때 요금표를 확인하지 않아
실행해서야 알았다. 요금제를 올리면 아래 절차를 그대로 실행한다. 로그 전달 추가 요금은 없고 S3 저장 비용만 든다는 설명은
[AWS 문서](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/standard-logging.html) 기준이다(근거는
[`docs/plans/2026-11-04-idempotent-create.md`](./plans/2026-11-04-idempotent-create.md) Context·Phase 0).

**상태(2026-11-05).** 버킷과 빈 목적지(`link-sphere-cf-access-s3`)만 있고 delivery는 없어 로그가 쌓이지 않는다. 아래 절차가 그대로 쓰므로 남겨 뒀다.
지금 켜져 있는지는 이 문단이 아니라 "확인"의 명령으로 판단한다.

| 항목    | 값                                                                                                                                                                                         |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 위치    | `s3://link-sphere-cf-access-logs/cloudfront/{yyyy}/{MM}/{dd}/` (ap-northeast-1, 퍼블릭 차단, 30일 뒤 자동 삭제)                                                                            |
| 필드    | `date` `time` `cs-method` `cs-uri-stem` `sc-status` `time-taken` `time-to-first-byte` `x-edge-result-type` `x-edge-detailed-result-type` `x-edge-request-id` `cache-behavior-path-pattern` |
| 뺀 필드 | `cs-uri-query`·`cs(Referer)` — 재설정·인증 링크의 토큰이 담긴다. `c-ip`·`cs(Cookie)`·`x-forwarded-for`·`cs(User-Agent)` — 개인 정보, 항목 최소화(사용자 결정)                              |

**켜기.** delivery를 만드는 권한은 로컬 IAM 사용자에게 없다(`logs:PutDeliverySource` 거부, 2026-11-04 확인). IAM 권한이 있는
계정으로 콘솔 CloudShell에 붙여넣는다. API는 버킷 리전과 상관없이 us-east-1로 부른다. 버킷 정책은 AWS가 함께 넣는다.

```bash
ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
DIST_ID=$(aws cloudfront list-distributions \
  --query "DistributionList.Items[?Aliases.Items && contains(Aliases.Items, 'linksphere.click')].Id | [0]" \
  --output text)
echo "account=$ACCOUNT distribution=$DIST_ID"   # 둘 다 None이 아닌지 확인

aws logs put-delivery-source --region us-east-1 --name link-sphere-cf-access \
  --resource-arn "arn:aws:cloudfront::$ACCOUNT:distribution/$DIST_ID" --log-type ACCESS_LOGS

aws logs put-delivery-destination --region us-east-1 --name link-sphere-cf-access-s3 --output-format w3c \
  --delivery-destination-configuration destinationResourceArn=arn:aws:s3:::link-sphere-cf-access-logs/cloudfront

aws logs create-delivery --region us-east-1 --delivery-source-name link-sphere-cf-access \
  --delivery-destination-arn "arn:aws:logs:us-east-1:$ACCOUNT:delivery-destination:link-sphere-cf-access-s3" \
  --record-fields date time cs-method cs-uri-stem sc-status time-taken time-to-first-byte \
    x-edge-result-type x-edge-detailed-result-type x-edge-request-id cache-behavior-path-pattern \
  --s3-delivery-configuration '{"suffixPath":"{yyyy}/{MM}/{dd}/"}'
```

**확인.** 설정이 적용되기까지 최대 12시간 걸린다(같은 AWS 문서). 켜졌는지는 로컬 계정으로도 볼 수 있다.

```bash
aws logs describe-deliveries --region us-east-1 --query "deliveries[].{source:deliverySourceName,fields:recordFields}"
```

**504 세기.** 파일 첫머리의 `#Fields` 줄로 열 순서를 확인한 뒤 `sc-status` 열로 거른다. 아래는 위 순서대로 5번째 열인 경우다.

```bash
aws s3 sync s3://link-sphere-cf-access-logs/cloudfront/2026/11/18/ ./cf-logs/
gzcat ./cf-logs/*.gz | awk -F'\t' '$5 == 504 { print $1, $2, $3, $4, $6 }'
```

**끄기.** `describe-deliveries`로 id를 찾아 `aws logs delete-delivery --region us-east-1 --id <id>`, 이어서
`delete-delivery-destination`·`delete-delivery-source`를 부른다. standard logging v2는 배포 설정의 `Logging` 항목(레거시)을 바꾸지
않는 것으로 안다(문서 근거, 켠 뒤 `pnpm check:cloudfront`로 확인).

## CloudFront Origin Access Control (OAC)

S3 오리진과 `/api/*` Lambda 오리진 둘 다 CloudFront Origin Access Control(OAC,
`SigningBehavior: Always`)이 연결돼 있다 — 오리진에 CloudFront를 거치지 않고 직접
요청해도 거부된다. Lambda Function URL(alias `prod`)의 `AuthType`도 `AWS_IAM`이다.
전환 배경·절차는 [`docs/plans/2026-09-29-oac-lockdown.md`](./plans/2026-09-29-oac-lockdown.md)
참고. 이 인프라 전환(OAC 생성·연결, Function URL `AuthType` 변경) 자체는 이 레포
코드로 존재하지 않는다 — 아래 "커스텀 도메인"·"CloudFront Function"·"CloudFront WAF"
절과 같은 성격.

사용자 사이트의 OAC는 위 두 개(S3용·Lambda용)뿐이다. 관리자 사이트는 자기 OAC를 따로 쓴다(`link-sphere-infra`의 `lib/admin-site-stack.ts`). 2026-10-14 어느 배포에도 연결되지 않은 3개(콘솔이 앱 버킷용으로
한 번 더 만든 중복 1개, `link-sphere-fe-test-bucket`용 2개)를 지웠다 — 그때 계정의 배포가 하나뿐이고 그 배포가
참조하지 않는 것을 삭제 직전에 다시 확인했다. S3 버킷 정책은 OAC ID가 아니라 배포 ARN을 조건으로 쓰므로
버킷 접근에는 영향이 없었다(삭제 뒤 사이트·자산·API 200).

OAC가 오리진 요청의 `Authorization` 헤더를 CloudFront 자신의 SigV4 서명으로 덮어쓰므로,
FE는 실제 로그인 토큰을 `Authorization` 대신 `X-Access-Token`이라는 커스텀 헤더로
따로 보낸다(`src/shared/api/client.ts`의 `getAuthHeaders()` 주석 인용):

> "CloudFront OAC(SigningBehavior: Always)가 오리진 요청의 Authorization 헤더를
> 자신의 SigV4 서명으로 덮어쓰므로, 실제 토큰은 별도 헤더로 보낸다... Bearer 접두어는
> 붙이지 않는다 - 커스텀 헤더라 HTTP Authorization 스킴을 흉내 낼 이유가 없다."

GET이 아닌 요청에는 바디가 없어도(`FormData`만 빼고) `x-amz-content-sha256` 헤더도 함께 실어
보낸다 — CloudFront가 바디를 오리진으로 스트리밍만 하고 해시는 대신 계산해주지
않아, Lambda가 unsigned payload를 거절하기 때문이다(`hashRequestBody()` 주석 인용):

> "CloudFront OAC가 오리진(Lambda Function URL)으로 바디를 스트리밍만 하고 해시를
> 대신 계산해주지 않으므로, 문자열 바디가 있는 요청은 클라이언트가 SHA256을 직접
> 계산해 x-amz-content-sha256 헤더로 실어 보내야 한다(Lambda는 unsigned payload를
> 지원하지 않음 - AWS 공식 문서)."

`FormData`(멀티파트) 요청은 이 해시 계산에서 제외된다 — 지금은 `apiClient`로
FormData를 보내는 프로덕션 경로가 없다(이미지는 S3 격리 버킷으로 직접
올림, `upload.api.ts` 참고). 전환 직후 한동안은 하위 호환이었다 — BE가
`X-Access-Token`과 기존 `Authorization: Bearer` 둘 다 읽는다(`CHANGELOG.md`
`[0.18.0]` "CloudFront Origin Access Control(OAC) 전환" 항목 참고).

## 커스텀 도메인 (수동 관리) — 적용 완료 (2026-09-29)

`linksphere.click`(등록기관: AWS Route 53, 연 $3)을 프로덕션 도메인으로 연결했다.
아래 리소스 전부 콘솔 또는 CLI로만 관리되고 이 레포 코드로는 존재하지 않는다 —
아래 "CloudFront Function"·"CloudFront WAF" 절과 같은 성격.

값: 도메인 `linksphere.click`(+ `www.linksphere.click`) · Route 53 호스팅 존
`Z07390133JHYYE0U2LMYS` · ACM 인증서(us-east-1) `arn:aws:acm:us-east-1:185353921021:certificate/4004174d-e6b9-48c9-bb4b-36def4c80269` ·
CloudFront distribution `E1ZZPXFS3GSVZ6`.

- **ACM 인증서는 반드시 `us-east-1`에서 발급한다** — CloudFront에 붙이는 인증서는
  리전이 이거 하나로 고정돼 있다(배포 자체는 `ap-northeast-2`의 S3를 오리진으로
  쓰지만 무관). DNS 검증 방식으로 발급하고, 검증용 CNAME 2개(도메인 본체 +
  `www`)를 호스팅 존에 추가한 뒤 발급 완료까지 기다린다(보통 1분 내).
- **CloudFront 배포 설정의 `Aliases`에 두 도메인을 추가하고 `ViewerCertificate`를
  이 ACM 인증서로 교체한다**(`CertificateSource: acm`, `SSLSupportMethod:
sni-only`, `MinimumProtocolVersion: TLSv1.2_2021`) — `update-distribution`은
  기존 CloudFront 기본 인증서(`*.cloudfront.net`)를 대체하는 것이라 원래
  CloudFront 도메인(`dbw3brui6htwk.cloudfront.net`)도 계속 살아있다(둘 다 같은
  배포를 가리키므로 갑자기 끊기지 않는다).
- **Route 53 호스팅 존에 A(ALIAS) 레코드를 추가해 실제로 도메인이 CloudFront를
  가리키게 한다.** ALIAS 타겟의 `HostedZoneId`는 CloudFront 전용 고정값
  `Z2FDTNDATAQYW2`(계정과 무관하게 항상 이 값)를 쓴다.
- **CloudWatch RUM(App Monitor `link-sphere-post`)의 허용 도메인 목록도 같이
  갱신해야 한다** — 등록 안 된 도메인에서는 RUM이 조용히 데이터를 안 보낸다
  (도메인 불일치, `docs/RUM.md` 참고). `Domain`(단일) 대신 `DomainList`(복수)로
  바꿔서 옛 CloudFront 도메인과 새 커스텀 도메인을 모두 등록해뒀다 — 둘 다 계속
  쓰일 수 있어서다.
- **새 도메인을 CORS 허용 목록에 추가하는 걸 빠뜨리면 로그인이 막힌다.** 실제로
  이 도메인 연결 직후 겪은 장애다 - BE `docs/DEPLOY.md`의 `APP_CORS_ALLOWED_ORIGINS`
  절 참고. 앞으로 도메인을 또 추가할 때 반드시 같이 갱신한다.
- **등록자 이메일 확인을 끝내지 않으면 도메인이 정지된다.** Route 53 문서는 확인 링크를 정해진 기간(작업과 도메인
  종류에 따라 3~15일) 안에 누르지 않으면 _"도메인을 정지해 인터넷에서 접속할 수 없게 한다"_ 고 쓴다(번역,
  [Route 53 문서](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/domain-click-email-link.html)). 실제로
  등록(2026-09-28) 15일 뒤인 2026-10-13 22:18Z에 `clientHold`가 걸려 10-14 02:31Z까지 약 4시간 FE·BE(`/api`)가 모두
  끊겼다. 정지 중에도 Route 53 호스팅 존은 정상이고(`dig @ns-130.awsdns-16.com linksphere.click`은 응답), `.click`
  레지스트리 존에서 도메인이 빠질 뿐이다.
  - 증상: `curl: (6) Could not resolve host`, 공용 DNS(`dig @8.8.8.8`)가 `NXDOMAIN`, FE 배포의 "배포 반영 검증"
    스텝이 실패해 배포 실패 이슈가 자동으로 열린다.
  - 확인: `whois linksphere.click | grep -i "Domain Status"`(정지면 `clientHold`),
    `aws route53domains get-contact-reachability-status --domain-name linksphere.click --region us-east-1`(미확인이면 `PENDING`).
  - 해결: 등록자 메일함(스팸함 포함)에서 `noreply@registrar.amazon` 메일의 링크를 누른다. 기간이 지나 링크가
    만료됐으면 Route 53 콘솔 → Registered domains → 도메인 → **Send email again**으로 다시 받는다. 2026-10-14에는
    확인(`DONE`) 뒤 10분 안에 whois가 `ok`가 됐고, 그 1분 뒤 공용 DNS가 복구됐다(직접 관측). 복구 뒤
    `gh workflow run "Frontend Deploy (S3 + CloudFront)" --ref main`으로 배포를 다시 돌리면 실패 이슈가 자동으로 닫힌다.
  - 도메인을 새로 등록하면 같은 기간 제한이 다시 걸린다. 등록자 이름·이메일을 바꿀 때도 승인 메일이 오는데, 이때는
    누르지 않으면 정지가 아니라 변경이 취소된다(같은 Route 53 문서).

```bash
# 1. ACM 인증서 발급 (us-east-1 고정)
aws acm request-certificate --domain-name linksphere.click \
  --subject-alternative-names www.linksphere.click \
  --validation-method DNS --region us-east-1

# 2. 검증용 CNAME을 describe-certificate 결과에서 뽑아 호스팅 존에 추가
#    (change-resource-record-sets, Action: UPSERT) → 발급 완료까지 대기
#    (describe-certificate --query 'Certificate.Status' 가 ISSUED 될 때까지)

# 3. 배포 설정에 Aliases + ViewerCertificate(ACM) 반영
#    (get-distribution-config → Aliases·ViewerCertificate 수정 → update-distribution,
#    ETag → IfMatch로 옮기는 절차는 아래 "CloudFront Function" 절과 동일한 패턴)

# 4. Route 53에 도메인 → CloudFront ALIAS 레코드 추가
aws route53 change-resource-record-sets --hosted-zone-id Z07390133JHYYE0U2LMYS \
  --change-batch '{"Changes":[{"Action":"UPSERT","ResourceRecordSet":{
    "Name":"linksphere.click","Type":"A",
    "AliasTarget":{"HostedZoneId":"Z2FDTNDATAQYW2","DNSName":"dbw3brui6htwk.cloudfront.net","EvaluateTargetHealth":false}
  }}]}'
# www.linksphere.click도 동일하게 추가

# 5. RUM 도메인 목록 갱신
aws rum update-app-monitor --name link-sphere-post \
  --domain-list dbw3brui6htwk.cloudfront.net linksphere.click www.linksphere.click
```

**되돌리려면**: 배포 설정의 `Aliases`를 빈 배열로, `ViewerCertificate`를
`{"CloudFrontDefaultCertificate": true}`로 되돌리고 `update-distribution` —
Route 53 레코드나 ACM 인증서는 그대로 둬도 무해하다(그냥 안 쓰일 뿐).

**바꾼 뒤**: `pnpm check:cloudfront --write`로 스냅샷을 갱신해 같은 PR로 커밋한다(위 "CloudFront 설정 스냅샷과 차이 검사").

## CloudFront Function

기본(S3) 비헤이비어에 CloudFront Function 두 개가 붙는다. 소스는 이 저장소의
[`infra/cloudfront-functions/`](../infra/cloudfront-functions/)에 있다.

| Function                   | 이벤트          | 하는 일                                                                                                                                                                                                                                                                                                                                                                                                                                     | 소스                                                               |
| -------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `link-sphere-spa-fallback` | viewer-request  | 앱 라우트 → `/index.html`, 앱 라우트가 아닌 확장자 없는 경로 → `/404.html`, 정적 파일은 통과. 단 `/assets/`의 `.js`·`.css`는 br을 받는 요청이면 주소 끝에 `.br`을 붙임(아래 "사전 brotli 압축"). 링크 미리보기 봇이 글 상세(`/post/<UUID>`)를 GET하면 오리진을 BE로 바꾸고 `/api/og/post/<UUID>`로(아래 "메신저 미리보기 봇")                                                                                                               | [`spa-fallback.js`](../infra/cloudfront-functions/spa-fallback.js) |
| `link-sphere-spa-status`   | viewer-response | `/404.html` 응답의 상태를 404로 바꿈(본문은 그대로라 화면은 앱의 404 페이지). `/index.html`·`/404.html` 응답에 `Cross-Origin-Embedder-Policy: credentialless`를 붙여 외부 썸네일 요청에서 쿠키를 뺌(`docs/PERFORMANCE.md` "Best Practices 77점 사례"). 같은 응답에 보안 헤더 네 개를, 모든 응답에 `X-Content-Type-Options: nosniff`를 붙임(아래 "CloudFront 응답 헤더 정책"). `/assets/`의 `.br` 사본 응답에 `Vary: Accept-Encoding`을 붙임 | [`spa-status.js`](../infra/cloudfront-functions/spa-status.js)     |

`/404.html`은 `deploy.yml`이 매 배포마다 `dist/index.html`을 복사해 올리는 사본이다. `index.html`과 같은
`no-cache` 캐시 정책을 쓰고, 배포 검증 단계 4번이 entry 청크가 같은지 확인한다. 경로별 최종 응답은 아래
"URL별 에러 응답" 절 참고.

- **코드는 `deploy.yml`이 배포한다**(2026-11-16, 그 전에는 사람이 CloudShell에서 했다). `infra/cloudfront-functions/`의
  파일을 고친 PR이 병합되면 아래 순서로 돈다. 배포된(LIVE) 코드가 레포 파일과 같으면 비교만 하고 지나간다.
  스크립트는 [`scripts/deploy-cloudfront-functions.js`](../scripts/deploy-cloudfront-functions.js)다.

  ```mermaid
  flowchart TD
      M["Function 파일을 고친 PR 병합"] --> C{"LIVE 코드 = 레포 파일?"}
      C -- "같음" --> U["S3 업로드 → 무효화"]
      C -- "다름" --> P["Function 준비<br/>개발 단계에 update-function<br/>→ test-function으로 케이스 전부"]
      P -- "하나라도 어긋남" --> X["run 실패, 실패 이슈<br/>사이트와 LIVE는 그대로"]
      P -- "통과" --> U
      U --> G["Function 게시<br/>publish-function → LIVE = 레포 확인"]
      G --> V["배포 반영 검증"]
  ```

- **시험 케이스는 [`infra/cloudfront-functions/test-cases.json`](../infra/cloudfront-functions/test-cases.json)에 있다.**
  배포는 이 케이스를 실제 런타임(`spa-fallback`은 `cloudfront-js-2.0`, `spa-status`는 `cloudfront-js-1.0`)에서 `test-function`으로 돌리고,
  [`cloudfront-functions.test.ts`](../src/app/routes/cloudfront-functions.test.ts)가 같은 파일을 Node에서도 돌린다.
  Function의 동작을 바꾸면 케이스도 함께 고친다. 배열 순서가 게시 순서다(`spa-status` → `spa-fallback`).
- **Function이 전제하는 것을 없애는 변경은 PR을 둘로 나눈다.** 게시는 S3 업로드 뒤에 돈다. Function이 S3의 파일
  (`.br` 사본, `/404.html`)을 전제로 하기 때문이다. 그래서 그 파일을 더는 올리지 않는 변경과 Function 변경을 한 PR에
  넣으면, 업로드부터 게시까지 새 사이트가 옛 Function으로 서비스된다. 먼저 Function만 바꾼 PR을 병합해 배포가 끝난
  것을 확인하고, 그다음 업로드를 바꾼다(아래 "사전 brotli 압축"의 되돌리는 순서).
- **Function 파일만 고쳐도 사이트 배포가 한 번 돈다.** `deploy.yml`의 트리거 경로에 `infra/cloudfront-functions/**`가
  있다. 앱 코드는 같아도 번들에 커밋 sha가 들어가([`BUILD-VERSION.md`](./BUILD-VERSION.md)) 새 빌드가 되므로, 열려
  있던 탭은 다른 배포와 똑같이 새 버전으로 인식한다.
- **설명(Comment)·런타임·배포 연결은 배포하지 않는다.** 스크립트는 LIVE의 설명과 런타임을 그대로 다시 넣는다.
  바꾸려면 CloudShell에서 바꾸고 `pnpm check:cloudfront --write`로 스냅샷을 갱신한다.
- **라우트를 추가하면 `spa-fallback.js`의 `APP_ROUTES`도 고친다.** Function은 앱 코드를 import할 수
  없어 `src/app/routes/AppRoutes.tsx`의 경로를 손으로 옮겨 뒀다. 빠뜨리면
  [`src/app/routes/cloudfront-functions.test.ts`](../src/app/routes/cloudfront-functions.test.ts)가 실패한다.
- **반드시 기본(S3) 비헤이비어에만 연결한다.** `/api/*` 비헤이비어에 연결하면 BE(Lambda)의 정상 403/404 응답까지
  가려버린다 — 실제로 2026-07-28에 이 문제(구 방식인 배포 레벨 `CustomErrorResponses`가 원인)를 발견하고 이
  Function으로 교체했다. `infra/` 디렉토리 자체의 역할과 자세한 배경은
  [`docs/SYSTEM-ARCHITECTURE.md`](./SYSTEM-ARCHITECTURE.md)의 "infra/ — AWS 인프라 직접 배포 코드" 절 참고.
- **`/storybook`은 2026-10-30부터 다른 경로와 같이 `/404.html`이 된다.** 그 전에는 S3 `storybook/` 접두사에 올린
  Storybook을 내보내려고 이 경로를 SPA 폴백보다 먼저 통과시켰다. Storybook을 GitHub Pages로 옮기면서(위 "Storybook
  공개 배포") 분기를 지웠다.

**되돌리려면**: 되돌리는 PR을 병합한다. 배포가 이전 코드를 같은 순서로 시험하고 게시한다. `spa-fallback.js`를
`/404.html` 도입 전으로 되돌리면 확장자 없는 경로가 전부 다시 `/index.html`(200)로 간다. `spa-status`는 연결을 빼지
않아도 무해하다(`/404.html` 요청이 없어진다).

**권한**: 배포 역할 `link-sphere-fe-deploy`가 두 Function의 업데이트·시험·게시만 할 수 있다(위 "AWS IAM 권한
요구사항"). 권한은 `link-sphere-infra` 저장소의 PR로 바꾼다. 로컬 키 `link-sphere-user`에는 CloudFront 권한이 없어
`describe-function`부터 `AccessDenied`가 난다(2026-11-16 확인).

**급할 때(배포 파이프라인이 고장 났을 때)만 손으로 한다.** 관리자 계정의 콘솔 CloudShell에서 실행하고, Function
파일은 CloudShell의 Actions → Upload file로 올린다. 끝나면 레포 파일을 같은 내용으로 맞춘다 - 다르면 다음 배포가
레포 코드로 다시 게시한다.

```bash
export AWS_PAGER=""
# 1. 개발 단계에 올린다(ETag 필요). spa-status는 이름·파일만 바꿔 같은 절차.
#    Comment는 infra/cloudfront/snapshot.json에서 그 함수의 functions[].Comment(LIVE 값)를 그대로 넣는다.
#    매일 차이 검사가 LIVE의 Comment도 비교한다
aws cloudfront describe-function --name link-sphere-spa-fallback --stage DEVELOPMENT
aws cloudfront update-function --name link-sphere-spa-fallback \
  --if-match <위 ETag> \
  --function-config '{"Comment":"<snapshot.json의 이 함수 Comment>","Runtime":"<snapshot.json의 이 함수 Runtime>"}' \
  --function-code fileb://spa-fallback.js

# 2. 시험 (test-cases.json의 케이스를 이벤트 JSON으로 만들어 넣는다)
aws cloudfront test-function --name link-sphere-spa-fallback \
  --if-match <update 응답의 ETag> --stage DEVELOPMENT \
  --event-object fileb://<테스트 이벤트 JSON>

# 3. LIVE로 게시 (비헤이비어에 이미 연결돼 있어 이것으로 반영된다)
aws cloudfront publish-function --name link-sphere-spa-fallback --if-match <최신 ETag>
```

`link-sphere-spa-status`를 처음 만들 때(2026-10-05)는 `create-function` → `publish-function` 뒤, 배포 설정의
`DefaultCacheBehavior.FunctionAssociations`에 `{"EventType":"viewer-response","FunctionARN":<LIVE ARN>}`을 추가해
`update-distribution`했다(ETag → IfMatch 절차는 위 "커스텀 도메인" 절과 같다). **`spa-fallback`이 `/404.html`로
보내기 시작하기 전에 S3에 `/404.html`이 있어야 한다** — 없으면 없는 경로가 S3 403 XML이 된다. Function을 새로
만들고 연결하는 일은 지금도 CloudShell에서 한다(배포 역할에 권한이 없다).

### 메신저 미리보기 봇

카카오톡·Slack 같은 링크 미리보기 봇이 글 주소(`/post/<UUID>`)를 GET하면 `spa-fallback`이 오리진을 BE(`link-sphere-be`)로 바꾸고
주소를 `/api/og/post/<UUID>`로 바꾼다. BE가 그 글의 제목·설명·썸네일을 담은 OG 태그 HTML을 준다(볼 수 없는 글이면 사이트 이름·소개만,
BE `PostOGController`). 사람과 검색 봇은 지금처럼 `/index.html`을 받는다(2026-11-20 도입, 계획:
[`docs/plans/2026-11-19-post-link-in-app-and-og.md`](./plans/2026-11-19-post-link-in-app-and-og.md)).

- **런타임이 2.0이어야 한다.** 오리진 변경(`cf.selectRequestOriginById`)은 `cloudfront-js-2.0`의 viewer-request에서만 되고 코드 첫 줄에
  `import cf from 'cloudfront';`가 있어야 한다([AWS 문서](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/helper-functions-origin-modification.html)).
  런타임은 배포 대상이 아니라 2026-11-20 CloudShell에서 바꿨다. 1.0으로 되돌리려면 먼저 이 분기와 `import` 줄을 뺀 PR을 병합하고 배포가 끝난 뒤
  CloudShell에서 런타임을 바꾼다(거꾸로 하면 지금 코드가 1.0에서 돌지 않는다).
- **봇 목록은 `spa-fallback.js`의 `PREVIEW_BOT`이 정본이다.** 토큰마다 근거 문서를 주석에 적었다. 목록에 없는 서비스는 사이트 기본
  미리보기가 나온다. 새 서비스를 더하면 `cloudfront-functions.test.ts`의 `PREVIEW_BOT_USER_AGENTS`에도 그 UA를 넣는다.
- **GET만 보낸다.** BE는 `GET /og/post/*`만 로그인 없이 연다(HEAD는 401). 끝 `/`는 BE 주소에 붙이지 않는다.
- **캐시는 바뀐 주소 기준이다.** 기본 비헤이비어의 `Managed-CachingOptimized`가 BE의 `Cache-Control: max-age=300, public`을 따라
  `/api/og/post/<UUID>`를 5분 캐시한다. 사람이 받는 `/index.html` 캐시와 섞이지 않는다. 글을 고치거나 비공개로 바꾸면 미리보기에는 최대
  5분 늦게 반영된다(봇 자체 캐시는 별도).
- **배포 시험은 오리진 선택을 보지 않는다.** AWS 문서는 _"Test API(…)는 오리진 변경이 일어났는지는 시험하지 않는다. 다만 코드가 오류
  없이 도는지는 확인한다"_ (번역, 위 AWS 문서, 조사 에이전트가 읽은 것을 재인용)고 쓴다. 바뀐 주소는 `test-cases.json`이, 오리진 선택은 `cloudfront-functions.test.ts`의
  `cf` 대역이 확인한다. 배포 뒤에는 봇 UA로 글 주소를 요청해 OG HTML이 오는지 본다.

### 사전 brotli 압축

`/assets/`의 `.js`·`.css`는 원본과 brotli 품질 11로 미리 누른 사본(`<파일>.br`)이 함께 S3에 있다. `spa-fallback`이 br을
받는 요청의 주소 끝에 `.br`을 붙이고, 그 밖의 요청은 원본을 CloudFront가 실시간 압축한다(2026-11-16 도입, 측정과 비교한 안은
[`PERFORMANCE.md`](./PERFORMANCE.md) "사전 brotli 압축").

- **Function은 파일이 있는지 모른다.** 주소만 바꾸므로 `.br` 짝 없이 올라간 `.js`·`.css`는 br 브라우저에서 S3 403이 된다.
  `deploy.yml`의 "사전 압축" 스텝이 짝을 확인하고, 배포 반영 검증 ⑤~⑦이 운영 응답을 확인한다.
- **br 판정은 "받는가"만 본다.** `Accept-Encoding`에 `br`이 있고 `q=0`이 아니면 `.br`로 보낸다. br과 gzip의 q값 크기는
  비교하지 않는다(`gzip;q=1, br;q=0.1`도 br 사본을 받는다). 브라우저는 q값 없이 목록만 보내고, br 사본이 항상 더 작다.
- **대상 범위는 세 곳이 같아야 한다.** `scripts/lib/precompress-assets.js`의 `isPrecompressTarget`, `spa-fallback.js`의
  `PRECOMPRESSED_ASSET`, `spa-status.js`의 `PRECOMPRESSED_COPY`. 범위를 바꾸면 셋을 함께 고친다(넓히는 변경은 한 PR,
  좁히는 변경은 Function을 먼저 바꾼 PR과 업로드를 바꾼 PR로 나눈다).
- **켜는 순서**: `.br`을 올린 뒤에 Function을 게시한다. `deploy.yml`의 단계 순서가 이렇게 돼 있다.
- **되돌리는 순서**: Function에서 `.br` 분기를 뺀 PR을 먼저 병합해 배포가 끝난 것을 확인한 뒤, `.br` 업로드를 빼는
  PR을 병합한다(위 "Function이 전제하는 것을 없애는 변경은 PR을 둘로 나눈다"). `.br`을 올리지 않는 커밋(이 변경
  이전 커밋으로의 revert 포함)을 Function이 켜진 채 배포하면 그 빌드의 JS·CSS가 br 브라우저에서 전부 403이 된다. S3에 남은
  `.br` 사본은 그대로 둬도 된다(아무도 요청하지 않고 7일 뒤 정리된다).
- **이 변경 이전에 올라간 옛 청크에는 짝이 없다.** 그 청크를 아직 받지 않은 채 열려 있던 탭은 다음 이동 때 403을 받고 1회
  새로고침된다(7일 지난 탭이 겪는 것과 같은 동작, 2026-11-16 사용자 결정으로 기다리지 않고 전환).
- **잘못된 응답은 되돌려도 남는다.** 해시 자산은 1년 `immutable`이라, `Content-Encoding` 없이 눌린 본문이 한 번 나가면 그
  브라우저에서는 파일 이름이 바뀌는 다음 배포까지 풀리지 않는다. Function이나 업로드 방식을 바꿀 때는 실제 자산과 겹치지 않는
  경로(`assets/_precompress-test/`)에서 먼저 확인한다.

## URL별 에러 응답

어떤 경로가 어떤 상태·화면을 받는지의 정본이다(2026-10-05 정리, 계획:
[`docs/plans/2026-10-05-url-error-responses.md`](./plans/2026-10-05-url-error-responses.md)).

```mermaid
flowchart TD
    R["요청"] --> W{"WAF<br/>(배포 전체)"}
    W -- "룰에 걸림<br/>예: /.env" --> WB["403 + CloudFront 기본 HTML"]
    W -- 통과 --> B{"/api/* 인가"}
    B -- 예 --> L["Lambda(BE) JSON 그대로"]
    B -- 아니오 --> F{"spa-fallback.js<br/>(viewer-request)"}
    F -- "미리보기 봇의 GET /post/UUID" --> OG["BE /api/og/post/UUID<br/>OG 태그 HTML → 200"]
    F -- "앱 라우트" --> I["/index.html → 200"]
    F -- "확장자 없음 + 앱 라우트 아님" --> N["/404.html → spa-status.js가 404로<br/>화면: 앱 NotFoundPage"]
    F -- "확장자 있음" --> P{"/assets/의 .js·.css이고<br/>br을 받는 요청인가"}
    P -- "예: 주소 끝에 .br" --> S{"S3에 파일이 있나"}
    P -- "아니오: 주소 그대로" --> S
    S -- 있음 --> OK["200"]
    S -- 없음 --> X["403 AccessDenied XML"]
```

| 경로 종류               | 예                                   | 화면                              | 상태                  |
| ----------------------- | ------------------------------------ | --------------------------------- | --------------------- |
| WAF 탐지 경로           | `/.env`                              | CloudFront 기본 차단 HTML         | 403                   |
| 앱 라우트               | `/`, `/post/abc`, `/auth/login`      | 정상 페이지                       | 200                   |
| 앱 라우트가 아닌 경로   | `/oops`, `/.git/config`, `/wp-admin` | 앱 404 페이지(`noindex` 포함)     | 404                   |
| 앱 라우트 + 데이터 없음 | `/post/<삭제된 id>`                  | 그 자리 안내 화면(`noindex` 포함) | 200(엣지는 DB를 모름) |
| 미리보기 봇의 글 상세   | `/post/<UUID>` (봇 UA, GET)          | BE의 OG 태그 HTML(화면 없음)      | 200                   |
| 확장자 있는 없는 파일   | `/robots.txt`, `/.env.local`         | S3 XML                            | 403                   |
| API                     | `/api/...`                           | BE JSON                           | BE가 정함             |

**진단 요령**: 403인데 본문이 `Request blocked.` HTML이면 WAF, `AccessDenied` XML이면 S3(파일 없음 — 버킷 정책이
`s3:GetObject`만 허용해 404 대신 403이 나온다,
[S3 GetObject 문서](https://docs.aws.amazon.com/AmazonS3/latest/API/API_GetObject.html)), 404인데 앱 화면이면
`APP_ROUTES`에 없는 경로다. 없는 정적 파일을 404로 바꾸려면 버킷 정책에 `s3:ListBucket`이 필요한데, 그러면
Function이 빠졌을 때 버킷 루트에서 객체 목록이 노출될 수 있어 하지 않았다(계획의 B안).

## CloudFront WAF (수동 관리)

CloudFront 배포에 `CreatedByCloudFront-bcd729fb`라는 WAF Web ACL(CLOUDFRONT 스코프,
us-east-1)이 붙어 있다. 이름에서 보이듯 CloudFront 콘솔에서 보안 보호를 켤 때 자동
생성된 것이고, 이 설정을 배포하는 코드는 없다.

- **이 Web ACL은 어떤 파이프라인도 배포하지 않는다** — 콘솔 또는 AWS CLI로만 바꿀 수 있고,
  바뀐 사실은 스냅샷(`infra/cloudfront/snapshot.json`의 `webAcl`)을 갱신해야 git에 남는다. 바꿀 때마다 이 절을 갱신한다.
- **규칙을 바꾸면 관리자 사이트의 규칙도 함께 바꾼다**([`SYSTEM-ARCHITECTURE.md`](./SYSTEM-ARCHITECTURE.md) "관리자 사이트").
- **AWS 관리형 룰 `AWSManagedRulesCommonRuleSet`의 `SizeRestrictions_BODY`가 기본값
  그대로면 요청 바디 8,192바이트 초과를 무조건 차단한다.** 이 값은 ALB/AppSync
  기준이고, CloudFront는 원래 16KB(16,384바이트)까지 검사할 수 있는데도 8KB에서
  잘렸다 — 2026-09-06 발견 당시 실측으로 8,189바이트는 Lambda까지 도달(401),
  8,219바이트는 이 룰에 차단(403)됐다. 응답은 BE가 만든 JSON이 아니라 CloudFront가
  직접 반환하는 HTML(`403 ERROR` / `Request blocked.`)이라 BE `GlobalExceptionHandler`를
  전혀 타지 않는다 — 403 응답 body가 JSON이 아니라 HTML이면 이 문서를 먼저 볼 것.
  실제 영향은 댓글 등록·수정처럼 긴 텍스트를 보내는 API였다(BE `CHANGELOG.md` 참고).
- **이 8KB 차단은 그대로 뒀다(2026-09-06, 완화를 시도했다가 원복).** 처음엔
  `SizeRestrictions_BODY`를 Count로 오버라이드해 8KB 벽을 없애려 했는데, 대체 크기
  제한 룰(`SizeConstraintStatement`)이 CloudFront **Pro 플랜($15/월 정액제) 이상에서만
  지원**돼(`WAFFeatureNotIncludedInPricingPlanException`, 이 계정은 Free 플랜) 실패했다.
  Count 오버라이드만 적용한 채로 두면 **WAF 레이어의 바디 크기 방어가 완전히 사라져**
  Lambda Function URL 자체 페이로드 한도(6MB)까지 뭐든 통과하는 걸 실측(300KB 페이로드)으로
  확인했고, 이건 비용·보안(다른 WAF 룰의 검사 한도 16KB를 넘겨 시그니처를 우회할 수 있음)
  양쪽에 새 노출이라 되돌렸다. 대신 앱(BE `CommentLimits.MAX_CONTENT_BYTES`,
  FE `entities/comment/config/comment.const.ts`)이 이 8KB 벽 안쪽에서 여유 있게 동작하도록
  6,000바이트 상한을 뒀다 — 판단 근거는 `docs/DECISIONS.md` 참고.
- **Pro 플랜으로 업그레이드할 계획이 생기면** `SizeRestrictions_BODY`를 Count로 오버라이드하고
  inspection limit(기본 16KB)과 같은 크기로 `SizeConstraintStatement` 커스텀 룰(바디
  16,384바이트 초과 시 Block, `OversizeHandling: MATCH`)을 그 앞 우선순위에 추가하면
  8KB보다 넉넉한 한도로 다시 열 수 있다. `update-web-acl`은 Web ACL 리소스 자체 권한 외에
  관리형 룰 오버라이드용 리소스(`arn:...:global/managedruleset/*/*`)에 대한
  `wafv2:UpdateWebACL` 권한도 별도로 필요하다.
- **`CrossSiteScripting_BODY`는 2026-09-06부터 Block이 아니라 Count다(오탐 완화, 아래
  참고).** `SizeRestrictions_BODY`는 여전히 Block — 위 8KB 차단은 그대로 유효하다.

### `CrossSiteScripting_BODY` 오탐 완화 (2026-09-06)

`AWSManagedRulesCommonRuleSet`의 `CrossSiteScripting_BODY` 룰이 XSS와 무관한 정상
요청까지 광범위하게 오탐 차단하고 있었다. 실측(curl로 프로덕션에 직접 검증):

| 요청 본문                                                            | 결과      |
| -------------------------------------------------------------------- | --------- |
| `<META>` 태그 하나만                                                 | 403       |
| `<script>`, `<style>`, `<iframe>`, `onerror=`, `javascript:` 포함    | 403       |
| `React에서 <Button onClick={handleClick}>를 쓰면 됩니다` (정상 댓글) | 403       |
| `<a href="...">`, `<img src="...">`, `<div>안녕하세요</div>`         | 통과(401) |

`POST /post`(게시글 등록)·`PATCH /comment/{id}`(댓글 수정)도 동일 조건에서 403이 나
전역 문제였다. CloudWatch `AWS/WAFV2` `BlockedRequests`(`ManagedRuleGroupRule=
CrossSiteScripting_BODY`) 지표로 실제 이 룰의 차단임을 확정했다.

FE에 `dangerouslySetInnerHTML`·마크다운 라이브러리·HTML sanitizer가 전혀 없어(댓글은
`shared/ui/elements/MarkdownContent.tsx`가 HTML 문자열을 만들지 않는 자체 파서로
React 엘리먼트를 직접 조립) 이 룰이 막아주던 실질 위험이 거의 없다고 판단해
**Count로 완화**했다. 판단 근거·포기한 것(방어가 "FE가 React라서"에만 의존하게 됨)은
`docs/DECISIONS.md`의 2026-09-06 항목("크기가 아니라 WAF의 XSS 탐지 룰이 근본
원인이었다")에 상세 기록.

현재 룰 구성(우선순위순): `AWS-AWSManagedRulesAmazonIpReputationList` (오버라이드 없음) →
`AWS-AWSManagedRulesCommonRuleSet`(`CrossSiteScripting_BODY`만 Count, 나머지는 Block —
`SizeRestrictions_BODY` 포함) → `AWS-AWSManagedRulesKnownBadInputsRuleSet`(오버라이드 없음) →
`RateLimit-PerIP`(IP당 5분 1000회, **Block** — 2026-10-03 Count로 추가, 2026-10-11 Block 전환).

`RateLimit-PerIP`는 IP별 요청 수 제한(rate-based rule)이다. 처음 1주는 Count로 세기만 했고,
그동안 이 규칙에 걸린 요청이 0건이라(정상 사용자가 걸린 흔적 없음) 2026-10-11 Block으로 바꿨다.
감지까지 지연이 있고 IP별로 세므로 **한 IP가 몇 분 이상 계속 몰아치는 경우만** 막는다 — 짧은 몰림이나
여러 IP로 나눈 요청은 못 막는다. 적용·전환·되돌리기 절차, 막는 범위, 관찰 결과는 BE 레포
`docs/TRAFFIC-MANAGEMENT.md` §8-1·§9-3이 정본이다 — Free 플랜이라 WAF 콘솔·CloudFront Security 탭
어디서도 규칙 추가 버튼이 없어 `update-web-acl` CLI로 넣었다. CloudFront Free 플랜은 WAF 룰을
5개까지만 허용하고(지금 4개) 차단 응답 코드를 바꿀 수 없어, 이 룰에 걸린 요청도 429가 아니라
403(비-JSON)으로 와 FE에서 `EDGE_BLOCKED`로 분류된다. 내용 검사 룰에 걸린 것과 구분할 수 없어,
`TEXTS.messages.error.edgeBlocked`는 두 원인(내용이 너무 길거나 허용되지 않는 문자, 짧은 시간에 너무
많은 요청)을 함께 안내한다(2026-10-12).

**WAF 요청 로깅은 꺼져 있고, 그대로 두기로 했다(2026-10-12).** 로깅은 기록만 할 뿐 막는 데는 영향이
없다. 대시보드에서 차단 급증을 봤을 때 로깅 없이 원인을 가리는 방법(룰별 지표, 최근 3시간만 남는 샘플
요청)과 결정 근거, 켤 때 절차는 BE 레포 `docs/TRAFFIC-MANAGEMENT.md` §7-2·§8·§9-4가 정본이다 — 2026-09-29
커스텀 도메인 연결 뒤로 외부 스캔 차단이 매일 수백 건씩 들어오는 건 정상이다(§9-4).

```bash
# 조회 (수정 전 반드시 백업 - update-web-acl은 전체 Rules 배열을 다시 보내야 함)
aws wafv2 get-web-acl --scope CLOUDFRONT --region us-east-1 \
  --name CreatedByCloudFront-bcd729fb --id 16fc99ed-1f67-4dec-9951-04806ce95699

# 로그인하지 않은 요청이라 데이터는 바뀌지 않는다. 본문 해시를 빼면 WAF를 통과해도 OAC 서명 검사가 403(JSON)으로
# 거절한다(위 "CloudFront Origin Access Control (OAC)"). WAF가 막은 403은 text/html이다.
URL="https://linksphere.click/api/post/00000000-0000-0000-0000-000000000000/comment"
waf_check() {
  HASH=$(printf '%s' "$1" | shasum -a 256 | cut -d' ' -f1)
  curl -sS -o /dev/null -w '%{http_code} %{content_type}\n' -X POST "$URL" \
    -H 'Content-Type: application/json' -H "x-amz-content-sha256: $HASH" --data-binary "$1"
}

# 검증 1: 8KB 이내(6,029바이트)는 통과 - 기대: 401 application/json (인증만 실패, Lambda 도달)
BODY=$(python3 -c "import json;print(json.dumps({'content':'가'*2000,'images':[]},ensure_ascii=False))")
waf_check "$BODY"

# 검증 2: 8KB 초과(8,429바이트)는 WAF 차단 - 기대: 403 text/html
BODY=$(python3 -c "import json;print(json.dumps({'content':'가'*2800,'images':[]},ensure_ascii=False))")
waf_check "$BODY"

# 검증 3: XSS 오탐 완화 확인 - 기대: 401 application/json (Count로 내리기 전에는 403이었다)
BODY=$(python3 -c "import json;print(json.dumps({'content':'React에서 <Button onClick={x}>를 씁니다','images':[]},ensure_ascii=False))")
waf_check "$BODY"
```

**되돌리려면**(재발 시): `AWS-AWSManagedRulesCommonRuleSet`의
`RuleActionOverrides`에서 `CrossSiteScripting_BODY` 항목을 제거하고
`update-web-acl`로 재적용.

**바꾼 뒤**: 규칙을 바꿨으면 `pnpm check:cloudfront --write`로 스냅샷을 갱신해 같은 PR로 커밋한다(위 "CloudFront 설정 스냅샷과 차이 검사").

## CloudFront 응답 헤더 정책 (Free 요금제 제약으로 미적용 — 보안 헤더는 Function이 붙임)

**지금(2026-12-20부터)은 viewer-response Function
[`link-sphere-spa-status`](../infra/cloudfront-functions/spa-status.js)가 보안 헤더를 붙인다.** 코드라서 git에 남고
`deploy.yml`이 배포한다(위 "CloudFront Function").

| 헤더                                                                       | 붙는 응답                          | 하는 일                                                                                                                                                                                                                                  |
| -------------------------------------------------------------------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `X-Frame-Options: DENY`, `Content-Security-Policy: frame-ancestors 'none'` | 앱 HTML(`/index.html`·`/404.html`) | 다른 사이트가 우리 화면을 iframe으로 띄우지 못하게 한다(클릭재킹). 값은 [OWASP 안내](https://cheatsheetseries.owasp.org/cheatsheets/Clickjacking_Defense_Cheat_Sheet.html)를 따랐다. 우리 화면을 iframe에 넣어야 하면 그 주소만 허용한다 |
| `Strict-Transport-Security: max-age=31536000; includeSubDomains`           | 앱 HTML                            | 브라우저가 1년 동안 HTTPS로만 접속한다. 값은 BE 응답(`/api/*`)과 같다. 되돌리기 어려운 `preload`는 넣지 않았다                                                                                                                           |
| `Referrer-Policy: strict-origin-when-cross-origin`                         | 앱 HTML                            | 다른 사이트로 나갈 때 주소의 경로를 빼고 도메인만 보낸다(브라우저 기본값을 명시)                                                                                                                                                         |
| `X-Content-Type-Options: nosniff`                                          | 이 Function을 지나는 모든 응답     | 스크립트·스타일을 선언한 형식으로만 읽는다. 새 종류의 파일을 올릴 때 `Content-Type`이 틀리면 브라우저가 막을 수 있다                                                                                                                     |

오리진이 400 이상을 주면 Function이 실행되지 않아, 없는 정적 파일의 S3 403에는 이 헤더가 없다. HTML의 나머지 CSP는 아래처럼
meta 태그가 맡는다.

아래는 Response Headers Policy를 쓰려다 막힌 2026-09-29의 기록과, 요금제를 올렸을 때의 절차다.

인증 시스템 전면 강화 계획(`docs/plans/2026-09-29-oac-lockdown.md` FE Phase 6)에서
`index.html`에 CSP를 `<meta http-equiv="Content-Security-Policy">` 태그로
주입하는 빌드 스크립트(`scripts/inject-csp.js`)를 추가했다. 이 meta 태그는 즉시
검증 가능한 1차 방어이지만 한계가 있다 — HTML 문서에만 적용되고(JS/CSS/이미지
등 다른 리소스 요청에는 안 붙는다), HSTS·`X-Content-Type-Options` 같은 진짜
HTTP 응답 헤더는 애초에 meta 태그로 낼 수 없으며, `frame-ancestors` 지시어는
[CSP 스펙이 meta 태그에서 명시적으로 금지](https://www.w3.org/TR/CSP3/#meta-element)한다.
이런 한계를 넘어서려면 CloudFront **Response Headers Policy**를 만들어 배포의
기본(S3) 비헤이비어에 연결해야 한다.

**실제로 만들어서 연결을 시도했다(아래 절차 그대로 실행) — 정책 생성은 됐지만
배포에 연결하는 단계에서 막혔다:**

```
An error occurred (InvalidArgument) when calling the UpdateDistribution operation:
Distributions with the Free pricing plan can't have the following features:
Custom response headers policy
```

이 CloudFront 배포가 **Free 요금제**라 Response Headers Policy 자체를 못 쓴다 —
위 "CloudFront WAF" 절의 `SizeConstraintStatement`가 **Pro 플랜(월 $15)** 전용이라
막혔던 것과 같은 종류의 벽이다. 만들었던 정책은 어차피 못 붙여서 그 자리에서
삭제했다(`delete-response-headers-policy`) — 아무 데도 연결되지 않은 리소스를
남겨두면 나중에 "이게 왜 있지" 혼란만 생긴다.

- **이 정책도 어떤 파이프라인도 배포하지 않는다** — 위 WAF Web ACL과 같은 성격.
  콘솔 또는 AWS CLI로만 바꿀 수 있고, git 이력에 남지 않는다. 요금제를 올려서 실제로
  적용하면 이 절을 갱신한다.
- **Free 요금제에서 응답 헤더를 붙이는 선례는 따로 있다** — 2026-10-26부터 viewer-response Function
  `link-sphere-spa-status`(위 "CloudFront Function" 절)가 앱 HTML 응답에 `Cross-Origin-Embedder-Policy`를
  붙인다. 이 절의 헤더도 2026-12-20부터 같은 방식으로 붙인다(위 표).
- **meta 태그의 CSP와 중복·충돌 주의**: 브라우저는 meta 태그 CSP와 HTTP 헤더 CSP가
  둘 다 있으면 **더 엄격한 쪽으로 합집합이 아니라 각각 독립적으로 적용**한다(정책이
  여러 개면 전부 통과해야 함) — 그래서 나중에 요금제를 올려 이 절차를 실행할 때도
  아래처럼 CSP는 `frame-ancestors`만 헤더 정책에 넣고, `script-src` 등 나머지는
  `scripts/inject-csp.js`의 meta 태그 쪽에만 둔다(값을 두 곳에 중복해서 관리하지
  않도록).

### 적용 절차 (Pro 플랜 이상으로 올리면 이대로 실행)

정책을 연결하면 같은 PR에서 `spa-status.js`의 보안 헤더 줄과 `test-cases.json`의 기대값을 함께 뺀다. 같은 헤더를 두 곳에서
관리하지 않기 위해서다. 아래 예시의 HSTS 기간(2년)은 지금 값(1년)과 다르니 맞춰서 쓴다.

```bash
# 1. Response Headers Policy 생성 — HSTS·X-Content-Type-Options·Referrer-Policy는
#    SecurityHeadersConfig의 이름 있는 필드로, Content-Security-Policy도 (커스텀
#    헤더가 아니라) SecurityHeadersConfig 안의 전용 ContentSecurityPolicy 필드로
#    넣어야 한다 - CustomHeadersConfig에 넣으면 "that is a security header and
#    cannot be set as custom header" 에러가 난다(2026-09-29 실제로 겪음, 이 문서의
#    예전 버전이 잘못 안내하고 있었다).
aws cloudfront create-response-headers-policy --response-headers-policy-config '{
  "Name": "link-sphere-fe-security-headers",
  "SecurityHeadersConfig": {
    "StrictTransportSecurity": {
      "Override": true, "IncludeSubdomains": true, "Preload": false,
      "AccessControlMaxAgeSec": 63072000
    },
    "ContentTypeOptions": { "Override": true },
    "FrameOptions": { "Override": true, "FrameOption": "DENY" },
    "ReferrerPolicy": { "Override": true, "ReferrerPolicy": "strict-origin-when-cross-origin" },
    "ContentSecurityPolicy": { "Override": true, "ContentSecurityPolicy": "frame-ancestors '\''none'\''" }
  }
}'

# 2. 배포 설정에서 기본(S3) 비헤이비어의 ResponseHeadersPolicyId를 위 결과의 Id로 채운 뒤
#    update-distribution (ETag → IfMatch로 옮기는 절차는 위 CloudFront Function 절과 동일한
#    get-distribution-config → 수정 → update-distribution 패턴을 따른다). Free 요금제에서
#    이 단계가 바로 위 에러로 막힌다 - 요금제를 올린 뒤에만 진행된다.
```

**주의**: `/api/*` 비헤이비어에는 연결하지 않는다 — BE 응답에 보안 헤더를 씌우고
싶다면 이건 별도 판단(BE `SecurityConfig.kt` 쪽에서 헤더를 직접 내리는 게 더
일반적)이고, 이 정책은 FE 정적 파일(S3 오리진) 응답 전용으로 범위를 좁힌다.

**되돌리려면**: 기본 비헤이비어의 `ResponseHeadersPolicyId`를 빈 문자열로 되돌리고
`update-distribution`.

## 배포 반영 검증하는 법

`gh run list`가 success를 보여줘도 그건 워크플로우가 끝났다는 뜻이지 배포가 실제로
반영됐다는 증거가 아니다(`.claude/CLAUDE.md` Critical Rule). 자동 검증(위 8번
스텝)이 이미 매 배포마다 이걸 확인하지만, 수동으로 직접 확인하고 싶을 때는:

```bash
# 1. 지금 서버에 올라간 커밋 확인
curl -s https://linksphere.click/version.json | jq

# 2. index.html 캐시 헤더 확인 - no-cache여야 정상(no-store가 붙으면 bfcache 회귀)
curl -sI https://linksphere.click/index.html | grep -i cache-control

# 3. 브라우저로 직접 확인
open https://linksphere.click/version
```

세 값이 서로 다른 걸 가리키는 흔한 원인과 대응은 [`docs/BUILD-VERSION.md`](./BUILD-VERSION.md)
§5·§9 참고 — 특히 `no-cache` 헤더가 빠지면(브라우저가 HTML을 재검증 없이 재사용하면)
[NEW-VERSION-RELOAD.md](./NEW-VERSION-RELOAD.md)의 자동 리로드 기능 전체가 조용히 죽는다.

## 앱 배포 되돌리기 (롤백)

운영 FE에 나쁜 변경이 배포됐을 때 앱(S3·CloudFront가 내보내는 화면)을 되돌리는 절차다. Storybook·CDK·CloudFront 설정은 각 절의
"롤백"·"되돌리려면"을 따른다.

**사전 압축(2026-11-16)보다 앞선 커밋으로 되돌릴 때는 Function을 먼저 되돌린다.** 그 커밋들은 `.br` 사본을 올리지 않아,
`spa-fallback`이 켜진 채 배포되면 JS·CSS가 br 브라우저에서 403이 된다(위 "사전 brotli 압축"). `spa-fallback.js`만
되돌린 PR을 먼저 병합해 배포가 끝난 것을 확인한 뒤 나머지를 되돌린다 - 한 PR에 넣으면 Function 게시가 S3 업로드
뒤에 돌아 그 사이가 빈다.

**지난 커밋을 골라 다시 배포하는 방법은 없다 — main을 되돌린 커밋으로 앞으로 보낸다.** `deploy.yml`은 실행된 커밋을 그대로
빌드한다(`Checkout` 스텝에 `ref`가 없다). 수동 실행(`workflow_dispatch`)이 빌드하는 커밋도 GitHub 문서 표현으로 _"`GITHUB_REF`
브랜치나 태그의 마지막 커밋"_ 이다(번역, [Events that trigger workflows — workflow_dispatch](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_dispatch)).
배포 역할은 main 브랜치 job만 맡을 수 있어(위 "AWS IAM 권한 요구사항") 다른 브랜치·태그로 돌리면 AWS 인증에서 실패한다.

### 1. revert PR 만들기

main 규칙셋은 필수 체크 `check`·`e2e`·`pr-body`를 요구하고 사람에게 예외가 없다(`docs/CI-CHECK-GATE.md` §6 "main 규칙셋").
그래서 main 직접 push는 `GH013`으로 거절되고(`.claude/skills/changelog-release/SKILL.md` 릴리즈 시점 3번), revert도 브랜치 → PR →
CI → squash 병합으로 간다. 2026-11-12 기준 최근 성공 run 8개는 PR CI가 6~12분, 병합 뒤 배포가 4~6분 걸렸다(`gh run list`의
생성·갱신 시각 차이, 직접 측정).

```bash
# 되돌릴 PR의 squash 커밋
gh pr view <PR번호> --json mergeCommit --jq .mergeCommit.oid

# origin/main 최신에서 갈라진 브랜치(이 레포의 Claude 세션이면 워크트리) 안에서
git revert --no-commit <위 커밋>
# 충돌하면 고친 파일만 git add -- <파일>. 계획 파일은 아래 "revert diff에서 볼 것"
git commit -F <메시지 파일>   # .gitmessage 형식: revert(<scope>): <한글 요약>, 본문에 되돌리는 PR 번호
git push -u origin HEAD

pnpm check:pr-body <본문 파일>
gh pr create --base main --body-file <본문 파일>
gh pr checks <새 PR 번호> --watch
gh pr merge <새 PR 번호> --squash
```

**PR 화면의 "Revert" 버튼 대신 `git revert`를 쓴다.**

- GitHub 문서는 버튼이 하는 일을 _"병합된 PR을 되돌리면 원래 병합 커밋을 되돌리는 새 PR이 만들어진다"_ 고 쓰고, _"PR을 되돌릴 때
  병합 충돌이 나면 커밋을 하나씩 되돌려야 할 수 있다"_ 고 덧붙인다(번역, [Reverting a pull request](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/reverting-a-pull-request)).
  이 레포는 PR마다 `CHANGELOG.md`·문서를 함께 고쳐 뒤 PR과 겹치기 쉽다. 2026-11-12 main(`bf0768c9`)에서 #596을
  `git revert --no-commit`으로 되돌려 보니 `CHANGELOG.md`·`docs/POST.md`·`docs/VERSION-COMPATIBILITY.md`가 충돌했다(직접 측정,
  커밋하지 않고 `git revert --abort`).
- 버튼이 쓰는 커밋 메시지·PR 본문은 이 레포 형식이 아니다. squash 병합은 커밋 메시지를 병합 커밋 본문에 그대로 잇고(저장소 설정
  `squash_merge_commit_message=COMMIT_MESSAGES`), 본문에 필수 절이 없으면 필수 체크 `pr-body`가 실패한다([PR-BODY-CHECK.md](./PR-BODY-CHECK.md)).

**revert diff에서 볼 것**:

- `docs/plans/`의 계획 파일은 지우거나 고치지 않는다 — 커밋된 계획은 append-only다(`.claude/CLAUDE.md` "계획과 PR 본문"). revert는 그 PR이
  더한 계획을 지우고 고친 계획을 되돌린다(위 #596 측정에서 하나 삭제·하나 수정). 2026-11-12부터 CI 불변성 검사(`.github/workflows/ci.yml`
  "docs/plans 불변성 확인")가 지운 파일·이름 바꾼 파일도 막고 되살리는 명령을 보여 준다. 커밋 전에 `git restore --source=HEAD --staged --worktree -- <계획 파일>`로
  되살린다(같은 측정에서 확인).
- `CHANGELOG.md`는 `changelog-release` skill(`.claude/skills/changelog-release/SKILL.md`) "규칙"의 되돌린 PR 항목을 따른다(2026-11-12) —
  원래 항목이 아직 `[Unreleased]`에 있으면 지우고, 릴리즈된 섹션에 있으면 그 섹션은 두고 `[Unreleased]`에 되돌림 항목을 더한다.
- `src/shared/api/generated/`(생성 스펙)가 바뀌면 아래 "5. BE와 계약이 걸린 변경"을 먼저 본다.

### 2. 병합 뒤 배포가 도는 조건

- squash 병합은 main push다. revert가 위 "워크플로우 상세 단계" 1번의 경로 필터(`deploy.yml`의 `on.push.paths`) 파일을 하나라도
  바꾸면 배포가 자동으로 돈다. 앞 배포가 돌고 있으면 취소하지 않고 끝나길 기다린다(`.github/workflows/deploy.yml:44-46`의
  `cancel-in-progress: false`).
- 필터 밖 파일만 바뀌었으면 배포가 돌지 않는다. 예: `.nvmrc`는 배포 빌드의 Node 버전을 정하지만(`deploy.yml`의
  `node-version-file`) 필터에 없다. 이때는 병합 뒤 직접 돌린다. 이 절 첫 문단대로 main 최신 커밋을 빌드한다.

```bash
gh workflow run "Frontend Deploy (S3 + CloudFront)" --ref main
```

### 3. 배포가 끝났는지 확인

병합 성공과 배포 완료는 다른 사건이다. `.claude/CLAUDE.md` Critical Rules의 "`main`에 push한 뒤 워크플로우 결과를 확인하지 않고
'배포됨'이라 보고" 항목대로 revert 병합 커밋 SHA의 배포 run이 success인지 보고, 직접 확인은 위 "배포 반영 검증하는 법"을 따른다.
그 run의 "배포 반영 검증" 스텝이 `/version.json`의 sha가 이 커밋인지 이미 확인한다(위 "워크플로우 상세 단계" 8번). 실패하면 실패
이슈가 열린다(같은 목록 10번).

### 4. 열려 있던 탭

- 배포는 `assets/`를 지우지 않고(`.github/workflows/deploy.yml:193-202`, `--delete`에서 제외), 옛 자산 정리는 지금 빌드에 없고
  마지막 업로드가 7일 넘은 파일만 지운다(`scripts/lib/prune-assets.js:29-36`). 그래서 나쁜 버전을 연 탭은 그 버전의 청크를 계속
  받는다 — 7일 안에 되돌리면 깨지지 않고, 나쁜 코드도 그대로 돈다.
- 그 탭은 되돌린 배포를 다른 새 배포와 똑같이 알아챈다. 탭으로 돌아올 때(마지막 확인 뒤 5분이 지났으면) 감지하고, 다음 페이지
  이동 때 새로고침한다. 지금 보는 화면은 건드리지 않는다([NEW-VERSION-RELOAD.md](./NEW-VERSION-RELOAD.md) 머리말·§5).

### 5. BE와 계약이 걸린 변경

- 되돌리기 전에 그 PR이 넣은 `CHANGELOG.md` `### Notes` 항목(BE API 의존·배포 순서 — changelog-release skill이 접지 않게 정한 칸,
  `.claude/skills/changelog-release/SKILL.md`)과 [VERSION-COMPATIBILITY.md](./VERSION-COMPATIBILITY.md) "알려진 상호 의존 지점"에서
  그 PR을 찾는다. 예: #596이 넣은 Notes는 BE PR #194에 기대며 "되돌릴 때는 FE 먼저."라고 적었다.
- FE만 되돌리면 옛 FE 코드가 지금 BE와 맞는지 본다. BE가 옛 API·응답 필드를 지웠으면 옛 FE가 깨진다. 예: 같은 표의 BE PR #196
  행은 세 목록 응답에서 `page`·`totalPages` 등을 지웠고, FE는 #549부터 `cursor`만 쓴다 — #549 전으로 가는 FE revert는 BE를
  그대로 두면 목록이 깨질 것이다(표에서 추론, 실행해 보지 않음).
- 생성 스펙(`src/shared/api/generated/openapi.json`)까지 되돌아가 운영 BE와 달라지면, 매일 도는 `openapi-drift-check.yml`이 이슈를
  연다([OPENAPI-CODEGEN.md](./OPENAPI-CODEGEN.md)).

### 전체 흐름

```mermaid
flowchart TD
  A["나쁜 변경이 운영에 배포됨"] --> B{"BE 계약이 걸렸나<br/>(CHANGELOG Notes·VERSION-COMPATIBILITY)"}
  B -->|"예"| B2["Notes의 순서대로<br/>BE를 함께 되돌릴지 정함"]
  B -->|"아니오"| C
  B2 --> C["origin/main에서 갈라진 브랜치<br/>git revert --no-commit"]
  C --> D{"충돌·계획 파일 변경이 있나"}
  D -->|"있음"| D2["충돌 해결<br/>계획 파일은 restore로 되살림"]
  D -->|"없음"| E
  D2 --> E["git commit -F: revert(scope)<br/>push, PR"]
  E --> F["필수 체크 check·e2e·pr-body"]
  F --> G["squash 병합 = main push"]
  G --> H{"deploy.yml 경로 필터에<br/>걸리는 파일인가"}
  H -->|"예"| I["배포 자동 실행"]
  H -->|"아니오"| J["gh workflow run으로 수동 실행<br/>(main 최신 커밋)"]
  I --> K["배포 run success 확인<br/>version.json sha = revert 커밋"]
  J --> K
  K --> L["열린 탭: 탭 복귀 때 감지<br/>다음 페이지 이동 때 새로고침"]
```

## 업타임 감시

[`uptime-check.yml`](../.github/workflows/uptime-check.yml)이 운영 사이트와 API가 응답하는지 확인한다(2026-11-02
도입). 10분 간격으로 예약돼 있지만 GitHub 예약 실행이라 실제로는 하루 몇 번만 돈다(아래 "cron의 한계"). 그래서 몇 분
단위 감시가 아니라, 저절로 풀리지 않는 장애(도메인 정지·인증서 만료·결제 문제·배포 사고)를 반나절 안에 알아채는
용도다. 그 전에는 감시가 없어서 2026-10-14 도메인 정지(위 "커스텀 도메인" 절) 때 4시간 동안 자동으로 알아챈 장치가
없었다 — 그때는 마침 돈 배포의 검증 스텝이 실패해서 알았다.

```mermaid
flowchart LR
  T["10분 간격 예약<br/>(실제로는 하루 몇 번)"] --> C["check job<br/>사이트·API를 각각 20초 간격 3회"]
  C -->|둘 다 응답| U{"열린 uptime 이슈?"}
  U -->|있음| CL["이슈 닫기"]
  U -->|없음| N["할 일 없음"]
  C -->|하나라도 응답 없음| D{"열린 uptime 이슈?"}
  D -->|없음| OP["이슈 열기 + 실행 실패<br/>(GitHub 실패 알림 1회)"]
  D -->|있음| SK["생략 (알림 없음)"]
```

| 대상                                           | 정상 조건                    | 실패하면 의심할 곳                                       |
| ---------------------------------------------- | ---------------------------- | -------------------------------------------------------- |
| `https://linksphere.click/`                    | HTTP 200, 본문에 `id="root"` | 도메인·DNS·CloudFront·S3                                 |
| `https://linksphere.click/api/actuator/health` | HTTP 200, 본문에 `"UP"`      | 위에 더해 WAF·Lambda·DB(헬스가 DB에 `SELECT 1`까지 한다) |

- **판정**: 대상마다 20초 간격으로 3번 시도해 세 번 다 실패해야 "응답 없음"이다. 콜드 스타트나 한 번의 네트워크
  오류로 이슈가 열리지 않게 하려는 것이다.
- **알림**: 응답이 없으면 라벨 `uptime`으로 이슈를 열고 그 실행만 실패로 끝난다. 그래서 GitHub 실패 알림은 장애마다
  한 번만 온다 — 이슈가 이미 열려 있으면 생략하고 성공으로 끝나, 장애가 이어지는 동안 실행마다 알림이 오지 않는다.
  다시 응답하면 다음 실행이 이슈를 닫는다. 실패 알림을 받는 사람은 GitHub 문서에 따르면 _"워크플로 파일의 cron
  문법을 마지막으로 고친 사용자"_ 다(번역, [GitHub 문서](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)).
- **BE 안쪽 실패는 여기서 못 본다**: 헬스가 200이어도 특정 API가 500을 내거나 백그라운드 잡이 실패할 수 있다. 그건
  BE CloudWatch 알람이 맡는다(BE [`docs/TRAFFIC-MANAGEMENT.md` 8-2](https://github.com/BAECHAN/link-sphere_BE_NEW/blob/main/docs/TRAFFIC-MANAGEMENT.md#8-2-런북-cloudwatch-알람)).
- **cron의 한계**: GitHub 문서는 예약 실행을 이렇게 설명한다.

  > 예약 워크플로를 실행할 수 있는 가장 짧은 간격은 5분에 한 번이다. (...) `schedule` 이벤트는 GitHub Actions
  > 워크플로 실행이 많이 몰리는 동안 지연될 수 있다. 매시 정각이 고부하 시간에 든다. 부하가 충분히 높으면 대기 중인
  > 잡 일부가 버려질 수도 있다. (번역)
  >
  > — GitHub Docs, [Events that trigger workflows — schedule](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)

  정각을 피해 7분부터 예약했지만 이 레포에서는 지연이 훨씬 컸다. 직접 측정한 방법은
  `gh run list --workflow "Uptime Check" --event schedule`이다.
  병합(2026-11-02 04:21 UTC) 뒤 22.5시간 동안 예약 실행은 2번(12:43·21:57 UTC)이었다 — 10분
  간격이면 약 135번이다. 같은 레포의 하루 1번 잡(OpenAPI·CloudFront Drift Check)은 4~6시간 늦게라도 매일 돌았다. 운이
  나쁘면 하루 종일 한 번도 안 돌 수도 있다. 사용자가 적은 개인·포트폴리오 서비스라 몇 분 안에 알 필요는 없다고 보고
  이대로 두었다(2026-11-03 사용자 결정).

  더 빨리 알아야 해지면 전용 수단을 붙인다. 외부 감시 서비스 [UptimeRobot](https://uptimerobot.com/pricing/)은 무료
  플랜에 _"모니터 50개"_ 와 _"5분 간격 감시"_ 를 준다(번역, 2026-11-03 확인) — 가입하고 위 두 대상을 등록하면 되고
  코드는 필요 없다. [Route 53 헬스 체크](https://aws.amazon.com/route53/pricing/)는 AWS 밖 엔드포인트 기준
  _"월 $0.75"_ 에 HTTPS·문자열 매칭 같은 옵션 기능마다 _"월 $2.00"_ 이 붙는다(번역, 2026-11-03 확인). 처음 고를 때
  비교한 근거는 [`docs/plans/2026-11-02-safety-net-top3.md`](./plans/2026-11-02-safety-net-top3.md) "업타임 수단".
  위 GitHub 문서는 공개 레포에서 60일 동안 활동이 없으면 예약 워크플로가 자동으로 꺼진다고도 쓴다 — 오래 쉬었다면
  Actions 탭에서 다시 켠다.

- **수동 실행**: `gh workflow run "Uptime Check" --ref main`. `-f force_fail=true`를 붙이면 API 본문 기대값을 일부러
  틀려 이슈 열기 경로를 시험한다. 시험 뒤 일반 실행을 한 번 더 돌리면 그 이슈가 닫힌다.
