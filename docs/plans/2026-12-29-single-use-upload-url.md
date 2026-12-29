# 이미지 업로드 주소를 한 번만 쓰게 하기

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #907 · 2026-12-29 대조 · 이탈 1 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 대조 범위: Phase 2(FE PR)만 대조함. Phase 1은 infra PR 75에서 대조함(이탈 0 · 미구현 0). Phase 3은 BE PR에서 대조함
- 이탈(공개 저장소): 이 사본의 Context 첫 문단과 "남은 것" 첫 줄에서 고치기 전 문제를 설명한 문장을 줄여 씀. 결정과 할 일은 원문 그대로임
- 계획에 없던 변경(보강): `docs/SERVICE-GLOSSARY.md`의 "서명 URL" 설명에 한 번만 올린다는 말을 더함

<!-- plan-result:end -->

> 이미지를 올릴 임시 주소 하나로 한 번만 올릴 수 있게 한다. 화면과 걸리는 시간은 그대로다. OWASP 점검 후속(심각도 "하")의 세 번째 항목이다.

## Context

이미지를 올릴 때 서버는 10분 동안 쓸 수 있는 임시 주소를 준다. 회원당 1분 10장, 한 시간 30장 한도는 **주소를 줄 때** 센다. 한도가 실제로 올린 횟수와 늘 같도록 주소 하나로 한 번만 올릴 수 있게 한다.

```mermaid
sequenceDiagram
    participant FE as 브라우저
    participant BE as 서버
    participant Q as 격리 버킷(S3)
    participant P as 검사 함수
    FE->>BE: 올릴 주소 주세요 (여기서 한도를 셈)
    BE-->>FE: 임시 주소 (10분, 이미 있으면 거절하는 조건 포함)
    FE->>Q: 첫 번째 올리기
    Q-)P: 알림, 검사 1번
    FE->>Q: 같은 주소로 두 번째 올리기
    Q-->>FE: 412 거절. 저장도 검사도 하지 않음
```

### 확인한 사실

| 사실 | 확인 방법 |
| --- | --- |
| 임시 주소의 서명에는 형식과 크기만 묶여 있다 | BE `S3ImageStorage.createUploadUrl` |
| 격리 버킷에 파일이 생길 때마다 검사 함수가 돈다. 이름은 업로드마다 새로 만든 id다 | infra `lib/image-upload.ts`(`s3:ObjectCreated:*`) |
| API 역할은 격리 버킷의 파일을 지울 수 없고, 버킷은 하루 뒤 비운다. 주소가 살아 있는 10분 안에 자리가 다시 비지 않는다 | infra `test/guards.test.ts`, `lib/image-upload.ts` |
| 화면은 주소 하나로 한 번만 올린다. 실패하면 새 주소를 받는다 | FE `uploadImageAndGetUrl.ts`의 `upload` |
| 버킷의 CORS(다른 사이트에서 온 브라우저 요청을 허락하는 설정)는 `content-type` 헤더만 받는다 | 운영 설정 조회(2026-12-29) |
| 설치된 AWS SDK 2.61.4에 `PutObjectRequest.ifNoneMatch`가 있다 | `javap` |

### 기준

- 국내: KISA 「주요정보통신기반시설 기술적 취약점 분석·평가 방법 상세가이드」(2026) 777쪽 "자동화 공격"은 되풀이하는 요청이 자원을 고갈시킬 수 있다며, _"특정 프로세스에 대한 대량 사용을 통제하는 로직을 구현"_ 하라고 한다.
- AWS: 임시 주소는 [만료될 때까지 여러 번 쓸 수 있다](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html). `If-None-Match: *`를 실은 요청은 [같은 이름이 있으면 412로 실패하고, 겹쳐 보내면 먼저 끝난 하나만 성공한다](https://docs.aws.amazon.com/AmazonS3/latest/userguide/conditional-writes.html). 둘을 함께 쓰는 예는 AWS 문서에서 찾지 못해 실제 S3에서 시험한다.

## 대화와 달라진 점

- 배포 영향: 대화에서는 순서대로 내보내면 업로드가 끊기지 않는다고 했는데, 마지막 BE 배포 때 열어 둔 옛 화면에서는 새로고침 전까지 이미지 올리기가 실패한다. 답(질문 12-29 "달라진 점"): 같은 날 이어서 내보낸다.

## 판단이 필요했던 항목

### 사용자가 정한 것 (질문 카드 2026-12-29)

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 막는 범위 | 주소를 한 번만 쓰게 한다 | 검사의 동시 실행까지 제한하려면 대기열(SQS)을 새로 두어야 하고, 여러 장을 올리면 더 기다린다. 이용자가 늘거나 429 알람이 울리면 다시 본다 |
| 내보내는 때 | FE 배포를 확인하고 같은 날 BE를 내보낸다 | 하루 두면 옛 탭이 줄지만 없어지지 않고, 그만큼 늦게 막힌다 |
| 실제 S3 시험 | BE 병합 전에 사용자가 CloudShell에서 한 번 실행한다 | 로컬 키는 조회 전용이고, 테스트는 S3를 흉내 낸 서버로 돈다 |

### Claude가 정한 것

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 막는 자리 | `If-None-Match: *`를 서명에 묶는다. 헤더를 빼면 403, 두 번째면 412 | 검사 함수가 "이미 처리했나"를 보는 방법은 함수가 먼저 돌아 자리를 쓴다. 만료를 줄이는 방법은 횟수를 막지 못하고 느린 통신에서 실패한다 |
| 헤더를 화면에 알리는 법 | FE가 늘 같은 값을 보낸다. API 응답은 그대로 둔다 | 응답에 헤더 목록을 싣는 방법은 값이 하나뿐이라 필요 없다. 서명에 없는 이 헤더를 먼저 보내도 되어 FE를 앞서 내보낼 수 있다(서명은 `x-amz-` 헤더만 빠짐없이 요구한다. 배포 뒤 업로드로 확인) |
| 412를 받은 화면 | 따로 다루지 않는다. 지금의 업로드 실패 안내가 뜨고, 다시 누르면 새 주소로 올린다 | 정상 화면은 같은 주소로 두 번 보내지 않는다 |
| 검사 결과를 다시 읽는 코드 | `ImageUploadService.finish`는 그대로 두고 주석의 이유만 고친다 | S3 알림은 [같은 것이 두 번 올 수 있어](https://docs.aws.amazon.com/AmazonS3/latest/userguide/EventNotifications.html) 결과 파일이 다시 쓰일 수 있다 |
| 새로 만드는 함수 | 없음 | `createUploadUrl`과 `putImage`에 한 줄씩 더한다 |

### 위험 관리

| 위험 | 막는 방법 |
| --- | --- |
| 순서가 바뀌면 이미지 올리기가 모두 실패한다 | infra → FE → BE로 내보내고, 앞 단계가 운영에 적용된 것을 본 뒤 다음을 병합한다. 글과 댓글 쓰기는 영향이 없다 |
| 되돌릴 때도 순서가 있다 | BE를 먼저 되돌린다. BE `docs/DEPLOY.md` 15장에 적는다 |
| 공개 저장소에 고치기 전 문제가 드러난다 | 자세한 영향과 재현 방법은 대화에만 적는다. FE와 BE를 같은 날 내보낸다 |

## 세부 계획

DB 구조와 API 응답은 바뀌지 않는다.

### Phase 1. infra PR

| 위치 | 변경 내용 |
| --- | --- |
| `lib/image-upload.ts` | 격리 버킷 CORS의 `allowedHeaders`에 `if-none-match`를 더함 |
| `test/guards.test.ts` | "사이트 주소에서 올리기만 된다"에 받는 헤더 두 개를 고정 |
| `README.md` "이미지 업로드 검사" | 주소를 한 번만 쓰는 것과 헤더가 필요한 까닭 |

### Phase 2. FE PR

| 위치 | 변경 내용 |
| --- | --- |
| `src/shared/image/upload.api.ts` | `putImage`가 `If-None-Match: *`를 함께 보냄. 주석 갱신 |
| `src/shared/image/upload.api.test.ts` | 올리는 요청에 이 헤더가 있는지 확인 |
| `docs/COMMENT.md` §5, `docs/MYPAGE.md`, `docs/VERSION-COMPATIBILITY.md` | 업로드 흐름 설명과 배포 순서 |
| `CHANGELOG.md`, `docs/PLANS-INDEX.md`(`pnpm docs:index`), `docs/plans/2026-12-29-single-use-upload-url.md`(신규) | 변경 이력, 색인, 이 계획의 사본 |

### Phase 3. S3 시험과 BE PR

| 위치 | 변경 내용 |
| --- | --- |
| `infra/aws/S3ImageStorage.kt` | `createUploadUrl`의 요청에 `ifNoneMatch("*")` |
| `global/storage/ImageStorage.kt`, `domain/upload/ImageUploadService.kt` | 주석만 갱신 |
| `domain/upload/ImageUploadController.kt` | API 설명에 한 번만 쓸 수 있다는 것과 보내야 할 헤더 |
| `ImageUploadIntegrationTest.kt` | 아래 "검증 방법" 1. 올리는 도우미 함수가 헤더를 보내게 함(기존 기대값은 그대로) |
| `docs/TRAFFIC-MANAGEMENT.md` 7-1, `docs/DEPLOY.md` 15장 | 한도가 세는 것, 배포와 되돌리기 순서 |
| `CHANGELOG.md`, `docs/plans/2026-12-29-single-use-upload-url.md`(신규) | 변경 이력, 이 계획의 사본 |

### Phase 4. 마무리

PR마다 `plan-verifier`로 대조하고, CI 통과 뒤 병합 승인을 따로 받는다. 배포를 확인하면 워크트리를 정리하고 점검 메모를 갱신한다.

## 영향 범위

- **회원**: 댓글 이미지와 프로필 사진을 올리는 화면은 그대로다. BE 배포 때 열어 둔 옛 화면은 새로고침해야 이미지가 올라간다.
- **API**: 응답은 그대로다. `POST /upload/image`가 주는 주소에 올릴 때 `If-None-Match: *`가 필수가 된다.
- **바꾸지 않는 것**: 업로드 한도(1분 10장, 한 시간 30장), 주소의 10분 만료, 검사 함수, CloudFront WAF 규칙, 관리자 사이트(이미지를 올리지 않는다).

## 검증 방법

1. **BE 테스트**: 고치기 전에 실패하는 것을 먼저 본다. 같은 주소로 두 번 올리면 200 다음 412이고 처음 파일이 남는다. 헤더 없이 올리면 403이다. 흉내 서버(versitygw)가 이 조건을 지원하지 않으면 서명에 든 헤더 이름을 확인하고 그 한계를 보고한다.
2. **FE·infra 테스트**: 새 기대값이 고치기 전에 실패하는지 본다. FE는 `pnpm type-check`, `pnpm test:related`, `pnpm lint`, `pnpm check:docs`, infra는 `pnpm type-check`, `pnpm test`, `pnpm synth`와 CI의 "운영과의 차이"(버킷 CORS 한 줄, 교체 없음)를 본다.
3. **infra 배포 뒤**: 운영 버킷에 사전 확인 요청(`OPTIONS`)을 보내 헤더가 허용되는지 본다. 파일은 올라가지 않는다.
4. **실제 S3 시험(사용자, BE 병합 전)**: 서울 시험용 버킷에서 첫 번째 200, 두 번째 412, 헤더 없이 403이 나와야 BE를 병합한다. 다르게 나오면 멈추고 보고한다.
5. **BE 전체**: `./gradlew ktlintFormat check integrationTest shadowJar`, `GATE=1 ./scripts/serving-path-experiment/run.sh`.
6. **배포 뒤**: 배포 성공, health `UP`, 배포 전후 ERROR 로그를 본다.

### 완료 조건

위 1~6을 모두 확인한다. 운영에서 이미지가 평소처럼 올라가는지는 FE 배포 뒤와 BE 배포 뒤에 한 장씩 올려 보기를 사용자에게 부탁하고, 업로드 기록이 `READY`인지 읽기 전용으로 확인한다.

## 남은 것

- 한 회원이 동시에 맡기는 검사 수는 따로 제한하지 않는다. 429 알람(`link-sphere-api-throttles`)이 울리면 대기열이나 계정의 동시 실행 한도 올리기를 다시 검토한다.
- BE의 API 설명이 FE보다 늦게 바뀌므로 FE의 스펙 사본은 다음에 받을 때 맞춘다. 바뀌는 것은 설명 글뿐이다.
