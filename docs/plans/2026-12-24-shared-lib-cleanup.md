# `shared/lib`를 외부 라이브러리 전용으로 되돌리기

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #885 · 2026-12-24 대조 · 이탈 0 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현"

- 미구현 → 보완함: `docs/MYPAGE.md`의 파일 트리에 이미지 파일 두 개가 `lib/` 아래로 남아 있던 것
- 계획에 없던 변경(보강): 안내 토스트 문서의 `Toaster` 두는 법과 예제 글자를 패키지를 설치해 쓰는 사람에 맞게 바꾸고, 상태 표시를 더함
- 계획에 없던 변경(보강): 안내 토스트 테스트가 `render`를 앱 도우미 대신 테스트 라이브러리에서 가져옴
- 계획에 없던 변경(보강): 포장본 타입 검사(attw) 대상에 새 공개 경로를 더함
- 계획에 없던 변경(보강): 문서 동기화 — `docs/DESIGN-SYSTEM.md`의 토스트 새 모양을 두는 자리, `docs/FE-ARCHITECTURE.md` §2·§17, `docs/COMMENT.md`의 밀린 줄 번호

<!-- plan-result:end -->

> `src/shared/lib/`에 섞여 들어온 이미지·업로드·글자·토스트 코드를 제자리로 옮긴다. 화면과 동작은 바뀌지 않는다. PR 하나.

## Context

`src/shared/lib/`은 외부 라이브러리에 붙는 코드를 두려고 만든 폴더다. 지금은 라이브러리가 아닌 폴더 네 개(`image`, `upload`, `content`,
`toast`)가 함께 있다. `.claude/CLAUDE.md`의 폴더 표에도 "라이브러리명 그대로"라고만 적혀 있어, 무엇을 넣으면 안 되는지 드러나지 않는다.

가장 중요한 기준은 **관리하기 쉬운가**다(사용자). 같이 고치는 것은 합치고, 따로 고치는 것은 나눈다. git 기록에서 함께 고친 횟수를 셌다
(파일 40개가 넘는 커밋은 뺐다).

| 파일                   | 고친 횟수 | 함께 고친 파일                                            |
| ---------------------- | --------- | --------------------------------------------------------- |
| `uploadImageAndGetUrl` | 6         | `upload.api.ts` 4번                                       |
| `resizeImage`          | 9         | `upload.api.ts` 4번, `useImageAttachments` 3번            |
| `imageContent`         | 5         | `MarkdownContent.tsx` 4번                                 |
| `NoticeToast`          | 4         | 공용 UI 패키지의 `packages/ui/src/lib/toast/toast.ts` 2번 |

표본이 작아 경향으로만 본다.

```mermaid
flowchart LR
  subgraph before["지금"]
    L1["shared/lib/image"]
    L2["shared/lib/upload"]
    H["shared/hooks/useImageAttachments"]
    A["shared/api/upload.api"]
    C["shared/lib/content"]
    T["shared/lib/toast"]
    K["shared/lib/firebase · react-query · router · virtual"]
  end
  subgraph after["옮긴 뒤"]
    I["shared/image"]
    U["shared/utils/text.util.ts"]
    P["packages/ui/src/lib/toast"]
    K2["shared/lib (그대로)"]
  end
  L1 --> I
  L2 --> I
  H --> I
  A --> I
  C --> U
  T --> P
  K --> K2
```

## 대화와 달라진 점

- 안내 토스트(`NoticeToast`) 위치: 대화에서는 `src/shared/ui/elements/`라고 했는데, 그 폴더는 이 서비스의 기능을 아는 부품만 두는 곳이라
  규칙(`docs/DESIGN-SYSTEM-PRINCIPLES.md` §3)과 맞지 않아 `packages/ui/src/lib/toast/`로 바꿨다. 답(질문 12-24 "달라진 점"): 공용 UI 패키지.

## 판단이 필요했던 항목

| 항목                         | 결정                                                                     | 정한 쪽 | 근거·기각한 대안                                                                                                                                                                                               |
| ---------------------------- | ------------------------------------------------------------------------ | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lib`의 뜻                   | 외부 라이브러리에 붙는 코드만 둔다                                       | 사용자  | 규칙 문장을 넓혀 그대로 두는 안은 폴더를 만든 뜻과 맞지 않아 버렸다                                                                                                                                            |
| 합칠지 나눌지                | 관리하기 쉬운 쪽                                                         | 사용자  | 위 표                                                                                                                                                                                                          |
| 토스트 위치                  | `packages/ui/src/lib/toast/`                                             | 사용자  | 앱의 `ui/elements/`는 규칙에 예외가 필요하고, 제자리에 두면 `lib`에 라이브러리가 아닌 폴더가 남는다                                                                                                            |
| 이미지 묶음                  | `src/shared/image/` 하나에 평평하게 둔다                                 | Claude  | 업로드는 `api/`, 줄이기는 `utils/`로 나누는 안은 같이 고치는 파일이 흩어져 버렸다. FSD는 `shared`의 세그먼트를 하는 일로 이름 짓게 한다([Layers](https://feature-sliced.design/docs/reference/layers))         |
| `upload.api.ts`도 옮긴다     | 함께 옮긴다                                                              | Claude  | 함께 고친 기록이 가장 많다. API 규칙은 폴더가 아니라 파일 이름(`*.api.ts`)으로 걸린다                                                                                                                          |
| 설정 상수 `image-format.ts`  | `src/shared/config/`에 그대로 둔다                                       | Claude  | 상수는 `config/`에 모으는 규칙이 따로 있다                                                                                                                                                                     |
| 글자 함수                    | 새로 만드는 것은 이름뿐이다. 함수 네 개를 `TextUtil` 클래스 하나로 묶는다 | Claude  | `shared/utils`의 모든 파일이 이 형태다(`docs/FE-ARCHITECTURE.md` §23). 기존 `CommonUtil`은 성격이 섞여 있고 `UrlUtil`은 주소만 다뤄 넣지 않았다. 비슷한 이름 확인: `ContentUtil`은 `CommentUtil`과 헷갈려 버림 |
| 패키지 스토리 상태           | `experimental`                                                           | Claude  | 패키지에 새로 들이는 부품은 이 상태로 시작한다(`docs/DESIGN-SYSTEM-OPERATIONS.md`)                                                                                                                             |
| "새로운 기능"·앱 `CHANGELOG` | 올리지 않는다                                                            | Claude  | 앱에서 달라지는 것이 없다                                                                                                                                                                                      |

## 세부 계획

### 1. 이미지 → `src/shared/image/`

| 기존                                                           | 신규                                              |
| -------------------------------------------------------------- | ------------------------------------------------- |
| `src/shared/lib/image/{imageFormat,resizeImage,supabaseImage}` | `src/shared/image/`의 같은 이름(테스트 포함)      |
| `src/shared/lib/upload/uploadImageAndGetUrl`                   | `src/shared/image/uploadImageAndGetUrl`(테스트 포함) |
| `src/shared/lib/upload/useImageUploadStates.ts`                | `src/shared/image/useImageUploadStates.ts`        |
| `src/shared/hooks/useImageAttachments`                         | `src/shared/image/useImageAttachments`(테스트 포함) |
| `src/shared/api/upload.api`                                    | `src/shared/image/upload.api`(테스트 포함)        |

- `git mv`로 옮기고 import와 `vi.mock` 경로만 바꾼다. 함수 이름·인자·반환값은 그대로다.
- `eslint-suppressions.json`에서 `useImageAttachments.ts`의 경로만 바꾼다. 새 억제는 더하지 않는다.
- 옛 경로를 적은 주석(`common.type.ts`, `config/image-format.ts`, `scripts/inject-csp.js` 등)을 맞춘다.

### 2. 글자 함수 → `src/shared/utils/text.util.ts`

| 기존                                                | 신규                         |
| --------------------------------------------------- | ---------------------------- |
| `lib/content/codeBlock.ts`의 `splitCodeBlocks`      | `TextUtil.splitCodeBlocks`   |
| `lib/content/codeBlock.ts`의 `isClosedCodeBlock`    | `TextUtil.isClosedCodeBlock` |
| `lib/content/imageContent.ts`의 `splitContentImages` | `TextUtil.splitContentImages` |
| `lib/content/textBytes.ts`의 `getUtf8ByteLength`    | `TextUtil.getUtf8ByteLength` |

- 테스트 두 파일을 `text.util.test.ts`로 합친다. 경우와 기대값은 그대로 두고 부르는 이름만 바꾼다.
- 쓰는 곳은 댓글(스키마·유틸·등록·수정), `MarkdownContent.tsx`, `MyCommentCard.tsx`, `NotificationItem.tsx`다.

### 3. 안내 토스트 → `packages/ui/src/lib/toast/`

| 위치                                                         | 변경 내용                                                                                                                                                                                                                       |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NoticeToast.tsx`                                            | 옮기기만 한다. 이미 앱 코드를 쓰지 않는다                                                                                                                                                                                       |
| `NoticeToast.test.tsx`                                       | 단언은 그대로. 앱의 `src/test/setup.ts`가 해 주던 `sonner` 모킹을 이웃 `toast.test.ts`처럼 파일 안에 둔다                                                                                                                       |
| `NoticeToast.stories.tsx`                                    | 앱 문구(`TEXTS`) 대신 글자를 직접 적는다. `tags: ['experimental']`, 제목 `Shared/UI/Lib/Toast/NoticeToast`                                                                                                                      |
| `NoticeToast.mdx`                                            | import 경로를 바꾼다. 이 앱에만 맞는 `manualErrorHandling` 안내는 뺀다(이미 `docs/FE-ARCHITECTURE.md` §13에 있다)                                                                                                               |
| `packages/ui/package.json`                                   | `exports`와 `publishConfig.exports`에 `./lib/toast/NoticeToast`를 같은 순서로 더한다. `./lib/*`는 `.ts`만 가리켜 `.tsx`인 이 파일은 따로 적어야 한다. 따로 적은 경로는 `check-dist.js`가 그대로 공개로 보므로 그 파일은 안 고친다 |
| `packages/ui/README.md`                                      | 경로 표에 한 줄                                                                                                                                                                                                                 |
| `.changeset/` (신규)                                         | `minor`, 새로 여는 경로                                                                                                                                                                                                         |
| `eslint.config.js`의 `TOAST_MODULE_DIRS`와 규칙 문구         | `src/shared/lib/toast/`를 뺀다                                                                                                                                                                                                  |
| `packages/ui/src/lib/toast/toast.ts`·`toast.test.ts`         | 옛 폴더를 적은 주석과 테스트 제목만 맞춘다                                                                                                                                                                                      |
| 앱에서 쓰는 곳 5개(가입, 글 등록·수정, 댓글 등록·수정의 훅) | import를 `@baechan/ui/lib/toast/NoticeToast`로                                                                                                                                                                                  |

### 4. 규칙과 문서

| 위치                                                                                               | 변경 내용                                                                                                                                                                                                           |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.claude/CLAUDE.md` 폴더 네이밍 표                                                                 | `shared/lib/`은 외부 라이브러리에 붙는 코드만 둔다고 적는다(`router`는 React Router, `virtual`은 TanStack Virtual). 라이브러리가 아니면 같이 고치는 것끼리 `shared/<하는 일>/`에, 순수 함수는 `shared/utils/`에 둔다 |
| `docs/FE-ARCHITECTURE.md`                                                                          | 디렉터리 트리, §14·§18·§23의 경로와 예시                                                                                                                                                                            |
| `docs/DESIGN-SYSTEM-PRINCIPLES.md`                                                                 | §5 분류와 부품 수, 공개 경로 설명, 527~529줄                                                                                                                                                                        |
| `docs/COMMENT.md`, `MYPAGE.md`, `UNSAVED-CHANGES-GUARD.md`, `TESTING.md`, `SERVICE-GLOSSARY.md`, `README.md` | 옛 경로                                                                                                                                                                                                   |
| `docs/plans/2026-12-24-shared-lib-cleanup.md` (신규)                                               | 이 계획의 사본. `pnpm docs:index`로 색인을 다시 만든다                                                                                                                                                              |

옛 기록(`docs/DECISIONS.md`, `docs/plans/`의 지난 계획, `CHANGELOG.md`, `scripts/barrel-experiment/`)은 고치지 않는다.

## 영향 범위

- **사용자 화면**: 바뀌지 않는다. BE·API·배포 순서도 관계없다.
- **공개되는 것**: npm 패키지에 `showNoticeToast`가 새로 열린다. 실제 게시는 다음에 패키지 버전을 올릴 때다. 한 번 게시하면 닫을 때 주
  버전을 올려야 한다.
- **Storybook 주소**: 안내 토스트 문서의 주소가 바뀌어 옛 링크는 열리지 않는다.
- **깨질 수 있는 것**
  - `vi.mock` 경로가 옛것으로 남으면 모킹이 풀린다. 타입 검사로는 안 잡혀 `git grep`과 테스트로 본다.
  - 토스트가 패키지로 가면서 Tailwind가 클래스를 놓치면 모양이 깨진다. 스토리와 e2e로 본다.
  - 다른 세션이 같은 파일을 고치면 충돌한다. push 전에 `origin/main`을 다시 확인한다.

## 검증 방법

완료 조건은 `src/shared/lib/`에 `firebase`·`react-query`·`router`·`virtual`만 남고, 테스트의 기대값이 바뀌지 않은 채 아래가 모두 통과하는 것이다.

1. `pnpm type-check`, `pnpm lint`, `pnpm check:deps`, `pnpm test:related`
2. 옛 경로 `shared/lib/(image|upload|content|toast)`, `shared/hooks/useImageAttachments`, `shared/api/upload.api`를 `git grep`해 옛 기록
   말고는 0건인지 확인
3. `pnpm check:docs`, `pnpm check:changeset`, 스토리 문서·상태 검사
4. `pnpm build:example`로 포장본에서 새 경로가 열리는지 확인
5. e2e는 관련 스펙만: 이미지 올리기(`e2e/image-upload-on-select.spec.ts`)와 폼을 떠난 뒤 실패 토스트를 보는 스펙
6. 옮기기 전후 안내 토스트 스토리를 같은 크기로 찍어 모양이 같은지 비교
7. `plan-verifier` 대조 뒤 PR을 열고 CI `check`·`e2e`를 확인한다. 병합은 따로 승인받고, 병합 뒤 앱과 Storybook 배포를 확인한다

## 남은 것

없음
