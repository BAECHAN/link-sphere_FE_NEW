# 작성자 이름을 누르면 그 사람 글만 보기 (`author:` 정확 일치)

<!-- plan-result:start — 이 블록만 병합 뒤에도 고칠 수 있다(`plan-pr-procedure` skill). 아래는 승인된 계획 원문 -->

## 구현 결과

> #865 · 2026-12-22 대조 · 이탈 3 · 미구현 0 — 판정 근거(파일:줄)는 PR 본문 "계획 대비 구현". BE 부분은 BE #331(별도 결과 블록)

- 이탈(사용자 요청): 정확 일치 표기를 `author:닉네임` 대신 따옴표로 감싼 `#"닉네임"`으로 바꿨다. 검색창과 주소에 영어 낱말을 두지 않고 `#` 기호를 쓰고 싶다는 사용자 의견을 받아, 일반 사용자에게 "정확히"로 통하는 따옴표(Google 검색)를 골랐다. 이름을 누르면 주소가 `/post?q=%23%22<닉네임>%22`이 되고, BE에는 계획대로 `author`로 보낸다. 따옴표 없는 `#닉네임`은 계획대로 부분 일치다. 기각한 안과 업계 사례는 `docs/SEARCH.md` §5 "게시글 카드의 작성자 이름"에 있다
- 이탈(절차): 계획은 작성자 이름 생김새 후보 두 개를 FE 첫 단계에서 보여 주기로 했지만, 파서·조회 조건·클릭 처리·카드 버튼·e2e를 먼저 연결한 뒤에 보여 줬다. 고른 뒤(굵고 진하게, 마우스를 올리면 밑줄) 반영한 순서는 지켰다
- 이탈(공개 저장소): 이 사본에서는 예시 닉네임(실제 회원일 수 있음)을 `<닉네임>`·`<닉네임 일부>`로 가렸다. 원문과 다른 곳은 이 두 군데뿐이다
- 계획에 없던 변경(필수): 작성자 버튼의 누르는 영역을 음수 마진으로 모양은 그대로 둔 채 가로·세로 24px 이상으로 넓히고 e2e로 크기를 확인한다. 카드 전체가 상세 링크라 WCAG 2.5.8의 간격 예외를 받을 수 없다
- 계획에 없던 변경(승인됨): 화면 읽기 이름을 `OO 님의 글 보기`로 띄어 썼다. 붙여 쓰면 `닉네임님의`가 한 낱말이 돼, 보이는 이름이 읽는 이름에 낱말로 들어 있어야 한다는 WCAG 2.5.3 검사(axe)가 PR CI에서 실패했다
- 계획에 없던 변경(필수): 사용자가 고른 굵은 이름을 린트 규칙 `custom-tailwind/no-raw-title`이 제목으로 오인해, 그 줄에 이유를 단 예외 주석을 넣었다
- 계획에 없던 변경(필수): 목록 쿼리 키 `postKeys.list`의 인자 타입에 `author`를 더했다. 작성자 목록 캐시 테스트가 이 키를 만든다
- 계획에 없던 변경(보강): `docs/SEARCH.md`에 `#닉네임`과 `#"닉네임"` 비교 표, 정확 일치 표기를 고른 과정(기각한 안 4개), Google·Jira·GitHub·NN/g 사례 인용을 더했다
- 계획에 없던 변경(보강): `CHANGELOG.md` Notes에 BE 먼저 배포하는 순서를 적었다
- 계획에 없던 변경(보강): 문서 동기화 — `docs/COMMENT.md`·`docs/POST-DETAIL-BACK-NAVIGATION.md`·`docs/POST.md`·`docs/TESTING.md`·`docs/SEARCH.md`의 밀린 줄 번호와 마지막 검토, `docs/SEARCH.md` 순서도·상태 표
- 대체됨(일부): BE `docs/plans/2026-12-24-multi-nickname-search.md`(BE #347) — `#닉네임`과 `#"닉네임"`을 함께 쓰면 둘 다 맞는 회원만 남기지 않고 찾은 회원을 모두 합친다

<!-- plan-result:end -->

> 글 카드의 작성자 이름을 누르면 `/post?q=author%3A<닉네임>`으로 가고, BE가 그 닉네임과 정확히 같은 회원의 글만 돌려준다.
> 손으로 친 `#닉네임`은 지금처럼 부분 일치로 둔다.

## Context

사용자 요청(2026-12-22): 글 카드에서 계정을 누르면 그 사람이 올린 글을 검색으로 볼 수 있게 하고 싶다(예: `/post?q=%23<닉네임>`).

지금 상황(코드로 확인):

- `#닉네임` 검색은 이미 있다. `search-parser.ts:43-46`이 `nickname`으로 바꿔 보내고 BE `PostService.getPostsByCursor`가
  `MemberService.findIdsByNicknameContaining`(`LOWER(nickname) LIKE %글자%`)으로 작성자 id를 찾는다. **부분 일치**라 `kim`을 누르면
  `kimchi`의 글도 섞인다. 운영 활동 회원 13명 중 겹치는 쌍은 지금 0개다(읽기 전용 계정으로 셈).
- 같은 일을 하는 선례가 있다. 카드의 카테고리 뱃지 → `usePostCard.handleCategoryClick`(`usePostCard.ts:218-235`)이 검색어를 `@이름`
  하나로 바꾼다.
- 닉네임 형식은 `^[a-zA-Z0-9가-힣_.-]*$` 2~20자이고 대소문자 무시 고유다(BE `MemberDTO.kt`, 운영 색인 `members_nickname_lower_key`).
  공백·`@`·`#`가 없어 검색어 안의 한 낱말로 깨지지 않는다.

대화에서 정한 방향:

- 북마크·폴더는 남에게 공개하지 않는다. 그래서 프로필 페이지 없이 검색으로 간다.
- A1: "대략 찾기"(`#`, 부분 일치)와 "그 계정"(`author:`, 정확 일치)을 표기로 나눈다. GitHub 검색의 `in:login`/`user:`·`author:`
  구분을 선례로 삼았다([Searching users](https://docs.github.com/en/search-github/searching-on-github/searching-users),
  [Searching issues and pull requests](https://docs.github.com/en/search-github/searching-on-github/searching-issues-and-pull-requests)).

```mermaid
flowchart LR
  Click["카드 작성자 이름 클릭<br/>usePostCard.handleAuthorClick"] -->|"q = author:이름"| Q["주소 q"]
  Typed["헤더 검색창 입력"] --> Q
  Q --> Parser["parseSearchQuery"]
  Parser -->|"#글자"| Nick["nickname (부분 일치)"]
  Parser -->|"author:이름"| Author["author (정확 일치)"]
  Nick --> BE["GET /post"]
  Author --> BE
  BE --> M1["MemberService.findIdsByNicknameContaining<br/>LIKE %글자%"]
  BE --> M2["MemberService.findIdsByNicknameIn (신규)<br/>lower(nickname) IN (...) — 고유 색인"]
  M1 --> Ids["authorIds (둘 다 오면 교집합)"]
  M2 --> Ids
  Ids --> PostQ["글 쿼리 userId IN (authorIds)<br/>(저장소 쿼리 그대로)"]
```

## 대화와 달라진 점

- 이름 클릭 동작: 검색어 전체를 `author:이름` 하나로 바꾸고 범위 칩(`filter`)은 유지한다(카테고리 뱃지와 같음). 대화에 없던 동작이다.
  답(질문 12-22 "달라진 점"): 이대로 넣기.
- 카테고리 칩을 눌러도 `author:` 조건은 `@`·`#`처럼 남는다. 답: 이대로 넣기.
- `author:a author:b`는 둘 중 누구의 글이든 나온다(카테고리 여러 개와 같음). 답: 이대로 넣기.
- 탈퇴한 작성자(닉네임 없음)는 누를 수 없다. 답: 이대로 넣기.
- 헤더 검색창 안내 문구(`TEXTS.placeholders.postSearch`)는 그대로 둔다. 답: 이대로 넣기.

## 판단이 필요했던 항목

| 항목 | 결정 | 근거·기각한 대안 |
| --- | --- | --- |
| 클릭 결과 화면 | 검색 결과(피드) | 사용자 결정. 북마크를 공개하지 않으면 남에게 보일 정보가 닉네임·아바타·공개 글뿐이라 프로필 페이지는 기각 |
| 일치 방식 | `#`는 부분 일치 유지, 새 표기 `author:`는 정확 일치 | 사용자 결정(A1). 기각: B 정확 우선(닉네임을 바꾸면 옛 링크가 조용히 다른 사람 글을 보여 줌), C 모두 정확(`#` 부분 검색이 사라짐), A2 별도 파라미터(헤더 표시·조건 개수·초기화·미리 받기·에러 리셋 네 곳에 따로 더해야 함) |
| 표기 낱말 | `author:` | 사용자 결정(질문 12-22 "표기"). GitHub `author:` 선례. 기각: `from:`(문서 확인 못 함), `작성자:`(주소가 길어짐) |
| 누르는 곳 | 글 카드의 작성자 이름만 | 사용자 결정. 아바타는 지금처럼 사진 크게 보기, 댓글 이름은 제외 |
| 봇 숨기기 켠 채 봇 이름 클릭 | 빈 목록 그대로, 문서에 기록 | 사용자 결정. 카드가 작성자가 봇인지 모른다(`UserSummary`는 id·nickname·image) |
| DB 구조 | 바꾸지 않음 | 정확 일치는 운영에 있는 `members_nickname_lower_key (lower(nickname))`로 찾는다. 글 쪽 `user_id` 거르기는 이미 "내 글" 필터가 같은 조건을 쓰고, `uq_posts_user_idempotency_key (user_id, …)`의 앞 칸이 `user_id`다(실행 계획은 확인 안 함). 운영 글 490개 |
| 새 함수 `MemberService.findIdsByNicknameIn` | 닉네임 목록과 대소문자 무시로 정확히 같은, 탈퇴 신청 중이 아닌 회원 id | 기존 `findIdsByNicknameContaining`(`MemberService.kt:105`)은 부분 일치라 그대로 못 쓴다. `existsByNicknameIgnoreCase`(`MemberRepository.kt:14`)는 있다/없다만 주고 탈퇴 신청 중 회원을 빼지 않는다. 비슷한 이름 확인: `Containing`/`In` 접미사로 갈린다 |
| 새 핸들러 `usePostCard.handleAuthorClick` | 검색어를 `author:이름`으로 바꾸는 이동 | `handleCategoryClick`(`usePostCard.ts:222`)은 `@`를 붙이는 함수라 그대로 못 쓴다. 경로 분기 몇 줄이 겹치므로 같은 파일 안 지역 함수로 묶는다(앱 지침 "지역 함수 추출"). 비슷한 이름 확인: FE에서 `author`는 응답의 작성자 객체(`post.author`)로도 쓰인다. 검색 조건 쪽은 문자열이고 파일이 달라 그대로 둔다 |

### 뒤집힌 전제

| 발견 | 그래서 바뀐 것 |
| --- | --- |
| 새 글 등록 뒤 "걸러지지 않은 목록"에만 새 글을 끼워 넣는 조건이 `search·category·filter·nickname`만 본다(`post.queries.ts:131`) | `author`를 조건에 더한다. 빼면 남의 글 목록 맨 위에 내 새 글이 끼어든다 |
| 카테고리 칩 토글은 `extractSearchTags`로 `@`·`#`만 남기고 나머지를 지운다(`usePostList.ts:49-61`) | `author:`를 태그로 인식시킨다. 빼면 칩을 누르는 순간 작성자 조건이 사라진다 |
| FE 스펙 받기는 운영 BE에서 가져온다(`scripts/fetch-openapi.js:6`) | BE PR을 먼저 배포하고 FE PR에서 `pnpm codegen:fetch && pnpm codegen`을 돌린다 |

### 위험 관리

- 데이터 계약: `GET /post`에 넣어도 되고 빼도 되는 쿼리 `author`만 더한다. BE를 먼저 배포해도 지금 FE는 그대로 동작한다. 응답 형태는 그대로다.
- 커서: `CursorCodec.encode`는 거르는 조건을 담지 않아 형식이 바뀌지 않는다.
- 되돌리기: FE PR을 되돌리면 클릭이 없어지고, BE의 `author`는 쓰는 곳 없이 남는다. 되돌릴 때는 FE를 먼저 한다.

## 세부 계획

### Phase 1 — BE PR (link-sphere_BE_NEW 워크트리)

| 위치 | 변경 내용 |
| --- | --- |
| `domain/member/MemberRepository.kt` | `findIdsByNicknameIn(nicknames)` — `SELECT m.id … WHERE LOWER(m.nickname) IN :nicknames AND m.deletionRequestedAt IS NULL` |
| `domain/member/MemberService.kt` | `findIdsByNicknameIn(nicknames: Collection<String>)` — 소문자로 바꿔 저장소에 넘김 |
| `domain/post/PostController.kt` `getAllPosts` | `@RequestParam(required = false) author: String?` 추가, `@Operation` 설명에 "author: 쉼표로 나눈 닉네임과 정확히 같은(대소문자 무시) 작성자" 추가 |
| `domain/post/PostService.kt` `getPostsByCursor` | `author` 인자(기본값 null) 추가. 쉼표로 나눠 다듬은 뒤 `findIdsByNicknameIn`. `nickname`과 함께 오면 두 id 집합의 교집합을 `authorIds`로 |
| `PostAuthorFilterIntegrationTest.kt` | 정확 일치(`devkim` → DevKim만, kimchi 제외), 부분 낱말(`kim`) → 0건, 탈퇴 신청 중 제외, 두 명 쉼표 → 둘 다, `nickname`+`author` 교집합 |
| `QueryCountBaselineIntegrationTest.kt` | `author`로 거르는 사례를 `FEED_AUTHOR_FILTER`와 같은 기준으로 추가 |
| BE `CHANGELOG.md` | `[Unreleased]` Added 항목 |

### Phase 2 — FE PR (link-sphere_FE_NEW 워크트리, BE 배포 확인 뒤)

| 위치 | 변경 내용 |
| --- | --- |
| `src/shared/api/generated/openapi.json`·`openapi.gen.ts` | `pnpm codegen:fetch && pnpm codegen`으로 `author` 반영 |
| `src/widgets/post/post-list/utils/search-parser.ts` | `TAG_RUN`·`TAG_TOKEN`이 `author:이름`도 태그로 읽음, `parseSearchQuery`가 `author`(쉼표 연결) 반환 |
| `src/widgets/post/post-list/utils/post-list-payload.ts` | `toPostListPayload`가 `author`를 넘김 |
| `src/entities/post/api/post.api.ts` `fetchPosts` | `author`를 조건부 스프레드로 실음 |
| `src/entities/post/api/post.queries.ts` | `PostListPayload`·`queryFn`에 `author`, `unfilteredListPredicate`에 `!filters?.author` |
| `src/widgets/post/post-list/hooks/usePostList.ts` | `usePostListParams`가 `author` 반환, 목록 조회 조건에 전달 |
| `src/widgets/post/post-list/hooks/usePostListFilter.ts` | `computeAppliedFilterCount`가 `author` 개수를 셈 |
| `src/widgets/post/post-card/hooks/usePostCard.ts` | `handleAuthorClick(nickname)` — `handleCategoryClick`과 같은 경로 분기(피드: `q`만 바꿈, 다른 곳: `/post?q=…`로 이동) |
| `src/widgets/post/post-card/ui/PostCard.tsx` | 닉네임이 있으면 이름을 `raisedClassName`으로 띄운 누를 수 있는 요소로, 없으면(탈퇴) 지금 `span` 그대로. 생김새와 화면 읽기 이름은 아래 "구현 첫 단계"에서 고름 |
| `src/shared/config/texts.ts` | 화면 읽기 이름이 필요하면 함수형 키 하나(문구는 미리보기에서 확정) |
| 테스트 | `search-parser.test.ts`(`author:` 추출·`#`와 함께·여러 명·`hong@x` 같은 오인 없음), `post-list-payload.test.ts`, `usePostCard.test.ts`(피드/다른 페이지 분기), `PostCard.test.tsx`(탈퇴 작성자는 버튼 없음), 새 글 끼워 넣기 조건 테스트, e2e 하나(이름 클릭 → 주소 `q=author:…`·요청 `author=` 확인, `page.route` 모킹) |
| `docs/SEARCH.md` | 카드 진입점 문단에 작성자 이름 추가, 파서 표기, §8 코드 지도 행, §11 남은 것(봇 이름 빈 목록, 닉네임 바꾸면 옛 `author:` 링크 빈 목록, 부분 `author:<닉네임 일부>`는 0건) |
| `docs/POST.md` API 표 | `GET /post` 쿼리에 `author` 추가 |
| `CHANGELOG.md`, `docs/plans/` 계획 사본, 문서 색인 | `[Unreleased]` Added 항목, 계획 사본 커밋(`plan-pr-procedure`), `pnpm docs:index` 재생성 |

구현 첫 단계(FE): 작성자 이름의 생김새 후보 2개(예: 평소 그대로 + 마우스를 올리면 밑줄 / 평소 그대로 + 굵게)를 실제 카드 화면 스크린샷으로
나란히 보여 주고 고른 뒤 반영한다(공통 지침 "화면 변경은 미리보기를 나란히").

## 영향 범위

- BE: `getPostsByCursor` 호출처는 `PostController`와 `QueryCountBaselineIntegrationTest`(구현 때 `grep`으로 다시 확인). 저장소 글 쿼리(`PostRepositoryImpl`)는 바뀌지 않는다.
- FE: 파서를 쓰는 곳 `usePostList.ts`·`usePostListFilter.ts`·`usePostFeedPrefetch.ts`(검색으로 확인). 구현 때 `pnpm graph:focus`로
  `search-parser.ts`·`post.queries.ts`·`usePostCard.ts`의 사용처를 다시 뽑는다.
- 운영 데이터: 쓰기 없음. DB 구조 변경 없음.

## 검증 방법

완료 조건:

- 운영에서 카드 작성자 이름을 누르면 주소가 `/post?q=author%3A<닉네임>`이 되고, 목록 요청에 `author=<닉네임>`이 실리고, 그 사람 글만 나온다.
- `#부분`은 지금처럼 부분 일치로 나온다.
- 작성자 조건이 걸린 목록에서 새 글을 등록해도 그 목록에 끼어들지 않고, 카테고리 칩을 눌러도 `author:`가 주소에 남는다.
- 바꾸면 안 되는 것: 응답 형태, 커서 형식, `#` 검색 결과, 아바타 사진 크게 보기, 카드 나머지 영역의 상세 이동.

증거:

1. BE: 머지 게이트와 같은 검사 묶음(`./gradlew check` 등, 구현 때 BE `ci.yml` 확인), 새 테스트는 구현을 일부러 깨 실패하는지 한 번 확인. 배포 뒤
   `curl -s 'https://linksphere.click/api/post?author=<내 닉네임>&size=3'`과 같은 닉네임의 앞 3글자로 보낸 요청을 비교(정확 일치 vs 0건).
2. FE: `pnpm type-check`·`pnpm test`·`pnpm lint`·`pnpm check:deps`·`pnpm check:docs`, 새 e2e 스펙. 버그성 조건 두 곳(새 글 끼워 넣기, 칩 토글)은
   테스트를 먼저 쓰고 고치기 전 실패 출력을 남긴다.
3. 화면: `browser-verification` skill로 피드 → 이름 클릭 → 그 사람 글 목록 → 카테고리 칩 클릭 녹화.
4. 배포: `gh run list --branch main --workflow "Frontend Deploy (S3 + CloudFront)"`로 SHA success 확인 뒤 운영 화면 확인.

## 남은 것

- 봇 숨기기를 켠 채 북마크한 봇 글의 이름을 누르면 빈 목록(사용자 결정: 기록만, `docs/SEARCH.md` §11).
- 닉네임을 바꾸면 옛 `author:` 링크는 빈 목록. 바뀌지 않는 회원 id로 거르면 없어지지만 주소를 읽기 어려워진다.
- 북마크·폴더 공개와 프로필 페이지는 이번 범위 밖. 공개하기로 바꾸면 개인정보 국내 기준부터 확인한다.
- 글이 크게 늘면 작성자 거르기의 실행 계획을 확인한다(지금 490개).
