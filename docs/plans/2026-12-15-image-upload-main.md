# 이미지 업로드 보안 강화 — 본 구현

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(.claude/CLAUDE.md "계획과 PR 본문"). 아래는 승인된 계획 원문 -->

## 구현 결과

> #734 · 2026-12-15 대조 · 이탈 0 · 미구현 0 — PR 1(FE: 새 주소를 볼 준비)만 대조했다. 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- PR 6·7(옛 경로 제거)은 일주일 관찰 뒤에 한다(관찰은 생략했다. 아래 PR 6·7 항목)
- 계획에 없던 변경(필수): 새 이미지 주소도 크기별 사본이 있는 이미지로 판별한다. 없으면 사본 주소로 바뀌지 않는다. 댓글에서 정사각 자리도 미리 잡는다
- 계획에 없던 변경(보강): 사본 주소 변환 테스트를 새로 두고, 배포 제외 테스트가 `og-thumbnails/`와 `uploads/`를 함께 본다. 관련 문서와 주석, 10-05 계획의 대체 표시, 0단계 계획의 결과 블록도 함께 고쳤다
- 뒤 PR로 넘긴 약속
  - PR 7: 그때까지 SVG는 화면에서만 막힌다. 옛 API를 직접 부르면 올릴 수 있고, 옛 API를 지우면 닫힌다

> infra #55 · 2026-12-15 대조 · 이탈 2 · 미구현 0 — PR 2(운영 리소스)

- 이탈(승인됨): API 역할의 목록 권한은 `processed/`가 아니라 격리 버킷 전체다. 차이 검사 역할에는 읽기 권한을 더하지 않고, 검사하지 못한 항목 수를 알린다
- 계획에 없던 변경(필수): 새 리소스는 만들다 실패했을 때만 지워진다. 실패한 배포가 남긴 이름 때문에 다음 배포가 막히지 않게 했다
- 계획에 없던 변경(보강): 공개 설정을 막는 검사를 넓히고 장애 때 볼 순서를 적었다

> BE #238 · 2026-12-15 대조 · 이탈 0 · 미구현 0 — PR 3(새 API)

- 계획에 없던 변경(승인됨): 통합 테스트가 S3처럼 답하는 시험 서버(`versity/versitygw`)를 쓴다
- 계획에 없던 변경(필수): 남의 업로드를 물으면 404에 `UPLOADED_IMAGE_NOT_FOUND` 코드를 싣는다. 확인 요청이 겹치면 먼저 기록된 결과로 답한다
- 계획에 없던 변경(보강): 설정 고정 테스트, `CHANGELOG`·`README`

> BE #239 · 2026-12-15 대조 · 이탈 0 · 미구현 0 — PR 4(삭제·정리·백업)

- 계획에 없던 변경(필수): 댓글은 안 쓰게 된 이미지를 알리기만 하고 업로드 쪽이 커밋 뒤에 지운다. 직접 부르면 두 패키지가 서로를 참조한다
- 계획에 없던 변경(필수): 이미지 주소와 id를 바꾸는 코드를 저장소에서 떼어 냈다. 저장소를 꺼 둔 로컬 정리 도구는 새 이미지를 건너뛴다
- 계획에 없던 변경(필수): 크기별 사본의 주소로 쓰는 댓글·프로필 사진도 쓰이는 것으로 본다. 대조에서 나온 지적을 고쳤다
- 계획에 없던 변경(필수): 새 이미지 백업은 `storage/uploads/` 아래에 둔다. 정리 잡의 요약 수는 예전·새 이미지를 더한 값이다
- 계획에 없던 변경(보강): 테스트 준비 코드와 주소 기대값 하나, `README`·`CHANGELOG`·복구 절차

> FE #738 · 2026-12-16 대조 · 이탈 1 · 미구현 0 — PR 5(전환)

- 이탈(승인됨): 통과한 이미지를 기억하는 곳이 댓글·프로필 훅이 아니라 업로드 공용 함수다. 실패한 폼이 같은 파일 객체를 되돌려 받으므로 그 객체로 기억하고, 폼이 첨부를 비우면 함께 사라진다. 화면 동작은 계획과 같다
- 계획에 없던 변경(필수): 기억한 이미지도 12시간이 지나거나 등록됐는지 모르는 채 끝나면 새로 올린다. 서버가 이미 지운 이미지의 주소를 쓰지 않으려는 것이다. 뒤쪽은 대조에서 나온 지적을 고쳤다
- 계획에 없던 변경(필수): 테스트 목이 쓰는 주소와 응답을 새 API로 바꿨다
- 계획에 없던 변경(보강): 용어 사전·버전 호환표·마이페이지 문서와 저장소 응답 테스트
- 뒤 PR로 넘긴 약속
  - PR 6: 옛 업로드 함수와 함께 `getUploadExtension`도 지운다

> FE #739 · BE #240 · 2026-12-16 대조 · 이탈 1 · 미구현 0 — PR 6·7(옛 경로 제거)

- 이탈(승인됨): 일주일 관찰을 건너뛰고 전환을 배포한 날 바로 지운다. 지금 쓰는 사람이 사실상 한 명이라 기다려도 기록이 쌓이지 않는다. 그래서 완료 조건의 "일주일 동안 95%가 5초 이내"와 "API 동시 실행 초과 0건"은 확인하지 못했다. 운영에서 잰 두 장은 약 4.9초와 5.3초로 둘째가 기준을 넘었고, 속도 개선은 새 계획으로 다룬다
- 계획에 없던 변경(필수): 허용 형식 목록에서 확장자를 빼 형식 이름만 남기고, 옛 API만 내던 오류 코드를 두 저장소에서 지웠다. 지운 코드의 테스트도 함께 지우고 생성 스펙을 다시 만들었다
- 계획에 없던 변경(보강): 시간 제한 테스트가 지운 함수 대신 목록 조회를 부른다. 문서와 주석, API 설명, 버전 호환표를 고쳤다
- 배포 순서: 계획은 두 PR의 순서를 정하지 않았다. 운영 화면이 옛 API를 부르지 않아 BE를 먼저 배포한다. 생성 스펙이 운영과 어긋나는 기간을 줄이려는 것이다
- 배포 뒤 확인할 것: 새 이미지가 매일 백업에 담기는지, FE를 다시 배포해도 남는지
- 대체됨: docs/plans/2026-12-16-image-upload-on-select.md(#745) — "기다리는 화면은 지금 방식 유지"를 첨부 미리보기의 올리는 중·거절 표시로 바꿨다
- 대체됨(일부): docs/plans/2026-12-20-retry-time-as-clock-time.md(#798) — 이미지 한도 안내의 "약 40초 뒤"·"약 23분 뒤"를 다시 할 수 있는 시각으로 바꿨다

<!-- plan-result:end -->

> 이름이 아니라 **파일 내용**으로 이미지를 판정하고, 서버가 새로 그린 파일만 공개한다. 0단계 사전 시험에서 잰 숫자로 확정한 계획이다. PR 7개로 나누고 PR마다 병합 승인을 따로 받는다.

## Context

**지금은 이름만 바꾼 파일도 그대로 공개된다.** FE는 브라우저가 확장자로 정한 형식을, BE(`UploadService.kt`)는 확장자 글자를, Supabase는 보내온 형식 이름만 본다. 나중에 운영 서버를 만들 때 본보기로 쓸 구조라서 업계 권장 방식을 따른다.

```mermaid
flowchart LR
  U[브라우저] -->|"1. 업로드 주소 요청"| BE[BE]
  BE -->|"기록: PENDING"| DB[("uploaded_images")]
  U -->|"2. 파일 PUT"| Q[("격리 S3<br/>비공개, 하루 뒤 삭제")]
  Q -->|"3. S3 알림"| P["검사 함수<br/>외부 통신 없음"]
  P -->|"4. 새로 그린 webp 또는 거절 이유"| Q
  U -->|"5. 끝났나요? 반복 확인"| BE
  BE -->|"6. 통과한 것만 복사"| S[("사이트 S3 uploads/")]
  BE -->|"기록: READY·REJECTED"| DB
  S --> CF[CloudFront] --> U
```

### 0단계에서 잰 값(2026-12-15, 서울 시험 환경)

| 재는 것 | 기준 | 결과 |
|---|---|---|
| 가짜 파일 거절 / 진짜 이미지 통과 | 각각 100% | 모두 충족(쌓인 36장 포함) |
| 올린 뒤 완료까지(100장) | 95%가 5초 이내 | 95%가 1.84초, 최대 1.86초 |
| 쉬고 난 뒤 첫 업로드 | 5초 이내 | 2.71초 |
| 10장 동시 | 모두 완료 | 최대 2.53초 |
| 9.5MB GIF / 가장 불리한 GIF | 20초 이내 | 2.0초 / 18.2초(표본 1개) |
| 메모리 | 70% 이내 | 최대 501MB(2,048MB 중) |
| 외부 주소·다른 버킷 접속 | 모두 실패 | 모두 실패 |

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
|---|---|---|
| 업로드 제한 | 회원당 1분 10장(사용자 승인 12-15). 지금 있는 한 시간 30장도 유지 | 운영 Lambda 동시 실행 자리 10개를 API와 검사 함수가 나눠 쓴다. 한 회원이 자리를 다 차지하지 못하게 한다 |
| 제한 안내 문구 | 이유, 한도, 남은 시간을 함께 알린다(사용자 선택 12-15, 아래 "안내 문구") | 사용자 지적 12-15. 지금 문구는 이유를 뭉뚱그리고, 서버가 바쁠 때도 사용자 탓으로 안내한다. 한도나 이유를 빼는 짧은 안은 기각 |
| 거절된 이미지 표시 | 몇 번째 이미지인지 알린다(사용자 선택 12-15) | 순번이 없으면 한 장씩 빼 보며 찾아야 한다 |
| 거절 이유 전달 | 이유마다 다른 오류 코드 | FE는 서버 메시지를 화면에 쓰지 않는 규칙이라 코드로 구분한다. 코드 하나로 묶는 안은 장면이 많은 GIF에도 "형식이 안 된다"고 잘못 안내해 기각 |
| 이미 통과한 이미지 | 같은 폼에서 다시 등록하면 새로 올리지 않는다 | 5장 중 1장이 거절돼 4장을 다시 올리면 9장을 쓴다. 다음 댓글이 바로 1분 제한에 걸린다 |
| 지운 이미지의 보관 기간 | 최대 하루(사용자 선택 12-15). CloudFront는 하루, 브라우저는 1년(`s-maxage=86400, max-age=31536000`) | [CloudFront는 `s-maxage`, 브라우저는 `max-age`를 따른다](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Expiration.html). 이미 본 사람의 브라우저에는 저장본이 남을 수 있다. 둘 다 1년은 지운 뒤에도 주소로 오래 열려 기각. 바로 삭제 요청은 권한과 실패 처리가 더 필요해 기각 |
| 처리 시간 상한 | 검사 전체 40초. 넘으면 거절 | [sharp의 `timeout`](https://sharp.pixelplumbing.com/api-output)은 기본이 무제한이다. 함수 제한 60초에 걸리면 결과가 남지 않아 화면이 끝까지 기다린다 |
| 고아 이미지 찾기 | 새 이미지는 `uploaded_images`로 찾는다 | 버킷 목록 조회 권한이 필요 없다. 목록을 훑는 지금 방식은 옛 이미지에만 쓴다 |
| 이전에 정한 것 | 격리 S3, S3 알림, 외부 통신 차단, 검사 코드는 infra 저장소, SVG 중단, 백신 제외, 기록 표 하나, 화질 80, 움직이는 아바타는 512px 이하만, 장면 1,000개·총 5천만 픽셀 | 0단계 계획과 측정 결과. 다시 정하지 않는다 |

### 뒤집힌 전제

| 발견 | 그래서 바뀐 것 |
|---|---|
| S3에서 없는 파일을 읽을 때 목록 권한이 없으면 [404가 아니라 403이 온다](https://docs.aws.amazon.com/AmazonS3/latest/API/API_GetObject.html) | API 역할에 격리 버킷 `processed/` 목록 권한을 준다. 없으면 검사 중인 이미지가 모두 오류가 된다 |
| 시제품은 한 시간 제한을 먼저 세서, 1분 제한에 막힌 시도도 한 시간 몫을 쓴다 | 1분 제한을 먼저 센다 |
| 시제품의 429 처리는 서버가 바쁜 것과 사용자 제한을 구분하지 않는다 | 우리 제한의 코드일 때만 "많이 올렸다"고 안내한다 |
| FE 배포는 모르는 파일을 버킷에서 지우고, 매일 백업은 Supabase 주소만 챙긴다 | 배포 제외와 백업 대상을 첫 업로드보다 먼저 넣는다 |

### 위험 관리

| 위험 | 대비 |
|---|---|
| 새 이미지가 링크 카드로 잡히거나 지워지지 않음 | `isManagedUrl`을 쓰는 곳을 모두 두 저장소용으로 바꾼 뒤(PR 4) 전환한다(PR 5) |
| 전환한 뒤에도 옛 화면을 켜 둔 사용자 | 옛 API를 일주일 이상 함께 둔다 |
| 문구의 한도(10장·30장)와 서버 값이 어긋남 | 두 저장소의 상수에 서로의 위치를 주석으로 남긴다. 한도를 바꾸면 함께 고친다 |
| 검사 함수 장애 | 알람을 울린다. FE PR을 되돌리면 옛 경로로 돌아간다 |
| 사용자가 없는 동안 검사 함수가 잠듦 | 하루 한 번 깨운다. [14일 안 쓰면 다음 호출이 실패](https://docs.aws.amazon.com/lambda/latest/dg/configuration-vpc.html)한다 |

## 세부 계획

### 배포 순서

```mermaid
flowchart LR
  A["PR 1 FE<br/>표시·배포 제외"] --> B["PR 2 infra<br/>운영 리소스"] --> C["SQL<br/>표 추가(사용자)"] --> D["PR 3·4 BE<br/>새 API·삭제·백업"] --> E["PR 5 FE<br/>새 경로로 전환"] --> F["일주일 관찰"] --> G["PR 6 FE·PR 7 BE<br/>옛 경로 제거"]
```

| 순서 | 끝난 뒤 사용자에게 보이는 변화 | 되돌리는 방법 |
|---|---|---|
| PR 1 FE | SVG를 새로 올릴 수 없다 | PR 되돌리기 |
| PR 2 infra | 없음 | 아직 쓰는 곳이 없다. 운영 리소스는 되돌려도 남으므로(Retain) 지울 때는 따로 지운다 |
| SQL | 없음 | `drop table uploaded_images` |
| PR 3·4 BE | 없음 | PR 되돌리기. 전환 뒤라면 PR 5를 먼저 되돌린다 |
| PR 5 FE | 새 방식으로 올린다. 안내 문구가 바뀐다 | PR 되돌리기. 이미 올린 이미지는 PR 1·4 덕분에 계속 보이고 지워진다 |
| PR 6·7 | 없음 | PR 되돌리기 |

### DB(사용자가 실행)

기존 표는 바꾸지 않는다. 댓글 본문과 `members.image`에는 지금처럼 주소를 저장한다.

```sql
CREATE TABLE IF NOT EXISTS uploaded_images (
    id           UUID        NOT NULL, -- 공개 주소의 파일 이름
    member_id    UUID        NOT NULL,
    status       VARCHAR(20) NOT NULL, -- PENDING, READY, REJECTED
    reason       VARCHAR(40),          -- NOT_IMAGE, TOO_LARGE, TOO_MANY_PIXELS, TOO_MANY_FRAMES, TOO_SLOW
    created_at   TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMPTZ,
    CONSTRAINT pk_uploaded_images PRIMARY KEY (id),
    CONSTRAINT fk_uploaded_images_member FOREIGN KEY (member_id) REFERENCES members (id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_uploaded_images_created ON uploaded_images (created_at);
ALTER TABLE uploaded_images ENABLE ROW LEVEL SECURITY;
```

### API

| 요청 | 응답 |
|---|---|
| `POST /upload/image` `{contentType, size}` | 201 `{uploadId, uploadUrl}`. 주소는 10분 유효 |
| `POST /upload/image/{uploadId}/complete` | `{status: "PROCESSING"}` 또는 `{status: "READY", publicUrl}`. 남의 것이면 404 |

| 오류 코드 | 언제 |
|---|---|
| 400 `INVALID_IMAGE` | 이미지가 아니거나 깨졌다 |
| 400 `IMAGE_TOO_LARGE` | 10MB를 넘는다 |
| 400 `IMAGE_TOO_COMPLEX` | 총 픽셀이 5천만을 넘거나 처리에 40초를 넘긴다 |
| 400 `IMAGE_TOO_MANY_FRAMES` | 장면이 1,000개를 넘는다 |
| 429 `UPLOAD_LIMIT_PER_MINUTE` + `Retry-After` | 1분에 10장을 넘었다 |
| 429 `UPLOAD_LIMIT_PER_HOUR` + `Retry-After` | 한 시간에 30장을 넘었다 |

### 안내 문구

댓글은 버튼 위 안내에, 프로필 사진은 토스트에 나온다. 댓글 수정·프로필 사진은 "등록" 대신 "저장"으로 끝난다.

| 상황 | 지금 | 바뀐 뒤 |
|---|---|---|
| 1분에 10장 초과 | 이미지를 짧은 시간에 너무 많이 올려 잠시 막혔어요. 약 1분 뒤 다시 등록해주세요. | 이미지를 한꺼번에 많이 올려 잠시 멈췄어요. 1분에 10장까지 올릴 수 있어요. 약 40초 뒤 다시 등록해주세요. |
| 한 시간에 30장 초과 | 위와 같은 문구(약 23분 뒤) | 이미지는 한 시간에 30장까지 올릴 수 있어요. 약 23분 뒤 다시 등록해주세요. |
| 우리 서버가 바쁨 | 이미지를 너무 많이 올렸다고 안내한다(사용자 탓이 아닌데도) | 지금 요청이 많아 이미지를 올리지 못했어요. 잠시 후 다시 등록해주세요. |
| 이미지가 아닌 파일 | 올릴 수 없는 형식의 이미지가 있어요. … | 2번째 이미지는 올릴 수 없는 파일이에요. JPG·PNG·GIF·WEBP·AVIF만 올릴 수 있어요. |
| 장면이 너무 많은 GIF | 구분하지 않음 | 2번째 이미지는 장면이 너무 많아요. 1,000장면까지 올릴 수 있어요. |
| 너무 크거나 복잡함 | 구분하지 않음 | 2번째 이미지는 크기가 너무 커요. 크기를 줄이거나 빼고 다시 등록해주세요. |
| 검사가 60초 넘게 안 끝남 | 이미지 저장소가 잠시 불안정해요. | 이미지 확인이 늦어지고 있어요. 잠시 후 다시 등록해주세요. |

- 남은 시간은 서버가 준 `Retry-After`로 쓴다. 1분 미만이면 10초 단위로, 그 이상이면 분 단위로 올림한다.
- 순번은 첨부가 두 장 이상일 때만 붙인다. 한 장이면 "이 이미지는"으로 쓴다. 댓글을 고칠 때는 이미 있던 이미지까지 합쳐 화면에 보이는 순서로 센다.
- 입력한 글과 첨부는 지금처럼 그대로 남는다.

### PR 1 — FE: 새 주소를 볼 준비

| 위치 | 변경 내용 |
|---|---|
| `src/shared/config/image-format.ts`, `texts.ts` | SVG를 올릴 수 있는 형식에서 뺀다. 본문에 링크로 넣은 SVG는 계속 보인다 |
| `src/shared/lib/image/resizeImage.ts`, `useImageAttachments.ts` | 쓰이지 않게 되는 `normalizeSvgDimensions`를 지운다 |
| `src/shared/lib/image/supabaseImage.ts` | `/uploads/<id>.webp`를 화면 크기에 맞는 사본(`_800`·`_160`) 주소로 바꾼다. Supabase 주소는 지금처럼 바꾼다 |
| `.github/workflows/deploy.yml` | `s3 sync --delete`에서 `uploads/*`를 제외한다(`og-thumbnails/*`와 같은 방식) |

### PR 2 — infra: 운영 리소스

| 위치 | 변경 내용 |
|---|---|
| `lib/image-upload.ts`, `lib/baseline-stack.ts` | 격리 버킷·VPC·검사 함수를 운영에도 만든다. 버킷에 사이트 주소의 PUT만 허용하는 CORS를 넣는다. 재시도는 한 번으로 줄인다 |
| `lib/baseline-stack.ts` `ApiRole` | 격리 버킷 `incoming/` 쓰기, `processed/` 읽기·목록, FE 버킷 `uploads/` 쓰기·삭제 |
| `lib/baseline-stack.ts` | 검사 함수 오류 알람 하나, 하루 한 번 깨우는 규칙 하나 |
| `functions/image-processor/process.mjs` | 전체 40초 상한. 넘으면 `TOO_SLOW`로 거절한다 |
| `functions/image-processor/pretest/` | 측정 함수 둘과 관련 리소스를 지운다 |
| `lib/access.ts`, `scripts/drift-check.sh` | 차이 검사 역할에 새 리소스 종류(VPC, DNS Firewall, S3 알림)의 읽기 권한을 준다 |
| `test/guards.test.ts`, `README.md` | "운영에 만들지 않는다" 검사를 지우고, 외부 출구가 없고 버킷이 비공개인지 보는 검사로 바꾼다. 리소스 표를 고친다 |

운영에 실제로 만들기 전 확인: CI 요약 "운영과의 차이"가 **추가만** 있고 교체·삭제가 없어야 한다. 있으면 멈춘다.

### PR 3 — BE: 새 API

시제품 브랜치 `proto/image-upload`를 바탕으로 다시 만든다.

| 위치 | 변경 내용 |
|---|---|
| `domain/upload/ImageUpload*.kt`, `TableUploadedImage.kt`, `UploadedImageRepository.kt` (신규) | 위 API. 1분 제한을 한 시간 제한보다 먼저 센다 |
| `infra/aws/S3ImageStorage.kt`, `global/storage/ImageStorage.kt` (신규) | 격리 버킷과 사이트 버킷을 다룬다. 보관 기간을 위 결정대로 넣는다 |
| `global/exception/` | 위 오류 코드. 다른 API의 `RATE_LIMIT_EXCEEDED`는 그대로 둔다 |
| `LambdaHandler.kt`, `application.yml` | 운영에서만 S3를 쓰게 켠다 |
| `sql/create_uploaded_images.sql`, 테스트 `schema.sql` | 위 표 |

### PR 4 — BE: 삭제·정리·백업

| 위치 | 변경 내용 |
|---|---|
| `domain/comment/CommentService.kt` | 우리 이미지인지 볼 때 새 주소도 인정한다. 댓글을 지우거나 고치면 새 이미지의 사본 3개와 기록을 함께 지운다 |
| `domain/upload/OrphanImageGcService.kt` | 하루 지난 기록 중 아무도 쓰지 않는 것, `PENDING`·`REJECTED`로 남은 것을 지운다. 지금의 안전장치(참조 0건이면 중단, 한 번 500개, 90초)를 함께 쓴다 |
| `.github/workflows/db-backup.yml` | 새 주소의 원본(`<id>.webp`)도 백업한다. 사본은 원본에서 다시 만들 수 있어 뺀다 |

### PR 5 — FE: 전환

| 위치 | 변경 내용 |
|---|---|
| `src/shared/lib/upload/uploadImageAndGetUrl.ts`, `shared/api/upload.api.ts` | 새 API로 올리고 끝날 때까지 확인한다. 확인 요청이 한 번 실패해도 이어서 확인한다 |
| `src/entities/comment/api/comment.api.ts` | 줄이기만 두 장씩 하고, 올리기와 확인은 함께 진행한다. 다섯 장의 기다림이 세 번 쌓이지 않는다 |
| `src/shared/utils/error.util.ts`, `common.type.ts`, `error-code.ts`, `texts.ts` | 위 안내 문구. 제한 코드일 때만 "많이 올렸다"고 안내한다 |
| `src/features/comment/{create,update}/hooks`, 프로필 사진 | 통과한 이미지를 기억했다가 다시 등록할 때 쓴다. 등록에 성공하면 비운다 |
| `src/shared/api/generated/` | BE 스펙을 다시 받아 생성한다 |
| `scripts/inject-csp.js` | `connect-src`에 격리 버킷 주소를 더한다 |
| 테스트 4개 파일 | 옛 업로드 방식을 가정한 13개를 새 방식에 맞게 다시 쓴다. 요구가 바뀐 경우라 기대값을 바꾸고 보고에 따로 적는다 |

### PR 6·7 — 일주일 관찰 뒤 옛 경로 제거

`/upload/signed-url`과 FE의 Supabase 업로드 코드, CSP 항목을 지운다. 옛 이미지 36장의 표시·삭제·백업 코드는 남긴다.

### 문서(각 PR에 함께)

- FE: `docs/DECISIONS.md`(검토한 대안과 이유), `COMMENT.md` 실패 안내 표, `DEPLOY.md`, `SYSTEM-ARCHITECTURE.md`, `CHANGELOG.md`. 0단계 계획과 이 계획을 `docs/plans/`에 넣고 `pnpm docs:index`를 돌린다.
- BE: `TRAFFIC-MANAGEMENT.md`(한도 표), `BE-ARCHITECTURE.md`, `DATA-PROTECTION.md`, `ACCOUNT-DELETION.md`, `DEPLOY.md`.

## 영향 범위

- **바뀌는 것**: 댓글 이미지(등록·답글·수정)와 프로필 사진 올리기. 올린 뒤 검사를 기다리는 시간이 장당 약 2초 더해진다(기다리는 화면은 지금 방식 유지).
- **바꾸지 않는 것**: 이미 올라간 이미지, 글의 링크 썸네일, WAF, `link-sphere-api` 함수 설정, 기존 DB 표.
- **비용**: DNS Firewall 월 1센트 미만(승인됨). 그 밖의 새 리소스는 지금 사용량에서 무료 범위로 추정한다. 첫 달 청구서로 확인한다.

## 검증 방법

- 저장소마다 CI와 같은 검사를 돌린다. FE `pnpm check`·`pnpm test`·`pnpm test:e2e`, BE `./gradlew ktlintCheck test integrationTest`, infra `pnpm type-check`·`pnpm test`·`pnpm synth`.
- 안내 문구는 표의 상황마다 테스트를 둔다. 제한은 10장까지 통과하고 11번째가 429인지, 막힌 시도가 한 시간 몫을 쓰지 않는지 본다.
- 새 테스트는 구현을 일부러 깨서 실패하는지 한 번 확인한다.
- FE PR은 폰·데스크톱 화면을 녹화해 보여 드린다. 제한·거절 안내도 모킹으로 재현한다.
- PR 5 배포 뒤 확인할 것
  - 운영에 진짜 이미지와 이름만 바꾼 HTML을 하나씩 올린다(사용자 계정이 필요해 사용자가 한다. 순서는 그때 드린다).
  - `/uploads/` 응답의 형식과 보관 기간을 본다.
  - FE를 한 번 더 배포해도 이미지가 남는지 본다.
- **완료 조건**: 가짜 파일이 운영에서 거절되고 공개 주소가 생기지 않는다. 일주일 동안 `uploaded_images` 완료 시간의 95%가 5초 이내이고, 검사 함수 오류 알람과 API 동시 실행 초과가 0건이다.

## 남은 것

- (사용자) PR마다 병합 승인, 표 추가 SQL 실행, 전환 뒤 실제 업로드 두 번.
- (나) 구현과 배포 확인, 일주일 관찰 뒤 PR 6·7.
- 0단계에서 잴 수 없었던 것: 실제 폰 통신 환경, API와 검사 함수가 동시 실행 자리를 나눠 쓰는 영향. 일주일 관찰로 본다.
- 이번에 하지 않는 것: 이미 올라간 36장을 다시 그리기, 프로필 사진에 외부 주소를 넣을 수 있는 문제(`MemberService.kt`가 주소를 검사하지 않는다), Lambda 동시 실행 한도 올리기.
