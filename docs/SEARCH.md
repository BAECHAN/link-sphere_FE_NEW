# 게시글 검색 기능

> **문서 성격**: 독립 기능 문서(서사형)
>
> **대상 독자**: 이 레포 FE를 처음 보거나 오랜만에 돌아온 개발자.
>
> **읽고 나면**: 게시글 검색어가 어디에 저장되고(SSOT), 헤더 검색창이 데스크톱·모바일에서
> 각각 어떻게 그 값과 동기화되는지, 최근검색어가 두 화면에 어떻게 공유되는지, `@카테고리`·
> `#닉네임`·`#"닉네임"` 태그가 어떻게 분해되는지 이해하고, 검색 관련 동작(유지·초기화·오타 보정)을
> 어느 파일에서 바꾸는지 안다.
>
> **마지막 검토**: 2027-01-02 (§5 "검색 단축키"의 등록부 줄과 §8의 `NavbarSearch.tsx` 줄 번호만. 같은 날 앞서 §10 "검색창에서 Tab을 누르면 초점이 사라짐"만. 같은 날 앞서 §8의 `PostCard.tsx` 줄 번호만. 같은 날 앞서 §5 "검색 단축키"와 그에 딸린 §7·§8·§9·§11). 그 전 2026-12-31 (모바일 검색 패널 열림을 읽는 훅 이름만. 같은 날 앞서 §8의 `PostCard.tsx` 줄 번호만). 그 전 2026-12-28 (§8의 `AppRoutes.tsx` 줄 번호만). 그 전 2026-12-24는 (§5 `#`을 여러 개 쓸 때와 §11의 해당 항목만). 그 전 2026-12-23은 (문서-코드 대조에서 어긋난 서술만. 같은 날 앞서 §5 "내 메모로 찾기", §8의 안내 줄과 밀린 줄 번호. 같은 날 앞서 §5 작성자 이름의 읽는 이름, §8의 `AppRoutes.tsx` 줄 번호, §11 계정 추천 후속만). 그 전 2026-12-22는 (§1 순서도, §5 "게시글 카드의 작성자 이름", §8 코드 지도와 밀린 줄 번호, §11 작성자 거르기 한계만. 그 전 2026-12-19는 §5 데스크톱 최근 검색어의 입력 중 거르기·시각 초점·단축키 안내·리듀서, §6 상태 표, §7·§8 줄 번호와 레시피, §9·§11 해당 항목만. 그 전 검토는 2026-11-24)

## 1. 쉬운 설명

게시글 검색어는 브라우저 주소창의 `?q=` 파라미터 **하나**가 진짜 원본이고, 헤더의 검색
입력창은 그 원본을 보여주는 **거울**이다. 거울이 원본을 따라 움직이지, 거울을 직접 깨거나
칠해도(타이핑·ESC로 비우기) 원본(주소)은 바뀌지 않는다. 단, 데스크톱 입력창의 X 버튼은 `/post`에서 거울과
원본을 함께 지워 검색 자체를 해제한다(`useNavbarSearch`의 `handleClear`, #187). 이렇게 X로 지운 원본은 거울에
되비추지 않는다 — 주소 반영이 늦게 도착해 그 사이 친 글자를 지우기 때문이다(§10). 모바일 검색 화면의 X는
거울만 비운다(2026-11-18, §10).
반대로 필터 카드의 카테고리 칩을 클릭하거나 뒤로가기를 누르면 원본(주소)이 바뀌고, 거울(입력창)이 그
변화를 뒤따라 비춘다. 최근 검색어를 고를 때는 거울도 그 값으로 직접 맞춘다 — 지운 뒤 지금 검색
중인 검색어를 다시 고르면 원본이 그대로라 거울이 따라 움직이지 않기 때문이다(§10).

거울이 이 원본을 비추는 데는 조건이 하나 있다 — **"게시글 목록(`/post`)을 보고 있을 때만"**
비춘다. 북마크 페이지도 우연히 같은 이름(`q`)의 주소 파라미터를 쓰기 때문에, 거울이 아무
페이지에서나 켜져 있으면 엉뚱한 폴더 검색어를 게시글 검색어인 것처럼 잘못 비춘다.

```mermaid
flowchart TD
  Type["사용자가 헤더 검색창에 입력<br/>(로컬 state: searchInput)"] --> Submit["제출(Enter)"]
  Submit --> Navigate["navigate('/post?q=&lt;검색어&gt;')<br/>(trim 적용)"]
  Navigate --> URL["URL q = SSOT"]
  URL --> Parse["parseSearchQuery(q)<br/>@카테고리 · #닉네임(부분) · ##quot;닉네임#quot;(정확) · 자유 키워드로 분해"]
  Parse --> API["GET /post?search=&category=&nickname=&author=&filter="]
  API --> Result["게시글 목록 렌더<br/>+ correctedSearch 있으면 오타 보정 안내"]

  URL -->|"pathname === '/post'일 때만"| Mirror["useNavbarSearch:<br/>렌더 중 이전 값 비교로 input에 q 되비침"]
  Mirror --> Type

  URL -->|"다른 페이지(예: /bookmark)"| Empty["헤더 입력창은 빈 값<br/>(북마크 자체 q와 혼동 방지)"]

  ChipClick["필터 카드 카테고리 칩 클릭<br/>(PostListFilter.tsx)"] -->|"flushSync 낙관적 미러"| ChipUI["칩 즉시 활성화"]
  ChipClick --> Navigate2["toggleSearchTag(@라벨) → URL q 갱신<br/>(아직 반영 안 된 pending까지 포함해 계산)"]
  Navigate2 --> Mirror
  Navigate2 -->|"새 목록 응답이 0.5초 넘게 늦으면"| Applying["이전 목록을 흐리게 덮고<br/>'결과를 불러오는 중이에요.' 표시"]

  Focus["데스크톱 입력창 포커스<br/>(최근검색 1개 이상)"] --> Dropdown["최근검색 드롭다운 열림<br/>(role=grid, 헤더 고정+행만 스크롤)"]
  ArrowOpen["닫힌 상태에서 ↓<br/>(최근검색 1개 이상)"] -->|"첫 검색어 활성"| Dropdown
  Dropdown -->|"행 클릭 또는 ↓+Enter<br/>(입력창도 그 검색어로 채움)"| Submit
  Dropdown -->|"행의 X 또는 →+Enter"| RemoveOne["그 항목만 삭제, 드롭다운 유지"]
  Dropdown -->|"모두 지우기(Tab 밖, ↑+Enter로도 도달)"| ClearAll["전체 삭제 → 0개면 닫힘"]
  Submit -->|"/post에서 데스크톱 제출<br/>(모바일은 항상 위 navigate·replace라 filter 버림)"| Preserve["updateSearchParams: q만 갱신<br/>filter 등 기존 파라미터 보존"]
```

## 2. 전제 지식

- **가정하지 않는 지식**: React Router의 `useSearchParams`, React Query의 캐시 무효화.
  [`docs/FE-ARCHITECTURE.md`](./FE-ARCHITECTURE.md) §5 "3-Layer API 패턴"과 `.claude/CLAUDE.md`의 "React Query 라이프사이클 주의" 절을 먼저 보면
  이 문서의 `post.queries.ts`·`post.keys.ts` 언급이 더 잘 읽힌다.
- **가정하는 지식**: FSD 레이어 구조(`entities`/`widgets`/`features`)와 URL이 상태 저장소로
  쓰일 수 있다는 개념.
- 검색창을 헤더로 통합한 배경은 [`docs/DECISIONS.md`](./DECISIONS.md)의 "2026-09-06 —
  검색창 헤더 통합 + 모바일 칩 높이 되돌림" 항목, 검색어 유지 결정의 배경은 같은 문서
  "2026-09-07 — 헤더 검색어 유지" 항목 참고.

## 3. 사용한 도구·기술

**기능 자체**

- React Router `useSearchParams`/`useLocation` — URL을 검색어 저장소로 사용
- BE OpenAPI 생성 타입 — 응답 타입(`post.dto.ts`의 `PostListResponse`)에 `correctedSearch` 등이 정의된다(Zod 런타임 검증 없음)
- Zustand — 봇 글 숨기기(`hideBots.store.ts`)만 예외적으로 사용 (개인 설정이라 URL 대상 아님)

**구현·검증 과정에서 쓴 도구**

- Vitest + Testing Library — `NavbarSearch.test.tsx`, `MobileNavbarSearch.test.tsx`, `RecentSearchPanel.test.tsx`,
  `Navbar.test.tsx`, `PostListFilter.test.tsx`, `PostList.test.tsx`, `usePostList.test.tsx`, `search-parser.test.ts`,
  `useSearchParamsDraft.test.tsx`
- 웹 리서치([Baymard #346](https://baymard.com/blog/persist-search-queries)) — 검색어 유지
  여부의 UX 근거 확보

## 4. 왜 만들었나

헤더 검색을 데스크톱·모바일에 붙인 뒤, 제출하면 입력창이 곧바로 비워지는 게 원래 동작이었다.
이 동작을 명시적으로 서술한 문서가 없었고("의도인지 버그인지" 판단 근거 부재), 실제로는
[Baymard 가이드라인 #346](https://baymard.com/blog/persist-search-queries) — 검색어를
비우는 사이트는 데스크톱 33%·모바일 42%뿐 — 이 다수 관행과 어긋나는 소수파 패턴이었다. 이 문서는 "검색어가 지금 어떻게 저장·표시되는가"를 한곳에 정리해, 다음에 이
영역을 만지는 사람이 코드를 처음부터 다시 추적하지 않게 한다.

## 5. 구조

핵심 설계 결정은 "URL `q`가 유일한 SSOT"라는 것이다. 헤더 검색창(데스크톱
[`NavbarSearch.tsx`](../src/widgets/layout/navbar/ui/NavbarSearch.tsx), 모바일
[`MobileNavbarSearch.tsx`](../src/widgets/layout/navbar/ui/MobileNavbarSearch.tsx))과 게시글
목록 필터 카드([`PostListFilter.tsx`](../src/widgets/post/post-list/ui/PostListFilter.tsx))는
둘 다 이 `q`를 각자 구독하는 **미러**일 뿐, 서로 상태를 공유하지 않는다. 두 미러가 값을
주고받으려면 반드시 URL을 거쳐야 한다.

```mermaid
flowchart LR
  subgraph "SSOT"
    Q["URL ?q=..."]
  end
  NavbarSearch["NavbarSearch<br/>(useNavbarSearch)"] -->|"navigate"| Q
  Q -->|"렌더 중 동기화"| NavbarSearch
  MobileNavbarSearch["MobileNavbarSearch<br/>(useNavbarSearch)"] -->|"onSubmit → navigate"| Q
  Q -->|"렌더 중 동기화"| MobileNavbarSearch
  PostListFilter["PostListFilter<br/>(usePostListFilter)"] -->|"toggleSearchTag"| Q
  Q -->|"렌더 중 동기화"| PostListFilter
  PostCard["PostCard 카테고리 칩<br/>(usePostCard.handleCategoryClick)"] -->|"q = @이름 (쓰기 전용)"| Q
  PostCardAuthor["PostCard 작성자 이름<br/>(usePostCard.handleAuthorClick)"] -->|"q = ##quot;닉네임#quot; (쓰기 전용)"| Q
```

**왜 헤더 입력창을 `PostListFilter`의 `flushSync` 낙관적 미러 경로에 끼워 넣지 않았나**:
두 컴포넌트의 공통 조상이 `RootLayout` 수준이라 상태를 공유하려면 새 스토어가 필요한데,
그건 "SSOT는 URL"이라는 결정을 되돌리는 것이다. 대신 헤더 입력창은 URL 변화를 한 틱 늦게
따라가는 것을 허용한다 — React Router의 `startTransition` 완료 후 반드시 수렴한다.

**왜 헤더 검색은 `/post`에서만 URL을 미러하나**: 북마크 페이지([`BookmarkSearch`](../src/widgets/bookmark/bookmark-search/ui/BookmarkSearch.tsx),
[`useBookmarkSearch.ts`](../src/widgets/bookmark/bookmark-search/hooks/useBookmarkSearch.ts))도
같은 이름의 `q` 파라미터를 쓴다. 헤더는 `Navbar.tsx`에서 전 페이지에 렌더되므로, 경로를
가리지 않으면 `/bookmark?q=...`에서 헤더 검색창에 북마크 검색어가 잘못 표시된다. 근거:
[`docs/DECISIONS.md`](./DECISIONS.md) "2026-09-07" 항목.

**URL 쓰기는 `useSearchParamsDraft`를 거친다 — 직접 `.set()`/`.delete()`하지 않는다.**
`toggleSearchTag`/`toggleFilter`(`usePostList.ts`)는 `useSearchParams()`가 돌려주는 공유
URLSearchParams 인스턴스를 그 자리에서 고치지 않는다. 대신
[`useSearchParamsDraft`](../src/shared/hooks/useSearchParamsDraft.ts)가 "커밋된 URL 또는
아직 반영 안 된 pending 값" 위에 사본을 만들어 그 사본만 고친다. `RouterProvider.tsx`의
`v7_startTransition: true` 때문에 필터 변경으로 목록 쿼리가 suspend하는 동안(정지 구간)
React가 보는 `location.search`는 API 응답이 올 때까지 안 바뀌는데, 그 구간 안에서 칩을
연속으로 클릭해도 각 클릭의 의도가 pending 위에 이어붙어 유실되지 않는다. 자세한 경위는
§10과 [`docs/DECISIONS.md`](./DECISIONS.md) "2026-09-14" 항목 참고. 데스크톱 헤더의
`submitQuery`(`NavbarSearch.tsx`)도 `/post`에 있을 때는 이 훅을 거친다 — 그래야 검색
제출이 게시글 범위 필터(`filter`) 등 기존 파라미터를 지우지 않는다.

**범위 칩은 "북마크한·좋아요한·내가 작성한·나만 볼 수 있는" 4개다.** 켜진 값은 URL `filter`에
콤마로 이어 붙고(`?filter=isBookmarked,isLiked`), BE `GET /post`가 AND로 묶는다. 칩 키 목록은
[`post-list-payload.ts:9`](../src/widgets/post/post-list/utils/post-list-payload.ts#L9)의
`SCOPE_FILTERS` 하나이고, "조건 N개" 카운트·초기화(`usePostListFilter.ts`)와 로그아웃 상태의 요청
차단(아래 문단)이 이 배열을 본다. 새 칩을 추가하면서 여기 빠뜨리면 그 칩만 켠 상태에서 카운트가 안
뜨고 초기화도 아무 일을 하지 않는다(`PostListFilter.test.tsx`가 "좋아요한"으로 이를 검증한다). BE는
모르는 `filter` 값을 조용히 무시하므로, 새 값은 BE를 먼저 배포한다.

**범위 칩은 로그인해야 쓴다(2026-11-23).** 네 값 모두 "내" 북마크·좋아요·글을 가리켜 로그인이 있어야 뜻이
있다. 예전에는 토큰 없이 그대로 요청하면 BE가 조건을 버리고 전체 공개 글을 주거나("나만 볼 수 있는"은 빈 목록)
해서, 사용자는 왜 그런 결과가 나왔는지 알 수 없었다(2026-11-23 운영에서 토큰 없는 요청 5건으로 재현 — 표와 업계
비교는 [계획 문서](./plans/2026-11-23-login-only-filter-chips.md)). 그래서 로그아웃 상태에서는 이 필터가 붙은
목록을 요청하지 않는다. BE도 토큰 없는 범위 필터 요청을 401 `NOT_LOGGED_IN`으로 거절한다(2026-11-24, BE
[#227](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/227) — 배포 뒤 운영에 토큰 없는 요청 6건을 보내 범위 값
4종은 401, 필터 없음과 `excludeBots`는 200임을 확인). 화면이 그 요청을 보내지 않으므로 평소에는 이 응답을 볼 일이
없다 — 화면을 거치지 않은 요청에 대한 서버의 최종 판정이다.

- **꺼진 칩을 누르면** 칩과 주소를 바꾸지 않고 로그인 창을 띄운다(`usePostListFilter.ts`의
  `handleToggleFilter`가 [`useAuthGuard`](./AUTH.md)를 `resumeAfterLogin`으로 부른다). 로그인하면 창이 닫힌 뒤
  그 칩이 켜지고, 로그인하지 않고 닫으면 아무 일도 없다. 켜진 칩을 끄는 데는 로그인이 필요 없다 — 칩을 켠 채
  로그아웃한 뒤에도 끌 수 있어야 한다.
- **주소에 필터가 남아 있으면**(칩을 켠 채 로그아웃·로그인 만료, 그 주소로 바로 진입) 목록 자리에 로그인 안내와
  [로그인] 버튼을 둔다(`PostList.tsx`의 `PostListLoginNotice`). 판정은
  [`usePostListLoginGate.ts`](../src/widgets/post/post-list/hooks/usePostListLoginGate.ts)의 `needsLogin`이고,
  목록과 라우트의 미리 받기(`AppRoutes.tsx`의 `PostFeedPrefetch`)가 함께 본다. 로그인하면 그 조건의 목록이 바로
  나오고, 칩을 끄거나 초기화하면 일반 목록으로 돌아간다.
- 주소의 `filter`는 쉼표로 나눈 값의 앞뒤 공백을 떼고 본다(`post-list-payload.ts`의 `hasLoginOnlyFilter`). BE가
  같은 방식으로 읽어(BE `PostService.kt`의 `getPostsByCursor`) 손으로 친 주소(`?filter=%20isMyPosts`)도 같은 조건이다.
  공백을 떼는 것은 이 판정뿐이라, 그런 주소에서는 안내는 뜨는데 칩이 꺼져 보이고 초기화가 듣지 않는다(§11).
- **남는 요청 한 건**: 칩을 켠 채 로그아웃하는 순간, 아직 떠 있던 목록이 토큰 없이 한 번 다시 요청한다
  (`AuthUtil.clearQueries`의 `resetQueries`, [AUTH.md](./AUTH.md) §8-E). 화면은 곧 로그인 안내로 바뀌어 그 응답을
  쓰지 않는다. BE가 이 요청에 401을 주므로 캐시에는 실패로 남고, 다시 로그인할 때 지워진다(코드 추적 — 로그인 성공
  처리가 데이터 없는 에러 캐시를 리셋한다, `auth.queries.ts`). e2e "로그인 안내의 버튼으로 다시 로그인하면"은 401
  목에서 그 결과(목록이 나오고 실패 문구가 없다)를 본다. 인증 공용 코드는 고치지 않고 두었다(§9에 측정).
- 안내의 모양(자물쇠·제목·설명·버튼)과 문구(켜진 칩과 상관없는 한 가지)는 실제 스타일 시안 네 가지를 나란히 보고
  사용자가 골랐다(2026-11-23). 고르지 않은 안: 문구 한 줄+버튼, 제목·설명 두 줄+버튼, 칩 이름을 넣은 문구.
- 로그인 뒤 재개는 클릭이 아니라 로그인 창이 닫힌 뒤에 불려, 주소를 쓰는 경로가 클릭 때와 다르다(§10).

"좋아요한"(2026-10-14)은 좋아요한 글을 다시 찾을 방법이 없던 빈 곳을 메운다. "내 댓글"을
좋아요·북마크까지 담는 "내 활동" 페이지로 넓히는 안(종류별 탭, 한 목록에 섞는 타임라인)과
비교해 칩 하나로 정했다. 비교와 다른 서비스 선례는
[계획 문서](./plans/2026-10-14-liked-filter-chip.md)에 있다. 이 선택으로 감수한 점:

- 정렬은 좋아요한 순이 아니라 피드와 같은 글 작성순이다
- 이 칩을 켠 목록에서 좋아요를 취소해도 카드가 좋아요 아이콘만 꺼진 채 남고, 다음 재조회 때 빠진다.
  "북마크한"과 같은 동작이고 좋아요 캐시 코드는 바꾸지 않았다([`POST.md`](./POST.md) §11)
- 좋아요가 10,000개를 넘는 회원은 최근에 좋아요한 10,000개 안에서만 걸러진다(2026-11-18, BE #222). 좋아요한 글 번호를
  한 번에 넘기는 수에 DB 연결 프로그램의 한계가 있어서다. 그때만 BE가 목록 응답에 `likedFilterLimit`(10000)을 싣고,
  화면은 목록 위에 "최근 좋아요 10,000개까지 보여요"를 적는다. 결과가 없을 때도 빈 목록 안내 위에 함께 보인다.
  - **자리는 목록 맨 위 가운데다**(자판 보정 안내와 같은 자리·모양, 사용자 선택). 실제 화면 미리보기 2안을 비교했다.
  - **기각: 필터 카드 안, 칩 줄 바로 아래.** 켠 칩과 가까워 무엇에 대한 안내인지 읽기 쉽지만, 칩을 누른 뒤 응답이 오면
    카드가 한 줄 늘어 "봇 글 숨기기·초기화" 줄과 목록이 아래로 밀리고, 같은 종류의 안내가 두 자리로 갈린다.
  - 숫자는 서버 값을 그대로 쓴다. FE는 10,000이라는 상수를 따로 들지 않는다.
- 자리는 "북마크한" 바로 뒤, 켜진 색은 좋아요 버튼과 같은 critical 색(`bg-bg-critical-solid`)이다(위치 2안·색 2안 시안
  비교 후 사용자 선택: https://claude.ai/artifact/QLhkfEDkpYT6UdGZfRch2D)

**정지 구간에 뒤로/앞으로 가기를 하면 라우터 구독으로 따로 정리한다.** 뒤로가기(POP)는 돌아간
history 항목의 `location.key`를 그대로 되돌려주므로, 커밋 전에 원래 항목으로 돌아가면 React
쪽에서는 커밋된 URL이 한 번도 안 바뀐 것으로 보인다 — 렌더 중 미러 동기화도, `location.key`
기준의 pending 폐기도 돌지 않는다. 그래서 [`router-events.ts`](../src/shared/lib/router/router-events.ts)의
`RouterEvents.onPop`이 라우터 자체의 구독(`router.subscribe`)으로 POP을 받아, pending을 비우고
(`useSearchParamsDraft`) 칩 미러를 돌아간 URL로 맞춘다(`usePostListFilter`). raw `popstate`
리스너는 [`docs/DECISIONS.md`](./DECISIONS.md) 뒤로가기 정책의 금지 사항이라 쓰지 않았다.

**정지 구간이 길어지면 이전 목록을 흐리게 덮는다.** 필터 칩·검색어·카드 카테고리 칩으로 조건을 바꾸면 주소는 바로
바뀌지만 목록은 응답이 올 때까지 이전 결과다. 그 사이를 사용자가 새 결과로 읽지 않도록,
[`usePostListApplying`](../src/widgets/post/post-list/hooks/usePostList.ts)이 "적용 중"을 판정하고
[`PostList.tsx`](../src/widgets/post/post-list/ui/PostList.tsx)가 덮개를 그린다.

- 판정: 라우터의 최신 위치(`RouterEvents.onNavigate`)와 React가 커밋한 위치(`useLocation`)가 같은
  경로인데 쿼리가 다르면 "적용 중"이다. 다른 페이지로 가는 이동은 곧 언마운트되므로 보지 않는다.
- 0.5초(`LOADING_INDICATOR_DELAY_MS`, 스켈레톤과 같은 값)가 지나야 띄운다. 응답 대부분은 그 안에
  와서 아무것도 보이지 않는다.
- 모양: `bg-bg-layer-basement/60` 덮개 + 스피너와 "결과를 불러오는 중이에요." 알약. 알약은 navbar 바로
  아래(`top-[calc(var(--navbar-height)+1rem)]`)에 붙어 목록을 내려 본 상태에서도 보인다.
  덮개가 떠 있는 동안 이전 카드는 눌리지 않는다.
- 최신 위치는 `useSyncExternalStore`가 아니라 `useState` + 구독으로 받는다. 정지 구간에 칩을 또
  누르면 이 값이 transition 도중에 바뀌는데, `useSyncExternalStore`면 React가 그 transition을
  블로킹으로 다시 돌려 이전 목록 대신 스켈레톤이 뜰 수 있다(react.dev 주의 사항).
- 봇 글 숨기기 스위치는 URL을 바꾸지 않는다. 대신 store 값과 목록이 조회에 쓰는 늦춘 값
  (`useDeferredValue`)이 다른 동안을 "적용 중"으로 본다 — 늦춘 값을 쓰는 이유는 §10 "봇 글 숨기기를
  켜면 피드가 좌우로 흔들림".
- 왜 목록 쪽(A2)을 골랐는지, 기각한 안(필터 카드 스피너 등)과 근거는
  [`docs/DECISIONS.md`](./DECISIONS.md) "2026-10-15" 항목.

**게시글 카드의 카테고리 칩도 `q`에 쓰는 진입점이다(쓰기 전용).** 카드의 카테고리 칩을
누르면 [`usePostCard.ts`](../src/widgets/post/post-card/hooks/usePostCard.ts)의
`handleCategoryClick`이 검색어를 `@이름` 하나로 바꾼다. 경로 분기는 헤더의 `submitQuery`와
같다 — `/post`에서는 `useSearchParamsDraft`로 `q`만 바꿔 범위 칩(`filter`)을 유지하고,
북마크·상세 등 다른 페이지에서는 그 페이지의 파라미터를 옮기지 않고 `/post?q=@이름`으로
이동한다. 카드 칩은 URL을 읽지 않는다(선택 상태 표시 없음) — 적용 결과는 목록 필터 카드의
필터 칩이 URL에서 파생해 보여준다. 파서는 공백에서 태그를 끊으므로 공백이 든 카테고리 이름은 필터 칩과
똑같이 깨지지만, 2026-09-30 운영 API(`GET /api/common/category-option`)로 확인한 8개(백엔드·
프론트엔드·AI·디자인·DevOps·모바일·데이터·라이프스타일)에는 공백이 없다.

누른 뒤 걸러진 목록은 맨 위부터 보인다 — 이 동작은 카드 쪽 코드가 아니라 전역 규칙이 맡는다
([`FE-ARCHITECTURE.md`](./FE-ARCHITECTURE.md) §25). 처음(#258)에는 `/post` 분기에서
`window.scrollTo({ top: 0 })`를 직접 불렀다. 직접 측정해 보니 1400px에서 누르면 스크롤이 그대로
있다가 짧아진 목록 끝(310px)에 걸렸기 때문이다. 2026-09-30 원인을 계측으로 확인했다(헤더 검색으로
재현, `window.scrollTo` 호출 스택 기록): `<ScrollRestoration/>`은 제대로 `scrollTo(0,0)`을 했고,
3ms 뒤 가상 스크롤(TanStack Virtual)이 옛 스크롤 위치 캐시 기준으로 "위쪽 행 보정"을 걸어
`scrollTo({top:1121})`로 되돌렸다. 즉 헤더 검색 제출·칩도 같은 문제를 겪고 있었다.
`useWindowGridVirtualizer.ts`에 가드를 넣어 원인을 고치고 카드의 `scrollTo`는 지웠다
([`DECISIONS.md`](./DECISIONS.md) 2026-09-30 "URL이 바뀌면 맨 위로" 항목).

카드의 카테고리 칩은 필터 칩처럼 **토글하지 않고 교체**한다(2026-09-30 사용자 결정):

| 안                   | 피드에서 누르면                                                 | 채택 여부와 이유                                                                                                            |
| -------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| 교체                 | `q`를 `@이름` 하나로 바꿈(키워드·다른 태그 제거, `filter` 유지) | **채택.** 피드·북마크·상세 어디서 눌러도 "이 카테고리 글 보기" 한 가지 뜻이다                                               |
| 필터 칩과 동일(토글) | 기존 태그에 추가, 이미 있으면 해제                              | 기각. 이미 그 카테고리로 필터 중일 때 카드에서 누르면 필터가 **풀려**, 카드를 누르는 의도("이거 더 보기")와 반대로 동작한다 |

태그 배지는 이 동작이 없다 — 누르면 카드 전체 클릭(stretched link)의 일부로 상세로 간다.
자유 검색어는 BE에서 제목·설명·태그·AI 요약(과 내 메모)을 한꺼번에 부분 일치로 찾고 의미 검색까지 섞어서,
태그를 검색으로 연결하면 "이 태그가 붙은 글"이 아닌 결과가 나오기 때문이다
([`docs/DECISIONS.md`](./DECISIONS.md) 2026-09-30 항목의 "후속으로 남긴 것").

칩 모양은 그대로 두고 버튼에 `py-0.5 -my-0.5`를 줘서 누르는 영역만 24px 이상으로 넓혔다(2026-11-06
데스크톱 Chromium 직접 측정: 칩 높이 22px, 버튼 높이 26px).
[WCAG 2.2의 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)은
대상 크기를 _"최소 24×24 CSS 픽셀"_ (번역)로 요구하고, 겹치는 대상은 _"같은 동작을 하지 않으면
겹친 영역을 측정에서 제외"_ (번역)한다 — 카드 전체가 상세 링크라서 칩은 간격 예외를 받을 수
없다. 음수 마진으로 레이아웃 기여분을 없애는 기법은 같은 파일의 ⋮ 메뉴에서 가져왔다.
hover 표현은 제목과 같은 밑줄이다(3안 비교 후 사용자 선택:
https://claude.ai/artifact/EWPPK41PnY3AVQhtWNjpAw).

**게시글 카드의 작성자 이름도 같은 방식의 진입점이다(2026-12-22).** 목록 카드에서 작성자 이름을 누르면
[`usePostCard.ts`](../src/widgets/post/post-card/hooks/usePostCard.ts)의 `handleAuthorClick`이 검색어를
`#"닉네임"`(따옴표로 감싼 닉네임) 하나로 바꾼다. 경로 분기·교체 규칙은 카테고리 칩과 같은 지역 함수(`searchFeedBy`)를 쓴다.
아바타는 지금처럼 사진 크게 보기이고, 탈퇴한 작성자는 닉네임이 없어 누를 수 없는 글자로 둔다(`PostCard.tsx`).
이름은 굵고 진한 글자에 마우스를 올리면 밑줄이다 — 마우스가 없는 휴대폰에서도 누를 수 있어 보이도록 사용자가 골랐다.
누르는 영역은 카테고리 칩처럼 안쪽 여백과 같은 크기의 음수 마진으로 넓혀(이름 버튼은 `px-1 py-1 -mx-1 -my-1`에 최소 폭 `min-w-6`, 칩은 `py-0.5 -my-0.5`) 24px 이상이다.

화면 읽기 프로그램은 이름 버튼을 `OO 님의 글 보기`로 읽는다([`texts.ts`](../src/shared/config/texts.ts)의
`postAuthorFilterBy`). 닉네임 뒤를 띄운 것은 2026-12-22 사용자 결정이다. 처음에는 `OO님의 글 보기`로 붙여 썼는데, PR CI의
`e2e/page-a11y`에서 axe `label-content-name-mismatch`(WCAG 2.5.3 "레이블이 이름에 포함")가 실패했다(#865). 이 규칙은 버튼에 보이는
글자가 읽는 이름 안에 들어 있는지 보는데, 설치본 axe-core 4.14.1은 띄어쓰기로 자른 낱말 단위로 비교해 `닉네임님의`를 한 낱말로 보고
보이는 닉네임이 이름에 없다고 판정한다. 음성으로 "닉네임 눌러"라고 말해 버튼을 찾는 사람을 위한 규칙이라, 닉네임이 따로 선 낱말이
되도록 띄웠다. 읽는 이름을 aria-label 대신 화면에 숨긴 글자로 만들면 같은 문장을 붙여 쓸 수 있지만, 검사 대상에서 빠질 뿐 음성 조작
쪽 문제는 그대로라 고르지 않았다. 보이는 글자 뒤에 조사를 붙이는 읽는 이름을 새로 만들 때도 같은 이유로 띄어 쓴다.

손으로 치는 `#닉네임`은 BE가 닉네임에 그 글자가 든 회원 모두를 찾는 **부분 일치**다(`kim`이면 `kimchi`도). 검색하는 사람은
정확한 닉네임을 모르고 치는 경우가 많아 그대로 둔다. "이 사람 글만"이라는 클릭의 뜻과는 맞지 않아, 따옴표로 감싼 `#"닉네임"`을
**정확 일치**로 읽는다. [`search-parser.ts`](../src/widgets/post/post-list/utils/search-parser.ts)의 `parseSearchQuery`가
`#"닉네임"`을 `author`로 떼어 보내고, BE는 대소문자만 무시하고 닉네임이 정확히 같은 회원의 글을 돌려준다(BE
`MemberService.findIdsByNicknameIn`, BE #331). 닉네임에는 따옴표·공백이 들어갈 수 없어(BE 닉네임 규칙
`^[a-zA-Z0-9가-힣_.-]*$`) 따옴표가 낱말을 깨지 않는다. 따옴표의 짝이 맞지 않거나 비어 있으면(`#"kim`, `#""`) 정확 일치로 보지
않고 지금처럼 `#` 부분 일치로 보낸다.

| 표기        | 보내는 쿼리 | 찾는 회원                                | 여러 개                             |
| ----------- | ----------- | ---------------------------------------- | ----------------------------------- |
| `#닉네임`   | `nickname`  | 닉네임에 그 글자가 든 회원(부분 일치)    | 그중 누구의 글이든(OR), 앞 10개까지 |
| `#"닉네임"` | `author`    | 닉네임이 정확히 같은 회원(대소문자 무시) | 그중 누구의 글이든(OR)              |

`#"닉네임"`은 `#` 태그와 같은 규칙으로 잘리므로, 필터 카드의 라벨 칩을 눌러도 `toggleSearchTag`가 이 조건을 남기고 "조건 N개
적용 중"에도 한 개로 센다(`usePostListFilter.ts`의 `computeAppliedFilterCount`).

`#`을 여러 개 쓰면 각자 자기 방식(부분 일치·정확 일치)으로 찾은 회원을 **모두 합친다**. `#kim #"lee"`는 닉네임에 `kim`이 든 회원과
`lee`의 글을 함께 보여 준다(BE `PostService.resolveAuthorFilter`, BE #347, 2026-12-24 사용자 결정). `@카테고리` 여러 개가 이미 이렇게
동작한다. 두 조건을 모두 만족하는 회원만 남기던 전 방식은 `#kim #"lee"`가 0건이고, 한 사람으로 좁히는 일은 `#"닉네임"` 하나로
할 수 있어 버렸다. 대신 `#kim` 뒤에 이름을 덧붙여도 결과가 줄지 않는다. 부분 일치는 이름마다 회원을 한 번씩 조회하므로 앞
10개까지만 찾고, 11번째부터는 안내 없이 무시한다.

정확 일치 표기를 고른 과정(2026-12-22 사용자 결정, 경위는 [`plans/2026-12-22-post-author-filter.md`](./plans/2026-12-22-post-author-filter.md)
결과 블록):

| 안                                                | 기각·채택 이유                                                                                                                                            |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `#"닉네임"` 따옴표                                | **채택.** 일반 사용자에게 "정확히"로 통하는 표기가 따옴표다(Google 검색). `#` 기호를 그대로 쓴다                                                          |
| `author:닉네임`                                   | 처음 계획한 표기(GitHub의 `author:`). 검색창과 주소에 영어 낱말이 보여, 인스타그램처럼 기호로 쓰고 싶다는 사용자 의견으로 바꿨다                          |
| `#`를 모두 정확 일치로                            | 손으로 치는 사람은 정확한 닉네임을 모르는 경우가 많아 부분 찾기가 사라진다                                                                                |
| `#` 부분 일치 그대로, 클릭도 `#닉네임`            | 닉네임이 겹치는 회원이 생기면 누른 목록에 다른 사람 글이 섞인다                                                                                           |
| `#닉네임`이면 그 계정 글 먼저, 다음 비슷한 닉네임 | BE 정렬·커서·응답 표시가 함께 바뀌고, 어디까지가 그 사람 글인지 경계를 그려야 한다. 닉네임이 겹치는 쌍이 운영에 0쌍이라(2026-12-22) 지금은 얻는 것이 작다 |

- Google은 _"정확히 일치하는 결과를 찾으려면 단어나 구절을 따옴표 안에 넣는다"_ (번역,
  [Refine Google searches](https://support.google.com/websearch/answer/2466433?hl=en)).
- Jira는 `=`(정확히 같음)와 `~`(포함·유사)로 나누고([JQL operators](https://support.atlassian.com/jira-software-cloud/docs/jql-operators/)),
  GitHub는 `in:login`(부분)과 `user:`·`author:`(정확)로 나눈다 — 둘 다 업무·개발자용 고급 검색이다.
- NN/g는 검색 471건 중 기호를 쓴 검색이 하나도 없었다고 쓰고
  ([Search: Visible and Simple](https://www.nngroup.com/articles/search-visible-and-simple/)), 기호 지원 권고를 거두면서
  정확한 구절의 따옴표만 예외로 남겼다고 한다([The State of Ecommerce Search](https://www.nngroup.com/articles/state-ecommerce-search/)).
  두 글은 검색 결과 요약으로 확인했다(재인용, 원문 직접 확인 안 함).

**최근검색어 저장소는 `Navbar`에서 한 번만 구독한다.** [`useRecentSearches.ts`](../src/widgets/layout/navbar/hooks/useRecentSearches.ts)는
[`useAppLocalStorage.ts`](../src/shared/hooks/useAppLocalStorage.ts)를 쓰는데, 그 훅의
`storage` 이벤트 동기화는 **다른 탭 전용**이라 같은 탭에서 두 인스턴스를 따로 호출하면
서로 어긋난다. 그래서 `Navbar.tsx`가 `useRecentSearches()`를 한 번만 호출하고, 데스크톱
드롭다운(`NavbarSearch`→`RecentSearchDropdown`)과 모바일 패널(`RecentSearchPanel`)
모두에게 props로 내려준다 — 어느 쪽도 이 훅을 직접 호출하지 않는다.

**닫힌 데스크톱 드롭다운도 ↓로 연다(2026-11-01).** 입력창에 이미 포커스가 있으면 다시 클릭해도
`onFocus`가 불리지 않아, ESC로 닫거나 검색한 뒤에는 다시 열 방법이 "다 지우기"나 "다른 곳을 눌렀다
다시 포커스"뿐이었다. 그래서 닫힌 상태의 ↓가 목록을 열면서 첫 검색어를 활성화한다(`NavbarSearch.tsx`의
`handleKeyDown`). 열림 조건은 포커스와 같다 — 보이는 목록(입력값으로 거른 최근 검색어, 아래 2026-12-19 문단)이
1개 이상이면 연다.

- [WAI-ARIA APG Combobox 패턴](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)은 ↓를 _"팝업이
  있으면 포커스를 팝업 안으로 옮긴다"_ (번역)로 정의한다. 같은 APG의
  [목록 자동완성 예제](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-autocomplete-list/)는
  _"입력이 비어 있고 목록이 안 보이면, 목록을 열고 첫 옵션으로 시각적 포커스를 옮긴다"_ (번역)고 적는다.
- React Aria `useComboBox`(2026-11-01 main 브랜치, [소스 폴더](https://github.com/adobe/react-spectrum/tree/main/packages/react-aria/src/combobox))도 ↓에서
  `state.open('first', 'manual')`을 부른다. [공식 문서](https://react-aria.adobe.com/ComboBox)는 `manual` 모드를
  _"트리거 버튼을 누르거나 화살표 키를 쓸 때만 팝오버가 열린다"_ (번역)고 설명한다.
- 열기만 하고 아무 항목도 활성화하지 않는 안도 있었다. 하지만 열린 상태의 첫 ↓도 이미 첫 검색어로 가므로,
  열림 여부와 상관없이 "↓ 한 번 = 첫 검색어"가 되도록 활성화하는 쪽을 골랐다(사용자 결정).
- 닫힌 상태의 ↑는 넣지 않았다. React Aria는 ↑에서 마지막 항목으로 열지만, 여기서 ↑ 방향의 끝은
  "모두 지우기"라 Enter 한 번에 기록 전체가 지워질 수 있다.

**글자를 치는 동안 맞는 최근 검색어를 걸러 보여 준다(2026-12-19).** 예전에는 한 글자라도 치면 목록이 닫혀, 예전
검색어를 다시 고르려면 입력을 비워야 했다. 지금은 입력값이 들어간 최근 검색어만 보여 준다.
[`recent-search-combobox.ts`](../src/widgets/layout/navbar/utils/recent-search-combobox.ts)의 `filterRecentSearches`가 맡는다.

- **부분 일치**로 거르고 대소문자와 앞뒤 공백은 무시한다. APG 목록 자동완성 예제는 앞글자 일치다(예제 소스
  `combobox-autocomplete.js`의 `filterOptions`를 받아 확인). 한국어 검색어는 "리액트 훅"처럼 뒤쪽 낱말로 찾는 일이
  많아 부분 일치를 골랐다(사용자 선택). 서버에 요청하지 않는 거르기라, 2026-11-19에 같은 안을 고르지 않았을 때
  걱정한 임베딩 한도와는 상관없다.
- 입력값이 있는 채 클릭이나 ↓로 열어도 **늘 입력값으로 거른다.** 다른 최근 검색어를 보려면 입력을 먼저 비운다.
  "칠 때만 거르고 열 때는 전체"는 같은 입력값인데 여는 방법에 따라 목록이 달라져 고르지 않았다(사용자 선택).
- 맞는 게 없으면 목록이 보이지 않는다(`isListOpen`은 `isOpen && 거른 목록 1개 이상`). 글자를 치거나 초점이 올 때도
  보일 줄이 있을 때만 `isOpen`을 켠다(`recent-search-combobox.ts`의 `recentSearchComboboxReducer`). 켜 두면 ESC 2단계나
  다른 탭에서 최근 검색어가 생길 때 목록이 저절로 열린다(§10 "맞는 게 없을 때 ESC 2단계로 목록이 다시 열림").
- 거르는 중에는 머리 줄("최근 검색" 제목과 "모두 지우기")을 뺀다. 걸러진 몇 개만 보이는데 "모두 지우기"를 누르면
  안 보이는 기록까지 지워진다. 제목만 남기려면 칸(`gridcell`) 없는 `row`가 생겨 grid 구조에 맞지 않아 줄째 뺐다
  (실제 화면 시안을 보고 사용자가 골랐다). 그래서 거르는 중 첫 검색어에서 ↑는 입력창으로 나간다.
- 입력창의 `aria-autocomplete`는 거른 목록을 보여 주므로 `list`다(그 전에는 `none`).
- 걸러진 목록은 상태로 두지 않고 렌더 중에 계산한다. react.dev는 _"렌더링 중에 컴포넌트의 props나 기존 상태
  변수로 계산할 수 있는 정보는 그 컴포넌트의 상태에 넣지 말아야 한다"_ (번역,
  [Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure) "Avoid redundant state")고 쓴다.
- 폰 검색 화면(`RecentSearchPanel`)은 입력과 상관없이 전체 목록을 보여 주는 그대로다.

**화살표로 칸을 고르면 시각 초점을 목록으로 옮긴다(2026-12-19).** 예전에는 ↓로 목록에 들어가도 입력창 초점 링이
그대로이고, 고른 칸은 흰 바탕(`oklch(1 0 0)`) 위의 `bg-bg-transparent-pressed`(`oklch(0.97 0 0)`)뿐이라 어디로
옮겼는지 보이지 않았다. 실제 DOM 초점은 표준대로 입력창에 그대로 두고(`aria-activedescendant`), 보이는 표시만 옮긴다.

- APG 목록 자동완성 예제는 목록으로 들어가면 입력 묶음의 `focus` 클래스를 떼고(`setVisualFocusListbox`), 고른
  옵션에 위아래 2px 테두리와 바탕색을 준다(예제 JS·CSS를 받아 확인). 여기서도 고른 칸이 있으면 입력창에
  `data-list-focused`를 달아 초점 선을 끄고(`NavbarSearch.tsx`), ↑로 입력창에 돌아오면 다시 켠다.
- 고른 칸은 `bg-bg-informative-weak`(옅은 파란 바탕, `RecentSearchDropdown.tsx`의 `activeCellClass`)다. 세 시안(파란
  바탕 / 회색 바탕 + 왼쪽 3px 진한 막대 / 회색 바탕 + 2px 진한 테두리)을 실제 화면으로 비교해 사용자가 골랐다.
- **2026-12-31에 파란 2px 선을 안쪽에 더했다**(사용자 결정, [`DESIGN-SYSTEM.md`](./DESIGN-SYSTEM.md) §5 "키보드 초점 표시"). 입력칸의 초점
  선과 같은 선이라 목록으로 옮겨 간 것처럼 보인다. 실제 초점은 입력창에 있어 토큰 CSS가 켜 주지 않으므로 `activeCellClass`가 직접 그린다.
- **바탕만 있을 때의 대비**: 흰 바탕과의 대비는 1.14:1이다(토큰 oklch 값을 sRGB로 바꿔 WCAG 식으로 계산, 막대·테두리 안은
  17.91:1). 국내 기준 KWCAG 2.2 6.1.2 "초점 이동과 표시"는 _"키보드에 의한 초점은 논리적으로 이동해야 하며,
  시각적으로 구별할 수 있어야 한다"_ 고, 해설에서 _"저시력장애인과 지체장애인이 인지할 수 있도록"_ 구별돼야 한다고
  쓰지만 대비 숫자는 정하지 않는다(비공식 사본 [a11ykr.github.io/kwcag22](https://a11ykr.github.io/kwcag22/)에서 확인,
  표준 원문 KS X OT0003은 직접 읽지 않았다). WCAG 2.2 [1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)은
  상태를 알아보는 데 필요한 시각 정보에 3:1을 요구해 바탕만으로는 못 미친다. 위의 파란 선이 그 기준을 채운다.

**목록 아래에 키보드 단축키 안내를 둔다(2026-12-19).** 화살표·←→·Enter·Esc로 조작할 수 있는데 화면에는 검색창을 여는 키 표시뿐이었다.

- `↑↓ 이동 · ←→ 삭제 · Enter 검색 · Esc 닫기` 한 줄이다(←→를 뺀 안과 비교해 사용자가 골랐다). 키 글자는
  `TEXTS.shortcuts`, 설명은 `TEXTS.recentSearch.keyboardHint`에 있다.
- grid 밖에 두고 `aria-hidden`으로 화면 읽기 프로그램에는 감춘다. 그 사용자는 grid 역할과
  `aria-activedescendant`로 위치를 이미 듣는다는 판단이다(검증하지 않았다).
- 터치가 주 입력인 기기에서는 숨긴다(`pointer-coarse:hidden`, 입력창의 단축키 표시와 같은 기준).

**열림·고른 칸의 상태 변경은 리듀서 하나가 맡는다(2026-12-19).** 열림·고른 줄·고른 칸(`isOpen`·`activeRow`·
`activeCol`)이 처리기 7곳(글자 변경·초점·흐림·화살표·Esc·검색·지우기)에서 함께 바뀌어,
[`recent-search-combobox.ts`](../src/widgets/layout/navbar/utils/recent-search-combobox.ts)의
`recentSearchComboboxReducer`로 모으고 `NavbarSearch`는 `useReducer`로 부른다. 검색 제출·URL 변경·입력값 비우기
같은 부수 효과는 컴포넌트에 남는다. 입력창과 드롭다운 두 부품은 그대로 둔다. 커스텀 훅으로 빼지 않은 이유와 기준은
[`FE-ARCHITECTURE.md`](./FE-ARCHITECTURE.md) §29.

### 검색 단축키 ⌘K / Ctrl+K (2027-01-02)

Mac은 ⌘K, Windows는 Ctrl+K를 누르면 헤더 검색창으로 초점이 가고 있던 검색어가 모두 선택된다. 예전에는 `/` 한 글자였다.

```mermaid
flowchart TD
  A["⌘K / Ctrl+K"] --> B{"대화창·메뉴가 열려 있나?"}
  B -->|예| C["아무 일도 하지 않음<br/>(브라우저 주소창으로도 안 감)"]
  B -->|아니요| D{"한글을 조합하는 중인가?"}
  D -->|예| E["조합이 끝난 직후에 검색창으로"]
  D -->|아니요| F["바로 검색창으로"]
```

**글자 하나짜리 단축키를 없앤 이유.** 음성 입력을 쓰거나 키를 잘못 누르기 쉬운 사람에게는 검색창이 갑자기 열린다. 국내 기준 6.1.4
"문자 단축키"는 이렇게 쓴다.

> 단일 문자 단축키(예: 대/소문자, 구두점, 기호 등 글자키나 숫자키 또는 특수문자키)를 제공하는 경우, 오류를 방지하기 위하여 다음 중
> 하나 이상을 충족해야 한다.
>
> — KS X OT0003 한국형 웹 콘텐츠 접근성 지침 2.2(국립전파연구원 게시 원문), https://www.rra.go.kr/ko/reference/kcsList_view.do?nb_seq=5247&nb_type=6

"다음"은 끄기, 기능키를 조합한 재설정, 초점을 받았을 때만 동작하기다. `/`는 셋 다 없었다. 보조 키와 함께 누르는 키는 "단일 문자
단축키"가 아니라서 끄는 설정이 없어도 된다는 것은 이 문장을 읽은 우리 판단이다.

- **끄는 스위치를 고르지 않은 이유**(사용자 결정): [GitHub](https://docs.github.com/en/get-started/accessibility/keyboard-shortcuts)와
  [Gmail](https://support.google.com/mail/answer/6594?hl=en)은 설정에서 끈다. 여기서는 문제를 겪는 사람이 설정을 찾아야 하고, 비로그인
  사용자가 쓸 자리도 따로 만들어야 한다.
- **입력 칸에서도 듣는다**: `/`는 글자라 입력 칸에서 꺼야 했지만 ⌘K는 그럴 필요가 없다. 끄면 Windows에서는 댓글을 쓰다 누른 Ctrl+K가
  브라우저 주소창으로 간다. 초점만 옮기므로 쓰던 글은 남는다.
- **대화창·⋮ 메뉴가 열려 있으면 무시한다**: 창이 초점을 되찾으면서 한 줄 입력 칸의 글자를 모두 선택한다
  (`@radix-ui/react-focus-scope` 1.4.1 `dist/index.mjs:84-122`·`386-393`). 이 조건을 빼고 로그인 창에서 `test@`를 친 뒤 누르고
  `example.com`을 이어 치니 `test@`가 지워졌다(`e2e/search-shortcut.spec.ts`로 재현). 대화창은 검색창이
  `aria-hidden="true"` 안에 있는지로, 메뉴는 열린 `role="menu"`가 있는지로 본다. 이 앱의 메뉴는 배경을 가리지 않아(`dropdown-menu.tsx`의
  `modal` 기본값 `false`) 앞의 조건으로는 잡히지 않는다. 메뉴에서는 글자가 지워질 일이 없지만 같은 규칙으로 맞췄다(사용자 결정). 알림 목록은 배경을 가리지 않는 펼침 창이라 목록이 닫히고 검색창으로 간다.
- **한글 조합 중에는 조합이 끝난 뒤에 옮긴다**: 바로 옮기면 확정되는 글자가 검색창에도 들어간다. macOS Chrome에서 실제 자판으로 댓글 칸에
  `안녕`을 치고 바로 누르니 두 번 모두 검색창에 `녕`이 들어갔고, `compositionend` 뒤에 옮기니 들어가지 않았다(2027-01-02 측정,
  조건마다 1~2번). 댓글 등록 단축키와 비슷한 방법이다([`COMMENT.md`](./COMMENT.md) §10 "한글 조합 중 ⌘+Enter").
- **브라우저 키와 겹친다**(조사 에이전트와 검색 요약으로 확인했고 실제로 눌러 보지는 않았다): Windows [Chrome](https://support.google.com/chrome/answer/157179?hl=en)·[Edge](https://support.microsoft.com/en-us/microsoft-edge/keyboard-shortcuts-in-microsoft-edge-50d3edab-30d9-c7e4-21ce-37fe2713cfad)의
  Ctrl+K는 주소창 검색이고(같은 일을 하는 Ctrl+E는 남는다), Firefox는 Windows·Mac 모두 브라우저 검색에 쓴다
  ([Mozilla](https://support.mozilla.org/en-US/kb/keyboard-shortcuts-perform-firefox-tasks-quickly)).
- **표시와 읽기**: 검색창 오른쪽에 `⌘ + K` / `Ctrl + K`를 보여 주고(터치가 주 입력인 기기에서는 숨긴다), 화면 읽기 프로그램에는
  `aria-keyshortcuts`로 알린다. 폰 폭에서는 헤더 검색창이 숨어 있어 아무 일도 하지 않는다.
- **키와 꺼지는 때를 적는 곳**: 2027-01-02부터 다른 단축키와 함께 단축키 등록부에 있다. 더하거나 바꾸는 순서는
  [`FE-ARCHITECTURE.md`](./FE-ARCHITECTURE.md) §32.

### 내 메모로 찾기 (2026-12-23)

자유 검색어는 로그인한 사람이 글에 적은 메모에서도 찾는다(내 글·남의 글 모두). FE가 보내는 요청은 그대로고 BE가 찾는다.

- 보는 사람의 메모만 본다. 다른 회원과 비로그인은 같은 말로 그 글을 찾지 못한다.
- 메모에 걸린 글은 응답의 `isMemoMatch`가 `true`다. 카드의 "내 메모"는 검색과 상관없이 늘 보여 화면은 이 값을 쓰지 않는다. 이때 `isSemanticMatch`는 `false`라 "검색어와 의미가
  비슷한 글이에요"는 함께 뜨지 않는다.
- 메모는 글자로만 찾고 의미로는 찾지 않는다. 북마크 폴더 내 검색도 같다.
- 입력·수정·표시 모양은 [`POST.md`](./POST.md) §5 "나만 보는 메모"가 정본이다.

## 6. 상태 모델

이 기능은 새 zustand 스토어나 React Query 키 계층을 도입하지 않는다 — 검색어 자체는 URL이,
데이터는 기존 `postKeys`(`post.keys.ts`)가 소유한다. 헤더 입력창의 로컬 state만 아래 훅이
소유한다.

| 상태                                               | 소유자                                                                                                                                                         | 비고                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 검색어 원본(`q`)                                   | URL `searchParams` (React Router)                                                                                                                              | `@카테고리 #닉네임 #"닉네임" 키워드` 형태로 토큰이 섞여 들어간다                                                                                                                                                                                                                                                                                                                                                                                                                          |
| 헤더 입력값                                        | [`useNavbarSearch.ts`](../src/widgets/layout/navbar/hooks/useNavbarSearch.ts)의 로컬 `useState`                                                                | `pathname === '/post'`일 때만 `q`를 초기값·동기화 대상으로 삼는다                                                                                                                                                                                                                                                                                                                                                                                                                         |
| 필터 카드 낙관적 칩                                | [`usePostListFilter.ts`](../src/widgets/post/post-list/hooks/usePostListFilter.ts)의 `optimisticCategoryTags`                                                  | `flushSync`로 URL 반영 전에 즉시 활성화 표시. 뒤로/앞으로 가기(POP)면 `RouterEvents.onPop`으로 돌아간 URL에 다시 맞춘다(§5)                                                                                                                                                                                                                                                                                                                                                               |
| 커밋 전 URL 쓰기 의도(pending)                     | [`useSearchParamsDraft.ts`](../src/shared/hooks/useSearchParamsDraft.ts)의 모듈 스코프 `pendingIntent`                                                         | 정지 구간 동안 `location.key` 기준으로 연속 조작을 이어붙임. 커밋되면(`location.key` 변경) 자동 폐기, 뒤로/앞으로 가기(POP)면 `RouterEvents.onPop`으로 폐기(§5)                                                                                                                                                                                                                                                                                                                           |
| 라우터 최신 위치(정지 구간 판정용)                 | [`usePostList.ts`](../src/widgets/post/post-list/hooks/usePostList.ts)의 `usePostListApplying` 로컬 `useState`                                                 | `RouterEvents.onNavigate`로 갱신. 커밋된 위치와 쿼리가 다르면 "적용 중"(§5)                                                                                                                                                                                                                                                                                                                                                                                                               |
| 봇 글 숨기기                                       | [`useHideBotsStore`](../src/shared/store/hideBots.store.ts) (zustand + localStorage)                                                                           | 기기별 개인 설정이라 URL 대상 아님, "조건 N개" 카운트에서도 제외. 목록 조회는 `useDeferredValue`로 늦춘 값을 쓴다(§10)                                                                                                                                                                                                                                                                                                                                                                    |
| 최근 검색어(모바일·데스크톱 공용)                  | [`useRecentSearches.ts`](../src/widgets/layout/navbar/hooks/useRecentSearches.ts) (localStorage)                                                               | `Navbar`가 한 번만 구독해 양쪽에 props로 내려줌(바로 위 §5 문단 참고)                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 모바일 검색 패널 열림                              | 히스토리 칸의 `state.mobileSearchOpen`(`useBackClosableOverlay`가 라우터 위치에서 읽는다)                                                                      | 구독자 4곳 — `Navbar`(패널 렌더, `useMobileSearchPanel`의 `useBackClosableOverlay('mobileSearchOpen')`)와, 열림만 읽는 `useIsOverlayOpen('mobileSearchOpen')` 세 곳: [`useCommentComposer`](../src/features/comment/create/hooks/useCommentComposer.ts)(댓글 작성 바·시트, 같은 z층 겹침 숨김), [`CreatePostForm`](../src/features/post/create/ui/CreatePostForm.tsx)(등록 버튼 바, 같은 이유로 숨김), [`AppLayout`](../src/app/layouts/app-layout/AppLayout.tsx)(배경 `main` inert 차단) |
| 데스크톱 드롭다운 열림(`isOpen`)                   | [`recent-search-combobox.ts`](../src/widgets/layout/navbar/utils/recent-search-combobox.ts)의 `recentSearchComboboxReducer`(`NavbarSearch.tsx`의 `useReducer`) | **이벤트(포커스/입력/blur/키보드)에서만 갱신 — 입력값에서 파생하거나 effect로 동기화하지 않는다.** ESC 2단계 재오픈 함정은 §10 참고. 목록이 실제로 보이는지는 `isListOpen`(`isOpen && 거른 목록 1개 이상`)으로 읽고, 렌더링·`aria-*`·키 처리는 모두 이 값을 본다(§10 "마지막 검색어를 지워도 열린 채")                                                                                                                                                                                    |
| 데스크톱 드롭다운 활성 셀(`activeRow`/`activeCol`) | 같은 리듀서                                                                                                                                                    | 줄 번호는 입력값으로 거른 목록 기준이다. `activeRow===거른 목록 길이`는 "모두 지우기" 행(거르는 중에는 없다). 실제 DOM 포커스는 항상 입력창에 머물고, 이 값은 `aria-activedescendant`로만 노출된다. 고른 칸이 있으면 입력창에 `data-list-focused`가 붙는다                                                                                                                                                                                                                                |
| 데스크톱 드롭다운에 보이는 목록                    | 상태 아님 — `NavbarSearch.tsx`가 렌더 중에 `filterRecentSearches`로 계산                                                                                       | 입력값이 들어간 최근 검색어(부분 일치). 입력이 비면 전체                                                                                                                                                                                                                                                                                                                                                                                                                                  |

## 7. 운영 파라미터

| 값                                         | 위치                                                                                                                                                                         |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 최근 검색어 최대 개수(10)                  | [`useRecentSearches.ts:5`](../src/widgets/layout/navbar/hooks/useRecentSearches.ts#L5)                                                                                       |
| 검색 단축키(⌘K / Ctrl+K)                   | [`NavbarSearch.tsx:60-69`](../src/widgets/layout/navbar/ui/NavbarSearch.tsx#L60-L69), 키와 꺼지는 때는 [`shortcuts.ts`](../src/shared/shortcut/shortcuts.ts)의 `focusSearch` |
| 데스크톱 드롭다운 행 목록 최대 높이(190px) | [`RecentSearchDropdown.tsx`](../src/widgets/layout/navbar/ui/RecentSearchDropdown.tsx)의 `max-h-[190px]`                                                                     |
| 정지 구간 "불러오는 중" 표시 지연(500ms)   | [`timing.ts:9`](../packages/ui/src/lib/config/timing.ts#L9) `LOADING_INDICATOR_DELAY_MS` — 스켈레톤(`DelayedFallback`)과 같은 값                                             |

## 8. 코드 지도와 자주 하는 수정

| 하고 싶은 것                                                     | 파일:줄                                                                                                                                                                                                                                                                                                                                                                                         |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 헤더 입력값이 URL과 동기화되는 조건 바꾸기                       | [`useNavbarSearch.ts:19`](../src/widgets/layout/navbar/hooks/useNavbarSearch.ts#L19) — `isPostListPage` 판정                                                                                                                                                                                                                                                                                    |
| 검색어 제출(경로·trim·filter 보존) 바꾸기 — 데스크톱             | [`NavbarSearch.tsx:71-108`](../src/widgets/layout/navbar/ui/NavbarSearch.tsx#L71-L108) — `submitQuery`                                                                                                                                                                                                                                                                                          |
| 검색어 제출 바꾸기 — 모바일                                      | [`useMobileSearchPanel.ts:23-34`](../src/widgets/layout/navbar/hooks/useMobileSearchPanel.ts#L23-L34) — `handleSearchSubmit`(최근검색 기록 포함)                                                                                                                                                                                                                                                |
| X 버튼 동작 바꾸기                                               | 공통 [`useNavbarSearch.ts`](../src/widgets/layout/navbar/hooks/useNavbarSearch.ts)의 `handleClear`(데스크톱 전용: 입력 비움 + `/post`면 URL `q` 해제), 데스크톱 [`NavbarSearch.tsx`](../src/widgets/layout/navbar/ui/NavbarSearch.tsx)의 `handleClearClick`, 모바일 [`MobileNavbarSearch.tsx`](../src/widgets/layout/navbar/ui/MobileNavbarSearch.tsx)의 `handleTrailingIconClick`(입력만 비움) |
| 데스크톱 드롭다운 열림/닫힘·화살표 이동 규칙 바꾸기              | [`recent-search-combobox.ts`](../src/widgets/layout/navbar/utils/recent-search-combobox.ts)의 `recentSearchComboboxReducer`(액션 하나가 사용자 동작 하나), 단위 테스트는 같은 폴더의 `recent-search-combobox.test.ts`                                                                                                                                                                           |
| 데스크톱 드롭다운 키 처리(ESC 2단계·Enter·기본 동작 막기) 바꾸기 | [`NavbarSearch.tsx:164-243`](../src/widgets/layout/navbar/ui/NavbarSearch.tsx#L164-L243) — `handleKeyDown`(부수 효과와 `preventDefault`만, 상태 변경은 `dispatch`)                                                                                                                                                                                                                              |
| 입력 중 거르기 규칙(부분 일치·대소문자) 바꾸기                   | [`recent-search-combobox.ts`](../src/widgets/layout/navbar/utils/recent-search-combobox.ts)의 `filterRecentSearches`                                                                                                                                                                                                                                                                            |
| 화살표로 고른 칸의 강조·입력창 초점 선 끄기 바꾸기               | [`RecentSearchDropdown.tsx`](../src/widgets/layout/navbar/ui/RecentSearchDropdown.tsx)의 `activeCellClass`, 선 끄기는 [`NavbarSearch.tsx`](../src/widgets/layout/navbar/ui/NavbarSearch.tsx)의 `data-list-focused` 클래스                                                                                                                                                                       |
| 단축키 안내 줄 문구·숨김 조건 바꾸기                             | [`RecentSearchDropdown.tsx`](../src/widgets/layout/navbar/ui/RecentSearchDropdown.tsx)의 `aria-hidden` 안내 줄, 문구는 `TEXTS.recentSearch.keyboardHint`·`TEXTS.shortcuts`                                                                                                                                                                                                                      |
| 드롭다운 목록 마크업(헤더 고정·행·삭제 버튼) 바꾸기              | [`RecentSearchDropdown.tsx`](../src/widgets/layout/navbar/ui/RecentSearchDropdown.tsx)                                                                                                                                                                                                                                                                                                          |
| 카드의 카테고리 칩을 눌렀을 때 동작 바꾸기                       | [`usePostCard.ts`](../src/widgets/post/post-card/hooks/usePostCard.ts) — `handleCategoryClick`, 칩 마크업은 [`ActionChip.tsx`](../packages/ui/src/elements/ActionChip.tsx), 쓰는 곳은 [`PostCard.tsx:355`](../src/widgets/post/post-card/ui/PostCard.tsx#L355) 이하                                                                                                                             |
| 카드의 작성자 이름을 눌렀을 때 동작·생김새 바꾸기                | [`usePostCard.ts`](../src/widgets/post/post-card/hooks/usePostCard.ts) — `handleAuthorClick`(경로 분기는 같은 파일의 `searchFeedBy`), 버튼은 [`PostCard.tsx:142-161`](../src/widgets/post/post-card/ui/PostCard.tsx#L142-L161), 화면 읽기 이름은 `TEXTS.ariaLabels.postAuthorFilterBy`                                                                                                          |
| `@카테고리`/`#닉네임`/`#"닉네임"`/키워드 분해 규칙 바꾸기        | [`search-parser.ts`](../src/widgets/post/post-list/utils/search-parser.ts) — `parseSearchQuery`                                                                                                                                                                                                                                                                                                 |
| 범위 칩(북마크한·좋아요한 등) 추가·순서·색 바꾸기                | [`PostListFilter.tsx:49-81`](../src/widgets/post/post-list/ui/PostListFilter.tsx#L49-L81) — 칩 마크업, 키는 [`post-list-payload.ts:9`](../src/widgets/post/post-list/utils/post-list-payload.ts#L9) `SCOPE_FILTERS`에도 넣는다(로그인 전용으로 취급된다)                                                                                                                                        |
| 로그아웃 상태에서 범위 칩을 눌렀을 때 동작 바꾸기                | [`usePostListFilter.ts:91-111`](../src/widgets/post/post-list/hooks/usePostListFilter.ts#L91-L111) — `handleToggleFilter`의 가드, 로그인 뒤 재개는 같은 파일의 `turnFilterOnAfterLogin`과 [`usePostList.ts:90-108`](../src/widgets/post/post-list/hooks/usePostList.ts#L90-L108) `turnFilterOn`                                                                                                 |
| 로그아웃 상태의 로그인 안내 조건·모양·문구 바꾸기                | 조건은 [`usePostListLoginGate.ts`](../src/widgets/post/post-list/hooks/usePostListLoginGate.ts)의 `needsLogin`(목록과 `AppRoutes.tsx`의 `PostFeedPrefetch`가 함께 본다), 모양은 [`PostList.tsx`](../src/widgets/post/post-list/ui/PostList.tsx)의 `PostListLoginNotice`, 문구는 `TEXTS.post.list.loginRequired`                                                                                 |
| "조건 N개 적용 중" 카운트 로직                                   | [`usePostListFilter.ts:15-41`](../src/widgets/post/post-list/hooks/usePostListFilter.ts#L15-L41) — `computeAppliedFilterCount`                                                                                                                                                                                                                                                                  |
| 라벨(@카테고리) 칩을 눌렀을 때 새 검색어 계산 규칙 바꾸기        | [`usePostList.ts:46-63`](../src/widgets/post/post-list/hooks/usePostList.ts#L46-L63) — `toggleSearchTag`(pending 포함 draft 기준). 칩 미러 갱신은 [`usePostListFilter.ts`](../src/widgets/post/post-list/hooks/usePostListFilter.ts)의 `toggleCategoryTagInSearch`                                                                                                                              |
| 뒤로/앞으로 가기 때 칩·pending 정리 바꾸기                       | [`router-events.ts`](../src/shared/lib/router/router-events.ts)(POP 감지), [`usePostListFilter.ts:132-147`](../src/widgets/post/post-list/hooks/usePostListFilter.ts#L132-L147)(칩 미러), [`useSearchParamsDraft.ts:59-65`](../src/shared/hooks/useSearchParamsDraft.ts#L59-L65)(pending), 주입은 [`RouterProvider.tsx`](../src/app/providers/RouterProvider.tsx)                               |
| 목록 조회 실패 화면이 풀리는 조건 바꾸기                         | [`usePostList.ts:134-144`](../src/widgets/post/post-list/hooks/usePostList.ts#L134-L144) — `usePostListErrorReset`(리셋 키), 실패한 목록 캐시 삭제는 [`post.keys.ts`](../src/entities/post/api/post.keys.ts)의 `postRemoveQueries.erroredLists`                                                                                                                                                 |
| 정지 구간 "불러오는 중" 표시 조건·지연 바꾸기                    | [`usePostList.ts:160-185`](../src/widgets/post/post-list/hooks/usePostList.ts#L160-L185) — `usePostListApplying`(최신 위치와 커밋된 위치 비교, 봇 숨기기 늦춘 값 비교, 0.5초 지연)                                                                                                                                                                                                              |
| 정지 구간 "불러오는 중" 덮개 모양 바꾸기                         | [`PostList.tsx`](../src/widgets/post/post-list/ui/PostList.tsx)의 `isApplying` 분기 — 덮개·알약, 문구는 `TEXTS.post.search.applying`                                                                                                                                                                                                                                                            |
| 초기화 버튼(필터+검색어 전체 리셋)                               | [`usePostListFilter.ts`](../src/widgets/post/post-list/hooks/usePostListFilter.ts) — `handleClearSearch`                                                                                                                                                                                                                                                                                        |
| 오타 보정 문구                                                   | `TEXTS.post.search.corrected`, 표시는 [`PostList.tsx`](../src/widgets/post/post-list/ui/PostList.tsx)의 `PostListContent`(`correctedSearch` 분기)                                                                                                                                                                                                                                               |
| 좋아요 필터 범위 안내 문구·자리                                  | `TEXTS.post.search.likedFilterLimited`, 표시는 [`PostList.tsx`](../src/widgets/post/post-list/ui/PostList.tsx)의 `PostListContent`(`likedFilterNotice`). 숫자는 BE 응답의 `likedFilterLimit`                                                                                                                                                                                                    |
| 모바일 검색 패널 열림 상태                                       | [`useMobileSearchPanel.ts:17-21`](../src/widgets/layout/navbar/hooks/useMobileSearchPanel.ts#L17-L21) — `useBackClosableOverlay('mobileSearchOpen')`. 뒤로가기 동작의 정본은 [BACK-NAVIGATION.md](./BACK-NAVIGATION.md) 5장                                                                                                                                                                     |
| 검색 중 하단 댓글바 숨김 동작 바꾸기                             | [`useCommentComposer.ts`](../src/features/comment/create/hooks/useCommentComposer.ts)의 `useIsOverlayOpen('mobileSearchOpen')` 구독부, [`CommentComposer.tsx`](../src/features/comment/create/ui/CommentComposer.tsx)의 시트·접힌 바 두 곳 `cn(...)` 조건부 `hidden`                                                                                                                            |
| 검색 중 배경 클릭·포커스 차단 범위 바꾸기                        | [`AppLayout.tsx`](../src/app/layouts/app-layout/AppLayout.tsx) — `main` ref에 건 `inert` 동기화 `useLayoutEffect`                                                                                                                                                                                                                                                                               |
| "검색어와 의미가 비슷한 글이에요" 안내 문구·표시 조건 바꾸기     | [`PostCard.tsx:222-230`](../src/widgets/post/post-card/ui/PostCard.tsx#L222-L230), 북마크 목록은 [`PostRow.tsx`](../src/widgets/post/post-card/ui/PostRow.tsx) — `post.isSemanticMatch`, 문구는 `TEXTS.post.card.semanticMatch`                                                                                                                                                                 |
| 카드의 "내 메모" 바꾸기                                          | [`PostCard.tsx:232-255`](../src/widgets/post/post-card/ui/PostCard.tsx#L232-L255), 북마크 목록은 [`PostRow.tsx`](../src/widgets/post/post-card/ui/PostRow.tsx)(보여 주기만) — 어느 글이 메모에 걸리는지는 BE가 판정한다. 동작은 [`POST.md`](./POST.md) §5 "나만 보는 메모"                                                                                                                      |
| 필터 카드 카테고리 칩 미리 받기 바꾸기                           | [`src/app/routes/AppRoutes.tsx:260`](../src/app/routes/AppRoutes.tsx#L260) — `PostFeedRoute`(페이지 청크 요청과 같은 렌더에서 요청), 훅은 [`category.queries.ts:24`](../src/entities/category/api/category.queries.ts#L24) `usePrefetchCategoryOptions`                                                                                                                                         |
| 목록 첫 페이지 미리 받기 바꾸기                                  | [`usePostFeedPrefetch.ts`](../src/widgets/post/post-list/hooks/usePostFeedPrefetch.ts)(라우트의 `PostFeedPrefetch`가 부른다 — 로그아웃 상태에서 주소에 범위 필터가 있으면 부르지 않는다). 조건 계산은 목록과 같은 [`post-list-payload.ts`](../src/widgets/post/post-list/utils/post-list-payload.ts)의 `toPostListPayload`를 써야 키가 같다                                                     |
| 카테고리 응답 캐시 시간 바꾸기                                   | BE `CategoryController.kt`의 `CATEGORY_LIST_CACHE_CONTROL`(BE #102)                                                                                                                                                                                                                                                                                                                             |

## 9. 검증 결과

- `pnpm test` 459개 전체 통과(`NavbarSearch.test.tsx` 23케이스 — filter 보존 3, 최근검색 기록
  2, 드롭다운 열림/닫힘/ESC/화살표/클릭/삭제 14 포함, `Navbar.test.tsx`에 데스크톱 최근검색
  localStorage 배선 1케이스 추가), `pnpm check`(type-check + lint + format:check) 통과.
- 수동 확인: `/post?q=리액트` 새로고침·뒤로가기 시 헤더 입력값 복원, `/bookmark` 이동 시 헤더
  입력값이 비는 것, `@카테고리` 칩 클릭 시 입력값이 토큰으로 바뀌는 것, 모바일 패널에서 X를
  눌러도 패널이 닫히지 않는 것.
- Playwright로 데스크톱 최근검색 드롭다운 실측(2026-09-21): 제출 시 localStorage 기록,
  포커스 시 드롭다운 노출(입력값이 있어도 함께), ESC 1단계(닫기·값 보존)·2단계(입력만
  비움·URL q 유지·재오픈 안 함), 10개 항목에서 목록만 스크롤되고 헤더("모두 지우기")는
  고정됨(스크린샷으로 `headerTop` 불변 확인), ↓→행 활성화·→로 삭제 셀 이동·첫 행에서
  ↑로 "모두 지우기" 도달, 행 클릭 시 유실 없이 즉시 검색, X 클릭 시 그 항목만 삭제,
  `filter=isBookmarked` 켠 채 제출해도 `q`와 함께 유지, 모바일 뷰포트에서 기존 패널이
  그대로인 것.
- 정지 구간 버그 3건 수정(2026-10-14, §10):
  - 단위 테스트: `usePostList.test.tsx` 시나리오 E(로딩 중 라벨 연속 클릭)·F(로딩 중 뒤로가기,
    범위 칩)·F-2(같은 상황, 라벨 칩), `PostList.test.tsx`(실패 후 조건 변경·같은 조건 재선택).
  - 수정 전 코드로 되돌려 E·F와 "같은 조건 재선택"이 실패하고, POP 때 라벨 미러를 맞추는 줄을
    빼면 F-2가 실패하는 것도 확인했다.
  - 녹화 전용 Playwright 스펙(API 모킹, 응답 2.5초 지연·500 주입)으로 Chromium에서 세 항목을 녹화했다.
- 정지 구간 "불러오는 중" 표시(2026-10-15, §5):
  - 단위 테스트: `PostList.test.tsx` — 응답이 0.5초 안에 오면 표시가 없고, 늦으면 0.5초 뒤 떴다가
    응답 뒤 걷힌다. 덮개 렌더링을 꺼 두면 두 번째 테스트가 실패하는 것도 확인했다.
  - 녹화 전용 Playwright 스펙(API 모킹)으로 빠른 응답, 느린 응답, 목록을 내려 본 상태에서 카드 카테고리 칩
    클릭, 모바일 네 경우를 녹화했다. 내려 본 상태에서도 알약이 navbar 아래 화면 안에 보였다.

- 필터 카드 카테고리 칩 밀림(2026-10-16, §10): 운영에서 쓴 것과 같은 Playwright `layout-shift` 측정을 로컬
  프로덕션 빌드(`vite build` + `vite preview`, `/api`는 운영으로 프록시)에서 고치기 전·후 빌드로 화면별 3회씩
  비교했다. 아래는 범위 필터 행을 움직인 시프트 점수다. 고치기 전 수치는 운영 측정과 같았다.

  | 조건            | 고치기 전 390px / 1280px | 고친 뒤 390px / 1280px |
  | --------------- | ------------------------ | ---------------------- |
  | 청크 정상       | 0.0916 / 0.0141 (매회)   | 0·0·0 / 0·0·0.0141     |
  | 청크 800ms 지연 | 0.0245 / 0.002 (매회)    | 0 (6회 모두)           |

  고친 뒤 1280px 한 번(0.0141)은 카테고리 응답(260ms)이 게시글 응답(228ms)보다 늦게 온 경우다(§11).
  - e2e `post-list-category-prefetch.spec.ts` 3케이스(요청 순서·횟수, 범위 필터 행 시프트 0, 429 토스트 1개).
    고치기 전 코드로 시프트 검사가 3/3 실패하고, 고정 id를 빼면 429 검사가 5/5 실패하는 것을 확인했다.
  - 단위 테스트 `error-toast.test.ts`에 고정 id 2케이스를 추가했다.

- 카테고리 응답 캐시 헤더(2026-10-16, BE #102, §10): 운영에서 같은 브라우저 컨텍스트로 `/post`에 두 번
  들어갔다(Playwright, `page.route` 없이 — 쓰면 HTTP 캐시가 꺼진다). 바로 다시 들어간 두 번째 방문은 카테고리
  응답이 HTTP 캐시에서 나왔고(`deliveryType: "cache"`, `transferSize` 0, 0ms), 범위 필터 행 시프트는 390·1280px
  모두 0이었다. 5분이 지난 뒤(320초) 다시 들어간 방문(390px)도 카테고리는 캐시에서 1ms에 나왔고, 같은 때 뒤에서
  네트워크로 새로 받은 응답이 1건 있었다(CDP `Network.responseReceived`) — `stale-while-revalidate`대로 동작했다.
  시프트는 0이었다.

- 같은 최근 검색어 재선택·닫힌 목록 ↓ 열기(2026-11-01, §5·§10):
  - 단위 테스트: `NavbarSearch.test.tsx`에 4케이스(재선택 시 입력창 채움, 뒤로가기 한 번에 이전 주소, 닫힌 상태 ↓로
    열고 첫 검색어 활성, 최근검색 0개면 ↓로 안 열림). 앞의 3개는 수정 전 코드에서 실패했다.
  - 녹화 전용 Playwright 스펙(API 모킹, 1280px)으로 두 흐름을 녹화했다. 목록을 1500px 내린 채 같은 검색어를 다시
    고르면 맨 위(0)로 간다 — replace를 빼고 push로 되돌린 코드에서도 0이라 스크롤 동작은 바뀌지 않았고, push
    쪽은 뒤로가기 뒤에도 같은 `?q=리액트`에 머물러 기록 중복이 재현됐다.
- 마지막 검색어를 지워도 열린 채 남던 문제·`aria-haspopup`(2026-11-01, §10): `NavbarSearch.test.tsx`에 4케이스(마우스로
  마지막 항목 삭제 → `aria-expanded=false`, 키보드로 삭제 → 같음, 삭제 뒤 ↓+Enter가 검색 제출, `aria-haspopup="grid"`)를
  추가했고, 넷 다 수정 전 코드에서 실패했다.
- X 버튼을 누른 뒤 친 글자·모바일 X(2026-11-18, §10):
  - e2e `navbar-search-clear.spec.ts`(데스크톱, 목록 응답 1.5초 지연): X를 누르고 0.4초 뒤 친 글자가 응답이 온 뒤에도
    남는다. 고치기 전 코드에서 실패했고(입력이 빈 값) 고친 뒤 5회 반복 통과했다.
  - e2e `navbar-search-clear.mobile.spec.ts`: X를 눌러도 검색 화면이 열려 있고 입력만 비며 `q`는 그대로다. 닫은 뒤에도
    `q`가 그대로다. 고치기 전 코드에서는 X 직후 검색 화면이 닫혀 실패했다.
  - 단위 `NavbarSearch.test.tsx` 3건(X 뒤에도 뒤로가기로 바뀐 `q`를 따라간다, `q`가 없을 때 X를 눌러도 따라간다, X 뒤
    다시 검색했다가 뒤로가기로 `q`가 없어지면 입력창도 비워진다). 표식을 내리는 줄을 빼면 세 번째가 실패했다.
    `MobileNavbarSearch.test.tsx`의 X 테스트는 기대값을 "`q` 삭제"에서 "`q` 그대로"로 바꿨다(요구 변경).
- 로그아웃 상태의 범위 칩(2026-11-23, §5·§10):
  - 단위: `src/widgets/post/post-list` 8개 파일 98건과 `src/app/routes/AppRoutes.test.tsx` 3건 통과. 먼저 쓴 테스트
    20건은 구현 전 코드에서 실패했다(`post-list-payload.test.ts` 8건, `usePostListFilter.test.tsx` 5건,
    `PostList.test.tsx` 5건, `PostListFilter.test.tsx` 1건, `usePostList.test.tsx` 시나리오 G 1건). 시나리오 G·H는
    구현 뒤에 실제 `useLoginDialog` 훅을 끼운 지금 형태로 다시 썼고(§10), 지금 형태는 ref를 뺀 변형에서 실패하는
    것으로 확인했다. 구현을 일부러 깬 변형(ref를 빼고 누를 때의 함수로 재개, 이미 켜진 칩 확인을 빼거나 켜기를
    토글로 바꿈, 칩 표시를 켜지 않음, 공백 떼기 제거, 라우터 주소로 맞추기 제거)마다 해당 테스트가 실패했다.
  - 미리 받기·목록 안내·칩 가드를 하나씩 뺀 변형: 라우트의 미리 받기 조건을 빼면 `AppRoutes.test.tsx` 1건
    (`expected [ 'isPrivate' ] to deeply equal []`)과 e2e 직접 진입 1건이 실패했다. 목록 안내 조건을 빼면
    `PostList.test.tsx` 4건과 e2e 4건(직접 진입, 안내에서 칩 끄기, 칩을 켠 채 로그아웃, 안내의 버튼으로 다시
    로그인)이, 칩 클릭 가드를 빼면 e2e 2건(칩 클릭 → 로그인 창, 로그인 뒤 칩 적용)이 실패했다. e2e는 chromium에서
    해당 테스트만 돌렸다. 로그인 복원 전 요청 0건을 보는 e2e는 미리 받기 조건을 빼도 통과했다 — 그 구간을 막는
    것은 복원 스피너다(`AppShellLayout.tsx`).
  - e2e `guest-guard.spec.ts`에 7건(모킹한 로컬 브라우저, 목은 토큰 없는 범위 필터 요청에 401 `NOT_LOGGED_IN`을
    준다): 꺼진 칩 클릭 → 로그인 창이 뜨고 필터가 붙은 요청 0건 / 로그인 → `filter=isMyPosts`, 칩 켜짐, 그 조건의
    요청이 모두 토큰과 함께 / `/post?filter=isPrivate` 직접 진입 → 안내, 목록 요청 0건 / 안내에서 칩을 끄면 일반
    목록 / 칩을 켠 채 로그아웃 → 안내, 주소 그대로, 에러 안내 없음 / 안내의 버튼으로 다시 로그인 → 목록 / 로그인
    복원이 끝나기 전에는 요청 0건이고 끝난 뒤 요청은 모두 토큰과 함께.
  - 칩을 켠 채 로그아웃하는 순간의 요청 수: 위 목이 받은 목록 요청을 기록해 3회 반복했고, 세 번 모두
    `isMyPosts` 요청이 토큰 있는 것 1건(로그아웃 전) 뒤에 토큰 없는 것 1건이었다 — §5의 "남는 요청 한 건"이다.
    스펙은 "토큰 없는 범위 필터 요청 1건 이하"로 고정했다.
  - 기존 테스트 가운데 로그인 준비 없이 범위 칩을 켜거나 범위 필터 주소로 들어가던 것
    (`usePostListFilter.test.tsx`·`PostListFilter.test.tsx`·`usePostList.test.tsx`·`PostList.test.tsx`·
    `e2e/post-list-filters.spec.ts`)은 단언을 그대로 두고 입력만 로그인 상태로 바꿨다(요구 변경). e2e의 두 테스트는
    로그인 fixture를 쓰는 describe로 옮겼다.
  - 가장자리 두 가지를 일회용 스펙으로 한 번씩 재현했다(모킹한 로컬 브라우저, 관찰값을 그대로 출력). ① 로그아웃
    상태로 `/post?filter=%20isMyPosts`에 들어가면 안내가 뜨고 목록 요청은 0건인데, "내가 작성한" 칩은
    `aria-pressed="false"`이고 "조건 N개"가 없으며, 초기화를 눌러도 주소와 안내가 그대로였다. ② 토큰이 없어도 200을
    주는 목(2026-11-23 당시 BE와 같은 응답)에서 칩을 켠 채 로그아웃한 뒤 안내의 버튼으로 다시 로그인하면, 로그아웃
    순간에 받아 둔 조건 없는 공개 글이 새 응답이 올 때까지 그려졌다(토큰 응답을 0.8초 늦춘 목에서 관찰 시작 뒤
    510~724ms에 보임, 끝에는 0건). ①은 §11에 남겼다. ②는 BE가 그 요청을 401로 거절하면서(2026-11-24, §5) 200
    응답이 캐시에 남지 않게 됐다. 다시 재현해 본 것은 아니다 — 운영의 401 응답과 401 목 e2e에서 나온 추론이다.

- 최근 검색어 입력 중 거르기·시각 초점·단축키 안내(2026-12-19, §5):
  - 리듀서로 옮긴 커밋은 `NavbarSearch.test.tsx`를 고치지 않은 채 navbar 테스트 60개가 모두 통과했다(동작이 바뀌지 않았다는 증거).
  - 새 테스트: `recent-search-combobox.test.ts`(리듀서 전이·거르기)와 `NavbarSearch.test.tsx`(부분 일치, 대소문자, 입력값 있는 채 ↓,
    거르는 중 ↑, `aria-autocomplete`, `data-list-focused`, 안내 줄과 `aria-hidden`). 거르기 조건·`data-list-focused`·`aria-hidden`을 각각
    일부러 깨서 해당 테스트가 실패하는 것을 확인했다. 기존 "입력을 시작하면 닫히고, 다 지우면 다시 열린다"는 고치지 않았다 — 치는
    글자('타')가 최근 검색어('리액트')와 맞지 않아 새 규칙에서도 닫힌다.
  - 녹화 전용 Playwright 스펙(API 모킹, 1280×800)으로 고른 칸 강조 세 시안과 안내 줄 두 시안을 찍어 비교했다. 세 시안 모두 ↓에서 입력창
    링이 꺼지고 ↑로 돌아오면 다시 켜졌다. 다크 모드 화면은 찍지 않았다.
  - 같은 스펙으로 고른 안을 영상 셋(입력 중 거르기, 안내 줄, ↓·↑ 때 링과 강조)으로 찍어 중간·마지막 프레임을 확인했다.
  - 계획 대조에서 나온 ESC 2단계 회귀(§10)는 테스트 둘(맞는 게 없을 때 ESC, 0개에서 초점 뒤 다른 탭에서 생김)을 먼저 써서
    고치기 전 코드에서 실패하는 것을 확인한 뒤 고쳤다.

- 검색 단축키 ⌘K / Ctrl+K(2027-01-02, §5):
  - 새 테스트를 먼저 써서 고치기 전 코드에서 9건이 실패하는 것을 봤다. 입력 칸 옵션, 한글 조합 조건, 대화창 조건, 키 자체를 하나씩
    일부러 깨서 해당 테스트가 실패하는 것도 확인했다.
  - `e2e/search-shortcut.spec.ts`를 Mac·Windows 사용자 에이전트로 돌려 10건이 통과했다. 대화창 조건을 빼면 로그인 창의 이메일이
    `test@example.com`이 아니라 `example.com`으로 남아 실패한다.
  - 계획 대조에서 ⋮ 메뉴가 열려 있을 때는 무시되지 않는 것을 찾았다. 메뉴를 연 테스트를 먼저 더해 실패하는 것을 보고 고쳤다.
  - 한글 조합은 자동 테스트로 만들 수 없어, macOS Chrome의 확인 페이지에서 실제 자판으로 이벤트 순서를 쟀다(§5).

## 10. 시행착오

**헤더 통합 시 로컬 미러 소실 → `optimisticCategoryTags` 도입.** 검색창이 필터 카드에서
헤더로 옮겨가기 전에는 필터 카드 카테고리 칩의 `@`토큰 병합 로직이 같은 카드의 로컬 `searchInput`을
기준으로 즉시 반영됐다. 헤더로 옮기며 그 로컬 상태가 사라지자 URL만 기준으로 삼아야 했는데,
`setSearchParams`가 라우터 `startTransition`에 감싸여 있어 칩이 늦게 반응하는 것처럼
보이는 문제가 생겼다. 범위 필터 칩이 이미 쓰던 `flushSync` 낙관적 미러 패턴을 카테고리
칩에도 그대로 적용해 해소했다(`optimisticCategoryTags`, `PostListFilter.tsx`). 자세한 경위는
[`docs/DECISIONS.md`](./DECISIONS.md) "2026-09-06 — 검색창 헤더 통합" 참고.

**검색어 유지 도입 시 X 버튼 처리를 웹 리서치로 검증.** 검색어를 입력창에 유지하기로 하면서
"X를 누르면 검색 결과까지 지워야 하는가"가 쟁점이 됐다. 처음엔 URL까지 지우는 쪽이 일관돼
보였지만, 실제로는 [Google 결과 페이지의 Clear 버튼](https://9to5google.com/2019/11/12/google-search-clear-text-desktop/)과
네이티브 `<input type="search">` 모두 입력만 비운다는 게 확인되어 현행(입력만 비움)을
유지했다. 자세한 경위는 [`docs/DECISIONS.md`](./DECISIONS.md) "2026-09-07" 참고. (이후 #187, 2026-09-24에
X가 `/post`에서 URL `q`까지 지우도록 바뀌었다 — §1 참고.)

**필터 칩 클릭이 간헐적으로 URL·UI에 반영되지 않거나 되돌아가는 버그 → mutation 제거.**
`usePostList.ts`의 `toggleFilter`/`setSearch`가 `useSearchParams()`가 돌려주는 공유
URLSearchParams 인스턴스를 `.set()`/`.delete()`로 직접 수정(mutate)하고 있었다. 정지 구간
(위 §5 참고) 안에서 칩을 연속으로 클릭하면 이 공유 인스턴스를 통해 우연히 값이 누적됐지만,
같은 메커니즘 때문에 ① 초기화 직후 정지 구간에 다른 칩을 클릭하면 방금 지운 필터가
되살아나고 ② `BookmarkPage`(folder/sort)와 `useBookmarkSearch`(q)처럼 서로 다른
`useSearchParams()` 인스턴스가 각자 mutate하면 한쪽의 의도가 유실될 수 있었다. Playwright로
`history.pushState` 호출 스택을 계측해 재현·확정한 뒤, mutation을 제거하고 "커밋된 URL +
아직 반영 안 된 pending 의도"를 [`useSearchParamsDraft`](../src/shared/hooks/useSearchParamsDraft.ts)로
명시적으로 추적하는 구조로 바꿨다. pending을 모듈 스코프(훅 인스턴스별 `useRef`가 아니라)에
둔 이유는 URL이 라우터당 하나뿐인 공유 자원이라 pending 의도도 하나만 있으면 되고, 서로 다른
훅 인스턴스(BookmarkPage·useBookmarkSearch)가 그걸 공유해야 하기 때문이다 — 근거는
[`docs/DECISIONS.md`](./DECISIONS.md) "2026-09-14" 항목. 같은 필터를 정지 구간 안에서
재클릭하면 취소되는 동작은 고치지 않았다 — 토글 버튼의 정상 동작으로 간주했다(같은 항목 참고).
그 뒤 2026-09-21부터 칩이 400ms 안의 재클릭은 중복 클릭으로 보고 무시해(#156에서 가드 도입, #162에서 400ms로 조정,
지금은 `ToggleButton`), 그보다 늦은 재클릭만 취소된다(`usePostList.test.tsx` 시나리오 C·C-2).

**포스트 상세 모바일에서 검색 패널 아래로 댓글 작성바가 그대로 비침 → z층 공유가 원인.**
`RecentSearchPanel`(`fixed top-16 bottom-0`)과 `MobileCommentBar`(지금의 `CommentComposer`) 접힘 상태가 둘 다
`z-panel`(40)이라, 검색을 열어도 댓글바가 DOM 순서(더 나중에 렌더)만으로 패널 위에 그대로
남아 있었다. 탭바(`z-nav`=50)가 검색 중에도 보이는 건 `Navbar.tsx`의 `RecentSearchPanel` 렌더부 주석이 명시한 의도된
설계라 그대로 두고, 댓글바만 `useHistoryOverlay('mobileSearchOpen')`(2026-11-10부터
[`useBackClosableOverlay`](../src/shared/hooks/useBackClosableOverlay.ts))로
같은 열림 상태를 구독해 `hidden`(`display:none`)을 붙였다. 언마운트하지 않은 이유는
이탈 가드([`useUnsavedChangesGuard.ts`](../src/shared/hooks/useUnsavedChangesGuard.ts))가
`pathname`이 같은 이동은 통과시켜, 검색 열기가 그 가드를 우회하기 때문이다 — 언마운트하면
작성 중이던 본문·첨부 이미지가 경고 없이 사라진다. 같은 김에 `RecentSearchPanel`에
스크림·포커스 트랩이 없어 Tab 키로 배경 게시글·댓글에 포커스가 새는 문제도 함께 발견해,
[`AppLayout.tsx`](../src/app/layouts/app-layout/AppLayout.tsx)의 `main`에 `inert`를 걸어
막았다(React 18(설치본 18.3.1)이라 JSX `inert` prop 대신 ref로 DOM 프로퍼티를 직접 설정 —
[facebook/react#24730](https://github.com/facebook/react/pull/24730)).

**태그 붙여쓰기(`@a@b`)가 조용히 0건이 됨 → 태그 경계 규칙 도입.** 사용자가 `@라이프스타일`과
`@데이터`를 띄어 쓰면 정상 동작하는데, 붙여 쓴 `@라이프스타일@데이터`는 결과가 0건이라고
보고했다. 원인은 `search-parser.ts`의 옛 정규식 `/@(\S+)/`·`/#(\S+)/`가 `\S`(공백이 아닌 모든
문자)를 태그 값으로 삼아, 다음 `@`/`#`에서 멈추지 않고 `라이프스타일@데이터` 전체를 하나의
카테고리 값으로 읽었기 때문이다 — 그런 카테고리는 DB에 없으니 BE(지금은 `PostService.kt`의 `resolveCategoryFilter`)가
`200 OK` + 0건을 돌려줬다. BE는 에러를 내지 않으므로(검증 애노테이션 없음) 이건 순수 FE 파싱
문제였다.

고치기 전 "제출 시 자동으로 띄워주기"(사용자 입력을 정규화해 URL에 반영)를 검토했으나,
조사 결과 사용자가 친 검색어를 제품이 고쳐 쓰는 선례를 찾지 못해 채택하지 않았다. 자리 잡은
제품들은 공백을 **요구**하고 어기면 평문으로 폴백한다 — GitHub 코드 검색 문서:
_"All parts of a search ... must be separated from one another with spaces"_,
_"code search will try to guess what you mean. It often falls back on treating that
component of your query as the exact text to search for."_
([GitHub Docs](https://docs.github.com/en/search-github/github-code-search/understanding-github-code-search-syntax)).
Twitter의 공식 파서(`twitter-text`)도 붙여 쓰면 아예 추출하지 않는다 — 적합성 테스트에
`description: "DO NOT extract a hashtag without a preceding space"`, `expected: []`
([conformance/extract.yml](https://github.com/twitter/twitter-text/blob/master/conformance/extract.yml)).
문법을 가르치는 관례적 수단은 입력을 고쳐 쓰는 게 아니라 경고·자동완성이었다 — GitHub 이슈
필터 문서: _"As you type your filter, GitHub will show available qualifiers, suggest values,
and warn when there is a problem with your filter."_
([GitHub Docs](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/filtering-and-searching-issues-and-pull-requests)).

그래서 **입력은 그대로 두고 파서만 관대하게 고쳤다.** 태그를 "문자열 시작이나 공백 뒤에서만
시작하고, 다음 공백 또는 다음 `@`/`#`에서 끝난다"로 재정의해(`TAG_RUN`/`TAG_TOKEN`,
`search-parser.ts`) `@a@b`를 `['@a', '@b']`로 올바르게 분해했다. 같은 규칙으로 기존에
"알려진 동작(버그)"으로 테스트에 박제돼 있던 오탐 2건도 함께 풀렸다 — `hong@example.com`이
더 이상 `category: 'example.com'`으로 잘못 잡히지 않고, 단어 중간의 `a#b`도 더 이상 `nickname:
'b'`로 잡히지 않는다. 필터 카드 카테고리 칩 클릭 시 재조립하던 `PostListFilter.tsx`의 같은 정규식
사본도 새 유틸(`extractSearchTags`)로 교체해 규칙을 한 곳에서만 관리하게 했다.

조사 과정에서 BE `nickname` 필터의 별도 버그도 발견했다 — 아래 "남은 것" 참고.

**데스크톱 최근검색 드롭다운 도입 시 ESC 2단계가 스스로를 무효화하는 함정 →
파생 상태 대신 이벤트 엣지로 해소.** "포커스 시 열고, 입력을 시작하면 닫고, 다 지우면
다시 열린다"(당시 `NavbarSearch.tsx`의 상태, 지금은 `recent-search-combobox.ts`의 `isOpen`)와 "ESC 1단계는 닫기, 2단계는 입력
비우기"를 함께 구현하면서, `isOpen`을 `searchInput === '' && 포커스됨`처럼 입력값에서
**파생**시키거나 `useEffect([searchInput])`로 동기화하는 방식을 먼저 시도했다. 그러면
ESC 2단계가 `setSearchInput('')`으로 입력을 비우는 순간 "비었고 포커스됨" 조건이 다시
참이 되어 드롭다운이 그 자리에서 곧바로 재오픈됐다 — 2단계가 자기 자신을 무효화하는
루프였다. 원인은 파생/effect 갱신이 "무엇이 이 값을 바꿨는지" 구분하지 못하고 결과값만
보는 데 있었다. `isOpen`을 오직 이벤트 핸들러(포커스/`onChange`/blur/키보드)에서만
갱신하도록 바꾸자 문제가 구조적으로 사라졌다 — ESC의 `setSearchInput('')`은 `onChange`를
거치지 않으므로 "입력을 다 지우면 열린다" 규칙 자체가 발동하지 않는다. 같은 파생 상태
문제는 URL→input 미러(`useNavbarSearch`)가 `/post`→`/bookmark` 이동 시 입력을 `''`로
만드는 경우에도 재발할 뻔했다 — 이 규칙 덕분에 그 경우도 자동으로 함께 막힌다.

**항목 클릭이 blur로 유실되는 문제 → 드롭다운 루트의 `onMouseDown` 기본동작 차단.**
드롭다운 안의 검색어·삭제 버튼을 마우스로 클릭하면 브라우저 기본동작(`mousedown`이
포커스를 클릭 대상으로 옮김)이 먼저 실행돼 입력창이 blur되고, `handleBlur`가 드롭다운을
닫아버려 뒤따르는 `click` 이벤트가 이미 사라진 버튼에 도달하지 못하는 고전적인 문제가
있었다. 드롭다운 루트 `div`의 `onMouseDown`에서 `e.preventDefault()`를 호출해 포커스
이동 자체를 막자, `blur`가 아예 발생하지 않아 뒤따르는 `click`이 정상적으로 버튼에
도달했다(`RecentSearchDropdown.tsx`). 이 방식은 모든 셀 버튼에 `tabIndex={-1}`을 준
것과 짝을 이룬다 — 실제 DOM 포커스는 항상 입력창에 머물고, 화살표 키로만 가상 포커스
(`aria-activedescendant`)가 옮겨간다는 설계와 일관된다.

**화살표 키 순환(wrap-around)이 실사용 피드백으로 제거됨.** 처음 구현은 "모두
지우기"를 논리적으로 검색어 목록의 *마지막*에 두고(시각적으로는 헤더로 고정,
[`docs/DECISIONS.md`](./DECISIONS.md) "2026-09-21 — 데스크톱 최근검색 드롭다운:
APG Grid Popup 패턴 채택" 항목 참고) ↓/↑를 모듈로 연산으로 순환시켰다 — 마지막
검색어에서 ↓를 누르면 "모두 지우기"로, 첫 검색어에서 ↑를 누르면 "모두 지우기"로,
"모두 지우기"에서 ↑를 누르면 다시 마지막 검색어로 돌아가는 식이었다. 실제로
배포해 써보니 "모두 지우기에서 ↑를 누르면 입력창으로 나가야 하지 않냐"는 지적과
"끝에서 반대쪽 끝으로 되돌아가는 순환 자체가 불편하다"는 지적을 받았다 — 시각적
레이아웃(입력창 → 모두지우기 헤더 → 검색어 목록)과 논리적 순환 순서가 어긋나 있던
게 근본 원인이었다. "모두 지우기"를 논리적으로도 _첫 자리_(시각적 위치와 일치)로
재정의해 순환을 완전히 없애고 일직선 구조(`입력창 ↔ 모두지우기 ↔ 검색어1 ↔ ... ↔
마지막 검색어`)로 바꿨다 — 경계(모두지우기의 ↑, 마지막 검색어의 ↓)에서는 더 나아가지
않거나(마지막 검색어의 ↓) 입력창으로 나간다(모두지우기의 ↑). 입력창에서 ↓ 첫
클릭만은 "모두 지우기"를 건너뛰고 바로 첫 검색어로 가는 지름길로 예외적으로
남겼다 — 검색어 재선택이 가장 흔한 동작이라는 이유는 그대로 유효하고, 이건 순환이
아니라 진입 시점의 지름길 하나뿐이라 위 지적과 무관하다. 좌/우(검색어 셀↔삭제
셀)도 같은 이유로 행 사이를 넘나들며 순환하던 것을 같은 행 안 경계 정지로 단순화
했다. 화살표로 이동한 활성 셀이 드롭다운 자체의 스크롤 영역(`max-h-[190px]`) 밖에
있으면 `scrollIntoView({ block: 'nearest' })`로 그 영역만 따라가게 했다 — 배경
(메인) 페이지 스크롤은 건드리지 않는다는 요구가 있었는데, 드롭다운이 항상 sticky
nav 안(뷰포트 상단 인근)에 있어 `nearest`가 찾는 가장 가까운 스크롤 가능 조상이
행 목록 rowgroup 하나뿐이라 별도 잠금 없이도 배경은 움직이지 않는다.

**"필터를 눌렀더니 URL만 바뀌고 결과가 그대로" 제보(2026-10-14) → 정지 구간은 의도된 동작,
같은 계열 버그 3건 수정.** 라벨이나 "북마크한" 칩을 눌렀을 때 URL은 바뀌었는데 검색 결과가
그대로인 경우가 가끔 있었다는 제보였다. 운영(linksphere.click)에서 Playwright `page.route`로
목록 응답만 늦춰 재현해 보니 정지 구간(§5) 그 자체였다.

- `RouterProvider.tsx`의 `v7_startTransition` 때문에 응답이 올 때까지 이전 화면이 유지되고,
  주소창은 라우터가 먼저 바꾼다.
- 응답이 빠르면 체감되지 않고, 콜드스타트·느린 네트워크일 때만 길어져 "가끔"으로 느껴진다.
  - 직접 측정: CloudWatch Logs Insights, `/aws/lambda/link-sphere-api` 최근 7일 `REPORT` 8,198건.
  - 콜드스타트 183건(2.2%), 콜드일 때 첫 요청 p90 2.0초.
  - 크롤링 cron 같은 백그라운드 호출이 섞인 수치다.
- 이 동작에 로딩 표시를 붙일지는 §11로 넘겼다.

같은 조사에서 비슷하게 보이는 실제 버그 3건을 찾아 고쳤다.

- **목록 조회가 한 번 실패하면 조건을 바꿔도 에러 문구가 남았다.**
  - 원인: `PostList.tsx`의 에러 경계(`AsyncBoundary`)에 리셋 조건이 없어 새로고침 전까지 풀리지 않았다.
  - 수정: `AsyncBoundary`가 `resetKeys`를 받게 하고 검색 조건(q·filter·봇 숨기기)을 넘겼다.
  - 그것만으로는 실패했던 조건을 다시 고르면 요청 없이 같은 에러가 바로 떴다. TanStack Query는 이미
    마운트된 suspense 쿼리가 에러 상태인 키로 바뀌면 일부러 다시 요청하지 않는다(query-core
    `queryObserver.ts`의 `shouldFetchOptionally`).
  - 그래서 에러 경계를 풀 때 실패한 목록 쿼리를 캐시에서 지운다(`postRemoveQueries.erroredLists`).
  - 2026-11-03 후속(#491 6번): 처음엔 `status === 'error'`인 목록을 전부 지워, 1쪽을 받고 다음 쪽만 실패한
    목록까지 지웠다. 그 조건으로 돌아가면 1쪽부터 다시 받는다. 지금은 데이터가 없고 보는 화면이 없는 실패만
    지운다(`isUnusedFailedQuery`). 같은 함수를 피드를 떠날 때도 부른다(`useRemoveErroredPostsOnLeave`,
    [`POST.md`](./POST.md) "조회에 실패한 화면에 다시 들어오기").
- **로딩 중 뒤로가기를 하면 칩만 켜진 채 남았다.**
  - 원인: 뒤로가기는 돌아간 항목의 `location.key`를 되돌려주므로, 커밋 전에 원래 항목으로 돌아가면
    React 쪽에서는 아무 변화가 없다. 그래서 칩 미러와 pending이 정리되지 않았다.
  - pending이 남아 다음 조작에 취소했던 범위 필터가 되살아나기도 했다.
  - 수정: 라우터 구독으로 POP을 받아 정리한다(§5).
- **로딩 중 라벨 두 개를 연달아 누르면 먼저 누른 라벨이 사라졌다.**
  - 원인: 라벨 토글이 아직 반영 안 된 pending이 아니라 커밋된 q로 새 q를 만들어 통째로 덮어썼다.
  - 2026-09-14 수정은 범위 칩(`toggleFilter`)만 draft 기준으로 바꿨고 라벨은 빠져 있었다.
  - 수정: 라벨도 draft 기준(`toggleSearchTag`)으로 계산한다.

**"불러오는 중" 덮개를 `absolute`로 띄우려다 가상 스크롤 위치가 틀어짐 → grid 같은 칸 겹치기로
해결(2026-10-15).** 처음에는 `PostList`를 `relative` 래퍼로 감싸고 덮개를 `absolute inset-0`으로
띄웠다. 단위 테스트와 녹화는 통과했지만 PR CI의 e2e `virtualizer-scroll-adjust.spec.ts`("⌘B로 열 수가
바뀌어도 맨 윗줄 카드가 그대로 남는다")가 실패했다.

- 원인: `useWindowGridVirtualizer.ts`의 `useScrollMargin`이 목록의 문서 내 위치를 `node.offsetTop`으로
  잰다. `offsetTop`은 가장 가까운 `position` 지정 조상 기준이라, `relative` 래퍼가 그 기준이 되면서
  scrollMargin이 0 근처로 틀어졌다. 열 수가 바뀔 때 스크롤 보정이 어긋나는 실제 회귀다.
- 해결: 래퍼에서 `position`을 빼고 `display: grid`의 같은 칸(`[grid-area:1/1]`)에 목록과 덮개를
  겹쳤다. grid 항목은 `position` 없이도 `z-index`가 적용된다.
- 교훈: 가상 목록 바깥에 `relative`·`absolute`·`fixed`·`sticky` 같은 위치 지정 래퍼를 새로 두면
  scrollMargin 기준이 바뀐다. 이 목록 주변에 겹치는 UI를 둘 때는 grid 겹치기를 쓴다.

**봇 글 숨기기를 켜면 피드가 좌우로 흔들림 → store 값을 `useDeferredValue`로 늦춰 조회(2026-10-16).**
스위치를 누르면 피드 전체가 살짝 오른쪽으로 갔다가 돌아왔다.

- 직접 측정: 운영 `/post`에서 토글 직후 DOM 변경마다(`MutationObserver`, `requestAnimationFrame`)
  문서 높이·스크롤바 폭·제목 x 좌표·목록의 `display`를 기록했다(Playwright 6개 시나리오 + 스크롤바가
  15px인 macOS Chrome 1회).
  - 스크롤바 15px Chrome: 9ms 뒤 목록이 `display:none`, 문서 높이 7147→929(화면 높이), 스크롤바
    15→0px, 제목 x 528.5→536. 354ms 뒤(응답 도착) 모두 원래대로.
  - 캐시가 있는 조건으로 다시 토글하면 숨김이 없었다. 필터 카드 카테고리 칩은 캐시가 없어도 숨김이 없었다.
  - 1500px 내린 상태에서는 `scrollY`가 0으로 튀었다가 돌아왔다.
- 원인:
  - 스위치는 store 갱신을 `startTransition`으로 감싸 "스켈레톤으로 떨어지지 않게" 했다고 적혀 있었다.
    하지만 zustand v5는 `useSyncExternalStore`로 구독하고,
    [react.dev](https://react.dev/reference/react/useSyncExternalStore#caveats)는 _"외부 store의 변경은
    non-blocking Transition으로 표시할 수 없어 가장 가까운 Suspense fallback을 띄운다"_ (번역)고 쓴다.
  - 그래서 쿼리 키가 블로킹으로 바뀌고 `AsyncBoundary`가 이미 보이던 목록을 숨겼다. fallback인
    `DelayedFallback`은 0.5초 동안 아무것도 그리지 않아, 그 사이 문서가 화면보다 짧아져 세로 스크롤바가
    사라졌다. 본문이 `mx-auto` 중앙 정렬이라 스크롤바 폭의 절반(7.5px)만큼 움직였다.
  - 도입 당시(2026-09-06) "스켈레톤이 안 뜬다"는 확인은 `startTransition`이 아니라 `DelayedFallback`의
    지연 덕분이었던 것으로 보인다(추정). [`docs/DECISIONS.md`](./DECISIONS.md) "2026-09-10 — 로딩
    인디케이터 지연 게이트" 항목의 "봇숨기기 전환은 이미 해결돼 있다"도 같은 전제 위에 있었다 — 같은 문서의
    "2026-10-16 — (정정)" 항목으로 바로잡았다.
- 수정: `usePostList.ts`가 봇 숨기기 값을 `useDeferredValue`로 늦춰 쿼리 키에 쓴다.
  [react.dev](https://react.dev/reference/react/useDeferredValue)는 _"새 값으로 인한 백그라운드 갱신이
  suspend하면 사용자는 fallback 대신 데이터가 올 때까지 이전 값을 본다"_ (번역)고 쓴다. 이제 다른 칩처럼
  이전 목록이 남고, 늦으면 "적용 중" 덮개가 뜬다(§5). 효과가 없던 `startTransition`과 그 때문에 둔
  스위치 낙관적 미러는 지웠다.
- 회귀 테스트: `PostList.test.tsx`의 "봇 글 숨기기를 바꾼 뒤 응답을 기다리는 동안" — 수정 전에는 이전
  목록에 `display: none !important`가 붙어 실패했다.
- 교훈: zustand 같은 외부 store 값으로 suspense 쿼리 키를 바꾸면 `startTransition`이 듣지 않는다.
  이전 화면을 유지해야 하면 그 값을 `useDeferredValue`로 늦춰 쓴다.
- 같은 함정이 다른 곳에 있는지(2026-10-16 점검): suspense 쿼리는 이 목록 외에 게시글 상세·댓글 목록·내 댓글
  목록 3개뿐이고, 키는 각각 URL 파라미터(`usePostDetail.ts`), 상세 조회 결과의 `post.id`(`PostDetailPage.tsx`),
  상수(`commentKeys.myRoot`)라 store 값이 들어가지 않는다. 앱 코드에서 `useSyncExternalStore`를 직접 쓰는 곳은
  `useWindowGridVirtualizer.ts`의 창 폭 구독뿐인데, 이 값은 쿼리 키가 아니다(그 구독은 2027-01-02에 없앴다).

**필터 카드 카테고리 칩이 늦게 떠 그 아래가 밀림 → 피드 라우트에서 미리 받기(2026-10-16).** `/post`에 처음
들어오면 이 칩이 게시글 카드보다 늦게 그려져 범위 필터 행·하단 행·목록이 칩 줄 수만큼 밀렸다. 운영에서 직접
측정했다(Playwright `layout-shift` 관찰, 비로그인, 화면별 3회): 390×844에서 CLS 0.0916(106px, 칩 3줄),
1280×900에서 0.0141(30px).

- 원인 — 설치된 react-dom 18.3.1·@tanstack/react-query 5.90.16 소스를 따라가 확인했다.
  1. `PostList`의 `useSuspenseInfiniteQuery`는 렌더 중에 게시글을 요청한다. 필터 카드의 `useQuery`는 렌더
     중에 관찰자만 만들고(`useBaseQuery.js:48-54`), 커밋 뒤 `useSyncExternalStore` 구독(passive effect,
     `react-dom.development.js:16022`)에서야 요청한다(`queryObserver.js:48-52`).
  2. lazy 페이지 청크가 도착해 다시 그리는 렌더는 "재시도"라, 안쪽 목록이 suspend하면 React가 커밋을 스피너가
     처음 보인 시각 + 500ms까지 미룬다(`FALLBACK_THROTTLE_MS`, `react-dom.development.js:25940-25969`).
     그 사이 게시글이 오면 카드와 목록이 함께 커밋되고, 카테고리 요청은 그제야 나간다. 운영 타임라인:
     게시글 595→1036ms, 카드 등장 1086ms, 카테고리 요청 1084ms, 칩 1277ms.
  3. 청크가 늦게 오면(800ms 지연으로 재현) 커밋 대기가 이미 끝나 카드가 바로 그려진다. 카테고리는 게시글과
     동시에 요청되지만 칩은 그 뒤에 들어와 카드 안이 밀렸다(390px 0.0245).
- 해결: [`src/app/routes/AppRoutes.tsx`](../src/app/routes/AppRoutes.tsx)의 `PostFeedRoute`가 `usePrefetchCategoryOptions`
  (`usePrefetchQuery`)로 페이지 청크를 요청하는 같은 렌더에서 카테고리를 요청하고, 필터 카드의 `useQuery`는
  같은 키의 캐시를 읽는다. [TanStack Query 프리페치 가이드](https://tanstack.com/query/latest/docs/framework/react/guides/prefetching)가
  권하는 "Suspense 경계 앞에서 `usePrefetchQuery`" 형태이고, 상세 댓글 워터폴([`COMMENT.md`](./COMMENT.md))과
  같은 부류다.
  - 처음에는 페이지 컴포넌트에서 불렀다. 청크가 늦을 때는 효과가 없다는 걸 측정으로 확인하고 라우트로
    옮겼다(로컬 e2e, 청크 800ms 지연 10회: 페이지에서 부를 때 3회 밀림, 라우트에서 0회). 라우트 element는
    lazy 청크 밖이라 이 라우트에 들어올 때마다 페이지보다 먼저 렌더된다.
- 함께 고친 회귀: 미리 받기가 429로 곧바로 실패한 뒤, 필터 카드가 마운트하며 다시 보낸 요청도 실패해
  "요청이 많아요" 토스트가 2개 떴다. `prefetchQuery`는 promise 실패만 삼키고(`queryClient.js:192-194`)
  QueryCache `onError`는 그대로 불린다(`query.js:303`). 데이터 없는 에러 쿼리에 관찰자가 붙으면 다시
  요청한다(`queryObserver.js:442-443`). 429·WAF 차단 안내에 원인별 고정 id를 달아
  ([`error-toast.ts`](../src/shared/lib/react-query/config/error-toast.ts)) 하나로 합쳤다. 요청은 2회 그대로다.
  500은 1회 재시도를 기다리는 동안 관찰자가 합류해 원래도 1개였다.
  - 고르지 않은 해결: 미리 받기에만 `manualErrorHandling`을 다는 방법은 관찰자가 렌더 중 생성될 때
    `query.setOptions`가 옵션을 통째로 바꿔(`query.js:42-43`) meta가 사라진다. 카테고리 쿼리에
    `retryOnMount: false`를 주면 등록·수정 폼이 에러 상태의 쿼리를 다시 요청하지 않아 목록이 빈 채로 남는다.
- 검토하고 고르지 않은 안(사용자 결정):
  - 칩 자리 스켈레톤: [web.dev "Optimize CLS"](https://web.dev/articles/optimize-cls)는 _"플레이스홀더나
    스켈레톤 UI로 뷰포트에 미리 충분한 자리를 확보하라"_ (번역)고 권하지만, 카테고리 개수·라벨 너비를 몰라
    모바일 줄 수를 맞출 수 없다. NN/g의 Tankala는 _"1초 안에 로드되면 스켈레톤이나 스피너가 필요 없다"_
    (번역, [Skeleton Screens 101](https://www.nngroup.com/articles/skeleton-screens/))고 쓰고, Viget의 136명
    실험에선 체감 대기가 스켈레톤 2.82초로 스피너(2.41초)·빈 화면(2.29초)보다 길었다
    ([A Bone to Pick with Skeleton Screens](https://viget.com/articles/a-bone-to-pick-with-skeleton-screens)).
  - 카테고리까지 받은 뒤 한 번에 표시(`useSuspenseQuery`): 밀림은 원천 차단되지만, 카테고리 요청이 콜드
    Lambda에 걸리면 피드 전체가 그만큼 더 기다린다. 최근 14일 BE 호출 18,256건 중 2.1%가 스냅샷 복원이었고,
    복원 시 응답은 p50 910ms·p90 2.77s였다(CloudWatch Logs Insights 직접 집계, HTTP 외 호출 포함). 카테고리
    실패가 피드로 번지지 않게 경계도 따로 둬야 한다.
- e2e에서 겪은 것: Vite dev 서버가 의존성을 처음 최적화하는 콜드 실행에선 청크가 늦게 와 요청 순서 검사가
  고치기 전에도 통과했다 — 고치기 전 코드를 늘 잡는 건 범위 필터 행 시프트 검사다. 토스트 개수는 재시도하는
  `toHaveCount(1)`이 겹친 토스트가 하나씩 사라지며 잠깐 1개가 되는 순간 통과해 버려, 기다린 뒤 한 번만 잰다.
- 후속 — 남은 한계를 BE 캐시 헤더로 줄임(2026-10-16, BE #102): 카테고리 응답에 Spring Security 기본 헤더
  `no-cache, no-store`가 붙어 브라우저도 CloudFront도 저장하지 않았다. 그래서 방문마다 Lambda에서 새로 받다가
  콜드에 걸리면 게시글보다 늦었다. 이제 BE가 `Cache-Control: max-age=300, public, stale-while-revalidate=604800`을
  보내, 7일 안의 재방문은 네트워크 없이 HTTP 캐시에서 받는다(5분이 지나면 옛 목록을 즉시 쓰고 뒤에서 새로
  받는다). 캐시 시간은 사용자 결정이다. 앱은 이미 같은 탭 안에서 카테고리를 하루 동안 다시 받지 않아
  (`STALE_TIME_ONE_DAY`), 방문 한 번만큼 늦는 신선도를 받아들일 수 있다고 봤다.
  - 고르지 않은 안: CloudFront 엣지 캐시는 트래픽이 적어 적중률을 장담할 수 없다(모든 방문자가 받는 메인 JS도
    첫 요청은 `Miss`였다). 그래서 `/api/*`는 `Managed-CachingDisabled` 그대로 둔다. FE가 마지막 목록을
    localStorage에 저장하는 안은 표준 HTTP 캐시와 효과가 같아 뺐다. 칩을 가로 스크롤 한 줄로 바꾸면 높이가
    고정돼 타이밍과 무관하게 밀리지 않지만, 화면이 바뀌어 근거 조사와 시안이 먼저 필요하다.
  - `stale-while-revalidate`는 MDN 호환성 데이터 기준 Chrome 75+, Firefox 68+, Safari 14+가 지원한다.

**목록 첫 페이지도 피드 라우트에서 요청(2026-10-26).** 카테고리와 달리 게시글 목록은 여전히 lazy 페이지 청크
안의 `PostList`가 렌더된 뒤에야 요청됐다. 그래서 청크 다운로드 → 목록 요청 → 썸네일(LCP 요소)이 차례로
이어졌다. 운영에서 직접 측정한 요청 시작 시각은 아래와 같다(Playwright Chromium, 캐시 없음, 모바일은 CDP 150ms·1.44Mbps·CPU 4배 감속).

|          | 카테고리(라우트에서 요청) | 게시글 목록(청크 안에서 요청) |
| -------- | ------------------------- | ----------------------------- |
| 모바일   | 4,734ms                   | 5,273ms                       |
| 데스크톱 | 241ms                     | 338ms                         |

LCP 전체 측정과 다른 개선 후보는 [`PERFORMANCE.md`](./PERFORMANCE.md) "LCP 데이터 요청 시점"에 있다.

- 해결: `PostFeedRoute`가 형제 컴포넌트 `PostFeedPrefetch`를 함께 렌더한다. 이 컴포넌트가
  [`usePostFeedPrefetch`](../src/widgets/post/post-list/hooks/usePostFeedPrefetch.ts)로 지금 URL과 봇 숨기기 설정의
  첫 페이지를 `usePrefetchInfiniteQuery`로 요청한다. 당시 설치본 @tanstack/react-query 5.90.16에서 이 훅은 그 키의 상태가
  없을 때만 요청한다(`usePrefetchInfiniteQuery.js:4-7`). 청크 안의 `useSuspenseInfiniteQuery`는 진행 중인 요청의
  promise를 그대로 받아(`query-core/build/modern/query.js:166-175`) 다시 요청하지 않는다.
  - 키를 맞추는 방법: 두 쪽이 같은 옵션 묶음(`post.queries.ts`의 `postsInfiniteOptions`)과 같은 조건 계산
    ([`post-list-payload.ts`](../src/widgets/post/post-list/utils/post-list-payload.ts)의 `toPostListPayload`)을 쓴다.
    조건 계산을 `usePostList.ts`에서 떼어 낸 건 라우트가 그 파일을 import하면 가상화 코드까지 첫 로딩 청크로
    끌려오기 때문이다.
  - URL 구독을 형제 컴포넌트에 둔 이유: `PostFeedRoute`가 직접 구독하면 오버레이 열기처럼 위치만 바뀌어도
    페이지 전체가 다시 렌더된다.
- 조건을 바꿀 때도 미리 받기는 지금 URL을 따라간다. 미리 받기는 기다리지 않아 화면을 멈추지 않는다. 같은 키가
  이미 있으면 아무것도 하지 않는다. 그래서 정지 구간(§5)의 이전 목록 유지와 "적용 중" 표시는 그대로다.
  봇 숨기기는 목록이 늦춘 값(`useDeferredValue`)을 쓰고, 미리 받기는 지금 값을 쓴다. 첫 렌더의 `useDeferredValue`는
  받은 값을 그대로 돌려주므로([useDeferredValue](https://react.dev/reference/react/useDeferredValue)) 첫 진입 키는
  같다. 설정을 바꾼 직후에는 미리 받기가 한 박자 먼저 요청할 뿐이다. 이전 목록이 보이는 채로 새 조건을
  한 번만 요청하는지는 `usePostFeedPrefetch.test.tsx`가 확인한다.
- 검증: `e2e/post-route-prefetch.spec.ts`가 페이지 모듈을 붙잡아 둔 채 목록이 요청되는지, 풀어 준 뒤에도
  1회인지 본다. 라우트의 미리 받기를 빼면 실패한다.
- 위 2026-10-16 항목의 e2e 메모("콜드 실행에선 요청 순서 검사가 고치기 전에도 통과")는 이제 맞지 않는다.
  목록도 라우트에서 요청하므로 청크가 늦어도 게시글 응답이 청크를 기다리지 않는다. 그래서 카테고리 미리 받기를
  빼고 페이지 청크를 800ms 붙잡으면, 카테고리 요청이 게시글 응답보다 726ms 늦어 검사가 실패했다(로컬 1회).

**지운 뒤 같은 최근 검색어를 다시 골라도 반응이 없음(2026-11-01).** 최근 검색어로 검색한 뒤 입력창을
백스페이스로 비우면 드롭다운이 다시 열린다. 여기서 같은 검색어를 누르면 드롭다운만 닫히고 입력창은 빈 채였다.

- 원인: `submitQuery`는 URL `q`만 바꾸고 입력창은 채우지 않았다. 입력창은 `q`가 바뀔 때만 따라 채워지는데
  (`useNavbarSearch.ts`의 렌더 중 비교), 타이핑은 URL을 바꾸지 않아(§1) 입력 `''` / URL `q=리액트`로 어긋난
  상태였다. 같은 검색어를 고르면 `q`가 그대로라 비교가 발동하지 않았다.
- 같은 클릭이 기록도 한 칸 더 쌓았다. 당시 설치본 `@remix-run/router` 1.23.2는 `replace`를 주지 않으면 주소가 같아도
  push한다(`dist/router.js:1839-1849`). 그래서 뒤로가기를 두 번 눌러야 이전 주소로 갔다.
- 수정: `submitQuery`가 `setSearchInput(trimmed)`로 입력창을 직접 채우고, `/post`에서 지금 `q`와 같으면
  `replace: true`로 쓴다. 다른 검색어는 그대로 push한다(§11의 2026-09-07 결정 유지). 같은 주소면 replace하는 건
  react-router-dom 6.30.3 `<Link>`가 하는 일과 같다 — 소스 주석이 _"URL이 바뀌지 않았으면 일반 `<a>`는 push
  대신 replace를 하므로, 여기서도 똑같이 한다"_ (번역, `dist/index.js:1010-1012`)고 적는다.
- 고른 값이 입력창에 들어가는 건 [APG Combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)의 Enter 정의
  _"팝업을 닫고, 확정한 값을 콤보박스에 넣어 포커스된 옵션을 확정한다"_ (번역)와도 맞는다.
- 모바일은 같은 문제가 드러나지 않았다 — 제출하면 패널이 닫히며 입력 컴포넌트가 언마운트되고, 항상
  `replace`로 이동한다(`useMobileSearchPanel.ts`).
- 검증: `NavbarSearch.test.tsx`에 재선택 케이스 2개(입력창이 채워지는지, 뒤로가기 한 번에 이전 주소로 가는지)를
  추가했고, 둘 다 수정 전 코드에서 실패하는 것을 확인했다.

**마지막 검색어를 지워도 열린 채 남음(2026-11-01).** 위 수정 중에 발견해 바로 이어서 고쳤다.

- 증상: 드롭다운이 열린 채 마지막 검색어를 지우면(마우스 X, 키보드 →+Enter 모두) 목록은 사라지는데 입력창은
  `aria-expanded=true`로 남았다. 이때 ↓+Enter를 누르면 Enter가 "없는 행"을 고르려다 멈춰 폼 제출까지 막혔다.
- 원인: `isOpen`은 이벤트에서만 바뀌는데 삭제 이벤트는 이를 닫지 않았다. `RecentSearchDropdown`은 0개면 `null`을
  그려 빈 그리드만 숨겼고, 그 자리의 주석은 "`NavbarSearch`의 useEffect가 0개가 되면 닫는다"고 적었지만 그런
  effect는 없었다.
- 수정: `NavbarSearch`가 `isListOpen = isOpen && recentSearches.length > 0`을 두고 렌더링·`aria-expanded`·
  `aria-controls`·`aria-activedescendant`·키 처리(ESC 1단계 포함)를 모두 이 값으로 판단한다. 삭제 핸들러마다 닫는
  코드를 넣는 대신 한 줄로 마우스·키보드·다른 탭에서 비운 경우를 함께 덮는다. `isOpen`은 여전히 이벤트에서만
  바뀐다. 이제 0개로 그려질 일이 없어 `RecentSearchDropdown`의 가드와 틀린 주석은 지웠다.
- 같은 작업에서 입력창에 `aria-haspopup="grid"`를 넣었다. [APG Combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)는
  _"팝업 역할이 listbox가 아니면, combobox 요소의 aria-haspopup을 팝업 종류에 맞는 값으로 지정한다"_ (번역)고 하고,
  기본값이 listbox라 grid 팝업은 따로 밝혀야 한다.

**X 버튼을 누른 뒤 친 글자가 사라짐(2026-11-18).** 북마크 내 검색에서 같은 문제를 고치다
([`BOOKMARK.md`](./BOOKMARK.md) §10) 헤더 X도 같은 구조라 재현해 봤다.

- 증상: `/post?q=react`에서 X를 누르고 0.4초 뒤 `vue`를 치면, 새 목록 응답이 온 순간 입력창이 빈 칸이 됐다(모킹한
  로컬 브라우저, 목록 응답 1.5초 지연, CPU 감속 없음. 운영에서는 재지 않았다).
- 원인: X는 입력을 비우고 `q`를 뺀다. 그 주소 반영은 목록 쿼리가 suspend하는 동안 멈춰 있다가
  (`useSearchParamsDraft.ts` 머리 주석) 응답이 오면 도착하고, "`q`가 바뀌면 입력창을 그 값으로 맞춘다"는 동기화가
  그 사이 친 글자를 빈 값으로 덮었다. 단위 테스트의 `MemoryRouter`는 즉시 반영해 재현되지 않는다.
- 수정: X로 뺀 `q`는 입력창에 되비추지 않는다(`useNavbarSearch`의 `isClearedByUser`). 그 밖의 `q` 변화(뒤로가기·칩·
  제출)는 전처럼 따라간다.

**모바일 검색 화면에서 X를 누르면 화면이 닫힘(2026-11-18).** 위 문제를 모바일에서 재현하려다 발견했다.

- 증상: 모바일 검색 화면에서 X를 누르면 검색 화면이 닫히고 전체 목록이 됐다. #187(2026-09-24)이 X에서 `q`를
  빼게 바꾼 뒤부터다.
- 원인: 검색 화면의 열림은 히스토리 칸의 `state`에 실려 있다(`useMobileSearchPanel.ts`). X가 `q`를 빼려고 그 칸을
  `state` 없이 `replace`해 열림 표시가 사라졌다. [`DECISIONS.md`](./DECISIONS.md) 2026-09-07 항목이 미리 적어 둔
  제약인데, 단위 테스트가 `onClose` 호출 여부만 봐서 놓쳤다.
- 해 본 것: `replace`에 지금 칸의 `state`를 실으면 화면은 열려 있다. 그런데 검색 화면을 닫으면(뒤로 한 칸) 아래
  칸의 `?q=react`로 돌아가 지운 검색이 되살아났다(임시 스펙으로 주소 확인, 1회).
- 수정: 모바일 X는 입력만 비우고 `q`를 두는 2026-09-07 결정으로 돌아갔다(사용자 선택, 2026-11-18). 데스크톱 X와
  동작이 다르다. 고르지 않은 안: 위 `state` 싣기(되살아남), 닫기 경로까지 고치기(뒤로가기 표준을 건드려 범위가
  큼), 지금 그대로 두기.

**로그인 뒤 재개한 범위 칩이 직전에 고른 조건을 지움(2026-11-23).** 로그아웃 상태의 범위 칩에 로그인 창을
붙이다(§5), 계획에 추정으로만 적어 둔 가장자리를 재현해 병합 전에 고쳤다.

- 증상(단위 테스트, 실제 `useLoginDialog` 훅을 끼워 재현): 로그아웃 상태에서 라벨 칩(`@백엔드`)을 누르고 그
  목록 응답이 오기 전에 범위 칩을 눌러 로그인하면, 주소에서 `q=@백엔드`가 빠지고 `filter=isMyPosts`만 남았다.
  라벨 칩은 켜진 채라 화면과 주소가 어긋났다.
- 원인: 로그인 창은 히스토리 칸으로 열리고, 닫힐 때 뒤로가기를 한다. 뒤로가기는 pending 의도를 비운다
  (`useSearchParamsDraft`의 `RouterEvents.onPop`). 재개는 그 직후, React가 새 위치를 커밋하기 전에 불려
  (`useLoginDialog`의 `isOpen`이 라우터의 최신 위치를 읽는다) 주소 초안이 커밋된 옛 주소에서 시작했다.
- 수정: 재개 전용 `turnFilterOn`(`usePostList.ts`)이 초안을 라우터가 지금 가 있는 주소
  (`RouterEvents.getLocation()`)로 맞춘 뒤 그 칩을 켠다. 토글이 아니라서 로그인 전에 이미 켜져 있던 칩은 그대로다.
- ref를 쓰는 이유: 재개에 칩을 누른 렌더의 함수를 쓰면, 재개 직후 응답 전에 다른 범위 칩을 눌렀을 때 그 칩만
  남고 재개한 칩이 지워졌다(`?filter=isBookmarked`). 누를 때의 함수는 그때의 위치에 묶여 있어 재개가 쓴 초안이
  "지금 위치의 초안"으로 남지 않는다. 그래서 마지막으로 커밋된 `turnFilterOn`을 ref로 읽고, ref는 effect에서
  갱신한다 — react.dev는 _"초기화를 빼면 렌더링 중에 `ref.current`를 쓰거나 읽지 마라"_ (번역, 조회 도구가 옮긴
  문장의 재인용, [useRef 주의사항](https://react.dev/reference/react/useRef#caveats))고 쓴다.
- 테스트가 놓쳤던 것: 처음에는 로그인 창을 손으로 흉내 냈다(로그인 상태로 바꿈 → 뒤로가기 → 재개 함수 호출).
  이 테스트는 ref를 뺀 변형을 통과시켰다. 실제 `useLoginDialog` 훅을 끼운 시나리오 G·H(`usePostList.test.tsx`)로
  바꾼 뒤에야 그 변형이 실패했다 — 재개가 불리는 시점을 손으로 맞추지 못한 것으로 본다(추정).

**맞는 게 없을 때 ESC 2단계로 목록이 다시 열림(2026-12-19).** 입력 중 거르기를 넣은 뒤, 구현하지 않은 눈으로
계획과 코드를 대조하는 단계(plan-verifier)에서 발견했다. 병합 전에 고쳤다.

- 증상: 맞는 최근 검색어가 없어 목록이 안 보이는 채 Esc를 누르면 입력이 비면서 전체 목록이 열렸다. ESC 2단계는
  "입력만 비우고 다시 열지 않는다"이다(위 "데스크톱 최근검색 드롭다운 도입 시 ESC 2단계가 스스로를 무효화하는 함정").
  같은 원인으로, 최근 검색어가 0개인 채 초점이 있을 때 다른 탭에서 검색어가 생기면 목록이 저절로 열렸다.
- 원인: 거르기를 넣으며 글자를 치거나 초점이 오면 `isOpen`을 늘 켜고, 보일지는 `isListOpen`이 정하게 했다.
  맞는 게 없으면 `isListOpen`만 거짓이라 Esc가 2단계로 넘어가 입력을 비웠고, 그 순간 거른 목록이 전체 목록이 되어
  켜져 있던 `isOpen`이 드러났다. 기존 ESC 2단계 테스트는 맞는 목록이 있는 경우만 봤다.
- 수정: `inputChanged`·`focused` 액션이 그때 보일 줄 수를 싣고, 리듀서는 0보다 클 때만 연다
  (`recent-search-combobox.ts`의 `recentSearchComboboxReducer`). 테스트 둘(`NavbarSearch.test.tsx`)을 먼저 써서 고치기 전
  코드에서 실패하는 것을 확인했다.

**검색창에서 Tab을 누르면 초점이 사라짐(2027-01-02).** 사용자가 쓰다가 발견했다.

- 증상: 최근 검색어가 6개 이상이면 검색창에서 Tab을 눌렀을 때 화면 어디에도 초점이 보이지 않고, 한 번 더 눌러야 다크 모드
  버튼으로 갔다. 5개 이하이거나 검색창에 글자가 있으면 생기지 않았다(로컬 테스트 서버, Chromium 161에서 0·3·5·6·10개로 확인).
- 원인: Chrome은 132부터 _"키보드로 초점을 받을 수 있는 자식이 없으면 스크롤 상자가 기본으로 키보드 초점을 받는다"_ (번역,
  [Chrome for Developers](https://developer.chrome.com/blog/keyboard-focusable-scrollers)). 목록의 버튼은 모두
  `tabIndex={-1}`이라(위 "항목 클릭이 blur로 유실되는 문제"), 6개부터 스크롤이 생긴 행 목록이 초점을 받았다. 그 순간 입력창의
  `onBlur`가 목록을 닫아 초점을 받을 요소가 사라졌다.
- 수정: 행 목록에도 `tabIndex={-1}`을 줘 Tab 순서에서 뺐다(`RecentSearchDropdown.tsx`). 목록은 원래 화살표로 다루고 스크롤도
  고른 칸을 따라가므로 키보드로 못 보는 검색어는 없다.
- 검증: `e2e/recent-search-tab.spec.ts`를 먼저 써서 고치기 전 코드에서 실패하는 것을 확인했다. jsdom은 레이아웃과 Tab 이동을
  계산하지 않아 단위 테스트로는 잡히지 않는다.

## 11. 남은 것

- **첫 방문이나 7일 넘게 지난 재방문에서 카테고리 응답이 게시글보다 늦으면 칩은 여전히 늦게 들어와 밀린다.**
  미리 받기는 요청 순서만 앞당기고, 브라우저 캐시(BE #102)는 그 밖의 재방문만 덮는다. 첫 방문은 페이지 청크를
  받는 동안 카테고리가 먼저 출발해(운영 측정 약 870ms 앞섬) 늦을 가능성이 낮다. 실제로 얼마나 생기는지는 모른다
  — BE 로그에 요청 경로가 없고 실사용 측정(RUM)도 없다. 다시 문제가 되면 CloudFront 엣지 캐시나 칩 자리
  확보(§10에서 고르지 않은 안)를 재검토한다.
- **브라우저 캐시에 카테고리가 없을 때 미리 받기가 실패하면 요청이 더 나간다**(429는 2번, 500은 미리 받기가 실패한
  뒤 카드가 마운트하면 재시도까지 4번 — 계획 단계에 설치본 query-core를 메모리에서 돌려 잼,
  [`plans/2026-11-03-error-toast-followups-review.md`](./plans/2026-11-03-error-toast-followups-review.md)). 미리
  받기가 실패한 뒤 필터 카드가 마운트하며 다시 요청하기 때문이다. 토스트는 한 장이다 — 429는 고정 id, 그 밖의 조회
  실패는 문구로 단 id(`queryClient.ts`의 `withQueryErrorToastId`)로 합친다. 500에서 2장 뜨던 것은 2026-11-03 #491
  후속에서 고쳤다.
- **카테고리를 DB에서 바꾸면 방문 한 번만큼 늦게 보인다**(BE #102의 캐시 헤더). 그사이 지운 카테고리를 골라
  등록하면 에러 없이 그 카테고리만 빠진 채 저장된다(BE `PostWriteProcessor`가 부르는 `CategoryService.filterExistingIds` →
  `CategoryRepository.findAllByIdIn`).
- 헤더 검색창 입력값은 정지 구간에 뒤로가기를 해도 사용자가 친 값이 그대로 남는다
  (`useNavbarSearch`) — 직접 타이핑한 값이라 의도적으로 그대로 둔다.
- **정지 구간에 다른 오버레이를 열었다 닫은 뒤 칩을 누르면 직전에 고른 조건이 빠질 수 있다**(코드 추적만, 재현하지
  않음). 닫는 뒤로가기가 pending 의도를 비워, 다음 칩의 주소 초안이 커밋된 옛 주소에서 시작한다. 로그인 뒤 재개만
  2026-11-23에 고쳤다(§10) — 공용 훅 `useSearchParamsDraft`를 고쳐야 하는 일반 경로는 그대로다.
- **공백이 낀 손 입력 주소(`?filter=%20isMyPosts`)에서는 안내와 칩이 어긋난다**(2026-11-23, §9에 재현). 로그인 전용
  판정만 값의 앞뒤 공백을 떼고(`hasLoginOnlyFilter`), 칩 표시·"조건 N개"·초기화(`usePostListFilter.ts`)는 값을
  그대로 비교한다. 로그아웃 상태로 그 주소에 들어오면 안내는 뜨는데 칩이 꺼져 보이고 초기화가 아무 일도 하지
  않는다 — 벗어나려면 로그인하거나 다른 화면으로 간다. 앱이 만드는 주소에는 공백이 없다. 맞추려면 `filter`를 읽는
  곳(칩 표시·카운트, `usePostList.ts`의 `toggleFilter`·`turnFilterOn`)이 같은 방식으로 공백을 떼야 하고, 그러면
  로그인 사용자가 그 주소에서 보는 칩 표시도 함께 바뀐다.

- **이 문서는 "검색어가 어떻게 URL·입력창을 오가는지"만 다룬다.** 2026-09-28부터 BE가
  키워드뿐 아니라 의미(임베딩 코사인 거리) 기반으로도 결과를 찾고, 키워드로는 안 걸렸지만
  의미로 걸린 결과에는 `PostCard.tsx`(북마크 목록은 `PostRow.tsx`)에 "검색어와 의미가 비슷한 글이에요"라는 옅은 안내 한 줄(전구 아이콘)이 붙는다
  (`post.isSemanticMatch`). 매칭 알고리즘·임계값·BE 쪽 설계는 이 문서의 범위가 아니다 —
  BE 레포 `docs/plans/2026-09-27-search-quality.md`가 그 정본이다.
- 데스크톱 제출이 `replace` 없이 push해 history가 검색 횟수만큼 쌓인다 — 2026-09-07에
  의도적으로 유지하기로 한 것이다(뒤로가기 시 이전 검색어가 input에 복원되는 이점). 단 주소가 그대로인
  재제출(지금 검색 중인 검색어를 다시 고름)은 2026-11-01부터 replace한다 — 같은 주소의 칸은 같은 검색어만
  다시 보여줘 이 이점이 없다(§10).
- 데스크톱 제출은 `URLSearchParams.toString()` 인코딩(공백→`+`)을 쓰고, 다른 페이지에서
  `/post`로 이동하는 분기는 여전히 `encodeURIComponent`(공백→`%20`)를 쓴다 — 디코딩
  결과는 같아 기능상 문제는 없지만 URL 문자열이 갈린다.
- **검색 단축키를 확인하지 못한 환경**(2027-01-02) — Windows 실제 키보드, Firefox, 네이버 웨일. 자동 테스트는 Windows 사용자
  에이전트로 앱의 키 처리만 본다.
- 검색 단축키(⌘K / Ctrl+K, 포커스+전체선택)를 누르면 "포커스 시 드롭다운 열기" 규칙과 함께 동작해
  기존 검색어가 전체 선택됨과 동시에 최근검색 드롭다운도 뜬다 — 의도적으로 그대로 둔다.
- 데스크톱 드롭다운(`RecentSearchDropdown.tsx`)과 모바일 패널(`RecentSearchPanel.tsx`)의
  행 마크업(약 10줄)이 각자 따로 있다 — 공유되는 부분이 작고 나머지(고정 유무, 구분선,
  역할)가 서로 달라 공용 추출을 하지 않았다.
- `/post` 목록에서 300px 이상 스크롤한 채 검색을 열면 `BackToTopButton` FAB(`z-nav`)이 같은
  이유(z층 공유)로 패널 위에 그대로 뜬다. `main` 밖이라 이번 `inert` 차단으로도 안 가려진다.

- **작성자 이름으로 거른 목록이 비어 보이는 경우가 셋 있다**(2026-12-22, 사용자 결정으로 기록만). ① "봇 글 숨기기"를 켠 채
  봇 작성자의 이름을 누르면 봇 글이 모두 숨어 빈 목록이다 — 카드는 작성자가 봇인지 모른다(`UserSummary`에 id·닉네임·사진만 있다).
  ② 닉네임을 바꾼 회원의 옛 `#"닉네임"` 링크는 빈 목록이다. 바뀌지 않는 회원 id로 거르면 없어지지만 주소를 읽기 어려워진다.
  ③ `#"…"`에 닉네임 일부만 치면 정확 일치라 0건이다 — 일부로 찾으려면 따옴표 없이 `#`를 쓴다.
- **검색창에서 `#"닉네임"`을 손으로 치는 사람은 드물 것으로 본다**(2026-12-23, 사용자 결정으로 기록만, 잰 적은 없다). 정확 일치는
  주로 카드의 작성자 이름을 눌러 들어온다. 회원이 늘어 닉네임이 겹치기 시작하면(2026-12-22 운영에서 겹치는 쌍 0개), `#`를 치는 동안
  닉네임 후보를 보여 주고 고르면 `#"닉네임"`이 들어가는 계정 추천(typeahead)을 다시 본다.
- 폰 검색 화면(`RecentSearchPanel`)은 입력 중 거르기를 하지 않는다 — 2026-12-19 범위는 PC 헤더뿐이었다.

## 12. 용어 사전

- **SSOT(Single Source of Truth)**: 이 문서에서는 URL의 `q` 쿼리 파라미터를 가리킨다. 다른
  상태(헤더 입력값, 낙관적 칩)는 전부 이를 구독하는 파생 상태다.
- **미러(mirror)**: URL `q`의 값을 그대로 반영하는 로컬 state. effect가 아니라 렌더 중에 이전 값과
  비교해 맞춘다([react.dev](https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes), #317).
- **낙관적 미러**: 서버/라우터 반영을 기다리지 않고 `flushSync`로 즉시 UI에 반영한 뒤 실제
  URL 변경이 뒤따라오게 하는 패턴.
- **정지 구간**: 필터·검색어를 바꾼 뒤 새 목록 응답이 올 때까지의 시간. 주소창은 이미 바뀌었지만
  React는 이전 화면을 유지한다(`RouterProvider.tsx`의 `v7_startTransition`, §5).
- **POP**: 브라우저 뒤로/앞으로 가기로 history 항목을 옮기는 이동. 새 key를 만들지 않고 돌아간
  항목의 `location.key`를 그대로 되돌려준다. 이 문서에서는 `RouterEvents.onPop`
  ([`router-events.ts`](../src/shared/lib/router/router-events.ts))이 이를 받아 칩·pending을 정리한다.
- **적용 중**: 라우터는 새 위치에 가 있는데 React가 커밋한 위치는 아직 이전인 상태(= 정지 구간 중).
  0.5초 넘게 이어지면 `PostList`가 이전 목록을 흐리게 덮는다(`usePostListApplying`, §5).
- **재시도 커밋 대기**: lazy 청크처럼 suspend했던 경계를 다시 그리는 렌더에서 안쪽이 또 suspend하면, React
  18이 커밋을 스피너가 처음 보인 시각 + 500ms까지 미루는 동작(`FALLBACK_THROTTLE_MS`). 그 사이 데이터가 오면
  한 번에 커밋한다(§10).
- **`PostFeedRoute`**: `/post` 라우트 element. 페이지 청크와 같은 렌더에서 필터 카드의 카테고리와 목록 첫
  페이지를 미리 요청한다([`src/app/routes/AppRoutes.tsx`](../src/app/routes/AppRoutes.tsx)). 목록은 URL을 구독해야 해서
  형제 컴포넌트 `PostFeedPrefetch`가 맡는다(§10 2026-10-26).
- **`correctedSearch`**: 한/영 자판 오타 보정 시 BE가 응답에 함께 내려주는, 실제로 검색에
  쓰인 보정된 검색어. 타입은 `post.dto.ts`(BE OpenAPI 생성 타입 alias).

## 13. 관련 문서

- [`docs/DECISIONS.md`](./DECISIONS.md) — "2026-09-06 검색창 헤더 통합", "2026-09-07 헤더
  검색어 유지" 항목
- [`docs/BOOKMARK.md`](./BOOKMARK.md) — 북마크 폴더 내 검색(`useBookmarkSearch.ts`), 이
  기능이 참고한 URL→input 역방향 동기화 선례
- [`docs/VERSION-COMPATIBILITY.md`](./VERSION-COMPATIBILITY.md) — `search` 파라미터·
  `correctedSearch` 필드의 BE 버전 호환 매트릭스
- [`docs/FE-ARCHITECTURE.md`](./FE-ARCHITECTURE.md) — FSD 레이어·네이밍 컨벤션
