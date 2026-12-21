# 문장 단위 줄바꿈을 한 곳으로 모으고 "넘칠 때만" 바꾸게 한다

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #801 · #808 · #814 · 2026-12-21 대조 · 이탈 2 · 미구현 0 — Phase 1(PR 1)·Phase 2(PR 2)·미리보기 관문과 Phase 3·4(PR 3) 기준이다. 판정 근거(파일:줄)는 각 PR 본문 "계획 대비 구현"

- PR 1(Phase 1 — 문장 끝 판정을 `splitSentences` 한 곳으로, #801)을 대조했다(2026-12-20). PR마다 이 블록에 덧붙인다
- 계획에 없던 변경(승인됨): 공개 경로 `lib/text/sentence`를 여는 설정을 더했다(게시본의 공개 경로 목록, 포장본 검사, 패키지 README의 경로 표). 계획 "영향 범위"는 이 경로가 저절로 열린다고 적었지만 사실 오류였다. 공용 UI는 `lib/` 아래를 적어 둔 경로만 연다. 열지 말지를 사용자에게 물어 열기로 했다(2026-12-20)
- 계획에 없던 변경(승인됨): 공용 UI changeset을 주 버전(`major`)으로 적었다. 계획은 올림 단계를 정하지 않았고 Phase 2는 `minor`라고만 적었다. 이 계획의 줄바꿈 변경은 게시된 부품의 줄 수를 바꾸므로 겉모습 변경으로 보고, Phase 1~4의 changeset을 `major`로 쌓아 Phase 4 뒤에 2.0.0을 한 번 낸다(사용자 결정 2026-12-20, `docs/DECISIONS.md` 같은 날 항목)
- 계획 문구 정정: 검증 방법의 "`pnpm test`(단위 + 스토리 브라우저 테스트)"는 틀렸다. `pnpm test`는 단위 테스트(앱·공용 UI)만 돌리고 스토리 브라우저 테스트는 `pnpm test:storybook`이다
- 계획 문구 정정: 확인 창·안내 토스트의 판정 변화를 "느낌표 뒤 줄바꿈이 새로 생긴다"고만 적었지만, 안내 토스트는 마침표만 보던 자리라 물음표 뒤 줄바꿈도 새로 생긴다
- 계획에 없던 변경(보강): 함수 테스트에 계획 목록 밖 경우(한 문장, 공백 여러 칸, URL이 든 두 문장)를, 확인 창 테스트에 한 문장 단언을 더했다
- 계획에 없던 변경(보강): 문서 동기화 — `docs/UNSAVED-CHANGES-GUARD.md`와 `motion-ux` skill의 줄 번호
- PR 2(Phase 2 — 문장 조각 부품 `SentenceText`와 폼 안 오류 상자, #808)를 대조했다(2026-12-21). 확인 이슈는 #809로 열었다
- 이탈(사용자 결정): PR 2의 changeset을 계획의 `minor` 하나가 아니라 둘로 적었다. 새 부품은 계획대로 `minor`, 오류 상자의 줄바꿈 변경은 `major`다. 게시된 부품의 줄 나뉨이 바뀌는 것을 겉모습 변경으로 보고 2.0.0에 모으기로 한 결정(2026-12-20, 위 Phase 1 항목)을 따랐다
- 계획에 없던 변경(필수): `SentenceText`가 글 앞뒤 공백을 조각 밖에 한 칸으로 그리고 빈 조각은 그리지 않는다. 브라우저가 `inline-block` 조각 안의 앞뒤 공백을 지워서, 그대로 두면 글과 뒤따르는 링크가 붙고 공백뿐인 글이 빈 조각이 된다
- 계획에 없던 변경(보강): 단위 테스트를 더했다 — `SentenceText`(조각, 앞뒤 공백, 빈 줄, 같은 문장 반복), `FormAlert`(문자열 조각, 글과 링크, 문자열이 아닌 자식), `splitSentences` 경계 3개(기존 단언은 그대로), 계약 테스트의 그리는 법 표에 `SentenceText`
- 계획에 없던 변경(보강): 스토리 측정을 더했다 — `SentenceText`의 한 줄보다 긴 문장 스토리, `FormAlert` 링크 스토리의 링크 한 줄 높이
- 계획에 없던 변경(보강): 문서 동기화 — 결정 색인과 주제 분류(`docs/DECISIONS-INDEX.md`, `scripts/lib/decision-topics.json`), `docs/FE-ARCHITECTURE.md`의 마지막 검토 줄과 §14 한 문장, `docs/DESIGN-SYSTEM-PRINCIPLES.md` §5의 부품 개수와 경위 문장, `FormAlert`의 속성 설명과 주석
- 계획 문구 정정: Phase 2 표의 확인 이슈 단계 "없는 도메인 주소로 등록"은 오류 상자가 아니라 URL 칸 아래 안내가 뜨는 경로다. 확인 이슈(#809)는 같은 댓글을 1분 안에 두 번 등록해 중복 안내가 오류 상자에 뜨는 경로로 적었다. 정정: PR 2 때 이 줄에 적은 "폰에서 연결을 끊고 등록" 경로는 틀렸다 — 연결이 끊기면 React Query가 요청을 멈출 뿐 실패로 끝내지 않아 오류 상자가 뜨지 않는다
- 계획 문구 정정: 영향 범위의 "공개 경로 2개가 늘어난다" 가운데 `atoms/sentence-text`는 `atoms/*`가 폴더째 공개라 설정을 더하지 않아도 열린다
- Phase 3·4에서 본 것: 문구에 든 줄바꿈 글자가 토스트에서 더는 줄을 바꾸지 않는다(제목의 `whitespace-pre-line`을 뺐다). `TEXTS`에는 줄바꿈 글자가 든 문구가 없고, 서버 문자열이 토스트에 그대로 들어가는 곳은 푸시 알림 제목뿐인데 BE가 고정 문자열을 보내 달라지는 화면이 없다. 확인 창은 고치지 않아 해당 없다
- Phase 4에서 본 것: 이탈 가드 테스트의 도우미 세 곳(`useSignUp.guard.test.tsx`, `useCreatePost.guard.test.tsx`, `useUpdatePost.guard.test.tsx`)이 옛 규칙 대신 `splitSentences`로 기대 문장을 나눈다(PR 3)
- PR 3(미리보기 관문 + Phase 4 — 토스트 제목·안내 토스트 설명, #814)를 대조했다(2026-12-21). 미리보기 관문에서 실제 앱(모킹)의 확인 창 9개·토스트 20개·안내 토스트 6개를 폰·데스크톱에서 "지금 / 넘칠 때만"으로 견줘 자리마다 정했다(70장면 중 12장면이 달라짐)
- 이탈(사용자 결정): Phase 3(확인 창)을 하지 않았다. 확인 창은 Phase 1 상태(같은 판정, 문장 사이를 줄바꿈으로 이어 문장마다 늘 바꿈)로 남았다. 넘칠 때만으로 바꾸면 가운데 정렬 창에서 질문과 결과가 한 줄로 붙고, 데스크톱에서 비슷한 창끼리 1줄·2줄로 갈린다. 토스트 제목(버튼 유무 같음)과 안내 토스트 설명은 계획대로 넘칠 때만이다. 결정 기록은 `docs/DECISIONS.md` 2026-12-21 "확인 창은 문장마다 줄을 바꾼다"
- 미구현 → 보완함: `NoticeToast.stories.tsx`의 폭별 견본. 대조에서 빠진 것을 찾아 짧은 두 문장 설명(한 줄)과 긴 두 문장 설명(문장 앞 줄바꿈)을 재는 스토리를 더했다
- 계획에 없던 변경(보강): `useCreateComment.test.tsx`의 안내 토스트 설명 기대값을 원래 문구로 바꿨다. 문장 사이 공백이 조각 밖에 남아 문구 그대로 읽히게 되어, 공백을 빼던 옛 기대값이 맞지 않게 됐다(요구가 바뀐 기존 단언)
- 계획에 없던 변경(보강): 결정 기록에 확인 창 예외 항목을 더하고 12-21 항목의 상태 줄을 고쳤다(`docs/DECISIONS.md`, 결정 색인과 주제 분류)
- 계획에 없던 변경(보강): 문서 동기화 — `.claude/CLAUDE.md` 패턴 표 §30 줄, `docs/FE-ARCHITECTURE.md`의 마지막 검토 줄과 §30 표, `docs/UNSAVED-CHANGES-GUARD.md`의 마지막 검토 줄, `packages/ui/src/atoms/sonner.mdx`, 계획 색인의 `대체됨(일부)`, 이 블록의 확인 이슈 경로 정정
- 쌓인 `major` changeset으로 `@baechan/ui` 2.0.0을 버전 PR 하나로 낸다(#816, 2026-12-20 결정). 1.2.0에서 알린 배지의 `destructive` 삭제(#815)도 함께 담는다(사용자 결정 2026-12-21)
- 남은 것: `SentenceText`를 `ready`로 올리는 일은 계획 "남은 것"대로 따로 한다

<!-- plan-result:end -->

> 두 문장 이상인 안내 문구가 문장 중간에서 줄이 넘어가는 것을, 좁아서 넘칠 때만 문장 앞에서 줄이 바뀌게 한다.
> 지금 세 군데에 따로 있는 문장 끝 판정과 줄바꿈 방식을 함수 하나·부품 하나로 모으고, 빠져 있던 폼 안 오류 상자에 먼저 적용한다.

## Context

**계기** — 2026-12-20, 횟수 한도 안내를 시각으로 바꾼 녹화 화면에서 폼 안 오류 상자(`FormAlert`)가
"요청이 많아 잠시 막혔어요. 오후 4시 이후에 다시 / 시도해주세요."로 끊겼다(폰 393px, 상자 361px). 사용자 요청: "문장에서
개행이 발생하면 줄바꿈되도록, 앞으로도 자주 쓰일 것 같다."

**이전 결정** — 2026-11-02 [토스트 계획](2026-11-02-toast-sentence-line-break.md)(#489)에서 "A. 문장마다 줄바꿈"을 토스트
래퍼에 자동 적용했다. 같은 처리가 지금 세 군데에 따로 있고 판정이 서로 다르며, 오류 상자에는 없다.

| 자리 | 파일 | 판정 | 방식 |
| --- | --- | --- | --- |
| 토스트 제목 | `packages/ui/src/lib/toast/toast.ts:71-72` + `atoms/sonner.tsx:48` | 한글 뒤 `.` `?` `!` | 항상(`\n` + `whitespace-pre-line`) |
| 안내 토스트 설명 | `src/shared/lib/toast/NoticeToast.tsx`의 `showNoticeToast` | `.`만 | 항상(문장마다 `block` span) |
| 확인 창 | `packages/ui/src/elements/dialog/alert-dialog/GlobalAlertDialogs.tsx:112` | `.` `?` | 항상(`\n` + `whitespace-pre-wrap`) |
| 폼 안 오류 상자 | `packages/ui/src/elements/FormAlert.tsx` | 없음 | 없음 |

**실측**(2026-12-20, 저장소 밖 측정 스크립트, `FormAlert` 레시피 값 + Pretendard, 실제 문구 5개 × 상자 폭 328·361·622·896px ×
세 방식, Chromium 159·WebKit 27.2 — 60개 상자의 줄 나뉨이 두 엔진에서 같았다)

| 방식 | 폰 361px | 데스크톱 622px |
| --- | --- | --- |
| 현재 | 문장 중간에서 끊김 | 한 줄 |
| A 항상 문장마다 | 문장 단위 2줄 | 한 줄이던 문구도 2~3줄 |
| B 넘칠 때만 | 문장 단위 2줄(A와 같음) | 한 줄 그대로 |

B는 문장 하나를 `display: inline-block` 조각으로 감싼다. 남은 자리에 통째로 안 들어가면 조각째 다음 줄로 가고, 한 줄보다 길면
조각 안에서 접힌다. Playwright `getByText(전체 문구)`는 세 방식 모두 1개로 찾았고, 접근성 트리(`ariaSnapshot`)에서도 한
문장 덩어리로 나왔다.

```mermaid
flowchart LR
  subgraph NOW["현재"]
    T1["토스트<br/>판정 ① · 항상"]
    N1["안내 토스트<br/>판정 ② · 항상"]
    D1["확인 창<br/>판정 ③ · 항상"]
    F1["오류 상자<br/>없음"]
  end
  subgraph AFTER["개선 후"]
    R["splitSentences<br/>문장 끝 판정 한 곳"]
    S["SentenceText<br/>문장 조각 inline-block"]
    R --> S
    S --> T2["토스트"]
    S --> N2["안내 토스트"]
    S --> D2["확인 창"]
    S --> F2["오류 상자"]
  end
  NOW --> AFTER
```

## 판단이 필요했던 항목

### 사용자가 정한 것 (2026-12-20 질문)

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 방식 | **B 넘칠 때만** | A(항상)는 넓은 화면의 한 줄 문구까지 나눈다. `text-wrap: balance`는 문장 경계를 모른다(2026-11-02 기각 그대로) |
| 범위 | **표시 방식까지 통합** — 판정 규칙을 하나로 모으고 토스트·안내 토스트·확인 창도 "넘칠 때만"으로. 세 자리는 실제 부품 미리보기를 먼저 보고 정한다 | "오류 상자만"은 판정이 네 군데로 늘어난다. "규칙만 통합"은 줄바꿈 방식이 두 가지로 남는다 |
| 링크 | 문구 끝 링크("홈에서 확인하기")도 한 덩어리로 묶는다 | 그대로 두면 361px에서 "홈에서 / 확인하기"로 끊긴다(실측) |
| 실기기 확인 | 오류 상자 배포 뒤 확인 이슈 1단계(화면 읽기 프로그램이 조각마다 끊어 읽는가) | 접근성 트리 확인만으로는 실제 기기 동작을 알 수 없다 |

통합의 근거로 본 저자 글(조사 에이전트가 읽어 온 재인용): Dave Thomas _"대부분은 DRY를 코드를 중복하지 말라는 뜻으로 받아들인다.
그게 본뜻이 아니다"_ (번역, [Artima](https://www.artima.com/articles/orthogonality-and-the-dry-principle)), 세 번째에 뽑으라는
[Rule of three](https://en.wikipedia.org/wiki/Rule_of_three_(computer_programming)), Kent Beck _"먼저 바꾸기 쉽게 만들고,
그다음 쉬운 변경을 하라"_ (번역, [Martin Fowler의 글](https://martinfowler.com/articles/preparatory-refactoring-example.html)).

### Claude가 정한 것 (승인 때 함께 봐 주세요)

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 하나로 모을 판정 | 토스트의 규칙(한글 바로 뒤 `.` `?` `!` + 공백) | 닉네임 안내 `_ . -`·소수점·URL을 건드리지 않게 좁힌 것이 이 규칙뿐이고 테스트가 있다(`toast.test.ts:47-56`). 확인 창·안내 토스트에는 `!` 뒤 줄바꿈이 새로 생기고 한글 뒤가 아닌 마침표에서는 안 바뀌게 된다. `texts.ts`를 훑어 지금 문구 중 줄바꿈이 달라지는 것은 찾지 못했다(서버가 보내는 문구는 훑지 못함) |
| 오류 상자 적용 자리 | `FormAlert`가 맨 위 문자열 자식을 스스로 문장 조각으로 그린다 | 호출부 4곳이 각자 감싸면 빠뜨린다(2026-11-18 토스트 버튼 배치와 같은 교훈). 속성은 바꾸지 않는다 |
| 링크 묶는 법 | `FormAlert` 본문에 `[&_a]:inline-block` | 호출부 링크마다 클래스를 붙이면 빠뜨린다 |
| 토스트 한 문장 문구 | 문자열 그대로 sonner에 넘긴다(두 문장 이상만 부품으로) | 한 문장은 나눌 것이 없고, 문자열을 단언하는 기존 테스트가 그대로 통과한다 |
| 토스트 버튼 배치 판정 | "두 문장 이상이면 아래 줄(stacked)"을 문장 수로 판정 | 지금은 문자열 안의 `\n`으로 판정한다(`toast-layout.ts:47-48`). 결과는 같다. 두 짧은 문장이 한 줄에 들어가는 버튼 토스트의 모양은 미리보기 관문에서 본다 |
| PR 나누기 | 4개(규칙 → 부품·오류 상자 → 확인 창 → 토스트·안내 토스트) | 한 PR은 동작이 안 바뀌는 준비와 화면 변경이 섞인다 |
| 규칙 문서 | `docs/FE-ARCHITECTURE.md`에 패턴 절을 더하고 `.claude/CLAUDE.md` 패턴 표에 한 줄 | 새 컨벤션이라 다음 작업이 찾을 자리가 필요하다. 린트 규칙은 만들지 않는다(문장 정규식을 기계로 가려내기 어렵다) |

### 새로 만드는 것 (기존 것부터 찾음)

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| `splitSentences(text): string[]` | `packages/ui/src/lib/text/sentence.ts` (신규). 문자열을 문장 배열로 나눈다 | 기존 것: `toast.ts:71-72` `breakSentences`(문자열을 `\n`으로 잇기만 하고 모듈 밖에서 못 쓴다), `NoticeToast.tsx`·`GlobalAlertDialogs.tsx:112`의 인라인 정규식. 셋을 이 함수로 바꾼다. 형식 선례는 `lib/format/number.ts`(순수 함수 export) |
| `SentenceText` 부품 | `packages/ui/src/atoms/sentence-text.tsx` (신규). 문자열을 받아 문장마다 `inline-block` span으로 그린다. 상태 `experimental`로 시작 | 찾아본 것: atoms 23개와 elements 목록, `Sentence`·`text-wrap`·`inline-block` 검색. 문장을 조각으로 그리는 부품은 없다. `Callout`·`FormAlert`는 상자이고 글자 조각이 아니다. 비슷한 이름 확인: `Sentence*` 이름 없음, `UiTexts`·`TEXTS`(문구 묶음)와 어근이 달라 겹쳐 읽히지 않는다고 봤다 |

### 시안 후보

- **오류 상자**: 위 실측 비교 화면(현재·A·B, 폭 4개)을 보고 B를 고름. 구현 뒤 실제 부품 화면으로 다시 보여 준다(Phase 2).
- **확인 창·토스트·안내 토스트**: "넘칠 때만"으로 그린 화면을 아직 보여 준 적이 없다. Phase 2 뒤 **미리보기 관문**에서 실제 부품으로
  현재와 나란히(폰·데스크톱, 버튼 달린 토스트 포함) 보여 주고 자리마다 고른다. 그대로 두기로 한 자리는 Phase 1 상태(같은 판정,
  지금 방식)로 남기고 결과 블록에 이탈로 적는다.

### 뒤집힌 전제

| 발견 | 그래서 바뀐 것 |
| --- | --- |
| 2026-11-02에 "span으로 나누면 e2e `getByText`가 깨진다"로 버린 것은 `block` span이라 문장 사이 공백이 사라지는 경우였다. `inline-block` + 공백 유지는 Playwright가 찾는다(실측) | span 방식을 쓸 수 있다 |
| Testing Library `getByText`는 요소 자신의 글자 노드만 본다(`@testing-library/dom` 10.4.2 `dist/get-node-text.js`) | 두 문장 문구를 통째로 찾는 단위 테스트 단언은 찾는 방식을 바꿔야 한다(아래 영향 범위) |
| sonner 2.0.8은 제목이 React 요소여도 `[data-title]` 안에 그대로 그린다(`node_modules/sonner/dist/index.mjs:858-860`) | 토스트 제목에 부품을 넘길 수 있다 |

### 위험 관리

- Phase 1은 보이는 결과를 바꾸지 않는 준비다. 기존 `toast.test.ts`의 `\n` 단언을 고치지 않고 통과시켜 증명한다.
- 확인 창에는 줄바꿈 단언이 없다. Phase 1에서 지금 동작을 지키는 테스트를 먼저 더한다.
- 화면이 바뀌는 PR(2·3·4)은 실제 부품 녹화를 보여 준 뒤 연다.

## 세부 계획

각 Phase는 PR 하나다. 워크트리에서 작업하고(`worktree-procedure` skill, 진입 뒤 `test -s .env`·`pnpm install`), 계획 사본은
Phase 1 PR에 `docs/plans/2026-12-20-sentence-wrap-unify.md`로 넣는다(`plan-pr-procedure` skill).

### Phase 1 — 판정 규칙을 한 곳으로 (보이는 결과 그대로)

| 위치 | 변경 내용 |
| --- | --- |
| `packages/ui/src/lib/text/sentence.ts` (신규) | `splitSentences` — 한글 바로 뒤 `.` `?` `!` 다음 공백에서 나눈다. lookbehind 없이 캡처 그룹(빌드 타깃 safari14) |
| `packages/ui/src/lib/text/sentence.test.ts` (신규) | 두·세 문장, `?`·`!`, `_ . -`·소수점·URL·영어는 한 덩어리, 빈 문자열. 판정을 일부러 깨서 실패하는지 한 번 확인 |
| `packages/ui/src/lib/toast/toast.ts:71-72` | `breakSentences`가 `splitSentences(...).join('\n')`을 쓴다 |
| `src/shared/lib/toast/NoticeToast.tsx` | 인라인 정규식 대신 `splitSentences`(span 방식은 그대로) |
| `packages/ui/src/elements/dialog/alert-dialog/GlobalAlertDialogs.tsx:112` | 인라인 정규식 대신 `splitSentences(...).join('\n')` |
| `GlobalAlertDialogs.test.tsx` | 두 문장 문구가 문장 끝에서 줄바꿈되는 단언 추가 |
| `docs/FE-ARCHITECTURE.md` §14, `CHANGELOG.md`, changeset, `docs/plans/…`(신규) + `pnpm docs:index` | 판정 위치와 확인 창·안내 토스트의 판정 변화(`!`, 한글 뒤 조건)를 적는다 |

### Phase 2 — 문장 조각 부품 + 폼 안 오류 상자

| 위치 | 변경 내용 |
| --- | --- |
| `packages/ui/src/atoms/sentence-text.tsx` (신규) | `SentenceText` — `forwardRef`, 바깥 `span`에 `ref`·`className`·나머지 속성, 문장마다 `inline-block` span, 문장 사이 공백 유지 |
| `sentence-text.stories.tsx`·`sentence-text.mdx` (신규) | 태그 `experimental`. 고정 폭 스토리의 `play`가 좁은 폭에서는 문장마다 줄이 다르고 넓은 폭에서는 같은 줄임을 잰다(선례 `GlobalAlertDialogs.stories.tsx:89-90`) |
| `packages/ui/src/ApiContract.test.tsx` | `COMPONENT_TOKENS_OUTSIDE`에 이유(배치만 하는 부품) |
| `eslint.config.js` `settings['jsx-a11y'].components` | `SentenceText: 'span'` |
| `packages/ui/src/elements/FormAlert.tsx` | 맨 위 문자열 자식을 `SentenceText`로 그리고 본문에 `[&_a]:inline-block` |
| `FormAlert.stories.tsx`·`FormAlert.mdx` | 링크 스토리를 실제 호출부 모양(문자열 + 링크)으로 고치고, 폰 폭·넓은 폭 스토리에 `play` 측정 추가 |
| `src/features/comment/create/ui/CommentComposer.test.tsx:341` | `getByText(두 문장 문구)` → `getByRole('alert')` + `toHaveTextContent`(기대 문구는 그대로, 찾는 방식만) |
| `docs/DESIGN-SYSTEM-PRINCIPLES.md` §5.1, `docs/FE-ARCHITECTURE.md`(패턴 절 신규), `.claude/CLAUDE.md` 패턴 표, `docs/DECISIONS.md`(새 항목 — 2026-11-02 계획을 가리킴), `CHANGELOG.md`, changeset `minor` | 부품 분류 한 줄, "여러 문장 문구는 `SentenceText`로, 문구에 `\n`을 넣지 않는다" |
| 병합·배포 뒤 | 확인 이슈 1건(`pnpm check:manual-issue` → `gh issue create --label manual-check`): 폰 화면 읽기를 켜고 없는 도메인 주소로 등록했을 때 오류 상자의 두 문장이 이어서 읽히는가 |

### 미리보기 관문 (Phase 2 병합 뒤, Phase 3 워크트리에서)

확인 창·토스트(버튼 없음·버튼 있음)·안내 토스트를 실제 부품으로 "현재 / 넘칠 때만" 나란히, 폰 393px·데스크톱 1280px로 찍어 보여
주고 자리마다 답을 받는다. 답 전에는 Phase 3·4를 커밋하지 않는다.

### Phase 3 — 확인 창

| 위치 | 변경 내용 |
| --- | --- |
| `GlobalAlertDialogs.tsx:111-112` | `whitespace-pre-wrap` span + `join('\n')` 대신 `SentenceText` |
| `GlobalAlertDialogs.test.tsx`·`.stories.tsx` | Phase 1에서 더한 줄바꿈 단언을 문장 조각 단언으로 바꾸고, 스토리 `play`에 폭별 측정 추가 |
| `CHANGELOG.md`, changeset | |

### Phase 4 — 토스트 제목·안내 토스트 설명

| 위치 | 변경 내용 |
| --- | --- |
| `packages/ui/src/lib/toast/toast.ts:71-83` | 두 문장 이상인 문자열은 `createElement(SentenceText, null, message)`로 넘긴다. 한 문장·ReactNode는 그대로 |
| `packages/ui/src/lib/toast/toast-layout.ts:47-48` | 여러 줄 판정을 `splitSentences(message).length > 1`로(원래 문자열을 받는다) |
| `packages/ui/src/atoms/sonner.tsx:47-48` | 제목 `whitespace-pre-line` 제거 |
| `src/shared/lib/toast/NoticeToast.tsx` | 설명을 `SentenceText` 하나로 |
| `toast.test.ts:22-83`, `NoticeToast.test.tsx:94-104` | `\n` 문자열·`block` span 단언을 문장 조각 단언으로(요구가 바뀌어 기대값을 바꾸는 것 — 보고에 따로 적는다). 버튼 배치 단언(`toast.test.ts:86-177`)은 고치지 않고 통과해야 한다 |
| `sonner.stories.tsx`, `NoticeToast.stories.tsx` | 폭별 견본 갱신 |
| `docs/FE-ARCHITECTURE.md` §14, `docs/UNSAVED-CHANGES-GUARD.md` §5 표, `docs/plans/2026-11-02-toast-sentence-line-break.md` 결과 블록(`대체됨`), `CHANGELOG.md`, changeset | |

## 영향 범위

- **데이터**: 없음. 표시만 바뀌고 API·캐시·문구(`TEXTS`) 내용은 그대로다.
- **공유 코드의 사용처**(구현 때 `pnpm graph:focus`로 다시 뽑는다): `FormAlert` 4개 폼(게시글 등록·수정, 댓글 등록·수정),
  확인 창 호출 7곳, 토스트 래퍼 호출 약 74곳, 안내 토스트 호출 7곳(2026-12-20 grep).
- **보이는 변화**: 오류 상자는 폰에서 문장 단위로 줄이 바뀐다(데스크톱 한 줄은 그대로, 세 문장 문구는 622px에서 "두 문장 / 한
  문장"). 확인 창·토스트는 한 줄에 다 들어가는 두 문장 문구가 2줄 → 1줄이 될 수 있다(관문에서 확인).
- **이전 동작을 단정하는 테스트**: `toast.test.ts`의 문장 줄바꿈 묶음 가운데 `\n` 문자열을 단언하는 4개, `NoticeToast.test.tsx:94-104`, `CommentComposer.test.tsx:341`.
  확인 창 문구를 `ByText`로 통째 찾는 단위 테스트는 찾지 못했다(한 패턴 검색, Phase 3에서 다시 훑는다).
- **e2e**: 토스트·확인 창을 `getByText(TEXTS…)`로 찾는 스펙은 Playwright가 조각을 넘어 찾으므로 통과할 것으로 본다. 실제로 돌려 확인한다.
- **공개 패키지(`@baechan/ui`)**: 공개 경로 2개가 늘어난다(`lib/text/sentence`, `atoms/sentence-text`) → `pnpm build:example`.
- **배포 순서**: FE만 바뀌고 PR마다 따로 배포해도 깨지는 것이 없다.
- **다른 세션**: 시각 안내 워크트리(`retry-time-as-clock-time`)는 위 소스 파일을 건드리지 않는다. 겹치는 것은 `CHANGELOG.md`·문서뿐이라
  나중에 병합되는 쪽이 rebase한다.

## 검증 방법

PR마다:

1. `pnpm type-check` → `pnpm test`(단위 + 스토리 브라우저 테스트) → `pnpm lint`·`pnpm check:deps` → `pnpm check:docs` → `pnpm build:example`
2. `pnpm test:e2e` — 토스트·확인 창·오류 상자를 문구로 찾는 스펙(끝난 뒤에만 파일을 고친다)
3. 화면이 바뀌는 PR(2·3·4): `browser-verification` skill로 폰·데스크톱 녹화를 보여 준 뒤 PR을 연다. 새 코드 표식(문장 조각 span)이 화면에 있는지 단언한다
4. PR 전에 `plan-verifier` 대조, PR 본문 `## 계획 대비 구현` + "계획에 없던 변경" 표, `pnpm check:pr-body`
5. CI 통과 → 병합 승인 → `Frontend Deploy (S3 + CloudFront)`가 그 SHA로 success인지 확인 → 워크트리 정리

**완료 조건**

- 문장 끝 정규식이 `packages/ui/src/lib/text/sentence.ts` 한 곳에만 있다(`grep -rn "가-힣\]\[" src packages/ui/src`).
- 오류 상자: 상자 361px에서 문장마다 줄이 다르고 622px에서 한 줄이다(스토리 `play` 측정 + 녹화).
- 관문에서 고른 자리가 `SentenceText`로 그려진다.
- 바꾸면 안 되는 것: `TEXTS` 문구 내용, `toast`·`FormAlert`·`openConfirm`의 시그니처, 토스트 위치와 버튼 배치 결과(한 문장 →
  같은 줄, 두 문장 이상·설명 있음 → 아래 줄).

## 남은 것

- 한 줄보다 긴 한 문장은 그 문장 안에서 접힌다(2026-11-02와 같음). 문구를 줄일지는 범위 밖이다.
- 안내 상자(`Callout`)·입력칸 아래 오류·빈 화면 설명에는 적용하지 않는다. 필요해지면 같은 부품을 쓴다.
- Safari 14 실기기는 재지 못한다(WebKit 27.2로 확인). 실제 화면 읽기 동작은 확인 이슈로 본다.
- `SentenceText`를 `ready`로 올리는 일은 배포해 써 본 뒤 따로 한다(`docs/DESIGN-SYSTEM-OPERATIONS.md`).
