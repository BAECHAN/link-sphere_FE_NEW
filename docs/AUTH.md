# 인증·인가·세션·토큰 갱신

> 독립 기능 문서(서사형)입니다.
> 대상 독자: 이 레포의 인증 코드를 처음 보거나, 인증 관련 화면/코드에서 이상한 동작을 발견해 원인을 추적해야 하는 개발자(AI 에이전트 포함).
> 읽고 나면: 로그인부터 로그아웃까지 상태가 어디에 저장되고 언제 사라지는지, 만료된 토큰이 왜 서로 다른 두 곳에서 두 번 처리되는지, 그중 어느 쪽이 실제 보안 경계인지, 그리고 로그인한 사람도 글을 못 쓸 때가 있는 이유를 설명할 수 있게 됩니다. 비밀번호를 새로 만드는 폼이 입력 중에 언제 무엇을 보여주는지, 비밀번호 칸에 한글이 들어오거나 Caps Lock이 켜져 있으면 어떻게 되는지, 비밀번호 칸에서 붙여넣기를 막지 않는 이유(§8-G), 로그인이 만료되거나 다른 탭에서 로그아웃해도 쓰던 화면에 남는 방식(§8-I)도 여기서 다룹니다.
> **마지막 검토**: 2027-01-02 ("인증이 바뀌는 사이 첫 로딩 중이던 조회"의 안내 문구 한 문장만). 그 전 2026-12-31 (§8-I의 창에 쓰던 글 되살리기와 [계속 쓰기] 뒤의 로그인 창, §11 항목 11, 밀린 줄 번호만. 같은 날 앞서 로그인이 가는 기간, §8-E의 "모든 기기에서 로그아웃", §8-F의 데모 계정, §8-J 표만. 같은 날 앞서 로그인 창을 여는 방법과 확인창이 떠 있을 때의 만료만. 같은 날 앞서 §8-F의 "가입할 때 운영 원칙에 동의"만). 그 전 2026-12-28 (라우트 그룹 목록의 `/guidelines`와 밀린 줄 번호만. 그 전 2026-12-23은 코드와 어긋난 서술·위치·라이브러리 버전만. 같은 날 앞서 라우트 그룹 구성과 비밀번호 재설정 뒤 갈 곳, §8-K의 잠금 문구 이유, 밀린 줄 번호만. 같은 날 앞서 §8-G의 Caps Lock 안내가 사라지는 때만. 같은 날 앞서 라우트 그룹 목록의 `/whats-new`만. 그 전 2026-12-21은 `useAccountQuery` 이름만. 같은 날 앞서 §8-D의 `useLoginDialog.ts` 줄 번호만. 같은 날 앞서 보호 경로 목록에 `/notifications`만. 같은 날 앞서 §8-G의 확인 칸 판정, 줄 번호, "한글과 Caps Lock"(실제 키보드 확인 결과 포함)만. 그 전 2026-12-20은 §8-F의 가입·메일 요청 횟수 한도 안내와 §8-K 표의 시도 제한 안내 문구만. 그 전 2026-12-17은 §8-G의 정책 문단과 줄 번호, §8-K "비밀번호를 여러 번 틀려 잠겼을 때", §8-L "쉬운 비밀번호 막기", §11 항목 7만 고치고 더함. 그 전 검토는 2026-11-24)

---

## 1. 쉬운 설명

이 앱의 인증·인가에는 성격이 다른 **네 개의 독립된 문지기**가 있습니다.

- **문지기 A (`ProtectedRoute`)**: 건물 로비에서 "출입증 있어요?"만 확인하는 안내데스크입니다. 진짜 보안은 안 하고, 있으면 통과시키고 없으면 "1층 로비(공개 피드)로 가서 출입증부터 받으세요"라고 안내만 합니다. 안내데스크를 그냥 지나쳐도 각 사무실 문(BE API)은 따로 잠겨 있습니다.
- **문지기 B (`client.ts`의 401 인터셉터)**: 각 사무실 문에 달린 진짜 자물쇠입니다. 출입증(액세스 토큰)이 만료됐으면 그 자리에서 조용히 새 출입증을 재발급받아(refresh) 문을 열어줍니다. 사용자는 문이 잠깐 안 열렸다는 것조차 눈치채지 못합니다. 재발급 창구가 "출입증 기한이 끝났다"(refresh 401)고 답하면 그제서야 출입증을 회수하지만, 쓰던 서류를 든 사람을 건물 밖으로 내보내지는 않습니다 — 그 자리에서 접수처(로그인 창)를 열어 주고, 다시 받으면 하던 일을 이어서 하게 합니다(§8-I). 창구가 잠깐 닫혀 대답이 없을 때(5xx·오프라인)는 출입증을 회수하지 않습니다.
- **문지기 C (`useAuthGuard`/`useProtectedNavigate`)**: 출입증이 아예 없는 방문객이 사무실 문을 두드리기 **전에** "먼저 출입증부터 받고 오세요"라며 접수처(로그인 모달)로 안내하는 안내원입니다. 문을 두드려서 거절당하는 민망함(에러 토스트, 페이지 이탈) 자체를 막아줍니다.
- **문지기 D (이메일 인증 게이트, `useCreatePost`/`useCreateComment`)**: 출입증은 있지만(로그인은 했지만) 특정 서류 접수창구(글쓰기·댓글쓰기, 글 작성·수정 화면의 링크 미리보기 포함)에는 신원이 한 번 더 확인된 사람만 받아주는 창구 직원입니다. 로비 출입(로그인)과 구경(읽기)은 막지 않고, 제출(쓰기)만 막습니다.

네 문지기는 서로의 존재를 모릅니다. A가 통과시켰다고 B가 안 잠그는 게 아니고, B가 열어준다고 A가 필요 없어지는 것도 아닙니다. **문지기 A는 로비 안내판일 뿐 보안 장치가 아니고, 실제 보안은 전부 문지기 B가 각 문 앞에서 합니다.** 이 구분을 놓치면 "A가 만료된 출입증을 그냥 통과시킨다"를 보안 구멍으로 오진하게 됩니다 — §10에서 실제로 그런 일이 있었습니다. 문지기 D는 A/B/C와 아예 다른 신분증(`useAuthStore`의 로그인 여부가 아니라 계정 캐시의 `emailVerified`)을 봅니다 — 로그인 여부와 이메일 인증 여부는 서로 독립된 두 개의 참/거짓 값입니다.

```mermaid
flowchart TD
    Login["로그인 폼 제출<br/>(useLoginMutation)"] --> Store["useAuthStore에 accessToken 저장<br/>(메모리만, persist 없음)"]
    Store --> Flag["localStorage에 has-session 플래그 true"]

    Flag --> Nav["SPA 내 페이지 이동"]
    Nav --> API1["실제 API 요청 발생<br/>(X-Access-Token 헤더 자동 첨부)"]

    Flag --> Reload["새로고침"]
    Reload --> MemGone["메모리 소실<br/>accessToken = null"]
    MemGone --> Init["useAppInitialization 마운트"]
    Init -->|"플래그 true면"| Refresh1["POST /auth/refresh"]
    Init -->|"플래그 없으면"| Skip["네트워크 요청 없이 종료"]
    Refresh1 -->|성공| Store
    Refresh1 -->|실패| ClearA["clearAuth (플래그도 제거, 자가 복구)"]
    ClearA -->|"401 거절(만료)이고 공개 화면"| StartNotice["닫을 때까지 남는 만료 안내<br/>[로그인]은 기본 로그인 창<br/>§8-C"]

    Nav --> Protected{"보호 라우트<br/>진입인가?"}
    Protected -->|예, isAuthResolved 대기| Gate["ProtectedRoute<br/>(문지기 A, 화면 분기용)"]
    Gate -->|"토큰 있음"| Children["children 렌더"]
    Gate -->|"토큰 없음, 그 화면에 둔 상태도 아님"| RedirectFeed["/post로 replace<br/>+ 로그인 모달"]
    Gate -->|"토큰 없음, 그 화면에 둔 상태<br/>(signedOutInPlace)"| Children

    Children --> API1
    API1 --> Check401{"응답이<br/>401인가?"}
    Check401 -->|"아니오"| Done["정상 처리"]
    Check401 -->|"TOKEN_EXPIRED"| Interceptor["client.ts 인터셉터<br/>(문지기 B, 실제 보안)"]
    Interceptor --> Refresh2["POST /auth/refresh<br/>(동시 요청은 1번만)"]
    Refresh2 -->|성공| Retry["원 요청 자동 재시도<br/>사용자는 아무것도 못 느낌"]
    Refresh2 -->|"401 거절"| InPlace["AuthUtil.applySessionExpired()<br/>그 화면에 둔 채 로그인 창<br/>(보기만 하던 공개 화면은 안내 토스트)<br/>§8-I"]
    Refresh2 -->|"5xx·오프라인"| KeepLogin["로그인 유지<br/>원래 에러만 던짐"]
    Check401 -->|"INVALID_TOKEN<br/>(토큰을 보냈음)"| InPlace
    Check401 -->|"NOT_LOGGED_IN<br/>(토큰 없이 보냄)"| ClearB["AuthUtil.clearAll()<br/>/auth/login으로 replace"]

    Anon["비로그인 사용자가<br/>좋아요·북마크·댓글·범위 칩 클릭"] --> GuardC["useAuthGuard<br/>(문지기 C, 사전 유도)"]
    GuardC -->|"요청 자체를 안 보냄"| Modal["로그인 모달 오픈<br/>(제자리 유지)"]

    Children --> WriteClick{"글쓰기·댓글쓰기<br/>버튼 클릭"}
    WriteClick -->|"emailVerified: true"| API1
    WriteClick -->|"emailVerified: false"| GateD["문지기 D<br/>(이메일 인증, 쓰기 인가)"]
    GateD --> BlockWrite["제출 차단 + 안내 문구<br/>(댓글은 토스트, 글은 버튼 위 안내 박스<br/>disabled 아님)"]
```

---

## 2. 전제 지식

이 문서는 다음을 이미 안다고 가정합니다: zustand 기본 사용법, React Query의 `useQuery`/`useMutation`. **JWT 지식은 가정하지 않습니다** — 이 앱의 accessToken은 BE가 발급하는 불투명(opaque) 세션 토큰이라 payload가 없습니다(BE PR #42로 JWT를 폐지하고 서버 관리 세션으로 전환, §3·§6에서 자세히 설명합니다).

가정하지 않는 것 — 필요하면 먼저 읽으세요:

- 이 레포의 3-Layer API 패턴(`*.api.ts` → `*.keys.ts` → `*.queries.ts`), Feature Hook 패턴 → [`docs/FE-ARCHITECTURE.md`](FE-ARCHITECTURE.md) §5·§6
- 히스토리 엔트리 기반 오버레이 관리(로그인 모달이 왜 `location.state`로 열림 상태를 관리하는지) → [`docs/DECISIONS.md`](DECISIONS.md)의 2026-08-07 항목
- 첫 로딩 성능 최적화로 인증 게이팅이 지금 형태가 된 배경 → [`docs/DECISIONS.md`](DECISIONS.md)의 2026-07-25 항목

---

## 3. 사용한 도구·기술

- **기능 자체**: zustand(persist 미들웨어 **의도적으로 미사용** — §6), React Query(계정 정보 캐시), 커스텀 `fetch` 기반 `ApiClient`(axios 아님, 자체 인터셉터 로직 직접 구현), 불투명(opaque) 세션 토큰(accessToken은 BE가 `SecureToken.generate()`로 만드는 32바이트 base64url 무작위 문자열 — payload 없음, JWT 아님. BE PR #42로 JWT 폐지), httpOnly 쿠키(리프레시 토큰, 쿠키명 `__Host-refreshToken`, 갱신할 때마다 다시 7일이고 로그인한 때부터 최대 30일, BE가 설정·JS 접근 불가)
- **구현·검증 과정에서 쓴 도구**: MSW(`client.test.ts`가 401 응답을 흉내내 인터셉터를 검증), Vitest `vi.waitFor`(비동기 side-effect 검증)

---

## 4. 왜 만들었나

이 문서 이전에는 인증 아키텍처를 한눈에 설명하는 글이 없었고, 관련 결정들이 [`docs/DECISIONS.md`](DECISIONS.md)에 날짜별로 흩어져 있었습니다. 그 결과 2026-09-09, 어떤 세션이 `ProtectedRoute.tsx`의 만료 토큰 처리 로직(§8-A)만 보고 "만료된 토큰을 그대로 통과시키는 버그"로 결론 내렸습니다. 실제로는 `client.ts`의 반응형 인터셉터(§8-B)가 완전히 별개로 이미 그 상황을 처리하고 있었습니다 — 코드 관찰 자체는 정확했지만, 다른 레이어에 이미 있는 방어를 확인하지 않아 결론이 틀렸습니다. 재검증 과정과 정확한 결론은 §10에 전문을 남겼습니다.

이 문서의 목적은 "인증에는 책임이 분리된 여러 레이어가 있고, 한 레이어만 보고 전체를 판단하면 안 된다"는 걸 코드를 다시 뒤지지 않아도 알 수 있게 하는 것입니다.

---

## 5. 구조 — 네 개의 게이트

|               | 게이트 A: `ProtectedRoute`                                                                                            | 게이트 B: `client.ts` 인터셉터                                                                                                                                                                                   | 게이트 C: `useAuthGuard`/`useProtectedNavigate`                      | 게이트 D: 이메일 인증(쓰기 인가)                                                                                                 |
| ------------- | --------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| 위치          | `src/app/routes/ProtectedRoute.tsx`                                                                                   | `src/shared/api/client.ts`의 `handleTokenExpired` 메서드 + `request()`의 401 분기(`response.status === 401`)                                                                                                     | `src/entities/auth/hooks/useAuthGuard.ts`, `useProtectedNavigate.ts` | `useCreatePost.ts`의 `submitPost`, `useCreateComment.ts`의 `onSubmit`(둘 다 `guard` 콜백 안) + BE `PostService`/`CommentService` |
| 판단 근거     | 클라이언트 로컬 상태(`useAuthStore.isAuthenticated`)만                                                                | BE의 실제 401 응답 코드                                                                                                                                                                                          | 클라이언트 로컬 상태만                                               | `account.emailVerified`(React Query 계정 캐시, `useAuthStore`와 별개)                                                            |
| BE와 통신     | 안 함(사전 검증 로직 자체가 없음, §8-A)                                                                               | 함(`POST /auth/refresh`, 원 요청 재시도)                                                                                                                                                                         | 안 함(애초에 요청을 안 보냄)                                         | 제출 시 함(BE가 403 `EMAIL_NOT_VERIFIED`로 최종 판정, 방어 계층 중복)                                                            |
| 발동 시점     | 보호 라우트가 **렌더**될 때                                                                                           | 실제 API 요청이 **401을 받은 뒤**                                                                                                                                                                                | 사용자가 **클릭**했을 때, 요청 전                                    | 글쓰기·댓글쓰기 **제출** 시도 시                                                                                                 |
| 책임          | 화면을 보여줄지 말지 분기, 스피너, 로그인 모달 유도                                                                   | 요청을 인증시켜 성공시키거나 세션을 끊음                                                                                                                                                                         | 실패할 게 뻔한 요청을 사전에 막고 로그인 유도                        | 미인증 사용자의 쓰기 제출을 막고 안내                                                                                            |
| 실패 시 결과  | `/post`로 replace 이동(+ 조건부 모달). 단, 로그인이 풀린 채 그 화면에 둔 상태(`signedOutInPlace`)면 화면을 유지(§8-I) | refresh 401·토큰을 실은 `INVALID_TOKEN`은 `AuthUtil.applySessionExpired()` — 화면을 떠나지 않고 로그인 창 또는 안내 토스트(§8-I). 토큰 없이 보낸 `NOT_LOGGED_IN`만 `AuthUtil.clearAll()` → `/auth/login` replace | 로그인 모달(제자리 유지, 페이지 이동 없음)                           | 안내(댓글은 토스트, 글은 버튼 위 `FormAlert` 박스), 제출 차단(버튼은 `disabled` 아님 — 아래 참고)                                |
| **보안 효과** | **없음.** 우회해도 API가 401을 낸다                                                                                   | **실질적 보안 경계**                                                                                                                                                                                             | 없음(UX 편의)                                                        | **부분적.** FE 체크는 UX용이고, 실제 방어는 BE의 403 판정                                                                        |

**왜 나뉘어 있나**: 게이트 A는 성능 결정([`docs/DECISIONS.md`](DECISIONS.md) 2026-07-25 항목)의 짝입니다 — `AuthProvider`가 라우터 렌더를 막지 않도록 바꾼 대가로, 복원이 끝나기 전 첫 페인트에서 로그인 사용자가 보호 페이지 새로고침 시 피드로 튕기는 걸 막는 화면 분기 장치로 도입됐습니다. 게이트 B는 "리프레시 토큰은 httpOnly라 JS가 존재·유효성을 전혀 모른다"는 사실에서 나옵니다 — 실제로 요청을 보내 401을 받아봐야 압니다. 게이트 C는 A·B 둘 다 못 막는 상황(비로그인 사용자가 공개 피드에 머문 채 좋아요를 누르는 것)을 막습니다: A는 페이지 단위라 이 상황에 개입 못 하고, B는 요청을 실제로 보내야 발동하는데 그러면 401 → `clearAll()` → 페이지 이탈로 사용자 문맥이 깨집니다. 게이트 D의 1차안은 "이메일 미인증이면 로그인 자체를 막는다"였지만, [GitHub 사례 조사](https://github.com/kamp-us/phoenix/issues/7485)에서 _"쓰기 권한(게시글·댓글)은 인증된 이메일에 게이팅되고, 마찰은 도착이 아니라 첫 '쓰기' 시점에 발생한다"_(번역)는 걸 확인하고 뒤집혔습니다 — 로그인·읽기까지 막으면 가입 직후 이탈이 너무 커진다는 판단입니다. 확정 경위는 `docs/plans/2026-09-28-auth-hardening.md`의 "확정된 결정들" 표를 참고하세요.

**게이트 C가 클릭 말고도 서는 자리(2026-11-23)**: 피드의 범위 칩(북마크한·좋아요한·내가 작성한·나만 볼 수 있는)은 로그아웃 상태에서 켜려고 누르면 요청 없이 로그인 창을 띄웁니다. 그런데 칩을 켠 채 로그아웃하거나 그 주소로 바로 들어오면 클릭이 없어도 같은 요청이 나갑니다. 그래서 주소에 그 필터가 남은 로그아웃 상태에서는 목록과 미리 받기를 그리지 않고 로그인 안내를 둡니다(`usePostListLoginGate.ts`의 `needsLogin`). 판단 근거는 다른 게이트 C와 같이 클라이언트 상태뿐이고 보안 효과는 없습니다. 동작과 근거는 [`SEARCH.md`](SEARCH.md) §5에 있습니다.

### 라우트 그룹 구성 (`src/app/routes/AppRoutes.tsx`의 `appRoutes`, `:292-444`)

```
RootLayout
├─ AppShellLayout (Public Content Group, 인증 게이트 없음 — has-session 플래그가 있으면 복원까지 스피너)   — /, /post, /post/:id, /whats-new, /guidelines
├─ ProtectedLayout = ProtectedRoute(게이트 A) + AppShellLayout   — /post/submit, /post/edit/:id, /bookmark, /my/comments, /my/account, /notifications
├─ GuestGuard + PublicLayout (Guest Only)   — /auth/login, /auth/sign-up
├─ PublicLayout(가드 없음, 로그인·비로그인 공용)   — /auth/forgot-password, /auth/reset-password
└─ `<main>`만 감싼 그룹(가드 없음, 로그인·비로그인 공용)   — /auth/verify-email(AuthLayout을 직접 씌움), /version, /403, /500, *(404)
```

`ProtectedLayout.tsx:4-9`가 `ProtectedRoute`로 `AppShellLayout`을 감쌉니다. **이건 React Router의 레이아웃 라우트라, 보호 그룹 안에서 페이지를 오갈 때(`/post/submit` ↔ `/bookmark`)는 언마운트되지 않습니다.** 게이트 A가 실제로 재평가되는 유일한 순간은 공개/게스트 그룹에서 보호 그룹으로 **처음 진입**할 때뿐입니다.

`GuestGuard`(`routes/AppRoutes.tsx`의 `GuestGuard` 함수, `:110-123`)는 반대 방향 가드입니다 — 로그인 상태로 `/auth/login`에 오면 이전 경로(`location.state.from.pathname`) 또는 `HOME`으로 돌려보냅니다.

`/auth/forgot-password`와 `/auth/reset-password`는 2026-12-23까지 `GuestGuard` 안에 있었습니다. 그래서 평소 계정으로 로그인해 둔 브라우저에서는 관리자 계정의 재설정 메일 링크를 눌러도 홈으로 보내졌고, 지금은 로그인과 상관없이 엽니다. 화면 맨 아래 링크(`PasswordResetExitLink.tsx`)는 로그인한 사람에게만 "로그인으로 돌아가기" 대신 "홈으로 이동"을 보여 줍니다.

재설정에 성공한 뒤 갈 곳은 `useConfirmPasswordResetMutation`(`auth.queries.ts`)이 정합니다. 화면은 메일 링크만 들고 있어 누구의 계정인지 모르므로, 서버가 재설정한 계정의 로그인만 모두 끊는 점을 이용해 `/auth/refresh`를 한 번 불러 봅니다.

| 이 브라우저의 로그인                                                    | 갈 곳                                                             |
| ----------------------------------------------------------------------- | ----------------------------------------------------------------- |
| 없음                                                                    | 로그인 화면(확인 요청 없음)                                       |
| 있고 아직 살아 있음(다른 계정을 재설정)                                 | 로그인을 유지한 채 홈                                             |
| 있었지만 끊김, refresh 401(로그인한 그 계정을 재설정했거나 이미 만료됨) | 정리(`AuthUtil.clearAll`) 뒤 로그인 화면. 만료 안내는 띄우지 않음 |
| 연결·서버 문제로 확인 못 함, 또는 그 사이 다른 탭에서 로그인이 바뀜     | 로그인을 건드리지 않고 홈                                         |

`/auth/verify-email`은 어느 가드에도 속하지 않고 `routes/AppRoutes.tsx:411-415`에서 `AuthLayout`만 직접 씌워 별도 라우트로 둡니다 — 로그인·비로그인 양쪽 모두 접근 가능해야 하기 때문입니다(로그인 상태면 인증 완료만 안내, 비로그인이면 로그인 유도).

그래서 이 화면(`VerifyEmailStatus.tsx`)은 로그인 여부를 스스로 판단합니다. 기준은 게이트 A와 같은 `useAuthStore.isAuthenticated`이고, 계정 프로필(`useAccount()`의 `account`)은 쓰지 않습니다. 프로필은 로그인한 뒤 `/auth/account`로 따로 받아 오므로, 조회 전이나 조회 실패 때 로그인 사용자가 비로그인으로 보여 "로그인하러 가기" 버튼이 뜹니다(2026-11-03 수정 전 동작). 게이트 밖이라 복원 전에도 렌더되므로, `isAuthResolved`가 될 때까지는 확인 요청이 먼저 끝나도 "확인 중" 화면을 유지하고 버튼을 정하지 않습니다.

확인 요청의 응답을 못 받으면(연결 끊김·504) 토큰이 이미 소비됐을 수 있어 "인증에 실패했어요"라고 하지 않습니다. 새 상태 `unknown`이 "인증됐는지 확인하지 못했어요" / "연결을 확인한 뒤 계정 설정에서 인증 상태를 확인해주세요."를 보여 주고, 아이콘과 버튼은 실패 화면과 같습니다(`useConfirmEmailVerification.ts`, §8-J).

---

## 6. 상태 모델

| 저장소                            | 키/필드                       | 값                                                                                                                       | 수명                                                                                                         | JS 접근  |
| --------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ | -------- |
| zustand `useAuthStore` (메모리만) | `accessToken`                 | 불투명 세션 토큰 또는 `null`(BE 발급, payload 없음 — JWT 아님)                                                           | 탭 수명(새로고침 시 소멸)                                                                                    | 가능     |
| 〃                                | `isAuthenticated`             | `!!accessToken`과 항상 동치                                                                                              | 〃                                                                                                           | 가능     |
| 〃                                | `isAuthResolved`              | 복원 시도가 끝났는지                                                                                                     | 〃                                                                                                           | 가능     |
| 〃                                | `signedOutInPlace`            | 로그인이 풀렸지만 그 화면에 둔 이유와 화면 — `{ reason: 'expired' \| 'signedOutElsewhere'; pathname }` 또는 `null`(§8-I) | 〃(그 화면을 떠나거나 로그인·로그아웃하면 `null`)                                                            | 가능     |
| 〃                                | `authSyncedCount`             | 화면에 머문 채 인증이 바뀐 횟수(다른 탭 반영·이 탭 로그인) — `AsyncBoundary`가 떠 있던 에러 화면을 푸는 신호(§8-H)       | 〃(로그아웃해도 0으로 되돌리지 않음)                                                                         | 가능     |
| localStorage                      | `linksphere:auth:has-session` | **boolean 하나뿐**                                                                                                       | 영구(자가 복구, 아래 참고)                                                                                   | 가능     |
| localStorage                      | `linksphere:auth:saved-email` | 로그인 폼 "이메일 저장" 값                                                                                               | 영구                                                                                                         | 가능     |
| localStorage                      | `linksphere:auth:last-avatar` | 아바타 URL(선반입용)                                                                                                     | 영구(로그아웃 시 제거)                                                                                       | 가능     |
| localStorage                      | `linksphere:auth:epoch`       | 인증 세대 `in:<UUID>`(로그인)·`out:<UUID>`(로그아웃·탈퇴)                                                                | 영구(명시적 로그인·로그아웃마다 새 값, §8-H)                                                                 | 가능     |
| 모듈 변수(`auth-epoch.util.ts`)   | `knownEpoch`                  | 이 페이지가 마지막으로 맞춘 세대                                                                                         | 페이지 수명(bfcache 복원 때는 멈추기 전 값 그대로)                                                           | 가능     |
| 〃                                | `tokenEpoch`                  | 이 탭이 지금 들고 있는 토큰이 속한 세대(토큰을 넣고 뺄 때 맞춤)                                                          | 〃                                                                                                           | 가능     |
| 〃                                | `inTabEpoch`                  | 이 탭에서 명시적으로 로그인·로그아웃한 횟수(저장 실패해도 증가)                                                          | 〃                                                                                                           | 가능     |
| httpOnly 쿠키(BE 설정)            | `__Host-refreshToken`         | 리프레시 토큰(불투명)                                                                                                    | 갱신할 때마다 다시 7일, 로그인한 때부터 최대 30일(BE `SessionSite.MEMBER`의 `refreshValidity`·`maxLifetime`) | **불가** |

로그인 폼 이메일 입력의 초기값은 위 `saved-email`뿐 아니라 `location.state.email`의 영향도
받습니다 — 회원가입 화면에서 이메일이 이미 가입된 것으로 확인됐을 때(또는 가입 성공 직후)
"Sign In"/"로그인하러 가기" 링크가 그 이메일을 함께 실어 보내고, `useLogin.ts`의 `useForm` 초기값(`defaultValues.email`)이 이 값을
`saved-email`보다 우선 적용합니다(방금 직접 입력하고 서버가 확인해준 값이 지난 방문의 저장값보다
명확한 의도이기 때문). `saveEmail` 체크박스의 초기 체크 여부는 이 값과 무관하게 `saved-email`
존재 여부만 그대로 반영합니다.

탈퇴를 신청해 유예 중인 이메일도 이 경로를 탑니다. BE가 유예 동안 원래 이메일을 남겨 두므로 가입 화면에는
"이미 가입된 이메일"로 확인되고, 그 문구(`TEXTS.auth.signup.emailDuplicate`)가 로그인하면 탈퇴를 취소할 수
있다고 함께 알립니다. 그 이메일이 탈퇴 중인지는 드러내지 않습니다. 로그인 링크가 이메일을 실어 보내므로 비밀번호만
넣으면 복구됩니다(복구 토스트는 §8-E). 가입 요청 중 "나가기"로 떠난 뒤 이메일 중복으로 실패했을 때의 토스트도 같은
문구와 [로그인] 버튼을 씁니다(`docs/UNSAVED-CHANGES-GUARD.md` §5 "떠난 뒤 실패 토스트"). 재가입 정책 전체는 BE
[`docs/ACCOUNT-DELETION.md` §5-3](https://github.com/BAECHAN/link-sphere_BE_NEW/blob/main/docs/ACCOUNT-DELETION.md#5-3-재가입-정책-2026-11-02)에 있습니다.

**절대 저장하지 않는 것**: 액세스 토큰(어떤 스토리지에도 없음, 메모리 전용), 리프레시 토큰(JS가 못 만짐), 계정 정보(React Query 캐시에만, `accountKeys.root`) — 게이트 D가 보는 `account.emailVerified`도 이 캐시 안에 있고 `useAuthStore`에는 없습니다.

**비밀번호 변경 시 세션 회전**: `useChangePasswordMutation`(`auth.queries.ts`)의 `onSuccess`가 BE가 새로 발급한 세션으로 `setAuth(data.accessToken)`을 호출합니다 — BE가 비밀번호 변경 시 이 기기를 포함한 세션 회전 계열(familyId)을 새로 만들고 다른 기기의 세션은 전부 폐기하기 때문입니다. 로그인·refresh와 마찬가지로 `useAuthStore`의 `accessToken`을 갱신하는 세 번째 트리거입니다.

`useAuthStore`(`src/shared/store/auth.store.ts:76-139`)는 `devtools` 미들웨어만 쓰고 **`persist`가 없습니다 — 의도적입니다.** `accessToken`은 항상 `isAuthenticated`와 함께 `setAuth`/`setAccessToken`(하위 호환)/`clearAuth`/`clearLocalAuth`/`expireSession`/`clearLocalAuthInPlace`에서만 갱신되므로 두 값은 절대 어긋나지 않습니다. 뒤의 둘은 각각 `clearAuth`·`clearLocalAuth`와 같이 정리하면서 **같은 `set()` 한 번에서** `signedOutInPlace`를 세웁니다 — 두 값이 한 번에 바뀌므로, 토큰은 없는데 표시도 아직 없는 상태를 구독자(게이트 A의 렌더 가드 등)가 보는 순간이 없습니다(§8-I). `clearLocalAuth`는 `clearAuth`와 달리 localStorage를 건드리지 않는 메모리 전용 정리로, 다른 탭에서 일어난 변화를 이 탭에 반영할 때만 씁니다(§8-H). **이 등가성이 §8-A의 동작을 결정짓는 핵심 사실입니다.**

`linksphere:auth:has-session` 플래그(`auth.store.ts:17-20`)는 "세션이 있을 가능성"에 대한 힌트일 뿐, 진짜 인증 상태가 아닙니다:

- 플래그만 남고 쿠키가 만료됐다면 → `POST /auth/refresh`가 401 → `clearAuth()`가 플래그를 제거 → **자가 복구**
- 플래그가 없는데 쿠키가 살아있다면 → 다음 로그인 시 복구. **이 비대칭은 의도된 설계**입니다(민감정보를 저장하지 않는 대가로 완벽한 동기화를 포기)

---

## 7. 운영 파라미터

| 파라미터                                   | 값                                                                                                                             | 위치                                                                     |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| 계정 정보(`accountKeys.root`) `staleTime`  | 1일(`STALE_TIME_ONE_DAY`)                                                                                                      | `src/entities/account/api/account.queries.ts`의 `useAccountQuery`        |
| 동시 401 발생 시 실제 refresh 호출 횟수    | 1회(리더-팔로워 큐잉 + refresh가 끝난 뒤 늦게 온 401은 refresh 없이 재시도, §8-B·§9)                                           | `src/shared/api/client.ts`의 `handleTokenExpired` 메서드                 |
| refresh 재시도 상한                        | **1회**(재시도한 요청이 다시 `TOKEN_EXPIRED`를 받으면 refresh를 또 호출하지 않고 실패 처리 — 2026-09-21 추가, §11 항목 1 참고) | `src/shared/api/client.ts`의 `handleTokenExpired`, `retryCount > 0` 가드 |
| 로그아웃 직후 유예 시간(`LOGOUT_GRACE_MS`) | 2초 — §8-E 참고                                                                                                                | `src/shared/utils/logout-grace.util.ts:25`                               |

> 이 표에는 더 이상 "액세스 토큰 만료 판정 여유 마진" 항목이 없습니다 — 그 값을 쓰던
> `isTokenExpired`가 2026-09-29에 삭제됐습니다. 경위는 §10 "후속 — 근본 원인 제거" 참고.

---

## 8. 코드 지도와 자주 하는 수정

### 8-A. 게이트 A가 실제로 하는 일 (그리고 안 하는 일)

게이트 A는 `isAuthResolved`(§6, 앱 부팅 시 1회 복원)를 기다리는 것 말고는 아무 사전
검증도 하지 않습니다:

```ts
// ProtectedRoute.tsx의 렌더 가드 전체
if (!isAuthResolved) {
  return <CenteredSpinner className="h-screen" />;
}

if (!isAuthenticated && !isSignedOutInPlace) {
  return <Navigate to={ROUTES_PATHS.POST.ROOT} replace ... />;
}

return <>{children}</>;
```

`isSignedOutInPlace`는 로그인이 풀렸지만 쓰던 화면에 그대로 두는 중인지입니다 — `useAuthStore`의 `signedOutInPlace`가
세운 화면(`pathname`)을 붙잡아 두고, 지금 그리는 주소와 같을 때만 참입니다.
이 값도 클라이언트 로컬 상태라 위 결론(게이트 A는 보안 장치가 아님)은 그대로입니다 — 그 화면이 다시 불러오는 요청은
게이트 B가 막습니다(§8-I).

**결론**: 이 앱에는 "만료 토큰의 사전(proactive) 재검증"이 없습니다. 만료 토큰 처리는
전부 게이트 B가 담당합니다. 2026-09-29 이전에는 accessToken이 존재할 때마다
`AuthUtil.isTokenExpired(accessToken)` + `restoreAuth()`를 추가로 거치는 `isVerifying`
게이트가 있었지만, 이 게이트는 `restoreAuth()`가 accessToken 존재만으로 즉시
early-return하는 구조상 애초에 아무 일도 하지 않았고(§10, 2026-09-09 사건에서 이미
확인됨), opaque 토큰으로 전환된 뒤로는 매번 스피너만 한 틱 깜빡이는 부작용까지
생겨 완전히 제거했습니다. 자세한 경위는 §10 "후속 — 근본 원인 제거" 참고.

게이트 B는 BE가 401을 줘야만 작동합니다. 비로그인도 열 수 있는 `GET /post`·`/post/{id}`·`/post/{id}/comment`는
2026-10-20(BE [#104](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/104)) 전까지 만료된 토큰에도 401 대신
비로그인 결과(200)를 줘 여기를 건너뛰었습니다 — §10 "후속 — 공개 조회는 401을 주지 않았다" 참고.

### 8-B. 게이트 B — 반응형 401 인터셉터

```
client.ts의 request() 메서드 — authEpoch = 이 탭 토큰의 세대(저장 세대 + 탭 안 세대, 처음 보낼 때 잡고 재시도에 그대로 넘김)
  if (response.status === 401)
    if (code === TOKEN_EXPIRED)
      return this.handleTokenExpired(...)          → 아래 handleTokenExpired로 위임
    else if (isSessionInvalidCode(code))            → NOT_LOGGED_IN / INVALID_TOKEN
      if (endpoint === /auth/refresh) throw         → refresh 자신은 clearAll 없이 throw(방어용, 아래 설명)
      if (세대가 바뀜) throw SessionChangedError     → 지금 세션과 무관한 401, clearAll 안 함
      if (signedOutInPlace) throw SessionExpiredError → 이미 그 화면에 둔 채 로그인을 기다리는 중(§8-I), 조용히 끝냄
      if (토큰을 실어 보냄 && code === INVALID_TOKEN) → 로그인 만료
        if (지금 토큰 === sentToken) AuthUtil.applySessionExpired()   // §8-I
        throw SessionExpiredError
      if (!AuthUtil.isLoggingOut()) AuthUtil.clearAll()   → 토큰 없이 보낸 NOT_LOGGED_IN 등

client.ts의 handleTokenExpired() 메서드
  if (세대가 바뀜) throw SessionChangedError        → refresh·재시도·clearAll 없음(아래 설명)
  if (지금 토큰 && 지금 토큰 !== sentToken)        → 늦게 도착한 401(이미 누가 갱신함)
    return this.request(endpoint, options, retryCount + 1)   // refresh 없이 재시도
  if (지금 토큰 없음 && sentToken === 만료로 정리한 토큰) → 만료 정리 뒤 늦게 도착한 401
    throw SessionExpiredError                      // refresh·clearAll 다시 안 함
  if (retryCount > 0)                              → 재시도한 요청도 다시 TOKEN_EXPIRED
    expireSession()                                // 아래 "만료로 끝내기", 더 재귀하지 않음
  if (!this.isRefreshing)                          → 리더 경로
    POST /auth/refresh (X-Access-Token = sentToken)  → BE가 쿠키 주인과 같은 회원인지 확인
    if (세대가 바뀜) 받은 토큰 버림 → catch로
    setAuth(accessToken)
    notifySubscribers()                            → 대기 요청들 재시도
    return this.request(endpoint, options, retryCount + 1)   // 원 요청 재시도
    catch → 세대가 바뀌었으면 리더·대기 요청 모두 SessionChangedError
            409 SESSION_MISMATCH면 이 탭만 로그아웃(1번) + 리더·대기 요청 모두 SessionChangedError
            refresh가 401로 거절된 게 아니면(5xx·429·오프라인) 로그인 유지, 대기 요청을 같은 에러로 취소하고 그 에러를 던짐
            아니면(401 거절) expireSession()
  else                                             → 팔로워 경로
    new Promise(subscribeTokenRefresh({ 재시도, 취소 }))   // 취소는 위 catch의 세대 변경·만료 때

client.ts의 expireSession(sentToken) — 만료로 끝내기
  만료로 정리한 토큰 = sentToken                   → 위 "늦게 도착한 401" 분기가 비교
  대기 요청 모두 SessionExpiredError로 취소
  if (지금 토큰 === sentToken) AuthUtil.applySessionExpired()   → 화면을 떠나지 않고 그 자리에서 다시 로그인(§8-I)
  throw SessionExpiredError                        → 리더 자신도 같은 에러로 끝남
```

**만료로 끝낸 요청은 실패(reject)로 끝납니다**(2026-10-28, 그 전에는 끝나지 않는 Promise였다 — §11 항목 3).
끝나지 않으면 화면에 남은 폼이 "저장 중"에 멈추고, 댓글 등록은 제출하며 비운 입력을 되돌리지 못합니다.
`SessionExpiredError`(`common.type.ts`)에는 아무 실패 토스트도 뜨지 않습니다 — 안내는 만료 정리가 맡습니다.

- 전역 핸들러: `error-toast.ts`의 `resolveErrorToast()`가 `meta.errorMessage`보다 먼저 조용히 끝냅니다. 이 에러는
  `ApiError`가 아니라 로그아웃 유예 창(`LogoutGraceUtil`)의 무음 처리를 타지 않으므로 이 분기가 따로 필요합니다
  (`session-expired-toast.test.ts`가 고정).
- 직접 토스트를 띄우는 곳(`meta.manualErrorHandling`): 토스트를 띄우기 전에 `ErrorUtil.isSessionExpired(error)`면
  return합니다. 롤백은 경우마다 다릅니다 — 계정 수정은 계정 캐시가 남아 있으면 되돌리고(그 화면에 둔 보호 경로 만료는
  캐시를 남깁니다 — 저장하지 못한 닉네임·이미지가 저장된 것처럼 남지 않게), 만료 정리가 캐시를 비웠으면 건너뜁니다(비운
  캐시를 이전 계정 값으로 되살리지 않게, `account.queries.ts`의 `useUpdateAccountMutation` `onError`). 폴더 고정은 롤백한 뒤에 확인합니다(화면에 남은 목록을 서버 상태로 되돌리는 일이라서).
- 폼 4곳(글 등록·수정, 댓글 등록·수정): 입력은 그대로 남기고(댓글 등록은 비웠던 입력을 되돌립니다) 그냥 끝냅니다. 폼 안
  `FormAlert`의 `TEXTS.messages.error.signedOutBeforeSave`("로그인이 풀렸어요. 로그인한 뒤 저장해 주세요.")는 이 에러가 아니라 상태를 보고
  `useSignedOutNotice`가 띄웁니다 — 로그인이 풀린 채 그 화면에 남아 있고(`signedOutInPlace`) 쓴 내용이 있는 동안 보이고,
  다시 로그인하면 사라집니다(§8-I). 토스트가 아니라 폼 안 안내라 전역 단일 소유 원칙과 겹치지 않습니다.
- 재시도: `retry-policy.ts`가 재시도하지 않습니다.
- 줄 선 mutation: 누를 때는 토큰이 있었는데 차례가 왔을 때 없으면 보내지 않고 `SessionExpiredError`로 끝냅니다
  (`mutation-auth-epoch.ts`). 만료 정리는 인증 세대를 바꾸지 않아(`auth-epoch.util.ts`) 세대 비교만으로는 모릅니다.

`sentToken`은 그 요청이 실제로 실어 보낸 `X-Access-Token` 값입니다. 첫 분기가 필요한
이유는 리더의 `finally`가 **재시도 완료를 기다리지 않고** `isRefreshing`을 내리기
때문입니다(`return this.request(...)`를 `await` 없이 반환). refresh가 끝난 뒤에 도착한
401은 대기 큐가 아니라 리더 경로로 들어오는데, 거기서 refresh를 또 부르면 BE가 세션을
회전시키면서(이전 행 폐기, BE `MemberSessionService.rotate`) 첫 refresh 토큰으로 재시도
중이던 요청이 `TOKEN_EXPIRED`를 받고, 재시도 상한에 걸려 로그아웃됩니다. 2026-10-12에
`client.test.ts` Case 1-3으로 재현(수정 전 refresh 2회 + 로그인 이동)한 뒤 이 분기를
추가했습니다.

refresh 자신이 실패하면 BE는 `NOT_LOGGED_IN`/`INVALID_TOKEN`이 아니라 401
`MISSING_REFRESH_TOKEN`(쿠키 없음)·`INVALID_REFRESH_TOKEN`(만료·위조·이미 소비됨)을 줍니다(BE
`GlobalExceptionHandler.kt`, `/auth/refresh`는 `SecurityConfig.kt`의 `permitAll` 목록). 이 코드는 위 401 분기
어디에도 걸리지 않고 일반 `ApiError`로 던져지므로, 의사코드의 `/auth/refresh` 분기는 방어용입니다. 앱 부팅 시
자동 refresh가 실패하면 `restoreAuthWithResult`의 catch가 `clearAuth()`하고, 401 거절이면 공개 화면에 만료 안내를
띄웁니다(§8-C "앱을 열 때 만료 안내"). 갱신 중
refresh가 401로 거절되면 위 리더의 catch가 `expireSession()`으로 처리합니다(5xx·오프라인은 로그인을 유지 —
`client.test.ts` Case 2-3).

#### 인증 세대가 바뀐 뒤 돌아온 401

refresh 쿠키는 브라우저에 한 장이라 모든 탭이 같이 씁니다. 요청이 서버에 가 있는 사이 다른 탭에서
로그아웃하고 다른 계정으로 로그인하면, 그 요청이 받은 `TOKEN_EXPIRED`(BE는 폐기된 세션의 토큰에도 이
코드를 줍니다)를 위 경로대로 처리할 때 쿠키는 이미 새 계정의 것입니다 — refresh가 성공하고 원 요청이
**새 계정으로** 다시 나갑니다. 2026-10-14에 이 경로를 막았습니다(§11 항목 10).

- **요청의 세대**: 토큰을 넣고 뺄 때(`setAuth`·`setAccessToken`·`clearAuth`·`clearLocalAuth`) 그 토큰이
  속한 세대를 메모리 `tokenEpoch`에 맞춥니다(`AuthEpochUtil.bindToken`). `request()`가 시작할 때 이 값을
  기억하고, 재시도는 처음 값을 그대로 넘깁니다. 시작할 때 localStorage를 읽지 않는 이유: 다른 탭이 세대를
  쓴 직후 이 탭이 새 세션을 받아들이기 전(§8-H의 refresh 대기 포함)에 시작한 요청은 옛 토큰을 싣고 나가므로
  옛 세대로 잡혀야 합니다.
- **비교**: 401을 받았을 때만 localStorage의 저장 세대와 비교합니다(위 의사코드의 "세대가 바뀜"). 다르면
  갱신·재시도·로그인 화면 이동 없이 `SessionChangedError`(`common.type.ts`)로 끝내고, 화면은 §8-H 동기화가
  맞춥니다. refresh를 기다리던 대기 요청도 함께 끝냅니다 — 영구 pending으로 두면 같은 `scope`의 다음
  요청이 막히고 낙관적 업데이트도 롤백되지 않습니다.
- **localStorage에 못 쓰는 탭**: 저장이 실패하면 같은 탭에서 로그아웃하고 다른 계정으로 로그인해도 저장 세대가
  그대로입니다. 그러면 옛 토큰으로 나간 요청의 `TOKEN_EXPIRED`가 위 "늦게 도착한 401" 분기로 새 계정 토큰으로
  재시도되고(refresh를 건너뛰어 아래 BE 확인에도 닿지 않음), 비로그인 요청의 `NOT_LOGGED_IN`은 방금 한 로그인을
  지우고, 줄 선 mutation은 새 계정으로 나갑니다. 2026-10-16 `client.test.ts` Case 9와 `mutation-auth-epoch.test.ts`로
  재현한 뒤 고쳤습니다. 이제 요청의 세대에는 **탭 안 세대**(`inTabEpoch`, 이 탭의 명시적 로그인·로그아웃 횟수, 메모리)도
  함께 담기고, 저장 세대나 탭 안 세대 중 하나라도 다르면 "세대가 바뀜"입니다(`AuthEpochUtil.hasChangedSince`). 탭 안
  세대는 `markLogin`·`markLogout`에서만 늘어나 refresh로는 바뀌지 않습니다. 다른 탭의 변화를 보는 `isStale`에는 섞지
  않습니다 — 섞으면 쓰기가 실패하는 탭이 자기 로그인을 다른 탭의 변화로 보고 스스로 로그아웃합니다.
- **같은 탭의 변화도 잡힙니다**: 같은 탭에서 로그아웃한 순간 진행 중이던 요청은 전에는 refresh 실패 →
  `clearAll()`로 `/post`에 있던 사용자를 `/auth/login`으로 다시 보냈고, 인라인 로그인 직전에 비로그인으로
  보낸 요청의 `NOT_LOGGED_IN`은 방금 한 로그인을 지웠습니다. 둘 다 세대가 바뀐 뒤 돌아온 401이라 이제
  그냥 끝납니다.
- **세대 키가 없는 사용자**(이 기능 전에 로그인해 한 번도 명시적 로그인·로그아웃을 안 함)는 `null`끼리
  같아 기존 동작 그대로입니다. 첫 명시적 로그인·로그아웃부터 보호됩니다.
- **줄 서 있던 요청**(같은 `scope`의 좋아요·북마크·폴더 고정): 아직 서버에 가지 않았으니 401로는 못 잡습니다. 앞
  요청이 끝나면 query-core가 줄에서 다음 것을 꺼내 실행하는데, 그때는 이미 다른 계정일 수 있습니다. 그래서
  누른 순간의 세대를 전역 `MutationCache` `onMutate`가 기록하고(`queryClient.ts`, 줄을 서도 `onMutate`는
  누른 순간에 돕니다), 그 mutation들의 `mutationFn`이 보내기 직전에 확인해 달라졌으면 보내지 않고
  `SessionChangedError`로 끝냅니다(`mutation-auth-epoch.ts`의 `assertMutationAuthEpochUnchanged`, scope
  mutation 7곳 — 빠뜨리면 ESLint `custom-query-rules/scope-mutation-auth-epoch`가 막습니다. 응답을 못 받아 다시 보내는 mutation도 같은 이유로 부릅니다, [`FE-ARCHITECTURE.md`](./FE-ARCHITECTURE.md) §28). 기록의 키는 query-core가 한 mutation의 `onMutate`와 `mutationFn`에 함께 넘기는 context
  객체입니다(5.108.4 `mutation.ts`의 `execute`). 실패로 끝나므로 `onError`(롤백)가 돌고, 결과를 기다리던 화면
  (북마크 폴더 대화상자의 행 잠금 등)도 풀립니다.
- **감수한 것**: 다른 탭에서 같은 계정으로 다시 로그인한 순간 진행 중이던 요청도 실패로 끝납니다. 토큰이
  불투명해 같은 계정인지 가릴 수 없습니다.

```mermaid
flowchart TD
  MQ["scope 줄에서 차례가 온 mutation"] --> MC{"누른 순간 세대 이후 바뀜?<br/>(mutationFn 첫 줄)"}
  MC -->|"예"| SC
  MC -->|"아니오"| Q
  T["토큰을 넣고 뺄 때<br/>tokenEpoch = 그 순간 저장된 세대"] --> Q["request() 시작: 이 요청의 세대<br/>= tokenEpoch + 탭 안 세대"]
  Q --> E{"401"}
  E -->|"TOKEN_EXPIRED"| C1{"저장 세대나 탭 안 세대가<br/>요청 세대와 다름?"}
  E -->|"NOT_LOGGED_IN·INVALID_TOKEN"| C5{"저장 세대나 탭 안 세대가<br/>요청 세대와 다름?"}
  C1 -->|"예"| SC["SessionChangedError<br/>refresh·재시도·clearAll 없음"]
  C1 -->|"아니오"| OLD["기존 갱신 경로"]
  C5 -->|"예"| SC
  C5 -->|"아니오"| CA["그 화면에 둔 상태면 SessionExpiredError<br/>토큰을 실은 INVALID_TOKEN이면 applySessionExpired<br/>그 밖은 clearAll(유예 중이면 생략)"]
  OLD --> L{"refresh 응답 뒤(성공·실패)<br/>세대가 바뀜?"}
  L -->|"예"| ALL["리더·대기 요청 모두 SessionChangedError"]
  L -->|"아니오"| M{"409 SESSION_MISMATCH?<br/>(쿠키 주인이 다른 회원)"}
  M -->|"예"| MM["이 탭만 로그아웃·안내 1번<br/>보호 화면, 또는 공개 화면에서 쓰는 중이면 /post<br/>리더·대기 요청 모두 SessionChangedError<br/>clearAll 없음"]
  M -->|"아니오"| OK["기존: setAuth → 재시도<br/>401 거절이면 expireSession(그 화면에 둠, §8-I)<br/>5xx·오프라인이면 로그인 유지"]
```

`SessionChangedError`는 쿼리 재시도 대상이 아니고(`retry-policy.ts` — 새 인증으로 다시 부르는 건 §8-H
동기화의 몫입니다. 첫 로딩 중이던 조회는 취소해 다시 요청하고 이미 떠 있는 에러 화면은 풀어 다시 그립니다, §8-H
"인증이 바뀌는 사이 첫 로딩 중이던 조회"), 토스트는 사용자가 누른 동작(mutation)에만 _"로그인 상태가 바뀌어서 처리되지 않았어요. 다시
시도해 주세요."_ 를 띄웁니다. 조회와 로그아웃 반영 중(`LogoutGraceUtil` 유예)에는 조용합니다 — 그래서 이
문구는 사실상 "다른 탭에서 다시 로그인해 이 탭이 새 세션을 받아들인" 경우에만 보입니다.
`manualErrorHandling` mutation(댓글·글 작성 등)은 각자의 실패 문구를 그대로 띄웁니다.

#### 쿠키 주인이 다른 회원이라 갱신이 거절될 때 (SESSION_MISMATCH)

위 세대 확인이 **다른 탭의** 로그인을 알아채는 것은 이 브라우저의 모든 탭이 세대를 쓸 때뿐입니다. 업데이트 전
번들로 열려 있던 탭이나 localStorage 쓰기가 실패하는 다른 탭에서 다른 계정으로 로그인하면 저장 세대가 그대로라,
위 경로대로 갱신하면 원 요청이 새 계정으로 다시 나갑니다. 그래서 BE도 확인합니다(2026-10-15, BE
`MemberSessionService.rotate`). 같은 탭의 로그인·로그아웃은 저장에 실패해도 탭 안 세대가 알아챕니다(위 "localStorage에
못 쓰는 탭"). FE가 먼저 배포되고 BE가 뒤따르므로, 그 사이에는 BE가 헤더를 읽지 않아 아래 409가 오지 않을 뿐 동작은
이전과 같습니다.

- **FE가 보내는 것**: 리더의 refresh에 원 요청이 보낸 토큰(`sentToken`)을 `X-Access-Token`으로 싣습니다. 지금
  스토어 토큰이 아니라 `sentToken`인 이유: 아래처럼 이 탭을 로그아웃한 뒤 같은 토큰으로 나갔던 요청의 401이 늦게
  오면 스토어에 토큰이 없어, 스토어에서 헤더를 만들면 헤더 없이 갱신되고 BE가 확인을 건너뛰어 그 요청이 새
  계정으로 재실행됩니다(`client.test.ts` Case 8-4가 고정). 다른 요청의 refresh(부트스트랩 등)는 지금처럼 스토어
  토큰을 싣고, 토큰이 없으면 헤더도 없습니다.
- **BE가 하는 것**: 그 토큰의 회원(만료·폐기된 토큰도 행이 남아 있어 조회됩니다)이 refresh 쿠키의 회원과 다르면 새
  토큰을 발급하지 않고 409 `SESSION_MISMATCH`로 답합니다. 비교는 회전·재사용 판정을 마친 뒤 발급 직전에 해서,
  재사용 탐지를 피해 가는 길이 되지 않습니다. 같은 회원의 다른 계열(같은 계정 재로그인·비밀번호 변경)은 통과합니다.
  거절할 때는 앞서 한 refresh 소비도 함께 되돌려 쿠키가 그대로 유효합니다 — 아래 "새로고침하면 쿠키 주인 계정으로
  복원"이 여기에 기댑니다. 되돌리지 않으면 다음 refresh가 이미 쓴 쿠키의 재사용으로 걸려 쿠키 주인 계정까지
  로그아웃됩니다(BE `MemberSessionServiceIntegrationTest`가 실제 Postgres로 고정, BE #98).
- **FE가 받으면**: 이 탭만 로그아웃하고(`AuthUtil.applySessionMismatch` — 보호 경로면 `/post`, 공유 세션 플래그는
  남겨 새로고침하면 쿠키 주인 계정으로 복원) _"다른 탭에서 다른 계정으로 로그인해서 이 탭은 로그아웃했어요.
  새로고침하면 그 계정으로 이어서 쓸 수 있어요."_ 를 1번 띄운 뒤, 리더·대기 요청을 모두 `SessionChangedError`로
  끝냅니다. `clearAll`은 하지 않습니다 — 공유 세션 플래그를 지우면 쿠키 주인 계정의 탭이 새로고침 때 복원되지
  않습니다. 늦게 도착한 같은 토큰의 401은 이미 로그아웃한 뒤라 다시 로그아웃·안내하지 않습니다. 공개 경로에서
  쓰는 중이었으면 이탈 확인 등록을 모두 비우고(`clearAllUnsavedChanges`) 확인창 없이 `/post`로 갑니다 — 쓰던 글은
  이전 계정의 것이라 그 화면에 두면 다른 계정으로 로그인한 화면에 남습니다(쓰는 중인지는 정리 전에 읽습니다. 보호
  경로는 `applySignOutFromElsewhere`가 이미 `/post`로 보냈습니다, §8-I). 이 로그아웃과 글 버리기는
  `AuthUtil.signOutForOtherAccount`가 맡고, 다른 탭의 로그인을 받아들이려다 같은 409로 거절될 때(§8-H
  `useAuthEpochSync`)도 같은 메서드를 씁니다.
- **그 자리에서 새 계정으로 바꾸지 않는 이유**: 세대가 그대로라 위 세대 확인이 아무것도 막지 못합니다. 옛 토큰으로
  나간 요청의 늦은 401이 위 의사코드의 "늦게 도착한 401" 분기(지금 토큰 ≠ `sentToken`)로 refresh 없이 새 계정
  토큰으로 재시도됩니다.
- **이 확인은 보안 장치가 아닙니다**: 헤더를 보내야 작동하므로, 헤더를 빼면 그냥 건너뜁니다. 정상 클라이언트가
  다른 계정으로 실행하지 않게 막는 정합성 장치입니다. `/auth/refresh`를 `isAuthEndpoint`(헤더를 떼는 목록)에 넣으면
  이 확인이 조용히 꺼집니다(`client.test.ts` "요청 헤더" 그룹이 고정).
- **업데이트 전 번들 탭**: 이 처리가 없는 옛 번들은 409를 일반 갱신 실패로 보고 `clearAll`(로그인 화면 + 공유 세션
  플래그 삭제)로 갑니다. 새 계정으로 실행되는 것보다는 낫고, 새로고침하면 끝나는 일시적인 일입니다.
- **토스트 위치**: 안내는 `AuthUtil.applySessionMismatch`가 띄웁니다. `client.ts`의 refresh catch에서 동기로 불려
  "transport 레이어(`client.ts`)는 UI 토스트를 띄우지 않는다"(`.claude/CLAUDE.md` 에러 핸들링 전략)는 규칙에
  걸리지만, 그 규칙에 이 경우를 예외로 적어 두었습니다(2026-10-15). 그 규칙은 transport·전역 핸들러·개별 훅이 같은
  에러에 각자 토스트를 띄워 두 번 뜨던 버그(2026-06-28 `fc012c7e`)를 막으려고 생겼습니다. 이 안내는 그 목적과
  겹치지 않습니다 — info 토스트이고(중복 방지 id), 같은 순간의 `SessionChangedError` 에러 토스트는 로그아웃 유예로
  꺼집니다. 전역 에러 핸들러로는 옮길 수 없습니다. 이 함수가 throw보다 먼저 캐시를 정리하므로(보호 경로면
  `removeQueries`, 그 밖은 `cancelQueries`) 조회에서 시작된 경우 query-core가 취소로 처리하고 전역 `onError`를 부르지
  않습니다(5.108.4 `query.ts`의 `fetch` catch). mutation은 핸들러까지 오지만 `manualErrorHandling`(좋아요·북마크)이나
  로그아웃 유예로 조용히 끝납니다. 로그인 만료 안내(`applySessionExpired`의 info 토스트, id `session-expired`)도 같은
  이유로 같은 예외에 들어갑니다(§8-I).
- **유예 창은 경로와 상관없이 엽니다**: `applySessionMismatch`는 `clearAll`과 같은 2초 유예 창(`markClearedAt`, §8-E)을
  보호 경로 여부와 상관없이 엽니다. 보호 경로가 아니면 정리가 `clearQueries`를 타는데, 그 유예는 재조회가 끝나면
  풀립니다. 화면에 활성 쿼리가 없으면 재조회가 몇 틱 만에 끝나, refresh를 기다리던 mutation의 `SessionChangedError`가
  유예가 풀린 뒤 전역 핸들러에 닿아 안내와 함께 _"로그인 상태가 바뀌어서 처리되지 않았어요."_ 에러 토스트가
  떴습니다(문구 뒤 "다시 시도해 주세요." 생략). 2026-10-16 `session-mismatch-toast.test.ts`로 재현한 뒤(§9) 고쳤습니다.

`TOKEN_EXPIRED`는 "재시도하면 회복 가능"(리프레시), `NOT_LOGGED_IN`/`INVALID_TOKEN`은 "이 토큰으로는 회복 불가능"이라는 서로 다른 처방을 받습니다 — 토큰을 실어 보낸 `INVALID_TOKEN`은 로그인 만료라 그 화면에 둔 채 다시 로그인하게 하고(§8-I), 토큰 없이 보낸 `NOT_LOGGED_IN`은 지금처럼 `clearAll()`로 정리합니다(BE는 토큰이 아예 없을 때만 `NOT_LOGGED_IN`을 주므로, 로그인한 적 없는 사용자에게 "만료" 안내가 뜨지 않게 나눴습니다 — `docs/plans/2026-10-28-session-expiry-draft-preservation.md` 결정 13). 이 구분은 `error-code.ts:3-5`에서 코드 자체가 나뉘어 있는 것과 일치합니다.

`src/shared/lib/react-query/config/error-toast.ts`의 `resolveErrorToast()`(mutation·query 전역 에러 핸들러가 공유하는 판정 함수, `queryClient.ts`가 호출)는 `NOT_LOGGED_IN`·`INVALID_TOKEN`·`ACCESS_DENIED`·`EDGE_BLOCKED`·429(코드가 아니라 상태로 판별, `rateLimited` 안내)·404(query 정책만 — `ErrorToastPolicy.skipNotFound`)는 다루지만 **`TOKEN_EXPIRED`는 다루지 않습니다.** 실수가 아니라 설계입니다 — `client.ts`가 그 코드를 절대 밖으로 흘리지 않기(재시도하거나, 갱신에 실패하면 `SessionExpiredError`, 세대가 바뀌었으면 `SessionChangedError`로 바꿔 던짐) 때문에 다룰 필요가 없습니다.

#### 토큰 갱신이 겹칠 때 — 팔찌와 쿠폰 비유

위 의사코드만으로는 "왜 그 분기가 필요한가"가 잘 안 보여서, 2026-10-12 #333(같은 탭)·BE #71(여러 탭)을
작업하며 설명한 비유를 남깁니다. 동작의 정본은 위 의사코드와 코드이고, 이 절은 그걸 따라가기 위한 길잡이입니다.

**등장하는 것**

- **입장 팔찌** = access 토큰. 1시간짜리이고 탭마다 하나씩 찹니다. 놀이기구(API)를 탈 때마다 보여줍니다.
- **재발급 쿠폰** = refresh 토큰. 브라우저 전체에 **한 장**뿐이고 모든 탭이 같은 서랍(쿠키)을 씁니다.
- **팔찌와 쿠폰은 한 세트**입니다(BE에서 한 행). 쿠폰을 바꾸면 그 세트의 팔찌도 무효가 됩니다.
- 줄 설 때는 팔찌를 맡기지 않고 **그 순간 팔찌의 사진**을 냅니다. **사진**(그 요청이 보낸 토큰)은 나중에
  바뀌지 않고, **손목**(탭이 지금 들고 있는 최신 토큰)은 매표소에 다녀오면 바뀝니다.

**매표소(BE) 규칙**

1. 쿠폰을 내면 새 팔찌와 새 쿠폰을 주고, 낸 쿠폰은 **찢습니다**(회전).
2. 이미 찢은 쿠폰이 또 오면 "도둑이다"라고 보고 **그 가족의 팔찌를 전부 무효**로 합니다(재사용 탐지). 단,
   찢은 지 **10초 안**이고 가족이 아직 살아 있으면 같은 가족이 동시에 온 것으로 보고 팔찌를 하나 더 줍니다(BE #71).

**문제 1 — 같은 탭에서 늦게 도착한 만료 통보 (#333)**

탭 하나가 놀이기구 A·B에 동시에 줄을 섰고, B 직원은 느립니다(서버 응답이 늦게 오는 경우).

```mermaid
sequenceDiagram
    participant T as 탭(손목)
    participant A as 놀이기구 A
    participant B as 놀이기구 B(느림)
    participant M as 매표소(BE)
    Note over T: 손목 빨강(이미 만료), 서랍에 쿠폰1
    T->>A: 빨강 사진 제출
    T->>B: 빨강 사진 제출
    A-->>T: 빨강 만료
    Note over T: 매표소 가는 중 팻말을 걸고 출발
    T->>M: 쿠폰1
    M-->>T: 파랑 팔찌와 쿠폰2(쿠폰1은 찢음)
    Note over T: 손목이 파랑으로 바뀜, 팻말을 뗌
    T->>A: 파랑 사진으로 다시 줄 섬
    B-->>T: 빨강 만료(이제야 도착)
    alt 고치기 전
        Note over T: 팻말이 없으니 내가 가야지
        T->>M: 쿠폰2
        M-->>T: 초록 팔찌와 쿠폰3(쿠폰2와 한 세트인 파랑은 무효)
        A-->>T: 파랑 무효
        Note over T: 새 팔찌로 다시 탔는데도 안 됨, 로그아웃
    else 고친 뒤
        Note over T: 사진은 빨강, 손목은 파랑, 다르니 이미 바꿔 온 것
        T->>B: 파랑 사진으로 다시 줄 섬(매표소 안 감)
        A-->>T: 탑승
        B-->>T: 탑승
    end
```

- 원래 있던 "한 명만 매표소에 가고 나머지는 줄 서서 기다리기"(팻말)는 **팻말이 걸려 있는 동안** 온 통보만
  기다리게 합니다. B의 통보는 팻말을 뗀 **뒤**에 와서 그 규칙을 비껴갔습니다.
- 고친 뒤에는 매표소에 가기 전에 "통보받은 사진이 지금 손목과 같은가"를 봅니다. 다르면 누군가 이미 바꿔 온
  것이라 매표소에 다시 가지 않고, 그래서 멀쩡한 파랑 팔찌가 죽을 일이 없습니다. 같으면(둘 다 빨강) 아직 아무도
  안 다녀온 것이라 원래대로 갑니다.

**문제 2 — 여러 탭이 같은 쿠폰을 동시에 냄 (BE #71)**

새 탭은 열리자마자 매표소에 갑니다(§8-C 부트스트랩). 링크 여러 개를 연달아 새 탭으로 열면 두 탭이 같은 쿠폰을
들고 동시에 도착합니다. 탭끼리는 연락할 방법이 없어 FE에서 줄을 세울 수 없으므로 매표소 규칙을 바꿨습니다.

```mermaid
sequenceDiagram
    participant TA as 탭 A(새로 연 탭)
    participant TB as 탭 B(새로 연 탭)
    participant M as 매표소(BE)
    Note over TA,TB: 서랍의 쿠폰은 한 장(쿠폰1), 두 탭 다 그걸 들고 감
    TA->>M: 쿠폰1
    TB->>M: 쿠폰1
    M-->>TA: 팔찌A와 쿠폰A(쿠폰1은 찢음)
    Note over M: 탭 B가 낸 쿠폰1은 방금 찢겼음
    alt 고치기 전
        Note over M: 도둑으로 판단, 가족 팔찌 전부 무효
        M-->>TB: 거절(401)
        Note over TA,TB: 팔찌A도 무효라 두 탭 모두 로그아웃
    else 고친 뒤
        Note over M: 찢은 지 10초 안이고 가족이 살아 있음
        M-->>TB: 팔찌B와 쿠폰B
        Note over TA,TB: 두 탭 모두 로그인 유지
    end
```

- 10초가 지나서 찢은 쿠폰이 오면 여전히 도둑으로 보고 가족 전체를 무효로 합니다 — 보안 장치는 그대로입니다.
- 이제 한 가족이 팔찌를 여러 개 가질 수 있어서, **퇴장(로그아웃)할 때 그 가족의 팔찌를 전부 회수**합니다.
- 운영에서 확인한 결과(배포 전 `[200, 401]` → 배포 후 `[200, 200]`)와 남은 좁은 틈은 §11 항목 8에 있습니다.

**비유와 실제 대응**

| 비유                        | 실제                                               | 위치                                                       |
| --------------------------- | -------------------------------------------------- | ---------------------------------------------------------- |
| 입장 팔찌                   | access 토큰(1시간)                                 | `useAuthStore`의 `accessToken`, 요청 헤더 `X-Access-Token` |
| 재발급 쿠폰                 | refresh 토큰(쓰는 동안 최대 30일)                  | httpOnly 쿠키 `__Host-refreshToken`(§6)                    |
| 팔찌와 쿠폰이 한 세트       | BE `member_sessions` 한 행에 access·refresh가 함께 | BE `TableMemberSession.kt`                                 |
| 가족                        | 회전 계열(`family_id`, 로그인 한 번)               | BE `TableMemberSession.kt`                                 |
| 매표소에 가기, 쿠폰 찢기    | `POST /auth/refresh`, 회전(이전 행 폐기)           | BE `MemberSessionService.rotate`                           |
| "매표소 가는 중" 팻말       | `isRefreshing`                                     | `src/shared/api/client.ts:132`                             |
| 줄 서서 기다리기            | `refreshSubscribers` 대기열                        | `src/shared/api/client.ts:133`                             |
| 팔찌 사진                   | `sentToken`(그 요청이 보낸 토큰)                   | `src/shared/api/client.ts:428`(넘기는 곳)                  |
| 사진과 손목 비교            | `currentToken !== sentToken`                       | `src/shared/api/client.ts:256`                             |
| 찢은 지 10초 안이면 하나 더 | 회전 유예 `REUSE_LEEWAY`                           | BE `MemberSessionService.isReuseWithinLeeway`              |
| 퇴장 시 가족 팔찌 전부 회수 | 로그아웃 계열 폐기                                 | BE `MemberSessionService.revokeByRefreshToken`             |

### 8-C. 부트스트랩 (새로고침·최초 로드)

```ts
// useAppInitialization.ts:32-77 요지
if (hasInitialized.current) return; // :40 1회만 실행
prefetchLastAvatar(); // :47 아바타 선반입 (병렬)
if (!accessToken && hasStoredSession()) {
  // :53 플래그 있을 때만
  const result = await restoreAuthWithResult(); // :54 'restored' | 'expired' | 'failed'
  if (result === 'restored') handleAuthRestoreSuccess(); // :56
  if (result === 'expired') AuthUtil.notifySessionExpiredOnStart(); // :61 아래 "앱을 열 때 만료 안내"
}
// ... finally
setAuthResolved(true); // :68 성공/실패/미시도 무관 항상
```

비로그인 방문자(플래그 없음)는 네트워크 요청 0회로 즉시 끝납니다. `setAuthResolved(true)`가 `finally`에 있는 게 핵심입니다 — 이게 없으면 게이트 A가 영원히 스피너에 머뭅니다. 공개 그룹의 `AppShellLayout`도 has-session 플래그가 있으면 `isAuthResolved`가 될 때까지 스피너를 띄우므로(복원 전에 공개 목록 요청이 비로그인으로 먼저 나가 본인 비공개 글이 빠지는 레이스 방지) 같은 영향을 받습니다. 이메일 인증 확인 화면(`VerifyEmailStatus.tsx`)도 `isAuthResolved` 전에는 "확인 중"에 머뭅니다(§5 "라우트 그룹 구성").

부트스트랩 refresh에는 `X-Access-Token`이 없습니다(토큰은 메모리에만 있어 새로고침하면 비어 있음). 그래서 BE의
"쿠키 주인과 같은 회원인가" 확인(§8-B "쿠키 주인이 다른 회원이라 갱신이 거절될 때")을 거치지 않고 쿠키 주인
계정으로 복원됩니다 — 새로 연 탭과 같은 동작이고, 의도한 것입니다.

**앱을 열 때 만료 안내**(2026-10-29): 지난번에 로그인했는데(플래그 있음) 그 사이 세션이 끝나 refresh가 401로
거절되면(`MISSING_REFRESH_TOKEN`·`INVALID_REFRESH_TOKEN`), 이 탭을 로그아웃하는 것은 다른 실패와 같지만 왜 풀렸는지
알 수 없으므로 안내를 띄웁니다. 만료인지는 `useAuth.ts`의 `restoreAuthWithResult`가 `ErrorUtil.isRefreshRejected`로
가릅니다 — 갱신 중 refresh 실패(§8-B)와 같은 기준이라, 5xx·오프라인(`'failed'`)에는 안내를 띄우지 않습니다. 탭 여러 개가
동시에 열리며 refresh를 함께 불러도 BE가 회전 유예(10초, `MemberSessionService.REUSE_LEEWAY`)로 받아 주므로 잘못된
만료 안내가 뜨지 않습니다.

| 연 화면                              | 동작                                                                                                                                                                      |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 공개 화면(피드·글 상세 등)           | 보기만 하던 중 만료(§8-I)와 같은 닫을 때까지 남는 토스트(id `session-expired`, 다시 로그인하면 닫힘). [로그인]은 **기본 로그인 창**(내비게이션 바 [로그인]과 같음)을 연다 |
| 보호 화면(`/post/submit`·`/my/*` 등) | 안내 없음 — 지금처럼 `ProtectedRoute`가 `/post`로 보내며 기본 로그인 창을 연다(§8-A). 토스트까지 띄우면 창과 겹친다                                                       |
| 로그인·가입 화면(`/auth/*`)          | 안내 없음 — 로그인 폼이 바로 앞에 있다                                                                                                                                    |

[로그인]이 만료 문구 창(설명 "다시 로그인하면 하던 작업을 이어서 할 수 있어요.")이 아니라 기본 창을 여는 이유는, 막 연
앱에는 이어서 할 작업이 없기 때문입니다. 위 표의 두 결정(공개 화면에서만, 기본 창)은 2026-10-29 사용자가 정했습니다.
구현은 `AuthUtil.notifySessionExpiredOnStart`(`auth.util.ts:201-214`)이고, 토스트는 `applySessionExpired`와 같은
`showSessionExpiredToast`(`:261-277`)로 띄웁니다. 로그인 창이 열린 동안에는 숨깁니다(§8-I "로그인 창이 열린 동안").

`useAuth.ts`의 `restoreAuthWithResult`는 refresh 성공 시 FCM 토큰도 함께 재등록합니다
(`void reregisterFcmTokenIfGranted();`) — 이 기기의 로그인 세션이 부팅 시점에 복원되면, 새
세션의 회전 계열(familyId)로 FCM 토큰을 다시 등록해야 다음 발송부터 끊기지 않기
때문입니다. 사용자가 아무것도 누르지 않은 때라 알림 권한은 묻지 않고, 이미 허용한 기기만
재등록합니다(#418, `shared/lib/firebase/fcm.ts` 참고, 상세는 `docs/FCM-PUSH-NOTIFICATION.md`).

### 8-D. 게이트 C — 로그인 유도

`loginDialog.store`는 로그인 성공 시 실행할 콜백을 **두 채널로 나눠 갖습니다.** 계약이
서로 반대라 섞으면 안 됩니다.

| 채널            | 계약                                                              | 생산자                                          | `LoginDialog`의 처리                                                         |
| --------------- | ----------------------------------------------------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------- |
| `onSuccess`     | 콜백이 **스스로 navigate**해 이 모달의 히스토리 엔트리를 벗어난다 | `ProtectedRoute.tsx`, `useProtectedNavigate.ts` | 실행 후 `close()`를 부르지 않는다 (navigate가 이미 엔트리를 벗어났다고 가정) |
| `pendingAction` | navigate하지 **않는** 재개 액션                                   | `useAuthGuard` (opt-in일 때만)                  | 먼저 `close()`로 직접 닫고, 그 닫힘이 반영된 뒤에 실행                       |

```ts
// useAuthGuard.ts:46-72 요지 (액션형: 좋아요·북마크·댓글·글/댓글 저장 등)
if (isAuthenticated) {
  action();
  return;
}
if (signedOutInPlaceReason) {
  // 로그인이 풀린 채 쓰던 화면에 남아 있다(§8-I) - 그 이유의 창으로 연다
  AuthUtil.openSignInDialogInPlace(signedOutInPlaceReason);
  setPendingAction(options?.resumeAfterLogin ? action : undefined);
  return;
}
openLoginDialog({
  // 열기가 받아들여졌을 때만 넣는다 — 쓰는 창이 열려 있어 무시되면 건드리지 않는다
  onAccept: () => {
    setLoginOnSuccess(undefined); // navigate형 채널은 쓰지 않는다
    setPendingAction(options?.resumeAfterLogin ? action : undefined); // opt-in한 액션만 재개
  },
  // 창의 코드가 오기 전에 다른 화면으로 가 버려졌으면 비운다
  onDrop: () => setPendingAction(undefined),
});

// useProtectedNavigate.ts 요지 (이동형: 링크 클릭)
if (isAuthenticated) {
  navigate(to, options);
  return;
}
openLoginDialog({
  // replace — push하면 orphan 히스토리
  onAccept: () => setLoginOnSuccess(() => navigate(to, { replace: true })),
  onDrop: () => setLoginOnSuccess(undefined),
});
// 모바일 메뉴에서 눌렀으면 메뉴 엔트리를 로그인 창이 저절로 대체한다(BACK-NAVIGATION.md 5장 "창이 겹칠 때")
```

`replace`를 쓰는 이유는 로그인 모달이 열려 있던 히스토리 엔트리 위에 새 엔트리를 push하면, 그 엔트리가 orphan으로 남아 뒤로가기 시 모달이 재등장하기 때문입니다([`docs/DECISIONS.md`](DECISIONS.md) 2026-08-07 항목).

`pendingAction`을 실행 "직후"가 아니라 "닫힌 뒤"로 미루는 이유는
`src/widgets/layout/login-dialog/hooks/useLoginDialog.ts`의 `runPendingActionAfterDialogCloses`
effect(`:108-129`, #228로 `features/auth/login`에서 이 경로로 이동)가 담당합니다 —
`close()`(`navigate(-1)`)가 반영되기
전에 실행하면 로그인 모달이 아직 떠 있는 채로 다음 모달이 위에 겹칩니다. `resumeAfterLogin`은
서버에 쓰는 액션에는 켜지 않습니다 — 좋아요처럼 **토글**인 액션은 재개 시 로그인 후
갱신된 상태를 기준으로 다시 토글돼 의도와 반대로 취소될 수 있고, 댓글 작성은 클릭 시점
클로저의 `account`가 재개 시점엔 비어 있어 조용히 무반응이 됩니다. 자세한 근거는
[`docs/DECISIONS.md`](DECISIONS.md) 2026-09-11 항목 참고.

**사용처**: `useAuthGuard`는 `LikePostButton.tsx`(좋아요, 재개 안 함), `useBookmarkPostButton.ts`(북마크, `resumeAfterLogin: true`), `usePostListFilter.ts`(피드의 범위 칩을 켤 때, `resumeAfterLogin: true` — 재개는 토글이 아니라 "켜기"라 로그인 뒤 상태와 상관없이 그 칩이 켜진다), `usePostListLoginGate.ts`(주소에 범위 필터가 남은 로그아웃 상태의 로그인 안내 버튼, 재개할 일이 없다 — 둘 다 [`SEARCH.md`](SEARCH.md) §5), `LikeCommentButton.tsx`(댓글 좋아요, 재개 안 함), `useCreateComment.ts`(댓글·답글 제출, 재개 안 함), `useCreatePost.ts`·`useUpdatePost.ts`·`useUpdateComment.ts`(글 등록·수정, 댓글 수정 제출, 재개 안 함 — 로그인이 풀린 채 그 화면에 남았을 때만 막힌다, §8-I), `useOpenPostMemoDialog.ts`(메모 창 열기, 재개 안 함)에서 씁니다. 로그인이 풀린 채 쓰던 화면에 남아 있으면(`auth.store`의 `signedOutInPlace`) 기본 문구 대신 그 이유의 창("로그인이 만료됐어요"·"다른 탭에서 로그아웃했어요")을 같은 주소 위에 엽니다(`AuthUtil.openSignInDialogInPlace`) — 창을 닫은 뒤 어느 폼에서 제출하든, 좋아요를 누르든 같은 창이 다시 뜹니다(2026-10-28). `useProtectedNavigate`는 사이드바·하단 탭바의 "등록"·"북마크" 항목(`nav-items.ts:34`, `:41`의 `requiresAuth: true`)과 피드 화면의 등록 버튼(`pages/post/PostFeedPage.tsx`), "새로운 기능" 화면의 링크 중 로그인이 필요한 곳(`useWhatsNewPage.ts`)에서 씁니다.

**바깥 클릭 닫기**: 로그인 모달은 이메일·비밀번호를 **직접 입력했을 때만** 바깥(오버레이) 클릭으로 닫히지 않습니다 — 닫히면 입력이 사라지기 때문입니다. 저장된 이메일로 미리 채워진 값은 입력으로 보지 않습니다(react-hook-form `dirtyFields` 기준). `useLogin`의 `onInputDirtyChange` 옵션 → `LoginForm` → `useLoginDialog`의 `hasUserInput` → `DialogContent`의 `dismissOnOutsideClick` 순으로 전달됩니다. 첫 단계(`useLogin`의 보고)는 `useLayoutEffect`라 입력이 화면에 보이기 전에 모달까지 반영됩니다 — `useEffect`일 때는 입력 직후의 바깥 클릭이 옛 값으로 모달을 닫았습니다(2026-10-13, [`docs/UNSAVED-CHANGES-GUARD.md`](UNSAVED-CHANGES-GUARD.md) §10). ESC·X·뒤로가기는 입력이 있어도 그대로 닫힙니다. 정책 전체와 근거는 [`docs/DECISIONS.md`](DECISIONS.md) 2026-09-30 "바깥 클릭 닫기 정책" 항목 참고.

### 8-E. 로그인·로그아웃 시 React Query 캐시 처리

**로그아웃은 화면이 곧 다른 곳으로 이동하는지에 따라 캐시 처리 방식이 갈립니다**
(`auth.queries.ts`의 `finishLogout` 안 `isProtectedPath` 분기):

| 경로                                                                                                    | 호출                                                            | 캐시 처리                                         | 배경 재요청 | 왜                                                                                                                                                                                                                                         |
| ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 제자리 로그아웃(비보호 경로)                                                                            | `clearAuth()` + `clearQueries()`                                | `resetQueries()`                                  | 있음        | 화면이 남으므로 `isLiked`/`isBookmarked`를 비로그인 상태로 갱신해야 함                                                                                                                                                                     |
| 이동 수반(보호 경로 로그아웃 · 탈퇴 · 비밀번호 재설정으로 끊긴 로그인 · 토큰 없이 보낸 `NOT_LOGGED_IN`) | `clearAll()`                                                    | `clearQueriesWithoutRefetch()`(`removeQueries()`) | 없음        | 화면이 곧 교체돼 재요청이 100% 낭비                                                                                                                                                                                                        |
| 그 화면에 둠 — 보호 경로(로그인 만료 · 쓰는 중 다른 탭 로그아웃, §8-I)                                  | `expireSession()`·`clearLocalAuthInPlace()` + `markClearedAt()` | 그대로 둠                                         | 없음        | 화면을 남겨 다시 로그인하면 이어서 쓰게 함. 데이터가 있는 Suspense 쿼리는 재조회가 실패해도 다시 throw하지 않아 화면이 유지됨(아래). 로그인 없이 그 화면을 떠나면 `AuthUtil.leaveSignedOutInPlace`가 `clearQueriesWithoutRefetch()`로 지움 |
| 그 화면에 둠 — 공개 경로(같은 두 경우)                                                                  | `expireSession()`·`clearLocalAuthInPlace()` + `clearQueries()`  | `resetQueries()`                                  | 있음        | 제자리 로그아웃과 같은 이유 — 화면이 남으므로 비로그인 상태로 다시 불러옴                                                                                                                                                                  |

**제자리 로그아웃**(`auth.util.ts`의 `clearQueries()`)은 `queryClient.clear()`가 아니라
`resetQueries()`를 씁니다 — `clear()`는 마운트된 옵저버에 아무것도 알리지 않아 이전
사용자 데이터가 화면에 남기 때문입니다(`clearQueries()` 위 주석). 그 대가로,
`resetQueries()`는 화면에 아직 남아있는 활성 쿼리를 **토큰이 지워진 직후 배경에서
재요청**합니다. 이 재요청은 당연히 401(`NOT_LOGGED_IN`)을 받고, 그 쿼리의 캐시는
`status: 'error'`로 확정됩니다.

이게 왜 문제가 되는가는 조회 훅의 종류에 달려 있습니다. 일반 `useQuery`는
`throwOnError: false`가 전역 기본값(`queryClient.ts`)이라 재마운트 시 캐시가
error여도 정상적으로 재요청됩니다. 반면 **Suspense 훅**(`useSuspenseQuery`/
`useSuspenseInfiniteQuery`)은 캐시가 이미 `error`면 TanStack Query가
`retryOnMount`를 강제로 `false`로 만들고(react-query 5.108.4
`build/modern/errorBoundaryUtils.js`의 `ensurePreventErrorBoundaryRetry` — suspense이고
`QueryErrorResetBoundary`가 리셋되지 않았을 때), query-core `queryObserver`의
`shouldLoadOnMount`가 그 값을 보고 **재마운트해도 네트워크 요청 자체를 내지 않아** 캐시된
옛 에러를 그대로 다시 throw합니다. `gcTime`(기본 5분)이 지나 캐시가 수거될 때까지 이 상태가
풀리지 않습니다. (이 함정은 제자리 로그아웃 경로에서만 생깁니다 — 이동 수반
로그아웃은 애초에 배경 재요청 자체가 없어 캐시가 error로 오염되지 않습니다.)

**그 화면에 두는 보호 경로**가 캐시를 그대로 두는 근거는 설치본 react-query 5.108.4의 Suspense 판정입니다 —
`useSuspenseQuery`·`useSuspenseInfiniteQuery`는 `throwOnError`를 `defaultThrowOnError`로 고정하고
(`build/modern/useSuspenseQuery.js`), 이 함수는 `query.state.data === void 0`일 때만 참입니다
(`build/modern/suspense.js`). 에러를 throw할지 정하는 `getHasError`(`build/modern/errorBoundaryUtils.js`)도
`suspense && result.data === void 0`이거나 그 `throwOnError`가 참일 때만 throw합니다. 그래서 로그인이 풀린 뒤 창
포커스 등으로 재조회가 401로 실패해도, 이미 데이터를 들고 있는 화면은 그 데이터로 계속 그려집니다(그 401은
`signedOutInPlace` 동안 조용히 끝납니다, §8-I). 위 "제자리 로그아웃"의 함정은 `resetQueries()`가 데이터를 먼저
비우기 때문에 생기는 것이라 이 경로에는 해당하지 않습니다.

**이동 수반 로그아웃**(`clearAll()`)은 `clearQueriesWithoutRefetch()`를 씁니다 —
`resetQueries()`에는 `invalidateQueries`의 `refetchType: 'none'`에 해당하는
"재요청은 하지 말고 리셋만" 옵션이 없어서, 대신 `queryClient.removeQueries()`로
캐시를 통째로 파괴합니다. `removeQueries()`도 `clear()`와 마찬가지로 옵저버에
아무것도 알리지 않지만, 이 경로는 뒤따르는 `navigate()`가 그 화면을 통째로
언마운트시키므로 무해합니다.

`isLoggingOut()`은 두 경로 모두의 "로그아웃 직후 구간"을 하나로
묶어 판단합니다 — 제자리 로그아웃은 `resetQueries()` Promise가 도는 동안,
이동 수반 로그아웃은 `clearedAt` 이후 유예 시간(`LOGOUT_GRACE_MS`, 2초) 동안.
SESSION_MISMATCH로 이 탭만 로그아웃할 때(§8-B)와 로그인 만료(`applySessionExpired`, §8-I)는 경로와 상관없이,
쓰는 중 다른 탭 로그아웃을 그 화면에 반영할 때(`reflectSignOutFromElsewhere`)는 보호 경로에서 `clearedAt` 창도 엽니다.
`AuthUtil.isLoggingOut()`(`auth.util.ts`)은 얇은 위임일 뿐, `loggingOut`/`clearedAt`
상태 자체와 `LOGOUT_GRACE_MS`는 의존성이 없는 `logout-grace.util.ts`에 있습니다 —
`error-toast.ts`의 `resolveErrorToast()`(§8-B, mutation·query 전역 에러 핸들러가 공유하는
판정 함수)가 `AuthUtil`을 거치지 않고 이 파일을 직접 참조해, `queryClient.ts` ↔
`auth.util.ts` 순환 참조를 만들지 않기 위해서입니다.
이동 수반 로그아웃은 배경 재요청 자체가 없는데도 유예 창이 필요한 이유는,
로그아웃 시점에 **이미 떠 있던 요청**(어떤 queryFn도 `AbortSignal`을 `apiClient`에
넘기지 않아 `cancelQueries()`로도 실제로 끊기지 않습니다)의 401이 뒤늦게 돌아올
수 있기 때문입니다 — 이 401을 `isLoggingOut()`이 놓치면 `client.ts`의 `request()`
401 분기의 `!AuthUtil.isLoggingOut()` 가드가 풀려 `clearAll()`이 기본값(`/auth/login`)으로 한 번 더
호출되고, 보호 경로 로그아웃이 `/post`에 도착한 직후 로그인 페이지로 튕깁니다. 두
경로 모두 `isLoggingOut()`이 true인 동안은 그 401의 토스트·강제 리다이렉트만 막을 뿐
(`client.ts`의 같은 가드), 제자리 로그아웃 경로의 **캐시가 error 상태로 오염되는
것 자체는 막지 못합니다.**

**로그인**(`auth.queries.ts`의 `useLoginMutation` `onSuccess`)이
제자리 로그아웃이 남긴 이 error 캐시를 정리합니다:

```ts
setAuth(data.accessToken); // 1. 새 토큰 저장
AuthEpochUtil.markLogin(); //    다른 탭·bfcache 페이지가 알아챌 인증 세대 쓰기(§8-H)
AuthUtil.dismissSessionExpiredToast(); //    닫을 때까지 남는 만료 안내를 닫음(§8-I)
void queryClient.cancelQueries(); //    진행 중인 조회 취소 — 첫 로딩 중이던 화면이 로그인한 상태로 다시 요청(아래)
void queryClient.resetQueries({
  // 2. 로그아웃이 남긴 에러 캐시만 초기화 — auth.keys.ts: status === 'error' && data === undefined
  predicate: isErroredCacheWithoutData,
});
void queryClient.invalidateQueries(); // 3. 전체 invalidate (활성 쿼리 재조회)
markAuthSynced(); //    로그인 전부터 떠 있던 에러·안내 화면을 풂(아래)
void requestAndRegisterFcmToken(); // 4. FCM 토큰 등록 (브라우저 알림 권한 요청 + 서버 등록)
```

`data === undefined` 조건이 핵심입니다 — 데이터를 들고 있으면서 배경 재요청만
실패한 쿼리(화면은 멀쩡하고 재마운트 시 정상적으로 재요청됨)까지 지우면, 모달을
통한 제자리 로그인에서 이미 떠 있던 화면(예: 게시글 목록)이 로그인 순간
스켈레톤으로 깜빡입니다. **순서도 중요합니다** — `resetQueries()`는 내부적으로
리셋 후 같은 predicate로 재조회를 시도하는데, 리셋 직후엔 상태가 바뀌어 그
predicate가 더 이상 매칭되지 않아 아무것도 다시 부르지 않습니다. 뒤따르는
`invalidateQueries()`(필터 없음, 활성 쿼리 전체 재조회)가 화면에 떠 있던 쿼리의
실제 재요청을 맡습니다.

**맨 앞의 `cancelQueries()`**(2026-11-11)는 로그인하는 순간 **첫 로딩 중이던 조회**를 위한 것입니다. `invalidateQueries()`는
진행 중인 조회에 데이터가 있을 때만 취소하고 다시 요청하고, 데이터가 없으면 나가 있는 요청을 그대로 기다립니다
(query-core 5.108.4 `build/modern/query.js`의 `fetch`). 그래서 비로그인으로 글 상세를 여는 중에 로그인하면, 비로그인으로
보낸 요청의 응답(좋아요 안 함 등)이 로그인한 화면에 그대로 남았습니다. 취소하면 그 조회가 대기 상태로 돌아가 화면이
로그인한 상태로 다시 요청합니다. 다른 탭의 로그인을 받아들일 때도 같은 처리입니다(§8-H "인증이 바뀌는 사이 첫 로딩
중이던 조회").

**`invalidateQueries()` 뒤의 `markAuthSynced()`**(2026-11-11)는 로그인하기 **전에 이미 실패해 떠 있던** 화면을 위한
것입니다. 2의 리셋은 에러 캐시만 비우고, 화면의 에러 경계는 `resetKeys`가 바뀌어야 풀립니다(§8-H "에러 화면을 푸는
신호"). 그래서 비로그인으로 내 비공개 글 주소를 열어 "삭제됐거나 볼 수 없는 포스트예요"가 뜬 채 내비게이션 바에서
로그인하면, 안내가 그대로 남고 다시 요청하지도 않았습니다(모킹 브라우저로 재현 — 상세 요청이 비로그인 1회에서 멈춤).
이 안내도 에러 경계의 폴백입니다(`PostDetailPage.tsx`의 `PostDetailErrorFallback`). 횟수를 올리면 그 경계가 풀려
로그인한 상태로 다시 요청합니다. **2 뒤에** 올립니다 — 먼저 올리면 에러 캐시가 남은 채 다시 그려져 같은 에러를 또
던집니다. 에러가 없던 화면은 그대로입니다(에러 경계는 에러 상태일 때만 `resetKeys`를 봅니다).

**새 Suspense 조회를 추가할 때** 이 함정을 기억해야 합니다 — 로그인 시점의 이
리셋이 전제이므로, 새 Suspense 쿼리도 자동으로 이 보호를 받습니다. 별도 조치는
필요 없지만, "왜 로그인 직후에만 이 리셋이 필요한가"를 알아야 향후 유사한
캐시 오염 지점(예: 계정 전환)을 놓치지 않습니다.

**탈퇴 유예 중 복구 안내**(2026-09-29 추가): 회원탈퇴는 즉시 처리되지 않고 14일
유예를 거친다(link-sphere_BE_NEW `AccountDeletionService`). 유예 중인 계정이
로그인에 성공하면 BE가 탈퇴 신청을 자동 취소하고 응답에 `deletionCancelled: true`를
실어 보낸다 - `useLoginMutation.onSuccess`가 위 캐시 처리 뒤 이 값을 보고 복구
안내 토스트(`TEXTS.messages.success.accountDeletionCancelled`)를 띄운다. 캐시
리셋·invalidate와는 무관한 별개 동작이라 위 순서에 영향을 주지 않는다.

#### 모든 기기에서 로그아웃 (2026-12-31)

계정 설정의 "로그인된 기기"에서 [모든 기기에서 로그아웃]을 누르면 이 계정의 로그인을 이 기기까지 모두 끊습니다. 쓰는 동안
로그인이 최대 30일까지 이어지게 되면서, 잃어버린 기기나 공용 PC에 남은 로그인을 바로 끊을 길로 넣었습니다(왜 30일인지는
[`DECISIONS.md`](./DECISIONS.md) 2026-12-31).

- **비밀번호를 묻지 않고 확인창만 띄웁니다**(사용자 결정). 남이 눌러도 로그아웃될 뿐이고, 급할 때 바로 끊는 것이 목적입니다.
- **서버가 끊은 것을 확인한 뒤에 이 탭을 정리합니다**(`useLogoutAllMutation`). 기존 로그아웃(`useLogoutMutation`)은 응답을
  기다리지 않는데, 그대로 따라 하면 실패했을 때도 다른 기기가 끊긴 것처럼 보입니다.
- 정리하는 일은 두 로그아웃이 같은 함수(`finishLogout`)를 씁니다. 같은 브라우저의 다른 탭도 함께 로그아웃됩니다(§8-H).
- 다른 기기는 다음 요청에서 로그인 만료로 끝나고, 쓰던 화면에 남습니다(§8-I).
- 관리자 사이트의 로그인과 모든 기기의 푸시 알림도 끊깁니다(BE `POST /auth/logout-all`).
- 실패하면 로그인한 채 안내만 띄웁니다. 응답을 못 받았을 때는 §8-J입니다.

### 8-F. 게이트 D — 쓰기 인가(이메일 인증)

```ts
// useCreatePost.ts의 submitPost 요지 (onSubmit이 useAuthGuard의 guard(() => {...}) 안에서 부른다)
async function submitPost(formData: CreatePost) {
  // BE도 같은 검사를 403 EMAIL_NOT_VERIFIED로 거절하지만(방어 계층 중복), 클릭 가능한
  // 채로 두고 안내만 보여준다(disabled 대신). 다른 실패 안내와 같은 자리(버튼 위 FormAlert)에 남긴다.
  if (account?.emailVerified === false) {
    setSubmitError({ kind: 'form', message: TEXTS.messages.error.emailVerificationRequired });
    return;
  }

  setSubmitError(null);

  try {
    await createPost({ ...formData, url: UrlUtil.normalizeUrl(formData.url) });
  } catch (error) {
    ... // 원인별로 입력칸 아래 또는 버튼 위 안내
    return;
  }
  ...
}
```

`useCreateComment.ts`의 `onSubmit`도 같은 패턴(안내는 `toast.error`)이고, 두 훅 모두 이 체크가 `useAuthGuard`의 `guard(() =>
{...})` 콜백 **안쪽**에 있습니다 — 즉 게이트 C(비로그인이면 로그인 모달)를
먼저 통과해야 게이트 D(로그인은 했지만 미인증이면 안내)에 도달합니다. 게시글 작성은
`/post/submit` 자체가 게이트 A로 보호되는 라우트라, 게이트 C에 막히는 것은 로그인이 풀린 채 그 화면에 남았을 때뿐입니다(§8-I).

두 훅 모두 버튼을 `disabled`로 막지 않고 **클릭 가능한 채로 두고 안내만 보여줍니다**(댓글은
토스트, 게시글은 버튼 위 `FormAlert` 박스 — 다른 등록 실패 안내와 같은 자리, #309)
— 이 레포의 "폼 검증 실패를 `disabled`만으로 처리하지 않는다" 규칙(`.claude/CLAUDE.md`)과
같은 이유입니다. BE도 동일 판정을 `PostService`/`CommentService`에서 403
`EMAIL_NOT_VERIFIED`(`error-code.ts`)로 다시 하므로, FE 체크를 우회해도(예: 계정
페이지를 열어둔 채 다른 탭에서 이메일 인증 전 상태로 남은 경우) BE가 최종적으로 막습니다.
BE는 글 작성·수정 폼의 링크 미리보기(`PostService.previewLink`)에도 같은 403을 내므로,
`useCreatePost`·`useUpdatePost`는 미인증이면 미리보기를 아예 요청하지 않습니다
(`useLinkPreview`의 `enabled` 인자에 `account?.emailVerified === true`를 넘김).

미인증 사용자에게는 배너(`EmailVerificationBanner.tsx`, 계정 페이지)와 네비바 배지
(`Navbar.tsx`의 계정 메뉴 버튼 — `aria-label` 분기와 빨간 점, 둘 다 `account?.emailVerified === false` 조건)로 상시 안내가 뜹니다. 재발송은
`useResendEmailVerification.ts`(`useRequestEmailVerificationMutation` 호출)가 처리합니다. 재발송이 실패해도 배너와
버튼은 누르기 전과 같아서, 에러 토스트를 닫을 때까지 남깁니다. 비밀번호 재설정 메일 요청(`useRequestPasswordResetMutation`)도
[다시 보내기]가 실패하면 "메일함을 확인해주세요" 화면이 그대로라 같은 이유로 닫을 때까지 남깁니다. 첫 제출과
[다시 보내기]가 같은 mutation의 `onError`라 첫 제출 실패 토스트도 함께 남습니다(2026-11-02,
[#488](https://github.com/BAECHAN/link-sphere_FE_NEW/issues/488)).

두 메일 요청과 가입은 BE가 횟수를 제한합니다(429 `RATE_LIMIT_EXCEEDED` + `Retry-After`). 메일은 같은 이메일로 1시간에 3번, 가입은 같은 네트워크에서 1시간에 5번입니다. 걸리면 "요청이 많아 잠시 막혔어요. 오후 4시 이후에 다시 시도해주세요."처럼 다시 할 수 있는 시각을 알립니다(`ErrorUtil.resolveRateLimitMessage`, 2026-12-20). 서버가 바빠 남은 시간을 모르는 429는 "요청이 많아요. 잠시 후 다시 시도해주세요."입니다.

두 메일 요청에는 `Idempotency-Key`를 싣는다(`auth.queries.ts`의 `mutationFn`, `docs/FE-ARCHITECTURE.md` §27). 응답을 못 받으면 약 1초 뒤
같은 키로 자동으로 1번 더 보내고(§8-J), 그 뒤 다시 눌러도 같은 키라 받은 링크가 유효한 동안 메일이 두 통 가지 않는다. 성공하면 키를 버려
[다시 보내기]는 새 메일이다. 요청이 실패하면 `useRequestPasswordReset`이 오류를 받아, 처리되지 않은 rejection이 새지 않는다(2026-12-19).
명시적 로그아웃·탈퇴 때 남은 키를 지우고(`IdempotencyKeyUtil.clear`), 로그인 만료 때는 입력을 남겨 재시도하므로 지우지 않는다. 또 응답이 없으면 보냈는지 알 수 없어 "메일을 보냈는지 확인하지 못했어요. 메일함을 먼저 확인해주세요."로 안내한다.

토스트가 사라진 뒤 폼이 실패와 맞지 않는 상태로 남던 두 곳은 화면을 바꿉니다(2026-11-03,
[#491](https://github.com/BAECHAN/link-sphere_FE_NEW/issues/491) 4·5번).

- **재설정 링크가 거절되면**(`INVALID_ACTION_TOKEN`, 만료·이미 사용) 폼을 그대로 두지 않고 링크가 없을 때와 같은
  "유효하지 않은 링크예요" 카드와 [새 링크 요청하기]로 바꿉니다(`useConfirmPasswordReset`의 `isTokenRejected`). 거절된
  토큰 값을 기억해 주소의 토큰이 바뀌면(새 메일 링크) 다시 폼을 보입니다. 같은 뜻의 토스트(4초)는 그대로 뜹니다 — 카드와
  뜻이 겹쳐도 빼지 않습니다. 화면 읽기 프로그램에 알리는 건 토스트뿐이기 때문입니다. sonner 토스트 영역은
  `aria-live="polite"`이고(sonner 2.0.8 `dist/index.mjs`의 `Toaster`), 폼이 카드로 바뀌는 자리
  (`ConfirmPasswordResetForm.tsx`)에는 live 영역이 없습니다(2026-11-03, #491 후속 검토에서 그대로 두기로 결정). 전에는
  다시 눌러도 같은 거절만 받는 폼이 남았고, 처리되지 않은 rejection도 샜습니다.
- **가입 때 확인을 통과한 값이 제출 때 중복(409)이면** — 확인과 제출 사이에 다른 사람이 같은 값으로 가입한 경우 — 그
  칸을 실시간 확인에서 중복이 나온 것과 같게 표시합니다(`useAvailabilityCheck`의 `markDuplicate`). 칸 오류가 뜨고 가입
  버튼이 막히며, 이메일이면 로그인 링크가 그 이메일을 실어 보냅니다. 전에는 토스트만 뜨고 초록 "사용 가능" 문구와 켜진
  버튼이 남아, 다시 눌러도 같은 409만 받았습니다.

두 동작은 `useConfirmPasswordReset.test.tsx`·`useSignUp.test.tsx`와 e2e `auth-form-failure.spec.ts`가 봅니다 — 수정 전에는
모두 실패했습니다(직접 실행).

#### 가입할 때 운영 원칙에 동의 (2026-12-31)

"회원가입" 버튼 바로 위의 "운영 원칙을 읽었고 동의해요. (필수)"를 체크해야 가입됩니다(`GuidelinesAgreementField.tsx`). 체크하지 않고 누르면
요청을 보내지 않고, 초점을 체크 칸으로 옮기며 "운영 원칙에 동의해야 가입할 수 있어요."를 보입니다. 버튼을 잠그지 않는 것은 이유를 알 수
없게 되기 때문입니다.

- **동의했는지는 서버로 보내지 않습니다.** 가입한 시각과 운영 원칙의 시행일로 알 수 있습니다. 이미 가입한 회원에게 다시 묻지 않고 "새로운
  기능" 글로 알렸습니다(사용자 결정).
- **"운영 원칙"은 새 탭으로 엽니다.** 같은 탭에서 열면 적던 내용이 사라집니다.
- **검사는 `z.boolean()`에 `refine`을 답니다**(`auth.schema.ts`). `z.literal(true)`로 쓰면 체크하기 전에는 비밀번호 확인이 다르다는 오류가
  보이지 않습니다(zod 4.6.7은 타입이 틀린 칸이 있으면 폼 전체 검사를 건너뜁니다).
- 가입에 실패해 [다시 가입하기]로 돌아오면 비밀번호와 함께 다시 체크해야 합니다.

#### 계정 설정 권한 — 데모 계정 (2026-11-02)

README에 비밀번호를 공개한 데모 계정(`demo@linksphere.click`)은 BE 역할이 `DEMO`라 계정 설정 4개 API(닉네임·사진 수정,
비밀번호 변경, 탈퇴, 전체 로그아웃)가 403 `ACCESS_DENIED`입니다. 판정은 BE만 합니다 — 역할 → 권한 표와 `@PreAuthorize`는
BE [`docs/BE-ARCHITECTURE.md` §5 "역할·권한"](https://github.com/BAECHAN/link-sphere_BE_NEW/blob/main/docs/BE-ARCHITECTURE.md)이
정본이고, FE는 응답 `role`(`account.dto.ts`의 `'DEMO'`)로 버튼을 숨기지 않습니다. 글·댓글·북마크는 일반 회원과 같습니다.

FE가 하는 일은 거절 안내뿐입니다. 네 mutation이 `manualErrorHandling`이라 전역 핸들러(`error-toast.ts`)의 같은 문구가 뜨지
않으므로, 각자 `ACCESS_DENIED`면 `TEXTS.messages.error.accessDenied`("접근 권한이 없어요.")를 띄웁니다 —
`useChangePasswordMutation`·`useLogoutAllMutation`(`auth.queries.ts`), `useUpdateAccountMutation`의
`resolveAccountUpdateErrorMessage`와 `useDeleteAccountMutation`(`account.queries.ts`).

### 8-G. 비밀번호 입력 피드백 (가입·재설정·변경)

게이트와는 별개로, 비밀번호를 **새로 만드는** 세 폼 — 회원가입(`SignUpForm.tsx`), 비밀번호
재설정(`ConfirmPasswordResetForm.tsx`), 비밀번호 변경(`ChangePasswordForm.tsx`) — 은 입력하는
동안 두 가지를 보여줍니다(2026-09-30 도입, 계획
[`docs/plans/2026-09-30-password-live-feedback.md`](plans/2026-09-30-password-live-feedback.md)).

- 비밀번호 칸 아래 **조건 체크리스트** 4항목(8자 이상·영문·숫자·특수문자). 입력 중엔 충족된
  항목만 회색 ○ → 초록 ✓로 바뀌고, 칸을 한 번 벗어났거나 제출한 뒤에야 못 채운 항목이
  빨강 ✗가 됩니다. 한글·이모지(비ASCII)와 65자 이상은 "미완성"이 아니라 "위반"이라 입력
  즉시 문구로 알립니다.
- 확인 칸 아래 **한 줄**. 일치하면 즉시 초록 "비밀번호가 일치해요."(닉네임·이메일 "사용
  가능"과 같은 톤), 불일치는 늦게 — 확인 칸 글자 수가 비밀번호만큼 되거나 칸을 벗어나야
  빨강이 됩니다. 한글·이모지는 비밀번호 칸처럼 치는 즉시 알립니다(2026-12-21).

조합 규칙·8~64자·출력 가능 ASCII만이라는 정책은 이때 바뀌지 않았습니다 — `auth.schema.ts`의 `passwordValidationSchema`와 BE
`member/MemberDTO.kt`(가입 `SignupRequest`)·`auth/AuthDTO.kt`(변경·재설정 요청) 그대로입니다. 2026-12-17에 쉬운 비밀번호를 막는
규칙이 더해졌습니다(§8-L). 조합 규칙 정규식·메시지 본체는 2026-11-02(BE #152)부터 BE `member/PasswordPattern.kt`에 있고, 두 DTO는
그 상수를 참조합니다.

**구조**: 폼은 그대로 `mode: 'onSubmit'` + zodResolver입니다. RHF 에러는 제출 차단·첫 에러
포커스·빨간 테두리만 맡고, 화면 문구는 `usePasswordFieldsFeedback`이 입력값에서 직접 계산해
그립니다. 같은 에러가 두 번 뜨지 않도록 `FormInputPassword`의 `hideErrorMessage`로 FormField의
에러 문구는 숨깁니다.

| 역할            | 위치                                                                                                                                                                                              |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 판정(순수 함수) | `src/entities/auth/utils/auth.util.ts`의 `PasswordUtil` — `checkRequirements`(`:60`), `findViolation`(`:70`), `isWeak`(`:87`), `resolveRequirementStates`(`:113`), `resolveConfirmStatus`(`:141`) |
| 상태·연결(훅)   | `src/entities/auth/hooks/usePasswordFieldsFeedback.ts` — 확인 칸 포커스·latch(렌더 중 `setIsConfirmLatched` 조정), 비밀번호 칸의 `deps`(`passwordInputProps`)                                     |
| 표시            | `src/entities/auth/ui/PasswordRequirementList.tsx`, `src/entities/auth/ui/PasswordConfirmMessage.tsx`, `src/entities/auth/ui/PasswordFieldNotice.tsx`(Caps Lock)                                  |
| shared 확장     | `packages/ui/src/elements/form/FormInputPassword.tsx`의 `register` `deps` 옵션, `packages/ui/src/elements/form/FormField.tsx:40`(`hideErrorMessage`)                                              |
| 길이·문자 상수  | `src/entities/auth/config/auth.contract.ts`(BE와 같은 값, `auth.contract.test.ts`가 스펙과 대조)                                                                                                  |

**확인 칸 판정**(`PasswordUtil.resolveConfirmStatus`, `auth.util.test.ts`의 표와 1:1):

```mermaid
flowchart TD
  S["확인 칸 값 · 포커스 변경<br/>또는 비밀번호 칸 변경"] --> E{"확인 칸이 비었나"}
  E -->|예| R{"제출했나"}
  R -->|예| REQ["빨강: 비밀번호를 입력해주세요."]
  R -->|아니오| N1["표시 없음 · latch 해제"]
  E -->|아니오| H{"한글·이모지가 있나"}
  H -->|예| NA["빨강: 비밀번호에는 한글이나 이모지를 사용할 수 없어요.<br/>영문 자판인지 확인해주세요."]
  H -->|아니오| P{"제출 전인데<br/>비밀번호 칸이 비었나"}
  P -->|예| N0["표시 없음"]
  P -->|아니오| J{"판정 가능?<br/>제출함 · latch · 포커스 없음<br/>· 길이 ≥ 비밀번호 길이"}
  J -->|아니오| N2["표시 없음"]
  J -->|예| M{"일치?"}
  M -->|예| OK["초록: 비밀번호가 일치해요."]
  M -->|아니오| NG["빨강: 비밀번호가 일치하지 않아요.<br/>latch 설정"]
```

판정을 RHF `touched`가 아니라 **지금 포커스가 있는가**로 하는 이유: touched는 한 번 켜지면
계속 켜져 있어, 빈 확인 칸을 Tab으로 지나간 뒤 첫 글자를 치자마자 불일치가 떠 버립니다.

**제출 후 위 칸만 고쳤을 때**: RHF는 제출 후 재검증 결과를 **바뀐 필드 이름에만** 반영합니다
(react-hook-form 7.92.0 `dist/index.esm.mjs`의 onChange → `_runSchema([name])` 경로, 소스 확인).
그래서 도입 전엔 비밀번호만 고쳐 두 값이 같아져도 확인 칸의 "일치하지 않아요"가 그 칸을 다시
건드릴 때까지 남았습니다 — Baymard가 L.L. Bean 실패 사례로 든 모양과 같습니다(아래 근거).
비밀번호 칸에 `deps: [확인 칸]`을 걸어 확인 칸도 함께 재검증합니다. 도입 전 동작 재현과 수정
확인은 `FormInputPassword.test.tsx`의 deps 유무 두 케이스입니다.

**규칙 단일 출처**: 체크리스트 판정(`PasswordUtil`)과 zod 스키마는 따로 쓰였습니다. 쓸 수 있는 문자(ASCII)만
2026-12-21부터 상수 하나(`auth.contract.ts`의 `PASSWORD_ASCII_PATTERN`)를 함께 쓰고, 그 상수가 BE 스펙과 같은지는
`auth.contract.test.ts`가 봅니다. 조합 규칙은 스키마가 확정된 정책 코드라 그대로 두고, `auth.util.test.ts`가 `PasswordUtil.isValid(v)`와
`passwordValidationSchema.safeParse(v).success`를 441개 입력(길이 9종 × 문자 조합 7종 × 끼워 넣는
문자 7종)으로 전수 비교합니다. 체크리스트의 "특수문자"는 스키마의 `[^a-zA-Z0-9]`와 달리 한글·
이모지를 치지 않습니다 — 치면 한글을 칠 때 ✓와 ASCII 위반 문구가 동시에 뜹니다. ASCII만
허용하는 조건 아래서는 두 판정이 같은 집합이라 전체 통과 여부는 같습니다. 변이 확인(직접 측정,
2026-09-30 — 판정 코드를 한 군데씩 바꿔 `auth.util.test.ts`를 실행): 특수문자에서 공백 제외 →
5건 실패, 최대 길이를 63으로 → 6건 실패, 한글을 특수문자로 인정 → 2건 실패(전체 통과 여부가 같아
차등 비교는 통과하고 조건별 표가 잡음).

**왜 이렇게 보여주나(UX 근거)**: 일반 입력칸은 "칸을 벗어난 뒤 검증"이 정석이지만, 새 비밀번호는
예외로 보는 쪽이 다수입니다. 아래 인용은 2026-09-30 조사 때 원문을 열어 확인한 것입니다
(Konjević 글만 Wayback 사본).

- Luke Wroblewski의 회원가입 폼 실험([A List Apart, 2009](https://alistapart.com/article/inline-validation-in-web-forms/))은
  비밀번호에 입력 중 검증(짧은 지연)을 썼고, 이 방식이 _"안전한 비밀번호의 형식처럼 경계가
  엄격한 질문에 가장 잘 맞았다"_ (번역, 생략)고 적습니다.
- NN/g의 Rachel Krause는 [폼 에러 가이드라인](https://www.nngroup.com/articles/errors-forms-design-guidelines/)에서
  _"새 비밀번호처럼 복잡한 입력에서는 입력하는 동안 나타나는 즉시 인라인 검증이 사용자가
  추측하거나 여러 번 확인하는 일을 막아준다"_ (번역, 생략)고 씁니다.
- 다만 틀리기 전에 빨강을 띄우지 않습니다. NN/g의 Kate Kaplan은
  _"입력 중에 에러 메시지를 보여주면 부당한 꾸지람처럼 느껴진다"_ (번역)고 씁니다
  ([Hostile Patterns in Error Messages](https://www.nngroup.com/articles/hostile-error-messages/)).
  그래서 Mihael Konjević의 "reward early, punish late"
  ([Medium, 2016](https://medium.com/wdstack/inline-validation-in-forms-designing-the-experience-123fb34088ce))를
  따릅니다 — 맞는 쪽으로 가는 건 즉시 칭찬하고, 틀린 건 입력이 끝난 뒤 알리고, 이미 틀린 상태를
  고치는 중이면 입력하는 대로 해제합니다.
- 체크리스트: NN/g의 Katie Sherwin은 [비밀번호 생성 가이드](https://www.nngroup.com/articles/password-creation/)에서
  요구사항을 _"필드가 선택된 동안 내내 볼 수 있게"_ (번역) 하라고 하고, 통과 개수를 보여주는
  방식은 _"강도 미터와 같은 게 아니다"_ (번역)라고 구분합니다.
- 확인 칸: Baymard의 [인라인 검증 사용성 테스트](https://baymard.com/blog/inline-form-validation)(2024)는
  첫 칸을 고쳐도 불일치 에러가 남은 L.L. Bean을 실패 사례로, 두 번째 칸을 떠나기 전에 일치
  여부를 알려준 Best Buy를 긍정 사례로 듭니다.
- 유보 의견: GOV.UK [Passwords 패턴](https://design-system.service.gov.uk/patterns/passwords/)은
  _"인라인 검증이 안전한 비밀번호 만들기에 좋은 방법인지는 더 연구가 필요하다"_ (번역)며 판단을
  미룹니다.

실서비스 관찰(2026-09-30, 가입 페이지에 입력만 하고 제출하지 않음): Apple(체크리스트, 빨강은
칸을 벗어날 때), Dropbox(체크리스트, 첫 글자부터 빨강), Stripe(강도 라벨), Google(제출 시 한 줄).
확인 칸 일치 **성공 문구를 띄우는 곳은 관찰한 6곳 중 0곳**이었습니다 — 초록 "일치해요"는 업계
선례가 아니라 이 앱의 닉네임·이메일 톤과 맞춘 선택입니다(사용자 결정).

| 항목           | 채택                               | 채택하지 않은 대안과 이유                                                                                                                                                   |
| -------------- | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 요구사항 표시  | 항상 보이는 체크리스트, 가로 한 줄 | 포커스 시 펼침(Apple·Dropbox): 아래 칸이 밀리고 blur 순간 클릭 대상이 움직임. 한 줄 안내+에러: 어떤 조건이 빠졌는지 안 보임. 2열·세로: 폼이 1~3줄 길어짐(기존 안내도 한 줄) |
| 확인 칸        | 일치는 즉시 초록, 불일치는 늦게    | 불일치만(Apple·Google): 닉네임·이메일과 톤이 다름. 매 키 즉시: 첫 글자부터 빨강                                                                                             |
| 표시 상태 출처 | 입력값에서 계산                    | `useSignUp.ts`의 setError 선례: 비동기 서버 결과용 — 동기 판정에 쓰면 effect와 `isSubmitted` 가드가 늘어남                                                                  |
| 규칙 동기화    | 스키마 유지 + 차등 테스트          | 스키마를 규칙 목록에서 조립: 에러 문구 순서와 기존 스키마 테스트가 바뀜                                                                                                     |

배치 시안(A 2열 · B 세로 · C 가로 한 줄)은 Artifact 미리보기
(https://claude.ai/artifact/7msbwHbj9WtYc5ni5jycLq)로 나란히 보고 C를 골랐습니다.

**한글과 Caps Lock — 로그인·탈퇴를 포함한 비밀번호 칸 전체** (2026-12-21 사용자 결정, 계획
[`docs/plans/2026-12-21-password-hangul-caps-lock-notice.md`](plans/2026-12-21-password-hangul-caps-lock-notice.md)):
비밀번호를 치다 한글 자판이 섞이면(`qlalf…`를 `ㅂlalf…`로) 점으로 가려져 알아채기 어렵습니다. 그 전까지 로그인·현재 비밀번호·탈퇴
칸은 비었는지만 봐서, 이유 없이 "틀린 비밀번호"가 되고 연속 5번이면 계정이 잠겼습니다(§8-K).

```mermaid
flowchart TD
  K["비밀번호 칸에 글자를 침"] --> H{"한글·이모지가 있나"}
  H -->|예| R["빨강: 한글이나 이모지를 사용할 수 없어요<br/>Caps Lock 안내는 숨김"]
  R --> S1["제출해도 요청을 보내지 않음<br/>잠금 횟수 그대로"]
  H -->|아니오| C{"Caps Lock이 켜져 있나"}
  C -->|예| N["회색: Caps Lock이 켜져 있어요."]
  C -->|아니오| E["안내 없음"]
  N --> S2["제출하면 요청을 보냄"]
  E --> S2
```

- **한글은 막습니다.** 새 비밀번호는 출력 가능 ASCII만 받으므로 한글이 섞인 값은 틀린 값입니다. 스키마
  (`auth.schema.ts`의 `loginPasswordSchema`, `account.schema.ts`의 `deleteAccountSchema`)가 제출을 막습니다. ASCII 제한이 생긴
  2026-09-28 전에 한글로 만든 비밀번호가 있다면 로그인할 수 없고, 비밀번호 찾기로 새로 정해야 합니다(알고 정한 것입니다).
- **Caps Lock은 알리기만 합니다.** 서버가 대소문자를 구분하므로 틀리기 쉽지만, 대문자가 맞는 비밀번호일 수 있어 오류 색을 쓰지
  않고 제출도 막지 않습니다. "일치하지 않아요" 같은 다른 오류와는 함께 보입니다. 원인이 Caps Lock일 수 있어서입니다.
- **Caps Lock 안내는 첫 키부터 뜹니다.** 웹페이지는 키를 눌러야 상태를 알 수 있습니다. Mac Chrome은 비밀번호 칸에 자체 표시도 띄워
  함께 보일 수 있습니다.
- **Caps Lock을 끄는 순간 안내도 사라집니다**(2026-12-23 사용자 결정). 처음에는 Caps Lock 키의 `keyup`을 읽지 않아, Mac의 Chrome과
  Safari에서 꺼도 다음 글자를 칠 때까지 안내가 남았습니다. 꺼졌는지 보려고 친 글자가 가려진 비밀번호에 섞였습니다. 두 브라우저는
  켤 때 `keydown`만, 끌 때 `keyup`만 보내므로([Kate Morley](https://iamkate.com/code/caps-lock),
  [Chromium 소스](https://github.com/chromium/chromium/blob/main/ui/events/cocoa/cocoa_event_utils.mm)의 `IsKeyUpEvent`) 둘 다
  읽습니다. 다른 창이나 비밀번호가 아닌 칸에서 끄면 그 신호가 오지 않아, 비밀번호 칸에서 다음 키를 칠 때까지 남습니다. Linux에서
  끌 때의 신호는 확인하지 않았습니다.
- **Caps Lock 안내는 한 폼에서 마지막으로 친 칸에만 보입니다**(2026-12-21 사용자 결정). Caps Lock은 칸이 아니라 키보드의 상태입니다.
  칸마다 따로 두면 비밀번호와 확인 칸에 안내가 둘 다 남고, 끈 뒤에도 앞 칸에는 켜졌다고 남습니다. 그래서 상태를 폼마다 하나만
  둡니다.
- **칸을 벗어나도 안내를 지우지 않습니다.** 처음에는 지웠는데, 마우스로 [로그인]을 누르는 순간 칸을 벗어나 안내 줄이 사라지고 버튼이
  14px 올라가, 버튼 아래쪽(높이의 80% 지점)을 누른 클릭이 빗나갔습니다(2026-12-21, Playwright 마우스로 직접 측정). 포커스된 칸에만
  보이게 해도 같은 일이 생깁니다. 그래서 비밀번호 칸에서 다음 키를 칠 때 다시 읽습니다. `e2e/login.spec.ts`가 이 클릭을 지킵니다.
  대신 비밀번호 변경에 성공해 칸이 비워진 뒤에도 안내는 다음 키를 칠 때까지 남습니다(코드로만 확인).
- **안내가 뜨는 것은 실제 키보드로도 확인했습니다.** 자동 테스트는 진짜 Caps Lock을 켤 수 없어 켜졌다는 신호가 든 키 이벤트를
  보냅니다. 배포 뒤 Mac Chrome 159에서 직접 쳐 보니 `getModifierState('CapsLock')`이 `true`로 왔고, 로그인 창의 안내도 떴습니다(2026-12-21,
  [#826](https://github.com/BAECHAN/link-sphere_FE_NEW/issues/826)). Windows와 Safari에서는 확인하지 않았습니다.
  끄는 순간 사라지는 것도 배포 뒤 Mac Chrome에서 직접 확인했습니다(2026-12-23, [#879](https://github.com/BAECHAN/link-sphere_FE_NEW/issues/879)).

| 역할                                   | 위치                                                                                                                 |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| 쓸 수 있는 문자                        | `src/entities/auth/config/auth.contract.ts`의 `PASSWORD_ASCII_PATTERN`. account 엔티티는 `auth/@x/account.ts`로 읽음 |
| 이미 있는 비밀번호를 묻는 칸(3칸)의 훅 | `src/entities/auth/hooks/useCurrentPasswordFeedback.ts` — 로그인·현재 비밀번호·탈퇴                                  |
| 새 비밀번호와 확인 칸(6칸)의 훅        | `src/entities/auth/hooks/usePasswordFieldsFeedback.ts`                                                               |
| Caps Lock 상태                         | `src/entities/auth/hooks/useCapsLock.ts` — 켜진 채로 마지막에 친 칸의 이름. 폼마다 하나                              |
| 표시                                   | `src/entities/auth/ui/PasswordFieldNotice.tsx`                                                                       |

국내 서비스의 공개 PC 로그인 화면은 이렇습니다(2026-12-21 직접 확인. 한글과 Caps Lock 신호를 프로그램으로 넣고, 전송은 모두 차단했습니다).

| 서비스                                                             | 한글을 쳤을 때 | 로그인을 누르면                                     | Caps Lock 안내 |
| ------------------------------------------------------------------ | -------------- | --------------------------------------------------- | -------------- |
| [네이버](https://nid.naver.com/nidlogin.login)                     | 바로 안내      | 서버로 보냄                                         | 있음           |
| [카카오계정](https://accounts.kakao.com/login/)                    | 안내 없음      | 보내지 않음("입력한 비밀번호가 올바르지 않습니다.") | 없음           |
| 토스페이먼츠·토스 비즈니스·토스플레이스(휴대폰 앱은 확인하지 못함) | 안내 없음      | 서버로 보냄                                         | 없음           |
| 이 앱                                                              | 바로 안내      | 보내지 않음                                         | 있음           |

| 채택하지 않은 대안             | 이유                                                                                                                                                                                                                                                                                       |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 영문으로 자동 변환             | 한글 자판에서는 `A`와 `a`가 모두 `ㅁ`이라 대문자를 되살릴 수 없음                                                                                                                                                                                                                          |
| 한글이 아예 안 쳐지게          | 점으로 가려져 글자가 빠진 것을 모름                                                                                                                                                                                                                                                        |
| 안내만 하고 보내기             | 그대로 누르면 잠금 횟수가 늘어남                                                                                                                                                                                                                                                           |
| 포커스된 칸에만 Caps Lock 안내 | 버튼을 누르는 순간 사라져 버튼이 움직이고 클릭이 빗나감. Chrome은 Mac에서 이렇게 하지만 칸 안에 그려 화면이 밀리지 않음([Chromium 소스](https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/core/html/forms/password_input_type.cc)의 `CapsLockStateMayHaveChanged`) |
| 마우스를 뗀 뒤 안내 지움       | 마우스를 누르고 있는지 지켜보는 코드가 늘고, 클릭 직후 버튼이 움직이는 것은 그대로임                                                                                                                                                                                                       |

**붙여넣기·복사와 눈(표시) 버튼 — 로그인·탈퇴를 포함한 비밀번호 칸 전체**: 비밀번호 칸은 로그인 1·
가입 2·재설정 2·변경 3·탈퇴 1, 모두 9칸이고 전부 `FormInputPassword` → `PasswordInput`을 거칩니다.
확인 칸을 포함해 붙여넣기를 막지 않고, 눈 버튼도 둡니다 — 코드에 `onPaste`·`onCopy` 처리가 없는 게
의도입니다(2026-11-02 사용자 결정. 확인 칸만 막는 안과 눈 버튼을 없애는 안을 검토하고 채택하지 않았습니다).

- **가려진 칸의 복사는 브라우저가 이미 막습니다.** Chromium은 `Editor::CanCopy()`가
  `IsInPasswordFieldWithUnrevealedPassword()`로, Firefox는 `TextEditor::IsCopyToClipboardAllowedInternal()`이
  가려진 범위에서 `false`를 돌려줍니다(main 브랜치 소스, 2026-11-02 확인 —
  [editor.cc](https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/core/editing/editor.cc),
  [TextEditor.cpp](https://github.com/mozilla-firefox/firefox/blob/main/editor/libeditor/TextEditor.cpp)).
  직접 측정(Chrome 154, 2026-11-02): 빈 페이지에 만든 `type="password"` 칸에서 `⌘A`·`⌘C` 뒤 다른 칸에
  `⌘V` → 그 칸의 `copy` 이벤트 0회, 붙은 값은 칸의 값이 아니라 원래 클립보드 내용이었습니다. Safari는
  확인하지 않았습니다.
- **눈 버튼으로 보이게 하면 복사됩니다.** 칸이 `type="text"`로 바뀌기 때문입니다(`PasswordInput.tsx:14`).
  Firefox도 브라우저 자체 표시 버튼으로 보이게 한 칸은 복사를 허용하고, 소스 주석에 _"표시 버튼이 값을
  사용자에게 보여 주므로, 복사해도 사용자가 이미 화면에서 읽을 수 있는 것 이상은 새지 않는다"_ (번역, 위
  `TextEditor.cpp`)고 이유를 적어 둡니다.
- **표준은 붙여넣기 허용입니다.**
  - NIST SP 800-63B-4 §3.1.1.2: _"검증자는 비밀번호 관리자와 자동 완성 기능 사용을 허용해야 한다(SHALL)"_,
    _"비밀번호 관리자 사용을 돕기 위해, 비밀번호를 입력할 때 '붙여넣기' 기능을 허용하는 것이 좋다(SHOULD)"_
    (번역, [NIST](https://pages.nist.gov/800-63-4/sp800-63b.html))
  - OWASP [Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)의
    "Password Managers" 절: _"사용자가 아이디·비밀번호·MFA 칸에 붙여넣을 수 있게 하라"_ (번역)
  - W3C [WCAG 2.2 SC 3.3.8 이해 문서](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html):
    _"(…) 사용자가 복사·붙여넣기를 하지 못하게 막으면(외부 비밀번호 관리자에 의존할 수 있으므로), 대안이
    없는 한 이 기준을 통과하지 못한다"_ (번역, 생략). 인증 과정이 대상이라 로그인·탈퇴 칸에 그대로 해당합니다.
  - GOV.UK [Passwords 패턴](https://design-system.service.gov.uk/patterns/passwords/): _"사용자가 비밀번호를
    붙여넣을 수 있게 하라"_ (번역)

**확인 칸만 막아도 얻는 게 적습니다.** 걱정은 첫 칸의 오타가 확인 칸으로 번지는 것입니다. Adam Silver도
_"두 칸을 두면 불일치를 잡을 수 있지만, 첫 칸의 오류를 둘째 칸에 붙여넣으면 잡지 못한다"_ (번역)고 같은 문제를
짚지만, 해법으로는 _"사용자에게 통제권을 주고 답을 확인하게 하라"_ (번역)를 듭니다
([2023-08-06](https://adamsilver.io/blog/the-problem-with-disabling-paste-and-what-to-do-instead/)). 확인 칸에
값이 들어가는 길별로 보면 막아서 실제로 막히는 건 ③·④뿐이고, ④는 정상 사용입니다.

| 확인 칸에 값이 들어가는 길         | 첫 칸 오타가 번지나             | 확인 칸 붙여넣기를 막으면                               |
| ---------------------------------- | ------------------------------- | ------------------------------------------------------- |
| ① 직접 입력                        | 아니오 — 확인 칸 본래 목적      | 영향 없음                                               |
| ② 첫 칸(가려짐) 복사 → 붙여넣기    | 불가능 — 브라우저가 복사를 막음 | 영향 없음                                               |
| ③ 첫 칸(눈 버튼으로 보임) 복사     | 예, 단 값이 화면에 보이는 상태  | 막힘                                                    |
| ④ 비밀번호 관리자 앱·메모에서 복사 | 아니오 — 원본이 정답            | 막힘                                                    |
| ⑤ 브라우저 자동 완성·추천 비밀번호 | 아니오                          | 영향 없음(붙여넣기 이벤트가 아니라고 봄 — 추론, 미확인) |

**눈 버튼을 두는 이유**: ③을 막으려고 눈 버튼을 없애 `type="password"`로 고정하는 안도 검토했습니다.

- NIST SP 800-63B-4 §3.1.1.2: _"검증자는 비밀번호를 입력하는 동안, 제출할 때까지 점이나 별표 대신 비밀번호를
  표시하는 선택지를 제공하는 것이 좋다(SHOULD)"_ (번역, 위 NIST 링크)
- GOV.UK [Password input 컴포넌트](https://design-system.service.gov.uk/components/password-input/)는 표시·숨김
  버튼이 _"제출 전에 비밀번호를 눈으로 확인하게 해 오류를 줄이고, 더 고유하고 안전한 비밀번호를 고르게
  돕는다"_ (번역)고 쓰고, "확인 칸을 두지 말라" 절에서 _"특히 이 컴포넌트가 표시·숨김을 제공하므로 두 번째
  비밀번호 칸('비밀번호 확인' 칸)은 필요 없다"_ (번역)고 씁니다 — 확인 칸을 지키려고 눈 버튼을 없애는 것과
  반대 방향입니다.
- NN/g의 Jakob Nielsen은 _"사용자는 폼을 채우며 자기가 입력하는 것을 볼 수 없으면 더 많이 틀린다"_ (번역,
  [Stop Password Masking, 2009](https://www.nngroup.com/articles/stop-password-masking/))고 썼습니다.
- 반대 근거: Georgia Tech 연구 페이지가 소개하는 2024년 ACM CCS 연구는 가림 여부가 입력 시간과 지우기·오타에
  유의미한 차이를 내지 않았고 _"토글을 쓴 참가자는 소수였다"_ (번역)고 보고합니다
  ([연구 페이지](https://authenticationresearch.cc.gatech.edu/masking.html) — 저자·표본 수는 그 페이지에 없어
  확인하지 못했습니다). 없앨 때의 손해가 NN/g 주장보다 작을 수 있다는 뜻이지만, 없애도 ③이 다 막히지는
  않습니다.
- Edge는 비밀번호 칸에 브라우저 자체 "암호 표시" 버튼을 기본으로 띄웁니다(Windows·macOS 87 이상,
  [Microsoft `PasswordRevealEnabled` 정책 문서](https://learn.microsoft.com/en-us/deployedge/microsoft-edge-browser-policies/passwordrevealenabled)).
  위 Chromium `CanCopy()`는 이렇게 보이게 한 칸의 복사를 허용하고(`ShouldRevealPassword()`) 이 레포는 그
  버튼(`::-ms-reveal`)을 숨기지 않으므로, 우리 버튼을 없애도 Edge에서는 ③이 남습니다. ④는 눈 버튼과
  무관합니다.

| 항목             | 채택      | 채택하지 않은 대안과 이유                                                                                                                                                                    |
| ---------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 확인 칸 붙여넣기 | 막지 않음 | 확인 칸만 막고 안내: ③과 함께 정상 사용인 ④가 막히고 OWASP와 어긋남. 전부 막음: 로그인·탈퇴 칸이 WCAG 3.3.8을 통과하지 못하고 NIST 권고에서 벗어남                                           |
| 눈(표시) 버튼    | 유지      | 전부 제거: Chrome·Firefox에서 ③만 줄고(Edge는 자체 버튼으로 남음) 오타를 확인할 수단이 확인 칸 하나로 줄며 NIST 권고에서 벗어남. 새 비밀번호 칸에서만 제거: 같은 이유에 칸마다 동작이 달라짐 |

### 8-H. 탭 간 동기화와 bfcache 복원 재확인 (인증 세대)

**왜 필요한가**: 액세스 토큰은 탭 메모리에만 있어서, 한 탭에서 로그아웃해도 다른 탭은 다음 인증
요청에서 401을 받을 때까지 로그인 화면 그대로였습니다. 또 HTML을 `no-cache`로 바꿔 뒤로가기가
bfcache로 복원되면([CACHE-STRATEGY.md](./CACHE-STRATEGY.md) §5.10), 로그아웃 뒤 뒤로가기에 이전 화면이 메모리째 돌아옵니다.
지금까지는 HTML이 `no-store`라 Chrome이 쿠키가 바뀌면 그 페이지를 bfcache에서 내보내 막아 줬습니다
([Chrome — bfcache와 no-store](https://developer.chrome.com/docs/web-platform/bfcache-ccns)).

**인증 세대**([`auth-epoch.util.ts`](../src/shared/utils/auth-epoch.util.ts)): 명시적 로그인은
`in:<UUID>`, 로그아웃·탈퇴는 `out:<UUID>`를 localStorage `linksphere:auth:epoch`에 씁니다. 세션 플래그를
쓴 **뒤에** 씁니다. 토큰 갱신·앱 시작 복원·갱신 실패 정리에서는 바꾸지 않습니다 — 한 탭의 네트워크
오류가 모든 탭을 로그아웃시키지 않게 하려는 것이라, `setAuth`/`clearAuth` 안이 아니라 호출부
(`auth.queries.ts`의 로그인·로그아웃, `account.queries.ts`의 탈퇴)에서 씁니다.

**재확인**([`useAuthEpochSync.ts`](../src/entities/auth/hooks/useAuthEpochSync.ts), `AuthProvider`에서 마운트):

```mermaid
flowchart TD
  EV["다른 탭의 storage 이벤트"] --> R
  V["탭이 다시 보임(visibilitychange)<br/>bfcache 복원 때 pageshow보다 먼저 옴"] --> R
  PS["bfcache 복원(pageshow persisted)"] --> R
  R{"메모리 세대 = 저장 세대?"}
  R -->|"같음"| N["아무것도 안 함"]
  R -->|"다름"| T{"이 탭이 토큰을 들고 있나?"}
  T -->|"예 + 살아 있는 탭이 로그인 이벤트를 받음"| AD["이동 없이 쿠키로 새 세션 받아들이기"]
  T -->|"예 (그 밖)"| SO["이 탭만 로그아웃 처리<br/>(localStorage는 안 건드림)<br/>쓰는 중이면 그 화면에 둔 채 로그인 창(§8-I)<br/>아니면 보호 경로에서 /post로"]
  T -->|"아니오"| S
  SO --> S{"저장값 in: 이고 세션 플래그 있음?"}
  S -->|"예"| RS["로그인 모달 재개 동작 비우기<br/>→ 쿠키로 세션 복원<br/>→ 로그인과 같은 캐시 처리"]
  S -->|"아니오"| E["로그아웃 상태로 끝"]
  RS -->|"실패"| E
  AD -->|"실패(같은 쿠키라 재시도 없음)"| SO2["이 탭만 로그아웃 처리"]
  AD -->|"409 SESSION_MISMATCH<br/>(다른 계정이었음)"| SO3["이 탭만 로그아웃 처리<br/>보호 경로면 /post<br/>공개 경로에서 쓰는 중이면 글을 버리고 /post"]
  SO3 --> RS2["토큰 없이 다시 복원<br/>→ 쿠키 주인 계정 + 안내 토스트"]
```

- **새로고침하지 않는 이유**: 작성 중인 폼이 있으면 `beforeunload` 이탈 확인창이 뜨고([UNSAVED-CHANGES-GUARD.md](./UNSAVED-CHANGES-GUARD.md)),
  취소하면 이전 사용자 화면이 남습니다. 그래서 지금의 로그아웃 분기와 같은 제자리 정리를 합니다.
- **쓰는 중이면 화면을 떠나게 하지 않습니다**(2026-10-28): 토큰을 들고 있던 탭의 로그아웃 처리는
  `AuthUtil.reflectSignOutFromElsewhere()`가 맡습니다. 이탈 확인창에 입력이 등록돼 있으면(`hasUnsavedChanges()`)
  이동하지 않고 그 화면 위에 "다른 탭에서 로그아웃했어요" 로그인 창을 엽니다(§8-I). 쓰는 중이 아니면 전처럼
  `applySignOutFromElsewhere()`(보호 경로면 `/post`)입니다 — 일부러 로그아웃할 때마다 다른 탭 모두에 로그인 창이
  뜨지 않게 하려는 것입니다(`docs/plans/2026-10-28-keep-writing-in-place.md` 결정 2). 받아들이기 실패
  경로는 그대로 `applySignOutFromElsewhere()`이고, SESSION_MISMATCH 경로는 다른 계정이라 쓰던 글을 버립니다(아래
  "같은 사람이 아니었으면").
- **`document`에 리스너를 다는 이유**: bfcache 복원 때 `visibilitychange`가 `pageshow`보다 먼저 와서
  (2026-10-14 Chromium 실측), React Query가 옛 토큰으로 재조회하기 전에 정리해야 합니다. TanStack Query는
  `window`에서 듣고, 이벤트는 `document`를 먼저 지납니다.
- **살아 있는 탭이 로그인 이벤트를 받았는데 토큰을 들고 있으면 내보내지 않습니다**: 명시적 로그아웃이
  있었다면 이 탭이 그 `out:` 이벤트를 이미 받아 로그아웃됐을 것이므로, 조용히 세션을 잃은 탭에서 같은
  사람이 다시 로그인한 경우입니다. 내보내면 작성 중이던 폼이 사라집니다. bfcache·탭 복귀 경로는 그 사이
  로그아웃이 있었는지 알 수 없어 엄격하게(로그아웃 처리 뒤 복원) 합니다.
- **같은 사람이 아니었으면**: 받아들이기 refresh는 이 탭이 들고 있던 토큰을 싣고 나가므로, 쿠키 주인이 다른
  회원이면 BE가 409 `SESSION_MISMATCH`로 거절합니다(§8-B "쿠키 주인이 다른 회원이라 갱신이 거절될 때"). 그러면
  위 엄격한 경로와 같이 로그아웃 처리(`AuthUtil.signOutForOtherAccount` — 보호 경로면 `/post`, 공개 경로에서 쓰는
  중이면 이탈 확인 등록을 모두 비우고 `/post`. §8-B의 refresh 거절과 같은 메서드) 뒤 토큰 없이 다시 복원해 쿠키 주인 계정이 되고,
  _"다른 탭에서 로그인한 계정으로 바뀌었어요."_ 를 띄웁니다. 2026-10-15 이전에는 이 경우도 화면을 그대로 둔 채
  조용히 그 계정이 됐습니다(이전 계정으로 쓰던 폼이 새 계정으로 제출될 수 있었음). 세대가 바뀐 경로라 옛 토큰으로
  나간 요청은 §8-B의 세대 확인이 이미 막습니다.
- **복원 실패**는 이 탭만 로그아웃 상태로 둡니다(세션 플래그를 지우지 않음). 앱 시작 복원이 진행 중이면
  (`isAuthResolved=false`) 복원을 그쪽에 맡깁니다.
- **세대가 바뀐 순간 진행 중이던 요청과 줄 서 있던 요청**: 이 동기화가 아니라 요청 쪽이 막습니다. 진행
  중이던 요청은 401을 받으면 `client.ts`가 갱신·재시도 없이 끝내고, 같은 `scope`로 줄 서 있던 좋아요·북마크는
  차례가 왔을 때 보내지 않고 끝납니다(둘 다 §8-B "인증 세대가 바뀐 뒤 돌아온 401").
- **검증**(2026-10-14, 프로덕션 빌드 + bfcache를 켠 Chromium, HTML `no-cache`): 로그인 상태 `/bookmark`도
  bfcache에 들어갔고(막는 사유 없음), 다른 탭 로그아웃 뒤 뒤로가기 → `/post` 비로그인, 다른 계정 로그인 뒤
  뒤로가기 → `/post` 새 계정. 30fps 녹화에서 이전 화면은 한 프레임도 보이지 않았습니다. 탭 간 동기화는
  `e2e/auth-tab-sync.spec.ts`가 고정합니다(쓰는 중 다른 탭 로그아웃은 같은 파일의 "쓰는 중에 다른 탭에서 로그아웃"
  테스트들).

#### 인증이 바뀌는 사이 첫 로딩 중이던 조회

위 "세대가 바뀐 순간 진행 중이던 요청"은 그 요청이 **끝나는 것**까지만 맡습니다. 그 요청이 화면의 첫 조회였다면(글
상세를 여는 중이라 아직 데이터가 없음) 화면에는 "포스트를 불러오는 중 오류가 발생했어요."만 남고, 버튼도 재조회도
없었습니다(2027-01-02부터는 "글을 불러오지 못했어요."와 [다시 시도] 버튼이 뜹니다, [`POST.md`](./POST.md) "스스로 다시
연결하기"). 새로고침하거나 다른 화면에 다녀와야 풀렸습니다. 2026-11-11에 아래 경우들을 고쳤습니다(모킹 브라우저로
재현, 운영 BE로는 재현하지 않음). 마지막 줄은 첫 로딩 중이 아니라 **이미 실패해 있던** 화면인데, 같은 신호로 풀려 함께
적습니다.

| 경우                                                                             | 고치기 전                                                                                     | 고친 뒤                                                                    | 코드                                                               |
| -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| 다른 탭 로그인을 받아들인 **뒤에** 옛 토큰 요청의 만료 응답이 옴                 | 받아들일 때의 `invalidateQueries()`가 그 조회를 다시 부르지 않아 늦은 만료 응답으로 오류 화면 | 받아들일 때 취소 → 새 토큰으로 다시 요청. 늦은 응답은 버려짐               | `handleSessionAdoptedSuccess`(`auth.keys.ts`)                      |
| 받아들이기가 끝나기 **전에** 만료 응답이 옴                                      | 오류 화면이 뜬 뒤, 받아들이기가 에러 캐시를 리셋해도 화면은 그대로                            | 오류 화면이 받아들이기가 끝날 때까지 보였다가 풀리고 새 토큰으로 다시 요청 | `useAuthEpochSync.ts`의 `markAuthSynced()` → `AsyncBoundary`       |
| 다른 탭의 로그아웃을 반영하기 **전에** 만료 응답이 옴(공개 화면)                 | 오류 화면이 뜬 뒤, 로그아웃 반영이 캐시를 비워도 화면은 그대로                                | 반영하면 풀리고 비로그인으로 다시 요청                                     | `AuthUtil.applySignOutFromElsewhere`·`reflectSignOutFromElsewhere` |
| 비로그인으로 첫 로딩 중에 **이 탭에서** 로그인                                   | 비로그인으로 보낸 요청의 응답(좋아요 안 함 등)이 로그인한 화면에 남음                         | 로그인할 때 취소 → 로그인한 상태로 다시 요청                               | `useLoginMutation`의 `onSuccess`(`auth.queries.ts`, §8-E)          |
| 비로그인으로 조회가 **이미 실패해** 에러·안내 화면이 떠 있을 때 이 탭에서 로그인 | 에러 캐시는 리셋되지만 화면은 그대로(내 비공개 글의 "삭제됐거나 볼 수 없는 포스트예요" 등)    | 로그인하면 풀리고 로그인한 상태로 다시 요청                                | `useLoginMutation`의 `markAuthSynced()`(§8-E)                      |

```mermaid
flowchart TD
  Q["첫 로딩 중이던 조회<br/>(바뀌기 전 인증으로 나감, 데이터 없음)"] --> W{"무엇이 먼저 끝나나"}
  S["다른 탭의 로그인·로그아웃<br/>→ 이 탭이 반영 시작"] --> W

  W -->|"반영이 먼저(받아들이기 끝)"| A1["cancelQueries: 조회가 대기 상태로 되돌아감<br/>→ Suspense가 다시 그리며 새 토큰으로 요청"]
  A1 --> A2["늦게 온 만료 응답은<br/>취소된 요청이라 버려짐"]

  W -->|"만료 응답이 먼저"| B0["SessionChangedError → 오류 화면"]
  B0 --> B1["반영 끝: 에러 캐시 리셋(받아들이기)<br/>또는 캐시 비움(로그아웃 반영)"]
  B1 --> B2["markAuthSynced: authSyncedCount + 1<br/>→ AsyncBoundary의 resetKeys가 바뀜"]
  B2 --> B3["오류 화면이 풀리고<br/>바뀐 인증으로 다시 요청"]

  A2 --> OK["글이 보임"]
  B3 --> OK
```

- **취소가 필요한 이유**: `invalidateQueries()`는 진행 중인 조회에 데이터가 있을 때만 취소하고 다시 요청합니다. 데이터가
  없으면 나가 있는 요청의 promise를 그대로 돌려줍니다(query-core 5.108.4 `build/modern/query.js`의 `fetch`). 그래서 캐시
  처리 맨 앞에서 `cancelQueries()`를 부릅니다. 취소는 그 자리에서 조회 상태를 요청 전으로 되돌리고(같은 함수의
  `onCancel`), Suspense로 기다리던 화면이 다시 그려지며 지금 토큰으로 요청합니다. HTTP 요청 자체는 끊기지 않습니다
  (queryFn이 `AbortSignal`을 넘기지 않음, §8-E) — 늦게 온 응답은 취소된 요청의 것이라 버려집니다.
- **에러 화면을 푸는 신호**: 에러 경계는 `resetKeys`의 값이 바뀔 때만 풀립니다(react-error-boundary 5.0.0
  `dist/react-error-boundary.development.esm.js:42-63`). 상세는 글 id만 넘기므로(`PostDetailPage.tsx`), 인증이 바뀌어
  에러 캐시가 리셋돼도 화면은 그대로였습니다. `useAuthStore`의 `authSyncedCount`(화면을 떠나지 않고 인증이 바뀐
  횟수)를 [`AsyncBoundary`](../src/shared/ui/elements/AsyncBoundary.tsx)가 `resetKeys` 끝에 더합니다 — 호출부는
  넘길 것이 없고, 새로 만드는 경계도 저절로 따라옵니다. 에러가 없던 경계는 값이 바뀌어도 그대로입니다 —
  react-error-boundary는 에러 상태일 때만 `resetKeys`를 봅니다(위와 같은 줄).
- **올리는 곳과 순서**: 받아들이기 성공(`useAuthEpochSync.ts`), 공개 화면의 로그아웃 반영(`auth.util.ts`의
  `applySignOutFromElsewhere`, 쓰는 중이면 `reflectSignOutFromElsewhere`), 이 탭 로그인 성공(`auth.queries.ts`의
  `useLoginMutation`, §8-E)에서 `markAuthSynced()`를 부릅니다. **캐시 처리 뒤에** 부릅니다 — 먼저 부르면 에러 캐시가
  남은 채 다시 그려져 같은 에러를 또 던집니다. 보호 화면의 로그아웃 반영은 부르지 않습니다 — 화면을 떠나거나(이동),
  쓰는 중이면 캐시를 그대로 둡니다(§8-I). `applySignOutFromElsewhere`는 다른 탭의 로그아웃만 거치는 함수가 아닙니다 —
  받아들이기 실패(`useAuthEpochSync.ts`)와 다른 계정 로그인으로 이 탭이 로그아웃되는 경로(`signOutForOtherAccount`,
  §8-B)도 거치므로 그 경로들도 공개 화면이면 함께 오릅니다(단위 테스트로만 고정, 브라우저로는 재현하지 않음).
- **택하지 않은 것**: `accessToken`을 키로 쓰면 조용한 토큰 갱신 때마다 모든 에러 경계가 다시 그려집니다. 조회를 한 번
  재시도하게 하면 그 재시도도 옛 토큰으로 나가 실패하고, "쿼리는 재시도하지 않는다"
  ([`plans/2026-10-14-session-changed-guard.md`](plans/2026-10-14-session-changed-guard.md))를 뒤집습니다. 전체 비교는
  [`plans/2026-11-11-session-adopt-first-load-recovery.md`](plans/2026-11-11-session-adopt-first-load-recovery.md).
- **감수한 것**(2026-11-11 사용자 결정): "만료 응답이 먼저"인 순서에서는 오류 문구가 반영이 끝날 때까지 보였다가
  풀립니다. 그때 `console.error('[AsyncBoundary]', …)`도 1건 남습니다. 반영하는 순간 진행 중이던 조회마다 요청이 한 번
  더 나가고, 404 안내가 떠 있던 탭도 다시 조회합니다(바뀐 인증으로도 404면 같은 안내로 돌아옴). 이 탭 로그인도
  같습니다 — 삭제된 글의 안내가 떠 있을 때 로그인하면 한 번 더 조회한 뒤 같은 안내로 돌아옵니다(다시 실패하면 에러
  화면으로 돌아오는 것은 `AsyncBoundary.test.tsx`가 고정).
- **로그아웃 반영 쪽이 드문 이유**(직접 측정, 2026-11-11): 로그아웃한 탭이 세대를 쓴 뒤 이 탭이 그 storage 이벤트를
  받기 전에 만료 응답이 처리돼야 합니다. 그 사이는 헤드리스 Chromium(Playwright 1.64.0)에서 30회씩 재어 중앙값
  0.1ms·최대 3.2ms, 받는 탭에 CPU 6배 감속을 걸면 중앙값 0.5ms·최대 1.3ms였습니다. 한 컨텍스트의 두 탭에서 보내는
  탭이 `localStorage.setItem` 직전의 `performance.timeOrigin + performance.now()`를, 받는 탭이 `storage` 리스너 안의
  같은 값을 돌려주게 해 차이를 냈습니다(1회용 스크립트, 커밋하지 않음). e2e는 이 탭에서 세대 값만 먼저 바꾸고
  `storage` 이벤트를 나중에 보내 이 순서를 만듭니다.

### 8-I. 로그인이 풀려도 쓰던 화면에 두기 (`signedOutInPlace`)

**왜 필요한가**: 2026-10-28 전에는 로그인이 만료되면 `clearAll()`이 `/auth/login`으로, 보호 화면에서 다른 탭이
로그아웃하면 `/post`로 보냈습니다. 그 이동 때문에 쓰던 글이 확인 없이 사라졌습니다. 쓰던 글을 보관했다가 되살리는
안(커밋된 계획의 Phase 2)은 상황이 너무 많아져 폐기하고, 화면을 떠나게 하지 않는 쪽으로 정했습니다 — 대안 비교는
[`docs/DECISIONS.md`](DECISIONS.md) 2026-10-28 "쓰던 글 보관(Phase 2) 대신 로그인이 풀려도 쓰던 화면에 둔다" 항목,
계획은 `docs/plans/2026-10-28-session-expiry-draft-preservation.md`(Phase 3)와
`docs/plans/2026-10-28-keep-writing-in-place.md`입니다. W3C의 WCAG 2.2.5(재인증) 해설은 다시 로그인한 뒤의 모습을
_"결제 과정이 같은 정보와 같은 단계로 복원된다"_ (번역, 생략, [W3C](https://www.w3.org/WAI/WCAG22/Understanding/re-authenticating.html))는
예로 듭니다 — 이 해설은 "다시 로그인한 뒤 데이터를 잃지 않는다"는 목표만 말하고, 로그인 창을 그 화면 위에 띄우라는
방법까지 정하지는 않습니다.

**상황별 동작**("쓰는 중" = 이탈 확인창에 입력이 등록된 상태, `hasUnsavedChanges()`. 2026-12-31부터 메모·신고·"다시 봐 달라고
하기" 창에 쓴 글도 여기에 든다. 그 창은 로그인 창에 자리를 내주며 닫히지만 글은 남는다 — 아래 "창에 쓰던 글 되살리기"):

| 상황                                                                                                           | 동작                                                                                                                                                                                                                                                                                                                      | 맡는 곳                                                                                         |
| -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| 로그인 만료(refresh 401 거절, 토큰을 실은 `INVALID_TOKEN`) — 보호 화면                                         | 그 화면 그대로 + "로그인이 만료됐어요" 로그인 창. 캐시는 그대로 둔다(§8-E)                                                                                                                                                                                                                                                | `AuthUtil.applySessionExpired`                                                                  |
| 로그인 만료 — 공개 화면에서 저장 중(`isMutating() > 0`)이거나 쓰는 중                                          | 비로그인으로 다시 불러오고(`clearQueries`) 같은 로그인 창                                                                                                                                                                                                                                                                 | 〃                                                                                              |
| 로그인 만료 — 공개 화면에서 보기만 하던 중                                                                     | 비로그인으로 다시 불러오고, 닫을 때까지 남는 안내 토스트(`duration: Infinity`, id `session-expired`, [로그인] 버튼이 같은 로그인 창을 연다). 로그인 창이 열린 동안에는 숨기고, 로그인하지 않고 닫으면 다시 띄운다(아래 "로그인 창이 열린 동안")                                                                           | 〃                                                                                              |
| 쓰는 중에 다른 탭이 로그아웃                                                                                   | 그 화면 그대로 + "다른 탭에서 로그아웃했어요" 로그인 창. 보호 화면은 캐시 유지, 공개 화면은 `clearQueries`                                                                                                                                                                                                                | `AuthUtil.reflectSignOutFromElsewhere`(§8-H)                                                    |
| 쓰지 않을 때 다른 탭이 로그아웃                                                                                | 전과 같다(보호 화면이면 `/post`)                                                                                                                                                                                                                                                                                          | `AuthUtil.applySignOutFromElsewhere`                                                            |
| 로그인이 풀린 채 그 화면에 남아 있는 동안                                                                      | 쓴 내용이 있는 폼의 `FormAlert`에 _"로그인이 풀렸어요. 로그인한 뒤 저장해 주세요."_ — 저장을 눌렀는지, 왜 풀렸는지(만료·다른 탭 로그아웃)와 상관없이 같다. 로그인 창을 닫고 남아도 보인다                                                                                                                                 | `useSignedOutNotice`(폼 훅 4곳이 안내 자리에 우선으로 넣음)                                     |
| 로그인 창에서 같은 계정으로 다시 로그인                                                                        | 그 화면에서 이어 쓴다. 폼 안 안내는 사라진다(남으면 아직 풀린 것처럼 읽힌다). 저장하다 실패했으면 다시 누르면 된다. 글 수정 폼은 다시 불러온 같은 글의 값으로 고치던 내용을 덮지 않는다(다른 글로 바뀌면 덮는다)                                                                                                          | `useSignedOutNotice`, `useUpdatePost`의 `resetFormWithFetchedPost`                              |
| 그 자리에 둔 화면에서 다른 계정으로 바뀜(로그인 창에서 다른 계정, 그 뒤 다른 탭의 다른 계정 로그인을 받아들임) | 쓰는 중이거나 보호 화면이면 이탈 확인 등록을 모두 비우고(`clearAllUnsavedChanges`) 확인창 없이 `/post` — 이전 계정의 글이 새 계정 화면에 남지 않게. 보호 화면은 쓰는 중이 아니어도 떠난다(남겨 둔 캐시가 이전 계정의 것이고, 글 수정 폼은 다시 불러오기가 실패해도 이전 값을 둔다). 공개 화면에서 쓰는 중이 아니면 그대로 | `useLeaveOnMemberChange`(app 레이어, `RootLayout`)                                              |
| 평소대로 로그아웃한 뒤(그 자리에 두지 않은 로그아웃) 비로그인으로 쓰다가 다른 계정으로 로그인                  | 그대로 — 그 자리에 두지 않은 로그아웃이면 기억한 회원을 놓아 비교하지 않는다(그때는 이전 계정의 글이 남아 있지 않다)                                                                                                                                                                                                      | `useLeaveOnMemberChange`의 `forgetMemberWhenSignedOutForGood`                                   |
| 갱신이나 다른 탭 로그인 받아들이기가 다른 계정의 쿠키로 거절됨(409 `SESSION_MISMATCH`) — 공개 화면에서 쓰는 중 | 이 탭만 로그아웃한 뒤 이탈 확인 등록을 모두 비우고 `/post`(보호 화면은 로그아웃 처리가 이미 `/post`로 보낸다)                                                                                                                                                                                                             | `AuthUtil.signOutForOtherAccount`(§8-B·§8-H)                                                    |
| 메모·신고·"다시 봐 달라고 하기" 창에 쓰는 중에 로그인이 풀림                                                   | 그 창 대신 로그인 창이 뜬다. 같은 계정으로 다시 로그인하면 창과 쓰던 글이 돌아온다. 저장은 자동으로 다시 보내지 않는다. 다른 계정이거나 로그인하지 않고 그 화면을 떠나면 글을 지운다                                                                                                                                      | `OverlayEntry.holdForSignIn`, `useRestoreOverlayAfterSignIn`(app 레이어, `RootLayout`)          |
| 다른 화면으로 가려고 로그인했는데 쓰던 글이 있어 이탈 확인창이 뜸                                              | [계속 쓰기]를 고르면 로그인 창이 닫히고 그 화면에서 이어 쓴다. 창에 쓰던 글이면 그 창이 돌아온다. [나가기]를 고르면 가려던 화면으로 간다                                                                                                                                                                                  | `useUnsavedChangesGuard`의 `claimCloseOfFinishedSignIn`                                         |
| 보호 화면에서 로그인 없이 창을 닫음                                                                            | `/post`로 한 번 보낸다. 쓰는 중이면 이탈 확인창이 막고, "계속 쓰기"를 고르면 로그아웃 상태로 그 화면에 남는다(다시 보내지 않는다)                                                                                                                                                                                         | `ProtectedRoute`의 `leaveWhenSignInDialogClosedWithoutSignIn`                                   |
| 공개 화면에서 로그인 없이 창을 닫음                                                                            | 그 화면에 그대로 남는다(같은 주소라 이탈 확인창도 뜨지 않음)                                                                                                                                                                                                                                                              | —                                                                                               |
| 로그인이 풀린 채 다른 화면으로 이동                                                                            | 쓰는 중이면 이탈 확인창. 로그아웃 상태여도 동작한다                                                                                                                                                                                                                                                                       | `useUnsavedChangesGuard`의 `shouldBlockNavigation`                                              |
| 로그인이 풀린 채 다시 저장                                                                                     | 보내지 않고 그 이유의 로그인 창을 다시 연다(로그인이 풀렸을 때 뜬 창과 같은 제목). 다섯 폼 모두 댓글·답글 등록과 같은 가드로 막는다. 입력은 그대로 남고, 로그인한 뒤 다시 누르면 저장한다. 누른 뒤 보내는 사이 풀렸으면 세션 무효 응답(401)을 토스트 없이 `SessionExpiredError`로 끝낸다(폼 안 안내는 위 행)              | `useAuthGuard`(§8-D)·`AuthUtil.openSignInDialogInPlace`, `client.ts` 401 분기, `error-toast.ts` |
| 로그인이 풀린 채 내비게이션 바 [로그인]을 누름                                                                 | 늘 같은 기본 로그인 창("로그인이 필요한 서비스예요")을 연다 — 사용자가 직접 연 로그인이라 풀린 이유를 다시 알리지 않는다(2026-10-28 사용자 결정). 제출·좋아요처럼 가드를 거치는 동작만 그 이유의 창을 연다                                                                                                                | 내비게이션 바 로그인 버튼(`useBackClosableOverlayOpen`)                                         |
| 쓰는 중에 이 탭에서 직접 로그아웃                                                                              | 확인창 [계속 쓰기] [로그아웃]. 로그아웃을 고르면 이탈 확인 등록을 모두 비우고 로그아웃한 뒤 `/post`(공개 화면도)                                                                                                                                                                                                          | `useDelayedLogout`                                                                              |

**상태 하나로 처리합니다**: `useAuthStore`의 `signedOutInPlace`(`{ reason: 'expired' | 'signedOutElsewhere'; pathname } | null`,
`auth.store.ts:22-33`)를 아래가 모두 봅니다.

- 세우는 곳: `expireSession(pathname)`(만료)·`clearLocalAuthInPlace(pathname)`(쓰는 중 다른 탭 로그아웃) — 토큰을 지우는 같은
  `set()`에서 세웁니다(`auth.store.ts:108-125`).
- 내리는 곳: `setAuth`·`setAccessToken`(다시 로그인)·`clearAuth`(그 화면에 둘 이유가 없는 로그아웃). 그리고 값을 세운 화면과
  **다른 주소**로 옮겨 가면 `AuthUtil.leaveSignedOutInPlace`가 내립니다 — `RouterProvider.tsx`가 라우터 구독(`RouterEvents.onNavigate`)에
  답니다. 같은 주소 안의 이동(로그인 창 열고 닫기)은 그대로 둡니다. 표시를 세운 화면이 보호 경로였으면 그 화면을 남기려고
  두었던 캐시도 이때 재요청 없이 지웁니다(`clearQueriesWithoutRefetch`) — 남기면 다음 화면이 이전 회원의 계정·목록을
  비로그인 상태로 보여 줍니다(코드 주석: 계정 조회가 꺼져도 캐시 값을 돌려줘 피드 카드에 그 회원 글의 수정·삭제 메뉴가 뜸).
- 읽는 곳: 게이트 A의 화면 유지(`ProtectedRoute.tsx`의 `isSignedOutInPlace`와 렌더 가드), 세션 무효 401의 무음
  처리(`client.ts`의 401 분기, `error-toast.ts`의 `resolveErrorToast`), 로그아웃 상태의 이탈 확인
  (`useUnsavedChangesGuard.ts`의 `shouldBlockNavigation`).
- 게이트 A는 전역 값만 보지 않습니다: 다른 화면으로 가는 순간 표시가 내려가도, `v7_startTransition` 때문에 새 위치가
  커밋되기 전에 이 화면이 한 번 더 그려집니다. 그 렌더에서 전역 값만 보면 `/post`로 보내 고른 화면 대신 피드에
  도착했습니다(`ProtectedRoute.tsx`의 `keptPathname` 주석). 그래서 표시를 세운 화면을 state로 붙잡아 두고 지금 그리는
  `location.pathname`과 비교합니다.

**로그인 창은 history state로 엽니다**: React 트리 밖이라 `AuthUtil`의 `openSignInDialogInPlace`(`auth.util.ts`)가
`OverlayEntry.openRequired`로 엽니다. 사용자가 누르지 않아도 떠야 하는 창이라 메모처럼 쓰는 창이 열려 있어도 바꿔 열고,
확인창이 떠 있으면 취소로 닫고 엽니다([BACK-NAVIGATION.md](./BACK-NAVIGATION.md) 5장 "창이 겹칠 때"). state는
`SIGNED_OUT_IN_PLACE_DIALOG_STATE[reason]`(`loginDialog.store.ts`)이고, 그 안의 `loginDialogReason`을
`useLoginDialog`가 읽어 `LoginDialog`가 `TEXTS.auth.guard[reason]`의 제목·설명을 씁니다(닫히는 애니메이션 동안 문구가
바뀌지 않게 열려 있던 때의 값을 붙잡습니다). `useLoginDialog`는 열림·이유·로그인/가입 화면 여부를 모두 라우터가 이미 가
있는 위치에서 읽습니다 — 화면에 반영된 위치와 섞어 읽으면 어긋납니다([BACK-NAVIGATION.md](./BACK-NAVIGATION.md) 10장). 열기 전에 로그인 창의 `onSuccess`·`pendingAction`을 비웁니다 — 이전에 열렸던
창의 "로그인 후 할 일"이 이번 로그인으로 실행되지 않게 하려는 것입니다. 다시 로그인하면 `useLoginMutation`과 §8-H의
받아들이기가 `dismissSessionExpiredToast()`로 만료 토스트를 닫습니다.

**창에 쓰던 글 되살리기**(2026-12-31): 메모·신고·"다시 봐 달라고 하기" 창은 로그인 창과 함께 뜰 수 없어 자리를 내줍니다
([BACK-NAVIGATION.md](./BACK-NAVIGATION.md) 5장 "창이 겹칠 때"). 이때 창만 닫고 글은 남겨 뒀다가 다시 엽니다.

- **글은 메모리에만 있습니다.** 창을 그리는 컴포넌트가 닫힌 채 남아 있어 폼의 값이 그대로입니다. 브라우저 저장소에 넣지 않으므로
  새로고침하면 사라집니다(쓴 글이 있으면 브라우저가 먼저 경고합니다).
- **기억하는 곳**: `AuthUtil`이 로그인 정보를 비우기 **전에** `OverlayEntry.holdForSignIn`을 부르고, 이것이 창의 키를
  `heldOverlay.store.ts`의 `heldKey`에 넣습니다. 비운 뒤에 부르면 창이 먼저 글을 지웁니다(`useForgetOverlayWhenSignedOut`).
  어느 창을 되살릴지는 등록부의 `whenSignInNeeded`가 정합니다.
- **여는 곳**: `useRestoreOverlayAfterSignIn`이 로그인한 뒤에 **새로 받은** 계정의 회원 번호를 쓰던 회원과 견줍니다. 보호 화면은
  로그인이 풀려도 캐시를 남기므로(위 표), 새로 받기 전의 값(`isStale`)은 이전 회원입니다. 그 값으로 견주면 다른 회원에게 글이 보입니다.
  로그인 창이 닫힌 뒤에 엽니다. 먼저 열면 로그인 창을 닫는 뒤로가기가 되살린 창을 닫습니다.
- **버리는 때**: 다른 회원이다, 그 화면을 떠났다, 직접 로그아웃했다, 로그인 창이 뜨기 전에 창을 닫았다, 계정 조회가 끝내 실패해 누구인지 알 수 없다, 로그인 창이 떠 있는 사이 먼저 보낸 저장이
  성공했다.
- **그 사이 다른 창은 열리지 않습니다.** 로그인한 뒤 창이 돌아오기까지 다른 창을 누르면, 쓰는 창이 열려 있을 때처럼 무시합니다.

**로그인 창이 열린 동안**: 만료 안내 토스트는 로그인 창(어느 문구의 창이든)이 열리면 숨기고, 로그인하지 않고 닫으면 다시
띄웁니다(2026-11-17 사용자 결정). 창이 떠 있으면 토스트의 [로그인]은 같은 일을 하는 버튼이고, 창 안에서는 키보드로 토스트에
갈 수 없습니다. 닫을 때 되살리는 것은 "닫을 때까지 남는다"를 지키기 위해서입니다. `AuthUtil`이 띄워 둔 안내를 모듈 변수
(`sessionExpiredNotice`)로 기억하고 `RouterEvents.onNavigate`로 위치 state의 `loginDialogOpen`을 봅니다
(`syncSessionExpiredToastWithSignInDialog`, `auth.util.ts:283-329`). [로그인]을 눌렀지만 창의 코드가 오기 전에
다른 창·이동·확인창이 생겨 버려졌을 때도 다시 띄웁니다. 로그인 창이 열린 채 만료되면 바로 띄우지 않고 닫힐 때
띄웁니다. 다시 로그인하거나 사용자가 X·밀기로 닫으면 기억을 비워 다시 띄우지 않습니다 — sonner는 `toast.dismiss`로 닫아도
`onDismiss`를 부르므로(sonner 2.0.8 `dist/index.mjs:681-685`) 우리가 숨긴 것인지는 `isHidden`으로 가립니다. 토스트 일반이
모달 위에서 눌리게 한 것은 [`FE-ARCHITECTURE.md`](FE-ARCHITECTURE.md) §14 "모달 위의 토스트"에 있습니다.

**토스트 위치**: 만료 안내 토스트는 `AuthUtil.applySessionExpired`가 띄웁니다 — `client.ts`에서 동기로 불려 "transport
레이어는 UI 토스트를 띄우지 않는다" 규칙의 예외입니다(`.claude/CLAUDE.md` 에러 핸들링 전략, `applySessionMismatch`와
같은 자리). 만료는 요청 하나가 아니라 이 탭 전체에 일어나는 일이라 어느 요청에서 드러났든(조회·mutation·
`manualErrorHandling`) 한 번만 알려야 하고, 창을 띄울지 토스트를 띄울지가 정리 **전에** 읽은 상태(`isMutating()`·
`hasUnsavedChanges()`)에 달려 있어 정리하는 자리에서 정합니다. 요청 쪽 `SessionExpiredError`는 전역 핸들러가 조용히
넘기므로 두 번 뜨지 않습니다. info 토스트이고 고정 id라 여러 요청이 동시에 만료돼도 하나만 남습니다. 앱을 열 때 이미
끝나 있던 세션은 `client.ts`가 아니라 앱 시작 복원(`useAppInitialization`)이 `AuthUtil.notifySessionExpiredOnStart`로 같은
토스트를 띄웁니다(§8-C) — 같은 id라 다시 로그인하면 함께 닫힙니다.

```mermaid
flowchart TD
  A["로그인이 풀림"] --> B{"어떻게?"}
  B -->|"만료: refresh 401 거절<br/>또는 토큰을 실은 INVALID_TOKEN"| C["applySessionExpired<br/>expireSession(pathname) + markClearedAt"]
  B -->|"다른 탭 로그아웃<br/>(useAuthEpochSync)"| D{"쓰는 중?<br/>hasUnsavedChanges()"}
  B -->|"이 탭에서 직접 로그아웃"| L{"쓰는 중?"}
  D -->|"아니오"| D0["applySignOutFromElsewhere<br/>(전과 같음, 보호 화면이면 /post)"]
  D -->|"예"| E["reflectSignOutFromElsewhere<br/>clearLocalAuthInPlace(pathname)<br/>보호: 캐시 유지 / 공개: clearQueries"]
  C --> F{"보호 화면이거나<br/>저장 중·쓰는 중?"}
  F -->|"예"| G["그 화면 위에 로그인 창<br/>(history state, loginDialogReason)"]
  F -->|"아니오"| T["공개 화면 clearQueries<br/>닫을 때까지 남는 토스트 [로그인]"]
  T -->|"[로그인]"| G
  E --> G
  G --> H{"다음은?"}
  H -->|"같은 계정으로 로그인"| I["setAuth → 표시 내림<br/>그 화면에서 이어 씀<br/>창에 쓰던 글이면 그 창을 다시 엶"]
  H -->|"다른 계정으로 로그인"| J["useLeaveOnMemberChange<br/>쓰는 중이거나 보호 화면이면<br/>clearAllUnsavedChanges → /post"]
  H -->|"로그인 없이 닫음"| K{"보호 화면?"}
  K -->|"예"| K1["/post로 한 번 보냄<br/>쓰는 중이면 이탈 확인창"]
  K -->|"아니오"| K2["그 화면에 남음"]
  H -->|"다른 화면으로 이동"| X["이탈 확인창(로그아웃 상태여도)<br/>떠나면 AuthUtil.leaveSignedOutInPlace가 표시 내림<br/>(보호 화면이었으면 남겨 둔 캐시도 지움)"]
  L -->|"아니오"| L0["700ms 뒤 로그아웃(전과 같음)"]
  L -->|"예"| L1["확인창 [계속 쓰기] [로그아웃]<br/>로그아웃: clearAllUnsavedChanges → 로그아웃 → /post"]
```

### 자주 하는 수정

| 하고 싶은 것                          | 건드릴 파일                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 새 보호 페이지 추가                   | `route-paths.ts`에 경로 추가 → `route-paths.ts:42-53` `isProtectedPath`에 prefix 추가 → `routes/AppRoutes.tsx`의 Protected Content Group에 라우트 등록                                                                                                                                                                                                                                                                                                                       |
| 로그인 필요한 새 액션(버튼) 추가      | `useAuthGuard()`로 액션을 감싸기(§8-D 패턴)                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 로그인 필요한 새 이동(링크) 추가      | `useProtectedNavigate()` 사용, 또는 `nav-items.ts`에 `requiresAuth: true` 항목 추가                                                                                                                                                                                                                                                                                                                                                                                          |
| 새 401 에러 코드 처리 추가            | `error-code.ts`에 상수 추가 → `client.ts`의 `request()` 401 분기(`response.status === 401`) 또는 `error-toast.ts`의 `resolveErrorToast()`에 분기 추가(그 코드가 재시도 가능한지/즉시 로그아웃인지 먼저 결정)                                                                                                                                                                                                                                                                 |
| 새 Suspense 조회 화면 추가            | `useSuspenseQuery`/`useSuspenseInfiniteQuery`는 캐시가 error면 재마운트해도 재요청하지 않는다 — §8-E의 로그인 리셋이 전제다                                                                                                                                                                                                                                                                                                                                                  |
| 새 입력 폼 추가(로그인이 풀려도 남게) | `useUnsavedChanges`로 이탈 확인창에 입력을 등록한다 — `applySessionExpired`·`reflectSignOutFromElsewhere`가 이 등록(`hasUnsavedChanges()`)을 보고 그 화면에 둘지 정한다. 제출은 `useAuthGuard()`로 감싸고(로그인이 풀린 채 누르면 보내지 않고 그 이유의 로그인 창), 저장 실패가 `ErrorUtil.isSessionExpired(error)`면 입력만 남기고 끝내며, 폼 안 안내는 `useSignedOutNotice(쓰는 중)`의 값을 그 폼의 안내 자리에 우선으로 넣는다(§8-I)                                      |
| 그 화면에 둘 상황 추가·변경           | 표시는 `auth.store.ts`의 `expireSession`·`clearLocalAuthInPlace`(같은 `set()`에서 토큰과 함께), 로그인 창 열기는 `auth.util.ts`의 `openSignInDialogInPlace`, 문구는 `TEXTS.auth.guard`와 `loginDialog.store.ts`의 `SIGNED_OUT_IN_PLACE_DIALOG_STATE`(§8-I)                                                                                                                                                                                                                   |
| 비밀번호 조건 추가·변경               | 정책(`auth.schema.ts`·`auth.contract.ts`의 길이, BE `PasswordPattern.kt`의 정규식과 `MemberDTO.kt`·`AuthDTO.kt`의 `@Size`)과 체크리스트(`auth.util.ts`의 `REQUIREMENT_TESTS`, `auth.const.ts`의 `PASSWORD_REQUIREMENTS`, `TEXTS.auth.password.requirements`)를 함께 — 한쪽만 바꾸면 `auth.util.test.ts`의 차등 비교가 실패한다(§8-G). BE를 먼저 바꿔 배포하면 FE `pnpm codegen:fetch` 뒤 `auth.contract.test.ts`가 스펙과 다른 값을 가리킨다(`docs/OPENAPI-CODEGEN.md` §5-6) |
| 비밀번호를 새로 만드는 폼 추가        | `usePasswordFieldsFeedback(form, { password, confirm })`의 반환값을 `FormInputPassword` 두 개와 `PasswordRequirementList`·`PasswordConfirmMessage`, 칸마다 하나씩 두는 `PasswordFieldNotice`에 펼친다(호출은 `useSignUp.ts`, 펼치는 곳은 `SignUpForm.tsx`의 `passwordFeedback` 참고, §8-G)                                                                                                                                                                                   |
| 이미 있는 비밀번호를 묻는 칸 추가     | `useCurrentPasswordFeedback(form, name, useCapsLock())`의 반환값을 `FormInputPassword`와 `PasswordFieldNotice`에 펼치고(`LoginForm.tsx` 참고), 스키마에 `PASSWORD_ASCII_PATTERN` 검사를 넣는다(§8-G)                                                                                                                                                                                                                                                                         |

---

### 8-J. 응답을 못 받은 인증 요청

쓰기 요청은 응답을 못 받으면 1번 더 보내는 것이 기본인데([`FE-ARCHITECTURE.md`](./FE-ARCHITECTURE.md) §28), 인증 요청은 대부분 처리됐으면 두 번째 응답이 실패로 보여 `retry: false`입니다. 대신 "~하지 못했어요"라고 단정하지 않고 다음 행동을 알려 줍니다(`ErrorUtil.resolveFailureMessage`).

| 요청                   | 다시 보내면                                                                           | `retry` | 응답을 못 받았을 때 안내                                                                 |
| ---------------------- | ------------------------------------------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------- |
| 로그인                 | 응답을 못 받으면 이 탭은 로그인되지 않아 다시 누르면 됩니다                           | `false` | 기존 문구 그대로                                                                         |
| 가입                   | 첫 요청이 됐으면 409                                                                  | `false` | "가입됐는지 확인하지 못했어요. 메일함을 확인한 뒤 다시 시도해주세요."                    |
| 재설정 메일·인증 메일  | 같은 키라 메일은 한 통입니다. 요청 한도는 1번 더 씁니다(BE `requestReset`)            | 재전송  | "메일을 보냈는지 확인하지 못했어요. 메일함을 먼저 확인해주세요."                         |
| 재설정 확정            | 토큰이 이미 소비돼 만료로 보입니다(BE `consumeIfActive`)                              | `false` | "비밀번호가 바뀌었는지 확인하지 못했어요. 새 비밀번호로 로그인해 보세요."                |
| 이메일 인증 확정       | 위와 같습니다                                                                         | `false` | 화면 상태 `unknown`(§5) + 계정 캐시 다시 받기                                            |
| 비밀번호 변경          | 세션이 폐기돼 실패로 보입니다(BE `changePassword`)                                    | `false` | "비밀번호가 바뀌었는지 확인하지 못했어요. 로그인이 풀리면 새 비밀번호로 로그인해주세요." |
| 탈퇴                   | 세션이 폐기돼 401입니다(BE `requestDeletion`, 코드 구조상 판단이고 실행 확인은 안 함) | `false` | "탈퇴 신청이 처리됐는지 확인하지 못했어요. 로그인이 풀리면 신청된 거예요."               |
| 모든 기기에서 로그아웃 | 이 세션도 폐기돼 401입니다(BE `logoutAll`)                                            | `false` | "로그아웃됐는지 확인하지 못했어요. 로그인이 풀리면 처리된 거예요."                       |
| 프로필 수정            | 같은 값을 다시 씁니다(닉네임은 자기 값 통과)                                          | 재전송  | 공용 문구 + 계정 캐시 다시 받기(`handleAccountUpdateOutcomeUnknown`)                     |

입력 중인 프로필 폼은 재조회로 덮이지 않습니다 — 폼은 `hydratedRef`로 한 번만 채웁니다(`useUpdateAccount.ts`). 저장이 실패해 낙관적으로 쓴 닉네임이 되돌려지면 그 값을 다시 중복 확인합니다. 2026-11-05 전에는 이미 확인한 값으로 보고 요청하지 않아 "확인 중..."에 멈췄고 저장 버튼이 잠겨, 값을 고치기 전에는 다시 누를 수 없었습니다(응답 없음·500 모두).

### 8-K. 비밀번호를 여러 번 틀려 잠겼을 때

로그인·비밀번호 변경·탈퇴는 비밀번호를 **연속 5번** 틀리면 BE가 잠급니다. 시간이 지나도 풀리지 않고, 비밀번호 찾기 메일로 본인을 확인하고 새로 정해야 풀립니다. 화면은 틀릴 때마다 몇 번째인지 알려 잠기기 전에 조심할 수 있게 합니다(2026-12-17 사용자 결정, [계획](plans/2026-12-17-password-lockout-domestic.md)).

| BE 응답                                                              | 로그인 안내                                                                                | 변경·탈퇴 안내                                                                         |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| 401 + `failedAttempts: 2`·`maxAttempts: 5`                           | "아이디 또는 비밀번호가 일치하지 않아요. 5회 실패 시 로그인이 잠겨요. (2/5)"               | "현재 비밀번호가 일치하지 않아요. 5회 실패 시 비밀번호 변경과 탈퇴가 잠겨요. (2/5)"    |
| 401, 횟수 없음(잠기지 않는 데모 계정)                                | "아이디 또는 비밀번호가 일치하지 않아요."                                                  | "현재 비밀번호가 일치하지 않아요."                                                     |
| 429 `PASSWORD_LOCKED`                                                | "비밀번호를 5회 틀려 로그인이 잠겼어요. 비밀번호 찾기로 새로 정하면 바로 풀려요."          | "비밀번호를 5회 틀려 잠겼어요. 로그아웃한 뒤 비밀번호 찾기로 새로 정하면 바로 풀려요." |
| 429 `RATE_LIMIT_EXCEEDED` + `Retry-After`(같은 네트워크의 시도 많음) | "비밀번호 시도가 많아 잠시 막혔어요. 오후 3시 45분 이후에 다시 시도해주세요."(풀리는 시각) | 해당 없음(IP로 세는 것은 로그인뿐)                                                     |

- 문구는 `ErrorUtil.resolvePasswordMismatchMessage`(401)와 `ErrorUtil.resolvePasswordLimitMessage`(429)가 고릅니다. 횟수와 상한은 응답 값을 그대로 쓰므로 BE가 5를 바꿔도 화면을 고칠 필요가 없습니다.
- 로그인과 변경·탈퇴는 따로 셉니다. 변경·탈퇴 화면은 `signedIn`을 넘깁니다. 비밀번호 찾기로 가는 링크가 로그인 화면에만 있어서 "로그아웃한 뒤"가 든 문구를 씁니다(주소를 직접 열면 로그인한 채로도 열립니다).
- 없는 이메일도 BE가 똑같이 세고 똑같이 답합니다. 안내만 보고 가입된 이메일인지 알 수 없습니다.
- 첫 번째부터 횟수를 보이는 것이 더 낫다고 직접 잰 연구는 찾지 못했습니다. 잠기면 메일을 확인해야 하니 미리 알리자는 사용자 선택입니다.
- 2026-12-17 하루 동안은 15분 5번·하루 100번 제한과 "약 N시간 뒤" 문구였습니다(#757). 저절로 풀리는 것이 국내 안내서와 어긋나 바꿨습니다.
- 잠그는 규칙과 근거는 BE [`docs/TRAFFIC-MANAGEMENT.md`](https://github.com/BAECHAN/link-sphere_BE_NEW/blob/main/docs/TRAFFIC-MANAGEMENT.md) 7-1이 정본입니다.

### 8-L. 쉬운 비밀번호 막기

가입·재설정·변경에서 **새로 정하는** 비밀번호가 추측하기 쉬우면 막습니다(2026-12-17). 이미 쓰고 있는 비밀번호는 쉬워도 그대로 로그인됩니다.

| 막는 것                                               | 예                        | 국내 안내서가 든 것                                     |
| ----------------------------------------------------- | ------------------------- | ------------------------------------------------------- |
| 같은 글자 3개 이상 연속                               | `aaa97x5!`                | 반복 문자(KISA)                                         |
| 3글자 이상 덩어리가 바로 반복                         | `135135a!`                | 반복 문자(KISA)                                         |
| 숫자·알파벳·키보드 줄에서 이어지는 4글자(거꾸로 포함) | `blue1234!`, `Qwer97!!`   | 연속 숫자·키보드 연속(KISA, ISMS-P)                     |
| 이메일 앞부분(4글자 이상)을 포함                      | `hong@…`의 `Hong97!!`     | 아이디와 비슷한 것(KISA, ISMS-P)                        |
| 흔한 단어에 숫자·특수문자만 붙임                      | `password1!`, `P@ssw0rd!` | 사전 단어, 앞뒤에만 붙인 숫자, 비슷한 글자로 바꿈(KISA) |

- 근거는 [KISA 패스워드 선택 및 이용 안내서](https://www.kisa.or.kr/2060305/form?postSeq=2)(2019), [ISMS-P 인증기준 안내서](https://isms-p.or.kr/ntcn/rcsrm/selectGnrlRcsrmList.do)(2023.11, 인쇄 쪽 94), 개인정보의 안전성 확보조치 기준 [안내서](https://pipc.go.kr/np/cop/bbs/selectBoardArticle.do?bbsId=BS217&mCode=G010030000&nttId=12611)(2026.11, PDF 153쪽)입니다. 3글자·4글자 같은 경계와 단어 목록은 **우리가 정한 값**입니다.
- 판정은 `PasswordUtil.isWeak`, 단어와 글자 줄은 `src/entities/auth/config/auth.const.ts`에 있습니다. BE `PasswordStrengthPolicy`가 같은 규칙으로 최종 판단합니다. 한쪽을 바꾸면 다른 쪽과 두 테스트의 예시 표를 함께 고칩니다.
- 네 조건을 다 채운 순간 체크리스트 위에 "추측하기 쉬운 비밀번호예요. 연속된 글자, 이메일, 흔한 단어는 피해주세요."가 뜹니다. 채우는 중에는 아직 끝나지 않은 입력이라 알리지 않습니다.
- 이메일이 들어간 비밀번호는 가입(같은 폼의 이메일 칸)과 변경(로그인한 계정의 이메일) 화면이 입력 중에 알립니다. 재설정 화면은 메일 링크만 들고 있어 누구의 이메일인지 모르므로, 서버가 400 `WEAK_PASSWORD`로 거절한 뒤에 알립니다. 폼 훅이 `passwordFeedback.markWeakPassword()`로 칸에 같은 문구를 띄우고, 값을 고치면 사라집니다.
- 유출된 비밀번호 목록과의 대조는 하지 않습니다(§11 항목 7).

---

## 9. 검증 결과

`src/shared/api/client.test.ts`(1378줄, 최상위 `describe` 3개)가 게이트 B와 OAC 대응 헤더
로직을 검증합니다.

**`describe('ApiClient — 인증 오류 처리')`**(`:73-1194`, 16 Case)가 게이트 B를 케이스별로
검증합니다:

| Case             | 시나리오                                                      | 확인하는 것                                                                                                                                                                                |
| ---------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1 (`:107-172`)   | 액세스 만료, 리프레시 유효                                    | 재시도 1회 성공, 토스트·이동 없음(`:170` `navigate` 미호출 단언)                                                                                                                           |
| 1-1 (`:177-218`) | 동시에 두 요청이 401 `TOKEN_EXPIRED`                          | refresh는 1번만 호출(리더-팔로워 큐잉), 두 요청 모두 재시도 성공                                                                                                                           |
| 1-2 (`:224-258`) | refresh 성공 후 재시도한 요청도 다시 `TOKEN_EXPIRED`          | refresh를 다시 호출하지 않고 인증을 정리한 뒤 `SessionExpiredError`로 끝남, 로그인 페이지로 보내지 않음(§11 항목 1 재시도 상한)                                                            |
| 1-3 (`:266-355`) | refresh가 끝난 뒤 늦게 도착한 401 `TOKEN_EXPIRED`             | refresh는 1번만, 늦은 요청은 갱신된 토큰으로 바로 재시도, 두 요청 모두 성공·이동 없음(§8-B)                                                                                                |
| 2 (`:360-450`)   | 액세스·리프레시 둘 다 만료(refresh 401, it 4개)               | 인증 정리 + `SessionExpiredError`. 공개 화면은 그대로 두고 만료 토스트, 보호 화면은 그 주소 그대로 로그인 창, 공개 화면이어도 쓰는 중이면 로그인 창(§8-I). 응답을 못 받은 등록의 키는 남김 |
| 2-3 (`:456-499`) | refresh가 401이 아닌 이유로 실패(5xx·오프라인, it 2개)        | 로그인을 그대로 두고 리더·대기 요청 모두 그 에러(`ApiError`·`NetworkError`)로 끝남(§8-B)                                                                                                   |
| 2-1 (`:505-534`) | 동시에 두 요청이 401 + refresh 실패                           | refresh 1번, 리더·대기 요청 모두 `SessionExpiredError`, 만료 안내 1번(§11 항목 3)                                                                                                          |
| 2-2 (`:541-580`) | 만료로 정리한 뒤 늦게 도착한 401 `TOKEN_EXPIRED`              | refresh를 다시 부르지 않고 `SessionExpiredError`, 정리·안내는 1번뿐(§8-B)                                                                                                                  |
| 3 (`:585-601`)   | 토큰 없이 요청(`NOT_LOGGED_IN`)                               | 인증 정리 + 로그인 리다이렉트                                                                                                                                                              |
| 4 (`:606-619`)   | 토큰을 실었는데 무효(`INVALID_TOKEN`)                         | 로그인 만료로 보고 그 자리에 둔 채 `SessionExpiredError`(§8-I)                                                                                                                             |
| 4-1 (`:625-641`) | 로그인이 풀린 채 그 화면에 머무는 중 `NOT_LOGGED_IN`          | 로그인 페이지로 보내지 않고 `SessionExpiredError`로 조용히 끝남(§8-I)                                                                                                                      |
| 5 (`:646-697`)   | 403 WAF 차단 vs 앱이 낸 정상 `ACCESS_DENIED`                  | `EDGE_BLOCKED`로 오분류 안 됨(it 2개)                                                                                                                                                      |
| 6 (`:699-709`)   | 응답을 못 받음(오프라인·연결 끊김)                            | `fetch` reject를 `NetworkError`로 바꿔 던짐                                                                                                                                                |
| 7 (`:716-910`)   | 요청을 보낸 뒤 인증 세대가 바뀜(it 7개)                       | refresh·재시도·로그인 이동 없이 `SessionChangedError`, 대기 요청도 함께, 방금 한 로그인 유지(§8-B)                                                                                         |
| 8 (`:917-1076`)  | refresh 쿠키 주인이 다른 회원(409 `SESSION_MISMATCH`, it 5개) | refresh에 원 요청 토큰, 이 탭만 로그아웃·세션 플래그 유지·안내 1번, 늦게 온 같은 토큰 401도 재실행 없음(§8-B)                                                                              |
| 9 (`:1084-1193`) | localStorage에 못 쓰는 탭에서 같은 탭 계정 전환(it 3개)       | 늦은 401·`NOT_LOGGED_IN`·refresh 대기 모두 `SessionChangedError`, 새 계정 재시도·로그인 삭제·토큰 덮기 없음(§8-B)                                                                          |

Case 8은 `apiClient`를 직접 불러 전역 에러 핸들러를 거치지 않습니다. 그래서 **SESSION_MISMATCH 로그아웃과 전역
에러 토스트가 겹치지 않는지**는 `src/shared/api/session-mismatch-toast.test.ts`가 따로 검증합니다 — 전역 핸들러가 붙은
실제 `queryClient`로 mutation을 실행해, 보호 경로가 아니고 활성 쿼리가 없을 때도 안내만 뜨고 에러 토스트는 뜨지
않는지 봅니다. `applySessionMismatch`의 유예 창(§8-B "유예 창은 경로와 상관없이 엽니다")을 빼면 실패합니다.

Case 9의 줄 선 mutation 쪽(같은 탭 계정 전환 뒤 차례가 온 mutation을 보내지 않음)은
`src/shared/lib/react-query/config/mutation-auth-epoch.test.ts`가 검증합니다. 줄에서 기다리는 사이 로그인이 만료된
경우(`SessionExpiredError`)도 같은 파일이 봅니다.

**로그인 만료로 끝난 mutation이 실패 토스트를 띄우지 않는지**는 `src/shared/api/session-expired-toast.test.ts`가
검증합니다 — 위와 같이 실제 `queryClient`로 `meta.errorMessage`가 붙은 mutation을 실행해, 정리 직후의 실패와 유예 창이
닫힌 뒤 늦게 도착한 실패(Case 2-2 경로) 모두 에러 토스트가 0번인지 봅니다. `error-toast.ts`의 만료 분기를 빼면
실패합니다.

**`describe('ApiClient — 요청 헤더 (CloudFront OAC 대응)')`**(`:1202-1353`, 6 Case) —
2026-09-29 OAC 전환(FE Phase 6, `docs/plans/2026-09-29-oac-lockdown.md`)으로 추가됨,
401 처리와는 무관한 별개 관심사라 최상위 `describe`를 분리했습니다:

| 시나리오(`it()` 제목)                                                        | 확인하는 것                                                           |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `토큰이 있으면 Authorization 대신 X-Access-Token 헤더로 보낸다`              | `Authorization` 대신 `X-Access-Token` 헤더, `Authorization` 헤더 없음 |
| `JSON 바디가 있으면 x-amz-content-sha256 헤더에 바디의 SHA256 해시를 싣는다` | `x-amz-content-sha256`에 바디의 SHA256 해시                           |
| `FormData 바디에는 x-amz-content-sha256 헤더를 붙이지 않는다`                | `x-amz-content-sha256` 헤더 자체를 생략                               |
| `바디 없는 POST(예: refresh)에도 빈 문자열의 해시를 싣는다`                  | 빈 문자열의 고정 해시값(`e3b0c442...`)을 그대로 실음                  |
| `로그인 엔드포인트는 X-Access-Token 헤더를 붙이지 않는다`                    | `isAuthEndpoint` 목록은 `X-Access-Token` 헤더를 붙이지 않음           |
| `refresh 요청에는 X-Access-Token을 그대로 싣는다 - ...`                      | refresh에는 `X-Access-Token`을 그대로 실음(BE 회원 확인용)            |

**동시 401 요청이 refresh를 정확히 1번만 내는지**는 Case 1-1(refresh 도중 도착)과 Case
1-3(refresh가 끝난 뒤 도착)이 함께 검증합니다. **refresh 실패 시 대기 중인 팔로워 요청들의
운명**은 Case 2-1이 고정합니다(§11 항목 3·4).

게이트 A(`ProtectedRoute`)는 `src/app/routes/ProtectedRoute.test.tsx`가 화면 분기 자체(스피너/리다이렉트/모달 조건)를 검증합니다. §8-A의 사실("게이트 A는 만료돼 보이는 토큰이 있어도 미리 refresh를 호출하지 않는다")도 여기 고정돼 있습니다.

**로그인이 풀려도 쓰던 화면에 두기(§8-I)**는 아래가 함께 고정합니다(2026-10-28).

| 테스트                                                                                                                                                                                                                                  | 확인하는 것                                                                                                                                                                                                                                                                                                                                |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/app/routes/ProtectedRoute.test.tsx`의 `describe('ProtectedRoute - 로그인이 풀린 채 그 화면에 둠')`(it 9개)                                                                                                                         | 피드로 보내지 않고 화면 유지·복귀 콜백 없음(만료·다른 탭 로그아웃 모두), 쓰는 중이 아니면 창을 닫을 때 피드로(창이 뜬 직후 페이지를 다시 그리기 전에 닫아도), 쓰는 중이면 이탈 확인창 → "취소"면 그 자리에 남고 다시 묻지 않음, "나가기"면 피드, 다시 로그인하면 이어 씀                                                                   |
| `src/shared/utils/auth.util.test.ts`의 `applySessionExpired`(`:193-315`)·`reflectSignOutFromElsewhere`(`:502-629`)·`useAuthStore.leaveSignedOutInPlace`(`:631-649`)·`AuthUtil.leaveSignedOutInPlace`(`:651-690`)·`applySessionMismatch` | 화면 종류·저장 중·쓰는 중에 따른 로그인 창/토스트 분기, 캐시 처리, 표시를 내리는 조건, 공개 화면에서 쓰는 중 `SESSION_MISMATCH`면 등록을 비우고 `/post`(쓰는 중이 아니면 그 자리)                                                                                                                                                          |
| `src/app/hooks/useLeaveOnMemberChange.test.tsx`                                                                                                                                                                                         | 그 자리에 둔 채 쓰던 중 다른 회원으로 로그인하면 등록을 비우고 `/post`(공개·보호 화면 모두), 보호 화면이면 쓰는 중이 아니어도 `/post`. 같은 회원·비로그인에서 처음 로그인·공개 화면에서 쓰는 중이 아닐 때·평소 로그아웃 뒤 비로그인으로 새로 쓴 글은 그대로                                                                                |
| `src/widgets/layout/navbar/hooks/useDelayedLogout.test.tsx`                                                                                                                                                                             | 쓰지 않을 때는 묻지 않음, 쓰는 중이면 확인창 → "계속 쓰기"면 아무것도 안 함, 확인하면 등록을 비우고 로그아웃(공개 화면은 직접 `/post`, 보호 화면은 로그아웃이 보냄)                                                                                                                                                                        |
| `src/shared/hooks/useUnsavedChangesGuard.test.tsx`의 "로그인이 풀린 상태" `describe`                                                                                                                                                    | 로그아웃 상태여도 `signedOutInPlace` 동안에는 이탈을 막음                                                                                                                                                                                                                                                                                  |
| `src/entities/auth/hooks/useAuthEpochSync.test.tsx`                                                                                                                                                                                     | 쓰는 중에 다른 탭이 로그아웃하면 이동 없이 로그인 창, 다른 탭의 로그인을 받아들이려다 다른 계정이라 거절되면 공개 화면에서도 쓰던 글을 버리고 `/post`                                                                                                                                                                                      |
| `useCreatePost`·`useUpdatePost`·`useCreateComment`·`useUpdateComment`의 테스트                                                                                                                                                          | 로그인이 풀린 채 누르면 요청 없이 그 이유의 로그인 창(댓글 등록은 기존 가드 테스트), 로그아웃된 동안 폼 안 안내가 보이고 다시 로그인하면 사라짐, 보내는 사이 만료되면 입력을 남김, 글 수정은 다시 불러와도 고치던 값을 덮지 않고 다른 글로 바뀌면 덮음                                                                                     |
| `src/entities/auth/hooks/useSignedOutNotice.test.ts`                                                                                                                                                                                    | 로그인이 풀린 채 남아 있고 쓴 내용이 있으면 안내(만료·다른 탭 로그아웃 모두), 쓴 내용이 없거나 다시 로그인했거나 평소 로그아웃이면 없음                                                                                                                                                                                                    |
| `src/widgets/layout/login-dialog/ui/LoginDialog.test.tsx`                                                                                                                                                                               | 이유(`loginDialogReason`)에 따른 제목·설명                                                                                                                                                                                                                                                                                                 |
| `e2e/session-expired.spec.ts`의 "로그인 만료"(3개)                                                                                                                                                                                      | `TOKEN_EXPIRED` + refresh 401 — 공개 화면에서 보기만 하던 중 토스트 → [로그인]으로 다시 로그인, 공개 화면 댓글 저장 중 로그인 창 → 되돌린 입력으로 다시 등록, 보호 화면(`/post/submit`) 등록 중 로그인 창 → 입력한 그대로 등록                                                                                                             |
| `e2e/auth-tab-sync.spec.ts`의 "쓰는 중에 다른 탭에서 로그아웃"(7개)                                                                                                                                                                     | 글 등록·댓글에서 그 자리에 로그인 창 → 같은 계정이면 이어서 등록, 로그아웃된 동안 폼 안 안내가 보이고 로그인하면 사라짐, 창을 닫으면 이탈 확인창(글 등록) 또는 그 자리에 남고 다른 메뉴로 갈 때 이탈 확인창(댓글), 창을 닫고 등록을 누르면 보내지 않고 같은 창이 다시 뜨고 로그인한 뒤 등록, 다른 계정이면 묻지 않고 `/post`(글 등록·댓글) |
| `src/app/hooks/useRestoreOverlayAfterSignIn.test.tsx`                                                                                                                                                                                   | 같은 회원이면 창을 다시 열고 다른 회원이면 버림, 새로 받기 전의 계정으로는 정하지 않음, 로그인 창이 닫히기를 기다림, 계정을 끝내 못 받으면 버림                                                                                                                                                                                            |
| `e2e/overlay-unsaved.spec.ts`의 "창에 글을 쓰는 중에 로그인이 풀릴 때"                                                                                                                                                                  | 창 세 곳에서 같은 회원이면 창과 글이 돌아오고 이어서 보낼 수 있음, 다른 회원이면 `/post`, 로그인하지 않고 떠나려 하면 물음, 다른 화면으로 가려다 [계속 쓰기]를 고르면 로그인 창이 닫힘                                                                                                                                                     |
| `src/entities/auth/hooks/useAuthGuard.test.tsx`                                                                                                                                                                                         | 로그인이 풀린 채 쓰던 화면에 남아 있으면 action 없이 그 이유의 로그인 창, `resumeAfterLogin`이면 창을 연 뒤에도 재개 액션을 싣는다                                                                                                                                                                                                         |
| `e2e/logout.spec.ts`의 "쓰는 중에 로그아웃"(2개)                                                                                                                                                                                        | 댓글을 쓰는 중이면 먼저 묻고 고른 대로 처리, 글 등록 화면에서는 이탈 확인 없이 `/post`                                                                                                                                                                                                                                                     |

**앱을 열 때 만료 안내(§8-C)**는 아래가 고정합니다(2026-10-29).

| 테스트                                                                                 | 확인하는 것                                                                                                                               |
| -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `src/entities/auth/hooks/useAuth.test.tsx`의 `describe('restoreAuthWithResult')`       | refresh 성공 `'restored'`, 401 거절 `'expired'`, 5xx·네트워크 실패와 응답에 토큰 없음 `'failed'`. 실패면 어느 쪽이든 로그아웃             |
| `src/entities/auth/hooks/useAppInitialization.test.tsx`                                | 플래그 + 401 거절이면 만료 안내 토스트, 네트워크 실패면 띄우지 않음                                                                       |
| `src/shared/utils/auth.util.test.ts`의 `notifySessionExpiredOnStart`(`:317-386`)       | 공개 화면이면 토스트와 기본 로그인 창 버튼(이미 열려 있으면 엔트리를 더 쌓지 않음), 보호 화면·로그인·가입 화면이면 띄우지 않음            |
| `src/shared/utils/auth.util.test.ts`의 "만료 안내 — 로그인 창이 열린 동안"(`:388-500`) | 로그인 창이 열리면 토스트를 닫고 로그인 없이 닫으면 다시 띄움, 다시 로그인했거나 X로 닫았으면 안 띄움, 창이 열린 채 만료되면 닫힐 때 띄움 |
| `e2e/toast-over-modal.spec.ts`                                                         | 모달·확인창·드롭다운 메뉴 위에서 토스트의 X가 눌리고 모달·메뉴가 닫히지 않음, 만료 안내가 로그인 모달 동안 숨었다가 돌아옴                |
| `src/shared/utils/error.util.test.ts`의 `describe('ErrorUtil.isRefreshRejected')`      | 401만 만료, 5xx·429·`NetworkError`는 아님                                                                                                 |
| `e2e/session-expired.spec.ts`의 "앱을 열 때 로그인 만료"(2개)                          | 공개 화면은 토스트 → [로그인]이 기본 로그인 창 → 로그인하면 토스트가 닫힘, 보호 화면은 토스트 없이 `/post` + 기본 로그인 창               |

**인증이 바뀌는 사이 첫 로딩 중이던 조회(§8-H)**는 아래가 고정합니다(2026-11-11). e2e 5건은 수정 전 코드에서 실패하는
것을 먼저 확인했고, 단위 테스트 중 "다시 요청한다·올린다·풀린다"를 단정하는 것은 그 수정을 빼면 실패합니다(직접 확인).

| 테스트                                                                                                           | 확인하는 것                                                                                                                                                                                                                          |
| ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `e2e/auth-tab-sync.spec.ts`의 "인증이 바뀌는 사이 첫 로딩 중이던 조회"(4개)                                      | 받아들인 뒤 만료 응답 → 새 토큰으로 다시 요청해 글이 보임(갱신·재전송 없음), 받아들이기 전 만료 응답 → 오류 문구가 떴다가 풀림, 로그아웃 반영 전 만료 응답 → 풀리고 비로그인으로 글이 보임, 이 탭 로그인 → 로그인한 상태로 다시 요청 |
| `src/entities/auth/hooks/useAuthEpochSync.test.tsx`(3개)                                                         | 받아들이면 첫 로딩 중이던 조회를 취소하고 새 토큰으로 다시 요청, 에러 캐시를 리셋한 **뒤에** 반영 횟수를 올림, 받아들이기가 실패해 로그아웃 처리로 끝나도 공개 화면이면 올림                                                         |
| `src/shared/utils/auth.util.test.ts`의 `reflectSignOutFromElsewhere`(끝 3개)                                     | 공개 화면이면(쓰는 중이어도) 캐시를 비운 **뒤에** 반영 횟수를 올림, 보호 화면이면 올리지 않음                                                                                                                                        |
| `src/shared/ui/elements/AsyncBoundary.test.tsx`(4개)                                                             | 에러 화면이 떠 있을 때 반영하면 풀고 다시 그림(`onReset` 1회), 다시 그려도 실패하면 에러 화면으로 돌아옴, 호출부 `resetKeys`는 그대로 동작, 에러가 없으면 다시 마운트하지 않음                                                       |
| `src/entities/auth/api/auth.queries.test.ts`의 "로그인하는 순간 첫 로딩 중이던 조회는 취소…"                     | 늦게 온 비로그인 응답이 화면에 남지 않고 로그인한 상태로 다시 요청                                                                                                                                                                   |
| 같은 파일의 "로그인하면 에러 캐시를 리셋한 뒤에 반영 횟수를 올린다…"                                             | 이 탭 로그인 성공 때 에러 캐시를 리셋한 **뒤에** 반영 횟수를 올림                                                                                                                                                                    |
| `e2e/post-detail-not-found.spec.ts`의 "비로그인으로는 볼 수 없는 글의 안내가 떠 있을 때 그 자리에서 로그인하면…" | 404 안내가 풀리고 토큰을 실은 요청이 한 번 더 나가 글이 보임, `noindex` 메타가 내려감                                                                                                                                                |

게이트 D는 두 호출부의 테스트 커버리지가 다릅니다. `useCreateComment.test.tsx`의 "이메일 미인증 계정이면…"이
`emailVerified: false` 케이스(안내 토스트, `createComment` 미호출)를 검증하지만,
`useCreatePost.test.tsx`(#308부터 존재)에는 이 케이스가 없어 같은 게이팅 로직(`useCreatePost.ts`의 `submitPost`)은
테스트되지 않습니다 — §11 항목 5 참고.

---

## 10. 시행착오 — "만료 토큰을 그대로 통과시킨다" 오진 (2026-09-09)

### 무엇을 관찰했나

§8-A의 코드를 읽고, "`ProtectedRoute`가 만료된 토큰을 갱신 없이 그대로 통과시킨다"고 정확히 관찰했습니다. 이 관찰 자체는 맞습니다.

### 무엇을 놓쳤나

관찰을 "버그"로 결론 내리기 전에 두 가지를 확인하지 않았습니다:

1. **다른 레이어에 이미 방어가 있는지.** `client.ts`의 반응형 인터셉터(§8-B)가 실제 API 요청 시점에 이미 완전히 처리하고 있었습니다. 만료 토큰으로 보호 페이지에 들어가도, 그 화면이 데이터를 그리려면 반드시 API를 호출하고, 그 요청이 401을 받으면 인터셉터가 조용히 refresh하고 재시도합니다. 사용자는 왕복 1회가 늘어나는 것 외에 아무것도 못 느낍니다.
2. **그 방어가 이미 테스트로 고정돼 있는지.** `client.test.ts` Case 1(`:107-172`, 오진 이전부터 있던 기존 테스트)이 정확히 이 시나리오("액세스 토큰 만료 + 보호된 요청" → 재시도 성공, 이동 없음)를 검증하고 있었습니다.

### 어떻게 정정했나

`docs/DECISIONS.md`의 2026-07-25 항목("`ProtectedRoute`의 대기는 필수다")을 다시 읽어, 게이트 A가 애초에 **성능 최적화(첫 페인트 차단 제거)의 짝으로 도입된 화면 분기 장치**이지 보안 장치가 아니라는 설계 의도를 확인했습니다. `client.ts`를 전문 정독해 게이트 B의 존재와 범위를 파악하고, `client.test.ts`로 그 동작이 이미 검증돼 있음을 확인한 뒤 결론을 뒤집었습니다.

### 일반화되는 교훈

> 한 레이어에서 "방어가 없어 보인다"를 발견하면, **그 방어가 다른 레이어에 있는지부터 확인한다.** 특히 (i) 클라이언트 로컬 상태만 읽는 게이트는 원래 보안 장치가 아닐 수 있고, (ii) 실제 인증은 보통 요청 경로(transport 레이어)에 있으며, (iii) 그 경로에 이미 테스트가 있다면 그것이 의도의 1차 증거다. 설계 결정 기록([`docs/DECISIONS.md`](DECISIONS.md))에 그 코드가 왜 그 모양인지 이미 적혀 있는 경우가 많다 — 코드를 더 파기 전에 문서를 먼저 확인하면 오진 한 라운드를 통째로 아낄 수 있다.

이 레포에는 같은 유형의 선례가 이미 두 건 있습니다 — [`docs/DECISIONS.md`](DECISIONS.md)의 "DevTools 에뮬레이션 아티팩트였다"(2026-08-07) 항목과 "근거 있는 결정인 것처럼 설명했다 — 잘못이었다" 항목. 오진 → 재검증 → 정정은 이 레포에서 반복돼 온 정상적인 워크플로우입니다.

### 후속 — 근본 원인 제거 (2026-09-29)

2026-09-09의 결론("게이트 A의 사전 검증은 아무 일도 하지 않는다, Gate B가 실질적
방어선이다")은 맞았지만, 그 "아무 일도 안 하는" 코드(`isVerifying` 상태 +
`AuthUtil.isTokenExpired` + `restoreAuth()`-on-mount)를 실제로 지우지는 않았습니다.
문서-코드 동기화 감사 중 이 지점을 다시 짚어보니, 이후 BE #42(JWT 폐지 → 불투명
세션 토큰)로 상황이 더 나빠져 있었습니다:

- `isTokenExpired`는 `token.split('.')`로 점 구분자를 세는 JWT 파싱 로직이었는데,
  불투명 토큰(`SecureToken.generate()`, 43자, 점 없음)에 대해 `parts.length < 2`에
  걸려 **항상 `true`를 반환**했습니다.
- 그 결과 `isVerifying`의 lazy initializer(`!!accessToken && isTokenExpired(accessToken)`)는
  §5에서 설명한 "이미 로그인한 상태로 보호 그룹에 처음 진입"할 때마다 **항상**
  `true`로 초기화됐습니다 — 2026-09-09 조사 당시 가정했던 "가끔 만료에 가까울
  때만" 발동하는 게 아니라, 진입할 때마다 매번이었습니다.
- `restoreAuth()`의 early return(`accessToken && isAuthenticated`) 덕분에 실제
  네트워크 요청은 여전히 0회였지만, `isVerifying → setIsVerifying(false)` 한 사이클이
  React 렌더를 최소 한 틱 지연시켜 `CenteredSpinner`가 매번 짧게 깜빡였습니다 — 순수
  UX 리그레션이고 보안·기능 영향은 없었습니다.

2026-09-09의 결론을 뒤집는 게 아니라 그대로 밀어붙인 조치입니다: "이 게이트가
아무 일도 하지 않는다"가 사실이라면, 아무 일도 하지 않는 코드를 유지할 이유가
없습니다. `ProtectedRoute.tsx`에서 `isVerifying` 상태·effect를 통째로 제거해
`isAuthResolved` 대기만 남겼고, 그 결과 프로덕션 코드에서 유일한 호출부를 잃은
`AuthUtil.isTokenExpired`와 그 전용 테스트(`auth.util.test.ts`의
`describe('AuthUtil.isTokenExpired', ...)`)도 함께 삭제했습니다. §5·§7·§8-A를
이 상태에 맞춰 갱신했습니다. `ProtectedRoute.test.tsx`의 "[설계]" 테스트는
남겨뒀습니다 — 이제는 "early return이 있어서 refresh를 안 부른다"가 아니라
"애초에 그런 시도 자체를 안 한다"는, 더 강한 형태로 같은 결론을 지키는
회귀 가드입니다.

### 후속 — 공개 조회는 401을 주지 않았다 (2026-10-20)

위 "무엇을 놓쳤나" 1번의 전제("그 요청이 401을 받으면 인터셉터가 조용히 refresh")는 로그인이 필요한 API에서만
맞았습니다. 새로고침 없이 하루쯤 둔 피드 탭에서 "나만 볼 수 있는" 칩(`?filter=isPrivate`)을 누르자, 비공개 글이
있는데도 빈 목록이 떴습니다. 새로고침하면 정상이었습니다.

- **경로**: 메모리의 access 토큰은 1시간이면 만료되지만, 이 앱은 만료를 미리 확인하지 않고 그대로 `X-Access-Token`에
  싣습니다(§8-A 결론). BE `SessionAuthenticationFilter`는 만료 토큰에 `exception` 속성만 남기고 통과시키고, `GET /post`가
  `permitAll`이라 401 진입점까지 가지 않았습니다. 요청은 비로그인으로 처리됐고, 비로그인 + `isPrivate`는 항상 거짓
  조건이라 200 + 빈 페이지가 왔습니다. 401이 아니니 게이트 B는 refresh를 부르지 않았고, `isAuthenticated`는 계속
  `true`였습니다.
- **함께 틀어지던 것**: 다른 범위 칩(북마크한·좋아요한·내가 작성한)은 비로그인이면 조건이 무시돼 전체 공개 피드가
  떴고, 기본 피드에서 내 비공개 글이 빠지고, 내 비공개 글 상세는 404가 났습니다. 다른 탭이 refresh를 돌려 이 탭의
  토큰이 폐기된 경우도 같은 경로였습니다(BE는 폐기 토큰도 `TOKEN_EXPIRED`로 판정).
- **재현**: 운영에서 가짜 `X-Access-Token`을 붙인 `GET /api/post?filter=isPrivate`는 200 빈 목록, 같은 토큰으로
  `/api/auth/account`는 401이었습니다.
- **수정 (BE [#104](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/104))**: 세 공개 GET 경로는 토큰 없이 오면
  지금처럼 허용하고, 토큰을 냈는데 만료·무효면 401 `TOKEN_EXPIRED`/`INVALID_TOKEN`을 줍니다. FE 코드는 바꾸지
  않았습니다 — 게이트 B가 그대로 갱신 후 재요청합니다. refresh도 만료된 탭은 피드를 다시
  불러올 때 로그인 화면으로 갑니다(전에는 비로그인 피드를 보여줬습니다). 계획과 기각한 대안(FE 사전 갱신, 쿼리
  키에 인증 상태 추가)은 BE `docs/plans/2026-10-20-public-get-expired-token-401.md`에 있습니다.
- **그 뒤 — 토큰 없는 범위 필터도 401 (2026-11-24, BE [#227](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/227))**:
  위 수정은 "토큰을 냈는데 만료·무효"만 다뤘고, 토큰을 아예 내지 않은 요청은 범위 필터가 있어도 200이었습니다
  ("함께 틀어지던 것"과 같은 답 — 조건이 무시된 전체 공개 피드나 빈 목록). 이제 토큰 없이 `isMyPosts`·`isPrivate`·
  `isBookmarked`·`isLiked`를 보내면 BE가 401 `NOT_LOGGED_IN`으로 거절합니다. 화면은 로그아웃 상태에서 그 요청을
  보내지 않습니다 — 꺼진 범위 칩을 누르면 로그인 창이 뜨고, 주소에 필터가 남아 있으면 목록 자리에 로그인 안내가
  뜹니다(§5 게이트 C, [SEARCH.md](./SEARCH.md) §5. 칩을 켠 채 로그아웃하는 순간의 재요청 한 건만 예외이고 같은
  절에 적었습니다). 토큰 없는 일반 피드·상세·댓글 조회가 200인 것은 그대로입니다(2026-11-24 운영에 토큰 없는 요청
  3건으로 확인).
  계획은 [`plans/2026-11-23-login-only-filter-chips.md`](./plans/2026-11-23-login-only-filter-chips.md)에 있습니다.

교훈은 위 "일반화되는 교훈"의 반대 방향입니다 — 다른 레이어의 방어에 기대기로 했다면, **그 방어가 발동하는 조건(여기서는 401)이 모든 경로에서 실제로 만들어지는지**도 확인해야 합니다.

### 후속 — 인증이 바뀌는 사이 첫 로딩 중이던 조회 (2026-11-11)

같은 교훈이 한 번 더 나왔습니다. 고친 내용은 §8-H "인증이 바뀌는 사이 첫 로딩 중이던 조회"에 있고, 여기는 경위입니다.

- **어떻게 찾았나**: `SessionChangedError`가 화면에 어떻게 보이는지 경로별로 캡처하다가(모킹 브라우저), 글 상세의 첫
  요청이 이 에러로 끝나면 오류 문구만 남고 풀리지 않는 것을 봤습니다.
- **무엇을 놓쳤나**: 2026-10-14 수정은 "조회는 §8-H 동기화가 새 인증으로 다시 불러온다"를 전제로, 조회를 재시도하지
  않고 조용히 끝냈습니다(`retry-policy.ts`·`error-toast.ts`의 주석). 그 전제는 **이미 데이터를 든 조회**에서만
  맞았습니다. 받아들이기의 `invalidateQueries()`는 데이터 없이 진행 중인 조회를 다시 부르지 않고, 에러 경계는 캐시가
  리셋돼도 풀리지 않습니다. 당시 e2e는 이미 그려진 피드에서 좋아요(쓰기)만 봤습니다.
- **순서가 둘이었다**: 처음 재현한 것은 "받아들인 뒤 만료 응답"뿐이었고, 취소만 넣으면 풀렸습니다. 계획 단계에서 설치본
  소스를 읽다 반대 순서(받아들이기 전 만료 응답)에서는 취소할 요청이 이미 없다는 것을 찾았습니다. 한쪽만 고치면 다른
  쪽이 남습니다.
- **구현 중 찾은 것**: 로그아웃 반영에도 같은 가장자리가 있었습니다(공개 화면, 반영 전 만료 응답). 순서를 강제로 만들어
  재현한 뒤 같은 PR에서 보완했고(같은 날 사용자 결정), 스토어 값 이름을 받아들이기 전용에서 `authSyncedCount`로
  넓혔습니다.
- **녹화를 확인하다 찾은 것**: 이 탭 로그인에는 반대쪽이 남아 있었습니다. 첫 로딩 중이던 조회는 취소로 풀렸지만, 로그인
  **전에 이미 실패해** 떠 있던 화면(비로그인으로 연 내 비공개 글의 404 안내)은 로그인해도 그대로였습니다. 이번 변경이
  만든 것이 아니라 그 전부터 있던 동작입니다. 재현 테스트를 먼저 쓰고 로그인 성공에도 `markAuthSynced()`를 넣었습니다
  (같은 날 사용자 결정, §8-E).
- **e2e에서 겪은 것 두 가지**
  - 다른 탭을 열어 둔 채 끝나면 테스트마다 정리에 약 5초가 더 걸렸습니다. Playwright 1.64.0은 실패 때만 스크린샷을
    남기는 설정(`only-on-failure`)이면 컨텍스트를 닫으며 모든 페이지를 5초 제한으로 임시 촬영하는데
    (`node_modules/playwright/lib/index.js:597-659`), 뒤에 깔린 채 방금 다시 그려진 작업 탭이 글꼴 로딩을 기다리다 그
    제한을 다 썼습니다(트레이스: 본문 1.7초, `context` 정리 5.1초. `DEBUG=pw:api` 로그에 "waiting for fonts to load"만
    있음). 다른 탭을 닫아 없앴습니다.
  - 그런데 **앱을 띄운** 다른 탭을 닫자, 그 탭이 보내던 요청(`/auth/account`·`/post?size=10`·`/common/category-option`)이
    모킹을 벗어나 dev 프록시까지 나갔습니다(반복 실행에서 `http proxy error … ECONNREFUSED` — `.env.test`가 운영 주소를
    덮어써 운영에는 닿지 않음, [`TESTING.md`](./TESTING.md)). 다른 탭은 localStorage에 값만 쓰면 되므로 앱을 띄우지 않는
    같은 출처의 빈 문서로 바꿨습니다. 그 뒤 10회 반복(40건)에서 프록시 오류는 0건이었습니다.

### 별건 — 제출 뒤 위 칸 fill이 확인 칸에 들어갔다 (2026-10-29, e2e)

위 오진과는 무관한, §8-G 확인 칸 e2e의 흔들림 기록입니다. 앱 버그가 아니라 테스트의 타이밍 문제였습니다.

- **증상**: #452 CI의 [e2e job](https://github.com/BAECHAN/link-sphere_FE_NEW/actions/runs/40856586719/job/123388971276)에서
  `e2e/signup.spec.ts`의 "확인 칸에 불일치가 뜬 뒤 위 비밀번호를 고쳐 같아지면 바로 일치로 바뀐다(제출 전·후 모두)"가
  첫 시도에 실패했습니다(재시도로 통과해 flaky — CI는 이것도 실패로 칩니다, `docs/TESTING.md` "CI 연동"). 실패
  스냅샷에서 비밀번호 칸은 `TestPass1!` 그대로였고 확인 칸이 `TestPass1?TestPass1?`였습니다 — 비밀번호 칸에 넣으려던
  글자가 확인 칸 끝에 붙었습니다.
- **원인**: 두 라이브러리의 동작이 겹쳤습니다(둘 다 설치본 소스로 확인).
  - react-hook-form 7.71.0은 검증에 실패한 제출에서 첫 에러 칸(여기서는 확인 칸)에 포커스를 주고, `setTimeout`으로 한
    번 더 줍니다(`node_modules/react-hook-form/dist/index.esm.mjs:2205-2206`, `_focusError(); setTimeout(_focusError);`).
  - Playwright 1.64.0의 `fill`은 비밀번호 칸에서 ① 페이지 안에서 칸에 포커스를 주고 전체 선택한 뒤 ② 따로
    `keyboard.insertText`로 **지금 포커스가 있는 칸**에 글자를 넣습니다(`node_modules/playwright-core/lib/coreBundle.js:21550-21554`).
  - 테스트는 제출 뒤 불일치 문구가 보이자마자 위 칸을 `fill`했습니다. RHF의 두 번째 포커스 타이머가 ①과 ② 사이에 돌면
    포커스가 확인 칸으로 돌아가 ②가 거기에 입력합니다. 사용자는 클릭과 타이핑 사이에 이 틈이 없어 영향이 없습니다.
- **재현(직접 측정)**: 이 테스트 본문을 옮긴 임시 spec에서 제출 직전부터 지연 0인 `setTimeout`만 80ms로 늦추고
  (`addInitScript`로 `window.setTimeout` 감쌈), `fill`을 `selectText()` → 대기 → `keyboard.insertText()`로 나눠 틈을
  고정했습니다. CPU 10배 감속(45회)이나 고정 지연(30회)만으로는 재현되지 않았습니다.

  | 제출 뒤 대기                             | 결과(각 5회)                                                 |
  | ---------------------------------------- | ------------------------------------------------------------ |
  | 없음(수정 전)                            | 5회 모두 실패, CI와 같은 값                                  |
  | 확인 칸 포커스만 기다림                  | 5회 모두 실패 — 첫 포커스가 동기라 이 단언은 곧바로 통과한다 |
  | 확인 칸 포커스 + 대기 중인 타이머 비우기 | 5회 모두 통과                                                |
  | (타이머를 늦추지 않으면) 세 경우 모두    | 5회 모두 통과                                                |

- **수정**: 제출 뒤 `await expect(confirmInput).toBeFocused()`로 첫 포커스를 확인하고,
  `page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 0)))`로 RHF가 먼저 예약한 타이머가 돈 뒤에 위 칸을
  채웁니다. 이 대기는 HTML 표준의 타이머 순서 보장에 기댑니다 — "run steps after a timeout"은 _"같은 전역과
  orderingIdentifier를 가진, 이것보다 먼저 시작했고 밀리초가 이것보다 작거나 같은 호출들이 끝날 때까지 기다린다"_
  (번역, [HTML Standard §8.7](https://html.spec.whatwg.org/multipage/timers-and-user-prompts.html#run-steps-after-a-timeout))고
  씁니다. `shouldFocusError: false`로 앱의 첫 에러 포커스를 끄는 방법은 사용자 동작이 바뀌어 택하지 않았습니다.
- **같은 위험이 남은 곳**: `e2e/`에서 검증에 실패한 제출 직후 다른 칸을 `fill`하는 곳은 이 한 군데였습니다.

```mermaid
sequenceDiagram
  participant T as e2e 테스트
  participant P as Playwright fill
  participant R as react-hook-form
  T->>R: 가입 버튼 클릭(검증 실패)
  R->>R: 확인 칸 포커스 + setTimeout(포커스) 예약
  T->>P: 위 비밀번호 칸 fill
  P->>P: ① 위 칸 포커스·전체 선택
  R->>R: 예약한 타이머 실행 → 확인 칸 포커스
  P->>P: ② insertText → 확인 칸에 입력됨
  Note over T,R: 수정 후에는 fill 전에 toBeFocused + setTimeout(0) 대기로 타이머를 먼저 흘려보낸다
```

### 별건 — 로그아웃 안내 창이 ESC를 놓쳤다 (2026-11-01, e2e)

§8-I e2e의 흔들림 기록입니다. 이것도 앱 버그가 아니라 테스트의 타이밍 문제였습니다.

- **증상**: #450이 넣은 `e2e/auth-tab-sync.spec.ts` "쓰는 중에 다른 탭에서 로그아웃"의 두 테스트("로그인 없이 창을 닫고
  계속 쓰다 등록을 누르면…", "글 상세에서 댓글을 쓰다 로그인 없이 창을 닫으면…")가 병합 뒤 CI e2e 25회 중 3회 첫 시도에
  실패했습니다([1](https://github.com/BAECHAN/link-sphere_FE_NEW/actions/runs/41204287399/job/124546182136),
  [2](https://github.com/BAECHAN/link-sphere_FE_NEW/actions/runs/41207906659/job/124556674751),
  [3](https://github.com/BAECHAN/link-sphere_FE_NEW/actions/runs/41275111549/job/124755671309) — 재시도로 통과해 flaky,
  CI는 이것도 실패로 칩니다). 세 번 모두 ESC를 누른 직후 `await expect(dialog).toBeHidden()`에서 로그아웃 안내 창이 그대로
  열려 있었습니다.
- **원인**: Radix 창은 화면에 보인 뒤 렌더가 두 번 더 지나야 ESC를 받습니다(설치본 소스로 확인).
  - `@radix-ui/react-dismissable-layer` 1.1.11은 ESC가 오면 렌더할 때 계산한 자기 순서(`index`)가 맨 위
    (`context.layers.size - 1`)일 때만 창을 닫습니다(`dist/index.mjs:40`, `:59-60`). 자기를 그 목록에 넣는 일은 창 요소가
    생겨 다시 렌더한 뒤의 `useEffect`가 하고(`:77`), 넣은 뒤 알림(`dispatchUpdate`, `:78`·`:94`)으로 한 번 더 렌더해야
    `index`가 맞춰집니다.
  - ESC 핸들러는 `useCallbackRef`로 감싸져 있어 그 렌더 뒤의 `useEffect`에서야 새 `index`를 봅니다
    (`@radix-ui/react-use-callback-ref` 1.1.1 `dist/index.mjs:5-6`).
  - 테스트는 창이 보이자마자 ESC를 눌러 이 틈에 걸리면 ESC가 무시됐습니다. 사람은 창을 보고 ESC를 누르기까지 이 틈보다
    훨씬 오래 걸려 사용자 영향은 없습니다.
- **재현(직접 측정)**: `openWritingAndFeedTabs`에서 쓰는 탭에 CDP `Emulation.setCPUThrottlingRate`(20배)를 걸고 세
  테스트를 `--repeat-each=20 --retries=0`으로 돌렸습니다(로컬, 워커 6개, 한 번에 60회). 감속 때문에 시간 초과도 섞이므로
  "ESC 뒤 창이 안 닫힘"을 따로 셉니다. 시간 초과 건수는 실행마다 기계 부하에 따라 크게 달랐습니다.

  | ESC 전에 기다린 것                   | 실패(60회 중) | 그중 ESC 뒤 창이 안 닫힘 |
  | ------------------------------------ | ------------- | ------------------------ |
  | 창이 보임(수정 전)                   | 42            | 33                       |
  | 창 안으로 포커스가 들어옴            | 24            | 1                        |
  | 창의 `pointer-events: auto`(수정 후) | 1             | 0                        |
  | 같은 조건으로 한 번 더(수정 후)      | 12            | 0                        |

- **수정**: `closeWithEscape` 헬퍼가 창이 보인 뒤 `toHaveAttribute('style', /pointer-events: auto/)`를 기다렸다가 ESC를
  누릅니다. 모달 Dialog에서는 `role="dialog"` 요소가 곧 DismissableLayer이고(`@radix-ui/react-dialog` 1.1.15
  `dist/index.mjs:145`·`:221-223`), 이 인라인 스타일은 `index`가 맞춰진 그 렌더에서 처음 붙습니다(`dismissable-layer`
  `:104`). 앱의 `DialogContent`와 `LoginDialog.tsx:27`은 인라인 스타일을 넘기지 않습니다.
  - 처음 고른 신호인 "창 안으로 포커스가 들어옴"은 한 렌더 이릅니다. `FocusScope`의 자동 포커스는 목록 등록과 같은
    `useEffect` 차례에 일어나고, 위 표의 1건이 그 틈입니다.
  - 남는 틈: 스타일이 붙은 커밋과 그 뒤 `useEffect`(핸들러 갱신) 사이입니다. 측정으로는 잡히지 않았지만, 틈이 아예 없다는
    것을 확인하지는 못했습니다.
  - 정정(2026-12-17): 이 신호는 Radix 1.2.4부터 통하지 않아, 창이 받은 ESC인지 보고 누르는 공용 함수로 바꿨습니다
    ([`E2E-FLAKY.md`](./E2E-FLAKY.md) §9.5).
  - 택하지 않은 것: 닫힐 때까지 ESC를 되풀이(`toPass`)하면, 첫 ESC가 처리됐는데 닫힘 확인이 늦을 때 두 번째 ESC가 그다음에
    뜬 이탈 확인창을 닫습니다. 앱 쪽 수정은 틈이 Radix 안에 있고 사람에게는 드러나지 않아 하지 않았습니다.
- **같은 위험이 남은 곳**: Radix 창이 보이자마자 ESC를 누르는 곳이 `e2e/comment-icon-scroll.spec.ts:254`,
  `e2e/post-detail-back-label.spec.ts:45`, `e2e/reduced-motion.spec.ts:64`에 있습니다. `e2e/dropdown-menu-scroll.spec.ts:97`은
  메뉴 포커스만 기다리고, 그 주석의 "포커스가 있으면 리스너도 붙어 있다"는 맞지만 위와 같이 `index`는 아직일 수 있습니다.
  2026-09-20~11-01 CI 집계에서 이 네 곳이 ESC 단계에서 실패한 적은 없어 이번에는 고치지 않았습니다.
- **재발 방지**: 이 두 테스트는 병합 전 CI에서 한 번만 돌아 흔들림이 드러나지 않았습니다. PR이 직접 바꾼 e2e 스펙을 재시도
  없이 10번 더 돌리는 단계를 넣었습니다(`docs/TESTING.md` "CI 연동").

```mermaid
sequenceDiagram
  participant F as 피드 탭
  participant W as 쓰는 탭 React
  participant L as Radix DismissableLayer
  participant T as e2e 테스트
  F->>W: 로그아웃 알림(storage 이벤트)
  W->>L: 렌더 ① 안내 창을 그림(아직 목록에 없음)
  T->>T: toBeVisible 통과(수정 전에는 여기서 ESC)
  L->>L: 렌더 ② 뒤 useEffect - 목록 등록, 창 안으로 포커스(포커스 확인은 여기서 ESC)
  L->>L: 렌더 ③ index 맞춰짐, pointer-events auto 붙음
  L->>L: 렌더 ③ 뒤 useEffect - ESC 핸들러가 새 index를 봄
  T->>L: ESC(① 또는 ② 직후면 무시된다)
  Note over T,L: 수정 후에는 ③의 pointer-events auto를 확인한 뒤 ESC를 누른다
```

---

## 11. 남은 것

아래는 "버그"라고 단정하지 않고 조사 중 확인한 **사실**만 적습니다.

1. ~~`client.ts`의 `retryCount`가 선언·전달만 되고 상한 검사를 받지 않습니다~~ →
   2026-09-21 수정. `client.ts`의 `handleTokenExpired`에서 `retryCount > 0`이면(이미 한 번 재시도한
   요청이 또 `TOKEN_EXPIRED`를 받으면) refresh를 다시 호출하지 않고 §2의 실패
   경로(`clearAll()` + 영구 pending, 2026-10-28부터는 `SessionExpiredError` + 그 화면에 둔 채 다시 로그인 — 항목 3, §8-I)로 합류하도록 가드를 추가했다. 재현 테스트:
   `client.test.ts`의 "Case 1-2: refresh 성공 후 재시도한 요청도 다시
   TOKEN_EXPIRED".
2. ~~`/auth/refresh` 요청 자체가 만료된 `Authorization` 헤더를 달고 나갑니다~~ →
   2026-09-21 BE 소스 확인 결과 **무해함이 확정됨**. BE
   `domain/auth/jwt/JwtAuthenticationFilter.kt`는 permitAll 여부와 무관하게 모든
   요청에 걸리지만, 만료된 토큰을 만나면 `request.setAttribute("exception", ...)`만
   하고 예외를 삼킨 뒤 필터체인을 그대로 통과시킨다. 게다가
   `domain/auth/AuthController.kt`의 `refresh` 핸들러는 `@CookieValue("refreshToken")`만
   받고 `Authentication` 파라미터 자체가 없어 그 헤더를 아예 읽지 않는다. 이
   항목이 원래 갖고 있던 "BE 소스가 이 레포에 없어 미검증"이라는 전제가
   해소됐다 — `client.ts`의 `isAuthEndpoint`에 `/auth/refresh`를 추가할
   필요는 없다.

   **2026-09-29 갱신**: FE Phase 6(CloudFront OAC 대응)에서 FE가 보내는 헤더가
   `Authorization` 대신 `X-Access-Token`으로 바뀌었다 - 위 문단의 "만료된
   Authorization 헤더" 서술은 "만료된 X-Access-Token 헤더"로 읽으면 된다. BE
   필터도 `SessionAuthenticationFilter.kt`로 교체됐음을 이번에 직접 읽어
   확인했다(구 `JwtAuthenticationFilter.kt`는 더 이상 없음) - `request.setAttribute("exception",
...)`로 예외를 삼키고 체인을 그대로 통과시키는 동작은 동일하게 유지되고
   있어 위 결론은 그대로 성립한다. `AuthController.kt`의 `refresh` 핸들러
   부분은 이번에 다시 확인하지 않았다 - 2026-09-21 시점 확인 내용을 그대로
   신뢰한다.

   **2026-10-05 재확인**: BE `AuthController.kt`의 `refresh` 핸들러는 지금
   `@CookieValue(REFRESH_COOKIE_NAME)`(쿠키명 `__Host-refreshToken`)만 받고 여전히
   `Authentication` 파라미터가 없다 - 위 결론은 그대로 성립한다.

   **2026-10-15 갱신 — 이제 헤더가 필요하다**: BE의 refresh 회원 확인(§8-B "쿠키 주인이 다른 회원이라 갱신이
   거절될 때")이 배포된 뒤로는 refresh 핸들러가 이 `X-Access-Token`을 읽어 쿠키 주인과 같은 회원인지 확인한다.
   "무해하다"가 아니라 **필요한 헤더**가 됐으므로 `/auth/refresh`를 `isAuthEndpoint`에 넣으면 안 된다 — 넣으면
   확인이 조용히 꺼진다(`client.test.ts` "요청 헤더" 그룹이 고정). 리더의 refresh는 스토어 토큰 대신 원 요청이
   보낸 토큰을 직접 싣는다.

   **2026-10-20 갱신 — 공개 조회는 이제 삼키지 않는다**: 필터가 만료 토큰을 삼키는 동작은 그대로라 `/auth/refresh`에
   대한 위 결론도 그대로다. 다만 같은 동작 때문에 `GET /post`·`/post/{id}`·`/post/{id}/comment`가 만료 토큰에 401 대신
   비로그인 결과를 줬고, BE [#104](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/104)부터 이 세 경로는 401을
   준다(BE `SecurityConfig.kt`의 `exception` 속성 규칙, 경위는 §10 "후속 — 공개 조회는 401을 주지 않았다").

3. **refresh 실패 시 대기 중이던 팔로워 요청들이 영구 pending으로 남았습니다.** `client.ts`의
   `handleTokenExpired` catch 블록(`this.refreshSubscribers = []`)이 `refreshSubscribers`를 콜백 호출 없이 비웠고,
   리더 자신도 같은 catch에서 영구 pending Promise를 반환했습니다(`return new Promise(() => {})`).
   **2026-10-12 정리**: 동작은 그대로 두고 이유를 catch 블록 주석으로 남겼습니다 — reject하면
   진행 중이던 mutation마다 전역 핸들러가 실패 토스트를 띄우는데(`error-toast.ts`의
   `resolveErrorToast`), 그 순간 `clearAll()`이 로그인 화면으로 이동시키고 있어 토스트만
   겹칩니다.
   **2026-10-28 해소.** 리더·대기 요청 모두 `SessionExpiredError`로 끝내고(`expireSession`), 그 에러는 전역 핸들러와
   직접 토스트를 띄우는 곳 모두에서 조용히 넘깁니다(§8-B "만료로 끝낸 요청은 실패로 끝납니다"). 토스트가 겹칠
   걱정 없이 끝낼 수 있게 되면서, 화면에 남은 폼이 "저장 중"에 멈추거나 댓글 등록이 비운 입력을 되돌리지 못하던
   문제도 함께 사라졌습니다. 계기는 로그인이 만료돼도 쓰던 글을 잃지 않게 하는 작업이고([`plans/2026-10-28-session-expiry-draft-preservation.md`](./plans/2026-10-28-session-expiry-draft-preservation.md)),
   같은 날 화면을 떠나지 않고 그 자리에서 다시 로그인하는 흐름(§8-I)까지 들어왔습니다. 같은 계획의 쓰던 글 보관·복원
   단계(Phase 2)는 진행하지 않기로 했습니다([`plans/2026-10-28-keep-writing-in-place.md`](./plans/2026-10-28-keep-writing-in-place.md),
   [`docs/DECISIONS.md`](DECISIONS.md) 2026-10-28 항목). 동작은 `client.test.ts` Case 1-2·2·2-1이 고정합니다.
4. **동시 401 큐잉(리더-팔로워 메커니즘)의 테스트 공백** — **2026-10-12 해소.** Case 1-1(refresh
   도중 도착, 성공 경로), Case 1-3(refresh가 끝난 뒤 늦게 도착), Case 2-1(refresh 실패
   경로)이 각각 고정합니다(§9 표).
5. **게이트 D(§8-F)의 클라이언트 사전 체크는 `useCreateComment`에만 테스트가 있고
   `useCreatePost`엔 없습니다.** `useCreateComment.test.tsx`의 "이메일 미인증 계정이면…"이 `emailVerified:
false` 케이스(요청 미전송, 안내 토스트)를 검증하지만, `useCreatePost.test.tsx`(#308부터
   존재)에는 `emailVerified: false` 케이스가 없어 동일한 게이팅 로직
   (`useCreatePost.ts`의 `submitPost`)은 어느 쪽으로도 고정돼 있지 않습니다.
6. **비밀번호 입력 피드백(§8-G)의 스크린리더 낭독은 실제 스크린리더로 확인하지 않았습니다.**
   jsdom 테스트는 `aria-describedby`·`aria-live`·항목별 "충족/미충족" 문구가 붙는지까지만 봅니다.
   체크리스트 상태가 바뀔 때 낭독이 과한지(Chromium은 `aria-describedby` 대상을 live
   region처럼 읽는다는 보고가 있음 — 2026-09-30 조사의 Adrian Roselli 글, 재인용), 비어 있을 때
   `sr-only`인 live 문구 줄이 제대로 읽히는지는 VoiceOver 등으로 실측이 필요합니다. 과하면 항목
   문구를 입력이 멈춘 뒤에만 바꾸는 디바운스를 검토합니다.
7. **유출된 비밀번호 목록과 대조하지 않습니다.** 개인정보의 안전성 확보조치 기준 안내서(2026.11)는 쉬운 비밀번호와 함께 유출된
   비밀번호를 제한하는 것을 예로 듭니다. 쉬운 것은 막지만(§8-L) 유출된 것은 외부 서비스에 물어봐야 해서 넣지 않았습니다
   (2026-12-17 [계획](plans/2026-12-17-password-lockout-domestic.md)). 최소 길이와 문자 조합은 국내 예시(2종류를 섞어 8자)보다
   엄격한 지금 규칙(3종류를 섞어 8자)을 유지합니다(같은 날 사용자 결정). 2026-12-16에 적었던 "NIST에 맞춰 최소 길이와 문자 섞기를
   다시 정한다"는 국내 기준을 먼저 보기로 하면서 하지 않기로 했습니다.
8. **탭 사이의 refresh는 FE에서 조율하지 않습니다.** `isRefreshing`은 탭마다 따로인 메모리
   값이고, 액세스 토큰도 탭마다 메모리에만 있습니다(`auth.store.ts`, persist 없음). 그래서:
   - 두 탭이 **같은 순간** refresh하면(새 탭 여러 개를 연달아 열기·탭 복원 — 새 탭은 열릴
     때마다 `useAppInitialization`이 refresh한다) 같은 refresh 쿠키가 두 번 제시됩니다.
     **2026-10-12 해소(BE)**: 예전엔 BE가 진 쪽을 재사용으로 보고 계열 전체를 폐기해 모든 탭이
     로그아웃됐습니다(운영에서 동시 refresh 2개로 `[200, 401]` 재현). 이제 BE가 회전된 지
     10초 안의 재사용은 같은 계열로 새 토큰을 하나 더 발급합니다(배포 후 같은 시험에서
     `[200, 200]`). 근거·보안 트레이드오프는 BE `docs/plans/2026-10-12-refresh-reuse-leeway.md`.
   - 한 탭이 refresh한 순간 다른 탭에서 이미 재시도 중이던 요청(`retryCount` 1)은, 그
     탭의 토큰이 바뀌지 않았으므로 §8-B의 첫 분기를 타지 못하고 재시도 상한에 걸릴 수
     있습니다(코드 추적으로 확인, 재현 테스트는 없음). BE 유예와 무관하게 남아 있습니다.

   **정정(2026-10-12)**: 처음엔 FE에서 [Web Locks API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API)로
   refresh를 탭 사이에서 줄 세우면 된다고 적었는데, 그것만으로는 부족했습니다. 뒤 탭의 refresh가
   앞 탭이 방금 받은 토큰이 든 세션 행을 폐기해, 앞 탭에서 재시도 중이던 요청이 위 두 번째
   항목처럼 상한에 걸릴 수 있습니다. 또 새 탭의 부트스트랩 refresh(`authApi.refresh()`)는
   `handleTokenExpired`를 거치지 않습니다. 그래서 서버 쪽 유예로 풀었습니다 —
   [Okta](https://developer.okta.com/docs/guides/refresh-tokens/main/)(grace period 기본 30초)·
   [Supabase](https://supabase.com/docs/guides/auth/sessions)(reuse interval 기본 10초)도 같은
   방식입니다.

9. **갱신 뒤 재시도는 대기 요청을 한꺼번에 내보냅니다.** 리더의 재시도와 `notifySubscribers`가 같은
   tick에 돌아, 토큰 만료 중에 쌓인 요청들이 같은 순간 서버에 닿습니다. 2026-10-13 좋아요를 연타한
   토글 요청 두 개가 이렇게 동시에 재시도돼 BE가 500을 냈습니다. **큐는 그대로 두고 대상 단위로
   풀었습니다** — RFC 9110 §15.5.2는 401을 _"요청이 적용되지 않았다"_ (번역,
   [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.2))는 뜻으로 정의해 재시도
   자체는 정당하고, 문제는 같은 대상에 대한 비멱등 요청이 겹친 것이었기 때문입니다. 좋아요는 상태
   지정형 `PUT`/`DELETE`로 바꾸고 같은 대상의 요청을 `scope`로 한 줄로 세웠습니다
   ([`FE-ARCHITECTURE.md`](./FE-ARCHITECTURE.md) §11 "같은 대상의 연속 mutation"). 다른 비멱등
   요청(글 작성 등)이 같은 식으로 겹쳐도 되는지는 그 기능에서 따로 봐야 합니다.

   함께 **`clearAll`이 mutation 캐시도 비웁니다.** 응답이 늦거나 오지 않는 요청의 pending mutation은 GC로도
   지워지지 않아 같은 `scope`의 다음 요청을 그 뒤에 묶습니다(당시 근거였던 위 3번의 영구 pending은 2026-10-28 해소)
   (`auth.util.ts`의 `clearQueriesWithoutRefetch`, `auth.util.test.ts`가 고정). 로그인 만료는 2026-10-28부터 `clearAll`을
   거치지 않아 mutation 캐시를 비우지 않지만, 만료로 끝난 요청은 리더·대기 요청 모두 `SessionExpiredError`로 끝나
   pending으로 남지 않습니다(§8-B).

10. **다른 탭에서 계정이 바뀐 순간 진행 중이던 요청은 새 계정으로 재실행될 수 있습니다**(2026-10-14 설계
    검토에서 확인). 옛 토큰으로 나간 요청이 `TOKEN_EXPIRED`를 받으면 `handleTokenExpired`가
    공유 쿠키(이미 새 계정의 것)로 갱신해 그 요청을 다시 보냅니다(`client.ts`의 `handleTokenExpired`). §8-H의
    동기화가 다른 탭의 로그아웃·로그인을 즉시 반영해 이 구간을 "이벤트 순간 진행 중이던 요청"으로 줄였지만
    없애지는 못했습니다.
    **2026-10-14 해소.** 요청마다 그 토큰이 속한 인증 세대를 기억해 두고, 401 때 저장된 세대가 달라져 있으면
    갱신·재시도·로그인 화면 이동 없이 `SessionChangedError`로 끝냅니다(§8-B "인증 세대가 바뀐 뒤 돌아온 401").
    같은 `scope`로 줄 서 있던 mutation은 차례가 왔을 때 누른 순간의 세대와 비교해 보내지 않고 끝냅니다. 같은 수정으로 두 가지가 함께
    고쳐졌습니다 — 같은 탭에서 로그아웃한 순간 진행 중이던 요청이 `/post`로 옮겨진 사용자를 `/auth/login`으로
    다시 보내던 것, 인라인 로그인 직전에 비로그인으로 보낸 요청의 `NOT_LOGGED_IN`이 방금 한 로그인을 지우던 것.
    수정 전 코드로 먼저 재현한 뒤 고쳤습니다(`client.test.ts` Case 7, 탭 두 개로는 `e2e/auth-tab-sync.spec.ts` —
    수정을 끄면 원 요청이 다시 나가 실패하는 것도 확인, 계획
    [`plans/2026-10-14-session-changed-guard.md`](plans/2026-10-14-session-changed-guard.md)).
    **감수한 것**: 다른 탭에서 **같은 계정으로** 다시 로그인한 순간 진행 중이던 요청도 실패로 끝납니다(전에는
    회복됐습니다). 토큰이 불투명해 같은 계정인지 가릴 수 없고, 사용자가 다시 누르면 됩니다.
    **시행착오**: 처음엔 세대 변경을 반영할 때(§8-H) mutation 캐시를 비워 줄 선 mutation을 버렸습니다. 그러면
    실행은 안 되지만 끝나지도 않아, 그 결과를 기다리던 북마크 폴더 대화상자(한 행을 누른 동안 대화상자 전체를
    잠금, `useBookmarkFolderSelect.ts`의 `pendingKey`)가 닫을 때까지 잠긴 채 남을 수 있었습니다(코드 추적).
    query-core에는 줄 선 mutation을 실행하지 않고 끝내는 공개 API가 없어(5.90 `mutation.ts`의 공개 메서드는
    `setOptions`·`addObserver`·`removeObserver`·`continue`·`execute`뿐), 버리는 대신 실행될 때 보내지 않고
    실패하게 바꿨습니다(같은 날 사용자 결정 "보완 후 병합"). 실패로 끝나니 롤백도 원래 규칙(마지막 요청에서만)대로
    돕니다.
    **서버 쪽 보완 — 2026-10-15 해소.** 세대 확인은 이 브라우저의 모든 탭이 세대를 쓸 때만 작동해, 업데이트 전
    번들 탭·localStorage 쓰기 실패가 남았습니다. 또 §8-H의 "새 세션 받아들이기"가 같은 사람이라고 가정해, 다른
    계정이면 화면을 그대로 둔 채 조용히 그 계정이 되는 것을 이때 찾았습니다. 이제 refresh가 원 요청이 보낸 토큰을
    실어 보내고, BE가 쿠키 주인과 다른 회원이면 409 `SESSION_MISMATCH`로 거절합니다(§8-B "쿠키 주인이 다른 회원이라
    갱신이 거절될 때", 계획 [`plans/2026-10-15-drift-ci-and-refresh-guard.md`](plans/2026-10-15-drift-ci-and-refresh-guard.md)).
    **정정 — 같은 탭은 BE 확인에 닿지 않았다(2026-10-16 해소).** 위 서버 보완은 다른 탭의 계정 변경만 막았습니다.
    localStorage에 못 쓰는 탭이 **같은 탭에서** 로그아웃하고 다른 계정으로 로그인하면, 옛 토큰 요청의 `TOKEN_EXPIRED`는
    "늦게 도착한 401" 분기로 refresh 없이 새 계정 토큰으로 재시도돼 BE 확인을 거치지 않았습니다. 비로그인 요청의
    `NOT_LOGGED_IN`이 방금 한 로그인을 지우는 것, 줄 선 mutation이 새 계정으로 나가는 것, refresh 대기 중이던 응답이 새
    로그인을 덮는 것도 같은 원인입니다. 네 가지를 수정 전 코드로 재현한 뒤(`client.test.ts` Case 9,
    `mutation-auth-epoch.test.ts`), 세대에 메모리 탭 안 세대를 더해 고쳤습니다(§8-B "localStorage에 못 쓰는 탭", 계획
    [`plans/2026-10-16-in-tab-auth-epoch.md`](plans/2026-10-16-in-tab-auth-epoch.md)).
    **감수 사항 완화는 보류**: BE가 같은 회원인지 알려 주므로 위 "같은 계정으로 다시 로그인한 순간 진행 중이던 요청도
    실패"를 풀 수도 있지만 하지 않았습니다 — 세대가 바뀐 뒤에도 갱신을 시도하려면 BE가 "확인했다"를 알리는 계약이
    더 필요하고(토큰이 없거나 행이 없으면 확인을 건너뛰므로 200이 "같은 회원"을 뜻하지 않음), 같은 탭의 받아들이기와
    refresh가 겹치며, 줄 선 요청은 보내기 전에 BE에 물을 수 없어 여전히 실패하고, Case 7을 다시 써야 합니다.
    **새 `scope` mutation·재전송 mutation**: `mutationFn` 첫 줄에 같은 확인(`assertMutationAuthEpochUnchanged(context)`)을 넣어야
    합니다. 빠뜨리면 ESLint `custom-query-rules/scope-mutation-auth-epoch`(`scripts/lib/scope-mutation-auth-epoch-rule.js`,
    #397)가 error로 막습니다 — 옵션을 변수·스프레드로 넘기면 못 잡습니다([`FE-ARCHITECTURE.md`](./FE-ARCHITECTURE.md)
    §11 "같은 대상의 연속 mutation" 6번). BE 확인은 헤더를 보내야 작동하는 정합성 장치라 보안 경계가 아닙니다.

11. **로그인이 풀려도 쓰던 화면에 두기(§8-I)의 남은 한계**(2026-10-28, 코드 추적으로 확인 — 따로 표시한 것 말고는 재현
    테스트 없음):
    - **"나중에 이어 쓰기"는 없습니다.** 화면을 떠나지 않게 할 뿐 글을 보관하지 않으므로, 이탈 확인창에서 "나가기"를
      고르거나 다른 계정으로 바뀌거나 직접 로그아웃을 확인하면 그 글은 사라집니다(쓰던 글 보관 안을 폐기한 대가,
      [`docs/DECISIONS.md`](DECISIONS.md) 2026-10-28).
    - **공용 PC**: 다른 탭에서 일부러 로그아웃해도, 쓰던 탭에는 로그인 창 뒤로 그 글이 보인 채 남습니다(쓰는 중일 때만).
      전에는 보호 화면이면 `/post`로 옮기며 사라졌습니다. 창을 닫아도 이탈 확인창을 거쳐야 화면을 떠납니다.
    - **로그인이 풀린 순간 확인창이 열려 있으면 그 확인창은 취소됩니다.** 로그인 창이 대신 뜹니다(2026-12-31 사용자 결정). 전에는
      확인창만 닫히고 로그인 창이 열리지 않았습니다. 새 창을 여는 이동을 이탈 확인 가드가 막았기 때문입니다.
    - **폰의 폴더 이름 창에 쓰던 이름은 되살리지 않습니다.** 로그인 창에 자리를 내주며 사라집니다(등록부의 `whenSignInNeeded: 'close'`).
      닫을 때도 묻지 않는 창이라 되살리는 대상에 넣지 않았습니다.
    - **로그인 창 엔트리 주소에는 해시가 빠집니다.** 같은 `pathname+search`를 push하므로 `#comment-<id>`로 들어온 화면이면
      창이 열린 엔트리에는 해시가 없습니다. 창을 닫으면 `navigate(-1)`로 해시가 있던 원래 엔트리로 돌아갑니다.
    - **다른 계정으로 로그인한 직후의 이동이 겹칩니다.** 로그인 창이 닫히며 부르는 `navigate(-1)`과
      `useLeaveOnMemberChange`의 `/post` replace가 같은 때 일어납니다. `e2e/auth-tab-sync.spec.ts`의 "창에서 다른 계정으로
      로그인하면…" 테스트가 최종 주소 `/post`와 이탈 확인창이 없는 것을 고정합니다. 두 이동의 순서를 코드로 보장하지는
      않으므로, 이 테스트가 흔들리면 이 겹침부터 봅니다.

12. **인증이 바뀌는 사이 첫 로딩 중이던 조회(§8-H)의 남은 한계**(2026-11-11):
    - **오류 문구가 잠깐 보입니다.** 만료 응답이 반영보다 먼저 오는 순서에서는 반영이 끝날 때까지(받아들이기면 refresh
      한 번이 오가는 동안) 오류 문구가 보였다가 풀립니다. 깜빡임을 없애려면 타이머 재시도나 전용 대기 화면이 필요한데
      둘 다 택하지 않았습니다(§8-H "택하지 않은 것").
    - **보호 화면에서 쓰는 중에 다른 탭이 로그아웃한 경우**에는 그 순간에는 풀지 않습니다. 그 경로는 캐시를 그대로
      두므로(§8-I), 그때 떠 있던 에러 화면이 있다면 로그인 창에서 다시 로그인할 때 풀립니다 — 이 탭 로그인이 에러
      캐시를 리셋하고 횟수를 올립니다(§8-E. 이 경로는 코드 추적만 했고 재현하지 않음).
    - **확인은 모두 모킹 브라우저입니다.** 운영 BE로는 다른 탭 로그인과 만료 응답의 순서를 맞출 수 없어 재현하지
      않았습니다.

---

## 12. 용어 사전

- **게이트 A/B/C/D**: 이 문서(§5)에서 붙인 이름. 코드베이스에 이 명칭 자체는 없습니다.
- **`TOKEN_EXPIRED`**: BE가 액세스 토큰의 유효기간이 지났을 때 주는 코드. "재시도하면 회복 가능"으로 취급됩니다.
- **`INVALID_TOKEN`/`NOT_LOGGED_IN`**: 토큰이 무효이거나(`INVALID_TOKEN`) 아예 없을 때(`NOT_LOGGED_IN`). "이 토큰으로는 회복 불가능"으로 취급됩니다 — 토큰을 실어 보낸 `INVALID_TOKEN`은 로그인 만료라 그 화면에 둔 채 다시 로그인하게 하고(§8-I), 토큰 없이 보낸 `NOT_LOGGED_IN`은 `clearAll()`로 로그인 페이지에 보냅니다(§8-B).
- **`EMAIL_NOT_VERIFIED`**: 이메일 미인증 계정이 글쓰기·댓글쓰기(그리고 글 작성·수정 폼의 링크 미리보기)를 시도했을 때 BE가 주는 403 코드(게이트 D, §8-F). `TOKEN_EXPIRED`/`INVALID_TOKEN`/`NOT_LOGGED_IN`과 달리 401이 아니라 403입니다 — 인증 자체는 됐고 권한(인가)만 없는 상태이기 때문입니다.
- **`isRefreshing`/`refreshSubscribers`**: `client.ts`의 동시 401 처리 상태. 첫 401(리더)만 실제로 refresh를 트리거하고, 그 사이 도착한 나머지(팔로워)는 큐에 쌓였다가 리더의 refresh 완료 후 함께 재시도됩니다. refresh가 끝난 뒤 도착한 401은 큐에 들어가지 않고 `sentToken` 비교로 걸러집니다(§8-B).
- **`sentToken`**: `handleTokenExpired`의 인자. 401을 받은 그 요청이 실제로 실어 보낸 `X-Access-Token` 값입니다. 지금 스토어의 토큰과 다르면 "이 요청을 보낸 뒤 이미 누가 갱신했다"는 뜻이라 refresh 없이 재시도합니다. 리더의 refresh에도 이 값을 실어 BE가 쿠키 주인과 같은 회원인지 확인하게 합니다.
- **`SESSION_MISMATCH`**: refresh에 실린 토큰의 회원과 refresh 쿠키의 회원이 다를 때 BE가 주는 409 코드(§8-B). 새 토큰은 발급되지 않고, FE는 그 탭만 로그아웃합니다.
- **`hasBeenAuthenticated`**: `ProtectedRoute`가 "이 마운트에서 한 번이라도 로그인 상태였는가"를 추적하는 state(`useState`, 렌더 중에 맞춤 — 렌더 중에 읽으므로 ref가 아님). 로그아웃(true였다가 false)과 애초에 비로그인(처음부터 false)을 구분해, 후자만 로그인 모달을 띄웁니다. 로그인이 풀렸지만 그 화면에 두는 경우(만료 등)는 이 값이 아니라 `signedOutInPlace`가 다룹니다.
- **`has-session` 플래그**: 리프레시 토큰이 httpOnly라 존재 여부를 JS가 알 수 없으므로 대신 두는 "세션이 있을 가능성" 힌트. 진짜 인증 상태가 아닙니다.
- **인증 세대(epoch)**: 명시적 로그인·로그아웃마다 바뀌는 localStorage 값(`in:`/`out:` + UUID). 다른 탭과 bfcache로 되살아난 페이지가 "내가 알던 뒤로 인증이 바뀌었는가"를 알아채는 데 씁니다(§8-H).
- **`tokenEpoch`**: 이 탭이 지금 들고 있는 토큰이 속한 인증 세대(메모리). 토큰을 넣고 뺄 때 맞추고, `client.ts`가 요청마다 탭 안 세대와 함께 기억해 401 때 지금 저장된 세대·탭 안 세대와 비교합니다(§8-B).
- **탭 안 세대(`inTabEpoch`)**: 이 탭에서 명시적으로 로그인·로그아웃한 횟수(메모리, `auth-epoch.util.ts`). localStorage에 못 써도 늘어나, 요청이 기억한 값과 다르면 같은 탭에서 계정이 바뀐 것으로 봅니다. refresh로는 바뀌지 않고, 다른 탭의 변화를 보는 `isStale`에는 쓰지 않습니다(§8-B).
- **`signedOutInPlace`**: `useAuthStore`의 값. 로그인이 풀렸지만 쓰던 화면에 그대로 둔 이유(`'expired'` 만료 / `'signedOutElsewhere'` 쓰는 중 다른 탭 로그아웃)와 그 화면의 `pathname`. 이 값이 있는 동안 게이트 A는 화면을 남기고, 세션 무효 401은 조용히 끝나며, 로그아웃 상태여도 이탈 확인창이 동작합니다(§8-I).
- **`applySessionExpired`**: 로그인 만료를 처리하는 `AuthUtil` 메서드. `client.ts`가 refresh 401 거절·토큰을 실은 `INVALID_TOKEN` 때 부릅니다. 화면을 떠나지 않고 로그인 창(보호 화면·저장 중·쓰는 중) 또는 닫을 때까지 남는 토스트(보기만 하던 공개 화면)를 띄웁니다(§8-I).
- **`notifySessionExpiredOnStart`**: 앱을 열 때 지난번 로그인이 끝나 있었으면(플래그가 있는데 refresh가 401로 거절됨) 부르는 `AuthUtil` 메서드. 공개 화면에서만 `applySessionExpired`와 같은 토스트를 띄우고, [로그인]은 기본 로그인 창을 엽니다(§8-C).
- **`restoreAuthWithResult`**: 앱 시작 복원(`useAuth`). 결과를 `'restored' | 'expired' | 'failed'`로 돌려줍니다 — `'expired'`는 refresh 401 거절, `'failed'`는 5xx·오프라인 등. 결과를 불리언으로 돌려주던 `restoreAuth`는 앱 코드에서 쓰는 곳이 없어져 지웠습니다(2026-10-29).
- **`reflectSignOutFromElsewhere`**: 다른 탭의 로그아웃을 이 탭에 반영하는 `AuthUtil` 메서드. 쓰는 중이면 이동 없이 로그인 창을 열고, 아니면 `applySignOutFromElsewhere`(보호 화면이면 `/post`)를 부릅니다(§8-H·§8-I).
- **`loginDialogReason`**: 로그인 창을 여는 history state에 함께 싣는 이유(`signedOutInPlace`의 `reason`과 같은 값). 로그인 창이 이 값으로 제목·설명을 고릅니다(§8-I).
- **`useLeaveOnMemberChange`**: `RootLayout`에서 한 번 호출하는 app 레이어 훅(`src/app/hooks/`). 마지막으로 본 회원 id를 기억했다가 다른 회원으로 바뀌었을 때 쓰는 중이거나 보호 화면이면 이탈 확인 등록을 모두 비우고 `/post`로 보냅니다. 그 자리에 두지 않은 로그아웃(평소 로그아웃 등)이면 기억한 회원을 놓습니다(§8-I).
- **`SessionExpiredError`**: 로그인 만료로 끝낸 요청의 에러(`common.type.ts`). 재시도하지 않고 어떤 실패 토스트도 띄우지 않습니다. 폼은 이 에러를 받으면 입력만 남기고 끝냅니다. 폼 안 안내는 `useSignedOutNotice`가 상태를 보고 띄웁니다(§8-B·§8-I).
- **`useSignedOutNotice`**: 로그인이 풀린 채 쓰던 화면에 남아 있고 쓴 내용이 있는 동안 폼 안 안내 문구를 돌려주는 훅(`entities/auth/hooks/useSignedOutNotice.ts`). 다시 로그인하면 `null`이라 안내가 사라집니다(§8-I).
- **`SessionChangedError`**: 요청을 보낸 뒤 인증 세대가 바뀌어 일부러 처리하지 않고 끝낸 요청의 에러(`common.type.ts`). 재시도하지 않고, 사용자가 누른 동작에만 안내 토스트를 띄웁니다(§8-B).
- **`authSyncedCount`·`markAuthSynced`**: `useAuthStore`의 값과 그 값을 1 올리는 함수. 화면을 떠나지 않고 인증이 바뀐 횟수입니다(다른 탭의 로그인·로그아웃을 이 탭에 반영, 이 탭 로그인). `AsyncBoundary`가 `resetKeys` 끝에 더해, 바뀌기 전에 실패해 떠 있던 에러 화면을 풀고 바뀐 인증으로 다시 그립니다. 캐시 처리 뒤에 올립니다(§8-H "인증이 바뀌는 사이 첫 로딩 중이던 조회").
- **첫 로딩 중이던 조회**: 요청은 나갔는데 아직 한 번도 데이터를 받지 못한 조회(글 상세를 여는 중 등). `invalidateQueries()`가 다시 부르지 않아 취소가 따로 필요합니다(§8-H).
- **bfcache**: 뒤로/앞으로 이동 때 떠났던 페이지를 메모리(JS 상태 포함)째 복원하는 브라우저 기능. 복원되면 `pageshow` 이벤트의 `persisted`가 `true`입니다.
- **reward early, punish late**: 입력 검증 시점 원칙(§8-G). 맞는 쪽으로 가는 변화는 즉시 알리고, 틀린 것은 입력이 끝난 뒤(칸을 벗어나거나 제출한 뒤) 알린다. 이미 틀렸다고 알린 상태를 고치는 중이면 입력하는 대로 다시 판정한다.
- **latch(확인 칸)**: `usePasswordFieldsFeedback`의 `isConfirmLatched`. 확인 칸에 불일치를 한 번 보여줬다는 표시로, 켜져 있으면 글자 수가 모자라도 매 글자 판정을 이어간다. 일치하거나 확인 칸을 비우면 꺼진다.
- **불투명(opaque) 세션 토큰**: payload에 아무 정보도 담지 않는 무작위 문자열 토큰. BE가
  `SecureToken.generate()`(32바이트 base64url, 43자)로 발급하고 자신의 DB(`member_sessions`
  테이블)로 매 요청마다 진위를 판정합니다. BE PR #42로 JWT(자체 서명 토큰, payload에 `exp`
  등을 담음)를 폐지하고 이 방식으로 전환했습니다 — accessToken·refreshToken 둘 다 이
  방식입니다.

---

## 13. 관련 문서

- [`docs/DECISIONS.md`](DECISIONS.md) 2026-07-25 "첫 로딩: 인증 게이팅 제거, 셸 우선 렌더" — 게이트 A가 지금 형태가 된 배경, `isAuthResolved`·`has-session` 플래그의 설계 근거
- [`docs/DECISIONS.md`](DECISIONS.md) 2026-08-07 "뒤로가기 정책: 오버레이는 히스토리로, 대화상자는 아니다" — 로그인 모달이 히스토리 엔트리로 관리되는 이유, `<Navigate state>` 원자화, `useProtectedNavigate`의 `replace` 이유
- [`docs/DECISIONS.md`](DECISIONS.md) 2026-08-06 "폼 이탈 시 저장하지 않은 내용 보호" — 인증 리다이렉트가 unsaved-changes guard보다 먼저 처리돼야 하는 이유
- [`docs/plans/2026-09-28-auth-hardening.md`](plans/2026-09-28-auth-hardening.md) — JWT 폐지·이메일 인증 게이팅 범위(로그인/읽기 제외, 쓰기만) 등 "확정된 결정들"의 조사 근거 전문
- [`docs/TESTING.md`](TESTING.md) — `client.test.ts`가 왜 존재하고 어떤 스타일로 401 시나리오를 검증하는지
- [`docs/plans/2026-09-30-password-live-feedback.md`](plans/2026-09-30-password-live-feedback.md) — 비밀번호 입력 피드백(§8-G)의 계획 스냅샷: 판단 표, 확인 칸 판정 흐름, 영향 범위
- [`docs/plans/2026-12-17-password-lockout-domestic.md`](plans/2026-12-17-password-lockout-domestic.md) — 연속 5번 잠금(§8-K)과 쉬운 비밀번호 막기(§8-L)의 계획: 국내 기준 대조표, 기각한 대안
- [`docs/DECISIONS.md`](DECISIONS.md) 2026-10-28 "쓰던 글 보관(Phase 2) 대신 로그인이 풀려도 쓰던 화면에 둔다" — §8-I의 대안 비교와 대가
- [`docs/plans/2026-10-28-session-expiry-draft-preservation.md`](plans/2026-10-28-session-expiry-draft-preservation.md) — 로그인 만료 전체 계획(Phase 1 요청 끝내기, Phase 3 만료 UX, Phase 4 앱을 열 때 만료 안내). Phase 2는 폐기
- [`docs/plans/2026-10-28-keep-writing-in-place.md`](plans/2026-10-28-keep-writing-in-place.md) — Phase 2를 폐기하고 다른 탭 로그아웃·회원 변경·직접 로그아웃까지 넓힌 계획
- [`docs/UNSAVED-CHANGES-GUARD.md`](UNSAVED-CHANGES-GUARD.md) — 로그인이 풀린 채 그 화면에 둔 동안에도 동작하는 이탈 확인창
- [`docs/plans/2026-11-11-session-adopt-first-load-recovery.md`](plans/2026-11-11-session-adopt-first-load-recovery.md) — 인증이 바뀌는 사이 첫 로딩 중이던 조회(§8-H)의 계획 스냅샷: 근본 원인 표, 기각한 대안, 영향 범위
