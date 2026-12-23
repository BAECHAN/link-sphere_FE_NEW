# 이미지 업로드 보안 강화 — 0단계 사전 시험

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(.claude/CLAUDE.md "계획과 PR 본문"). 아래는 승인된 계획 원문 -->

## 구현 결과

> infra #50·#53·#54 · 2026-12-15 측정 완료 · 잰 값은 [본 구현 계획](./2026-12-15-image-upload-main.md) "0단계에서 잰 값"

- 통과 기준을 모두 채웠다. 첫 측정은 두 가지가 미달이었다 — 큰 GIF 처리(23.6초, 기준 20초)와 VPC 안에서 바깥 이름 조회가 되는 것
- 이탈(사용자 승인 12-15): 미달을 고치려고 DNS Firewall, 총 픽셀 상한 5천만, 장면 수 상한 1,000, 움직이는 이미지의 빠른 압축을 더하고 두 번 더 쟀다
- 미룸: 14일 방치, 실제 폰 통신 환경, API와 동시 실행 자리를 나눠 쓰는 영향은 본 구현 뒤 일주일 관찰로 본다
- FE·BE 시제품은 병합하지 않았다
- 대체됨(일부): infra #72(2026-12-23) — 움직이는 이미지의 빠른 압축(`effort` 2)을 3으로 올렸다. 2에서는 libwebp 1.6.0의 버그([고친 커밋](https://github.com/webmproject/libwebp/commit/525a9d6b665a))로 그리는 도중의 시간 제한이 가끔 걸리지 않는다. 원인과 측정값은 그 PR 본문에 있다. 압축이 1.3~1.6배 느려져 가장 불리한 GIF는 18.2초에서 약 29초로 추정되고, 20초 기준을 넘는 것은 사용자가 승인했다(Lambda에서 다시 재지는 않았다). 고친 libwebp가 든 sharp로 올리면 2로 되돌린다

<!-- plan-result:end -->

> **이번에 승인받는 것은 0단계(사전 시험)뿐이다.** 시제품을 만들어 숫자와 화면을 보고, 그 결과로 본 구현 계획을 확정해 따로 승인받는다. 운영 서비스·운영 DB·운영 저장소는 바뀌지 않는다.

## Context

**지금은 이름만 바꾼 파일이 그대로 공개된다.** 네 곳 모두 파일 내용을 보지 않는다(코드로 확인했고, 운영에 가짜 파일을 올려 보지는 않았다).

| 지점 | 지금 보는 것 |
|---|---|
| FE `useImageAttachments.ts`·`useUpdateAccount.ts` | 브라우저가 확장자로 정한 `File.type` |
| FE `resizeImage.ts` | 해독에 실패하면 원본을 그대로 올린다 |
| BE `UploadService.kt` | 확장자 글자 |
| Supabase Storage | 보내온 `Content-Type` 글자 |

만들려는 구조는 아래와 같다. 나중에 운영 서버를 만들 때 본보기로 쓸 구조라서, 사용량이 적어도(이미지 36장) 업계 권장 방식을 따른다.

```mermaid
flowchart LR
  U[브라우저] -->|"1. 업로드 주소 요청"| BE[BE]
  BE -->|"기록: PENDING"| DB[("uploaded_images")]
  U -->|"2. 파일 PUT"| Q[("격리 S3<br/>비공개")]
  Q -->|"3. S3 알림"| P["검사 함수<br/>외부 통신 없음"]
  P -->|"4. 새로 그린 webp 또는 거절"| Q
  U -->|"5. 끝났나요? 반복 확인"| BE
  BE -->|"6. 결과만 복사"| S[("사이트 S3 uploads/")]
  BE -->|"기록: READY·REJECTED"| DB
  S --> CF[CloudFront] --> U
```

**왜 시험부터 하나.** 첫 계획은 문서와 코드만 읽고 세웠다. 처리 시간, S3 알림 지연, 첫 실행 시간, 화질은 만들어 보지 않으면 알 수 없고, 기준에 못 미치면 설계가 바뀐다(사용자 지적 12-15).

```mermaid
flowchart LR
  A["0-1 Mac<br/>검사 함수·DB·화면"] --> B["0-2 서울 시험 환경<br/>실제 AWS 측정"] --> C{"통과 기준"}
  C -->|통과| D["본 구현 계획 확정<br/>따로 승인"]
  C -->|미달| E["설계 수정"] --> A
```

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
|---|---|---|
| 진행 방식 | 사전 시험 → 결과 보고 → 계획 확정(사용자 지적 12-15) | [Design Docs at Google](https://www.industrialempathy.com/posts/design-docs-at-google/)도 설계가 구현 가능함을 보여 주는 시제품을 연결하라고 한다 |
| 시험 범위 | Mac + 서울 시험 환경(사용자 선택 12-15) | Mac만으로는 S3 알림 지연, 첫 실행 시간, 외부 접속 차단을 잴 수 없다 |
| DB | 업로드 기록 표 하나 추가(사용자 선택 12-15) | [Mastodon](https://github.com/mastodon/mastodon/blob/main/db/schema.rb)·[Rails](https://github.com/rails/rails/blob/main/activestorage/db/migrate/20170806125915_create_active_storage_tables.rb)·[Discourse](https://github.com/discourse/discourse/blob/main/app/models/upload.rb)가 모두 업로드 표를 둔다. 변경 없음은 거절 비율과 처리 시간을 조회할 수 없어 기각. 댓글과 이미지까지 표로 잇는 안은 기존 댓글 이전이 필요해 기각 |
| 검사 시작 방법 | S3 알림 + 상태 확인(사용자 선택 12-15) | [X](https://docs.x.com/x-api/media/quickstart/media-upload-chunked)·[Shopify](https://shopify.dev/docs/apps/build/product-merchandising/products-and-collections/manage-media) 방식. BE가 직접 부르는 안은 AWS가 [일반적으로 피할 패턴](https://docs.aws.amazon.com/lambda/latest/dg/concepts-event-driven-architectures.html)으로 본다. 0-2에서 시간이 미달이면 다시 비교한다 |
| 외부 통신 | 차단 + 매일 깨우기(사용자 선택 12-15) | [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Document_and_Media_Rendering_Cheat_Sheet.html) 권고. VPC 함수는 [14일 안 쓰면 다음 호출이 실패](https://docs.aws.amazon.com/lambda/latest/dg/configuration-vpc.html)한다 |
| 검사 코드 위치 | infra 저장소(사용자 선택 12-15) | [CDK 모범 사례](https://docs.aws.amazon.com/cdk/v2/guide/best-practices.html). 11-16 "앱과 함께 바뀌는 코드는 앱 저장소" 원칙의 예외다 |
| SVG / 백신 | SVG 중단(사용자 선택 12-15), 백신 제외(비용) | 10-05의 SVG 지원 결정을 뒤집는다. 본문에 링크로 넣은 외부 SVG는 계속 보인다 |
| 이름만 틀린 진짜 이미지, AVIF | 지금처럼 받는다 | [WordPress](https://github.com/WordPress/WordPress/blob/master/wp-includes/functions.php)·[Discourse](https://github.com/discourse/discourse/blob/main/lib/upload_creator.rb)도 받는다 |

### 뒤집힌 전제

| 발견 | 그래서 바뀐 것 |
|---|---|
| 첫 계획은 DB를 바꾸지 않는다고 정하고 묻지 않았다 | 세 안을 비교해 사용자가 골랐다 |
| 10-05 계획에서 고른 업로더 기록 표가 운영 DB에 없다 | 이번 표가 그 역할도 맡는다 |
| 운영(도쿄) Lambda 동시 실행 한도는 10개다. 서울도 10개이고 리전마다 따로 센다 | 서울 시험은 운영 자리를 쓰지 않는다. 본 구현에서는 회원당 1분 10장 제한을 둔다 |
| 매일 백업은 Supabase 주소만 챙기고, FE 배포는 모르는 파일을 지운다 | 본 구현에 백업 추가와 `uploads/` 제외를 넣는다 |

## 만들어질 모습(시제품이 검증할 초안)

### DB

기존 표는 바꾸지 않는다. 댓글 본문과 `members.image`에는 지금처럼 주소를 저장한다.

```sql
create table uploaded_images (
  id           uuid primary key,           -- 공개 주소의 파일 이름. 앱이 만든다
  member_id    uuid not null references members(id) on delete cascade,
  status       varchar(20) not null,       -- PENDING, READY, REJECTED
  reason       varchar(40),                -- NOT_IMAGE, TOO_LARGE, TOO_MANY_PIXELS
  created_at   timestamptz not null default now(),
  completed_at timestamptz
);
create index on uploaded_images (created_at);
alter table uploaded_images enable row level security;  -- 기존 표와 같은 방식
```

| 순간 | 기록 |
|---|---|
| 업로드 주소 발급 | `PENDING` 한 줄 추가 |
| 완료 확인 | `READY` 또는 `REJECTED`와 완료 시각 |
| 고아 이미지 정리(4일마다) | 쓰이지 않는 파일을 지울 때 그 줄도 지운다. 하루 지난 `PENDING`도 지운다 |
| 회원 탈퇴 | 회원 줄을 지우지 않고 익명으로 바꾸므로 기록도 남는다. 파일이 지워질 때 함께 사라진다 |

되돌리기는 `drop table uploaded_images`다. 다른 표가 이 표를 가리키지 않는다.

### API

| 요청 | 응답 |
|---|---|
| `POST /upload/image` `{contentType, size}` | `{uploadId, uploadUrl}`. 주소는 10분 유효 |
| `POST /upload/image/{uploadId}/complete` | `{status: "PROCESSING"}` 또는 `{status: "READY", publicUrl}`. 거절이면 400 `INVALID_IMAGE`, 남의 것이면 404 |

### 코드

```ts
// FE — 지금은 올리면 바로 주소를 쓴다. 바뀐 뒤에는 검사가 끝나야 주소를 받는다.
const { uploadId, uploadUrl } = await uploadApi.createUpload({ contentType: file.type, size: file.size });
await uploadApi.put(uploadUrl, file);
return await waitUntilReady(uploadId); // 1·1·2·3·5초 간격, 최대 60초
```

```js
// 검사 함수(신규) — 이름이 아니라 내용으로 판정하고, 새로 그린 파일만 남긴다.
const image = sharp(bytes, { animated: true, limitInputPixels: MAX_PIXELS });
const { format } = await image.metadata();
if (!ALLOWED.includes(format)) return reject('NOT_IMAGE');
await save(await image.rotate().resize(1600, 1600, FIT_INSIDE).webp().toBuffer());
```

## 세부 계획 — 0단계(이번 승인 범위)

### 0-1. Mac에서 시제품

모두 워크트리의 시제품 브랜치에서 하고 병합하지 않는다.

| 위치 | 하는 일 |
|---|---|
| infra `functions/image-processor/` | 검사 함수를 만들고 [AWS 공식 Lambda 이미지](https://docs.aws.amazon.com/lambda/latest/dg/nodejs-image.html)(arm64)에서 돌린다. 메모리 2048MB, CPU 1.2개로 제한해 시간과 메모리를 잰다 |
| 시험 파일 | 가짜: 이름만 바꾼 HTML·실행 파일·ZIP·SVG·HEIC, 잘린 이미지, 이미지 뒤에 HTML을 붙인 파일, 픽셀 폭탄. 진짜: 다섯 형식, 확장자가 틀린 것, 위치 정보가 든 JPEG, 10MB GIF |
| 지금 쌓인 36장 | 공개 주소로 받아 새 방식으로 바꾸고, 지금 화면에 나가는 이미지와 화질·용량을 나란히 비교한다 |
| BE | 표·API·저장소 시제품. 로컬 Postgres와 S3 호환 저장소로 통합 테스트를 돌린다. 표를 더한 뒤 **지금 운영 코드**의 테스트도 그대로 통과하는지 본다 |
| FE | 기다림 2초·10초·60초와 거절 화면을 모킹으로 재현해 폰·데스크톱으로 녹화한다 |

### 0-2. 서울 시험 환경에서 측정

| 위치 | 변경 내용 |
|---|---|
| infra `lib/image-upload.ts`(신규) | 격리 버킷, 외부 출구 없는 VPC, 검사 함수. **`isTest`일 때만** 만든다 |
| infra 측정 함수(시험 단계 전용) | 시험 이미지 100장을 올리고 완료까지 걸린 시간을 로그에 남긴다. VPC 안에서 외부 주소와 다른 버킷에 접속해 막히는지도 본다 |
| infra `test/guards.test.ts` | 운영 템플릿에 새 리소스가 하나도 없는지 검사한다. Lambda 고정 검사는 `link-sphere-api`를 이름으로 찾게 하고 기대값은 유지한다 |

1. (나) infra PR을 열고 CI 요약 "운영과의 차이"가 0인지 확인한다. 0이 아니면 멈춘다.
2. (사용자) 병합을 승인한다. 병합하면 운영 단계도 돌지만 바뀌는 것은 없다.
3. (사용자) CloudShell에서 측정 함수를 한 번 부른다. 명령은 그때 붙여 넣을 수 있게 드린다. 로컬 키는 조회 전용이라 제가 부를 수 없다.
4. (나) 로그를 읽어 표로 정리한다.

### 통과 기준

숫자는 우리가 정한 기준이다. 업계 표준값이 아니다.

| 재는 것 | 어디서 | 통과 | 미달이면 |
|---|---|---|---|
| 가짜 파일 거절 / 진짜 이미지 통과 | Mac | 각각 100% | 판정을 고치고 다시 |
| 남은 위치 정보 | Mac | 0건 | 설계 수정 |
| 댓글 이미지(긴 변 1600) 처리 | Mac·서울 | 95%가 2초 이내 | 메모리를 올려 다시 |
| 10MB GIF 처리 | Mac·서울 | 20초 이내, 메모리 70% 이내 | 장면 수 제한을 제안 |
| 업로드부터 완료까지 | 서울 | 95%가 5초 이내, 최대 60초 | 직접 호출 방식과 다시 비교 |
| 쉬고 난 뒤 첫 실행 | 서울 | 5초 이내 | 깨우는 간격 조정 |
| 외부 주소·다른 버킷 접속 | 서울 | 모두 실패 | 설계 수정 |
| 선언과 다른 크기·형식 PUT | 서울 | 403 | 검사 함수에서 거절 |
| 10장 동시 업로드 | 서울 | 모두 완료, 동시 실행 수 기록 | 대기열(SQS) 추가를 제안 |
| 화질·용량, 기다리는 화면 | Mac | 사용자가 보고 판단 | 압축률·안내 수정 |
| 표 추가와 되돌리기 | Mac | 기존 테스트 통과 | SQL 수정 |

**0단계에서 잴 수 없는 것**: 14일 방치, 실제 폰 통신 환경, 100장에서 나오지 않는 드문 S3 지연, 운영 API와 동시 실행 자리를 나눠 쓰는 영향. 본 구현 배포 뒤 일주일 동안 `uploaded_images`의 두 시각과 알람으로 확인한다.

### 0단계 산출물

- 통과 기준 표에 실제 숫자를 채운 결과 보고(측정 방법과 실행 명령 포함).
- 화면 녹화와 화질 비교 화면.
- 병합하지 않은 시제품 브랜치. 만들어질 코드를 미리 볼 수 있다.
- 결과를 반영해 확정한 본 구현 계획.

## 본 구현 초안(이번 승인 범위가 아님)

0단계 결과에 따라 바뀐다. 시제품 코드를 그대로 병합하지 않고 테스트와 리뷰를 거쳐 다시 올린다.

| 순서 | 저장소 | 내용 | 되돌리는 방법 |
|---|---|---|---|
| 1 | FE | 고르는 순간 내용 확인, SVG 중단, 배포 삭제에서 `uploads/` 제외 | PR 되돌리기 |
| 2 | infra | 시험 단계의 리소스를 운영에도 적용, API 권한 추가 | API가 아직 쓰지 않아 영향 없음 |
| 3 | 운영 DB | 표 추가 SQL(사용자가 실행) | `drop table` |
| 4 | BE | 새 API를 옛 API와 함께 배포, 삭제·정리·백업이 두 저장소를 함께 다룸 | PR 되돌리기 |
| 5 | FE | 새 경로로 전환, 보안 정책(CSP)에 격리 버킷 추가 | PR 되돌리기 → 옛 경로로 복귀 |
| 6 | BE | 일주일 관찰 뒤 옛 API 제거 | PR 되돌리기 |

## 영향 범위

- **0단계에서 바뀌는 것**: 서울 시험 스택에만 리소스가 생긴다. 시험 이미지는 하루 뒤 지워진다.
- **바꾸지 않는 것**: 운영 스택, 운영 DB, 운영 저장소, FE·BE의 main, WAF, `link-sphere-api` 설정. 운영 데이터는 공개 이미지 36장을 내려받기만 한다.
- **비용**: 시험 100장 규모라 사실상 0원으로 추정한다. VPC에 요금이 드는 NAT는 만들지 않는다.
- **정리**: 본 구현으로 가지 않으면 infra PR을 되돌려 시험 리소스를 지운다.

## 검증 방법

- infra `pnpm type-check`·`pnpm test`·`pnpm synth`, BE `./gradlew ktlintCheck test integrationTest`, FE `pnpm check`·`pnpm test`.
- 검사 함수의 테스트는 판정 코드를 일부러 깨서 실패하는지 한 번 확인한다.
- 병합 뒤 서울 단계 성공, 운영 단계 변경 0건, 운영 차이 검사 통과를 확인한다.
- **0단계 완료 조건**: 통과 기준 표의 모든 칸에 잰 값과 근거(명령·로그)가 있다. 재지 못한 칸은 이유를 적는다.

## 남은 것

- (사용자) 0단계 중 infra PR 병합 승인, CloudShell 명령 실행 한 번, 화질과 기다리는 화면 판단.
- (나) 결과 보고와 본 구현 계획 확정. 그때 다시 승인받는다.
- 이번에 하지 않는 것: 이미 올라간 36장을 옮겨 다시 그리기, 아바타에 외부 주소를 넣을 수 있는 문제(`MemberService`가 받은 주소를 검사하지 않는다), Lambda 동시 실행 한도 올리기.
