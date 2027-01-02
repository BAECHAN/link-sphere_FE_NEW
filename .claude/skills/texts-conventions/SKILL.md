---
name: texts-conventions
description: Link-Sphere FE 사용자 노출 문구(`TEXTS.*`) 네임스페이스 구조와 톤 규칙. 새 UI 문자열을 추가하거나 성공 토스트가 필요한지 판단할 때 사용.
when_to_use: TEXTS.*에 새 키를 추가할 때, 사용자 노출 문구의 톤(해요체)을 맞출 때, 새 성공 토스트를 추가할지 판단할 때.
paths: src/shared/config/texts.ts, src/shared/config/whats-new-entries.ts, src/shared/config/guidelines.ts, packages/ui/src/texts/**
---

2026-09-09, `.claude/CLAUDE.md`가 984줄로 길어져 [공식 권장 목표치(~200줄)](https://code.claude.com/docs/en/memory)를
크게 넘긴 것을
계기로 CLAUDE.md 본문에서 이 절을 옮겼다 — 매 세션 로드할 필요 없이 TEXTS 관련 작업을
할 때만 불러오면 된다.

## TEXTS 구조 (`src/shared/config/texts.ts`)

모든 UI 문자열은 `TEXTS.*`로 참조. 새 문자열 추가 시 반드시 `texts.ts`에 먼저 키를 추가한 뒤 사용.

```
TEXTS
├── common.* (submitting, updating, saving, confirm, cancel, ...)
├── pages.home / pages.post.ROOT / pages.post.SUBMIT
├── documentTitle.site / screen(name) — 화면마다 다른 브라우저 탭 제목
├── labels.nickname / email / password / currentPassword / newPassword / confirmPassword / message
├── placeholders.nickname / email / password / message / postSearch / bookmarkSearch / ...
├── buttons.retry / refresh / home / back / login / logout / delete / search / ...
├── auth.title / description / guard.* (title, expired.*, signedOutElsewhere.*) / login.* / signup.* / forgotPassword.* / resetPassword.* / verifyEmail.* / password.* (requirements.*, confirmMatch, capsLockOn)
├── nav.brand / feed / submit / logIn / logOut / openSearch / switchToDark / switchToLight / saving / bookmark / loggingOut / openMenu / collapseMenu / expandMenu / ...
├── mypage.* (title, description, save, changeImage, checkingNickname, ...)
├── accountSettings.* (title, emailVerificationNeeded, passwordSectionTitle, deleteSectionTitle, deleteConfirmMessage, ...)
├── version.* (title, description, loadedBuild, deployedBuild, bannerMatch, bannerMismatch, ...)
├── recentSearch.* (title, clearAll, empty, removeItem, keyboardHint.*)
├── post.list.* (heading, submit, loginRequired.title/description) — 글 목록 머리, 로그아웃 상태의 로그인 전용 필터 안내
├── post.form.create.* (title, description1/2, urlLabel, urlPlaceholder, titleLabel, ...)
├── post.form.update.* (title, description, titleLabel, titlePlaceholder, update, ...)
├── post.form.preview.* (placeholder, loading, failed, ariaLabel) — 등록·수정 폼 공용 링크 미리보기
├── post.form.sharedText.* (movedToTitle, urlOnly) — 공유 문구에서 URL을 나눈 뒤의 안내
├── post.memo.* (title, description, placeholder, save, add, edit, write) — 나만 보는 메모 창과 그 창을 여는 버튼
├── post.card.* (withdrawnAuthor, visitWebsite, aiSummary, edit, saving, ...)
├── post.detail.* (notFound, hidden.*, backToList, documentTitle(title) — 브라우저 탭 제목, ...) — 중립 "뒤로가기"는 공용 buttons.back
├── post.search.corrected(query) / appliedCount(count) / likedFilterLimited(limit) / applying
├── comment.list.* (loadError, heading, empty, showNew(count))
├── comment.form.* (replyPlaceholder, commentPlaceholder, preview, cancel, save, ...)
├── comment.item.* (authorBadge, reply, edit, like)
├── comment.myList.* (pageTitle, empty, loadError, imageOnly(count))
├── bookmark.* (folder.myFolders/create/all/uncategorized, empty.all/uncategorized/folder, ...)
├── errors.* (notFound/forbidden/unexpected — title+description, serverError — screenName+description)
├── notification.* (defaultTitle, viewAction, pageTitle, commentTitle(nickname), replyTitle(nickname), unread, viewAll, empty, loadError, pushUnsupported, contentHidden·contentHiddenForRights·contentRestored·contentDeleted·appealRejected·report* — 운영자가 보낸 알림)
├── hiddenContent.* (label(target), title, reasonLabel.*, onlyMe, viewGuidelines, ...) — 숨긴 내 글·댓글의 이유
├── appeal.* (available, open, sent, rejected, answer(answer), title, description(target), submit, ...) — "다시 봐 달라고 하기"
├── whatsNew.* (pageTitle, fixesTitle, unseen) — 화면의 글은 `whats-new-entries.ts`
├── guidelines.* (pageTitle, effectiveDate(date)) — 화면의 글은 `guidelines.ts`
├── validation.urlFormat / urlRequired / titleRequired / passwordRegex / emailRegex / ...
├── messages.info.noData / noPosts / reconnecting / signedOutForOtherAccount / switchedToOtherAccount / sessionExpired / postAlreadyDeleted / commentAlreadyDeleted / folderAlreadyDeleted / contentAlreadyRestored / hiddenContentAlreadyDeleted(target)
├── messages.warning.postDeleteConfirm / commentDeleteConfirm / memberDeleteConfirm
├── messages.success.postCreated / postUpdated / accountUpdated / linkCopied / accountDeleted / bookmarkSavedTo / ...
├── messages.error.defaultError / retryLater / loginFailed / postDeleteFailed / linkCopyFailed / ...
├── messages.error.outcomeUnknown / deleteOutcomeUnknown / mailRequestOutcomeUnknown / accountCreateOutcomeUnknown / ... — 응답을 못 받아 결과를 모를 때. "~하지 못했어요"라고 단정하지 않는다(docs/FE-ARCHITECTURE.md §28)
├── messages.error.rateLimitedUntil(time) / rateLimited — 요청 한도(429) 공용 안내. 직접 고르지 않고 `ErrorUtil.resolveRateLimitMessage`를 쓴다
├── messages.error.leftPageFailure.* (signUpTitle, outcomeUnknownTitle, ...) — 폼을 떠난 뒤의 실패 토스트
├── messages.error.postSubmit.* (urlUnresolvable, rateLimitedUntil(time), createFailed, updateFailed, ...) — 등록·수정 실패 원인 안내
├── messages.error.uploadSubmit.* (image, imageAt(position), imageUnsupportedType(image), imageTooManyFrames(image), retryAfterTime(time), retrySoon, register.*, save.* — imageTooLarge(image), imageLimitPerMinute(when), imageLimitPerHour(when), imageServerBusy, imageCheckDelayed, storageUnavailable, network) — 이미지 업로드 단계 실패. 끝맺음을 폼 버튼(등록·저장)에 맞춰 두 벌
├── messages.error.commentSubmit.* (outcomeUnknown, rateLimitedUntil(time), duplicate, postDeleted, postHidden, parentDeleted, commentDeleted, createFailed, updateFailed) — 댓글 등록·수정 실패 원인 안내
├── unsavedChanges.* (title, message, confirm, cancel, closeOverlay.*, signup.*, pending.*, logout.*)
├── shortcuts.dialogTitle / groups.* / labels.* — 단축키 도움말 창의 글. 키 글자(`⌘ + K`)는 여기 두지 않고 등록부에서 만든다(docs/FE-ARCHITECTURE.md §32)
├── shortcuts.arrowUpDown / arrowLeftRight / enter / escape — 헤더 검색 안내 줄의 키 글자
└── ariaLabels.* (레이아웃, 헤더, 사이드바, 입력 필드 등)
```

### 확인창 문구

글자는 `texts.ts`에 키로 더하고, 본문과 버튼의 짝은 `src/shared/config/confirm-dialog-texts.ts`의 `CONFIRM_DIALOG_TEXTS`에 짓는다.
`openConfirm`에 글자를 직접 적으면 ESLint `custom-dialog/confirm-texts-from-config`가 막는다. 버튼 이름 규칙과 Storybook 모음에 더하는
순서는 `docs/FE-ARCHITECTURE.md` §10에 있다.

### ESLint 하드코딩 한글 차단 예외

`custom-i18n/no-hardcoded-hangul`(`eslint.config.js`)이 한글 UI 문자열 하드코딩을
pre-commit(lint-staged)과 CI·배포의 `pnpm check`에서 차단한다(`pnpm build` 자체는 ESLint를
돌리지 않는다). 예외 10개(`eslint.config.js` ignores와 1:1):

- `src/shared/config/texts.ts` — TEXTS 단일 소스 자기 자신
- `src/shared/config/whats-new-entries.ts` — "새로운 기능" 화면의 글. 쌓일수록 첫 로딩이 무거워지지 않게 `TEXTS`에 넣지 않고 여기에 둔다(화면 제목 같은 고정 문구는 `TEXTS.whatsNew`)
- `src/shared/config/guidelines.ts` — "운영 원칙" 화면의 글. 같은 이유로 여기에 둔다(화면 제목과 시행일 문구는 `TEXTS.guidelines`). 말투는 `guidelines.test.ts`가 검사한다
- `packages/ui/src/texts/ko-ui-texts.ts` — 공용 UI 부품의 한국어 문구 묶음(아래 "공용 UI 부품이 스스로 보여 주는 글자")
- `src/test/**/*.{ts,tsx}` — 테스트 인프라
- `src/mocks/**/*.{ts,tsx}` — MSW 목/픽스처
- `**/*.test.{ts,tsx}` — 콜로케이션 테스트
- `**/*.stories.{ts,tsx}` — Storybook
- `src/shared/utils/date.util.ts` — 날짜 로케일 포맷
- `src/shared/utils/common.util.ts` — 숫자/통화 로케일 포맷

`custom-i18n/no-literal-a11y-name`은 같은 예외 목록으로 화면 읽기 프로그램이 읽는 문구를 언어와 상관없이 막는다 — 글자를 직접 적은 `aria-label`·`alt`(객체의 `alt:` 포함)와 `sr-only` 요소 안 글자(2026-11-06, 영어 문구 8곳과 `attachment`가 `no-hardcoded-hangul`을 통과해 있었다). 새 문구는 `ariaLabels.*`에 키를 더한다. `empty:sr-only`처럼 어떤 때는 화면에 보이는 글자와 `title`은 이 규칙이 보지 않는다.

`custom-i18n/no-literal-jsx-text`도 같은 예외 목록으로 JSX 요소 사이에 직접 적은 글자를 언어와 상관없이 막는다(2026-11-06, `Recent Links`·`Submit Link`가 첫 구현부터 통과해 있었다). 화면 글자는 한국어로 쓴다. 영어로 두는 것은 서비스 이름 `LinkSphere`, 기술 약어 `URL`, 단축키(`Ctrl + Enter` 등)뿐이고 이것들도 `TEXTS`에 둔다. 이 규칙은 `texts.ts` 안의 값, 속성 값, `{'...'}` 안 문자열은 보지 않으니 `texts.ts`에 영어를 새로 넣는지는 리뷰로 본다.

### 공용 UI 부품이 스스로 보여 주는 글자

범용 공용 UI 부품(`packages/ui`)은 `TEXTS`를 import하지 않는다 — ESLint
`custom-design-system/no-app-import-in-generic-ui`가 막는다. 닫기 버튼 라벨처럼 부품이 스스로 넣는 글자는
`useUiTexts()`로 읽고, 값은 앱이 문구 Provider로 넘긴다. 배경과 선례는 `docs/DESIGN-SYSTEM-PRINCIPLES.md` §1.1·§1.2.

부품에 글자를 더하는 순서(하나라도 빠지면 타입 검사나 묶음 검사 테스트가 실패한다):

1. `packages/ui/src/texts/ui-texts.ts` — `UiTexts` 타입에 키를 더한다. 모든 키가 필수다(넘기지 않으면 컴파일 오류).
2. `packages/ui/src/texts/ko-ui-texts.ts` — 패키지가 내보내는 한국어 묶음 `KO_UI_TEXTS`에 값을 더한다. 자동으로 쓰이지
   않고, 쓰려는 앱이 직접 가져와 Provider에 넘긴다.
3. `src/app/providers/UiTextsProvider.tsx` — 이 앱이 넘기는 `APP_UI_TEXTS`에 `TEXTS.*`를 이어 준다. 맞는 키가 없으면
   `texts.ts`에 먼저 더한다. 이 앱의 문구를 정하는 곳은 지금처럼 `texts.ts`다.
4. 부품 — `const uiTexts = useUiTexts();` 뒤 `uiTexts.<묶음>.<키>`로 읽는다. 변수 이름은 `uiTexts`로 통일한다.

묶는 규칙: 한 부품만 쓰는 글자는 그 부품 이름 아래(`spinner.label`, `passwordInput.show`), 둘 이상이 쓰는 글자는
`common` 아래(`common.close`)에 둔다. `KO_UI_TEXTS`와 `APP_UI_TEXTS`의 값이 같은지는
`src/app/providers/UiTextsProvider.test.tsx`가 모든 키를 돌며 본다 — `texts.ts`의 값을 바꾸면 `ko-ui-texts.ts`도 같이
바꿔야 통과한다. 이 앱의 문구를 묶음과 일부러 다르게 두기로 하면 그 테스트를 지운다(테스트 머리 주석).

### 톤 규칙

`TEXTS`의 사용자 노출 문구는 **해요체**로 통일한다 (2026-08-04, 기존 합쇼체 `-되었습니다.`
방침에서 변경 — 토스 등 국내 서비스 UX 라이팅 사례 조사 후 확정). 합쇼체 `-습니다./-입니다.`,
격식 청유형 `-시겠습니까?`, 사용자 노출 개조식 명사 종결(`"폴더 생성 실패"` 등)을 새로 섞지
않는다. 콘솔 로그 전용 문구(`console.error`에만 쓰이는 키, 예: `apiRequestFailed`)는 예외 —
톤 규칙 대상이 아니다.

- 예: `messages.success.postCreated` `'포스트를 생성했어요.'`,
  `messages.error.nicknameDuplicate` `'이미 사용 중인 닉네임이에요.'`,
  `messages.warning.postDeleteConfirm` `'정말 이 포스트를 삭제할까요? …'`.
- 완료를 나타내는 성공 메시지(`messages.success`)는 가능하면 **능동형**으로 쓴다
  (`'프로필이 업데이트됐어요.'`보다 `'프로필을 업데이트했어요.'`). 다만 행위자가 불분명하거나
  상태를 서술하는 문구(예: 삭제된 글 안내처럼 "누가" 지웠는지 알 수 없는 경우)까지 억지로
  능동형으로 바꾸지 않는다 — 어색해지는 쪽이 우선순위에서 진다.
- 얼마나 기다려야 하는지는 남은 시간("약 23분 뒤")이 아니라 **다시 할 수 있는 시각**("오후 4시 이후에")으로 쓴다(2026-12-20 사용자
  결정). 안내가 떠 있는 동안 남은 시간은 틀려진다. 시각은 `ErrorUtil.formatRetryTime`이 만들고, 서버가 남은 시간을 주지 않으면
  "잠시 후"로 쓴다.
- 제목·헤딩(`DialogTitle`, 페이지 `title` prop 등)은 마침표 없이, 본문·설명·토스트류
  문장은 마침표를 붙인다.
- 가드 테스트 `shared/config/texts.test.ts`가 `TEXTS` 전체를 순회하며 구 합쇼체·격식
  청유형(`니다`로 끝나는 모든 형태 — `습니다`/`입니다`/`합니다`/`옵니다` 등, `니까?`) 잔존
  여부를 자동 검사한다(콘솔 전용 키는 화이트리스트로 제외). 새 문구를 추가하면 이 테스트가
  통과하는지로 톤을 확인할 수 있다.

### 성공 토스트 표시 기준

`messages.success`에 새 키를 추가하기 전에, 정말 토스트가 필요한지부터 판단한다. 낙관적
업데이트로 화면이 이미 바뀌는 액션에 "성공했습니다" 토스트까지 띄우면 사용자가 이미 본 결과를
텍스트로 한 번 더 말해주는 중복 신호가 된다.

**판단 축**:

1. **가시성** — 액션 직후 현재 화면에서 결과가 바로 보이는가? (이름 변경·아이콘 상태
   전환 등) → 보이면 토스트 불필요. 단, "생성"(카드가 목록에 새로 나타남)·"토글"(아이콘
   전환)처럼 위치·존재 자체가 바뀌는 액션은 확실히 눈에 띄지만("삭제"는 사라지는 순간이
   가려지기 쉬워 축 4로 따로 본다. "생성"도 새 항목이 스크롤 밖에 생기면 안 보인다 — 아래 표의
   `folderCreated`), "수정"(Update)은 다르다 — 본문처럼 스크롤 밖에
   있거나 다른 화면으로 이동한 뒤에야 반영되는 필드는 사용자가 바로 인지 못 할 수 있다(2026-09-09 확정:
   `postUpdated`/`accountUpdated`를 이 이유로 "필요" 쪽으로 재분류). "토글"도
   **낙관적 업데이트가 있을 때만** 이 전제가 성립한다 — `onMutate` 없이
   `invalidateQueries`만 하는 토글은 아이콘 전환이 서버 왕복 뒤에야 일어나 눌러도
   즉시 아무 일도 안 일어난 것처럼 보인다(2026-09-21 확정: `postVisibilityUpdated`
   재분류 사유 참고).
2. **정보량** — 토스트가 "성공했다" 이상의 구체적 정보(어디에 저장됐는지, 왜 이렇게
   됐는지)를 전달하는가? → 전달한다면 가시성과 무관하게 필요.
3. **실행취소** — 토스트에 "실행 취소" 액션이 붙어 있(을 예정이)는가? → 그렇다면 유지.
4. **확인창을 거친 영구 삭제** — `openConfirm`으로 "복구할 수 없어요"를 확인받은 삭제인가?
   → 그렇다면 결과가 화면에 보이더라도 성공 토스트를 띄운다(2026-10-21, 아래 재분류
   참고). 확인창 없이 그 자리에서 바뀌고 다시 누르면 돌아가는 가벼운 제거(좋아요 취소·최근
   검색어 삭제·첨부 이미지 빼기)는 대상이 아니다.

| 필요 (예)                                                                                                                                                                                                                   | 불필요 (예)                                                                         |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `linkCopied` — 클립보드 복사는 화면 변화가 전혀 없음                                                                                                                                                                        | 좋아요·좋아요 취소 — 낙관적 업데이트로 아이콘·개수가 즉시 바뀌고 다시 누르면 돌아감 |
| `postDeleted`/`commentDeleted`/`folderDeleted` — 확인창을 거친 영구 삭제(판단축 4). 이미 없을 때 문구가 갈려 `onSuccess`에서 직접 띄운다                                                                                    | 최근 검색어 삭제·첨부 이미지 빼기 — 확인창 없는 로컬 상태 제거, 그 자리에서 사라짐  |
| `bookmarkSavedTo(folderName)` — 아이콘만 봐선 "어느 폴더"인지 모름                                                                                                                                                          | —                                                                                   |
| `folderCreated(folderName)` — 새 폴더가 목록 맨 끝에 생겨 폴더가 많으면 화면 밖(2026-12-19). 사이드바·등록 화면 폴더 창에서만 띄운다. 폰의 폴더 창은 알림이 새 줄을 가려 뺐다. 카드 저장 창은 `bookmarkSavedTo`가 이미 뜬다 | —                                                                                   |
| `bookmarkRemoved` — 실행취소 동반(판단축 3). 소속 폴더 0~1개일 때 `undoOptions`로 되돌리기 제공(`usePostCardBookmarkFolderDialog.ts`)                                                                                       | —                                                                                   |
| `postUpdated`/`accountUpdated` — 본문 등 수정 내용이 스크롤 밖·다른 화면에 있어 바로 티가 안 날 수 있음                                                                                                                     | —                                                                                   |
| `postSetToPrivate`/`postSetToPublic` — 토글이지만 낙관적 업데이트가 없어 아이콘 전환이 서버 왕복 뒤에야 오고, 프라이버시 액션이라 오반영 비용이 큼(2026-09-21 재분류, 아래 참고)                                            | —                                                                                   |

> **2026-09-21 `postVisibilityUpdated` 재분류.** 2026-08-04에 "아이콘 상태 전환으로 이미
> 보임"을 근거로 이 키를 "불필요"로 분류하고 제거했었다. 그 근거가 실제 코드와 맞지
> 않았다 — 이 토글이 시각적으로 나타내는 곳은 `PostCard.tsx`의 자물쇠 버튼 하나뿐이고
> `isOwner && post.isPrivate` 조건이라 공개 전환 시엔 아이콘이 아예 사라지며, 낙관적
> 업데이트도 없어 재조회가 끝나야 반영된다(주 진입점인 드롭다운은 그 전에 닫힌다). 방향별
> 문구(`postSetToPrivate`/`postSetToPublic`) 2키로 다시 추가했다.

> **2026-10-21 삭제 토스트 재분류.** 2026-08-04(`537ac2bf`)에 "목록에서 바로 사라짐"을
> 근거로 `postDeleted`/`folderDeleted`를 제거했었다(댓글 삭제 토스트는 처음부터 없었다).
> 실제로 써 보니 삭제 뒤 결과가 눈에 안 들어와 한 번 더 확인하게 된다는 사용자 관찰이
> 있었고, 코드를 따라가 보면 "사라지는 걸 본다"는 전제가 세 경우 모두 약했다 — ① 확인
> 버튼이 확인창 닫기와 삭제를 함께 시작해(`GlobalAlertDialogs.tsx`의 `handleConfirm`, `close(id)` 직후
> `onConfirm()`) 카드가 사라지는 순간이 확인창이 닫히는 순간과 겹친다(추론, 미측정) ②
> 상세에서 지우면 피드로 이동해 사라지는 장면 자체가 없다(`usePostCard.ts`) ③ 댓글·폴더
> 삭제는 낙관적 업데이트가 없어 확인창이 닫힌 뒤 재조회가 끝날 때까지 아무 변화가 없다.
> 외부 근거는 엇갈린다. GitLab Pajamas는 _"동작의 결과가 이미 페이지에 보이거나 사용자가
> 할 일·알아야 할 것이 없으면 토스트를 쓰지 않는다"_ (번역,
> [Pajamas Toast](https://design.gitlab.com/components/toast))고, GitHub Primer는 단순한
> 작업에 _"성공을 알리는 2차 강화가 필요 없다"_ (번역,
> [Primer](https://primer.style/accessibility/toasts/))고 쓴다 — 둘 다 "결과가 보인다"가
> 전제인데 이 레포에서는 위 세 가지로 그 전제가 깨진다. 반대로 같은 GitLab 안에서
> 마일스톤 삭제에 _"토스트가 삭제 성공을 강화해 준다"_ (번역)며 "Milestone deleted." 토스트를
> 요청한 이슈가 있다([gitlab#477255](https://gitlab.com/gitlab-org/gitlab/-/issues/477255),
> 구현 여부는 확인하지 못함). 그래서 이 결정은 외부 근거보다 사용자 관찰과 위 코드 추적에
> 기댄다. 되돌리기는 붙이지 않았다 — BE가 게시글을 하드 삭제한다(BE `PostService.deletePost`).
> 부수 효과로, sonner 컨테이너가 `aria-live="polite"`라 아래 접근성 우려도 이 세 삭제에서는
> 덜어진다.

- 유의: 시각적 상태 변화만으로 충분하다고 판단해 토스트를 없애도, 스크린리더 사용자에게는
  그 변화가 그대로 전달되지 않을 수 있다(접근성). 별도 `aria-live` 공지가 필요한지는 케이스
  발생 시 별도로 판단한다 — 이 기준만으로 미리 다 막지 않는다.
