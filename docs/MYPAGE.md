# 프로필 수정(계정 설정 화면 섹션) 기능

> **문서 성격**: 독립 기능 문서(서사형)
>
> **대상 독자**: 이 레포 FE를 처음 보거나 오랜만에 돌아온 개발자.
>
> **읽고 나면**: 저장 실패 시 입력값이 유지되는 방식과 닉네임 중복확인이 어떻게
> 동작하는지 이해하고, 이 폼에 필드를 추가하거나 캐시 무효화 범위를 바꿀 수 있다.
>
> **마지막 검토**: 2026-12-24 (이미지 업로드 파일 경로만. 그 전은 2026-12-23 §5의 Zod 스키마 표기만. 그 전 2026-12-21은 §5 "닉네임 형식 오류를 띄우는 시점"과 거기 딸린 §6 반환 계약·§7 수정 표·§8·§9·§10만. 그 전은 2026-12-19)

"계정 설정"(`/my/account`) 페이지 맨 위(이메일 미인증 계정이면 그 위에 이메일 인증
안내 배너 `EmailVerificationBanner`가 먼저 뜬다), 비밀번호 변경 섹션 바로 위에 있는
프로필 섹션입니다. 닉네임 변경 및 프로필 이미지(아바타) 교체를 지원합니다.
2026-09-29 전에는 Navbar 드롭다운의 "프로필 수정" 메뉴로 여는 별도 모달이었으나,
같은 페이지 섹션으로 통합됐다(배경은 `docs/DECISIONS.md` 2026-09-29 항목 참고).

## 1. 쉬운 설명

저장 버튼을 누르면 **서버 응답이 올 때까지 입력칸과 버튼이 비활성화되고,
0.5초가 넘으면 흐려지면서 버튼 라벨이 "저장 중..."으로 바뀐다.** 화면을 떠나지 않으므로(모달이 아니라
페이지 섹션) 사용자가 결과를 놓칠 일이 없다. 성공하면 서버가 돌려준 값으로
폼이 정리되고 성공 토스트가 뜬다. 실패하면 캐시만 롤백되고, **방금 입력했던
닉네임과 골랐던 이미지는 화면에 그대로 남는다** — 처음부터 다시 입력할 필요
없이 바로 고쳐서 재시도할 수 있다.

```mermaid
flowchart TD
  Enter["계정 설정 페이지 진입"] --> Pick["아바타 파일 선택<br/>즉시 미리보기 + 올리기 시작(도는 표시)"]
  Pick -->|"서버가 사진을 거절"| Reject["원래 사진으로 되돌림 + 에러 토스트"]
  Pick --> Submit["저장 버튼 클릭<br/>입력칸·버튼 비활성화<br/>0.5초 넘으면 '저장 중...'"]
  Submit --> Upload["업로드가 남았으면 그만큼만 기다림<br/>→ PATCH /auth/account"]
  Upload -->|성공| Replace["서버 응답으로 폼 reset<br/>+ 연관 캐시 무효화(§6) + 성공 토스트"]
  Upload -->|실패| Rollback["캐시만 롤백 + 에러 토스트<br/>입력값·이미지 미리보기는 그대로"]
  Rollback --> Submit
```

## 2. 전제 지식

React Hook Form·TanStack Query의 낙관적 업데이트(`onMutate`/`onError` 롤백)
기본 개념은 안다고 가정한다.

가정하지 않는 것:

- 이 레포 전반의 인증 상태 관리(로그인/로그아웃, `ProtectedRoute`) →
  `entities/auth`, `shared/store/auth.store.ts`
- 처음 나오는 용어(`NicknameStatus`, `hydratedRef` 등) → §11 용어 사전

## 3. 사용한 도구·기술

**기능 자체를 이루는 것**

- **React Hook Form + Zod** — 닉네임 필드 검증(`updateAccountSchema`)
- **TanStack Query** — 낙관적 업데이트 + 실패 롤백(`useUpdateAccountMutation`)
- **`useDebounce`** — 닉네임 중복확인 디바운스
- **Radix UI Avatar** — 아바타 이미지/이니셜 폴백

**구현·검증 과정에서 쓴 도구**: MSW(`src/mocks/handlers/account.handlers.ts`),
Vitest — §8 참고.

## 4. 왜 만들었나

사용자가 닉네임·프로필 이미지를 바꿀 수 있는 진입점이 필요했다. 처음에는
Navbar 드롭다운에서 여는 모달이었는데, 계정 설정(`/my/account`) 페이지와
진입점이 둘로 나뉘어 있었고 모달의 비동기 열림이 클릭 가드를 사실상
무력화하는 문제도 있었다. 2026-09-29에 계정 설정 페이지의 한 섹션으로
합치면서, 모달 전제 위에 지어져 있던 "즉시 닫힘 + 실패 시 재오픈" 장치도
"응답을 기다리고, 실패해도 입력값을 그대로 유지"하는 더 단순한 방식으로
바꿨다(배경은 `docs/DECISIONS.md` 2026-09-29 항목 참고).

## 5. 구조

### API 엔드포인트

| 메서드   | 경로                                | 설명                                                                                                                                         |
| -------- | ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `PATCH`  | `/auth/account`                     | 닉네임·이미지 URL 업데이트                                                                                                                   |
| `POST`   | `/upload/image`                     | 파일을 올릴 주소(`uploadId`·`uploadUrl`) 발급 — 아바타 전용이 아니라 이미지 업로드 전반이 쓰는 범용 엔드포인트(`shared/image/upload.api.ts`) |
| `POST`   | `/upload/image/{uploadId}/complete` | 검사가 끝났는지 확인. 통과하면 공개 주소(`publicUrl`)                                                                                        |
| `DELETE` | `/upload/image/{uploadId}`          | 올렸다가 다른 사진으로 바꾼 파일 지우기                                                                                                      |

**PATCH /auth/account**

```json
// Request Body
{ "nickname": "newNick", "image": "https://..." }

// Response
{
  "status": 200,
  "data": { "id": "...", "email": "...", "nickname": "newNick", "image": "https://...", ... }
}
```

**아바타 저장은 네 단계** — BE에 파일을 직접 올리는 엔드포인트는 없다(`shared/image/uploadImageAndGetUrl.ts`). 1~3단계는 사진을
고르는 순간 시작하고 4단계만 저장할 때 한다:

```json
// 1) POST /upload/image { "contentType": "image/webp", "size": 12345 }
// Response
{ "uploadId": "...", "uploadUrl": "https://..." }

// 2) uploadUrl로 파일을 격리 버킷에 직접 PUT(BE를 거치지 않음, 헤더 If-None-Match: *, 주소 하나로 한 번만)
// 3) POST /upload/image/{uploadId}/complete 를 READY가 될 때까지 반복
{ "status": "READY", "publicUrl": "https://linksphere.click/uploads/<id>.webp" }

// 4) publicUrl을 PATCH /auth/account의 image로 전송
```

검사 과정과 기다리는 방식은 [`COMMENT.md`](./COMMENT.md) §5 "올린 파일은 검사를 거쳐 공개된다"가, 미리 올리고 지우는 규칙은 같은 절의
"고르는 순간 올린다"가 정본이다.

### 저장 흐름 — 응답 대기 + 실패 시 입력값 유지

§1 순서도의 각 단계가 실제로 어떻게 구현됐는지:

1. **파일 선택 즉시 검증하고 올리기 시작**(`handleAvatarChange`) — 먼저 `isAllowedImageType`(`shared/image/imageFormat.ts`)으로
   형식을 확인해 허용 목록 밖이면 `TEXTS.validation.imageFileOnly` 토스트로 거부하고,
   이어서 `getImageFileSizeError`로 용량을 검사한다. 둘 다 통과하면
   `objectURL`로 미리보기를 만들고(`selectedAvatar` 상태 — 파일과 그 blob URL을 한
   묶음으로 둔다) `accountApi.startAvatarUpload`로 올리기 시작한다. 올리는 동안 아바타를 어둡게 덮고
   도는 표시를 보이며(`isUploadingAvatar`), 저장 버튼은 막지 않는다. 다른 파일을 고르면 앞 파일은 서버에서도
   지운다. 다른 파일을 고르거나 화면을 떠나면 effect 정리 함수(`revokeReplacedAvatarPreview`)가 앞 blob URL을
   해제한다.
   **서버가 사진을 거절하면**(이미지가 아님·너무 큼·장면 너무 많음) 원래 사진으로 돌아가고 이유를 토스트로 알린다
   (`notifyRejectedAvatar`). 형식이 틀린 파일을 골랐을 때와 같은 결과다. 저장하던 중에 거절되면 저장 실패 토스트와
   `id`가 같아 하나만 보인다. 연결 끊김·한도처럼 잠깐의 실패는 알리지 않고 저장할 때 다시 올린다.
2. **제출**(`onSubmit`) — `updateAccount({ nickname, image, file, previewUrl },
{ onSuccess, onError })`를 호출한다. 페이지를 떠나지 않으므로 콜백을
   `mutate()` 호출부에 직접 넘겨도 안전하다(컴포넌트가 언마운트되지 않는 한
   `mutate(vars, { onSuccess })`는 정상 실행된다).
3. **낙관적 반영**(`useUpdateAccountMutation`의 `onMutate`) — `accountKeys.root`
   캐시를 새 닉네임 + (파일을 골랐다면) blob 미리보기 URL로 즉시 덮어쓴다.
   이 동안 `isPending`이 `true`라 입력칸·저장 버튼이 비활성화된다. 흐려진 모양과
   "저장 중..." 라벨은 0.5초 뒤에 보인다(`docs/FE-ARCHITECTURE.md` §12-A "버튼 안의 처리 중 표시").
4. **성공**(`useUpdateAccount`의 `onSubmit`에 넘긴 `onSuccess`) — 서버가 돌려준
   실제 값(실제 업로드 URL 포함)으로 폼을 `reset`해 dirty를 해제하고
   `selectedAvatar`를 비운다. `useUpdateAccountMutation`의 `onSuccess`가 캐시를
   같은 값으로 교체하고 `handleAccountUpdateSuccess(queryClient)`(§6)로 연관
   캐시를 무효화하며, `meta.successMessage`로 전역 성공 토스트가 뜬다.
5. **실패**(`onSubmit`에 넘긴 `onError`) — 아무것도 하지 않는다. 캐시는
   `useUpdateAccountMutation`의 `onError`가 낙관적 반영 이전 값으로 롤백하고
   에러 토스트를 띄우지만(문구는 원인별이다 — 닉네임 중복, 사진 업로드 한도의 대기
   시간, 저장소 장애, 연결 끊김 등. 사진 업로드 단계 문구는 댓글 폼과 같은 것을 쓴다,
   [`COMMENT.md`](./COMMENT.md) §5 "실패 안내"), 폼의 닉네임 입력값·`pendingAvatar`(미리보기 포함)는
   전부 그대로 남는다 — 페이지를 벗어나지 않았으므로 값을 고쳐 바로 다시
   저장 버튼을 누르면 된다. 로그인 만료로 끝났으면(`SessionExpiredError`) 에러
   토스트는 띄우지 않고 그 화면 위 로그인 창이 안내하며, 롤백은 계정 캐시가 남아
   있을 때만 한다 — 이 화면은 보호 경로라 만료돼도 캐시가 남으므로 되돌린다
   ([`AUTH.md`](./AUTH.md) §8-B·§8-I). 응답을 못 받으면 먼저 1번 더 보내고, 그래도 없으면 "처리됐는지
   확인하지 못했어요" 안내와 함께 계정을 다시 받아 화면을 서버 값으로 맞춘다([`AUTH.md`](./AUTH.md) §8-J). 이때는 올린 사진을
   잊어(`forgetUploadedImages`), 저장됐을 수 있는 사진을 화면이 지우라고 하거나 다시 쓰지 않게 한다.

### 닉네임 중복확인 — 디바운스 선제 검사

저장 후 409로 복구하는 대신, **타이핑을 멈춘 뒤(디바운스 500ms) 미리 막는다**
(GitHub·X·Discord·Bluesky 등이 쓰는 방식). blur 이벤트로 트리거하지 않는
이유는 "저장 버튼 클릭이 blur를 먼저 유발해 검사가 끝나기 전에 제출되는"
레이스가 있기 때문이다 — 디바운스는 매 키 입력마다 상태가 바뀌므로 저장
버튼이 렌더 시점에 이미 disabled로 그려져 이 레이스가 구조적으로 없다.

원래 자기 닉네임으로 되돌아온 경우, 형식(Zod)에 맞지 않는 경우, 조회
자체가 실패한 경우(네트워크 오류 등 — 이때는 "확인됨"이라고 속이지 않고
`idle`로 두고 실제 중복이면 저장 시점에 BE가 409로 다시 막는다)는 각각 서버
조회를 건너뛴다. 상태 값은 §6 `NicknameStatus`. 화면에 보이는 상태는 effect가 넣지
않고 렌더 중에 파생한다 — effect는 조회와 결과(`nicknameResult`: 마지막으로 조회한 값과
그 결과) 저장만 한다. 가입 화면 `useAvailabilityCheck.ts`와 같은 형태다.

### 닉네임 형식 오류를 띄우는 시점

형식 오류(길이·문자)는 **입력을 멈추고 0.5초 뒤에만 띄우고, 맞는 값이 되면 기다리지 않고 지운다.** 치는 동안에는 칸 아래 줄에
회색 안내("2~20자, …")를 그대로 둔다. 저장 버튼은 오류 글과 상관없이 형식이 틀린 순간부터 잠겨 있다.

2026-12-21 전에는 폼이 글자마다 검증해(`mode: 'onChange'`) 오류를 바로 띄웠다. 한글은 새 글자가 낱자모(`ㅅ`, `ㄴ`)로 시작하는데
낱자모는 허용 문자가 아니라, 맞게 치는 중에도 빨간 오류가 깜빡였다. 기존 닉네임을 전체 선택하고 "새닉네임"을 쳐서 저장하는 동안
그 줄이 6번 바뀌었다(§8). 가입 화면은 제출할 때 검증해 같은 입력에 1번 바뀐다.

아래 그림은 칸 아래 한 줄이 어떤 때 무엇으로 바뀌는지다(§1 순서도는 저장 흐름이고, 이 그림은 입력 중의 한 줄만 본다).

```mermaid
flowchart LR
    H["회색 안내<br/>2~20자, …"]
    E["빨간 오류<br/>형식 또는 이미 사용 중"]
    G["초록<br/>사용 가능한 닉네임이에요."]
    H -- "치는 중, 빈 칸" --> H
    H -- "틀린 값에서 0.5초 멈춤" --> E
    H -- "맞는 새 값에서 0.5초 멈춤, 확인 통과" --> G
    H -- "맞는 새 값에서 0.5초 멈춤, 이미 사용 중" --> E
    E -- "틀린 채로 더 침" --> E
    E -- "맞는 값이 되거나 칸을 비움, 바로" --> H
```

| 상황                             | 칸 아래 줄                                                                | 저장 버튼          |
| -------------------------------- | ------------------------------------------------------------------------- | ------------------ |
| 치는 중(0.5초 안에 값이 바뀜)    | 오류가 없었으면 그대로 없음                                               | 잠김               |
| 틀린 값에서 0.5초 멈춤           | 지금 값의 형식 오류                                                       | 잠김               |
| 오류가 뜬 채로 틀리게 더 침      | 떠 있던 오류 그대로(문구도 안 바꿈). 다음에 멈출 때 지금 값 기준으로 바꿈 | 잠김               |
| 맞는 값이 됨                     | 오류를 바로 지우고, 0.5초 뒤 중복 확인                                    | 사용 가능이면 열림 |
| 빈 칸                            | 회색 안내 그대로(시간이 지나도 오류로 지적하지 않음)                      | 잠김               |
| 이미 쓰는 닉네임에서 멈춤        | "이미 사용 중인 닉네임이에요."                                            | 잠김               |
| 중복 오류가 뜬 뒤 다시 치기 시작 | 오류를 바로 지움                                                          | 잠김               |

구현은 `useUpdateAccount.ts` 한 곳에 있다.

- **폼은 제출할 때만 검증한다**(`mode: 'onSubmit'`, `reValidateMode: 'onSubmit'`). 폼이 글자마다 오류를 넣으면 띄우는 시점을 훅이
  정할 수 없다. `reValidateMode`를 빼면 저장이 한 번 실패한 뒤부터 다시 글자마다 검증한다.
- **`useUpdateAccount.ts`의 `shownFormatError`**가 지금 띄울 형식 오류다. 렌더 중에 갱신한다(같은 훅의 `nicknameResult`와 같은
  방식, [react.dev](https://react.dev/reference/react/useState#storing-information-from-previous-renders)). 입력이 멈췄으면
  (`hasDebounceSettled`) 지금 값의 오류, 치는 중이면 떠 있던 오류만 유지, 맞는 값이면 없음이다. 시점은 중복 확인과 같은 타이머
  (`useDebounce`) 하나로 정한다.
- **폼의 닉네임 오류는 `useUpdateAccount.ts`의 `showNicknameError` effect 하나만 넣고 지운다.** 형식 오류가 먼저고, 없으면 값이
  멈춰 있을 때의 중복 오류다. 전에는 중복 확인 effect가 직접 넣고 지웠는데, 넣는 곳이 둘이면 서로의 오류를 지운다.
- **저장 버튼은 폼에 뜬 오류가 아니라 훅이 내는 값으로 잠근다**(`isNicknameFormatValid`, `hasNicknameError`). 오류 글은 멈춘 뒤에만
  뜨는데 버튼은 그 전에도 잠겨 있어야 하기 때문이다.

비교한 대안과 근거는 다음과 같다.

- **시점**: 입력 중에는 오류를 띄우지 않고 뜬 오류는 고치는 즉시 지우는 방식을 따랐다("reward early, punish late",
  [Smashing Magazine](https://www.smashingmagazine.com/2022/09/inline-validation-web-forms-ux/)). _"대부분의 경우, 사용자가 그 칸을
  끝내고 다음 칸으로 넘어갈 때까지는 오류를 보여 주지 마세요."_ (번역,
  [NN/g 오류 안내 지침 7번](https://www.nngroup.com/articles/errors-forms-design-guidelines/)) 이 폼은 글자 칸이 닉네임 하나라 칸을
  떠나는 순간이 곧 저장을 누르는 순간이어서, 칸을 떠날 때 대신 입력을 멈춘 때로 잡았다(우리 판단). 국내 접근성 기준(KWCAG 2.2)에서
  오류를 띄우는 시점을 정한 조항은 찾지 못했다(2026-12-21 검색 두 번). 이 결정은 위 사용성 연구에 기댄다.
- **기각 — 안내 글은 늘 두고 결과만 따로 표시**: 공용 입력 부품(`FormInput`)의 한 줄 구조를 바꿔야 하고 패키지 버전이 오른다.
- **기각 — 조건 체크리스트**: 규칙이 길이·문자 둘뿐이라 과하고 가입 화면까지 바뀐다.
- **기각 — react-hook-form `delayError`**: 형식 오류를 늦추고 고치면 바로 지우는 것은 해 준다(설치본 7.92.0
  `dist/index.esm.mjs`의 `shouldRenderByError`). 그런데 빈 칸의 오류를 취소할 방법이 `clearErrors`뿐이고, 그 호출은 훅 타이머 뒤의
  effect에서 나가 라이브러리 타이머와 순서가 갈린다. 한 프레임 깜빡일 수 있고 저장 버튼도 두 타이머 사이에 잠깐 열릴 수 있다.
- **빈 칸**: 0.5초 뒤 빨간 오류를 띄우는 안은 지우고 새로 쓸 때 줄이 세 번 바뀌어 뺐다. Bluesky의 핸들 입력도 3자 미만이면 다음
  버튼만 잠그고 오류 조건에는 "너무 짧음"을 넣지 않는다(검증 함수는
  [문자열 유틸 폴더](https://github.com/bluesky-social/social-app/tree/main/src/lib/strings)의 `handles.ts`, 화면은
  [가입의 핸들 단계 폴더](https://github.com/bluesky-social/social-app/tree/main/src/screens/Signup/StepHandle)의 `index.tsx`.
  2026-12-21 소스 확인).

### 그 밖의 구현 세부사항

**Zod 스키마 — `image: z.nullish(z.string())`**: BE Kotlin `String?` 타입은
JSON `null`로 직렬화된다. `z.optional(z.string())`은 `null`을 거부하므로
`updateAccountSchema`에서 `image` 필드에 `z.nullish()`를 쓴다.

**`isDirty` 감지**: React Hook Form의 `formState.isDirty`는 registered
필드(nickname)만 감지한다. `image`는 폼에 등록되지 않으므로
`pendingAvatar !== null` 조건을 OR로 결합한다
(`isDirty: form.formState.isDirty || pendingAvatar !== null`).

**미리보기는 서버 이미지를 복사하지 않는다(2026-11-03)**: `avatarPreview`는 state가 아니라
렌더 중에 고른다 — 고른 파일이 있으면 그 blob URL, 없으면 `account.image`. 예전에는
`account.image`를 state에 복사해 두고 effect로 따라가게 했는데, 계정이 늦게 오면 낡은
값으로 한 번 더 그렸다. 린트(`react-hooks/set-state-in-effect`)가 이를 못 잡은 이유는
`form.watch()` 때문에 React 규칙 검사가 이 훅 전체를 건너뛰었기 때문이다 — 지금은
`useWatch`를 쓰고 `react-hooks/incompatible-library`가 `watch()`를 막는다(`eslint.config.js`).

**아바타 깜빡임 방지(정정, 2026-09-29)**: 이 섹션의 아바타는 자체 마크업이 아니라
공통 `UserAvatar`(`entities/user/ui/UserAvatar.tsx`)를 그대로 쓴다
(`UpdateAccountForm.tsx`). 그 컴포넌트의 실제 fallback 조건은 `!image`뿐이 아니라
`(!image || hasError) && nicknameInitial`이다 — `hasError`는 `AvatarImage`의
`onLoadingStatusChange`가 `'error'`를 보고할 때만 켜지는 로컬 상태이고, `image`
prop이 바뀌면 렌더 중에 이전 값(`prevImage`)과 비교해 초기화된다(effect 아님). `image && !hasError`일 때만
`AvatarImage`를 렌더링하고, `showFallback`(`(!image || hasError) &&
nicknameInitial`)일 때만 `AvatarFallback`을 렌더링해 두 요소가 동시에 DOM에
있는 경우를 없애므로, 로딩 중 → Fallback → 이미지 순의 깜빡임이 생기지 않는다.

### 로그아웃 처리

이 기능과 직접 관련은 없지만 `entities/auth/api/auth.queries.ts`에
있고 `AuthUtil`을 공유하므로 함께 적는다. `useLogoutMutation`은 서버 응답을
기다리지 않고 즉시 인증 상태를 지운다 — 현재 화면이 **보호된 경로**면
`AuthUtil.clearAll(ROUTES_PATHS.POST.ROOT)`(인증 초기화 + 캐시 폐기(재요청
없음) + 공개 피드로 이동)를, **비로그인도 볼 수 있는 경로**면
`AuthUtil.clearAuth()` + `AuthUtil.clearQueries()`(캐시 리셋 + 배경 재요청)만
호출하고 이동은 하지 않는다. 두 경로의 캐시 처리 방식이 다른 이유는
`docs/AUTH.md` §8-E 참고. 어느 경로든 정리 뒤에는 `AuthEpochUtil.markLogout()`으로
인증 세대를 바꿔 다른 탭·bfcache 페이지가 이 로그아웃을 알아채게 한다(`docs/AUTH.md`
§8-H). FCM 토큰 해제는 백그라운드로 처리한다(`unregisterFcmToken().catch(...)`).

```typescript
// entities/auth/api/auth.queries.ts (요지만 발췌)
const logout = () => {
  authApi.logout().catch((error) => console.error('[LOGOUT] Error logging out:', error));

  if (isProtectedPath(window.location.pathname)) {
    AuthUtil.clearAll(ROUTES_PATHS.POST.ROOT);
  } else {
    AuthUtil.clearAuth();
    AuthUtil.clearQueries();
  }

  AuthEpochUtil.markLogout();

  unregisterFcmToken().catch((error) =>
    console.error('[LOGOUT] Error unregistering FCM token:', error)
  );
};
```

### 같은 페이지의 다른 섹션들

`src/pages/myaccount/MyAccountPage.tsx`(`ROUTES_PATHS.MY_ACCOUNT = '/my/account'`,
"계정 설정")는 이 문서가 다루는 프로필 섹션을 포함해 네 구획을 세로로 쌓는다:
`EmailVerificationBanner`(이메일 미인증 시 안내 + 재발송 버튼), **프로필 섹션**(이
문서), `ChangePasswordForm`(`features/auth/password-change`), `DeleteAccountSection`
(`features/account/delete`) — 비밀번호 입력 후 탈퇴를 신청하는 폼이다. 탈퇴는
즉시 삭제가 아니라 **14일 유예**다: 신청 즉시 로그아웃되고 작성한 글·댓글은
"탈퇴한 사용자"로 표시되지만, 14일 안에 다시 로그인하면 탈퇴가 취소된다. 14일이
지나면 북마크·좋아요·조회 기록·메모·받은 알림이 삭제되고 되돌릴 수 없다. 그 뒤 같은 이메일로 다시
가입하면 옛 글·댓글과 연결되지 않은 새 계정이 된다(재가입 정책과 업계 조사 근거는 BE
[`docs/ACCOUNT-DELETION.md` §5-3](https://github.com/BAECHAN/link-sphere_BE_NEW/blob/main/docs/ACCOUNT-DELETION.md#5-3-재가입-정책-2026-11-02))(문구는
`TEXTS.accountSettings.deleteSectionDescription`, `shared/config/texts.ts` — 이
유예 기간 값은 BE `AccountDeletionService.GRACE_PERIOD`와 반드시 같아야 하고
자동 동기화 장치가 없다고 그 파일 주석이 명시한다). 네 섹션은 각자 독립된 폼
(별도 `FormProvider`)이라 한 섹션에 입력 중이어도 다른 섹션 제출에 영향을 주지
않는다.

## 6. 상태 모델

### 폼 하이드레이션(`hydratedRef`)

페이지 섹션은 모달과 달리 언마운트되지 않으므로, `account` 데이터가 늦게
도착하거나(새로고침 직후) 다른 곳에서 다시 갱신되더라도 폼을 몇 번이고 덮어쓰면
안 된다. `useUpdateAccount.ts`의 `hydratedRef`(`useRef<boolean>`)가 "이미
한 번 하이드레이션했는지"를 기억한다 — 최초로 `account`가 도착했을 때만
`reset({ nickname, image })`을 호출하고, 그 뒤로는 사용자가 입력 중인 값을
그대로 둔다(`useUpdateAccount.test.tsx`의 "account가 뒤늦게 도착해도 하이드레이션은
1회만 일어난다" 케이스가 이 계약을 검증한다).

### `useUpdateAccount` 반환 계약

| 필드                                                              | 타입                           | 비고                                                                      |
| ----------------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------- |
| `form`                                                            | `UseFormReturn<UpdateAccount>` | react-hook-form 인스턴스                                                  |
| `avatarPreview`                                                   | `string \| null`               | 현재 보여줄 아바타(선택한 파일의 objectURL 또는 계정 이미지)              |
| `isUploadingAvatar`                                               | `boolean`                      | 고른 사진을 올리거나 검사하는 중 — 아바타 위 도는 표시                    |
| `handleAvatarChange`                                              | `(file: File) => void`         | 파일 선택 시 즉시 검증 + 미리보기 + 올리기 시작                           |
| `onSubmit`                                                        | `() => void`                   | 폼 제출 핸들러                                                            |
| `isPending`                                                       | `boolean`                      | mutation 진행 중                                                          |
| `isCheckingNickname` / `isNicknameAvailable` / `hasNicknameError` | `boolean`                      | `NicknameStatus`(아래) 파생값                                             |
| `isNicknameFormatValid`                                           | `boolean`                      | 지금 값이 형식에 맞는가(빈 칸은 `false`) — 저장 버튼 비활성 조건에 쓰인다 |
| `hasDebounceSettled`                                              | `boolean`                      | 디바운스가 아직 안 끝났으면 `false` — 저장 버튼 비활성 조건에 쓰인다      |
| `isDirty`                                                         | `boolean`                      | `form.formState.isDirty \|\| pendingAvatar !== null`                      |
| `account`                                                         | `Account \| undefined`         | 현재 계정 정보                                                            |

`NicknameStatus`는 `'idle' | 'checking' | 'available' | 'duplicate'`
(`useUpdateAccount.ts` 로컬 타입).

### 프로필 변경 후 캐시 무효화(`handleAccountUpdateSuccess`, `entities/account/api/account.keys.ts`)

```typescript
export const handleAccountUpdateSuccess = (queryClient: QueryClient) => {
  postInvalidateQueries.all(queryClient); // 목록 + 상세의 author
  commentInvalidateQueries.all(queryClient); // 모든 게시글의 댓글 author
  bookmarkFolderInvalidateQueries.postsRoot(queryClient); // 폴더별 게시글 카드의 author
};
```

프로필(닉네임·이미지) 변경이 포스트·댓글·북마크 폴더의 게시글 카드에 표시되는
작성자 정보까지 함께 바꾸므로 셋 다 무효화한다(BE가 조회마다 `members`를
조인해 최신 값을 내려주므로 재조회만 하면 새 값이 온다). `account` 자체는
`onSuccess`에서 서버 응답으로 직접 캐시를 치환하므로 여기서 다시
invalidate하지 않는다 — 이미 쓴 값을 지우고 GET을 한 번 더 태우는 낭비를
피한다(같은 이유가 다른 cross-invalidation 지점에도 적용되는 이 레포의 관례).

## 7. 코드 지도와 자주 하는 수정

```
src/
├── pages/
│   └── myaccount/
│       └── MyAccountPage.tsx                # "계정 설정" 페이지 — 이 섹션을 포함한 네 구획을 배치
├── features/
│   └── account/
│       └── update/
│           ├── ui/
│           │   └── UpdateAccountForm.tsx    # 닉네임 Input + 아바타 업로드 폼
│           └── hooks/
│               ├── useUpdateAccount.ts      # §5·§6 — 폼 상태·제출·이미지 미리보기·닉네임 중복확인
│               └── useUpdateAccount.test.tsx
├── entities/
│   ├── account/
│   │   ├── api/
│   │   │   ├── account.api.ts               # updateAccount API 메서드(파일 업로드는 shared/image 경유)
│   │   │   ├── account.queries.ts           # useUpdateAccountMutation (§5)
│   │   │   └── account.keys.ts              # handleAccountUpdateSuccess (§6)
│   │   └── model/
│   │       ├── account.dto.ts               # Account(BE 스펙 생성 alias)
│   │       └── account.schema.ts            # updateAccountSchema
│   ├── auth/
│   │   └── api/
│   │       └── auth.queries.ts              # useLogoutMutation (§5)
│   └── user/
│       └── ui/
│           └── UserAvatar.tsx               # 공통 아바타 컴포넌트
└── shared/
    ├── image/
    │   ├── imageFormat.ts                   # isAllowedImageType — 아바타 형식 검증
    │   └── resizeImage.ts                   # getImageFileSizeError — 아바타 업로드 전 용량 검증
    └── config/
        ├── api.ts                           # updateAccount 엔드포인트, upload.image(범용)
        └── texts.ts                         # mypage, success/error 텍스트 상수
```

### 자주 하는 수정

| 하고 싶은 것                       | 방법                                                                                                                                            |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| 새 프로필 필드 추가(예: 자기소개)  | `account.schema.ts`의 `updateAccountSchema` + `useUpdateAccount`의 `form`/`onSubmit` + BE `UpdateAccountRequest` 동기화                         |
| 닉네임 중복확인 디바운스 시간 조정 | `useUpdateAccount.ts`의 `useDebounce(watchedNickname, 500)` — 형식 오류를 띄우기까지의 시간도 이 값이다                                         |
| 저장 실패 시 동작 변경             | `useUpdateAccount.ts`의 `onSubmit`에 넘기는 `onError`(폼 쪽) / `account.queries.ts`의 `useUpdateAccountMutation` `onError`(캐시 롤백·토스트 쪽) |
| 캐시 무효화 범위 변경              | `account.keys.ts`의 `handleAccountUpdateSuccess`                                                                                                |
| 테스트 실행                        | `npx vitest run src/features/account/update/hooks/useUpdateAccount.test.tsx`                                                                    |

**MSW 목업(테스트 환경)**: `src/mocks/handlers/account.handlers.ts`가
`GET`/`PATCH /auth/account`·`GET /auth/account/nickname-availability`를 가로채 고정
응답을 반환한다. 테스트 실행 시 실제 API를 호출하지 않는다.

## 8. 검증 결과

`useUpdateAccount.test.tsx` 15개 테스트 모두 통과(2026-09-29 재확인) — 위
11개(초기값 세팅, 이미지 선택/용량 검증, 닉네임 API 호출, 디바운스 검사, 형식
오류 시 조회 생략, 가용한 닉네임 처리, 가용성 조회 자체 실패, 디바운스 미정착 시
저장 버튼 비활성, 원래 값으로 되돌렸을 때 재조회 생략)에 더해 pending 중 입력값 유지, 성공 시
폼 reset, 409 롤백 후에도 닉네임·이미지 미리보기 유지, account 뒤늦은 도착
시 하이드레이션 1회 검증 4개가 새로 추가됐다(정정, 2026-10-27 — 예전에는 "12개"로
적혀 있어 15와 합이 맞지 않았다). `e2e/account-update.spec.ts`
2개 테스트(저장 중 비활성화 + 409 롤백 후 값 유지, 롤백 후 재시도 성공)도 통과.

그 뒤 #325(2026-10-05)에서 허용 목록 밖 형식(bmp)을 고르는 즉시 거부하는 테스트가
추가돼, 지금 파일에는 16개 테스트가 있다(2026-10-27 파일 기준 개수 — 이 검토에서
다시 실행하지는 않았다).

2026-11-03 미리보기·닉네임 상태를 렌더 중 파생으로 바꾸면서 "account가 뒤늦게 도착하면
미리보기가 계정 이미지를 보여준다"·"다른 파일을 고르거나 화면을 떠나면 앞 미리보기를
해제한다" 2개를 추가했다. 18개 모두 바꾼 코드와 바꾸기 전 코드 양쪽에서 통과했다(직접
실행 — 바꾸기 전 코드는 `git show HEAD:<파일>`로 잠시 되돌려 돌렸다).

2026-12-16 고르는 순간 올리기를 넣으며 미리 올리기·거절·재선택·미인증 테스트를 더했다. 이때 "409(닉네임 중복)로 실패하면 …"
테스트가 실패를 확인하지 못하고 있던 것을 찾아 고쳤다 — `isPending`이 `false`가 되기를 기다렸는데 저장을 시작하기 전에도
`false`라, 409가 오기 전에 6ms 만에 통과했다. 지금은 `true`가 된 것을 먼저 기다린다(단언은 그대로다).

2026-12-21 형식 오류를 입력을 멈춘 뒤에만 띄우도록 바꾸며(§5) `UpdateAccountForm.test.tsx`에 실제 타이핑 테스트 8개를 더했다. 4개
(치는 중에는 안 뜸, 틀린 채로 더 치는 동안 유지, 고친 뒤 다시 틀려도 멈추기 전에는 안 뜸, 빈 칸은 안내 그대로·저장 잠김)는 바꾸기
전 코드에서 실패했고, 3개(멈추면 뜸, 고치면 바로 사라짐, 중복 오류)는 양쪽에서 통과하는 회귀 방지용이다. 바꾼 뒤 "멈췄을 때만
띄움"과 "빈 칸은 오류 없음" 조건을 하나씩 일부러 빼서 해당 테스트가 실패하는 것도 확인했다. 나머지 1개(저장이 실패한 뒤에도 치는
중에는 안 뜸)는 `reValidateMode: 'onSubmit'`을 빼면 실패한다. `useUpdateAccount.test.tsx`의 "형식이
잘못되면 … 즉시 에러가 뜬다"는 요구가 바뀌어 "입력을 멈춘 뒤에 에러가 뜬다"로 기대를 바꿨다.

같은 날 모킹한 브라우저(Playwright, 운영 요청 없음)에서 칸 아래 줄이 바뀐 횟수를 바꾸기 전과 뒤에 같은 스크립트로 쟀다. 줄의
글자나 색이 달라질 때마다 `MutationObserver`로 한 번, 화면에 그려지기 직전(`requestAnimationFrame`)에 한 번 기록했고 두 기록의
횟수가 같았다. 한글은 입력칸 값을 자모 순서대로(`ㅅ` → `새` → `샌` → …) 0.25초 간격으로 바꿔 흉내 냈다 — 실제 한글 입력기로 친
것은 아니다. 중복 확인 응답은 0.2초 뒤에 오게 했다. 응답이 늦으면 "확인 중..."이 보여 줄이 한 번 더 바뀐다.

| 하는 일                              | 바꾸기 전                                                | 바꾼 뒤                         |
| ------------------------------------ | -------------------------------------------------------- | ------------------------------- |
| 전체 선택하고 "새닉네임" 입력 → 저장 | 6번 바뀜                                                 | 2번(회색 → 초록 → 저장 뒤 회색) |
| 다 지우고 1초 쉰 뒤 "새닉네임" 입력  | 7번 바뀜                                                 | 1번(회색 → 초록)                |
| 한 글자("t")만 남기고 멈춤           | 바로 빨간 오류                                           | 0.5초 뒤 빨간 오류              |
| 칸을 비우고 멈춤                     | 바로 빨간 오류 → 약 0.5초 뒤 저절로 회색, 저장 버튼 열림 | 회색 그대로, 저장 버튼 잠김     |

CPU를 4배 늦춰도(CDP `Emulation.setCPUThrottlingRate`) 횟수가 같았다. 응답을 1.5초 늦춰 "확인 중..."이 보이게 한 뒤 중복으로
판정될 때, "확인 중..."과 빨간 오류 사이에 회색 안내가 끼는 프레임도 없었다(오류를 effect에서 넣어 한 박자 늦을 수 있어 따로 봤다).

## 9. 시행착오

**칸을 비우면 0.5초 뒤 저장 버튼이 열리던 문제(2026-12-21)**: 닉네임을 다 지우면 빨간 "2자 이상 20자 이하로 입력해주세요."가
바로 떴다가 약 0.5초 뒤 저절로 회색 안내로 돌아가고, 빈 닉네임인데 저장 버튼이 열렸다(누르면 오류가 다시 떴다). 중복 확인 effect가
빈 값을 "원래 내 닉네임으로 돌아온 경우"와 같이 취급해(`isOwnNickname`) 폼의 오류를 지웠기 때문이다. 줄이 바뀌는 횟수를 재다가
찾았다. 지금은 중복 확인 effect가 폼의 오류를 건드리지 않고, 빈 칸은 오류 없이 저장만 잠근다(§5).

**띄울 오류를 "멈춘 값과 지금 값"만으로 계산하려다 접은 이유(2026-12-21)**: 처음에는 상태 없이 "멈춘 값이 틀렸고 지금 값도 틀리면
멈춘 값의 오류를 보인다"로 계산하려 했다. 이러면 오류를 고친 뒤(`t` → `te`) 0.5초 안에 다시 틀리게 칠 때(`te!`) 이미 사라진 옛
오류가 되살아난다 — 멈춘 값은 아직 `t`라서다. "떠 있던 오류는 유지하되 사라진 오류는 멈추기 전에 다시 띄우지 않는다"는 직전에
무엇이 떠 있었는지를 알아야 해서 상태(`useUpdateAccount.ts`의 `shownFormatError`)로 두었다.

**e2e `getByLabel(..., { exact: true })`가 계속 실패했던 원인(2026-09-29)**:
닉네임 입력칸을 `page.getByLabel(TEXTS.labels.nickname, { exact: true })`로
찾으려 하면 매번 타임아웃이 났다. 라벨 텍스트 자체는 `TEXTS.labels.nickname`
("닉네임")과 정확히 같았지만, 라벨 옆의 필수 표시(`RequiredMark`, `aria-hidden`)가
접근성 트리 계산에 끼어들어 실제 계산된 접근성 이름이 정확히 "닉네임"과
일치하지 않았다 — `exact: true` 없이(부분 일치)는 바로 찾아졌다. 이 레포의
다른 폼 필드 e2e 셀렉터들도 전부 `exact` 없이 쓰고 있다는 걸 뒤늦게
확인했다 — 새 e2e 스펙에서 라벨 필드를 찾을 때는 `exact: true`를 기본으로
넣지 않는다.

## 10. 남은 것

- 다른 탭에서 프로필을 바꾼 뒤 이 탭으로 돌아왔을 때, 이미 하이드레이션된
  폼은 백그라운드 재조회로 `account`가 갱신돼도 자동으로 따라가지 않는다
  (§6 `hydratedRef`가 의도적으로 막는 동작 — 사용자가 입력 중인 값을 지우지
  않기 위한 트레이드오프). 편집 중이 아닐 때만 최신값을 반영하는 개선은
  아직 하지 않았다.
- 닉네임 형식 오류의 시점(§5)은 값을 바꾸는 방식으로 한글 입력을 흉내 내 확인했다. 실제 한글 입력기와 실기기에서는 확인하지 않았다.
- 자모 하나를 치는 데 0.5초 넘게 걸리는 느린 입력에서는 치는 도중에도 형식 오류가 뜬다(멈춘 것으로 본다). 얼마나 자주인지는 재지
  않았다. 형식 오류만 더 늦게 띄우려면 타이머가 하나 더 필요해 두 타이머 사이의 상태가 늘어난다.
- 떠 있던 오류를 고쳤다가 0.5초 안에 같은 틀린 값으로 돌아가면 오류가 기다리지 않고 바로 다시 뜬다 — 그 값에서 이미 한 번 멈췄던
  것으로 본다(`useDebounce`가 값이 같으면 다시 기다리지 않는다. 단위 테스트 환경에서 임시 테스트로 확인했고 브라우저에서 재지는 않았다).
- CPU를 4배 늦춘 측정에서, 저장이 끝난 직후 저장 버튼이 한 프레임(약 15ms) 열렸다가 잠겼다. `isPending`이 먼저 풀리고 폼의
  `isDirty`가 그 뒤에 풀리는 렌더가 따로 그려져서다(2026-12-21 렌더마다 값을 찍어 확인. 왜 따로 그려지는지는 확인하지 않았다).
  감속 없이는 2ms라 화면에 그려지지 않았다. 바꾸기 전 코드도 같은 측정에서 저장 직후 한 프레임(약 20ms) 열렸다 — 닉네임 오류 시점과
  무관하게 원래 있던 동작이라 고치지 않고 적어 둔다.

## 11. 용어 사전

- **`hydratedRef`** — 폼을 `account` 데이터로 최초 1회만 채웠는지 기억하는
  `useRef<boolean>`(§6, `useUpdateAccount.ts`)
- **`NicknameStatus`** — 닉네임 중복확인 상태(`'idle' | 'checking' |
'available' | 'duplicate'`, `useUpdateAccount.ts` 로컬 타입)
- **`selectedAvatar`** — 고른 파일과 그 blob URL(`useState<{ file, previewUrl } | null>`, `useUpdateAccount.ts`)
- **`pendingAvatar`** — 저장할 사진. `selectedAvatar`에서 렌더 중에 파생하고, 서버가 거절했으면 `null`이라 원래 사진으로 돌아간다
- **`nicknameResult`** — 마지막으로 중복확인을 마친 닉네임과 그 결과(`useUpdateAccount.ts`).
  화면의 `NicknameStatus`는 이 값과 지금 입력값으로 렌더 중에 파생한다
- **`isDirty`** — React Hook Form의 `formState.isDirty`와 `pendingAvatar`
  존재 여부를 OR로 합친, 저장 버튼 활성화 조건(§5·§6)

## 12. 관련 문서

- [`UNSAVED-CHANGES-GUARD.md`](./UNSAVED-CHANGES-GUARD.md) — 이 프로필 폼은
  그 문서가 정의하는 가드 대상 목록(게시글 등록/수정, 댓글·답글 작성/수정,
  회원가입)에 처음부터 포함돼 있지 않다. 페이지 섹션이 된 지금도 그 정책은
  그대로다(정정, 2026-09-29 — 예전에는 "모달 닫힘 = 즉시 제출이라 이탈이
  발생하지 않는다"고 적혀 있었는데, 지금은 모달이 아니라 더 이상 성립하지
  않는 이유였다)
