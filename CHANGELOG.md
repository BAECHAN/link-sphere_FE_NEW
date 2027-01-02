# Changelog

이 프로젝트(Link-Sphere FE)의 주요 변경 사항을 기록합니다.

형식은 [Keep a Changelog](https://keepachangelog.com/ko/1.1.0/)를 따르며,
버전 표기는 [유의적 버전(SemVer)](https://semver.org/lang/ko/)을 사용합니다.

각 항목은 `스코프` + 한 줄 요약이며, 배경·구현은 접힌 `배경·구현` 블록에 있습니다.

## [Unreleased]

### Added

- `shared` 단축키 목록을 한눈에 보는 창 추가, 흩어진 단축키를 한곳에 모음
  <details><summary>배경·구현</summary>

  단축키가 여덟 개로 늘었는데 전체를 볼 곳이 없었다. 이제 ⌘/(Windows는 Ctrl+/)를 누르거나 메뉴의 "키보드 단축키"를 누르면 목록이 뜬다. 댓글을 쓰는 중에도 열리고, 닫으면 쓰던 글과 초점이 그대로다. 다른 창이나 메뉴가 열려 있으면 무시한다. 터치 기기에서는 메뉴 항목을 숨긴다. 안에서는 메뉴·검색·댓글·접기가 따로 갖고 있던 키 비교, 화면에 적는 글자, `aria-keyshortcuts`를 단축키 등록부 하나에서 읽게 했고, 키가 겹치면 테스트가 실패한다. 이미 있던 단축키의 동작은 그대로다. Windows 실제 키보드와 Safari·Firefox·네이버 웨일로는 확인하지 못했다. "새로운 기능" 화면에도 올렸다.
  (`shared/shortcut/`(신규), `widgets/layout/shortcut-dialog/`(신규), `shared/ui/elements/ShortcutHint.tsx`(신규), `widgets/layout/navbar/ui/ShortcutDialogMenuItem.tsx`(신규), `widgets/layout/sidebar/ui/Sidebar.tsx`, `widgets/layout/navbar/ui/NavbarSearch.tsx`, `features/comment/create/ui/CommentForm.tsx`, `features/comment/update/ui/CommentEditForm.tsx`, `app/routes/layouts/RootLayout.tsx`, `docs/FE-ARCHITECTURE.md` §32, [PR #946](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/946))

  </details>

- `post` 글 상세에서 올린 날짜 보기
  <details><summary>배경·구현</summary>

  상세에도 목록처럼 "3일 전", "3개월 전"만 나와 언제 올린 글인지 알 수 없었다. 날짜는 1년이 지나야 나왔다. 이제 상세에서는 조회수 옆에 `2026.12.30`이 함께 보인다. 목록 카드와 북마크 목록은 그대로다. 1년 넘은 글은 작성자 이름 옆에 이미 날짜가 나와 더하지 않는다. 등록 시각은 이미 응답에 있어 API는 바뀌지 않았다.
  (`widgets/post/post-card/ui/PostCard.tsx`, `shared/utils/date.util.ts`의 `formatDotted`, `shared/config/whats-new-entries.ts`, `shared/config/whats-new.ts`, [PR #939](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/939))

  </details>

- `shared` 단축키로 메뉴를 열고, ⌘를 누르고 있으면 메뉴에 단축키 보여주기
  <details><summary>배경·구현</summary>

  홈·링크 공유·북마크로 가는 단축키가 없었고, 메뉴를 접는 ⌘B는 화면 어디에도 보이지 않았다. 이제 Mac은 ⌘⌥1·2·3, Windows는 Ctrl+Shift+1·2·3으로 세 메뉴를 연다. ⌘(Windows는 Ctrl)를 0.4초 누르고 있으면 왼쪽 메뉴와 접기 버튼에 더 누를 키가 배지로 뜨고, 떼면 사라진다. 배지는 겹쳐 그려 메뉴의 크기와 자리는 그대로다. 글을 쓰는 중이거나 창·메뉴가 열려 있으면 배지와 이동이 꺼진다. ⌘/Ctrl+숫자는 브라우저가 탭 이동에 써서 피했다. 화면 읽기 프로그램에는 `aria-keyshortcuts`로 알린다. Windows 실제 키보드로는 확인하지 못했다. "새로운 기능" 화면에도 올렸다.
  (`widgets/layout/sidebar/hooks/useSidebarShortcuts.ts`(신규), `widgets/layout/sidebar/ui/Sidebar.tsx`, `shared/config/texts.ts`, `shared/config/whats-new-entries.ts`, `docs/FE-ARCHITECTURE.md` §32, [PR #936](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/936))

  </details>

- `shared` 서버 오류 안내에 오류 번호를 붙여 운영 로그에서 바로 찾게 함
  <details><summary>배경·구현</summary>

  서버에서 오류가 나면 "서버 오류가 발생했어요."만 보여, 어느 요청이었는지 시각으로 어림잡아 로그를 뒤져야 했다. 이제 공용 오류 토스트와 글·댓글 폼의 안내 뒤에 `오류 번호: 163ba7af`가 붙는다. Lambda가 응답에 싣는 요청 번호의 앞 8자리이고, 전체 번호는 콘솔에 남는다. 번호가 오지 않거나 서버 오류가 아니면 문구는 전과 같다. 응답을 못 받은 실패(504·연결 끊김)에는 붙지 않는다. 번호가 요청마다 달라도 같은 조회 실패 안내는 지금처럼 한 장으로 합쳐진다. 번호를 옮겨 적을 수 있게 번호가 붙은 토스트는 4초 대신 8초 떠 있다.
  (`shared/config/const.ts`, `shared/utils/error.util.ts`, `shared/api/client.ts`, `shared/lib/react-query/config/error-toast.ts`, `shared/lib/react-query/config/queryClient.ts`, `entities/post/utils/post.util.ts`, `entities/report/api/report.queries.ts`, `features/comment/create/hooks/useCreateComment.ts`, `features/comment/update/hooks/useUpdateComment.ts`, `docs/FE-ARCHITECTURE.md` §13, [PR #937](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/937))

  </details>

- `auth` 계정 설정에서 모든 기기를 한 번에 로그아웃하기
  <details><summary>배경·구현</summary>

  기기를 잃어버리거나 공용 PC에서 로그아웃을 잊으면 비밀번호를 바꾸는 것 말고는 그 로그인을 끊을 길이 없었다. BE가 로그인을 쓰는 동안 최대 30일까지 잇게 되면서 더 필요해졌다. 계정 설정의 "로그인된 기기"에서 버튼을 누르고 확인하면 이 기기와 관리자 사이트까지 모두 로그아웃된다. 비밀번호는 묻지 않는다. 기존 로그아웃과 달리 서버가 끊은 것을 확인한 뒤에 이 탭을 정리해, 실패했는데 끊긴 것처럼 보이지 않게 했다. "새로운 기능" 화면에도 올렸다.
  (`features/auth/logout-all/`(신규), `entities/auth/api/auth.queries.ts`, `entities/auth/api/auth.api.ts`, `pages/myaccount/MyAccountPage.tsx`, `shared/config/texts.ts`, `shared/config/whats-new-entries.ts`, `docs/AUTH.md` §8-E, [PR #919](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/919))

  </details>

- `shared` 남의 글과 댓글을 운영자에게 신고하기
  <details><summary>배경·구현</summary>

  회원이 문제 있는 글이나 댓글을 알릴 길이 없었다. 이제 로그인하면 남의 글과 댓글의 ⋮에서 "신고하기"를 누르고 이유 아홉 가지 가운데 하나를 골라 보낸다. "내 권리 침해"와 "기타"는 설명(500자)을 꼭 적고, "자살·자해"를 고르면 112·119·109를 먼저 안내한다. 운영자가 관리자 사이트에서 확인하고 결과를 알림함으로 알린다. 글쓴이에게는 누가 신고했는지 알리지 않는다. 처리될 때까지 같은 메뉴가 "신고함"으로 바뀌어 눌리지 않는다. 데모 계정과 이메일 인증 전 회원에게는 창 대신 이유를 알리고, 하루 20건까지다. 이 메뉴 때문에 남의 댓글에도 ⋮가 생겨 좁은 폰에서는 긴 닉네임이 조금 더 잘린다. "새로운 기능" 화면에도 올렸다. 신고와 숨기기를 아홉 개의 PR로 나눈 작업의 마지막이다.
  (`entities/report/`(신규), `features/report/create/`(신규), `widgets/post/post-card/ui/PostCard.tsx`, `widgets/comment/comment-list/ui/CommentItem.tsx`, `app/routes/layouts/RootLayout.tsx`, `shared/config/whats-new-entries.ts`, `docs/POST.md` §5, [PR #909](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/909))

  </details>

- `post` 글 올리는 봇 세 명의 프로필 사진 파일 추가
  <details><summary>배경·구현</summary>

  프론트봇과 일상봇은 사진이 없어 닉네임 첫 글자만 보였다. 링크봇 사진의 빛 색을 보라색과 주황색으로 바꿔 두 봇의 사진을 만들고, 글 카드의 24px에서도 구분되게 셋 다 얼굴을 크게 잘랐다. 512px WebP라 한 장이 25KB 이하다(링크봇 원본은 1.4MB). 화면에는 BE가 회원의 사진 주소를 이 파일로 바꾼 뒤에 보인다. (`public/bots/`, [PR #908](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/908))

  </details>

- `shared` 숨긴 내 글·댓글의 이유를 보고 운영자에게 다시 봐 달라고 하기
  <details><summary>배경·구현</summary>

  곧 운영자가 원칙에 맞지 않는 글과 댓글을 숨길 수 있게 되는데, 쓴 사람이 이유를 알고 되물을 곳이 필요했다. 숨긴 내 글은 카드와 글 위에, 숨긴 내 댓글은 댓글 위와 "내 댓글"에 "나에게만 보여요"와 이유가 보인다. 글 화면에서 숨겨져 있는 동안 한 번 "다시 봐 달라고 하기"를 눌러 이유(500자)를 보내고, 확인 중인지와 운영자의 답을 같은 자리에서 본다. 남에게는 숨긴 글의 주소가 "운영자가 숨긴 포스트예요", 숨긴 댓글이 "운영자가 숨긴 댓글이에요."로만 보인다. 알림함에는 숨김·되돌림·답·신고 결과 알림 아홉 가지가 아이콘과 함께 온다(휴대폰 푸시는 없음). 다시 봐 달라고 했는지 확인하지 못하면 이미 보낸 사람이 또 적지 않게 버튼을 보이지 않는다. 아직 숨기는 화면이 없어 지금 보이는 것은 없다. 신고와 숨기기를 아홉 개의 PR로 나눈 작업의 7번째다.
  (`entities/appeal/`(신규), `features/appeal/create/`(신규), `widgets/post/post-card/ui/PostCard.tsx`, `widgets/comment/comment-list/ui/CommentItem.tsx`, `widgets/comment/my-comment-list/ui/MyCommentCard.tsx`, `widgets/notification/notification-list/`, `pages/post/PostDetailPage.tsx`, `shared/api/generated/`, `docs/POST.md` §5, [PR #905](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/905))

  </details>

- `shared` 어떤 글과 댓글을 숨기는지 알리는 "운영 원칙" 화면
  <details><summary>배경·구현</summary>

  곧 회원이 글과 댓글을 신고할 수 있게 되는데, 무엇을 숨기는지 미리 읽을 곳이 없었다. `/guidelines`에 숨기는 글 여섯 가지, 완전히 지우는 불법촬영물, 신고하면 어떻게 되는지, 다시 봐 달라고 하는 방법, 도움받을 바깥 기관, 기록을 보관하는 기간을 적었다. 로그인하지 않아도 읽는다. 신고하기가 열리기 전이라 아직 메뉴에는 없고 시행일도 보이지 않는다. 글은 첫 로딩에 싣지 않으려고 `TEXTS`가 아닌 파일에 두고, 그 대신 말투를 보는 테스트를 더했다. 신고와 숨기기를 아홉 개의 PR로 나눈 작업의 6번째다.
  (`pages/guidelines/`(신규), `shared/config/guidelines.ts`(신규), `app/routes/AppRoutes.tsx`, `infra/cloudfront-functions/spa-fallback.js`, [PR #901](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/901))

  </details>

- `bookmark` 폰 북마크 첫 화면에서도 폴더 이름으로 거르기
  <details><summary>배경·구현</summary>

  폴더 이름 검색은 저장 창과 데스크톱 사이드바에만 있어, 폴더가 많으면 폰에서는 카드를 여러 화면 내려야 했다. 이제 폴더가 9개 이상이면 "북마크" 제목 오른쪽에 검색칸이 보인다. 치는 동안 전체·최근 저장한 폴더 구획을 숨기고 맞는 폴더만 보인다(미분류는 이름이 맞을 때만). 폴더를 열어 보고 ←로 돌아오면 검색어가 남고, 북마크 화면을 벗어나면 지워진다. "새 폴더"를 누르면 검색어가 이름 칸에 채워지고, 만들면 검색이 풀리며 새 카드까지 내려간다. 목록이 늦게 와도 아래가 밀리지 않게 제목 줄 높이를 40px로 잡아 두어, 폴더가 적은 사람도 제목 줄이 조금 높아진다. 폴더 목록은 이미 한 번에 받으므로 서버 요청은 늘지 않는다. "새로운 기능" 화면에도 올렸다.
  (`widgets/bookmark/folder-nav/ui/MobileBookmarkFolderList.tsx`, `widgets/bookmark/folder-nav/hooks/useMobileBookmarkFolderList.ts`, `widgets/bookmark/folder-nav/ui/BookmarkFolderNameSheet.tsx`, `pages/bookmark/hooks/useBookmarkPage.ts`, `pages/bookmark/BookmarkPage.tsx`, `shared/config/whats-new-entries.ts`, `docs/BOOKMARK.md` §5, [PR #898](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/898))

  </details>

- `post` 어느 글에나 나만 보는 메모를 적고, 카드에서 늘 보기
  <details><summary>배경·구현</summary>

  저장한 글을 저장한 이유로 검색하면 나오지 않았고, 공개 설명·태그에는 개인 사정을 적기 어려웠다. 이제 볼 수 있는 글이면 내 글이든 남의 글이든 나만 보는 메모(200자, 여러 줄)를 적는다. 북마크에 저장한 직후 안내의 [메모 쓰기], 카드 ⋮의 "메모 추가", 카드의 메모 상자가 같은 창을 연다. 내 글은 등록·수정 폼에서도 적을 수 있다. 적은 메모는 새로고침 없이 카드와 상세에 회색 상자로 늘 보이고, 피드와 북마크 폴더에서 그 말로 검색된다. 글자를 비우고 저장하면 지워지고, 링크를 바꿔도 남는다. 다른 회원과 글쓴이에게는 보이지 않는다. 폰에서는 창이 화면 키보드 바로 위에 붙고, 고치던 글이 있으면 바깥을 눌러도 닫히지 않는다. 저장에 실패하면 적은 글이 창에 남는다(로그인이 만료돼 실패하면 로그인 창이 열리고 글은 사라진다). 메모는 글자로만 찾는다("생신"이라고 적은 메모는 "생일"로 나오지 않는다). 이 메뉴 때문에 로그인하면 남의 글 카드에도 ⋮가 생겼다. 등록 버튼이 꺼진 이유 안내도 메모가 길 때는 URL 형식 대신 메모 길이를 알린다. "새로운 기능" 화면에도 올렸다.
  (`features/post/memo/`(신규), `entities/post/api/post.queries.ts`, `entities/post/config/post.contract.ts`(신규), `entities/post/model/post.schema.ts`, `widgets/post/post-card/ui/PostCard.tsx`, `features/bookmark/toggle/hooks/usePostCardBookmarkFolderDialog.ts`, `widgets/bookmark/post-folder-dialog/ui/PostBookmarkFolderDialogHost.tsx`, `features/post/create/ui/CreatePostForm.tsx`, `features/post/update/hooks/useUpdatePost.ts`, `packages/ui/src/elements/form/FormTextarea.tsx`(신규), `packages/ui/src/lib/toast/toast.ts`, `shared/config/whats-new-entries.ts`, `docs/POST.md`, [PR #871](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/871))

  </details>

- `shared` 추가된 기능과 고친 문제를 앱 안에서 보는 "새로운 기능" 화면
  <details><summary>배경·구현</summary>

  새 기능이 생겨도 기존 회원이 알 곳이 앱에 없었다. `CHANGELOG.md`는 개발자가 읽는 글이라 앱에서 볼 수 없고 문장도 어렵다. 이제 프로필 메뉴의 "내 댓글" 아래, 비회원은 로그인 버튼 옆 ⋮ 메뉴에서 "새로운 기능"(`/whats-new`)을 연다. 날짜별로 무엇이 생겼는지 짧게 적고, 써 볼 수 있는 기능에는 그 화면으로 가는 버튼을 둔다. 비회원이 로그인이 필요한 화면의 버튼을 누르면 로그인 창이 먼저 뜬다. 고친 문제는 날짜 아래에 작게 모은다. 아직 안 본 기능이 있으면 메뉴 안 "새로운 기능" 글자 옆에만 점이 뜨고, 화면을 열면 사라진다. 프로필 사진과 ⋮ 버튼에는 점을 두지 않는다. 본 기록은 이 브라우저에만 남아서 기기를 바꾸면 점이 다시 보인다. 고친 문제만 올린 날에는 점이 뜨지 않는다. 하단 탭에 넣지 않은 것은 자주 여는 화면이 아니어서다. 글은 첫 로딩에 싣지 않으려고 `TEXTS`가 아닌 파일에 두고, 메뉴는 최신 기능의 id 하나만 읽는다. 앞으로 글을 올리는 순서는 `changelog-release` skill에 있다. 계획은 [`docs/plans/2026-12-23-whats-new.md`](docs/plans/2026-12-23-whats-new.md).
  (`pages/whatsnew/`(신규), `shared/config/whats-new-entries.ts`(신규), `shared/config/whats-new.ts`(신규), `shared/utils/whats-new.util.ts`(신규), `widgets/layout/navbar/ui/WhatsNewMenuItem.tsx`(신규), `widgets/layout/navbar/ui/Navbar.tsx`, `app/routes/AppRoutes.tsx`, `infra/cloudfront-functions/spa-fallback.js`, [PR #868](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/868))

  </details>

- `post` 글 카드의 작성자 이름을 누르면 그 사람이 쓴 글만 검색
  <details><summary>배경·구현</summary>

  남의 글을 보다가 그 사람의 다른 글을 보려면 검색창에 `#닉네임`을 직접 쳐야 했고, `#`는 닉네임에 그 글자가 든 사람 모두를 찾아 `kim`을 치면 `kimchi`의 글도 섞였다. 이제 목록 카드의 작성자 이름(굵은 글자)을 누르면 검색어가 따옴표로 감싼 `#"닉네임"` 하나로 바뀌고, BE가 대소문자만 무시하고 닉네임이 정확히 같은 회원의 글만 돌려준다. 따옴표는 Google 검색에서 "정확히"로 통하는 표기라 골랐다(처음 계획한 `author:`는 영어 낱말이 보여 바꿨다). 피드에서는 범위 칩(북마크한 등)을 그대로 두고, 북마크·상세에서는 피드로 옮겨 간다(카테고리 칩과 같은 규칙). 검색하는 사람은 정확한 닉네임을 모르는 경우가 많아 따옴표 없는 `#닉네임`은 지금처럼 부분 일치로 두고, `#"닉네임"`을 여러 개 치면 그중 누구의 글이든 나온다. 라벨 칩을 눌러도 이 조건은 남고 "조건 N개"에 하나로 센다. 작성자로 거른 목록에서 새 글을 등록해도 그 목록에 내 글이 끼어들지 않는다. 아바타는 지금처럼 사진 크게 보기이고, 탈퇴한 작성자는 누를 수 없다. 이름의 누르는 영역은 카테고리 칩처럼 24px 이상이다. 프로필 페이지를 두지 않고 검색으로 간 것은 북마크·폴더를 남에게 공개하지 않기로 해서다. 봇 숨기기를 켠 채 봇 이름을 누르면 빈 목록이고, 닉네임을 바꾼 회원의 옛 링크도 빈 목록이다(기록만, `docs/SEARCH.md` §11). (`widgets/post/post-list/utils/search-parser.ts`, `widgets/post/post-list/utils/post-list-payload.ts`, `widgets/post/post-list/hooks/usePostList.ts`, `widgets/post/post-list/hooks/usePostListFilter.ts`, `widgets/post/post-card/hooks/usePostCard.ts`, `widgets/post/post-card/ui/PostCard.tsx`, `entities/post/api/post.api.ts`, `entities/post/api/post.keys.ts`, `entities/post/api/post.queries.ts`, `shared/config/texts.ts`, `shared/api/generated/openapi.*`, `e2e/post-card-click-area.spec.ts`, `docs/SEARCH.md`, `docs/plans/2026-12-22-post-author-filter.md`, [PR #865](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/865))

  </details>

- `notification` 지난 댓글·답글 알림을 다시 보는 알림함
  <details><summary>배경·구현</summary>

  댓글 알림은 푸시로만 나가, 토스트나 시스템 알림을 놓치면 무엇이 왔는지 다시 볼 곳이 없었다. 네이버 앱처럼 푸시가 안 되는 브라우저에서는 처음부터 알 수 없었다. 이제 로그인하면 상단 바에 종이 생기고, 새로 온 알림 수가 빨간 숫자로 보인다. 넓은 화면에서는 종 아래로 최근 10건이 펼쳐지고 "전체 보기"로 90일 안의 알림을 모두 본다. 좁은 화면에서는 종이 알림 화면(`/notifications`)으로 간다. 한 줄에 누가, 무슨 말을, 어느 글에, 언제 남겼는지 보이고 누르면 그 댓글로 간다. 숫자는 알림함을 열면 사라지고, 줄의 점은 그 댓글을 볼 때까지 남는다. 알림을 누르지 않고 글에 직접 들어가 봐도 점이 사라진다. 푸시를 띄울 수 없는 브라우저에서는 알림 화면 위에 그 사실을 알린다. BE의 알림 저장([BE PR #328](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/328))이 먼저 배포돼 있어야 한다.
  (`entities/notification/`(신규), `features/notification/read/`(신규), `widgets/notification/`(신규), `pages/notification/NotificationPage.tsx`(신규), `shared/lib/firebase/push-support.ts`(신규), `app/layouts/app-layout/AppLayout.tsx`, `widgets/layout/navbar/ui/Navbar.tsx`, `widgets/comment/comment-list/ui/CommentList.tsx`, `app/hooks/useFcmForegroundMessage.ts`, `app/hooks/useServiceWorkerMessage.ts`, `infra/cloudfront-functions/spa-fallback.js`, `docs/NOTIFICATION-INBOX.md`(신규), [PR #842](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/842))

  </details>

- `comment` 알림으로 온 새 댓글을 못 봤으면 "새 댓글 N개 보기" 버튼이 남음
  <details><summary>배경·구현</summary>

  보고 있던 글에 새 댓글이 달리면 토스트만 몇 초 떴다가 사라져, 놓치면 새로고침하기 전까지 알 수 없었다. 이제 알림으로 온 댓글이 화면의 목록에 없으면 댓글 목록 위에 버튼이 뜨고, 누르면 새로 받아 그 댓글로 간다. 저절로 끼워 넣으면 맨 위를 읽을 때 화면이 103px 밀려서, 누를 때 받는다. 앱이 뒤에 있을 때 온 알림을 누르지 않고 돌아와도, 다른 화면에 있다가 그 글로 다시 들어가도 뜬다. 푸시 알림을 받는 사람(글쓴이, 답글이 달린 댓글을 쓴 사람)에게만 뜬다.
  (`shared/store/notifiedComments.store.ts`(신규), `widgets/comment/comment-list/hooks/useNewCommentNotice.ts`(신규), `widgets/comment/comment-list/ui/NewCommentsButton.tsx`(신규), `app/hooks/useServiceWorkerMessage.ts`, `public/firebase-messaging-sw.js`, `docs/COMMENT.md`, [PR #836](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/836))

  </details>

- `auth` 비밀번호 칸에 한글이 섞이면 알리고 보내지 않으며 Caps Lock도 알림
  <details><summary>배경·구현</summary>

  로그인·현재 비밀번호·탈퇴 칸은 비었는지만 봐서, `qlalf…`를 치려다 `ㅂlalf…`처럼 한글이 섞이면 이유 없이 "틀린 비밀번호"가 되고 연속 5번이면 계정이 잠겼다. 새 비밀번호는 영문·숫자·특수문자만 받아 한글이 섞인 값은 틀린 값이므로, 이제 치는 즉시 "비밀번호에는 한글이나 이모지를 사용할 수 없어요. 영문 자판인지 확인해주세요."를 띄우고 제출해도 요청을 보내지 않는다(잠금 횟수도 늘지 않는다). 가입·재설정·변경의 비밀번호 확인 칸도 "일치하지 않아요" 대신 이 이유를 알린다. Caps Lock이 켜진 채로 치면 "Caps Lock이 켜져 있어요."를 회색으로 알리기만 하고 제출은 막지 않는다. 대문자가 맞는 비밀번호일 수 있어서다. 비밀번호 칸이 여럿인 폼에서는 마지막으로 친 칸에만 보이고, 칸을 벗어나도 남는다. 벗어날 때 지우면 로그인 버튼이 14px 움직여 버튼 아래쪽을 누른 클릭이 빗나갔다. 2026-09-28 전에 한글로 만든 비밀번호가 있다면 비밀번호 찾기로 새로 정해야 한다. (`entities/auth/config/auth.contract.ts`, `entities/auth/model/auth.schema.ts`, `entities/auth/utils/auth.util.ts`, `entities/auth/@x/account.ts`(신규), `entities/auth/hooks/useCapsLock.ts`(신규), `entities/auth/hooks/useCurrentPasswordFeedback.ts`(신규), `entities/auth/hooks/usePasswordFieldsFeedback.ts`, `entities/auth/ui/PasswordFieldNotice.tsx`(신규), `entities/auth/ui/PasswordConfirmMessage.tsx`, `entities/account/model/account.schema.ts`, `shared/config/texts.ts`, `docs/AUTH.md` §8-G, [PR #821](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/821))

  </details>

- `post` PC 헤더 검색에서 치는 동안 맞는 최근 검색어를 보여 주고 키보드 조작을 안내
  <details><summary>배경·구현</summary>

  헤더 검색은 한 글자라도 치면 최근 검색어 목록이 닫혀, 예전 검색어를 다시 고르려면 입력을 비워야 했다. 이제 친 글자가 들어간 최근 검색어만 걸러 보여 준다(대소문자·앞뒤 공백 무시). 거르는 중에는 "모두 지우기"를 숨긴다. 걸러진 몇 개만 보이는데 누르면 안 보이는 기록까지 지워지기 때문이다. 화살표로 목록의 줄을 고르면 입력창의 초점 테두리가 꺼지고 고른 줄이 파란 바탕으로 바뀌어, 어디로 옮겼는지 보인다. 목록 맨 아래에는 `↑↓ 이동 · ←→ 삭제 · Enter 검색 · Esc 닫기` 안내 줄이 생겼고 터치 기기에서는 숨는다. 강조 방식과 안내 문구는 실제 화면 시안을 보고 사용자가 골랐다. 함께 열림·고른 줄 상태 변경을 리듀서(`useReducer`) 하나로 모았다. 폰 검색 화면은 그대로다. 계획은 [`docs/plans/2026-12-19-navbar-search-combobox.md`](docs/plans/2026-12-19-navbar-search-combobox.md).
  (`widgets/layout/navbar/utils/recent-search-combobox.ts`(신규), `widgets/layout/navbar/ui/NavbarSearch.tsx`, `widgets/layout/navbar/ui/RecentSearchDropdown.tsx`, `shared/config/texts.ts`, `docs/SEARCH.md`, [PR #774](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/774))

  </details>

### Changed

- `shared` 검색 단축키를 `/`에서 ⌘K(Windows는 Ctrl+K)로 바꿈
  <details><summary>배경·구현</summary>

  `/` 한 글자로 어느 화면에서나 검색창이 열렸는데 끄거나 바꿀 방법이 없었다. 음성 입력을 쓰거나 키를 잘못 누르기 쉬운 사람에게는 검색창이 갑자기 열리고, 한국형 웹 콘텐츠 접근성 지침 2.2의 6.1.4 "문자 단축키"에도 어긋난다. 보조 키와 함께 누르는 키로 바꿔 설정 없이 모두에게 해결했고, `/`로는 더 이상 열리지 않는다. 댓글 같은 입력 칸에서도 듣고 쓰던 글은 남는다. 대화창이나 ⋮ 메뉴가 열려 있으면 무시한다. 창이 초점을 되찾으며 쓰던 글자를 모두 선택해 이어 친 글자가 지우기 때문이다. 한글을 조합하는 중이면 조합이 끝난 직후에 옮겨, 마지막 글자가 검색창에도 들어가지 않는다. Windows에서는 브라우저의 주소창 검색(Ctrl+K)을 이 사이트가 가져온다. "새로운 기능" 화면에도 올렸다. (`widgets/layout/navbar/ui/NavbarSearch.tsx`, `shared/config/texts.ts`, `shared/config/whats-new-entries.ts`, `e2e/search-shortcut.spec.ts`(신규), `docs/SEARCH.md` §5, [PR #938](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/938))

  </details>

- `bookmark` 북마크 글 목록을 카드 대신 한 줄씩 보기
  <details><summary>배경·구현</summary>

  북마크는 저장해 둔 글을 다시 찾는 화면인데 피드와 같은 큰 카드를 써서, 한 화면에 글이 한두 개만 보였다. 이제 글이 한 줄(폰 105px)씩 보인다. 그림을 누르면 원래 사이트가 새 탭으로 열리고, 나머지는 어디를 눌러도 글 화면으로 간다. 공유와 원본 링크 복사는 ⋮에 있고, 비공개·숨긴 글·내 메모·의미로 찾은 글 표시는 남는다. AI 요약·태그·카테고리·글쓴이·좋아요·댓글 수는 글 화면에서 본다. 줄의 안쪽 폭이 576px보다 좁으면(폴더 목록이 옆에 있는 태블릿 등) 설명을 빼고 제목을 두 줄까지 보여 준다. 줄이 낮아진 만큼 다음 글을 끝에서 5줄 전에 미리 받는다(전에는 2줄). 피드와 글 화면의 카드는 그대로다. "새로운 기능" 화면에도 올렸다.
  (`widgets/post/post-card/ui/PostRow.tsx`(신규), `widgets/post/post-card/ui/PostMenu.tsx`(신규, `PostCard`의 ⋮를 옮김), `widgets/post/post-card/config/post-row-grid.const.ts`(신규), `pages/bookmark/BookmarkPage.tsx`, `widgets/bookmark/bookmark-post-list/hooks/useBookmarkPostList.ts`, `features/bookmark/toggle/ui/BookmarkPostButton.tsx`, `shared/utils/url.util.ts`, `shared/config/whats-new-entries.ts`, `docs/BOOKMARK.md` §5, [PR #923](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/923))

  </details>

- `post` 글 카드 여백을 사방 16px로 맞추고 폰 카드 제목을 키움
  <details><summary>배경·구현</summary>

  글 카드는 위아래 여백이 36px, 좌우가 12px이라 한 화면에 보이는 글이 적었고, 폰에서는 제목과 설명이 같은 14px이라 제목이 눈에 띄지 않았다. 이제 여백은 사방 16px이고 폰 제목은 16px이다. 내 댓글 카드도 16px로 맞췄다. 누를 수 없는 태그는 카테고리처럼 눌릴 것 같던 알약 모양에서 네모로 바꾸고, 높이가 맞춰진 짧은 카드에서도 버튼 줄을 맨 아래에 붙였다. 글 화면의 카드도 여백과 태그 모양이 같이 바뀐다. 여백이 늘어 카드의 최소 폭이 292px에서 300px이 되어, 경계에 걸친 창에서는 한 줄에 놓이는 카드가 하나 줄어든다(사이드바를 펼친 피드는 1212~1235px에서 셋이 둘로, 북마크는 1168~1183px에서 둘이 하나로).
  (`widgets/post/post-card/ui/PostCard.tsx`, `widgets/post/post-list/ui/PostCardSkeleton.tsx`, `widgets/post/post-card/config/post-card-grid.const.ts`, `widgets/comment/my-comment-list/ui/MyCommentCard.tsx`, `features/appeal/create/ui/HiddenBand.tsx`, `app/globals.css`, `docs/DESIGN-SYSTEM.md` §5, [PR #920](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/920))

  </details>

- `shared` 첫 로딩 파일에서 사진 확대 코드를 빼고 따로 받기
  <details><summary>배경·구현</summary>

  운영 피드를 Lighthouse로 재니 첫 로딩에 쓰지 않는 코드가 있었다. 사진을 눌러야 쓰는 확대 라이브러리(`react-zoom-pan-pinch`)를 누구나 먼저 받고 있었다. 이제 첫 로딩 파일에서 빼고 앱이 처음 그릴 때 따로 받아, 첫 로딩 JS·CSS가 212,773B에서 198,868B로 줄었다(로컬 빌드, brotli). 한 번 방문해 받는 전체 양은 거의 같고, 화면이 뜨는 시간이 얼마나 빨라지는지는 재지 않았다. 첫 화면 직후에 사진을 누르면 코드가 도착한 뒤에 창이 열린다. 그 사이 댓글 이미지를 두 번 눌러도 한 번에 닫히게 막았다. 남은 경고를 그대로 둔 이유는 `docs/PERFORMANCE.md`에 적었다.
  (`app/routes/layouts/RootLayout.tsx`, `shared/ui/elements/MarkdownContent.tsx`, `shared/hooks/useBackClosableOverlay.ts`, `vite.config.ts`, `e2e/image-viewer-zoom.spec.ts`, `docs/PERFORMANCE.md`, `docs/BACK-NAVIGATION.md`, [PR #912](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/912))

  </details>

- `infra` 봇 프로필 사진을 브라우저가 1년 동안 다시 쓰기
  <details><summary>배경·구현</summary>

  `public/bots/`의 사진이 캐시 기간 없이 올라가 있었다. 글꼴과 같은 1년 캐시로 올린다. 사진을 바꿀 땐 덮어쓰지 말고 새 파일 이름으로 넣어야 한다. 같은 이름이면 브라우저에 옛 사진이 최대 1년 남는다. 캐시 없이 올리는 동기화보다 먼저 올리는지와 제외 줄을 테스트가 확인한다.
  (`.github/workflows/deploy.yml`, `src/test/scripts/deploy-workflow.test.ts`, `docs/CACHE-STRATEGY.md`, `docs/DEPLOY.md`, [PR #912](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/912))

  </details>

- `auth` 가입할 때 운영 원칙에 동의해야 하고, 메뉴에 "운영 원칙"을 둠
  <details><summary>배경·구현</summary>

  신고를 열면서 운영 원칙을 시행한다(시행일은 이 변경을 배포한 날). 회원가입 버튼 위의 "운영 원칙을 읽었고 동의해요. (필수)"를 체크해야 가입된다. 체크하지 않고 누르면 이유를 알린다. "운영 원칙"은 적던 내용이 사라지지 않게 새 탭으로 연다. 동의했는지는 서버로 보내지 않는다. 가입한 시각과 시행일로 알 수 있다. 이미 가입한 회원에게는 다시 묻지 않고 "새로운 기능" 글로 알린다. 프로필 메뉴와 비회원 ⋮ 메뉴의 "새로운 기능" 아래에서도 연다.
  (`features/auth/signup/ui/GuidelinesAgreementField.tsx`(신규), `features/auth/signup/hooks/useSignUp.ts`, `entities/auth/model/auth.schema.ts`, `widgets/layout/navbar/ui/Navbar.tsx`, `shared/config/guidelines.ts`, `docs/AUTH.md` §8-F, [PR #909](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/909))

  </details>

- `infra` push할 때 전체가 아니라 바뀐 파일과 관련된 단위 테스트만 실행
  <details><summary>배경·구현</summary>

  워크트리마다 세션을 띄워 일하면서 전체 테스트가 같은 컴퓨터에서 겹쳐, 2026-12-23에는 CPU를 100% 쓰고 있었다. 최근 7일 push 202번이 저마다 전체 단위 테스트를 돌았고, 그중 81번은 같은 세션이 15분 안에 이미 돌린 뒤였다. 이제 `pre-push` 훅과 로컬 검증은 `pnpm test:related`로 `origin/main`과 달라진 파일에 import로 이어진 테스트만 돈다. 전체는 지금까지처럼 PR CI와 배포가 돌고, CI가 도는 검사는 줄지 않는다. 설정·의존성·setup·`src/mocks`가 바뀌면 로컬도 전체를 돈다. Vitest 기본 조건은 `.claude/worktrees/` 안에서 맞지 않아 절대경로로 넘긴다. 파일을 직접 읽는 테스트는 고르지 못해 CI에서 알게 된다. 경위와 측정값은 `docs/CI-CHECK-GATE.md` §9.11.
  (`package.json`, `.husky/scripts/pre-push`, `vitest.config.ts`, `scripts/lib/rerun-all-paths.js`(신규), `scripts/lib/rerun-all-paths.d.ts`(신규), `src/test/scripts/related-tests.test.ts`(신규), `.claude/CLAUDE.md`, `docs/TESTING.md`, `docs/CI-CHECK-GATE.md`, `docs/FE-ARCHITECTURE.md`, `docs/ONBOARDING.md`, `docs/OPENAPI-CODEGEN.md`, `docs/DESIGN-SYSTEM-PRINCIPLES.md`, `README.md`, [PR #870](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/870))

  </details>

- `shared` 비회원의 테마 전환을 상단 바 버튼에서 ⋮ 메뉴 안으로 옮김
  <details><summary>배경·구현</summary>

  비회원 상단 바에 "새로운 기능"을 여는 ⋮ 버튼을 더하면서 테마 버튼까지 두면 320px 폰에서 30px 넘쳤다. 비회원은 ⋮ 메뉴에서 "다크 모드로 전환"을 고르므로 한 번 누르던 것이 두 번이 된다. 회원의 테마 버튼은 그대로다.
  (`widgets/layout/navbar/ui/Navbar.tsx`, [PR #868](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/868))

  </details>

- `bookmark` 폰에서 새 폴더·이름 바꾸기를 카드 안 대신 아래에서 올라오는 창에서 함
  <details><summary>배경·구현</summary>

  폰의 폴더 카드 안에서 이름을 쓰면 글자 자리가 86px이라 5자쯤만 보였고, 입력이 열리며 아래 카드가 24px 밀렸다. 이제 "새 폴더" 카드나 ⋮의 "이름 수정"을 누르면 아래에서 창이 올라온다. 이름 자리가 261px이라 15자가 다 보이고 뒤의 카드는 움직이지 않는다. 창은 화면 키보드 바로 위에 붙는다. 취소, 바깥 누르기, 뒤로가기, Esc는 모두 저장하지 않고 닫는다. 카드 안에서 바꾸던 때는 바깥을 누르면 저장됐다. 넓은 화면의 사이드바와 폴더 제목은 바깥을 누르면 저장하는 동작 그대로다. 2026-12-19에 아래 창으로 옮기지 않기로 한 결정(#530)을 뒤집었고 이유는 `docs/DECISIONS.md` 2026-12-21에 있다.
  (`widgets/bookmark/folder-nav/ui/BookmarkFolderNameSheet.tsx`(신규), `widgets/bookmark/folder-nav/hooks/useBookmarkFolderNameSheet.ts`(신규), `shared/hooks/useKeyboardInset.ts`(신규), `widgets/bookmark/folder-nav/ui/MobileBookmarkFolderList.tsx`, `features/bookmark/rename/hooks/useRenameBookmarkFolder.ts`, `shared/config/back-closable-overlay.ts`, `docs/BOOKMARK.md` §5, [PR #858](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/858))

  </details>

- `bookmark` 폴더 이름 글자 수를 없애고 15자를 넘으면 입력칸 아래 문구로 알림
  <details><summary>배경·구현</summary>

  폴더 이름을 쓰는 여섯 곳은 `12 / 15자`를 늘 보였는데, 화면마다 자리가 달라 버튼에 붙어 보였고 넘치면 "(지금 16자)"와 `16 / 15자`가 같은 말을 두 번 했다. 이제 평소에는 아무것도 보이지 않고, 16자가 되면 빨간 테두리와 함께 입력칸 바로 아래에 "폴더 이름은 15자까지 쓸 수 있어요."가 뜬다. 생성·저장 버튼이 막히는 것은 그대로다. 문구는 새 공용 부품 `FieldMessage`로 그리고 `FormField`도 같은 부품을 쓴다. 폼 화면의 모습은 바뀌지 않는다. 고른 이유는 `docs/DECISIONS.md` 2026-12-21에 있다.
  (`packages/ui/src/elements/FieldMessage.tsx`(신규), `packages/ui/src/elements/form/FormField.tsx`, `widgets/bookmark/folder-nav/`, `features/bookmark/rename/`, `features/bookmark/select/`, `shared/config/texts.ts`, `docs/BOOKMARK.md` §5, [PR #854](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/854))

  </details>

- `comment` 댓글 글자 수를 상한을 넘었을 때만 이유 문구와 함께 보임
  <details><summary>배경·구현</summary>

  댓글 작성·답글·수정 칸은 `57 / 2,000자 · 한글 기준`을 0부터 늘 보였다. 상한에 닿는 댓글이 드물어, 이제 넘었을 때만 이유 문구와 숫자가 한 줄에 뜬다. 숫자는 얼마나 지워야 하는지 알려 주려고 남겼다. 화면 읽기 프로그램은 전에 숫자만 읽었는데 이제 이유와 숫자를 함께 읽는다. 세는 방법과 제출을 막는 방식은 그대로다.
  (`features/comment/create/`, `features/comment/update/`, `docs/COMMENT.md` §5, [PR #854](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/854))

  </details>

- `notification` 알림 펼침 창이 늘 같은 높이로 열리고, 종에 마우스를 올리면 미리 받음
  <details><summary>배경·구현</summary>

  느린 회선에서 종을 누르면 창이 길게 늘었다가 알림 수에 맞춰 줄어들었다. 목록을 기다리는 동안의 스켈레톤이 알림 수와 상관없이 다섯 줄이었고, 창 높이가 내용을 따라갔기 때문이다(Chrome Slow 4G와 같은 조건, 알림 3건: 339 → 543 → 353px). 이제 창은 알림 수와 상관없이 400px로 열리고 넘치면 안에서 스크롤한다. 종 아래 자리가 모자라면 창도 줄어든다. 스켈레톤은 세 줄로 줄여 알림 화면에도 함께 적용했다. 알림이 없거나 받지 못했다는 안내는 창 가운데에 놓인다. 종에 마우스를 올리거나 초점이 가면 목록을 미리 받아 기다리는 시간도 줄였다. 미리 받기만으로는 숫자가 사라지지 않는다. 한 번 미리 받으면 3분 안에는 새 알림이 오지 않는 한 다시 미리 받지 않는다. 한 번에 보이는 알림은 5~6줄에서 3~4줄로 줄었다. 비교한 안은 `docs/NOTIFICATION-INBOX.md` §10, 계획은 [`docs/plans/2026-12-21-notification-popover-height.md`](docs/plans/2026-12-21-notification-popover-height.md).
  (`widgets/notification/notification-bell/ui/NotificationBell.tsx`, `widgets/notification/notification-bell/hooks/useNotificationBell.ts`, `widgets/notification/notification-list/ui/NotificationList.tsx`, `widgets/notification/notification-list/ui/NotificationListSkeleton.tsx`, `entities/notification/api/notification.queries.ts`, `docs/NOTIFICATION-INBOX.md`, [PR #856](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/856))

  </details>

- `auth` 새 비밀번호 칸의 두 문장 안내가 문장 앞에서 줄이 바뀜
  <details><summary>배경·구현</summary>

  가입·재설정·변경의 새 비밀번호 칸 아래 두 문장 안내("비밀번호에는 한글이나 이모지를 사용할 수 없어요. 영문 자판인지 확인해주세요.", "추측하기 쉬운 비밀번호예요. …")는 칸 폭에 다 들어가지 않아 폰과 PC 모두에서 문장 중간에 줄이 넘어갔다. 바로 아래 비밀번호 확인 칸은 같은 문구를 문장 앞에서 바꿔 서로 달랐다. 이제 비밀번호 칸도 한 줄에 다 들어가지 않을 때만 문장 앞에서 줄이 바뀐다. [PR #821](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/821)에서 요청 범위 밖이라 남겨 둔 자리다. 문구가 문장마다 나뉘어 그려져, 문구를 통째로 찾던 단위 테스트는 입력칸의 접근성 설명으로 확인하게 바꿨다.
  (`entities/auth/ui/PasswordRequirementList.tsx`, `entities/auth/hooks/usePasswordFieldsFeedback.test.tsx`, [PR #849](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/849))

  </details>

- `shared` 앱을 보고 있지 않을 때 뜨는 알림이 댓글마다 하나씩 남음
  <details><summary>배경·구현</summary>

  우리가 띄우는 시스템 알림은 종류(댓글·답글)가 같으면 새 알림이 앞 알림을 소리 없이 바꿨다. 이제 댓글마다 따로 남고, 누르면 각각 그 댓글로 간다. 우리가 띄우는 알림은 같은 메시지가 두 번 와도 하나만 남는다. 알림이 뜨기 전에 서비스 워커(탭이 닫혀 있어도 도는 스크립트)가 끝나지 않게도 했다. 댓글 하나에 알림이 두 개 뜨는 문제(Firebase가 하나, 우리가 하나)를 고치는 첫 단계이기도 하다. 제목과 내용을 `data`에서 먼저 읽게 해 두었고, BE가 거기에 담아 보내면서([BE PR #318](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/318)) 하나만 뜬다. 계획은 [`docs/plans/2026-12-21-duplicate-system-notification.md`](docs/plans/2026-12-21-duplicate-system-notification.md).
  (`public/firebase-messaging-sw.js`, `shared/lib/firebase/useFcmForegroundMessage.ts`, `src/test/scripts/firebase-sw.test.ts`(신규), `docs/FCM-PUSH-NOTIFICATION.md`, [PR #825](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/825))

  </details>

- `shared` 푸시 알림을 받는 기기 주소를 Firebase 등록 토큰에서 FID로 바꿈
  <details><summary>배경·구현</summary>

  Firebase가 등록 토큰(`getToken`·`deleteToken`)을 없애기로 해, 대신 쓰라는 FID(Firebase Installation ID, 앱이 설치된 브라우저마다 붙는 고유 번호)로 옮겼다. 화면과 알림 권한을 묻는 시점은 그대로다. 이미 알림을 받던 기기는 앱을 한 번 열면 조용히 새 주소로 다시 등록되고, 서버에 남은 옛 주소는 다음 알림을 보낼 때 지워진다. API 필드(`POST /fcm/token`의 `token`)는 그대로라 BE 배포가 필요 없다. 11.0.0에 머물러 있던 서비스 워커의 Firebase도 앱과 같은 12.19.0으로 올리고, 둘이 다시 벌어지면 실패하는 테스트를 더했다. 알림을 허용하지 않은 기기는 로그아웃할 때 Firebase 해제 요청을 보내지 않는다.
  (`shared/lib/firebase/fcm.ts`, `shared/lib/firebase/fcm.test.ts`, `public/firebase-messaging-sw.js`, `src/test/scripts/firebase-sw-version.test.ts`(신규), `docs/FCM-PUSH-NOTIFICATION.md`, [PR #819](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/819))

  </details>

- `shared` 토스트의 짧은 두 문장 문구가 한 줄에 들어가면 줄을 바꾸지 않음
  <details><summary>배경·구현</summary>

  토스트와 안내 토스트(제목 + 설명)는 두 문장이면 늘 문장마다 줄을 바꿔, "요청이 많아요. 잠시 후 다시 시도해주세요."처럼 한 줄에 들어가는 문구도 두 줄이었다. 이제 폼 안 오류 상자와 같이 한 줄에 다 안 들어갈 때만 문장 앞에서 줄이 바뀐다. 실제 문구로 찍어 견주니 짧은 두 문장 4개가 폰·데스크톱 모두 한 줄이 됐고(토스트 높이 73px → 54px), 긴 두 문장과 안내 토스트는 지금과 같았다. 버튼 자리(두 문장 이상이면 글 아래)는 그대로다. 확인 창은 가운데 정렬이라 질문과 결과가 한 줄씩 놓이는 지금 방식을 남겼다(사용자 결정, `docs/DECISIONS.md` 2026-12-21).
  (`packages/ui/src/lib/toast/toast.ts`, `packages/ui/src/lib/toast/toast-layout.ts`, `packages/ui/src/atoms/sonner.tsx`, `src/shared/lib/toast/NoticeToast.tsx`, `docs/FE-ARCHITECTURE.md` §14·§30, [PR #814](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/814))

  </details>

- `user` 닉네임 형식 오류를 치는 중이 아니라 입력을 멈춘 뒤에만 띄움
  <details><summary>배경·구현</summary>

  계정 설정의 닉네임 칸은 글자마다 검증해 오류를 바로 띄웠다. 한글은 새 글자가 낱자모(`ㅅ`)로 시작하는데 낱자모는 허용 문자가 아니라, 맞게 치는 중에도 칸 아래 줄이 회색 안내와 빨간 오류 사이를 오갔다(기존 닉네임을 전체 선택하고 "새닉네임"을 쳐서 저장하는 동안 6번, 모킹 측정). 이제 치는 동안에는 안내를 그대로 두고 0.5초 멈췄을 때만 형식 오류를 띄우며, 맞는 값이 되면 기다리지 않고 지운다(같은 입력에서 2번). 저장 버튼은 오류 글과 상관없이 형식이 틀린 동안 계속 잠겨 있다. 칸을 비웠을 때는 오류로 지적하지 않고 안내를 둔 채 저장만 잠근다. 전에는 비우면 오류가 바로 떴다가 약 0.5초 뒤 저절로 사라지면서 빈 닉네임인데 저장 버튼이 열렸다(누르면 오류가 다시 떴다). 이미 쓰는 닉네임 오류는 전처럼 멈춘 뒤 뜨고 다시 치면 사라진다. 가입 화면과 문구는 그대로다. 시점은 중복 확인과 같은 타이머 하나로 정하고, 폼은 제출할 때만 검증한다. 비교한 대안과 측정은 `docs/MYPAGE.md` §5 "닉네임 형식 오류를 띄우는 시점"·§8.
  (`features/account/update/hooks/useUpdateAccount.ts`, `features/account/update/ui/UpdateAccountForm.tsx`, `features/account/update/ui/UpdateAccountForm.test.tsx`, `features/account/update/hooks/useUpdateAccount.test.tsx`, `docs/MYPAGE.md`, `docs/plans/2026-12-21-nickname-error-after-pause.md`, [PR #811](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/811))

  </details>

- `shared` 폼 안 오류 상자가 좁을 때 문장 앞에서 줄을 바꾸고 링크를 한 덩어리로 옮김
  <details><summary>배경·구현</summary>

  폼 안 오류 상자는 두 문장 문구가 폰에서 문장 중간에 접혔다("요청이 많아 잠시 막혔어요. 오후 4시 이후에 다시 / 시도해주세요."). 이제 좁아서 한 줄에 다 들어가지 않을 때만 문장 앞에서 줄이 바뀐다. 넓은 화면에서 한 줄에 들어가던 문구는 그대로 한 줄이다. 문구 끝 링크("홈에서 확인하기")도 중간에서 끊기지 않고 통째로 다음 줄로 간다. 문장 하나를 한 덩어리(`inline-block`)로 묶는 부품 `SentenceText`를 공용 UI 패키지에 더했고(`Experimental`), 오류 상자 `FormAlert`가 문자열로 받은 글을 스스로 이 부품으로 그린다. 그래서 게시글·댓글 폼의 호출부는 고치지 않았다. 넘칠 때만 바꾸는 방식과 링크 묶기는 사용자가 정했다. 토스트와 안내 토스트는 [PR #814](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/814)에서 같은 방식으로 맞췄고, 확인 창은 문장마다 늘 줄을 바꾼다. 규칙은 `docs/FE-ARCHITECTURE.md` §30, 계획은 [`docs/plans/2026-12-20-sentence-wrap-unify.md`](docs/plans/2026-12-20-sentence-wrap-unify.md).
  (`packages/ui/src/atoms/sentence-text.tsx`(신규), `packages/ui/src/elements/FormAlert.tsx`, `docs/FE-ARCHITECTURE.md`, `docs/DECISIONS.md`, [PR #808](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/808))

  </details>

- `shared` 토스트·안내 토스트·확인 창의 문장 끝 판정을 함수 하나로 모음
  <details><summary>배경·구현</summary>

  여러 문장 문구를 문장 끝에서 줄바꿈하는 처리가 토스트 제목, 안내 토스트 설명, 확인 창 세 군데에 따로 있었고 문장 끝을 보는 규칙이 서로 달랐다(느낌표와 한글 뒤 조건은 토스트만, 물음표는 토스트와 확인 창만 봤다). 폼 안 오류 상자에도 같은 처리를 넣기에 앞서 규칙을 `splitSentences` 한 곳으로 모았다. 줄을 바꾸는 방식은 세 자리 모두 그대로다. 확인 창은 이제 느낌표로 끝난 문장 뒤에서도, 안내 토스트는 물음표·느낌표로 끝난 문장 뒤에서도 줄이 바뀐다. 두 자리 모두 한글 바로 뒤가 아닌 마침표·물음표(닉네임 안내의 `_ . -`, 숫자·영문·괄호로 끝난 문장) 뒤에서는 바뀌지 않는다. 지금 화면 문구 가운데 줄바꿈이 달라지는 것은 찾지 못했다(서버가 보내는 문구는 훑지 못했다). 공용 UI 패키지에서는 확인 창의 줄바꿈 자리가 달라질 수 있어 changeset을 주 버전으로 적었고, 이 계획의 줄바꿈 변경은 마지막 단계 뒤 2.0.0으로 모아 낸다(`docs/DECISIONS.md` 2026-12-20). 새 함수는 `@baechan/ui/lib/text/sentence` 경로로 패키지 밖에 열었다. 계획은 `docs/plans/2026-12-20-sentence-wrap-unify.md`의 Phase 1이다.
  (`packages/ui/src/lib/text/sentence.ts`, `packages/ui/package.json`, `packages/ui/src/lib/toast/toast.ts`, `packages/ui/src/elements/dialog/alert-dialog/GlobalAlertDialogs.tsx`, `shared/lib/toast/NoticeToast.tsx`, [PR #801](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/801))

  </details>

- `bookmark` 새 폴더 만들기가 검색어를 채운 입력칸을 열고 전용 버튼은 뺌
  <details><summary>배경·구현</summary>

  폴더 이름을 검색해 맞는 것이 없으면 `"검색어" 폴더 만들기` 버튼이 따로 나왔다. 만드는 길이 둘이었고, 이 버튼으로는 이름을 고칠 수 없었다. 이제 결과가 없을 때는 안내 문구만 보이고, "새 폴더 만들기"를 누르면 검색어가 채워진 입력칸이 열려 고친 뒤 [생성]으로 만든다. 맞는 폴더가 있어도 채운다. 15자를 넘는 검색어는 그대로 채우고 이유를 보인다. 데스크톱 사이드바도 같다. 만든 뒤 새 폴더가 보이도록, 저장 창은 고친 이름이 검색어에 안 맞으면 검색을 풀고 사이드바는 늘 푼다. 사용자가 정했고, 2026-12-07에 한 번 더 눌러야 해서 기각했던 방식을 뒤집은 것이다. 계획은 [`docs/plans/2026-12-19-bookmark-sheet-keyboard.md`](docs/plans/2026-12-19-bookmark-sheet-keyboard.md).
  (`features/bookmark/select/ui/BookmarkFolderSelectDialog.tsx`, `features/bookmark/select/hooks/useNewFolderInput.ts`, `features/bookmark/select/hooks/useBookmarkFolderSelect.ts`, `widgets/bookmark/folder-nav/ui/FolderSidebar.tsx`, `widgets/bookmark/folder-nav/hooks/useFolderSidebar.ts`, `widgets/bookmark/folder-nav/hooks/useCreateFolderForm.ts`, `shared/config/texts.ts`, `entities/bookmark/folder/hooks/useCreateFolderFromQuery.ts`(삭제), `docs/BOOKMARK.md`, [PR #783](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/783))

  </details>

- `auth` 계정 화면의 이메일 인증 안내를 공용 안내 상자로 바꿈
  <details><summary>배경·구현</summary>

  이메일 인증 안내는 노란 테두리와 옅은 바탕을 화면에서 직접 칠한 상자였다. 다른 프로젝트에서 공용 UI 패키지를 써 볼 때 오류가 아닌 안내를 담을 부품이 없어 같은 상자를 손으로 칠해야 했다. 그래서 패키지에 안내 상자 `Callout`을 더하고(`Experimental`) 이 안내를 첫 사용처로 삼았다. 앞에 주의 아이콘이 붙고, 글자는 본문색이 되고, 여백이 조금 줄었다. 테두리가 있는 시안과 없는 시안을 보고 사용자가 테두리 쪽을 골랐다. 계획은 [`docs/plans/2026-12-19-design-system-followups.md`](docs/plans/2026-12-19-design-system-followups.md).
  (`packages/ui/src/elements/Callout.tsx`, `packages/ui/tokens/components/callout.tokens.json`, `features/auth/email-verification/ui/EmailVerificationBanner.tsx`, [PR #773](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/773))

  </details>

- `shared` 요청 한도에 걸리면 남은 시간 대신 다시 할 수 있는 시각을 안내
  <details><summary>배경·구현</summary>

  안내는 막힌 순간에 만든 글자 그대로 떠 있어서, 10분이 지나도 "약 40분 뒤"로 보였다. 이제 글 등록, 댓글, 이미지 올리기, 비밀번호 시도가 막히면 "오후 4시 이후에 다시 시도해주세요."처럼 시각을 알린다. 1분 안에 풀리는 한도도 시각으로 통일했고, 밤 12시는 "자정"으로 쓴다(사용자 결정). 서버가 남은 시간을 주지 않으면 전처럼 "잠시 후"다. 댓글 한도 안내([PR #795](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/795))의 "약 N분 뒤"도 시각으로 바뀌었다. 계획은 [`docs/plans/2026-12-20-retry-time-as-clock-time.md`](docs/plans/2026-12-20-retry-time-as-clock-time.md).
  (`shared/utils/error.util.ts`, `shared/config/texts.ts`, `entities/post/utils/post.util.ts`, `entities/comment/utils/comment.util.ts`, `docs/AUTH.md`, `docs/POST.md`, `docs/COMMENT.md`, [PR #798](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/798))

  </details>

- `auth` 가입·인증 메일·비밀번호 재설정 메일이 한도에 걸리면 다시 할 수 있는 시각을 안내
  <details><summary>배경·구현</summary>

  서버는 가입을 같은 네트워크에서 1시간에 5번, 메일 요청을 같은 이메일로 1시간에 3번까지만 받는다. 한도에 걸려도 가입은 "계정 생성에 실패했어요.", 메일은 "요청 처리에 실패했어요. 잠시 후 다시 시도해주세요."라고만 해서 막힌 것인지, 언제 풀리는지 알 수 없었다. 이제 #798의 다른 안내처럼 "요청이 많아 잠시 막혔어요. 오후 4시 이후에 다시 시도해주세요."로 알린다. 가입 요청 중에 화면을 떠난 뒤 뜨는 안내도 같다. 프로필 저장과 공용 오류 토스트도 서버가 남은 시간을 주면 시각을 보여 주도록 맞췄다. 지금은 두 곳에 남은 시간을 주는 서버 한도가 없어 화면은 그대로다.
  (`shared/utils/error.util.ts`, `shared/config/texts.ts`, `shared/lib/react-query/config/error-toast.ts`, `entities/auth/utils/auth.util.ts`, `entities/auth/api/auth.queries.ts`, `entities/account/api/account.queries.ts`, `features/auth/signup/hooks/useSignUp.ts`, `docs/AUTH.md`, `docs/FE-ARCHITECTURE.md`, `docs/UNSAVED-CHANGES-GUARD.md`, [PR #802](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/802))

  </details>

- `comment` 댓글 횟수 한도에 걸리면 언제 다시 쓸 수 있는지 안내
  <details><summary>배경·구현</summary>

  서버가 댓글 쓰기를 회원당 1분 5개, 1시간 60개로 제한하기 시작했다(답글과 링크를 다시 읽는 수정도 함께 센다). 지금까지의 안내 "잠시 후 다시 시도해주세요"는 최대 한 시간을 기다려야 하는 때에 맞지 않는다. 이제 글 등록처럼 "요청이 많아 잠시 막혔어요. 오후 4시 이후에 다시 시도해주세요."로 다시 쓸 수 있는 시각을 보여 준다. 서버가 바빠 남은 시간을 모를 때는 전과 같다. 계획은 [`docs/plans/2026-12-20-security-hardening.md`](docs/plans/2026-12-20-security-hardening.md).
  (`entities/comment/utils/comment.util.ts`, `shared/config/texts.ts`, `docs/COMMENT.md`, [PR #795](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/795))

  </details>

- `shared` 다른 사이트가 LinkSphere 화면을 iframe으로 띄울 수 없게 함
  <details><summary>배경·구현</summary>

  화면(HTML) 응답에 막는 헤더가 없어, 다른 사이트가 로그인 화면 등을 자기 페이지에 끼워 넣고 사용자가 모르게 누르게 만들 수 있었다(클릭재킹). 이제 앱 HTML에 `X-Frame-Options: DENY`와 `frame-ancestors 'none'`을 붙여 브라우저가 띄우지 않는다. 함께 HTTPS만 쓰게 하는 헤더(HSTS)와 `Referrer-Policy`를 HTML에, `X-Content-Type-Options: nosniff`를 스크립트·스타일을 포함한 모든 응답에 붙였다. CloudFront 무료 요금제는 응답 헤더 정책을 쓸 수 없어 CloudFront Function이 붙인다. 계획은 [`docs/plans/2026-12-20-security-hardening.md`](docs/plans/2026-12-20-security-hardening.md).
  (`infra/cloudfront-functions/spa-status.js`, `docs/DEPLOY.md`, [PR #797](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/797))

  </details>

- `shared` 두 문장 이상인 안내 문구가 더 많은 자리에서 문장 앞에서 줄이 바뀜
  <details><summary>배경·구현</summary>

  토스트와 폼 오류 상자는 이미 한 줄에 다 들어가지 않을 때 문장 앞에서 줄을 바꾸는데, 화면에 바로 적힌 안내는 "그래도 등록할 수 / 있어요."처럼 문장 중간에서 접혔다. 이제 계정 설정의 이메일 인증 안내, 가입 뒤 메일 확인 안내, 링크 미리보기 실패, 버전 화면의 배포 상태도 같은 부품(`SentenceText`)으로 그린다. 한 줄에 다 들어가면 그대로 한 줄이다. 회원 탈퇴 설명은 바꾸지 않았다. 문장마다 줄을 나누면 PC에서 네 줄이 여섯 줄로 늘어, 전후 화면을 보고 사용자가 이전 모습을 골랐다.
  (`features/auth/email-verification/ui/EmailVerificationBanner.tsx`, `features/auth/signup/ui/SignUpForm.tsx`, `entities/post/ui/LinkPreviewCard.tsx`, `features/bookmark/rename/ui/BookmarkFolderTitle.tsx`, `features/bookmark/select/ui/BookmarkFolderSelectDialog.tsx`, `widgets/bookmark/folder-nav/ui/BookmarkFolderSidebar.tsx`, `pages/version/VersionPage.tsx`, [PR #850](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/850))

  </details>

### Fixed

- `post` 폰을 눕혔다 세우면 피드에서 보던 글이 밀리던 문제
  <details><summary>배경·구현</summary>

  피드를 내려 본 채 폰을 눕히면 보던 글이 어긋났고(눕힌 폭이 768px 이상인 폰에서 10번째 글 40px, 110번째 글 456px. 그보다 좁은 폰은 38px), 다시 세우면 바로 앞 글이 맨 위로 오기도 했다. 목록은 열 수가 바뀌기 직전에 보던 위치를 기억해 다시 맞추는데, 그 전에 창 크기 이벤트가 목록 위치를 다시 재고, 768px 이상이 되면 카드 간격도 12px에서 16px로 바뀌어 이미 어긋난 위치를 기억했다. 폰의 카드 간격을 16px로 맞추고, 목록 위치는 보던 위치를 기억한 뒤에만 잰다. 또 한 줄에 카드가 여러 장이면 늘 왼쪽 글을 기준으로 삼아 오른쪽 글을 보던 것을 잊었는데, 이제 지난번 기준이던 글이 맨 윗줄에 있으면 이어서 기준으로 쓴다. 사이드바를 거듭 접었다 펼 때 보던 글이 계속 내려가던 것도 함께 고쳐진다. 768px 이상으로 눕는 폰에서는 0~8px이 남는다(Chromium에서 창 크기를 바꿔 잰 값). (`shared/hooks/useWindowGridVirtualizer.ts`, `widgets/post/post-card/config/post-card-grid.const.ts`, `widgets/post/post-card/config/post-row-grid.const.ts`, `widgets/post/post-list/hooks/usePostList.ts`, `widgets/bookmark/bookmark-post-list/hooks/useBookmarkPostList.ts`, `e2e/virtualizer-scroll-adjust.spec.ts`, `docs/FE-ARCHITECTURE.md` §25, [PR #947](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/947))

  </details>

- `shared` 검색창에서 Tab을 누르면 키보드 초점이 사라지던 문제
  <details><summary>배경·구현</summary>

  최근 검색어가 6개 이상이면 검색창에서 Tab을 눌렀을 때 초점이 어디에도 보이지 않고, 한 번 더 눌러야 다음 버튼으로 갔다. Chrome은 안에 키보드로 갈 수 있는 요소가 없는 스크롤 상자에 Tab 초점을 주는데, 최근 검색어 목록이 여기 걸렸다. 초점이 검색창을 떠나는 순간 목록이 닫혀 초점도 함께 사라졌다. 이제 목록 상자를 Tab 순서에서 빼 한 번에 다음 버튼으로 간다. 화살표로 검색어를 고르는 동작은 그대로다.
  (`widgets/layout/navbar/ui/RecentSearchDropdown.tsx`, `e2e/recent-search-tab.spec.ts`(신규), `docs/SEARCH.md` §10, [PR #945](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/945))

  </details>

- `shared` 글·댓글·알림을 불러오지 못한 화면이 스스로 다시 연결
  <details><summary>배경·구현</summary>

  피드·글 화면·댓글·알림·내 댓글의 첫 조회가 실패하면 서버가 살아나도 새로고침하거나 다른 화면에 다녀와야 풀렸다. 에러 경계가 화면을 걷어 내면 React Query의 창 복귀·재연결 재조회가 돌지 않기 때문이다. 이제 서버 오류와 연결 끊김이면 "다시 연결하고 있어요."를 보이며 5·15·30초 뒤 세 번 다시 요청하고, 성공하면 화면이 열린다. 세 번 모두 실패하면 멈추고, 탭이 다시 보일 때마다 한 번씩 더 시도한다. 그 사이 글이 삭제됐으면 "없는 글" 안내로 바뀐다. [다시 시도] 버튼은 늘 함께 있고, 요청 한도처럼 곧바로 다시 보내도 막히는 실패는 버튼으로만 받는다. 댓글의 큰 "문제가 발생했어요" 화면은 작은 안내로 바뀌었고, 문구는 "글을 불러오지 못했어요."처럼 맞췄다(북마크 글 목록도 문구와 글자색이 같이 바뀐다). `AsyncBoundary`는 오류 화면을 `fallbackRender`로 그려, 부모가 다시 그려져도 시도 횟수를 잃지 않는다.
  (`shared/hooks/useFailedQueryRecovery.ts`(신규), `shared/ui/elements/QueryErrorFallback.tsx`(신규), `shared/ui/elements/AsyncBoundary.tsx`, `widgets/post/post-list/ui/PostList.tsx`, `pages/post/PostDetailPage.tsx`, `widgets/comment/comment-list/ui/CommentList.tsx`, `widgets/comment/my-comment-list/ui/MyCommentList.tsx`, `widgets/notification/notification-list/ui/NotificationList.tsx`, `widgets/bookmark/bookmark-post-list/ui/BookmarkPostList.tsx`, `shared/config/texts.ts`, `docs/POST.md` §5, [PR #933](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/933))

  </details>

- `shared` 키보드로 옮길 때 지금 위치를 알리는 테두리가 흐려 잘 보이지 않던 문제
  <details><summary>배경·구현</summary>

  초점 테두리를 회색 50%로 그려 바탕과의 대비가 버튼·링크 1.54:1(어두운 테마 1.87:1), 메뉴에서 고른 항목 1.09:1이었다. 이제 파란 2px 선으로 그려 가장 낮은 곳도 3.4:1(어두운 테마 4.7:1)이다. 버튼과 링크는 2px 띄우고, 입력칸은 테두리에 겹치고, 메뉴 항목과 넘친 부분을 자르는 상자 안에서는 안쪽에 그린다. 토스트와 그 안의 버튼도 같다. 오류가 난 입력칸은 선도 빨갛다. 버튼과 메뉴는 키보드로 쓸 때만 보이고 입력칸은 누를 때도 보인다. 마우스로 연 메뉴에까지 선이 나오지 않도록 누른 버튼이 초점을 받게 했고, 북마크 정렬 상자는 컴퓨터에서도 손을 뗄 때 열린다. 모든 화면에서 선의 굵기·대비·잘림을 e2e가 확인한다. (`packages/ui/src/styles/tokens.css`, `packages/ui/tokens/color.tokens.json`, `packages/ui/src/atoms/`, `widgets/layout/navbar/ui/RecentSearchDropdown.tsx`, `e2e/focus-indicator.cases.ts`, `docs/DESIGN-SYSTEM.md` §5, [PR #927](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/927))

  </details>

- `shared` 폰에서 신고 창을 열면 남아 있던 토스트가 신고 이유를 가리던 문제
  <details><summary>배경·구현</summary>

  링크를 복사하거나 북마크 폴더에서 뺀 직후 신고 창을 열면, 아래에 남은 토스트가 신고 이유 한두 개를 덮어 4~8초 동안 눌리지 않았다. 신고 창은 화면의 92%까지 차서 창 위에는 토스트가 들어갈 자리가 없다. 이제 창이 열려 있는 동안은 토스트가 화면 맨 위로 올라가고, 닫으면 원래 자리로 돌아온다. 글과 댓글의 신고에 함께 적용된다. 작은 폰에서는 되돌리기 토스트가 창의 제목과 설명을 최대 8초 덮는다. (`app/globals.css`, `features/report/create/ui/GlobalReportDialog.tsx`, `docs/POST.md` §5, [PR #924](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/924))

  </details>

- `bookmark` 폰에서 폴더 창을 다시 열면 토스트가 폴더 줄을 가리던 문제
  <details><summary>배경·구현</summary>

  폴더를 고른 뒤 바꾸려고 바로 창을 다시 열면, 아래에 남은 "저장했어요"나 되돌리기 토스트가 폴더 한두 줄을 덮어 4~8초 동안 눌리지 않았다. 이제 창이 열려 있는 동안은 토스트가 창 위로 올라가고, 닫으면 원래 자리로 돌아온다. 폴더 이름을 검색하느라 키보드가 떠 있을 때는 창 위에 자리가 없어 그대로 둔다. 글 등록 화면의 폴더 창도 같다. (`app/globals.css`, `features/bookmark/select/ui/BookmarkFolderSelectDialog.tsx`, `docs/BOOKMARK.md` §5, [PR #921](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/921))

  </details>

- `post` 필터 칩을 켜고 끌 때 옆 칩이 2px씩 움직이던 문제
  <details><summary>배경·구현</summary>

  칩이 꺼졌을 때만 보이지 않는 1px 테두리가 있어, 켜면 폭과 높이가 2px씩 줄었다. 테두리를 두 상태에 함께 두어 크기가 같다. (`packages/ui/tokens/components/filter-chip.tokens.json`, `packages/ui/src/elements/FilterChip.tsx`, [PR #920](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/920))

  </details>

- `shared` 메모·신고 창에 글을 쓰다 로그인이 풀리면 글이 사라지던 문제
  <details><summary>배경·구현</summary>

  메모, 신고, "다시 봐 달라고 하기" 창에 글을 쓰는 중에 로그인이 만료되거나 다른 탭에서 로그아웃하면, 로그인 창이 그 창을 바꿔 열며 쓰던 글이 사라졌다. 이제 같은 계정으로 다시 로그인하면 창과 글이 그대로 돌아온다. 저장은 자동으로 다시 보내지 않으니 [저장]을 다시 누르면 된다. 다른 계정으로 로그인하면 글을 지우고 피드로 가고, 로그인하지 않고 그 화면을 떠나려 하면 먼저 묻는다. 글은 메모리에만 두고 브라우저 저장소에 넣지 않는다. 다른 화면으로 가려고 로그인했다가 이탈 확인창에서 [계속 쓰기]를 고르면, 로그인을 마쳤는데도 로그인 창이 쓰던 글을 덮고 있던 문제도 함께 고쳤다(댓글을 쓸 때도 그랬다).
  (`app/hooks/useRestoreOverlayAfterSignIn.ts`(신규), `shared/store/heldOverlay.store.ts`(신규), `shared/hooks/useForgetOverlayWhenSignedOut.ts`(신규), `shared/lib/router/overlay-entry.ts`, `shared/config/back-closable-overlay.ts`, `shared/utils/auth.util.ts`, `shared/hooks/useUnsavedChangesGuard.ts`, `features/post/memo/hooks/usePostMemoForm.ts`, `features/report/create/hooks/useReportForm.ts`, `features/appeal/create/hooks/useAppealForm.ts`, `docs/AUTH.md` §8-I, [PR #926](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/926))

  </details>

- `shared` 메모·신고 창에 쓰던 글이 묻지 않고 사라지던 문제
  <details><summary>배경·구현</summary>

  메모, 신고, "다시 봐 달라고 하기" 창에 글을 쓰다 [취소]·Esc·뒤로가기를 누르면 묻지 않고 버렸다. 이제 쓴 글이 있으면 "창을 닫으면 입력한 내용이 사라져요. 그래도 닫을까요?"라고 묻고, [계속 쓰기]를 누르면 글이 그대로 남는다. 쓴 글이 있는 채 다른 화면으로 가거나 새로고침할 때도 묻는다. 글이나 댓글을 쓰다 나가거나 로그아웃할 때 뜨는 확인창도 머무는 버튼을 "취소"에서 "계속 쓰기"로 바꿔, 쓰던 글을 두고 떠날 때의 이름을 맞췄다. 신고 이유만 골랐으면 묻지 않고, 바깥을 누르는 것은 전처럼 아무 일도 없다. 창을 연 채 저장 안내의 [보기]나 하단 탭으로 떠났다가 뒤로 오면 창이 다시 열리던 것도 고쳤다. 화면 낭독기는 이 확인창의 오른쪽 위 X를 "계속 쓰기"로 읽는다(X는 취소와 같은데 [닫기] 버튼과 이름이 같았다). 정한 이유는 `docs/DECISIONS.md` 2026-12-31 항목에 있다.
  (`shared/hooks/useUnsavedChangesGuard.ts`, `shared/lib/router/overlay-entry.ts`, `shared/hooks/useBackClosableOverlay.ts`, `features/post/memo/hooks/usePostMemoForm.ts`, `features/report/create/hooks/useReportForm.ts`, `features/appeal/create/hooks/useAppealForm.ts`, `packages/ui/src/elements/dialog/alert-dialog/GlobalAlertDialogs.tsx`, `docs/UNSAVED-CHANGES-GUARD.md` §5, [PR #922](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/922))

  </details>

- `shared` 창 두 개가 겹치거나 닫은 창이 다시 나오던 문제
  <details><summary>배경·구현</summary>

  창을 여는 코드가 "같은 창이 이미 열렸는가"만 봐서, 다른 창이 열려 있으면 하나를 더 쌓았다. 폰 검색창을 연 채 하단 탭으로 로그인 창을 열었다 닫으면 검색창이 다시 나왔고, 창의 코드가 늦게 오면 먼저 누른 창이 뒤늦게 떴다. 늦게 온 메모 창이 삭제 확인창을 덮으면 닫히지도 않았다. 이제 창은 한 번에 하나만 열린다. 새 창을 열면 앞 창이 닫히며 바뀌고, 글을 쓰는 창(메모, 신고, "다시 봐 달라고 하기", 폰의 폴더 이름, 로그인) 위에서는 다른 창을 눌러도 쓰던 창이 그대로 있다. 확인창만 창 위에 뜬다. 늦게 온 창은 그 사이 다른 것을 눌렀으면 뜨지 않는다. 확인창이 떠 있을 때 로그인이 만료되면 확인창이 취소되고 로그인 창이 뜬다(전에는 확인창만 닫혔다). 바꿔 연 창을 닫으면 초점이 처음 누른 버튼(메모 창은 그 글의 메뉴 버튼)으로 간다. 창마다의 정책은 한 파일에 적고, 빠뜨리면 타입 검사가, 규칙을 건너뛰면 린트가 막는다. 떠날 때와 닫을 때 쓰던 글을 묻는 것과 로그인 뒤 되살리는 것은 이어지는 PR에서 한다. 정한 이유는 `docs/DECISIONS.md` 2026-12-31 항목에 있다.
  (`shared/lib/router/overlay-entry.ts`(신규), `shared/config/back-closable-overlay.ts`, `shared/hooks/useBackClosableOverlay.ts`, `shared/hooks/useUnsavedChangesGuard.ts`, `shared/utils/auth.util.ts`, `packages/ui/src/lib/hooks/useReturnFocus.ts`, `eslint.config.js`, `docs/BACK-NAVIGATION.md`, [PR #918](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/918))

  </details>

- `post` 링크 등록·수정이 실패해도 이유가 화면에 안 보이거나 틀리게 나오던 문제
  <details><summary>배경·구현</summary>

  스크롤을 내린 채 등록이나 수정이 실패하면 URL 칸과 이유가 상단바 뒤에 숨었고, 고른 폴더가 사라진 실패는 화면 아래에 떠서 알아채기 어려웠다. 이제 고칠 칸이 화면 가운데로 온다. 막힌 등록 버튼도 이미 등록한 링크나 사라진 폴더까지 모두 "http:// 또는 https://로 시작하는 웹 주소만"이라고 말하던 것을 실제 이유로 바꿨다. (`features/post/create/hooks/useCreatePost.ts`, `features/post/create/ui/CreatePostForm.tsx`, `features/post/create/ui/PostCreateBookmarkFolderField.tsx`, `features/post/update/hooks/useUpdatePost.ts`, [PR #916](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/916))

  </details>

- `bookmark` 폰에서 폴더 안을 검색한 뒤 다른 폴더를 열면 검색이 따라가던 문제
  <details><summary>배경·구현</summary>

  폰의 폴더 목록에는 글 검색칸이 없어, 검색 중인 줄 모른 채 새로 연 폴더의 글이 걸러져 보였다. 이제 다른 폴더를 열면 검색이 풀린다. 뒤로가기로 전 폴더에 돌아가면 검색이 남아 있고, 컴퓨터는 검색칸이 늘 보여 그대로 둔다. (`pages/bookmark/hooks/useBookmarkPage.ts`, [PR #916](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/916))

  </details>

- `bookmark` 폴더 이름 저장이 실패하면 쓴 이름이 지워지던 문제
  <details><summary>배경·구현</summary>

  이미 있는 이름이거나 연결이 끊겨 저장하지 못하면 입력칸이 원래 이름으로 돌아가 처음부터 다시 써야 했다. 이제 새 폴더 만들기처럼 쓴 이름이 남는다. (`features/bookmark/rename/hooks/useRenameBookmarkFolder.ts`, [PR #916](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/916))

  </details>

- `shared` 화면 읽기 프로그램이 고른 폴더와 펼친 요약을 모르던 문제
  <details><summary>배경·구현</summary>

  사이드바에서 고른 폴더, 폴더 선택 창에서 고른 줄, AI 요약이 펼쳐졌는지가 색과 그림으로만 보였다. 이제 상태를 함께 알리고, ⋮는 "개발 폴더 메뉴"처럼 어느 폴더의 메뉴인지, 등록 폼의 북마크 버튼은 이름표까지 읽힌다. 보이는 화면은 그대로다. (`widgets/bookmark/folder-nav/ui/BookmarkFolderSidebar.tsx`, `widgets/bookmark/folder-nav/ui/MobileBookmarkFolderList.tsx`, `features/bookmark/select/ui/BookmarkFolderSelectDialog.tsx`, `widgets/post/post-card/ui/PostCard.tsx`, `shared/config/texts.ts`, [PR #916](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/916))

  </details>

- `bookmark` 폰 폴더 목록에서 "새 폴더" 카드의 글자만 가운데에 있던 문제
  <details><summary>배경·구현</summary>

  다른 폴더 카드는 아이콘과 이름이 왼쪽에 맞는데, "새 폴더" 카드는 버튼의 기본 정렬을 풀지 않아 글자만 가운데에 있었다. 폴더 이름 검색([PR #898](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/898))으로 결과가 적을 때 더 눈에 띄어 왼쪽으로 맞췄다. (`widgets/bookmark/folder-nav/ui/MobileBookmarkFolderList.tsx`, [PR #899](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/899))

  </details>

- `bookmark` 터치 태블릿에서 폴더 목록이 뜰 때 행 높이가 바뀌던 문제
  <details><summary>배경·구현</summary>

  폴더 선택 창은 목록을 기다리는 동안 "미분류" 행과 폴더 자리를 먼저 그린다. 이 자리는 폭으로 높이를 정해, 터치 태블릿이나 가로로 돌린 폰에서는 40px로 그렸다가 목록이 오면 44px로 커졌다. 이제 실제 행처럼 주 입력이 마우스일 때만 40px로 줄인다. 데스크톱과 세로로 든 폰은 그대로다. (`features/bookmark/select/ui/BookmarkFolderSelectDialog.tsx`, [PR #886](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/886))

  </details>

- `bookmark` 폴더 담기·빼기 중 연결이 끊기면 폴더의 글 수가 틀린 채 남던 문제
  <details><summary>배경·구현</summary>

  글을 폴더에 담거나 뺄 때(전부 빼기 포함) 응답이 끝내 오지 않으면 화면을 누르기 전으로 되돌렸다. 서버가 이미 처리한 경우에는 되돌린 화면이 틀린 것인데, 피드와 폴더 안의 글 목록만 다시 받고 폴더 목록(글 수)과 글 상세는 다시 받지 않아 3분 동안 옛 값으로 보일 수 있었다. 이제 북마크 저장·해제처럼 네 곳을 모두 서버 값으로 다시 받는다. 서버가 실패라고 답했을 때도 같다. 앞선 요청까지 실패했으면 되돌린 값도 틀릴 수 있어서다. 두 번 연달아 끊겨야 생기는 드문 경우다. 문서와 코드를 대조하다 찾았다.
  (`entities/bookmark/folder/api/bookmark-folder.keys.ts`, `entities/bookmark/folder/api/bookmark-folder.queries.ts`, `docs/POST.md`, `docs/BOOKMARK.md`, [PR #881](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/881))

  </details>

- `user` 회원 탈퇴 안내의 삭제 목록에 메모와 받은 알림이 빠져 있던 문제
  <details><summary>배경·구현</summary>

  탈퇴하고 14일이 지나면 나만 보는 메모와 받은 알림도 지워지는데, 계정 설정의 안내에는 "북마크·좋아요·조회 기록"만 적혀 있었다. 두 기능이 나중에 생기면서 문구가 따라오지 않았다. 되돌릴 수 없는 삭제라 미리 알도록 "북마크·좋아요·조회 기록·메모·받은 알림"으로 고쳤다. 지우는 동작은 그대로다. 문서와 코드를 대조하다 찾았다.
  (`shared/config/texts.ts`, `docs/MYPAGE.md`, [PR #882](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/882))

  </details>

- `auth` 로그인한 상태에서는 비밀번호 찾기·재설정 화면이 열리지 않던 문제
  <details><summary>배경·구현</summary>

  평소 계정으로 로그인해 둔 브라우저에서 관리자 사이트의 [비밀번호 새로 정하기]나 재설정 메일 링크를 누르면 홈으로 보내졌다. 이제 로그인과 상관없이 두 화면이 열린다. 재설정을 마치면 지금 로그인이 살아 있는지 서버에 한 번 확인한다. 다른 계정을 재설정했으면 로그인을 그대로 두고 홈으로, 로그인한 그 계정을 재설정했으면 로그인 화면으로 간다. 화면 맨 아래 링크는 로그인한 사람에게만 "홈으로 이동"으로 보인다. 로그인하지 않은 사람에게는 달라지는 것이 없다.
  (`app/routes/AppRoutes.tsx`, `entities/auth/api/auth.queries.ts`, `features/auth/password-reset/ui/PasswordResetExitLink.tsx`(신규), `docs/AUTH.md`, [PR #878](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/878))

  </details>

- `shared` 저장·메일 보내기 버튼을 연달아 누르면 요청이 두 번 나갈 수 있던 문제
  <details><summary>배경·구현</summary>

  글 수정·메모·프로필 저장과 비밀번호 재설정 메일·인증 메일 보내기는 요청을 기다리는 동안 버튼을 잠가 두 번째 클릭을 막는다. 그런데 React Query는 요청이 시작된 것을 `setTimeout` 뒤에 알려서, 그 몇 ms 사이에 또 누르면 요청이 두 번 나갔다. 마우스 입력을 약 5ms 간격으로 넣으면 다섯 곳 모두 매번 두 번 나갔다. 보통 속도에서는 34ms부터, CPU를 6배 느리게 하면 73ms부터 재현되지 않아, 사람이 겪을 일은 드물다. 이제 누르는 순간 바뀌는 값으로 한 번 더 막는다. 메일 두 가지는 서버도 같은 키로 중복을 거르고 있었다.
  (`features/post/update/hooks/useUpdatePost.ts`, `features/post/memo/hooks/usePostMemoForm.ts`, `features/account/update/hooks/useUpdateAccount.ts`, `features/auth/password-reset/hooks/useRequestPasswordReset.ts`, `features/auth/email-verification/hooks/useResendEmailVerification.ts`, [PR #877](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/877))

  </details>

- `shared` 삭제·확인을 빠르게 두 번 누르면 요청이 두 번 나가던 문제
  <details><summary>배경·구현</summary>

  확인 창은 닫힐 때 0.2초 동안 흐려지는데, 그동안 버튼이 남아 있어 두 번째 클릭이 같은 일을 또 했다. 글을 삭제하면 "포스트를 삭제했어요."와 "이미 삭제된 포스트라 화면을 갱신했어요."가 함께 떴고, 탈퇴는 신청이 두 번 나갔다. 창이 뜬 직후 0.4초의 클릭은 이미 무시했지만 닫히는 동안은 막지 않았다. 이제 닫히는 창 안의 클릭은 무시한다. 글·댓글·폴더 삭제, 탈퇴, 공개 전환, 로그아웃, 이탈 확인 창이 같은 부품이라 함께 고쳐진다. 일반 대화상자와 드롭다운 메뉴도 스토리에서 같은 문제가 재현돼 같은 조건을 넣었다. 처음 누른 클릭의 동작과 닫히는 모양·시간은 그대로다. 계획은 [`docs/plans/2026-12-23-double-submit-guard.md`](docs/plans/2026-12-23-double-submit-guard.md).
  (`packages/ui/src/atoms/alert-dialog.tsx`, `packages/ui/src/atoms/dialog.tsx`, `packages/ui/src/atoms/dropdown-menu.tsx`, `docs/FE-ARCHITECTURE.md`, [PR #873](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/873))

  </details>

- `auth` Mac에서 Caps Lock을 꺼도 켜져 있다는 안내가 남던 문제
  <details><summary>배경·구현</summary>

  비밀번호 칸의 "Caps Lock이 켜져 있어요."([PR #821](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/821))가 Caps Lock을 꺼도 다음 글자를 칠 때까지 남았다. 꺼진 줄 모르고 확인하려고 친 글자가 가려진 비밀번호에 섞이고, 그대로 보내면 틀린 횟수가 늘었다. Mac의 Chrome과 Safari는 끌 때 `keyup`만 보내는데 그 신호를 읽지 않은 것이 원인이다. 이제 끄는 순간 사라진다. 로그인·가입·재설정·변경·탈퇴의 비밀번호 칸에 모두 적용된다. 다른 창이나 비밀번호가 아닌 칸에서 끄면 그 신호가 오지 않아, 비밀번호 칸에서 다음 키를 칠 때 사라진다.
  (`entities/auth/hooks/useCapsLock.ts`, `docs/AUTH.md`, [PR #875](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/875))

  </details>

- `comment` 시스템 알림을 누르면 앱만 앞으로 오고 그 댓글로 가지 않던 문제
  <details><summary>배경·구현</summary>

  앱을 뒤로 보내고 시스템 알림을 누르면 앱만 앞으로 올 때가 있었다. 서비스 워커(탭이 닫혀 있어도 도는 스크립트)가 열린 화면을 직접 이동시켰는데, 워커가 설치되기 전에 열린 화면은 브라우저가 그 이동을 거절한다. 이제 워커는 열린 화면에 어느 댓글인지만 알리고 이동은 화면이 한다. 페이지를 통째로 다시 열지 않아, 같은 글에 쓰던 댓글이 남고 새 글을 쓰는 중이면 앱의 확인 창이 먼저 뜬다. 새 서비스 워커는 앱을 한 번 열고 모두 닫았다 다시 열면 적용된다.
  (`public/firebase-messaging-sw.js`, `app/hooks/useNotificationClickMessage.ts`(신규), `app/hooks/useOpenNotifiedComment.ts`(신규), `docs/FCM-PUSH-NOTIFICATION.md`, [PR #833](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/833))

  </details>

- `comment` 알림의 "보러가기"로 가도 새 댓글이 보이지 않던 문제
  <details><summary>배경·구현</summary>

  댓글 목록은 받은 뒤 3분 동안 다시 받지 않는데, "보러가기"는 이동만 했다. 그래서 방금 본 글이면 알림이 알려 준 댓글이 목록에 없었고 새로고침해야 보였다. 이제 누르면 그 글의 댓글과 상세를 새로 받고, 도착하면 그 댓글로 스크롤해 강조한다. 이미 그 글을 보고 있을 때도 같다. 알림이 오는 순간에는 받지 않는다. 최신 댓글이 맨 위에 붙어 읽던 댓글이 밀리기 때문이다.
  (`app/hooks/useOpenNotifiedComment.ts`(신규), `app/hooks/useFcmForegroundMessage.ts`(`shared/lib/firebase`에서 옮김), `entities/comment/api/comment.keys.ts`, `e2e/notification-open-comment.spec.ts`(신규), [PR #833](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/833))

  </details>

- `user` 닉네임을 비우고 새로 쓰면 "사용 가능"인데 저장 버튼이 잠기던 문제
  <details><summary>배경·구현</summary>

  계정 설정에서 닉네임을 다 지우고(또는 전체 선택 후 한글로) 새로 쓰면, 칸 아래에 "사용 가능한 닉네임이에요."가 떠도 [저장하기]가 눌리지 않았다. 한 글자를 더 쳐야 풀렸다. 저장 버튼 조건이 닉네임 오류를 `||` 사슬 맨 끝에서만 읽어, 입력하는 동안 폼이 오류를 구독하지 않았기 때문이다. 칸을 비울 때 생긴 "2자 이상" 오류가 연달아 한 번 더 나면 오류가 풀린 뒤에도 그 값을 들고 있었다. 오류를 렌더마다 먼저 꺼내 두도록 바꿨다([react-hook-form formState Rules](https://react-hook-form.com/docs/useform/formstate)의 논리 연산자 주의). 계정이 캐시에 있는 상태로 칸을 비우고 영문·한글로 새로 쓰는 컴포넌트 테스트를 더했다. 같은 패턴을 쓰는 다른 폼은 없다. (`features/account/update/ui/UpdateAccountForm.tsx`, `features/account/update/ui/UpdateAccountForm.test.tsx`(신규), [PR #806](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/806))

  </details>

- `shared` 로그인·삭제·공개 전환이 실패하면 처리되지 않은 오류가 남던 문제
  <details><summary>배경·구현</summary>

  로그인, 글 삭제, 댓글 삭제, 글 카드의 공개/비공개 전환이 실패하면 안내 토스트는 떴지만, 오류를 받는 곳이 없어 브라우저 콘솔에 `Uncaught (in promise)`가 남았다. 비밀번호를 틀린 로그인도 해당했다. 재설정 메일([PR #792](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/792))과 같은 문제라, 결과를 기다리는 세 곳은 훅에서 실패를 받고 기다리지 않는 공개 전환은 `mutate`로 바꿨다. 화면과 안내 문구는 그대로다.
  (`features/auth/login/hooks/useLogin.ts`, `features/post/delete/hooks/usePostDelete.ts`, `features/comment/delete/hooks/useDeleteComment.ts`, `widgets/post/post-card/hooks/usePostCard.ts`, `docs/POST.md`, `docs/COMMENT.md`, [PR #793](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/793))

  </details>

- `bookmark` 폴더에서 글을 뺀 뒤 키보드 초점이 화면 맨 앞으로 돌아가던 문제
  <details><summary>배경·구현</summary>

  북마크 화면에서 카드의 북마크 창으로 그 폴더를 빼면 카드가 목록에서 바로 빠진다. 창이 닫힌 뒤 초점을 돌려줄 버튼이 없어, 키보드로 글을 정리하면 매번 화면 맨 앞부터 다시 Tab을 눌러야 했다. 이제 다음 카드의 북마크 버튼으로 초점이 간다. 다음 카드가 없으면 이전 카드, 목록이 비면 폴더 제목이다. 옮길 곳은 사용자가 정했다. 응답이 오기 전에 Esc로 닫고 그 요청이 실패하는 드문 경우에는 초점이 여전히 맨 앞으로 갈 수 있다. 보완 코드가 읽기 어렵고 새 버그 위험이 있어 고치지 않고 `docs/BOOKMARK.md` §11에 적었다. 계획은 [`docs/plans/2026-12-19-bookmark-dialog-return-focus.md`](docs/plans/2026-12-19-bookmark-dialog-return-focus.md).
  (`features/bookmark/toggle/utils/bookmark-return-focus.util.ts`(신규), `features/bookmark/toggle/hooks/useGlobalPostBookmarkFolderDialog.ts`, `features/bookmark/toggle/hooks/postBookmarkFolderDialog.store.ts`, `features/bookmark/select/ui/BookmarkFolderSelectDialog.tsx`, `features/bookmark/rename/ui/BookmarkFolderTitle.tsx`, `e2e/bookmark-folder-focus.spec.ts`(신규), `docs/BOOKMARK.md`, [PR #790](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/790))

  </details>

- `comment` 댓글 수정을 저장하는 중에 단축키를 또 누르면 두 번 저장되던 문제
  <details><summary>배경·구현</summary>

  댓글을 고치고 ⌘/Ctrl+Enter로 저장할 때, 응답이 오기 전에 한 번 더 누르면 같은 수정 요청이 또 나갔다. 저장 버튼은 막혀 있지만 단축키는 버튼을 거치지 않아서다. 내용이 있는데도 빈 댓글처럼 입력칸이 빨갛게 강조되기도 했다. 이제 저장하는 동안의 단축키는 무시하고, 저장에 실패하면 전처럼 다시 누를 수 있다.
  (`features/comment/update/hooks/useUpdateComment.ts`, `features/comment/update/ui/CommentEditForm.tsx`, `docs/COMMENT.md`, [PR #792](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/792))

  </details>

- `auth` 비밀번호 재설정 메일 요청이 실패하면 처리되지 않은 오류가 남던 문제
  <details><summary>배경·구현</summary>

  메일 요청이나 [다시 보내기]가 실패하면 안내 토스트는 떴지만, 오류를 받는 곳이 없어 브라우저 콘솔에 `Uncaught (in promise)`가 남았다. 새 비밀번호 설정 화면과 같은 방식으로 훅에서 받는다. 화면과 안내 문구는 그대로다.
  (`features/auth/password-reset/hooks/useRequestPasswordReset.ts`, `docs/AUTH.md`, [PR #792](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/792))

  </details>

- `shared` 저장·생성 버튼을 누르면 로딩 표시가 잠깐 깜빡이던 문제
  <details><summary>배경·구현</summary>

  버튼을 누르면 글자가 "저장 중..."이나 도는 아이콘으로 바뀌고 입력칸과 [취소]가 흐려지는데, 요청이 금방 끝나면 이 변화가 스쳐 지나가 깜빡임으로 보였다. 이제 0.5초 안에 끝나면 흐려지거나 글자가 바뀌지 않고, 더 걸리면 전과 같은 표시가 나온다. 다시 누르는 것은 전처럼 바로 막는다. 폴더 만들기와 이름 바꾸기, 저장 창의 폴더 줄, 글·댓글·프로필 수정, 로그인과 가입, 비밀번호·계정 폼, 인증 메일 재전송, 글 카드의 자물쇠에 적용했다. 보통 3초쯤 걸리는 링크 등록은 전처럼 바로 "등록 중..."이 나온다. 새 훅을 만들지 않고 이미 있는 `useDelayedLoading`을 썼고, 흐려짐만 속성 `data-pending-grace`와 CSS 규칙으로 막는다. 계획은 [`docs/plans/2026-12-19-pending-display-delay.md`](docs/plans/2026-12-19-pending-display-delay.md).
  (`app/globals.css`, `features/bookmark/`, `widgets/bookmark/folder-nav/ui/`, `features/auth/`, `features/account/`, `features/post/update/ui/UpdatePostForm.tsx`, `features/comment/update/ui/CommentEditForm.tsx`, `widgets/post/post-card/ui/PostCard.tsx`, `e2e/pending-display.spec.ts` 외 2개, `app/PendingDisplay.test.tsx`, `docs/FE-ARCHITECTURE.md` §12-A, [PR #788](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/788))

  </details>

- `comment` 내 글을 지운 뒤에도 거기 단 댓글이 내 댓글에 남던 문제
  <details><summary>배경·구현</summary>

  글을 지우면 거기 달린 댓글도 서버에서 함께 지워진다. 그런데 글을 지운 탭은 내 댓글 목록을 다시 받지 않아, 조금 전에 내 댓글을 열어 봤다면 3분 안에는 지워진 댓글이 그대로 보였다. 이제 글을 지우면 내 댓글도 다시 받는다. 삭제가 실패로 끝나도 응답만 끊겼을 수 있어 같이 다시 받는다. 다른 사람이 자기 글을 지운 경우는 이 탭이 알 수 없어 예전과 같이 목록을 다시 받을 때 사라진다.
  (`entities/post/api/post.queries.ts`, `entities/comment/@x/post.ts`(신규), `e2e/post-delete.spec.ts`, `docs/POST.md`, `docs/COMMENT.md`, [PR #791](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/791))

  </details>

- `bookmark` "전체"·"미분류"에서 링크 공유 버튼이 줄 가운데에 떠 있던 문제
  <details><summary>배경·구현</summary>

  넓은 화면에서 폴더를 고르면 링크 공유 버튼이 정렬 칸 바로 왼쪽에 있는데, "전체"와 "미분류"에서는 200px쯤 떨어져 줄 가운데에 있었다. 이름을 바꿀 수 없는 두 화면은 제목을 따로 그리는데, 그 제목이 남는 폭을 차지하라는 클래스를 받지 않아서다. 머리 줄에 제목과 정렬 칸만 있을 때는 드러나지 않다가 버튼이 들어오면서([PR #719](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/719)) 보이게 됐다. 이제 세 화면에서 버튼 자리가 같다.
  (`features/bookmark/rename/ui/BookmarkFolderTitle.tsx`, `e2e/bookmark.spec.ts`, `docs/BOOKMARK.md`, [PR #781](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/781))

  </details>

- `bookmark` 저장 창에서 화면 키보드를 닫으면 창이 다시 열리는 것처럼 보이던 문제
  <details><summary>배경·구현</summary>

  폰에서 폴더 이름을 검색하거나 새 폴더 이름을 쓰다 뒤로가기로 키보드를 닫으면, 저장 창이 바닥으로 떨어졌다가 약 0.3초 동안 다시 올라왔다. 키보드가 뜰 때는 창 윗부분이 잠깐 화면 위로 벗어났다. 여닫는 애니메이션에 쓰려고 붙인 시간이 높이 변화에도 걸려서다. 이제 키보드로 화면 높이가 바뀌면 움직임 없이 바로 새 높이로 놓인다. 가로로 돌린 폰의 가운데 창도 같다. 여닫는 움직임은 그대로다. 화면 높이를 바꿔 흉내 낸 브라우저에서 확인했고, 배포 뒤 실제 폰에서도 폴더 이름 검색 중 키보드를 닫아 확인했다.
  (`packages/ui/src/elements/dialog/SheetDialogContent.tsx`, `e2e/bookmark-sheet-height.mobile.spec.ts`, `docs/BOOKMARK.md`, `docs/COMMENT.md`, [PR #778](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/778))

  </details>

- `bookmark` 폴더가 많으면 새 폴더를 만들어도 화면에 안 보이던 문제
  <details><summary>배경·구현</summary>

  새 폴더는 목록 맨 끝에 생겨, 폴더가 많으면 화면 밖이라 만들어졌는지 알 수 없었다. 이제 데스크톱 사이드바와 링크 등록 화면의 폴더 창에서 "○○ 폴더를 만들었어요."가 뜨고 목록이 새 폴더까지 스크롤된다. 폰의 폴더 창에서는 화면 아래에 뜨는 알림이 새 폴더 줄을 가려, 알림 없이 스크롤만 한다. 만든 뒤 목록을 다시 받아야 줄이 생기므로 나타난 다음 한 번만 따라가고, 폴더 창은 화면 키보드가 떠 있으면 내려간 뒤에 따라간다. 카드의 저장 창은 "○○에 저장했어요."가 이미 뜨고 닫혀서, 모바일 폴더 카드 목록은 누른 자리에 바로 나타나서 그대로 두었다.
  (`entities/bookmark/folder/hooks/useScrollToCreatedFolder.ts`(신규), `widgets/bookmark/folder-nav/hooks/useFolderSidebar.ts`, `widgets/bookmark/folder-nav/hooks/useCreateFolderForm.ts`, `features/bookmark/select/hooks/useBookmarkFolderSelect.ts`, `features/post/create/hooks/usePostCreateBookmarkFolderField.ts`, `shared/config/texts.ts`, `docs/BOOKMARK.md`, [PR #783](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/783))

  </details>

- `bookmark` 폰에서 폴더 이름을 치는 동안 검색 결과가 한 줄만 보이던 문제
  <details><summary>배경·구현</summary>

  폰에서 폴더 이름을 검색하면 키보드 위로 결과가 한 줄만 보였다. 키보드가 뜨면 화면 높이가 줄고, 시트의 70% 상한이 그 줄어든 높이에 다시 걸려서다. 이제 키보드가 떠 있는 동안에는 시트가 위 16px만 남기고 커지고, 키보드가 내려가면 70%로 돌아간다. 사진과 같은 크기(411×478px)에서 등록 화면의 창은 1줄에서 4줄, 카드의 창은 3줄에서 6줄이 보인다. 새 폴더 이름을 쓰는 동안도 큰 채로 둔다. 키보드는 `visualViewport` 높이가 150px 넘게 줄었는지로 판단한다. 데스크톱과 폭이 768px 이상인 화면(가로로 돌린 큰 폰 등)의 가운데 창은 그대로다. 실제 크기로 만든 시안을 보고 사용자가 골랐다. 계획은 [`docs/plans/2026-12-19-bookmark-sheet-keyboard.md`](docs/plans/2026-12-19-bookmark-sheet-keyboard.md).
  (`features/bookmark/select/hooks/useScreenKeyboardOpen.ts`(신규), `features/bookmark/select/ui/BookmarkFolderSelectDialog.tsx`, `e2e/bookmark-sheet-height.mobile.spec.ts`, `docs/BOOKMARK.md`, [PR #783](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/783))

  </details>

- `shared` 밝은 테마에서 마우스를 올린 "삭제"와 좋아요의 빨간 글자가 흐리던 문제
  <details><summary>배경·구현</summary>

  글과 댓글 메뉴의 "삭제"를 고르거나 좋아요, 필터 "초기화", 폴더 고르기 창의 "북마크 제거"·"북마크 안 함"에 마우스를 올리면 빨간 글자와 바탕의 대비가 4.0~4.4로 떨어졌다(작은 글자의 기준은 4.5). 바탕이 칠해지거나, 글 좋아요처럼 글자가 옅어져서다. 이제 그동안만 더 진한 빨강을 써서 5.4~6.4다. 글 좋아요는 마우스를 올리면 흐려졌는데 반대로 진해진다. 평소 모습과 어두운 테마는 그대로다. 화면 접근성 검사가 메뉴를 열기만 하고 항목을 고르지 않아 못 잡고 있었다. 고른 상태와 마우스를 올린 상태 다섯 가지를 검사에 더했다. 함께 접근성 린트(`eslint-plugin-jsx-a11y`)를 켜서 이름 없는 이미지나 주소 없는 링크를 코드를 쓸 때 막는다. 두 안의 화면을 보고 사용자가 골랐다.
  (`packages/ui/tokens/`(원본과 생성물), `features/post/like/ui/LikePostButton.tsx`, `features/comment/like/ui/LikeCommentButton.tsx`, `features/bookmark/select/ui/BookmarkFolderSelectDialog.tsx`, `widgets/post/post-card/ui/PostCard.tsx`, `widgets/comment/comment-list/ui/CommentItem.tsx`, `widgets/post/post-list/ui/PostListFilter.tsx`, `e2e/page-a11y.cases.ts`, `eslint.config.js`, [PR #759](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/759))

  </details>

- `shared` 댓글 이미지를 확대한 뒤 한 손가락으로 옮길 수 없던 문제
  <details><summary>배경·구현</summary>

  댓글 이미지 창에서 두 손가락으로 벌리면 브라우저가 화면 전체를 확대했고, 그다음 한 손가락으로 끌면 움직이지 않았다. 창의 배경 스크롤 잠금(Radix Dialog의 `RemoveScroll`)이 두 손가락 동작만 통과시키고 한 손가락 이동은 막아서다. 데스크톱에서 트랙패드로 확대한 뒤 두 손가락으로 옮기는 것도 같은 이유로 막혔다. 이제 창 안에서 이미지만 확대한다. 두 손가락으로 벌리거나 두 번 탭하면 커지고, 한 손가락으로 끌면 옮겨진다. 데스크톱은 ctrl+휠·트랙패드 핀치·더블클릭으로 확대하고, 끌거나 휠을 굴려 옮긴다. 이미지를 눌러도 창이 닫히지 않는다(닫기는 바탕·닫기 버튼·Esc·뒤로가기). 사진 보기 라이브러리 세 곳(PhotoSwipe·yet-another-react-lightbox·Fancybox)의 기본 동작을 견줘 정했다. 창이 열려 있는 동안에는 맨 위로 버튼도 숨긴다. 네이버 앱에서 창 위로 버튼이 보였다는 제보가 있었고, 그 원인은 확인하지 못했다. 계획은 [`docs/plans/2026-12-19-image-viewer-zoom.md`](docs/plans/2026-12-19-image-viewer-zoom.md).
  (`packages/ui/src/elements/dialog/image-viewer/ImageViewer.tsx`, `packages/ui/package.json`, `app/layouts/app-layout/AppLayout.tsx`, `e2e/image-viewer-zoom.spec.ts`, `e2e/image-viewer-zoom.mobile.spec.ts`, [PR #771](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/771))

  </details>

### Security

- `shared` 이미지를 올릴 주소 하나로 한 번만 올림
  <details><summary>배경·구현</summary>

  이미지를 올릴 때 서버가 10분짜리 임시 주소를 주고, 회원당 1분 10장·한 시간 30장 한도는 주소를 줄 때 센다. 주소 하나로 한 번만 올리도록, 파일을 올릴 때 "같은 이름이 없을 때만 저장"하라는 조건(`If-None-Match: *`)을 함께 보낸다. BE가 주소의 서명에 같은 조건을 넣는 변경이 이어서 배포된다. 댓글 이미지와 프로필 사진을 올리는 화면과 걸리는 시간은 그대로다. 계획은 [`docs/plans/2026-12-29-single-use-upload-url.md`](docs/plans/2026-12-29-single-use-upload-url.md).
  (`shared/image/upload.api.ts`, `docs/COMMENT.md` §5, `docs/MYPAGE.md` §5, `docs/VERSION-COMPATIBILITY.md`, [PR #907](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/907))

  </details>

- `bookmark` 폴더나 글의 댓글이 한도에 닿으면 이유를 알림
  <details><summary>배경·구현</summary>

  한 사람이 끝없이 만들 수 있던 폴더와 댓글에 BE가 한도를 두었다. 폴더는 회원당 200개, 댓글은 글 하나에 500개와 본문 합계 500KB까지다. 닿으면 일반 실패 문구 대신 이유를 알린다. 폴더는 "폴더는 200개까지 만들 수 있어요. 안 쓰는 폴더를 지운 뒤 다시 시도해 주세요.", 댓글과 답글은 "이 글에는 댓글을 더 달 수 없어요.", 본문 합계가 찬 글에서 댓글을 더 길게 고치면 "이 글의 댓글이 가득 차서 더 길게 고칠 수 없어요."다. 쓰던 내용은 남는다. 정할 때 가장 많은 것이 폴더 27개, 댓글 45개라 평소에는 볼 일이 없다. 계획은 [`docs/plans/2026-12-29-usage-limits.md`](docs/plans/2026-12-29-usage-limits.md).
  (`entities/bookmark/folder/utils/bookmark-folder.util.ts`, `entities/comment/utils/comment.util.ts`, `shared/config/error-code.ts`, `shared/config/texts.ts`, `docs/BOOKMARK.md` §5, `docs/COMMENT.md`, [PR #906](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/906))

  </details>

- `auth` 비밀번호를 연속 5번 틀리면 잠기고, 틀릴 때마다 몇 번째인지 알림
  <details><summary>배경·구현</summary>

  로그인이 막혀도 "로그인에 실패했어요."만 나와, 비밀번호가 틀린 것인지 막힌 것인지 알 수 없었다. 이제 로그인·비밀번호 변경·탈퇴에서 틀리면 "5회 실패 시 로그인이 잠겨요. (2/5)"처럼 첫 번째부터 횟수를 알린다. 5번째에는 잠기고, 비밀번호 찾기로 새로 정하면 바로 풀린다고 안내한다(로그인한 채 쓰는 변경·탈퇴에서는 로그아웃한 뒤라고 알린다). 시간이 지나도 풀리지 않는다. 다시 들어오게 할 때 본인인지 확인하라는 국내 안내서를 따랐다. 같은 네트워크에서 로그인 시도가 많아 막히면 "오후 4시 이후에 다시 시도해주세요."처럼 다시 할 수 있는 시각을 알린다. 잠그는 것은 BE가 하고, 횟수는 사용자가 정했다. 계획은 [`docs/plans/2026-12-17-password-lockout-domestic.md`](docs/plans/2026-12-17-password-lockout-domestic.md).
  (`shared/utils/error.util.ts`, `shared/config/texts.ts`, `shared/types/common.type.ts`, `entities/auth/api/auth.queries.ts`, `entities/account/api/account.queries.ts`, `e2e/login.spec.ts`, `docs/AUTH.md`, [PR #757](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/757), [PR #760](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/760))

  </details>

- `auth` 새로 정하는 비밀번호가 추측하기 쉬우면 막고 이유를 알림
  <details><summary>배경·구현</summary>

  `password1!`처럼 조건만 채운 쉬운 비밀번호로 가입할 수 있었다. 이제 가입·비밀번호 재설정·변경에서 같은 글자 반복, 이어지는 숫자나 키보드 줄, 이메일 앞부분, 흔한 단어에 숫자만 붙인 비밀번호를 막는다. 네 조건을 다 채운 순간 조건 목록 위에 "추측하기 쉬운 비밀번호예요."가 뜬다. 지금 쓰는 비밀번호는 쉬워도 그대로 로그인된다. 국내 안내서(KISA 2019, ISMS-P 2023.11)가 피하라고 든 것을 따랐고, 글자 수 경계와 단어 목록은 직접 정했다. BE도 같은 규칙으로 다시 확인한다.
  (`entities/auth/utils/auth.util.ts`, `entities/auth/config/auth.const.ts`, `entities/auth/model/auth.schema.ts`, `entities/auth/hooks/usePasswordFieldsFeedback.ts`, `features/auth/signup/hooks/useSignUp.ts`, `features/auth/password-reset/hooks/useConfirmPasswordReset.ts`, `features/auth/password-change/hooks/useChangePassword.ts`, `e2e/signup.spec.ts`, `docs/AUTH.md`, [PR #760](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/760))

  </details>

### Tests

- `e2e` 쓰기 요청을 보내는 곳을 두 번 눌러 보고, 새로 생긴 곳을 빠뜨리면 실패
  <details><summary>배경·구현</summary>

  두 번 눌렀을 때의 대처를 기능을 만들 때마다 사람이 챙겨야 했고, 확인 창의 문제([PR #873](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/873))도 그래서 놓쳤다. 이제 화면 코드에서 쓰기 요청 훅을 부르는 34곳을 모두 적어 두고, 22곳과 댓글 단축키 2곳은 브라우저에서 실제로 두 번 눌러 요청이 한 번인지 센다. 나머지 12곳은 두 번 가도 되는 이유를 적었다. 새로 보내는 곳을 더하고 어느 쪽에도 적지 않으면 단위 테스트가, 누르는 법을 빠뜨리면 타입 검사가 실패한다.
  (`src/test/submit-sites.ts`(신규), `src/test/submit-sites.test.ts`(신규), `e2e/double-press.cases.ts`(신규), `e2e/double-press.spec.ts`(신규), `docs/FE-ARCHITECTURE.md`, `docs/TESTING.md`, [PR #877](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/877))

  </details>

### Notes

- 로그인이 최대 30일까지 이어지는 것은 BE [PR #375](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/375)의 변경이고 먼저 배포했다. 버튼이 쓰는 `POST /auth/logout-all`은 그 전부터 있었다.
- **배포 순서: infra(업로드 버킷 CORS가 `if-none-match`를 받음) → FE([PR #907](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/907)) → BE(서명에 조건을 넣음).** FE가 infra보다 먼저거나 BE가 FE보다 먼저면 이미지 올리기가 모두 실패한다. 되돌릴 때는 BE 먼저.
- BE API 의존: `link-sphere_BE_NEW` [PR #336](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/336)(글 요청·응답에 `memo`, 2026-12-23 배포)과 [PR #339](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/339)(`PUT /post/{id}/memo`) 필요. **배포 순서: BE 먼저 → FE.** 거꾸로면 메모 창의 저장이 실패한다. 되돌릴 때는 FE 먼저.
- BE API 의존: `link-sphere_BE_NEW` [PR #331](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/331) 필요(`GET /post`에 넣어도 되고 빼도 되는 쿼리 `author` 추가, 2026-12-22 배포). **배포 순서: BE 먼저 → FE.** 거꾸로면 BE가 모르는 `author`를 무시해 이름을 눌러도 걸러지지 않은 전체 목록이 나온다. 되돌릴 때는 FE 먼저.

## [0.22.0] - 2026-12-17

2026-11-16부터 2026-12-16까지 병합된 변경이다. 그 전 변경은 v0.21.0에 있다. 두 버전으로 나눈 이유도 거기에 적었다.

### Added

- `bookmark` 폴더가 9개 이상이면 저장 창·사이드바에서 폴더 이름으로 검색
  <details><summary>배경·구현</summary>

  폴더가 많아지면 원하는 폴더가 한눈에 안 들어온다는 요청이었다(운영 기준 최대 26개). 폴더가 9개 이상이면 북마크 저장 창의 제목 아래와 데스크톱 북마크 페이지 사이드바의 "내 폴더" 아래에 폴더 이름 검색칸이 생긴다. 9는 데스크톱 저장 창 목록에 한 번에 보이는 줄 수다. 폴더 목록은 이미 전부 받아 두므로 화면에서 대소문자·공백을 무시하고 부분 일치로 거르고, 서버 요청은 늘지 않는다. 저장 창은 검색 중 최근 구획·"내 폴더" 제목을 없애고 맞는 폴더만 한 번씩 보이며, 미분류도 이름이 맞을 때만 보인다. 맞는 폴더가 없으면 `"검색어" 폴더 만들기`로 만들고 바로 그 폴더에 저장한다(사이드바는 만들고 검색을 푼다). 저장 창의 ESC는 검색어를 먼저 지우고, 창을 닫으면 검색어가 지워진다. 저장 창 검색칸의 Enter는 첫 결과에 저장하지 않고 커서만 빼 화면 키보드를 내린다. 사이드바 검색칸의 ESC도 검색어를 지운다. 검색칸이 있으면 데스크톱 저장 창 목록을 384px로 고정해 걸러져도 창이 움직이지 않는다. 모바일 폴더 카드 목록에는 두지 않았다. 계획은 [`docs/plans/2026-12-07-bookmark-folder-name-search.md`](docs/plans/2026-12-07-bookmark-folder-name-search.md), 동작은 `docs/BOOKMARK.md` §5 "폴더 이름 검색".
  (`entities/bookmark/folder/hooks/useFolderNameSearch.ts`(신규), `entities/bookmark/folder/hooks/useCreateFolderFromQuery.ts`(신규), `entities/bookmark/folder/utils/bookmark-folder.util.ts`, `entities/bookmark/folder/config/bookmark-folder.const.ts`, `features/bookmark/select/hooks/useBookmarkFolderSelect.ts`, `features/bookmark/select/ui/BookmarkFolderSelectDialog.tsx`, `widgets/bookmark/folder-nav/hooks/useFolderSidebar.ts`, `widgets/bookmark/folder-nav/ui/FolderSidebar.tsx`, `shared/config/texts.ts`, `e2e/bookmark-folder-dialog.spec.ts`, `docs/BOOKMARK.md`, [PR #720](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/720))

  </details>

- `bookmark` 폴더 화면 머리의 [링크 공유]로 그 폴더를 골라 둔 채 등록 화면 열기
  <details><summary>배경·구현</summary>

  폴더에 링크를 넣으려면 하단 탭이나 메뉴로 등록 화면에 가서 북마크 칸을 열고 폴더를 다시 골라야 했다. 이제 북마크 화면 머리(넓은 화면은 정렬 왼쪽의 테두리 버튼, 좁은 화면은 연필과 ↕ 사이의 44px ＋ 아이콘)를 누르면 등록 화면의 북마크 칸에 그 폴더가, "전체"·"미분류"에서는 "미분류"가 골라져 있다. 폴더는 이동 상태(`location.state`의 `bookmarkPreset`)로 넘기고 폼 기본값에 넣어, 아무것도 쓰지 않고 나가도 이탈 확인이 뜨지 않는다. 등록 화면에서 새로고침해 폴더 목록 캐시가 비어도 이름이 "미분류"로 잘못 보이지 않게, 폴더를 골라 둔 채 들어오면 칸을 열기 전에도 목록을 받는다. 공개 여부 기본값과 등록 뒤 피드 이동은 그대로다. 버튼 자리·문구·"전체"에서 고를 값은 사용자가 미리보기를 보고 정했다. 계획은 [`docs/plans/2026-12-07-bookmark-page-submit-link.md`](docs/plans/2026-12-07-bookmark-page-submit-link.md).
  (`pages/bookmark/BookmarkPage.tsx`, `pages/bookmark/hooks/useBookmarkPage.ts`, `features/post/create/hooks/useCreatePost.ts`, `features/post/create/hooks/usePostCreateBookmarkFolderField.ts`, `shared/config/texts.ts`, `docs/BOOKMARK.md`, [PR #719](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/719))

  </details>

- `post` URL 앞에 장소명 등이 붙은 공유 문구를 넣으면 URL과 제목으로 나누기
  <details><summary>배경·구현</summary>

  네이버 지도의 "링크 복사"는 `알배기 독막로3길 35 2층 https://naver.me/…`처럼 URL 앞에 장소명·주소를 붙여 준다. 지금까지는 URL 칸 값 전체를 URL로 검증해 "http:// 또는 https://로 시작하는 웹 주소만 등록할 수 있어요."가 뜨고 등록·미리보기가 막혔다. 이제 값이 http(s)://로 시작하지 않는데 안에 http(s):// 주소가 있으면 URL만 남기고, 제목 칸이 비었으면 나머지 글자를 제목으로 옮긴 뒤 URL 칸 아래에 안내한다. 직접 쓴 제목은 덮지 않는다. 클라이언트에서 나눠 등록 전에 결과를 보고 고칠 수 있고 BE API 계약은 그대로다. 붙여넣기 이벤트가 아니라 값 구독으로 나눠 키보드 클립보드 입력도 잡고, react-hook-form이 값이 바뀐 뒤 끝난 옛 검증을 버려 형식 오류 문구가 깜빡이지 않는다. 수정 폼은 URL을 바꾸면 제목을 비우는 기존 규칙 뒤에 앞 글자를 채운다. 계획은 [`docs/plans/2026-11-27-shared-text-url-split.md`](docs/plans/2026-11-27-shared-text-url-split.md).
  (`shared/utils/url.util.ts`, `entities/post/hooks/useSharedTextUrlSplit.ts`(신규), `features/post/create/hooks/useCreatePost.ts`, `features/post/create/ui/CreatePostForm.tsx`, `features/post/update/hooks/useUpdatePost.ts`, `features/post/update/ui/UpdatePostForm.tsx`, `shared/config/texts.ts`, `docs/POST.md`, [PR #697](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/697))

  </details>

- `post` 메신저에 글 주소를 붙이면 그 글의 제목·설명·썸네일로 미리보기
  <details><summary>배경·구현</summary>

  글 주소(`/post/<id>`)는 어떤 글이든 같은 앱 HTML이라, 카카오톡·Slack에 붙이면 어느 글이든 사이트 기본 미리보기만 나왔다. 이제 CloudFront Function `spa-fallback`이 링크 미리보기 봇(Slack·Facebook·Discord·WhatsApp·X·카카오·Telegram·LinkedIn, 검색 봇은 제외)의 글 상세 GET만 오리진을 BE로 바꿔 `/api/og/post/<id>`로 보낸다. BE(#225)가 공개 글이면 그 글의 값을, 볼 수 없는 글이면 사이트 이름·소개만 담은 OG 태그 HTML을 5분 캐시로 준다. 사람과 검색 봇이 받는 화면은 그대로다. 오리진 변경은 런타임 `cloudfront-js-2.0`에서만 돼 배포 전에 CloudShell에서 런타임을 바꿨고, 코드 첫 줄에 `import cf from 'cloudfront';`가 생겼다. 배포 시험(`test-function`)은 오리진 선택을 보지 않아, 시험 케이스는 바뀐 주소를, vitest는 `cf` 대역으로 오리진 선택을 확인한다. 봇 UA 토큰마다 근거 문서를 Function 주석에 적었다. 운영 절차는 `docs/DEPLOY.md` "메신저 미리보기 봇", 계획은 [`docs/plans/2026-11-19-post-link-in-app-and-og.md`](docs/plans/2026-11-19-post-link-in-app-and-og.md) Phase 2.
  (`infra/cloudfront-functions/spa-fallback.js`, `infra/cloudfront-functions/test-cases.json`, `infra/cloudfront/snapshot.json`, `scripts/lib/cloudfront-function-deploy.js`·`.d.ts`, `scripts/deploy-cloudfront-functions.js`, `src/app/routes/cloudfront-functions.test.ts`, `src/test/scripts/cloudfront-function-deploy.test.ts`, `src/shared/api/generated/openapi.json`·`openapi.gen.ts`, `docs/DEPLOY.md`, `docs/SYSTEM-ARCHITECTURE.md`, [PR #669](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/669))

  </details>

- `comment` 공유 버튼으로 복사한 글 링크를 다른 글의 댓글 입력칸에서 한 번 눌러 넣기
  <details><summary>배경·구현</summary>

  "LinkSphere 링크를 클립보드에 들고 있을 때 댓글 입력칸에 붙여넣기 버튼을 보여 주자"는 요청이었다. 웹 페이지는 클립보드를 읽어야만 내용을 알 수 있고, 읽으면 Safari·Firefox는 링크가 아닐 때도 매번 붙여넣기 확인이, Chrome은 권한 창이 뜬다. 그래서 읽지 않고, 데스크톱에서 글 카드의 공유 버튼이 클립보드에 직접 쓴 공개 글의 링크를 이 탭의 메모리에 기억한다. 다른 글의 빈 댓글 입력칸(인라인 폼·답글 폼·좁은 창의 하단 시트)에 포커스하면 입력칸 안 왼쪽 아래에 `링크 넣기 · <글 제목>` 버튼이 보이고, 누르면 주소와 공백 한 칸이 들어가며 포커스는 입력칸에 남는다. 글자를 입력하거나 포커스가 입력칸·버튼 밖(다른 폼·빈 곳)으로 나가면 버튼이 내려가고 다시 포커스해야 돌아온다 — 그래서 맨 위 폼과 답글 폼에 함께 보이지 않는다(#663). 버튼을 마우스로 누르는 동안에는 입력칸이 포커스를 잃지 않아, Safari처럼 클릭한 버튼에 포커스를 주지 않는 브라우저에서도 클릭 전에 버튼이 사라지지 않는다. Enter는 그대로 줄바꿈이다. 비공개 글은 기억하지 않고(복사하면 그 전 기억도 비운다), 모바일 공유 시트로 건넨 링크·원본 링크 복사·주소창에서 복사한 링크는 대상이 아니다. 새로고침하거나 새 탭으로 열면 기억이 없다. 방향·자리·문구·모양(파란 테두리 버튼)은 실제 스타일 시안을 나란히 보고 사용자가 골랐다. 근거와 기각한 안은 `docs/COMMENT.md` §5 "복사한 글 링크 넣기".
  (`copiedPostLink.store.ts`(신규), `useCopiedPostLinkSuggestion.ts`(신규), `usePostCard.ts`, `CommentForm.tsx`, `CommentComposer.tsx`, `texts.ts`, `e2e/comment-copied-link.spec.ts`(신규), `docs/COMMENT.md`, [PR #659](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/659), [PR #663](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/663))

  </details>

- `post` 좋아요가 10,000개를 넘으면 "좋아요한" 필터 목록 위에 범위를 안내
  <details><summary>배경·구현</summary>

  BE가 "좋아요한" 필터를 최근에 좋아요한 10,000개 안에서만 거르게 바꿨다(BE #222, 좋아요한 글 번호를 한 번에 넘기는 수에 한계가 있다). 말없이 자르면 오래전에 좋아요한 글이 왜 안 나오는지 알 수 없어, BE가 잘랐다고 알릴 때(목록 응답의 `likedFilterLimit`)만 목록 위에 "최근 좋아요 10,000개까지 보여요"를 적는다. 자리와 모양은 자판 보정 안내와 같고(사용자 선택, 필터 카드 안에 두는 안과 실제 화면으로 비교), 결과가 없을 때도 빈 목록 안내 위에 함께 보인다. 숫자는 서버 값을 쓴다. 좋아요가 10,000개 이하이면 화면은 그대로다. 근거는 `docs/SEARCH.md` §5.
  (`PostList.tsx`, `usePostList.ts`, `texts.ts`, `openapi.gen.ts`, `e2e/liked-filter-limit.spec.ts`, `docs/SEARCH.md`, [PR #645](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/645))

  </details>

- `bookmark` 북마크 저장 한도(10,000개)에 닿으면 이유와 해결 방법을 안내
  <details><summary>배경·구현</summary>

  BE가 회원당 북마크를 10,000개로 제한하면서(BE #221, 409 `BOOKMARK_LIMIT_EXCEEDED`) 그 거절을 화면이 "북마크 저장에 실패했어요."로만 알리면 다시 눌러도 같은 결과라 벗어날 방법이 없다. 이제 북마크가 새로 생기는 세 자리에서 "북마크는 10,000개까지 저장할 수 있어요. 기존 북마크를 정리한 뒤 다시 시도해 주세요."를 보인다 — 폴더 선택 창의 미분류 저장·폴더 담기는 기존 실패 토스트 자리(1개), 삭제 뒤 되돌리기는 닫을 때까지 남는 토스트, 북마크와 함께 하는 글 등록은 폼 안내 줄이다(글도 등록되지 않는다). 토스트에는 북마크함 전체로 가는 "북마크 보기" 버튼이 문구 아래 줄 오른쪽에 있다(배치는 토스트 래퍼가 정한다, #641) — 창이 열린 칸에서 누르면 그 칸을 교체해 뒤로 돌아와도 창이 다시 열리지 않는다. 글 등록 폼에는 버튼을 두지 않았다(누르면 작성 중인 폼을 떠나게 된다). 이미 북마크한 글의 재저장·폴더 이동과 해제는 한도와 상관없이 그대로 된다. 409는 다시 보내지 않는다. 문구의 숫자는 BE 상수와 손으로 맞춘다(스펙에 실을 자리가 없다). 운영에서 이 한도에 닿을 회원은 지금 없다(최대 95개, 2026-11-17 읽기 전용 조회). (`features/bookmark/toggle/hooks/usePostCardBookmarkFolderDialog.ts`, `entities/post/utils/post.util.ts`, `shared/config/error-code.ts`, `shared/config/texts.ts`, `shared/api/generated/openapi.json`·`openapi.gen.ts`(설명 문구만), `e2e/bookmark-folder-dialog.spec.ts`, `docs/BOOKMARK.md`, [PR #638](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/638))

  </details>

### Changed

- `shared` 댓글·프로필 사진을 고르는 순간 올려 등록할 때 기다리지 않음
  <details><summary>배경·구현</summary>

  올린 파일을 서버가 검사한 뒤 공개하게 바꾼 뒤(#738) 등록을 누르고 5.7~6.0초를 기다렸다. 전송·검사·복사가 남아 구간을 더 줄일 수 없어 시작을 앞당겼다. 댓글 작성·답글·수정과 프로필 사진은 이제 사진을 고르는 순간(붙여넣기·끌어놓기 포함) 올리기와 검사를 시작하고, 등록할 때는 남은 만큼만 기다린다. 올리는 중인 사진은 어둡게 덮고 가운데 도는 표시를 보인다. 서버가 거절한 댓글 사진은 빨간 테두리와 경고 아이콘으로 자리에 남고 이유가 등록 버튼 위에 뜨며, 그 사진을 빼야 등록된다. 거절된 프로필 사진은 원래 사진으로 돌아가고 토스트로 알린다. 끊김·한도·혼잡처럼 시간이 지나면 풀리는 실패는 알리지 않고 등록할 때 다시 올린다. X로 빼거나 취소하거나 프로필 사진을 다시 고르면 올린 파일을 서버에서도 지운다(BE #244). 로그인 전이거나 이메일 미인증이면 미리 올리지 않고, 올리는 중에 로그아웃하면 멈춘다. 등록하지 않은 사진도 업로드 한도(1분 10장, 한 시간 30장)에 들어간다. 동작은 `docs/COMMENT.md` §5 "고르는 순간 올린다", 결정은 `docs/DECISIONS.md` 2026-12-16, 계획은 [`docs/plans/2026-12-16-image-upload-on-select.md`](docs/plans/2026-12-16-image-upload-on-select.md).
  (`shared/lib/upload/uploadImageAndGetUrl.ts`, `shared/lib/upload/useImageUploadStates.ts`(신규), `shared/api/upload.api.ts`, `shared/hooks/useImageAttachments.ts`, `entities/comment/utils/comment.util.ts`, `entities/account/api/account.api.ts`, `entities/account/api/account.queries.ts`, `features/comment/create/`, `features/comment/update/`, `features/account/update/`, `packages/ui/src/elements/ImageAttachmentPreviews.tsx`, `shared/config/texts.ts`, `e2e/image-upload-on-select.spec.ts`(신규), [PR #745](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/745))

  </details>

- `post` 터치 기기에서 URL 칸에 링크를 붙여 넣으면 화면 키보드를 닫음
  <details><summary>배경·구현</summary>

  휴대폰에서 링크를 붙여 넣어도 키보드가 남아, 직접 닫아야 미리보기와 버튼으로 넘어갈 수 있었다. 이제 글 등록·수정 화면에서 등록할 수 있는 링크(앞에 글자가 붙은 공유 문구 포함)가 한 번에 들어오면 URL 칸의 포커스를 빼 키보드를 닫는다. 직접 타이핑하거나 형식이 틀린 값을 붙여 넣으면 고칠 수 있게 그대로 두고, 터치가 주 입력이 아닌 기기도 그대로다. 붙여넣기 신호 없이 글자를 통째로 넣는 키보드 클립보드도 알아본다. 붙여 넣은 주소를 고치려면 칸을 다시 눌러야 한다. 자동으로 닫는 방식과 두 화면 모두 적용은 사용자가 정했다. 계획은 [`docs/plans/2026-12-15-close-keyboard-on-link-paste.md`](docs/plans/2026-12-15-close-keyboard-on-link-paste.md).
  (`entities/post/utils/post.util.ts`, `entities/post/model/post.schema.ts`, `features/post/create/ui/CreatePostForm.tsx`, `features/post/update/ui/UpdatePostForm.tsx`, `e2e/post-create.mobile.spec.ts`, `docs/POST.md`, [PR #724](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/724))

  </details>

- `shared` 댓글 첨부 이미지 빼기 버튼의 호버 고리를 없애고 공용 UI 색 이름 정리를 마침
  <details><summary>배경·구현</summary>

  디자인 토큰 2단계 Phase 5b의 마지막 PR 14(칩·표면·틀)다. 누르는 칩·필터 칩·끌어 놓기 덮개·카드·아바타·구분선·글이 든 구분선·링크 썸네일·첨부 이미지 미리보기가 부품 토큰(`packages/ui/tokens/components/`)에서 만든 레시피(`packages/ui/src/recipes/`)를 읽는다. 화면이 바뀌는 것은 하나다. 댓글 입력·수정 칸의 첨부 이미지 미리보기에서 빼기(X) 버튼의 1px 테두리를 지워, 마우스를 올렸을 때 옅어진 바탕 둘레에 보이던 고리가 사라진다(게이트 5에서 2026-11-28에 정함. 딤 색에는 선으로 쓰는 이름이 없다). 구분선과 글이 든 구분선은 높이 1px 칸의 배경 칠에서 1px 위 테두리로 바꿨고 보이는 모양은 그대로다. 버튼 조립 부품과 페이지 틀(EditButton, BackToTopButton, ImageAttachmentButton, AuthLayout, ErrorLayout), 앱 전용 MarkdownContent, 안내 토스트의 설명 글자색, 패키지 토큰 CSS의 기본 테두리·외곽선색은 색 이름만 새 이름으로 바꿨다(값은 같다). 이것으로 공용 UI 부품 59개가 모두 레시피를 읽거나(32개) 토큰 파일 없이 이유를 적었고(27개), 옛 shadcn 색 이름을 막는 린트(`custom-tailwind/no-legacy-color`)를 공용 UI(`src/shared`, `packages/ui/src`. 스토리·테스트 제외)까지 넓혔다. 생성기에는 속성 하나(최대 높이)를 더했다. 근거와 실측은 `docs/DESIGN-SYSTEM.md` §5·§9, 옮기며 보고 그대로 둔 것은 §11.
  (`packages/ui/tokens/components/{action-chip,filter-chip,drop-target-overlay,card,avatar,divider,labeled-divider,link-thumbnail,image-attachment-previews}.tokens.json`(신규), `packages/ui/scripts/build-tokens.js`, `packages/ui/src/recipes/*.recipe.gen.ts`, `packages/ui/src/atoms/link-thumbnail.tsx`, `packages/ui/src/styles/tokens.css`, `src/shared/ui/atoms/{card,avatar,divider,labeled-divider}.tsx`, `src/shared/ui/elements/{ActionChip,FilterChip,DropTargetOverlay,ImageAttachmentPreviews,EditButton,BackToTopButton,ImageAttachmentButton,MarkdownContent}.tsx`, `src/shared/ui/layouts/{AuthLayout,ErrorLayout}.tsx`, `src/shared/lib/toast/NoticeToast.tsx`·`NoticeToast.test.tsx`(클래스 이름을 단언하는 기대값 1곳), `src/shared/ui/elements/{FormAlert,EmptyState}.tsx`·`packages/ui/src/lib/tailwind/utils.ts`(주석의 옛 이름), `src/shared/ui/ApiContract.test.tsx`, `eslint.config.js`, `scripts/lib/no-legacy-color-rule.js`, `docs/DESIGN-SYSTEM.md`, `docs/DESIGN-SYSTEM-ROADMAP.md`, [PR #714](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/714))

  </details>

- `shared` 다크 토스트 바탕을 밝게, 기본 토스트를 우리 색으로, 태그 배지 글자를 진하게
  <details><summary>배경·구현</summary>

  디자인 토큰 2단계 Phase 5b의 PR 13(알림·상태)이다. 토스트·배지·아이콘 원·폼 알림·스켈레톤·스피너·빈 화면·오류 화면이 부품 토큰(`packages/ui/tokens/components/`)에서 만든 레시피(`packages/ui/src/recipes/`)를 읽는다. 화면이 바뀌는 것은 셋이다. ① 라이트에서 보조 배지(게시글 카드의 태그)의 글자가 gray.900 → gray.950(본문 글자 `fg.neutral`, 게이트 5에서 2026-11-28에 정함). ② 다크에서 종류 토스트(성공·오류·경고·안내)의 바탕과 테두리가 밝아진다. 종류 색을 섞는 바탕을 바닥(gray.950)에서 떠 있는 층(`bg.layer-floating`, gray.900)으로 바꿔 대화창·메뉴와 같은 층에 맞췄다(2026-11-30 사용자 결정). 다크 제목 대비는 8.64~10.29:1이고 라이트는 그대로다. ③ 기본·로딩 토스트(푸시 알림, 계정 수정 중)와 토스트 안 버튼이 sonner의 고정 색 대신 우리 의미 색을 쓴다(같은 날 결정). 다크는 바탕이 순검정 → gray.900, 테두리가 흰색 10%가 되고, 라이트는 테두리(`#ededed` → gray.200)와 글자·버튼 바탕(`#171717` → gray.950)이 조금 진해진다. 토스트의 색은 클래스가 아니라 sonner가 읽는 CSS 변수 15개로 정하고, 그 값을 부품 토큰에서 만든다. sonner의 CSS가 층 밖에 있어 걸린 적이 없던 토스트 색 클래스 10개와, 배지가 늘 `div`라 맞을 일이 없던 링크 호버 클래스 5개를 지웠다. 생성기에 라이브러리 변수 칸(`vars`)과 색을 섞는 확장(`mix`)을 더했다. 근거와 실측은 `docs/DECISIONS.md` 2026-11-30 "토스트 바탕", `docs/DESIGN-SYSTEM.md` §5·§9.
  (`packages/ui/tokens/components/{sonner,badge,featured-icon,form-alert,skeleton,spinner,empty-state,error-state}.tokens.json`(신규)·`badge.dark.tokens.json`(신규), `packages/ui/scripts/build-tokens.js`, `packages/ui/src/recipes/*.recipe.gen.ts`, `packages/ui/src/atoms/{sonner,spinner}.tsx`, `src/shared/ui/atoms/{badge,featured-icon,skeleton}.tsx`, `src/shared/ui/elements/{FormAlert,EmptyState,ErrorState,LoadMoreError}.tsx`, `src/shared/ui/atoms/sonner.stories.tsx`, `src/shared/ui/elements/dialog/alert-dialog/GlobalAlertDialogs.stories.tsx`, `src/shared/ui/ApiContract.test.tsx`, `docs/DESIGN-SYSTEM.md`, `docs/DECISIONS.md`, [PR #711](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/711))

  </details>

- `shared` 다크 대화창 바탕을 밝게, 메뉴에서 고른 항목 글자를 진하게, 툴팁이 트리거 쪽에서 커지게
  <details><summary>배경·구현</summary>

  디자인 토큰 2단계 Phase 5b의 PR 12(대화창·메뉴·툴팁)다. 대화창·확인 창·메뉴·툴팁·단축키 칸이 부품 토큰(`packages/ui/tokens/components/`)에서 만든 레시피(`packages/ui/src/recipes/`)를 읽는다. 화면이 바뀌는 것은 게이트 5(2026-11-28 사용자 결정)에서 정한 것 가운데 이 묶음 몫과 툴팁 하나다. ① 다크에서 대화창·확인 창·북마크 폴더 시트·로그인 창의 바탕이 gray.950 → gray.900(떠 있는 층 `bg.layer-floating`, 메뉴·선택 목록과 같은 색, 당근 대화창 명세와 같음). 닫기 버튼의 키보드 초점 링 간격도 창 바탕을 따라 같은 색으로 바뀐다. ② 메뉴에서 키보드나 포인터로 고른 항목의 글자가 라이트에서 gray.900 → gray.950(본문 글자 `fg.neutral`, 당근 메뉴 항목 명세와 같음). ③ 메뉴 구분선은 배경 칠에서 1px 위 테두리로 바꿨다(화면 그대로). ④ 툴팁이 뜰 때 가운데가 아니라 트리거 쪽 가장자리를 기준으로 커진다. 기준점을 정하는 클래스의 변수 문법(대괄호)이 Tailwind 4에서 `var()` 없이 나가 선언이 무효였는데, 괄호 문법으로 고쳐 메뉴·선택 목록과 같아졌다. 단축키 칸이 툴팁 안에 놓였을 때의 글자색 이름도 바꿨지만 그 규칙이 걸리는 곳이 없어 화면은 그대로다. 생성기에 상태 꼬리 2개와 속성 4개를 더했다. 메뉴의 위험 항목 모양은 종류 속성을 보는 선택자에서 종류별 클래스로 바뀌어, 쓰는 쪽이 글자색을 넘기면 이제 그쪽이 이긴다(앱에는 위험 종류를 쓰는 곳이 없다).
  (`packages/ui/tokens/components/{dialog,alert-dialog,dropdown-menu,tooltip,kbd}.tokens.json`(신규)·`dropdown-menu.dark.tokens.json`(신규), `packages/ui/scripts/build-tokens.js`, `packages/ui/src/recipes/*.recipe.gen.ts`, `src/shared/ui/atoms/{dialog,alert-dialog,dropdown-menu,kbd}.tsx`, `packages/ui/src/atoms/tooltip.tsx`, `src/shared/ui/elements/dialog/SheetDialogContent.tsx`, `src/shared/ui/elements/dialog/alert-dialog/GlobalAlertDialogs.tsx`, `src/shared/ui/elements/dialog/image-viewer/ImageViewer.tsx`, `src/shared/ui/ApiContract.test.tsx`, `docs/DESIGN-SYSTEM.md`, [PR #710](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/710))

  </details>

- `shared` 다크 입력칸·선택·체크박스 테두리를 옅게, 선택 항목·버튼 글자를 진하게
  <details><summary>배경·구현</summary>

  디자인 토큰 2단계 Phase 5b의 PR 10(입력 부품)이다. 입력칸·여러 줄 입력·선택·체크박스·스위치·라벨이 Button(#705)처럼 부품 토큰(`packages/ui/tokens/components/`)에서 만든 레시피(`packages/ui/src/recipes/`)를 읽는다. 화면이 바뀌는 것은 게이트 5(2026-11-28 사용자 결정)에서 정한 둘뿐이다. ① 선택 목록에서 키보드로 고른 항목, 버튼 outline·ghost의 호버 글자, secondary 버튼 글자가 라이트에서 gray.900 → gray.950(본문 글자 `fg.neutral`, 당근 menu-item·select-item과 같음). ② 다크에서 입력칸·여러 줄 입력·선택 트리거·체크박스·outline 버튼의 테두리가 흰색 15% → 10%(카드와 같은 선 `stroke.neutral-weak`, 당근 텍스트 입력 명세와 같음). 배경으로 쓰던 옛 이름 `input`은 같은 값의 새 의미 색 `bg.neutral-weak-alpha`로, 입력칸 라이트 바탕은 새 의미 색 `bg.transparent`로 옮겨 화면이 그대로다. ②의 결과로 다크 outline 버튼의 키보드 포커스 테두리도 라이트·입력칸처럼 포커스 링 색으로 보인다. 전에는 다크 테두리 지정이 CSS에서 뒤에 와 포커스 테두리를 가렸다(2026-11-29 사용자 확인). 선택 구분선은 배경 칠에서 1px 위 테두리로 바꿨다(화면 그대로). 생성기에 상태 꼬리 7개와 속성 6개를 더했다. 선택 트리거의 높이는 크기마다 클래스 하나라, 쓰는 쪽이 높이 클래스를 넘기면 이제 그쪽이 이긴다(앱에는 그런 곳이 없고, Storybook의 선택 `IconOnly` 스토리만 36px → 32px가 됐다).
  (`packages/ui/tokens/components/{input,textarea,select,checkbox,switch,label}.tokens.json`(신규)·`.dark.tokens.json`(신규 4), `packages/ui/tokens/components/button*.tokens.json`, `packages/ui/tokens/color*.tokens.json`, `packages/ui/tokens/palette.tokens.json`, `packages/ui/scripts/build-tokens.js`, `packages/ui/src/recipes/*.recipe.gen.ts`, `src/shared/ui/atoms/{input,textarea,select,checkbox,switch,label}.tsx`, `src/shared/ui/ApiContract.test.tsx`, `docs/DESIGN-SYSTEM.md`, `docs/DECISIONS.md`, [PR #708](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/708))

  </details>

- `shared` 앱 화면의 색 클래스를 새 이름으로 옮기고 최근 검색에서 고른 줄 글자를 진하게
  <details><summary>배경·구현</summary>

  디자인 토큰 2단계 PR 7이다. #702에서 더한 당근(SEED) 꼴 색 이름(글자 fg, 배경 bg, 선 stroke로 시작)으로 앱 층(`src/shared` 밖의 app·pages·widgets·features·entities)의 313곳(47개 파일)과 e2e 단언 2곳을 옮겼다. 상태색은 쓰는 유틸리티에 따라 같은 역할의 글자·배경·선 이름으로 나눴고 값은 같다(옛 이름 → 새 이름 짝 54개를 라이트·다크 브라우저 계산값으로 비교). 값이 바뀐 곳은 하나다: 최근 검색 드롭다운에서 키보드·마우스로 고른 줄의 글자(옛 accent-foreground 3곳)를 본문 글자 fg.neutral로 합쳐 라이트에서 gray.900 → gray.950으로 조금 진해졌다(다크는 같음). 그전에는 고른 줄이 고르지 않은 줄보다 옅었고, 당근도 눌림 배경 위 글자를 따로 두지 않는다. 미리보기를 보고 사용자가 정했다(2026-11-27). 값을 지키려고 종류가 어긋난 채 둔 8곳(피드 카드 구분선, 인증 카드 테두리 4곳, 댓글 강조 링 2곳, 알림 점 링)은 줄마다 이유를 단 짝 린트 예외다. 앱 층에서 옛 shadcn 색 이름을 다시 쓰지 않게 ESLint `custom-tailwind/no-legacy-color`를 새로 걸었다(공용 UI 부품은 5단계에서 옮긴 뒤). 결정 기록은 `docs/DECISIONS.md` 2026-11-27 "범용 색 이름", 계획은 [`docs/plans/2026-11-24-design-tokens-stage2.md`](docs/plans/2026-11-24-design-tokens-stage2.md) Phase 4.
  (`src/app/globals.css`를 포함한 앱 층 47개 파일, `e2e/comment-icon-scroll.spec.ts`, `e2e/bookmark-folder-hover-menu.spec.ts`, `scripts/lib/no-legacy-color-rule.js`·`.d.ts`(신규), `src/test/scripts/no-legacy-color-rule.test.ts`(신규), `eslint.config.js`, `packages/ui/tokens/shadcn.tokens.json`과 생성물, `docs/DESIGN-SYSTEM.md`, `docs/DECISIONS.md`, `.claude/skills/design-tokens/SKILL.md`, `.claude/CLAUDE.md`)

  </details>

- `post` 목록 카드 썸네일을 외부 원본 대신 BE가 줄여 둔 사본으로 받음
  <details><summary>배경·구현</summary>

  피드 첫 화면의 외부 og 이미지 한 장이 1.44MB라 Lighthouse CI의 `/post` 이미지 합계가 경고 기준 1,000,000바이트를 넘었다(#689 CI 1,730,230). 500KB를 넘는 원본은 한 사이트가 아니라 10곳에서 나왔다. BE(#230)가 글을 쓸 때 og 이미지를 받아 가로 960px로 줄인 사본을 FE 버킷의 `og-thumbnails/`에 두고 응답에 `ogImageThumbnail`로 준다. 피드·북마크의 목록 카드는 사본이 있으면 사본(사이트와 같은 주소, 1년 캐시)을, 없으면 원본을 그린다. 상세 화면은 카드를 최대 896px로 크게 그려 원본을 쓴다. 기존 글 314개 중 293개에 사본이 생겼고(첫 사본 392,553B → 53,752B), 나머지 21개(형식 미지원·404 등)는 원본을 계속 받는다. 방식(글을 쓸 때 사본을 만든다)·저장 위치·크기는 사용자 결정, 비교한 안은 `docs/DECISIONS.md` 2026-11-25 "피드 외부 썸네일". 계획은 [`docs/plans/2026-11-25-og-thumbnail.md`](docs/plans/2026-11-25-og-thumbnail.md).
  (`src/widgets/post/post-card/ui/PostCard.tsx`, `PostCard.test.tsx`(신규), `src/shared/api/generated/openapi.json`·`openapi.gen.ts`, `src/mocks/fixtures/post.fixtures.ts`, `docs/PERFORMANCE.md`, `docs/DECISIONS.md`, `docs/DEPLOY.md`, `docs/CACHE-STRATEGY.md`, `docs/SYSTEM-ARCHITECTURE.md`, `docs/SERVICE-GLOSSARY.md`, `docs/ONBOARDING.md`, [PR #690](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/690))

  </details>

- `shared` 모서리 반경 토큰 4개를 기준 값 계산식에서 고정 값으로 바꿈
  <details><summary>배경·구현</summary>

  디자인 시스템 2단계(토큰)의 첫 PR이다. 범용 토큰의 값을 손으로 쓴 CSS 대신 원본 파일(DTCG 형식 JSON)에 두고 CSS·토큰 목록·토큰 표를 원본에서 만든다. 토큰의 이름과 값은 그대로 옮겼고 반경만 달라진다. 전에는 기준 값 하나(`--radius: 0.625rem`)에서 `calc(var(--radius) - 4px)`처럼 계산했는데, DTCG 형식은 계산식을 적을 수 없어 브라우저 기본 글자 크기 16px에서의 계산값을 고정 값으로 옮겼다(`sm` 0.375rem, `md` 0.5rem, `lg` 0.625rem, `xl` 0.875rem. 사용자 결정, 2026-11-24). 기본 글자 크기가 16px이면 화면이 같다(6·8·10·14px). 브라우저 설정에서 기본 글자 크기를 바꾼 경우에만 세 단계가 조금 달라진다 — 20px일 때 `sm` 8.5 → 7.5px, `md` 10.5 → 10px, `xl` 16.5 → 17.5px(`lg`는 12.5px 그대로, Chromium에서 측정). 반경 전체를 한 번에 바꾸던 `--radius` 변수는 없어졌다. 색·z-index·글자 크기 토큰은 계산값이 그대로다(토큰 100개를 라이트·다크에서 전후 비교해 차이 0건).
  (`packages/ui/tokens/*.tokens.json`(신규), `packages/ui/scripts/build-tokens.js`(신규), `packages/ui/src/styles/tokens.gen.css`(신규)·`tokens.css`, `packages/ui/src/generated/tokens.gen.ts`(신규), `scripts/generate-token-docs.js`(신규), `docs/DESIGN-TOKENS.md`(신규), `docs/DESIGN-SYSTEM.md`, `docs/DECISIONS.md`, [PR #687](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/687))

  </details>

- `comment` 댓글 입력 폼의 이미지 첨부와 취소·등록 버튼을 한 줄로 합쳐 40px 낮춤
  <details><summary>배경·구현</summary>

  "글자 수·이미지 첨부·댓글 등록이 줄을 하나씩 차지해 입력 영역이 높다"는 요청이었다. 작성·답글·수정 폼(넓은 화면 인라인·좁은 화면 하단 시트 포함)의 입력칸 아래를 글자 수 → 미리보기 → 첨부 썸네일 → 실패 안내 → 도구 줄(왼쪽 이미지 첨부, 오른쪽 취소·등록) 순서로 바꿨다. 폼 높이는 경우마다 40px 줄었다(빈 폼 196 → 156px, 모킹한 화면에서 측정). 글자 수는 입력칸 바로 아래 그대로다. 글자 수까지 같은 줄에 두는 안, 글자 수와 첨부를 한 줄에 두는 안과 비교해 사용자가 골랐고, 전·후 실제 화면을 나란히 보고 확인했다. 첨부 버튼과 썸네일이 다른 줄로 가야 해서 공용 부품 `ImageAttachmentField`를 `ImageAttachmentButton`·`ImageAttachmentPreviews`로 나눴다. 근거는 `docs/COMMENT.md` §5 "입력칸 아래 순서".
  (`CommentForm.tsx`, `CommentEditForm.tsx`, `ImageAttachmentButton.tsx`(신규), `ImageAttachmentPreviews.tsx`(신규), `ImageAttachmentField.tsx`(삭제), `ApiContract.test.tsx`, `docs/COMMENT.md`, `docs/DESIGN-SYSTEM-PRINCIPLES.md`, [PR #664](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/664))

  </details>

- `comment` 댓글 목록의 우리 글 링크(카드·본문 주소)를 새 탭 대신 앱 안에서 엶
  <details><summary>배경·구현</summary>

  BE #224로 댓글에 붙은 우리 글 주소의 카드가 그 글의 제목·썸네일을 보여 주게 됐지만, 누르면 새 탭(폰은 앱 전체를 다시 불러오는 같은 탭)으로 열렸다. 이제 댓글 목록에서 지금 사이트의 글 상세 주소(`/post/<UUID>`, 끝 `/`·쿼리·`#comment-…` 허용, 앞 `www.` 무시)를 누르면 React Router `Link`로 같은 탭에서 그 글로 간다. ⌘/Ctrl·가운데 클릭은 `Link`가 브라우저에 넘겨 새 탭으로 열린다. 쓰던 댓글이 있으면 기존 이탈 가드가 확인창을 띄운다(사용자 선택). 지금 보는 글의 `#comment-…`면 엔트리를 쌓지 않고(`replace`) 맨 위로 올리지 않은 채 그 댓글로 스크롤한다(FE-ARCHITECTURE §25). 다른 사이트 링크와 작성·수정 폼 미리보기의 링크·카드는 지금처럼 새 탭이다(사용자 선택, 고치는 도중이라). 판정은 `UrlUtil.toInAppPostPath`가 BE `PostLinkParser`와 같은 규칙으로 하고, 사이트 주소 상수가 없어 지금 페이지 호스트와 비교한다. 계획은 [`docs/plans/2026-11-19-post-link-in-app-and-og.md`](docs/plans/2026-11-19-post-link-in-app-and-og.md) Phase 1. (`src/shared/utils/url.util.ts`, `src/shared/ui/elements/MarkdownContent.tsx`, `src/widgets/comment/comment-list/ui/CommentItem.tsx`, `docs/COMMENT.md`, [PR #660](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/660))

  </details>

- `shared` 확인창 버튼을 취소는 흰색·왼쪽·초기 포커스, 행동은 검은색·오른쪽으로 통일
  <details><summary>배경·구현</summary>

  글 등록 화면을 벗어날 때 뜨는 이탈 확인창에서 흰색·왼쪽 버튼이 "나가기"여서, 취소로 알고 눌렀다가 화면을 떠나는 실수가 있었다(사용자 보고). 삭제·탈퇴·공개 설정 확인창은 흰색·왼쪽이 "취소"였는데 이탈·작성 중 로그아웃 확인창만 반대였다. 이제 모든 확인창에서 취소 쪽 버튼이 흰색·왼쪽이고 열릴 때 포커스를 받으며, 창이 묻는 행동(삭제·나가기·전환)이 검은색·오른쪽이다. 달라지는 것은 세 가지다. ① 이탈 확인창 4종(작성 중 이탈, 작성 중 로그아웃, 회원가입 이탈, 요청 중 이탈)의 버튼 색과 자리가 서로 바뀐다. ② 작성 중 이탈·작성 중 로그아웃의 머무는 쪽 버튼 이름이 "계속 작성"에서 "취소"로 바뀐다(회원가입 이탈 "계속 가입하기", 요청 중 이탈 "결과 기다리기"는 그대로). ③ 삭제·탈퇴·공개 설정 확인창은 모양은 그대로이고, 열린 직후 Enter가 삭제·전환이 아니라 취소가 된다(키보드로 확정하려면 Tab 뒤 Enter). 호출부가 색·자리·포커스를 뒤집던 `emphasis` 옵션은 없앴고, 단위 테스트(`GlobalAlertDialogs.test.tsx` "기본 규칙")와 스토리 `Confirm`의 `play`가 이 모양을 지킨다. 받아들인 약점은 가장 눈에 띄는 버튼이 "나가기"가 됐다는 것이다.
  (`GlobalAlertDialogs.tsx`, `alertDialog.store.ts`, `texts.ts`, `usePostDelete.ts`, `useDeleteComment.ts`, `useDeleteAccount.ts`, `useFolderActions.ts`, `usePostCard.ts`, `GlobalAlertDialogs.test.tsx`, `GlobalAlertDialogs.stories.tsx`, `docs/FE-ARCHITECTURE.md` §10, `docs/DECISIONS.md` 2026-11-19, `docs/plans/2026-11-19-confirm-dialog-base-rule.md`, [PR #651](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/651))

  </details>

- `shared` 오류·경고·성공·안내 토스트의 색을 디자인 토큰에서 만들고 글자 대비를 높임
  <details><summary>배경·구현</summary>

  종류별 토스트 색은 sonner가 정한 고정 색이라 `globals.css`의 토큰을 바꿔도 토스트는 따라오지 않았고, 밝은 테마에서 제목 글자와 배경의 대비가 4.5:1에 못 미쳤다(안내 4.35, 경고 3.08, 오류 4.35, 성공 4.26 — Storybook에서 `getComputedStyle`로 읽어 계산). 이제 배경·테두리는 `--destructive`·`--warning`·`--success`·`--info`를 바탕색에 8%·30%로 섞고, 글자(제목·아이콘·닫기 X)는 토큰 60%에 본문색 40%를 섞어 만든다. 밝은 테마 대비는 안내 8.39, 경고 5.29, 오류 8.70, 성공 8.48이고 어두운 테마는 9.85 이상이다. 앱의 모든 종류별 토스트가 함께 바뀌고, 위치·지속 시간·문구와 종류 없는 기본 토스트는 그대로다. sonner가 문서화하지 않은 변수 이름에 기대므로 sonner를 올리면 색을 다시 확인한다. (`src/shared/ui/atoms/sonner.tsx`, `docs/DECISIONS.md` 2026-11-18 "토스트 색")

  </details>

- `shared` 버튼 달린 토스트는 문구가 여러 줄이면 버튼을 아래 줄 오른쪽에, 닫기 X를 오른쪽 위에 둠
  <details><summary>배경·구현</summary>

  두 문장 문구나 설명이 있는 토스트에 버튼을 달면 문구 옆 세로 가운데에 버튼이 끼고 문구가 눌렸다(로그인 만료 "로그인", 푸시 알림 "보러가기", 마지막 폴더 삭제 "되돌리기"). 2026-11-02에 떠난 뒤 실패 토스트에서 고른 모양(버튼은 아래 줄 오른쪽, X는 오른쪽 위)을 래퍼가 모든 여러 줄 버튼 토스트에 입힌다. 뒤 두 토스트는 닫기 X도 생긴다. 한 줄 문구의 버튼 토스트(저장 "보기", 삭제 "되돌리기")와 버튼 없는 토스트는 그대로다. 호출부는 배치 클래스·닫기 X 옵션을 넘길 수 없다 — 타입에서 빼고, 변수로 넘어온 값은 래퍼가 버리고, 탈출구 `UNSAFE_classNames`는 lint가 `shared/lib/toast/` 안으로 묶는다. 스토리북의 영문 `Default` 견본(가운데 행 버튼)은 실제 문구 견본 `Kinds`·`InlineAction`·`StackedAction`으로 바꿨다 (`shared/lib/toast/toast-layout.ts`(신규), `toast.ts`, `LeftPageFailureToast.tsx`, `shared/ui/atoms/sonner.stories.tsx`, `eslint.config.js`, `usePostCardBookmarkFolderDialog.ts`, `useFcmForegroundMessage.ts`, `docs/FE-ARCHITECTURE.md` §14 "버튼 배치", `docs/DECISIONS.md` 2026-11-18, [PR #641](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/641))

  </details>

- `bookmark` 북마크 내 검색에서 검색어를 다 지우면 Enter 없이 전체 목록으로 돌아감
  <details><summary>배경·구현</summary>

  검색한 뒤 입력값을 백스페이스로 다 지워도 목록은 검색 결과 그대로였고, Enter(모바일은 [검색] 버튼)를 눌러야 전체 목록이 돌아왔다. X 버튼은 이미 바로 해제했는데, 다 지우면 X도 함께 사라져 데스크톱에서는 Enter 말고 방법이 없었다. 이제 검색 중에 입력이 빈 칸이 되는 순간 URL `q`를 `replace`로 빼 전체 목록을 다시 보인다(뒤로가기 기록은 늘지 않는다). 글자를 입력하는 동안은 전처럼 Enter를 눌러야 검색한다. 공백만 남은 값은 해제하지 않고(X 버튼이 사라지는 순간과 맞춤), 검색하지 않은 상태에서 썼다 지울 때는 URL을 건드리지 않는다. 검색어를 바꾸려고 다 지우면 전체 목록을 한 번 받는다 — 헤더 검색 X 버튼에서 받아들인 것과 같은 비용이다. 헤더(피드) 검색은 바꾸지 않았다. 커밋 전 녹화(CPU 6배 감속)에서 다 지운 직후 친 글자가 사라지는 문제를 찾아 함께 고쳤다 — 라우터 갱신이 transition이라 입력보다 늦게 도착해, URL→입력 동기화가 새 글자를 빈 값으로 덮었다. 실제 한글 자판 조합으로는 확인하지 못했다. 비교한 안과 외부 선례는 [`docs/plans/2026-11-17-bookmark-search-restore-on-empty.md`](docs/plans/2026-11-17-bookmark-search-restore-on-empty.md), 동작 표는 `docs/BOOKMARK.md` §5 "폴더 내 검색". (`src/widgets/bookmark/bookmark-search/hooks/useBookmarkSearch.ts`, `src/widgets/bookmark/bookmark-search/ui/BookmarkSearch.tsx`, `src/widgets/bookmark/bookmark-search/ui/BookmarkSearch.test.tsx`, `e2e/bookmark-search-clear.spec.ts`(신규), `docs/BOOKMARK.md`, `docs/TESTING.md`, [PR #635](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/635))

  </details>

- `shared` 첫 로딩 JS를 11.8% 줄임(vendor 청크 정리, terser 압축)
  <details><summary>배경·구현</summary>

  `vite.config.ts`의 `manualChunks`가 이름을 붙이지 않은 패키지를 전부 `vendor` 한 청크에 넣어, 첫 화면이 쓰지 않는 Radix select·switch·checkbox와 가상 스크롤, `idb`까지 첫 로딩에 실렸다. 이 패키지들을 쓰는 쪽 청크로 보내고(`idb`는 `firebase-vendor`), 압축기를 esbuild에서 terser로 바꿨다. 첫 로딩 JS(진입 + modulepreload, brotli 11)가 192,902B에서 170,158B가 됐고 청크 수와 `/post` 요청 수는 그대로다(2026-11-16 직접 측정). 빌드는 1~2초 느려진다. 함께 재 본 `vendor` 규칙 제거·`target` 올리기·lightningcss는 기각했고, 표와 이유는 `docs/PERFORMANCE.md` "vendor 청크 정리와 압축기"에 있다. (`vite.config.ts`, `package.json`, `docs/PERFORMANCE.md`)

  </details>

- `shared` JS·CSS를 배포 때 brotli로 미리 눌러 br 브라우저에 약 10% 작게 보냄
  <details><summary>배경·구현</summary>

  CloudFront가 요청 때 하는 brotli 압축은 최고 단계보다 약 10% 덜 줄인다(첫 로딩 JS+CSS 203,311B, 미리 누르면 183,679B, 2026-11-16 직접 측정). 배포 단계가 `/assets/`의 `.js`·`.css`를 brotli 품질 11로 눌러 원본 옆에 `.br`로 올리고, CloudFront Function `spa-fallback`이 `Accept-Encoding`에 br이 있는 요청만 `.br` 주소로 보낸다. gzip만 받거나 압축을 받지 않는 요청은 전과 같이 원본을 CloudFront가 처리한다. `spa-status`는 `.br` 응답에 `Vary: Accept-Encoding`을 붙인다. 전환 전에 운영 CloudFront의 시험 경로에서 다시 압축하지 않는 것과 br·gzip 요청의 캐시가 섞이지 않는 것을 확인했다. Function 두 개는 병합 뒤 수동 배포하며, 그 전까지는 전과 같이 동작한다. 이 변경 이전에 올라간 옛 청크에는 `.br` 짝이 없어, 그 청크를 아직 받지 않은 채 열려 있던 탭은 다음 이동 때 1회 새로고침된다. 비교한 안과 시험 표는 `docs/PERFORMANCE.md` "사전 brotli 압축", 켜고 되돌리는 순서는 `docs/DEPLOY.md` "사전 brotli 압축". (`scripts/precompress-assets.js`(신규), `scripts/lib/precompress-assets.js`(신규), `.github/workflows/deploy.yml`, `infra/cloudfront-functions/spa-fallback.js`, `infra/cloudfront-functions/spa-status.js`, `src/app/routes/cloudfront-functions.test.ts`, `docs/DEPLOY.md`, `docs/PERFORMANCE.md`, `docs/CACHE-STRATEGY.md`)

  </details>

- `infra` CloudFront Function을 배포 워크플로가 시험하고 게시함(수동 배포 없앰)
  <details><summary>배경·구현</summary>

  CloudFront Function 두 개(`spa-fallback`·`spa-status`)는 코드가 이 레포에 있지만 배포는 사람이 CloudShell에서 했다. 누가 언제 배포했는지 git과 Actions에 남지 않았고, 2026-09 이후 다섯 번 바뀔 때마다 수동이었다. 이제 `infra/cloudfront-functions/`의 파일을 고친 PR이 병합되면 `deploy.yml`이 배포된 코드와 다른 Function만 개발 단계에 올려 `test-function`으로 시험하고(`infra/cloudfront-functions/test-cases.json`, vitest도 같은 파일을 돌린다), S3 업로드 뒤에 게시한다. 시험이 어긋나면 S3에 올리기 전에 멈춘다. 필요한 권한(두 Function의 업데이트·시험·게시)은 `link-sphere-infra` #46으로 배포 역할에 줬다. Function이 전제하는 S3 파일을 없애는 변경은 PR을 둘로 나눈다. 설정은 infra 저장소의 PR로, 앱과 함께 바뀌는 코드는 앱 저장소의 배포 워크플로로 바꾼다는 기준은 `docs/DECISIONS.md` 2026-11-16 항목, 절차는 `docs/DEPLOY.md` "CloudFront Function"

  </details>

### Fixed

- `shared` 한국 밖에서 글·댓글의 "몇 분 전"이 틀리게 보이던 문제
  <details><summary>배경·구현</summary>

  서버가 시각을 시간대 없이 보내 브라우저가 자기 나라 시각으로 읽었다. 같은 글이 서울에서는 "1일 전", 뉴욕에서는 "16시간 전"으로 보였고, 방금 쓴 글은 뉴욕에서 몇 시간 동안 "방금 전"이었다. 서버가 시각을 UTC로 바꿔 시간대 표시(`Z`)를 붙여 보내게 고쳐, 어느 나라에서 봐도 같게 보인다. 한국에서 보는 화면은 그대로다. 화면 코드는 시각을 모두 `dayjs`로 읽고 있어 고치지 않았다. 계획은 BE [`docs/plans/2026-12-16-unify-time-zone.md`](https://github.com/BAECHAN/link-sphere_BE_NEW/blob/main/docs/plans/2026-12-16-unify-time-zone.md).
  ([BE #261](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/261), [BE #263](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/263), `docs/BOOKMARK.md`, `docs/OPENAPI-CODEGEN.md`)

  </details>

- `shared` 모든 화면에 탭 제목이 생기고 화면 낭독기로 제목과 영역을 찾을 수 있음
  <details><summary>배경·구현</summary>

  글 상세를 뺀 모든 화면의 브라우저 탭 제목이 "Link Sphere"여서, 탭을 여러 개 열면 어느 탭이 무엇인지 알 수 없었다. 이제 북마크는 "북마크 - Link Sphere", 로그인은 "로그인 - Link Sphere"처럼 화면 이름이 붙는다. 글 목록은 "Link Sphere" 그대로다. 화면 낭독기를 쓰는 사람에게는 더 큰 문제가 있었다. 큰 제목(`<h1>`)이나 본문 영역(`<main>`)이 없는 화면이 있어 제목과 본문으로 건너뛸 수 없었고, 이름 없는 메뉴가 여럿이라 구분되지 않았다. 이제 화면마다 큰 제목과 본문 영역이 있고, 메뉴는 "상단 메뉴"·"왼쪽 메뉴"·"하단 메뉴"·"북마크 폴더"로 읽힌다. 댓글 칸도 "댓글 내용"·"답글 내용"처럼 이름이 생겼다. 좋아요와 댓글 버튼은 "좋아요 1개" 대신 화면에 보이는 숫자 그대로 "좋아요 1"로 읽힌다. 눈에 보이는 모양은 거의 그대로이고, 댓글 미리보기 상자의 바탕이 조금 옅어지고 어두운 테마에서 댓글 등록·저장 버튼 안의 단축키 글자가 조금 또렷해졌다. 같은 문제가 다시 생기지 않게 모든 화면과 주요 창을 컴퓨터와 폰, 밝은 테마와 어두운 테마로 자동 검사한다. 하나라도 걸리면 CI가 실패하고, 새 화면을 더하면서 검사나 탭 제목을 빠뜨려도 실패한다. 검사를 더하는 법은 `docs/TESTING.md` "화면 접근성 검사", 탭 제목은 `docs/POST.md` "브라우저 탭 제목", 계획은 [`docs/plans/2026-12-16-design-system-stage-5-checks.md`](docs/plans/2026-12-16-design-system-stage-5-checks.md).
  (`e2e/page-a11y.cases.ts`·`page-a11y.spec.ts`·`page-a11y.mobile.spec.ts`·`document-title.spec.ts`(신규), `src/app/routes/page-coverage.test.ts`·`route-handle.ts`(신규), `src/app/hooks/useScreenTitle.ts`(신규), `src/test/page-a11y-routes.ts`(신규), `src/app/routes/AppRoutes.tsx`, `src/shared/config/texts.ts`, `src/app/globals.css`, `pages/post/hooks/usePostDetail.ts`, `widgets/post/post-card/ui/PostCard.tsx`, 인증·글쓰기 폼과 메뉴 화면들, [PR #752](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/752))

  </details>

- `shared` 흐리게 보이던 글자(필터 칩, AI 요약, 작성자 배지)와 구분이 어렵던 댓글 링크
  <details><summary>배경·구현</summary>

  부품의 접근성 자동 검사가 밝은 테마만 보고 있었다. 어두운 테마로도 돌리니 스토리 4개가, 앱 화면을 같은 도구로 재니 필터 칩과 배포 확인 화면까지 걸렸다. 어두운 테마에서는 채운 바탕이 밝아지는데 글자는 흰색 그대로라 대비가 2.1~2.9였다(작은 글자의 기준은 4.5). 이제 켠 필터 칩 "좋아요한"·"내가 작성한"·"나만 볼 수 있는"과 배포 확인 화면의 배지는 어두운 테마에서 거의 검정 글자다. 두 안의 실제 화면을 보고 사용자가 골랐다. 회원 탈퇴 같은 삭제 버튼은 바탕이 어두워 흰 글자 그대로다. 글 카드의 "AI 요약"은 밝은 테마에서 옅은 파란 바탕에 파란 글자라 4.1이었다. 이제 두 테마 모두 글자는 본문색이고 전구와 화살표 아이콘만 파랗다(사용자 선택). 댓글의 작성자 배지는 밝은 테마의 글자를 흰색으로 바꿔 기준을 넘겼다(4.41에서). 댓글 속 링크는 마우스를 올려야 보이던 밑줄이 늘 보인다. 이제 부품 스토리 241개를 밝은 테마와 어두운 테마로 한 번씩 검사해, 한쪽이라도 걸리면 CI가 실패한다. 실측과 시행착오는 `docs/DESIGN-SYSTEM.md` §9·§10, 계획은 [`docs/plans/2026-12-16-design-system-stage-5-checks.md`](docs/plans/2026-12-16-design-system-stage-5-checks.md).
  (`vitest.config.ts`, `.storybook/vitest.setup.ts`, `packages/ui/tokens/color.dark.tokens.json`, `packages/ui/tokens/components/button.dark.tokens.json`·`badge.dark.tokens.json`, `src/app/globals.css`, `widgets/post/post-card/ui/PostCard.tsx`, `widgets/comment/comment-list/ui/CommentItem.tsx`, `shared/ui/elements/MarkdownContent.tsx`, [PR #749](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/749))

  </details>

- `post` 글 수정이 그 사이 다른 곳에서 바뀐 공개 여부·관심 분야를 되돌리던 문제
  <details><summary>배경·구현</summary>

  수정 화면은 손대지 않은 칸까지 네 칸을 모두 보냈다. 그래서 화면을 열어 둔 사이 휴대폰에서 비공개로 바꾼 글은 컴퓨터에서 제목만 고쳐 저장해도 다시 공개됐고, AI가 붙인 관심 분야도 지워졌다. 이제 폼을 처음 채운 값과 달라진 칸만 보내고, 나머지는 서버의 최신 값이 남는다. 링크를 바꾸면 새로 쓰는 제목·관심 분야도 함께 보낸다. 저장에 실패해 [다시 수정하기]로 돌아와도 바꾼 칸만 되살린다. 두 곳에서 같은 칸을 바꾸면 지금처럼 나중에 저장한 값이 남는다. 계획은 [`docs/plans/2026-12-16-post-edit-changed-fields.md`](docs/plans/2026-12-16-post-edit-changed-fields.md).
  (`features/post/update/utils/post-update.util.ts`(신규), `features/post/update/hooks/useUpdatePost.ts`, `entities/post/api/post.api.ts`·`post.queries.ts`, `entities/post/model/post.dto.ts`, `shared/api/generated/openapi.json`·`openapi.gen.ts`, `e2e/post-update.spec.ts`, [PR #750](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/750))

  </details>

- `post` 글 수정에서 제목만 비우면 링크에서 다시 가져오지 않던 문제
  <details><summary>배경·구현</summary>

  BE [#260](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/260)이 배포된 2026-12-16부터 생긴 문제다. 공용 요청 코드가 빈 글자를 `null`로 바꿔 보내는데, #260부터 서버는 `null`을 "그대로 두기"로 읽는다. 그래서 "수정했어요"가 뜨면서 옛 제목이 남았다. 이 요청만 빈 글자를 그대로 보내는 옵션 `keepEmptyStrings`를 켰다. 다른 요청은 그대로다.
  (`shared/api/client.ts`, `entities/post/api/post.api.ts`, [PR #750](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/750))

  </details>

- `shared` 창을 닫거나 이미지를 빼면 키보드 초점이 사라지던 문제
  <details><summary>배경·구현</summary>

  확인창, 폴더 고르기, 로그인 창, 이미지 크게 보기를 닫으면 초점이 사라져, 키보드나 화면 낭독기를 쓰는 사람은 화면 맨 앞부터 다시 찾아가야 했다. Radix는 트리거 부품으로 연 창만 초점을 돌려주는데 이 창들은 상태만 바꿔 열기 때문이다. 이제 창이 열리는 순간의 초점을 기억해 두고 닫힐 때 그곳으로 돌려준다. 글을 쓰다 뜬 이탈 확인창을 취소하면 쓰던 칸으로 돌아가 바로 이어 쓸 수 있다. ⋮ 메뉴 항목은 창을 닫을 때 이미 없으므로 메뉴의 `aria-labelledby`가 가리키는 ⋮ 버튼으로 간다. 새 화면이 먼저 초점을 가져갔으면 뺏지 않는다. 첨부 이미지를 빼면 남은 이미지의 빼기 버튼이나 첨부 버튼으로, 이미지 크게 보기의 끝 장에서 누르던 버튼이 막히면 반대쪽 버튼으로, 맨 위로 버튼을 누르면 페이지 맨 앞으로 초점이 간다. 체크박스 묶음은 이름표와 오류 글이 함께 읽히고, 체크박스 하나짜리 칸은 검증에 걸리면 테두리가 빨갛게 바뀌지만, 이 앱에는 검증에 걸리는 체크박스가 아직 없다. 받지 못한 링크 썸네일도 이름이 읽힌다. 글을 삭제해 ⋮ 버튼까지 사라지면 초점이 돌아갈 곳은 아직 없다. 계획은 [`docs/plans/2026-12-16-design-system-fixes-before-1-0.md`](docs/plans/2026-12-16-design-system-fixes-before-1-0.md).
  (`packages/ui/src/lib/hooks/useReturnFocus.ts`(신규), `packages/ui/src/atoms/dialog.tsx`·`alert-dialog.tsx`·`link-thumbnail.tsx`·`dropdown-menu.tsx`, `packages/ui/src/elements/dialog/image-viewer/ImageViewer.tsx`, `packages/ui/src/elements/BackToTopButton.tsx`·`ImageAttachmentPreviews.tsx`·`ImageAttachmentButton.tsx`, `packages/ui/src/elements/form/FormCheckbox.tsx`·`FormCheckboxGroup.tsx`·`FormField.tsx`, `features/comment/create/ui/CommentForm.tsx`, `features/comment/update/ui/CommentEditForm.tsx`, `e2e/dialog-return-focus.spec.ts`(신규), [PR #746](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/746))

  </details>

- `shared` 알림 토스트의 영역과 닫기 버튼을 화면 낭독기가 영어로 읽던 문제
  <details><summary>배경·구현</summary>

  토스트를 그리는 라이브러리(sonner)의 기본 이름이 그대로 남아, 화면 낭독기가 토스트 영역을 "Notifications", 닫기 버튼을 "Close toast"로 읽었다. 공용 부품 문서를 쓰다 발견했다. 이제 "알림"과 "닫기"로 읽는다. 화면에 보이는 모양은 그대로다.
  (`packages/ui/src/atoms/sonner.tsx`, `packages/ui/src/texts/ui-texts.ts`, `packages/ui/src/texts/ko-ui-texts.ts`, `src/app/providers/UiTextsProvider.tsx`, `src/shared/config/texts.ts`, [PR #744](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/744))

  </details>

- `shared` 폼의 오류 글을 화면 낭독기가 입력칸에서 읽지 않던 문제
  <details><summary>배경·구현</summary>

  로그인·가입·글 등록 같은 폼에서 검증에 걸리면 입력칸 아래에 오류 글이 보이지만 입력칸과 연결돼 있지 않아, 화면 낭독기는 오류가 있다는 것도 이유도 알리지 않았다. 공용 부품 문서를 쓰다 발견했다(#740). 이제 `FormInput`·`FormInputPassword`가 안내 글과 오류 글을 `aria-describedby`로 잇고 오류가 있으면 `aria-invalid`를 켠다. 가입 화면의 비밀번호 조건 목록처럼 쓰는 쪽이 이미 이은 설명은 그대로 남는다. 오류가 난 칸에 초점이 있을 때의 모양도 하나로 맞췄다 — 같은 가입 화면에서 이메일 칸은 진한 빨강 고리, 비밀번호 칸은 옅은 빨강 고리였는데 모두 옅은 쪽이다(2026-12-16 사용자 결정).
  (`packages/ui/src/lib/form/form-field-message.ts`(신규), `packages/ui/src/elements/form/FormInput.tsx`, `packages/ui/src/elements/form/FormInputPassword.tsx`, `packages/ui/src/elements/form/_base/FormField.tsx`, `docs/FE-ARCHITECTURE.md`, [PR #741](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/741))

  </details>

- `comment` 링크를 넣은 댓글을 등록하면 썸네일이 새로고침해야 보이던 문제
  <details><summary>배경·구현</summary>

  외부 링크의 제목·설명·썸네일은 등록 응답이 나간 뒤 서버가 크롤링해 저장하는데, 화면은 등록 응답을 캐시에 넣고 댓글 목록을 다시 받지 않아 새로고침 전까지 주소만 있는 카드가 보였다. 이제 서버가 카드에 "크롤링 중" 표시(`linkMetadata.isPending`)를 싣고, 화면은 그 표시가 있는 댓글이 목록에 있는 동안만 2초 간격으로 댓글 목록을 다시 받아 카드가 스스로 채워진다. 표시는 서버가 등록·수정 뒤 최대 1분만 올려 두므로 그 뒤에는 멈춘다. 등록 도중(임시 댓글이 있는 동안)과 다른 쓰기 요청이 진행 중인 동안에는 쉬고, 다시 받기가 실패하면 토스트 없이 멈추고 다음에 목록을 받을 때 이어 간다 — 누른 동작이 아니라 화면이 스스로 한 요청이라, 글을 보고만 있던 사람에게도 오류가 뜨지 않게 했다(사용자 선택). 크롤링 중에는 썸네일이 올 16:9 자리를 회색으로 잡아 두어 썸네일이 떠도 그 높이만큼 아래 댓글이 밀리지 않는다(설명이 있는 링크는 설명 줄만큼 내려가고, 썸네일이 없는 링크면 자리가 접힌다, 사용자 선택). 다시 받을 때마다 댓글 목록 전체가 두 번 다시 그려지는 비용은 `CommentItem`을 `memo`로 감싸 줄였다(댓글 45개·CPU 4배 감속에서 커밋 한 번 74.5ms → 14.7ms, 측정 방법은 `docs/COMMENT.md` §9). 함께, 링크가 그대로인 댓글 수정에서 있던 썸네일이 사라지던 문제는 BE가 저장값을 지우지 않게 고쳐 해결됐다.
  (`comment.queries.ts`·`.test.ts`, `comment.util.ts`·`.test.ts`, `comment.const.ts`, `useCommentList.ts`, `CommentList.tsx`·`.test.tsx`, `CommentItem.tsx`, `openapi.json`·`openapi.gen.ts`, `e2e/comment-link-preview-pending.spec.ts`(신규), `docs/COMMENT.md`, `docs/SERVICE-GLOSSARY.md`, `docs/plans/2026-11-29-comment-link-preview-pending.md`, [PR #712](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/712))

  </details>

- `shared` 대화상자·확인 창을 닫을 때 뒤의 딤이 창보다 먼저 사라지던 문제
  <details><summary>배경·구현</summary>

  대화상자(로그인, 넓은 화면의 북마크 폴더 선택, 이미지 보기)와 확인 창은 200ms(`duration-d4`)로 나타나고 사라지는데, 뒤에 깔리는 딤(어두운 막)은 시간 클래스가 없어 tw-animate-css 기본값 150ms로 움직였다. 둘은 형제 요소라 창에 붙인 시간이 딤에 가지 않는다. 그래서 닫을 때 딤이 50ms 먼저 끝나 배경이 창보다 먼저 밝아졌다. 두 딤(`DialogOverlay`·`AlertDialogOverlay`)의 기본 클래스에 `duration-d4`를 붙여 창과 함께 움직이게 했다(브라우저 계산값 0.15s → 0.2s). 모바일 하단 시트의 딤은 시트가 넘기는 시간(`duration-d6`)이 `cn()`으로 이 값을 덮어 300ms 그대로다(테스트로 고정). 디자인 시스템 2단계의 모션 토큰 PR(#693)에서 찾았고, 그 PR 병합 뒤 작은 PR로 고치기로 사용자가 정했다(2026-11-26). 1/10 속도로 늦춘 전후 녹화를 보고 사용자가 반영을 승인했다.
  (`dialog.tsx`·`.test.tsx`, `alert-dialog.tsx`·`.test.tsx`, `SheetDialogContent.test.tsx`, `packages/ui/tokens/duration.tokens.json`·생성물 `tokens.gen.ts`, `docs/DESIGN-TOKENS.md`, `docs/DESIGN-SYSTEM.md`, `docs/plans/2026-11-24-design-tokens-stage2.md`, `.claude/skills/motion-ux/SKILL.md`, [PR #694](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/694))

  </details>

- `shared` 열어 둔 탭에서 글·댓글의 작성 시각이 "방금 전"에 멈춰 있던 문제
  <details><summary>배경·구현</summary>

  방금 올린 글의 상세를 열어 둔 탭에 몇 시간 뒤 돌아와도 카드가 "방금 전"이었고, 새로고침해야 "18시간 전"이 됐다. 작성 시각 글자를 렌더하는 순간의 시계로 한 번만 계산했고, 그 뒤로 다시 그리게 하는 계기가 앱에 없었다. 글 카드는 `memo`라, 탭으로 돌아와 목록을 다시 받아도 내용이 같으면 다시 그리지 않는다. 이제 글 카드(피드·상세)·댓글·내 댓글 카드의 작성 시각은 공용 부품 `RelativeTime`이 그린다. 화면의 모든 글자가 타이머 하나(60초)를 함께 쓰고, 탭이 숨겨지면 타이머를 멈추고, 탭이 다시 보이거나 창에 포커스가 돌아오거나 `pageshow`가 오면 기다리지 않고 바로 다시 계산한다. 다시 그리는 것은 그 글자뿐이고 카드는 다시 그리지 않는다(테스트로 고정). 주기가 60초라 보고 있는 동안에는 최대 1분 늦을 수 있다. 부품이 "지금"을 state로 들고 넘기도록 `DateUtil.formatRelativeShort`에 선택 인자(기준 시각)를 더했다 — 넘기지 않으면 전과 같다. 이 함수가 글자마다 1분에 한 번 불리게 되면서, 부를 때마다 하던 시간대 변환 두 번이 눈에 띄는 비용이 됐다(댓글 200개가 모두 1시간 안에 쓰인 상세, 운영 빌드, CPU 4배 감속에서 틱 한 번 58.0~68.9ms). 분·시간·일 차이를 시간대 변환 없이 계산하게 바꿔 같은 조건에서 5.9~26.2ms(6번 중 5번이 16.7ms 초과, 중앙값 20.4ms), 댓글이 며칠 전인 조건에서 3.5~11.5ms가 됐다. 글자는 그대로다(경계값 테스트로 고정). JSX 안에서 `DateUtil.formatRelative*`를 바로 부르면 ESLint가 막는다(변수에 담아 그리거나 깊이 감싼 형태는 못 잡는다). 선례는 GitHub `relative-time-element`(공유 타이머)와 Mastodon `RelativeTimestamp`이고, 숨겨진 동안 멈추는 것과 창 포커스·`pageshow`를 듣는 것은 이 앱의 판단이다. 사람이 손으로 탭·창을 바꾸는 경우와 모바일 기기는 재지 못했다. 계획은 [`docs/plans/2026-11-24-relative-time-refresh.md`](docs/plans/2026-11-24-relative-time-refresh.md).
  (`RelativeTime.tsx`(신규)·`.test.tsx`·`.stories.tsx`, `date.util.ts`, `PostCard.tsx`, `CommentItem.tsx`, `MyCommentCard.tsx`, `ApiContract.test.tsx`, `eslint.config.js`, `docs/DESIGN-SYSTEM-PRINCIPLES.md`, [PR #680](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/680))

  </details>

- `infra` 공개 Storybook 배포가 올린 산출물을 못 찾아 실패하던 문제
  <details><summary>배경·구현</summary>

  2026-11-24 #676 병합 뒤부터 `Storybook Deploy (GitHub Pages)` 실행 3개가 연달아 `No artifacts named "github-pages" were found`로 실패해 공개 Storybook이 이전 배포에 머물렀다. 산출물(워크플로 실행이 GitHub에 올려 두는 파일 묶음)은 올라가 있었지만, 한 잡에서 올린 직후(0.29~0.40초 뒤)의 목록 조회가 비어 있었고 `actions/deploy-pages` v5.0.1은 목록을 한 번만 조회한다. 액션 버전·러너 이미지·워크플로 파일은 전날 성공한 실행과 같았다. 워크플로를 deploy-pages README가 권하는 구조대로 올리는 `build` 잡과 게시하는 `deploy` 잡으로 나눠 조회를 다음 잡이 시작된 뒤로 미뤘다. 실패하더라도 `deploy` 잡만 재실행할 수 있다 — 전에는 재실행이 산출물을 하나 더 올려 다시 실패했다. 게시 권한(`pages: write`·`id-token: write`)은 `deploy` 잡에만 남겼다. 공개 사이트의 내용은 그대로다. 경위와 복구 절차는 `docs/DEPLOY.md` "Storybook 공개 배포"의 "잡 구조와 실패 복구", 계획은 [`docs/plans/2026-11-24-pages-deploy-split-jobs.md`](docs/plans/2026-11-24-pages-deploy-split-jobs.md).
  (`.github/workflows/deploy-storybook.yml`, `docs/DEPLOY.md`, [PR #677](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/677))

  </details>

- `post` 로그아웃 상태에서 범위 칩을 누르면 조건 없이 전체 글이 나오던 문제
  <details><summary>배경·구현</summary>

  피드의 범위 칩(북마크한·좋아요한·내가 작성한·나만 볼 수 있는)은 "내" 활동으로 고르는 조건이라 로그인이 있어야 뜻이 있다. 그런데 로그아웃 상태에서 누르면 칩만 켜지고 요청이 토큰 없이 그대로 나갔고, BE는 조건을 버리고 전체 공개 글을 주거나("나만 볼 수 있는"은 빈 목록) 해서 왜 그런 결과가 나왔는지 알 수 없었다(2026-11-23 운영에서 토큰 없는 요청 5건으로 재현). 남의 비공개 글이 새지는 않았다 — 공개 범위 조건은 늘 붙는다.

  이제 로그아웃 상태에서는 이 필터가 붙은 목록을 요청하지 않는다. 꺼진 칩을 누르면 칩·주소를 그대로 둔 채 로그인 창을 띄우고, 로그인하면 그 칩이 켜진다(북마크 버튼과 같은 `useAuthGuard`의 `resumeAfterLogin`). 칩을 켠 채 로그아웃했거나 그 주소로 바로 들어와 주소에 필터가 남아 있으면 목록 자리에 "로그인하면 볼 수 있어요" 안내와 로그인 버튼을 두고, 라우트의 피드 미리 받기도 하지 않는다. 켜진 칩을 끄는 것과 초기화는 로그인 없이 된다. 칩을 숨기지는 않았다 — 방문자가 기능이 있는지 알 수 없게 된다. 안내의 모양과 문구는 실제 스타일 시안 네 가지를 나란히 보고 골랐다(사용자 선택).

  로그인 뒤 재개는 토글이 아니라 "켜기"이고, 라우터가 지금 가 있는 주소에서 시작한다. 처음 구현은 재개가 React가 커밋한 옛 주소에서 시작해, 라벨 칩을 누르고 그 응답이 오기 전에 범위 칩 → 로그인하면 방금 고른 라벨이 주소에서 빠졌다(실제 로그인 창 훅을 끼운 단위 테스트로 재현해 병합 전에 고침, 경위는 `docs/SEARCH.md` §10).

  남는 것: 칩을 켠 채 로그아웃하는 순간 떠 있던 목록이 토큰 없이 한 번 다시 요청한다(모킹한 브라우저에서 3회 측정, 매번 1건). 화면은 곧 안내로 바뀌어 그 응답을 쓰지 않는다. BE가 그 요청에 200을 주던 동안에는 그 응답(조건 없는 공개 글)이 캐시에 남아, 그 자리에서 다시 로그인하면 새 응답이 올 때까지 잠깐 보였다. BE가 401로 거절하게 된 뒤로는(2026-11-24, BE [PR #227](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/227)) 실패로 남았다가 다시 로그인할 때 지워진다(코드 추적. e2e는 401 목에서 다시 로그인하면 목록이 나오고 실패 문구가 없는 것을 본다). 손으로 친 공백 낀 주소(`?filter=%20isMyPosts`)에서는 안내는 뜨는데 칩이 꺼져 보이고 초기화가 듣지 않는다(`docs/SEARCH.md` §11). 둘 다 일회용 스펙으로 재현했다(같은 문서 §9). 기존 테스트 가운데 로그인 준비 없이 범위 칩을 켜던 것은 단언을 그대로 두고 입력만 로그인 상태로 바꿨다(요구 변경).
  (`post-list-payload.ts`, `usePostListFilter.ts`, `usePostList.ts`, `usePostListLoginGate.ts`(신규), `PostList.tsx`, `AppRoutes.tsx`, `texts.ts`, `e2e/guest-guard.spec.ts`, `e2e/post-list-filters.spec.ts`, `docs/SEARCH.md`, `docs/AUTH.md`, `docs/plans/2026-11-23-login-only-filter-chips.md`(신규), [PR #675](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/675))

  </details>

- `comment` 업로드 중 연 이미지 확대 창에서 쪽을 넘기면 이미지가 깨지던 문제
  <details><summary>배경·구현</summary>

  이미지 여러 장을 붙여 댓글을 등록하고, 업로드가 끝나기 전에 썸네일을 눌러 확대 창을 열면 1쪽은 보이다가 2쪽으로 넘기면 대체 글자("첨부 이미지 2")만 보였고 1쪽으로 돌아와도 같았다. 임시 댓글의 이미지는 내 컴퓨터 파일을 가리키는 임시 주소(`blob:`)인데, 확대 창은 누르는 순간의 주소를 복사해 두고 등록이 끝나면 그 주소를 바로 해제했기 때문이다. 이제 확대 창이 그 주소를 들고 있으면 다른 이미지로 바뀔 때까지 해제를 미뤄, 업로드가 끝나도 보던 사진이 그대로 보인다(사용자 선택, 서버 주소로 바꾸는 안·업로드 중 확대를 막는 안과 비교). 답글도 같다. 그동안 임시 파일 몇 장이 메모리에 남는다 (`imageViewer.store.ts`, `comment.queries.ts`, `docs/COMMENT.md` §10, `docs/plans/2026-11-20-comment-image-viewer-blob-revoke.md`)

  </details>

- `comment` 좁은 폰에서 내 댓글이 있으면 글 상세가 가로로 밀리던 문제
  <details><summary>배경·구현</summary>

  내 댓글의 동작 줄(좋아요·답글 달기·수정·삭제)이 줄을 접지 않아 오른쪽 끝이 화면 폭과 상관없이 381px에 놓였다. 그래서 그보다 좁은 폰(320·360·375px)에서는 삭제 버튼이 화면 밖으로 나가고 페이지 전체가 가로로 밀렸다. 이제 수정·삭제는 이름 줄 오른쪽 끝 ⋮ 메뉴("댓글 메뉴")에 있고 동작 줄에는 좋아요·답글 달기만 남는다. 모든 폭에서 같고, 글 카드의 ⋮와 같은 방식이다. ⋮는 터치 기기에서 44px이고 음수 마진으로 이름 줄 높이를 그대로 둔다. ⋮는 본인에게만 보여 좁은 폰의 내 답글에서 내 긴 닉네임이 더 일찍 말줄임된다. 방법·자리·높이·데스크톱 표시와 닉네임 잘림을 그대로 두는 것은 실제 화면을 보고 사용자가 정했다 (`CommentItem.tsx`, `texts.ts`, `e2e/comment-action-row.mobile.spec.ts`(신규), `e2e/comment-delete.spec.ts`, `e2e/touch-targets.spec.ts`, `e2e/touch-targets.mobile.spec.ts`, `docs/COMMENT.md` §5 "내 댓글 메뉴"·§9, `docs/TESTING.md`, `docs/plans/2026-11-20-comment-owner-menu.md`, [PR #666](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/666))

  </details>

- `bookmark` 창 폭이 768px 경계를 넘으면 쓰던 폴더 이름·검색어가 사라지던 문제
  <details><summary>배경·구현</summary>

  북마크 화면에서 폴더 이름을 바꾸거나 새 폴더 이름·검색어를 쓰다가 창을 768px 아래로 줄이거나 넓히면 쓰던 글이 사라졌다. 화면이 폭과 폴더 선택 여부에 따라 서로 다른 화면 세 벌을 그려, 경계를 넘으면 그 아래 부품이 모두 새로 올라온 것이 원인이다. 이제 세 구역(사이드바·폴더 카드 목록·글 화면)을 한 트리의 같은 자리에 둔다. 두 폭 모두에 자리가 있는 입력(폴더 화면 제목의 이름 바꾸기, 검색창)은 같은 요소가 클래스만 바꾸고, 반대편 폭에 자리가 없는 사이드바·폴더 카드는 경계를 넘을 때만 숨긴 채 남겨 원래 폭으로 돌아오면 쓰던 글이 보인다. 숨긴 글 화면은 글 목록을 그리지 않는다. 사이드바·폴더 카드에서 이름을 바꾸던 중 그 구역이 숨으면 저장하지 않고(숨으며 빠지는 포커스가 저장으로 처리되던 것을 막음), 열린 ⋮ 메뉴는 닫는다(두 동작은 사용자 결정). 좁은 화면에서 폴더를 드나드는 평소 동작과 폭이 그대로인 화면은 그대로다. 넓은 화면의 글 화면을 감싸던 `<main>`은 `div`가 됐다(바깥 `AppLayout`의 `<main>`과 두 겹이었다) (`pages/bookmark/BookmarkPage.tsx`, `pages/bookmark/hooks/useHeldBookmarkRegions.ts`(신규), `widgets/bookmark/folder-nav/hooks/useFolderNavHiddenGuard.ts`(신규), `FolderSidebar.tsx`, `MobileFolderList.tsx`, `e2e/bookmark-resize-keeps-input.spec.ts`(신규), `docs/BOOKMARK.md` §5 "폭이 바뀌어도 입력이 남는다"·§10, `.claude/skills/responsive-ux/SKILL.md`, `docs/plans/2026-11-19-keep-input-across-breakpoint.md`, [PR #662](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/662))

  </details>

- `comment` 창 폭이 768px 경계를 넘으면 쓰던 댓글과 첨부 이미지가 사라지던 문제
  <details><summary>배경·구현</summary>

  글 상세에서 댓글을 쓰다 창을 768px 아래로 줄이거나 좁은 화면 시트에서 쓰다 넓히면 쓰던 글과 첨부 이미지가 사라졌다. 폭 판정이 창 폭만 봐서 폰을 돌릴 때와 데스크톱 창 크기를 바꿀 때가 같은 경로다. 넓은 화면의 인라인 폼과 좁은 화면의 하단 바가 서로 다른 폼을 그려, 경계를 넘으면 한쪽이 화면에서 내려가며 그 안의 상태가 버려진 것이 원인이다. 이제 작성 칸 하나(`CommentComposer`)가 상태를 갖고 같은 입력 요소가 배치만 바꿔, 글·첨부·커서·포커스·실패 안내·이탈 확인이 이어진다. 함께 달라진 동작이 둘 있다. 쓰던 글이 있는 채 좁아지면 시트가 펼쳐진 채 나온다(없으면 접힌 바). 이렇게 펼쳐진 시트도 눌러 펼친 시트처럼 취소하거나 등록이 성공할 때만 접힌다(글을 다 지워도 남는다). 좁은 화면에서 등록 응답을 기다리며 새로 쓴 글은 등록이 성공해도 시트에 남는다(전에는 시트가 접히며 사라졌다). 좁은 화면의 "취소"가 글을 버리는 것, 답글·수정 폼, 시트 높이와 토스트 자리는 그대로다. 고치는 중에 시트를 `md:hidden`으로도 숨기면 React가 폭 변화를 알기 전에 입력칸 포커스가 빠지는 것을 찾아 시트에서 그 클래스를 뺐다 (`features/comment/create/ui/CommentComposer.tsx`(신규, `MobileCommentBar.tsx`를 대신함), `features/comment/create/hooks/useCommentComposer.ts`(신규), `CommentForm.tsx`(`CommentFormView` 분리), `useCreateComment.ts`(`hasInput` 반환), `widgets/comment/comment-list/ui/CommentList.tsx`, `CommentComposer.test.tsx`, `e2e/comment-draft-resize.spec.ts`(신규), `docs/COMMENT.md` §5 "작성 칸 하나, 배치 둘"·§10, `.claude/skills/responsive-ux/SKILL.md`, `docs/plans/2026-11-19-keep-input-across-breakpoint.md`, [PR #658](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/658))

  </details>

- `comment` 한글을 치고 ⌘+Enter로 등록하면 마지막 글자가 입력란에 남던 문제
  <details><summary>배경·구현</summary>

  댓글 입력란에 한글을 치고 등록 단축키(⌘+Enter)를 누르면 댓글은 전체가 한 번 등록되는데 마지막 글자가 입력란에 다시 남았다(Chrome, 사용자 보고). 남은 글자 때문에 글자 수와 미리보기가 뜨고, 등록이 실패해도 입력란이 비어 있지 않아 원래 글을 되돌리지 않았다. 단축키가 한글 조합이 끝나기 전에 오는데 폼이 그 자리에서 입력란을 비웠고, 브라우저가 뒤이어 확정한 글자가 빈 입력란에 들어간 것이다(실제 한글 자판으로 이벤트 순서를 재서 재현, Chrome 157·macOS). 이제 조합 중에 온 단축키는 조합이 끝난 직후에 한 번 제출한다. 조합 중이 아닌 단축키, 등록 버튼, 줄바꿈 Enter는 그대로다. 최상위 작성·답글·모바일 댓글 시트가 같은 폼이라 함께 바뀐다. 조합 중인 키 입력을 무시하는 흔한 방식은 이 환경에서 단축키가 한 번만 전달돼 두 번 눌러야 등록되므로 쓰지 않았다. 잰 환경은 Chrome(macOS)의 ⌘+Enter뿐이다. (`features/comment/create/ui/CommentForm.tsx`, `CommentForm.test.tsx`, `docs/COMMENT.md` §5·§10, `docs/plans/2026-11-19-comment-shortcut-ime-leftover.md`, [PR #653](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/653))

  </details>

- `shared` 좁은 화면에서 한 줄 토스트의 문구가 접히며 버튼이 세로 가운데에 끼던 문제
  <details><summary>배경·구현</summary>

  "{15자 폴더 이름}에 저장했어요." + [보기]처럼 한 줄 문구에 버튼이 달린 토스트는 375px에서는 한 줄이지만 360px 이하(흔한 안드로이드 폭)에서는 문구가 두 줄로 접히고 버튼이 그 옆 세로 가운데에 왔다. #641에서 여러 줄 토스트의 버튼을 아래 줄로 내리며 없앤 모양이 이 경우에만 남아 있었다. 이제 문구와 버튼이 한 줄에 안 들어가면 문구를 접는 대신 버튼만 다음 줄 오른쪽으로 내려간다. 한 줄에 들어가는 폭·문구는 그대로다 (`shared/lib/toast/toast-layout.ts`의 `INLINE_ACTION_CLASS_NAMES`, `toast.ts`, `e2e/bookmark-folder-dialog.spec.ts`, `docs/FE-ARCHITECTURE.md` §14 "버튼 배치", [PR #642](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/642))

  </details>

- `shared` Storybook Sonner 문서에서 토스트가 모든 스토리 칸에 함께 뜨던 문제
  <details><summary>배경·구현</summary>

  Storybook의 Sonner 문서 페이지(Docs 탭)는 스토리 다섯 개를 한 화면에 그리는데, 스토리마다 `<Toaster />`를 두는 반면 sonner의 토스트 저장소는 페이지에 하나라 버튼 한 번에 토스트가 다섯 칸 모두에 떴다(로컬 Storybook에서 재현, 앱에는 `Toaster`가 `App.tsx` 하나뿐이라 해당 없음). 이제 이 파일의 스토리는 문서 페이지에서 칸마다 iframe으로 그려져 누른 칸에만 뜬다. 칸 높이는 sonner가 한 번에 보여 주는 최대 3개를 펼쳐도 잘리지 않는 480px로 정했다(240·360·480px 화면 비교 뒤 사용자 선택, 2026-11-18). Storybook 공식 문서는 이 상황에 iframe을 권하지 않고 "한 Docs 페이지에서 상태를 나누려면 스토리마다 따로 만든다"(TanStack React 문서)고만 하며, sonner에서 그 방식은 `Toaster` `id`와 `toasterId`라 앱 함수 `showLeftPageFailureToast`의 시그니처를 바꿔야 해 택하지 않았다(사용자 선택). iframe에서는 컨트롤이 스토리를 갱신하지 못하지만 이 스토리들은 args를 쓰지 않는다. (`src/shared/ui/atoms/sonner.stories.tsx`)

  </details>

- `shared` 검색창 X를 누른 뒤 친 글자가 사라지던 문제, 모바일 X가 검색 화면을 닫던 문제
  <details><summary>배경·구현</summary>

  북마크 내 검색에서 고친 "다 지운 직후 친 글자가 사라짐"(#635)과 같은 구조가 X 버튼에 남아 있었다. X는 입력을 비우고 URL `q`를 빼는데, 그 주소 반영이 늦게 도착하면 "`q`가 바뀌면 입력창을 그 값으로 맞춘다"는 동기화가 그 사이 친 글자를 빈 값으로 덮었다. 헤더 검색은 새 목록 응답이 올 때까지 주소 반영이 멈춰 있어 더 쉽게 걸렸다 — 목록 응답을 1.5초 늦추면 X를 누르고 0.4초 뒤에 친 글자도 사라졌다(모킹한 로컬 브라우저, CPU 감속 없음). 북마크 X는 곧바로 치고 CPU를 6배 늦췄을 때만 사라졌다. 운영에서는 재지 않았다. 이제 헤더(데스크톱)와 북마크 모두 X로 뺀 `q`는 입력창에 되비추지 않는다. 뒤로가기·카테고리 칩·제출로 바뀐 `q`는 전처럼 따라간다. 이 작업 중에 모바일 검색 화면에서 X를 누르면 검색 화면이 닫히는 것을 찾았다(#187부터). 검색 화면의 열림이 히스토리 칸의 state에 실려 있는데 X가 `q`를 빼며 그 칸을 state 없이 바꿨기 때문이다. state를 실어 화면을 유지해 보니 닫을 때 아래 칸의 옛 검색이 되살아나, 모바일 X는 입력만 비우고 `q`를 두기로 했다(사용자 선택, 2026-11-18). 데스크톱 X(검색 해제)와 동작이 다르다. 경위는 `docs/SEARCH.md` §10, 계획은 [`docs/plans/2026-11-17-search-clear-typing-race.md`](docs/plans/2026-11-17-search-clear-typing-race.md). (`src/widgets/layout/navbar/hooks/useNavbarSearch.ts`, `src/widgets/layout/navbar/ui/MobileNavbarSearch.tsx`, `src/widgets/bookmark/bookmark-search/hooks/useBookmarkSearch.ts`, `src/widgets/layout/navbar/ui/NavbarSearch.test.tsx`, `src/widgets/layout/navbar/ui/MobileNavbarSearch.test.tsx`, `src/widgets/bookmark/bookmark-search/ui/BookmarkSearch.test.tsx`, `e2e/navbar-search-clear.spec.ts`(신규), `e2e/navbar-search-clear.mobile.spec.ts`(신규), `e2e/bookmark-search-clear.spec.ts`, `docs/SEARCH.md`, `docs/BOOKMARK.md`, `docs/TESTING.md`, [PR #637](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/637))

  </details>

- `shared` 모달·확인창·메뉴가 열려 있으면 토스트의 버튼과 닫기가 눌리지 않던 문제
  <details><summary>배경·구현</summary>

  로그인 모달과 "로그인이 만료됐어요" 토스트가 함께 떠 있을 때 토스트의 [로그인]을 눌러도 아무 일이 없다는 보고였다. 운영에서 재현해 보니 이 토스트만이 아니었다 — Radix 모달·확인창·드롭다운 메뉴·Select는 열려 있는 동안 `body`에 `pointer-events: none`을 걸고, Radix 밖인 sonner 토스트는 그 값을 물려받아 모달 위에 보이면서도 클릭이 뒤의 딤에 떨어졌다(입력 없는 모달은 닫히고, 입력이 있는 로그인 모달은 아무 일도 없었다). 이제 토스터에 `pointer-events-auto`를 주고 Radix `DismissableLayer.Branch`로 감싸, 모달 위에서도 토스트의 버튼·닫기가 눌리고 눌러도 모달·메뉴가 "바깥 클릭"으로 닫히지 않는다(Radix 자체 Toast와 같은 장치). 만료 안내 토스트는 로그인 창이 열린 동안 숨기고 로그인하지 않고 닫으면 다시 띄운다 — 창이 떠 있으면 [로그인]이 같은 일을 하는 버튼이기 때문이다. 모달 안에서 키보드로 토스트에 가는 것은 여전히 안 된다. 비교한 안(Radix Toast 교체, 모달 동안 보류)과 업계 조사는 `docs/DECISIONS.md` 2026-11-17, 계획은 [`docs/plans/2026-11-17-toast-over-modal.md`](docs/plans/2026-11-17-toast-over-modal.md). (`src/shared/ui/atoms/sonner.tsx`, `src/shared/ui/atoms/sonner.stories.tsx`, `src/shared/utils/auth.util.ts`, `src/shared/utils/auth.util.test.ts`, `e2e/toast-over-modal.spec.ts`(신규), `package.json`, `docs/AUTH.md`, `docs/FE-ARCHITECTURE.md`, `docs/DECISIONS.md`)

  </details>

- `bookmark` 응답 전에 다시 연 폴더 창을 늦게 온 응답이 닫던 문제
  <details><summary>배경·구현</summary>

  폴더 행·미분류·북마크 제거를 누르고 응답을 기다리는 동안 뒤로가기로 창을 닫고 다시 열면, 앞 요청의 응답이 새로 연 창을 닫았다. 핸들러가 요청을 보낼 때의 창인지 보지 않고 닫았기 때문이다. 이제 요청을 보낼 때 라우터 위치를 기억해 두고, 응답 뒤 아직 그 위치일 때만 닫는다. 이슈 #513이 의심한 "닫힌 창의 닫기가 페이지를 떠나게 함"은 2026-11-10 #592의 `close` 가드로 이미 생기지 않아 같은 e2e로 지킨다. 상세는 `docs/BOOKMARK.md` §5 "뒤로가기로 닫히는 열림 상태". (`src/features/bookmark/toggle/hooks/usePostCardBookmarkFolderDialog.ts`, `e2e/bookmark-folder-stale-response.spec.ts`(신규), `docs/BOOKMARK.md`)

  </details>

### Removed

- `shared` 쓰지 않게 된 옛 이미지 업로드 코드와 CSP의 Supabase 전송 허용을 없앰
  <details><summary>배경·구현</summary>

  이미지를 내용으로 검사하는 새 방식으로 바꾸면서(#738) 되돌릴 때를 위해 남겨 둔 코드다. 일주일 지켜본 뒤 지우기로 했지만, 지켜볼 다른 사용자가 없어 바로 지웠다(2026-12-16 사용자 결정). Supabase로 올리던 함수와 테스트, 확장자를 뽑던 `getUploadExtension`, 옛 API만 내던 오류 코드 `UNSUPPORTED_IMAGE_TYPE`을 지우고, BE가 `/upload/signed-url`을 지운 생성 스펙을 다시 받았다. 빌드가 넣는 CSP의 `connect-src`에서 `https://*.supabase.co`를 빼, 화면 코드가 Supabase로 요청을 보낼 수 없다. 전에 올린 이미지는 `img-src`로 받으므로 그대로 보인다. 계획은 [`docs/plans/2026-12-15-image-upload-main.md`](docs/plans/2026-12-15-image-upload-main.md) PR 6.
  (`src/shared/api/upload.api.ts`, `src/shared/lib/image/imageFormat.ts`, `src/shared/config/image-format.ts`, `src/shared/config/error-code.ts`, `scripts/inject-csp.js`, `src/shared/api/generated/`)

  </details>

### Security

- `shared` 올린 이미지를 이름이 아니라 내용으로 검사한 뒤 공개함
  <details><summary>배경·구현</summary>

  지금까지는 파일 이름의 확장자와 브라우저가 알려 준 형식만 봐서, 이름만 `.png`로 바꾼 HTML도 그대로 공개됐다. 이제 댓글 이미지와 프로필 사진을 비공개 격리 저장소에 올리고, 서버가 내용을 읽어 새로 그린 이미지만 공개한다. 화면은 검사가 끝날 때까지 1~2초마다 확인한다(장당 약 2초, 최대 60초). 여러 장은 줄이기만 두 장씩 하고 올리기와 확인은 함께 해 기다림이 쌓이지 않는다. 통과한 이미지는 같은 폼에서 다시 등록할 때 새로 올리지 않는다. 실패 안내는 이유마다 나눴다. 거절된 이미지가 몇 번째인지, 업로드 한도(1분 10장, 한 시간 30장)와 남은 시간을 알리고, 서버가 바쁠 때는 사용자가 많이 올린 탓으로 안내하지 않는다. 로컬 개발 서버에서는 이미지를 올릴 수 없다(격리 저장소가 운영 사이트의 요청만 받는다). 옛 업로드 코드는 되돌릴 때를 위해 일주일 남긴다. 동작은 `docs/COMMENT.md` §5 "올린 파일은 검사를 거쳐 공개된다", 계획은 [`docs/plans/2026-12-15-image-upload-main.md`](docs/plans/2026-12-15-image-upload-main.md) PR 5.
  (`shared/lib/upload/uploadImageAndGetUrl.ts`, `shared/api/upload.api.ts`, `entities/comment/api/comment.api.ts`, `entities/comment/api/comment.queries.ts`, `shared/utils/error.util.ts`, `shared/types/common.type.ts`, `shared/config/error-code.ts`, `shared/config/texts.ts`, `shared/config/api.ts`, `shared/api/generated/openapi.json`·`openapi.gen.ts`, `scripts/inject-csp.js`, `docs/COMMENT.md`, [PR #738](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/738))

  </details>

- `shared` 댓글·프로필 사진에 SVG를 새로 올릴 수 없게 함
  <details><summary>배경·구현</summary>

  SVG는 파일 안에 스크립트를 담을 수 있는 형식이라, 이미지 업로드 검사를 강화하면서 받지 않기로 했다(사용자 결정 2026-12-15). 고르면 올릴 수 있는 형식을 안내한다. 전에 올린 SVG와 본문에 링크로 넣은 SVG는 계속 보인다. 올리기 전에 SVG 크기를 채워 넣던 코드는 쓰이지 않게 돼 지웠다. 업로드를 격리 저장소에서 검사하는 방식으로 바꾸는 첫 단계라, 새 이미지 주소(`/uploads/`)를 크기별 사본으로 그리는 코드와 배포가 그 폴더를 지우지 않게 하는 제외를 함께 넣었다.
  (`shared/config/image-format.ts`, `shared/config/texts.ts`, `shared/hooks/useImageAttachments.ts`, `shared/lib/image/resizeImage.ts`, `shared/lib/image/supabaseImage.ts`, `.github/workflows/deploy.yml`, `docs/COMMENT.md`, [PR #734](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/734))

  </details>

- `shared` websocket-driver를 0.8.3으로 올리고 React Router ReDoS 권고는 예외로 둠
  <details><summary>배경·구현</summary>

  2026-12-01에 공개된 high 권고 2건으로 PR CI의 운영 의존성 감사(`pnpm audit --prod --audit-level=high`)가 모든 PR에서 실패했다. 하나는 Firebase(`@firebase/database` › `faye-websocket` 0.11.4)를 따라 설치되는 websocket-driver 0.7.5다. 부모 범위가 `>=0.5.1`이라 락만 0.8.3으로 올렸다(그 의존성 websocket-extensions도 0.1.4 → 0.3.0). `package.json`은 바뀌지 않는다. 다른 하나는 React Router 경로 매칭의 뒤 슬래시 처리 ReDoS([GHSA-x8j4-g9rr-8j87](https://github.com/advisories/GHSA-x8j4-g9rr-8j87))다. 고친 버전이 7.18.3·8.3.1뿐이고 6.x 패치가 없다. 이 앱은 경로 매칭이 브라우저에서만 돌아 영향이 그 주소를 연 사람의 탭 하나에 그친다. 그래서 무시 목록 기준에 "영향이 그 탭에 그치고 고친 버전이 올리지 않기로 한 메이저에만 있음"을 더하고(사용자 결정) 이 권고를 넣었다. 6.x 패치가 나오거나 v7로 옮기면 지운다. 작업 공간이 된 뒤로 `pnpm update --depth Infinity <패키지>`가 간접 의존성을 올리지 못하는 것도 이때 확인해 절차 문서에 적었다. (`pnpm-lock.yaml`, `pnpm-workspace.yaml`, `docs/CI-CHECK-GATE.md`, `docs/DEPLOY.md`, [PR #721](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/721))

  </details>

### Notes

- BE API 의존: `link-sphere_BE_NEW` [PR #260](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/260) 필요(`PATCH /post/{id}`가 안 보낸 칸을 그대로 둔다, 2026-12-16 배포). **배포 순서: BE 먼저 → FE.** 거꾸로면 비공개 글의 제목만 고쳐도 공개된다. BE만 먼저 나간 동안에는 제목만 비운 수정이 제목을 다시 가져오지 않는다. 되돌릴 때는 FE 먼저.
- BE API 의존: `link-sphere_BE_NEW` [PR #238](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/238)(`POST /upload/image`, `POST /upload/image/{uploadId}/complete` 신규)과 [PR #239](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/239)(새 이미지의 삭제·정리·백업) 필요. **배포 순서: infra → 표 SQL → BE #238 → BE #239 → FE.** #238 없이 FE가 나가면 이미지 올리기가 실패하고, #239 없이 나가면 댓글을 지워도 새 이미지가 남는다. 되돌릴 때는 FE 먼저.
- BE API 의존: `link-sphere_BE_NEW` [PR #234](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/234) 필요(댓글 응답의 링크 카드에 `isPending`, 링크가 그대로인 수정은 카드 유지). **배포 순서: BE 먼저 → FE**(BE는 2026-11-30 반영). 필드가 없는 응답이면 FE는 목록을 다시 받지 않아 예전과 같게 동작하므로, 순서가 엇갈려도 화면은 깨지지 않는다.
- BE API 의존: `link-sphere_BE_NEW` [PR #230](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/230) 필요(게시글 응답에 `ogImageThumbnail`, null 허용). **배포 순서: FE 배포 제외 줄(#689) → 컬럼 SQL → BE → FE**(2026-11-25 모두 BE까지 반영). 필드가 없거나 null이면 FE가 원본을 그려, 어느 순서로 엇갈려도 화면은 깨지지 않는다. 제외 줄 없이 FE를 배포하면 사본이 지워진다.
- 배포 순서: **FE(범위 칩 로그인 유도) 먼저 → BE**. `link-sphere_BE_NEW` [PR #227](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/227)이 토큰 없는 범위 필터 요청(`GET /post?filter=isMyPosts` 등)을 401 `NOT_LOGGED_IN`으로 거절한다(FE는 2026-11-23, BE는 2026-11-24에 배포). FE는 그 요청을 보내지 않아 BE 응답과 무관하게 동작한다. BE를 먼저 올리면 옛 화면에서 로그아웃 상태로 칩을 누를 때 로그인 페이지로 이동한다.

## [0.21.0] - 2026-12-16

2026-10-29부터 2026-11-12까지 병합된 변경이다. 이후 변경은 같은 날 낸 v0.22.0에 있다. 두 버전으로 나눈 것은 GitHub Release 본문의 글자 수 상한 때문이고, 두 태그 모두 릴리즈한 날의 커밋을 가리킨다.

### Added

- `shared` 글·댓글·답글 등록과 메일 요청 2개에 Idempotency-Key를 실음
  <details><summary>배경·구현</summary>

  같은 요청이 두 번 오면 글·댓글이 2개 생기고 AI 분석·푸시도 2번 나가며, 재설정·인증 메일은 유효한 링크가 2통 간다. FE의 더블클릭 가드는 저장된 뒤 응답이 끊겨 다시 누르는 경우를 막지 못한다. 이번 PR은 브라우저 쪽만이다 — `mutationFn`이 내용별로 키를 구해 헤더로 싣고, 실패·끊김 뒤 같은 내용을 다시 보내면 같은 키를 쓴다(폼 훅은 변경 없음). 키는 `crypto.randomUUID()`로 만들어 `sessionStorage`에 두며(새로고침해도 `keepalive` 요청은 끝까지 가므로), 성공하면 지우고 1시간 지난 항목·20개 넘는 항목·명시적 로그아웃과 탈퇴 때 지운다. BE가 받기 전까지 이 헤더는 무시되고 동작은 지금과 같다. BE가 보낼 409(`DUPLICATE_POST`는 URL 칸 아래, `DUPLICATE_COMMENT`는 폼 안내·입력 복원·목록 재조회) 안내와, 재전송이 돌려준 댓글이 이미 목록에 있을 때 같은 댓글이 둘 보이지 않게 임시 댓글만 걷어내는 처리도 넣었다. 지원 브라우저를 문서로 밝혔다(Tailwind 4 기준 Chrome 111·Safari 16.4·Firefox 128). CloudFront 접근 로그를 켜는 절차도 함께 적었다. 계획과 비교한 안은 [`docs/plans/2026-11-04-idempotent-create.md`](docs/plans/2026-11-04-idempotent-create.md), 패턴은 `docs/FE-ARCHITECTURE.md` §27. (`src/shared/utils/idempotency-key.util.ts`(신규), `src/shared/config/api.ts`, `src/shared/config/storage-keys.ts`, `src/shared/config/error-code.ts`, `src/shared/config/texts.ts`, `src/entities/post/api/post.api.ts`, `src/entities/post/api/post.queries.ts`, `src/entities/post/utils/post.util.ts`, `src/entities/comment/api/comment.api.ts`, `src/entities/comment/api/comment.queries.ts`, `src/entities/comment/utils/comment.util.ts`, `src/entities/auth/api/auth.api.ts`, `src/entities/auth/api/auth.queries.ts`, `src/entities/account/api/account.queries.ts`, `e2e/post-create.spec.ts`, `docs/FE-ARCHITECTURE.md`, `docs/VERSION-COMPATIBILITY.md`, `docs/DEPLOY.md`, `docs/POST.md`, `docs/COMMENT.md`, `docs/AUTH.md`, `docs/TESTING.md`, `.claude/CLAUDE.md`, [PR #535](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/535))

  </details>

- `bookmark` 폴더 이름 입력 여섯 곳에 글자 수(0 / 15자)를 늘 보여 줌
  <details><summary>배경·구현</summary>

  댓글 글자 수(#521)와 함께 계획한 두 번째 PR이다. 폴더 이름 15자 상한은 넘었을 때만 "(지금 N자)"로 알렸다. 이제 사이드바·모바일 카드·폴더 선택 창의 새 폴더와 사이드바·모바일 카드·폴더 화면 제목의 이름 바꾸기, 여섯 곳 모두 `n / 15자`를 늘 보인다(새 폴더는 0, 이름 바꾸기는 지금 이름 길이부터). 세는 법은 검사와 같은 `BookmarkFolderUtil.nameLength`(앞뒤 공백을 뺀 코드포인트)라 숫자가 16이 되는 순간 이유 문구가 뜬다. 넘으면 숫자 색만 바뀌고 이유 문구·생성/저장 막기는 그대로다. 입력의 `aria-describedby`가 숫자를 가리킨다. 자리는 실제 화면에 넣어 찍은 시안을 나란히 보고 사용자가 골랐다(2026-11-04) — 사이드바는 버튼 줄 왼쪽, 모바일 카드는 폴더 아이콘 줄 오른쪽(둘 다 높이 그대로), 선택 창과 폴더 화면 제목은 입력 아래 줄 오른쪽(같은 줄이면 입력이 221→170px·446→395px로 준다, 직접 측정). 폴더 화면 제목은 편집하는 동안 헤더가 20px 커진다. 비교한 안과 잰 값은 `docs/BOOKMARK.md` §5 "폴더 이름 글자 수", 계획은 [`docs/plans/2026-11-04-character-count.md`](docs/plans/2026-11-04-character-count.md) Phase 2. (`src/entities/bookmark/folder/utils/bookmark-folder.util.ts`, `src/widgets/bookmark/folder-tree/hooks/useCreateFolderForm.ts`, `src/features/bookmark/rename/hooks/useRenameBookmarkFolder.ts`, `src/features/bookmark/select/hooks/useNewFolderInput.ts`, `src/widgets/bookmark/folder-tree/hooks/useFolderActions.ts`, `src/widgets/bookmark/folder-tree/hooks/useFolderTree.ts`, `src/widgets/bookmark/folder-tree/hooks/useMobileFolderList.ts`, `src/widgets/bookmark/folder-tree/ui/FolderTree.tsx`, `src/widgets/bookmark/folder-tree/ui/MobileFolderList.tsx`, `src/features/bookmark/select/ui/BookmarkFolderSelectDialog.tsx`, `src/features/bookmark/rename/ui/BookmarkFolderTitle.tsx`, `src/shared/config/texts.ts`, `e2e/bookmark-folder-name.spec.ts`, `docs/BOOKMARK.md`, [PR #526](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/526))

  </details>

- `bookmark` 폴더 이름 바꾸기 입력에 취소·저장 버튼
  <details><summary>배경·구현</summary>

  이름 바꾸기 입력은 Enter·바깥 누르기(저장)와 Esc·Android 뒤로가기(취소)뿐이라, iOS 터치에서는 바꾸던 이름을 버리려면 글자를 다 지우고 바깥을 눌러야 했다. 사이드바·모바일 폴더 카드·폴더 화면 제목에 취소·저장 버튼을 붙였다. 취소는 원래 이름으로 돌아가고 요청을 보내지 않으며, 저장은 Enter와 같다(빈 이름·15자 초과면 꺼지고, 초과 이유는 입력 아래에 늘 보인다). 바깥을 누르면 저장하는 동작은 그대로다. 모양은 실제 화면을 나란히 찍어 사용자가 골랐다(2026-11-04) — 카드는 입력 아래 [취소][저장], 사이드바는 입력 아래 줄 오른쪽 취소 [저장](새 폴더 입력과 같은 모양, 처음 ✕ ✓ 아이콘에서 녹화를 보고 바꿈), 모바일 제목은 같은 줄 ✕ ✓에 편집하는 동안 정렬 ↕를 숨김, 데스크톱 제목은 같은 줄 취소 [저장]. 같은 줄에 버튼을 두면 입력이 좁아져 14자 이름이 잘렸다(사이드바 175→103px, 모바일 제목 393px에서 255→183px, 직접 측정) — 그래서 사이드바는 아래 줄로, 모바일 제목은 ↕ 자리를 입력에 내줬다. 모바일 제목 입력은 그래도 CI(Linux Chromium)에서 14자 이름이 1px 넘쳐, 쓰지 않는 지우기 버튼 자리(오른쪽 여백 32px)를 12px로 줄였다(`docs/BOOKMARK.md` §10). 입력이 blur에 저장하므로 취소 버튼은 `onMouseDown`에서 포커스 이동을 막는다(새 폴더 취소와 같은 방법). 이 한 줄을 빼면 새 e2e의 취소 4건이 "PATCH 1건"으로 실패했다. iOS Safari 실기기 확인(#519)과 페이지 전체 44px 터치 크기(#518)는 남았다. 근거([Atlassian Inline edit](https://atlassian.design/components/inline-edit/usage)·[NN/g](https://www.nngroup.com/articles/cancel-vs-close/))와 비교한 안은 `docs/BOOKMARK.md` §5 "이름 바꾸기 취소·저장 버튼". (`src/features/bookmark/rename/ui/BookmarkFolderTitle.tsx`, `src/features/bookmark/rename/hooks/useRenameBookmarkFolder.ts`, `src/widgets/bookmark/folder-tree/ui/FolderTree.tsx`, `src/widgets/bookmark/folder-tree/ui/MobileFolderList.tsx`, `src/widgets/bookmark/folder-tree/hooks/useFolderActions.ts`, `src/pages/bookmark/BookmarkPage.tsx`, `src/shared/config/texts.ts`, `e2e/bookmark-rename-buttons.spec.ts`(신규), `e2e/bookmark-rename-buttons.mobile.spec.ts`(신규), `docs/BOOKMARK.md`, `docs/TESTING.md`, [PR #520](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/520))

  </details>

- `comment` 댓글·답글·수정 입력칸 아래에 한글 기준 글자 수(0 / 2,000자)를 늘 보여 줌
  <details><summary>배경·구현</summary>

  "모바일 댓글 입력에 몇 자까지 쓸 수 있는지 보여 달라"는 요청이었다. 모바일 시트와 데스크톱 인라인 폼이 같은 `CommentForm`이라 둘 다 숫자가 없었고, 상한 안내는 넘었을 때만 나왔다(2026-09-06 결정). 이제 작성·답글·수정 입력칸 바로 아래 오른쪽에 `57 / 2,000자 · 한글 기준`을 0부터 늘 보인다. 상한이 글자가 아니라 UTF-8 6,000바이트라 숫자는 `ceil(바이트 ÷ 3)`로 센다 — 한글은 1자에 1, 영어·숫자·공백은 3자에 1, 이모지는 2씩 오르고, 2,000을 넘는 순간이 바이트 상한을 넘는 순간과 같다(바이트 상한이 3의 배수일 때만 성립해 경계 동치 테스트로 지킨다). 상한 규칙·제출 차단·이유 문구는 그대로이고, 넘으면 숫자 색만 `text-destructive`로 바뀐다. 입력칸의 `aria-describedby`가 카운터를 가리킨다. 카운터 때문에 폼이 24px 높아진다(직접 측정). 줄바꿈·이미지까지 더한 전송 상한 7,500B는 카운터에 반영하지 않는다. 숫자 단위·자리·문구는 시안을 나란히 비교해 사용자가 골랐다. 근거는 `docs/DECISIONS.md` 2026-11-04, 계획은 [`docs/plans/2026-11-04-character-count.md`](docs/plans/2026-11-04-character-count.md). (`src/shared/ui/elements/CharacterCount.tsx`(신규), `src/shared/ui/elements/CharacterCount.stories.tsx`(신규), `src/shared/ui/elements/CharacterCount.test.tsx`(신규), `src/entities/comment/config/comment.const.ts`, `src/entities/comment/utils/comment.util.ts`, `src/features/comment/create/hooks/useCreateComment.ts`, `src/features/comment/update/hooks/useUpdateComment.ts`, `src/features/comment/create/ui/CommentForm.tsx`, `src/features/comment/update/ui/CommentEditForm.tsx`, `src/shared/config/texts.ts`, `docs/COMMENT.md`, `docs/DECISIONS.md`, [PR #521](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/521))

  </details>

- `auth` README 데모 계정과, 계정 설정이 막힌 역할이면 "접근 권한이 없어요." 안내
  <details><summary>배경·구현</summary>

  README에 공개한 테스트 계정은 비밀번호가 공개돼 누구나 비밀번호를 바꾸거나 탈퇴시켜 계정을 뺏을 수 있었다. BE가 역할·권한 체계를 넣어 데모 계정(`DEMO` 역할)은 계정 설정 4개 API가 403 `ACCESS_DENIED`가 됐고(BE PR #151), README는 그 데모 계정(`demo@linksphere.click`)으로 바꿨다. 비밀번호 변경·프로필 수정·탈퇴 mutation은 `manualErrorHandling`이라 전역 핸들러의 같은 문구가 뜨지 않아, 각 `onError`에서 `ACCESS_DENIED`면 기존 `TEXTS.messages.error.accessDenied`를 띄운다(이전에는 "비밀번호 변경에 실패했어요" 같은 일반 실패 문구였다). `Account.role` 타입에 `'DEMO'`를 더했고, OpenAPI 스냅샷은 BE 설명 변경(403 표기)만 반영됐다. 계획 `docs/plans/2026-11-02-safety-net-top3.md` Phase E. (`entities/auth/api/auth.queries.ts`, `entities/account/api/account.queries.ts`, `entities/account/model/account.dto.ts`, `shared/api/generated/openapi.*`, `README.md`, [PR #479](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/479))

  </details>

- `auth` 앱을 열 때 로그인이 이미 만료돼 있었으면 닫을 때까지 남는 안내 토스트
  <details><summary>배경·구현</summary>

  지난번에 로그인했던 브라우저로 다시 왔는데 그 사이 세션이 끝나 있으면(refresh 쿠키 만료·폐기, BE가 refresh를 401로 거절) 아무 안내 없이 로그아웃된 화면만 보였다. 이제 공개 화면이면 쓰는 중이 아닐 때의 만료 안내와 같은 토스트("로그인이 만료됐어요. 다시 로그인하면 이어서 이용할 수 있어요.", 닫을 때까지 남음)를 띄우고, [로그인]은 내비게이션 바 [로그인]과 같은 기본 로그인 창을 연다 — 막 연 앱에는 이어서 할 작업이 없어 만료 문구 창을 쓰지 않는다. 보호 화면은 지금처럼 피드로 보내며 기본 로그인 창만 열고(토스트까지 띄우면 겹친다), 로그인·가입 화면에는 띄우지 않는다(두 결정 모두 2026-10-29 사용자 선택). 5xx·오프라인 실패에는 띄우지 않는다 — 갱신 중 refresh 실패와 같은 기준(`ErrorUtil.isRefreshRejected`, `client.ts`에서 옮김)이다. 앱 시작 복원은 결과를 셋으로 돌려주는 `restoreAuthWithResult`로 바꿨고, 불리언만 돌려주던 `restoreAuth`는 쓰는 곳이 없어져 지웠다. 동작은 `docs/AUTH.md` §8-C "앱을 열 때 만료 안내", 계획은 [`docs/plans/2026-10-28-session-expiry-draft-preservation.md`](docs/plans/2026-10-28-session-expiry-draft-preservation.md) Phase 4. (`src/entities/auth/hooks/useAuth.ts`, `src/entities/auth/hooks/useAppInitialization.ts`, `src/shared/utils/auth.util.ts`, `src/shared/utils/error.util.ts`, `src/shared/api/client.ts`, `e2e/session-expired.spec.ts`)

  </details>

### Changed

- `post` 같은 사람이 다시 연 글은 조회수가 그대로고, 상세는 서버가 센 숫자만 보여 줌
  <details><summary>배경·구현</summary>

  지금까지는 상세 화면이 뜰 때마다 조회수가 1 올랐고(새로고침 10번이면 10), 상세는 받은 값에 1을 더해 보여 줬다. 이제 BE가 같은 회원(비로그인은 같은 IP)의 조회를 UTC 하루(한국 시간 오전 9시 경계)에 한 번만 세고, `POST /post/{id}/view`가 셀지 판단한 뒤의 조회수를 `{ viewCount }`로 돌려준다(BE [PR #194](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/194)). 상세는 그 숫자로 조회수를 바꿔 보여 주고 화면에서 1을 더하지 않는다 — 세는 규칙이 BE `recordView` 한 곳에만 있어 규칙이 바뀌어도 FE를 고치지 않는다(사용자 결정, 2026-11-11). 그래서 처음 여는 글은 숫자가 받은 값에서 응답 값으로 한 번 바뀌고, 다시 열거나 새로고침하면 그대로다. 기록이 실패하면 받은 값 그대로 보이고 안내는 없다. 최근 열람 시각은 전처럼 열 때마다 갱신된다. 응답을 상세 캐시에 쓸 때는 진행 중인 상세 재조회를 먼저 취소하고 받은 시각을 그대로 둔다 — 화면을 떠난 뒤 남은 재조회가 기록 전 값으로 덮지 못하게 하고, 이 쓰기가 다시 받는 주기(staleTime)를 새로 시작하지 않게 한다(설치본 `@tanstack/query-core` 5.90.16 소스 확인. 단위 테스트에서 취소를 빼면 "화면을 떠난 뒤" 사례가 실패한다). 오전 9시를 사이에 두고 다시 보면 한 번 더 세고, 같은 IP를 쓰는 비로그인 사용자는 글마다 하루 한 명으로 센다(사용자가 받아들인 한계). 기존 조회수 값은 고치지 않는다. 비교한 안과 다른 제품 사례는 [`docs/plans/2026-11-11-post-view-dedupe.md`](docs/plans/2026-11-11-post-view-dedupe.md), 동작 설명은 `docs/POST.md` "조회 1회의 뜻"·"조회수 표시". (`src/entities/post/api/post.api.ts`, `src/entities/post/api/post.queries.ts`, `src/entities/post/api/post.queries.test.ts`, `src/entities/post/model/post.dto.ts`, `src/entities/post/model/post.schema.ts`, `src/widgets/post/post-card/ui/PostCard.tsx`, `src/shared/api/generated/openapi.json`, `src/shared/api/generated/openapi.gen.ts`, `src/mocks/handlers/post.handlers.ts`, `e2e/mocks/post.mock.ts`, `e2e/post-view-record.spec.ts`, `scripts/barrel-experiment/measure.mjs`, `docs/POST.md`, `docs/TESTING.md`, `docs/VERSION-COMPATIBILITY.md`, [PR #596](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/596))

  </details>

- `shared` 메뉴·로그인 창·이미지 확대 창·폰 검색창이 페이지를 다시 그리기 전에 먼저 여닫힘
  <details><summary>배경·구현</summary>

  북마크 폴더 창에 먼저 쓴 방식(#592)을 뒤로가기로 닫히는 나머지 네 요소(폰의 왼쪽 메뉴, 로그인 창, 이미지 확대 창, 폰 검색창)로 넓히고 `useHistoryOverlay`를 지웠다. 뒤로가기로 닫히는 여섯 요소가 모두 `useBackClosableOverlay` 하나를 거친다 — 같은 주소의 히스토리 칸 하나로 열고, 열림은 React가 커밋한 위치가 아니라 라우터가 이미 가 있는 위치에서 읽는다. 뒤로가기에 일어나는 일은 그대로다(메뉴·창·검색창만 닫힌다). 달라지는 것은 두 가지다. 첫째, 네 요소가 페이지 전체를 다시 그리기 전에 먼저 뜨고 닫힌다. 같은 날 `origin/main` 빌드와 번갈아 직접 잰 값(로컬 운영 빌드, 30회 중앙값)으로 폰 메뉴 열기는 48.8ms에서 31.6ms, CPU 4배 감속에서 55.7ms에서 35.0ms, 로그인 창 열기는 33.0ms에서 15.5ms, 4배 감속에서 75.6ms에서 49.5ms가 됐고, 뜨기 전에 그리는 컴포넌트는 메뉴 339개에서 47개, 로그인 창 792개에서 179개로 줄었다. 이미지 확대 창과 폰 검색창은 재지 않았다. 둘째, 지금 보는 화면이 새 목록을 기다리는 이동(폰 검색 제출, 검색 결과 화면에서 메뉴의 [홈])에서 전에는 응답이 올 때까지 검색창·메뉴가 화면을 덮고 있었고, 지금은 누르자마자 닫혀 흐려진 이전 목록과 "결과를 불러오는 중이에요"가 보인다. 고치기 전 코드와 같은 장면을 나란히 녹화해 확인했고, 사용자가 전·후 영상을 보고 승인했다(2026-11-10). 새 화면의 코드를 받아 오는 이동(메뉴의 [북마크], 로그인 창의 [회원가입])과 로그인에 성공해 창이 닫히는 때는 전과 같았다. 폰 검색창은 따로 구현돼 있어 연타·중복 닫기 가드가 없었는데 같은 훅으로 옮기며 생겼다. 훅을 쓸 수 없는 자리(`auth.util.ts`, `ProtectedRoute.tsx`, `MarkdownContent.tsx`)는 `createBackClosableOverlayState(키)`로 칸을 만들고, `state`에 열림 키를 직접 적으면 린트가 막는다. 등록부의 키가 여섯으로 늘어 e2e 행렬이 키 6개 × 검사 4개 × 프로젝트 2개 = 48건을 실제 뒤로가기로 본다. 구현 중에 가입 화면에서 뒤로 왔을 때 로그인 창이 닫히는 회귀를 만들었다가 고쳤다 — 열림만 라우터 위치에서 읽고 "로그인·가입 화면인가"는 커밋된 위치에서 읽어 둘이 어긋났다. `useLoginDialog`는 이제 열림·창이 뜬 이유·화면 판정을 모두 라우터 위치에서 읽는다. `ProtectedRoute`도 로그인 창이 열려 있는지를 같은 곳에서 읽는다 — 커밋된 위치로 읽던 동안에는 로그인이 풀린 화면에 창이 뜬 직후 Esc·뒤로가기로 닫으면 창이 열렸던 것을 못 봐, 피드로 보내지도 이탈 확인을 묻지도 않았다. PR의 CI에서 e2e 한 건이 재시도로만 통과해 드러났고, CPU를 늦춰 재현한 뒤 고쳤다(사용자 선택, 2026-11-10). 로그인 뒤 이어서 하는 동작(카드 북마크 버튼)은 페이지를 다시 그리기 전에 실행될 수 있다. 실제 폰에서는 확인하지 못했다. 근거·측정 조건·확인하지 못한 것은 `docs/BACK-NAVIGATION.md` 5·9·10·11장. (`src/shared/hooks/useBackClosableOverlay.ts`, `src/shared/config/back-closable-overlay.ts`, `src/widgets/layout/login-dialog/hooks/useLoginDialog.ts`, `src/widgets/layout/navbar/hooks/useMobileSearchPanel.ts`, `src/widgets/layout/sidebar/ui/Sidebar.tsx`, `src/shared/ui/elements/dialog/image-viewer/imageViewer.store.ts`, `src/shared/utils/auth.util.ts`, `src/app/routes/ProtectedRoute.tsx`, `src/shared/ui/elements/MarkdownContent.tsx`, `src/test/utils.tsx`, `e2e/back-closable-overlay.cases.ts`, `eslint.config.js`, `scripts/back-overlay-measure/measure.mjs`, `scripts/back-overlay-measure/results/2026-11-10-sidebar.json`(신규), `scripts/back-overlay-measure/results/2026-11-10-login.json`(신규), `docs/BACK-NAVIGATION.md`, `docs/SEARCH.md`, `docs/AUTH.md`, `docs/FE-ARCHITECTURE.md`, `docs/TESTING.md`, [PR #595](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/595))

  </details>

- `bookmark` 폰 세로 폴더 선택 시트가 폴더 수와 상관없이 같은 높이로 뜸
  <details><summary>배경·구현</summary>

  폰 세로 화면의 폴더 선택 시트는 내용 높이만큼만 떠서, 폴더가 하나인 계정은 화면 아래 3분의 1(393×727 화면에서 244px, 34%)만 차지했고 "새 폴더 만들기"를 누르면 창이 32px 커졌다. 사용자가 "폴더가 적어도 많을 때처럼 넓게 열려야 쓰기 편하고, 새 폴더 입력을 열어도 높이가 바뀌지 않아야 한다"고 정했고, 고치기 전 화면과 바꾼 화면을 나란히 보고 승인했다(2026-11-10). 이제 카드 북마크 버튼과 글 등록 폼의 시트가 폴더 수와 상관없이 창 상한인 보이는 화면 높이의 70%(509px)로 뜨고, 폴더 목록이 남는 높이를 채워 "북마크 안 함"·확인이 시트 바닥에 붙는다. 창에 화면 높이를 다 달라고 하면(`h-dvh`) 공용 시트의 상한(`max-h-[70dvh]`)이 잘라 주므로 70이라는 값은 한 곳에만 있다. 가로로 돌린 폰과 데스크톱의 가운데 창은 전처럼 내용 높이만큼 뜬다. 높이 값은 직접 측정이다(Playwright Pixel 5 화면, 창의 `getBoundingClientRect()`). 새 e2e 2건은 폴더가 하나일 때 두 시트가 70%로 뜨는지, 새 폴더 입력을 열어도 높이·위치가 같은지, 확인 줄이 바닥에 붙는지 재며 고치기 전 코드에서 둘 다 실패했다. 실제 폰에서 키보드가 올라올 때의 모습은 확인하지 못했다. 근거와 잰 값은 `docs/BOOKMARK.md` §5 "창 높이". (`src/features/bookmark/select/ui/BookmarkFolderSelectDialog.tsx`, `e2e/bookmark-sheet-height.mobile.spec.ts`, `docs/BOOKMARK.md`, `docs/TESTING.md`, [PR #594](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/594))

  </details>

- `bookmark` 폴더 선택 창이 페이지를 다시 그리기 전에 먼저 뜸
  <details><summary>배경·구현</summary>

  폴더 선택 창을 히스토리 칸으로 열면 위치가 바뀌어 페이지 전체가 다시 그려지고, 열림을 `useLocation()`에서 읽던 창은 그 렌더가 끝나야 떴다. 2026-11-03에 Android만 히스토리에서 뺀 이유였다. 이제 열림을 React가 커밋한 위치가 아니라 라우터가 이미 가 있는 위치(`RouterEvents`)에서 `useSyncExternalStore`로 읽는다. 창을 그리는 쪽만 먼저 그려지고 페이지 전체는 transition으로 뒤에서 그려진다. 같은 날 `origin/main` 빌드와 번갈아 직접 잰 값이다(로컬 운영 빌드, 카드 12장·폴더 25개, 60회 중앙값). 마우스 열기는 33.4ms에서 15.6ms, CPU 4배 감속에서는 80.0ms에서 55.6ms, 4배 감속 닫기는 33.3ms에서 17.1ms가 됐고, 창이 뜨기 전에 그리는 컴포넌트는 861개에서 204개로 줄었다. Android가 타던 `CloseWatcher` 경로와 비교하면 빨라지지 않는다 — 4배 감속 열기는 61.7ms 대 63.8ms이고, 열자마자 닫기는 10.6ms에서 21.2ms로 길어졌다. 계획에서 정한 "4배 감속 열기 30% 단축" 선은 두 번 재어 32.4%와 28.4%(합쳐서 30.6%)로 선 근처였고, 숫자를 보고 사용자가 이 방식을 유지하기로 했다(2026-11-10). 새 목록을 기다리는 동안 창을 열어도 보이던 카드가 남는지는 e2e로 본다. 측정 조건과 확인하지 못한 것은 `docs/BACK-NAVIGATION.md` 9장에 있다. (`src/shared/hooks/useBackClosableOverlay.ts`, `scripts/back-overlay-measure/measure.mjs`(신규), `scripts/back-overlay-measure/results/2026-11-10.json`(신규), `scripts/back-overlay-measure/results/2026-11-10-run2.json`(신규), `e2e/bookmark-folder-dialog.spec.ts`, `docs/BACK-NAVIGATION.md`(신규), `docs/DECISIONS.md`, [PR #592](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/592))

  </details>

- `shared` 화면의 영어 글자를 한국어로 바꾸고 JSX에 직접 적은 글자를 린트로 막음
  <details><summary>배경·구현</summary>

  한국어 화면에서 메뉴(`Feed`·`Submit`·`Bookmark`)와 글 목록 머리(`Recent Links`·`Submit Link`)만 영어였다. 메뉴는 `홈`·`링크 공유`·`북마크`, 목록 제목은 `최근 링크`, 버튼은 `링크 공유`로 바꿨다. 글 목록을 가리키는 안내 문구 4곳(`피드로 이동`, `피드에서 확인하기` 등)도 `홈`으로 통일해 집 아이콘과 오류 화면의 `홈으로 이동`과 같은 말이 된다. 코드 이름(`nav.feed`, `goToFeed`, `checkFeed`, `backSource: 'feed'`)은 그대로다. `no-hardcoded-hangul`은 한글만 봐서 목록 머리의 영어가 첫 구현부터 통과했으므로, JSX 요소 사이에 직접 적은 글자를 언어와 상관없이 막는 `custom-i18n/no-literal-jsx-text`를 더했다. `texts.ts` 안의 값은 이 규칙이 못 잡는다. (`src/shared/config/texts.ts`, `src/pages/post/index.tsx`, `scripts/lib/no-literal-jsx-text-rule.js`(신규), `eslint.config.js`, `docs/POST.md`, `docs/POST-DETAIL-BACK-NAVIGATION.md`, `docs/TESTING.md`, `docs/FE-ARCHITECTURE.md`, `.claude/CLAUDE.md`, `.claude/skills/texts-conventions/SKILL.md`, [PR #566](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/566))

  </details>

- `shared` 피드·북마크·내 댓글 목록을 쪽 번호 대신 cursor로 이어 읽음
  <details><summary>배경·구현</summary>

  쪽 번호 방식은 쪽 사이에 글이 지워지거나 올라오면 글을 건너뛰거나 다시 받는다. 세 목록 모두 `cursor`·`size`로 요청하고 응답의 `nextCursor`를 그대로 넘기도록 바꿨다. `totalElements`를 읽고 쓰던 코드를 없앴고, 북마크 hover 미리 받기는 목록과 같은 옵션을 쓰도록 합쳤다(따로 두면 첫 쪽에서 목록이 끝날 수 있다). 지금 규모에서 체감 차이는 없고 큰 규모의 판단 자료를 얻으려는 사용자 결정이다. 근거는 `docs/DECISIONS.md` 2026-11-05, 측정은 [BE `docs/PAGINATION.md`](https://github.com/BAECHAN/link-sphere_BE_NEW/blob/main/docs/PAGINATION.md). 7일 뒤 BE가 옛 `page` 경로를 지워(BE #196, 2026-11-12) 생성 스펙을 다시 받았다. 같은 날 `page`를 400으로 끝내던 코드도 지워져(BE #198) 지금은 무시된다 — 옛 FE는 `page`만 보내 첫 쪽을 반복해 받으므로 FE만 이 변경 전으로 되돌릴 수 없다(`docs/VERSION-COMPATIBILITY.md`).

  </details>

- `shared` 글·댓글·답글 등록과 메일 요청도 응답이 없으면 같은 키로 한 번 더 보냄
  <details><summary>배경·구현</summary>

  이 5개는 다시 보내면 글·댓글이 2개 생기고 메일이 2통 가서 지금까지 한 번만 보내고 "확인하지 못했어요"로 끝냈다. BE #158 배포로 서버가 `Idempotency-Key`로 중복을 막으므로(같은 키면 처음 결과를 돌려준다) 나머지 쓰기 요청과 같이 약 1초 뒤 1번 더 보낸다. 실패하면 키가 남아 다시 보내도 같은 키다. 첫 요청이 저장됐어도 하나만 남고, 사용자는 실패 안내 대신 등록 완료를 본다. 또 응답이 없을 때의 안내와 화면 다시 받기는 그대로다. 대가로 첨부가 있는 댓글은 이미지를 다시 올리고(먼저 올린 파일은 BE 정리 작업이 지운다) 메일 요청은 시간당 한도를 1번 더 쓴다. 재설정 메일 `onError`에 로그인 만료 확인을 더했고, `pnpm codegen`으로 필수 헤더가 실린 운영 스펙을 받았다. 근거는 `docs/FE-ARCHITECTURE.md` §27·§28, 계획은 `docs/plans/2026-11-05-global-outcome-unknown.md`. (`src/entities/post/api/post.queries.ts`, `src/entities/comment/api/comment.queries.ts`, `src/entities/auth/api/auth.queries.ts`, `src/shared/api/generated/*`, [PR #546](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/546))

  </details>

- `post` 조회수·최근 열람 기록을 상세 화면이 뜰 때만 남김
  <details><summary>배경·구현</summary>

  `GET /post/{id}`가 조회수를 올리고 `post_views`를 갱신해, 같은 GET을 보내는 카드 hover 미리 받기·탭 복귀 재조회·댓글 뒤
  재조회·수정 화면·CI Lighthouse까지 조회로 세졌다. 운영 조회수 1위 글은 Lighthouse 측정용 글이었다(1,829회, 전체의 28.6%,
  CI가 원인이라는 건 규모로 본 추정). 상세 화면이 뜰 때 effect가 `POST /post/{id}/view`를 보내도록 나눴다. 진입마다 1회로
  세고, 3분 안 재진입도 세며 최근 열람 시각도 갱신한다. 상세 숫자는 받은 값에 1을 더해 지금과 똑같이 보인다. 개발 서버는
  운영 API를 봐서 보내지 않고 Lighthouse는 차단한다. 세션 만료 판단이 `isMutating()`을 봐서 `useMutation`을 쓰지 않았다.
  계획 `docs/plans/2026-11-05-post-view-record.md`.
  이 가운데 "진입마다 1회"와 "받은 값에 1을 더해"는 같은 미릴리즈 구간의 #596 항목에서 다시 바뀌고(같은 사람은 하루 한 번, 기록 응답의 숫자 표시), 개발 서버 가드는 실제로는 걸리지 않아 #596에서 고쳤다.
  (`post.api.ts`, `post.queries.ts`, `bookmark-folder.keys.ts`, `usePostDetail.ts`, `PostCard.tsx`, `lighthouserc.cjs`,
  `e2e/post-view-record.spec.ts`(신규), [PR #539](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/539))

  </details>

- `comment` 댓글이 없는 글은 카드 hover 때 댓글을 요청하지 않음
  <details><summary>배경·구현</summary>

  #525는 상세 첫 진입 빈 화면을 줄이려고 카드에 머물면 댓글을 미리 받게 했다. 그런데 운영 공개 글 327개 중 288개(88.1%)가 댓글 0개라(2026-11-04 직접 조회) 대부분 빈 응답을 받고 있었다. 피드 응답의 `stats.commentCount`가 0이면 요청 대신 빈 목록을 캐시에 심는다. 그냥 건너뛰면 상세가 다시 댓글 응답을 기다려 빈 화면이 돌아갈 것으로 봐서 고르지 않았다. 심은 값은 오래된 값(`updatedAt: 0`)이라 상세가 바로 그린 뒤 한 번 다시 받는다. 다시 받기가 실패하면 에러 화면 대신 빈 안내와 토스트가 보인다(사용자 선택). 피드를 불러온 뒤 댓글이 달린 글은 상세 응답의 최신 숫자로 알아, 다시 받는 동안 제목에 그 숫자를 보여 주고 빈 안내 대신 뼈대로 자리를 잡는다. 뼈대는 처음부터 높이를 차지해 💬 이동이 응답 전에 끝나고, 0.5초 안에 응답이 오면 보이지 않는다. 빈 안내 뒤 댓글이 나타나는 첫 구현을 녹화로 본 사용자가 깜빡이는 느낌이 강하다고 해 네 안을 비교해 골랐다. 상세 숫자까지 옛값이면 빈 안내 뒤 댓글이 나타나고, 문서가 길어질 때 폼 위치를 한 번 더 맞춘다. 빈 목록으로 먼저 그려지면 알림의 `#comment-<id>` 스크롤을 놓치므로, 댓글이 도착할 때 다시 찾도록 `CommentList`의 effect 의존성에 `totalCount`를 넣었다. 근거는 `docs/PERFORMANCE.md` "상세 첫 진입 빈 화면", `docs/COMMENT.md` "해시 이동". (`src/entities/comment/api/comment.queries.ts`, `src/widgets/post/post-card/hooks/usePostCard.ts`, `src/widgets/comment/comment-list/hooks/useCommentList.ts`, `src/widgets/comment/comment-list/ui/CommentList.tsx`, `src/widgets/comment/comment-list/ui/CommentItemSkeleton.tsx`, `src/widgets/comment/comment-list/ui/CommentList.test.tsx`, `src/pages/post/PostDetailPage.tsx`, `e2e/mocks/post.mock.ts`, `e2e/mocks/comment.mock.ts`, `e2e/comment-icon-scroll.spec.ts`, `e2e/comment-icon-scroll.mobile.spec.ts`, `e2e/post-detail-comment-prefetch.spec.ts`, `e2e/post-detail-comment-prefetch.mobile.spec.ts`, `docs/AUTH.md`, `docs/COMMENT.md`, `docs/FE-ARCHITECTURE.md`, `docs/POST.md`, `docs/PERFORMANCE.md`, `docs/TESTING.md`, [PR #536](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/536))

  </details>

- `bookmark` 북마크 페이지 버튼을 터치 기기에서 44px로 키움
  <details><summary>배경·구현</summary>

  북마크 페이지 버튼은 이웃끼리 크기를 맞춰 28·32·36px였다. 이 레포 기준(`responsive-ux` skill "터치 타깃")과 [WCAG 2.2 SC 2.5.5](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced)의 44px에 맞춰, 폰의 폴더 카드 ⋮·카드 새 폴더/이름 바꾸기 [취소][생성/저장]·폴더 화면 헤더 ←·연필·↕·제목 편집 ✕ ✓와, 태블릿·폰 가로 사이드바의 행·⋮·"+ 새 폴더 만들기"·폼 버튼, 폴더 화면 제목 연필·편집 버튼·정렬 선택을 44px로 키웠다(이슈 #518의 7곳에 태블릿에서 더 찾은 곳, 사용자 선택). 마우스 데스크톱은 `md:pointer-fine:`로 원래 크기 그대로다. 44px ←·✕·✓를 한 줄에 두면 393px에서 14자 이름이 잘려(입력 223→187px, 직접 측정), ↕처럼 ←도 제목을 바꾸는 동안 숨긴다(사용자 선택, 입력 231px). 폰 카드의 새 폴더·이름 바꾸기 폼은 아이콘·글자 수(#526) 줄 아래 44px 버튼이 붙어 폼을 열 때 아래 줄이 24px 밀린다(고치기 전 8px, 직접 측정). 아이콘만 빼면 20px, 글자 수를 버튼 줄에 넣을 폭은 없어 이 밀림을 받아들였고(사용자 선택), 길이 초과를 토스트로 알리는 안은 인라인 오류를 권하는 지침(NN/g·Material 3)에 따라 두지 않았다. 휴대폰에서 시트로 입력하는 구성은 #530에서 따로 본다. 입력칸, 피드와 같이 쓰는 게시글 카드·상단바 버튼은 범위 밖이다. e2e `touch-targets.mobile.spec.ts`가 태블릿·폰에서 44px 이상인지, `touch-targets.spec.ts`가 마우스에서 그대로인지 본다. 근거·측정 표는 `docs/BOOKMARK.md` §5 "터치 기기 버튼 44px". (`src/pages/bookmark/BookmarkPage.tsx`, `src/features/bookmark/rename/ui/BookmarkFolderTitle.tsx`, `src/widgets/bookmark/folder-tree/ui/FolderTree.tsx`, `src/widgets/bookmark/folder-tree/ui/MobileFolderList.tsx`, `e2e/touch-targets.mobile.spec.ts`, `e2e/touch-targets.spec.ts`, `e2e/bookmark-rename-buttons.mobile.spec.ts`, `docs/BOOKMARK.md`, `docs/TESTING.md`, [PR #527](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/527))

  </details>

- `post` 모바일에서 상세 코드 미리 받기를 피드 첫 썸네일이 그려진 뒤로 미룸
  <details><summary>배경·구현</summary>

  바로 아래 항목(#525)의 터치 기기 상세 청크 미리 받기는 피드 `load` 직후 브라우저가 한가할 때 받았다. 정정: #525는 로컬 빌드에서 켜고 끈 피드 모바일 LCP가 노이즈 범위라고 적었지만, 배포 뒤 운영에서 같은 방법으로 10라운드 재 보니 켠 쪽이 느렸다(중앙값 7,008 / 6,892ms, 같은 라운드 차이 중앙값 +128ms, 9/10 라운드에서 느림 — 직접 측정, Lighthouse mobileSlow4G 흉내). `load` 직후 출발하는 피드 목록 API와 청크 8개가 같은 회선을 나눠 써 목록 응답이 약 110ms 늦게 끝났고, 썸네일(LCP) 요청도 그만큼 늦게 출발했다. 로컬은 HTTP/1.1이라 청크가 8초대에 와 겹치지 않았다. 이제 이미지 LCP 기록(`largest-contentful-paint` 가운데 `url`이 있는 항목)이 온 뒤 한가할 때 받고, `load` 뒤 5초 안에 없으면(썸네일 없음·실패, 그 전에 조작, LCP 기록이 없는 브라우저) 그냥 받는다(2026-11-04 사용자 결정). 고친 뒤 로컬 빌드에서 청크 요청은 LCP 6~16ms 뒤에 출발했다. 대신 썸네일이 그려지기 전에 탭하면 미리 받기 효과가 없다. 같은 재측정에서 데스크톱 빈 화면은 19ms, 모바일은 610ms·스피너 0/5로 #525 구현 전 흉내 측정(19ms·600ms)과 비슷했다. 배포 뒤 운영 재측정([#528](https://github.com/BAECHAN/link-sphere_FE_NEW/issues/528))에서 켬/끔 LCP의 같은 라운드 차이 중앙값은 −22ms(켠 쪽이 느린 라운드 3/10), 모바일 빈 화면은 602ms·스피너 0/5였다. 상세는 `docs/PERFORMANCE.md` "상세 첫 진입 빈 화면"의 "배포 뒤 재측정"과 "썸네일 뒤로 미룬 뒤 운영 재측정". (`src/app/routes/index.tsx`, `e2e/post-detail-chunk-preload.spec.ts`, `docs/PERFORMANCE.md`, `docs/POST.md`, `docs/TESTING.md`, `docs/SEARCH.md`, `docs/COMMENT.md`, `docs/AUTH.md`, [PR #529](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/529))

  </details>

- `post` 피드에서 상세로 처음 들어갈 때 피드가 사라진 뒤 비는 화면을 줄임
  <details><summary>배경·구현</summary>

  카드를 눌러 상세로 처음 들어가면 피드가 사라진 뒤 상세가 보이기까지 빈 화면이 있었다(직접 측정, 운영·비로그인·캐시 없음, 조건마다 5회 중앙값). 데스크톱은 133ms였다. 카드 hover 때 게시글만 미리 받고 댓글은 누른 뒤에 요청했는데, react-dom 18.3.1이 새 fallback을 보여야 하는 재시도 렌더를 "마지막 fallback + 500ms"까지 미뤄(`FALLBACK_THROTTLE_MS`) 상세가 댓글 도착을 기다렸기 때문이다. 모바일(Lighthouse mobileSlow4G 감속)은 716ms였고, 매번 스피너가 깜빡였다. 상세 페이지 코드(청크)가 게시글·댓글보다 늦게 왔기 때문이다. 이제 데스크톱에서는 카드에서 누르면 상세로 가는 곳(제목 링크의 `::after`가 덮는 카드 전체)에 100ms 머물면 댓글도 미리 받고, 그 전에 떠나면 취소한다(19ms). 제목만이 아니라 카드 전체를 대상으로 한 것은 카드의 빈 곳도 같은 링크라서다(2026-11-04 사용자 결정). 터치 기기(`(pointer: coarse)`)에서는 피드 `load` 뒤 브라우저가 한가할 때 상세 청크를 미리 받는다(600ms, 스피너 0/5). 데이터 절약 모드(Save-Data)면 받지 않지만, iOS Safari·Firefox는 이 값을 알 수 없어 늘 받는다. 미리 받기가 실패해도 보던 피드가 새로고침되지 않도록 `ChunkReloadUtil.preloadQuietly`로 감싸고 그동안 `vite:preloadError` 리스너는 건너뛴다. 실제로 누를 때 다시 받고, 그때도 실패하면 에러 경계가 복구한다. 같은 빌드에서 켜고 끄며 잰 피드 모바일 LCP는 6,068 / 6,088ms로 노이즈 범위였다. 100ms는 업계 hover 지연(20~200ms) 가운데 React Router `intent`와 같은 값이다. 측정·원인 추적·업계 비교·기각한 안은 `docs/PERFORMANCE.md` "상세 첫 진입 빈 화면". (`src/widgets/post/post-card/hooks/usePostCard.ts`, `src/widgets/post/post-card/ui/PostCard.tsx`, `src/app/routes/index.tsx`, `src/shared/utils/chunk-reload.util.ts`, `src/shared/utils/chunk-reload.util.test.ts`, `src/main.tsx`, `e2e/post-detail-comment-prefetch.spec.ts`, `e2e/post-detail-chunk-preload.spec.ts`(신규), `docs/PERFORMANCE.md`, `docs/COMMENT.md`, `docs/POST.md`, `docs/CACHE-STRATEGY.md`, `docs/TESTING.md`, [PR #525](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/525))

  </details>

- `bookmark` 모바일 폴더 시트의 딤을 옅게 하고 딤과 시트가 함께 닫힘
  <details><summary>배경·구현</summary>

  "닫힐 때 깜빡이고 어두웠다 밝아지는 게 부담된다"는 피드백으로 녹화해 보니(직접 측정, Pixel 5 에뮬레이션 0.2배속), 모바일 폴더 시트(카드 북마크 버튼·글 등록 폼)의 딤이 80%라 흰 화면이 밝기 20%까지 내려갔다 돌아왔고, 딤(150ms)이 시트(200ms)보다 먼저 사라져 흐려진 시트만 잠깐 남았다. 시트에는 중앙 모달용 흐림·축소가 밀기와 함께 남아 있었다(`cn`이 `tw-animate-css` 클래스를 몰라 지우지 못함). 이제 딤은 32%(Material 3 바텀시트 딤 값)이고, 딤과 시트가 같은 300ms 곡선(vaul이 드로어와 딤에 쓰는 `cubic-bezier(0.32, 0.72, 0, 1)`)으로 함께 열리고 닫히며, 시트는 밀기만 한다. 값은 실제 앱 캡처 위에 네 안을 나란히 놓은 미리보기에서 사용자가 골랐다. 동작 줄이기에서는 고치기 전처럼 시트가 제자리에서 흐려지며 닫힌다 — 밀기만 남기면 이 설정에서 툭 사라지므로 `globals.css`가 투명도 시작·끝값도 0으로 둔다. 데스크톱 모달·로그인·확인창·이미지 뷰어는 그대로다 — 중앙 모달의 흐림·확대를 `DIALOG_CONTENT_MOTION`으로 떼어 `DialogContent`만 붙이고, 기존 클래스 집합은 단위 테스트가 고정한다. 새 e2e는 닫힘을 150ms에 멈춰 딤·시트의 끝 시각과 곡선, 시트 투명도·크기, 동작 줄이기의 페이드를 읽는다(각 수정을 빼면 실패하는 것을 확인). 북마크 페이지에서 카드와 함께 시트가 한 프레임에 사라지는 문제는 후속 작업이다. 근거와 기각한 값은 `docs/DECISIONS.md` 2026-11-03, 계획은 [`docs/plans/2026-11-03-bookmark-sheet-close-flicker.md`](docs/plans/2026-11-03-bookmark-sheet-close-flicker.md). (`src/shared/ui/atoms/dialog.tsx`, `src/shared/ui/atoms/dialog.test.tsx`, `src/shared/ui/elements/dialog/SheetDialogContent.tsx`, `src/shared/ui/elements/dialog/SheetDialogContent.test.tsx`(신규), `src/shared/ui/elements/dialog/SheetDialogContent.stories.tsx`, `src/app/globals.css`, `e2e/bookmark-sheet-motion.mobile.spec.ts`(신규), `.claude/skills/motion-ux/SKILL.md`, `docs/BOOKMARK.md`, `docs/DECISIONS.md`, [PR #509](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/509))

  </details>

- `bookmark` Android에서 폴더 선택 창을 여닫을 때 페이지 전체를 다시 그리지 않음
  <details><summary>배경·구현</summary>

  폴더 선택 창(카드 버튼·글 등록 폼 필드)은 열 때 같은 경로에 히스토리 엔트리를 push해, 그때마다 `location`이 바뀌며 페이지 전체가 다시 그려졌다(직접 측정, 로컬 운영 빌드·카드 12장에서 열 때 컴포넌트 1,116개). 히스토리를 빼면 뒤로가기가 창을 닫지 못하는데, 데스크톱 브라우저 뒤로가기는 HTML 표준상 "닫기 요청"이 아니어서([WHATWG](https://html.spec.whatwg.org/multipage/interaction.html#close-requests-and-close-watchers)) 데스크톱에서는 엔트리가 있어야 창만 닫힌다. 그래서 새 훅 `useBackClosableOverlay`가 마운트 때 기기를 보고, `CloseWatcher`가 있고 터치가 주 입력인 기기(사실상 Android)에서만 히스토리 없이 열고 뒤로가기를 `CloseWatcher`로 받는다. 데스크톱·iOS는 지금처럼 `useHistoryOverlay`라 어느 기기에서도 뒤로가기 동작은 같다(2026-11-03 사용자 선택). 열림 상태는 훅 파일의 작은 스토어에 둬 화면 회전·목록 밀림으로 카드가 다시 마운트돼도 창이 유지되고, 다른 이유로 페이지가 바뀌면 `RouterEvents.onNavigate`로 닫는다. 같은 화면에서 터치만 켜 잰 값은 열 때 렌더 1,116 → 24, CPU 4x 열기 158 → 53ms, 닫기 53 → 14ms다. Playwright는 Android 뒤로가기를 보낼 수 없어 같은 닫기 요청을 취소되지 않은 Esc로 만들어 터치 에뮬레이션에서 확인했고, 병합·배포 뒤 사용자가 Android 실기기에서 뒤로가기·회전·로그인 뒤 재개·글 등록 폼을 확인했다(문제 없음). 근거와 비교한 안은 `docs/DECISIONS.md` 2026-11-03, 계획은 [`docs/plans/2026-11-03-bookmark-dialog-close-watcher.md`](docs/plans/2026-11-03-bookmark-dialog-close-watcher.md). (`src/shared/hooks/useBackClosableOverlay.ts`(신규), `src/shared/hooks/useBackClosableOverlay.test.tsx`(신규), `src/types/close-watcher.d.ts`(신규), `src/features/bookmark/toggle/hooks/useBookmarkPostButton.ts`, `src/features/post/create/hooks/usePostCreateBookmarkFolderField.ts`, `e2e/bookmark-folder-dialog.mobile.spec.ts`(신규), `docs/BOOKMARK.md`, `docs/DECISIONS.md`, [PR #504](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/504))

  </details>

- `bookmark` 폴더 선택 창에서 새 폴더 이름을 치는 동안 폴더 목록을 다시 그리지 않음
  <details><summary>배경·구현</summary>

  새 폴더 이름 입력값이 모달 맨 위 훅(`useBookmarkFolderSelect`)에 있어서, 한 글자 칠 때마다 모달 본문과 폴더 행 전부가 다시 그려졌다(직접 측정, 2026-11-03 dev 빌드에서 React 렌더 호출을 세어 봄 — 측정한 계정에서는 한 글자마다 폴더 행 25개). 입력값과 생성 요청을 새 훅 `useNewFolderInput`으로 옮기고, 그 훅을 쓰는 `NewFolderInput` 컴포넌트를 같은 Dialog 파일 안에 두어 다시 그려지는 범위를 입력 한 줄로 줄였다. react.dev가 권하는 대로 입력 같은 일시적 상태를 필요 이상으로 끌어올리지 않은 것이다([memo](https://react.dev/reference/react/memo)). 형태는 사이드바 `FolderTree`의 `InlineCreateFolderInput`·`useCreateFolderForm`을 따랐다. 화면과 동작(Enter로 만들기, 조합 중 Enter 무시, ESC로 입력 접기, 만든 폴더 바로 고르기, 실패 토스트)은 그대로다. 입력값은 입력을 접을 때 컴포넌트와 함께 사라지므로, 닫을 때·취소할 때 이름을 비우던 코드는 지웠다. 회귀 테스트는 입력하는 동안 모달 훅이 렌더마다 부르는 `orderPinnedFirst`가 한 번도 불리지 않는지 본다(고치기 전에는 4글자에 4번). (`src/features/bookmark/select/hooks/useNewFolderInput.ts`(신규), `src/features/bookmark/select/hooks/useBookmarkFolderSelect.ts`, `src/features/bookmark/select/ui/BookmarkFolderSelectDialog.tsx`, `src/features/post/create/ui/PostCreateBookmarkFolderField.test.tsx`, `docs/BOOKMARK.md`, [PR #499](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/499))

  </details>

- `shared` 화면에 실패 흔적이 남지 않는 에러 토스트를 닫을 때까지 남김
  <details><summary>배경·구현</summary>

  에러 토스트는 sonner 기본값대로 4초 뒤 사라지는데, 사라진 뒤 화면에 실패 흔적(칸 아래 안내, 남은 입력 등)이 없는 곳에서는 토스트를 놓치면 실패한 줄 몰랐다. 곳마다 흔적이 남는지 조사해(조사 표와 곳마다 판정은 [#488](https://github.com/BAECHAN/link-sphere_FE_NEW/issues/488)) 흔적이 없는 7곳을 닫을 때까지 남기고(`duration: Infinity`), 같은 실패가 반복돼도 쌓이지 않게 곳마다 고정 id를 단다. 댓글·답글 등록과 댓글 수정은 저장 중 폼을 닫거나 다른 화면으로 떠난 뒤 실패하면 #487의 떠난 뒤 실패 토스트 모양(제목 "댓글을 등록하지 못했어요"·"답글을 등록하지 못했어요"·"댓글을 수정하지 못했어요" + 이유, 버튼 없음)으로 알린다 — 제출 때 입력을 비워 다른 흔적이 없다. "떠났는가" 판정도 `isMountedRef`에서 `useHasLeftPage`로 바꿔, 다른 화면을 불러오는 동안(옛 화면이 아직 마운트된 구간) 실패해도 곧 사라질 폼 대신 토스트로 알린다. 화면이 실패를 보여 주지 않는 서버 요청 5곳(비밀번호 재설정 메일 요청 — 첫 제출 포함, 인증 메일 다시 보내기, 북마크 [되돌리기], 폴더 고정·해제, 게시글 공개 설정)은 문구 그대로 닫을 때까지 남긴다. 공개 설정은 전역 핸들러를 거치던 것이라 `manualErrorHandling`으로 빼고 `onError`에서 `resolveErrorToast` 판정을 그대로 써, 429·보안 차단 문구와 로그인 만료 무음을 유지한다. 클립보드·첨부 검증·조회 실패와 화면에 흔적이 남는 곳은 그대로 4초다(모두 2026-11-02 사용자 선택). 조사 중 찾은 토스트 밖 문제 6건은 [#491](https://github.com/BAECHAN/link-sphere_FE_NEW/issues/491)로 남긴다. 기준은 `docs/FE-ARCHITECTURE.md` §14 "에러 토스트 유지 시간", 계획은 [`docs/plans/2026-11-02-error-toast-persistence.md`](docs/plans/2026-11-02-error-toast-persistence.md). (`src/shared/config/texts.ts`, `src/shared/lib/toast/LeftPageFailureToast.tsx`, `src/entities/comment/utils/comment.util.ts`, `src/features/comment/create/hooks/useCreateComment.ts`, `src/features/comment/update/hooks/useUpdateComment.ts`, `src/entities/auth/api/auth.queries.ts`, `src/features/bookmark/toggle/hooks/usePostCardBookmarkFolderDialog.ts`, `src/entities/bookmark/folder/api/bookmark-folder.queries.ts`, `src/entities/post/api/post.queries.ts`, 테스트 6곳, `docs/FE-ARCHITECTURE.md`, `docs/UNSAVED-CHANGES-GUARD.md`, `docs/COMMENT.md`, `docs/BOOKMARK.md`, `docs/AUTH.md`, [PR #492](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/492))

  </details>

- `shared` 토스트 문구를 문장 끝에서만 줄바꿈하고 앱 글꼴(Pretendard)로 표시
  <details><summary>배경·구현</summary>

  토스트 폭이 sonner 기본 356px라 한 줄에 30자 남짓만 들어가, 두 문장 문구가 "로그인이 만료됐어요. 다시 로그인하면 이어서 이용할 / 수 있어요."처럼 뒷문장 중간에서 줄이 넘어갔다(어절이 쪼개진 건 아니다 — `word-break: keep-all`은 상속돼 있었다). 래퍼 `toast.ts`가 문자열 메시지의 문장 끝(한글 바로 뒤 `.` `?` `!`) 다음 공백을 줄바꿈으로 바꾸고, `sonner.tsx`의 제목에 `whitespace-pre-line`을 걸어 문장마다 한 줄로 보이게 했다. 한글 뒤로 좁혀 닉네임 안내의 `_ . -`·소수점·URL·영어 문장은 건드리지 않는다. 한 줄보다 긴 문장은 그 문장 안에서 다시 줄이 바뀐다. 줄 길이 균형(`text-wrap: balance`)과 데스크톱 폭 넓히기는 각각 문장 중간 줄바꿈이 남고 모바일에 효과가 없어 고르지 않았다(2026-11-02 미리보기 비교 뒤 사용자 선택). 같은 조사에서 토스트가 시스템 글꼴로 나오는 것도 찾아 함께 고쳤다 — sonner CSS가 layer 밖에서 `[data-sonner-toaster]`에 글꼴을 직접 지정해 body의 Pretendard 상속을 끊고 있어, Toaster에 `style={{ fontFamily: 'inherit' }}`를 줬다. 계획은 [`docs/plans/2026-11-02-toast-sentence-line-break.md`](docs/plans/2026-11-02-toast-sentence-line-break.md). (`src/shared/lib/toast/toast.ts`, `src/shared/lib/toast/toast.test.ts`(신규), `src/shared/ui/atoms/sonner.tsx`, `src/shared/ui/atoms/sonner.stories.tsx`, `docs/FE-ARCHITECTURE.md`, [PR #489](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/489))

  </details>

- `auth` 가입 중복 문구에 탈퇴 취소 방법, 탈퇴 안내에 재가입 정책 추가
  <details><summary>배경·구현</summary>

  탈퇴를 신청하면 유예 14일(정리 배치 대기로 최대 18일) 동안 같은 이메일로 가입할 수 없는데, 가입 화면에는 "이미 가입된 이메일이에요."만 떠서 로그인하면 탈퇴가 취소된다는 걸 알 수 없었다. 그 문구 뒤에 "탈퇴를 신청했다면 로그인해서 취소할 수 있어요."를 붙였다 — 그 이메일이 탈퇴 중인지는 드러내지 않는다. 계정 설정의 회원 탈퇴 안내에는 "탈퇴가 끝난 뒤 같은 이메일로 다시 가입하면 새 계정이 되고, 이전 글·댓글과는 연결되지 않아요."를 더했다. 재가입 정책(유예 동안만 막고 퍼지 뒤엔 바로 허용)과 업계 조사는 BE `docs/ACCOUNT-DELETION.md` §5-3([BE PR #156](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/156)), 계획은 [`docs/plans/2026-11-02-resignup-email-policy.md`](docs/plans/2026-11-02-resignup-email-policy.md). 힌트를 에러 줄에 이어 붙일지(A) 회색 보조 줄로 따로 둘지(B)는 미리보기로 비교해 A를 골랐다(2026-11-02 사용자 선택) — 공용 `FormField`를 바꾸지 않고, 에러가 모바일·데스크톱 모두 두 줄이 된다(실측). (`src/shared/config/texts.ts`, `docs/AUTH.md`, `docs/MYPAGE.md`, [PR #486](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/486))

  </details>

- `user` 프로필 메뉴에서 "계정 설정"을 "내 댓글" 위로
  <details><summary>배경·구현</summary>

  내비게이션 바 프로필(아바타)을 누르면 열리는 메뉴의 순서를 "내 댓글 → 계정 설정"에서 "계정 설정 → 내 댓글"로 바꿨다(2026-11-02 사용자 요청). 로그아웃은 그대로 구분선 아래 맨 끝이다. (`src/widgets/layout/navbar/ui/Navbar.tsx`, [PR #484](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/484))

  </details>

- `shared` 가입·글 등록·수정 중 떠난 뒤 실패하면 닫을 때까지 남는 토스트와 돌아갈 버튼
  <details><summary>배경·구현</summary>

  요청 중 "나가기"로 떠난 뒤 요청이 실패하면 옮겨 간 화면에 이유만 적힌 에러 토스트가 4초 뒤 사라졌다(sonner 기본값). 떠난 경우엔 이 토스트가 실패를 알 수 있는 유일한 곳인데, 무엇이 실패했는지도 말하지 않았고 입력은 떠날 때 사라져 처음부터 다시 쳐야 했다. 이제 이 토스트는 닫을 때까지 남고, 제목(가입하지 못했어요·포스트를 등록하지 못했어요·포스트를 수정하지 못했어요)과 설명(이유·할 일, 원인을 가려내지 못한 실패는 "잠시 후 다시 시도해주세요.")을 나눠 보여 준다. [다시 가입하기]·[다시 등록하기]·[다시 수정하기]를 누르면 그 폼으로 돌아가 입력을 되살리고(작성 중으로), 게시글은 머물렀을 때와 같은 칸 아래·버튼 위 안내도 다시 띄우며 그 안내가 보이는 데까지 내린다. 가입은 닉네임·이메일만 되살리고 비밀번호는 비운다(`location.state`가 방문 기록에 남기 때문). 이메일 중복이면 설명은 가입 화면 칸 아래 문구(탈퇴 취소 방법 포함)와 같고 [로그인]이 그 이메일을 채운 로그인 화면으로 보내며, 글이 삭제됐거나 남의 글이면 버튼을 달지 않는다. 그 폼에 새로 입력 중이면 덮지 않는다. 머문 채 실패하면 지금과 같다. 가입 실패 판정을 mutation `onError`에서 `SignUpUtil.resolveSubmitError`로 옮겨 훅이 머문 경우와 떠난 경우를 나눈다. 녹화로 찾아 함께 고친 것: 이미 로그인 화면에 있을 때 [로그인]이 이메일을 채우지 않던 문제(`useLogin`). 유지 시간 근거는 [WCAG 2.2.1 이해 문서](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html)·[Primer](https://primer.style/accessibility/toasts/), 버튼 근거는 [NN/g](https://www.nngroup.com/articles/error-message-guidelines/)·[Atlassian Flag](https://atlassian.design/components/flag/usage)이고, 모양(버튼 설명 아래 오른쪽, 제목 빨강·소제목 굵기, 설명 본문색)과 비밀번호·안내까지 내림은 2026-11-02 사용자 선택이다. 동작은 `docs/UNSAVED-CHANGES-GUARD.md` §5 "떠난 뒤 실패 토스트", 계획은 [`docs/plans/2026-11-02-left-page-failure-toast.md`](docs/plans/2026-11-02-left-page-failure-toast.md). (`src/shared/lib/toast/LeftPageFailureToast.tsx`(신규), `src/shared/ui/atoms/sonner.stories.tsx`, `src/shared/config/texts.ts`, `src/entities/auth/utils/auth.util.ts`, `src/entities/auth/api/auth.queries.ts`, `src/entities/post/utils/post.util.ts`, `src/features/auth/signup/hooks/useSignUp.ts`, `src/features/auth/login/hooks/useLogin.ts`, `src/features/post/create/hooks/useCreatePost.ts`, `src/features/post/create/ui/CreatePostForm.tsx`, `src/features/post/update/hooks/useUpdatePost.ts`, `src/features/post/update/ui/UpdatePostForm.tsx`, 가드 테스트 3곳, `e2e/signup-unsaved-changes.spec.ts`, `e2e/post-create.spec.ts`, `docs/UNSAVED-CHANGES-GUARD.md`, `docs/AUTH.md`, [PR #487](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/487))

  </details>

- `shared` 가입·글 등록·수정 요청 중 이탈 확인창을 "이미 요청했어요" 문구로
  <details><summary>배경·구현</summary>

  응답을 기다리는 동안 떠나려 하면 확인창이 "작성 중인 내용이 있어요 / 이 페이지를 벗어나면 입력한 내용이 사라져요"(회원가입은 "회원가입을 그만둘까요?")라고 했다. 요청은 이미 서버로 가서 떠나도 취소되지 않는데, 사실과 다른 결과를 알린 것이다. 이제 요청 중에는 "이미 가입을·등록을·수정을 요청했어요 / 지금 나가도 가입은(등록은·수정은) 취소되지 않아요. 결과는 이동한 화면에서 알려드려요."로 띄우고, 버튼은 "결과 기다리기"·"나가기"다. 이 확인창이 떠 있는 동안 응답이 오면 성공이든 실패든 확인창을 닫는다 — 실패하면 그 화면에 머물러 입력과 실패 안내를 보고, 다시 떠나려 하면 평소 확인창이 뜬다(전에는 실패해도 확인창이 남았다). 폼이 새 훅 `usePendingSubmit`으로 요청 중임과 문구를 함께 등록하고, 가드는 등록된 문구를 쓴다. 문구·범위·실패 시 동작은 2026-11-02 사용자 선택이고, 근거는 [NN/g 확인 대화상자 글](https://www.nngroup.com/articles/confirmation-dialog/)의 _"행동의 결과를 구체적으로 알려라"_ (번역)다. 동작은 `docs/UNSAVED-CHANGES-GUARD.md` §5 "저장 요청 중 이탈", 계획은 [`docs/plans/2026-11-02-signup-submit-leave-guard.md`](docs/plans/2026-11-02-signup-submit-leave-guard.md). (`src/shared/store/unsavedChanges.store.ts`, `src/shared/hooks/usePendingSubmit.ts`(신규), `src/shared/hooks/useUnsavedChangesGuard.ts`, `src/shared/config/texts.ts`, `src/features/auth/signup/hooks/useSignUp.ts`, `src/features/post/create/hooks/useCreatePost.ts`, `src/features/post/update/hooks/useUpdatePost.ts`, 가드 테스트 4곳, `e2e/signup-unsaved-changes.spec.ts`, `e2e/post-create.spec.ts`, `docs/UNSAVED-CHANGES-GUARD.md`)

  </details>

- `comment` 원글로 이동한 댓글 강조를 검은 테두리에서 연한 배경 페이드로
  <details><summary>배경·구현</summary>

  "내 댓글" 카드에서 원글로 넘어오면 그 댓글에 `ring-2 ring-primary ring-offset-2`를 붙였다가 1.6초 뒤 트랜지션 없이 뗐다. 라이트 모드에서 `--primary`가 거의 검정이라 진한 테두리가 갑자기 나타났다 사라지는 게 거슬렸다. 이제 `bg-accent` 배경을 깔고 `ring-8 ring-accent`로 8px 넓혀 칠해(레이아웃은 그대로), 200ms에 나타났다가 1.6초 뒤 600ms 동안 흐려진다. 연한 링 + 페이드 안과 나란히 비교해 골랐다(2026-10-31 사용자 선택) — 링은 연해져도 포커스·드래그 표시처럼 "선택됨"으로 읽힌다. 근거는 `docs/COMMENT.md` "해시 이동"의 "강조 방식". (`src/widgets/comment/comment-list/ui/CommentList.tsx`, `e2e/comment-icon-scroll.spec.ts`, `docs/COMMENT.md`, [PR #463](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/463))

  </details>

- `shared` 데스크톱 헤더 검색: 최근 검색어 목록이 닫혀 있어도 ↓로 열기
  <details><summary>배경·구현</summary>

  검색창에 포커스가 있는 채로 ESC를 누르거나 검색하면 최근 검색어 목록이 닫히고, 다시 클릭해도 `onFocus`가 불리지 않아 "다 지우기"나 다른 곳을 눌렀다 돌아오는 것 말고는 다시 열 방법이 없었다. 이제 닫힌 상태에서 ↓를 누르면 목록을 열면서 첫 검색어를 활성화한다(바로 Enter로 검색). 열림 조건은 포커스와 같다 — 입력값과 상관없이 최근 검색어가 1개 이상일 때. WAI-ARIA APG Combobox의 ↓ 정의, React Aria `useComboBox`의 `open('first')`와 같은 동작이다. 닫힌 상태의 ↑는 끝이 "모두 지우기"라 넣지 않았다. 근거는 `docs/SEARCH.md` §5. (`src/widgets/layout/navbar/ui/NavbarSearch.tsx`, `src/widgets/layout/navbar/ui/NavbarSearch.test.tsx`, `docs/SEARCH.md`, [PR #469](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/469))

  </details>

- `auth` 비밀번호 변경 성공 안내에 다른 기기 재로그인 안내 추가
  <details><summary>배경·구현</summary>

  비밀번호를 바꾸면 BE가 이 기기를 포함한 모든 세션을 폐기하고 이 기기에만 새 세션을 발급한다(BE `AuthService.changePassword`). 그래서 다른 기기는 다음 요청에서 다시 로그인해야 하는데, 성공 토스트는 "비밀번호를 변경했어요."뿐이라 이 사실이 화면 어디에도 나오지 않았다. 토스트 문구를 "비밀번호를 변경했어요. 다른 기기에서는 다시 로그인해야 해요."로 바꿨다. 이 기기까지 로그아웃시키는 안도 검토했지만, 이 기기 사용자는 방금 현재 비밀번호로 본인임을 확인했고 보안상 얻을 것(다른 기기 차단)은 이미 BE가 하고 있어 로그인을 유지하기로 했다(2026-11-02 사용자 선택). 계획은 [`docs/plans/2026-11-02-password-change-other-devices-notice.md`](docs/plans/2026-11-02-password-change-other-devices-notice.md). (`src/shared/config/texts.ts`, [PR #478](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/478))

  </details>

### Fixed

- `infra` dev 서버가 `.env`·`.git` 파일을 요청받는 대로 내주던 문제
  <details><summary>배경·구현</summary>

  `vite.config.ts`의 `server.fs.deny: ['..']`(2026-01-18 첫 커밋부터)가 Vite 기본 차단 목록(`.env`, `.env.*`, `*.{crt,pem}`, `**/.git/**`)을 지우고 있었다. Vite 6.4.1은 배열 설정을 기본값과 합치지 않고 통째로 바꾼다(`dist/node/chunks/dep-D4NMHUTW.js:7227-7243`). 그래서 dev 서버가 `/.env`를 200으로 내줬다. 2026-11-12 직접 측정(본문은 보지 않고 응답 코드만) — 수정 전 `/.env`·`/.env.test`·`/.env.example` 200, 수정 후 셋 다 403. `/`·`/src/main.tsx`는 전후 모두 200, 프로젝트 밖 파일은 전후 모두 403이다. `host` 설정이 없어 이 컴퓨터에서만 열리지만 `--host`로 띄우면 같은 네트워크에서 읽혔다. `fs` 블록을 지워 기본값으로 돌렸다 — `'..'` 패턴은 막는 대상이 사실상 없었고(`**/..`로 바뀐다, 같은 파일 `:49089-49095`) 프로젝트 밖 파일은 기본값인 `fs.strict`가 막는다. 누가 `fs.deny`를 다시 적으면 e2e 스펙이 잡는다(`/.env.test`·`/.env.example` 403). 운영은 S3 정적 배포라 해당 없다. 계획은 [`docs/plans/2026-11-12-vite-env-deny-dayjs-locale.md`](docs/plans/2026-11-12-vite-env-deny-dayjs-locale.md). (`vite.config.ts`, `e2e/dev-server-file-access.spec.ts`(신규), `docs/TESTING.md`, [PR #600](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/600))

  </details>

- `infra` 운영 번들에서 dayjs 한국어 로케일이 빠져 요일이 영어로 나올 수 있던 문제
  <details><summary>배경·구현</summary>

  `date.util.ts`는 `import 'dayjs/locale/ko'`로 로케일을 등록하고 `dayjs.locale('ko')`로 고르는데, 운영 번들에는 로케일이 없었다(2026-01-25 `50eea61e`부터, 2026-11-12 발견). `vite.config.ts`의 `treeshake.moduleSideEffects`가 CSS·firebase 밖의 모듈을 모두 부작용 없음으로 선언하는데, 이 import는 값을 쓰지 않고 실행만 시키는 import라 번들에서 통째로 빠졌다. dayjs는 `package.json`에 `sideEffects` 선언이 없어 Vite가 판단을 설정 함수에 넘기고(Vite 6.4.1 `dist/node/chunks/dep-D4NMHUTW.js:6356`, Rollup 4.55.1 `dist/es/shared/node-entry.js:21683`), CommonJS 변환이 결과를 안 쓰면 지워도 되는 호출로 표시한다(같은 Vite 파일 `:2709`). 로케일이 없으면 `dayjs.locale('ko')`는 조용히 `en`으로 남는다(dayjs 1.11.19 `esm/index.js:19-43`). 지금 화면에 쓰는 날짜 함수 3개(`formatRelativeShort`·`formatKoreanDateTime`·`formatISO`)는 한국어를 직접 조립해 보이는 변화는 없다. 요일(`dddd`)을 쓰는 `formatKoreanWithDay`·`formatKoreanDateTimeWithDay`·`formatBoard`는 호출하는 곳이 없는데, 쓰기 시작하면 운영에서만 영어 요일이 나왔을 것이다(단위 테스트와 dev 서버는 트리셰이킹을 하지 않아 한국어로 나온다). 처음에는 허용 목록에 dayjs 로케일을 더했고, 2026-11-13에는 이 설정이 우리 `src`만 부작용 없음으로 보게 좁혀 예외 없이 남게 했다(패키지는 `package.json`의 `sideEffects` 선언을 따른다, 운영 번들 내용은 같음). 2026-11-12 직접 측정 — 빌드본의 `util-vendor` 청크를 브라우저에서 불러 `locale('ko')` 뒤 `format('dddd')`를 보면 수정 전 `en`·`Thursday`, 수정 후 `ko`·`목요일`이다. 첫 로딩 JS(진입 + modulepreload 6개, `gzip -9`)는 216,919 → 217,395바이트(+476)이고 `index.html`에 `zod-vendor`는 여전히 없다. `treeshake` 설정을 통째로 빼는 안은 첫 로딩이 231,917바이트로 늘고 CI의 zod 검사에 걸려 고르지 않았다. 다시 빠지면 CI가 빌드 결과로 잡는다(`ci.yml` "운영 번들에 dayjs 한국어 로케일 있음 확인"). 계획은 [`docs/plans/2026-11-12-vite-env-deny-dayjs-locale.md`](docs/plans/2026-11-12-vite-env-deny-dayjs-locale.md). (`vite.config.ts`, `.github/workflows/ci.yml`, `docs/PERFORMANCE.md`, `docs/OPENAPI-CODEGEN.md`, [PR #600](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/600), [PR #619](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/619))

  </details>

- `auth` 로그인·로그아웃이 바뀐 뒤에도 열던 글이 오류·안내 화면으로 남던 문제
  <details><summary>배경·구현</summary>

  글 상세를 여는 중(첫 요청이 서버에 가 있는 사이)에 다른 탭에서 다시 로그인하면, 이 탭에는 "포스트를 불러오는 중 오류가 발생했어요."만 남고 새로고침하거나 다른 화면에 다녀와야 풀렸다(2026-11-11 모킹 브라우저로 재현, 운영 BE로는 재현하지 않음). 원인은 둘이다. 다른 탭의 로그인을 받아들일 때의 `invalidateQueries()`는 데이터 없이 진행 중인 조회를 다시 부르지 않아(query-core 5.90.16 `build/modern/query.js:166-177`) 옛 토큰으로 보낸 요청의 늦은 만료 응답이 그대로 오류가 됐고, 만료 응답이 받아들이기보다 먼저 오면 에러 캐시는 리셋돼도 화면의 에러 경계가 풀리지 않았다(react-error-boundary 5.0.0은 `resetKeys`가 바뀔 때만 푼다). 이제 받아들일 때 진행 중인 조회를 취소해 새 토큰으로 다시 요청하게 하고, `AsyncBoundary`가 화면을 떠나지 않고 인증이 바뀐 횟수(`auth.store`의 `authSyncedCount`)를 `resetKeys`에 더해 떠 있던 오류 화면을 푼다. 원인이 같은 세 경우도 함께 고쳤다. 공개 화면에서 다른 탭의 로그아웃을 반영하기 직전에 만료 응답이 온 경우에는 반영하면 오류 화면이 풀리고 비로그인으로 다시 불러온다(그 사이는 헤드리스 Chromium에서 30회 재어 최대 3.2ms였다 — 직접 측정, 방법은 `docs/AUTH.md` §8-H). 비로그인으로 글을 여는 중에 이 탭에서 로그인한 경우에는 전에는 비로그인으로 받은 응답이 남아 좋아요 표시 등이 로그인 전 상태였는데, 이제 로그인한 상태로 다시 불러온다. 로그인하기 전에 이미 실패해 떠 있던 화면도 같은 신호로 푼다 — 비로그인으로 내 비공개 글 주소를 열어 "삭제됐거나 볼 수 없는 포스트예요"가 뜬 채 그 자리에서 로그인하면 전에는 안내가 그대로 남았는데(이번 변경 전부터 있던 동작, 같은 날 모킹 브라우저로 재현), 이제 풀리고 글이 보인다. 감수한 것: 만료 응답이 먼저 오는 순서에서는 오류 문구가 반영이 끝날 때까지 잠깐 보였다가 풀린다(같은 날 사용자 결정). 동작은 `docs/AUTH.md` §8-H "인증이 바뀌는 사이 첫 로딩 중이던 조회", 계획은 [`docs/plans/2026-11-11-session-adopt-first-load-recovery.md`](docs/plans/2026-11-11-session-adopt-first-load-recovery.md). (`src/entities/auth/api/auth.keys.ts`, `src/entities/auth/api/auth.queries.ts`, `src/entities/auth/hooks/useAuthEpochSync.ts`, `src/shared/store/auth.store.ts`, `src/shared/ui/elements/AsyncBoundary.tsx`, `src/shared/utils/auth.util.ts`, `src/shared/ui/elements/AsyncBoundary.test.tsx`(신규), `src/entities/auth/hooks/useAuthEpochSync.test.tsx`, `src/entities/auth/api/auth.queries.test.ts`, `src/shared/utils/auth.util.test.ts`, `e2e/auth-tab-sync.spec.ts`, `e2e/post-detail-not-found.spec.ts`, `docs/AUTH.md`, `docs/FE-ARCHITECTURE.md`, `docs/POST.md`, `docs/TESTING.md`, [PR #598](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/598))

  </details>

- `post` 개발 서버에서 상세를 열면 조회 기록 요청이 운영으로 나가던 문제
  <details><summary>배경·구현</summary>

  #539는 개발 서버에서 조회 기록을 보내지 않으려고 `import.meta.env.MODE === 'development'`로 막았는데, 이 레포의 `pnpm dev`는 `vite --mode localhost`라 `MODE`가 `localhost`여서 가드가 걸리지 않았다. 고치기 전 코드로 개발 서버를 띄워 상세를 한 번 열고 기록 요청을 브라우저에서 가로막아 세니 2건이었고(StrictMode가 effect를 두 번 실행한다), 가드를 `localhost`로 고친 뒤에는 0건이었다(직접 측정, 2026-11-11, Playwright로 `POST /api/post/*/view`를 막아 운영에 닿지 않게 함). 개발 서버는 `/api`를 운영으로 넘기므로, 2026-11-05부터 개발 중 연 글이 운영 조회수와 "최근 열람순"에 기록됐을 것으로 본다(운영 기록으로 가려낼 수 없어 추정이고, 그 값은 고치지 않는다). 단위 테스트가 `MODE`를 `development`로 바꿔서만 검사해 통과하고 있었으므로, 테스트도 `package.json`의 `dev` 스크립트가 넘기는 값(`localhost`)을 쓰게 고쳤다. e2e(`--mode test`)와 운영 빌드는 전처럼 기록한다. (`src/pages/post/hooks/usePostDetail.ts`, `src/pages/post/hooks/usePostDetail.test.tsx`, `docs/POST.md`, `docs/TESTING.md`, [PR #596](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/596))

  </details>

- `bookmark` Android에서 북마크 시트를 연 채 뒤로가기를 누르면 페이지가 뒤로 가던 문제
  <details><summary>배경·구현</summary>

  Android 폰 Chrome에서 피드·상세의 북마크 저장 시트와 글 등록 폼의 폴더 선택 시트를 연 채 뒤로 버튼을 누르면 시트가 닫히지 않고 이전 페이지로 갔다(2026-11-10 사용자 보고). 두 시트는 2026-11-03부터 Android에서만 히스토리 대신 `CloseWatcher`로 뒤로가기를 받았는데(위 Changed의 "Android에서 폴더 선택 창을 여닫을 때 페이지 전체를 다시 그리지 않음"), 그 경로가 폰에서 동작하지 않았다. 원인은 찾지 못했다. e2e는 실제 뒤로 버튼을 누를 수 없어 Esc로 흉내 내 검사했기 때문에 이 고장을 잡지 못했다. 이제 폴더 선택 창은 모든 기기에서 같은 주소의 히스토리 칸 하나로 열리고, 뒤로가기가 그 칸을 빼 창만 닫힌다. 같은 폰에서 히스토리 칸으로 여는 왼쪽 메뉴가 뒤로 버튼에 닫힌다는 것이 근거이고, 실제 폰에서는 아직 확인하지 않았다. 다시 어긋나지 않게 세 가지를 뒀다. 뒤로가기로 닫히는 오버레이의 키를 등록부 타입으로 두고, 키마다 실제 뒤로가기(`page.goBack()`)로 보는 e2e 행렬(열면 칸 하나, 뒤로가기에 오버레이만 닫힘, 화면에서 닫아도 칸이 빠짐, 앞으로 가기 뒤에도 닫힘)을 데스크톱과 Pixel 5에서 돌리며, 행렬에 사례가 없는 키는 `pnpm type-check`가 막는다. 운영 코드의 `CloseWatcher`·`history.pushState`·`popstate` 리스너는 린트가 막는다. 화면 요소마다 뒤로가기에 무엇이 일어나야 하는지는 새 문서 `docs/BACK-NAVIGATION.md`의 표가 정본이다. 메뉴·로그인 창·이미지 확대 창·폰 검색창은 다음 PR에서 같은 훅으로 옮긴다. 비교한 안은 `docs/DECISIONS.md` 2026-11-10, 계획은 [`docs/plans/2026-11-10-back-navigation-standard.md`](docs/plans/2026-11-10-back-navigation-standard.md). (`src/shared/hooks/useBackClosableOverlay.ts`, `src/shared/config/back-closable-overlay.ts`(신규), `src/types/close-watcher.d.ts`(삭제), `src/features/bookmark/toggle/hooks/useGlobalPostBookmarkFolderDialog.ts`, `src/features/post/create/hooks/usePostCreateBookmarkFolderField.ts`, `src/shared/lib/router/router-events.ts`, `src/shared/lib/router/router-events.test.ts`(신규), `src/shared/hooks/useBackClosableOverlay.test.tsx`, `src/test/utils.tsx`, `src/features/bookmark/toggle/ui/GlobalPostBookmarkFolderDialog.test.tsx`, `src/features/post/create/ui/PostCreateBookmarkFolderField.test.tsx`, `e2e/back-closable-overlay.cases.ts`(신규), `e2e/back-closable-overlay.spec.ts`(신규), `e2e/back-closable-overlay.mobile.spec.ts`(신규), `e2e/bookmark-folder-dialog.spec.ts`, `e2e/bookmark-folder-dialog.mobile.spec.ts`, `e2e/bookmark-folder-host.mobile.spec.ts`, `e2e/mocks/close-request.ts`(삭제), `eslint.config.js`, `docs/BACK-NAVIGATION.md`(신규), `docs/BOOKMARK.md`, `docs/DECISIONS.md`, `docs/TESTING.md`, `docs/ONBOARDING.md`, `README.md`, [PR #592](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/592))

  </details>

- `shared` 모바일 메뉴에서 이동한 뒤 뒤로 오면 메뉴가 다시 열리던 문제
  <details><summary>배경·구현</summary>

  모바일 메뉴 열림은 히스토리 엔트리(`location.state.sidebarOpen`)인데, 2026-08-07에 메뉴 링크의 닫기 호출을 뺀 뒤로 링크를 누르면 그 엔트리가 기록에 남아 `[홈, 홈+메뉴, 북마크]`가 됐다. 그래서 뒤로 오면 메뉴가 다시 열렸다. 이제 메뉴의 링크·로고는 메뉴 엔트리를 새 화면으로 교체(`replace`)해 기록이 `[홈, 북마크]`가 된다. 메뉴를 연 채 뒤로가기를 누르면 메뉴만 닫히는 동작은 그대로다. 비로그인이면 로그인 창이 메뉴 엔트리를 대체해(`useHistoryOverlay.openReplacingCurrent`, `useProtectedNavigate`의 `replace` 옵션), 창을 취소하거나 로그인한 뒤 돌아와도 메뉴가 열리지 않는다. 메뉴에서 지금 화면을 가리키는 항목은 이제 메뉴만 닫아 빈 뒤로가기가 남지 않는다. 대신 메뉴의 "홈"을 눌러도 맨 위로 올라가지 않는다(하단 탭바의 "홈"은 그대로 맨 위로 간다). 파일: `src/shared/hooks/useHistoryOverlay.ts`, `src/entities/auth/hooks/useProtectedNavigate.ts`, `src/widgets/layout/sidebar/ui/Sidebar.tsx`, `e2e/sidebar-drawer-back.mobile.spec.ts`, [PR #585](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/585).

  </details>

- `comment` 댓글을 고칠 때 코드 블록 안 이미지 주소가 첨부로 옮겨지지 않음
  <details><summary>배경·구현</summary>

  수정 화면과 내 댓글 카드가 쓰는 `splitContentImages`가 코드 블록을 구분하지 않아, 코드 블록 안에 주소만 있는 줄을 첨부 이미지로 꺼냈다. 수정 화면에서는 코드 블록이 비고 주소가 썸네일로 나왔으며, 저장하면 그 주소가 본문 끝의 이미지가 됐다. 썸네일을 지우고 저장하면 BE의 수정 전후 비교로 우리 버킷 파일까지 지워질 수 있었다(코드로만 확인). 내 댓글 카드의 이미지 개수도 부풀었다. 이제 닫힌 코드 블록은 통째로 글자로 둔다. 판정 규칙은 `MarkdownContent`와 같은 `shared/lib/content/codeBlock.ts`로 모았다. 닫히지 않은 코드 블록은 화면에 이미지로 그려지므로 그대로 이미지로 친다. 고칠 때 운영 댓글 중 해당 건은 0개였다(`docs/COMMENT.md` §10). (`src/shared/lib/content/codeBlock.ts`(신규), `src/shared/lib/content/codeBlock.test.ts`(신규), `src/shared/lib/content/imageContent.ts`, `src/shared/lib/content/imageContent.test.ts`(신규), `src/shared/ui/elements/MarkdownContent.tsx`, `src/features/comment/update/hooks/useUpdateComment.test.tsx`, `src/widgets/comment/my-comment-list/ui/MyCommentCard.test.tsx`, `docs/COMMENT.md`, [PR #574](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/574))

  </details>

- `comment` 코드 블록 안 이미지 주소를 확대 창 목록과 버튼 번호에서 뺌
  <details><summary>배경·구현</summary>

  닫힌 코드 블록 안 이미지 주소는 글자로만 보이는데, 이미지 목록을 뽑는 `extractImageUrls`가 댓글 전체에서 주소를 찾아 함께 셌다. 그래서 코드 블록 뒤 첫 이미지의 버튼이 `이미지 2 확대`로 나오고, 확대 창에는 화면에 없는 이미지가 끼어 들어갔다. 화면을 그리는 쪽과 같은 분리 규칙(`splitCodeBlocks`·`isClosedCodeBlock`)으로 닫힌 코드 블록을 빼고 센다. 닫히지 않은 코드 블록은 지금처럼 일반 글로 그려져 이미지 버튼이 나오므로 그대로 센다. 저장된 댓글 내용은 바뀌지 않는다. (`src/shared/ui/elements/MarkdownContent.tsx`, `src/shared/ui/elements/MarkdownContent.test.tsx`, [PR #571](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/571))

  </details>

- `comment` 이미지가 여러 장일 때 확대·삭제 버튼 이름에 순번을 붙임
  <details><summary>배경·구현</summary>

  이미지가 여러 장이어도 버튼 이름이 모두 `이미지 확대`, `이미지 삭제`라 화면 읽기 프로그램으로는 몇 번째 이미지의 버튼인지 구분할 수 없었다. 삭제는 잘못 누르면 다른 이미지가 빠진다. 이제 `이미지 1 확대`, `이미지 2 삭제`처럼 읽히고, 확대 버튼의 순번은 확대 창의 `첨부 이미지 1`과 같은 순서다. 삭제 버튼은 `title`이 이름 역할을 해 마우스를 올렸을 때 뜨는 말풍선 글자도 같이 바뀐다. 번호는 댓글마다 1부터 시작하고, 같은 주소를 두 번 적으면 같은 번호가 된다(확대 창이 그 자리부터 여는 것과 같다). 실제 화면 읽기 프로그램으로는 확인하지 않았다. (`src/shared/config/texts.ts`, `src/shared/ui/elements/{MarkdownContent,ImageAttachmentField}.tsx`, [PR #569](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/569))

  </details>

- `shared` 글 카드 댓글 링크와 첨부 이미지 이름을 바로잡음
  <details><summary>배경·구현</summary>

  글 카드의 댓글 수는 링크 안에 버튼이 있어 이름이 숫자뿐이었고(`link "15"`, `button "15"`) Tab이 두 번 멈췄다. HTML 표준은 `a` 안에 상호작용 요소를 금지한다. `Button asChild`로 합쳐 `댓글 15개`로 읽히고 Tab은 한 번만 멈춘다. 모바일에서는 링크의 줄 높이 여백이 사라져 좋아요·댓글 묶음이 31px에서 28px로 얇아지고 댓글 수가 좋아요 수와 같은 줄에 온다. 첨부 이미지의 영어 이름(확대 창의 `attachment`, 쓰기 칸의 `Pasted preview 1`)은 `첨부 이미지 1`로 바꿨고, 글자를 직접 적은 `alt`도 `custom-i18n/no-literal-a11y-name`이 막는다. 이미지 내용을 설명하지는 못한다 — 올린 사람이 쓴 설명이 없다. 실제 화면 읽기 프로그램으로는 확인하지 않았다. 계획은 [`docs/plans/2026-11-06-a11y-card-link-korean-labels.md`](docs/plans/2026-11-06-a11y-card-link-korean-labels.md) Phase 1. (`src/shared/config/texts.ts`, `src/widgets/post/post-card/ui/PostCard.tsx`, `src/shared/ui/elements/{MarkdownContent,ImageAttachmentField}.tsx`, `scripts/lib/no-literal-a11y-name-rule.js`, `docs/FE-ARCHITECTURE.md`, `docs/TESTING.md`, `.claude/CLAUDE.md`, `.claude/skills/texts-conventions/SKILL.md`, [PR #564](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/564))

  </details>

- `shared` 영어로 읽히던 접근성 문구를 한국어로 바꾸고 린트로 막음
  <details><summary>배경·구현</summary>

  비밀번호 보기, 맨 위로, 로딩 표시, 창 닫기, 입력값 지우기, 공유, 제목 없는 확인창의 이름이 한국어 화면에서 영어로 읽혔다. `TEXTS` 키로 옮기고, `aria-label`이 우선해 읽히지 않던 북마크 버튼의 `Bookmark` 글자는 지웠다. 화면 모습은 그대로다. `no-hardcoded-hangul`은 한글만 봐서 영어 문구가 통과했으므로, 글자를 직접 적은 `aria-label`과 `sr-only` 요소 안 글자를 언어와 상관없이 막는 `custom-i18n/no-literal-a11y-name`을 더했다. (`src/shared/config/texts.ts`, `src/shared/ui/atoms/{spinner,input,dialog,alert-dialog}.tsx`, `src/shared/ui/elements/{PasswordInput,BackToTopButton}.tsx`, `src/shared/ui/elements/dialog/alert-dialog/GlobalAlertDialogs.tsx`, `src/widgets/post/post-card/ui/PostCard.tsx`, `src/features/bookmark/toggle/ui/BookmarkPostButton.tsx`, `scripts/lib/no-literal-a11y-name-rule.js`(신규), `eslint.config.js`, `docs/FE-ARCHITECTURE.md`, `.claude/CLAUDE.md`, `.claude/skills/texts-conventions/SKILL.md`, [PR #561](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/561))

  </details>

- `shared` 버튼 이름을 실제 동작으로 바꿔 상태와 수까지 읽히게 함
  <details><summary>배경·구현</summary>

  화면 읽기 프로그램이 읽는 이름(접근 이름)이 실제 동작과 달랐다. 댓글 좋아요는 `3`, 글 좋아요는 숫자 없이 `좋아요`, 햄버거·테마·모바일 검색은 `메뉴 토글`·`테마 토글`·`검색 토글`이었다. 아이콘 버튼은 이름이 곧 동작이므로 동작 이름으로 바꿨다: 글·댓글 좋아요는 `좋아요 3개`↔`좋아요 취소 3개`(글은 화면의 축약값 그대로, 예: `1.2천`), 데스크톱 햄버거는 `메뉴 접기`↔`메뉴 펼치기`, 테마는 `라이트 모드로 전환`↔`다크 모드로 전환`. 항상 같은 동작인 버튼은 고정 이름으로 뒀다: 모바일 햄버거 `메뉴 열기`, 드로어 X `닫기`, 모바일 검색 `검색 열기`. 글자가 보이는 `FilterChip`은 이름 고정 + `aria-pressed`를 유지한다. 규칙은 `docs/FE-ARCHITECTURE.md` §10-A에 적었다. 화면 모습은 그대로다. 실제 화면 읽기 프로그램으로는 확인하지 않았다. 계획은 [`docs/plans/2026-11-06-a11y-button-names.md`](docs/plans/2026-11-06-a11y-button-names.md) Phase 2. (`src/shared/config/texts.ts`, `src/features/post/like/ui/LikePostButton.tsx`, `src/features/comment/like/ui/LikeCommentButton.tsx`, `src/widgets/layout/sidebar/ui/Sidebar.tsx`, `src/widgets/layout/navbar/ui/Navbar.tsx`, e2e 스펙 11개, `docs/FE-ARCHITECTURE.md`, `docs/TESTING.md`, `docs/DESIGN-SYSTEM.md`, `.claude/skills/texts-conventions/SKILL.md`, [PR #560](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/560))

  </details>

- `shared` 닫힌 모바일 메뉴를 숨기고, 열면 포커스를 옮기며 Esc로 닫히게 함
  <details><summary>배경·구현</summary>

  닫힌 모바일 메뉴는 화면 밖으로 밀기만 해서 안 보이는 링크와 X가 키보드 이동·읽기 순서에 남았고, 열어도 포커스가 뒤쪽 햄버거에 머물렀으며 Esc로 닫히지 않았다. 닫힌 메뉴에 `invisible`을 주고 `visibility`를 닫힘 트랜지션에 넣어(`transition-[translate,visibility]`) 닫는 동안은 보이다 끝에 숨게 했다. 화면 모습과 여닫는 움직임은 그대로다. 열면 X로 포커스를 옮기고, 닫으면 연 버튼으로 되돌리며(`preventScroll`로 배경 스크롤 유지), Esc로 닫힌다. 메뉴 링크로 이동한 화면이 이미 포커스를 가져갔으면 뺏지 않는다 — 등록 화면 URL 칸의 `autoFocus`가 그 경우이고, 같은 레이아웃 안에서 코드를 이미 받은 화면으로 갈 때만 재현된다(조건을 빼고 e2e 실패를 확인했다). `Button`의 `transition-all`이 메뉴에서 물려받는 `visibility`까지 트랜지션해 열린 직후 X가 아직 hidden이라 `focus()`가 실패했다(`getAnimations()`로 직접 측정). 공용 `Button`은 그대로 두고 이 X만 실제로 바뀌는 속성으로 좁혔다. 한계: 메뉴 안에 Tab을 가두지 않아 메뉴 뒤로 나갈 수 있다(`Dialog` 전환이 필요해 범위 밖). 실제 화면 읽기 프로그램으로는 확인하지 않았다. 계획은 [`docs/plans/2026-11-06-a11y-button-names.md`](docs/plans/2026-11-06-a11y-button-names.md) Phase 1. (`src/widgets/layout/sidebar/ui/Sidebar.tsx`, `src/widgets/layout/sidebar/ui/Sidebar.test.tsx`, `e2e/sidebar-drawer-focus.mobile.spec.ts`(신규), `e2e/post-detail-back.mobile.spec.ts`, `docs/TESTING.md`, `docs/POST-DETAIL-BACK-NAVIGATION.md`, `.claude/skills/motion-ux/SKILL.md`, [PR #558](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/558))

  </details>

- `shared` 필터 칩의 켜짐 상태를 화면 읽기 프로그램에 전달함
  <details><summary>배경·구현</summary>

  피드 필터 카드의 칩은 켜짐을 배경색으로만 보여 줘, 화면 읽기 프로그램 사용자는 어떤 조건이 걸려 있는지 알 수 없었다(소스 전체에 `aria-pressed` 0건). 이제 `FilterChip`이 `aria-pressed`를 전달한다. [WAI APG Button 패턴](https://www.w3.org/WAI/ARIA/apg/patterns/button/)은 _"버튼이 토글 버튼임을 보조 기술에 알리려면 aria-pressed 값을 지정한다"_ (번역)고 안내한다. 화면은 그대로다. 계획은 `docs/plans/2026-11-06-ui-term-renames.md` Phase 2. (`src/shared/ui/elements/FilterChip.tsx`, `src/shared/ui/elements/FilterChip.stories.tsx`, `src/widgets/post/post-list/ui/PostListSearch.test.tsx`, [PR #553](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/553))

  </details>

- `shared` 쓰기 요청의 응답을 못 받으면 한 번 더 확인하고 모르면 사실대로 안내함
  <details><summary>배경·구현</summary>

  브라우저가 응답을 못 받으면(연결 끊김·504) 서버가 처리했는지 알 수 없다. 글·댓글 삭제 말고는 한 번 보내고 끝나, 저장됐을 수 있는데 "~하지 못했어요"라고 안내했고 화면이 옛 값으로 남아 사용자가 새로고침으로 확인해야 했다. 이제 mutation 27개가 응답을 못 받았을 때 다시 보낼지 `retry`로 선언하고, 빠뜨리면 ESLint `custom-query-rules/mutation-retry-declared`가 막는다. 다시 보내도 결과가 같은 16개(좋아요·북마크·폴더·글 수정·공개 전환·댓글 수정·프로필 수정·삭제)는 약 1초 뒤 1번 더 보내 결과대로 처리한다. 폴더 만들기는 다시 보낸 요청이 409면 목록에서 같은 이름 폴더를 찾아 결과로 쓴다. 다시 보내면 안 되는 11개(등록, 메일 요청, 가입, 토큰 확정, 비밀번호 변경, 탈퇴, 로그인)는 그대로 1번이다. 끝내 모르면 "처리됐는지 확인하지 못했어요."로 안내하고 그 요청의 캐시를 다시 받는다. 다시 보내지 않는 요청은 다음 행동이 달라 요청별 문구를 쓰고, 이메일 인증 화면에는 `unknown` 상태를 더했다. 등록과 메일 요청 5개의 재전송은 BE가 키를 받은 뒤 켰다(`Changed`의 "같은 키로 한 번 더" 항목). 근거는 `docs/FE-ARCHITECTURE.md` §28, 계획은 `docs/plans/2026-11-05-global-outcome-unknown.md`. (`scripts/lib/mutation-retry-rule.js`(신규), `src/test/mutation-outcome-unknown.test.tsx`(신규), `src/shared/utils/error.util.ts`, `src/shared/lib/react-query/config/error-toast.ts`, `src/entities/**/*.queries.ts`, [PR #543](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/543))

  </details>

- `user` 닉네임 저장이 실패한 뒤 "확인 중..."에 멈춰 다시 누를 수 없던 문제
  <details><summary>배경·구현</summary>

  저장을 누르면 계정 캐시에 새 닉네임을 먼저 써서 그 값이 "내 닉네임"이 되고, 실패로 되돌리면 다시 "확인할 닉네임"이 된다. 이때 이미 확인한 값으로 보고 요청하지 않아 상태가 "확인 중"에 멈추고 저장 버튼이 잠겼다. 응답 없음·500 모두 해당하고, 값을 고치기 전에는 재시도할 수 없었다. "내 닉네임"일 때 확인한 값을 지워 되돌린 뒤 1번 다시 확인한다. (`src/features/account/update/hooks/useUpdateAccount.ts`, [PR #543](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/543))

  </details>

- `shared` 이미 지워진 글·댓글·폴더를 지우면 화면을 갱신했다고 안내함
  <details><summary>배경·구현</summary>

  이미 지워진 항목을 지우면 "이미 삭제된 폴더예요."(글·댓글도 같은 형태)만 뜨고 항목이 사라졌다. 사라지는 화면이 삭제 성공 때와 같아 내 요청이 지운 것처럼 보였다. 지금은 "이미 삭제된 폴더라 화면을 갱신했어요."처럼 왜 사라졌는지도 함께 말한다. 누가 지웠는지는 말하지 않아 응답 끊김·다른 탭·글과 함께 삭제의 세 경우 모두 사실이다. 비교한 안은 `docs/POST.md`의 "이미 없는 글·댓글을 지우면". (`src/shared/config/texts.ts`, `docs/POST.md`, `docs/COMMENT.md`, `docs/BOOKMARK.md`, [PR #542](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/542))

  </details>

- `bookmark` 이미 지워진 폴더와 같은 이름 폴더를 실패 대신 이유대로 안내함
  <details><summary>배경·구현</summary>

  다른 탭·기기에서 먼저 지운 폴더를 지우면 서버가 404를 주는데 "폴더 삭제에 실패했어요."가 떴고, 같은 이름의 폴더를 만들거나 그 이름으로 바꾸면 서버가 409를 주는데 "폴더 생성에 실패했어요."·"이름 변경에 실패했어요."만 떠 이유를 알 수 없었다. 지금은 `FOLDER_NOT_FOUND`면 "이미 삭제된 폴더예요." 안내 1개를 띄우고 목록을 다시 받으며, `DUPLICATE_FOLDER_NAME`이면 "이미 같은 이름의 폴더가 있어요."를 띄운다. 입력 처리는 그대로다(만들기는 입력을 남기고, 이름 바꾸기는 원래 이름으로 되돌린다). (`bookmark-folder.queries.ts`, `bookmark-folder.util.ts`, `useCreateFolderForm.ts`, `useNewFolderInput.ts`, `useRenameBookmarkFolder.ts`, `error-code.ts`, `texts.ts`, [PR #541](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/541))

  </details>

- `post` 삭제 응답이 끊기거나 이미 지워졌으면 실패 대신 실제 결과를 안내함
  <details><summary>배경·구현</summary>

  다른 탭에서 먼저 지웠거나 글이 함께 지워졌으면 서버가 404를 주는데, 전에는 전부 실패로 처리해 글은 "포스트 삭제에 실패했어요."와 함께 목록에 되살아났고, 댓글은 "서버 오류가 발생했어요."가 떴다. 지금은 `POST_NOT_FOUND`·`COMMENT_NOT_FOUND`면 되살리지 않고 정보 토스트 1개만 띄우며, 상세에서 지웠다면 성공 때처럼 목록으로 옮겨 간다. 글 작성자가 글을 지워 내 댓글이 함께 사라진 경우는 "삭제했어요"가 사실이 아니라 "이미 삭제된 댓글이에요."를 쓰고, 댓글 목록 재조회도 404라 캐시에서 직접 뺀다. 삭제 응답이 끊겼을 때는 서버가 지웠는지 알 수 없는데도 "실패했어요"가 뜬 뒤 카드가 사라졌다. 지금은 응답을 못 받으면(연결 끊김·504) 약 1초 뒤 같은 DELETE를 한 번 더 보내 결과대로 안내하고(204면 삭제했어요, 404면 이미 삭제), 또 응답이 없을 때만 되살린 뒤 "삭제됐는지 확인하지 못했어요."를 띄운다. 서버가 실패라고 답한 경우(500 등)는 다시 보내지 않는다. 실패로 끝나면 목록을 다시 받아 서버 기준으로 맞춘다. 비교한 제품과 대안은 `docs/POST.md`의 "이미 없는 글·댓글을 지우면"·"응답을 못 받으면". (`post.queries.ts`, `comment.queries.ts`, `bookmark-folder.keys.ts`, `comment.keys.ts`, `comment.util.ts`, `retry-policy.ts`, `error-toast.ts`, `error.util.ts`, `texts.ts`, [PR #538](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/538))

  </details>

- `infra` 로컬 e2e가 다른 세션이 띄운 서버를 재사용하지 않게 빈 포트 판정을 고침
  <details><summary>배경·구현</summary>

  e2e 포트 대역(31120~31139)과 `pick-e2e-port.js`는 워크트리 두 곳이 동시에 e2e를 돌릴 때 나중 실행이 먼저 뜬 서버에 붙지 않게 하려고 만든 것인데, 로컬에서는 작동하지 않았다. 빈 포트를 호스트 없이(모든 주소에) 묶어 보고 판정했는데, e2e vite는 host를 주지 않아 `localhost`(macOS는 `::1`)에만 묶여(vite 6.4.1 `resolveHostname`) 모든 주소로는 같은 포트에 또 묶였다. 그래서 다른 세션이 31120을 쓰는 중에도 31120을 골랐고 `reuseExistingServer`가 그 서버를 재사용해 다른 워크트리 코드를 테스트했다(2026-11-04 #527 녹화 측정에서 옛 화면이 찍혀 발견, 직접 재현). 지금은 모든 주소·`127.0.0.1`·`::1`에 각각 묶어 보고 하나라도 실패하면 사용 중으로 본다. 판정을 `scripts/lib/e2e-port.js`로 떼어 단위 테스트로 고정했다(고치기 전 4건 실패 확인). 경위는 `docs/TESTING.md` "빈 포트를 루프백 주소마다 따로 보는 이유". (`scripts/pick-e2e-port.js`, `scripts/lib/e2e-port.js`(신규), `scripts/lib/e2e-port.d.ts`(신규), `src/test/scripts/e2e-port.test.ts`(신규), `docs/TESTING.md`, [PR #532](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/532))

  </details>

- `comment` 모바일 댓글 시트에 긴 글을 넣어도 화면 안에 들어오고 등록 버튼이 보임
  <details><summary>배경·구현</summary>

  글자 수 표시를 녹화하다 찾은 기존 문제다. 입력칸이 `field-sizing-content`로 내용만큼 끝없이 커지고 시트에도 최대 높이가 없어, 한글 기준 299자에서 시트가 754px(화면 727px), 2,001자에서 2,770px가 돼 글 앞부분과 상단 바가 화면 위로 잘렸다(직접 측정, Pixel 5 크기 모킹). 이제 시트는 화면의 70%(`max-h-[70dvh] overflow-y-auto overscroll-contain`, 북마크 시트와 같은 값), 그 안의 입력칸은 40%(`[&_textarea]:max-h-[40dvh]`)에서 멈추고 안에서 스크롤한다. 2,001자에서도 시트 499px에 글자 수·넘침 안내·등록 버튼이 다 보이고, 미리보기를 펼쳐 더 길어지면 시트 안쪽이 스크롤된다. 입력칸 상한은 시트에서 자식 선택자로만 걸어 데스크톱 인라인 폼·답글은 그대로다. 시트만 막는 안(캐럿을 따라 시트가 스크롤돼 글자 수·버튼이 가려짐)과 상단 바 아래까지 키우는 안(글 본문을 덮음)을 실제 화면 시안으로 나란히 비교해 사용자가 골랐다. 새 e2e는 고치기 전 코드에서 실패했다. 화면 키보드가 떴을 때는 실기기에서 확인해야 한다. 근거와 비교한 안은 `docs/COMMENT.md` §5 "모바일 시트 높이". (`src/features/comment/create/ui/MobileCommentBar.tsx`, `e2e/comment-sheet-height.mobile.spec.ts`(신규), `docs/COMMENT.md`, [PR #523](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/523))

  </details>

- `bookmark` Android에서 새 폴더·이름 입력 중 뒤로가기를 누르면 입력만 접힘
  <details><summary>배경·구현</summary>

  폴더 선택 창(카드 북마크 버튼·글 등록 폼)에서 "새 폴더 만들기"를 눌러 입력이 열린 채 뒤로가기를 누르면 입력만 접히지 않고 창 전체가 닫혔다. Esc는 이미 입력만 접었는데(2026-09-21), HTML 표준이 같은 "닫기 요청"으로 묶는 Android 뒤로가기만 달랐다. 이제 `CloseWatcher` 경로(Android)에서는 취소 버튼처럼 입력만 접고(입력한 이름은 버림) 한 번 더 누르면 창이 닫힌다. 데스크톱·iOS는 그대로다 — iOS 시트에는 뒤로가기로 안쪽 상태를 접는 관행이 없고([Apple HIG Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets)), 히스토리 엔트리를 더 쌓으면 X 닫기와 엇갈린다(2026-11-03 사용자 선택). 새 훅 `useBackCloseRequest`가 입력이 열려 있는 동안 `CloseWatcher`를 하나 더 둔다. "새 폴더 만들기" 탭 뒤에 만들어져 창의 watcher와 다른 그룹이 되므로([WHATWG](https://html.spec.whatwg.org/multipage/interaction.html#close-requests-and-close-watchers)) 뒤로가기 한 번이 이것만 닫는다. 생성 요청 중에는 취소 버튼처럼 받지 않는다(사용자 선택). 북마크 페이지의 인라인 입력도 같은 날 사용자 요청으로 같은 규칙을 따른다 — 폴더 목록의 새 폴더 카드·사이드바 새 폴더 입력은 접히고, 이름 바꾸기(사이드바 행·모바일 카드·폴더 화면 제목)는 Esc처럼 원래 이름으로 돌아간다. 고치기 전에는 뒤로가기가 그 화면을 떠났다(폴더 목록이면 이전 페이지, 폴더 화면이면 폴더 목록). 입력이 열렸는지가 훅 안의 상태라 `useBackCloseRequest`에 `enabled`를 더해 열린 동안만 감시한다. 창과 페이지의 새 e2e 중 동작을 보는 다섯 건은 고치기 전 코드에서 실패했다. 근거와 비교한 안은 `docs/BOOKMARK.md` §5 "새 폴더·이름 입력 중 Android 뒤로가기", 계획은 [`docs/plans/2026-11-03-bookmark-new-folder-back-cancel.md`](docs/plans/2026-11-03-bookmark-new-folder-back-cancel.md). (`src/shared/hooks/useBackClosableOverlay.ts`, `src/shared/hooks/useBackClosableOverlay.test.tsx`, `src/features/bookmark/select/hooks/useNewFolderInput.ts`, `src/features/bookmark/select/ui/BookmarkFolderSelectDialog.tsx`, `src/features/bookmark/rename/hooks/useRenameBookmarkFolder.ts`, `src/widgets/bookmark/folder-tree/hooks/useMobileFolderList.ts`, `src/widgets/bookmark/folder-tree/hooks/useFolderTree.ts`, `e2e/bookmark-folder-dialog.mobile.spec.ts`, `e2e/bookmark-inline-input-back.mobile.spec.ts`, `e2e/mocks/close-request.ts`, `docs/BOOKMARK.md`, `docs/TESTING.md`, [PR #517](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/517))

  </details>

- `bookmark` 폴더 선택 창이 폴더가 많아도 세로·가로 화면 안에 들어옴
  <details><summary>배경·구현</summary>

  Android에서 "글 등록 폼의 북마크 창이 화면 밖으로 벗어나는 것 같고 닫힐 때 글자가 움직여 보인다, 피드 창은 너무 높다, 가로로 보면 더 벗어난다"는 제보였다. 높이 상한이 폴더 목록에만(모바일 `max-h-[70vh]`, 데스크톱 `max-h-96`) 있고 제목·새 폴더 만들기·"북마크 안 함"·확인이 그 위에 더해져서, 폴더 12개로 잰 창 높이(직접 측정, Pixel 5 에뮬레이션)는 세로 피드 624/727px(86%), 세로 등록 폼 734/727px(위 7px 잘림)였다. 가로로 돌린 폰(851×393)은 폭이 768px 이상이라 중앙 모달이 뜨는데, 목록 하나가 384px라 피드 500px·등록 폼 610px가 되어 제목·닫기·확인이 화면 밖으로 나갔다. `vh`는 주소창이 숨은 높이 기준이라([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/length)) 실제 폰은 더 넘친다. 이제 상한을 창 전체에 건다 — 세로 모바일 시트는 `max-h-[70dvh]`, 중앙 모달은 `max-h-[calc(100dvh-2rem)]`이고, 창을 `flex flex-col`로 쌓아 폴더 목록(`min-h-0 overflow-y-auto`)만 남는 높이로 줄어든다. 넓은 데스크톱 화면은 목록 384px 그대로다. 70%는 실제 화면에 60·70·80%를 입혀 나란히 비교하고 사용자가 골랐다(피드 창 86% → 70%, 등록 폼 목록 6행). 닫힐 때 글자가 움직여 보인 것은 0.2배속으로 기록해도 창 안 내용·페이지 스크롤이 그대로여서, 화면 위로 잘려 있던 제목이 미끄러져 들어오는 모습으로 추정한다(실기기 확인 대기). 새 e2e는 세로·가로에서 두 창이 화면 안에 있고 제목·닫기·확인이 보이는지 재며, 고치기 전 코드에서 4건 모두 실패했다. 근거와 비교한 값은 `docs/BOOKMARK.md` §5 "창 높이". (`src/shared/ui/elements/dialog/SheetDialogContent.tsx`, `src/shared/ui/elements/dialog/SheetDialogContent.test.tsx`, `src/shared/ui/elements/dialog/SheetDialogContent.stories.tsx`, `src/features/bookmark/select/ui/BookmarkFolderSelectDialog.tsx`, `e2e/bookmark-sheet-height.mobile.spec.ts`(신규), `docs/BOOKMARK.md`, [PR #515](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/515))

  </details>

- `bookmark` 북마크 페이지에서 폴더를 빼도 창이 끝까지 닫히고, 실패하면 열린 채 남음
  <details><summary>배경·구현</summary>

  북마크 페이지(폴더 글 목록)에서 카드 북마크 창의 폴더 빼기·"북마크 제거"를 누르면 낙관적 갱신이 카드를 목록에서 바로 빼는데, 창이 카드 안에 있어 카드와 함께 언마운트됐다 — 딤·시트가 닫힘 애니메이션 없이 한 프레임에 사라졌고, 요청이 실패하면 카드가 돌아오며 창이 새로 마운트돼 다시 올라왔다. 이제 창은 RootLayout에 `lazy`로 하나 둔 호스트(`PostFolderDialogHost` → `GlobalPostBookmarkFolderDialog`)가 그린다. 카드 버튼은 열 대상(글·북마크 상태)을 스토어에 넣고 열기만 하며(`useBackClosableOverlayOpen` — watcher를 만들지 않고, Android 경로에서는 열림도 구독하지 않음), 열림·뒤로가기는 호스트가 고정 키 하나로 맡는다. 대상 카드가 마운트돼 있는 동안 최신 북마크 상태를 스토어에 넣고, 로그인 뒤 재개도 그 값으로 연다. 대안(창이 닫힐 때까지 카드를 남기기, 먼저 닫고 요청하기)과 공식 문서 근거(Motion·React·Android Compose·SwiftUI)를 비교해 사용자가 골랐고, 카드가 딤 너머로 먼저 빠지는 모습은 0.2배속 전후 녹화로 확인받았다. 창을 연 채 새로고침하면 이제 창이 다시 열리지 않는다(대상을 알 수 없어 호스트가 엔트리를 닫음). 새 e2e(데스크톱·모바일)는 성공이면 창이 `closed`를 거쳐 사라지는지, 실패면 창이 빠졌다 다시 들어오지 않는지 보며, 고치기 전 코드에서 4건 모두 실패했다. 근거는 `docs/DECISIONS.md` 2026-11-03, 계획은 [`docs/plans/2026-11-03-bookmark-sheet-close-flicker.md`](docs/plans/2026-11-03-bookmark-sheet-close-flicker.md) Phase 2. (`src/shared/hooks/useBackClosableOverlay.ts`, `src/features/bookmark/toggle/hooks/postBookmarkFolderDialog.store.ts`(신규), `src/features/bookmark/toggle/hooks/useBookmarkPostButton.ts`, `src/features/bookmark/toggle/hooks/useGlobalPostBookmarkFolderDialog.ts`(신규), `src/features/bookmark/toggle/ui/BookmarkPostButton.tsx`, `src/features/bookmark/toggle/ui/GlobalPostBookmarkFolderDialog.tsx`(신규), `src/widgets/bookmark/post-folder-dialog/ui/PostFolderDialogHost.tsx`(신규), `src/app/routes/layouts/RootLayout.tsx`, `src/widgets/post/post-card/ui/PostCard.tsx`, 테스트 2곳, `e2e/bookmark-folder-host*.spec.ts`(신규), `docs/BOOKMARK.md`, `docs/DECISIONS.md`, `docs/FE-ARCHITECTURE.md`, [PR #511](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/511))

  </details>

- `bookmark` 북마크 페이지가 폴더 목록을 받지 못하면 폴더 자리에 안내와 다시 시도를 보임
  <details><summary>배경·구현</summary>

  북마크 페이지의 데스크톱 사이드바와 모바일 폴더 목록이 폴더 목록을 한 번도 받지 못하고 실패하면 "전체·미분류·새 폴더 만들기"만 남아(모바일은 "내 폴더" 제목과 "새 폴더" 카드) 폴더가 0개인 사람과 똑같아 보였다. 실패를 알리는 건 전역 토스트뿐이었고, 다시 받으려면 탭을 다시 보거나 새로고침해야 했다. 폴더 선택 창(#508)과 같은 원칙으로, 폴더가 나올 자리(데스크톱은 새 폴더 만들기 아래, 모바일은 "내 폴더" 제목 아래)에 "폴더 목록을 불러오지 못했어요." 안내와 [다시 시도]를 둔다. 전체·미분류 보기와 새 폴더 만들기는 그대로 쓸 수 있다. 데스크톱 "내 폴더" 라벨은 폴더가 있을 때만 보이는 조건 그대로 두었다 — 실패 때도 라벨을 보이는 안과 미리보기로 비교해 사용자가 골랐다(2026-11-03). 오프라인이라 요청이 멈춘 동안 빈칸이던 것도 스피너 조건을 `isLoading`에서 `isPending`으로 바꿔 첫 로딩과 같은 스피너를 보이고, 다시 연결되면 저절로 받는다. 동작은 `docs/BOOKMARK.md` "사이드바·모바일 폴더 목록을 받지 못했을 때". (`src/widgets/bookmark/folder-tree/hooks/useFolderSections.ts`, `src/widgets/bookmark/folder-tree/hooks/useFolderTree.ts`, `src/widgets/bookmark/folder-tree/ui/FolderTree.tsx`, `src/widgets/bookmark/folder-tree/ui/MobileFolderList.tsx`, `src/widgets/bookmark/folder-tree/ui/FolderTree.test.tsx`(신규), `src/widgets/bookmark/folder-tree/ui/MobileFolderList.test.tsx`(신규), `docs/BOOKMARK.md`, [PR #510](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/510))

  </details>

- `bookmark` 폴더 선택 창이 목록을 받지 못하면 그 자리에 안내와 다시 시도를 보임
  <details><summary>배경·구현</summary>

  폴더 선택 창(카드 북마크 버튼·글 등록 폼)이 폴더 목록을 한 번도 받지 못하고 실패하면 평소 목록 화면으로 넘어가, 폴더가 하나도 없는 사람처럼 보이고 미분류 개수가 0으로 틀리게 떴다. 실패를 알리는 건 전역 토스트뿐이었고, 다시 받으려면 창을 닫았다 열어야 했다. 이제 "미분류" 아래 폴더 자리에 "폴더 목록을 불러오지 못했어요." 안내와 [다시 시도]를 두고, 미분류 개수는 감춘다. 목록 없이 되는 미분류 저장·새 폴더 만들기·북마크 제거는 그대로 쓸 수 있다 — 본문 전체를 안내로 바꾸는 안과 미리보기로 비교해 사용자가 골랐다(2026-11-03). 다시 시도를 누르면 기존 로딩 골격부터 보이고, 실패 토스트는 지금처럼 함께 뜬다. 창을 연 순간 오프라인이라 요청이 멈춘 경우도 같은 "미분류 0" 화면이 떴는데, 골격 조건을 `isLoading`에서 `isPending`으로 바꿔 멈춘 동안 골격을 보이고 다시 연결되면 저절로 받는다. 동작과 근거는 `docs/BOOKMARK.md` "목록을 받지 못하면". (`src/features/bookmark/select/hooks/useBookmarkFolderSelect.ts`, `src/features/bookmark/select/ui/BookmarkFolderSelectDialog.tsx`, `src/shared/config/texts.ts`, `src/features/bookmark/toggle/ui/PostCardBookmarkFolderDialog.test.tsx`, `docs/BOOKMARK.md`, [PR #508](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/508))

  </details>

- `auth` 개발 서버에서 이메일 인증 화면이 확인 중에 멈추던 것을 고침
  <details><summary>배경·구현</summary>

  `pnpm dev`(StrictMode)에서 이메일 인증 링크를 열면 확인 요청은 한 번 나가 응답도 받지만 화면이 "확인 중"에 멈췄다. StrictMode가 effect를 정리했다 다시 붙일 때 `useMutation`의 구독이 잠깐 풀리며 observer가 진행 중인 mutation에서 떨어지고(@tanstack/query-core 5.90.16 `mutationObserver.js:38-42`), 다시 구독해도 붙지 않는다(`subscribable.js:18-19`의 빈 `onSubscribe`). 1회용 토큰이라 ref로 재요청을 막아 두었으니 observer는 응답을 받지 못했다. 이제 결과를 `mutateAsync`의 promise로 받아 훅의 state에 담는다 — promise는 observer와 상관없이 끝나고, StrictMode 재실행은 state를 지우지 않는다(react-dom 18.3.1 `react-dom.development.js:27354-27374`). 배포본은 StrictMode 재실행이 없어 전에도 이 문제가 없었다. 함께 #503 뒤로 쓰는 곳이 없어진 `useAccount().isLoggedIn`을 뺐다. (`src/features/auth/email-verification/hooks/useConfirmEmailVerification.ts`, `useConfirmEmailVerification.test.tsx`, `src/entities/account/hooks/useAccount.ts`, `useAccount.test.tsx`, [PR #506](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/506))

  </details>

- `auth` 이메일 인증 화면이 로그인 사용자에게 로그인하러 가기 버튼을 띄우던 것을 고침
  <details><summary>배경·구현</summary>

  이메일 인증 링크 화면(`VerifyEmailStatus`)은 인증 게이트 밖이라 로그인 여부를 스스로 정하는데, 그 기준이 계정 프로필이 있는지(`useAccount().isLoggedIn` = `!!account`)였다. 프로필은 로그인한 뒤 `/auth/account`로 따로 받아 오므로, 인증 확인이 프로필보다 먼저 끝나거나 프로필 조회가 실패하면 로그인 사용자에게도 "로그인하러 가기"·인증 실패 때 로그인 버튼이 떴다. 이제 다른 화면(게이트 A·`Navbar`)과 같은 로그인 플래그(`useAuthStore.isAuthenticated`)로 정하고, 복원이 끝나기 전(`isAuthResolved` 전)에는 확인 요청이 먼저 끝나도 "확인 중" 화면을 유지해 버튼을 정하지 않는다 — 로그인 흔적이 있는 사용자는 결과 화면이 복원 응답만큼 늦게 뜬다. 이 화면은 이제 `/auth/account`를 요청하지 않는다. 동작은 `docs/AUTH.md` §5 "라우트 그룹 구성". (`src/features/auth/email-verification/ui/VerifyEmailStatus.tsx`, `VerifyEmailStatus.test.tsx`(신규), `docs/AUTH.md`, [PR #503](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/503))

  </details>

- `shared` 같은 조회 실패 토스트가 쌓이지 않고, 오프라인 북마크 목록은 빈 화면 대신 스피너를 보임
  <details><summary>배경·구현</summary>

  #491에서 범위 밖으로 둔 항목의 후속이다. 북마크 버튼·사이드바 폴더 행 hover가 폴더 목록·폴더 글을 미리 받다 실패하면 hover마다 같은 실패 토스트가 한 장씩 쌓였다(수정 전 단위 테스트에서 폴더 목록 hover 3번에 3장, 폴더 글 2번에 2장). 이제 카드 hover와 같은 `prefetchQueryQuietly`로 바꾸고, 무한 쿼리용 `prefetchInfiniteQueryQuietly`를 더해 폴더 글에 쓴다 — 실패하면 토스트 없이 실패한 쿼리를 지우고 창·목록이 열릴 때 새로 요청한다. 미리 받는 중에 창이 열리면 창이 요청을 이어받아 실패하면 토스트가 한 번 뜬다. 폴더 목록은 피드 카드·글 작성 폼마다 폴더 선택 창이 닫힌 채 목록을 지켜봐(`enabled: false`) 창이 다시 그려질 때 미리 받기의 meta를 덮어써서, 그것만으로는 토스트가 그대로 떴다(브라우저 확인 녹화에서 발견). 그래서 목록 조회와 미리 받기에 `meta.silentWhenInactive`를 달고, 전역 핸들러가 실패 순간 켜진 구독자가 없으면 알리지 않게 했다(`isUnwatchedQueryFailure`) — 창이 열려 있는 동안 실패하면 그대로 한 번 알리고, 열었다가 요청이 끝나기 전에 닫으면 알리지 않는다(2026-11-03 사용자 선택). 북마크 버튼의 로그인 가드는 그대로 두고, 이유를 "비로그인 401이 로그인 화면 이동으로 이어진다"(`client.ts`)로 고쳤다. 조회 실패 토스트는 문구가 같으면 한 장이다 — 판정이 id를 달지 않았으면 QueryCache `onError`가 문구로 id(`query-error:<문구>`)를 달아, 카테고리 미리 받기가 500으로 실패한 뒤 필터 카드가 다시 요청해 또 실패해도 토스트가 2장 뜨지 않는다. 429·보안 차단의 고정 id는 그대로고 mutation은 합치지 않는다(2026-11-03 사용자 선택). 북마크 글 목록은 오프라인이면 첫 조회가 멈춰(`fetchStatus` paused) `isLoading`이 거짓이라 "아직 북마크가 없어요."가 떴다 — 스피너 조건을 `isPending`으로 바꿨다. 호출처가 없던 `useImageAttachments`의 `onImageSet` 옵션을 지웠다. 비밀번호 재설정 링크 거절 때 카드와 같은 뜻의 토스트는 화면 읽기 프로그램에 알리는 유일한 수단이라 그대로 두고 이유를 `docs/AUTH.md`에 적었다. 계획은 [`docs/plans/2026-11-03-error-toast-followups-review.md`](docs/plans/2026-11-03-error-toast-followups-review.md) PR ②([#491](https://github.com/BAECHAN/link-sphere_FE_NEW/issues/491) 후속 1·2·4·5번·카테고리). (`src/shared/lib/react-query/prefetch-quietly.ts`, `src/entities/bookmark/folder/api/bookmark-folder.queries.ts`, `src/features/bookmark/toggle/hooks/useBookmarkPostButton.ts`, `src/shared/lib/react-query/config/queryClient.ts`, `src/shared/lib/react-query/config/error-toast.ts`, `src/widgets/bookmark/bookmark-post-list/hooks/useBookmarkPostList.ts`, `src/widgets/bookmark/bookmark-post-list/ui/BookmarkPostList.tsx`, `src/shared/hooks/useImageAttachments.ts`, `src/features/comment/create/hooks/useCreateComment.ts`, `src/features/comment/update/hooks/useUpdateComment.ts`, 테스트 4곳(`query-client.test.ts` 신규)·`src/test/utils.tsx`, `docs/BOOKMARK.md`, `docs/FE-ARCHITECTURE.md`, `docs/SEARCH.md`, `docs/POST.md`, `docs/AUTH.md`, [PR #505](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/505))

  </details>

- `shared` 조회에 실패한 화면을 떠났다 돌아오면 같은 에러 대신 다시 요청함
  <details><summary>배경·구현</summary>

  상세·댓글·피드 목록·내 댓글(앱의 suspense 쿼리 4개)이 데이터 없이 실패하면, 서버가 회복된 뒤 5분 안에 뒤로가기·알림·주소로 다시 들어와도 요청 없이 같은 에러 화면이 떴다. 실패한 쿼리가 gc(5분)까지 캐시에 남고, 에러 경계가 리셋되기 전에는 화면이 마운트할 때 다시 요청하지 않기 때문이다(`@tanstack/react-query` 5.90.16 `errorBoundaryUtils.js:8-11`의 `retryOnMount=false`, query-core `queryObserver.js:442-443`). 이제 화면을 떠날 때 실패했고 데이터가 없고 보는 화면이 없는 쿼리(`isUnusedFailedQuery`)를 지운다 — 상세·댓글은 `PostDetailRoute`, 피드는 `PostList`, 내 댓글은 `MyCommentList`가 에러 경계 밖에서 `useRemoveErrored*OnLeave` 훅을 부른다. 검색 조건을 바꿀 때 실패한 목록을 지우던 `postRemoveQueries.erroredLists`도 같은 조건으로 바꿔, 1쪽을 받고 다음 쪽만 실패한 목록은 남긴다(#491 6번). 알림으로 상세에서 다른 상세로 가면 상세 컴포넌트가 그대로 남아 앞 글의 에러 화면이 다음 글에도 남던 것도, `PostDetailPage`·`CommentList`의 에러 경계에 `resetKeys`로 글 id를 넘겨 고쳤다. 에러 화면에 [다시 시도] 버튼을 더하는 안은 고르지 않았다(2026-11-03 사용자 선택). 요청 중에 떠났다가 그 뒤 실패한 경우와 수정 페이지에서 실패한 상세는 남는다. 규칙은 `docs/FE-ARCHITECTURE.md` §13, 동작은 `docs/POST.md` "조회에 실패한 화면에 다시 들어오기", 계획은 [`docs/plans/2026-11-03-error-toast-followups-review.md`](docs/plans/2026-11-03-error-toast-followups-review.md) PR ①([#491](https://github.com/BAECHAN/link-sphere_FE_NEW/issues/491) 후속 3·6번). (`src/shared/lib/react-query/unused-failed-query.ts`(신규), `src/entities/post/api/post.keys.ts`, `src/entities/comment/api/comment.keys.ts`, `src/entities/post/hooks/useRemoveErroredPostDetailOnLeave.ts`(신규), `src/entities/post/hooks/useRemoveErroredPostListsOnLeave.ts`(신규), `src/entities/comment/hooks/useRemoveErroredCommentsOnLeave.ts`(신규), `src/entities/comment/hooks/useRemoveErroredMyCommentsOnLeave.ts`(신규), `src/app/routes/index.tsx`, `src/widgets/post/post-list/ui/PostList.tsx`, `src/widgets/comment/my-comment-list/ui/MyCommentList.tsx`, `src/pages/post/PostDetailPage.tsx`, `src/widgets/comment/comment-list/ui/CommentList.tsx`, 테스트 6곳, `e2e/failed-query-reentry.spec.ts`(신규), `docs/FE-ARCHITECTURE.md`, `docs/POST.md`, `docs/COMMENT.md`, `docs/SEARCH.md`, [PR #500](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/500))

  </details>

- `auth` 재설정 링크 거절·가입 중복이면 폼이 실패를 보여주고, 첨부가 막히면 댓글 실패 안내를 남김
  <details><summary>배경·구현</summary>

  에러 토스트가 사라진 뒤 폼이 실패와 맞지 않는 상태로 남던 세 곳을 고쳤다. ① 비밀번호 재설정 링크가 만료·사용돼 거절되면(`INVALID_ACTION_TOKEN`) 폼이 그대로 남아 다시 눌러도 같은 거절만 받았고, `onSubmit`이 reject를 받지 않아 처리되지 않은 rejection이 샜다. 이제 거절된 토큰을 기억해 링크가 없을 때와 같은 "유효하지 않은 링크예요" 카드와 [새 링크 요청하기]로 바꾼다. ② 가입 때 실시간 확인에서 "사용 가능"이던 이메일·닉네임이 제출 때 중복(409)이면 — 확인과 제출 사이에 다른 사람이 같은 값으로 가입한 경우 — 토스트만 뜨고 초록 문구와 켜진 버튼이 남았다. 이제 `useAvailabilityCheck`의 새 `markDuplicate`로 실시간 확인에서 중복이 나온 것과 같게 칸 오류를 띄우고 가입을 막는다. ③ 댓글 등록·수정이 실패한 뒤 첨부 핸들러를 부르기만 해도 실패 안내를 지워, bmp처럼 검증에 걸려 들어가지 않은 파일에도 안내가 사라졌다. 이제 `useImageAttachments`의 새 `onFilesAdded`(파일이 실제로 들어갔을 때만)로 지운다. 방식은 사용자 선택(2026-11-03), 동작은 `docs/AUTH.md` §8-F·`docs/COMMENT.md` "실패 안내", 계획은 [`docs/plans/2026-11-03-error-toast-followups.md`](docs/plans/2026-11-03-error-toast-followups.md) Phase 3([#491](https://github.com/BAECHAN/link-sphere_FE_NEW/issues/491) 4·5·6번). (`src/features/auth/password-reset/hooks/useConfirmPasswordReset.ts`, `src/features/auth/password-reset/ui/ConfirmPasswordResetForm.tsx`, `src/features/auth/signup/hooks/useAvailabilityCheck.ts`, `src/features/auth/signup/hooks/useSignUp.ts`, `src/shared/hooks/useImageAttachments.ts`, `src/features/comment/create/hooks/useCreateComment.ts`, `src/features/comment/update/hooks/useUpdateComment.ts`, 테스트 5곳, `e2e/auth-form-failure.spec.ts`(신규), `e2e/comment-failure-attachment.spec.ts`(신규), `docs/AUTH.md`, `docs/COMMENT.md`, `docs/UNSAVED-CHANGES-GUARD.md`)

  </details>

- `post` 카드 hover 미리 받기가 실패해도 에러 토스트를 띄우지 않고 상세에서 다시 요청함
  <details><summary>배경·구현</summary>

  게시글 카드 제목·💬, 내 댓글 카드에 마우스를 올리거나 포커스하면 상세와 댓글을 미리 받는다. 이 요청이 실패하면 `prefetchQuery`가 promise 실패만 삼켜 전역 에러 토스트가 떴다 — 카드를 지나가기만 해도 실패 토스트가 쌓였다(계획 단계 측정: 같은 카드 제목 3번 hover에 3번, 카드 5장에 5번). 실패한 쿼리는 캐시에 남아, 5분 안에 상세로 들어가면 suspense 화면이 다시 요청하지 않고 바로 에러 화면이 됐다. 이제 hover 미리 받기는 `meta.manualErrorHandling`으로 조용히 하고, 실패하면 그 쿼리를 캐시에서 지워 상세가 열릴 때 새로 요청한다(`prefetchQueryQuietly`, 신규). 단, hover 직후 클릭해 상세 화면이 요청을 이어받았으면 지우지 않고 지금처럼 화면이 토스트·에러 화면으로 처리한다 — 지우면 같은 요청이 한 번 더 나가 토스트가 두 번 뜬다. 상세 라우트의 미리 받기는 화면이 곧 붙어 그대로 뒀다. 조용히 + 지우기는 사용자 선택(2026-11-03), 지우는 조건과 근거는 `docs/POST.md` "프리페치", 계획은 [`docs/plans/2026-11-03-error-toast-followups.md`](docs/plans/2026-11-03-error-toast-followups.md) Phase 2([#491](https://github.com/BAECHAN/link-sphere_FE_NEW/issues/491) 3번). (`src/shared/lib/react-query/prefetch-quietly.ts`(신규), `src/entities/post/api/post.queries.ts`, `src/entities/comment/api/comment.queries.ts`, `src/test/utils.tsx`, 테스트 3곳, `docs/POST.md`, `docs/COMMENT.md`)

  </details>

- `shared` 목록 다음 페이지가 실패하면 같은 요청을 반복하지 않고 다시 시도 행을 보여줌
  <details><summary>배경·구현</summary>

  피드·북마크·내 댓글 목록에서 다음 페이지 요청이 실패하면 끝에 머무는 동안 같은 요청을 끝없이 다시 보냈다 — 실패하면 `isFetchingNextPage`가 거짓으로 돌아와 트리거 조건이 다시 참이 되고, 데이터가 있으면 suspense 쿼리도 에러 경계로 던지지 않는다. 429·WAF 차단은 재시도하지 않아 응답이 오는 즉시 또 보냈다(직접 측정: e2e에서 3초 동안 2,027번, 단위 테스트 왕복 30ms에서 1초에 33~34번). 이제 직전 요청이 실패했으면(`failureReason`) 자동으로 받지 않고 스피너 자리에 "더 불러오지 못했어요. [다시 시도]" 행(`LoadMoreError`, 신규)을 둔다. 버튼을 누르거나 재조회가 성공하면 다시 자동으로 받는다. 재조회 중에는 다음 페이지를 기다린다(`!isFetching`) — 다음 페이지 요청이 재조회를 취소하기 때문이다. 북마크 폴더 글은 첫 페이지가 실패해도 "아직 북마크가 없어요."가 보였는데(비 suspense 쿼리라 `data`만 비었다), 피드와 같은 오류 문구로 바꿨다. 행 모양·문구·북마크 표시는 시안 비교 뒤 사용자가 골랐다(2026-11-03). 판정 신호·대안 비교·근거는 `docs/POST.md` "다음 페이지 실패 처리", 계획은 [`docs/plans/2026-11-03-error-toast-followups.md`](docs/plans/2026-11-03-error-toast-followups.md) Phase 1([#491](https://github.com/BAECHAN/link-sphere_FE_NEW/issues/491) 1·2번). (`src/widgets/post/post-list/hooks/usePostList.ts`, `src/widgets/post/post-list/ui/PostList.tsx`, `src/widgets/bookmark/bookmark-post-list/hooks/useBookmarkPostList.ts`, `src/widgets/bookmark/bookmark-post-list/ui/BookmarkPostList.tsx`, `src/widgets/comment/my-comment-list/hooks/useMyCommentList.ts`, `src/widgets/comment/my-comment-list/ui/MyCommentList.tsx`, `src/shared/ui/elements/LoadMoreError.tsx`(신규), `src/shared/config/texts.ts`, `src/test/utils.tsx`, 테스트 3곳(신규), `e2e/list-fetch-failure.spec.ts`(신규), `docs/POST.md`, `docs/BOOKMARK.md`, `docs/COMMENT.md`)

  </details>

- `auth` 가입 요청 중 화면을 떠나려 하면 확인창을 띄우고, 떠난 뒤 결과를 토스트로 알림
  <details><summary>배경·구현</summary>

  회원가입 제출 뒤 응답 전에 하단 "로그인" 링크를 누르면 확인 없이 로그인 화면으로 넘어가 가입이 됐는지 알 수 없었다. 회원가입만 요청 중에 이탈 가드를 일부러 끄고(`!isPending`, "그 사이의 이탈 시도는 거의 없다"는 전제) 가입 성공은 같은 화면의 완료 화면으로만 보여 줬기 때문이다. 이제 게시글 등록·수정과 같은 "저장 요청 중 이탈" 규칙을 따른다 — 요청 중에도 "로그인"·로고·뒤로가기에 확인창이 뜨고(문구는 위 `### Changed`의 "이미 가입을 요청했어요", 새로고침·탭 닫기는 브라우저 기본 경고), 확인창이 떠 있는 동안 가입이 끝나면 확인창이 닫히고 완료 화면이 보인다. "나가기"로 떠난 뒤 가입이 끝나면 옮겨 간 화면에 "가입을 완료했어요. 메일함에서 인증 링크를 확인해주세요." 토스트를 띄우고, 실패는 지금처럼 에러 토스트가 알린다(2026-11-02 사용자 선택). 함께 가입 실패 때 react-hook-form이 다시 던지던 처리되지 않은 rejection을 `onSubmit` 안에서 받게 했다. 동작은 `docs/UNSAVED-CHANGES-GUARD.md` §5 "저장 요청 중 이탈", 계획은 [`docs/plans/2026-11-02-signup-submit-leave-guard.md`](docs/plans/2026-11-02-signup-submit-leave-guard.md). (`src/features/auth/signup/hooks/useSignUp.ts`, `src/features/auth/signup/hooks/useSignUp.guard.test.tsx`(신규), `src/shared/config/texts.ts`, `src/entities/auth/api/auth.queries.ts`, `e2e/signup-unsaved-changes.spec.ts`, `docs/UNSAVED-CHANGES-GUARD.md`)

  </details>

- `auth` 로그인이 풀려도 쓰던 글이 사라지지 않게 그 화면에 두고 로그인 창을 띄움
  <details><summary>배경·구현</summary>

  로그인이 만료되면 로그인 페이지로, 보호 화면(글 등록·수정)에서 다른 탭이 로그아웃하면 피드로 옮겨져 쓰던 글이 확인 없이 사라졌다. 이제 화면을 떠나지 않는다. refresh가 401로 거절되거나 토큰을 실은 요청이 `INVALID_TOKEN`을 받으면(로그인 만료) 그 화면 위에 "로그인이 만료됐어요" 로그인 창을 띄우고, 공개 화면에서 보기만 하던 중이면 닫을 때까지 남는 안내 토스트의 [로그인] 버튼으로 같은 창을 연다. 쓰는 중에 다른 탭이 로그아웃하면 "다른 탭에서 로그아웃했어요" 창을 띄운다(쓰지 않을 때는 전과 같다). 로그인이 풀린 채 그 화면에 남아 있는 동안 쓰던 폼에는 저장을 눌렀든 안 눌렀든 "로그인이 풀렸어요. 로그인한 뒤 저장해 주세요." 안내가 보이고, 같은 계정으로 다시 로그인하면 안내가 사라지고 그 자리에서 이어 쓴다. 로그인 창을 닫은 채 그 화면에서 저장·등록을 누르면 요청을 보내지 않고 같은 로그인 창을 다시 띄운다 — 다섯 폼 모두 댓글·답글 등록과 같은 방식이다(전에는 댓글·답글만 기본 문구 로그인 창, 나머지는 요청을 보내 실패 안내). 글 수정 폼은 다시 불러온 글 값으로 고치던 내용을 덮지 않는다. 로그인이 풀린 채 다른 화면으로 가려 하면 이탈 확인창이 뜬다(전에는 로그아웃 상태에서 검사하지 않았다). 그 자리에 둔 화면에서 다른 계정으로 바뀌면 쓰던 글을 묻지 않고 버린 채 피드로 간다 — 이전 계정의 글이 새 계정 화면에 남지 않게. 보호 화면은 쓰는 중이 아니어도 피드로 간다(남겨 둔 캐시가 이전 계정의 것이다). 평소대로 로그아웃한 뒤 비로그인으로 새로 쓴 글은 다른 계정으로 로그인해도 버리지 않는다. 다른 계정의 쿠키로 갱신이 거절돼(`SESSION_MISMATCH`) 이 탭만 로그아웃할 때도 공개 화면에서 쓰는 중이었으면 같은 처리를 한다. 계정 정보 저장이 로그인 만료로 실패하면 저장하지 못한 닉네임·사진을 이전 값으로 되돌린다. 쓰는 중에 직접 로그아웃하면 [로그아웃] [계속 작성] 확인창을 먼저 띄운다. refresh가 5xx·오프라인으로 실패하면 로그인을 유지한다(전에는 잠깐 끊긴 것만으로 로그아웃됐다). 쓰던 글을 보관했다가 되살리는 안(계획의 Phase 2)은 상황이 너무 많아져 진행하지 않았고, 그 대가로 "나중에 이어 쓰기"는 없고 공용 PC에서는 다른 탭에서 로그아웃해도 쓰던 탭에 글이 로그인 창 뒤로 남는다. 근거·기각한 대안은 `docs/DECISIONS.md` 2026-10-28, 동작은 `docs/AUTH.md` §8-I, 계획은 [`docs/plans/2026-10-28-session-expiry-draft-preservation.md`](docs/plans/2026-10-28-session-expiry-draft-preservation.md) Phase 3·[`docs/plans/2026-10-28-keep-writing-in-place.md`](docs/plans/2026-10-28-keep-writing-in-place.md). (`src/shared/store/auth.store.ts`, `src/shared/utils/auth.util.ts`, `src/shared/api/client.ts`, `src/shared/lib/react-query/config/error-toast.ts`, `src/app/routes/ProtectedRoute.tsx`, `src/app/providers/RouterProvider.tsx`, `src/app/hooks/useLeaveOnMemberChange.ts`(신규), `src/app/routes/layouts/RootLayout.tsx`, `src/shared/hooks/useUnsavedChangesGuard.ts`, `src/shared/store/unsavedChanges.store.ts`, `src/shared/store/loginDialog.store.ts`, `src/widgets/layout/login-dialog/ui/LoginDialog.tsx`·`hooks/useLoginDialog.ts`, `src/widgets/layout/navbar/hooks/useDelayedLogout.ts`, `src/entities/auth/hooks/useAuthEpochSync.ts`, `src/entities/auth/hooks/useAuthGuard.ts`, `src/entities/auth/hooks/useSignedOutNotice.ts`(신규), `src/entities/auth/api/auth.queries.ts`, `src/entities/account/api/account.queries.ts`, 폼 훅 4곳(`useCreatePost`·`useUpdatePost`·`useCreateComment`·`useUpdateComment`), `src/shared/config/texts.ts`, `e2e/session-expired.spec.ts`·`auth-tab-sync.spec.ts`·`logout.spec.ts`)

  </details>

- `shared` 헤더 검색에서 지운 뒤 같은 최근 검색어를 다시 고르면 검색창이 비어 있던 문제
  <details><summary>배경·구현</summary>

  최근 검색어로 검색한 뒤 검색창을 지우고 같은 검색어를 다시 누르면 목록만 닫히고 검색창은 빈 채였다. 검색창은 주소의 `q`가 바뀔 때만 따라 채워지는데 주소가 그대로였기 때문이다. 같은 클릭이 같은 주소를 방문 기록에 한 칸 더 쌓아 뒤로가기를 두 번 눌러야 했다. 이제 최근 검색어를 고르면 검색창을 그 값으로 직접 채우고, 주소가 그대로면 기록을 쌓지 않고 바꿔 쓴다(react-router `<Link>`가 같은 주소에서 하는 것과 같다). 다른 검색어로 바꿀 때는 지금처럼 기록을 쌓아 뒤로가기로 이전 검색어가 돌아온다. 경위는 `docs/SEARCH.md` §10. (`src/widgets/layout/navbar/ui/NavbarSearch.tsx`, `src/widgets/layout/navbar/ui/NavbarSearch.test.tsx`, `docs/SEARCH.md`, [PR #469](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/469))

  </details>

- `shared` 헤더 검색 최근 검색어를 마지막까지 지우면 목록이 열린 채로 남던 문제
  <details><summary>배경·구현</summary>

  드롭다운이 열린 채 마지막 검색어를 지우면(마우스 X, 키보드 모두) 목록은 사라지는데 화면 읽기 도구에는 여전히 "열림"(`aria-expanded=true`)으로 알렸고, 이 상태에서 ↓+Enter를 누르면 검색 제출까지 막혔다. 이제 목록이 실제로 보일 때(열림 상태이면서 최근 검색어가 1개 이상)만 열림으로 알리고, 그때만 목록을 그리고 키를 처리한다. 쓸모없어진 빈 목록 가드와 사실과 다른 주석을 지웠고, 팝업이 grid라는 것을 알리는 `aria-haspopup="grid"`도 입력창에 넣었다(WAI-ARIA APG Combobox 규칙). 경위는 `docs/SEARCH.md` §10. (`src/widgets/layout/navbar/ui/NavbarSearch.tsx`, `src/widgets/layout/navbar/ui/RecentSearchDropdown.tsx`, `src/widgets/layout/navbar/ui/NavbarSearch.test.tsx`, `docs/SEARCH.md`, [PR #470](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/470))

  </details>

- `auth` 운영에서 회원 탈퇴가 실패하던 문제, 탈퇴 요청을 `POST /auth/account/deletion`으로
  <details><summary>배경·구현</summary>

  탈퇴 요청(`DELETE /auth/account`, 비밀번호 본문)이 CloudFront OAC가 Lambda Function URL에 보내는 서명 단계에서 403으로 막혀 앱에 닿지 못했고, 화면에는 일반 실패 토스트가 떴다. 2026-11-02 운영에서 확인한 결과, 본문 있는 DELETE만 막히고 본문 없는 DELETE와 본문 있는 POST·PATCH는 통과했다. BE가 탈퇴를 `POST /auth/account/deletion`으로 옮겨(본문·권한·응답은 그대로) FE도 호출을 바꾸고 생성 스펙을 다시 만들었다. 같은 이유로 BE의 FCM 토큰 해제도 `POST /fcm/token/deletion`으로 옮겼지만 FE는 그 API를 호출하지 않는다(로그아웃은 Firebase `deleteToken`). (`src/entities/account/api/account.api.ts`, `src/shared/config/api.ts`, `src/mocks/handlers/account.handlers.ts`, `src/shared/api/generated/openapi.*`, `docs/FCM-PUSH-NOTIFICATION.md`, [PR #482](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/482))

  </details>

### Removed

- `bookmark` 새 폴더·이름 바꾸기 입력 중 Android 뒤로가기로 입력만 접던 동작을 없앰
  <details><summary>배경·구현</summary>

  2026-11-03·11-04에 넣은 동작이다(위 Fixed의 "Android에서 새 폴더·이름 입력 중 뒤로가기를 누르면 입력만 접힘"). `CloseWatcher` 위에서만 되던 동작인데 그 경로를 없앴고, 히스토리 칸으로 다시 만들면 폴더 선택 창의 칸 위에 칸이 하나 더 쌓인다. 없애기로 한 것은 사용자 선택이다(2026-11-10). 이제 Android도 데스크톱·iOS와 같다 — 폴더 선택 창 안에서 새 폴더 이름을 쓰다 뒤로가기를 누르면 창이 닫히고(쓰던 이름은 사라진다), 북마크 페이지에서 새 폴더·이름 바꾸기 입력 중 뒤로가기를 누르면 페이지가 뒤로 간다. Esc와 취소 버튼은 그대로 입력만 접는다. (`src/shared/hooks/useBackClosableOverlay.ts`, `src/features/bookmark/select/hooks/useNewFolderInput.ts`, `src/features/bookmark/select/hooks/useNewFolderInput.test.ts`, `src/features/bookmark/select/ui/BookmarkFolderSelectDialog.tsx`, `src/features/bookmark/rename/hooks/useRenameBookmarkFolder.ts`, `src/widgets/bookmark/folder-nav/hooks/useFolderSidebar.ts`, `src/widgets/bookmark/folder-nav/hooks/useMobileFolderList.ts`, `e2e/bookmark-inline-input-back.mobile.spec.ts`(삭제), `e2e/bookmark-folder-dialog.mobile.spec.ts`, `docs/BOOKMARK.md`, [PR #592](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/592))

  </details>

- `bookmark` 북마크 정렬에서 조회수순을 없앰
  <details><summary>배경·구현</summary>

  사용자 결정이다(`docs/DECISIONS.md` 2026-11-05). 옛 링크의 `?sort=views`는 최신순으로 돌아간다.

  </details>

### Security

- `shared` React Router를 6.30.6으로 올려 열린 리다이렉트 권고 2건을 막음
  <details><summary>배경·구현</summary>

  `pnpm audit --prod`가 설치본 `react-router-dom`·`react-router` 6.30.3과 `@remix-run/router` 1.23.2에 열린 리다이렉트 권고를 보고했다 — "열린 리다이렉트로 이어지는 XSS"([GHSA-jjmj-jmhj-qwj2](https://github.com/advisories/GHSA-jjmj-jmhj-qwj2), 6.30.6에서 수정)와 "`//`로 시작하는 경로가 다른 출처로 해석되는 리다이렉트"([GHSA-2j2x-hqr9-3h42](https://github.com/advisories/GHSA-2j2x-hqr9-3h42), `react-router` 6.30.4·`@remix-run/router` 1.23.3에서 수정). 같은 6.x 패치라 `react-router-dom`을 `^6.30.6`으로 올렸다(`react-router` 6.30.6, `@remix-run/router` 1.23.4가 따라온다). `navigate`·`<Link to>`·`<Navigate to>`의 이동 대상은 대부분 `ROUTES_PATHS` 상수다. 변수인 곳은 지금 주소로 되돌아가는 경우(`ProtectedRoute`의 로그인 뒤 복귀, 오버레이 칸), 앱이 넣은 history state(`GuestGuard`), 서버가 보낸 알림의 글 id(`useFcmForegroundMessage`)뿐이다. 보호 경로는 모두 고정된 앞부분(`/post`·`/bookmark` 등)으로 시작해 `//`·`/\`로 시작하는 주소가 될 수 없다. 6.30.5가 경고한 "`navigate()`로 외부 도메인에 가는 경우"도 없었다. 운영 의존성 감사는 8건에서 5건이 됐다. 남은 React Router 권고 2건 중 백슬래시 경로 권고([GHSA-wrjc-x8rr-h8h6](https://github.com/advisories/GHSA-wrjc-x8rr-h8h6))는 7.18.0에서만 고쳐지고, 다른 하나([GHSA-337j-9hxr-rhxg](https://github.com/advisories/GHSA-337j-9hxr-rhxg))는 SSR 전용이다(이 앱은 SSR을 쓰지 않음). (`package.json`, `pnpm-lock.yaml`, [PR #607](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/607))

  </details>

- `infra` Storybook을 운영 도메인에서 떼어 GitHub Pages로 옮기고 옛 주소는 404로
  <details><summary>배경·구현</summary>

  Storybook 정적 빌드가 `https://linksphere.click/storybook/`(같은 S3 버킷의 `storybook/` 접두사)에서 돌았다. 같은 출처에서 도는 스크립트는 refresh 쿠키(`__Host-refreshToken`, `Path=/`)를 붙여 `/api/auth/refresh`를 부르고 응답의 access token을 읽을 수 있어, Storybook이나 그 npm 의존성이 오염되면 방문자의 세션을 빼앗길 수 있었다. 이제 Storybook은 이 저장소의 GitHub Pages(https://baechan.github.io/link-sphere_FE_NEW/storybook/)에 올린다. 저장소 Pages 사이트는 하나라 문서마다 하위 경로를 쓰고, 루트 첫 화면(`pages-site/index.html`)은 FE·BE 저장소 Pages의 문서(Storybook, BE API 문서)를 카드로 함께 보여 준다 — 바로 넘기던 첫 화면을 시안 비교 후 바꿨고, 루트에 Storybook이 있던 10-30 첫 배포 때의 링크(`?path=…`)는 넘기지 않는다(2026-10-31 사용자 결정). `github.io`는 Public Suffix List에 있어 운영 도메인과 다른 사이트라 Lax 쿠키가 붙지 않는다. `deploy.yml`의 `storybook/` 제외를 지워 남은 S3 객체는 다음 배포의 `--delete`가 지우고, CloudFront Function `spa-fallback`의 `/storybook` 분기를 지워 옛 주소는 앱 404 페이지(상태 404)가 된다(사용자 결정). 배포 감시 훅의 워크플로 이름 목록도 새 이름(`Storybook Deploy (GitHub Pages)`, BE `API Docs Deploy (GitHub Pages)`)으로 맞췄다. 비교한 대안(서브도메인·302·안내 페이지)은 `docs/DECISIONS.md` 2026-10-30 항목, 계획은 [`docs/plans/2026-10-30-docs-to-github-pages.md`](docs/plans/2026-10-30-docs-to-github-pages.md). (`.github/workflows/deploy-storybook.yml`, `.github/workflows/deploy.yml`, `infra/cloudfront-functions/spa-fallback.js`, `infra/cloudfront/snapshot.json`, `src/app/routes/cloudfront-functions.test.ts`, `.claude/scripts/verify-deploy.mjs`, `.claude/hooks/deploy-verify.test.mjs`, `scripts/lib/prune-assets.js`, `docs/DEPLOY.md`, `docs/DECISIONS.md`, `docs/FCM-PUSH-NOTIFICATION.md`, `README.md`, `pages-site/index.html`, [PR #459](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/459), [PR #460](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/460), [PR #465](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/465))

  </details>

### Notes

- BE API 의존: `link-sphere_BE_NEW` [PR #194](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/194) 필요(`POST /post/{id}/view` 응답 `data`가 빈 객체에서 `{ viewCount }`로 바뀌고, 같은 회원·IP는 UTC 하루에 한 번만 센다). **배포 순서: BE 먼저 → FE** — FE를 먼저 올리면 상세 조회수가 0으로 보인다. 그 사이에는 다시 본 글만 화면에 1 많게 보이고 DB는 맞다. 되돌릴 때는 FE 먼저.
- BE API 의존: `link-sphere_BE_NEW` [PR #159](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/159) 필요(`POST /post/{id}/view` 신규, `GET /post/{id}`는 조회수를 올리지 않음). **배포 순서: BE 먼저 → FE 바로** — 그 사이에는 조회가 안 세지고 에러는 없다.
- BE API 의존: `link-sphere_BE_NEW` [PR #158](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/158) 필요(글·댓글·답글 등록과 메일 요청 2개에 `Idempotency-Key` 필수, 같은 키면 처음 결과). **배포 순서: 헤더를 싣는 FE(#535) 먼저 → SQL → BE → 재전송을 켜는 FE** — 헤더 FE 배포 전에 열린 탭은 BE 필수화 뒤 등록이 400으로 실패하고 새로고침하면 회복한다. BE 전에 재전송을 켜면 글·댓글이 2개 생긴다.
- BE API 의존: `link-sphere_BE_NEW` [PR #154](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/154) 필요(회원 탈퇴 `DELETE /auth/account` → `POST /auth/account/deletion`). **배포 순서: BE 먼저** — 구버전 BE에는 새 경로가 없어 탈퇴가 실패한다. 운영에서는 옛 호출도 이미 CloudFront에서 403이라, BE를 먼저 배포하는 동안 새로 깨지는 것은 없다.

## [0.20.0] - 2026-10-28

### Added

- `bookmark` 폴더 화면 제목 옆 연필로 그 자리에서 폴더 이름 바꾸기
  <details><summary>배경·구현</summary>

  폴더를 연 채로 이름을 바꾸려면 사이드바나 폴더 목록으로 돌아가 ⋮ 메뉴를 열어야 했다(2026-10-27 요청). 실제 폴더 화면의 제목 바로 뒤에 연필 버튼을 두고, 누르면 지금 이름이 든 입력이 열린다. Enter·바깥 클릭은 저장, Esc는 취소, 15자를 넘으면 입력 아래 이유를 보여 주고 닫지 않는다 — 사이드바·카드와 같은 훅이라 동작이 같고, 저장하면 세 곳이 함께 바뀐다. 전체·미분류에는 연필이 없다. 편집 입력은 모바일은 카드와 같은 기본 크기(칸이 좁아 제목 크기로는 긴 이름 앞이 잘린다), 데스크톱은 제목 크기 그대로다(두 안을 나란히 비교 후 사용자 선택). 근거는 연필보다 ⋮ 메뉴 쪽이었으나(Pinterest·NN/g) 사용자가 보고 연필을 골랐다. 이름 바꾸기 로직은 `useFolderActions`(widgets)에서 features로 옮겨 제목과 사이드바·카드가 같이 쓰고, 편집을 열 때 입력값을 지금 이름으로 다시 맞춰 한쪽에서 바꾼 뒤 다른 쪽을 열면 옛 이름이 뜨던 경우를 막는다. 연필은 다른 화면에서도 쓰도록 공용 `EditButton`으로 만들었다. 동작·근거는 `docs/BOOKMARK.md` §5 "폴더 화면에서 이름 바꾸기", 계획은 `docs/plans/2026-10-28-bookmark-folder-title-rename-sort-icon.md`. (`features/bookmark/rename/hooks/useRenameBookmarkFolder.ts`(신규), `features/bookmark/rename/ui/BookmarkFolderTitle.tsx`(신규), `shared/ui/elements/EditButton.tsx`(신규), `widgets/bookmark/folder-tree/hooks/useFolderActions.ts`, `pages/bookmark/BookmarkPage.tsx`, `pages/bookmark/hooks/useBookmarkPage.ts`, `e2e/bookmark-folder-title-rename.spec.ts`·`.mobile.spec.ts`(신규), [PR #440](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/440))

  </details>

- `bookmark` 모바일 폴더 화면 정렬을 ↕ 아이콘으로 줄이고 기본값이 아니면 점 표시
  <details><summary>배경·구현</summary>

  모바일 정렬 칸(128px)이 제목과 같은 줄을 차지해 15자 이름이 360px 폰에서 3줄까지 됐다. 정렬을 아래 줄로 내리지 않고 같은 줄에 두기로 해(2026-10-28 사용자 결정), 글자 없이 ↕ 아이콘만 있는 32px 버튼으로 바꿨다. 최신 북마크순이 아니면 아이콘 오른쪽 위에 점을 찍고, 누르면 같은 목록이 버튼 오른쪽 끝에 맞춰 열리며 고른 항목에 체크가 붙는다. 화면 읽기 프로그램용 버튼 이름에 지금 정렬을 넣는다("북마크 정렬 기준 선택, 지금 제목순"). 지금 정렬을 글자로 보여 주라는 지침(GitLab Pajamas·Apple HIG·NN/g)과 다른 결정이라 근거와 함께 남겼다. 공용 `SelectTrigger`에 ▾를 숨기는 `hideIcon`(기본 false)을 더했고, 데스크톱 정렬은 그대로다. 동작·근거는 `docs/BOOKMARK.md` §5 "모바일 정렬 아이콘". (`pages/bookmark/BookmarkPage.tsx`, `shared/ui/atoms/select.tsx`·`select.stories.tsx`, `shared/config/texts.ts`, `e2e/bookmark-sort-icon.mobile.spec.ts`(신규), [PR #440](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/440))

  </details>

- `bookmark` 자주 보는 폴더를 고정해 내 폴더 맨 위로 올리기
  <details><summary>배경·구현</summary>

  "최근 저장한 폴더"는 3개까지라, 예전에 쓰던 폴더를 바로 열고 싶을 때는 내 폴더 목록에서 찾아야 했다(2026-10-26 요청). 사이드바 행·모바일 카드의 ⋮ 메뉴 맨 앞 "고정"/"고정 해제"로 고르면 그 폴더가 내 폴더 맨 위로 먼저 고정한 순서대로 올라가고, 해제하면 원래 자리로 돌아간다. 고정한 폴더만 모은 별도 구획을 두는 안은 같은 폴더가 두 번 나와 기각했다(2026-10-27 사용자 결정). 고정 상태는 서버(`PUT`/`DELETE /bookmark/folders/{id}/pin`, BE #127)에 저장해 모바일과 PC가 같은 순서를 본다. 저장 다이얼로그(카드 저장·글 등록)의 내 폴더도 같은 순서이고, 여기서는 보여 주기만 한다. 고정한 폴더는 행 왼쪽 북마크 아이콘 자리에 핀이 붙어 이름 칸이 줄지 않는다. 최근 구획은 고정과 상관없이 원래 규칙으로 고른다. 고정·해제한 행이 화면 밖으로 옮겨 갈 수 있어 성공 토스트("{이름} 폴더를 고정했어요.")를 띄우고, 실패하면 되돌린 뒤 목록을 다시 받고 실패 토스트를 띄운다. ⋮ 메뉴에서 고르면 메뉴가 다 닫힌 뒤 요청을 보내고, 화면은 옮겨 간 폴더로 부드럽게 따라간다 — 바로 보내면 닫히던 메뉴가 옮겨 간 행을 따라가 "고정 해제"로 바뀐 채 사라졌다(세 안을 녹화해 비교, `docs/BOOKMARK.md` §5·§10). 연타는 같은 폴더의 요청을 한 줄로 보내 마지막 요청으로 확정한다(`docs/FE-ARCHITECTURE.md` §11). 근거·기각한 대안은 `docs/DECISIONS.md` 2026-10-26, 동작은 `docs/BOOKMARK.md` §5 "고정 — 내 폴더 맨 위로", 계획은 `docs/plans/2026-10-26-bookmark-folder-pin.md`·`docs/plans/2026-10-27-bookmark-folder-pin-in-my-folders.md`. (`entities/bookmark/folder/api/bookmark-folder.{api,keys,queries}.ts`, `entities/bookmark/folder/utils/bookmark-folder.util.ts`, `entities/bookmark/folder/model/bookmark-folder.{dto,schema}.ts`, `widgets/bookmark/folder-tree/hooks/useFolderSections.ts`·`useFolderActions.ts`·`useFollowFocusOnReorder.ts`, `shared/ui/elements/HoverKebabMenu.tsx`, `widgets/bookmark/folder-tree/ui/FolderTree.tsx`·`MobileFolderList.tsx`, `features/bookmark/select/hooks/useBookmarkFolderSelect.ts`, `features/bookmark/select/ui/BookmarkFolderSelectDialog.tsx`, `shared/config/api.ts`, `shared/config/texts.ts`, `shared/api/generated/openapi.{json,gen.ts}`, `mocks/handlers/bookmark-folder.handlers.ts`, [PR #430](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/430))

  </details>

- `post` 게시글 상세에서 브라우저 탭 제목을 글 제목으로 표시
  <details><summary>배경·구현</summary>

  지금까지는 모든 페이지의 탭 제목이 `Link Sphere`라 상세를 여러 탭으로 열면 구분되지 않았고, 방문 기록·북마크 이름도 모두 같았다. 상세가 떠 있는 동안 탭 제목을 `{글 제목} - Link Sphere`로 바꾸고, 상세를 떠나면 원래 제목으로 되돌린다. 설치본 react-dom 18.3.1은 컴포넌트에서 렌더한 `<title>`을 head로 올려 주지 않아(React 19부터, [React 19](https://react.dev/blog/2024/12/05/react-19)) effect로 `document.title`을 바꾼다. 404 안내 화면은 기본 제목 그대로다. 화면이 뜬 뒤 바꾸는 값이라 카카오톡·슬랙 링크 미리보기에는 쓰이지 않는다. (`src/pages/post/hooks/usePostDetail.ts`, `src/shared/config/texts.ts`, `src/pages/post/PostDetailPage.test.tsx`, `docs/POST.md`, [PR #422](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/422))

  </details>

- `shared` 검색 결과에 보일 사이트 설명(meta description) 추가
  <details><summary>배경·구현</summary>

  `index.html`에 charset·viewport·title만 있어 검색 결과에 보일 설명이 없었고, Lighthouse SEO도 `meta-description` 감사(가중치 1)로 감점했다. 설치본 Lighthouse 12.6.1의 이 감사는 태그가 있고 내용이 비어 있지 않은지만 본다(`core/audits/seo/meta-description.js`). 문구는 "유용한 아티클과 리소스 링크를 공유하고, 다른 사람이 모은 링크를 발견하는 소셜 플랫폼이에요."로 정했다. SPA라 모든 경로에 같은 문구가 붙고, 게시글별 설명은 런타임에 태그를 바꾸는 장치가 따로 필요해 이번 범위에서 뺐다. (`index.html`, [PR #420](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/420))

  </details>

- `post` 필터를 바꾼 뒤 응답이 늦으면 이전 목록을 흐리게 하고 "불러오는 중" 표시
  <details><summary>배경·구현</summary>

  칩·검색어·카드 배지로 조건을 바꾸면 주소는 바로 바뀌지만 목록은 새 응답이 올 때까지 이전 결과를 그대로 보여줘, "URL은 바뀌었는데 결과가 그대로"로 읽혔다(2026-10-14 제보). 응답이 0.5초(`LOADING_INDICATOR_DELAY_MS`, 스켈레톤과 같은 값) 넘게 늦으면 이전 목록을 `bg-background/60`으로 덮고 "결과를 불러오는 중이에요." 알약을 navbar 바로 아래에 띄운다(덮개가 떠 있는 동안 이전 카드는 눌리지 않는다). "적용 중"은 라우터의 최신 위치(`RouterEvents.onNavigate`)와 React가 커밋한 위치의 쿼리가 다를 때다. 필터 카드 스피너(A1)와 비교한 미리보기에서 사용자가 골랐고, [NN/g](https://www.nngroup.com/articles/applying-filters/)가 효과적인 패싯 내비게이션은 _"결과 목록을 흐리게 하고 진행 표시를 보여준다"_ (번역, 일부)고 쓴 것이 근거다. 봇 글 숨기기 스위치는 URL을 바꾸지 않아 처음엔 대상이 아니었고, PR #402부터 같은 표시를 띄운다(아래 Fixed "봇 글 숨기기를 바꿀 때" 항목). 근거·기각한 안은 `docs/DECISIONS.md` 2026-10-15, 설명은 `docs/SEARCH.md` §5. (`router-events.ts`, `usePostList.ts`, `PostList.tsx`, `texts.ts`, `PostList.test.tsx`, [PR #390](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/390))

  </details>

- `post` 피드 범위 필터에 "좋아요한" 칩을 추가해 좋아요한 글만 보기
  <details><summary>배경·구현</summary>

  좋아요한 글을 다시 찾을 방법이 앱에 없었다. "내 댓글"을 좋아요·북마크까지 담는 "내 활동" 페이지로 넓히는 안(종류별 탭, 한 목록에 섞는 타임라인)과 비교해, 기존 "북마크한"·"내가 작성한" 칩과 같은 방식의 칩 하나로 정했다(2026-10-14 사용자 결정). 켜면 URL `filter`에 `isLiked`가 붙고 BE `GET /post?filter=isLiked`가 내가 좋아요한 글만 돌려준다. 다른 칩과 AND로 묶이고 "조건 N개"·초기화에도 잡힌다. 자리는 "북마크한" 바로 뒤, 켜진 색은 좋아요 버튼과 같은 `destructive`다(시안 비교 후 사용자 선택). 정렬은 피드와 같은 글 작성순이고, 이 칩을 켠 목록에서 좋아요를 취소해도 카드는 하트만 꺼진 채 남았다가 다음 재조회 때 빠진다("북마크한"과 같은 동작). (`widgets/post/post-list/ui/PostListSearch.tsx`, `widgets/post/post-list/hooks/usePostListSearch.ts`, `shared/config/texts.ts`, 계획 `docs/plans/2026-10-14-liked-filter-chip.md`, [PR #382](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/382))

  </details>

- `auth` 한 탭의 로그인·로그아웃을 다른 탭과 뒤로가기 복원 화면에도 반영
  <details><summary>배경·구현</summary>

  액세스 토큰이 탭 메모리에만 있어, 한 탭에서 로그아웃해도 다른 탭은 다음 인증 요청에서 401을 받을 때까지 로그인 화면 그대로였다. 또 HTML을 `no-cache`로 바꿔 뒤로가기를 bfcache로 즉시 복원하려면(캐시 전략 후속, 2026-10-14 사용자 결정), 로그아웃 뒤 뒤로가기로 이전 화면이 메모리째 돌아오는 것을 막아야 한다 — 지금은 HTML이 `no-store`라 Chrome이 쿠키가 바뀐 페이지를 bfcache에서 내보내 막아 준다. 명시적 로그인·로그아웃·탈퇴 때만 바뀌는 "인증 세대" 값(`in:`/`out:` + UUID)을 localStorage에 쓰고, 다른 탭의 storage 이벤트·탭 복귀·bfcache 복원 때 이 탭이 알던 값과 비교해 다르면 이 탭만 로그아웃 처리(보호 경로면 `/post`)한 뒤 다른 탭이 로그인했으면 쿠키로 세션을 받아들인다. 새로고침하지 않아 작성 중인 폼의 이탈 확인창이 뜨지 않고, 열려 있던 로그인 모달의 "로그인 후 할 일"은 버린다. 토큰 갱신·갱신 실패에서는 세대를 바꾸지 않아 한 탭의 네트워크 오류가 모든 탭을 로그아웃시키지 않는다. 검증: bfcache를 켠 Chromium에서 로그인 상태 페이지(`/bookmark`)도 bfcache에 들어갔고, 다른 탭 로그아웃·계정 변경 뒤 뒤로가기에서 이전 화면이 30fps 녹화로 한 프레임도 보이지 않았다. 계획 `docs/plans/2026-10-14-cache-strategy-followups.md`, 설명 `docs/AUTH.md` §8-H. (`auth-epoch.util.ts`·`useAuthEpochSync.ts`·`e2e/auth-tab-sync.spec.ts`(신규), `auth.store.ts`, `auth.util.ts`, `auth.keys.ts`, `auth.queries.ts`, `account.queries.ts`, `AuthProvider.tsx`, [PR #376](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/376))

  </details>

### Changed

- `shared` 세로 태블릿(48~64rem)에서 사이드바를 레일로 접고 피드를 2열로
  <details><summary>배경·구현</summary>

  갤럭시 탭 S6 Lite를 세로로 들면(약 800px 추정) 데스크톱 배치라 사이드바가 펼친 채(240px) 시작하고 카드 최소 폭이 330px이라 피드가 1열이었다(2026-10-28 제보). 48~64rem에서는 사이드바를 이미 있던 레일(80px, 아이콘과 작은 이름)로 시작하고, 화면을 돌리는 등 폭이 64rem을 넘나들면 그 폭의 기본값(넓으면 펼침, 좁으면 레일)으로 다시 맞춘다 — 가로로 연 뒤 세로로 돌리면 펼친 채 남아 다시 1열이 되기 때문이다. ⌘B로 바꾼 상태는 경계를 넘기 전까지 유지된다. 카드 최소 폭은 목록 카드에서 조회수를 빼고(상세에는 그대로) 좋아요·댓글·조회수를 1.2천·5.7만처럼 줄여 써(`Intl.NumberFormat` ko-KR compact) 330에서 292로 낮췄다(직접 측정 291 + 여유 1, 최악값 999만). 그래서 800에서 2열(카드 약 328px)이 되고, 레일 기준 2열 조건은 뷰포트 728px 이상이다. 대가로 데스크톱 1280(사이드바 펼침)은 2열에서 3열이 되고(3열 경계 1326 → 1212), 1000 이상은 정확한 숫자가 안 보이며, 데스크톱에서 접어 둔 사이드바가 창을 1024 아래로 줄였다 늘리면 다시 펼쳐진다. 하단 탭바를 64rem까지 넓히는 안, 사이드바를 숨기는 안, 최소 폭 250(공유 버튼까지 빼기)은 실제 앱을 띄운 시안을 나란히 보고 기각했다. 근거는 `docs/DECISIONS.md` 2026-10-28, 계획과 측정 절차는 `docs/plans/2026-10-28-tablet-width-rail.md`. (`shared/config/const.ts`, `shared/store/sidebar.store.ts`, `widgets/layout/sidebar/ui/Sidebar.tsx`, `shared/utils/number.util.ts`(신규), `features/post/like/ui/LikePostButton.tsx`, `widgets/post/post-card/ui/PostCard.tsx`, `widgets/post/post-card/config/post-card-grid.const.ts`, `e2e/post-card-footer-layout.spec.ts`, `e2e/bookmark-card-footer-layout.spec.ts`, `.claude/skills/responsive-ux/SKILL.md`, [PR #443](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/443))

  </details>

- `shared` 앱 시작 스크립트가 쓰지 않는 zod를 기다리지 않고 시작함
  <details><summary>배경·구현</summary>

  `shared/types/common.type.ts`는 에러 클래스 때문에 진입 청크에 들어 있는데, 여기 있던 쓰이지 않는 zod 스키마 하나 때문에 진입 청크가 `zod-vendor`를 정적으로 import했다. 그래서 앱은 zod(brotli 11.35KB)를 다 받은 뒤에야 시작했다. 스키마를 지우고 같은 모양의 타입만 남겼다. 첫 로딩 JS(진입 + modulepreload, brotli)는 188.16KB에서 176.75KB가 됐다. 받는 총량은 같다 — 로그인 창이 첫 렌더에서 zod를 함께 받는다. 로컬 Lighthouse로 `/post`·상세를 main과 번갈아 5라운드씩 잰 차이는 모두 노이즈 범위였다 — devtools 방식에서는 두 페이지 모두 빠른 쪽으로 일관됐고, simulate 방식에서는 차이가 없었다. `vite.config.ts`와 `docs/PERFORMANCE.md`의 "entities 응답 스키마 검증에 쓰여서"라는 이유도 틀려 고쳤다. 같은 계획에서 로그인 창을 처음 열 때 받게 바꾸는 안도 재 봤는데, LCP가 빨라진 측정이 없고 Lighthouse devtools에서는 늦어져 되돌렸다(2026-10-28 사용자 결정). 측정은 `docs/PERFORMANCE.md` "첫 로딩 JS", 계획은 `docs/plans/2026-10-27-first-load-js.md`. (`shared/types/common.type.ts`, `vite.config.ts`, `docs/PERFORMANCE.md`, `docs/FCM-PUSH-NOTIFICATION.md`, [PR #442](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/442))

  </details>

- `bookmark` 폴더 이름을 사이드바·모바일 카드에서 2줄까지 보이고 넘치면 말줄임
  <details><summary>배경·구현</summary>

  15자 줄바꿈(#424) 뒤로 이름이 1~3줄이 되면서 높이가 들쭉날쭉했다. 360px 폰에서 모바일 카드는 줄마다 114·134px로 달랐고 같은 줄 두 카드의 개수 숫자 위치도 65·85px로 어긋났으며, 데스크톱 사이드바 행은 36·56·76px였다. 3줄은 "JS 프론트엔드성능최적화자료"처럼 짧은 어절 뒤에 칸보다 긴 어절이 붙을 때 생긴다. 실제 화면에 덧입힌 시안을 나란히 보고 사용자가 골랐다 — 모바일 카드는 늘 2줄 자리를 비워 두고 넘치면 말줄임해 카드 높이·개수 위치를 모두 114px·85px로 맞췄고("새 폴더" 카드도 같은 높이), 사이드바는 2줄에서 말줄임만 해 76px 행을 없앴다(행 36·56px). 툴팁은 달지 않았고(사용자 결정), 전체 이름은 폴더를 열면 제목에 그대로 나온다. 긴 이름만 글씨를 줄이는 안은 12px로도 3줄이 남고, 사이드바에서는 그려진 뒤 줄 수를 재는 코드가 필요한 데다(폴더 500개·CPU 4배 감속에서 44.9ms 추가, 직접 측정) 선례를 찾지 못해 기각했다. 근거·대안 비교는 `docs/BOOKMARK.md` §5 "폴더 이름 줄 수". (`FolderTree.tsx`, `MobileFolderList.tsx`, `e2e/bookmark-folder-name.spec.ts`, `e2e/bookmark-folder-name.mobile.spec.ts`, `docs/BOOKMARK.md`, [PR #436](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/436))

  </details>

- `comment` 데스크톱 글 상세의 우하단 버튼을 "댓글 쓰기로 이동"에서 맨 위로로 바꿈
  <details><summary>배경·구현</summary>

  상세에는 맨 위로 버튼이 없었고, 데스크톱 우하단에는 댓글 작성 폼으로 가는 플로팅 버튼(`ScrollToCommentFormButton`)이 있었다. 긴 글·댓글을 읽은 뒤 위로 돌아갈 수단을 더하려고 서비스 11곳(네이버·다음 뉴스, velog, dev.to, 브런치, 티스토리, 네이버 블로그, Medium 등)을 조사해 보니 플로팅 버튼 둘을 쌓은 곳은 없었고, Material Design 3 FAB 가이드도 한 화면에 FAB를 여러 개 두지 말라고 한다. 쌓기·지금처럼·모바일에도 ↑까지 실제 화면 미리보기로 비교해 사용자가 골랐다 — 데스크톱은 그 자리를 맨 위로 하나로 바꾸고, 모바일은 하단 댓글 바가 있어 두지 않는다(미리보기에서 ↑가 마지막 댓글의 "삭제" 버튼을 가렸다). 댓글 폼으로는 본문 아래 💬(댓글 수) 버튼으로 간다. 그래서 댓글을 한참 읽다가 폼으로 가는 동작은 한 번에서 두 번(↑ 뒤 💬)이 됐다. 상세에서만 `max-md:hidden`으로 감싸 폭 경계를 버튼 자리(`bottom-20 md:bottom-6`)와 같은 Tailwind `md`로 맞췄다. 근거·대안 비교는 `docs/COMMENT.md` "맨 위로 버튼". (`AppLayout.tsx`·`AppLayout.test.tsx`, `CommentList.tsx`, `ScrollToCommentFormButton.tsx`·`.test.tsx`·`.stories.tsx`(삭제), `texts.ts`, `e2e/scroll-to-top-detail.spec.ts`·`e2e/scroll-to-top-detail.mobile.spec.ts`(신규), `docs/COMMENT.md`, `docs/FE-ARCHITECTURE.md`, `docs/TESTING.md`, `.claude/skills/responsive-ux/SKILL.md`, `.claude/skills/motion-ux/SKILL.md`, [PR #431](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/431))

  </details>

- `bookmark` 폴더 이름을 15자로 제한하고, 잘리지 않게 줄바꿈해 보여 줌
  <details><summary>배경·구현</summary>

  폴더 이름은 사이드바·모바일 카드·폴더 제목·폴더 선택 창에서 한 줄 말줄임이라, "자바스크립트 심화 학습 자료"(14자)가 "자바스크립트 심화…"로 잘렸다. 한글·영문·공백은 폭이 달라 글자 수만으로는 화면 폭을 맞출 수 없다(Pretendard 14px 실측: 한글 12.1px, 영문 소문자 평균 7.1px, 공백 3.5px). 네 안(한 줄 8자, 한 줄 화면 폭, 줄바꿈 15자, 그대로)을 실제 폭으로 그린 미리보기에서 사용자가 줄바꿈 15자를 골랐다. 이제 이름은 말줄임 없이 어절 단위로 줄바꿈되고(가장 좁은 360px 폰 카드에서 보통 2줄), 16자부터는 입력 바로 아래에 "폴더 이름은 15자까지 쓸 수 있어요. (지금 N자)"를 띄우고 생성을 막는다. 이름 변경은 넘친 채 바깥을 눌러도 닫히지 않는다. 글자 수는 BE처럼 앞뒤 공백을 뺀 코드포인트로 센다. 이미 15자를 넘는 이름은 그대로 남고 여러 줄로 보인다. 글쓰기 화면의 폴더 요약(여러 이름을 쉼표로 이은 한 줄)은 말줄임을 유지한다. 근거·실측은 `docs/BOOKMARK.md` §5 "폴더 이름 길이". (`bookmark-folder.const.ts`, `bookmark-folder.util.ts`, `useCreateFolderForm.ts`, `useFolderActions.ts`, `useFolderTree.ts`, `useMobileFolderList.ts`, `useBookmarkFolderSelect.ts`, `FolderTree.tsx`, `MobileFolderList.tsx`, `BookmarkFolderSelectDialog.tsx`, `BookmarkPage.tsx`, `texts.ts`, `e2e/bookmark-folder-name.spec.ts`, `e2e/bookmark-folder-name.mobile.spec.ts`, [PR #424](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/424))

  </details>

- `shared` 첫 로딩에 미리 받는 폰트 조각을 19개에서 5개로 줄임
  <details><summary>배경·구현</summary>

  `index.html`이 Pretendard dynamic-subset 조각 19개를 preload했는데, 이 목록은 최근 게시글 300개의 글자 합집합이라 첫 화면에 안 쓰는 조각까지 받았다. 운영 HTML의 preload를 지우고 공개 페이지 4개를 데스크톱·모바일로 열어 보니 19개 중 7개는 어느 페이지도 요청하지 않았고, 8개 조합이 모두 요청한 조각은 87~91번 5개였다. 같은 빌드에서 preload만 바꾼 사본으로 Lighthouse simulate·devtools 두 방식을 번갈아 잰 결과, 5개(M)는 8개 조합 어디서도 19개보다 나빠지지 않았고 모바일 LCP가 1.5~2.1초 빨라졌다. preload를 모두 뺀 안(D)은 simulate에서 FCP가 0.12~0.45초 늦어져 뺐다. 필름스트립·첫 방문 영상을 비교한 뒤 사용자가 골랐다. 합집합 계산 스크립트는 기준이 달라 지웠고, 다시 고르는 절차는 `docs/PERFORMANCE.md` "폰트 preload 유지보수"에 적었다. 계획 `docs/plans/2026-10-26-lcp-prefetch-font-preload.md`. (`index.html`, `scripts/compute-font-preload-chunks.js`(삭제), `docs/PERFORMANCE.md`, `docs/DEPLOY.md`, `docs/CACHE-STRATEGY.md`, `.claude/skills/design-tokens/SKILL.md`, [PR #425](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/425))

  </details>

- `post` 피드·상세 데이터를 페이지 코드와 함께 요청하고 상세 썸네일을 먼저 받음
  <details><summary>배경·구현</summary>

  피드·상세의 LCP 요소인 og 썸네일은 주소가 게시글 응답에 있는데, 게시글 요청이 lazy 페이지 청크가 도착해 렌더된 뒤에야 나가 청크 → API → 썸네일이 차례로 이어졌다. 운영에서 직접 잰 요청 시작은 `/post` 목록이 모바일 5,273ms·데스크톱 338ms로, 라우트에서 미리 받는 카테고리(4,734ms·241ms)보다 늦었다. 피드 라우트(`PostFeedRoute`)와 새 상세 라우트(`PostDetailRoute`)가 페이지 청크를 요청하는 같은 렌더에서 목록 첫 페이지·상세·댓글을 `usePrefetchInfiniteQuery`/`usePrefetchQuery`로 요청하고, 청크 안의 suspense 쿼리는 진행 중인 그 요청을 이어받아 다시 요청하지 않는다. 키와 요청 옵션이 어긋나지 않도록 목록·상세 옵션 묶음(`postListInfiniteOptions`·`postDetailQueryOptions`, 상세의 `retry: false` 포함)과 목록 조건 계산(`toPostListPayload`)을 미리 받기와 화면이 함께 쓴다. 상세 댓글 미리 받기는 페이지(`usePostDetailPrefetch`)에서 라우트로 옮겼다. 상세 카드 썸네일은 `loading="lazy"`였던 것을 목록 첫 행처럼 `eager` + `fetchPriority="high"`로 바꿨다. 측정과 근거는 `docs/PERFORMANCE.md` "LCP 데이터 요청 시점"·`docs/SEARCH.md` §10, 계획은 `docs/plans/2026-10-26-lcp-prefetch-font-preload.md`. (`app/routes/index.tsx`, `entities/post/api/post.queries.ts`, `widgets/post/post-list/hooks/usePostFeedPrefetch.ts`(신규), `widgets/post/post-list/utils/post-list-payload.ts`(신규), `widgets/post/post-list/hooks/usePostList.ts`, `pages/post/PostDetailPage.tsx`, `pages/post/hooks/usePostDetail.ts`, `e2e/post-route-prefetch.spec.ts`(신규), [PR #421](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/421))

  </details>

- `shared` 게시글·댓글·북마크 폴더를 삭제하면 "삭제했어요" 성공 토스트를 띄움
  <details><summary>배경·구현</summary>

  2026-08-04(`537ac2bf`)에 "목록에서 바로 사라지는 게 피드백"이라며 게시글·폴더 삭제 성공 토스트를 뺐다(댓글 삭제 토스트는 처음부터 없었다). 실제로 써 보니 결과가 눈에 안 들어와 한 번 더 확인하게 된다는 사용자 관찰이 있었다(2026-10-21). 코드를 따라가 보면 확인 버튼이 확인창 닫기와 삭제를 함께 시작해 카드가 사라지는 순간이 확인창이 닫히는 순간과 겹치고, 상세에서 지우면 피드로 이동해 사라지는 장면이 없으며, 댓글·폴더는 낙관적 업데이트가 없어 재조회가 끝날 때까지 화면이 그대로다. 확인창("복구할 수 없어요")을 거치는 영구 삭제 세 가지에만 `meta.successMessage`로 "포스트를 삭제했어요."·"댓글을 삭제했어요."·"폴더를 삭제했어요."를 띄운다(범위는 사용자 결정). 확인창이 없는 좋아요 취소·최근 검색어 삭제·첨부 이미지 빼기는 그대로 토스트가 없다. BE가 하드 삭제라 되돌리기는 붙이지 않았다. GitLab Pajamas·GitHub Primer는 결과가 보이면 토스트를 쓰지 않는다는 입장이라 외부 근거는 엇갈린다 — 판단 기준(축 4)과 근거는 `.claude/skills/texts-conventions/SKILL.md` "성공 토스트 표시 기준", 계획은 `docs/plans/2026-10-21-delete-success-toast.md`. (`shared/config/texts.ts`, `entities/post/api/post.queries.ts`, `entities/comment/api/comment.queries.ts`, `entities/bookmark/folder/api/bookmark-folder.queries.ts`, `e2e/post-delete.spec.ts`, `e2e/comment-delete.spec.ts`, `e2e/bookmark-folder-delete.spec.ts`, [PR #410](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/410))

  </details>

- `post` 링크 등록 화면에 들어오면 URL 칸에 바로 포커스
  <details><summary>배경·구현</summary>

  등록 화면에 오는 목적은 거의 언제나 복사해 둔 링크를 붙여넣는 것인데, URL 칸을 한 번 눌러야 붙여넣을 수 있었다. URL `FormInput`에 `autoFocus`를 줘, 데스크톱에서는 들어오자마자 ⌘V로 붙여넣는다. 모바일에도 적용했지만(2026-10-15 사용자 결정) iOS는 사용자 제스처 밖의 프로그램 포커스로 키보드를 올리지 않아([WebKit 버그 195884](https://bugs.webkit.org/show_bug.cgi?id=195884)) 칸을 한 번 탭해야 한다. Android Chrome에서 키보드가 바로 뜨는지는 실기기로 확인하기 전이다. 데스크톱에서만 포커스하는 안은 기각했고, Android 키보드가 거슬리면 그쪽으로 좁힌다. 수정 화면은 URL이 이미 채워져 있어 바꾸지 않았다. 설명은 `docs/POST.md` "작성" 1번, 계획은 `docs/plans/2026-10-16-submit-url-autofocus.md`. (`features/post/create/ui/CreatePostForm.tsx`, `e2e/post-create.spec.ts`, `e2e/post-create.mobile.spec.ts`, [PR #400](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/400))

  </details>

- `infra` CloudFront 설정 차이 검사를 매일 CI에서 돌려 차이가 있으면 이슈로 알림
  <details><summary>배경·구현</summary>

  2026-10-14에 만든 `pnpm check:cloudfront`(커밋된 스냅샷과 지금 CloudFront 설정·Function 코드 비교, #374)는 배포 역할에 읽기 권한이 없어 로컬에서만 돌았다. 콘솔에서 바꾼 설정은 git에 남지 않아 누가 돌리지 않으면 아무도 모른다. 새 워크플로 `cloudfront-drift-check.yml`이 매일 01:00 UTC(수동 실행도 가능)에 배포와 같은 OIDC 역할로 검사하고, 차이가 있으면 라벨 `cloudfront-drift` 이슈를 열고 없어지면 닫는다(검사 주기는 2026-10-15 사용자 결정 "매일 1번"). 이슈 쓰기 권한은 AWS 자격증명을 다루는 job과 분리했다. 스크립트는 차이(exit 1)와 AWS 호출 오류(exit 2)를 나눠, 권한·네트워크 오류는 이슈 대신 워크플로 실패로 알린다. 배포 역할에 읽기 전용 인라인 정책 `cloudfront-drift-read`(권한 7개)를 사용자가 CloudShell로 추가했다 — 로컬 키로는 IAM을 바꿀 수 없다. 역할이 main 브랜치만 허용해 PR CI에는 넣지 않았다. (`.github/workflows/cloudfront-drift-check.yml`(신규), `scripts/check-cloudfront-drift.js`, `docs/DEPLOY.md`, `docs/CACHE-STRATEGY.md`, [PR #389](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/389))

  </details>

- `shared` 기기에서 "동작 줄이기"를 켜면 화면 움직임을 페이드로 바꾸기
  <details><summary>배경·구현</summary>

  코드로 하는 스크롤은 #379에서 "동작 줄이기"를 따르게 했지만, CSS 애니메이션·트랜지션은 그대로라 다이얼로그 확대 등장, 모바일 하단 시트·사이드바 슬라이드, 떠 있는 버튼의 이동·확대가 이 설정을 켠 사용자에게도 나갔다(WCAG 2.3.3). `globals.css` 끝에 `@media (prefers-reduced-motion: reduce)` 블록 하나를 둬 전역으로 처리한다(컴포넌트마다 `motion-reduce:`를 붙이는 안, 모든 애니메이션을 0초로 만드는 안과 비교해 2026-10-15 사용자 결정). `tw-animate-css`의 이동·확대·회전·흐림 변수를 덮어 다이얼로그·시트·드롭다운·툴팁은 페이드만 남기고, `transition-property`를 색·투명도·그림자로 고정해 사이드바·카드 hover·떠 있는 버튼의 위치·크기 변화는 애니메이션 없이 바로 바뀐다. 스피너는 끄지 않고 2초에 한 바퀴로 느리게 돈다(Bootstrap 방식, 사용자 선택). 근거는 줄이기가 없애기가 아니라는 Val Head의 [Smashing Magazine 글](https://www.smashingmagazine.com/2020/09/design-reduced-motion-sensitivities/)과 [Bootstrap 접근성 문서](https://getbootstrap.com/docs/5.3/getting-started/accessibility/)다. 기본 설정 사용자의 화면은 그대로다. (`src/app/globals.css`, `e2e/reduced-motion.spec.ts`(신규), `.claude/skills/motion-ux/SKILL.md`, `docs/FE-ARCHITECTURE.md`, 계획 `docs/plans/2026-10-15-reduced-motion-css.md`, [PR #392](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/392))

  </details>

- `comment` 내 댓글 카드에 마우스를 올리면 원글과 댓글을 미리 받기
  <details><summary>배경·구현</summary>

  "내 댓글" 카드를 누르면 원글의 그 댓글(`#comment-<id>`)로 스크롤하는데, 원글과 댓글 목록을 클릭한 뒤에야 받기 시작했다. 카드 hover·focus 때 둘을 미리 받아 둔다 — 게시글 카드 💬 hover(#375)와 같은 방식이다. 카드 전체가 링크라 지나가기만 해도 발동하지만, 이 카드는 누르면 항상 특정 댓글로 가서 댓글 목록까지 필요하다. 받은 데이터는 3분(staleTime) 동안 다시 요청하지 않는다. (`useMyCommentCard.ts`(신규), `MyCommentCard.tsx`, `e2e/my-comments.spec.ts`, `docs/COMMENT.md`, [PR #387](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/387))

  </details>

- `infra` Storybook HTML도 앱과 같은 no-cache로, 쓰이지 않는 OAC 3개 정리
  <details><summary>배경·구현</summary>

  `docs/DEPLOY.md`는 Storybook의 `index.html`·`iframe.html`을 _앱 배포와 같은 철학_ 으로 `no-cache`라고 적었지만 실제 설정은 `no-cache, no-store, must-revalidate`였다. 앱 HTML이 같은 날 `no-cache`로 바뀌어(#377) 설정을 문서·앱에 맞췄다(2026-10-14 사용자 결정). Storybook엔 로그인이 없어 bfcache 복원 때 맞출 인증 상태가 없다. 함께 CloudFront 스냅샷 작업(#374)에서 찾은, 어느 배포에도 연결되지 않은 OAC 3개(콘솔이 만든 앱 버킷용 중복 1, 테스트 버킷용 2)를 AWS에서 지웠다 — 삭제 직전 연결 여부를 다시 확인했고 삭제 뒤 사이트·자산·API 모두 200. (`.github/workflows/deploy-storybook.yml`, `docs/DEPLOY.md`, [PR #378](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/378))

  </details>

- `shared` 기기에서 "동작 줄이기"를 켜면 스크롤이 미끄러지지 않고 바로 이동
  <details><summary>배경·구현</summary>

  💬 이동·"댓글 쓰기" 플로팅 버튼·빈 댓글 ⌘+Enter·맨 위로 버튼의 스크롤 5곳이 `behavior: 'smooth'`를 직접 써서, OS의 "동작 줄이기"(`prefers-reduced-motion: reduce`)를 켠 사용자에게도 화면이 미끄러졌다. 화면 전체가 움직이는 패닝은 전정기관 장애가 있는 사람에게 어지럼증을 일으킬 수 있다(MDN) — WCAG 2.3.3(AAA) 미충족. `ScrollUtil.getBehavior()`가 그 설정이면 `'auto'`(CSS `scroll-behavior` 미설정이라 즉시 이동)를, 아니면 `'smooth'`를 주고 5곳이 이를 쓴다. `behavior: 'smooth'` 리터럴은 ESLint `no-restricted-syntax`가 막는다. Firefox는 이 설정이면 스스로 즉시 이동하지만(Mozilla Bug 1832598) 다른 브라우저는 확인하지 못해 직접 처리했다. CSS 애니메이션·트랜지션은 같은 릴리즈의 #392가 대응한다(위 Changed "화면 움직임을 페이드로" 항목). (`scroll.util.ts`·`scroll.util.test.ts`(신규), `CommentList.tsx`, `ScrollToCommentFormButton.tsx`, `CommentForm.tsx`, `CommentEditForm.tsx`, `ScrollToTop.tsx`, `eslint.config.js`, `e2e/comment-icon-scroll.spec.ts`, `docs/FE-ARCHITECTURE.md`, `docs/COMMENT.md`, `.claude/skills/motion-ux/SKILL.md`, [PR #379](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/379))

  </details>

- `infra` 뒤로가기가 이전 화면을 즉시 복원하도록 HTML을 no-cache로
  <details><summary>배경·구현</summary>

  `index.html`·`404.html`이 `no-cache, no-store, must-revalidate`라 Chrome이 뒤로가기 즉시 복원(bfcache)을 하지 않았다(운영 실측 사유 `response-cache-control-no-store`·`response-cache-control-no-store-with-js-network-request`·`masked`). 헤더만 `no-cache`(저장하되 쓸 때마다 재검증)로 바꿔 재면 복원됐다(Playwright Chromium, 같은 흐름에 대조군 포함). 모바일은 본문 링크를 같은 탭으로 열어 외부 사이트에서 돌아올 일이 많다. `no-store`가 해 주던 보호(쿠키가 바뀌면 bfcache에서 내보냄)는 앞선 인증 세대 동기화(#376)가 대신하고, 새 배포 감지도 bfcache 복원(`pageshow` persisted) 때 다시 확인한다. 배포 검증 ②는 `no-cache`가 있고 `no-store`가 다시 붙지 않았는지 본다. `version.json`·Service Worker는 페이지가 아니라 그대로 `no-store`. 처음엔 `no-store` 유지로 정했다가 안전장치를 만든 뒤 바꿨다(2026-10-14 사용자 결정). 계획 `docs/plans/2026-10-14-cache-strategy-followups.md`. (`.github/workflows/deploy.yml`, `useAppVersionCheck.ts`, `build-info.util.ts`, `docs/CACHE-STRATEGY.md`, `docs/DEPLOY.md`, `docs/BUILD-VERSION.md`, `docs/NEW-VERSION-RELOAD.md`, `docs/SYSTEM-ARCHITECTURE.md`, [PR #377](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/377))

  </details>

- `infra` CloudFront 설정을 스냅샷으로 커밋하고 차이를 검사
  <details><summary>배경·구현</summary>

  CloudFront 배포 설정(캐시 정책·Function 연결·OAC·도메인·WAF)은 콘솔·CLI로만 바꿔 무엇이 언제 바뀌었는지 git에 남지 않았고, 레포의 `infra/cloudfront-functions/`가 실제로 배포된 코드와 같은지도 아무도 확인하지 않았다. 지금 설정을 가려서(버킷 이름·계정 ID·배포 ID·Lambda Function URL·인증서·WAF·OAC 식별자) `infra/cloudfront/snapshot.json`에 커밋하고, `pnpm check:cloudfront`가 지금 설정·배포된 Function 코드와 비교해 다르면 경로별 차이를 내고 실패한다(`--write`로 갱신). 읽기 전용 호출만 하지만 배포 역할에 읽기 권한이 없어 로컬에서만 돈다(2026-10-14 사용자 결정 "우선 로컬"). 첫 실행에서 Function 2개 모두 레포 파일과 같았다. 함께: `deploy-storybook.yml`의 낡은 폰트 주석 정정. 계획 `docs/plans/2026-10-14-cache-strategy-followups.md`. (`scripts/check-cloudfront-drift.js`·`scripts/lib/cloudfront-snapshot.js`·`infra/cloudfront/snapshot.json`(신규), `package.json`, `docs/DEPLOY.md`, [PR #374](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/374))

  </details>

- `shared` 탭 복귀 재조회를 React Query 기본(탭이 다시 보일 때)으로 되돌림
  <details><summary>배경·구현</summary>

  `useWindowFocusManager`가 창 `focus`/`blur`로 React Query의 포커스 판단을 덮어쓰고 있었다(2026-01-18 첫 커밋부터, 이유 기록 없음). TanStack Query v5는 창 포커스 재조회를 `focus` 대신 `visibilitychange`로만 하도록 바꿨고, 근거 PR([TanStack/query#4805](https://github.com/TanStack/query/pull/4805))은 iframe·`alert`/`confirm`·DevTools·파일 선택 창에서 focus가 잘못 발생하는 문제를 든다 — 이 앱에도 파일 입력이 2곳 있다. 또 `focusManager.setFocused(boolean)`을 한 번 부르면 그 뒤로는 탭이 보이는지를 보지 않아(`@tanstack/query-core` `focusManager.ts`의 `isFocused()`), 떠날 때 `blur`만 오고 돌아올 때 `focus`가 안 오는 브라우저에선 돌아와도 재조회되지 않을 수 있었다. 훅을 지워 기본으로 되돌렸다. 데스크톱에서 두 창을 나란히 띄우고 오갈 때(둘 다 보이는 상태)는 더 이상 재조회하지 않는다(2026-10-14 사용자 결정). 새 배포 감지(`useAppVersionCheck`)는 그대로 `focus`·`visibilitychange`를 모두 듣는다. 계획 `docs/plans/2026-10-14-cache-strategy-followups.md`. (`QueryProvider.tsx`, `useWindowFocusManager.ts`(삭제), `eslint.config.js`, `docs/CACHE-STRATEGY.md`, [PR #373](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/373))

  </details>

- `comment` 카드의 댓글 아이콘을 누르면 상세의 댓글 작성 폼으로 스크롤
  <details><summary>배경·구현</summary>

  피드·북마크·상세 카드의 💬이 상세 맨 위로만 가서 댓글을 쓰려면 직접 내려가야 했다. 링크를 `/post/:id#comments`로 바꾸고, "내 댓글"이 이미 쓰던 해시 이동(`scrollToHashedComment`)에 `#comments` 분기를 더해 작성 폼으로 부드럽게 스크롤한다. 데스크톱은 플로팅 버튼(`ScrollToCommentFormButton`)처럼 입력창에 포커스하고, 인라인 폼이 없는 모바일은 "댓글 N" 제목까지만 오고 하단 바는 접힌 채 둔다. 즉시 이동·직접 만든 250ms·브라우저 기본 smooth 세 안을 녹화로 나란히 비교해, 기존 댓글 화면 스크롤과 같고 업계 표준(Bootstrap·Tailwind)인 브라우저 기본을 골랐다(근거·측정은 `docs/COMMENT.md` "해시 이동"). `#comments`는 DOM id가 아니라 `CommentList`가 ref로 찾는 신호다 — id가 있으면 react-router `ScrollRestoration`이 먼저 즉시 점프해 재방문·상세 안 클릭에서 부드러운 스크롤이 안 보였다. 상세 안의 💬은 `replace`(돌아가기가 같은 글로 가지 않게)와 `preventScrollReset`(맨 위로 올라갔다 내려오지 않게)으로 이동한다. 함께 고친 것: 해시로 들어온 뒤 이미지 뷰어·북마크 폴더 창 같은 오버레이를 열었다 닫으면 해시가 되살아나 대상 위치로 다시 끌려가던 문제("내 댓글"에도 있었다) — 이미 이동한 히스토리 엔트리면 건너뛴다. 주소창에는 `#comments`가 남지만 공유 버튼 링크에는 붙지 않는다. 계획 `docs/plans/2026-10-14-comment-icon-scroll-to-form.md`. (`PostCard.tsx`, `CommentList.tsx`, `comment.const.ts`, `e2e/comment-icon-scroll.spec.ts`·`e2e/comment-icon-scroll.mobile.spec.ts`(신규), `docs/COMMENT.md`, `docs/POST-DETAIL-BACK-NAVIGATION.md`, [PR #375](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/375))

  </details>

- `comment` 상세의 댓글을 게시글과 동시에 받고, 💬에 마우스를 올리면 미리 받기
  <details><summary>배경·구현</summary>

  상세의 `CommentList`가 게시글을 기다리며 멈추는 경계 안에 있어, 게시글 응답이 와야 댓글을 요청하는 순차 요청이었다. `PostDetailPage`가 경계 바깥에서 `usePrefetchQuery`로 댓글 요청을 함께 시작하고(TanStack Query 프리페치 가이드의 "게시글 + 댓글" 예시와 같은 구조. #421부터는 상세 라우트 `PostDetailRoute`가 시작한다 — 위 "피드·상세 데이터를 페이지 코드와 함께" 항목), `CommentList`는 같은 키의 캐시를 읽는다. 카드의 💬 hover·focus는 게시글과 댓글을 미리 받는다 — 제목 링크는 카드 전체를 덮어 지나가기만 해도 발동하므로 지금처럼 게시글만 받는다. 💬 클릭부터 댓글 폼 도착까지(직접 측정, API당 300ms 목 응답): 순차 약 1.15초 → 동시 요청 약 0.86초 → 0.4초 hover 후 클릭 약 0.53초. 알려진 부작용: 주소의 id 형식이 잘못되면 게시글·댓글 둘 다 400을 받아 토스트가 2개 뜬다(전 1개, 직접 측정 — 미리 받기 실패를 조용히 하면 일시 실패 때 알림이 사라져 그대로 둠). 계획 `docs/plans/2026-10-14-comment-scroll-speed.md`. (`comment.queries.ts`, `usePostDetail.ts`, `PostDetailPage.tsx`, `usePostCard.ts`, `PostCard.tsx`, `e2e/post-detail-comment-prefetch.spec.ts`(신규), `docs/COMMENT.md`, `docs/POST.md`, [PR #375](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/375))

  </details>

- `shared` 앱·탭 전환 후 돌아올 때도 새 배포를 확인
  <details><summary>배경·구현</summary>

  열린 탭의 새 배포 감지(`useAppVersionCheck`)가 창 `focus` 이벤트 하나에만 반응해, 앱·탭 전환 후 돌아올 때 focus가 오지 않으면 감지가 다음 focus까지 미뤄질 수 있었다(추론, 기기별로 측정하지 않음). `document`의 `visibilitychange`(visible일 때만)도 함께 듣는다. TanStack Query v5가 창 포커스 감지를 focus 대신 visibilitychange로만 하도록 바꾼 것을 근거로 삼았고, 데스크톱 창 전환(가시성 변화 없음)을 위해 focus는 남겼다. 두 이벤트가 연달아 와도 기존 5분 간격 제한이 한 번만 확인한다. dev 서버의 첫 module script를 `/src/main.tsx`로 잘못 적은 주석·문서도 실제 값(`/@vite/client`)으로 고쳤다. 계획 `docs/plans/2026-10-14-cache-strategy.md`. (`useAppVersionCheck.ts`, `version.util.ts`, `docs/NEW-VERSION-RELOAD.md`, [PR #368](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/368))

  </details>

- `infra` 운영에 공개되던 번들 분석 파일을 내리고 옛 자산을 7일 뒤 정리
  <details><summary>배경·구현</summary>

  배포 산출물을 업계 표준과 대조하다 세 가지를 정리했다. ① 번들 분석 리포트 `dist/stats.html`이 CI 빌드에서도 만들어져 `https://linksphere.click/stats.html`로 누구나 열 수 있었다(의존성 구조 노출) — CI(`process.env.CI`)에서는 만들지 않게 해 `--delete` 동기화가 운영 사본을 지운다. 로컬 빌드는 그대로 만든다. ② `vite-plugin-compression`이 만든 `.gz`(버킷에 5,997개·28.7MB)는 CloudFront가 응답을 직접 압축(`Compress: true`)해 한 번도 서빙되지 않았다 — 플러그인과 관련 예외 처리를 지웠다. ③ 열린 탭을 위해 옛 해시 청크를 지우지 않다 보니 assets가 14,679개·119MB까지 쌓였다 — 배포 반영 검증 뒤 "지금 빌드에 없고 마지막 업로드가 7일 넘은" `assets/`·`fonts/`만 지우는 스텝을 추가했다(날짜만 보는 S3 lifecycle은 배포가 끊기면 지금 쓰는 파일까지 지워 쓰지 않았다). 첫 실행 예상 약 13,300개 삭제(로컬 dry-run 기준). 계획 `docs/plans/2026-10-14-cache-strategy.md`. (`vite.config.ts`, `package.json`, `scripts/inject-csp.js`, `scripts/prune-old-assets.js`·`scripts/lib/prune-assets.js`(신규), `.github/workflows/deploy.yml`, `docs/DEPLOY.md`, [PR #369](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/369))

  </details>

- `infra` 폰트 경로에 버전을 넣고 쓰지 않는 폰트 11MB를 정리
  <details><summary>배경·구현</summary>

  `public/fonts`(추적 파일 114개·약 14MB) 중 실제로 쓰는 것은 dynamic-subset CSS 1개와 woff2 조각 92개(3.0MB)뿐이었는데, 해시 없는 파일명으로 1년 `immutable` 캐시되고 쓰지 않는 정적·가변 원본까지 매 배포 다시 올라갔다(S3 `fonts/` 118개·13.7MB, 2026-10-14 조회). 쓰는 파일만 `public/fonts/pretendard-1.3.9/`로 옮기고 나머지는 지웠다. 폰트를 바꿀 땐 디렉터리 버전을 올려 URL을 바꾼다(해시 대신 경로로 캐시를 깨는 방식, Vite 해시화는 preload·로딩 순서가 바뀌어 기각 — 2026-10-14 사용자 결정). 옛 `fonts/web/` 객체는 옛 자산 정리가 7일 뒤 지운다. 처음엔 폰트 동기화에 `--size-only`를 붙여 재업로드를 건너뛰었는데, 그러면 업로드 시각이 처음 올린 때에 고정돼 다음에 폰트 버전을 올리는 배포에서 옛 폰트가 7일을 기다리지 않고 바로 지워진다는 것을 같은 날 문서 리뷰에서 찾아 뺐다(폰트 약 3MB는 매 배포 다시 올린다). 계획 `docs/plans/2026-10-14-cache-strategy.md`. (`public/fonts/pretendard-1.3.9/`, `index.html`, `scripts/compute-font-preload-chunks.js`, `.github/workflows/deploy.yml`, `docs/DEPLOY.md`, [PR #370](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/370), [PR #371](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/371))

  </details>

### Fixed

- `shared` Supabase 이미지 변환이 막히면 댓글 첨부 이미지가 깨지고 아바타가 사라지던 문제
  <details><summary>배경·구현</summary>

  아바타와 댓글 첨부 이미지는 Supabase 변환 주소(`/render/image/`)로 표시 크기에 맞춰 받는다. 그런데 Supabase 공식 문서상 이미지 변환은 Free 플랜에 없는 기능이고(가격표 _"포함되지 않음"_ (번역), [pricing](https://supabase.com/pricing)), 운영에서는 지금 동작한다(2026-10-28 직접 확인 — 978×990 PNG 1.38MB가 64×64 webp 2KB로 온다). 막히면 댓글 이미지는 깨진 아이콘이 되고(`onError` 없음) 아바타는 닉네임 첫 글자로 바뀌었다. 변환 주소가 실패하면 원본 주소(`/object/`)로 한 번 더 받게 했다. 변환이 성공하는 지금은 요청이 늘지 않는다. 원본까지 실패하면 아바타는 지금처럼 첫 글자를 보여 준다. (`entities/user/ui/UserAvatar.tsx`·`.test.tsx`, `shared/ui/elements/MarkdownContent.tsx`·`.test.tsx`, `docs/COMMENT.md`, [PR #447](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/447))

  </details>

- `shared` 세로 태블릿에서 터치 버튼이 작아지고 폴더 ⋮ 메뉴가 안 보이던 문제
  <details><summary>배경·구현</summary>

  세로 태블릿(갤럭시 탭 S6 Lite 세로 약 800px, 추정)은 폭이 md 이상이라 데스크톱 배치를 쓰지만 입력은 터치다(#438 계획의 "남은 것" 둘). 휴대폰에서 44px로 넓힌 터치 타깃을 폭만 보고(`md:min-h-0`) 되돌려, 태블릿에서 댓글 좋아요·답글·수정·삭제가 20px, 폴더 선택 창의 행이 40px, 글 등록 폼의 폴더 칸이 36px로 줄었다. 넓은 폭이면서 주 입력이 마우스일 때만 되돌리게(`md:pointer-fine:min-h-0`) 바꿔 6곳 모두 44px를 지킨다 — 태블릿에서 댓글 행동 줄은 24px 높아져 휴대폰과 같아지고 폴더 선택 창은 20px 길어진다. 데스크톱 마우스는 그대로다. 북마크 사이드바 폴더 행의 ⋮는 hover 때만 보여 터치에서는 보이지 않았고, 키보드로 포커스해도 투명해 포커스 테두리까지 안 보였다. 이제 주 입력이 터치면 늘 보이고(`pointer-coarse:opacity-100`), 키보드 포커스 때도 보인다(`focus-visible:opacity-100`). 실제 화면 시안을 보고 사용자가 승인했다. 규칙은 `responsive-ux` skill "터치 타깃"·"hover와 밀도"에 남겼다. 회귀는 e2e가 잡는다(예전 클래스로 되돌리면 4개 실패). (`widgets/comment/comment-list/ui/CommentItem.tsx`, `features/comment/like/ui/LikeCommentButton.tsx`, `features/bookmark/select/ui/BookmarkFolderSelectDialog.tsx`, `features/post/create/ui/PostCreateBookmarkFolderField.tsx`, `shared/ui/elements/HoverKebabMenu.tsx`·`.stories.tsx`, `e2e/touch-targets.mobile.spec.ts`·`touch-targets.spec.ts`(신규), `e2e/bookmark-folder-hover-menu.spec.ts`, [PR #446](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/446))

  </details>

- `comment` Windows·안드로이드 키보드에서 Ctrl+Enter로 댓글을 등록할 수 없던 문제
  <details><summary>배경·구현</summary>

  댓글 등록·수정 단축키가 `e.metaKey`(⌘)만 봐서, ⌘가 없는 Windows·Linux·안드로이드(태블릿 키보드 포함)에서는 Ctrl+Enter로 제출되지 않았고 버튼의 힌트도 `⌘ + Enter`로만 보였다(#438 계획의 "남은 것"). 사이드바 단축키(`Sidebar.tsx`)처럼 ⌘와 Ctrl을 둘 다 받고, 힌트는 macOS면 `⌘ + Enter`, 아니면 `Ctrl + Enter`로 보여준다. macOS 판별은 `useKeydown.ts`와 같은 UA 식을 `PlatformUtil.isMac()`으로 꺼내 썼다. Mac에서도 Ctrl+Enter로 제출된다. 터치가 주 입력인 기기에서 힌트를 숨기는 것(#438)은 그대로다. 회귀는 두 폼의 단위 테스트가 잡는다(예전 코드로 되돌리면 Ctrl+Enter·Windows 힌트 4개가 실패). (`features/comment/create/ui/CommentForm.tsx`·`.test.tsx`(신규), `features/comment/update/ui/CommentEditForm.tsx`·`.test.tsx`, `shared/utils/platform.util.ts`·`.test.ts`(신규), `shared/config/texts.ts`, `docs/COMMENT.md`, [PR #445](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/445))

  </details>

- `auth` 로그인 만료 때 요청이 끝나지 않고 남거나 갱신을 한 번 더 부르던 문제
  <details><summary>배경·구현</summary>

  refresh가 거절돼 로그인이 만료되면 그 요청과 refresh를 기다리던 요청이 끝나지 않는 Promise로 남았다. 지금은 곧바로 로그인 화면으로 옮겨져 드러나지 않지만, 하던 화면에서 다시 로그인하게 하려면(같은 계획의 다음 단계) 저장 버튼이 "저장 중"에 멈추고 댓글 등록이 제출하며 비운 입력을 되돌리지 못한다. 이제 모두 `SessionExpiredError`로 끝내고, 전역 에러 핸들러와 실패 토스트를 직접 띄우는 14곳·폼 4곳 모두 이 에러는 조용히 넘긴다 — 안내는 만료 정리가 맡는다. 계정 수정은 만료면 롤백하지 않아, 정리가 비운 계정 캐시를 이전 계정 값으로 되살리지 않는다. 만료로 정리한 토큰으로 나갔다가 늦게 도착한 401은 refresh를 다시 부르지 않는다(전에는 같은 거절을 한 번 더 겪고 정리·이동이 두 번 돌았다). 같은 줄(scope)에서 기다리던 mutation은 누를 땐 있던 토큰이 차례가 왔을 때 없으면 보내지 않는다. 화면 이동(`/auth/login`)은 그대로다. (`src/shared/api/client.ts`, `src/shared/types/common.type.ts`, `src/shared/utils/error.util.ts`, `src/shared/lib/react-query/config/error-toast.ts`·`retry-policy.ts`·`mutation-auth-epoch.ts`, 직접 토스트 14곳·폼 4곳, `src/shared/api/session-expired-toast.test.ts`(신규), 계획 [`docs/plans/2026-10-28-session-expiry-draft-preservation.md`](docs/plans/2026-10-28-session-expiry-draft-preservation.md) Phase 1, [PR #444](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/444))

  </details>

- `shared` 카드 열 수가 바뀌면 보던 카드가 밀리거나 스크롤이 튀던 문제
  <details><summary>배경·구현</summary>

  사이드바를 접거나 펴서(⌘B) 카드 열 수가 바뀌면 행이 다시 묶여, 훅이 보던 행으로 스크롤을 다시 맞춘다. 세로 태블릿의 레일 도입으로 화면을 돌릴 때마다 열 수가 바뀌게 돼 이 보정의 문제 셋을 함께 고쳤다(계획에 없던 추가, 사용자 결정).
  - **맨 위에서 튐**: 페이지 맨 위(필터 영역)를 보고 있어도 첫 카드 행을 화면 꼭대기로 끌어올려 필터가 화면 밖으로 밀렸다(scrollY 0 → 318, 직접 측정). 설치본 virtual-core 3.17.11의 `getVirtualItemForOffset`이 첫 행보다 위의 offset에도 첫 행을 돌려주기 때문이다(`dist/esm/index.js`의 `findNearestBinarySearch`). 보이는 영역 꼭대기가 목록 시작보다 위면 앵커를 잡지 않는다 — 목록 위 영역의 높이는 열 수와 상관없다.
  - **목록 중간에서 밀림**: 상단바 뒤(scrollY 자리)의 행을 골라 화면 꼭대기(상단바 밑)에 붙여, 800px 레일에서 펼치면 보던 카드가 64에서 784로 밀렸다(직접 측정). 브라우저 스크롤 앵커링 스펙·Android RecyclerView처럼 상단바 아래 첫 행의 첫 카드와 그 행의 px 위치를 지키게 했다(`scrollToIndex` + `scrollPaddingStart`, 근거는 `docs/DECISIONS.md` 2026-10-28).
  - **돌아올 때 90px 밀림**: 폭이 바뀐 직후 한 프레임 동안 옛 열 수의 행이 새 폭으로 측정돼 그 열 수의 높이 캐시에 틀린 값이 남았고, 그 열 수로 돌아오면 앵커 행이 제자리에 놓인 뒤 밀렸다(800px 2→1→2열에서 90px, 직접 측정). 렌더된 열 수와 지금 폭의 열 수가 다른 측정은 버린다(`measureRow`).

  오른쪽 열 카드를 보고 있었으면 그 카드는 여전히 다른 높이로 간다(줄의 첫 칸이 기준). 회귀는 `e2e/post-card-footer-layout.spec.ts`(맨 위, 수정 전 318로 실패)와 `e2e/virtualizer-scroll-adjust.spec.ts`(1200px 2↔3열·800px 2↔1열, 예전 앵커로 되돌리면 136px·`measureRow`를 빼면 90px로 실패)가 잡는다. (`shared/hooks/useWindowGridVirtualizer.ts`, `docs/FE-ARCHITECTURE.md` §25, [PR #443](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/443))

  </details>

- `shared` 창이 뜨기 전에 여는 버튼을 두 번 누르면 닫기도 두 번 눌러야 하던 문제
  <details><summary>배경·구현</summary>

  로그인 창·이미지 뷰어·사이드바처럼 히스토리로 여는 창(`useHistoryOverlay`)은 `open`을 부를 때마다 엔트리를 쌓았다. 로그인 창 코드는 첫 렌더에서 받기 시작하지만, 느린 회선에서 도착하기 전에 로그인 버튼을 누르면 화면에 창이 없어 한 번 더 누를 수 있다. 그러면 엔트리가 두 칸 쌓여, 닫기를 한 번 눌러도 창이 남았다. 이미 열려 있으면 `open`이 엔트리를 쌓지 않게 막았다. 로그인 창 청크를 4초 늦게 주고 두 번 누른 뒤 닫기를 한 번 누르면 main은 창이 남았고 이 브랜치는 닫혔다(로컬 Playwright). (`shared/hooks/useHistoryOverlay.ts`·`.test.tsx`, [PR #442](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/442))

  </details>

- `shared` 좋아요·댓글 수 버튼과 작성자 배지·단축키 글자가 의도와 다른 크기·색으로 보이던 문제
  <details><summary>배경·구현</summary>

  타이포그래피 토큰 도입(#110, 2026-09-16)으로 `text-[10px]`를 `text-micro`(11px)로 바꾼 4곳이 그 뒤로 다르게 보였다. 운영 360px에서 재 보니 목록 카드의 좋아요·댓글 수 버튼은 11px가 아니라 14px였고, 댓글 수 버튼은 회색이 아니라 본문색이었다(직접 측정). 댓글 작성자 배지와 검색창 `/` 단축키도 같은 구조로 12px에 원래 글자색이 빠져 있었다. 클래스를 합치는 `cn()`(tailwind-merge 3.4.0)이 기본 설정으로 `xs`~`9xl`만 글자 크기로 알아, `text-micro` 같은 토큰을 글자 색으로 봤기 때문이다 — 같이 쓴 색 클래스를 지우고 `Button`의 기본 `text-sm`은 남겨 토큰 크기가 무시됐다. `cn()`에 `globals.css`의 글자 크기 토큰 22개(`t1`~`t14`, 역할 토큰 8개)를 등록해 #110이 의도한 모습으로 되돌렸고, 토큰을 추가하고 등록을 빠뜨리면 테스트가 `globals.css`와 대조해 실패한다. 이제 역할 토큰 위에 기본 크기를 덮으면 두께도 함께 빠지므로 북마크 폴더 선택 대화상자 제목에 `font-semibold`를 더해 지금 모습(16px·굵게)을 지켰고, #440의 important 우회는 뺐다. 경위는 `docs/DESIGN-SYSTEM.md` §10. (`shared/lib/tailwind/utils.ts`, `shared/lib/tailwind/utils.test.ts`(신규), `features/bookmark/select/ui/BookmarkFolderSelectDialog.tsx`, `features/bookmark/rename/ui/BookmarkFolderTitle.tsx`, [PR #441](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/441))

  </details>

- `shared` 태블릿처럼 터치가 주 입력인 기기에서 키보드 단축키 힌트가 보이던 문제
  <details><summary>배경·구현</summary>

  갤럭시 탭 S6 Lite를 세로로 들면(약 800px 추정) 폭이 md(48rem) 이상이라 데스크톱 배치가 되고, 검색창의 `/` 힌트와 댓글 등록 버튼의 `⌘ + Enter` 힌트가 키보드가 없는데도 보였다(2026-10-28 제보). 힌트가 폭만 보고 떴기 때문이다. [web.dev](https://web.dev/learn/design/interaction)는 _"화면 크기로 입력 방식을 짐작하지 말고 CSS 미디어 기능을 써라"_ (번역)고 쓰고, [Pagefind](https://pagefind.app/docs/components/keyboard-hints/)도 _"터치 전용 기기에서 키보드 힌트를 자동으로 숨긴다"_ (번역). 그래서 세 힌트에 Tailwind 내장 변형 `pointer-coarse:hidden`(`@media (pointer: coarse)`)을 붙여, 주 입력이 터치면 숨긴다. 단축키 자체는 그대로 동작한다. 키보드를 붙인 태블릿에서도 힌트가 숨는 것은 받아들였다(사용자 결정 — 키보드 존재를 알려 주는 미디어 기능은 없다). 마우스를 쓰는 터치 노트북은 주 포인터가 fine이라 힌트가 그대로 보인다. 회귀는 `e2e/tablet-input.mobile.spec.ts`(800×1280 터치 에뮬레이션 — 수정 전 실패 확인)가 잡는다. 계획은 `docs/plans/2026-10-28-tablet-width-and-input-axes.md`. (`widgets/layout/navbar/ui/NavbarSearch.tsx`, `features/comment/create/ui/CommentForm.tsx`, `features/comment/update/ui/CommentEditForm.tsx`, `e2e/tablet-input.mobile.spec.ts`(신규), `.claude/skills/responsive-ux/SKILL.md`, [PR #438](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/438))

  </details>

- `shared` 브라우저 기본 글꼴 크기를 바꾼 사용자에게서 화면 배치와 폭 판정이 갈리던 문제
  <details><summary>배경·구현</summary>

  미디어 쿼리의 rem은 페이지 스타일이 아니라 사용자가 브라우저에서 정한 기본 글꼴 크기를 따른다([Media Queries 4 §1.3](https://www.w3.org/TR/mediaqueries-4/)). 화면 배치(Tailwind `md`)와 `useIsMobile`은 48rem인데, 모바일 검색 중 본문 잠금(`AppLayout`)·글쓰기 하단 바 위 토스트 자리(`CreatePostForm`)·탭바 위 토스트 자리(`globals.css`)·사이드바 첫 펼침(`sidebar.store`)·카드 행 간격(`POST_CARD_GRID`)은 768px로 판정했다. 기본 글꼴을 20px로 바꾸면 48rem은 960px이라, 폭 768~959px에서 화면은 모바일 배치인데 이 판정들은 데스크톱으로 봐 검색 중 배경으로 포커스가 새고 토스트가 하단 바에 겹쳤다(12px이면 576~767px에서 반대로 갈린다, Chromium 156 실측). Tailwind·Bootstrap·MUI·Chakra를 조사해 보니 단위(rem·px)는 갈려도 모두 JS가 CSS와 같은 값을 써서, 이 레포 CSS의 단위인 rem으로 맞췄다(사용자 결정, 조사 결과는 PR 본문). JS는 `MOBILE_MEDIA_QUERY`·`DESKTOP_MEDIA_QUERY`(`shared/config/const.ts`)를, CSS는 `@variant max-md`를 쓴다. 그리드 간격은 공용 훅 `useWindowGridVirtualizer`의 `GapBreakpoint.minWidth`(px)를 `minWidthRem`으로 바꾸고 `innerWidth` 비교 대신 같은 rem 조건의 `matchMedia`로 고른다. 기본 글꼴 16px에서는 동작이 그대로다. `matchMedia`에 px 경계를 넘기면 ESLint `no-restricted-syntax`가 막고, 회귀는 `e2e/font-size-breakpoint.spec.ts`(기본 글꼴 20px·폭 800px — 수정 전 실패 확인)가 잡는다. (`const.ts`, `useIsMobile.ts`, `AppLayout.tsx`, `CreatePostForm.tsx`, `sidebar.store.ts`, `globals.css`, `useWindowGridVirtualizer.ts`, `post-card-grid.const.ts`·`.test.ts`, `eslint.config.js`, `e2e/font-size-breakpoint.spec.ts`(신규), `docs/TESTING.md`, `.claude/skills/responsive-ux/SKILL.md`, [PR #434](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/434))

  </details>

- `bookmark` 맨 아래까지 내리면 사이드바 "전체" 행이 상단바 뒤로 숨던 문제
  <details><summary>배경·구현</summary>

  데스크톱 북마크 화면을 맨 아래까지 내리면 왼쪽 폴더 목록이 48px 밀려 올라가 "전체" 행이 상단바 뒤로 들어갔다. 글이 적은 폴더는 내릴 수 있는 거리가 그 48px뿐이라 조금만 내려도 보였다. sticky 사이드바는 바깥 줄 안에서만 붙어 있는데, 이 줄이 `AppLayout` main의 아래 여백(`md:pb-16`, 64px) 위에서 끝나고 사이드바 높이식은 아래 여백을 16px로 가정한 탓이다. 바깥 줄을 `-mb-16`으로 아래 여백까지 늘리고 그 여백은 게시글 칸이 `pb-16`으로 갖게 했다. 사이드바 높이를 48px 줄이는 안과 실제 화면으로 비교한 뒤 모양이 지금과 같은 쪽을 골랐다(사용자 결정). 글이 적은 폴더에서 괜히 48px 내려가던 스크롤도 없어졌다. 설명은 `docs/BOOKMARK.md` §10. (`src/pages/bookmark/BookmarkPage.tsx`, `e2e/bookmark-sidebar-sticky.spec.ts`(신규), `.claude/skills/responsive-ux/SKILL.md`, [PR #433](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/433))

  </details>

- `shared` 휴대폰 가로 화면·태블릿에서 글 상세의 댓글 입력창이 사라지던 문제
  <details><summary>배경·구현</summary>

  `useIsMobile`이 UA에 Android·iPhone 등이 있으면 폭과 무관하게 모바일로 봤다. 휴대폰을 가로로 돌리거나(844~932px) 안드로이드 태블릿이면 CSS(Tailwind `md`, 48rem 이상)는 데스크톱 배치인데 JS만 모바일 UI를 골라, 글 상세의 하단 댓글 바는 `md:hidden`으로 숨고 인라인 폼은 그려지지 않아 댓글을 쓸 곳이 없었다. 북마크는 데스크톱 사이드바 옆에 모바일용 폴더 목록 화면이 떴다. 정확히 768px인 창도 JS만 모바일이었다(`max-width: 768px`). 이제 폭만 보고, 조건을 Tailwind `max-md`와 같은 `(width < 48rem)`로 맞췄다(설치본 tailwindcss 4.1.18 `theme.css`의 `--breakpoint-md: 48rem`, `max-*`는 `(width < …)`로 생성). MDN도 UA로 모바일 기기를 가려내는 것을 흔한 오용으로 꼽고 레이아웃은 미디어 쿼리로 하라고 권한다([MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Browser_detection_using_the_user_agent)). 그 폭에서는 북마크가 데스크톱 배치, 폴더 선택 창이 하단 시트 대신 가운데 창, 댓글 본문 링크가 새 탭, 댓글 폼 미리보기가 기본 펼침이 된다. 피드의 당겨서 새로고침은 화면 배치가 아니라 터치 제스처라 폭 대신 `(pointer: coarse)`로 판정한다(사용자 결정) — 휴대폰 가로·태블릿에서 그대로 켜져 있고, iPad Safari(iPad mini 외에는 Mac과 같은 UA라 폭으로만 판정되던 기기, [WebKit](https://webkit.org/blog/9674/new-webkit-features-in-safari-13/))에는 새로 생긴다. 회귀는 `e2e/post-detail-landscape.mobile.spec.ts`(Pixel 5 가로 851px — 수정 전 실패 확인)가 잡는다. (`useIsMobile.ts`·`.test.ts`, `usePullToRefresh.ts`·`.test.ts`, `AppLayout.tsx`, `e2e/post-detail-landscape.mobile.spec.ts`(신규), `docs/SEARCH.md`, `docs/TESTING.md`, `.claude/skills/responsive-ux/SKILL.md`, [PR #432](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/432))

  </details>

- `post` 글 등록 화면에서 맨 위로 버튼이 우연히 숨겨지던 조건을 명시
  <details><summary>배경·구현</summary>

  맨 위로 버튼은 상세 화면에서만 빼려고 `useMatch('/post/:id')`로 골랐는데, 이 패턴이 `/post/submit`의 `submit`도 글 id로 읽어 글 등록 화면에서도 우연히 숨겨져 있었다. 모바일 등록 화면에는 하단 탭바 위에 등록 바가 붙어 있어(#206), 조건만 바로잡으면 버튼이 이 바를 가린다. 글 등록·수정은 폼 화면이라 맨 위로 버튼을 두지 않기로 하고, 상세·등록·수정을 각각 이름 붙인 조건(`showScrollToTop`)으로 바꿨다. 수정 화면은 원래 버튼이 뜰 만큼(300px) 내려가지 않아 보이는 변화는 없다 — Playwright로 6가지 화면 크기(360×640~1920×947)에서 직접 측정한 최대 스크롤이 116px였다. (`src/app/layouts/app-layout/AppLayout.tsx`, `src/app/layouts/app-layout/AppLayout.test.tsx`(신규), `.claude/skills/responsive-ux/SKILL.md`, [PR #429](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/429))

  </details>

- `post` 지워진 글을 카드에서 hover한 뒤 누르면 404 안내가 늦게 뜨던 문제
  <details><summary>배경·구현</summary>

  상세 조회는 비공개·삭제 글의 404를 재시도하지 않도록 `retry: false`를 갖는데, 카드·내 댓글 hover에서 상세를 미리 받는 `prefetchPostDetail`만 이 옵션 없이 `queryKey`·`queryFn`을 따로 적고 있었다. 그래서 전역 재시도 정책(`shouldRetryQuery`)이 404를 한 번 더 요청했다. 진행 중인 요청은 먼저 시작한 쪽 옵션으로 돌기 때문에, hover 직후 클릭하면 상세 화면도 이 요청을 이어받아 안내 화면이 재시도만큼 늦게 떴다. 미리 받기가 상세 화면·라우트 미리 받기와 같은 `postDetailQueryOptions`를 쓰도록 바꿨다. (`src/entities/post/api/post.queries.ts`, `src/entities/post/api/post.queries.test.ts`, `docs/POST.md`, [PR #428](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/428))

  </details>

- `auth` 로그인 상태로 앱을 열 때·비밀번호를 바꿀 때 알림 권한을 묻던 문제
  <details><summary>배경·구현</summary>

  세션 복원·비밀번호 변경에 성공하면 FCM 토큰을 새 세션 계열로 다시 등록하는데(#246), 두 경로가 로그인과 같은 `requestAndRegisterFcmToken`을 불러 사용자가 아무것도 누르지 않았는데도 `Notification.requestPermission()`을 호출했다. 아직 권한을 정하지 않은 사용자에게는 앱을 열 때마다 맥락 없는 권한 팝업이 떴다. web.dev는 _"페이지 로드 시나 사용자 상호작용 없이 절대 묻지 마라"_ (번역, [Permissions best practices](https://web.dev/articles/permissions-best-practices))고 쓰고, Lighthouse도 `notification-on-start` 감사로 감점한다. 비밀번호 변경은 사용자가 누른 직후지만 알림과 무관한 동작이라 같은 문제다. 두 경로는 새 함수 `reregisterFcmTokenIfGranted`를 불러, 이미 허용한 기기만 묻지 않고 재등록하고 나머지는 Firebase SDK도 불러오지 않는다. 아직 정하지 않은 사용자는 다음 로그인 때 질문을 받는다. 로그인 경로는 그대로 권한을 묻는다. (`src/shared/lib/firebase/fcm.ts`, `src/entities/auth/hooks/useAuth.ts`, `src/entities/auth/api/auth.queries.ts`, `src/shared/lib/firebase/fcm.test.ts`(신규), `docs/FCM-PUSH-NOTIFICATION.md`, [PR #418](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/418))

  </details>

- `infra` 외부 썸네일 요청에 다른 사이트 쿠키가 실려 Best Practices가 깎이던 문제
  <details><summary>배경·구현</summary>

  평소 쓰는 Chrome(로그인 상태)의 DevTools Lighthouse 13.4.1로 운영 게시글 상세를 재자 Best Practices가 77점이 나왔다(2026-10-26 사용자 제보). 감점은 `third-party-cookies`(가중치 5)와 `inspector-issues`(1)뿐이었다. og 썸네일은 외부 사이트 이미지를 `<img>`로 바로 불러오는데, 그때 브라우저가 사용자 쿠키 저장소에 있던 그 사이트 쿠키(Hotjar·RTB House 등)를 함께 보낸 것이다. 쿠키 저장소가 빈 CI·headless 측정에서는 96~100점이라 재현되지 않았다. CloudFront viewer-response 함수가 앱 HTML(`/index.html`·`/404.html`) 응답에 `Cross-Origin-Embedder-Policy: credentialless`를 붙여, 브라우저가 no-cors 교차 출처 요청에서 쿠키를 빼게 했다(Chrome 96·Firefox 119, Safari 미지원). 쿠키를 심은 외부 이미지와 진짜 헤더를 보내는 로컬 서버로 비교하니, 헤더가 있으면 `Cookie` 헤더와 Chrome 쿠키 이슈가 모두 사라졌다. 운영을 중계한 `/post`·`/post/:id`·`/auth/login`의 이미지 로드 수·API·RUM·콘솔 에러는 헤더 유무와 관계없이 같았다. 쿠키가 있어야만 이미지를 주는 사이트가 있다면 그 썸네일은 대체 아이콘으로 바뀐다. 이미지 프록시(BE)·`crossOrigin="anonymous"`(ACAO 없는 이미지가 깨짐)는 기각했다. 설명 `docs/PERFORMANCE.md` "Best Practices 77점 사례", 계획 `docs/plans/2026-10-26-lighthouse-best-practices.md`. (`infra/cloudfront-functions/spa-status.js`, `src/app/routes/cloudfront-functions.test.ts`, [PR #414](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/414))

  </details>

- `post` 저장 중 떠나려다 확인창이 뜨면 등록·수정 뒤 이동이 사라지거나 꼬이던 문제
  <details><summary>배경·구현</summary>

  모바일에서 게시글 등록 중 탭이나 뒤로가기를 눌러 "작성 중인 내용이 있어요" 확인창이 뜬 채로 등록이 끝나면, 성공 뒤의 `/post` 이동이 열린 확인창 때문에 다시 막혔다. 이미 막힌 blocker를 또 막으면 새 목적지로 덮어쓰는데(@remix-run/router 1.23.2 `router.js` 1852-1879행, 상태 전이표 3008행) 상태는 그대로 `'blocked'`라 같은 확인창이 남았고, "계속 작성"이 그 이동을 버려 저장된 글을 두고 빈 폼에 머물렀다(제보: "계속 작성 뒤 직접 나가야 목록에 반영된다" — 실제로는 이미 저장돼 있었다). 응답 전에 "나가기"로 떠난 경우에는 언마운트된 폼의 `navigate`가 그대로 실행돼 떠난 화면이 피드로 바뀌었고(수정은 `navigate(-1)`로 한 칸 더 뒤로), 실패는 아무 안내가 없었다. 이제 이탈 가드가 dirty 스토어를 구독하다가 자기 확인창이 떠 있는 동안 작성 중인 폼이 모두 해제되면 그 확인창을 취소해 폼의 성공 이동이 평소대로 통과하고, 등록·수정 훅은 응답 뒤 `useHasLeftPage`로 떠났는지 먼저 보고 떠났으면 이동하지 않은 채 실패만 에러 토스트로 알린다. 떠났는지는 언마운트뿐 아니라 라우터의 최신 경로로도 본다 — "나가기" 직후 다음 화면이 suspend하는 동안엔 폼이 마운트된 채 남기 때문이다. 같은 규칙으로 댓글 수정 저장 중 뜬 확인창도 수정이 성공하면 저절로 닫힌다(사용자 승인). 동작은 레포 선례(e2e 등록 계약, 댓글 폼의 언마운트 토스트)에 맞췄고 다른 제품 사례 조사는 하지 않았다. 데이터 라우터로 저장 중 이탈 경합을 재현하는 유닛 테스트를 새로 두었다(고치기 전 RED 10회). 설명 `docs/UNSAVED-CHANGES-GUARD.md` §5 "저장 요청 중 이탈"·§10, 계획 `docs/plans/2026-10-21-post-submit-leave-guard.md`. (`shared/hooks/useUnsavedChangesGuard.ts`, `shared/hooks/useHasLeftPage.ts`(신규), `features/post/create/hooks/useCreatePost.ts`, `features/post/update/hooks/useUpdatePost.ts`, `useUnsavedChangesGuard.test.tsx`·`useCreatePost.guard.test.tsx`·`useUpdatePost.guard.test.tsx`(신규), `docs/UNSAVED-CHANGES-GUARD.md`, `docs/POST.md`, `docs/TESTING.md`, `e2e/unsaved-changes.spec.ts`, [PR #411](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/411))

  </details>

- `auth` localStorage에 못 쓰는 탭에서 같은 탭으로 계정을 바꾸면 옛 요청이 새 계정으로 실행되던 문제
  <details><summary>배경·구현</summary>

  인증 세대(#381)는 localStorage 값 하나라, 저장이 실패하는 탭에서는 같은 탭에서 로그아웃하고 다른 계정으로 로그인해도 세대가 그대로였다. 그래서 옛 토큰으로 나간 요청의 `TOKEN_EXPIRED`가 "늦게 도착한 401" 분기로 refresh 없이 새 계정 토큰으로 재시도됐다 — refresh를 거치지 않아 BE의 `SESSION_MISMATCH` 확인(#391)에도 닿지 않았다. 같은 원인으로 비로그인 요청의 `NOT_LOGGED_IN`이 방금 한 로그인을 지우고, 같은 `scope`로 줄 서 있던 좋아요·북마크가 새 계정으로 나가고, refresh를 기다리던 응답이 새 로그인을 덮었다. 네 가지 모두 수정 전 코드로 재현했다(쓰기 실패는 `Storage.prototype.setItem`이 던지게 해 흉내 냄). 이제 요청이 기억하는 세대에 메모리 "탭 안 세대"(이 탭의 명시적 로그인·로그아웃 횟수, 저장이 실패해도 늘어남)를 함께 담고, 둘 중 하나라도 바뀌었으면 쓰기 정상 탭처럼 `SessionChangedError`로 끝낸다. refresh는 탭 안 세대를 바꾸지 않아 늦은 401의 정상 재시도(Case 1-3)는 그대로이고, 다른 탭의 변화를 보는 `isStale`에는 섞지 않았다(섞으면 쓰기 실패 탭이 자기 로그인을 다른 탭 변화로 보고 스스로 로그아웃한다). 쓰기 정상 탭은 동작이 바뀌지 않는다. 계획 `docs/plans/2026-10-16-in-tab-auth-epoch.md`, 설명 `docs/AUTH.md` §8-B "localStorage에 못 쓰는 탭". (`shared/utils/auth-epoch.util.ts`, `shared/api/client.ts`, `shared/lib/react-query/config/mutation-auth-epoch.ts`, `client.test.ts`, `mutation-auth-epoch.test.ts`, `auth-epoch.util.test.ts`, `docs/AUTH.md`, [PR #406](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/406))

  </details>

- `post` 피드 첫 진입 때 카테고리 칩이 늦게 떠 필터 카드 아래가 밀리던 문제
  <details><summary>배경·구현</summary>

  필터 카드의 카테고리 `useQuery`는 커밋 뒤에야 요청하는데, 목록이 게시글을 기다리며 suspend하면 React 18이 페이지 첫 커밋을 게시글 응답까지(최대 500ms) 미뤄 카테고리 요청이 게시글 뒤로 밀렸다. 칩이 카드보다 늦게 그려지며 범위 필터 행·목록이 밀렸고, 운영 측정으로 390px CLS 0.0916, 1280px 0.0141이었다. 페이지 청크가 늦게 오는 첫 방문에서도 카드가 먼저 그려진 뒤 칩이 들어와 0.0245가 남았다. `/post` 라우트 element(`PostFeedRoute`)가 페이지 청크를 요청하는 같은 렌더에서 `usePrefetchQuery`로 카테고리를 요청하게 바꿔, 로컬 프로덕션 빌드 측정에서 두 경우 모두 0이 됐다(카테고리 응답이 게시글보다 늦게 온 1회 제외). 이 과정에서 카테고리가 429면 미리 받기와 필터 카드 마운트 재요청이 함께 실패해 "요청이 많아요" 토스트가 2개 뜨던 것을, 429·WAF 차단 안내 토스트에 원인별 고정 id를 달아 앱 전체에서 하나로 합쳤다. 칩 자리 스켈레톤과 카테고리까지 기다렸다 함께 표시하는 안은 근거를 비교한 뒤 고르지 않았다. 원인을 따라간 소스 경로·측정·기각한 안은 `docs/SEARCH.md` §10, 계획은 `docs/plans/2026-10-16-post-list-category-cls.md`. (`app/routes/index.tsx`, `entities/category/api/category.queries.ts`, `shared/lib/react-query/config/error-toast.ts`, `shared/lib/react-query/config/queryClient.ts`, `error-toast.test.ts`, `e2e/post-list-category-prefetch.spec.ts`(신규), [PR #405](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/405))

  </details>

- `post` 봇 글 숨기기를 바꿀 때 목록이 잠깐 사라지며 피드가 좌우로 흔들리던 문제
  <details><summary>배경·구현</summary>

  스위치는 zustand store 갱신을 `startTransition`으로 감싸 이전 목록을 유지하려 했지만, zustand는 `useSyncExternalStore`로 구독해 transition이 듣지 않는다([react.dev](https://react.dev/reference/react/useSyncExternalStore#caveats)). 그래서 새 조건의 목록이 캐시에 없으면 응답이 올 때까지(측정 약 0.35초) 이전 목록이 `display:none`으로 숨겨졌고, 스켈레톤은 0.5초 지연 게이트 때문에 안 떠서 자리가 비었다. 그 사이 문서가 화면보다 짧아져 세로 스크롤바가 사라지면 가운데 정렬된 본문이 스크롤바 폭의 절반(15px 스크롤바 Chrome 직접 측정: 7.5px)만큼 오른쪽으로 갔다가 돌아왔고, 스크롤을 내린 상태면 위치도 튀었다. 목록이 봇 숨기기 값을 `useDeferredValue`로 늦춰 조회하게 해, 다른 칩처럼 이전 목록을 유지하고 응답이 0.5초 넘게 늦으면 "결과를 불러오는 중이에요." 덮개를 띄운다. 효과 없던 `startTransition`과 스위치 낙관적 미러는 지웠다. 측정·원인은 `docs/SEARCH.md` §10, 계획 `docs/plans/2026-10-16-hide-bots-layout-shift.md`. (`widgets/post/post-list/hooks/usePostList.ts`, `widgets/post/post-list/hooks/usePostListSearch.ts`, `widgets/post/post-list/ui/PostListSearch.tsx`, `widgets/post/post-list/ui/PostList.test.tsx`, [PR #402](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/402))

  </details>

- `auth` 다른 계정 로그인 안내와 함께 "로그인 상태가 바뀌어서" 에러 토스트가 뜰 수 있던 문제
  <details><summary>배경·구현</summary>

  refresh가 409 `SESSION_MISMATCH`로 거절돼 이 탭만 로그아웃할 때(#391), 그 refresh를 기다리던 mutation의 `SessionChangedError` 에러 토스트는 로그아웃 유예로 꺼진다는 것이 설계였다. 그런데 보호 경로가 아니면 정리가 `clearQueries`를 타고 그 유예는 재조회가 끝나면 풀려서, 화면에 활성 쿼리가 없으면 재조회가 몇 틱 만에 끝나 유예가 에러보다 먼저 풀렸다 — 안내와 함께 "로그인 상태가 바뀌어서 처리되지 않았어요" 에러 토스트가 떴다. 전역 핸들러가 붙은 실제 `queryClient`로 mutation을 돌리는 테스트로 재현(5회 모두)한 뒤, `applySessionMismatch`가 경로와 상관없이 `clearAll`과 같은 2초 유예 창(`markClearedAt`)을 열게 했다. 그 2초 동안 토큰 없이 재조회한 요청의 401도 토스트·`clearAll` 없이 넘어간다. 실제 화면에서 이 조건(활성 쿼리 0개)이 되는 경로는 찾지 못했다. 설명은 `docs/AUTH.md` §8-B "유예 창은 경로와 상관없이 엽니다". (`shared/utils/auth.util.ts`, `shared/utils/logout-grace.util.ts`, `shared/api/session-mismatch-toast.test.ts`(신규), [PR #399](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/399))

  </details>

- `post` 동작 줄이기를 켜면 필터 대기 표시의 스피너만 멈추던 문제
  <details><summary>배경·구현</summary>

  필터 응답이 늦을 때 목록을 덮는 대기 표시(#390)는 덮개와 스피너에 `motion-reduce:animate-none`을 붙여, 동작 줄이기를 켜면 덮개는 페이드 없이 나타나고 스피너는 멈췄다. 같은 날 병합된 #392는 이 설정에서 페이드는 남기고 스피너는 2초에 한 바퀴로 느리게 돌리는 규칙을 `globals.css` 한 곳에 두기로 했는데(사용자 결정), 두 PR이 따로 진행돼 이 화면만 예외로 남았다. 두 클래스를 걷어내 다른 스피너 13곳과 같게 했다(2026-10-15 사용자 결정). 기본 설정 화면은 그대로다. (`widgets/post/post-list/ui/PostList.tsx`, `.claude/skills/motion-ux/SKILL.md`, [PR #395](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/395))

  </details>

- `shared` 맨 위로·댓글 폼 버튼 등장과 카드 hover 들림이 애니메이션 없이 바뀌던 문제
  <details><summary>배경·구현</summary>

  framer-motion을 CSS 트랜지션으로 옮길 때(2026-09-21) `initial`(등장 출발점)이 빠졌다. 그래서 맨 위로·댓글 폼 버튼은 보이는 상태로 바로 마운트돼 툭 나타나고, 사라질 때만 움직였다. 숨김 상태를 Tailwind `starting:`(CSS [`@starting-style`](https://developer.mozilla.org/en-US/docs/Web/CSS/@starting-style), MDN 표기 Baseline 2024)으로도 붙여, 처음 그려질 때 흐리고 작은 상태에서 커지며 올라오게 했다. 지원하지 않는 브라우저에서는 지금처럼 바로 나타난다. 게시글 카드 hover 들림(`-translate-y-0.5`)은 Tailwind v4에서 `translate` 속성인데, 트랜지션 대상이 `transform`이라 처음부터 바로 바뀌었다. 대상을 `translate`로 고쳤다(직접 측정: hover 직후 `translate`가 한 프레임 만에 -2px로 바뀌던 것이 9프레임에 걸쳐 올라감). 동작 줄이기를 켠 사용자에게는 #392 규칙대로 등장할 때 페이드만 된다. (`ScrollToTop.tsx`, `ScrollToCommentFormButton.tsx`, `PostCard.tsx`, `e2e/reduced-motion.spec.ts`, `.claude/skills/motion-ux/SKILL.md`, [PR #394](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/394))

  </details>

- `auth` 인증 세대가 안 바뀐 채 다른 계정이 되면 갱신이 새 계정으로 되던 문제(BE 배포 후)
  <details><summary>배경·구현</summary>

  #381의 인증 세대 확인은 이 브라우저의 모든 탭이 세대를 쓸 때만 작동해, 업데이트 전 번들로 열린 탭에서 다른 계정으로 로그인하거나 localStorage 쓰기가 실패하면 진행 중이던 요청이 여전히 새 계정으로 갱신·재실행될 수 있었다. 또 #376의 "새 세션 받아들이기"는 같은 사람이라고 가정해, 다른 계정이면 화면·폼을 그대로 둔 채 조용히 그 계정이 됐다(설계 검토에서 발견). 이제 refresh에 원 요청이 보낸 토큰을 `X-Access-Token`으로 싣고, BE가 refresh 쿠키의 회원과 다르면 409 `SESSION_MISMATCH`로 거절한다(BE [#97](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/97), 이 FE를 먼저 배포). 거절을 받으면 이 탭만 로그아웃하고(보호 경로면 `/post`, 공유 세션 플래그는 남겨 새로고침하면 쿠키 주인 계정으로 복원) 안내를 1번 띄우며(2026-10-15 사용자 결정), 함께 기다리던 요청도 끝낸다. 받아들이기 경로에서 거절되면 로그아웃 처리 뒤 쿠키 주인 계정으로 복원하고 알린다. 스토어 토큰이 아니라 원 요청 토큰을 싣는 이유: 로그아웃 뒤 늦게 온 같은 토큰의 401이 헤더 없이 갱신돼 새 계정으로 재실행되는 것을 수정 전 방식으로 재현했다. 그 자리에서 새 계정으로 바꾸지 않는 것도 같은 이유다. BE 배포 뒤 업데이트 전 번들로 열려 있던 탭은 409를 몰라 로그인 화면으로 간다(새로고침하면 끝, 일시적). 안내 토스트는 `client.ts`의 refresh catch에서 `AuthUtil`로 띄워 "transport는 토스트를 띄우지 않는다" 규칙 문구와 겹친다 — 전역 에러 핸들러로 옮기면 좋아요·북마크·조회에서 시작된 경우 안내가 안 떠서다(`docs/AUTH.md` §8-B). `/auth/refresh`를 헤더를 떼는 `isAuthEndpoint` 목록에 넣으면 확인이 꺼진다 — 테스트로 고정. 계획 `docs/plans/2026-10-15-drift-ci-and-refresh-guard.md`, 설명 `docs/AUTH.md` §8-B. (`client.ts`, `auth.util.ts`, `error.util.ts`, `useAuthEpochSync.ts`, `error-code.ts`, `texts.ts`, `e2e/auth-tab-sync.spec.ts`, `docs/AUTH.md`, `docs/COMMENT.md`, [PR #391](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/391))

  </details>

- `auth` 다른 탭에서 계정이 바뀐 순간 진행 중이던 요청이 새 계정으로 실행되던 문제
  <details><summary>배경·구현</summary>

  refresh 쿠키는 모든 탭이 한 장을 같이 쓴다. 요청이 서버에 가 있는 사이 다른 탭에서 로그아웃하고 다른 계정으로 로그인하면, 그 요청이 받은 `TOKEN_EXPIRED`(BE는 폐기된 세션의 토큰에도 이 코드를 준다)를 처리하며 새 계정의 쿠키로 갱신해 원 요청을 다시 보냈다 — A가 누른 좋아요·댓글이 B 계정으로 실행될 수 있었다. 같은 `scope`로 줄 서 있던 좋아요·북마크도 앞 요청이 끝나면 바뀐 계정으로 실행됐다. 인증 세대 동기화(#376)로 구간이 줄었지만 남아 있었다(설계 검토에서 발견). 이제 요청마다 그 토큰이 속한 인증 세대를 기억해 두고, 401 때 저장된 세대가 바뀌었으면 갱신·재시도·로그인 화면 이동 없이 `SessionChangedError`로 끝낸다(대기 요청도 함께). 줄 서 있던 좋아요·북마크는 누른 순간의 세대를 전역 `onMutate`가 기록해 두고, 차례가 왔을 때 세대가 바뀌었으면 보내지 않고 같은 에러로 끝낸다(실패로 끝나 롤백이 돌고 결과를 기다리던 화면도 풀린다 — 처음엔 줄 선 것을 버렸으나 끝나지 않아 북마크 폴더 대화상자가 잠길 수 있어 바꿨다, 2026-10-14 사용자 결정). 같은 수정으로 함께 고쳐진 것: 같은 탭 로그아웃 순간 진행 중이던 요청이 `/post`로 옮겨진 사용자를 `/auth/login`으로 다시 보내던 것, 인라인 로그인 직전에 보낸 비로그인 요청의 `NOT_LOGGED_IN`이 방금 한 로그인을 지우던 것 — 셋 다 수정 전 코드로 먼저 재현했다. 사용자가 누른 동작이 이렇게 끝나면 "로그인 상태가 바뀌어서 처리되지 않았어요" 토스트를 띄우고, 조회·로그아웃 반영 중에는 조용하다. 감수한 것: 다른 탭에서 같은 계정으로 다시 로그인한 순간 진행 중이던 요청도 실패로 끝난다(토큰이 불투명해 같은 계정인지 가릴 수 없다). 계획 `docs/plans/2026-10-14-session-changed-guard.md`, 설명 `docs/AUTH.md` §8-B. (`client.ts`, `auth-epoch.util.ts`, `auth.store.ts`, `mutation-auth-epoch.ts`(신규), `queryClient.ts`, `interaction.queries.ts`, `bookmark-folder.queries.ts`, `common.type.ts`, `error-toast.ts`, `retry-policy.ts`, `texts.ts`, `e2e/auth-tab-sync.spec.ts`, `docs/AUTH.md`, `docs/FE-ARCHITECTURE.md`, [PR #381](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/381))

  </details>

- `post` 목록 조회가 한 번 실패하면 검색 조건을 바꿔도 에러 문구가 남던 문제
  <details><summary>배경·구현</summary>

  피드 목록의 에러 경계(`AsyncBoundary`)에 리셋 조건이 없어, 한 번 실패하면 라벨·범위 칩을 바꿔도 새로고침 전까지 "포스트를 불러오는 중 오류가 발생했어요."가 남았다(2026-10-14 운영에서 응답 500 주입으로 재현). `AsyncBoundary`가 선택 prop `resetKeys`를 받게 하고, 목록은 검색 조건(q·filter·봇 숨기기)을 넘긴다. 에러 경계를 풀 때 실패한 목록 쿼리를 캐시에서 지운다 — TanStack Query는 이미 마운트된 suspense 쿼리가 에러 상태인 키로 바뀌면 다시 요청하지 않아(query-core `shouldFetchOptionally`), 남겨 두면 실패했던 조건을 다시 고를 때 요청 없이 같은 에러가 떴다. 설명 `docs/SEARCH.md` §10, 계획 `docs/plans/2026-10-14-post-filter-pending-bugs.md`. (`AsyncBoundary.tsx`, `post.keys.ts`, `usePostList.ts`, `PostList.tsx`, `PostList.test.tsx`(신규), [PR #385](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/385))

  </details>

- `post` 목록 로딩 중 뒤로가기를 하면 필터 칩이 켜진 채 남던 문제
  <details><summary>배경·구현</summary>

  칩을 누르고 새 목록이 오기 전에 뒤로가기를 하면 URL과 목록은 원래대로인데 칩만 켜진 채 남았고, 다음 칩을 누르면 취소했던 범위 필터가 되살아나기도 했다. 뒤로가기(POP)는 돌아간 항목의 `location.key`를 그대로 되돌려줘, 커밋 전에 원래 항목으로 돌아가면 React 쪽에서는 아무 변화가 없어 칩 미러와 아직 반영 안 된 URL 쓰기 의도(pending)가 정리되지 않았다. 라우터 구독(`router.subscribe`)을 주입받는 `RouterEvents.onPop`으로 POP을 받아 pending을 비우고 칩을 돌아간 URL에 맞춘다 — raw `popstate` 리스너는 `docs/DECISIONS.md` 뒤로가기 정책의 금지 사항이라 쓰지 않았다. 설명 `docs/SEARCH.md` §5·§10. (`router-events.ts`(신규), `RouterProvider.tsx`, `useSearchParamsDraft.ts`, `usePostListSearch.ts`, `setup.ts`, `usePostList.test.tsx`, [PR #385](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/385))

  </details>

- `post` 목록 로딩 중 라벨을 연달아 누르면 먼저 누른 라벨이 사라지던 문제
  <details><summary>배경·구현</summary>

  라벨 칩 토글이 아직 반영 안 된 pending이 아니라 화면에 반영된 검색어로 새 검색어를 만들어 통째로 덮어써, 로딩 중 두 번째 라벨을 누르면 첫 번째가 지워졌다. 2026-09-14 수정은 범위 칩(`toggleFilter`)만 pending 기준으로 바꿨고 라벨은 빠져 있었다. `usePostListParams`에 `toggleSearchTag`를 두어 범위 칩과 같은 방식(draft 기준)으로 계산하고, 쓰는 곳이 없어진 `setSearch`는 지웠다. 설명 `docs/SEARCH.md` §10. (`usePostList.ts`, `usePostListSearch.ts`, `usePostList.test.tsx`, [PR #385](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/385))

  </details>

- `shared` 좋아요를 연달아 누르면 깜빡이거나 마지막 클릭과 다른 상태로 끝나던 문제
  <details><summary>배경·구현</summary>

  2026-10-13 좋아요를 연타한 토글 요청 둘이 토큰 갱신 뒤 같은 순간에 재시도되어 BE가 500을 냈다(BE 쪽은 BE #79에서 수정). FE도 같은 글의 요청이 동시에 나갔고, 응답이 온 순서대로 화면을 덮어 앞 상태로 깜빡였으며, 실패하면 각자 자기 스냅샷으로 되돌렸다. 게시글·댓글 좋아요를 토글(`POST`)에서 상태 지정형(`PUT` 좋아요, `DELETE` 취소)으로 바꾸고, 같은 대상의 요청은 TanStack Query `scope`로 한 줄로 보낸다(화면은 클릭마다 즉시 바뀜). 응답 반영과 롤백은 그 대상의 마지막 요청에서만 하고, 마지막 요청이 실패하면 되돌린 뒤 캐시를 무효화해 서버 값으로 맞춘다. 세션 만료로 로그아웃할 때 mutation 캐시도 비워, 끝나지 않은 요청이 줄 맨 앞에 남아 재로그인 뒤 좋아요가 안 나가는 일을 막는다. 함께 고친 것: 북마크 화면(폴더 목록)에서 좋아요를 눌러도 화면이 안 바뀌던 문제, 실패 시 콘솔에 남던 `Uncaught (in promise)`. 근거·기각한 대안은 `docs/DECISIONS.md` 2026-10-13, 계획 `docs/plans/2026-10-13-like-concurrency.md`. (`interaction.api.ts`, `interaction.keys.ts`·`interaction.dto.ts`(신규), `interaction.queries.ts`, `LikePostButton.tsx`, `LikeCommentButton.tsx`, `auth.util.ts`, `api.ts`, `openapi.json`, `openapi.gen.ts`, [PR #351](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/351))

  </details>

- `bookmark` 낡은 화면에서 북마크를 제거하면 되살아나거나 요청이 겹치던 문제
  <details><summary>배경·구현</summary>

  북마크 토글(`POST /post/{postId}/bookmark`)은 서버가 "지금의 반대"를 정해, 다른 기기에서 이미 해제한 글을 낡은 화면에서 "북마크 제거"로 누르면 북마크가 다시 생겼다. 다이얼로그는 화면 상태로, mutation은 캐시로 방향을 따로 계산해 둘이 어긋나면 "제거"를 눌렀는데 화면엔 저장으로 떴다. 되돌리기 토스트(8초)가 다이얼로그보다 오래 남아, 되돌리기가 진행 중일 때 다이얼로그를 다시 열어 누르면 요청이 겹쳐 늦게 도착한 쪽이 이겼다. 좋아요와 같은 방식으로 저장 `PUT`·해제 `DELETE`를 쓰고 호출부가 원하는 상태를 넘긴다. 저장은 기존 폴더 소속을 유지하고, 응답의 `isBookmarked`·`folderIds`로 상세·피드를 맞춘다. 같은 글의 북마크 요청 5종(저장·해제·폴더 추가·제거·비우기)은 공유 `scope`(`bookmarkPostScope`)로 클릭 순서대로 보내고, 응답 반영·롤백은 그 줄의 마지막 요청에서만 한다(`isLastPendingBookmarkMutation`). 이미 그 상태면 폴더 수를 바꾸지 않는다. 근거는 `docs/DECISIONS.md` 2026-10-13 북마크 항목, 계획은 `docs/plans/2026-10-13-bookmark-set-state.md`.
  (`interaction.api.ts`, `interaction.keys.ts`, `interaction.queries.ts`, `interaction.dto.ts`, `bookmark-folder.keys.ts`, `bookmark-folder.queries.ts`, `@x/interaction.ts`, `useBookmarkFolders.ts`, `post.handlers.ts`, `openapi.gen.ts`, [PR #358](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/358))

  </details>

- `bookmark` 마지막 폴더를 빼면 다른 기기가 추가한 폴더까지 지워지던 문제
  <details><summary>배경·구현</summary>

  다이얼로그는 화면이 아는 소속이 하나뿐이면 "마지막 폴더"로 보고 북마크째 해제했다. 화면이 낡아 다른 기기가 그사이 다른 폴더에도 추가해 뒀다면 북마크 삭제의 FK cascade로 그 소속까지 말없이 지워졌고, 되돌리기는 마지막 폴더만 복구했다. 이제 마지막 폴더 해제는 폴더 제거 API에 `removeBookmarkIfEmpty=true`로 요청해 서버가 실제 남은 소속을 보고 판단한다. 화면은 지금처럼 즉시 해제로 바뀌고, 다른 소속이 남았다는 응답이 오면 그 소속으로 교정되며 토스트는 일반 제거만 띄운다. 계획은 `docs/plans/2026-10-14-last-folder-keeps-others.md`.
  (`interaction.api.ts`, `interaction.queries.ts`, `useBookmarkFolders.ts`, `usePostCardBookmarkFolderDialog.ts`, `bookmark-folder.handlers.ts`, [PR #364](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/364))

  </details>

- `bookmark` 이미 폴더에 있는 글을 미분류로 저장하면 잘못된 토스트가 뜨던 문제
  <details><summary>배경·구현</summary>

  다른 기기에서 이미 폴더에 저장한 글을 낡은 화면에서 "미분류"로 저장하면, 서버는 기존 폴더 소속을 그대로 두는데 토스트는 "미분류에 저장했어요."를 띄우고 "보기"도 미분류로 보냈다. 저장 응답의 `folderIds`에 소속이 있으면 "이미 다른 폴더에 저장돼 있어요."를 띄우고 "보기"는 북마크 전체로 보낸다.
  (`usePostCardBookmarkFolderDialog.ts`, `useBookmarkFolders.ts`, `texts.ts`, [PR #363](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/363))

  </details>

- `shared` 입력 직후의 바깥 클릭·뒤로가기를 가드가 놓칠 수 있던 문제 수정
  <details><summary>배경·구현</summary>

  로그인 모달의 "입력이 있으면 바깥 클릭으로 닫지 않기"와 폼 이탈 가드 등록이 `useEffect`라 화면이 그려진 뒤에야 켜졌다. CI e2e에서 재시도로만 통과한 경우가 최근 성공 run 40건 중 3건이었고, 테스트는 로그인 모달과 회원가입 이탈 확인 두 개였다. 로그인 모달은 원인을 재현했다: CPU 6배 스로틀에서 입력 직후의 바깥 클릭이 모달을 닫아 30회 중 26회 실패했고, `useLayoutEffect`로 바꾼 뒤 0회가 됐다(직접 측정). 회원가입은 같은 조건에서 재현되지 않아, 같은 구조(가입 실패 후 화면은 바뀌었는데 이탈 가드 등록은 늦음)라는 코드 근거로 함께 고쳤다. 사람 손으로는 거의 생기지 않는 짧은 틈이다. 함께 CI의 Playwright에 `failOnFlakyTests`를 켜, 재시도로만 통과한 테스트도 실패로 친다. 상세는 `docs/UNSAVED-CHANGES-GUARD.md` §10, 계획 `docs/plans/2026-10-13-e2e-flaky-layout-effect.md`. (`useUnsavedChanges.ts`, `useLogin.ts`, `playwright.config.ts`, [PR #354](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/354))

  </details>

- `shared` 에러 화면의 noindex 메타가 화면이 그려진 뒤에야 붙던 문제
  <details><summary>배경·구현</summary>

  `useNoIndex`가 `useEffect`로 메타를 달아, 게시글 404 안내 화면과 앱 404 페이지가 먼저 그려지고 `noindex`는 그 뒤에 붙었다. 단위 테스트 "안내 화면이 떠 있는 동안 noindex 메타를 단다"가 그 틈에 걸려 CI에서 가끔 실패했고(FE #357 첫 실행), 같은 테스트를 10개씩 동시에 돌리는 부하 재현에서 40번 중 2번 실패했다(직접 측정). 필수 체크가 켜져 이 실패가 머지를 막게 되면서 고쳤다. 테스트 단언은 그대로 두고 `useLayoutEffect`로 바꿔 화면을 그리기 전에 메타를 단다(같은 재현 80번 중 실패 0번). 상세는 `docs/POST.md` §10. (`useNoIndex.ts`, [PR #360](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/360))

  </details>

- `infra` 배포 중 새 HTML이 아직 없는 청크를 가리켜 흰 화면이 날 수 있던 문제
  <details><summary>배경·구현</summary>

  배포 워크플로가 `index.html`을 해시 자산보다 먼저 올려, 새 HTML이 아직 S3에 없는 entry 청크를 가리키는 공백이 생겼다(2026-10-14 run 38515585972 실측 21.6초). CloudFront 최소 TTL이 1초라 그 사이 들어온 방문자는 새 HTML을 받고 청크 403으로 흰 화면을 봤고, JS가 하나도 실행되지 않아 자동 복구도 없었다. 업로드 순서를 assets → fonts → 그 외 → Service Worker → `index.html`·`404.html` → `version.json`으로 바꿔, HTML이 가리키는 파일이 항상 먼저 있게 했다. 배포 문서의 "`--delete`로 옛 파일 삭제" 서술과 옛 청크까지 지우던 수동 배포 명령도 실제 동작(assets 보존)에 맞게 고쳤다. 계획 `docs/plans/2026-10-14-cache-strategy.md`. (`.github/workflows/deploy.yml`, `docs/DEPLOY.md`, `docs/SYSTEM-ARCHITECTURE.md`, [PR #366](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/366))

  </details>

- `shared` 새 배포 후 청크 로드 실패 복구가 일부 동작하지 않던 문제
  <details><summary>배경·구현</summary>

  `main.tsx`의 청크 실패 리스너가 2026-03부터 `vite:preload-error`를 듣고 있었는데 Vite는 `vite:preloadError`만 보내 한 번도 실행되지 않았다. JS 청크 실패는 에러 경계가 대신 새로고침해 티가 나지 않았지만, CSS 프리로드 실패는 청크 에러로 판별되지 않아 일반 에러 화면이 떴다. 또 같은 경로에서 새로고침하고도 다시 실패하면 안내도 버튼도 없이 스피너만 계속 돌았다. 리스너 이름을 고치고, 리스너와 에러 경계가 "경로별 세션당 1회 새로고침" 판단을 `ChunkReloadUtil`로 공유하게 했다(리스너가 먼저 새로고침을 건 뒤 렌더된 에러 경계가 "이미 시도함"으로 오판해 에러 화면이 깜빡이지 않게 페이지 단위 플래그를 둔다). 재시도가 소진되면 기존 "문제가 발생했어요" 화면과 홈 버튼을 보여준다. FCM SDK 청크 로드 실패가 처리되지 않은 rejection으로 남던 것도 잡았다. (`main.tsx`, `chunk-reload.util.ts`(신규), `AppErrorFallback.tsx`, `fcm.ts`, `useFcmForegroundMessage.ts`, `docs/NEW-VERSION-RELOAD.md`, [PR #366](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/366))

  </details>

### Notes

- **BE 먼저 배포 필수** — BE `link-sphere_BE_NEW` [PR #80](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/80)(`PUT`/`DELETE /post/{postId}/like`, `/comment/{commentId}/like`)이 있어야 한다. 구버전 BE에는 이 경로가 없어 좋아요가 전부 실패한다(롤백만 되고 토스트 없음). 2026-10-13 BE 운영에 배포됨.
- **BE 먼저 배포 필수** — BE `link-sphere_BE_NEW` [PR #85](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/85)(`PUT`/`DELETE /post/{postId}/bookmark`)가 있어야 한다. 구버전 BE에는 이 경로가 없어 북마크 저장·해제가 전부 실패한다(롤백 + 실패 토스트). 2026-10-13 BE 운영에 배포됨.
- **BE 먼저 배포 필수** — BE `link-sphere_BE_NEW` [PR #89](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/89)(`DELETE /bookmark/{postId}/folders/{folderId}`의 `removeBookmarkIfEmpty` 옵션)가 있어야 한다. 구버전 BE는 이 옵션을 무시해, 마지막 폴더를 빼도 북마크가 미분류로 남는다(에러는 없음).
- **BE 먼저 배포 필수** — BE `link-sphere_BE_NEW` [PR #94](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/94)(`GET /post`의 `filter=isLiked`)가 있어야 한다. 구버전 BE는 모르는 `filter` 값을 조용히 무시해, "좋아요한" 칩을 켜도 전체 피드가 나온다.
- **BE 먼저 배포 필수** — BE `link-sphere_BE_NEW` [PR #127](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/127)(`PUT`/`DELETE /bookmark/folders/{folderId}/pin`, 폴더 응답의 `pinnedAt`)이 있어야 한다. 구버전 BE에는 이 경로가 없어 폴더 고정이 전부 실패한다(롤백 + 실패 토스트). 2026-10-26 BE 운영에 배포됨.

## [0.19.0] - 2026-10-12

### Added

- `post` 등록·수정 폼에서 URL을 입력하면 등록 전에 링크 미리보기 카드를 보여줌
  <details><summary>배경·구현</summary>

  등록 결과(제목·설명·썸네일)를 등록한 뒤에야 볼 수 있었다. URL 칸 바로 아래에 카드로 먼저 보여준다 (Slack·LinkedIn의 작성 중 미리보기 방식). 입력이 0.5초 멈추고 형식이 맞을 때만 BE `GET /link-preview`에 묻는다. BE가 결과를 10분 캐시해 등록 때 재사용하므로, 등록이 빨라지고 저장되는 글이 본 미리보기와 같아진다. 도메인 없음처럼 등록해도 실패할 URL은 카드 대신 URL 칸 에러로 미리 알리고, 그 외 실패는 "그래도 등록할 수 있어요"만 보여준다. 수정 폼은 URL을 바꿨을 때만 보여준다. 위치·모양은 시안 비교 후 선택(`docs/DECISIONS.md` 2026-10-03 "응답 대기" 항목).
  (`useLinkPreview.ts`·`LinkPreviewCard.tsx`(신규), `post.api.ts`, `post.keys.ts`, `post.queries.ts`, `useCreatePost.ts`, `useUpdatePost.ts`, `CreatePostForm.tsx`, `UpdatePostForm.tsx`, `api.ts`, `texts.ts`, [PR #310](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/310))

  </details>

### Changed

- `post` 좋아요 토글 직후 서버가 반환한 likeCount로 캐시를 교정함
  <details><summary>배경·구현</summary>

  낙관적 ±1 추정이 3분(staleTime) 동안 실제 DB 값과 어긋날 수 있었다. 두 사용자가 동시에 같은 게시글에 좋아요를 누르면 각자의 캐시가 서로 다른 기준에서 ±1을 적용하기 때문이다. BE 토글 응답을 `{ isLiked }` → `{ isLiked, likeCount }`로 확장(동일 트랜잭션 내 COUNT 쿼리)하고, FE `onSuccess`에서 서버 권위값으로 detail + list 캐시를 즉시 교정한다. (`interaction.api.ts`, `interaction.queries.ts`, `interaction.queries.test.ts`, `post.handlers.ts`, `openapi.json`, `openapi.gen.ts`, [PR #338](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/338))

  </details>

- `comment` 등록·수정 실패 원인을 버튼 위에 보여줌(이미지 형식·용량·업로드 한도·저장소·연결)
  <details><summary>배경·구현</summary>

  댓글 등록이 실패하면 원인과 상관없이 거의 다 "서버 오류가 발생했어요." 토스트였다. 이제 `CommentUtil.resolveSubmitError`가 실패 단계와 원인을 나눠, 첨부 썸네일과 버튼 사이의 `FormAlert`에 고칠 방법이나 기다릴 시간을 남긴다(댓글 등록·답글·수정 mutation은 `manualErrorHandling`).
  - 업로드 단계: 허용 밖 형식, 10MB 초과, 업로드 한도(`Retry-After`를 분으로), 저장소 혼잡·장애, 연결 끊김. `uploadImageAndGetUrl`이 `ImageUploadError`로 감싸고, Supabase가 HTTP 400 본문 `statusCode`에 담는 원인("413"·"415"·"544")을 읽는다.
  - 본 요청: 504·연결 끊김은 저장됐을 수 있어 "확인해주세요"와 함께 댓글 목록·개수를 다시 불러온다(등록·답글만). 글·답글 대상·수정 대상 삭제는 각각 안내한다(BE #68의 `COMMENT_NOT_FOUND`·`COMMENT_DELETED`).
  - 요청 도중 폼이 닫히면(답글 취소·모바일 바 접기) 같은 문구를 토스트로 대신 띄운다.

  `fetch` reject는 `NetworkError`로 바꿔 브라우저 문구(`'Failed to fetch'`) 비교 없이 판별한다. 프로필 사진 저장 실패 토스트도 같은 원인별 문구를 쓴다. 위치는 시안 비교 후 사용자가 골랐다(`docs/DECISIONS.md` 2026-10-06). (`comment.util.ts`, `comment.keys.ts`, `comment.queries.ts`, `useCreateComment.ts`, `useUpdateComment.ts`, `CommentForm.tsx`, `CommentEditForm.tsx`, `uploadImageAndGetUrl.ts`, `upload.api.ts`, `client.ts`, `common.type.ts`, `error.util.ts`, `error-code.ts`, `account.queries.ts`, `texts.ts`, `docs/COMMENT.md`, [PR #330](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/330))

  </details>

- `infra` 없는 경로(`/oops`, `/.git/config` 등)가 200 대신 404 상태로 응답함
  <details><summary>배경·구현</summary>

  SPA라 앱 라우트가 아닌 경로도 index.html을 200으로 돌려주고 화면만 404 페이지였다. Google은 2xx로 에러 화면을 보이면 _"Search Console이 soft 404 에러를 표시한다"_ (번역, [HTTP 상태 코드 문서](https://developers.google.com/search/docs/crawling-indexing/http-network-errors))고 쓴다. viewer-request Function(`spa-fallback.js`)에 앱 라우트 목록을 넣어 아닌 경로는 `/404.html`(배포 때 올리는 index.html 사본)로 보내고, 새 viewer-response Function(`spa-status.js`)이 그 응답의 상태만 404로 바꾼다. body를 지정하지 않으면 원래 본문이 그대로 가므로([CloudFront Functions 이벤트 구조](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/functions-event-structure.html)) 화면은 기존 404 페이지 그대로다. 라우트 목록이 앱과 어긋나면 `cloudfront-functions.test.ts`가 실패한다. `/.env` 같은 WAF 차단 경로, `/api/*`, 확장자 있는 정적 파일은 바뀌지 않는다. Function은 수동 배포라 이 PR 병합 후 `docs/DEPLOY.md` 절차로 반영한다. (`spa-fallback.js`, `spa-status.js`(신규), `cloudfront-functions.test.ts`(신규), `deploy.yml`, `docs/DEPLOY.md`, `docs/SYSTEM-ARCHITECTURE.md`, `docs/FE-ARCHITECTURE.md`, [PR #324](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/324))

  </details>

- `post` 삭제·비공개 글 주소로 들어오면 목록으로 보내지 않고 그 자리에서 안내함
  <details><summary>배경·구현</summary>

  지금까지는 "포스트를 찾을 수 없어요" 토스트를 띄우고 목록으로 replace 이동했다. 사라지는 토스트에만 기대고, 어떤 링크가 죽었는지 주소까지 잃게 했다. 이제 같은 주소에서 아이콘·제목·설명과 "목록으로" 링크(버튼 모양)를 보여준다. 이동이라 버튼 onClick 대신 링크로 뒀다([W3C APG](https://www.w3.org/WAI/ARIA/apg/patterns/link/)는 네이티브 `<a href>`를 권장). BE가 삭제와 비공개를 같은 404로 응답하므로 문구도 둘을 함께 덮는다. React Router 공식 패턴(없는 레코드는 그 라우트의 에러 화면에서 안내, [errorElement](https://reactrouter.com/6.30.3/route/error-element))을 따랐다. 안내 화면과 일반 404 페이지에는 `noindex` 메타를 단다. SPA라 200으로 응답하는 에러 화면이 검색엔진에 색인되는 soft 404를 Google이 JS로 noindex를 넣는 방법으로 피하라고 안내한다([JavaScript SEO 기본](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)). 화면 모양은 시안 3개를 비교해 골랐다. (`useNoIndex.ts`(신규), `PostDetailPage.tsx`, `NotFoundPage.tsx`, `texts.ts`, `usePostNotFoundRedirect.ts`(삭제), [PR #322](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/322))

  </details>

- `shared` 403·404·500 페이지의 "홈" 버튼을 버튼 모양의 링크로 바꿈
  <details><summary>배경·구현</summary>

  세 에러 페이지가 각자 `useNavigate`로 홈 이동 핸들러를 만들어 버튼 `onClick`으로 넘겼다. 이동은 링크로 두는 게 관례다. [W3C ARIA APG](https://www.w3.org/WAI/ARIA/apg/patterns/link/)는 _"href 속성이 있는 HTML `<a>` 요소 같은 네이티브 링크 요소를 쓰도록 강력히 권장"_ (번역)하고, Next.js 공식 not-found 예제도 페이지에 `<Link href="/">`를 둔다. 링크가 되면 화면낭독기가 "링크"로 읽고, 가운데 클릭으로 새 탭에서 열 수 있다. 겉모습은 그대로다. `ErrorLayout`에 `homeTo`를 추가해 `Button asChild` + `Link`로 렌더하고, 라우터 밖에서도 뜨는 `AppErrorFallback`(새로고침으로 앱 상태를 비우는 게 목적)만 기존 `onHomeClick`을 쓴다. (`ErrorLayout.tsx`, `ErrorLayout.stories.tsx`, `ErrorLayout.test.tsx`(신규), `NotFoundPage.tsx`, `ForbiddenPage.tsx`, `ServerErrorPage.tsx`, [PR #323](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/323))

  </details>

- `shared` 알림·확인창을 열고 닫을 때 그 창을 부르는 컴포넌트가 다시 렌더되지 않음
  <details><summary>배경·구현</summary>

  `useAlert`가 셀렉터 없이 알림 스토어 전체를 구독해, 알림이 열리고 닫힐 때마다 이 훅을 쓰는 모든 컴포넌트(게시글 카드·삭제 훅·폴더 트리 등)가 다시 렌더됐다. react-doctor 정적 검사(`zustand-no-whole-store-destructure`, 2026-10-04)로 발견했다. `openAlert`·`openConfirm`만 셀렉터로 구독하도록 바꿨고, 반환 형태는 그대로다. 같은 스토어를 이미 셀렉터로 구독하던 `useUnsavedChangesGuard.ts`를 따랐다. (`alert.store.ts`, `alert.store.test.ts`(신규), [PR #314](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/314))

  </details>

- `post` 등록·수정 실패 원인을 입력칸 또는 버튼 위 안내로 보여줌(토스트 대신)
  <details><summary>배경·구현</summary>

  실패가 "포스트 생성에 실패했어요." 토스트 하나로만 보여 무엇을 고쳐야 할지 알 수 없었다. `PostUtil.resolveSubmitError`가 서버 code·status로 나눈다.
  - 고칠 수 있는 실패: 그 입력칸 아래 에러. 도메인 없음, 내부망, URL 형식, 사라진 폴더.
  - 그 외: 버튼 위 `FormAlert`(신규 공용 컴포넌트, 스토리 포함). 요청 한도(`Retry-After`를 분으로), 네트워크, 응답 지연(피드 확인 링크), 이메일 미인증, WAF 차단.

  등록·수정 mutation은 전역 토스트를 끄고(`manualErrorHandling`) 훅이 직접 안내한다. 사라진 폴더면 폴더 목록을 다시 불러온다. `client.ts`는 429의 `Retry-After`를 `ApiError.retryAfterSeconds`에 담는다. 근거와 시안 비교는 `docs/DECISIONS.md` 2026-10-03 "실패 원인 노출" 항목.
  (`post.util.ts`·`FormAlert.tsx`(신규), `useCreatePost.ts`, `useUpdatePost.ts`, `CreatePostForm.tsx`, `UpdatePostForm.tsx`, `post.queries.ts`, `client.ts`, `error-code.ts`, `texts.ts`, [PR #309](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/309))

  </details>

- `post` 게시글 등록·수정이 응답을 기다렸다가 이동, 실패하면 입력을 그대로 남김
  <details><summary>배경·구현</summary>

  작성·수정은 요청을 보내자마자 폼을 비우고 목록으로 이동해서, 요청이 실패하면(429·500·WAF 403) 입력이 이미 사라진 뒤였다. 운영 로그 실측(직접 측정) 결과 등록은 중앙값 2.7초·최대 6.5초라, 버튼을 "등록 중..."/"수정 중..."으로 바꾸고 응답을 기다린다. 성공하면 이동하고, 실패하면 폼과 이탈 가드를 남겨 바로 다시 시도할 수 있다. 하단 진행 토스트는 버튼 라벨과 겹쳐 작성·수정 관찰을 뺐다(계정 수정만 남음). 비동기 크롤링 등 대안 비교와 근거는 `docs/DECISIONS.md` 2026-10-03 항목. (`useCreatePost.ts`, `useUpdatePost.ts`, `CreatePostForm.tsx`, `UpdatePostForm.tsx`, `PostMutationLoadingToast.tsx`, [PR #308](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/308))

  </details>

### Security

- `shared` 알림 서비스 워커의 Firebase 설정을 레포에서 빼고 빌드 값으로 주입
  <details><summary>배경·구현</summary>

  서비스 워커(`public/firebase-messaging-sw.js`)는 `import.meta.env`를 못 읽어 Firebase 설정을 평문으로 적어 공개 레포에 커밋해 왔고(2026-03-02부터), 2026-10-02 #301에서는 `.env.example`에 실제 값까지 넣었다. 앱이 빌드 때 주입된 `VITE_FIREBASE_*` 값을 서비스 워커 등록 URL의 쿼리로 넘기고 서비스 워커가 `self.location`에서 읽도록 바꿨고, `.env.example`은 빈 값으로 되돌렸다. 교체 가능한 값은 새로 발급한다(VAPID 키 교체 완료, apiKey·appId 이어서). 등록 URL이 바뀌면 브라우저가 서비스 워커를 새로 설치하는데, 설치 직후엔 활성 워커가 없어 첫 알림 등록이 "no active Service Worker"로 실패하던 문제도 `navigator.serviceWorker.ready`를 기다리도록 함께 고쳤다.
  (`public/firebase-messaging-sw.js`, `src/shared/lib/firebase/fcm.ts`, `.env.example`, `docs/FCM-PUSH-NOTIFICATION.md`, `README.md`, `docs/ONBOARDING.md`, [PR #302](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/302))

  </details>

### Fixed

- `infra` 연속 병합 때 자동 변경 이력(HISTORY.md) 항목이 빠지던 문제 수정
  <details><summary>배경·구현</summary>

  Gemini History Updater는 실행에 약 30초가 걸리는데, 그사이 main에 다른 PR이 병합되거나 BE 히스토리 실행이 먼저 push하면 자기 push가 `rejected (fetch first)`로 거절되고 끝났다. 재시도가 없고 다음 실행은 자기 커밋 범위만 보므로 그 항목은 복구되지 않았다(2026-10-12 #338 병합 26초 뒤 #339가 병합돼 #338 항목 유실). 09-16~10-12 실행 200건 중 22건이 실패했고, 그중 경합 거절이 11건(나머지 11건은 09-20 규칙셋 위반으로 규칙셋 수정 뒤 0건)이었다. 이제 스크립트는 Gemini 결과를 임시 파일로만 남기고, 워크플로가 최신 main을 받아 그 항목을 맨 위에 붙여 push하며 거절되면 최대 5회 다시 받아 붙인다. `git pull --rebase`는 상대가 다른 히스토리 실행이면 둘 다 1행에 붙여 충돌하므로 쓰지 않았다. 로컬 bare 저장소로 수정 전 블록은 같은 거절을 재현했고, 수정 후 블록은 main 이동·push 직전 끼어들기·5회 소진·항목 없음 네 경우 모두 기대대로 동작했다. 이미 빠진 항목 중 #338만 병합 뒤 보충한다. (`.github/workflows/history.yml`, `scripts/generate-history.js`, [PR #341](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/341))

  </details>

- `shared` 요청이 너무 많아 보안 정책에 막혔을 때 원인과 다른 안내가 뜨던 문제 수정
  <details><summary>배경·구현</summary>

  2026-10-11 WAF `RateLimit-PerIP`(IP당 5분 1000회)를 Block으로 바꾸면서, 이 규칙에 걸린 요청도 내용 검사 룰과 같은 403으로 와 `EDGE_BLOCKED`로 분류된다(Free 플랜이라 응답을 바꿀 수 없어 FE가 둘을 구분할 수 없다). 그런데 안내 문구는 "내용이 너무 길거나 허용되지 않는 문자"만 말해서, 피드를 보다가 막힌 사람에게도 입력 내용을 탓했다. 기존 두 문장은 그대로 두고 "짧은 시간에 요청이 많았다면 잠시 후 다시 시도해주세요."를 덧붙였다. 전역 토스트·글 등록 안내 박스·댓글 버튼 위 안내가 같은 문구를 쓴다. 후보 비교 후 사용자가 골랐다. (`texts.ts`, `docs/DEPLOY.md`, [PR #336](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/336))

  </details>

- `auth` 토큰 갱신 직후 늦게 도착한 401 때문에 로그인이 풀리던 문제 수정
  <details><summary>배경·구현</summary>

  액세스 토큰이 만료된 채 여러 요청이 나가면 첫 401만 refresh하고 나머지는 큐에서 기다린다. 그런데 refresh가 끝나는 즉시 큐가 닫혀(리더의 `finally`가 재시도 완료를 기다리지 않음), 그 뒤에 도착한 401은 refresh를 한 번 더 불렀다. BE는 refresh마다 세션을 회전시키므로 첫 refresh 토큰으로 재시도 중이던 요청이 만료돼 재시도 상한(1회)에 걸리고 로그인 화면으로 이동했다. 이제 401을 받은 요청이 보낸 토큰과 지금 토큰이 다르면 refresh 없이 지금 토큰으로 재시도한다. refresh 실패 시 대기 요청을 reject하지 않고 pending으로 두는 기존 동작은 그대로 두고 이유를 주석·테스트로 고정했다. 두 탭이 같은 순간 refresh하는 경우는 다루지 않았다(`docs/AUTH.md` §11 항목 8).
  (`src/shared/api/client.ts`, `client.test.ts`(Case 1-3·2-1 추가), `docs/AUTH.md`, [PR #333](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/333))

  </details>

- `comment` 첨부 허용 형식·크기를 업로드 버킷 설정에 맞춤(HEIC·HEIF 제외, SVG·GIF 10MB)
  <details><summary>배경·구현</summary>

  바로 아래 항목을 배포한 뒤 버킷 설정을 Storage API로 확인해 보니, 버킷이 이미 10MB·png/jpeg/jpg/
  gif/webp로 제한돼 있었다. 그래서 FE가 허용 목록에 넣은 SVG·AVIF·HEIC·HEIF와 10~15MB GIF·SVG는
  고를 때는 통과해도 업로드에서 거부됐다. 사용자 결정(2026-10-05)에 따라 버킷에 AVIF·SVG를 더하고
  (Storage API로 변경), FE 허용 목록에서 HEIC·HEIF를 뺐다(MDN 웹 이미지 형식 가이드에 없는 형식이라
  보는 브라우저에 따라 깨질 수 있음). SVG·GIF(리사이즈 안 함) 상한은 15MB에서 버킷과 같은 10MB로
  낮췄다. (`image-format.ts`, `resizeImage.ts`, `texts.ts`, `docs/COMMENT.md`)

  </details>

- `infra` 로그인 필요 페이지 성능 측정(`pnpm perf:lh:auth`)이 시작부터 실패하던 문제
  <details><summary>배경·구현</summary>

  측정 전에 자동 로그인하는 `scripts/lighthouse-login.js`가 두 군데에서 막혀, 도입(#195) 이후 한 번도 끝까지 돌지 못했다. LHCI는 이 파일을 `require()`로 불러오는데 레포가 `"type": "module"`이라 `.js`가 ESM으로 읽혀 `module.exports`에서 로드부터 실패했다(`ReferenceError: module is not defined in ES module scope`, LHCI와 같은 방식으로 불러와 재현). 로드되더라도 로그인 주소를 측정 URL의 마지막 경로 조각만 떼서 만들어 `/post/submit`이 없는 라우트 `/post/auth/login`이 됐다. 파일을 `lighthouserc*.cjs`처럼 `.cjs`로 바꾸고 로그인 주소를 오리진 기준으로 만든다. CI는 공개 페이지만 재서(`pnpm perf:lh`) 드러나지 않았다. 실제 로그인까지 이어지는 전체 실행은 테스트 계정 비밀번호가 필요해 확인하지 못했다.
  (`scripts/lighthouse-login.cjs`(개명), `lighthouserc.auth.cjs`, `docs/PERFORMANCE.md`, [PR #327](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/327))

  </details>

- `comment` 업로드한 SVG가 링크로 보이던 문제, 허용 밖 이미지 형식이 "서버 오류"로만 보이던 문제
  <details><summary>배경·구현</summary>

  업로드 허용 형식이 네 곳(FE 첨부, BE 확장자 목록, 버킷, 렌더러)에서 어긋나 있었다. FE는 `image/*`를
  모두 받고 확장자를 파일명에서 뽑아, `.jfif`(실제로는 JPEG)나 확장자 없는 파일, bmp 등은 BE에서
  거부돼 제출 뒤 "서버 오류"로만 보였다. 아바타는 형식 검사가 아예 없었다. 업로드는 되는 SVG는
  렌더러 목록에 빠져 있어 댓글에서 링크로 보였다. 허용 형식을 `config/image-format.ts` 한 곳에 두고
  첨부·아바타가 고르는 즉시 형식 목록을 안내하게 했고, 업로드 확장자는 MIME에서 뽑는다. bmp·tiff처럼
  목록 밖 형식은 이제 첨부 단계에서 막힌다(예전엔 1600px을 넘으면 webp 변환 덕에 우연히 통과했다).
  (`image-format.ts`·`imageFormat.ts`(신규), `useImageAttachments.ts`, `useUpdateAccount.ts`,
  `uploadImageAndGetUrl.ts`, `MarkdownContent.tsx`, `imageContent.ts`, `texts.ts`,
  계획 `docs/plans/2026-10-05-image-upload-lifecycle.md`)

  </details>

- `post` 등록 폼에서 링크 미리보기가 뜰 때 데스크톱 등록 버튼이 밀리지 않게 함
  <details><summary>배경·구현</summary>

  데스크톱은 등록 버튼이 폼 흐름 안에 있어, URL을 붙여넣고 0.5초 뒤 카드가 나타나거나 가져오는 중·카드·실패 안내로 바뀔 때마다 높이가 달라져 버튼이 위아래로 움직였다(버튼으로 마우스를 옮기는 중에 빠져나감). 미리보기의 모든 모습을 같은 높이(96px)로 맞추고, 등록 폼은 URL을 넣기 전에도 같은 크기의 안내 자리("URL을 입력하면 미리보기가 여기 보여요.")를 깔아 둔다. web.dev "Optimize CLS"가 권하는 "늦게 들어오는 콘텐츠의 자리 미리 확보"(https://web.dev/articles/optimize-cls) 방식이다. 안내 자리 모양은 시안 두 가지(점선·옅은 박스)를 비교해 옅은 박스로 골랐다. 수정 폼은 URL을 바꿨을 때만 카드가 떠서 빈 자리는 두지 않고 높이 통일만 받는다. (`LinkPreviewCard.tsx`, `CreatePostForm.tsx`, `texts.ts`, [PR #313](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/313))

  </details>

- `shared` 요청 한도 초과(429)에 "요청이 많아요" 안내를 띄우고, 429·WAF 차단은 재시도하지 않음
  <details><summary>배경·구현</summary>

  BE가 글 등록·업로드 URL 발급에 회원별 한도를 걸면서(BE `docs/TRAFFIC-MANAGEMENT.md`) 429 `RATE_LIMIT_EXCEEDED`가 생겼다. 지금까지 FE는 429를 일반 서버 오류로 보고 "서버 오류가 발생했어요" 토스트를 띄웠고, 쿼리는 `retry: 1`로 한 번 더 보내 한도를 더 소모했다. 전역 판정(`resolveErrorToast`)이 상태 429를 `meta.errorMessage`보다 먼저 잡아 `TEXTS.messages.error.rateLimited`를 띄운다 - 코드가 아니라 상태로 판별해 Lambda 동시 실행 포화 때 Function URL이 주는 429도 같이 잡는다. 쿼리 재시도는 `shouldRetryQuery`가 429와 `EDGE_BLOCKED`를 빼고 기존처럼 1회만 한다.
  (`error-toast.ts`, `retry-policy.ts`(신규), `queryClient.ts`, `texts.ts`, [PR #300](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/300))

  </details>

- `comment` 내 댓글 카드에 첨부 이미지 주소가 글자로 보이던 문제
  <details><summary>배경·구현</summary>

  BE는 댓글 이미지를 본문 끝에 URL을 한 줄씩 이어 붙여 저장하는데, "내 댓글" 카드가 본문을 그대로 그려 스토리지 주소가 세 줄 미리보기에 섞였고 이미지만 단 댓글은 카드 전체가 주소였다. 본문을 `splitContentImages`로 나눠 텍스트만 보여주고, 이미지는 원글 배지 옆에 개수로 알린다. 이미지만 있는 댓글은 본문 자리에 "사진 N장"을 흐리게 띄운다. 개수 표시·작은 썸네일·텍스트만 세 안을 실제 카드 스타일로 나란히 비교해, 카드 높이가 지금과 같은 개수 표시안을 골랐다.
  (`src/widgets/comment/my-comment-list/ui/MyCommentCard.tsx`, `src/widgets/comment/my-comment-list/ui/MyCommentCard.test.tsx`, `e2e/my-comments.spec.ts`, `src/shared/config/texts.ts`, `docs/COMMENT.md`, [PR #296](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/296))

  </details>

- `comment` 댓글·답글 알림을 누르면 게시글 맨 위가 아니라 그 댓글로 이동
  <details><summary>배경·구현</summary>

  알림을 누르면 게시글 상세의 맨 위로만 가서, 댓글이 많으면 직접 찾아 내려가야 했다. BE는 이미 알림에 `commentId`를 담아 보내고 있었고, "내 댓글" 화면은 `#comment-<id>` 해시로 그 댓글까지 스크롤·강조하는 기능을 이미 쓰고 있었다. 서비스 워커의 알림 클릭과 탭이 열려 있을 때의 "보러가기" 토스트 두 곳 모두 이 해시를 붙여 같은 기능을 타게 했다. 받는 사람이 이미 그 게시글을 보던 중이면 목록에 새 댓글이 아직 없어 스크롤되지 않을 수 있다.
  (`public/firebase-messaging-sw.js`, `src/shared/lib/firebase/useFcmForegroundMessage.ts`, `src/shared/lib/firebase/useFcmForegroundMessage.test.tsx`(신규), `docs/FCM-PUSH-NOTIFICATION.md`, `docs/COMMENT.md`, [PR #297](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/297))

  </details>

- `shared` 운영에서 이미지 첨부·프로필 사진 미리보기 썸네일이 안 보이던 문제
  <details><summary>배경·구현</summary>

  댓글에 이미지를 붙여넣거나 파일로 첨부해도 제출 전 썸네일이 깨져 보였다. 미리보기는 `URL.createObjectURL`로 만든 `blob:` 주소를 쓰는데, 빌드 때 주입하는 CSP(#242, 2026-09-29)의 `img-src`에 `blob:`이 빠져 브라우저가 막고 있었다. 같은 이유로 등록 직후 낙관적으로 보이는 댓글 이미지와 프로필 사진 변경 미리보기도 깨졌다. CSP는 운영 빌드에만 주입돼 dev·e2e에서는 드러나지 않았다. `img-src`에 `blob:`을 더했고, 운영 사이트에서는 `blob:` 이미지가 `img-src` 위반으로 막히고 수정 빌드에서는 정상으로 뜨는 것을 브라우저에서 비교 확인했다. 제출 후 이미지는 Supabase `https:` 주소라 원래 정상이었다.
  (`scripts/inject-csp.js`, [PR #298](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/298))

  </details>

- `post` 상세에서 지운 글이 뒤로가기로 돌아오면 그대로 다시 보이던 문제
  <details><summary>배경·구현</summary>

  상세에서 글을 삭제하면 피드로 push 이동해 히스토리에 지운 글의 상세가 남는다. 삭제가 성공해도 그 글의 상세 캐시를 지우지 않아, 3분(staleTime) 안에 뒤로가기하면 재조회 없이 삭제된 글이 화면에 다시 그려졌고 좋아요·댓글을 누르고서야 404가 났다. 삭제 성공 시 상세 캐시를 지워(`postRemoveQueries.detail`) 뒤로가기 때 다시 받아오게 했고, 404 안내 후 피드로 돌아간다. 상세가 떠 있는 동안 캐시를 지워도 재조회·404 토스트가 깜빡이지 않는 것을 e2e로 확인했다. 함께 피드 목록 낙관적 삭제의 `totalElements`가 0 아래로 내려가지 않게 막았다(현재 화면에 표시하지 않아 체감 영향은 없음). 문서화(#294) 중에 발견했다.
  (`src/entities/post/api/post.keys.ts`, `src/entities/post/api/post.queries.ts`, `src/entities/post/api/post.queries.test.ts`, `e2e/post-delete.spec.ts`, `docs/POST.md`, [PR #295](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/295))

  </details>

- `shared` 좋아요 연타를 막고 요청 중 버튼이 흐려지던 깜빡임 제거
  <details><summary>배경·구현</summary>

  게시글·댓글 좋아요 버튼이 일반 `Button`이라 빠르게 두 번 누르면 토글 요청이 두 번 나갔다. 다른 토글 버튼처럼 `ToggleButton`(400ms 안의 재클릭 무시)으로 바꿨다. 게시글 좋아요는 요청 중 `disabled`와 아이콘 펄스가 있었는데, 낙관적 업데이트로 아이콘은 이미 바뀌어 있어 요청 동안 버튼만 반투명해졌다 돌아오는 깜빡임이었다 — 둘 다 제거하고 댓글 좋아요에도 넣지 않았다.
  (`src/features/post/like/ui/LikePostButton.tsx`, `src/features/comment/like/ui/LikeCommentButton.tsx`, `docs/FE-ARCHITECTURE.md`, `docs/POST.md`, `docs/COMMENT.md`, [PR #295](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/295))

  </details>

## [0.18.0] - 2026-10-02

### Changed

- `post` 등록 폼 북마크 필드에 마우스를 올리면 폴더 목록을 미리 불러옴
  <details><summary>배경·구현</summary>

  카드의 북마크 버튼(#262)과 달리 등록 폼(`/post/submit`)의 북마크 필드는 모달이 열린 뒤에야 폴더 목록을 요청해, 데스크톱에서도 처음 열 때 로딩 골격을 거쳤다. 카드와 같이 필드에 hover하거나 focus가 가면 `prefetchBookmarkFolderList`로 목록을 미리 받아 둔다. 화면에 들어올 때 불러오는 안은 북마크를 안 쓰고 등록만 해도 매번 요청이 나가 기각한 상태 그대로다(e2e로 진입 시 요청 0건을 고정). 필드가 등록 버튼 위에 전체 너비로 있어 마우스가 지나치기만 해도 요청이 1번 나갈 수 있다(이후 3분은 재요청 없음). 모바일은 hover가 없어 첫 탭에 골격 화면이 보이는 것은 그대로다. `/post/submit`은 보호 라우트라 카드와 달리 로그인 여부를 따로 확인하지 않는다.
  (`src/features/post/create/hooks/usePostCreateBookmarkFolderField.ts`, `src/features/post/create/ui/PostCreateBookmarkFolderField.tsx`, `e2e/post-create-folder-picker.spec.ts`, `docs/BOOKMARK.md`, [PR #280](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/280))

  </details>

- `bookmark` 북마크 모달이 목록을 기다리는 동안에도 목록 자리를 먼저 보여줌
  <details><summary>배경·구현</summary>

  hover가 없는 모바일은 북마크 아이콘을 처음 탭할 때 폴더 목록을 기다려야 하는데, 그동안 모달이 헤더만 있는 작은 시트로 떴다가 목록이 오면 늘어났다. 목록 없이 그릴 수 있는 "새 폴더 만들기"·"미분류"·하단 destructive 행은 비활성으로 바로 보여주고, "내 폴더" 제목과 폴더 3줄 자리에 골격을 둬서 도착할 때 높이 변화를 줄였다. 행 높이는 실제 행과 같게 고정하고 골격만 500ms 뒤 나타난다. 화면 진입 시 미리 불러오는 안은 북마크를 안 쓰는 사용자에게도 매번 요청이 나가 기각했고, 빈 자리 + 스피너 안과 실제 스크린샷으로 비교해 골격 안을 골랐다. 폴더 수가 3개와 다르면 도착할 때 그만큼 조금 늘거나 준다.
  (`src/features/bookmark/select/ui/BookmarkFolderSelectDialog.tsx`, `src/features/bookmark/toggle/ui/PostCardBookmarkFolderDialog.test.tsx`, `docs/BOOKMARK.md`, [PR #275](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/275))

  </details>

- `post` 등록 폼의 북마크 폴더 선택 모달도 뒤로가기로 닫기
  <details><summary>배경·구현</summary>

  카드의 북마크 모달(#262)과 달리 등록 폼의 폴더 선택 모달은 열림 상태가 `useState`라, 모달을 연 채 뒤로가기를 누르면 등록 페이지를 떠났다. 같은 `useHistoryOverlay`로 열림 상태를 같은 경로의 히스토리 엔트리에 실었다. 경로가 바뀌지 않는 이동이라 작성 중 이탈 확인이 뜨지 않고, 입력과 폴더 선택은 그대로 남는다(선택은 탭하는 즉시 폼 값에 반영된다). 모달을 닫은 뒤 다시 뒤로가기를 누르면 이탈 확인은 평소대로 동작한다.
  (`src/features/post/create/hooks/usePostCreateBookmarkFolderField.ts`, `e2e/post-create-folder-picker.spec.ts`(신규), `docs/BOOKMARK.md`, [PR #272](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/272))

  </details>

- `shared` 확인창은 바깥 클릭으로 닫히지 않고, 로그인 모달은 입력 중일 때만 유지
  <details><summary>배경·구현</summary>

  바깥(오버레이) 클릭으로 모달을 닫을지를 모달마다 정하지 않고 한 번에 정했다. 기본은 지금처럼 닫되, 닫히면 사용자가 만든 것이 사라지거나 명시적인 응답이 필요한 곳만 막는다(Apple HIG·NN/g의 "작업이 사라질 때" 원칙, Radix AlertDialog의 기본값). 삭제·이탈 확인 등 Alert/Confirm은 바깥 클릭을 무시하고 취소 버튼·ESC·뒤로가기로만 닫힌다. 로그인 모달은 이메일·비밀번호를 직접 입력했을 때만 바깥 클릭을 무시한다 — 저장된 이메일로 미리 채워진 값은 입력으로 보지 않는다. 북마크 폴더 모달·이미지 뷰어·사이드바 드로어는 잃는 것이 없어 그대로 닫힌다. 공용 `DialogContent`에 `dismissOnOutsideClick` prop(기본값 `true`)을 추가했다. 대안 비교와 근거는 `docs/DECISIONS.md` 2026-09-30 항목에 있다.
  (`src/shared/ui/atoms/dialog.tsx`, `src/shared/ui/atoms/dialog.test.tsx`, `src/shared/ui/atoms/dialog.stories.tsx`, `src/shared/ui/elements/modal/alert/Alert.tsx`, `src/features/auth/login/hooks/useLogin.ts`, `src/features/auth/login/ui/LoginForm.tsx`, `src/widgets/layout/login-modal/hooks/useLoginModal.ts`, `src/widgets/layout/login-modal/ui/LoginModal.tsx`, `e2e/dialog-outside-click.spec.ts`(신규), `docs/DECISIONS.md`, `docs/AUTH.md`, `docs/BOOKMARK.md`, [PR #267](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/267))

  </details>

- `bookmark` 북마크 모달을 뒤로가기로 닫기, 제목을 "북마크에 저장"으로 변경
  <details><summary>배경·구현</summary>

  북마크 폴더 모달의 열림 상태가 컴포넌트 `useState`라 히스토리에 없어서, 모달을 연 채 뒤로가기를 누르면 모달이 아니라 페이지가 이전으로 넘어갔다. 로그인 모달·이미지 뷰어와 같은 `useHistoryOverlay`로 열림 상태를 히스토리 엔트리에 실어, 뒤로가기는 모달만 닫고 한 번 더 누르면 그때 이전 페이지로 간다(`docs/DECISIONS.md` 2026-08-07 뒤로가기 정책 T1). 피드에 카드가 여러 장이라 state 키는 게시글마다 따로 둔다. 제목 "보관함"은 북마크와 연결되지 않는다는 피드백으로 "북마크에 저장"으로 바꿨다 — 등록 폼의 폴더 선택 모달도 같은 제목을 쓴다. 열림 상태·인증 가드 로직은 새 훅 `useBookmarkPostButton`으로 옮기고 버튼은 JSX만 남겼다.
  (`src/features/bookmark/toggle/hooks/useBookmarkPostButton.ts`(신규), `src/features/bookmark/toggle/ui/BookmarkPostButton.tsx`, `src/shared/config/texts.ts`, `e2e/bookmark-folder-modal.spec.ts`(신규), `docs/BOOKMARK.md`, [계획](docs/plans/2026-09-30-bookmark-modal-ux-fixes.md), [PR #262](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/262))

  </details>

- `bookmark` 북마크 아이콘에 마우스를 올리면 폴더 목록을 미리 불러와 모달이 바로 뜸
  <details><summary>배경·구현</summary>

  폴더 목록 조회가 모달이 열린 뒤에야 시작돼, 작게 뜬 모달이 목록이 들어오면서 늘어났다. 아이콘의 `onMouseEnter`·`onFocus`에서 `prefetchBookmarkFolderList`(모달 쿼리와 같은 키·queryFn)를 불러, 클릭 시 추가 요청 없이 목록이 바로 보인다. 비로그인이면 401과 전역 에러 토스트로 이어져 로그인 상태에서만 부른다. 모바일은 hover가 없어 첫 탭에는 여전히 로딩이 보인다(이후 staleTime 3분 동안은 캐시로 즉시 뜬다).
  (`src/entities/bookmark/folder/api/bookmark-folder.queries.ts`, `src/features/bookmark/toggle/hooks/useBookmarkPostButton.ts`(신규), `e2e/bookmark-folder-modal.spec.ts`(신규), [계획](docs/plans/2026-09-30-bookmark-modal-ux-fixes.md), [PR #262](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/262))

  </details>

- `post` 게시글 카드 어디를 눌러도 상세로 이동, 카드 안 버튼은 그대로 동작
  <details><summary>배경·구현</summary>

  목록 카드에서 상세로 들어가는 곳이 제목과 댓글 버튼뿐이라, hover 시 카드 전체가 떠올라 눌릴 것처럼 보이는데도 설명·여백·태그를 누르면 아무 일이 없었다. 제목을 키우는 안도 검토했지만 늘어나는 면적이 한두 줄뿐이라, 제목 링크의 `::after`를 카드 전체로 늘리는 stretched link 방식을 택했다. 아바타 확대·자물쇠·⋮ 메뉴·AI 요약·썸네일(원문 새 탭)·좋아요·댓글·북마크·공유는 그 위로 올려 각자의 동작을 그대로 유지한다. 상세 페이지의 카드에는 적용하지 않는다. 대가로 설명·태그 텍스트를 드래그로 선택하기 어려워졌다. 대안 비교와 근거는 `docs/DECISIONS.md` 2026-09-30 항목에 있다.
  (`src/widgets/post/post-card/ui/PostCard.tsx`, `e2e/post-card-click-area.spec.ts`(신규), `docs/DECISIONS.md`, [계획](docs/plans/2026-09-30-post-card-stretched-link.md), [PR #256](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/256))

  </details>

- `shared` 사이트 전체 버튼 정렬·폭·문구 규칙 재정립
  <details><summary>배경·구현</summary>

  계정 설정 페이지 레이아웃을 검토하던 중 "왜 버튼이 왼쪽 정렬이냐"는 질문을 받고 확인해보니, `ChangePasswordForm`·`DeleteAccountSection`의 왼쪽 정렬은 감싸는 컨테이너가 없어 생긴 사고였지 선례가 아니었다. 이를 계기로 사이트 전체 버튼 사용 현황을 전수조사했다 — 단일 제출 버튼 9곳 중 7곳(로그인·회원가입·비밀번호 찾기/재설정·게시글 작성/수정·프로필 수정)이 이미 전체폭 채움(`w-full h-11`)이었고, 버튼 2개(취소+확정)짜리 인라인 폼 4곳(댓글 작성/수정, 새 폴더 만들기)은 예외 없이 "ghost 취소 왼쪽·채움 확정 오른쪽" 패턴이었다. 두 폼을 다수 패턴에 맞췄다.

  "나만 보기" 확인창 버튼 문구를 "확인"에서 "나만 보기로 전환"/"전체 공개로 전환"으로 바꿔 버튼만 보고도 결과를 알 수 있게 했다. 탈퇴 관련 문구가 "회원 탈퇴"(섹션 제목 등 15곳 이상)와 "계정 탈퇴"(버튼 1곳)로 갈려 있던 걸 "회원 탈퇴"로 통일했다 — 네이버는 "회원탈퇴", 카카오는 "계정 탈퇴"를 써서 외부 표준은 없었고([카카오 고객센터](https://cs.kakao.com/helps_html/1073185457?locale=ko)), 내부 일관성으로 판단했다. 게시글 작성/수정 버튼에도 저장 중 라벨을 넣어봤으나, 두 폼 다 응답을 안 기다리고 제출 직후 바로 목록으로 이동해 그 라벨이 사용자 눈에 보일 일이 없다는 걸 뒤늦게 확인하고 되돌렸다(`docs/DECISIONS.md` 참고).

  확인창(Alert/Confirm) 내부의 `emphasis` 강조 규칙은 이미 확정돼 있어 건드리지 않았다 — 이번 변경은 그 규칙 밖의 빈틈(일반 폼 제출 버튼의 정렬·폭·문구)만 채운다.
  (`src/features/auth/password-change/ui/ChangePasswordForm.tsx`, `src/features/account/delete/ui/DeleteAccountSection.tsx`, `src/features/post/create/ui/CreatePostForm.tsx`, `src/features/post/update/ui/UpdatePostForm.tsx`, `src/widgets/post/post-card/hooks/usePostCard.ts`, `src/shared/config/texts.ts`, `e2e/post-visibility.spec.ts`, `docs/FE-ARCHITECTURE.md`, `docs/UNSAVED-CHANGES-GUARD.md`, `docs/DECISIONS.md`, [계획](docs/plans/2026-09-29-button-system-and-mypage-merge.md))

  </details>

- `auth` 회원탈퇴에 14일 유예기간 도입 - 로그인하면 자동 복구
  <details><summary>배경·구현</summary>

  지금까지는 탈퇴를 신청하면 즉시 계정이 익명화되고 되돌릴 방법이 전혀 없었다 - "탈퇴를 번복할 수 있는가" 질문에서 시작해 Discord(14일)·Instagram·X(30일) 등 업계 선례를 조사한 결과 대부분 유예기간을 두고 재로그인으로 복구하는 구조였다(BE 계획 문서 참고). BE(`link-sphere_BE_NEW`)가 탈퇴 신청을 1단계(즉시 세션 폐기)로, 실제 익명화는 2단계(14일 뒤 예약 작업)로 분리했다. FE는 문구를 이 구조에 맞게 고쳤고("이 작업은 되돌릴 수 없어요" → "14일 안에 다시 로그인하면 취소돼요"), 로그인 응답의 `deletionCancelled`가 true면 "탈퇴 신청이 취소됐어요" 토스트를 띄운다(`useLoginMutation.onSuccess`, 로그인 페이지·인라인 모달 양쪽이 이 훅 하나를 공유해 한 곳만 고치면 됐다). 유예 중에도 다른 사용자에게는 BE가 이미 "탈퇴한 사용자"로 보여주므로 FE 쪽 추가 분기는 필요 없었다.

  같은 김에 게시글 카드의 탈퇴 작성자 표시가 "Anonymous"(영어)로, 댓글은 "탈퇴한 사용자"(한글)로 서로 다르게 나가던 기존 불일치도 "탈퇴한 사용자"로 통일했다. `Post.author.nickname`을 실제로는 null일 수 없다고 잘못 좁혀뒀던 타입도 걷어냈다 - 탈퇴 계정의 글은 이미 null로 내려오고 있었는데 타입만 거짓말을 하고 있었다.
  (`src/shared/config/texts.ts`, `src/entities/auth/api/auth.queries.ts`, `src/entities/auth/model/auth.dto.ts`, `src/entities/post/model/post.dto.ts`, `src/widgets/post/post-card/ui/PostCard.tsx`, `src/entities/account/api/account.api.ts`·`account.queries.ts`, `docs/AUTH.md`, [계획](docs/plans/2026-09-29-account-deletion-grace-period.md))

  </details>

- `account` "프로필 수정" 모달을 "계정 설정" 페이지 섹션으로 통합
  <details><summary>배경·구현</summary>

  프로필 수정 진입점이 Navbar 드롭다운의 모달과 `/my/account`(계정 설정) 페이지로 둘로 나뉘어 있었다. 모달은 히스토리 엔트리를 비동기 push해서 열려, 열리자마자 연타하면 열림 가드(400ms)가 거의 소진된 채로 클릭 가능해지는 문제가 있었다. 진입점을 "계정 설정" 페이지 하나로 합치고, 그 위에 지어져 있던 "즉시 닫힘(낙관적) + 실패 시 토스트로 재오픈" 장치(`useMyPageModalStore`)를 전부 제거했다 — 페이지 섹션은 화면을 안 떠나므로 "재오픈" 개념 자체가 없어진다.

  저장은 응답을 기다렸다가 반영하는 방식으로 바뀌었다: 응답을 기다리는 동안 입력칸·버튼이 비활성화되고 라벨이 "저장 중..."으로 바뀌며(Phase 1 버튼 컨벤션 재사용), 실패하면 캐시만 롤백하고 입력했던 닉네임·고른 이미지는 화면에 그대로 남아 바로 재시도할 수 있다. 같은 김에 아바타 이미지 피커가 `role="button"`인데 `tabIndex`가 없어 키보드로 접근할 수 없던 기존 문제를 실제 `<button type="button">`으로 고쳤다.
  (`src/pages/myaccount/MyAccountPage.tsx`, `src/features/account/update/ui/UpdateAccountForm.tsx`, `src/features/account/update/hooks/useUpdateAccount.ts`, `src/entities/account/api/account.queries.ts`, `src/widgets/layout/navbar/ui/Navbar.tsx`, `src/shared/config/texts.ts`, `e2e/account-update.spec.ts`, `docs/MYPAGE.md`, `docs/DECISIONS.md`, [계획](docs/plans/2026-09-29-button-system-and-mypage-merge.md))

  </details>

### Notes

- BE API 의존: `link-sphere_BE_NEW` [PR #48](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/48) 필요(로그인 응답에 `deletionCancelled` 필드 추가, `DELETE /auth/account`의 실제 동작이 즉시 익명화에서 14일 유예 신청으로 변경). **배포 순서: BE 먼저** - 구버전 BE로 이 FE를 배포하면 `deletionCancelled`가 항상 없어(옵셔널 처리돼 있어 에러는 안 남) 복구 토스트만 영영 안 뜬다. 반대로 신버전 BE에 구버전 FE를 붙여도 필드를 무시할 뿐 깨지지 않는다.

### Added

- `auth` 비밀번호 입력 중 조건 충족과 확인 칸 일치 여부를 바로 표시
  <details><summary>배경·구현</summary>

  닉네임·이메일은 입력하면 바로 사용 가능 여부가 떴지만 비밀번호는 제출 전까지 아무 반응이 없었다. 비밀번호를 새로 만드는 세 폼(회원가입·비밀번호 재설정·비밀번호 변경)의 비밀번호 칸 아래에 조건 체크리스트(8자 이상·영문·숫자·특수문자)를 항상 보이게 두고, 입력하는 대로 충족된 항목을 초록 ✓로 바꾼다. 못 채운 항목은 칸을 한 번 벗어났거나 제출한 뒤에만 빨강이 되고(입력 중엔 지적하지 않음), 한글·65자 초과처럼 규칙 위반은 바로 알린다. 확인 칸은 일치하면 즉시 초록 "비밀번호가 일치해요."를, 불일치는 글자 수가 비밀번호만큼 되거나 칸을 벗어난 뒤에 보여준다. 제출 후 비밀번호 칸만 고쳐 두 값이 같아져도 확인 칸의 불일치 에러가 남던 문제도 함께 고쳤다(RHF `deps`). 비밀번호 정책 자체는 그대로다. 체크리스트 판정과 zod 스키마의 전체 통과 여부가 같은지는 441개 입력 차등 테스트로 고정했다. 배치는 Artifact 미리보기로 세 안을 나란히 보고 골랐다. 근거(Wroblewski·NN/g·Baymard)와 채택하지 않은 대안은 `docs/AUTH.md` §8-G에 있다.
  (`src/entities/auth/utils/auth.util.ts`(신규), `src/entities/auth/config/auth.const.ts`(신규), `src/entities/auth/hooks/usePasswordFieldsFeedback.ts`(신규), `src/entities/auth/ui/PasswordRequirementList.tsx`(신규), `src/entities/auth/ui/PasswordConfirmMessage.tsx`(신규), `src/shared/ui/elements/form/FormInputPassword.tsx`, `src/shared/ui/elements/form/_base/FormField.tsx`, `src/features/auth/signup/ui/SignUpForm.tsx`, `src/features/auth/password-reset/ui/ConfirmPasswordResetForm.tsx`, `src/features/auth/password-change/ui/ChangePasswordForm.tsx`, `src/shared/config/texts.ts`, `e2e/signup.spec.ts`, `docs/AUTH.md`, [계획](docs/plans/2026-09-30-password-live-feedback.md), [PR #278](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/278))

  </details>

- `post` 게시글 카드의 카테고리 배지를 누르면 그 카테고리 글만 모아보기
  <details><summary>배경·구현</summary>

  카드 전체를 상세 진입 영역으로 넓힌 뒤(PR #256) 이어서, 카드의 카테고리 배지를 누르면 피드가 그 카테고리로 필터되게 했다. 검색 패널의 칩처럼 토글하지 않고 검색어를 `@카테고리` 하나로 교체한다 — 토글이면 이미 그 카테고리로 필터 중일 때 카드에서 눌렀을 때 필터가 풀려버린다. 피드에서는 범위 칩(북마크한/내 글/비공개)을 유지하고, 북마크·상세에서 누르면 필터된 피드로 이동한다(헤더 검색 제출과 같은 경로 분기). 배지 모양은 그대로 두고 누르는 영역만 24px로 넓혔고(WCAG 2.2 2.5.8), hover 시 제목처럼 밑줄이 생긴다. 태그는 지금처럼 누르면 상세로 간다 — 자유 검색어가 제목·설명까지 부분 일치로 찾아서 태그 검색으로 쓰기엔 결과가 부정확하다. 근거와 대안 비교는 `docs/SEARCH.md` §5에 있다.
  (`src/widgets/post/post-card/hooks/usePostCard.ts`, `src/widgets/post/post-card/ui/PostCard.tsx`, `src/shared/config/texts.ts`, `e2e/post-card-click-area.spec.ts`, `docs/SEARCH.md`, [계획](docs/plans/2026-09-30-post-card-category-filter.md), [PR #258](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/258))

  </details>

- `auth` 이메일 인증 전에는 글쓰기·댓글쓰기를 막고, 인증 상태를 화면 곳곳에서 안내
  <details><summary>배경·구현</summary>

  이미 배포된 백엔드 Phase 6(이메일 인증 API)에 맞춰 프런트를 연결했다 — 로그인·읽기·좋아요·북마크는 막지 않고 글쓰기·댓글쓰기만 막는다([GitHub 조사 사례](https://github.com/kamp-us/phoenix/issues/7485) 기반으로 이미 확정된 방향, `docs/plans/2026-09-28-auth-hardening.md` "확정된 결정들" 참고). 가입 성공 시 기존처럼 로그인 화면으로 바로 이동하지 않고 "가입을 완료했어요" 안내 화면으로 먼저 전환한다(BE가 가입 시 인증메일을 자동 발송). 이메일의 인증 링크를 누르면 `/auth/verify-email`(신규)이 토큰을 확인해 성공·실패·확인 중 상태를 보여준다 — 로그인 상태면 인증 완료만 안내하고, 비로그인이면 로그인 유도 버튼을 보여준다. 미인증 계정은 Navbar 아바타에 빨간 점 배지가 붙고(스크린리더에는 aria-label로 "이메일 인증 필요"를 전달, 점 자체는 장식용), `/my/account`에 재발송 버튼이 있는 안내 배너가 뜬다. 글쓰기·댓글쓰기 폼은 제출 시 서버로 보내기 전에 먼저 막고 안내 토스트를 띄운다(disabled 버튼이 아니라 클릭 가능 + 안내 문구 — 이 레포의 기존 "disabled만으로 이유를 안 알려주지 않는다" 규칙과 동일 패턴). 서버도 같은 경우를 403 `EMAIL_NOT_VERIFIED`로 거절한다(방어 계층 중복).

  구현 중 발견한 BE 계약 공백도 같이 메웠다 — 재발송 API가 로그인 여부와 무관하게 이메일을 직접 받는데, `GET /auth/account`가 이메일을 내려주지 않아 로그인된 사용자의 재발송 버튼을 만들 방법이 없었다. `AccountResponse.email` 필드를 추가하는 작은 BE PR([link-sphere_BE_NEW#46](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/46))을 먼저 배포한 뒤 이 기능을 마저 구현했다.

  (`src/entities/auth/api/auth.api.ts`·`auth.queries.ts`·`auth.keys.ts`·`src/entities/auth/model/auth.schema.ts`, `src/entities/account/api/account.keys.ts`·`src/entities/account/@x/auth.ts`, `src/features/auth/email-verification/`(신규), `src/features/auth/signup/`, `src/features/post/create/hooks/useCreatePost.ts`, `src/features/comment/create/hooks/useCreateComment.ts`, `src/pages/auth/VerifyEmailPage.tsx`(신규), `src/pages/myaccount/MyAccountPage.tsx`, `src/widgets/layout/navbar/ui/Navbar.tsx`, `src/app/routes/index.tsx`, [계획](https://github.com/BAECHAN/link-sphere_BE_NEW/blob/main/docs/plans/2026-09-28-auth-hardening.md) §2-2 Phase 5, [PR #237](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/237))

  </details>

- `auth` 계정 설정 화면에서 비밀번호 변경과 회원 탈퇴 가능
  <details><summary>배경·구현</summary>

  이미 배포된 백엔드 Phase 4(비밀번호 변경·회원 탈퇴 API)에 맞춰 `/my/account` 화면을 새로 만들었다 — 현재 비밀번호·새 비밀번호·확인을 받는 `ChangePasswordForm`과, 재인증(비밀번호 재입력) 뒤 `useAlert`/`openConfirm`으로 한 번 더 확인받는 danger-zone 스타일 `DeleteAccountSection`. BE 계약을 직접 읽어 확인한 세션 처리 차이를 그대로 반영했다 — 비밀번호 변경은 다른 기기 세션만 무효화하고 현재 기기에는 새 accessToken을 돌려주므로 성공 시 `setAuth(newAccessToken)`으로 즉시 갱신하고, 회원 탈퇴는 현재 기기를 포함한 모든 세션을 지우므로 강제 로그아웃과 동일하게 처리했다. Navbar 계정 메뉴에 "계정 설정" 진입점을 추가했다.
  (`src/features/auth/password-change/`(신규), `src/features/account/delete/`(신규), `src/pages/myaccount/MyAccountPage.tsx`(신규), `src/entities/auth/api/auth.api.ts`·`auth.queries.ts`·`src/entities/auth/model/auth.schema.ts`, `src/entities/account/api/account.api.ts`·`account.queries.ts`·`src/entities/account/model/account.schema.ts`, `src/widgets/layout/navbar/ui/Navbar.tsx`, [계획](https://github.com/BAECHAN/link-sphere_BE_NEW/blob/main/docs/plans/2026-09-28-auth-hardening.md) §2-2 Phase 4, [PR #226](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/226))

  </details>

- `auth` 비밀번호를 잊었을 때 이메일로 재설정 링크를 받아 새 비밀번호로 바꿀 수 있음
  <details><summary>배경·구현</summary>

  이미 배포된 백엔드 Phase 6(비밀번호 찾기 API)에 맞춰 프런트 화면 3개를 새로 만들었다
  — 이메일 입력(`ForgotPasswordPage`), 메일함 확인 안내, 재설정 폼(`ResetPasswordPage`,
  유효/만료 토큰 분기). 로그인 화면에 "비밀번호를 잊으셨나요?" 링크를 추가했다. 화면
  구성은 Artifact로 5곳을 3~4안씩 비교받아 결정했고, 그 과정에서 반복적으로 쓰인
  아이콘 배지·구분선을 공용 atom(`IconBadge`, `LabeledDivider`)으로 뽑았다. 한글
  문장이 단어 중간에서 개행되는 문제를 막기 위해 전역 `word-break: keep-all`도
  이번에 추가했다(MDN 권고 — CJK 텍스트엔 word-break를 쓰지 말 것).
  (`src/features/auth/password-reset/`(신규), `src/pages/auth/ForgotPasswordPage.tsx`·`ResetPasswordPage.tsx`(신규),
  `src/features/auth/login/ui/LoginForm.tsx`, `src/shared/ui/atoms/icon-badge.tsx`·`labeled-divider.tsx`(신규),
  `src/app/globals.css`, `src/shared/ui/elements/form/_base/FormField.tsx`,
  [계획](https://github.com/BAECHAN/link-sphere_BE_NEW/blob/main/docs/plans/2026-09-28-auth-hardening.md) §2-2 Phase 3)

  </details>

- `auth` 회원가입 입력 중 이탈하려 하면 한 번 확인
  <details><summary>배경·구현</summary>

  회원가입 중 하단 "Sign In" 링크나 뒤로가기로 나가면 확인 없이 그대로 입력이 사라졌다. 게시글·댓글 폼에 이미 있던 이탈 확인 가드(`useUnsavedChangesGuard`)를 재사용했는데, 이 가드는 로그아웃·세션 만료 시 강제 리다이렉트를 막지 않으려고 비로그인이면 무조건 통과시키는 규칙이 있어(`docs/DECISIONS.md` 2026-08-06) 회원가입(비로그인 전용 페이지)에서는 그대로 붙여도 동작하지 않았다. 로그인·회원가입 페이지만 그 비로그인 예외에서 빼고, 회원가입 전용 확인창 문구를 추가했다. 이메일 중복 안내의 "Sign In" 링크는 로그인하려는 의도가 명확해 확인창 없이 바로 이동하도록 뺐다. 가입 성공 시 로그인 페이지로의 자동 이동은 요청 직전에 동기로 해제해 막히지 않는다.
  (`src/shared/hooks/useUnsavedChangesGuard.ts`, `src/shared/config/texts.ts`, `src/features/auth/signup/hooks/useSignUp.ts`, `src/features/auth/signup/ui/SignUpForm.tsx`, `e2e/signup-unsaved-changes.spec.ts`(신규), `docs/plans/2026-09-29-signup-unsaved-guard.md`(신규), [PR #225](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/225))

  </details>

- `auth` 회원가입에서 넘어온 이메일을 로그인 폼에 자동으로 채움
  <details><summary>배경·구현</summary>

  회원가입 중 이메일이 이미 가입된 것으로 확인되거나(중복) 가입에 성공했을 때, 로그인 페이지로 이동해도 방금 직접 입력하고 서버가 확인해준 그 이메일을 로그인 폼에서 다시 쳐야 했다. Erik D. Kennedy의 [15 Tips for Better Signup / Login UX](https://www.learnui.design/blog/tips-signup-login-ux.html)는 로그인→비밀번호 재설정 전환을 예로 들어 _"이미 아는 정보로 사용자를 귀찮게 하지 마라"_(번역)고 말한다 — 이 사례와 정확히 같지는 않지만 같은 원리를 적용했다. "Sign In"/"로그인하러 가기" 링크가 이메일을 `location.state`로 실어 보내고(기존 `PostCard.tsx`의 `backSource` 패턴과 동일), 로그인 폼은 이 값을 저장된(localStorage) 이메일보다 우선 적용한다. "이메일 저장" 체크박스의 초기 상태는 영향받지 않는다.
  (`src/features/auth/signup/hooks/useSignUp.ts`, `src/features/auth/signup/ui/SignUpForm.tsx`, `src/features/auth/login/hooks/useLogin.ts`, `e2e/signup.spec.ts`, `docs/AUTH.md`, `docs/TESTING.md`, `docs/plans/2026-09-29-login-email-prefill.md`(신규), [PR #243](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/243))

  </details>

### Fixed

- `auth` 가입·프로필 수정의 중복확인 문구가 들락날락하며 아래 칸이 밀리던 문제 수정
  <details><summary>배경·구현</summary>

  회원가입(닉네임·이메일)과 마이페이지 프로필 수정(닉네임)에서 값을 고쳐 칠 때마다 "사용 가능한 닉네임이에요." 줄이 사라졌다 다시 생겨 아래 칸과 가입·저장 버튼이 위아래로 밀렸다. 문구가 없으면 줄 자체를 그리지 않았고, 재확인 시작 후 "확인 중이에요..."가 뜨기 전까지 문구가 비었기 때문이다. 2026-08-11에 빈 줄을 늘 확보하는 방식은 평소 간격이 넓어 보여 되돌렸으므로, 이번에는 [Material Design 텍스트 필드 가이드](https://m1.material.io/components/text-fields.html)의 _"오류가 고쳐질 때까지 오류 문구가 helper text를 대신한다"_ (번역) 방식대로 평소에 규칙 안내 문구(`2~20자, 한글·영문·숫자·_ . - 가능해요.`, `가입 인증 메일을 받을 주소예요.`)로 그 줄을 채우고 확인 중·사용 가능·중복·형식 오류가 같은 줄을 갈아 끼우게 했다. 재확인 직후 "확인 중"이 뜨기 전 구간엔 직전 문구를 유지해 글자가 깜빡이지 않게 했고, 그 지연은 하드코딩 300ms 대신 레포 기준 `LOADING_INDICATOR_DELAY_MS`(500ms)를 쓴다. 닉네임 안내 문구는 한국 모바일 3위 해상도인 360px 폭([StatCounter](https://gs.statcounter.com/screen-resolution-stats/mobile/south-korea) 2026년 9월 기준 _"10.45%"_)에서도 한 줄에 들어가도록 줄였다(실측: 문구 217px / 칸 246px). 320px 폭에서는 두 줄이 될 수 있다. 마이페이지 칸은 더 넓어 360px에서 여유가 있다(칸 328px). 두 화면이 같은 규칙을 쓰게 되어 문구 결정 훅을 `shared/hooks`에 두고, "확인 중" 문구는 화면별 기존 문구를 인자로 받는다.
  (`src/features/auth/signup/ui/SignUpForm.tsx`, `src/features/account/update/ui/UpdateAccountForm.tsx`, `src/shared/hooks/useAvailabilityMessage.ts`(신규), `src/shared/hooks/useAvailabilityMessage.test.ts`(신규), `src/shared/config/texts.ts`, [PR #282](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/282))

  </details>

- `shared` 비밀번호 표시 버튼·댓글 미리보기도 더블클릭하면 원래대로 돌아가던 문제 수정
  <details><summary>배경·구현</summary>

  누를 때마다 상태를 뒤집는 버튼은 더블클릭하면 두 번 뒤집혀 "눌렀는데 반영 안 됨"처럼 보인다. 지금까지는 사이드바 햄버거·테마 토글·필터 칩마다 `useClickGuard`(400ms)를 직접 넣어 왔는데, 버튼이 늘 때마다 빠뜨리기 쉬워 가드를 내장한 공용 `ToggleButton`을 만들었다. 비밀번호 입력의 눈 버튼과 댓글 미리보기 펼침에 새로 적용했고, 기존 세 곳도 이 컴포넌트로 옮겼다(동작은 같다). 닫기·지우기처럼 항상 같은 상태로 만드는 버튼은 대상이 아니다.
  (`src/shared/ui/elements/ToggleButton.tsx`(신규), `src/shared/ui/elements/PasswordInput.tsx`, `src/features/comment/create/ui/CommentForm.tsx`, `src/shared/ui/elements/FilterChip.tsx`, `src/widgets/layout/navbar/ui/Navbar.tsx`, `src/widgets/layout/sidebar/ui/Sidebar.tsx`, `docs/FE-ARCHITECTURE.md`)

  </details>

- `layout` 사이드바 햄버거를 더블클릭하면 펼쳤다가 바로 접히던 문제 수정
  <details><summary>배경·구현</summary>

  데스크톱 사이드바의 햄버거 버튼은 누를 때마다 펼침/접힘을 바로 뒤집어서, 더블클릭하면 원래 상태로 돌아가 "눌렀는데 안 열림"처럼 보였다. Navbar 테마 토글과 같은 `useClickGuard`(400ms)를 걸어, 그보다 짧은 재클릭은 무의식적 중복으로 보고 무시한다. 키보드 단축키(Ctrl/⌘+B)와 모바일 드로어는 바꾸지 않았다.
  (`src/widgets/layout/sidebar/ui/Sidebar.tsx`, `src/widgets/layout/sidebar/ui/Sidebar.test.tsx`)

  </details>

- `post` 상세에서 모달이 열린 동안 "목록으로" 문구가 "뒤로가기"로 바뀌던 문제 수정
  <details><summary>배경·구현</summary>

  상세 페이지 위에 북마크 폴더 창·로그인 창·이미지 뷰어를 열면 `useHistoryOverlay`가 같은 경로에 새 엔트리를 PUSH하며 `location.state`를 오버레이 표시로 바꿔, 유입 경로(`backSource`)가 가려진 돌아가기 버튼 문구가 모달 뒤에서 "뒤로가기"로 바뀌었다. 공용 훅을 고치는 대신 상세 페이지의 문구 계산만 바꿨다 — 같은 경로 + PUSH(오버레이를 여는 경우뿐)일 때만 직전 문구를 유지하고, 오버레이 닫기(POP)·같은 주소 링크(react-router가 REPLACE로 처리)·다른 글 이동은 지금처럼 다시 계산한다. 공유 링크로 들어와 제목 링크를 누르면 "뒤로가기"가 되는 기존 동작은 그대로다.
  (`src/pages/post/hooks/usePostDetail.ts`, `e2e/post-detail-back-label.spec.ts`(신규), `docs/POST-DETAIL-BACK-NAVIGATION.md`, `docs/BOOKMARK.md`, [PR #273](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/273))

  </details>

- `shared` 확인창을 스크린리더가 "경고 대화상자"로 안내하도록 AlertDialog로 교체
  <details><summary>배경·구현</summary>

  삭제·이탈·공개 설정 확인창(`useAlert().openConfirm()`)은 일반 Radix `Dialog`라 `role="dialog"`로만 렌더돼, 응답이 필요한 경고라는 걸 스크린리더가 알려주지 못했다. 확인창을 Radix `AlertDialog` 기반 새 atom으로 바꿔 `role="alertdialog"`로 렌더한다. 눈으로 보는 모양·버튼 배치·초기 포커스·X 버튼은 그대로고, 바깥 클릭으로 안 닫히는 동작(#267)도 같다. 공용 `Dialog`의 가드 중 열린 직후 안쪽 클릭 무시와 한글 조합 중 ESC 무시를 새 atom에 옮겼다. e2e는 확인창 셀렉터를 `alertdialog`로 바꾸고, "창이 안 떴다" 단언은 `dialog`·`alertdialog`를 둘 다 보도록 고쳐 검사가 약해지지 않게 했다. (`src/shared/ui/atoms/alert-dialog.tsx`(신규), `src/shared/ui/atoms/alert-dialog.stories.tsx`(신규), `src/shared/ui/atoms/alert-dialog.test.tsx`(신규), `src/shared/ui/elements/dialog/alert/Alert.tsx`, e2e 11개 스펙, `docs/DECISIONS.md`, `docs/FE-ARCHITECTURE.md`, [PR #274](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/274))

  </details>

- `shared` 목록 중간에서 검색·필터를 바꿔도 결과를 맨 위부터 보여주기
  <details><summary>배경·구현</summary>

  URL이 바뀌면 맨 위로 가는 건 `<ScrollRestoration/>`의 전역 규칙인데, 피드·북마크처럼 가상 스크롤을 쓰는 목록에서는 같은 커밋에서 가상 스크롤이 옛 스크롤 위치 기준으로 "위쪽 행 보정"을 걸어 그 리셋을 되돌렸다(직접 계측: `scrollTo(0,0)` 3ms 뒤 `scrollTo({top:1121})`). 그래서 목록 중간에서 헤더 검색을 제출하면 결과의 끝부분부터 보였다. 기능마다 `window.scrollTo`를 넣는 대신 `useWindowGridVirtualizer.ts`에 "캐시된 스크롤 위치가 실제와 한 화면 이상 다르면 보정하지 않는다"는 가드를 넣어 원인을 고쳤고, #258에서 카드 카테고리 배지에 넣었던 `scrollTo` 우회는 지웠다. 함께, 모바일 검색 패널을 열 때 배경 피드가 맨 위로 튀던 문제도 `preventScrollReset`으로 고쳤다 — 스크롤을 유지해야 하는 이동 중 유일하게 빠져 있던 곳이다. 규칙은 `docs/FE-ARCHITECTURE.md` §25에 정리했다.
  (`src/shared/hooks/useWindowGridVirtualizer.ts`, `src/widgets/post/post-card/hooks/usePostCard.ts`, `src/widgets/layout/navbar/hooks/useMobileSearchPanel.ts`, `e2e/scroll-reset-on-navigation.spec.ts`(신규), `e2e/scroll-reset-on-navigation.mobile.spec.ts`(신규), `docs/FE-ARCHITECTURE.md`, `docs/SEARCH.md`, `docs/DECISIONS.md`, [계획](docs/plans/2026-09-30-scroll-reset-virtualizer-guard.md), [PR #261](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/261))

  </details>

- `shared` 가상 스크롤 보정 판정을 라이브러리 원본과 맞추고, 어긋나면 테스트가 실패하게 함
  <details><summary>배경·구현</summary>

  위 가드는 `@tanstack/virtual-core`의 보정 판정 훅에 지정되는데, 지정하면 라이브러리 기본 판정을 통째로 대체해서 기본 판정을 옮겨 적어 두었다. 라이브러리를 올려 원본이 바뀌면 옛 로직을 계속 쓰게 되는데 이를 막는 장치가 주석뿐이었다. jsdom에서 실제 `Virtualizer`를 띄워 30가지 상황(스크롤 위치 × 행 위치 × 첫 측정/재측정 × 스크롤 방향)마다 라이브러리 기본과 복제본의 스크롤 보정을 비교하는 차등 테스트를 넣었다(복제본을 일부러 바꾸면 실패하는 것을 직접 확인). 이 비교를 넓히다가 복제본이 지금도 한 곳에서 원본과 다른 것을 찾아 고쳤다 — 재측정 때 원본은 행 끝을 최신 크기 캐시로 계산하는데 복제본은 마지막 측정 재계산 때의 값(`item.end`)을 써서, 같은 행이 다시 그려지기 전에 크기가 두 번 바뀌면 원본은 보정하고 복제본은 건너뛰었다. 버전은 이미 정확 고정이고 자동 업데이트 봇이 없어, 위험 시점은 수동 업그레이드 PR이다 — 그 PR의 `pnpm test`에서 이 테스트가 실패한다. 같은 증상이 업스트림 [TanStack/virtual#997](https://github.com/TanStack/virtual/issues/997)로 열려 있다.
  (`src/shared/hooks/useWindowGridVirtualizer.ts`, `src/shared/hooks/useWindowGridVirtualizer.test.ts`, `docs/FE-ARCHITECTURE.md`, [계획](docs/plans/2026-09-30-virtualizer-guard-followups.md), [PR #270](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/270))

  </details>

- `shared` 미리 렌더된 모달에서 열린 직후 클릭 가드가 꺼져 있던 문제 수정
  <details><summary>배경·구현</summary>

  바로 아래 항목(2026-09-29)에서 `useOpenClickGuard`를 공용 `DialogContent`로 올릴 때 `DialogContent` 함수 본문에서 `useOpenClickGuard(true)`를 불렀다. "마운트 시점 = 열린 시점"을 전제한 호출인데, `<Dialog open={false}>`로 미리 렌더해 두는 모달(북마크 폴더 모달, 로그인 모달, 이미지 뷰어)에서는 이 함수가 닫혀 있을 때도 실행돼 시계가 페이지 첫 렌더 시점에 찍혔다 — 그래서 열 때는 이미 400ms가 지나 있어 열린 직후 바깥 클릭에 모달이 그대로 닫혔다(열 때 처음 마운트되는 Alert/Confirm만 정상). Playwright로 열린 지 50~350ms 뒤 오버레이 클릭이 모두 닫히는 것을 재현해 확정했다. 가드와 이벤트 처리 코드를 Radix `DialogPortal` 안쪽(열릴 때만 마운트되는 자리)의 `DialogContentPanel`로 옮겨 해결했다(로직 변경 없음). 가드가 실제로 켜지면서 로그인 모달이 뜬 뒤 400ms 안에 "로그인"을 누르던 e2e 1건에 대기를 넣었다.
  (`src/shared/ui/atoms/dialog.tsx`, `src/shared/ui/atoms/dialog.test.tsx`, `e2e/guest-guard.spec.ts`, `e2e/bookmark-folder-modal.spec.ts`(신규), `docs/BOOKMARK.md`, [계획](docs/plans/2026-09-30-bookmark-modal-ux-fixes.md), [PR #262](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/262))

  </details>

- `shared` 모달이 열린 직후 두 번째 탭에 닫히거나 확정되던 문제 수정
  <details><summary>배경·구현</summary>

  북마크 폴더 삭제 확인창을 누른 직후 무의식적인 두 번째 탭이 확인창의 취소/삭제 버튼이나 오버레이에 떨어져 열리자마자 닫히거나 의도치 않게 삭제되는 사례가 제보됐다. 같은 증상은 2026-09-24에 `BookmarkFolderSelectModal` 한 곳에서 `useOpenClickGuard`(열린 뒤 `DOUBLE_CLICK_GUARD_MS`=400ms 동안의 클릭을 무시)로 이미 고쳤던 것과 원인이 같았지만, 그 가드는 그 모달에만 배선돼 있어 Alert/Confirm·이미지 뷰어·로그인 모달 등 나머지 Dialog 기반 모달에는 같은 구멍이 남아 있었다. 가드를 공용 `shared/ui/atoms/dialog.tsx`의 `DialogContent`로 올려 모든 Dialog 기반 모달에 공통 적용했다 — `BookmarkFolderSelectModal`의 개별 배선은 제거했다(atom 레벨 가드와 중복). 모달 안 클릭은 `onClickCapture`에서 `preventDefault`+`stopPropagation`으로, 바깥 클릭은 `onPointerDownOutside`에서 `preventDefault`로 막는다 — `preventDefault`를 추가로 건 이유는 이 atom을 통과하는 로그인 모달의 폼 제출·링크 이동처럼 React 합성 이벤트 차단만으로는 막히지 않는 네이티브 동작까지 함께 무시해야 하기 때문이다. Escape 키는 가드하지 않는다(실수로 누를 일이 적고, 즉시 닫기를 원하는 키보드 사용자의 동작을 유지).
  (`src/shared/ui/atoms/dialog.tsx`, `src/shared/ui/atoms/dialog.test.tsx`(신규), `src/features/bookmark/select/ui/BookmarkFolderSelectModal.tsx`, `src/shared/hooks/useOpenClickGuard.ts`, `e2e/bookmark-folder-delete.spec.ts`·`comment-delete.spec.ts`·`post-delete.spec.ts`·`post-visibility.spec.ts`·`protected-nav.spec.ts`·`signup-unsaved-changes.spec.ts`·`unsaved-changes.spec.ts`·`bookmark.spec.ts`, `docs/BOOKMARK.md`, [계획](docs/plans/2026-09-29-dialog-open-click-guard.md))

  </details>

- `shared` 카드 그리드 열 수를 뷰포트가 아닌 컨테이너 실측 폭으로 계산해 푸터 아이콘 줄바꿈 방지
  <details><summary>배경·구현</summary>

  피드·북마크 카드 그리드(`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`)는 열 수를 뷰포트 폭으로 정했는데, 실제로 그리드가 받는 폭은 좌측 사이드바(w-60/w-20)·북마크 폴더트리(w-60)가 먼저 가져간 나머지였다 — 그 차이를 반영하지 못해 1024px·800px 같은 흔한 구간에서 카드가 ~229px까지 좁아졌고 PostCard 푸터(좋아요·댓글 pill + 북마크·공유 + 조회수, `flex flex-wrap`)가 두 줄로 줄바꿈됐다. 열 수를 `useWindowGridVirtualizer`가 목록 컨테이너를 `ResizeObserver`로 직접 측정해 `floor((폭+gap)/(최소카드폭+gap))` 공식(web.dev의 "RAM" 그리드 패턴과 동일)으로 계산하도록 바꿨다 — 사이드바 접기/펴기·폴더트리 유무가 자동으로 반영된다. 최소 카드 폭(330px)은 Playwright로 인기글 수준 통계(좋아요·댓글 세 자리, 조회 다섯 자리)의 푸터 자연폭을 직접 측정해 정했다. 사이드바를 접거나 펴서 열 수가 실제로 바뀔 때는 보던 위치를 잃지 않도록 화면 맨 위 행을 앵커로 잡아 재청크 후 그 위치로 다시 스크롤한다. 뒤로가기 스크롤 복원 스냅샷은 더 이상 열 수가 일치해야 유효한 것으로 보지 않는다(폭 실측이 매번 다시 정하므로) — count(게시글 수)만 비교한다.
  (`src/shared/hooks/useWindowGridVirtualizer.ts`, `src/shared/lib/virtual/virtual-snapshot.ts`, `src/widgets/post/post-list/config/post-grid.const.ts`, `src/widgets/bookmark/bookmark-post-list/config/bookmark-grid.const.ts`, [계획](docs/plans/2026-09-29-container-width-grid.md), [PR #232](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/232))

  </details>

### Changed

- `shared` confirm 다이얼로그 취소가 채움·오른쪽, 확인이 outline·왼쪽으로 바뀜
  <details><summary>배경·구현</summary>

  이탈 확인창("계속 작성"/"나가기")이 반사적으로 눌리기 쉬운 채움 버튼을 데이터가 사라지는 "나가기"에 주고 있었다. `Alert.tsx`를 만든 첫 커밋(`0109dc8`)부터 있던 배치였고 확인해보니 의도적으로 비교해서 고른 기록이 없었다(shadcn `DialogFooter` 기본값을 그대로 따른 것). 삭제·탈퇴·공개설정 등 이 앱의 모든 `openConfirm`이 같은 컴포넌트를 공유하므로, 한 곳(`Alert.tsx`)에서 취소=채움·확인=outline으로 일괄 반전했다 — 근거는 Nielsen(2008) "가장 자주 선택되는 버튼을 기본값으로 두고 강조하라(단, 위험한 동작은 예외)"(번역). 처음엔 DOM 순서를 유지해 취소가 왼쪽에 남았는데, 배포 후 "채움 버튼은 오른쪽에"라는 요청에 따라 위치도 교체했다 — Apple HIG "기본 버튼은 항상 trailing(오른쪽) 쪽에 둔다"(번역)와도 맞는다. 위치가 바뀌면서 Radix Dialog의 기본 오토포커스가 확인(왼쪽, 위험한 동작)으로 가버려, `onOpenAutoFocus`로 취소 버튼에 명시적으로 포커스를 고정했다.
  (`src/shared/ui/elements/modal/alert/Alert.tsx`, `e2e/unsaved-changes.spec.ts`, `e2e/signup-unsaved-changes.spec.ts`, `docs/DECISIONS.md`, `docs/FE-ARCHITECTURE.md`, `docs/UNSAVED-CHANGES-GUARD.md`, `docs/plans/2026-09-29-confirm-dialog-emphasis.md`(신규))

  </details>

- `post` 공개 설정("나만 보기") 확인창의 강조를 확인 쪽으로 뒤집음
  <details><summary>배경·구현</summary>

  바로 위 항목("취소=채움·오른쪽" 규칙)이 이 확인창에도 코드 변경 없이 자동 적용됐는데, 이 토글은 삭제·이탈과 달리 어느 방향으로 진행해도 데이터가 사라지지 않고 같은 확인창으로 언제든 되돌릴 수 있다 — "안전한 쪽 강조"의 전제가 성립하지 않는다. 앞으로도 이런 사례가 더 생길 걸 대비해 하드코딩 예외 대신 `Alert.tsx`에 `emphasis?: 'cancel' | 'confirm'`(기본값 `'cancel'`) 옵션을 추가했다 — 지정하면 그쪽이 채움·오른쪽·초기 포커스를 받는다. 공개 설정 확인창에만 `emphasis: 'confirm'`을 넘겼다(다른 호출부는 바로 아래 항목 전까지는 옵션 없이 기존 동작 그대로였다).
  (`src/shared/ui/elements/modal/alert/alert.store.ts`, `src/shared/ui/elements/modal/alert/Alert.tsx`, `src/widgets/post/post-card/hooks/usePostCard.ts`, `e2e/post-visibility.spec.ts`, `docs/DECISIONS.md`, `docs/FE-ARCHITECTURE.md`)

  </details>

- `shared` 삭제·탈퇴 확인창 4곳도 확인(삭제) 쪽에 강조를 켬
  <details><summary>배경·구현</summary>

  게시글·댓글·계정·폴더 삭제 확인창은 메뉴에서 "삭제"를 직접 눌러야만 뜬다 — 이탈 가드처럼 의도치 않은 동작에 끼어드는 게 아니라 이미 삭제를 결심하고 도달한 지점이다. [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/alerts)의 "스스로 고른 위험한 동작에는 destructive 스타일을 주지 않는다"는 원칙(색 근거로 이미 인용했던 것)을 포커스에도 그대로 적용해, 4곳 모두 `emphasis: 'confirm'`을 추가했다 — 확인(삭제/탈퇴)이 채움·오른쪽·초기 포커스를 받는다. 이탈 가드는 여전히 기본값(`'cancel'`)이다 — "의도치 않은 인터럽트"라는 성격 차이가 기준이다.
  (`src/features/post/delete/hooks/usePostDelete.ts`, `src/features/comment/delete/hooks/useDeleteComment.ts`, `src/features/account/delete/hooks/useDeleteAccount.ts`, `src/widgets/bookmark/folder-tree/hooks/useFolderActions.ts`, `e2e/post-delete.spec.ts`, `e2e/comment-delete.spec.ts`, `e2e/bookmark-folder-delete.spec.ts`, `docs/DECISIONS.md`, `docs/FE-ARCHITECTURE.md`)

  </details>

### Fixed

- `auth` 회원가입 "Sign In" 링크 두 개가 서로 다르게 동작하던 걸 하나로 통합
  <details><summary>배경·구현</summary>

  이메일 중복 안내 옆에만 이탈 확인창을 생략하는 전용 링크를 두고, 하단 "이미 계정이 있으신가요? Sign In" 링크는 계속 확인창이 뜨도록 남겨뒀었다. 두 링크 모두 "Sign In"이라는 같은 글자라 사용자가 어느 쪽을 눌렀는지 구분하지 못했고, 실사용 확인 결과 하단 링크를 누르고 확인창을 보고서야 "이메일 중복이면 확인창 안 뜨기로 하지 않았냐"고 되묻는 혼란이 있었다 — 실제로는 설계대로였지만, 똑같이 생긴 두 링크의 동작이 다른 것 자체가 문제였다. 이메일 중복 전용 링크를 없애고 하단 링크 하나만 남긴 뒤, 그 하나가 항상 확인창을 생략하도록 통합했다.
  (`src/features/auth/signup/hooks/useSignUp.ts`, `src/features/auth/signup/ui/SignUpForm.tsx`, `e2e/signup-unsaved-changes.spec.ts`, `docs/UNSAVED-CHANGES-GUARD.md`, [PR #230](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/230))

  </details>

- `auth` 회원가입 "Sign In" 링크의 확인창 생략 조건을 이메일 중복 시로 좁힘
  <details><summary>배경·구현</summary>

  바로 위 항목에서 "Sign In" 링크가 항상 확인창을 생략하도록 바꿨는데, 실사용 확인 결과 이메일 중복이 아닌 일반적인 입력 중 상태에서도 조용히 입력이 사라지는 게 오히려 문제였다 — 로그인하려는 의도가 명확한 건 이메일이 이미 가입돼 있다고 확인된 경우뿐이다. 링크는 하나로 유지하되, `emailCheck.isDuplicate`일 때만 확인창을 생략하고 그 외엔 뒤로가기와 동일하게 확인창이 뜨도록 되돌렸다.
  (`src/features/auth/signup/hooks/useSignUp.ts`, `e2e/signup-unsaved-changes.spec.ts`, `docs/UNSAVED-CHANGES-GUARD.md`, [PR #238](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/238))

  </details>

### Security

- `auth` 비밀번호 변경·세션 복원 성공 시에도 FCM 푸시 토큰을 재등록
  <details><summary>배경·구현</summary>

  FCM 토큰이 로그인 세션과 완전히 분리된 수명주기를 가지고 있어, 세션이 자연 만료돼도 로그아웃 전까지 그 기기로 계속 푸시가 갔다 - 오래전 로그인한 계정에서 이 문제를 직접 겪었다. BE가 `fcm_tokens`를 세션 회전 계열(`family_id`)에 묶어 세션이 죽으면 그 기기의 등록을 자동으로 정리하도록 바꿨는데([link-sphere_BE_NEW#50](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/50)), 그러려면 세션이 바뀔 때마다(비밀번호 변경은 다른 기기 세션을 폐기하고 이 기기엔 새 세션을 발급, 앱 부팅 시 세션 복원도 마찬가지) FE가 FCM 토큰을 새 세션으로 재등록해줘야 한다 - 안 하면 방금 비밀번호를 바꾼 정상 사용자의 알림이 다음 발송부터 조용히 끊겨버린다. 로그인 성공 시에만 호출하던 `requestAndRegisterFcmToken()`을 `useChangePasswordMutation.onSuccess`와 `useAuth.restoreAuth()` 성공 분기에도 추가했다. 같은 토큰 문자열이면 서버 재등록을 건너뛰던 `sessionStorage` 캐시도 제거했다 - 세션이 바뀌어도 토큰 문자열 자체는 그대로인 경우가 많아, 이 캐시가 있으면 재등록이 필요한 순간에도 조용히 스킵됐다(사용자가 겪은 문제의 재현 경로 그 자체).
  (`src/shared/lib/firebase/fcm.ts`, `src/entities/auth/api/auth.queries.ts`, `src/entities/auth/hooks/useAuth.ts`, `docs/FCM-PUSH-NOTIFICATION.md`, [계획](docs/plans/2026-09-29-fcm-session-binding.md), [PR #246](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/246))

  </details>

- `shared` CloudFront Origin Access Control(OAC) 전환에 대응해 인증 헤더를 `X-Access-Token`으로, CSP를 빌드 시 주입하도록 추가
  <details><summary>배경·구현</summary>

  Lambda Function URL을 CloudFront OAC + `AWS_IAM`으로 잠그는 작업(BE Phase 7과 짝, `docs/plans/2026-09-29-oac-lockdown.md`)의 FE 대응. 실측 결과 프로덕션 Function URL이 지금 `AuthType: NONE`으로 완전히 공개돼 있어 이론적 하드닝이 아니라 실제로 열려 있는 구멍을 막는 작업이다. OAC의 `SigningBehavior: Always`가 오리진 요청의 `Authorization` 헤더를 CloudFront 자신의 SigV4 서명으로 덮어쓰므로, 실제 토큰은 `X-Access-Token`이라는 별도 커스텀 헤더로 보낸다(`getAuthHeaders`). PUT/POST 등 문자열 바디가 있는 요청에는 `x-amz-content-sha256` 헤더도 함께 실었다 — CloudFront가 바디를 오리진으로 스트리밍만 하고 해시는 대신 계산해주지 않아, Lambda가 unsigned payload를 거절하기 때문이다([AWS 공식 문서](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-lambda.html)). `apiClient`로 `FormData`(멀티파트)를 보내는 프로덕션 경로는 지금 없어(이미지 업로드는 Supabase 서명 URL로 직접 감) 이 헤더를 생략했다 — 앞으로 그런 경로가 생기면 별도 해결이 필요하다.

  CSP는 새 빌드 스크립트(`scripts/inject-csp.js`, `vite build` 직후 실행)가 `index.html`의 인라인 `<script>` 2개(RUM 로더, 테마 FOUC 방지 스크립트)를 SHA256으로 해시해 `<meta http-equiv="Content-Security-Policy">` 태그로 주입한다. 이 meta 태그는 즉시 검증 가능한 1차 방어이고, HSTS·`X-Content-Type-Options`·`frame-ancestors`처럼 meta로 못 넣는 지시어는 CloudFront 응답 헤더 정책으로 별도 문서화했다(`docs/DEPLOY.md`, 이번 라운드에서는 콘솔 적용은 하지 않음).

  **AWS 인프라 전환(OAC 생성·연결, Function URL `AuthType` 변경) 자체는 이 변경의 범위가 아니다** — BE PR([link-sphere_BE_NEW#47](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/47))과 이 FE 변경이 각각 배포·검증된 뒤 별도 AWS CLI 작업으로 진행한다. 그 전까지는 하위 호환 — BE가 `X-Access-Token`과 기존 `Authorization: Bearer` 둘 다 읽는다.
  (`src/shared/api/client.ts`, `src/shared/api/client.test.ts`, `src/entities/auth/api/auth.queries.ts`, `scripts/inject-csp.js`(신규), `package.json`, `.github/workflows/deploy.yml`, `docs/AUTH.md`, `docs/DEPLOY.md`, [계획](docs/plans/2026-09-29-oac-lockdown.md))

  </details>

## [0.17.0] - 2026-09-28

### Added

- `post` 크롤링이 실패한 글 카드에 정보를 못 가져왔다는 안내 표시
  <details><summary>배경·구현</summary>

  일부 도메인은 BE 크롤링이 non-2xx로 막혀 제목이 URL 그대로, 설명이 없는 채로 저장된다(`aiStatus=NONE`). 지금까지는 카드에 아무 안내 없이 그냥 설명 영역이 비어 보여, 사용자가 "왜 설명이 없지"를 알 방법이 없었다. `post.description`이 없고 `post.aiStatus === 'NONE'`일 때만(설명이 그냥 없는 정상 글은 제외) 같은 자리에 무채색 안내 문구를 보여준다 — `LinkThumbnail`이 이미지 로드 실패 시 조용한 무채색 아이콘만 쓰는 것과 같은 톤이다. 배경·근거는 [link-sphere_BE_NEW#30](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/30) 논의 참고.
  (`src/widgets/post/post-card/ui/PostCard.tsx`, `src/shared/config/texts.ts`, [PR #216](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/216))

  </details>

- `shared` 단일 입력 필드에 모바일 키보드 힌트(`enterKeyHint`·`inputMode`) 추가
  <details><summary>배경·구현</summary>

  검색·폴더 이름·마이페이지 닉네임처럼 입력칸이 하나뿐이고 Enter가 곧 제출·확정인 필드에 `enterKeyHint`(search/done)를, 글 등록·수정 URL 필드에 `inputMode="url"`을 추가해 모바일 가상 키보드 라벨·자판을 정확하게 맞췄다. 로그인·회원가입·글 제목처럼 뒤에 다른 필드가 있는 다중 필드 폼은 제외했다 — Android에서 `enterKeyHint`가 있으면 기본으로 다음 필드로 넘기던 Enter 키 이벤트를 그대로 페이지에 전달해 폼이 조용히 제출돼 버릴 수 있다는 Chromium 팀 공지(2020) 때문이다. 세부 판단 근거와 대상 필드 전체 목록은 `docs/plans/2026-09-27-enterkeyhint-inputmode.md` 참고.
  (`src/features/post/create/ui/CreatePostForm.tsx`, `src/features/post/update/ui/UpdatePostForm.tsx`, `src/widgets/layout/navbar/ui/NavbarSearch.tsx`, `src/widgets/layout/navbar/ui/MobileNavbarSearch.tsx`, `src/widgets/bookmark/bookmark-search/ui/BookmarkSearch.tsx`, `src/features/account/update/ui/UpdateAccountForm.tsx`, `src/features/bookmark/select/ui/BookmarkFolderSelectModal.tsx`, `src/widgets/bookmark/folder-tree/ui/FolderTree.tsx`, `src/widgets/bookmark/folder-tree/ui/MobileFolderList.tsx`, `docs/plans/2026-09-27-enterkeyhint-inputmode.md`(신규))

  </details>

- `post` 모바일에서 URL 입력 후 스크롤 없이 등록 가능(하단 고정 바 + Enter 제출)
  <details><summary>배경·구현</summary>

  기존엔 URL만 입력하고 바로 등록하려 해도 제목·관심 분야·북마크·비공개 필드를 지나 스크롤해야 등록 버튼이 나왔다(375×667 실측 기준 버튼이 처음부터 뷰포트 밖). 모바일(`md:` 미만)에서만 등록 버튼을 `BottomTabBar` 바로 위에 고정하고(선례: `MobileCommentBar.tsx`), URL 입력창에 `enterKeyHint="send"`를 추가했다 — 폼 안 submit 버튼이 하나뿐이라 원래도 Enter로 제출됐지만 키보드 라벨이 그 사실을 드러내지 않았다. 모바일 검색이 열리면 `RecentSearchPanel`과 같은 `z-panel` 층이라 겹치므로 같은 방식으로 숨기고, 탭바보다 높은 고정 바라 떠 있는 동안 `--toast-offset-bottom`을 실측 높이만큼 올린다(데스크톱은 영향받지 않도록 `matchMedia` 가드). 대안 비교(하단 고정 바 vs Enter 라벨 vs 선택 항목 접기)와 인용 근거는 Artifact 시안(대화 기록)과 `docs/plans/2026-09-27-submit-mobile-sticky-bar.md`에 있다.
  (`src/features/post/create/ui/CreatePostForm.tsx`, `e2e/post-create.mobile.spec.ts`(신규), `docs/plans/2026-09-27-submit-mobile-sticky-bar.md`(신규), [PR #206](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/206))

  </details>

- `shared` 폼 필드에 필수 표시(\*)를 추가하고 선택 항목은 "(선택사항)"으로 통일
  <details><summary>배경·구현</summary>

  URL(필수)과 제목(선택, `post.schema.ts` `.optional()`)이 화면상 아무 표시 없이 똑같이 보여 제목까지 필수로 읽히는 문제가 있었다. `FormInput`/`FormInputPassword`에 이미 넘기던 `required`가 지금까지는 `noValidate` 폼에서 `<input>` 속성으로만 존재했을 뿐 화면엔 반영되지 않았는데, 이제 `FormField`가 이를 받아 라벨 옆에 `RequiredMark`(신규 atom, `aria-hidden`이라 스크린리더는 별표를 읽지 않고 input의 `required` 속성으로만 "필수" 안내를 받는다)를 그린다. 색은 `text-destructive`, 간격은 Ant Design 테마 토큰 `marginXXS`(4px) 실측값을 참고했다 — `Label`의 기본 `gap-2`(8px, shadcn/ui 템플릿을 그대로 가져온 값이라 이 프로젝트가 의도한 간격이 아니다)에는 기대지 않고 `RequiredMark` 자체가 `ml-1`로 독립적인 간격을 준다. 적용 범위는 로그인·회원가입·링크 등록/수정 URL·닉네임 변경 전체이고, 선택 항목(제목·관심 분야)은 라벨 텍스트에 "(선택사항)"을 붙이는 기존 관례로 통일했다. 근거는 [NN/g](https://www.nngroup.com/articles/required-fields/)·[Baymard](https://baymard.com/blog/required-optional-form-fields) 등 `docs/FE-ARCHITECTURE.md` §16 참고.
  (`src/shared/ui/atoms/required-mark.tsx`(신규), `src/shared/ui/elements/form/_base/FormField.tsx`, `src/shared/ui/elements/form/FormInput.tsx`, `src/shared/ui/elements/form/FormInputPassword.tsx`, `src/shared/config/texts.ts`, `src/features/account/update/ui/UpdateAccountForm.tsx`, `docs/FE-ARCHITECTURE.md`, `docs/plans/2026-09-27-form-required-marker.md`(신규))

  </details>

- `infra` AWS CloudWatch RUM으로 실사용자 성능·에러 지표 수집 시작
  <details><summary>배경·구현</summary>

  Lighthouse는 랩(실험실) 데이터라 실제 방문자 환경의 지표(필드 데이터)가 없었다. 원래 계획(`docs/plans/2026-09-25-lighthouse-perf.md` Phase 2b)은 Cloudflare Web Analytics였지만, "관리 포인트를 늘리지 않는" 방향으로 재검토해 BE 배포에 이미 쓰는 AWS 계정 안에서 관리되는 CloudWatch RUM으로 바꿨다. Cognito identity pool 없이 리소스 기반 정책(`Principal: "*"`로 `rum:PutRumEvents` 허용)만으로 비로그인 방문자 이벤트까지 익명 수집한다. `signing: false` 설정이 이 구성과 맞는지는 로컬에서 직접 검증했다 — 요청이 인증 단계가 아니라 도메인 검증 단계에서만 막히는 것을 확인해(로컬 도메인이 App Monitor 등록 도메인과 달라 `400 domain localhost does not match`), 서명 없이도 리소스 정책이 실제로 동작함을 확인했다. 대안 비교와 IAM 부트스트랩 과정은 `docs/DECISIONS.md` 2026-09-26 "RUM" 항목 참고.
  (`index.html`, `docs/DECISIONS.md`, [PR #200](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/200))

  </details>

- `post` 검색어와 글자가 안 겹쳐도 의미가 비슷하면 찾아주고, 그 이유를 카드에 표시
  <details><summary>배경·구현</summary>

  BE가 게시글마다 임베딩(의미를 숫자로 표현한 벡터)을 만들어 저장해두고, 검색 시 코사인 거리가 가까운 글도 결과에 포함하도록 바뀌었다(BE `docs/plans/2026-09-27-search-quality.md`). 키워드로는 안 걸렸지만 의미로 걸린 결과는 `post.isSemanticMatch`가 true로 오는데, 아무 표시 없이 섞어 보여주면 "검색어 글자가 하나도 없는데 왜 나왔지"라는 혼란이 생긴다. 배지 스타일 3안(태그 줄에 배지/제목 아래 옅은 문구/카드 상단 띠)을 실제 `PostCard.tsx` 레이아웃과 디자인 토큰으로 만들어 Artifact로 비교했고, 구글 포토의 "텍스트 일치" 라벨과 같은 톤(제목 바로 아래, 옅은 색)인 "제목 아래 옅은 문구" 안을 골랐다 — 목록에 여러 건이 나와도 카드 상단 띠보다 화면이 조용하고, 태그 줄에 섞는 안보다 눈에 잘 띈다.
  (`src/widgets/post/post-card/ui/PostCard.tsx`, `src/shared/config/texts.ts`, `src/shared/api/generated/openapi.json`, `src/shared/api/generated/openapi.gen.ts`, `src/mocks/fixtures/post.fixtures.ts`, `docs/SEARCH.md`, [PR #217](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/217))

  </details>

### Changed

- `shared` `/post` 피드 로딩 성능 개선: 첫 화면 썸네일 우선순위, 폰트 dynamic subset 전환, 비로그인 방문자의 Firebase 지연 로딩
  <details><summary>배경·구현</summary>

  프로덕션 `/post` Lighthouse 측정(데스크톱 LCP 2.3s, PageSpeed Insights 모바일 LCP 9.4s, 2026-09-25~26)을 계기로 세 가지를 고쳤다. (1) 목록 첫 행(최대 3장) 썸네일에 `loading="eager"`+`fetchPriority="high"`를 줬다 — 실측 결과 프로덕션 LCP 요소가 항상 이 썸네일이었는데 `loading="lazy"`로 처리되고 있었다(`LinkThumbnail`에 `priority` prop 신설, `PostList`가 가상화 첫 행에만 전달). (2) 정적 굵기별 Pretendard subset 9종(총 preload 1.07MB) + 안 쓰는 Inter Google Fonts를 Pretendard 공식 "dynamic subset"(가변 폰트 + unicode-range 92분할, 화면에 쓰인 글자만큼만 파일당 20~40KB씩 받음)으로 교체했다 — 당근마켓·마켓컬리 프로덕션을 직접 실측한 결과 두 회사 모두 이 공식 배포판을 그대로 쓰고 있었다(`docs/DECISIONS.md` 2026-09-26 항목 참고). (3) Firebase(FCM)가 비로그인 방문자에게도 정적으로 번들돼 있던 것을 로그인 상태에서만 동적 import하도록 바꾸고, `vite.config.ts`의 `manualChunks`에 firebase 전용 청크를 분리했다(실측: 분리 전엔 import 방식만 바꿔선 다른 정적 의존성과 같은 `vendor` 청크로 묶여 효과가 없었다) — 같은 이유로 zod도 react-hook-form과 분리해 폼이 없는 페이지가 폼 라이브러리까지 받지 않게 했다. `LoginModal`도 자체 Suspense 경계로 지연 로딩한다. 측정 자동화(Lighthouse CI, `pnpm perf:lh`)도 함께 도입해 PR마다 공개 페이지 성능을 `warn` 단계로 리포트한다(`docs/DECISIONS.md` 2026-09-26 "Lighthouse CI" 항목).
  (`src/shared/ui/atoms/link-thumbnail.tsx`, `src/widgets/post/post-card/ui/PostCard.tsx`, `src/widgets/post/post-list/ui/PostList.tsx`, `index.html`, `src/app/globals.css`, `src/shared/lib/firebase/fcm.ts`, `src/shared/lib/firebase/useFcmForegroundMessage.ts`, `src/app/routes/layouts/RootLayout.tsx`, `vite.config.ts`, `lighthouserc.cjs`(신규), `lighthouserc.auth.cjs`(신규), `.github/workflows/ci.yml`, `docs/PERFORMANCE.md`(신규), `docs/plans/2026-09-25-lighthouse-perf.md`(신규), [PR #195](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/195))

  </details>

### Fixed

- `post` 정보 못 가져옴 안내 문구에서 이탤릭체 제거
  <details><summary>배경·구현</summary>

  `#216`에서 추가한 "이 링크의 정보를 가져오지 못했어요." 문구가 이탤릭체였는데, `#217`에서 바로 위에 추가된 검색 매칭 배지(`isSemanticMatch`, 이탤릭 아님)와 나란히 놓고 보니 톤이 안 맞았다. 크기(`text-sm`)는 description 자리를 대체하는 역할이라 그대로 두고 이탤릭만 뺐다 - 완전히 같은 스타일(배지와 동일한 `text-micro` + 아이콘)로 통일하는 것도 검토했으나, 두 안내가 동시에 뜨는 글(실제로 있음)에서 서로 다른 이유의 안내를 같은 배지처럼 보이게 하는 게 오히려 혼란을 줄 수 있어 채택하지 않았다. Artifact 3안 비교로 확정(https://claude.ai/artifact/65Pveiiyocavrzu2QFRUAE).
  (`src/widgets/post/post-card/ui/PostCard.tsx`)

  </details>

- `post` 글 수정 요청이 등록과 달리 탭을 바로 닫으면 유실될 수 있던 문제
  <details><summary>배경·구현</summary>

  등록(`postApi.createPost`)은 `keepalive: true`가 있어 제출 직후 폼을 리셋하고 페이지를 이동해도 탭을 닫으면 브라우저가 이미 시작된 요청을 끝까지 전송한다. 그런데 수정(`postApi.updatePost`)도 `useUpdatePost.ts`에서 똑같이 fire-and-forget으로 제출하고 바로 뒤로가기(`goBack()`)하면서 `keepalive`만 빠져 있었다 — SPA 내 라우팅만 하면 문제없지만, 저장 직후 탭을 통째로 닫거나 새로고침하면 그 PATCH 요청이 끊길 수 있었다. BE 크롤링 프록시 폴백 작업([link-sphere_BE_NEW#30](https://github.com/BAECHAN/link-sphere_BE_NEW/pull/30)) 중 재크롤링 응답 시간이 늘어난 것을 계기로 발견해 `createPost`와 동일하게 맞췄다.
  (`src/entities/post/api/post.api.ts`)

  </details>

- `post` 글 등록 화면 URL 입력창의 `enterKeyHint="send"` 힌트 제거
  <details><summary>배경·구현</summary>

  항상 보이는 고정 등록 바([PR #206](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/206))가 이미 제출 수단을 제공하는데 키보드에도 "보내기" 힌트까지 있는 게 중복으로 느껴졌고, URL은 직접 타이핑보다 클립보드에서 붙여넣는 경우가 많아 붙여넣은 뒤 Enter를 누르는 흐름 자체가 어색하다는 지적에 따라 제거했다. 부수적으로, Android는 `enterKeyHint`가 있으면 원래 다음 필드로 넘기던 Enter 키 이벤트를 페이지에 그대로 전달해 즉시 제출로 바뀌는 부작용(Chromium 팀 공지, 2020, `docs/plans/2026-09-27-enterkeyhint-inputmode.md` 참고)도 있었는데 함께 없어진다. 키보드 자판 최적화용 `inputMode="url"`은 이 문제와 무관해 그대로 둔다.
  (`src/features/post/create/ui/CreatePostForm.tsx`)

  </details>

- `post` file:// 등 크롤링 불가능한 URL을 등록하면 원인 없이 실패하던 문제
  <details><summary>배경·구현</summary>

  등록 폼의 URL 검증(`zod .url()`)은 파싱 가능한 형태인지만 보고 스킴을 제한하지 않아, `file://`처럼 서버가 크롤링할 수 없는 URL도 클라이언트 검증을 통과해 요청이 그대로 나갔다. BE `SafeUrlValidator`는 http/https 스킴만 허용해 `400 INVALID_INPUT`으로 거부하는데, 이 응답은 mutation의 정적 `errorMessage`("포스트 생성에 실패했어요.")로 덮여 사용자는 왜 실패했는지 알 수 없었다(서버 에러 메시지를 직접 노출하지 않는 전역 정책은 유지). BE와 동일하게 http/https 스킴만 허용하도록 클라이언트 검증에 `refine`을 추가해, 요청을 보내기 전 필드 아래에 구체적 안내가 뜨도록 했다 — 같은 부류(FE 통과 → BE 400) 문제를 고친 URL 공백 정규화 수정(`shared/utils/url.util.ts`)과 같은 접근이다.
  (`src/entities/post/model/post.schema.ts`, `src/shared/config/texts.ts`, `docs/plans/2026-09-26-post-url-scheme-validation.md`(신규), [PR #202](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/202))

  </details>

- `infra` doc-drift 경량 감사가 5개 병합 누적 대신 마지막 push 1건만 검사하던 문제 수정
  <details><summary>배경·구현</summary>

  `doc-drift-check.yml` 트래킹 이슈([#99](https://github.com/BAECHAN/link-sphere_FE_NEW/issues/99))의 상태 마커 `last_checked_sha` 하나가 "마지막 실행 시점"과 "마지막 감사 시점"을 겸하고 있어서, 기준 미달 push마다 그 값이 HEAD로 덮어써졌다. 그래서 5번째 push에서 감사가 실제로 diff하는 범위는 "5개 병합 누적분"이 아니라 "가장 최근 push 1건"뿐이었다 — 이슈 본문은 "병합 PR 5개"라고 표시했지만 실제로는 1개만 봤고, 리포트 댓글의 PR 목록도 항상 1줄이었다. FE #155가 지운 `reorderBookmarkFoldersSchema` export가 이 경량 감사에 한 번도 안 걸린 사례로 발견했다. 두 시점을 `last_checked_sha`/`last_audit_sha`로 분리하고, 병합 수·리포트 대상 커밋 목록·git diff 범위를 모두 `last_audit_sha` 기준으로 매 실행 다시 계산하도록 고쳤다(더 이상 누적하지 않음). 구 형식 마커를 만나면 `last_audit_sha`를 그 시점 `last_checked_sha`로 승계해 손실 없이 새 필드 체계로 넘어간다. `MERGE_COMMIT_RE`도 "Merge pull request #N from ..." 형태(과거 병합 커밋 병합 방식, #171-173 등)를 못 세던 것을 함께 고쳤다. 감사 범위가 정확해진 만큼 리포트 댓글도 더 자주 달리게 되는데, 오탐(이미 재정의됐거나 append-only 문서에만 남은 참조) 필터링은 이번 범위 밖으로 남겨뒀다.
  (`scripts/check-doc-drift.js`, `.claude/CLAUDE.md`, `docs/plans/2026-09-25-doc-drift-audit-range.md`(신규), [PR #194](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/194))

  </details>

- `post` 링크 등록 화면 안내 문구가 이 서비스를 팀 전용 도구처럼 표현하던 문제
  <details><summary>배경·구현</summary>

  `/post/submit` 첫 설명("팀원들과 공유하고 싶은…")과 "나만 보기" 체크박스 설명("팀원들에게 공유되지 않고…")이 실제로는 비로그인 사용자도 열람 가능한 공개 서비스(`src/app/routes/index.tsx`의 Public Content Group)를 팀 전용 도구처럼 표현하고 있었다. 등록 화면 설명에서는 공유 대상 언급을 아예 빼고("공유하고 싶은 유용한 아티클이나…"), 체크박스 설명은 "팀원들"을 "다른 사람"으로 바꿨다.
  (`src/shared/config/texts.ts`, [PR #193](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/193))

  </details>

## [0.16.0] - 2026-09-24

### Changed

- `bookmark` 폴더 트리의 "최근 저장한 폴더"·"내 폴더" 라벨이 드래그해도 선택되지 않게 변경
  <details><summary>배경·구현</summary>

  플레이스홀더 드래그 선택 하이라이트를 고친 직후, 같은 화면의 폴더 트리 섹션 라벨("최근 저장한 폴더", "내 폴더")도 드래그하면 선택된다는 지적을 받았다. 실제 폴더 항목 버튼은 전역 select-none 규칙(`button` 태그 대상)으로 이미 커버됐지만, 두 섹션 라벨은 `<div>`(데스크톱)·`<h2>`(모바일)라 그 규칙 밖에 있었다. 2026-09-21 폴더 이름 `<h1>`에 적용한 것과 같은 방식으로, 전역 규칙에 안 걸리는 개별 예외에 `select-none`을 직접 붙였다.
  (`src/widgets/bookmark/folder-tree/ui/FolderTree.tsx`, `src/widgets/bookmark/folder-tree/ui/MobileFolderList.tsx`)

  </details>

- `shared` 입력창 placeholder가 드래그 선택 하이라이트에 잡히지 않게 변경
  <details><summary>배경·구현</summary>

  북마크 검색창의 placeholder("북마크 내 검색")가 드래그하면 선택된 것처럼 보인다는 지적으로 조사한 결과, 네이티브 placeholder 텍스트는 실제 `getSelection()` 문자열에는 포함되지 않지만 Chromium·WebKit은 페이지를 가로질러 드래그하면 하이라이트를 칠해 선택된 것처럼 보인다는 걸 직접 측정으로 확인했다(Firefox는 원래 문제없음). `input` 요소 자체가 아니라 `::placeholder` 의사 요소에만 `user-select: none`을 걸어 입력값 드래그 선택·타이핑은 그대로 두면서 하이라이트만 없앴다. 같은 문제를 이미 전역으로 푼 select-none 블록(2026-09-21) 선례를 따라 컴포넌트별이 아니라 `globals.css`에 전역 규칙으로 추가해, 북마크 검색창뿐 아니라 네비바 검색창 등 레포 전체 placeholder에 함께 적용된다.
  (`src/app/globals.css`, `docs/FE-ARCHITECTURE.md`, `docs/plans/2026-09-24-placeholder-select-none.md`(신규), [PR #186](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/186))

  </details>

- `shared` Select가 열리면 트리거의 화살표가 위로 뒤집히게 변경
  <details><summary>배경·구현</summary>

  지금까지는 Select가 열려 있어도 화살표가 계속 아래를 향해, 다시 누르면 어떻게 되는지 화면이 알려주지 않았다. 트리거를 다시 탭하면 닫히도록 고친 뒤(#183) 그 동작을 알리도록, 열리면 화살표가 180° 뒤집히게 했다. 근거는 NN/g [Accordion Icons](https://www.nngroup.com/articles/accordion-icons/)의 _"펼친 뒤에는 캐럿이 (짧고 보기 좋은 애니메이션으로) 뒤집히는 것이 일반적이다. (...) 방금 펼친 내용을 다시 접는 반대 동작을 알려주는 신호가 된다"_ (번역)다. 아코디언에 관한 글이라 Select에 대한 직접 연구는 아니다. 회전은 `motion-ux` 규약의 드롭다운·셀렉트 범위에 맞춰 `duration-200 ease-in-out`이고, 트리거의 `data-state`를 Tailwind v4 `in-data-[state=open]:` 변형으로 참조한다. 열린 상태를 스토리로 고정하면 Radix가 나머지 화면에 거는 `aria-hidden` 때문에 a11y 게이트(`aria-hidden-focus`)에 걸려, 게이트를 약하게 만들지 않으려고 스토리는 추가하지 않았다.
  (`src/shared/ui/atoms/select.tsx`, [PR #185](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/185))

  </details>

- `shared` 드롭다운 메뉴가 열려 있어도 스크롤되고, 스크롤하면 닫히게 변경
  <details><summary>배경·구현</summary>

  계정 메뉴 등 드롭다운이 열려 있는 동안 페이지 스크롤이 막혔다 — Radix `DropdownMenu`의 기본값 `modal={true}`가 `react-remove-scroll`을 걸기 때문이다. 공용 래퍼의 `modal` 기본값을 `false`로 바꿔 스크롤을 허용하고, 스크롤하면 메뉴가 닫히게 했다(메뉴 내부 스크롤은 제외, 스크롤로 닫힐 때는 트리거로 포커스를 돌리지 않음). 바깥 첫 클릭·탭은 투명 오버레이가 받아 메뉴만 닫고 아래 게시글 카드 등으로 전달하지 않는다 — 게시글 ⋮ 메뉴도 이 동작으로 통일된다. A(첫 클릭은 닫기만)와 B(클릭 통과)의 근거 비교는 `docs/DECISIONS.md` 2026-09-24 항목 참고. 북마크 정렬 `Select`는 Radix가 스크롤 잠금을 조건 없이 걸어 이번 범위에서 제외했다.
  (`src/shared/ui/atoms/dropdown-menu.tsx`, `e2e/dropdown-menu-scroll.spec.ts`(신규), `e2e/dropdown-menu-scroll.mobile.spec.ts`(신규), `e2e/bookmark-folder-menu-press-drag.spec.ts`, `docs/DECISIONS.md`, `docs/plans/2026-09-24-dropdown-scroll-dismiss.md`(신규), [PR #178](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/178))

  </details>

- `shared` React Query 전역 에러 핸들러 중복 제거, 로그아웃 레이스 처리 통일
  <details><summary>배경·구현</summary>

  `queryClient.ts`의 mutation/query 전역 에러 핸들러 두 벌이 EDGE_BLOCKED·401·403·기타 ApiError 판정을 중복으로 갖고 있었고, 그 둘이 따로 진화하며 로그아웃 레이스 가드 위치와 `manualErrorHandling` 지원 여부가 서로 달라져 있었다. 판정 로직을 순수 함수 `resolveErrorToast()`(신규 `error-toast.ts`)로 추출하고 mutation/query는 `ErrorToastPolicy`(404 처리·비-ApiError 토스트 여부만 다름)만 다르게 넘기도록 통일했다. 동작이 실제로 바뀌는 지점 둘: (1) `meta.errorMessage`를 쓰는 mutation이 로그아웃 유예 구간(2초)에 401을 받으면 이제 조용히 종료한다(기존엔 "게시글 등록에 실패했어요" 같은 오탐 토스트가 떴다), (2) query도 `meta.manualErrorHandling`을 지원한다(현재 사용처는 0개). EDGE_BLOCKED가 errorMessage보다 우선하는 순서, query의 404·비-ApiError 무음 계약은 그대로 유지했고 단위 테스트 14건으로 고정했다. 참조 0곳이던 데드 코드 `react-query/utils/hooks.ts`(`useAppMutation`)도 함께 제거했다.
  (`src/shared/lib/react-query/config/error-toast.ts`(신규), `src/shared/lib/react-query/config/error-toast.test.ts`(신규), `src/shared/lib/react-query/config/queryClient.ts`, `src/shared/lib/react-query/utils/hooks.ts`(삭제), `docs/plans/2026-09-22-queryclient-error-handler-dedupe.md`(신규))

  </details>

- `shared` 브랜드 컬러 도입을 철회하고 원래 무채색 `--primary`로 복원
  <details><summary>배경·구현</summary>

  색·타이포 토큰 개편(#166) 이후 브랜드 hue를 블루→틸로 두 번 조정했지만(#168, #169), 사용자가 재검토 끝에 브랜드 컬러 자체를 쓸 생각이 없었다고 확인해 도입을 철회한다. `--primary`/`--primary-foreground`를 원래 무채색 리터럴(라이트 `oklch(0.205 0 0)`/`oklch(0.985 0 0)`, 다크 `oklch(0.922 0 0)`/`oklch(0.205 0 0)`)로 복원하고, 더 이상 아무도 참조하지 않는 `--brand`/`--brand-2`/`--brand-foreground` 토큰 정의를 삭제했다. Submit Link 버튼의 그라데이션도 제거하고, 파비콘 6종도 재색칠 이전 검정 원본(커밋 `b252646`)으로 복원했다. 카테고리 8색 팔레트·상세 제목 확대·그림자 기반 입체감·좌측 정렬은 브랜드 색상과 무관한 별개 결정이었으므로 그대로 유지한다.
  (`src/app/globals.css`, `src/pages/post/index.tsx`, `public/favicons/*`, `src/shared/ui/tokens/DesignTokens.stories.tsx`, `docs/DESIGN-SYSTEM.md`, `.claude/skills/design-tokens/SKILL.md`, `docs/plans/2026-09-21-brand-color-revert.md`(신규))

  </details>

- `shared` 브랜드 색상(hue)을 블루에서 틸로 교체
  <details><summary>배경·구현</summary>

  색·타이포 토큰 개편(#166) 당시 브랜드 hue를 사용자가 명시적으로 고르지 않아 블루를 기본값으로 가정하고 배포했다. 이후 파비콘을 먼저 틸로 재색칠(#168)했는데, 실제 배포 화면에서 Log in·Submit Link 버튼 등 `--primary` 사용처는 여전히 블루로 남아있다는 지적을 받았다 — 파비콘 작업에 집중하다 정작 `globals.css`의 `--brand` 원본 값을 안 바꿔서 생긴 누락이었다. `--brand`/`--brand-2`를 라이트 `oklch(0.48 0.09 200)`(`#006c72`)/`oklch(0.55 0.14 250)`, 다크 `oklch(0.72 0.11 200)`/`oklch(0.75 0.12 250)`로 교체했다 — `--primary: var(--brand)` 구조 덕분에 이 4줄만으로 22개 파일·38지점이 자동 반영된다. 빌드 CSS와 실제 브라우저(라이트/다크)로 재검증, Storybook a11y 게이트(157개) 재통과 확인.
  (`src/app/globals.css`)

  </details>

- `shared` 파비콘 색상을 브랜드 틸로 교체
  <details><summary>배경·구현</summary>

  색·타이포 토큰 개편으로 `--primary`가 브랜드 틸(`oklch(0.48 0.09 200)` = `#006c72`)을 참조하게 됐지만, 파비콘 6종(ico 포함)은 여전히 기존 무채색(검정) 북마크 아이콘이었다. Pillow로 각 PNG의 불투명 픽셀 RGB만 `#006c72`로 치환하고 알파(형태·안티앨리어싱)는 그대로 유지했다 — 벡터 재작업 없이 순수 재색칠이라 형태 변화는 없다. `favicon.ico`는 재색칠한 512px 원본을 16/32/48px로 리샘플링해 재생성했다(기존과 동일한 3개 해상도 구성).
  (`public/favicons/favicon-16x16.png`, `public/favicons/favicon-32x32.png`, `public/favicons/favicon.ico`, `public/favicons/android-chrome-192x192.png`, `public/favicons/android-chrome-512x512.png`, `public/favicons/apple-touch-icon.png`)

  </details>

- `shared` 색·타이포·입체감 디자인 토큰 개편 — 브랜드 컬러 도입, 카테고리 배지 색상 분리, 상세 제목 확대
  <details><summary>배경·구현</summary>

  `--primary`/`--secondary`/`--accent`가 전부 채도 0(무채색)이라 브랜드 컬러가 코드에 0개였고, 카테고리 8종이 전부 같은 보라색(`--category`)이라 구분 기능을 못 했으며, 상세 페이지 제목(18px/700)이 바로 아래 댓글 섹션 제목(18px/600)과 크기가 같아 위계가 안 서고, AI 요약·링크 프리뷰·URL 바가 전부 같은 1px 테두리로 3겹 중첩되는 문제를 Artifact 미리보기(https://claude.ai/artifact/1Gp7sG9rRhhACeicUwZQLi)로 여러 방향안을 나란히 비교한 뒤 반영했다. `--primary`를 브랜드 블루(`oklch(0.52 0.20 255)`)로 전면 교체해 22개 파일·38지점(버튼·툴팁·체크박스·필터칩·FAB 등)이 두 줄만으로 자동 반영되게 했고, 카테고리는 BE 응답에 color 필드가 없고 개수가 가변이라 `category.id % 8`로 8개 팔레트 중 하나를 배정(라이트는 색/12% 틴트+진한 글자, 다크는 솔리드 L 0.75+어두운 글자 — 비대칭 설계)했으며, 상세 페이지 제목은 `isDetail` 분기로 모바일 24px·데스크톱 28px까지 키우고, AI 요약·URL 바의 중첩 테두리는 제거하고 카드·링크 프리뷰는 `shadow-lg`/`shadow-sm` 기반 레이어로 대체했다. "Submit Link" 버튼에는 브랜드 2색 그라데이션을 얹었다.
  (`src/app/globals.css`, `src/entities/category/config/category.const.ts`(신규), `src/widgets/post/post-card/ui/PostCard.tsx`, `src/pages/post/index.tsx`, `src/shared/ui/tokens/DesignTokens.stories.tsx`, `docs/DESIGN-SYSTEM.md`, `.claude/skills/design-tokens/SKILL.md`, `docs/plans/2026-09-21-design-tokens-refresh.md`(신규), [PR #166](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/166))

  </details>

- `shared` entities 레이어의 교차 참조에 FSD `@x` 표기 도입
  <details><summary>배경·구현</summary>

  `auth`가 `account`를, `bookmark/folder`·`comment`·`interaction`이 `post`를 참조하는 등 entities 레이어 안에서 서로 다른 엔티티를 참조하는 곳이 이미 10곳 넘게 있었는데, 전부 대상 엔티티의 `api/`·`model/` 파일을 직접 깊게 import하고 있었다. [FSD 공식 문서](https://feature-sliced.design/docs/reference/public-api#the-x-notation)가 권장하는 대로 참조받는 엔티티마다 `@x/<참조하는-엔티티>.ts` 파일을 두고, 그 파일에 실제로 쓰는 것만 재export하도록 바꿨다 — `grep -r "@x" src/entities`만으로 엔티티 간 결합 지점 전체가 한눈에 보이게 하기 위함이다. ESLint로 강제하지는 않는다(기존 3-layer API 컨벤션이 이미 barrel 역할을 하고 있어 실제 사고가 없었음). 응답 조립 로직·쿼리 키·캐시 무효화 동작은 한 글자도 안 바꾸고 import 경로만 옮겼다.
  (`src/entities/account/@x/auth.ts`(신규), `src/entities/post/@x/{account,auth,bookmark,comment,interaction}.ts`(신규), `src/entities/comment/@x/{account,interaction}.ts`(신규), `src/entities/bookmark/folder/@x/{account,interaction,post}.ts`(신규), `docs/FE-ARCHITECTURE.md`, `.claude/CLAUDE.md`)

  </details>

- `shared` 버튼·메뉴·탭 등 클릭 가능한 요소를 드래그해도 라벨 텍스트가 선택되지 않게 변경
  <details><summary>배경·구현</summary>

  북마크 페이지 정렬 드롭다운("최신 북마크순")과 폴더 이름을 드래그하면 텍스트가 선택되는 게 어색하다는 지적에서 시작해 전수 조사한 결과, `select.tsx`의 옵션 목록(`SelectItem`)에는 이미 shadcn 기본값으로 `select-none`이 있었지만 정작 트리거는 빠져 있었고 레포 전체로도 사람이 직접 붙인 곳이 4곳뿐이었다. 컴포넌트마다 개별로 붙이면 새 컴포넌트를 추가할 때마다 빠뜨리는 회귀가 반복될 것으로 보여, 같은 문제를 이미 전역으로 푼 커서 규칙(`globals.css`의 `cursor: pointer` `@layer base` 블록) 선례를 그대로 따라 `button`/`summary`/`label`과 `role=button|link|menuitem|option|tab|switch|checkbox|radio`에 `select-none`을 전역 적용했다. `<a>`(`Link`) 네비게이션은 댓글 본문을 감싸는 구조와 충돌할 수 있어 전역 대상에서 빼고 `BottomTabBar`·`Sidebar` NavItem에만 개별로 붙였고, 같은 이유로 `badge.tsx`·`tooltip.tsx`·북마크 폴더 이름 `<h1>`도 개별 적용했다. 본문·제목·입력값은 대상에서 제외해 복사가 계속 가능하다.
  (`src/app/globals.css`, `src/shared/ui/atoms/badge.tsx`, `src/shared/ui/atoms/tooltip.tsx`, `src/widgets/layout/bottom-tab-bar/ui/BottomTabBar.tsx`, `src/widgets/layout/sidebar/ui/Sidebar.tsx`, `src/pages/bookmark/BookmarkPage.tsx`, `docs/FE-ARCHITECTURE.md`, `.claude/skills/design-tokens/SKILL.md`, `docs/plans/2026-09-21-select-none-global.md`(신규))

  </details>

- `shared` framer-motion을 CSS transition으로 교체해 번들 크기 감소
  <details><summary>배경·구현</summary>

  framer-motion 사용처가 `ScrollToTop`·`ScrollToCommentFormButton`·`PostList`(pull-to-refresh 인디케이터) 3곳뿐인데, 번들 실측 결과(`dist/stats.html`) 앱 코드 다음으로 큰 덩어리(gzip 122KB, motion-dom 포함)를 차지하고 있었다. 세 곳 모두 fade+scale+slide 또는 height 애니메이션으로 CSS만으로 표현 가능해 라이브러리 전체를 제거했다. `AnimatePresence`의 exit 애니메이션은 `isVisible`이 꺼진 뒤에도 전환(200ms)이 끝날 때까지 DOM에 남겨두는 `shouldRender` 상태로 대체했고, opacity/scale(0.8)/translate-y(20px) 값은 기존과 동일하게 맞췄다. Storybook으로 등장/퇴장/클릭 스크롤을 검증했다(`pnpm dev`의 실제 앱 페이지는 이 작업과 무관한 기존 Firebase 설정 오류로 렌더되지 않아 격리 검증으로 대체).
  (`src/shared/ui/elements/ScrollToTop.tsx`, `src/features/comment/create/ui/ScrollToCommentFormButton.tsx`, `src/widgets/post/post-list/ui/PostList.tsx`, `package.json`, [PR #143](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/143))

  </details>

### Added

- `shared` 데스크톱 헤더 검색에 최근 검색어 드롭다운 추가
  <details><summary>배경·구현</summary>

  최근 검색어는 모바일 전용 UI였다 — 데스크톱에서는 검색해도 기록되지 않고(`addRecentSearch` 미호출), 쌓였더라도 보여줄 화면이 없었다. 포커스 시(입력값 유무와 무관) 열리고, 입력을 시작하면 닫히고, 다 지우면 다시 열리는 드롭다운을 새로 만들었다. ESC는 [WAI-ARIA APG Combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) 규격대로 2단계로 동작한다 — 열려 있으면 닫기만, 닫혀 있으면 입력만 비운다(URL은 그대로). 항목 삭제·모두 지우기는 [APG "Editable Combobox with Grid Popup"](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/grid-combo/) 패턴을 따라 `role="grid"`로 구현해 ↓/↑/←/→/Enter로 완전히 키보드만으로 조작할 수 있다 — 실제 DOM 포커스는 항상 입력창에 머물고 `aria-activedescendant`로만 가상 포커스를 표시하므로, 셀을 마우스로 클릭해도 blur로 클릭이 유실되지 않는다. "모두 지우기"는 모바일과 같은 자리(상단 고정)에 두되, 시각적 위치와 무관하게 화살표 순환의 논리적 마지막 자리에 있어 Down 첫 클릭은 여전히 첫 검색어로 간다. 같은 작업으로 데스크톱 제출이 기존 게시글 범위 필터(`filter`)를 지우던 문제도 함께 고쳤다 — `useSearchParamsDraft`를 거쳐 `q`만 갱신한다. `useRecentSearches()`는 `Navbar`에서 한 번만 구독해 모바일 패널과 데스크톱 드롭다운에 props로 내려준다(`useAppLocalStorage`의 탭 간 동기화가 다른 탭 전용이라 같은 탭에서 두 번 구독하면 서로 어긋나기 때문).
  (`src/widgets/layout/navbar/ui/NavbarSearch.tsx`, `src/widgets/layout/navbar/ui/RecentSearchDropdown.tsx`(신규), `src/widgets/layout/navbar/ui/Navbar.tsx`, `src/widgets/layout/navbar/ui/NavbarSearch.test.tsx`, `src/widgets/layout/navbar/ui/Navbar.test.tsx`, `docs/SEARCH.md`, `docs/DECISIONS.md`, `docs/plans/2026-09-21-desktop-recent-search-dropdown.md`(신규), [PR #165](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/165))

  </details>

- `bookmark` 새 폴더 만들기 인라인 폼(저장 모달·데스크톱 사이드바·모바일 카드)에 취소 버튼 추가
  <details><summary>배경·구현</summary>

  이름을 한 글자라도 입력하면 그만둘 방법이 없었다 — 세 곳이 공유하는 `handleBlur`가 입력이 있으면 no-op이라 blur로도 안 닫히고, 화면에는 취소 버튼이 없었다. [NN/g "Cancel vs Close"](https://www.nngroup.com/articles/cancel-vs-close/)의 취소 버튼 필요성 근거와 [NN/g "Reset and Cancel Buttons"](https://www.nngroup.com/articles/reset-and-cancel-buttons/)의 버튼 위계 경고를 함께 반영해, `variant="ghost"`로 생성 버튼 왼쪽에 두고 확인창 없이 즉시 입력을 버린다. 데스크톱 사이드바(`w-60`=240px)는 1줄로는 placeholder가 잘려 입력 위·버튼 행 아래의 2줄로 바꿨고, 모바일 카드는 버튼을 세로 대신 가로로 나열해 카드 높이가 늘어나지 않게 했다. 취소 버튼에는 `onMouseDown` preventDefault를 걸어, 빈 입력에서 취소를 누를 때 blur가 click보다 먼저 발생해 핸들러가 유실되는 경합을 막았다.
  (`src/features/bookmark/select/hooks/useBookmarkFolderSelect.ts`, `src/features/bookmark/select/ui/BookmarkFolderSelectModal.tsx`, `src/widgets/bookmark/folder-tree/hooks/useFolderTree.ts`, `src/widgets/bookmark/folder-tree/ui/FolderTree.tsx`, `src/widgets/bookmark/folder-tree/hooks/useMobileFolderList.ts`, `src/widgets/bookmark/folder-tree/ui/MobileFolderList.tsx`, `docs/BOOKMARK.md`, `docs/DECISIONS.md`, `docs/plans/2026-09-21-bookmark-create-folder-cancel.md`(신규), [PR #151](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/151))

  </details>

- `post` 게시물 공개/비공개 전환 시 방향별 성공 토스트 표시
  <details><summary>배경·구현</summary>

  나만 보기 토글은 성공해도 아무 피드백이 없었다 — 실패 시에만 에러 토스트가 떴다. 시각적 피드백은 카드 우상단 자물쇠 아이콘 하나뿐인데 렌더 조건이 `isOwner && post.isPrivate`라 공개로 전환하면 아이콘이 아예 사라지고, 낙관적 업데이트도 없어 재조회가 끝나야 반영되며 주 진입점인 드롭다운은 그 전에 닫힌다 — "토글은 아이콘 전환으로 즉시 보인다"는 기존 전제가 이 케이스엔 맞지 않았다. 방향별 문구(`postSetToPrivate`/`postSetToPublic`)를 추가하고, `meta.successMessage`가 정적 문자열만 지원해 분기가 불가능한 점과 목록이 가상 스크롤(`PostList`, `BookmarkPostList`)이라 위젯 훅의 `mutate(vars, { onSuccess })`는 카드가 화면 밖으로 스크롤되면 언마운트로 스킵될 수 있는 점을 근거로, entities mutation의 `onSuccess(data, variables)`에서 직접 `toast.success`를 호출했다.
  (`src/entities/post/api/post.queries.ts`, `src/shared/config/texts.ts`, `src/entities/post/api/post.queries.test.ts`, `e2e/post-visibility.spec.ts`, `.claude/skills/texts-conventions/SKILL.md`, `docs/FE-ARCHITECTURE.md`, `docs/TESTING.md`, `docs/plans/2026-09-21-post-visibility-toast.md`(신규))

  </details>

### Fixed

- `shared` 검색창 X 버튼을 누르면 포커스가 사라지던 문제 수정, 헤더 검색 X도 북마크처럼 검색을 해제하도록 통일
  <details><summary>배경·구현</summary>

  X 버튼은 값이 있을 때만 렌더돼 클릭한 순간 자신이 사라지며 포커스가 `<body>`로 떨어졌다 — [GitLab Pajamas](https://design.gitlab.com/accessibility/focus-management/)가 정리하는 _"Focus is lost when the focused element is removed from the document object model (DOM)."_ 그대로다. 표준 해법은 입력창으로 포커스를 되돌리는 것으로, [Scott O'Hara의 Clear Text Field Button](https://scottaohara.github.io/clear-text-field-button/) 패턴 문서가 _"...focus being placed into the text field."_ 라고 규정하고, Shoelace 메인테이너도 같은 지적을 받고 이 문서를 선례로 인용해 고쳤다([discussion #1905](https://github.com/shoelace-style/shoelace/discussions/1905)). 공통 `Input` atom의 `onClear` 경로에 포커스 복원을 내장해 북마크 검색과 `FormInput.enableClear`를 함께 해결하고, 헤더(데스크톱·모바일)는 `Input`의 `onClear`를 쓰지 않는 구조라 각자 `inputRef.current?.focus()`를 추가했다. 조사 과정에서 헤더 X는 입력값만 비우고 URL의 `q`는 남겨 두는 반면 북마크 X는 `q`까지 지워 검색을 해제하는 차이도 드러나, 사용자 결정에 따라 헤더도 검색을 해제하도록 통일했다 — 단 헤더 검색창은 전역이라 북마크 등 다른 페이지에서도 보이므로, `useNavbarSearch`가 이미 계산하는 게시글 목록 페이지 여부로 가드해 다른 페이지의 `q`를 잘못 지우지 않게 막았다.
  (`src/shared/ui/atoms/input.tsx`, `src/widgets/layout/navbar/hooks/useNavbarSearch.ts`, `src/widgets/layout/navbar/ui/NavbarSearch.tsx`, `src/widgets/layout/navbar/ui/MobileNavbarSearch.tsx`, `src/widgets/layout/navbar/ui/NavbarSearch.test.tsx`, `src/widgets/layout/navbar/ui/MobileNavbarSearch.test.tsx`, `src/widgets/bookmark/bookmark-search/ui/BookmarkSearch.test.tsx`(신규), `docs/plans/2026-09-21-search-clear-focus.md`(신규))

  </details>

- `shared` 드롭다운 메뉴가 클릭 직후 우발적인 스크롤·연속 클릭으로 곧바로 닫히던 문제 수정
  <details><summary>배경·구현</summary>

  북마크 폴더 ⋮ 메뉴가 가끔 열렸다가 바로 닫힌다는 제보(휠 마우스, 재현 패턴 불명)를 Playwright로 재현해 원인 2개를 확정했다 — 같은 날 배포된 "비모달 전환 + 스크롤 시 닫힘"(위 Changed 항목)이 스크롤 이벤트 1px만으로도 닫히게 했고, 트리거를 덮는 투명 오버레이가 더블클릭·마우스 스위치 채터링의 두 번째 클릭까지 받아 닫아버렸다. 스크롤 닫기에 이동 거리 임계값(4px, Windows 드래그 시작 임계값과 같은 값)을 추가했고 — 스크롤 대상별로 처음 본 위치를 기준선으로 삼아 거기서 임계값 이상 움직였을 때만 닫는다 — 오버레이의 클릭은 `event.detail > 1`(더블클릭 이상)이면 무시하게 했다. 대안 비교와 임계값 출처는 `docs/DECISIONS.md` 2026-09-24 항목 참고.
  (`src/shared/ui/atoms/dropdown-menu.tsx`, `e2e/dropdown-menu-scroll.spec.ts`, `docs/DECISIONS.md`, `docs/plans/2026-09-24-dropdown-open-close-flicker.md`(신규), [PR #184](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/184))

  </details>

- `shared` 모바일에서 Select 트리거를 다시 탭하면 닫혔다가 다시 열리던 문제 수정
  <details><summary>배경·구현</summary>

  모바일 실기기에서 북마크 정렬 `Select`를 닫으려고 트리거를 다시 탭하면, 닫혔다가 곧바로 다시 열린다는 제보가 있었다. 크롬 에뮬레이션에서는 재현되지 않았다(열려 있는 동안 body에 `pointer-events: none`이 걸려 두 번째 탭이 `HTML`에 떨어짐). 유력한 원인은 Radix Select가 한 번의 탭을 바깥 감지(닫기)와 트리거 click(열기)으로 따로 받는 것이다. `select.tsx`의 `Select`를 제어형 래퍼로 바꿔 닫힌 뒤 400ms 안의 열기 요청은 무시하게 했다(닫기는 항상 반영). 400ms는 `useClickGuard`와 같은 기준(무의식적 중복과 의식적 재입력의 구분)이라 상수 `CLICK_GUARD_MS`로 추출해 함께 쓴다. `DropdownMenu`와 합치거나 네이티브 `<select>`로 바꾸지 않은 이유는 `docs/DECISIONS.md` 2026-09-24 "드롭다운 컨트롤 구분" 항목 참고.
  (`src/shared/ui/atoms/select.tsx`, `src/shared/ui/atoms/select.test.tsx`(신규), `src/shared/hooks/useClickGuard.ts`, `docs/plans/2026-09-24-select-reopen-guard.md`(신규), [PR #183](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/183))

  </details>

- `shared` 카드·폴더 행 드롭다운이 열려 있는 동안 hover 스타일이 풀리던 문제 수정
  <details><summary>배경·구현</summary>

  PostCard에 마우스를 올리면 카드가 들리는데(`hover:shadow-lg hover:-translate-y-0.5`), ⋮ 드롭다운을 열고 커서를 메뉴 항목으로 옮기면 들림이 풀렸다 — `DropdownMenuContent`(`shared/ui/atoms/dropdown-menu.tsx`)가 Portal로 `<body>`에 렌더돼 커서가 메뉴로 들어가는 순간 카드는 더 이상 `:hover` 상태가 아니게 되기 때문이다. 북마크 폴더 행(`hover:bg-accent`)에도 같은 버그가 있었다. `globals.css`에 `hover-or-open` custom variant를 추가해 `:hover` 또는 `:has([aria-haspopup][aria-expanded="true"])`를 함께 보게 했다 — 컨테이너 안의 트리거가 열려 있으면 스타일이 유지되고, `@media (hover: hover)` 안에서만 적용돼 모바일 동작은 그대로다. e2e 회귀 테스트 2개를 추가했는데, FolderTree의 드롭다운은 기본값이 modal(PostCard는 `modal={false}`)이라 열려 있는 동안 Radix가 배경 콘텐츠에 `aria-hidden`을 걸어 `getByRole` 기반 locator가 행을 못 찾는 걸 실측해 CSS locator로 우회했다. 재발 방지를 위해 `responsive-ux`·`motion-ux` skill에 이 패턴을 문서화했다.
  (`src/app/globals.css`, `src/widgets/post/post-card/ui/PostCard.tsx`, `src/widgets/bookmark/folder-tree/ui/FolderTree.tsx`, `e2e/post-card-hover-menu.spec.ts`(신규), `e2e/bookmark-folder-hover-menu.spec.ts`(신규), `.claude/skills/responsive-ux/SKILL.md`, `.claude/skills/motion-ux/SKILL.md`, `.claude/CLAUDE.md`, `docs/plans/2026-09-24-hover-or-open-variant.md`(신규), [PR #179](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/179))

  </details>

- `shared` 세션 만료(401) 시 SPA 이동 직후 페이지가 한 번 더 강제 새로고침되던 중복 동작 제거
  <details><summary>배경·구현</summary>

  dependency-cruiser로 의존성 그래프를 확인하던 중 `queryClient.ts` ↔ `auth.util.ts` 순환 참조를 발견해 원인을 추적했다. `client.ts`의 401 인터셉터가 이미 `AuthUtil.clearAll()`(세션 정리 + SPA 이동)을 호출하는데도, `queryClient.ts`의 전역 에러 핸들러가 같은 걸 또 호출하고 `window.location.href` 하드 리로드까지 얹고 있었다 — "토스트는 queryClient가 단일 소유"라는 기존 주석의 의도와 실제 코드가 어긋나 있었다. bulletproof-react 등 실제 오픈소스 사례와 TanStack Query 공식 입장(구조를 강제하지 않음, [TanStack/query #3253](https://github.com/TanStack/query/discussions/3253))을 확인한 뒤, 세션 정리는 `client.ts` 하나가 전담하고 `queryClient.ts`는 토스트만 담당하도록 역할을 나눴다. 로그아웃 유예 창 상태(`isLoggingOut`)는 `queryClient`에 의존하지 않는 별도 파일로 분리해 순환 참조 자체를 없앴다. `NavigationService`가 SPA 라우팅 미준비 시 `window.location.href`로 대체하는 폴백을 이미 갖고 있어, 하드 리로드를 지워도 최종 안전망은 유지된다.
  (`src/shared/lib/react-query/config/queryClient.ts`, `src/shared/utils/auth.util.ts`, `src/shared/utils/logout-grace.util.ts`(신규))

  </details>

- `shared` 다크모드 토글·검색 필터 칩이 무의식적인 빠른 재클릭에 두 번 토글되던 문제 방지
  <details><summary>배경·구현</summary>

  다크모드 버튼·필터 칩을 눌렀는데 "안 반영된 것처럼" 보인다는 제보를 실제 화면 녹화 영상으로 받아 20fps로 프레임을 뜯어 배경색을 픽셀 단위로 직접 측정했다 — 2초 안에 7번 토글이 찍혔는데, 알고 보니 그 클릭들은 사용자가 문제 재현을 위해 의도적으로 빠르게 여러 번 누른 것이었다(짝수 번 누르면 원래 상태로 되돌아가는 토글의 정의 그 자체). 처음엔 마우스 스위치 채터링(사람이 낼 수 없는 속도)만 걸러내는 8ms 가드로 좁혀 잡았으나, 사용자가 원한 건 "사람이 손으로 하는 무의식적인 빠른 재클릭"을 막는 것이었다 — 요구사항 자체가 하드웨어 결함 방지에서 "의식적으로 결과를 인지하고 다시 누른 것과 무의식적으로 두 번 눌린 것을 구분"하는 쪽으로 바뀌었다. 이 구분에 쓰이는 업계 표준값을 확인해 Windows의 더블클릭 속도 기본값(500ms, [Wikipedia](https://en.wikipedia.org/wiki/Double-click) 인용 Microsoft MSDN)으로 올린 뒤, 응답성을 더 살려 400ms로 재조정했다 — 사람의 단순 시각 반응시간(평균 200~273ms, [관련 리서치 종합](https://www.orangeneurosciences.ca/guide/reaction-time-average))보다는 여전히 충분히 크다. 이 변경으로 "즉시 재클릭하면 정확히 취소된다"는 기존 테스트 2개(`Navbar.test.tsx`, `usePostList.test.tsx` 시나리오 C)의 기대값 자체가 "즉시 재클릭 = 무시, 400ms 이후 재클릭 = 취소"로 바뀌었다 — 사용자가 이 트레이드오프를 명시적으로 승인했다. 각 테스트에 "충분한 시간 뒤 재클릭하면 정상 취소된다"는 동반 테스트를 추가했고, 실제 브라우저로 200ms 재클릭(무시됨)·450ms 뒤 재클릭(정상 취소)을 실측 확인했다.
  (`src/shared/hooks/useClickGuard.ts`(신규), `src/shared/hooks/useClickGuard.test.ts`(신규), `src/shared/ui/elements/FilterChip.tsx`, `src/widgets/layout/navbar/ui/Navbar.tsx`, `src/widgets/layout/navbar/ui/Navbar.test.tsx`, `src/widgets/post/post-list/hooks/usePostList.test.tsx`, `docs/DECISIONS.md`)

  </details>

- `post` 검색어에서 `@카테고리`·`#닉네임` 태그를 붙여 쓰면(`@a@b`) 결과가 0건이 되던 문제 수정
  <details><summary>배경·구현</summary>

  `@라이프스타일 @데이터`처럼 띄어 쓰면 정상 동작하는데 붙여 쓴 `@라이프스타일@데이터`는 결과가 0건이라는 사용자 제보로 발견했다. 원인은 `search-parser.ts`의 옛 정규식 `/@(\S+)/`·`/#(\S+)/`가 다음 `@`/`#`에서 멈추지 않고 `라이프스타일@데이터` 전체를 하나의 카테고리 값으로 읽었기 때문이다 — 그런 카테고리는 DB에 없어 BE가 `200 OK` + 0건을 돌려줬다(검증 애노테이션 없는 순수 FE 파싱 버그). "제출 시 자동으로 띄워주기"(사용자 입력을 정규화해 URL에 반영)도 검토했으나, 사용자가 친 검색어를 제품이 고쳐 쓰는 선례를 찾지 못해(GitHub·Twitter는 공백을 요구하고 어기면 평문 폴백/미추출) 입력은 그대로 두고 파서만 태그 경계("문자열 시작이나 공백 뒤에서 시작, 다음 공백 또는 다음 `@`/`#`에서 끝")를 명확히 해 고쳤다. 같은 규칙으로 `hong@example.com`이 `category: 'example.com'`으로, `a#b`가 `nickname: 'b'`로 잘못 잡히던 기존 오탐도 함께 해소됐다.
  (`src/widgets/post/post-list/utils/search-parser.ts`, `src/widgets/post/post-list/utils/search-parser.test.ts`, `src/widgets/post/post-list/ui/PostListSearch.tsx`, `docs/SEARCH.md`, `docs/plans/2026-09-21-search-tag-boundary.md`(신규), [PR #159](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/159))

  </details>

- `shared` 다크모드에서 필터 칩 등 ghost 버튼 9곳에 호버하면 의도한 색이 아니라 회색으로 덮이던 문제 수정
  <details><summary>배경·구현</summary>

  2026-09-14(PR #85)에 "필터 칩은 호버해도 색이 안 변한다"로 확정된 디자인이 다크모드에서만 지켜지지 않고 있었다. 당시 방식은 호출부(`PostListSearch.tsx`)의 `activeClassName`에 `hover:bg-X hover:text-X-foreground`를 넣어 `Button`의 ghost variant가 주는 호버 클래스를 twMerge로 덮어쓰는 것이었는데, ghost의 `dark:hover:bg-accent/50`은 modifier 그룹이 달라(`dark:hover:` vs `hover:`) twMerge가 지우지 못하고 그대로 남는다(tailwind-merge로 직접 확인). CSS 특이성도 `@custom-variant dark (&:is(.dark *))`가 만드는 `:is(.dark *)` 때문에 다크 쪽이 이겨서, 다크모드 활성 칩이 호버 시 흰 배경(`--primary`)에서 회색(`accent/50`)으로 덮이고 글자(`--primary-foreground`, 검정)와 거의 구분이 안 됐다. 같은 구조의 버그를 가진 ghost 버튼 8곳(`FolderTree` 칩, `PostCard` AI 요약 토글·댓글 수 버튼, `BookmarkFolderSelectModal` 삭제 행, `LikePostButton`, `CommentForm` 프리뷰 토글, `RecentSearchPanel`, `UserAvatar`)도 함께 조사해 고쳤다. 덮어쓰기로 지우는 대신 호버 스타일이 애초에 없는 `none` variant를 `button.tsx`에 추가해 9곳 전부 해소했다 — 호출부의 중복 hover 클래스는 삭제하고, `FilterChip`·`FolderTree` 비선택 분기처럼 호버 배경의 출처가 ghost뿐이던 곳만 `hover:bg-accent`/`hover:text-foreground`를 명시로 보완했다. 라이트 모드 렌더링은 대부분 변하지 않으며, `BookmarkFolderSelectModal`·`FolderTree` 선택된 칩은 호버 시 의도한 색(빨강/흰 글자)을 되찾는 부수 개선이 있었다.
  (`src/shared/ui/atoms/button.tsx`, `src/shared/ui/atoms/button.stories.tsx`, `src/shared/ui/elements/FilterChip.tsx`, `src/widgets/post/post-list/ui/PostListSearch.tsx`, `src/widgets/bookmark/folder-tree/ui/FolderTree.tsx`, `src/widgets/post/post-card/ui/PostCard.tsx`, `src/features/bookmark/select/ui/BookmarkFolderSelectModal.tsx`, `src/features/post/like/ui/LikePostButton.tsx`, `src/features/comment/create/ui/CommentForm.tsx`, `src/widgets/layout/navbar/ui/RecentSearchPanel.tsx`, `src/entities/user/ui/UserAvatar.tsx`, `docs/DESIGN-SYSTEM.md`, [PR #157](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/157))

  </details>

- `bookmark` 데스크톱 사이드바에서 스크롤바 폭 때문에 "내 폴더" 개수 숫자가 밀려 보이던 문제 수정
  <details><summary>배경·구현</summary>

  사이드바는 상단 고정 블록(전체·미분류·최근 저장한 폴더 등)과 "내 폴더" 목록이 서로 다른 스크롤 컨테이너였다. classic 스크롤바(마우스를 연결한 macOS·Windows)에서는 아래 목록 블록에만 스크롤바가 붙어 그 컨테이너의 콘텐츠 폭만 스크롤바 폭(≈15px)만큼 좁아지고, 폴더 개수 숫자의 오른쪽 끝이 위쪽 "최근 저장한 폴더" 숫자보다 왼쪽으로 밀려 보였다. 실제 Tailwind 클래스·`globals.css` 토큰을 그대로 쓴 정적 목업으로 세 가지 안(단일 스크롤+sticky 헤더 / 양쪽에 `scrollbar-gutter: stable` / 스크롤바 숨김)을 나란히 비교한 뒤, 사이드바 스크롤 구조([`docs/DECISIONS.md`](https://github.com/BAECHAN/link-sphere_FE_NEW/blob/main/docs/DECISIONS.md) 2026-09-21/09-22 결정)를 그대로 두고 두 컨테이너 모두 스크롤바 자리를 예약하는 안을 택했다. [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/scrollbar-gutter)에 따르면 `overflow: hidden`에도 거터가 생기고 오버레이 스크롤바 환경(트랙패드만 쓰는 macOS)에서는 거터가 안 생겨 원래도 문제가 없었다 — 대가로 스크롤이 필요 없을 때도 사이드바 오른쪽에 ~15px 여백이 상시 생긴다.
  (`src/widgets/bookmark/folder-tree/ui/FolderTree.tsx`, `docs/BOOKMARK.md`, `docs/plans/2026-09-21-folder-sidebar-scrollbar-gutter.md`(신규))

  </details>

- `shared` Firebase 초기화 실패 시 앱 전체 렌더가 죽지 않도록 방어 코드 추가
  <details><summary>배경·구현</summary>

  PR #143 작업 중 `browser_evaluate`로 `main.tsx`를 강제로 재-import하는 비정상적인 방식으로 `"Missing App configuration value: projectId"` 에러를 관찰해 클린 HEAD에서도 재현되는 버그로 기록했으나, 이후 정상적인 `pnpm dev` 로드로는 재현되지 않았고 로컬 `.env` 값도 Firebase 콘솔 값과 일치함이 확인돼 그 진단은 오진이었을 가능성이 높다(정정: 기존 버그가 아니라 관찰 방식의 부작용이었을 수 있음). 다만 `firebase.ts`가 브라우저 환경에서 `getMessaging(app)`을 조건 없이 호출하고 있고, `main.tsx`에는 `<App/>`을 감싸는 ErrorBoundary가 없어 향후 Firebase 설정값이 실제로 비거나 잘못되면 이 호출이 동기적으로 throw해 React 렌더 트리 전체가 무너질 여지는 남아 있다. 근본 원인 확정 여부와 무관하게 `getMessaging(app)` 호출을 try/catch로 감싸 실패 시 `messaging`을 `null`로 남기도록 방어 코드를 추가했다 — 호출부(`fcm.ts`, `useFcmForegroundMessage.ts`)는 이미 `messaging`이 `null`이면 그대로 return하는 기존 방어 로직을 갖고 있어 FCM 기능만 조용히 비활성화되고 앱은 정상 렌더된다.
  (`src/shared/lib/firebase/firebase.ts`, [PR #153](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/153))

  </details>

- `shared` ⋮ 메뉴를 누른 채 손이 밀리면 항목이 오발동해 메뉴가 그냥 사라지던 문제 수정
  <details><summary>배경·구현</summary>

  Radix `DropdownMenuTrigger`가 `onPointerDown`(누르는 순간, 떼기 전)에서 즉시 메뉴를 열어, 트리거를 누른 채 손이 몇 px만 밀려도 이미 열린 메뉴의 첫 항목 위에서 `pointerup`이 발생해 `MenuItem`이 그 항목을 강제로 `click()`했다(`react-menu`의 `onPointerUp: if (!isPointerDownRef.current) event.currentTarget?.click()`) — 북마크 폴더 ⋮ 메뉴에서는 "이름 수정"이 오발동돼 행이 `Input`으로 바뀌었다가 이름이 그대로라 조용히 원복되며 "메뉴가 떴다 그냥 사라진" 것처럼 보였다. WCAG 2.2 SC 2.5.2(Pointer Cancellation)가 요구하는 "떼기 전에 포인터를 치워 취소할 기회"를 Radix가 down-event 실행으로 이미 무너뜨린 상태였다. `shared/ui/atoms/dropdown-menu.tsx`의 `DropdownMenu`/`DropdownMenuTrigger`를 감싸 open 상태를 직접 들고, 트리거의 `onPointerDown`은 항상 `preventDefault()`로 Radix의 내부 열기 핸들러를 막고 `onClick`(=pointerup 후)에서만 열도록 바꿨다 — 키보드(Enter/Space/ArrowDown)는 Radix가 그 자리에서 `preventDefault()`를 호출해 클릭 합성과 중복되지 않으므로 그대로 둔다. `asChild`와 제어형(`open`/`onOpenChange` + `modal={false}`, `PostCard.tsx`) 사용 모두 그대로 지원한다. 이 컴포넌트를 쓰는 폴더 메뉴(데스크톱·모바일)·게시글 카드 메뉴·계정 메뉴 4곳이 함께 낫는다. 수정 전 실패·수정 후 통과를 실제 Playwright로 확인한 뒤(마우스로 트리거를 누른 채 "이름 수정" 항목까지 이동했다 떼도 그 항목이 클릭되지 않는지, `document`의 `click` 이벤트를 직접 관찰) 회귀 테스트로 고정했다.
  (`src/shared/ui/atoms/dropdown-menu.tsx`, `src/shared/ui/atoms/dropdown-menu.stories.tsx`, `e2e/bookmark-folder-menu-press-drag.spec.ts`(신규), `docs/BOOKMARK.md`, `docs/DECISIONS.md`, `docs/plans/2026-09-21-dropdown-trigger-click.md`(신규))

  </details>

- `bookmark` 새 폴더 만들기 입력 중 ESC를 누르면 폼이 아니라 모달 전체가 닫히던 문제 수정
  <details><summary>배경·구현</summary>

  Radix `Dialog`는 `document`에 capture 단계로 ESC 리스너를 걸어(`react-use-escape-keydown`), 생성 입력의 `onKeyDown`에서 `stopPropagation()`을 호출해도 이미 늦은 뒤라 모달이 먼저 닫혔다. `SheetDialogContent`가 그대로 통과시키는 `onEscapeKeyDown` 콜백에서 생성 폼이 열려 있을 때만 `preventDefault()`로 dismiss를 막고 폼을 접도록 옮겼다 — 폼이 닫혀 있을 때의 기존 "ESC로 모달 닫기"는 그대로 유지된다.
  (`src/features/bookmark/select/ui/BookmarkFolderSelectModal.tsx`, `docs/BOOKMARK.md`, `docs/DECISIONS.md`, [PR #151](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/151))

  </details>

- `shared` 토큰 갱신 재시도에 상한을 두어 무한 루프 가능성 제거
  <details><summary>배경·구현</summary>

  `client.ts`의 401 TOKEN_EXPIRED 처리에서 `retryCount`가 선언·전달만 되고 실제 상한 검사를 받지 않고 있었다(`docs/AUTH.md` §11에 알려진 이슈로 기록돼 있었음). refresh가 성공한 뒤 재시도한 요청이 다시 TOKEN_EXPIRED를 받으면(서버 시계 오차 등 회복 불가능한 상황) 상한 없이 재귀 호출이 반복될 수 있었다. `retryCount > 0`이면(이미 한 번 재시도한 요청이 또 만료됐다면) refresh를 다시 호출하지 않고 기존 refresh-실패 경로와 동일하게 `clearAll()` + 영구 pending으로 합류하도록 가드를 추가했다. 같은 세션에서 BE 소스를 확인해 `docs/AUTH.md` §11의 다른 항목(만료된 Authorization 헤더로 `/auth/refresh`를 호출하는 것)도 무해함이 확정돼 함께 갱신했다.
  (`src/shared/api/client.ts`, `src/shared/api/client.test.ts`, `docs/AUTH.md`, [PR #143](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/143))

  </details>

- `post` 카드 제목이 소유자 액션 아이콘에 가려 일찍 줄바꿈되던 문제 수정
  <details><summary>배경·구현</summary>

  내 비공개 글 카드에서 제목이 오른쪽 자물쇠·케밥 아이콘 그룹과 별도 컬럼으로 상단 고정돼 있어, 아이콘 아래 66~76px가 빈 채로 남고 제목만 그만큼 좁아진 폭으로 일찍 줄바꿈됐다. 헤더를 2열 그리드(`grid-cols-[1fr_auto]`)로 바꿔 제목에 `col-span-2`를 줘 카드 가로폭을 온전히 쓰게 하고, 자물쇠·케밥은 작성자 메타 행과 같은 첫 행 우측 칸으로 옮겼다 — 아이콘은 음수 마진으로 헤더 높이 기여분을 상쇄해 카드 높이 증가를 막았다. 자물쇠를 아이콘 버튼 그대로 위치만 옮기는 안과 "나만 보기" 텍스트 배지로 바꾸는 안을 실제 Tailwind 클래스로 나란히 비교해 전자를 채택했다 — 원클릭 토글과 `title`/`aria-label`/`h3` 등 기존 e2e 계약을 하나도 건드리지 않기 때문이다. 소유자가 아닌 카드는 아이콘 컬럼 자체가 렌더되지 않아 기존에 낭비되던 8px 여백도 함께 없어졌다.
  (`src/widgets/post/post-card/ui/PostCard.tsx`, `src/widgets/post/post-list/ui/PostCardSkeleton.tsx`, `docs/plans/2026-09-21-postcard-header-title-width.md`(신규), [PR #150](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/150))

  </details>

- `bookmark` 사이드바·모바일 그리드의 최근 저장한 폴더가 저장 후 새로고침 전까지 갱신 안 되던 문제 수정
  <details><summary>배경·구현</summary>

  폴더를 새로 만들고 미분류 글을 그 폴더로 옮겨도, 데스크톱 사이드바(`FolderTree`)와 모바일 폴더 그리드(`MobileFolderList`)의 "최근 저장한 폴더" 구획이 새로고침 전까지 옛 순서 그대로였다. React Query 무효화는 정상이었고, 원인은 `useRecentBookmarkFolders`의 세션 스냅샷 — 두 화면이 스냅샷을 다시 찍을 `sessionKey`를 넘기지 않아 세션 경계 자체가 생기지 않았던 것이었다. 모달(`BookmarkFolderSelectModal`)은 열림 상태를 `sessionKey`로 넘겨 원래부터 정상이었다. 두 화면만 스냅샷 없이 `pickRecentFolders`를 매 렌더 직접 호출하도록 바꿨다 — 모달은 순서 고정(split menu 공간기억)을 그대로 유지한다. 세 화면 전부 해제하거나 mutation cache 기반으로 "저장 직후에만" 재배열하는 대안도 검토했으나 각각 등록 폼 모달의 오탭 위험, mutation cache GC로 인한 재발 위험이 있어 채택하지 않았다.
  (`src/widgets/bookmark/folder-tree/hooks/useFolderSections.ts`, `src/entities/bookmark/folder/hooks/useRecentBookmarkFolders.ts`, `src/widgets/bookmark/folder-tree/hooks/useFolderSections.test.ts`(신규), `docs/BOOKMARK.md`, `docs/DECISIONS.md`, `docs/plans/2026-09-21-bookmark-folder-sidebar-fixes.md`(신규))

  </details>

- `bookmark` 사이드바에서 폴더가 많으면 아랫부분에 스크롤로 도달할 수 없던 문제 수정
  <details><summary>배경·구현</summary>

  데스크톱 사이드바에서 폴더가 많으면 "내 폴더" 아랫부분을 보려면 페이지 전체 스크롤을 끝까지 내려야 했다 — `sticky` 포지셔닝만 있고 자체 스크롤이 없었기 때문이다. `BookmarkFolderSelectModal`이 2026-09-11에 같은 문제를 겪고 정한 선례(목록만 스크롤, 상시 노출돼야 할 행은 고정)를 그대로 재사용했다: 전체·미분류·최근 저장한 폴더는 상단 고정, "내 폴더" 목록만 자체 스크롤, "새 폴더 만들기"는 하단 고정. 실제 Tailwind 클래스를 그대로 쓴 정적 목업으로 "패널 전체 스크롤" 안과 나란히 비교한 뒤 이 구조로 확정했다. 구현 중 사이드바의 `sticky top-4`가 상단 내비게이션 바와 44px 겹치는 기존 버그(이번 변경으로 만든 게 아님)를 Playwright 실측으로 발견해 `top` 오프셋도 함께 조정했다.
  (`src/widgets/bookmark/folder-tree/ui/FolderTree.tsx`, `src/pages/bookmark/BookmarkPage.tsx`, `.claude/skills/responsive-ux/SKILL.md`, `docs/BOOKMARK.md`, `docs/DECISIONS.md`, `docs/plans/2026-09-21-bookmark-folder-sidebar-fixes.md`(신규))

  </details>

- `bookmark` 폴더 선택 모달에서 선택된 행만 개수 숫자가 밀리던 문제 수정
  <details><summary>배경·구현</summary>

  `FolderRow`가 체크 아이콘을 선택된 행에만 렌더해, `gap-3`(12px) + 아이콘(16px)만큼 그 행의 개수 숫자만 왼쪽으로 밀려 다른 행과 어긋나 보였다. 모든 행에 체크 자리(`h-4 w-4`)를 항상 렌더하고 내용만 조건부로 바꾸는 방식으로 고쳤다 — 이 레포의 기존 선례인 `shared/ui/atoms/select.tsx`의 `SelectItem`(`pr-8` + `absolute right-2`)과 같은 "자리 미리 확보" 접근이다.
  (`src/features/bookmark/select/ui/BookmarkFolderSelectModal.tsx`, [PR #148](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/148))

  </details>

### Changed

- `bookmark` 최근 저장한 폴더 노출 조건을 "폴더 6개 이상"에서 "본 목록과 완전 일치하지 않을 때"로 변경
  <details><summary>배경·구현</summary>

  기존 노출 조건 중 하나였던 "전체 폴더 6개 이상"의 근거를 다시 확인한 결과, 코드 주석 한 줄이 유일한 설명이고 비교·확정한 문서가 없어 출처 미상이었다. 최근 구획은 최대 3개까지만 보여주므로 "최근 구획 = 본 목록"이 되는 지점은 전체 폴더가 정확히 3개일 때뿐이라는 점을 확인하고, 그 완전 일치 케이스만 예외로 숨기도록 바꿨다 — 같은 항목이 정렬 순서만 다르게 두 번 노출되면 사용자가 중복임을 알아차리지 못해 두 목록을 모두 훑게 된다는 NN/g 연구를 근거로 삼았다. 결과적으로 폴더 3개 이하는 안 뜨고 4개부터(그중 3개 이상 저장 이력이 있으면) 뜬다 — 이전(6개부터)보다 이른 시점부터 노출되는 부수 효과가 있다.
  (`src/entities/bookmark/folder/config/bookmark-folder.const.ts`, `src/entities/bookmark/folder/utils/bookmark-folder.util.ts`, `src/entities/bookmark/folder/utils/bookmark-folder.util.test.ts`(신규), `src/entities/bookmark/folder/hooks/useRecentBookmarkFolders.test.ts`, `docs/BOOKMARK.md`, `docs/DECISIONS.md`)

  </details>

- `bookmark` 사이드바 "내 폴더" 라벨을 상단 고정, "새 폴더 만들기"를 하단에서 상단으로 이동
  <details><summary>배경·구현</summary>

  "내 폴더" 라벨이 스크롤 영역 안에 있어 스크롤하면 폴더 행과 함께 밀려 올라갔고, "새 폴더 만들기"는 하단에 있어 폴더가 많으면 끝까지 스크롤해야 눌렀다. 폴더 선택 모달(`BookmarkFolderSelectModal.tsx`)이 2026-09-11에 이미 같은 고민을 하고 "새 폴더 만들기"를 헤더 바로 아래(상단)에 두기로 결정했는데("생성 발견성 최상" 근거, 하단 안은 모바일 파괴 액션 엄지 노출 때문에 기각), 사이드바 스크롤을 만들 때는 이 구조만 가져오고 정확한 위치는 따로 비교하지 않은 채 하단으로 뒀었다. Shopify Polaris 디자인 시스템도 스크롤되는 긴 목록에서는 add 액션을 헤더에 두라고 권고해([근거](https://github.com/Shopify/polaris-react/pull/11796/files)) 상단으로 재배치했다. "내 폴더" 라벨도 상단 고정 블록으로 옮기고 스크롤 영역엔 폴더 행만 남겼다.
  (`src/widgets/bookmark/folder-tree/ui/FolderTree.tsx`, `docs/BOOKMARK.md`, `docs/DECISIONS.md`)

  </details>

- `infra` doc-drift 트래킹 이슈 하트비트 댓글 제거, 본문을 상태 대시보드로 재구성
  <details><summary>배경·구현</summary>

  `doc-drift-check.yml` 트래킹 이슈([#99](https://github.com/BAECHAN/link-sphere_FE_NEW/issues/99))에서 push마다 달리던 "확인함 — 누적 N/5" 하트비트 댓글이 댓글 44개 중 37개(84%)를 차지해 최신 감사 결과를 보려면 매번 끝까지 스크롤해야 했다. 임계값 미달 구간에서는 댓글을 달지 않고 이슈 본문만 갱신하도록 바꾸고, 매 실행 덮어쓰면서도 마커 2줄뿐이던 본문을 "현재 상태"(다음 감사까지 진행도·마지막 확인 커밋·갱신 시각)와 "마지막 경량 감사"(확인 범위·`pnpm check:docs` 결과·dangling 건수·리포트 댓글 링크) 두 표로 구성된 대시보드로 재구성했다. 경량 감사가 실제로 도는 임계값(5회) 도달 시점의 리포트 댓글은 처음엔 통과해도 항상 남기도록 정리했으나, 이 레포 평균 병합 속도(최근 17일 하루 ~6.3개)로는 그 방식도 3년 뒤 약 1,380개 댓글로 같은 스크롤 문제를 재발시킨다는 걸 확인해, `openapi-drift-check.yml`과 같은 "check:docs 실패 또는 dangling 발견 시에만 댓글" 패턴으로 다시 정리했다(minimize한 댓글도 GitHub에서 줄 하나를 그대로 차지해 스크롤을 줄이지 못한다는 점도 이 과정에서 확인했다). grep 기반 감사 로직·워크플로 트리거(`doc-drift-check.yml`)는 그대로 둔다.
  (`scripts/check-doc-drift.js`)

  </details>

### Removed

- `bookmark` 사용되지 않는 폴더 순서 재정렬(reorder) API 제거
  <details><summary>배경·구현</summary>

  `bookmarkFolderApi.reorderBookmarkFolders`와 `ReorderBookmarkFoldersRequest` 타입이 `PATCH /bookmark/folders/reorder` BE 엔드포인트에 대응해 존재했지만, 이걸 호출하는 mutation 훅이나 드래그 정렬 같은 UI가 이 레포 어디에도 없었다(이전에 죽은 export였던 `useReorderBookmarkFoldersMutation`을 별도로 제거했을 때도 이 API 함수 자체는 실제 BE 엔드포인트와 대응돼 남겨뒀던 것). 앞으로도 이 기능을 쓸 계획이 없어 FE의 `api.ts`/`schema.ts`/`API_ENDPOINTS.bookmark.reorder`와 대응하는 BE 엔드포인트(`BookmarkFolderController.reorderFolders`, `BookmarkFolderService.reorderFolders`)까지 함께 제거했다.
  (`src/entities/bookmark/folder/api/bookmark-folder.api.ts`, `src/entities/bookmark/folder/model/bookmark-folder.schema.ts`, `src/entities/bookmark/folder/model/bookmark-folder.schema.test.ts`, `src/shared/config/api.ts`, `docs/BOOKMARK.md`, `docs/FE-ARCHITECTURE.md`)

  </details>

### Fixed

- `bookmark` 북마크 폴더 선택 모달을 더블클릭/더블탭하면 두 번째 클릭이 방금 뜬 행에 떨어지던 문제 수정
  <details><summary>배경·구현</summary>

  등록 폼(`PostCreateBookmarkFolderField`)·게시글 카드(`BookmarkPostButton`)의 북마크 트리거를 더블클릭/더블탭하면 두 번째 클릭이 방금 뜬 `BookmarkFolderSelectModal`의 폴더 행 위에 떨어져 의도치 않게 저장/삭제되는 오탭이 있었다. 모바일 바텀시트는 화면 하단 70vh를 덮고, 데스크톱 중앙 모달도 폼 가운데의 트리거와 겹쳐서 생기는 문제다. `useOpenClickGuard`(신규) 훅이 모달이 열린 뒤 `DOUBLE_CLICK_GUARD_MS`(400ms, 기존 `useClickGuard`의 임계값과 같은 상수로 통합) 동안의 클릭을 무시한다 — `useClickGuard`(같은 핸들러의 재호출 기준)와 달리 `open` prop의 전이 시점을 기준으로 삼아, 행·새 폴더 만들기·확인·destructive 버튼처럼 서로 다른 여러 요소를 한 번에 가드한다. 모달 바깥(오버레이)에 두 번째 클릭이 떨어져 열리자마자 닫히는 변형 증상도 같은 가드로 함께 막는다.
  (`src/shared/hooks/useOpenClickGuard.ts`(신규), `src/shared/hooks/useOpenClickGuard.test.ts`(신규), `src/shared/config/const.ts`, `src/shared/hooks/useClickGuard.ts`, `src/features/bookmark/select/ui/BookmarkFolderSelectModal.tsx`, `e2e/bookmark.spec.ts`, `docs/BOOKMARK.md`, `docs/plans/2026-09-24-bookmark-modal-and-dropdown-trigger-click-fixes.md`(신규))

  </details>

## [0.15.0] - 2026-09-21

### Added

- `infra` 배포 반영 확인 `/version` 화면과 배포 파이프라인 자동 검증 신설
  <details><summary>배경·구현</summary>

  배포 워크플로우가 success로 끝난 것과 실제로 사용자 화면에 반영된 것은 다른 사건인데, 그 둘을 구분할 수단이 앱에도 CI에도 없었다. `vite.config.ts`의 `define`으로 커밋 sha를 번들 상수(`__BUILD_INFO__`)에 심고, 별도 플러그인으로 배포 시각·workflow run 번호까지 담은 `dist/version.json`을 함께 만든다 — 두 값을 분리한 이유는 번들 상수는 "지금 이 탭이 실행 중인 코드"를, `version.json`은 "지금 서버에 올라간 코드"를 답해야 서로 다른 두 원인("배포 자체가 안 됨" vs "탭이 캐시를 잡음")을 구분할 수 있기 때문이다. `builtAt`·`runNumber`처럼 빌드마다 달라지는 값은 번들 상수에 넣지 않았다 — 넣으면 무변경 재배포에도 entry 청크 해시가 바뀌어 기존 `useAppVersionCheck`가 열려 있는 모든 탭을 강제 리로드시킨다(두 번 연속 빌드해 entry 해시가 동일함을 직접 확인). `/version` 페이지는 이 둘을 대조해 배너로 보여준다 — 최초에는 Vercel 대시보드의 점+라벨 패턴(제목 옆 작은 배지)으로 만들었으나 "이 페이지의 주 컨텐츠가 동기화 확인 자체"라는 피드백을 받아 카드보다 먼저, 페이지 최상단의 큰 배너로 재구성했다(두 안 모두 Artifact로 나란히 미리보기해 비교). 일치(초록)·불일치(주황, compare 링크+새로고침 버튼)·서버 조회 실패(회색, 배포 실패와 구분)의 세 상태를 색으로 구분한다. `/version`은 403/404/500과 같은 성격의 공개+비연결 라우트다 — 이 레포가 이미 Public이라 노출 정보가 새로 늘지 않고, 로그인에 묶으면 정작 인증이 깨진 순간 진단이 안 되기 때문이다. 배포 파이프라인에는 invalidation 직후 실제 CloudFront를 curl로 때려 ①`version.json`의 sha 일치 ②`index.html`의 `no-store` 캐시 헤더 회귀 ③entry 청크 해시 일치를 확인하는 검증 스텝과, 실패 시 GitHub 이슈를 자동 생성하는 `notify-failure` job을 추가했다. 운영 CloudFront를 직접 curl로 실측한 결과 `x-cache: RefreshHit`(매 요청 오리진 재검증)로 동작 중임을 확인해, 평범한 새로고침이 강력 새로고침과 실질적으로 동일하게 동작함도 함께 검증했다.
  (`vite.config.ts`, `src/vite-env.d.ts`, `src/shared/config/build-info.ts`(신규), `src/shared/utils/build-info.util.ts`(신규), `src/shared/hooks/useDeployedBuildInfo.ts`(신규), `src/pages/version/VersionPage.tsx`(신규), `src/app/routes/index.tsx`, `src/shared/config/route-paths.ts`, `src/shared/config/texts.ts`, `src/main.tsx`, `.github/workflows/deploy.yml`, `docs/BUILD-VERSION.md`(신규), `docs/DEPLOY.md`, `docs/CI-CHECK-GATE.md`, `docs/SYSTEM-ARCHITECTURE.md`, `docs/NEW-VERSION-RELOAD.md`, `docs/plans/2026-09-20-build-version.md`(신규), [PR #134](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/134))

  </details>

- `infra` Storybook을 기존 S3+CloudFront 배포로 공개 호스팅
  <details><summary>배경·구현</summary>

  `shared/ui` 43개 컴포넌트가 이미 Storybook 스토리 100%(153개 케이스)를 갖추고 CI에서 axe a11y 게이트까지 통과하고 있었지만, 이를 배포하는 워크플로가 없어 로컬 `pnpm storybook`으로만 볼 수 있었다. 기존 S3 버킷의 `storybook/` 접두사 + 같은 CloudFront 배포를 재사용해 `/storybook/` 경로에 공개했다. `deploy.yml`에 job을 얹지 않고 별도 워크플로(`deploy-storybook.yml`)로 분리했다 — `paths` 필터가 워크플로 단위라, 합치면 `.storybook/**` 변경만으로도 앱 프로덕션 배포와 전역(`/*`) 캐시 무효화가 함께 돌기 때문이다. 기존 `deploy.yml`의 `--delete` sync가 이 접두사를 지우지 않도록 `--exclude`를 추가했고(가드 없이 두면 다음 FE 배포 때 방금 올린 Storybook이 통째로 삭제된다), `infra/cloudfront-functions/spa-fallback.js`(SPA 라우팅 폴백)에 `/storybook` 분기를 추가했다 — 이 함수는 확장자 없는 모든 요청을 `/index.html`로 리라이트해서, 분기가 없으면 공개 URL 전체가 앱 화면으로 리다이렉트된다. 계획 단계에서는 `vite.config.ts`의 `base: '/'`가 Storybook 빌드에 상속돼 `/storybook/` 하위에서 자산 경로가 깨질 것으로 가정했으나, 실제로 `.storybook/main.ts`가 그 설정 파일을 import하지 않아 상속되지 않고 Storybook 10.1의 정적 빌드가 기본적으로 상대경로(`./assets/...`)를 생성한다는 걸 로컬 정적 서버로 `/storybook/` 서빙을 재현해 확인해, 계획에 있던 `base` 오버라이드 코드는 추가하지 않았다. Figma 토큰 이식은 이번 범위에서 제외했다 — 무료 Starter 플랜이 변수 모드(variable modes)를 지원하지 않아 이 레포의 라이트/다크 2모드 토큰을 무료로 이식할 수 없기 때문이다. Chromatic·GitHub Pages도 검토했으나 각각 "화면 먼저, 그다음 반영"(사후 시각 회귀 미채택) 결정과의 충돌, 배포 경로 이원화를 이유로 기각했다(`docs/DECISIONS.md` 2026-09-20 항목).
  (`.github/workflows/deploy-storybook.yml`(신규), `.github/workflows/deploy.yml`, `.github/workflows/ci.yml`, `infra/cloudfront-functions/spa-fallback.js`, `package.json`, `docs/DEPLOY.md`, `docs/CI-CHECK-GATE.md`, `docs/DECISIONS.md`, `docs/plans/2026-09-20-storybook-public-deploy.md`(신규), `README.md`, [PR #131](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/131))

  </details>

- `shared` 빈 상태 문구를 위한 `EmptyState` 컴포넌트 신설
  <details><summary>배경·구현</summary>

  목록/검색 결과가 비어있을 때 보여주는 안내 문구(`text-center py-* text-muted-foreground`)를 5곳(`PostList.tsx`, `BookmarkPostList.tsx`, `MyCommentList.tsx`, `CommentList.tsx`, `RecentSearchPanel.tsx`)이 각자 중복 구현하면서 세로 여백이 `py-8`/`py-12`로 갈려 있었다. `ErrorState.tsx`(`AsyncBoundary`의 `errorFallback` 기본형)와 대칭 구조로 `EmptyState`를 신설해 5곳 전부를 이 컴포넌트로 옮겼다. Tailwind v4의 `--spacing`은 단일 배수 변수라 색상/z-index처럼 CSS 토큰 + `no-raw-*` 룰로 강제할 수 없다(`--spacing: initial`로 잠그면 591개 className이 무너진다) — 대신 반복되는 패턴을 컴포넌트 하나로 통합하는 쪽으로 풀었다. 스크린샷 전/후 비교를 사용자에게 보여준 뒤 "다수(4곳)의 `py-12`가 아니라 소수(1곳)의 `py-8`이 더 낫다"는 피드백을 받아 그 값으로 통일했다 — 4곳은 48px→32px로 줄어들고, `RecentSearchPanel.tsx`는 원래 값(32px) 그대로 유지된다.
  (`src/shared/ui/elements/EmptyState.tsx`(신규), `src/shared/ui/elements/EmptyState.stories.tsx`(신규), `src/widgets/post/post-list/ui/PostList.tsx`, `src/widgets/bookmark/bookmark-post-list/ui/BookmarkPostList.tsx`, `src/widgets/comment/my-comment-list/ui/MyCommentList.tsx`, `src/widgets/comment/comment-list/ui/CommentList.tsx`, `src/widgets/layout/navbar/ui/RecentSearchPanel.tsx`)

  </details>

- `shared` 텍스트 크기+굵기 조합을 잡는 ESLint 룰 도입, 역할 토큰 2종 추가
  <details><summary>배경·구현</summary>

  `text-{크기} font-{semibold|bold}` 조합(사실상 제목·라벨)이 22곳(2026-09-16 `git grep`으로 `origin/main` 기준 실측 — 당초 계획의 "26곳"은 이미 정리된 12곳을 포함한 이전 실측치였다) lint를 통과한 채 남아있었다. `custom-tailwind/no-raw-title` ESLint 룰을 추가해 앞으로 이런 조합이 생기면 역할 토큰을 쓰거나 이유를 남긴 예외 주석을 달도록 강제한다. 실측 22곳을 분류해 시각 변경이 있는 4개 그룹만 [Artifact 미리보기](https://claude.ai/artifact/HFhnbYBfxXTYL2HmbQQY12)로 사용자 승인을 받아 처리했다: Dialog 제목(`dialog.tsx`, 모든 Dialog에 영향 — `leading-none` 18px/18px → 기존 `text-section-title` 18px/24px), 포스트 카드 제목(`PostCard.tsx`, 새 토큰 `text-card-title` 14px/19px/bold + 반응형은 선례대로 `md:text-t6` 조합), 폴더 그룹 라벨 4곳(`FolderTree.tsx`·`BookmarkFolderSelectModal.tsx`, 새 토큰 `text-group-label` 12px/16px — Tailwind 기본 `text-xs`와 계산값이 같아 화면 변화 없음), 최근 검색 라벨(`RecentSearchPanel.tsx`, 같은 토큰으로 통일하며 14px→12px로 줄어듦). 나머지 15곳(브랜드 워드마크·배지·마크다운 렌더링 헤딩·외부 링크 메타데이터·Storybook)은 제목이 아니라는 이유를 남긴 `eslint-disable-next-line` 예외로 처리했다. 룰 도입 직후 `ErrorLayout.tsx`의 60px 에러 페이지 타이틀이 추가로 걸렸는데, 기존 역할 토큰 어느 것과도 안 맞고 이번 Artifact 승인 범위 밖이라 예외 주석만 달고 별도 라운드로 미뤘다(`docs/DESIGN-SYSTEM.md` §11 참고).
  (`eslint.config.js`, `src/app/globals.css`, `src/shared/ui/atoms/dialog.tsx`, `src/widgets/post/post-card/ui/PostCard.tsx`, `src/widgets/bookmark/folder-tree/ui/FolderTree.tsx`, `src/features/bookmark/select/ui/BookmarkFolderSelectModal.tsx`, `src/widgets/layout/navbar/ui/RecentSearchPanel.tsx`, `src/features/auth/signup/ui/SignUpForm.tsx`, `src/pages/auth/LoginPage.tsx`, `src/widgets/layout/navbar/ui/Navbar.tsx`, `src/widgets/layout/sidebar/ui/Sidebar.tsx`, `src/features/comment/update/ui/CommentEditForm.tsx`, `src/widgets/comment/comment-list/ui/CommentItem.tsx`, `src/shared/ui/elements/FilterChip.tsx`, `src/shared/ui/elements/MarkdownContent.tsx`, `src/shared/ui/layouts/ErrorLayout.tsx`, `src/shared/ui/tokens/DesignTokens.stories.tsx`, `.claude/skills/design-tokens/SKILL.md`, [PR #116](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/116))

  </details>

- `shared` Storybook a11y 검사를 CI 게이트로 배선
  <details><summary>배경·구현</summary>

  `@storybook/addon-a11y`·`@storybook/addon-vitest`가 설치·등록만 되고 CI에서 전혀 돌지 않고 있었다(`.storybook/vitest.setup.ts` 없음, `vitest.config.ts`가 스토리 파일을 아예 제외, CI 워크플로 0건). `.storybook/vitest.setup.ts`를 신설해 a11y addon annotations를 등록하고, `vitest.config.ts`를 `unit`/`storybook` 2개 프로젝트로 분리했다(`pnpm test`는 기존과 동일하게 unit만 빠르게 돌고, `pnpm test:storybook`이 새 storybook 프로젝트를 담당). `.storybook/preview.tsx`에 `parameters.a11y.test: 'error'`를 전역으로 켜자 스토리 파일 43개·151개 story export 중 14개가 실패했다(계획이 추정했던 "42개 스토리"는 실측 결과 파일 수 기준 오집계였다 — 실제 판정 단위인 export 개수는 그 3.5배). 1건(아이콘 버튼 `aria-label` 누락)을 고치고, 나머지 12건은 앱 전역에 쓰이는 색상 토큰(`--muted-foreground`/`--info`/`--category`/`--success`)의 대비 부족이거나 Radix Select 트리거의 접근 가능한 이름 부재(원인 미상)라 `parameters.a11y.test: 'todo'` + 사유 주석으로 낮추고 `docs/DESIGN-SYSTEM.md` §11에 잔여 목록을 남겼다. 색상 토큰 대비를 WCAG AA까지 올리는 건 앱 전역 시각 변경이라 별도 승인이 필요하다. 이 과정에서 `DesignTokens.stories.tsx`의 `ColorSwatch`가 2026-09-13부터 갖고 있던 실제 버그(`--color-<name>` 간접 변수가 대부분 존재하지 않아 모든 `-foreground` 스와치 글자색이 조용히 `--foreground`로 폴백되던 것)도 발견해 원본 변수명을 직접 읽도록 고쳤다. `GlobalImageViewer`가 마운트 즉시 `useNavigate`를 호출해 Router 컨텍스트 없이 크래시하는 것도 addon-vitest가 실제로 렌더링을 실행하면서 처음 드러나 `ImageViewer.stories.tsx`에 `MemoryRouter` 데코레이터를 추가했다. `composite` 모드인 `tsconfig.app.json`이 `.storybook/**/*.ts`만 포함해 신설 `vitest.setup.ts`가 import하는 `preview.tsx`(`.tsx`)가 프로젝트 파일 목록 밖이라는 타입체크 에러가 나서 패턴을 `.storybook/**/*.{ts,tsx}`로 넓혔다. `ci.yml`의 `e2e` job에는 `pnpm test:storybook` 스텝을 추가했다(기존 Playwright 브라우저 설치 재사용).
  (`.storybook/vitest.setup.ts`, `.storybook/preview.tsx`, `vitest.config.ts`, `package.json`, `tsconfig.app.json`, `.github/workflows/ci.yml`, `src/shared/ui/tokens/DesignTokens.stories.tsx`, `src/shared/ui/atoms/button.stories.tsx`, `src/shared/ui/atoms/kbd.stories.tsx`, `src/shared/ui/atoms/select.stories.tsx`, `src/shared/ui/elements/AsyncBoundary.stories.tsx`, `src/shared/ui/elements/FilterChip.stories.tsx`, `src/shared/ui/elements/MarkdownContent.stories.tsx`, `src/shared/ui/elements/ScrollToTop.stories.tsx`, `src/shared/ui/elements/form/_base/FormField.stories.tsx`, `src/shared/ui/elements/modal/image-viewer/ImageViewer.stories.tsx`)

  </details>

- `shared` Storybook 디자인 토큰 카탈로그에 타이포그래피 역할 토큰 추가
  <details><summary>배경·구현</summary>

  타이포그래피 역할 토큰(`--text-screen-title` 등, PR #110)이 실제 화면 12곳에 적용됐지만 Storybook 카탈로그(`Colors`/`Radius`/`ZIndex`/`Typography`)엔 없어, 색상·radius·z-index·스케일은 한눈에 보이는데 정작 이번 작업의 핵심 결과물은 실제 앱 페이지를 열어야만 확인할 수 있었다(2026-09-16 감사). 기존 `TypographyCatalog`/`ZIndexCatalog`와 같은 패턴(CSS 변수를 `var()`로 인라인 style에서 직접 읽기)으로 `RoleTokens` 스토리를 추가했다. 같은 감사에서 `design-tokens` skill의 `description`/`when_to_use`가 색상·커서·다크모드만 언급하고 타이포그래피를 빠뜨린 것과, `ci.yml`의 `pull_request` 트리거가 base 브랜치를 `main`으로 제한해 스택 PR(다른 PR 브랜치를 base로 하는 PR)에서 CI가 자동으로 안 도는 것, `pnpm build`가 CI에 없어 디자인 토큰의 CSS 생성 실패를 머지 전에 못 잡는 것도 함께 발견해 고쳤다.
  (`src/shared/ui/tokens/DesignTokens.stories.tsx`, `.claude/skills/design-tokens/SKILL.md`, `.github/workflows/ci.yml`)

  </details>

- `shared` 타이포그래피 스케일 토큰(`--text-t1`~`--text-t14`) 신설
  <details><summary>배경·구현</summary>

  당근마켓 SEED 디자인 시스템 기준으로 디자인 시스템 현황을 실측 비교한 결과, 색상·radius·z-index 토큰(`docs/DESIGN-SYSTEM.md`, 2026-09-13)은 이미 있지만 타이포그래피 축만 토큰이 0개였다. `text-sm`·`text-xs` 두 클래스가 전체 텍스트 크기 사용의 81%(134회 중 108회)를 차지하면서도 페이지 제목(h1)이 `text-xl font-semibold`/`text-xl md:text-2xl font-bold` 두 가지로 갈리는 등 불일치가 실측됐다. [SEED Typography](https://seed-design.io/foundations/typography)의 `$font-size.t1`~`t14`/`$line-height.t1`~`t14` 값을 [Tailwind v4 `--text-*--line-height` 문법](https://tailwindcss.com/docs/font-size)으로 그대로 옮겨 스케일 층만 추가했다 — 이번 PR은 화면에 아무 영향이 없다(어떤 컴포넌트도 아직 `t1`~`t14`를 참조하지 않음). 역할 토큰(`--text-screen-title` 등)과 실제 화면 치환은 미리보기 승인 후 별도 PR로 진행한다.
  (`src/app/globals.css`, `src/shared/ui/tokens/DesignTokens.stories.tsx`, `docs/plans/2026-09-16-typography-tokens-a11y-gate.md`, [PR #108](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/108))
  (`src/app/globals.css`, `src/shared/ui/tokens/DesignTokens.stories.tsx`, `docs/plans/2026-09-16-typography-tokens-a11y-gate.md`)

  </details>

### Changed

- `shared` 피드·북마크 목록에 가상 스크롤 도입, 렌더링 최적화
  <details><summary>배경·구현</summary>

  게시글이 하루 평균 3.7개씩 늘고 있어(2026-09-18 실측 195개, `createdAt` 최근 100건 집계) 몇 달 안에 DOM이 수만 노드까지 불어날 것으로 보여, `PostList`·`BookmarkPostList`에 `@tanstack/react-virtual` 기반 가상 스크롤을 선제 도입했다(195개 로드 시 DOM 14,330노드 → Lighthouse "오류" 기준 1,400개의 10배, 강제 레이아웃 재계산 30.2ms 실측). 게시글을 열 수만큼 행으로 묶어 행 단위로 가상화하고(라이브러리의 `lanes` 옵션은 쓰지 않았다 - 공식 문서 확인 결과 카드 높이가 제각각인 메이슨리 배치로 바뀌어 지금 화면과 달라지기 때문), 각 행 안쪽은 기존과 동일한 CSS Grid(`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`)를 그대로 써서 화면은 픽셀 단위로 동일하게 유지된다. 가상화하면 문서 높이가 추정치가 되어 `<ScrollRestoration/>`이 상세→뒤로가기 시 정확한 위치로 스크롤하지 못하는 문제가 생기는데, TanStack Virtual이 공식 제공하는 `takeSnapshot()`/`initialMeasurementsCache`/`initialOffset`(공식 문서가 스크롤 복원 용도로 명시)을 `location.key` 단위 sessionStorage 스냅샷으로 감싸 해결했다 - `useGoBack`과 `<ScrollRestoration/>` 자체는 손대지 않았다. IntersectionObserver 센티넬은 가상화기의 마지막 렌더 행 인덱스 기반 트리거로 대체했다. 같은 작업에서 발견한 부수 문제도 함께 정리했다: `LinkThumbnail`에 `loading="lazy" decoding="async"` 추가, `PostCard`에 `memo` 적용(좋아요·북마크 낙관적 업데이트가 변경 안 된 글의 객체 아이덴티티를 보존하므로 효과가 있다), `usePostList`의 이중 flatMap 제거(오프셋 페이지네이션 중 새 글이 끼어들면 같은 글이 두 번 렌더되던 버그이기도 했다), `useIntersectionObserver`의 observer 매 렌더 재생성·`disconnect()` 누락 수정(이 훅은 가상화하지 않는 `MyCommentList`가 계속 쓴다). `MyCommentCard`는 노드 수가 적어(~10개, 이미지 없음) 가상화 대상에서 제외했다. 배포 당시엔 로컬에 BE가 없어 실제 데이터로 브라우저 상호작용 검증(스크롤 복원 등)은 못 했고, 유닛 테스트(65개 파일 403개)·e2e(Playwright, 45개 전부 통과)·정적 검증(`type-check`/`lint`/`format`)으로만 확인했다. 이후 [PR #128](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/128)로 가상화 실동작을 결정적으로 증명하는 e2e 4개(목 데이터 최대 200개, `overscan`/스냅샷 복원을 임시로 꺼서 정확히 실패하는 것까지 확인)를 추가했고, 배포된 프로덕션(게시글 195개)에서 직접 재확인(2026-09-20, Playwright로 직접 측정)한 결과 끝까지 스크롤해 195개를 전부 로드해도 DOM 노드 수가 827→960개로 유지됐다(가상화 전 실측 14,330개 대비 약 93% 감소), 스크롤 위치 복원은 화면 좌표·`scrollY` 둘 다 오차 0px로 정확했다.
  (`src/shared/ui/atoms/link-thumbnail.tsx`, `src/widgets/post/post-list/hooks/usePostList.ts`, `src/widgets/post/post-card/ui/PostCard.tsx`, `src/shared/hooks/useIntersectionObserver.ts`, `src/shared/hooks/useWindowGridVirtualizer.ts`(신규), `src/shared/lib/virtual/virtual-snapshot.ts`(신규), `src/shared/config/storage-keys.ts`, `src/widgets/post/post-list/config/post-grid.const.ts`(신규), `src/widgets/bookmark/bookmark-post-list/config/bookmark-grid.const.ts`(신규), `src/widgets/post/post-list/ui/PostList.tsx`, `src/widgets/bookmark/bookmark-post-list/hooks/useBookmarkPostList.ts`, `src/widgets/bookmark/bookmark-post-list/ui/BookmarkPostList.tsx`, `docs/plans/2026-09-19-virtualize-post-list.md`(신규), `docs/plans/2026-09-19-virtualize-post-list-e2e-verification.md`(신규), [PR #127](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/127), [PR #128](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/128))

  </details>

- `shared` 색상 토큰 4종의 라이트 모드 대비를 WCAG AA로 개선
  <details><summary>배경·구현</summary>

  Storybook a11y 게이트(PR #112)가 라이트 모드에서 WCAG AA(4.5:1) 미달로 잡아낸 `--muted-foreground`(4.34:1)·`--info`(4.42:1)·`--category`(4.47:1)·`--success`(3.29:1, 가장 크게 미달)를 [Artifact 미리보기](https://claude.ai/artifact/UfsZXFcvR1CXPQY5o5sjiB)로 사용자에게 보여주고 승인받아 고쳤다. OKLCH→sRGB 변환 후 WCAG 상대 휘도 공식으로 직접 계산해, 색상(H)·채도(C)는 그대로 두고 명도(L)만 낮춰 4.60:1(반올림 오차 여유 포함)을 넘기는 최소값을 찾았다. `--muted-foreground`/`--info`/`--category` 3개는 명도를 1~2%p만 낮춰 육안으로 거의 구분 안 되고(`#737373`→`#6f6f6f`, `#226eff`→`#1e6aff`, `#8d4fff`→`#8a4cff`), `--success`만 원래 대비가 가장 낮았던 만큼 눈에 띄게 진해진다(`#2ba321`→`#008900`). 다크 모드 값은 전부 7:1~9.4:1로 이미 통과라 손대지 않았다(직접 계산 확인 — a11y 게이트 자체는 라이트 모드만 검사한다). 이 4개 토큰이 원인이던 `parameters.a11y.test: 'todo'` 7건(kbd·FilterChip·MarkdownContent·FormField·DesignTokens Colors 스토리)을 제거했다 — 남은 `'todo'` 2건(`AsyncBoundary`의 `/10` 틴트 조합, `select`의 Radix 접근성 이름 이슈)은 이 토큰들과 무관해 그대로 뒀다.
  (`src/app/globals.css`, `src/shared/ui/tokens/DesignTokens.stories.tsx`, `src/shared/ui/atoms/kbd.stories.tsx`, `src/shared/ui/elements/FilterChip.stories.tsx`, `src/shared/ui/elements/ScrollToTop.stories.tsx`, `src/shared/ui/elements/MarkdownContent.stories.tsx`, `src/shared/ui/elements/form/_base/FormField.stories.tsx`)

  </details>

- `shared` 타이포그래피 역할 토큰 신설, 페이지 제목·섹션 제목·마이크로 라벨 12곳 치환
  <details><summary>배경·구현</summary>

  스케일 토큰(PR #108)을 재료로, SEED 기준 Artifact 미리보기(현재/제안 A/제안 B)를 사용자에게 나란히 보여주고 A(페이지 제목 두께를 semibold로 통일)를 승인받았다. `--text-screen-title`(t7·semibold)/`--text-section-title`(t6·semibold)/`--text-subsection-title`(t4·semibold)/`--text-micro`(t1, 두께 미지정) 4개 역할 토큰을 추가하고, 페이지 제목(h1) 5곳·섹션 제목(h2) 3곳·10px 임의값 라벨 4곳 = 12곳에 적용했다. 실제로 화면이 바뀌는 곳은 두 종류다 — (1) `pages/post/index.tsx`의 "Recent Links"가 유일하게 `font-bold`+데스크톱에서 커지는(`md:text-2xl`) 스타일이었는데, 다른 4개 페이지 제목과 같은 고정 크기·두께(semibold)로 통일됐다. (2) SEED의 line-height가 Tailwind 기본값보다 짧아 각 역할 크기의 줄 높이가 미세하게 줄었다(예: 섹션 제목 18px 텍스트가 28px→24px로 -4px, 가장 큰 차이). 마이크로 라벨은 10px→11px로 커지고 줄 높이가 처음으로 명시된다(기존엔 부모에서 상속). `no-raw-text-size` ESLint 룰을 추가해 앞으로 px 임의값 폰트 크기를 막는다 — 기존 `text-sm`/`text-xs` 다수(97곳)는 역할이 섞여 있어 이번 치환 대상에서 제외했다.
  (`src/app/globals.css`, `eslint.config.js`, `pages/mycomment/MyCommentPage.tsx`, `pages/bookmark/BookmarkPage.tsx`, `pages/post/index.tsx`, `widgets/comment/comment-list/ui/CommentList.tsx`, `widgets/bookmark/folder-tree/ui/MobileFolderList.tsx`, `widgets/layout/navbar/ui/NavbarSearch.tsx`, `widgets/comment/comment-list/ui/CommentItem.tsx`, `features/post/like/ui/LikePostButton.tsx`, `widgets/post/post-card/ui/PostCard.tsx`, `docs/plans/2026-09-16-typography-tokens-a11y-gate.md`, [PR #109](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/109))

  </details>

- `post` `/post` 목록 요소 간 세로 간격 축소
  <details><summary>배경·구현</summary>

  `/post` 목록에서 필터 카드 아래에 pull-to-refresh 인디케이터(`motion.div`, 평소 height 0)가 만드는 화면에 안 보이는 24px 마진이 `space-y-6`와 겹쳐 항상 붙어 있었다(`docs/DECISIONS.md`의 "`space-y-*` 컨테이너 안 조건부 렌더 요소" 패턴과 같은 종류) — 이 마진을 형제 요소별 개별 마진으로 옮겨 제거했다. 또한 `/post`만 레포에서 유일하게 쓰던 `space-y-8` 페이지 리듬을 다른 페이지(`/post/:id`, `/mycomment`)가 쓰는 `space-y-6` 계열(`space-y-4 md:space-y-6`)로 맞추고, 필터 카드 바깥 패딩(`p-5 md:p-6`)도 `p-4`로 줄였다. Artifact로 현재/약/중/강 4안을 나란히 보여주고 사용자가 중(B)안을 선택했다.
  (`pages/post/index.tsx`, `widgets/post/post-list/ui/PostList.tsx`, `widgets/post/post-list/ui/PostListSearch.tsx`, [PR #105](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/105))

  </details>

- `post` 상세 돌아가기 버튼과 카드 사이 간격 축소
  <details><summary>배경·구현</summary>

  데스크톱 전용 돌아가기 버튼과 그 아래 게시글 카드 사이 간격이 부모 컨테이너의 `space-y-6`(24px)에서 나와 너무 넓다는 피드백을 받았다. [PR #106](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/106)에서 버튼에 `md:-mb-3`(-12px) 음수 마진을 더해 24px→12px로 줄였다고 기록했지만, 배포 후 "너무 딱 붙었다"는 재피드백을 받아 Playwright로 실측한 결과 그 서술 자체가 틀렸다는 걸 발견했다 — 실제로는 24px→**3px**이었다. 원인은 버튼(`shadcn Button`)의 실제 `display`가 `inline-flex`라 음수 `margin-bottom`이 선언한 값대로 반영되지 않고 상쇄되는 CSS 함정이었다(Tailwind 공식 업그레이드 가이드·W3C CSS Working Group Issue #8182가 명시적으로 경고하는 상황, `docs/DECISIONS.md` 2026-09-15 참고). margin 오버라이드를 완전히 버리고, 버튼과 카드를 감싸는 중첩 `flex flex-col gap-*` 컨테이너로 바꿔 24px→16px로 재조정했다 — `gap`은 flex 아이템 단위로 적용돼 이 문제 자체가 생기지 않고, 선언값이 실제값과 정확히 일치함을 실측으로 확인했다. 카드→댓글 구간(24px)과 모바일 레이아웃은 영향 없음.
  (`pages/post/PostDetailPage.tsx`, `docs/DECISIONS.md`, [PR #106](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/106), [PR #107](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/107))

  </details>

### Fixed

- `shared` MSW 기본 핸들러(post·comment·bookmark-folder)가 `/api` 접두사 누락으로 실제 요청과 매칭되지 않던 문제 수정
  <details><summary>배경·구현</summary>

  `post.handlers.ts`·`comment.handlers.ts`·`bookmark-folder.handlers.ts`가 등록한 MSW 핸들러가 실제 요청과 한 번도 매칭되지 않고 있었다 — Vitest 하에서는 `import.meta.env.DEV`가 `true`로 평가돼 `API_BASE_URL`이 `/api`로 고정되는데(`.env.test`의 `VITE_API_BASE_URL`은 이 분기에 가려 읽히지 않는 죽은 설정이었다), 세 파일은 이 접두사 없이 경로를 등록해 정확히 `/api` 한 구간이 빠져 있었다. `auth`·`account`·`upload` 핸들러와 동일한 로컬 `url()` 헬퍼를 추가해 통일했다. 이 경로를 타는 테스트 대부분은 자체 `server.use()` 오버라이드로 우회하고 있어 영향이 없었지만, 유일하게 영향받은 `useUpdatePost.test.tsx`는 배경 재조회가 항상 실패해 시드 데이터가 그대로 유지되는 상태에 우연히 의존하고 있었다 — 핸들러를 고치자 재조회가 성공하면서 응답 객체 참조가 바뀌어 폼이 다시 초기화되는 문제가 새로 드러나, `createTestQueryClient`에 `staleTime` 오버라이드를 추가해 배경 재조회 자체를 끄는 방식으로 함께 막았다.
  (`src/mocks/handlers/post.handlers.ts`, `src/mocks/handlers/comment.handlers.ts`, `src/mocks/handlers/bookmark-folder.handlers.ts`, `src/test/utils.tsx`, `src/features/post/update/hooks/useUpdatePost.test.tsx`, `docs/TESTING.md`, `docs/plans/2026-09-21-msw-handler-prefix-fix.md`(신규))

  </details>

- `shared` 다크모드 토글이 next-themes를 우회해 새로고침하면 풀리고 토스트 테마가 어긋나던 문제 수정
  <details><summary>배경·구현</summary>

  Navbar 테마 토글 버튼이 `next-themes`의 `setTheme()` 대신 `document.documentElement.classList.toggle('dark')`로 DOM을 직접 조작하고 있었다. `next-themes` 0.4.6 번들을 직접 디코드해 확인한 결과 이 우회로 세 가지 문제가 있었다: ① `localStorage['linksphere:theme']`에 저장되지 않아 새로고침하면 시스템 기본값으로 풀림, ② `sonner.tsx`가 `useTheme()`으로 읽는 내부 상태는 여전히 `'system'`이라 sonner가 OS를 따라가 토스트만 반대 테마로 렌더됨, ③ (조사 중 추가로 발견) 내부 상태가 `'system'`으로 남아 OS 테마가 바뀌면 수동으로 켠 다크가 아무 조작 없이 풀림. `setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')`로 교체했다 — `defaultTheme="system"`이라 `theme`은 신규 사용자에게 항상 `'system'`이라서, `theme` 기준으로 판정하면 OS가 다크인 사용자의 첫 클릭이 다크→다크로 무반응처럼 보인다(두 번 눌러야 라이트로 감). 이 레포는 Vite SPA(SSR 없음)이고 아이콘 전환이 Tailwind `dark:` variant(순수 CSS)라 next-themes 공식 문서가 권장하는 `mounted` hydration 가드는 근거([next-themes README](https://github.com/pacocoursey/next-themes) — _"we cannot know the `theme` on the server"_)가 SSR 한정이라 넣지 않았다. 이 수정으로 다크 선택이 새로고침 후에도 남게 되면서 새로 드러나는 흰 화면 번쩍임(FOUC)을 막기 위해 `index.html` head에 `localStorage`를 동기적으로 읽어 `<html>`에 `.dark`를 미리 붙이는 인라인 스크립트를 추가했다 — 그 안의 스토리지 키 문자열은 `STORAGE_KEYS.THEME`과 별도로 하드코딩되므로, `storage-keys.test.ts`가 두 값의 일치를 가드한다.
  (`src/widgets/layout/navbar/ui/Navbar.tsx`, `src/widgets/layout/navbar/ui/Navbar.test.tsx`(신규), `src/shared/config/storage-keys.test.ts`(신규), `index.html`, `docs/plans/2026-09-20-navbar-theme-toggle-next-themes.md`(신규), [PR #132](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/132))

  </details>

- `shared` og:image 썸네일 로드 실패 시 재마운트마다 재요청돼 콘솔 에러 누적·외부 rate limit 소진하던 문제 수정
  <details><summary>배경·구현</summary>

  배포 사이트 콘솔에 `opengraph.githubassets.com` 429 에러가 찍혀 조사한 결과, 원인은 GitHub OG 서버의 IP당 100건 rate limit이었지만 이를 계속 소진시키는 증폭 루프가 FE에 있었다. `LinkThumbnail`의 `hasError`가 컴포넌트 로컬 `useState`라 가상 스크롤로 카드가 언마운트·재마운트될 때마다 사라졌는데, 성공 응답(`cache-control: immutable`)은 브라우저 캐시를 타 재요청이 없지만 실패 응답(429/415/404)은 캐시되지 않아 재마운트마다 실제 네트워크 요청이 나갔다 — 프로덕션에서 직접 측정한 결과 피드를 6회 왕복시키자 실패 URL 2개가 9번 재요청돼 콘솔 에러가 2→9건 누적됐다. 이번 세션에서 실패한 URL을 모듈 레벨 `Map<string, number>`(`failedImageCache.ts`)에 기록해, 2회 실패한 URL은 재마운트 시 `<img>`를 아예 만들지 않고 바로 폴백 아이콘을 보여주도록 했다 — `<img>`의 `onError`가 상태 코드를 주지 않아 일시적 실패(429)와 영구적 실패(415/404)를 구분할 수 없으므로, TTL 대신 세션 한정(새로고침 시 초기화)으로만 기억하고 회복 기회를 한 번(2회째부터 차단) 남겼다. Storybook에서 동일 스토리를 두 번 이상 재마운트해 세 번째부터 네트워크 요청 없이 폴백이 뜨는 것을 직접 확인했다.
  (`src/shared/lib/image/failedImageCache.ts`(신규), `src/shared/lib/image/failedImageCache.test.ts`(신규), `src/shared/ui/atoms/link-thumbnail.tsx`, `src/shared/ui/atoms/link-thumbnail.test.tsx`, `src/shared/ui/atoms/link-thumbnail.stories.tsx`, `src/test/setup.ts`, `docs/plans/2026-09-20-thumbnail-failure-session-cache.md`(신규))

  </details>

- `shared` 화면을 덮는 모바일 오버레이(검색 패널·사이드바 드로어) 배경 스크롤 잠금 추가
  <details><summary>배경·구현</summary>

  `RecentSearchPanel`·`Sidebar` 모바일 드로어는 `fixed`로 배경을 덮지만 `overscroll-behavior` 방지 장치가 없어, 오버레이 안 목록을 끝까지 스크롤한 뒤 계속 스와이프하면 그 아래 가려진 배경(document)으로 스크롤이 체이닝됐다 — 닫으면 게시글 목록 위치가 조용히 튀는 시나리오가 가능했다. 같은 부류인 마이페이지·이미지뷰어·로그인모달은 전부 Radix `Dialog` 기반이라 내부적으로 `react-remove-scroll`이 걸려 이미 잠겨 있었다(`modal` 기본값 `true`) — 그 라이브러리를 두 컴포넌트에 직접 적용했다(`dialog.tsx`의 `DialogOverlayImpl`과 같은 `RemoveScroll as={Slot}` 패턴). 대안(커스텀 스크롤락 훅 직접 구현, `useHistoryOverlay`에 통합)을 검토하고 기각한 이유는 `docs/DECISIONS.md` 참고.
  (`package.json`, `pnpm-lock.yaml`, `src/widgets/layout/navbar/ui/RecentSearchPanel.tsx`, `src/widgets/layout/navbar/ui/RecentSearchPanel.test.tsx`(신규), `src/widgets/layout/sidebar/ui/Sidebar.tsx`, `src/widgets/layout/sidebar/ui/Sidebar.test.tsx`(신규), `e2e/mobile-search-scroll-lock.mobile.spec.ts`(신규), `e2e/sidebar-drawer-scroll-lock.mobile.spec.ts`(신규), `docs/DECISIONS.md`, `.claude/skills/responsive-ux/SKILL.md`, [PR #125](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/125))

  </details>

- `shared` 검색 placeholder 말줄임표 제거, 모바일 검색바 아이콘-입력창 간격 정리
  <details><summary>배경·구현</summary>

  검색 placeholder(`postSearch`·`bookmarkSearch`)에만 말줄임표(`...`)가 붙어 다른 placeholder(예: `message`)와 톤이 달랐다 — 제거해 통일했다. 같은 커밋에서 `MobileNavbarSearch.tsx`의 뒤로가기 버튼과 입력창 사이 `gap-2`(8px)도 걷어냈다 — 뒤로가기 버튼이 이미 `relative -left-1.5`로 시각적으로 왼쪽에 붙어 있는데(바로 아래 "모바일 헤더 왼쪽 아이콘" 항목) `gap-2`까지 남아있으면 입력창이 그만큼 오른쪽으로 밀려 아이콘-입력창 간격이 다른 헤더 요소보다 벌어져 있었다.
  (`src/shared/config/texts.ts`, `src/widgets/layout/navbar/ui/MobileNavbarSearch.tsx`, [PR #126](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/126))

  </details>

- `shared` 모바일 헤더 왼쪽 아이콘(햄버거·뒤로가기) 2곳을 컨테이너 가장자리에 시각적으로 정렬
  <details><summary>배경·구현</summary>

  [PR #121](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/121)에서 뒤로가기를 햄버거와 같은 위치(22px)로 맞췄지만, 그 22px 자체가 `size="icon"`(36×36 박스)에 24×24 아이콘이 들어가며 생기는 6px 인셋이라 두 아이콘 모두 컨테이너 왼쪽 여백(16px)보다 안쪽에서 시작하고 있었다. [Flutter Material 공식 문서](https://api.flutter.dev/flutter/material/IconButton-class.html)가 명시하는 _"To keep a button's visual sizes small with larger touchable areas, set the hitAreaInsets to a negative value"_ 원칙과 이 레포에 이미 있던 선례([BookmarkPage.tsx](https://github.com/BAECHAN/link-sphere_FE_NEW/blob/main/src/pages/bookmark/BookmarkPage.tsx)의 `-ml-2`, [PostDetailPage.tsx](https://github.com/BAECHAN/link-sphere_FE_NEW/blob/main/src/pages/post/PostDetailPage.tsx)의 `-ml-2`)를 따라, 두 버튼에 `relative -left-1.5`(-6px)를 추가해 아이콘을 16px에 정확히 맞췄다. 기존 선례는 `margin`을 써서 형제 요소(제목 등)까지 같이 끌려오지만, 여기서는 `relative` 오프셋을 써서 탭 영역(36×36)과 옆 검색 입력창·"LinkSphere" 워드마크의 레이아웃에는 영향을 주지 않고 아이콘만 시각적으로 이동시켰다 — 실측으로 입력창 위치(60px)가 그대로 유지됨을 확인했다.
  (`src/widgets/layout/navbar/ui/Navbar.tsx`, `src/widgets/layout/navbar/ui/MobileNavbarSearch.tsx`)

  </details>

- `post` 모바일 상세에서 검색 패널이 열려도 하단 댓글 작성바가 그대로 비치던 문제 수정
  <details><summary>배경·구현</summary>

  모바일 포스트 상세에서 헤더 검색을 열면 `RecentSearchPanel`이 화면을 덮어야 하는데, `MobileCommentBar`(접힘 상태)가 같은 z층(`z-panel`=40)이라 DOM 순서만으로 패널 위에 그대로 남아 있었다. 탭바(`z-nav`=50)가 검색 중에도 보이는 건 `Navbar.tsx:228`이 명시한 의도된 설계라 그대로 두고, 댓글바만 `useHistoryOverlay('mobileSearchOpen')`로 같은 열림 상태를 구독해 `hidden`을 붙였다. 언마운트하지 않은 이유는 이탈 가드(`useUnsavedChangesGuard.ts`)가 `pathname`이 같은 이동은 통과시켜, 검색 열기가 그 가드를 우회하기 때문이다 — 언마운트하면 작성 중이던 본문·첨부 이미지가 경고 없이 사라진다. 같은 조사에서 `RecentSearchPanel`에 스크림·포커스 트랩이 없어 Tab 키로 배경 게시글·댓글에 포커스가 새는 것도 함께 발견해, `AppLayout`의 `main`에 `inert`를 걸어 막았다(React 18.2라 JSX `inert` prop 대신 ref로 DOM 프로퍼티를 직접 설정).
  (`src/features/comment/create/ui/MobileCommentBar.tsx`, `src/features/comment/create/ui/MobileCommentBar.test.tsx`(신규), `src/app/layouts/app-layout/AppLayout.tsx`, `e2e/post-detail-search-overlay.mobile.spec.ts`(신규), `docs/SEARCH.md`, `.claude/skills/responsive-ux/SKILL.md`, [PR #123](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/123))

  </details>

- `shared` 모바일 검색 헤더 아이콘 버튼 3곳의 좌우 정렬 어긋남 수정
  <details><summary>배경·구현</summary>

  Button의 size `default`가 가진 `has-[>svg]:px-3`가 modifier 그룹이 달라 `p-0` 오버라이드로 tailwind-merge에서 지워지지 않고 CSS 명시도에서도 이겨, `MobileNavbarSearch.tsx`의 뒤로가기·트레일링 지우기 버튼과 `NavbarSearch.tsx`의 데스크톱 지우기 버튼 3곳 모두 의도한 여백 제거가 실제로 적용되지 않고 있었다(이 레포 tailwind-merge로 직접 실행해 확인) — 특히 뒤로가기 아이콘은 형제 햄버거 버튼(`size="icon"`)보다 6px 오른쪽에서 시작해 검색을 열고 닫을 때마다 위치가 튀었다. `p-0`으로 우회하는 대신 shadcn이 아이콘 전용으로 제공하는 `size="icon"`/`"icon-sm"` variant로 바꿔 padding 충돌 자체를 없앴다(레포 안에 이미 18곳의 선례가 있고, `input.tsx`·`PasswordInput.tsx`의 클리어 버튼이 정확히 같은 형태다). 뒤로가기는 아이콘도 `size-5`에서 `size-6`으로 키워 햄버거와 정확히 같은 위치(22px)에 오도록 맞췄다. hover 배경도 개별 `hover:bg-transparent` 오버라이드를 걷어내 ghost variant 기본값(다른 navbar 아이콘 버튼과 동일)을 쓰도록 통일했다. 탭 영역은 가로가 44px에서 36px로 줄지만 세로가 20px에서 36px로 늘어 두 축 모두 36px 이상이 된다(880px²에서 1,296px²). 아이콘 크기·hover 배경·X 버튼 가로 위치 3가지 결정은 [Artifact 미리보기](https://claude.ai/artifact/5phgRdqLb3djpD8KBYdGNB)로 사용자 승인을 받았다.
  (`src/widgets/layout/navbar/ui/MobileNavbarSearch.tsx`, `src/widgets/layout/navbar/ui/NavbarSearch.tsx`, [PR #121](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/121))

  </details>

- `comment` 내 댓글 카드 패딩을 다른 카드와 동일하게 통일
  <details><summary>배경·구현</summary>

  `PostCard`·`MobileFolderList`의 폴더 카드는 `p-3`(12px)인데 `MyCommentCard`만 `p-4`(16px)였다. [Artifact 미리보기](https://claude.ai/artifact/B2V5ovgE93iggx8WqEYRoe)로 실제 콘텐츠(댓글 본문+원글 배지)가 `p-3`에서 어떻게 보이는지 사용자에게 먼저 보여주고 승인받은 뒤 반영했다. `MyCommentCardSkeleton.tsx`도 같은 값으로 맞췄다 — 그 파일 자체 주석이 "로딩→렌더 전환에서 레이아웃이 안 튀려면 MyCommentCard와 동일해야 한다"고 이미 명시하고 있었다.
  (`src/widgets/comment/my-comment-list/ui/MyCommentCard.tsx`, `src/widgets/comment/my-comment-list/ui/MyCommentCardSkeleton.tsx`)

  </details>

- `post` 카드 조회수 gap 반응형 통일, 검색 필터 카드를 공용 `Card` 컴포넌트로 정리
  <details><summary>배경·구현</summary>

  `PostCard.tsx` 안에서 좋아요/댓글/북마크/공유 등 "아이콘+숫자" 액션은 전부 `gap-1 md:gap-1.5`를 쓰는데 조회수 줄만 반응형 변형 없이 `gap-1`로 남아있었다 — 같은 파일 안에서만도 하나가 어긋나 있었다. 같은 역할끼리 맞춰 `gap-1 md:gap-1.5`로 통일했다(데스크톱에서 4px→6px, 다른 액션과 동일). `PostListSearch.tsx`의 최상위 필터 카드는 `bg-card rounded-2xl border shadow-sm` 등 공용 `Card` 컴포넌트의 스타일을 raw `div`로 직접 재구현하고 있었다 — `Card`로 교체하고 원래 값(`p-4`/`rounded-2xl`/`gap-2 md:gap-3`/`hover:shadow-md`)은 `className`으로 그대로 얹어 계산값이 완전히 동일함을 확인했다(순수 컴포넌트 재사용 전환, 화면 영향 없음).
  (`src/widgets/post/post-card/ui/PostCard.tsx`, `src/widgets/post/post-list/ui/PostListSearch.tsx`)

  </details>

- `bookmark` 정렬 Select에 스크린리더용 접근성 이름 추가
  <details><summary>배경·구현</summary>

  Storybook a11y 게이트가 `select.stories.tsx`에서 `button-name` 위반으로 잡았던 것을 원인 조사한 결과, `role="combobox"`는 ARIA 스펙상 "name from content"를 지원하지 않는 역할이라(버튼과 달리) 화면에 보이는 placeholder/값 텍스트를 접근성 이름으로 자동 인식하지 않는다는 게 원인이었다. 스토리에만 있는 문제가 아니라 실제 앱의 유일한 사용처인 `BookmarkPage.tsx`의 정렬 Select(모바일·데스크톱 레이아웃 2곳)에도 같은 버그가 있었다 — `aria-label` 없이 screen reader 사용자에게 "combobox"라고만 안내되고 무엇을 정렬하는지 알 수 없었다. `TEXTS.ariaLabels.bookmarkSortSelect`("북마크 정렬 기준 선택")를 추가해 두 곳 모두에 적용했다. 같은 조사에서 `AsyncBoundary.stories.tsx`의 데모 전용 남은 `'todo'`(`/10` 틴트 배경 조합 대비 부족)도 틴트를 걷어내 해결했다 — 화면 영향 없음. 이로써 a11y 게이트가 실측한 위반 14건이 전부 해소됐다.
  (`src/shared/config/texts.ts`, `src/pages/bookmark/BookmarkPage.tsx`, `src/shared/ui/atoms/select.stories.tsx`, `src/shared/ui/elements/AsyncBoundary.stories.tsx`)

  </details>

- `post` 상세 돌아가기 버튼: 모바일은 제거, 데스크톱은 sticky 해제
  <details><summary>배경·구현</summary>

  PR #100에서 돌아가기 버튼을 Navbar 아래 sticky로 고정했더니, 스크롤할 때마다 두 바가 함께 고정돼 모바일 390px 기준 124px를 항상 차지해 답답하다는 피드백을 받았다. dev 서버에서 모바일·데스크톱 실측(124px/112px)과 오버레이 버튼·스크롤 방향 자동 숨김 등 대안을 비교한 끝에, 모바일은 `BottomTabBar`가 라우트와 무관하게 항상 떠 있어 Feed 탭이 이미 대체 수단이고 일반 브라우저 탭에서는 OS·브라우저 뒤로가기가 `navigate(-1)`과 동등하게 동작한다는 점에 착안해 모바일에서는 버튼 자체를 없앴다(`hidden md:inline-flex`). 데스크톱은 Navbar와 나란히 쌓일 이유가 없어 sticky만 걷어내고 평범한 위치로 되돌렸다. `useGoBack`의 이동 로직과 유입 경로별 라벨(`resolveBackLabel`)은 그대로 유지된다 — 유일한 예외는 standalone PWA로 설치한 모바일 사용자로, 이 경우 정확한 위치 복귀 대신 Feed 탭(목록 최상단)으로 대체된다.
  (`pages/post/PostDetailPage.tsx`, `docs/DECISIONS.md`, [PR #103](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/103))

  </details>

## [0.14.0] - 2026-09-14

### Fixed

- `post` 상세 페이지 돌아가기 버튼이 내 댓글 유입 시 화면 밖에 있고, 라벨이 유입
  경로 일부에서 부정확하던 문제 수정
  <details><summary>배경·구현</summary>

  내 댓글 목록에서 댓글 위치로 스크롤된 채 상세에 진입하면 돌아가기 버튼이 페이지
  최상단에만 있어 화면 밖에 있었다. `Navbar` 바로 아래 `sticky`로 고정해 스크롤해도
  항상 보이게 했다. 라벨도 항상 "목록으로"였는데 북마크·내 댓글·외부(FCM·공유링크)
  유입에서는 부정확했다 — 피드/검색·외부 유입만 "목록으로", 그 외(북마크 등 화면이
  매번 달라 이름을 약속할 수 없는 경우)는 중립적인 "뒤로가기"로 나눴다(동작인
  `navigate(-1)`은 그대로, 라벨만 정직해졌다). 근거와 채택하지 않은 대안(북마크·내
  댓글 전용 라벨)은 `docs/DECISIONS.md` 2026-09-14 항목 참고.
  (`pages/post/PostDetailPage.tsx`, `shared/config/texts.ts`,
  `widgets/post/post-card/ui/PostCard.tsx`, `widgets/post/post-list/ui/PostList.tsx`,
  `widgets/bookmark/bookmark-post-list/ui/BookmarkPostList.tsx`,
  [PR #100](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/100))

  </details>

### Added

- `comment` 내가 쓴 댓글을 모아보는 화면 추가
  <details><summary>배경·구현</summary>

  자기가 단 댓글을 다시 찾을 방법이 없어, 아바타 드롭다운의 "프로필 수정" 아래에 "내 댓글" 항목을 추가하고 새 페이지(`/my/comments`)에서 최신순 무한 스크롤로 보여준다. 카드는 원글 제목보다 내가 쓴 댓글 내용을 먼저 보여주는 쪽을 택했다(Artifact 목업으로 진입점 2안·카드 레이아웃 2안을 나란히 비교한 뒤 사용자가 선택 — 근거는 `docs/plans/2026-09-14-my-comments.md` 참고). 카드를 클릭하면 원글로 이동하면서 그 댓글 위치까지 스크롤하고 잠시 링으로 강조한다(`CommentList`가 URL 해시 `#comment-<id>`를 읽어 처리) — 댓글이 많은 글에서 "내가 어디에 달았는지"를 다시 찾지 않아도 된다. 삭제된(톰스톤) 댓글과, 댓글을 단 뒤 원글이 비공개로 전환된 경우는 BE 쪽 필터로 목록에서 제외된다.
  (`entities/comment/api/comment.api.ts`, `entities/comment/api/comment.keys.ts`, `entities/comment/api/comment.queries.ts`, `entities/comment/model/comment.schema.ts`, `widgets/comment/my-comment-list/`(신규), `widgets/comment/comment-list/ui/CommentList.tsx`, `widgets/comment/comment-list/ui/CommentItem.tsx`, `pages/mycomment/MyCommentPage.tsx`(신규), `widgets/layout/navbar/ui/Navbar.tsx`, `shared/config/route-paths.ts`, `app/routes/index.tsx`, [PR #90](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/90))

  </details>

- `user` 프로필(닉네임·이미지) 수정 성공 시 토스트 알림 표시
  <details><summary>배경·구현</summary>

  문서-코드 정합성 감사 중, CLAUDE.md의 "성공 토스트 표시 기준" 표가 프로필 수정을 "화면에 결과가 바로 반영돼 불필요"로 분류하고 있었는데 실제로는 그런 토스트 자체가 없었다. 다시 검토해보니 "수정"(Update)은 본문처럼 스크롤 밖에 있거나 다른 화면으로 이동한 뒤에야 반영되는 필드가 있어, "생성"·"삭제"·"토글"류와 달리 결과가 바로 눈에 안 띌 수 있다는 게 드러나 판단 기준을 "필요"로 재분류하고 실제로 토스트를 추가했다.
  (`shared/config/texts.ts`, `entities/account/api/account.queries.ts`, [PR #59](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/59))

  </details>

- `shared` 배포 후 새 버전이 감지되면 다음 페이지 이동에 맞춰 자동으로 새로고침
  <details><summary>배경·구현</summary>

  배포 후에도 이미 열려 있던 탭은 계속 구 버전 JS 번들을 썼다. 기존엔 청크 로드가 실제로 실패해야만(`AppErrorFallback`) 사후 대응했는데, 그 앞 단계를 채우기 위해 탭 포커스가 돌아올 때마다(5분 스로틀) 서버의 최신 `index.html`을 다시 받아 entry script 해시가 바뀌었는지 확인하도록 했다. 바뀌었으면 화면엔 아무 표시도 하지 않고 플래그만 남겨두다가, 사용자가 실제로 다음 페이지로 이동하는 순간에 맞춰 그 이동을 전체 새로고침으로 바꿔치기한다 — 지금 보던 화면은 건드리지 않는다. `sessionStorage`에 마지막으로 감지한 값을 남겨 CloudFront 엣지가 잠시 옛 `index.html`을 돌려주는 전파 지연 구간에서 재감지·재로드가 반복되지 않게 막았다.
  (`shared/hooks/useAppVersionCheck.ts`(신규), `shared/hooks/useNewVersionReload.ts`(신규), `shared/store/appVersion.store.ts`(신규), `shared/utils/version.util.ts`(신규), `app/routes/layouts/RootLayout.tsx`, `docs/NEW-VERSION-RELOAD.md`(신규), [PR #51](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/51))

  </details>

### Changed

- `auth` 로그아웃 시 화면이 곧 바뀔 때(보호 경로·세션 만료)는 그 화면의 쿼리를 재요청하지 않음
  <details><summary>배경·구현</summary>

  로그아웃하면 화면에 떠 있던 모든 쿼리를 토큰이 지워진 채로 배경 재요청했는데, 보호 경로 로그아웃이나 세션 만료처럼 어차피 다른 화면으로 바로 이동하는 경우엔 그 재요청이 401만 받고 버려지는 100% 낭비였다. 로그아웃을 "화면이 곧 이동하는가"로 나눠, `AuthUtil.clearAll()`(보호 경로·세션 만료)은 재요청 없이 캐시만 버리는 새 처리(`removeQueries()`)를 쓰고, 제자리 로그아웃(비보호 경로)은 기존 방식(`resetQueries()`, 화면에 남은 좋아요·북마크 표시를 비로그인 상태로 갱신)을 그대로 유지했다. `resetQueries()`에는 재요청을 끄는 옵션이 없어 `removeQueries()`로 갈아탔는데, 이게 클릭 전에 지워지지 않았던 이전 사용자 데이터 문제(clear()를 피했던 이유)와 같은 특성을 갖지만 뒤따르는 페이지 이동이 그 화면을 통째로 언마운트시켜서 무해하다. 로그아웃 직후 구간 판정(`isLoggingOut()`)도 기존 Promise 기반 플래그 대신 타임스탬프 유예 창으로 확장해 두 경로 모두에 적용했다.
  (`shared/utils/auth.util.ts`, `shared/utils/auth.util.test.ts`, `shared/api/client.test.ts`, `e2e/logout.spec.ts`, `e2e/session-expired.spec.ts`, `docs/AUTH.md`, `docs/FE-ARCHITECTURE.md`, `docs/MYPAGE.md`, `docs/DECISIONS.md`, [PR #98](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/98))

  </details>

- `shared` 빠르게 끝나는 조회에는 로딩 인디케이터를 아예 띄우지 않도록 지연 게이트 일관 적용
  <details><summary>배경·구현</summary>

  빠르게 응답이 오는 화면에서 로딩 인디케이터가 잠깐 보였다 사라지는 깜빡임 제보. 조사해보니 지연 게이트(`useDelayedLoading`)는 이미 있었고 조회 로딩의 절반(상세·댓글·lazy 청크·세션 복원)은 500ms 지연으로 보호되고 있었는데, 나머지 절반(피드 목록 스켈레톤, 북마크 목록·폴더 트리·폴더 선택 모달의 스피너, 로그인 필요 페이지 진입, 라우터 최상위 스피너)은 0ms로 즉시 떴다. 공통 래퍼 `DelayedFallback`을 새로 만들어 Suspense fallback과 `isLoading` 분기 양쪽에 동일하게 적용했다. Suspense fallback은 구조상 최소 노출 시간을 걸 수 없어(경계가 수명을 소유) 대신 CSS 페이드인으로 하드 엣지를 없앴다. `isLoading` 조기 반환 가드는 그대로 유지해 지연 구간에 빈 상태 문구가 잠깐 뜨는 회귀를 막았다. 상수도 이름과 값을 일치시켜 `LOADING_INDICATOR_DELAY_MS`(조회, 500ms)와 `MUTATION_PROGRESS_DELAY_MS`(mutation 진행 표시, 500ms)로 분리했다.
  (`shared/config/const.ts`, `shared/ui/elements/DelayedFallback.tsx`(신규), `shared/ui/elements/SpinnerOverlay.tsx`, `app/ui/PostMutationLoadingToast.tsx`, `widgets/post/post-card/hooks/usePostCard.ts`, `widgets/post/post-list/ui/PostList.tsx`, `widgets/bookmark/bookmark-post-list/ui/BookmarkPostList.tsx`, `widgets/bookmark/folder-tree/ui/FolderTree.tsx`, `widgets/bookmark/folder-tree/ui/MobileFolderList.tsx`, `features/bookmark/select/ui/BookmarkFolderSelectModal.tsx`, `app/routes/ProtectedRoute.tsx`, `app/providers/RouterProvider.tsx`, `docs/FE-ARCHITECTURE.md`, `docs/DECISIONS.md`, [PR #61](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/61))

  </details>

- `post` 검색 실행 후에도 헤더 검색창에 검색어가 그대로 유지됨
  <details><summary>배경·구현</summary>

  지금까지는 헤더 검색창에서 검색을 실행하면 입력값이 즉시 비워졌는데, 이는 데스크톱 33%·모바일 42%만 검색어를 비우는 소수파 관행이었고([Baymard 가이드라인 #346](https://baymard.com/blog/persist-search-queries)) 같은 앱의 북마크 검색과도 동작이 달랐다. 헤더 검색창이 게시글 목록(`/post`) URL의 검색어(`q`)를 되비추도록 동기화 훅을 추가했다. 북마크 페이지도 같은 이름의 `q` 파라미터를 쓰기 때문에 `/post`에 있을 때만 미러하도록 경로를 가렸고, `@카테고리`·`#닉네임` 태그가 섞인 원본 검색어를 그대로 보여준다. 데스크톱 제출에는 trim을 추가했고, `/` 단축키로 포커스할 때 기존 검색어가 전체 선택되도록 해 새 검색을 바로 시작할 수 있게 했다. X 버튼은 [Google](https://9to5google.com/2019/11/12/google-search-clear-text-desktop/)·네이티브 `<input type="search">` 관행을 따라 입력값만 비우고 검색 결과는 그대로 둔다.
  (`widgets/layout/navbar/hooks/useNavbarSearch.ts`(신규), `NavbarSearch.tsx`, `MobileNavbarSearch.tsx`, `docs/SEARCH.md`(신규), [PR #24](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/24))

  </details>

- `post` 글 수정 화면에서 제목을 비우면 정말로 링크에서 제목을 다시 가져오도록 BE가 수정됨(FE는 안내 문구만 추가)
  <details><summary>배경·구현</summary>

  수정 폼 placeholder는 원래부터 "제목 (비워두면 자동으로 가져와요)"라고 약속하고 있었지만, BE `PostService.updatePost`는 URL이 바뀔 때만 재크롤링해 제목만 비운 수정은 조용히 무시되고 기존 제목이 그대로 남아 있었다. BE가 재수집 트리거를 "URL 변경 OR 제목 비움"으로 넓혔고(제목만 비운 경우는 설명·태그·AI 요약을 덮지 않는 순수 폴백), 곁들여 YouTube 크롤링이 껍데기 페이지를 받았을 때 제목이 "- YouTube"로 오염되던 문제도 함께 고쳤다. FE는 로직 변경이 없고, 제목을 비우면 "제목을 비우면 링크에서 제목을 다시 가져와요. 가져오지 못하면 기존 제목이 유지돼요"라는 안내를 입력창 아래에 띄워 재수집이 또 실패해도 사용자가 헤매지 않게 했다(URL을 바꾼 경우엔 기존 `urlChangedNotice`가 이미 있어 중복 노출하지 않는다).
  (`features/post/update/ui/UpdatePostForm.tsx`, `shared/config/texts.ts`, [PR #31](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/31))

  </details>

- `infra` HISTORY.md의 PR 참조(#NN)를 클릭 가능한 링크로 변경
  <details><summary>배경·구현</summary>

  `docs/HISTORY.md`의 항목 끝에 붙는 `(#61)` 같은 참조가 평문이라 클릭해도 아무 데도 가지 않았다. GitHub squash merge가 만드는 커밋 제목(`feat: ... (#61)`) 꼬리표가 `generate-history.js`의 Gemini 요약에 그대로 실려 오는데, 프롬프트에는 PR 참조를 링크로 만들라는 지시가 없었기 때문이다. 요약 생성 후처리 단계에 `(#NN)` → `([#NN](repo/pull/NN))` 정규식 치환을 추가했다(출처 레포가 FE/BE 중 어느 쪽인지에 따라 링크 대상 레포를 분기). 같은 치환을 일회성 스크립트로 돌려 기존 21건도 백필했다.
  (`scripts/generate-history.js`, `docs/HISTORY.md`, [PR #65](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/65))

  </details>

- `bookmark` 북마크가 폴더 1곳에만 있을 때 그 폴더에서 빼면 미분류로 남기지 않고 북마크 자체를 완전 삭제(되돌리기 제공)
  <details><summary>배경·구현</summary>

  폴더 1곳에만 속한 북마크를 그 폴더에서 빼면 미분류로 남는 게 이상하다는 사용자 제보로 조사를 시작했다. 완전 삭제 수단(`북마크 제거` 행)은 이미 있었지만 낙관적 갱신 버그(바로 아래 Fixed 항목)로 반응이 없어 보였고, 이를 계기로 "마지막 폴더는 미분류로 남기지 말고 그 자리에서 완전 삭제하자"로 방향을 정했다. 폴더 탭이 파괴적 조작이 된 만큼 성공 토스트에 "되돌리기" 액션(8초)을 붙였다 — 같은 폴더로 다시 추가하는 것과 정확히 같아 BE 변경 없이 원복된다. 하단 `북마크 제거` 행도 소속이 0~1개였을 때는 동일하게 되돌리기를 제공한다(2개 이상은 일괄 복원 범위 밖). 등록 폼도 마지막 폴더 해제 시 "북마크 안 함"으로 대칭화했다. [NN/g(Jakob Nielsen, 2018)](https://www.nngroup.com/articles/confirmation-dialog/)가 파괴적 조작엔 확인창보다 되돌리기를 우선하라고 권고하는 것에 근거했다. 미분류 재탭 no-op 규칙은 유지하되 근거를 갱신했다 — 되돌릴 소속 row가 없는 파생 상태라 Undo가 불가능한 파괴적 조작이 되므로 막는다.
  (`features/bookmark/toggle/hooks/useBookmarkFolders.ts`, `features/bookmark/toggle/hooks/usePostCardBookmarkFolderModal.ts`, `features/bookmark/select/hooks/useBookmarkFolderSelect.ts`, `features/bookmark/select/ui/BookmarkFolderSelectModal.tsx`, `features/post/create/hooks/usePostCreateBookmarkFolderField.ts`, `shared/config/const.ts`, `shared/config/texts.ts`, `docs/BOOKMARK.md`, `docs/DECISIONS.md`, [PR #79](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/79))

  </details>

- `bookmark` 이미 미분류인 상태에서 미분류 행을 다시 탭해도 no-op이 아니라 북마크 자체를 완전 삭제(되돌리기 제공), 새 폴더 만들기·북마크 제거 행을 스크롤 밖에 고정
  <details><summary>배경·구현</summary>

  바로 위 항목(#79)에서 "이미 미분류인 상태에서 미분류 행을 다시 탭하면 no-op"으로 남겨두고 근거를 "되돌릴 소속 row가 없어 Undo가 불가능하다"로 적었는데, 이 전제가 틀렸었다 — 하단 `북마크 제거` 행이 이미 같은 상태(소속 0개)에서 되돌리기를 제공하고 있었다(`restoreBookmark([])` → 토글로 재생성). 새 메커니즘을 만들지 않고 그 경로에 위임해, 폴더 행의 "마지막 폴더 탭"과 동일하게 완전 삭제 + 되돌리기(8초)로 바꿨다. 등록 폼도 대칭으로 "북마크 안 함"으로 되돌아가도록 맞췄다. 같은 작업에서 새 폴더 만들기·북마크 제거 행이 폴더 목록과 같은 스크롤 영역에 있어 폴더가 많으면(6개 이상) 화면 밖으로 밀리던 문제도 함께 고쳐, 새 폴더 만들기는 헤더 바로 아래에, 북마크 제거/북마크 안 함은 하단에 고정했다 — [Material Design 다이얼로그 가이드라인](https://m1.material.io/components/dialogs.html)의 _"Actions always remain in place when content scrolls."_ 을 따른 것이다.
  (`features/bookmark/select/hooks/useBookmarkFolderSelect.ts`, `features/bookmark/toggle/hooks/useBookmarkFolders.ts`, `features/bookmark/toggle/hooks/usePostCardBookmarkFolderModal.ts`, `features/bookmark/select/ui/BookmarkFolderSelectModal.tsx`, `features/post/create/hooks/usePostCreateBookmarkFolderField.ts`, `docs/BOOKMARK.md`, `docs/DECISIONS.md`)

  </details>

### Fixed

- `comment` 댓글 해시 이동 시 스크롤 도착 지점이 navbar에 딱 붙어 답답해 보이던 문제 수정
  <details><summary>배경·구현</summary>

  "내 댓글" 카드에서 원글로 이동하면 하이라이트된 댓글이 sticky navbar 바로 아래(여백 0px)에 붙어서 시작해, 가려지거나 잘리진 않지만 시각적으로 답답하다는 피드백을 받았다. 이 코드베이스에 "navbar 높이 + 여유분" 간격을 쓴 선례가 없어 임의로 정하는 대신, 실제 앱과 같은 색 토큰·컴포넌트 구조로 만든 목업으로 여백 0/12/16/24px 네 가지를 나란히 비교해 승인받은 뒤 24px로 정했다. `CommentItem` 루트의 `scroll-mt-(--navbar-height)`를 `scroll-mt-[calc(var(--navbar-height)_+_24px)]`로 바꿔, navbar 실제 높이(런타임 측정값)에 24px를 더한 만큼 스크롤 여백을 예약한다. 실제 사이트에서 `getBoundingClientRect().top`으로 재측정해 정확히 navbar 높이+24px(64+24=88px, 1px 미만 오차)에 도착함을 확인했다.
  (`widgets/comment/comment-list/ui/CommentItem.tsx`, [PR #95](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/95))

  </details>

- `auth` 로그아웃 후 다시 로그인해도 이전 화면이 계속 에러로 보이던 문제 수정
  <details><summary>배경·구현</summary>

  "내 댓글" 화면을 열어둔 채 로그아웃하면 그 화면이 계속 에러로 남아, 다시 로그인하고 재진입해도 "내 댓글을 불러오는데 실패했어요"만 보였다. 로그아웃 처리(`AuthUtil.clearQueries()`)가 토큰을 지운 직후 `resetQueries()`로 화면에 남아있던 쿼리를 배경 재요청시키는데, 그 요청이 401을 받아 캐시가 error 상태로 굳는 것이 원인이었다. TanStack Query의 Suspense 훅은 캐시가 error면 재마운트해도 새 요청을 아예 내지 않고(`retryOnMount`를 false로 강제) 캐시된 옛 에러를 그대로 다시 throw한다. 기존 로그인 성공 처리의 `invalidateQueries()`는 활성 쿼리만 다시 부르므로 이미 언마운트된 이 쿼리에는 닿지 못했다. 로그인 성공 시 에러 상태이면서 보여줄 데이터도 없는 쿼리만 골라 `resetQueries()`로 초기 상태로 되돌리도록 했다 — 데이터를 들고 있는 쿼리(배경 재요청만 실패한 경우)는 화면이 멀쩡하고 재마운트 시 정상 재요청되므로 건드리지 않는다. 모달을 통한 제자리 로그인에서 이미 떠 있던 게시글 목록이 깜빡이지 않게 하려는 의도다. 이 리셋은 기존 `invalidateQueries()` 앞에 둔다 — `resetQueries()`의 내부 재조회는 리셋 뒤 predicate가 더 이상 매칭되지 않아 아무것도 다시 부르지 않으므로, 화면에 떠 있는 쿼리의 재요청은 뒤이은 `invalidateQueries()`가 맡는다. `useLoginMutation` 전용 테스트가 없던 것도 이번에 함께 채웠다.
  (`entities/auth/api/auth.queries.ts`, `entities/auth/api/auth.queries.test.ts`, `docs/AUTH.md`, [PR #94](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/94))

  </details>

- `comment` 댓글 해시 이동 시 스크롤 정렬을 중앙에서 상단으로 변경해 긴 댓글도 시작부터 읽히게 함
  <details><summary>배경·구현</summary>

  "내 댓글" 카드에서 원글로 이동하면 `block: 'center'`로 스크롤해 댓글을 화면 중앙에 뒀는데, 댓글이 길면 시작부가 뷰포트 위로 잘려 나가 중간부터 읽히는 문제가 있었다. `scrollIntoView()`의 `block` 기본값 자체가 `'start'`([MDN](https://developer.mozilla.org/en/docs/Web/API/Element/scrollIntoView))이고 네이티브 앵커 링크(`#id`) 이동도 같은 정렬을 쓴다는 점에 맞춰 `'start'`로 바꿨다. 다만 `block: 'start'`만 쓰면 이번엔 sticky navbar가 댓글 상단을 가리므로, 같은 파일의 댓글 작성 폼 컨테이너에 이미 쓰이던 `scroll-mt-(--navbar-height)`를 앵커 요소(`CommentItem` 루트)에도 동일하게 적용했다. 두 요소(스크롤 정렬 없음 vs `scroll-mt` 없는 `start`)를 각각 정적 재현 페이지로 스크린샷 비교해 시작부가 잘리는 것과 navbar에 가려지는 것 둘 다 실제로 재현·수정됨을 확인했다.
  (`widgets/comment/comment-list/ui/CommentList.tsx`, `widgets/comment/comment-list/ui/CommentItem.tsx`)

  </details>

- `comment` 댓글 첨부 이미지가 로드되며 다른 댓글이 밀리던 레이아웃 시프트 수정
  <details><summary>배경·구현</summary>

  "내 댓글" 카드에서 특정 댓글로 스크롤·하이라이트해도, 위쪽 다른 댓글의 첨부 이미지가 뒤늦게 로드되면서 문서 높이가 늘어나 하이라이트 위치가 밀렸다. `MarkdownContent`의 댓글 이미지 `<img>`에 크기 예약이 없어 로드 전 높이 0에서 로드 후 240px로 순간 점프하는 게 원인이었다(`docs/DECISIONS.md` 2026-09-06 항목에서 다른 시프트 증상을 조사하다 발견했지만 그때 원인은 아니어서 유예해 둔 이슈). 이미지 요청 시 width와 height를 같은 값으로 넘기면(`resize=cover`) 원본이 그 값보다 작지만 않으면 응답이 항상 정확히 그 정사각으로 잘려 온다는 점(Supabase Storage 공식 문서의 cover 정의, 직접 측정으로 재확인)을 이용해, Supabase 변환을 타는 이미지는 로드 전부터 `LinkThumbnail`과 같은 방식(고정 비율 래퍼 + `bg-muted` 플레이스홀더)으로 정사각 자리를 미리 예약하도록 했다. `blob:`(작성 중 미리보기)·외부 이미지 링크는 비율을 알 수 없어 기존 렌더링을 그대로 유지한다.
  (`shared/ui/elements/MarkdownContent.tsx`, `shared/lib/image/supabaseImage.ts`, `shared/ui/elements/MarkdownContent.stories.tsx`, `shared/ui/elements/MarkdownContent.test.tsx`(신규), `docs/plans/2026-09-14-comment-image-cls.md`(신규), [PR #93](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/93))

  </details>

- `comment` 프로필 이미지가 있는 댓글에서 아바타가 세로 가운데로 처지던 문제 수정
  <details><summary>배경·구현</summary>

  본문이 길거나 이미지를 첨부했거나 대댓글이 달려 오른쪽 컬럼이 높아질수록 왼쪽 프로필 이미지가 닉네임 줄에서 점점 더 아래로 내려갔다. `CommentItem`의 루트가 `items-start` 없이 `flex`만 걸려 있어 기본값인 `align-items: stretch`가 적용됐고, `UserAvatar`의 zoomable 래퍼(`Button`)가 `h-auto`라 이 stretch를 그대로 받아 늘어난 뒤 `Button`의 `items-center`가 안의 아바타를 세로 중앙으로 밀어냈다 — 프로필 이미지가 없어 이니셜 폴백만 뜨는 댓글은 이 래퍼 자체가 없어 원래도 상단에 붙어 있었다. `UserAvatar`의 `Button`에 `self-start`를 더해 zoomable 여부와 무관하게 항상 고정 크기 상자로 동작하게 했고, `CommentItem` 루트에도 `items-start`로 스레드형 2열 레이아웃의 상단 정렬 의도를 명시했다.
  (`entities/user/ui/UserAvatar.tsx`, `widgets/comment/comment-list/ui/CommentItem.tsx`, [PR #92](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/92))

  </details>

- `shared` dev 서버 포트가 `vite.config.ts`·`playwright.config.ts` 두 곳에 리터럴로 중복돼 있던 것을 하나로 통합
  <details><summary>배경·구현</summary>

  "내 댓글" 기능 브라우저 검증 중 `localhost:31119` 하드코딩 위치를 전수 조사하다가, `vite.config.ts`의 `server.port`와 `playwright.config.ts`의 `baseURL`이 서로 참조 없이 각자 `31119` 리터럴을 들고 있는 걸 발견했다. 지금 당장 문제는 없지만 포트를 바꾸면 한쪽만 고치고 다른 쪽을 놓쳐 e2e가 조용히 옛 포트로 접속을 시도하게 될 수 있다. 새 파일 `dev-server.config.ts`에 `DEV_SERVER_PORT` 상수 하나로 정의를 모으고 두 설정이 그 값을 import해서 쓰도록 바꿨다. 두 tsconfig 프로젝트(`tsconfig.app.json`이 `vite.config.ts`를, `tsconfig.e2e.json`이 `playwright.config.ts`를 각각 include)가 이 신규 파일도 함께 include하도록 갱신했다 — 안 그러면 project reference 경계를 벗어난 import라 TS6307로 타입체크가 깨진다.
  (`dev-server.config.ts`(신규), `vite.config.ts`, `playwright.config.ts`, `tsconfig.app.json`, `tsconfig.node.json`, `tsconfig.e2e.json`, [PR #91](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/91))

  </details>

- `shared` 필터·정렬·검색 URL을 로딩 중 연달아 바꾸면 서로 유실되거나 방금 지운 값이 되살아나던 문제 수정
  <details><summary>배경·구현</summary>

  게시글 목록 필터 칩 클릭이 간헐적으로 URL·UI에 반영되지 않거나 되돌아간다는 제보를 Playwright로 재현해 원인을 추적했다. `usePostList.ts`의 `toggleFilter`/`setSearch`가 `useSearchParams()`가 돌려주는 공유 URLSearchParams 인스턴스를 `.set()`/`.delete()`로 직접 수정하고 있었는데, 라우터의 `v7_startTransition`으로 필터 변경이 목록 응답이 올 때까지 커밋되지 않는 구간(정지 구간) 안에서 또 조작하면 아직 반영 안 된 mutation이 남은 같은 인스턴스를 또 읽고 고쳤다. 같은 패턴이 `BookmarkPage.tsx`(folder/sort)·`useBookmarkSearch.ts`(q)에도 있었는데, 이 둘은 서로 다른 `useSearchParams()` 인스턴스를 각자 mutate해 한쪽의 아직 반영 안 된 변경이 다른 쪽에 보이지 않을 수 있었다. mutation을 제거하고, 새 공용 훅으로 "커밋된 URL 또는 아직 반영 안 된 pending 의도" 위에 사본을 만들어 그 사본만 고치는 구조로 바꿨다. pending 의도는 URL이 라우터당 하나뿐인 공유 자원이라는 전제로 모듈 스코프에 두어, 서로 다른 컴포넌트의 훅 인스턴스도 같은 pending을 공유한다. 정지 구간 안에서 같은 필터를 재클릭하면 취소되는 동작(토글의 정상 동작)은 고치지 않았다.
  (`shared/hooks/useSearchParamsDraft.ts`(신규), `widgets/post/post-list/hooks/usePostList.ts`, `pages/bookmark/BookmarkPage.tsx`, `widgets/bookmark/bookmark-search/hooks/useBookmarkSearch.ts`, `docs/SEARCH.md`, `docs/BOOKMARK.md`, `docs/TESTING.md`, `docs/DECISIONS.md`, `docs/plans/2026-09-14-filter-chip-pending-url.md`(신규), [PR #88](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/88))

  </details>

- `auth` 비로그인 상태로 북마크를 시도하면 로그인해도 아무 반응이 없던 문제 수정
  <details><summary>배경·구현</summary>

  `useAuthGuard`는 비로그인 시 액션을 실행하지 않고 버리는 게 원래 설계였다("로그인만 유도"). 하지만 첫 북마크를 시도한 사용자 입장에선 로그인 후에도 아무 일이 안 일어나는 것으로 보였다. 로그인 성공 콜백 채널(`onSuccess`)은 콜백이 스스로 navigate해 히스토리 엔트리를 벗어난다는 전제로 설계돼 있어(그래서 `LoginModal`이 `close()`를 안 부른다), `setOpen(true)`처럼 navigate하지 않는 콜백을 그대로 태우면 로그인 모달이 안 닫힌 채 폴더 모달이 위에 겹친다. navigate하지 않는 재개 액션 전용의 `pendingAction` 채널을 새로 만들어, 로그인 모달이 실제로 닫힌 뒤에만 실행하도록 했다. 좋아요·댓글은 재개 시 토글 반전·조용한 무반응 같은 부작용이 있어(자세한 근거는 `docs/DECISIONS.md` 참고) 재개하지 않고, 서버 쓰기가 없는 북마크에만 `resumeAfterLogin` opt-in을 켰다.
  (`shared/store/loginModal.store.ts`, `entities/auth/hooks/useAuthGuard.ts`, `features/auth/login/ui/LoginModal.tsx`, `features/bookmark/toggle/ui/BookmarkPostButton.tsx`, `docs/AUTH.md`, `docs/DECISIONS.md`)

  </details>

- `post` 게시글을 북마크하면 옆에 있는 공유 아이콘이 채워지던 문제 수정
  <details><summary>배경·구현</summary>

  공유 버튼의 `Share2` 아이콘 `fill-current` 조건이 `post.userInteractions.isBookmarked`에 묶여 있었다. 바로 옆 북마크 아이콘의 fill 로직을 복붙한 흔적으로 보이며, `userInteractions` 스키마엔 공유 관련 플래그 자체가 없어 애초에 채워질 이유가 없었다. 조건을 제거했다.
  (`widgets/post/post-card/ui/PostCard.tsx`)

  </details>

- `shared` 마우스를 가만히 둬도 게시글 카드·북마크 폴더에서 커서가 pointer/default로 반복 전환되던 문제 수정
  <details><summary>배경·구현</summary>

  대용량 다운로드 등으로 네트워크가 느릴 때만 재현된다는 제보를 Playwright로 직접 실측해 원인을 두 개로 좁혔다. (1) 게시글 카드: `LinkThumbnail`이 og:image 로드 실패 시 `aspect-video` 영역을 통째로 제거해, 마우스가 고정된 채 아래 카드들이 위로 밀리면서 그 자리의 요소가 바뀌었다(고정 좌표 41곳 스윕 중 30곳에서 이미지 성공/실패 조건만 바꿨을 때 전환 확인 — 이미지 실패가 잦은 네트워크 저하 상황에서만 눈에 띄는 이유). 실패해도 자리를 유지하고 `ImageOff` 아이콘으로 대체하도록 고쳤다. (2) 북마크 폴더 사이드바: 폴더 행 래퍼 `<div>`의 여백(`pl-3`/`pr-1`/`py-1`/`gap-2`)에는 `hover:bg-accent`로 하이라이트는 되면서 실제 클릭 영역(`<button>`)이 아니라 커서가 `default`로 풀리는 구멍이 있었다(부하와 무관하게 상시 존재하지만 평소엔 프레임마다 매끄럽게 갱신돼 눈에 안 띄다가 부하 상황에서 두드러진 것으로 추정). 버튼들이 그 여백을 흡수해 행 전체를 채우도록 해 없앴다.
  (`shared/ui/atoms/link-thumbnail.tsx`, `shared/ui/atoms/link-thumbnail.stories.tsx`, `shared/ui/atoms/link-thumbnail.test.tsx`, `widgets/bookmark/folder-tree/ui/FolderTree.tsx`, `docs/plans/2026-09-11-cursor-flicker-fix.md`(신규))

  </details>

- `shared` 지금 보고 있는 북마크 폴더를 삭제하면 엉뚱한 "작성 중인 내용이 있어요" 확인창이 한 번 더 뜨던 문제 수정
  <details><summary>배경·구현</summary>

  북마크 폴더 삭제 e2e를 만들다 실측: 삭제 확인을 눌러도 폴더가 바로 사라지지 않고, 저장 안 한 변경사항 확인 모달이 튀어나와 사용자가 그걸 한 번 더 눌러야만 했다(이 페이지엔 저장할 폼 자체가 없다). 원인은 `Alert.tsx`의 `handleConfirm`이 `onConfirm()`을 먼저 실행하고 `close(id)`를 나중에 호출하던 순서였다 — 폴더 삭제 confirm의 `onConfirm`은 동기적으로 같은 경로(`/bookmark`, 쿼리 파라미터만 다름) 네비게이션을 트리거하는데, 그 순간 확인 모달이 아직 "열려있는" 상태라 `useUnsavedChangesGuard`가 "열린 대화상자가 있으니 막는다"고 판단해 이동을 막았다. 막힌 걸 정리하는 로직은 "열린 대화상자 때문이면 조용히 취소한다"는 분기를 갖고 있었지만, 그 로직이 실행되는 시점엔 이미 confirm이 스스로 닫힌 뒤라 그 분기를 타지 못하고 새 확인창을 띄워버렸다. `close(id)`를 `onConfirm()`보다 먼저 호출하도록 순서만 바꿔 해결했다 — confirm의 onConfirm이 같은 경로로 네비게이션하는 유일한 곳(폴더 삭제)이라 다른 흐름엔 영향이 없다.
  (`shared/ui/elements/modal/alert/Alert.tsx`, [PR #76](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/76))

  </details>

- `auth` 로그인 실패 시 서버 원문 에러 메시지가 그대로 노출되던 문제 수정
  <details><summary>배경·구현</summary>

  레포 전체 문서-코드 정합성 감사 중, `error.util.ts`가 "날것의 error.message는 절대 사용자에게 노출하지 않는다"는 정책의 모범 사례로 인용한 `auth.queries.ts`를 실제로 확인해보니, `useLoginMutation`의 401 처리가 정확히 그 정책을 어기고 서버가 내려준 `error.data.message`를 그대로 토스트에 띄우고 있었다. `account.queries.ts`가 이미 올바르게 지키고 있던 패턴(서버 상세를 노출하지 않고 일반 메시지로 감싼다)을 따라, 미사용 상태로 남아있던 `TEXTS.messages.error.loginFailedPasswordMismatch`를 대신 쓰도록 고쳤다.
  (`entities/auth/api/auth.queries.ts`, `shared/utils/error.util.ts`)

  </details>

- `post` 북마크 요청이 실패했을 때 목록 화면의 북마크 상태가 원복되지 않던 문제 수정
  <details><summary>배경·구현</summary>

  좋아요 mutation과 같은 종류의 구멍이었다(바로 아래 `postLikeRollback` 항목 참고) — `useBookmarkPostMutation`도 `onMutate`에서 메인 피드 목록 캐시(`postKeys.listRoot`)를 직접 패치하지만 `onError`는 그 스냅샷을 안 남겨 롤백하지 못했다. 이미 이 파일 안에 있던 폴더별 게시글 캐시(`bookmarkFolderKeys.postsRoot`) 롤백 패턴을 메인 피드 목록에도 똑같이 적용했다. 좋아요 mutation을 고치며 우연히 발견해, 같은 세션에서 이어서 수정했다.
  (`entities/interaction/api/interaction.queries.ts`, `entities/interaction/api/interaction.queries.test.ts`)

  </details>

- `post` 좋아요 요청이 실패했을 때 목록 화면의 좋아요 상태가 원복되지 않던 문제 수정
  <details><summary>배경·구현</summary>

  좋아요 mutation이 낙관적 갱신으로 상세·목록 캐시를 둘 다 즉시 패치하는데(`useLikePostMutation`), 실패 시 롤백(`onError`)은 상세 캐시만 되돌리고 목록 캐시는 되돌리지 않았다. 좋아요 API가 실패해도 목록 화면엔 낙관적으로 뒤집힌 좋아요 상태가 그대로 남아 있었다. 같은 파일의 `useBookmarkPostMutation`이 이미 쓰고 있던 패턴(패치 전 목록 스냅샷을 떠서 `onError`에서 복원)을 그대로 적용했다. e2e 흐름 추가 작업 중 발견했다.
  (`entities/interaction/api/interaction.queries.ts`, `docs/FE-ARCHITECTURE.md`)

  </details>

- `shared` FCM 토큰 등록·해제가 다른 API 요청처럼 액세스 토큰 자동 갱신의 혜택을 받도록 수정
  <details><summary>배경·구현</summary>

  FCM 토큰 등록·해제가 공통 `apiClient`를 거치지 않고 raw `fetch()`로 `/fcm/token`을 직접 호출하고 있었다. 그 결과 로그인 직후처럼 액세스 토큰이 막 만료된 시점에 401이 나도 다른 API 요청과 달리 자동 재시도 없이 조용히 실패했다. `shared/api/fcm.api.ts`를 새로 만들어 다른 엔티티와 같은 3-layer API 규약대로 `apiClient`를 거치게 정리했다. (`shared/api/fcm.api.ts`(신규), `shared/lib/firebase/fcm.ts`, `shared/config/api.ts`)

  </details>

- `shared` 로그인·에러 페이지가 다크 모드에서도 항상 밝은 배경으로 보이던 문제 수정
  <details><summary>배경·구현</summary>

  `AuthLayout`·`ErrorLayout`이 디자인 토큰이 아닌 고정 회색(`bg-gray-50` 등)을 써서 다크 모드에서도 배경이 항상 밝게 보였다. `bg-background`/`text-foreground`/`text-muted-foreground` 토큰으로 교체해 테마를 따라가게 했다. 검색창 단축키 배지(`SearchInput`, 헤더 검색창 `NavbarSearch`)의 하드코딩 회색도 `Kbd` 컴포넌트 기본 톤(`bg-muted`)을 그대로 쓰도록 정리했다. (`shared/ui/layouts/AuthLayout.tsx`, `shared/ui/layouts/ErrorLayout.tsx`, `shared/ui/elements/SearchInput.tsx`, `shared/ui/elements/ImageAttachmentField.tsx`, `widgets/layout/navbar/ui/NavbarSearch.tsx`)

  </details>

- `post` 링크 등록·수정 폼 URL 입력란의 브라우저 자동완성 제안 비활성화
  <details><summary>배경·구현</summary>

  URL 입력란에 포커스하면 브라우저가 폼 자동완성 기록(이전에 제출한 URL들)을 드롭다운으로 제안해 아래 필드를 가렸다. 링크 등록·수정은 매번 새 URL을 붙여넣는 흐름이라 제안이 도움이 되지 않아 `autoComplete="off"`로 끈다. 두 폼이 같은 `name="url"`을 써서 자동완성 기록을 공유하므로 양쪽 모두에 적용했다.
  (`features/post/create/ui/CreatePostForm.tsx`, `features/post/update/ui/UpdatePostForm.tsx`)

  </details>

- `bookmark` 북마크 페이지 제목 폰트 크기를 화면별로 통일(20px)
  <details><summary>배경·구현</summary>

  같은 페이지 안에서 제목 크기가 3가지(모바일 폴더 목록 18px, 모바일 게시글뷰 16px, 데스크톱 20px)로 흩어져 있었다. 실제 브라우저 검증(getComputedStyle)으로 3개 화면 전부 20px로 렌더링되는 것을 확인했다.
  (`pages/bookmark/BookmarkPage.tsx`)

  </details>

- `shared` 빈 상태·로딩 화면의 수직 패딩을 48px로 통일
  <details><summary>배경·구현</summary>

  북마크·댓글 빈 상태와 모바일 폴더 목록 로딩 화면의 수직 패딩이 4종(py-8/10/12/16)으로 흩어져 있었다. 가장 많이 쓰이던 py-12(48px)로 통일했다. 실제로 비어있는 폴더("미분류")에서 브라우저 검증(getComputedStyle)으로 48px 렌더링을 확인했다.
  (`widgets/bookmark/bookmark-post-list/ui/BookmarkPostList.tsx`, `widgets/bookmark/folder-tree/ui/MobileFolderList.tsx`, `widgets/comment/comment-list/ui/CommentList.tsx`)

  </details>

- `post` 카테고리 필터 칩을 활성화한 뒤 마우스를 올리면 색이 바뀌던 문제 수정
  <details><summary>배경·구현</summary>

  범위 필터 칩(북마크한·내가 작성한·나만 볼 수 있는)은 이미 `hover:bg-*` 클래스로 활성 색을 고정해뒀는데, 카테고리 필터 칩(`@디자인` 등)의 `activeClassName`에는 그 클래스가 빠져 있어 활성 상태에서 호버하면 기본 호버 스타일로 되돌아갔다. 같은 파일의 다른 칩들과 동일하게 `hover:bg-primary hover:text-primary-foreground`를 추가했다.
  (`widgets/post/post-list/ui/PostListSearch.tsx`)

  </details>

- `auth` 로그인·회원가입 화면 높이 계산에서 실제 내비게이션 바 높이 대신 고정값(10rem)을 쓰던 문제 수정
  <details><summary>배경·구현</summary>

  `h-[calc(100vh-10rem)]`(160px)로 고정돼 있었는데 실제 내비게이션 바 높이는 `--navbar-height`(64px)라 96px 차이가 있었다. 다른 화면들처럼 `var(--navbar-height)`를 쓰도록 통일했다. 브라우저 검증으로 뷰포트 800px 기준 컨테이너 높이가 736px(800-64)로 정확히 일치하는 것을 확인했다.
  (`pages/auth/LoginPage.tsx`, `features/auth/signup/ui/SignUpForm.tsx`)

  </details>

- `bookmark` 메인 피드에서 북마크를 완전히 제거해도 반응이 없거나 되레 미분류로 옮겨간 것처럼 보이던 문제 수정
  <details><summary>배경·구현</summary>

  사용자가 실제로 재현: 미분류 상태에서 `북마크 제거`를 눌러도 아무 반응이 없어 보였고, 폴더 소속 상태에서 눌러도 완전 삭제가 아니라 미분류로 옮겨간 것처럼 보였다. 원인은 `useBookmarkPostMutation`의 낙관적 갱신이 현재 북마크 상태를 계산할 때 메인 피드 목록 캐시(`postKeys.listRoot`)를 조회만 하고 방향 계산에는 쓰지 않아서였다 — 상세 페이지나 `/bookmark` 페이지를 거치지 않고 메인 피드에서만 조작하면 두 캐시(`postKeys.detail`, `bookmarkFolderKeys.postsRoot`) 모두 비어 있어 항상 "추가" 방향으로 잘못 계산됐다. 서버(토글 API)는 정상적으로 완전 삭제를 처리했지만 잘못된 낙관적 패치가 화면에 남았다. 같은 종류의 방향 계산 로직이 있던 `bookmark-folder.queries.ts`의 `resolveCurrentBookmarkState`에 `postKeys.listRoot` 폴백을 추가하고 export해, `interaction.queries.ts`가 자체 계산 대신 이 함수를 쓰도록 통합했다.
  (`entities/interaction/api/interaction.queries.ts`, `entities/bookmark/folder/api/bookmark-folder.queries.ts`, `entities/interaction/api/interaction.queries.test.ts`, `docs/BOOKMARK.md`, [PR #79](https://github.com/BAECHAN/link-sphere_FE_NEW/pull/79))

  </details>

- `auth` 회원가입 완료 후 이동 경로가 API 엔드포인트 상수에 우연히 의존하고 있던 문제 수정
  <details><summary>배경·구현</summary>

  e2e 시나리오 카탈로그를 조사하다 발견: `useCreateAccountMutation`의 `onSuccess`가 라우트 이동에 `ROUTES_PATHS.AUTH.LOGIN`이 아니라 `API_ENDPOINTS.auth.login`을 쓰고 있었다. 둘 다 `/auth/login`이라 지금까지는 우연히 동작했지만, 같은 네임스페이스의 회원가입 자체가 이미 API `/auth/signup`과 라우트 `/auth/sign-up`으로 갈라져 있어 `API_BASES.auth`가 바뀌면 이 코드만 조용히 깨질 수 있었다. `ROUTES_PATHS.AUTH.LOGIN`으로 교체하고, 착지 URL을 직접 단언하는 `signup.spec.ts`로 이 결합을 고정했다.
  (`entities/auth/api/auth.queries.ts`, `e2e/signup.spec.ts`(신규))

  </details>

### Tests

- `e2e` 게시글 등록, 상세 404, 회원가입, 세션 만료, 북마크 폴더 drill-down(모바일) 흐름 추가
  <details><summary>배경·구현</summary>

  `docs/TESTING.md` §13의 카탈로그를 다시 전수 조사해 14개 후보를 판정한 뒤(채택 4·보류 2·제외 8), 유닛/컴포넌트 테스트로 구조적으로 검증 불가능한 5개 흐름을 추가했다: (1) 게시글 등록 — 응답을 기다리지 않는 이동, 미저장 변경 가드 미발동, 요청 body 검증(원래 함께 만들려던 "in-flight 재조회 취소" 케이스는 `cancelQueries`의 `revert:true` 기본값과 `invalidateQueries`의 후속 활성 재조회가 얽히는 것으로 보이는 상호작용 때문에 e2e·유닛 양쪽에서 안정적으로 재현하지 못해 제외했다 — 별도 조사 필요), (2) 상세 404 — Suspense→ErrorBoundary→replace 체인, (3) 회원가입 — 착지 URL(위 Fixed 항목의 회귀 방지), (4) 세션 만료 — `AuthUtil.isLoggingOut()` 가드가 트리거 에러 자신에게도 적용돼 토스트 없이 조용히 이동하는 실측(계획 당시 예상과 다름), (5) 북마크 폴더 drill-down — 데스크톱에서 전혀 렌더되지 않는 모바일 전용 화면이라 `playwright.config.ts`에 `mobile-chrome`(Pixel 5) project를 신설해 `*.mobile.spec.ts`만 배타적으로 실행하게 했다(전 스펙을 모바일로 재실행하는 방식은 기존 3개 스펙이 데스크톱 뷰포트를 전제로 단언하고 있어 기각). 범위 밖에서 함께 드러난 유일한 완전 미커버 인증 경로(동시 401 → `refreshSubscribers` 큐)는 e2e보다 싼 유닛 1건으로 별도 커버했다.
  (`e2e/post-create.spec.ts`(신규), `e2e/post-detail-not-found.spec.ts`(신규), `e2e/signup.spec.ts`(신규), `e2e/session-expired.spec.ts`(신규), `e2e/bookmark.mobile.spec.ts`(신규), `e2e/mocks/auth.mock.ts`, `e2e/mocks/endpoints.ts`, `playwright.config.ts`, `shared/api/client.test.ts`, `docs/TESTING.md`)

  </details>

### Notes

- BE API 의존: `GET /comment/my` 신규 엔드포인트 필요. **배포 순서: BE 먼저** — 구버전 BE에는 이 경로가 없어 먼저 FE만 배포하면 "내 댓글" 화면 진입 시 404가 뜬다.

## [0.13.0] - 2026-09-06

### Added

- `post` 게시글 목록에 "봇 글 숨기기" 스위치 추가
  <details><summary>배경·구현</summary>

  BE가 봇 계정 명의로 RSS 피드 글을 매일 자동 등록하는 기능을 추가하면서, 원하는
  사용자는 그 글을 숨길 수 있게 했다. 기존 필터 3개(북마크한/내가 작성한/나만 볼
  수 있는)와 달리 칩이 아니라 별도 ON/OFF 스위치로 뒀다 — 기본이 무조건 켜지는
  칩들과 시각적으로 구분하고 싶었고, 기본 OFF(봇 글이 보이는 상태)를 유지해야
  URL에 `filter` 파라미터가 안 붙어 `post.queries.ts`의 낙관적 목록 삽입
  (`unfilteredListPredicate`)이 그대로 동작한다. `shared/ui`에 스위치류 컴포넌트가
  없어 shadcn 공식 레지스트리(`@radix-ui/react-switch`)를 새로 설치해 다른 atom
  13개와 같은 방식(radix 프리미티브 래핑)으로 추가했다.
  (`shared/ui/atoms/switch.tsx`(신규), `PostListSearch.tsx`, `TEXTS.buttons.hideBots`)

  </details>

- `comment` 댓글·답글 등록이 실패하면 입력했던 내용과 이미지가 폼에 복원됨
  <details><summary>배경·구현</summary>

  기존엔 서버 응답을 기다리지 않고 제출 즉시 폼을 비웠는데(낙관적 업데이트가 목록에
  바로 반영되므로), 등록이 실패하면 방금 쓴 내용이 그대로 사라졌다. `reset()`은
  지금처럼 즉시 실행해 비우는 UX는 유지하되, "폼을 닫는" `onSuccess`만 mutate
  콜백으로 미뤘다 — 답글 폼·모바일 바는 `onSuccess`에서 폼 컴포넌트를 언마운트하는데,
  React Query는 뮤테이션이 끝나기 전에 컴포넌트가 언마운트되면 `mutate()`의 스코프
  콜백(`onError` 포함)을 호출하지 않는다. 그 사이 사용자가 새로 입력을 시작했으면
  덮어쓰지 않는다.
  (`features/comment/create/hooks/useCreateComment.ts`)

  </details>

### Notes

- BE API 의존: `GET /post`의 `filter` 파라미터에 `excludeBots` 값 지원 필요.
  배포 순서 무관 — 구버전 BE는 모르는 filter 값을 조용히 무시한다.
- CloudFront WAF `CrossSiteScripting_BODY` 룰 완화(Block→Count)는 AWS 콘솔/CLI로
  적용한 **수동 인프라 변경**이라 이 코드 배포에 포함되지 않는다 — 이미 적용
  완료됐고, 코드는 그와 별개로 WAF 차단 시 안내 UX만 개선한다. `docs/DEPLOY.md`
  "CloudFront WAF (수동 관리)" 절 참고.

### Changed

- `post` 필터 카드 초기화 버튼을 조건이 없어도 항상 눌리게 변경
  <details><summary>배경·구현</summary>

  적용된 조건이 없으면 초기화 버튼을 `disabled`로 막고 `TooltipWrapper`로 이유를
  안내했는데, disabled 버튼은 탭 순서에서 빠져 키보드만 쓰는 사용자는 버튼도 이유도
  볼 수 없었다(`TooltipWrapper.tsx`가 `tabIndex={-1}`로 호버·터치 전용인 것과 맞물린
  구멍). 초기화는 "필터 없는 상태로 만든다"는 멱등한 동작이라 이미 그 상태에서
  눌러도 이상하지 않으므로, disabled 대신 버튼을 항상 활성으로 두고 조건이 없으면
  클릭 핸들러가 조용히 return하도록 바꿨다. `TooltipWrapper` 래핑과 안내 문구
  (`resetDisabledReason`)는 더 이상 필요 없어 제거했다.
  (`PostListSearch.tsx`, `texts.ts`)

  </details>

- `comment` 댓글·답글 본문 길이를 한글 기준 약 2,000자(UTF-8 6,000바이트)로 제한
  <details><summary>배경·구현</summary>

  긴 댓글을 등록하면 CloudFront WAF가 요청 바디 크기(8,192바이트) 초과라는 이유로
  앱에 닿기도 전에 403 HTML을 돌려줬다. 이 응답은 앱 에러 처리를 전혀 타지 않아
  사용자는 이유를 알 수 없었다. WAF의 이 차단은 건드리지 않았다 - 완화를 시도했으나
  대체 크기 제한 룰이 CloudFront Pro 플랜 전용이라 이 계정(Free 플랜)에서 만들 수
  없었고, 차단만 풀면 WAF의 바디 크기 방어가 완전히 사라져 비용·보안 노출이 생기므로
  원복했다(`docs/DECISIONS.md` 참고). 대신 앱이 그 8KB 벽 안쪽에서 여유 있게 동작하도록
  상한을 잡고, WAF 403 대신 앱이 먼저 제출을 막고 이유를 말하도록
  `commentContentFormSchema`(바이트 기준 zod refine)를 작성·수정 폼이 공유하게 했다.
  BE `CommentService.MAX_COMMENT_CONTENT_BYTES`와 반드시 같은 값이어야 한다.

  제출 버튼은 길이 초과로는 비활성화하지 않는다 - 비활성 버튼은 클릭 이벤트 자체가
  안 먹어 제출을 시도해도 안내가 뜨지 않는 문제가 있었다(구현 중 발견). 대신 텍스트
  영역 아래 상시 안내 문구(초과 시에만 표시)로 알리고, 실제 제출은 zod가 막아
  실패 시 토스트를 띄운다.
  (`entities/comment/config/const.ts`의 `MAX_COMMENT_CONTENT_BYTES`,
  `entities/comment/model/comment.schema.ts`의 `commentContentFormSchema`,
  `shared/lib/content/textBytes.ts`(신규))

  </details>

- `comment` 줄바꿈이 많거나 이미지를 여러 장 붙인 댓글이 실제 전송 바이트 기준으로
  WAF 벽을 넘던 문제 수정
  <details><summary>배경·구현</summary>

  위 항목의 `MAX_COMMENT_CONTENT_BYTES` 체크는 `content` 원본 UTF-8 바이트만 잰다.
  하지만 WAF가 실제로 재는 건 `JSON.stringify({content, images})`한 전송 바이트다 -
  JSON 문자열의 `\n`은 `\`+`n` 2바이트로 이스케이프되므로, 짧은 줄이 아주 많은 글은
  원본 바이트로는 상한 밑인데도 전송 시점엔 그보다 훨씬 커진다(실사용자 재현
  사례: 6,000바이트 밑인데 줄바꿈이 대부분이라 실제 전송량이 8,192바이트를 넘음).
  이미지 URL도 마찬가지로 `content` 필드만 보는 기존 체크에 안 잡힌다.

  제출 시점(줄바꿈·이미지 개수와 무관하게 마지막 관문)에 실제 전송될 JSON과 같은
  모양을 만들어 그 바이트를 재는 안전망을 추가했다 - 개행 개수를 세거나 JSON
  문법 오버헤드를 손계산하는 대신, 아직 업로드 전이라 URL을 모르는 이미지는
  추정 길이(Supabase 공개 URL 실측치에 여유를 둔 200바이트)의 자리표시자로 채워
  `JSON.stringify`를 그대로 재현한다. 8,192바이트 벽 대비 약 700바이트 여유(7,500)를
  뒀다. 넘으면 기존과 다른 문구("댓글 용량이 너무 커요")로 안내한다 - 원인이
  글자수가 아니라 줄바꿈·이미지 조합이라 "2,000자" 안내를 재사용하면 부정확하다.
  (`entities/comment/model/estimateCommentPayloadBytes.ts`(신규),
  `entities/comment/config/const.ts`의 `MAX_COMMENT_PAYLOAD_BYTES`,
  `ESTIMATED_IMAGE_URL_BYTES`)

  </details>

- `post` 게시글 검색 필터 영역을 기능별 행으로 재구성
  <details><summary>배경·구현</summary>

  카테고리 칩·범위 필터 칩 3개·봇 글 숨기기 스위치·초기화 버튼이 세로 구분선
  2개만 사이에 두고 한 줄 `flex-wrap`에 평평하게 나열돼 있어, 줄바꿈 위치에 따라
  구분선이 줄 끝/시작에 걸려 그룹 경계 역할을 잃고 초기화 버튼 위치도 매번
  달라졌다. GitHub Issues·Linear의 그룹 구분선 패턴([Baymard — Applied Filters](https://baymard.com/blog/how-to-design-applied-filters):
  적용 필터 개요를 상단에 명확히 두지 않는 사이트가 42%)을 참고해 검색바 → 카테고리 →
  범위 필터 → 봇 숨기기 → "조건 N개 적용 중"+초기화 순으로 행을 나누고, 경계는
  텍스트 라벨 없이 `border-t`만 사용했다. 가로 스크롤은 쓰지 않기로 하고
  (GitLab이 검색 토큰 가로 스크롤에 대해 반복적으로 wrap 요청을 받은 사례),
  모바일에서만 카테고리를 앞 4개로 접고 `+N` 버튼으로 펼치되([Material Design 3
  Chips](https://m3.material.io/components/chips/accessibility) 가이드), 그 값은
  `useState`가 아니라 `categories`·`searchInput`의
  파생값으로 계산해 카테고리 쿼리가 늦게 도착해도 깜빡이지 않게 했다. 카테고리
  칩 라벨에 `@`를 노출해 검색어 토큰(필터가 아님)임을 드러내면서, 선택 판정을
  기존 부분문자열 매칭(`@AI개발` 입력 시 `@AI` 칩이 오탐으로 켜지던 문제)에서
  `parseSearchQuery` 토큰 비교로 바꿨다. "조건 N개" 카운트는 봇 글 숨기기
  (localStorage 개인 설정, 초기화 대상 아님)를 제외하고 URL에 실제 적용된
  값(`searchQuery`) 기준으로 세어, 옛 `?filter=excludeBots` 공유 링크나 타이핑
  중인 미제출 검색어가 잘못 잡히지 않게 했다. `FilterChip`은 모바일 터치 타깃을
  44px로 키우며 shared 컴포넌트 스토리를 신규 추가했다.
  (`PostListSearch.tsx`, `FilterChip.tsx`, `FilterChip.stories.tsx`(신규),
  `texts.ts`, `docs/DECISIONS.md`)

  **배포 후 보정**: 실제로 보니 바깥 여백(`gap`)과 각 줄의 구분선 위쪽 여백
  (`border-t pt-*`)이 겹쳐 경계마다 이중으로 쌓여(약 25~33px) 간격이 과했고,
  색·모양으로 이미 구분되는 UI에 구분선까지 더한 것도 과했다. 후보 3개(여백만
  / 옅은 구분선 / 행동줄 앞에만 구분선)를 실제 색 토큰 그대로 재현한 정적
  Artifact 목업으로 나란히 비교해 선택받은 뒤 반영했다 — "여백만" 채택,
  `border-t` 전부 제거하고 바깥 여백을 `gap-2 md:gap-3`(8/12px)로 줄였다.
  "봇 글 숨기기"는 라벨을 스위치 반대편으로 벌리던 `justify-between`을 버리고
  라벨+스위치를 한 덩어리로 붙였다(`inline-flex gap-2`). 카테고리는 8개뿐이라
  모바일 접기(`+N`/`useToggle`)가 과한 추상화였다고 판단해 제거하고 항상 전부
  노출한다.
  (`PostListSearch.tsx`, `texts.ts`)

  **검색창을 헤더로 통합**: 코드를 추적해보니 데스크톱 헤더(`NavbarSearch`)와
  모바일 헤더 검색(`MobileNavbarSearch`)이 이미 있고, 제출하면 이 필터 카드의
  검색창과 완전히 동일하게 `/post?q=`로 이동해 — 검색창이 2곳에 중복돼 있었다.
  카드에서 검색 입력행(입력창+모바일 "검색" 버튼)을 완전히 제거하고 헤더
  검색만 남겼다. 카테고리 칩의 `@라벨` 토큰 병합 기준을 로컬 미입력 상태
  (`searchInput`)에서 URL(`searchQuery`)로 옮기면서, 범위 필터 칩과 같은 이유로
  (`setSearchParams`가 라우터 `startTransition`에 감싸여 있어 그대로 두면 칩이
  늦게 반응한다) 카테고리 전용 `flushSync` 낙관적 미러(`optimisticCategoryTags`)
  를 새로 추가해 반응성을 유지했다. 부수 효과로 지금까지 씨름하던 모바일
  placeholder 잘림 문제도 이 카드에서는 아예 사라졌다(헤더 검색창은 폭이
  넉넉함). 또한 지난 세션에서 승인했던 모바일 칩 터치 타깃 확대(28px→44px)를
  사용자 확인 후 28px로 되돌렸다 — 데스크톱과 시각적으로 통일하기 위한
  의도적 트레이드오프([WCAG 2.2 SC 2.5.8 Target Size Minimum, AA](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum)의
  24px는 여전히 만족, [SC 2.5.5 Target Size Enhanced, AAA](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced)의
  44px는 포기).
  (`PostListSearch.tsx`, `FilterChip.tsx`, `docs/DECISIONS.md`)

  **재보정**: 이 리팩터링에서 봇 스위치 행의 클래스를 건드리며 바로 위 "여백만"
  보정에서 승인받은 `inline-flex gap-2`(라벨+스위치 한 덩어리)를 의도치 않게
  `justify-between`으로 되돌렸다. `self-end inline-flex gap-2`로 다시 붙여 카드
  오른쪽 끝에 정렬했다. 같은 자리에서 "초기화" 버튼과 우측 세로 라인을 맞춰
  달라는 요청도 받았는데, 실측(Playwright `boundingBox()`)해 보니 ghost 버튼의
  내부 패딩은 텍스트만 안쪽으로 밀 뿐 버튼 박스 우측 끝은 이미 스위치 우측 끝과
  일치했다 — 추가 마진 없이 그대로 두었다.
  (`PostListSearch.tsx`, `docs/DECISIONS.md`)

  **세 번째 조정**: 봇 숨기기·초기화 행이 이미 줄바꿈으로 구분되는데 칩 행과
  동일한 간격까지 있어 카드가 넓어 보인다는 피드백. Artifact 목업으로 두 후보를
  비교해(A: 봇 숨기기↔초기화만 붙임 / B: 범위 필터 칩부터 전부 붙임) B를
  채택했고, 같은 자리에서 모바일 터치 타깃도 44px→28px로 줄이기로 했다(칩과
  동일 높이로 통일 — `FilterChip`이 같은 이유로 이미 28px로 정리된 전례를
  따름). 범위 필터 칩·봇 스위치·초기화 행을 gap 없는 `<div className="flex flex-col">`
  로 묶어 카테고리 칩과의 경계 gap만 바깥 컨테이너에 남겼다.
  (`PostListSearch.tsx`, `docs/DECISIONS.md`)

  **네 번째 조정**: 봇 스위치가 범위 필터 칩에 완전히 붙자 라벨 텍스트
  (`text-sm`, 14px)만 이 카드에서 유일하게 튀어 "폰트가 다르다"는 인상을 줬고,
  칩 영역과의 경계도 다시 필요해졌다. 봇 스위치를 "조건 N개 적용 중 + 초기화"
  행으로 옮겨 왼쪽 끝에 두고(카운트+초기화는 오른쪽으로 묶음 — 초기화가
  지우는 대상이 카운트가 집계하는 조건들이라 짝을 이루고, 봇 숨기기는 애초에
  카운트 계산에서 제외되는 별개 설정이라는 기존 구분과 일치), 세 번째
  조정에서 만든 gap-0 특수 래퍼를 제거해 범위 필터 칩을 다시 카드 최상위
  `flex flex-col`의 직계 자식으로 되돌렸다 — 카테고리 칩·범위 필터 칩·통합
  행 사이가 다시 카드 전체와 같은 `gap-2 md:gap-3`로 균일해지며 경계 문제도
  함께 해결됐다. 라벨은 `text-sm` → `text-xs`(옆 "조건 N개 적용 중"과 동일
  스타일)로 통일했다.
  (`PostListSearch.tsx`, `docs/DECISIONS.md`)

  </details>

- `post` "봇 글 숨기기" 스위치를 URL 파라미터 대신 기기별 localStorage 설정으로 변경
  <details><summary>배경·구현</summary>

  기존엔 `?filter=excludeBots` URL 쿼리가 유일한 저장소라, 홈 로고 클릭·사이드바
  이동처럼 쿼리가 없는 경로로 재진입하면 매번 OFF로 돌아갔다. 로그인 화면의
  "아이디 저장"(`useLogin.ts`)과 같은 성격의 기기별 개인 설정으로 보고 localStorage에
  옮겼다. 다만 스위치(`PostListSearch`)와 목록 조회(`usePostList`)가 형제 컴포넌트라
  `useAppLocalStorage`(다른 탭 전용 동기화)로는 같은 탭 안에서 값이 전달되지 않아,
  `auth.store.ts`의 "zustand + `LocalStorageUtil` 수동 동기화" 선례를 따라 신규
  `useHideBotsStore`를 추가했다. URL의 `filter`(북마크한/내가 작성한/비공개)는 그대로
  두고, `usePostList`가 그 값과 store의 `hideBots`를 합쳐 최종 필터를 만든다 — 옛
  `?filter=excludeBots` 링크가 남아 있어도 그 토큰은 무시한다. 초기화 버튼은 검색어·
  URL 필터만 되돌리고 봇 토글은 건드리지 않는다. store 갱신은 URL 갱신과 달리 라우터의
  `v7_startTransition` 보호를 받지 못해 그대로 두면 토글 때마다 목록이 스켈레톤으로
  떨어지므로, 기존 필터 칩과 같은 flushSync 낙관적 패턴 + `startTransition`으로 감쌌다.
  (`shared/store/hideBots.store.ts`(신규), `shared/config/storage-keys.ts`,
  `usePostList.ts`, `PostListSearch.tsx`)

  </details>

- `infra` PR·배포 파이프라인에 `pnpm check`(type-check·lint·format) 게이트 추가
  <details><summary>배경·구현</summary>

  `pnpm check`는 사람이 수동으로 실행할 때만 돌았다 — pre-commit(`lint-staged`)은
  staged 파일만, pre-push는 테스트만, `deploy.yml`은 테스트+빌드만 검사해 레포
  전체 lint/format을 도는 곳이 하나도 없었다. 그 결과 `eslint.config.js`의 ignore
  패턴(`'dist/**/*'`)이 중첩 경로(`.claude/worktrees/*/dist/`)를 못 잡는 버그를
  아무도 못 봤고, 방치된 Claude 워크트리의 빌드 산출물이 `pnpm check` 결과를 2,370건
  에러로 오염시켰다(실제 소스 문제는 warning 4건뿐이었음). ignore 패턴을 `**/dist/**`
  형태로 고치고, PR CI(`ci.yml`, 신규)와 `deploy.yml` 양쪽에 `pnpm check`를 게이트로
  추가했다. 남은 warning 4건도 원인 해결(누락된 `ImportMetaEnv` 타입 선언, 테스트
  mock의 암시적 `any` 반환)로 없앤 뒤 `--max-warnings 0`을 걸어 재발을 막는다.
  (`eslint.config.js`, `.prettierignore`, `src/vite-env.d.ts`,
  `src/entities/user/api/AuthQueries.test.tsx`,
  `src/features/post/bookmark/ui/FolderSelector.tsx`, `package.json`,
  `.github/workflows/ci.yml`(신규), `.github/workflows/deploy.yml`)

  </details>

- `post` 게시글 상세 상단을 클릭 가능한 "목록으로" 버튼으로 변경
  <details><summary>배경·구현</summary>

  화살표 아이콘만 클릭 가능하고 바로 옆 "Post Details" 제목은 텍스트일 뿐이라,
  사용자가 제목을 눌러보고 반응이 없어 헷갈리는 사례가 있었다. "Post Details"
  제목을 없애고 화살표와 "목록으로" 텍스트를 하나의 버튼으로 합쳐 클릭 가능
  영역을 넓혔다(모바일 44px 터치 타깃 기준 충족). 이동 동작(뒤로가기 이력이
  있으면 이전 화면, 없으면 링크 목록)은 기존 `useGoBack` 그대로 유지했다.
  (`PostDetailPage.tsx`, `texts.ts`)

  </details>

- `bookmark` 폴더 선택 목록에 "내 폴더" 구획 헤더 추가
  <details><summary>배경·구현</summary>

  북마크 버튼을 눌러 여는 폴더 선택 시트(`FolderSelector`)와 데스크탑 사이드바
  (`FolderTree`)에서, 상단 "최근 저장한 폴더" 구획엔 라벨이 있는데 그 아래 본
  목록엔 라벨 없이 바로 이어져 같은 폴더가 위아래에 중복 표시되는 게(의도된 split
  menu 설계) "목록이 깨졌다"로 오인되기 쉬웠다. 본 목록에 "내 폴더" 헤더를 상시
  추가해(폴더 1개 이상일 때, 최근 구획 노출 여부와 무관) 구분을 명확히 했다.
  모바일 폴더 목록 페이지(`MobileFolderList`)엔 이미 같은 헤더가 있어 화면마다
  표기가 갈리던 것도 함께 통일했다. 등록 폼의 `BookmarkFolderPicker`에도 동일 적용.
  (`FolderSelector.tsx`, `FolderTree.tsx`, `BookmarkFolderPicker.tsx`,
  `docs/BOOKMARK.md` §5)

  </details>

- `shared` 클릭 가능한 요소(버튼·메뉴·체크박스 등)의 커서를 pointer로 전역 통일
  <details><summary>배경·구현</summary>

  Tailwind v4 preflight엔 v3에 있던 `button, [role="button"] { cursor: pointer }`가
  없어(버전 확인: 4.1.18) `<button>`이 브라우저 기본 커서를 썼고, 컴포넌트마다
  `cursor-pointer`를 개별로 붙여 대응해왔다(12곳, raw `<button>` 20곳은 그마저도 누락).
  `globals.css`의 `@layer base`에 button·ARIA role 전체를 커버하는 규칙을 한 번
  추가하고, 흩어져 있던 수동 처리를 모두 제거했다. shadcn 기본값(`cursor-default`)이던
  드롭다운 메뉴 항목·셀렉트 옵션도 이번에 pointer로 통일했다(포인터 오버로 자동
  스크롤되는 셀렉트 스크롤 버튼은 클릭 대상이 아니라 제외). 앞으로의 회귀를 막기
  위해 `onClick`만 달린 `div`/`span`을 차단하는 ESLint 룰
  (`custom-a11y/clickable-needs-interactive-element`)도 추가했다.
  (`src/app/globals.css`, `shared/ui/atoms/button.tsx`, `shared/ui/atoms/dropdown-menu.tsx`,
  `shared/ui/atoms/select.tsx`, `eslint.config.js`, 상세 배경은 `docs/DECISIONS.md`
  2026-09-03 항목)

  </details>

### Added

- `bookmark` 게시글 목록에 "최근 열람순" 정렬 옵션 추가
  <details><summary>배경·구현</summary>

  북마크 폴더 목록에 붙인 "최근 저장한 폴더"의 연장선. 정렬 드롭다운에 `viewed`
  옵션을 추가했다 — `VALID_SORTS`/`SORT_LABELS`가 이미 배열 기반이라 `BookmarkPostList`는
  코드 변경 없이 새 값을 그대로 API에 전달한다. BE의 새 `sort=viewed` 값이 필요하다
  (BE `docs/VERSION-COMPATIBILITY.md` 확인 불필요 — 신규 옵션 추가라 하위 호환, 구 BE에서는
  해당 값이 `latest`로 폴백될 뿐 에러 없음).
  (`entities/folder/model/folder.schema.ts`, `pages/bookmark/BookmarkPage.tsx`,
  `shared/config/texts.ts`)

  </details>

- `bookmark` 등록 폼 폴더 선택기에도 "최근 저장한 폴더" 상단 구획 노출
  <details><summary>배경·구현</summary>

  보관함 모달(`FolderSelector`)에만 있던 "최근 저장한 폴더" 상단 구획(§5, split menu)이
  등록 폼(`BookmarkFolderPicker`)에는 없었다. 두 화면이 공통 프레젠테이션 컴포넌트
  (`entities/folder/ui/FolderPickerDialog`, 아래 Changed 항목)를 공유하도록 합치면서
  자동으로 확보됐다 — 노출 조건·개수·스냅샷 규칙은 기존과 동일.
  (`entities/folder/ui/FolderPickerDialog.tsx`(신규),
  `features/post/create/ui/BookmarkFolderPicker.tsx`)

  </details>

### Changed

- `bookmark` 등록 폼 폴더 선택기에 '북마크 안 함' 행 추가 및 미분류 재탭 규칙 통일
  <details><summary>배경·구현</summary>

  등록 폼에는 북마크를 끄는 전용 수단이 없어 '미분류' 행을 다시 탭하는 것이 곧
  해제였는데, 이는 보관함 모달(`FolderSelector`)의 "체크된 미분류 재탭 = no-op"과
  반대라 같은 모양의 UI가 화면마다 다르게 동작했다. 목록 맨 아래에 destructive
  '북마크 안 함' 행을 추가하고 미분류 재탭은 양쪽 모두 no-op으로 통일했다. 이 행은
  조건부로 감추면 탭할 때마다 나타났다 사라져 하단 '확인' 버튼 위치가 흔들리므로
  항상 노출한다. 폴더/미분류 행과 달리 더 고를 게 남지 않는 종결 동작이라(보관함
  모달의 '북마크 제거' 행과 동일한 성격) 누르면 선택을 비우고 바로 모달을 닫는다.
  함께, 두 화면이 각자 들고 있던 폴더 목록 다이얼로그 마크업을 공통 프레젠테이션
  컴포넌트로 합치고 저장 동작만 콜백으로 주입하도록 바꿨다(보관함 모달의 즉시 저장·
  토스트·행별 스피너 동작은 그대로). 이 과정에서 보관함 모달의 폴더 행에도 모바일
  최소 터치 높이(44px)를 등록 폼과 동일하게 맞춰, 보관함 모달의 모바일 행 높이가
  조금 커졌다.
  (`entities/folder/ui/FolderPickerDialog.tsx`(신규),
  `features/post/bookmark/ui/FolderSelector.tsx`,
  `features/post/create/ui/BookmarkFolderPicker.tsx`,
  `features/post/bookmark/hooks/useBookmarkFolders.ts`, `docs/BOOKMARK.md`)

  </details>

### Fixed

- `auth` 보호 라우트로 이동시키는 로그인 모달이 로그인 성공 후 안 닫히고 X·ESC도 무반응이던 문제 수정
  <details><summary>배경·구현</summary>

  사이드바 Bookmark·Submit처럼 인증이 필요한 페이지로 이동시키는 `useProtectedNavigate`
  경로에서, 로그인 성공 후 모달이 닫히지 않고 X·ESC·배경 클릭도 전혀 반응하지 않는다는
  보고가 들어와 운영서버에서 Playwright로 재현했다. 원인은 두 가지가 겹쳐 있었다.

  ① `useProtectedNavigate`의 `onSuccess`가 `navigate(to)`(push)로 원래 가려던 페이지로
  이동시키는데, 로그인 모달을 여는 `open()`도 push라 모달 엔트리 바로 위에 새 엔트리가
  쌓인다. 뒤이어 `close()`가 부르는 `navigate(-1)`은 그 새 엔트리에서 한 칸 뒤인 모달
  엔트리 자기 자신으로 되돌아가버려, 모달이 닫히기는커녕 같은 위치로 재확정된다.
  `location.key`가 처음 열었을 때와 같은 값으로 귀결되다 보니 `useHistoryOverlay`의
  `backSentRef` 재무장 effect가 "변화 없음"으로 판단해 실행되지 않고, 이후 `close()`를
  아무리 불러도 첫 줄에서 조용히 return — X·ESC·backdrop이 전부 죽는다.
  `ProtectedRoute.tsx`가 이미 쓰던 `{ replace: true }`로 통일해 모달 엔트리를 아예
  대체하도록 고쳤다.

  ② 로컬 재현 중 두 번째 버그를 추가로 발견했다: `LoginModal`의 로그인 성공 effect가
  `setOnSuccess(undefined)`를 부르면 zustand 구독으로 리렌더가 한 번 더 일어나는데, 그
  재실행 시점엔 `onSuccess`가 이미 비워진 뒤라 원래 안 타야 할 `close()` 분기로 잘못
  빠졌다. `handledSuccessRef`로 모달이 열려있는 한 주기당 분기를 한 번만 태우도록 막았다.

  onSuccess가 없는 경로(Navbar 로그인 버튼 등)는 기존 `close()` 로직 그대로라 영향 없다.
  (`entities/user/hooks/useProtectedNavigate.ts`, `features/auth/login/ui/LoginModal.tsx`)

  </details>

- `bookmark` "최근 열람순" 정렬이 방금 본 글을 반영하지 않고 새로고침해야만 보이던 문제
  <details><summary>배경·구현</summary>

  게시글 상세 조회가 BE `post_views`를 갱신해도(정렬 기준 데이터가 바뀌어도), 북마크
  목록의 `sort=viewed` 쿼리는 완전히 별개 캐시 키라 그 갱신을 알 방법이 없었다.
  React Query 기본 `staleTime`(3분) 안에서는 캐시를 그대로 서빙해 방금 본 글이 목록에
  반영되지 않고, 캐시가 초기화되는 강제 새로고침을 해야만 제대로 보였다.
  `PostDetailPage`가 게시글 상세를 보여줄 때마다 `folderInvalidateQueries.postsRoot()`를
  호출해 북마크 목록 캐시를 무효화하도록 했다 — 같은 패턴(폭넓은 무효화)을 이미
  `handleBookmarkToggleSuccess` 등 다른 cross-invalidation 지점에서도 쓰고 있다.
  (`pages/post/PostDetailPage.tsx`)

  </details>

- `bookmark` 게시글 삭제 후 북마크 페이지에서 폴더 카운트가 옛 값으로 남던 문제 수정
  <details><summary>배경·구현</summary>

  북마크된 게시글을 삭제하고 북마크 페이지로 이동하면, 새로고침 전까지 폴더의 게시글 개수와
  "최근 저장한 폴더" 구획이 삭제 전 값 그대로 보였다. 원인은 BE·React Query 무효화가 아니라
  `useRecentFolders`의 스냅샷 방식 — 세션 중 순서를 고정하려던 의도(split menu 공간기억)가
  `Folder` 객체 전체(카운트 포함)를 얼렸고, 스냅샷 시점도 `isLoading`(캐시가 없을 때만
  true) 기준이라 재방문 시 stale 캐시로 곧장 확정돼버려 뒤이은 refetch 결과가 반영되지
  않았다. 스냅샷 대상을 폴더 id 목록만으로 좁히고(순서는 고정, 값은 매 렌더 최신 `folders`에서
  재조회), 스냅샷 시점을 `isFetching`이 꺼지는 순간(재검증 완료 후)으로 옮겼다. 더불어
  `useDeletePostMutation`에만 없던 낙관적 폴더 카운트 감소를 다른 북마크 변경 mutation과
  동일한 패턴으로 추가해, invalidate 응답을 기다리는 동안의 순간적인 stale 노출도 없앴다.
  (`entities/folder/model/useRecentFolders.ts`,
  `widgets/bookmark/folder-tree/FolderTree.tsx`,
  `widgets/bookmark/folder-tree/MobileFolderList.tsx`,
  `features/post/bookmark/ui/FolderSelector.tsx`, `entities/post/api/post.queries.ts`)

  </details>

- `comment` 게시글 상세 화면에서 스크롤 중 댓글 작성 폼이 화면에 들고 날 때마다 본문이
  한 번씩 밀리던 문제 수정
  <details><summary>배경·구현</summary>

  데스크톱 전용 "댓글쓰기로 이동" 플로팅 버튼(`ScrollToCommentFormButton`)이
  `CommentList`의 실제 콘텐츠(댓글 목록 등)와 같은 `space-y-6` 형제 목록 안에서
  조건부 마운트되고 있었다. Tailwind v4의 `space-y-6`는 `:where(& > :not(:last-child))`
  선택자로 마진을 주는데, 이 선택자는 화면에 실제로 보이는지와 무관하게 DOM 순서만으로
  "마지막 자식"을 판단한다. 이 버튼은 `position: fixed`라 화면에는 안 보이지만 DOM에는
  실재하므로, 스크롤에 따라 마운트/언마운트될 때마다 그 앞의 댓글 목록이 "마지막 자식"인지
  아닌지가 바뀌면서 `margin-block-end: 24px`가 붙었다 떨어졌다 했다. 그 결과 페이지
  전체 높이가 스크롤 중 24px씩 흔들렸고, 사용자가 페이지 하단 근처에 있을 때 이 흔들림이
  일어나면 브라우저가 스크롤 위치를 새 문서 높이에 맞춰 보정하면서 본문이 살짝 밀리는
  것처럼 보였다 — 레이아웃 시프트가 아니라 스크롤 위치 보정이라 Chrome DevTools의
  Layout Shift 감지에는 잡히지 않았다. 실 배포 사이트에서 댓글 수가 다른 두 글로 각각
  재현하고 Chromium·Firefox(재현) / WebKit(미재현)까지 교차 확인해 메커니즘을 특정했다.
  같은 문제가 있던 모바일 전용 `MobileCommentBar`와 함께 `space-y-6` 형제 목록 밖으로
  옮겨 근본 원인을 제거했다. (`widgets/comment/comment-list/ui/CommentList.tsx`)

  </details>

- `infra` 게시글 상세 화면 폰트 preload 목록에 SemiBold(굵기 600) 누락 보완
  <details><summary>배경·구현</summary>

  이전 폰트 서빙 최적화(0.12.0 `Fixed` 항목 참고)가 실제 쓰는 굵기를
  400/500/600/700(Regular/Medium/SemiBold/Bold)이라고 명시했음에도, `index.html`
  preload 목록에는 Regular/Medium/Bold 세 개만 있고 SemiBold가 빠져 있었다.
  `font-semibold`가 필요한 시점(댓글 섹션 "댓글" 헤딩 등)에야 뒤늦게 요청되어
  `font-display: swap`으로 폴백 폰트가 잠깐 보이는 원인이 될 수 있었다. 위 댓글
  영역 레이아웃 시프트 조사 과정에서 발견한 별개의 이슈로, 다른 세 굵기와 같은
  preload `<link>`를 추가해 문서화된 의도와 실제 구현을 맞췄다. (`index.html`)

  </details>

- `comment` 댓글 수정 폼 미리보기에서 썸네일 로드 실패 시 깨진 이미지 아이콘 노출
  <details><summary>배경·구현</summary>

  게시글 카드·댓글 목록의 링크 썸네일은 공통 `LinkThumbnail`을 써서 로드 실패 시
  영역째 감추는데, 댓글 수정 폼(`CommentEditForm`)의 미리보기만 raw `<img>`를 직접
  렌더해 `onError` 폴백이 없었다. 외부 CDN이 핫링크를 차단하는 이미지(나무위키 등)를
  만나면 브라우저 기본 깨진 아이콘이 그대로 보였다. 다른 두 곳과 동일하게
  `LinkThumbnail`을 쓰도록 교체했다(`referrerPolicy="no-referrer"`·https 치환도
  함께 적용됨). (`CommentEditForm.tsx`)

  </details>

- `comment` 짧은 댓글도 태그·특수문자가 섞이면 원인 불명의 403으로 막히던 문제
  <details><summary>배경·구현</summary>

  기존 댓글 길이 제한(6,000바이트)을 훨씬 밑도는 짧은 댓글인데도 403 HTML이
  뜨는 재현 사례가 들어왔다. curl로 프로덕션에 직접 이분 탐색해보니 크기와
  무관했고, CloudFront WAF `AWSManagedRulesCommonRuleSet` > `CrossSiteScripting_BODY`
  룰의 오탐이었다 — `<META>` 태그 하나, 심지어
  `React에서 <Button onClick={x}>를 쓰면 됩니다` 같은 정상적인 개발 댓글까지
  XSS로 오판해 차단했다(CloudWatch
  `BlockedRequests` 지표로 확정). `POST /post`(게시글 등록)도 동일 조건에서
  막혀 댓글만의 문제가 아니었다.
  룰의 오탐이었다 — `<META>` 태그 하나, 심지어 `React에서 <Button onClick={x}>를 쓰면 됩니다` 같은 정상적인 개발 댓글까지 XSS로 오판해 차단했다(CloudWatch `BlockedRequests` 지표로 확정). `POST /post`(게시글 등록)도 동일 조건에서 막혀 댓글만의 문제가 아니었다.

  FE 전체에 `dangerouslySetInnerHTML`·마크다운 라이브러리·HTML sanitizer가 없어
  (댓글은 `MarkdownContent.tsx`가 HTML 문자열을 만들지 않는 자체 파서로 React
  엘리먼트를 직접 조립) 이 룰이 막던 실질 위험이 거의 없다고 보고, WAF의
  `CrossSiteScripting_BODY`만 Block에서 Count로 내렸다(`SizeRestrictions_BODY`
  등 나머지 룰은 그대로 유지 — 레포에 코드로 없는 수동 인프라 변경이라 코드
  배포와 무관하게 즉시 반영됨, `docs/DEPLOY.md`의 "CloudFront WAF" 절 참고).

  그와 별개로, WAF가 어떤 이유로든 앱보다 먼저 요청을 막았을 때(403 + 비-JSON
  HTML 응답 — 우리 앱의 403은 항상 JSON이라 이 조합은 WAF 차단의 안전한 신호로
  쓸 수 있다) 일반 "서버 오류가 발생했어요" 대신 전용 안내가 뜨도록 `EDGE_BLOCKED`
  에러 코드를 신설했다. 게시글 등록처럼 `meta.errorMessage`를 쓰는 mutation이
  이 원인을 삼키지 않도록, 전역 에러 핸들러에서 `errorMessage` 우선순위보다
  앞에 두었다.
  (`shared/config/error-code.ts`의 `EDGE_BLOCKED`, `shared/api/client.ts`,
  `shared/lib/react-query/config/queryClient.ts`, `docs/DECISIONS.md`
  2026-09-06 "크기가 아니라 WAF의 XSS 탐지 룰이 근본 원인이었다" 항목)

  </details>

- `common` PWA manifest 아이콘이 실제 파일 위치와 달라 404
  <details><summary>배경·구현</summary>

  `site.webmanifest`가 아이콘을 `/android-chrome-*.png`(루트)로 참조했는데 실제
  파일은 `public/favicons/` 아래에 있어 브라우저가 아이콘을 못 찾았다. 같은
  디렉토리의 `firebase-messaging-sw.js`는 이미 `/favicons/...`로 올바르게
  참조 중이라 그 경로에 맞춰 수정했다. (`public/favicons/site.webmanifest`)

  </details>

## [0.12.0] - 2026-08-13

### Added

- `comment` 작성 폼에 취소 버튼, 데스크톱에 플로팅 "댓글 작성" 버튼 추가
  <details><summary>배경·구현</summary>

  ① 답글·수정 폼과 달리 목록 맨 위에 항상 떠 있는 최상위 댓글 작성 폼에는 취소 버튼이
  없었다. 이 폼은 답글처럼 "닫히지" 않으므로, 입력 중이던 텍스트·이미지를 즉시 지우는
  용도의 취소 버튼을 추가했다(지울 내용이 있을 때만 노출, 확인 없이 즉시 초기화 — 답글
  취소와 동일한 방식). ② 데스크톱에서 댓글이 길어 작성 폼이 스크롤로 화면 밖에 나가면
  다시 위로 스크롤해야 했던 문제를, 게시글 목록의 `ScrollToTop`과 동일한 자리(우측 하단
  플로팅 버튼)에 "댓글 작성"으로 이동하는 버튼을 추가해 해결했다. 두 컴포넌트는 쓰이는
  페이지가 겹치지 않아(`ScrollToTop`은 상세 페이지에서 꺼짐) 자리 충돌이 없다. 클릭하면
  스크롤만 하지 않고 텍스트영역까지 포커스돼 바로 타이핑할 수 있다(포커스는
  `CommentForm`에 `forwardRef`+`useImperativeHandle`로 노출, `preventScroll: true`로
  브라우저 자동 스크롤과 충돌하지 않게 했다). ③ 댓글 미리보기가 입력 즉시 항상 펼쳐져
  화면을 많이 차지하던 것을 모바일 기본 접힘으로 바꾸고(데스크톱은 기존처럼 항상 펼침),
  펼침/접힘 토글 버튼도 헤더 줄 전체가 클릭 영역이 되도록 넓혔다.
  (`features/comment/create/ui/CommentForm.tsx`,
  `features/comment/create/ui/ScrollToCommentFormButton.tsx`(신규),
  `widgets/comment/comment-list/ui/CommentList.tsx`, `widgets/layout/navbar/ui/Navbar.tsx`,
  `shared/config/texts.ts`)

  </details>

- `auth` 회원가입 화면 이메일·닉네임 실시간 중복확인
  <details><summary>배경·구현</summary>

  지금까지는 가입 버튼을 눌러 409를 받아야만 중복 여부를 알 수 있었다. 마이페이지 닉네임
  중복확인(`useUpdateProfile.ts`)과 동일한 디바운스(500ms)·취소·상태머신 형태를 이메일에도
  함께 쓸 수 있도록 일반화한 `useAvailabilityCheck` 훅을 새로 만들어 적용했다. 형식이
  유효한 값에만 서버를 호출하고, 조회 자체가 실패(네트워크 오류 등)하면 확인됐다고 속이지
  않고 조용히 idle로 남아 제출을 막지 않는다 — 실제 중복이면 제출 시점에 서버가 409로 다시
  막아준다. 이메일 중복 시에는 로그인 페이지 링크를 함께 보여준다. BE에 새로 생긴
  `GET /auth/email-availability`와, 비로그인도 쓸 수 있게 확장된
  `GET /auth/account/nickname-availability`가 필요하다(BE `docs/VERSION-COMPATIBILITY.md`
  참고). (`features/auth/signup/hooks/useAvailabilityCheck.ts`,
  `features/auth/signup/hooks/useSignUp.ts`, `features/auth/signup/ui/SignUpForm.tsx`,
  `entities/user/api/auth.api.ts`)

  </details>

- `bookmark` 폴더 목록에 "최근 저장한 폴더" 상단 구획 추가 (split menu 방식)
  <details><summary>배경·구현</summary>

  폴더 순서를 고정할지 최근 사용순으로 올릴지 반복되던 고민에 대한 결론. [Sears &
  Shneiderman(1994)](https://dl.acm.org/doi/10.1145/174630.174632)의 split menu
  연구를 따라, 최근에 저장한 폴더 최대 3개를 상단에 별도로 보여주되 아래 본 목록
  순서는 절대 바꾸지 않는다(위치가 계속 바뀌는 전체 재정렬 방식은 [MS Office의
  개인화 메뉴](https://learn.microsoft.com/en-us/archive/blogs/jensenh/the-end-of-personalized-menus)가
  예측 불가능성 때문에 Office 12(2007)에서 기본값이 꺼진 선례가 있어 기각). 상단
  폴더도 아래 본 목록에서 빼지 않고 그대로 중복 표시한다 — 빼면 본 목록의 나머지 위치가
  흔들려 공간기억이 깨지기 때문. 노출 조건은 폴더 6개 이상 + 저장 이력 있는 폴더 3개
  이상일 때만, 모달이 열려 있는 동안(또는 페이지 방문 동안)은 스냅샷을 고정해 재정렬
  애니메이션이 없다. BE의 새 `FolderResponse.lastUsedAt` 필드가 필요하다(BE
  `docs/VERSION-COMPATIBILITY.md` 확인 불필요 — nullable 추가 필드라 하위 호환, 구
  BE에서도 상단 구획만 안 뜰 뿐 정상 동작). (`entities/folder/model/useRecentFolders.ts`,
  `features/post/bookmark/ui/FolderSelector.tsx`,
  `widgets/bookmark/folder-tree/FolderTree.tsx`,
  `widgets/bookmark/folder-tree/MobileFolderList.tsx`)

  </details>

- `post` 등록 폼에서 북마크 폴더 선택 가능
  <details><summary>배경·구현</summary>

  지금까지는 등록 후 목록에서 방금 올린 카드를 찾아 북마크 버튼을 다시 눌러야 했다.
  카테고리 선택 아래에 북마크 필드를 추가해, 탭하면 `FolderSelector`와 같은
  모달(데스크탑)/바텀시트(모바일) 선택기가 뜬다. 다만 여기는 "지연 선택"이다 — 행을
  탭해도 즉시 저장하지 않고 폼의 `bookmark`/`folderIds` 값만 바꾸고, 실제 북마크 생성은
  등록 제출(`POST /post`) 한 번에 BE가 함께 처리한다 — BE API 의존, BE 먼저 배포 필요
  (구 BE는 `bookmark`/`folderIds` 필드를 조용히 무시해 등록은 되지만 북마크만 안 생김).
  모바일 바텀시트 전환 className은 `FolderSelector`에서 처음 쓰인 패턴을
  `SheetDialogContent` 공통 컴포넌트로 추출해 재사용했다. 아무 폴더도 고르지 않으면
  기존과 동일하게 북마크가 생기지 않는다. (`features/post/create/ui/BookmarkFolderPicker.tsx`
  (신규), `shared/ui/elements/modal/SheetDialogContent.tsx`(신규),
  `features/post/bookmark/ui/FolderSelector.tsx`, `features/post/create/hooks/useCreatePost.ts`,
  `entities/post/model/post.schema.ts`, `entities/post/api/post.queries.ts`)

  </details>

### Fixed

- `bookmark` "최근 저장한 폴더"와 본 목록 사이 구분선이 없어 붙어 보이던 문제
  <details><summary>배경·구현</summary>

  최근 구획 시작 지점(라벨 위)에만 구분선이 있고 끝나는 지점엔 없어서, 같은 폴더가 최근
  구획 마지막 행과 본 목록 첫 행으로 바로 이어져 목록이 깨진 것처럼 보였다. 데스크탑
  사이드바(`FolderTree.tsx`)엔 이미 있던 닫는 구분선을 `FolderSelector.tsx`에 똑같이
  추가했다 — 이 컴포넌트는 모바일 바텀시트·데스크탑 모달이 같은 리스트 마크업을 공유해
  두 환경 모두에 영향이 있었다. (`features/post/bookmark/ui/FolderSelector.tsx`)

  </details>

- `post` 등록 직후 피드로 이동해도 새 글이 바로 보이지 않던 문제
  <details><summary>배경·구현</summary>

  `useCreatePost.onSubmit`이 등록 요청 완료를 기다리지 않고 즉시 피드로 `navigate`하는
  기존 fire-and-forget 흐름 자체는 유지했지만, 그 타이밍 때문에 피드의 목록 쿼리가 등록
  요청과 경합해 완료 전 상태로 먼저 fetch를 시작해버렸다. `invalidateQueries`만으로는
  이미 그 시점에 진행 중이던 fetch가 나중에 응답하며 갱신을 덮어써 새 글이 다시 사라지는
  경우까지 있었다 — 등록 응답이 오면 진행 중이던 목록 fetch를 먼저 취소한 뒤, 필터
  없는(전체) 목록 캐시 맨 앞에 새 글을 직접 꽂아 넣도록 했다. 페이지네이션 오프셋이
  실제로는 한 칸씩 밀리므로, 이미 캐시된 다음 페이지들과 겹쳐 카드가 중복 렌더링되는 걸
  막기 위해 page 0만 남기고 나머지는 버려 다음 스크롤 때 서버에서 새로 받는다.
  (`entities/post/api/post.queries.ts`, `entities/post/model/post.schema.ts`)

  </details>

- `post` 모바일 좁은 화면에서 등록/수정 진행 배지가 두 줄로 개행되던 문제
  <details><summary>배경·구현</summary>

  상단바 우측(메뉴·검색·테마·프로필과 한 줄)에 공간이 부족한 게 근본 원인이라
  `whitespace-nowrap`만 붙이면 이번엔 가로 스크롤이 생겼다. 상단바 배지를 없애고, 같은
  진행 상태를 완료 토스트(`포스트를 생성했어요.` 등)와 동일한 자리인 하단 토스트로 옮겨
  폭 제약 자체를 없앴다 — 진행→완료가 한 자리에서 이어진다(위치 정책은
  `shared/lib/toast/toast.ts` 참고, 알림 종류로 위치를 정하므로 데스크톱도 동일하게
  이동). 500ms 지연·400ms 최소 노출 등 기존 타이밍은 그대로 유지했다.
  (`shared/ui/elements/PostMutationLoadingToast.tsx`(신규, `PostMutationLoadingBadge.tsx`
  대체), `shared/lib/toast/toast.ts`, `app/App.tsx`, `widgets/layout/navbar/ui/Navbar.tsx`)

  </details>

- `comment` 이미지 첨부 시 취소·등록 버튼이 허공에 떠 보이던 문제
  <details><summary>배경·구현</summary>

  댓글 작성/수정 폼에서 이미지 첨부 영역과 버튼을 한 줄
  (`flex items-center justify-between`)에 나란히 두고 있어, 썸네일이 쌓여 그 줄의 높이가
  늘어나면 버튼만 수직 중앙에 그대로 남아 어색해 보였다. 이미지 첨부/미리보기를 독립된
  줄로, 취소·등록 버튼을 그 아래 우측 정렬된 별도 줄로 분리해 이미지 개수와 무관하게
  버튼 위치가 항상 고정되도록 했다. `ImageAttachmentField` 자체는 그대로 두고 두 폼의
  바깥 wrapper만 손봤다. (`features/comment/create/ui/CommentForm.tsx`,
  `features/comment/update/ui/CommentEditForm.tsx`)

  </details>

- `shared` 모바일 폭에서 폼 검증 메시지가 라벨과 겹쳐 잘려 보이던 문제
  <details><summary>배경·구현</summary>

  회원가입·로그인·마이페이지 닉네임 수정 폼에서, `FormField.tsx`의 `messageInLabelRow`
  레이아웃(라벨 옆에 `truncate` 적용)이 원인이었다. 라벨과 줄을 나누지 않고 입력창 아래
  자기 줄 전체를 쓰는 기존 레이아웃(줄바꿈 허용, `truncate` 없음)으로 통일해 잘림을
  없앴다. 메시지가 나타날 때 아래 요소가 밀리는 레이아웃 시프트는 감수하기로 했다 —
  자리를 상시 확보해두면 평소(메시지 없음) 상태에서 폼 전체 간격이 넓어 보이는 부작용이
  더 크다고 판단했다. `messageInLabelRow` prop과 분기는 이 변경으로 호출처가 0곳이 돼
  함께 제거했다. (`shared/ui/elements/form/_base/FormField.tsx`,
  `shared/ui/elements/form/FormInput.tsx`, `shared/ui/elements/form/FormInputPassword.tsx`,
  `features/auth/profile/ui/UpdateProfileForm.tsx`)

  </details>

- `auth` 회원가입 닉네임 입력이 uncontrolled로 시작해 경고가 뜨던 문제
  <details><summary>배경·구현</summary>

  `useSignUp.ts`의 기본값 객체가 실제 필드명(`nickname`)이 아닌 `name`이라는 존재하지
  않는 키를 쓰고 있어, 닉네임 입력이 `undefined`로 시작한 뒤 첫 타이핑에서야 값이 생겨
  controlled로 바뀌었다(React 경고 발생). (`features/auth/signup/hooks/useSignUp.ts`)

  </details>

- `auth` 가입 실패 시 서버발 에러가 아니면 아무 안내 없이 조용히 실패하던 문제
  <details><summary>배경·구현</summary>

  네트워크 오류·CORS 실패 등의 경우, `useCreateAccountMutation`의 `onError`가
  `error instanceof ApiError` 안에서만 토스트를 띄우고 있어, 그 조건을 벗어나는 에러는
  버튼만 다시 활성화되고 사용자에게 아무 피드백이 없었다. `useUpdateAccountMutation`과
  동일하게 `else` 분기로 일반 실패 메시지를 띄우도록 맞췄다.
  (`entities/user/api/auth.queries.ts`)

  </details>

- `auth` 닉네임이 중복인데 "이메일 중복" 문구가 잘못 뜨던 문제
  <details><summary>배경·구현</summary>

  BE가 이메일·닉네임 중복을 모두 같은 409(`DUPLICATE_MEMBER`)로 응답해 FE가 status만
  보고 무조건 "이메일로 가입된 계정이 존재해요" 문구를 띄우고 있었다. BE가 새로 분리한
  `DUPLICATE_NICKNAME` 코드를 받아 이미 있던 `TEXTS.messages.error.nicknameDuplicate`
  문구로 분기했다(BE `docs/VERSION-COMPATIBILITY.md` 참고). (`shared/config/error-code.ts`,
  `entities/user/api/auth.queries.ts`)

  </details>

- `comment` 작성창이 있는 화면에서 가로 스크롤이 생기던 문제
  <details><summary>배경·구현</summary>

  모바일 좁은 화면에서, 댓글 드래그앤드롭 판정 영역이 점선 박스보다 사방
  72px(`-inset-18`) 넓은 채로 `pointer-events`만 토글되며 평소에도 항상 DOM에 남아 있어,
  페이지 좌우 패딩을 넘어서는 약 56px가 뷰포트 밖으로 삐져나와 문서 전체를 가로로 밀었다.
  이 오버레이를 드래그 중일 때만 마운트하고, 확장 폭도 좌우는 페이지 패딩만큼으로
  좁혔다(상하 72px는 유지). 함께 `CommentItem`의 작성자 영역에 `min-w-0`·닉네임 말줄임을
  추가하고 이미지 첨부 미리보기가 긴 이미지로 인해 폭을 밀어내지 않도록 손봤다.
  (`features/comment/create/ui/CommentForm.tsx`,
  `features/comment/update/ui/CommentEditForm.tsx`,
  `widgets/comment/comment-list/ui/CommentItem.tsx`,
  `shared/ui/elements/ImageAttachmentField.tsx`)

  </details>

- `post` URL 앞뒤·중간 공백이 있으면 등록·수정이 항상 실패하던 문제
  <details><summary>배경·구현</summary>

  입력 검증에 쓰는 `zod .url()`(브라우저 `URL` 파서)은 공백이 섞인 URL도 유효하다고
  통과시키지만, BE `SafeUrlValidator`가 쓰는 `java.net.URI`는 RFC 2396 엄격 파서라 생
  공백을 거부해 400으로 떨어졌다. 제출 직전 브라우저 표준과 동일한 방식으로 URL을
  정리한다 — 앞뒤 공백 제거, 내부 공백은 `%20`으로 인코딩. 한글 등 다른 문자는 그대로
  둔다(전면 정규화는 한글 URL을 퍼센트 인코딩으로 바꿔 저장값을 훼손하므로 채택하지
  않음). (`shared/utils/url.util.ts`, `features/post/create/hooks/useCreatePost.ts`,
  `features/post/update/hooks/useUpdatePost.ts`)

  </details>

- `shared` 닉네임 입력 중 ESC를 누르면 모달과 함께 배경 페이지도 이동하던 문제
  <details><summary>배경·구현</summary>

  프로필 수정 모달에서 닉네임 입력 중(특히 한글 조합 중) ESC를 누르면 모달만 닫히지
  않고 배경 페이지까지 뒤로 이동해버렸다. 마이페이지·로그인 모달·이미지뷰어·모바일
  사이드바는 열림 상태를 히스토리 엔트리로 관리해 닫을 때 `navigate(-1)`을 한 번만
  보내야 하는데(`useHistoryOverlay`), 이 `navigate(-1)`은 popstate를 거쳐 비동기로
  반영된다. 그 사이에 ESC keydown이 한 번 더 들어오면(한글 등 IME 조합 중 ESC는
  브라우저가 조합 취소분과 실제 Escape로 keydown을 두 번 보낼 수 있다) 아직 갱신되지
  않은 `isOpen` 가드를 통과해 `navigate(-1)`이 두 번 나가 히스토리를 한 칸 더 소모했다.
  엔트리별로 back을 한 번만 보내도록 래치를 추가하고, 공유 `Dialog` 컴포넌트에는 IME
  조합 중 ESC를 무시하는 가드를 더해 원인 자체도 함께 줄였다. 이 컴포넌트를 쓰는 모든
  다이얼로그(마이페이지·로그인모달·이미지뷰어·Alert)에 한 번에 적용된다.
  (`shared/hooks/useHistoryOverlay.ts`, `shared/ui/atoms/dialog.tsx`)

  </details>

- `user` 프로필 변경이 댓글·게시글의 작성자 정보에 반영되지 않던 문제
  <details><summary>배경·구현</summary>

  프로필(닉네임·이미지) 변경이 포스트 상세의 댓글·글 작성자 정보와 북마크 폴더 게시글
  카드에 반영되지 않았다. 댓글·게시글의 작성자 정보는 BE가 매 요청 `members` 테이블에서
  조인해 내려주므로(스냅샷 컬럼도 서버 캐시도 없음) 재조회만 하면 바로 최신값이 온다.
  그런데 프로필 저장 성공 핸들러(`handleAccountUpdateSuccess`)가 포스트 목록 캐시만
  무효화하고 있어, 댓글 목록·포스트 상세·폴더별 게시글 캐시는 갱신되지 않은 채로 남아
  새로고침 전까지 이전 닉네임·아바타가 계속 보였다. 작성자 정보가 비정규화되어 실려오는
  캐시(포스트 목록+상세, 댓글 목록, 폴더별 게시글)를 모두 무효화하도록 변경했다.
  (`entities/user/api/auth.keys.ts`)

  </details>

- `shared` 비활성 버튼 이유 툴팁이 Tab 포커스로 열리고 깜빡이던 문제
  <details><summary>배경·구현</summary>

  프로필 수정에서 닉네임을 입력하는 동안 저장 버튼 위에 마우스를 올려두면 겪는
  문제였다. 포커스로도 여는 것은 Radix `TooltipTrigger`에 `onFocus` 오픈이 내장돼 있어
  트리거를 포커스 불가(`tabIndex={-1}`)로 만드는 것 외엔 끄는 방법이 없었다(키보드만
  쓰는 사용자는 이 이유를 볼 수 없게 되는 트레이드오프를 감수). 깜빡임은 Radix가 아니라
  우리 조건부 렌더(`content` 유무로 `<TooltipContent>`를 언마운트→재마운트)가
  원인이었다 — 열려 있는 동안은 호버 시작 시점의 문구를 고정하고, 닫힌 뒤에만 최신값을
  반영한다. 추가로, 마우스가 저장 버튼 위에 그대로 있어도 같은 폼의 다른 입력창(닉네임
  등)에 실제로 타이핑하면(포커스 이탈이 아니라 입력(`input`) 이벤트 기준) 즉시 닫는다.
  시간이 지난다고 저절로 다시 뜨지는 않는다 — Radix는 포인터가 트리거를 실제로
  벗어났다가 다시 들어와야만 "새로 진입"으로 인식해 다시 열기를 시도하므로, 마우스를
  뺐다가 다시 넣어야만 최신 이유로 다시 뜬다. (`shared/ui/elements/TooltipWrapper.tsx`)

  </details>

- `shared` 비활성 버튼에 `cursor-not-allowed`가 일부 상황에서 안 뜨던 문제
  <details><summary>배경·구현</summary>

  게시글 등록·수정, 댓글 등록·수정, 프로필 저장 버튼 5곳 모두에서 발생했다. 버튼이
  `disabled:pointer-events-none`이라 비활성 버튼 자신은 마우스 이벤트를 안 받고 부모
  `TooltipWrapper`의 `<span>`으로 넘기는데, 그 span의 `cursor-not-allowed`가 "보여줄
  이유(`content`)가 있는지"로 결정되고 있었다. 로딩 중·형식 오류 등 의도적으로 툴팁을
  안 보여주는 disabled 사유에서는 `content`가 `null`이라 커서도 같이 빠졌다. `disabled`
  여부를 별도 필수 prop으로 받아 커서는 그 값으로, 툴팁 표시 여부는 `content`로
  독립적으로 판단하도록 분리했다. (`shared/ui/elements/TooltipWrapper.tsx`, 호출부 5곳)

  </details>

- `shared` 모바일에서 이탈 확인 모달이 사이드바·댓글 입력바 뒤에 가려지던 문제
  <details><summary>배경·구현</summary>

  사이드바 드로어나 댓글 입력바가 열린 상태로 페이지를 벗어나려 하면 이탈 확인 모달이
  그 뒤에 가려 버튼을 누를 수 없었다. 공용 `Dialog`(오버레이·콘텐츠 모두 `z-50`)가
  사이드바 드로어(`z-55`/`z-60`)나 확장된 `MobileCommentBar`(`z-55`)보다 낮아 역전돼
  있었다. `Dialog`를 고정 UI 사다리 최상단인 `z-70`으로 올리고, `Dialog` 안에서 함께
  쓰이는 포털 팝오버(tooltip·dropdown-menu·select, 기존 `z-50`)는 `z-80`으로 올려 모달
  뒤에 숨지 않도록 했다. 사다리 전체는 `.claude/skills/responsive-ux/SKILL.md`에
  문서화했다. (`shared/ui/atoms/dialog.tsx`, `shared/ui/atoms/tooltip.tsx`,
  `shared/ui/atoms/dropdown-menu.tsx`, `shared/ui/atoms/select.tsx`)

  </details>

### Changed

- `auth` 프로필 저장 버튼의 중복 안내 툴팁 제거
  <details><summary>배경·구현</summary>

  "닉네임을 확인하고 있어요." 툴팁 제거 — 닉네임 형식(정규식) 오류는 이미 입력창 라벨
  옆에 에러 메시지로 보이고, 서버 중복 확인이 300ms 넘게 걸릴 때만 같은 자리에 "확인
  중..."이 뜬다(`nicknameStatusText`, 빨리 끝나는 대부분의 경우엔 깜빡이지 않도록 지연
  표시). 툴팁이 같은 정보를 중복으로 알려주고 있어 제거하고, "변경한 내용이 없어요."만
  남겼다. (`features/auth/profile/ui/UpdateProfileForm.tsx`, `shared/config/texts.ts`)

  </details>

- `comment` 수정 폼을 등록 폼과 동일한 구조로 전면 마이그레이션
  <details><summary>배경·구현</summary>

  `CommentEditForm`을 댓글 등록 폼과 동일한 구조(React Hook Form + `<form>`)로
  전환했다. 기존엔 유일하게 `useState` + 수동 dirty 비교 + `<div>`(진짜 `<form>` 아님)
  구조라, ⌘+Enter 저장이 없었고 TooltipWrapper의 "같은 폼의 다른 입력창에 타이핑하면
  억제" 로직도 `closest('form')`이 못 찾아 적용되지 않았다. `CommentItem.tsx`가 훅을
  호출해 12개 prop을 내려주던 구조도 답글 폼처럼 컴포넌트가 자기 훅을 직접 호출하는
  형태로 바꿔, `isEditing` 로컬 boolean만 남기고 나머지는 마운트가 곧 "편집 시작"이
  되도록 정리했다. 이제 댓글 등록과 완전히 동일하게 ⌘+Enter(및 그 힌트 뱃지), 빈 상태
  스크롤+테두리 강조, hover 이유 툴팁이 전부 동작한다.
  (`features/comment/update/hooks/useUpdateComment.ts`,
  `features/comment/update/ui/CommentEditForm.tsx`,
  `widgets/comment/comment-list/ui/CommentItem.tsx`)

  </details>

- `comment` 모바일 화면의 답글 들여쓰기·터치 타깃 개선
  <details><summary>배경·구현</summary>

  답글이 `ml-8` 고정 들여쓰기로 좁은 화면에서 본문 폭이 지나치게 좁아지던 문제를
  모바일에서 들여쓰기를 줄이고 좌측 스레드 라인으로 대체해 완화했다(데스크톱은 기존
  그대로). 좋아요·답글·수정·삭제 버튼이 44px 터치 타깃 기준에 못 미치던 것도
  모바일에서만 히트 영역을 넓혔다. 겸사겸사 `useIsMobile`의 초기값이 항상 `false`로
  시작해 모바일에서 첫 렌더에 데스크톱 UI가 잠깐 보였다 바뀌던 깜빡임도 lazy init으로
  없앴다. (`widgets/comment/comment-list/ui/CommentItem.tsx`,
  `features/comment/like/ui/LikeCommentButton.tsx`, `shared/hooks/useIsMobile.ts`)

  </details>

- `comment` 게시글 상세 댓글 섹션의 중복 헤딩·구분선 정리
  <details><summary>배경·구현</summary>

  페이지가 그리는 영어 `Comments` 헤딩과 댓글 위젯이 그리는 한글 `댓글` 헤딩이 같은
  자리에 겹쳐 렌더돼 라벨이 두 줄로 보였다. 위젯이 자기 섹션 헤딩을 소유하도록 페이지
  쪽 헤딩을 제거하고, 남은 헤딩에 답글·삭제된 톰스톤까지 포함한 전체 댓글 수를
  표시했다. 댓글 작성 폼 아래 구분선은 폼이 실제로 렌더되는 데스크톱에서만 그려지도록
  해, 폼이 하단 sticky 바로 빠지는 모바일에서 헤딩 바로 밑에 혼자 남던 구분선도 함께
  없앴다. (`pages/post/PostDetailPage.tsx`, `widgets/comment/comment-list/ui/CommentList.tsx`,
  `shared/config/texts.ts`)

  </details>

## [0.11.0] - 2026-08-10

### Added

- 게시글 등록/수정, 댓글·답글 작성, 댓글 수정 중 저장하지 않은 내용이 있으면 페이지 이탈
  시 확인 모달로 한 번 막는다. 새로고침·탭 닫기는 브라우저 기본 경고를 띄운다. 상세 페이지에
  댓글·답글·수정 폼이 동시에 여러 개 열릴 수 있어 react-router가 지원하는 단일 blocker로는
  폼별 감지가 불가능했고, 전역 dirty 키 레지스트리(`useUnsavedChanges`) + 루트 레이아웃의
  단일 가드(`useUnsavedChangesGuard`) 구조로 해결했다.
  (`shared/store/unsavedChanges.store.ts`, `shared/hooks/useUnsavedChanges*.ts`)
- **댓글 이미지 첨부 버튼·드래그앤드롭 추가, 최대 5장 제한** — 기존엔 텍스트영역에
  붙여넣기(Ctrl+V)로만 이미지를 첨부할 수 있어 모바일에서는 사실상 쓸 수 없었다.
  붙여넣기·첨부 버튼·드래그앤드롭 세 경로가 모두 같은 진입점(`addFiles`)을 거치며 개수·
  크기 검증을 공유한다. (`shared/hooks/useImageAttachments.ts`(구 `useImagePaste.ts`),
  `shared/ui/elements/ImageAttachmentField.tsx`, `entities/comment/config/const.ts`)
- **라이트박스(이미지 확대 뷰어)에 이전/다음 네비게이션 추가** — 댓글에 이미지가 여러 장
  붙을 수 있게 된 만큼, 화살표 버튼·좌우 방향키·`N / M` 인디케이터로 한 댓글 안의 이미지를
  넘겨 볼 수 있다. 아바타 확대 등 기존 단일 이미지 호출부는 그대로 동작한다(하위호환).
  (`shared/ui/elements/modal/image-viewer/imageViewer.store.ts`,
  `shared/ui/elements/modal/image-viewer/ImageViewer.tsx`,
  `shared/ui/elements/MarkdownContent.tsx`)
- **비활성 버튼에 이유 툴팁 표시** — 게시글 수정, 프로필 저장, 댓글 등록/수정 버튼이 눌리지
  않을 때 마우스 호버 시 이유(변경 없음, 닉네임 확인 중, 내용 없음 등)를 알려준다. 유효성
  에러처럼 이미 화면에 표시되는 이유는 중복이라 제외했다. `TooltipWrapper`는
  `pointerType === 'touch'`일 때 Radix 툴팁이 열리지 않는 한계가 있어, 터치로 탭하면 같은
  이유를 토스트로 대신 보여준다. (`shared/ui/elements/TooltipWrapper.tsx`,
  `features/post/update/ui/UpdatePostForm.tsx`,
  `features/auth/profile/ui/UpdateProfileForm.tsx`,
  `features/comment/update/ui/CommentEditForm.tsx`)

### Changed

- **댓글 이미지 붙여넣기 크기 상한을 10MB에서 30MB(SVG·GIF는 15MB)로 통일** — 붙여넣기만
  10MB 하드코딩이었고 실제 업로드 검증(`resizeImage.ts`)은 30/15MB라 기준이 어긋나 있었다.
  전 경로가 `getImageFileSizeError()` 하나로 통일된다. 어차피 클라이언트에서 1024px 이하로
  리사이즈해 업로드하므로 저장 용량에는 영향이 없다. (`shared/hooks/useImageAttachments.ts`)
- **댓글 이미지 화질 상한을 1024px에서 1600px로 상향** — 원본을 저장하지 않는 구조라 이
  값이 곧 영구 화질 상한이다. 레티나 디스플레이에서 라이트박스로 확대했을 때 스크린샷
  속 글자를 더 잘 알아볼 수 있게 됐다. (`entities/upload/api/upload.api.ts`)
- **댓글 등록 버튼을 빈 상태에서 비활성으로 전환** — 기존엔 빈 상태로 눌러야만 에러가 뜨고,
  그 메시지가 텍스트영역 아래 끼어들며 레이아웃이 밀렸다(이미지 첨부 시 사라지며 다시 밀림).
  버튼을 처음부터 비활성으로 두고 이유는 툴팁/토스트로 보여주는 방식으로 바꿔 시프트를
  없앴다. ⌘+Enter 제출 경로의 검증 실패도 `setError` 대신 토스트로 알리며, 메인 댓글창인지
  답글창인지에 따라 문구가 갈린다(토스트가 화면 상단에 고정돼 있어 텍스트영역 위치와
  분리돼 있다). 그래서 실패 시 그 폼을 화면 중앙으로 스크롤하고 텍스트영역 테두리를 잠깐
  `aria-invalid` 상태(회색→destructive)로 바꿔, 답글창이 여러 개 열려 있어도 정확히 어느 폼인지
  보여준다.
  (`features/comment/create/ui/CommentForm.tsx`,
  `features/comment/create/hooks/useCreateComment.ts`)

### Fixed

- **게시글 수정 버튼을 누르면 로딩 표시가 나타났다가 거의 즉시 사라져 화면이 깜빡이던
  문제** — 낙관적 업데이트 때문이 아니라, 같은 수정 동작에 지연·최소 노출 시간이 서로
  다른(또는 없는) 인디케이터 3개가 동시에 반응하고 있었다. 네비바 배지와 수정 폼 버튼은
  아무 타이밍 가드가 없어 API 응답이 빠르면 그대로 번쩍였고, 카드 오버레이는 지연만 있고
  최소 노출이 없어 응답이 딱 지연 시간대(300~600ms)일 때만 짧게 스쳤다. 수정 폼은 제출
  즉시 목록으로 벗어나므로 pending UI(버튼 라벨·입력 disabled)를 아예 없앴고, 네비바
  배지와 카드 오버레이는 지연·최소 노출을 공용 상수(`LOADING_INDICATOR_DELAY_MS`,
  `LOADING_INDICATOR_MIN_DURATION_MS`)로 통일했다. 배지는 최소 노출 구간 막바지에
  등록/수정 카운트가 엇갈려 라벨이 뒤바뀌는 것을 막기 위해 진행 중 라벨을 고정(latch)했다.
  (`shared/config/const.ts`, `shared/ui/elements/PostMutationLoadingBadge.tsx`,
  `widgets/post/post-card/hooks/usePostCard.ts`, `features/post/update/ui/UpdatePostForm.tsx`)
- **게시글 수정이 끝나도 등록과 달리 완료를 알려주는 토스트가 없던 문제** — 수정은
  제출 즉시 목록으로 이탈하는 논블로킹 설계라(커밋 917a578, URL 변경 시 재크롤링·AI
  재분석으로 응답이 늦어질 수 있어 폼에서 기다리지 않는다) 네비바 배지가 유일한 진행
  신호였는데, 라우터 트리에서 목록 화면이 수정 화면과 다른 레이아웃 그룹(`AppShellLayout`
  인스턴스가 별도)에 속해 화면 전환 시 배지가 통째로 리마운트되며 짧은 요청은 놓칠 수
  있었다. `useCreatePostMutation`에는 이미 있던 `meta.successMessage` 패턴을 그대로
  적용해 `useUpdatePostMutation`에도 완료 토스트를 추가했다 — 토스트는 라우터 트리
  바깥(`App.tsx`)에 떠 있어 이 리마운트와 무관하게 항상 뜬다.
  (`entities/post/api/post.queries.ts`, `shared/config/texts.ts`)
- **댓글 답글 작성·프로필 저장에서도 게시글 수정과 같은 패턴의 깜빡임이 있던 문제** —
  둘 다 같은 논블로킹 설계(제출 즉시 폼/모달을 닫고 백그라운드로 요청)를 쓰는데, 닫히는
  화면 쪽에 남아있던 pending 라벨·disabled 처리가 잠깐 그려졌다 사라졌다. 답글 폼은
  `onSuccess`로 접히는 게 곧 폼 언마운트라 `전송 중...` 라벨이 노출됐고, 프로필 모달은
  Radix Dialog의 종료 애니메이션(약 150~300ms) 동안 폼이 DOM에 남아 있어 `저장 중...`이
  더 뚜렷하게 보였다. 두 곳 다 pending UI를 제거했다. 같은 원인으로 게시글 등록 폼에도
  동일한 죽은 분기가 있었는데(`replace` 네비게이션이 동기 처리라 현재는 화면에 안
  보이지만) 같은 이유로 함께 제거했다. (`features/comment/create/ui/CommentForm.tsx`,
  `features/comment/create/hooks/useCreateComment.ts`,
  `features/auth/profile/ui/UpdateProfileForm.tsx`, `features/post/create/ui/CreatePostForm.tsx`)
- **네비바 배지가 게시글 등록·수정이 흔한 응답 속도(약 300~500ms)일 때 목록 화면 도착
  직후 잠깐 떴다 사라지는 것처럼 보이던 문제** — 배지는 지연 없이 즉시 뜨도록 만들어져
  있었는데, 이는 당시 배지가 유일한 완료 확인 수단이었기 때문이다. 이번에 등록·수정 모두
  완료 토스트를 갖추면서 그 전제가 사라졌다. 처음엔 카드 오버레이와 같은 300ms 지연을
  넣었는데, 이 값이 흔한 요청 속도의 경계값과 겹쳐 여전히 눈에 띄어 500ms로 늘렸다(카드
  오버레이는 목적이 달라 300ms 그대로 유지, 그래서 공용 상수 대신 배지 전용
  `BADGE_DELAY_MS`를 뒀다). 참고로 수정 화면 자체도 목록과 다른 라우터 레이아웃
  그룹이라 화면 전환마다 배지가 리마운트되는데(격리된 재현 테스트로 확인: 인스턴스가
  매번 새로 생성됨), 그 덕에 지연은 이미 "목록 도착 시점" 기준으로 정확히 재고 있었다 —
  문제는 기준 시점이 아니라 임계값 자체였다. 500ms를 넘는 요청만 뜬 뒤 최소 400ms
  유지된다. (`shared/ui/elements/PostMutationLoadingBadge.tsx`)
- **모바일 사이드바 드로어가 열린 상태에서 로그인 없이 보호된 메뉴(북마크 등)를 누르면,
  로그인 모달이 뜨자마자 자기 스스로 닫혀버리던 문제** — 메뉴 클릭 핸들러가 드로어를
  닫는 `navigate(-1)`(비동기)과 로그인 모달을 여는 `navigate(push)`(동기)를 같은 틱에
  연달아 호출하고 있었다. 동기 push가 먼저 반영된 뒤 뒤늦게 처리된 비동기 `-1`이 방금
  push한 로그인모달 엔트리를 엉뚱하게 pop해, 모달이 열리자마자 닫히는 것처럼 보였다.
  두 네비게이션 모두 새 위치로 이동하므로 드로어는 어차피 자연히 닫혀 — 레이스를 만드는
  드로어의 `navigate(-1)` 호출을 제거했다. (`widgets/layout/sidebar/ui/Sidebar.tsx`)
- **마우스 뒤로가기(옆면) 버튼을 한 번만 눌러도 모달이 닫히면서 페이지가 예상보다 더
  멀리 이동해버리던 문제** — 그 클릭이 브라우저 내비게이션뿐 아니라 페이지에도
  `pointerdown` 이벤트를 발생시키는데, 클릭 좌표가 다이얼로그 바깥이라 Radix Dialog의
  "바깥 클릭 시 닫기"가 이를 오인해 `navigate(-1)`을 먼저 실행했다. 그 직후 브라우저의
  실제 back navigation이 또 한 번 겹쳐, 클릭 한 번이 히스토리를 두 단계 소모했다.
  공유 `Dialog` 컴포넌트에서 뒤로가기/앞으로가기 버튼(`button === 3 || 4`)으로 인한
  바깥 클릭은 무시하도록 고쳐, 이 컴포넌트를 쓰는 모든 다이얼로그(Alert·이미지뷰어·
  마이페이지·로그인모달)에 한 번에 적용된다. (`shared/ui/atoms/dialog.tsx`)
- **삭제 확인 등 Alert/Confirm 모달을 띄운 채 뒤로가기를 누르면, 모달은 열린 채로 배경
  페이지만 다른 곳으로 바뀌던 문제** — Alert/Confirm은 의도적으로 히스토리에 묶지 않았는데
  (아래 Changed 항목 참고), 그 결과 어떤 네비게이션에도 반응하지 않게 됐다. 상세페이지에서
  삭제 확인을 띄우고 뒤로가기를 누르면 목록 페이지가 배경으로 바뀐 채 모달만 계속 떠 있는
  형태로 재현됐다. 모달이 열렸던 경로를 벗어나면(pathname 변경) 취소로 간주해 닫도록
  고쳤다. (`shared/ui/elements/modal/alert/Alert.tsx`)
- **위 수정 이후에도 삭제 확인 등 Alert/Confirm이 열린 채로 뒤로가기를 누르면 모달만
  닫혀야 할 자리에서 페이지 자체가 목록 등으로 이동해버리던 문제** — 앞선 수정은 이동이
  끝난 뒤에야 Alert가 닫히는 사후 처리였을 뿐, 이동 자체를 막지는 못했다. 페이지 이동
  없이 모달만 취소되는 T1 오버레이와 동작이 달라 보였다. react-router는 앱 전체에서
  `useBlocker`를 하나만 평가하는데, 이미 `useUnsavedChangesGuard`가 그 자리를 쓰고
  있어 그 blocker를 확장했다 — Alert/Confirm이 열려 있으면 네비게이션을 막고, 막힌
  시점에 열려 있던 Alert를 취소 처리한 뒤(`alert.store.ts`의 `cancelAlert`) 이동을
  취소한다. 로그아웃·세션만료로 인한 강제 리다이렉트는 이 체크보다 먼저 통과시켜 갇히지
  않도록 순서를 잡았다.
  (`shared/hooks/useUnsavedChangesGuard.ts`,
  `shared/ui/elements/modal/alert/{Alert.tsx,alert.store.ts}`)
- **글쓰기 등록 후 뒤로가기를 누르면 방금 제출을 끝낸 빈 폼으로 되돌아가던 문제** —
  제출 성공 시 목록으로 `navigate()`(PUSH)해 히스토리가 `목록 → 글쓰기 → 목록`으로
  쌓였다. `replace: true`로 폼 엔트리를 결과 화면으로 대체해 뒤로가기가 폼을 건너뛴다.
  같은 이유로 수정 화면에 링크로 직접 진입해 저장한 뒤 뒤로가기하는 경우도 함께 고쳤다.
  (`features/post/create/hooks/useCreatePost.ts`, `shared/hooks/useGoBack.ts`)
- **이미지 뷰어(라이트박스)에서 스크린리더 이용자에게 모달 용도가 전달되지 않던 문제** —
  `DialogContent`에 `DialogDescription`이 없어 개발 콘솔에도 Radix의 "Missing
  Description" 경고가 계속 떴다. sr-only `DialogDescription`을 추가해 닫는 방법을
  안내하고 경고도 함께 없앴다.
  (`shared/ui/elements/modal/image-viewer/ImageViewer.tsx`, `shared/config/texts.ts`)
- **라우트에서 예상치 못한 에러가 터지면 react-router의 원본 에러 화면(영어 "Unexpected
  Application Error!" + `error.message` + 전체 스택 트레이스)이 프로덕션에서도 그대로
  노출되던 문제** — 아무 라우트도 `errorElement`를 선언하지 않아, 라우트 트리 안에서
  던져진 에러(`RootLayout` 자신의 렌더 실패 포함)가 앱 자체의 에러 폴백보다 먼저
  react-router의 내장 기본 화면으로 샜다. 루트 라우트에 전용 에러 경계
  (`RouteErrorBoundary`)를 추가해 이 앱 스타일의 안내 화면으로 대체하고, `UserFacingError`가
  아닌 이상 날것의 `error.message`는 노출하지 않는다(기존 `auth.queries.ts`의 정책과
  동일하게 통일). 부수적으로, lazy 라우트 청크 로드 실패 시 자동 새로고침으로 복구하는
  기존 로직도 같은 이유로 지금까지 도달 불가능했는데 이번에 함께 살아났다.
  (`app/routes/RouteErrorBoundary.tsx`, `shared/ui/elements/AppErrorFallback.tsx`,
  `shared/utils/error.util.ts`)
- **게시글/댓글 링크 미리보기 썸네일이 브라우저 기본 깨진 이미지 아이콘으로 보이던 문제**
  — 원인을 조사해보니 두 가지가 섞여 있었다. (1) 일부 CDN(예: 네이버 blogthumb)이
  요청의 Referer로 우리 도메인이 노출되면 핫링크로 간주해 403을 반환했다 — 이미지
  요소에 `referrerPolicy="no-referrer"`를 붙여 Referer를 아예 보내지 않게 하면
  정상 응답한다. (2) 원본 사이트가 이미지를 이미 삭제했거나 무효화한 경우(예: namu.wiki)는
  어떤 헤더로도 복구할 수 없어, 로드 실패 시 썸네일 영역을 통째로 숨기도록 했다(폴백은
  `ogImage`가 애초에 없는 게시글과 동일한 모습이 된다). 두 컴포넌트가 동일한 마크업을
  복제하고 있어 신규 공통 컴포넌트로 추출했다.
  (`shared/ui/atoms/link-thumbnail.tsx`, `widgets/post/post-card/ui/PostCard.tsx`,
  `widgets/comment/comment-list/ui/CommentItem.tsx`)
- **HTTPS 페이지인 /post 목록에서 Mixed Content 콘솔 경고가 뜨던 문제** — 크롤링
  대상 사이트가 `og:image`를 http URL로 내리는 경우가 있어, 그 값을 검증 없이 그대로
  `<img src>`에 썼다. 브라우저가 어차피 https로 자동 업그레이드해 로딩 자체는 되고
  있었지만, 렌더링 직전 http를 https로 치환해 경고를 없앴다(신규 크롤링 건은 BE에서도
  저장 전에 정규화). (`shared/ui/atoms/link-thumbnail.tsx`)
- **이미지 라이트박스·로그인 모달·마이페이지 패널·모바일 사이드바 드로어를 열면 배경
  메인 스크롤이 최상단으로 튀던 문제** — 이 오버레이들은 뒤로가기로 자연스럽게 닫히도록
  히스토리 엔트리를 push해서 여는데(`useHistoryOverlay`), `<ScrollRestoration/>`이 이
  PUSH를 새 페이지 이동으로 보고 `window.scrollTo(0, 0)`을 실행했다. 오버레이를 여는
  모든 navigate 호출에 `preventScrollReset: true`를 추가해 배경 위치를 그대로 유지한다.
  (`shared/hooks/useHistoryOverlay.ts`, `shared/lib/router/navigation.ts`,
  `shared/ui/elements/MarkdownContent.tsx`, `entities/user/api/auth.queries.ts`)
- **mermaid.js 등에서 내보낸 SVG를 댓글에 첨부하면 미리보기에 안 보이던 문제** — 루트
  `<svg>`가 `width="100%"`고 `height`가 없는 경우, `<img src="blob:...">`로 불러올 때
  브라우저가 퍼센트 너비의 기준을 찾지 못해 intrinsic 크기를 못 구해 렌더링 자체가
  안 됐다(인라인 SVG나 새 탭 직접 열기는 문제없음 — `<img>` 태그로 불러올 때만 생기는
  잘 알려진 제약). 첨부 시점에 SVG를 파싱해 `viewBox`로부터 절대 `width`/`height`를
  계산해 주입한다. (`shared/lib/image/resizeImage.ts`)

### Changed

- **모바일 사이드바·마이페이지·이미지뷰어·로그인 모달을 뒤로가기로 닫을 수 있도록 변경** —
  기존에는 이 오버레이들이 zustand `isOpen` 불리언일 뿐 히스토리에 없어서, 열어둔 채
  뒤로가기를 누르면 오버레이가 닫히는 대신 페이지가 통째로 바뀌었다. 열 때
  `location.state`에 히스토리 엔트리를 push하는 공통 훅(`useHistoryOverlay`)으로
  옮겨 뒤로가기가 오버레이 하나만 자연스럽게 닫도록 했다(Navbar 모바일 검색 패널이 이미
  쓰던 패턴을 일반화). Alert/Confirm·토스트 등 한 번의 결정만 받고 사라지는 것은 대상에서
  제외했다 — 설계 배경은 `docs/DECISIONS.md` 참고.
  (`shared/hooks/useHistoryOverlay.ts`,
  `shared/store/{sidebar,mypage,loginModal,imageViewer}.store.ts`,
  `app/routes/ProtectedRoute.tsx`)
- **페이지 하단 여백을 16px에서 48px(데스크톱 64px)로 확대** — 상세 페이지에서 마지막
  댓글과 답글 폼이 화면 끝·하단 탭바에 붙어 답답했다. 여백을 한 곳에서 관리하는 기존
  구조를 유지하기 위해 댓글 영역이 아닌 전역 레이아웃에서 조정했다.
  (`app/layouts/app-layout/AppLayout.tsx`)
- **댓글 이미지 드롭존을 폼 영역에 정확히 올려야만 반응하던 것을 완화** — 뷰포트 어디로든
  파일을 드래그해 들어오는 순간 현재 열려 있는 모든 댓글 폼의 드롭존 오버레이가 동시에
  뜨고(실제 드랍은 각 폼 영역만 인식), 실제 드랍 판정 영역도 보이는 점선 박스보다 사방
  72px 넓게 잡아 정확히 겨냥하지 않아도 인식되게 했다. `position: absolute` + `z-index`로
  확장 레이어를 얹었는데, `position` 없는 형제 요소(미리보기 박스·버튼 줄)는 음수
  마진만으로는 페인트 순서상 그 위를 덮어버려 히트 영역이 무력화되는 문제가 있어
  z-index로 명시적으로 이겼다. (`shared/hooks/useImageAttachments.ts`,
  `features/comment/create/ui/CommentForm.tsx`,
  `features/comment/update/ui/CommentEditForm.tsx`)
- **이미지첨부 버튼 클릭 영역을 32px에서 44px(iOS/Android 최소 터치 타겟 기준)로 확대,
  문구를 GitHub 스타일로 통합** — 기존엔 패딩 없는 raw 버튼이라 클릭 영역이 텍스트
  줄 높이 정도였다. 같은 줄의 취소/저장 버튼과 같은 `Button` 아톰으로 교체하고,
  GitHub 첨부 버튼처럼 화면 폭에 따라 "이미지 첨부 0/5"(좁은 화면) ↔ "클릭·드래그·
  붙여넣기로 이미지 첨부 0/5"(넓은 화면)로 전환되는 라벨을 추가해 버튼을 몰라도
  드래그·붙여넣기가 된다는 걸 알 수 있게 했다. (`shared/ui/elements/ImageAttachmentField.tsx`,
  `shared/config/texts.ts`)
- **댓글 수정 모드에서도 좋아요·답글·수정·삭제 버튼 줄이 그대로 보이던 것을 수정 중엔
  숨김** — 게시글 수정이 이미 따르던 "수정 중엔 다른 액션 진입점을 노출하지 않는다"는
  원칙(전용 페이지로 이동해 다른 액션이 아예 화면에 없음)과 맞춰, 인라인 수정인 댓글도
  같은 원칙을 조건부 렌더링으로 적용했다. (`widgets/comment/comment-list/ui/CommentItem.tsx`)

## [0.10.0] - 2026-08-04

### Changed

- **게시글 카드의 제목 노출을 2줄에서 3줄로 늘림** — 데스크톱 3단 그리드 기준 2줄에는 한글
  약 28자만 들어가 대부분의 제목이 말줄임표로 잘렸다. 3줄로 늘려 노출 글자 수를 약 42자로
  키웠다. (`widgets/post/post-card/ui/PostCard.tsx`)

### Fixed

- **상세페이지에서도 게시글 제목이 2줄로 잘려 전문을 볼 방법이 없던 문제** — 상세 화면
  전용 `isDetail` 플래그가 본문 설명의 줄 제한만 해제하고 제목에는 적용되지 않았다. 제목도
  상세페이지에서는 클램프를 해제해 전문을 그대로 보여준다. (`PostCard.tsx`)

### Added

- 댓글에 첨부한 이미지를 클릭하면 화면에 꽉 차게 확대해서 볼 수 있는 라이트박스를 추가.
  기존에는 첨부 이미지가 `max-h-60`으로 잘려 표시되고 클릭해도 반응이 없어, 세로로 긴
  스크린샷 등은 내용을 확인할 방법이 없었다. 배경 클릭·ESC·닫기 버튼으로 닫을 수 있다.
  (`shared/ui/elements/modal/image-viewer/`, `MarkdownContent.tsx`)
- 게시글 카드·댓글의 작성자 프로필 사진을 클릭하면 위 라이트박스로 원본 크기 확대해서
  볼 수 있도록 `UserAvatar`에 `zoomable` prop을 추가. 목록 썸네일은 계속 리사이즈된
  이미지를 쓰고 확대 시에만 원본 URL을 넘긴다. 네비바·마이페이지 아바타는 각각 드롭다운
  메뉴·파일 선택창을 여는 기존 클릭 동작을 그대로 두기 위해 이번 확대 대상에서 제외했다.
  (`entities/user/ui/UserAvatar.tsx`)
- 마이페이지 프로필 수정 시 닉네임 타이핑을 멈추면(500ms 디바운스) 중복 여부를 미리 조회해
  사용 가능하면 "사용 가능한 닉네임이에요", 다른 사람이 쓰는 중이면 인라인 오류를 보여준다
  (BE 새 엔드포인트: `GET /auth/account/nickname-availability`). 디바운스가 정착하지
  않았거나 검사가 진행 중이면 저장 버튼이 비활성 상태로 그려져, 검사 결과를 기다리지 않고
  누른 클릭이 애초에 통과하지 않는다. (`useUpdateProfile`, `authApi.checkNicknameAvailability`)

### Changed

- **마이페이지 프로필(닉네임·아바타) 저장이 서버 응답을 기다리지 않고 즉시 모달을 닫도록
  변경** — 기존에는 저장 버튼을 누르면 아바타를 바꿨을 때 리사이즈→서명 URL 발급→스토리지
  업로드→계정 PATCH의 4단계 순차 왕복이 끝날 때까지 모달이 잠겨 있었다. 댓글 등록과 동일한
  형태로 제출 즉시 모달을 닫고, 이미 낙관적 업데이트를 갖추고 있던
  `useUpdateAccountMutation`의 `onMutate`가 캐시(Navbar 아바타·닉네임)를 바로 반영한다.
  실패 시 캐시를 롤백하고, 모달이 이미 닫힌 뒤라 놓치기 쉬운 만큼 자동으로 사라지지 않는
  오류 토스트에 "다시 열기" 액션을 붙여 시도했던 값(첨부 파일 포함) 그대로 모달을 복원한다.
  (`useUpdateProfile`, `useUpdateAccountMutation`, `shared/store/mypage.store.ts`)
- **댓글·답글 등록이 서버 응답(링크 프리뷰 크롤링·재조회)을 기다리지 않고 즉시 화면에
  반영되도록 변경** — 기존에는 등록 폼이 서버 응답까지 잠겨 있다가, 응답 후에도 댓글
  목록을 통째로 다시 조회(`GET`)한 뒤에야 화면에 나타났다. 이제 제출 즉시 임시 댓글을
  목록에 꽂아 넣고 폼을 비우며, 서버 응답이 오면 id 기준으로 실제 댓글로 조용히 치환한다
  (재조회 없음). 실패 시에는 이전 목록으로 롤백된다. 첨부 이미지는 업로드 완료 전까지
  로컬 미리보기(blob URL)로 보여준다. (`entities/comment/api/comment.queries.ts`,
  `features/comment/create/hooks/useCreateComment.ts`, `MarkdownContent.tsx`)
- **사용자 노출 문구의 종결어미를 해요체로 통일** — 토스트·확인 다이얼로그·에러 안내 등이
  합쇼체("-습니다.")·격식 청유형("-시겠습니까?")·개조식 명사 종결("폴더 생성 실패") 등으로
  제각각이었다. 국내 서비스 UX 라이팅 사례([토스 UX 라이팅](https://developers-apps-in-toss.toss.im/design/ux-writing.html) —
  해요체 통일, 능동형 문장("되었어요"→"했어요"), 긍정 표현, "-시겠어요?" 같은 과도한 경어
  지양)를 참고해 전면
  통일. 예: "회원이 생성되었습니다." → "가입을 완료했어요."(능동형), "정말 이
  포스트를 삭제하시겠습니까?" → "정말 이 포스트를 삭제할까요?", "폴더 생성 실패"(토스트
  노출) → "폴더 생성에 실패했어요." 완료를 나타내는 성공 메시지는 능동형으로, 원인이
  불분명하거나 상태를 서술하는 문구(삭제된 글 안내 등)는 그대로 수동형 유지. 제목류
  (다이얼로그·페이지 타이틀)는 마침표 없이, 본문·설명·토스트류는 마침표 있게
  통일. 콘솔 로그 전용 문구(`apiRequestFailed` 등)는 대상에서 제외. 가드 테스트
  (`texts.test.ts`)를 `messages.success` 전용 긍정 매칭에서 `TEXTS` 전체를 재귀 순회하며
  구 합쇼체·격식 청유형(`-습니다/-니까?` 계열, `-ㅂ니다`형인 "가져옵니다" 포함) 잔존 여부를
  검사하는 부정 매칭으로 확장해, 이후 새 문구가 다른 톤으로 섞여 들어가면 자동으로 잡아낸다.
  (`shared/config/texts.ts`, `shared/config/texts.test.ts`)

### Fixed

- 프로필 저장 중 아바타를 낙관적으로 미리 보여주는 blob URL이 "마지막 아바타"
  로컬스토리지 캐시에 저장되던 문제 — blob URL은 문서 생명주기에 묶여 새로고침 후엔
  깨지므로, 다음 방문 시 선반입 단계에서 깨진 이미지가 잠깐 보일 수 있었다. blob URL은
  이 캐시에서 제외한다. (`entities/user/hooks/useAccount.ts`)
- 댓글·답글을 수정하고 저장하면 폼이 닫히는 순간 수정 전 내용이 한 프레임 스쳐 보인 뒤
  새 내용으로 바뀌던 문제 — `isEditing`은 PATCH 응답 시점에 꺼지는데, 목록 캐시는 그
  응답을 버리고 무효화(`invalidateQueries`)만 해서 별도 재조회가 끝나야 새 내용으로
  바뀌는 두 시점 차이가 원인이었다. 서버 응답을 캐시에 먼저 병합해 쓴 뒤 폼을 닫도록
  순서를 맞춤. PATCH 응답이 `replies`/`likeCount`/`isLiked`를 항상 기본값으로 내려주는
  BE 특성 때문에 통째로 치환하지 않고 바뀐 필드만 병합한다.
  (`entities/comment/api/comment.queries.ts`, `features/comment/update/hooks/useUpdateComment.ts`)
- 프로필 사진·댓글 첨부 이미지가 24~32px 아바타에도 원본 그대로(최대 1MB대) 전송되어
  로딩이 느리던 문제 — 읽을 때는 Supabase 이미지 변환 엔드포인트로 실제 표시 크기에 맞게
  리사이즈해서 받고(`shared/lib/image/supabaseImage.ts` 신설), 업로드 전에는 캔버스로
  webp 재인코딩해 상한(아바타 512px, 댓글 이미지 1024px) 이하로 축소한다
  (`shared/lib/image/resizeImage.ts` 신설, `upload.api.ts`). 애니메이션 GIF·SVG·변환
  실패 시에는 원본을 그대로 사용한다.
- 아바타 이미지가 아직 로딩 중이거나 깨진 경우 빈 원만 보이던 문제 — 로딩 중엔 회색
  배경만 보이다가 이미지가 도착하면 그 위에 바로 그려지도록 수정. 닉네임 이니셜은
  이미지가 아예 없거나 로드가 실패했을 때만 표시하고, 닉네임 정보가 아직 없을 땐
  물음표(`?`) 같은 임시 문자도 보여주지 않는다(`entities/user/ui/UserAvatar.tsx`).
- 로그인 사용자의 아바타가 `/auth/refresh`→`/auth/account` 응답을 받은 뒤에야 요청을
  시작해 매번 늦게 뜨던 문제 — 직전 세션에서 저장해둔 아바타 URL을 앱 시작 시 두 API
  응답을 기다리지 않고 먼저 워밍하도록 수정 (`entities/user/hooks/useAppInitialization.ts`,
  `entities/user/hooks/useAccount.ts`).
- 프로필 아바타 업로드 시 파일 크기 제한이 모호했던 문제 — 기존엔 애니메이션이 깨져
  리사이즈를 건너뛰는 GIF·SVG에만 버킷 용량 제한(10MB)을 적용하고, 그 외 포맷은 제출
  시점까지 아무 검증도 없었다(100MB짜리도 업로드를 끝까지 시도한 뒤에야 실패). GitHub·
  Slack·X·Discord 등의 기준을 참고해([출처 미상, 2026-09-10 확인 — 재검증 필요])
  원본 30MB(리사이즈 가능한 일반 포맷)/15MB(리사이즈 불가한 SVG) 2단계로 재설계하고, 파일을 고르는 즉시(제출 전) 검증해 초과 시 바로 에러를
  보여준다. 아바타는 항상 48~160px 고정 크기로만 표시되므로 GIF는 애니메이션을 지키지
  않고 일반 리사이즈 파이프라인에 태워 30MB 기준 하나로 통합했다(댓글 첨부 이미지는
  기존처럼 GIF·SVG 모두 리사이즈를 건너뛴다). (`shared/lib/image/resizeImage.ts`,
  `entities/upload/api/upload.api.ts`, `entities/user/api/auth.api.ts`,
  `features/auth/profile/hooks/useUpdateProfile.ts`)
- 마이페이지 닉네임 입력의 상태 메시지·검증 정확도 문제 4건 — ① 메시지가 나타나고
  사라질 때 저장 버튼 위치가 순간적으로 흔들리던 레이아웃 시프트(라벨 행에 고정폭으로
  배치), ② 닉네임을 바꿨다가 원래 값으로 되돌리면 불필요하게 재조회하며 "사용 가능한
  닉네임입니다"라는 오해 소지 있는 메시지가 뜨던 문제(원래 값으로 되돌아오면 idle로
  처리), ③ 허용되지 않는 특수문자가 섞인 경우에도 길이 제한(2~20자) 메시지만 떠 원인을
  알 수 없던 문제(길이·문자셋 검증과 메시지를 분리), ④ 닉네임 형식이 잘못됐는데도 저장
  버튼이 활성 상태로 남아 눌러도 반응이 없던 문제(형식 오류도 비활성 조건에 포함)를
  함께 수정. (`useUpdateProfile`, `UpdateProfileForm.tsx`,
  `shared/ui/elements/form/_base/FormField.tsx`, `shared/types/auth.type.ts`)
- 프로필 저장 실패 시 사용자에게 보여주는 메시지가 부정확했던 문제 2건 — ① 오프라인
  등 네트워크 자체가 끊긴 일반 에러도 "구체적인 에러 메시지를 보여주자"는 이전 수정
  때문에 브라우저의 날것 기술 문구(`Failed to fetch` 등)가 그대로 노출되던 회귀를
  `UserFacingError` 클래스로 구분해 수정(우리가 의도적으로 던진 에러만 상세 메시지를
  보여주고, 그 외는 일반 실패 메시지로 감싼다), ② 닉네임 중복 조회 자체가 실패(오프라인
  등)했을 때 내부적으로 "사용 가능"으로 간주해 실제로는 확인되지 않았는데도 성공
  메시지를 보여주던 fail-open 버그를 수정 — 이제 조회 실패 시 저장은 막지 않되(서버가
  최종 검증) 어떤 메시지도 보여주지 않는다. (`shared/types/common.type.ts`,
  `entities/user/api/auth.queries.ts`, `entities/user/api/auth.api.ts`,
  `useUpdateProfile.ts`)
- 댓글 수정 시 기존에 첨부돼 있던 이미지가 삭제 가능한 썸네일이 아니라 textarea 안에
  raw URL 텍스트로 그대로 노출되던 문제 — 새 댓글 작성 때처럼 기존 이미지도 썸네일로
  보여주고, 유지한 채 새 이미지를 추가하거나 개별 삭제할 수 있도록 수정.
  (`shared/lib/content/imageContent.ts` 신설, `useUpdateComment.ts`)
- 이미지 붙여넣기가 Supabase 버킷 용량 제한(10MB)을 초과하면 클라이언트가 사전 검사 없이
  업로드를 끝까지 시도한 뒤에야 실패해, 느린 네트워크에서는 "등록 중..." 상태로 오래
  멈춰있는 것처럼 보이던 문제 — 붙여넣는 즉시 파일 크기를 검사해 초과 시 업로드 시도
  없이 바로 에러 토스트를 표시하도록 수정. (`useImagePaste.ts`)

### Removed

- **낙관적 업데이트로 화면에 결과가 이미 즉시 반영되는 액션의 성공 토스트 8개를 제거** —
  프로필 수정, 게시글 수정·삭제·공개 설정 변경, 폴더 이름 변경·삭제·생성, 북마크 제거는
  전부 결과가 화면에 바로 보이는데(모달이 닫히고 갱신됨/목록에서 사라짐/아이콘 상태 전환
  등) "성공했습니다" 토스트까지 뜨는 건 이미 본 결과를 텍스트로 한 번 더 말해주는 중복
  신호였다. 반대로 클립보드 복사처럼 화면 변화가 전혀 없는 액션(`linkCopied`)이나 "어느
  폴더에 저장됐는지"처럼 단순 성공 이상의 정보를 전달하는 토스트(`bookmarkSavedTo` 등)는
  유지. **게시글 생성(`postCreated`)은 처음에 같이 제거했다가 복원했다** — 제출 즉시 응답을
  기다리지 않고 피드로 이동하고, 목록도 낙관적 삽입이 아니라 `invalidateQueries`(재조회)라
  이동 시점엔 아직 옛 목록이고, 여러 사용자가 동시에 글을 올릴 수 있는 공개 피드라 "최신순
  맨 위 = 내 글"도 보장되지 않는다 — `accountCreated`(가입 후 리다이렉트, 결과가 화면에
  안 드러남)와 같은 패턴이라 가시성 기준에 안 맞았다. 판단 기준(가시성·정보량·실행취소
  여부)을 `.claude/CLAUDE.md` "성공 토스트 표시 기준"에 문서화해 앞으로 새 성공 메시지를
  추가할 때도 동일하게 적용한다. `messages.success`에서 해당 8개 키(`accountUpdated`,
  `postUpdated`, `postDeleted`, `postVisibilityUpdated`, `folderRenamed`, `folderDeleted`,
  `folderCreated`, `bookmarkRemoved`)도 더 이상 쓰이지 않아 함께 제거.
  (`shared/config/texts.ts`, `entities/post/api/post.queries.ts`,
  `entities/user/api/auth.queries.ts`,
  `widgets/bookmark/folder-tree/FolderTree.tsx`, `MobileFolderList.tsx`,
  `features/post/bookmark/ui/FolderSelector.tsx`)

## [0.9.0] - 2026-08-03

### Changed

- **댓글 이미지 첨부·아바타 업로드를 스토리지 직접 업로드 방식으로 전환** — 기존엔
  이미지를 FormData로 BE에 보내면 BE가 대신 Supabase Storage에 올려줬는데, CloudFront에
  붙은 WAF가 요청 바디 8KB 초과 시 무조건 차단해 실제 사진 첨부가 거의 항상 실패했다.
  이제 BE에서 서명된 업로드 URL을 발급받아(`POST /upload/signed-url`) 이미지 바이트를
  스토리지에 직접 전송하고, 결과 URL만 BE에 JSON으로 전달한다. 이미지 바이트가
  CloudFront/WAF를 거치지 않아 이 문제가 원천적으로 해결된다.
  (`entities/upload/api/upload.api.ts` 신설, `comment.api.ts`, `auth.api.ts`)

### Removed

- `authApi.uploadAvatar`가 더 이상 `POST /auth/account/avatar`(제거된 BE 엔드포인트)를
  호출하지 않음 — 반환 타입(`{ imageUrl }`)은 동일하게 유지되어 `useUpdateProfile` 등
  호출부는 변경 없음.

BE API 의존: 댓글 생성/답글/수정 요청 바디가 `multipart/form-data`에서 JSON으로
바뀜(BE v0.6.0 이상 필요, `images`가 파일이 아닌 URL 배열). BE를 먼저 배포해야 한다.

## [0.8.0] - 2026-08-02

### Added

- 북마크 저장 토스트에 [보기] 액션 버튼을 추가해 눌렀을 때 저장된 폴더
  (`/bookmark?folder=...`)로 바로 이동할 수 있게 함. 폴더 제거/해제처럼 볼
  대상이 남지 않는 토스트에는 붙이지 않음. (`FolderSelector.tsx`)
- 모바일 네비바 검색을 인스타그램 스타일의 전체화면 검색 모드로 전환. 기존에는
  검색 패널을 닫을 방법이 마땅치 않았다 — 뒤로가기(하드웨어 버튼·엣지 스와이프)를
  눌러도 패널이 히스토리에 전혀 참여하지 않아 실제로는 이전 페이지로 이동해버렸고
  (첫 진입이면 사이트 이탈), 검색 제출 후에도 라우트 변경 감지가 `pathname`만 봐서
  쿼리스트링만 바뀌는 제출에는 반응하지 않아 패널이 안 닫혔다. 검색 패널 열림
  상태를 `location.state`에 실어 히스토리 엔트리로 만들어 뒤로가기·← 버튼이
  동일하게 패널만 닫도록 하고, 검색 모드에서는 상단 바 전체를 `← 입력창 ✕`로
  교체. 최근 검색어를 로컬스토리지에 최대 10개까지 저장해 탭하면 바로 재검색,
  개별/전체 삭제도 지원. (`Navbar.tsx`, `MobileNavbarSearch.tsx`,
  `RecentSearchPanel.tsx`, `useRecentSearches.ts`, `texts.ts`)

### Changed

- 토스트가 성공·실패·시스템 알림 구분 없이 전부 화면 상단 한 곳에만 떠서,
  북마크 저장처럼 방금 한 행동의 결과를 확인하기엔 시선이 먼 위치였다.
  카테고리별 위치 정책을 도입해 성공 토스트는 하단, 오류·경고·시스템 알림은
  기존대로 상단에 뜨도록 함. 정책을 강제할 지점이 없어 42개 호출부가 각자
  `sonner`를 직접 불러 쓰던 것을 `shared/lib/toast` 래퍼로 일원화하고,
  ESLint로 `sonner`의 `toast` 직접 import를 차단. 모바일 하단 탭바에 토스트가
  가리지 않도록 반응형 offset도 함께 추가. (`shared/lib/toast/toast.ts`,
  `sonner.tsx`, `globals.css`, `eslint.config.js`)
- localStorage/sessionStorage 키 이름이 `ls_has_session`, `saved_email_linksphere`,
  `fcmToken`, `chunk-reload-attempted` 등 스타일이 제각각이고 한 곳에 모여 있지도
  않았음. `shared/config/storage-keys.ts`에 `linksphere:` 접두사 + 콜론 네임스페이스
  규칙으로 전부 모아 통일 (`linksphere:auth:has-session` 등). next-themes의 기본 키
  `theme`도 `linksphere:theme`로 편입. 마이그레이션 없이 키만 교체했으므로 기존
  사용자는 재로그인 1회, 저장된 이메일·최근 검색어·테마 선택이 초기화됨 — 세션
  스토리지 키는 탭을 닫으면 어차피 사라지므로 영향 없음. (`storage-keys.ts`,
  `auth.store.ts`, `useLogin.ts`, `useRecentSearches.ts`, `fcm.ts`)
- 북마크 개별 폴더 체크를 해제했을 때 그게 마지막 소속 폴더였다면 미분류로 자동
  이동하는데, "미분류에 저장됨" 토스트만 봐서는 왜 미분류가 됐는지 알기 어려웠다.
  같은 토스트에 "마지막 폴더에서 제거되어 미분류로 이동되었습니다." description을
  추가해 이유를 안내한다. (`FolderSelector`)
- 북마크/폴더 성공 토스트 문구의 종결 어미를 통일 — `folderRenamed`, `folderDeleted`,
  `folderCreated`, `bookmarkSavedTo`, `bookmarkRemoved`, `bookmarkRemovedFromFolder`,
  `bookmarkClearedAllFolders`가 개조식(`-됨`)·해요체(`-됐어요`)로 섞여 있던 것을
  나머지 `messages.success`(`accountCreated` 등)와 같은 합쇼체(`-되었습니다.`)로
  통일. 표시 문구만 바뀌고 동작은 동일. 이후 다른 톤이 섞여 들어가면 바로 잡아내도록
  회귀 테스트(`texts.test.ts`)도 추가. (`texts.ts`)

### Fixed

- 폰트가 화면이 다 로딩된 뒤에야 적용되는 것처럼 보였던 문제. 원인은 세 가지:
  (1) 본문에 쓰는 Pretendard를 단일 가변 폰트 파일(2.0MB)로 서빙하고 있어서
  `font-display: swap`이 걸려 있어도 이 큰 파일이 완전히 받아질 때까지 스왑이
  지연되고 다른 JS/이미지/API 요청과 대역폭을 다퉜음 — 실제 앱에서 쓰는 굵기는
  400/500/600/700뿐이라 가변 폰트의 연속 보간 기능이 쓰이지 않고 있어, 굵기별
  서브셋 정적 폰트(각 ~260KB)로 되돌리고 preload도 Regular/Medium/Bold로 맞춤.
  (2) `@font-face`가 `globals.css`에서 외부 CSS `@import`로 한 번 더 불러와지고
  있어, 번들 CSS 파싱 → import 발견 → 재요청까지 왕복이 한 번 더 들어가 렌더링을
  지연시켰음 — `@font-face`를 `globals.css`에 직접 인라인해 제거. (3) 배포
  스크립트에서 폰트 파일(`dist/fonts/`)에 캐시 헤더가 전혀 안 걸려 있어 재방문자도
  매번 새로 받고 있었음 — 해시 없는 정적 자산이지만 내용이 거의 안 바뀌므로
  `assets/`와 동일하게 1년 장기 캐시 추가. (`globals.css`, `index.html`,
  `deploy.yml`)
- 청크 로드 실패(새 배포 후 구 청크 hash 불일치) 시 재시도를 막는 세션 스토리지
  플래그를 `main.tsx`의 `vite:preload-error` 핸들러와 `App.tsx`의 전역
  ErrorBoundary 폴백이 서로 다른 키로 관리하고 있어, 한쪽이 이미 새로고침을
  했어도 다른 쪽이 그걸 모르고 한 번 더 새로고침을 실행할 수 있었다. 두 곳 모두
  경로별 키(`chunkReloadKey(pathname)`)를 공유하도록 통일. (`main.tsx`, `App.tsx`,
  `storage-keys.ts`)
- 게시글 등록 제출 직후 폼을 리셋하고 페이지를 이동하는데, 그 사이 탭을 닫거나
  이동하면 진행 중이던 등록 요청이 중단되어 게시글이 유실될 수 있었다. 요청에
  `keepalive: true`를 추가해 탭 종료/이동 후에도 이미 시작된 요청은 끝까지
  전송되도록 함. (`post.api.ts`)
- 새로고침 시 인증 게이트가 없는 `AppShellLayout`(게시글 목록 등 공개 페이지)이
  인증 복원(`/auth/refresh`)보다 먼저 렌더되면, 그 순간 나가는 게시글 목록 요청이
  비로그인 상태로 처리되어 본인 비공개 글이 목록에서 통째로 빠졌다(타이밍에 따라
  랜덤 재현). 이전 로그인 흔적(`ls_has_session`)이 있을 때만 인증 복원이 끝날
  때까지 짧게 기다리도록 하여 레이스 자체를 없앰 — 흔적이 없는 완전 비로그인
  방문자는 기존처럼 즉시 렌더되어 성능 영향 없음. (`AppShellLayout.tsx`,
  `useAppInitialization.ts`)
- 북마크 페이지 데스크탑 레이아웃은 내비게이션 + 폴더트리 사이드바가 폭을 먼저
  차지하고 남은 영역에 카드 그리드를 그리는데, 3열 전환 브레이크포인트(`lg`,
  1024px)가 뷰포트 폭 기준이라 사이드바가 차지하는 폭을 감안하지 못해
  1024~1279px 구간에서 카드가 비좁게 표시됐다. 브레이크포인트를 `xl`(1280px)로
  늦춰 남는 폭이 실제로 충분할 때만 3열이 켜지도록 함. (`BookmarkPostList.tsx`)
- 게시글 목록 검색 영역에서 카테고리 라벨을 클릭하면 입력해 둔 자유 검색어는
  지우지 않은 채 `@카테고리` 태그만 이어 붙였다. 라벨로 카테고리만 좁혀 보려
  해도 이전 검색어가 함께 걸려 의도와 다른 결과가 나왔다. 라벨 클릭 시 자유
  검색어는 초기화하고 이미 선택돼 있던 다른 카테고리 태그만 유지하도록 수정.
  (`PostListSearch.tsx`)
- 게시글 목록 검색을 재실행해도 결과가 바뀌었는지 알 수 있는 신호가 없었다.
  라우터의 `v7_startTransition` 설정 때문에 검색 제출이 전환(transition)으로
  처리되어 새 결과가 준비될 때까지 기존 화면을 조용히 유지하는데, 특히 이미
  캐시된 검색어로 재검색하면 전환이 사실상 순식간에 끝나 로딩 신호가 사람이
  인지하기엔 너무 짧게(수 ms) 지나갔다. 검색 제출을 자체 `startTransition`으로
  감싸 `isPending`을 노출하고, `useMinimumLoading`으로 최소 400ms는 검색
  버튼에 스피너·비활성화가 유지되도록 함. (`PostListSearch.tsx`)

## [0.7.0] - 2026-07-31

### Added

- **북마크 다중 폴더 소속 지원** — 북마크 하나를 여러 폴더에 동시에 저장할 수 있게 됨.
  폴더 선택 모달(`FolderSelector`)에서 소속된 **모든 폴더에 ✓**가 표시되고, 탭할
  때마다 그 폴더에 추가/제거된다(즉시 저장, 확인 단계 없음). 미분류 행은 소속 폴더가
  0개인 상태를 뜻하며, 이미 미분류인 상태에서 미분류 행을 다시 탭하면 아무 일도
  일어나지 않는다(오탭으로 북마크가 사라지는 것 방지). 폴더 1개 이상에 소속된 상태에서
  미분류 행을 탭하면 소속 전부를 한 번에 해제하며, 이때는 "모든 폴더에서 제거됨"으로
  안내해 단순 저장 문구와 구분한다. (`FolderSelector`, `useBookmarkFolders`,
  `useAddBookmarkFolderMutation`, `useRemoveBookmarkFolderMutation`,
  `useClearBookmarkFoldersMutation`) — BE API 의존, 동시 배포 필요

### Changed

- 사이드바/모바일 폴더 목록의 **`전체` 행에서 개수 배지를 제거**함 — 다중 폴더에서는
  `폴더별 개수 합 + 미분류`가 같은 북마크를 중복 집계해 부정확해지는데, 정확한 값을
  보여주려면 서버 필드가 필요해서 이번엔 숫자 자체를 표시하지 않기로 함. `전체` 목록
  자체(카드 나열)는 여전히 중복 없이 한 번만 보여준다. (`FolderTree`, `MobileFolderList`)
- 폴더 삭제 확인 문구를 조건부로 변경 — "폴더 안의 북마크는 미분류로 이동합니다" →
  "이 폴더에만 있던 북마크는 미분류로 이동합니다 (다른 폴더에도 있으면 그대로 유지)".
  BE가 더 이상 폴더 삭제 시 안의 북마크를 전부 미분류로 옮기지 않기 때문.
  (`TEXTS.bookmark.folder.deleteConfirmMessage`)
- `post.userInteractions.bookmarkFolderId: string | null` →
  `bookmarkFolderIds: string[]` — 게시글이 속한 모든 폴더 ID 배열로 변경.

### Removed

- 단건 폴더 이동 API(`moveBookmark`)와 관련 스키마(`moveBookmarkSchema`,
  `MoveBookmarkRequest`) 제거 — 폴더별 추가/제거 API로 대체됨. `useBookmarkWithFolder`
  훅(toggle→move 2단 호출)도 함께 제거 — 새 API가 북마크 없을 때 자동 생성해줘서
  탭 1회 = 요청 1회로 단순해짐.
- 미사용 `batchMove` 엔드포인트 상수 제거 (`shared/config/api.ts`).

### Fixed

- **비공개·삭제된 글에 접근했을 때 "서버 오류" 화면이 뜨던 문제** — BE가 비공개 글
  상세·댓글 조회를 404로 응답하도록 바뀌면서, 타인의 비공개 글이나 삭제된 글 URL에
  들어가면 백엔드 원문 메시지가 그대로 노출되는 전체화면 에러와 "서버 오류가
  발생했습니다" 토스트가 떴다. 이제 "포스트를 찾을 수 없습니다." 안내 토스트만 뜨고
  게시글 목록으로 이동함. (`PostDetailPage`, `queryClient`)
- **로그아웃 후 다른 계정으로 로그인하면 이전 사용자의 비공개 글이 화면에 남아있던
  문제** — 로그아웃 시 `queryClient.clear()`가 이미 화면에 마운트된 쿼리 옵저버를
  갱신 없이 고아로 만들어, 로그인 화면 전환 없이 같은 화면에 머무는 경우(비공개 글
  상세 등) 이전 사용자의 데이터가 계속 보이고 이후 로그인 시점의 캐시 무효화도
  닿지 않았다. `queryClient.resetQueries()`로 교체해 마운트된 화면이 새 인증 상태로
  즉시 다시 불러오도록 수정. (`AuthUtil.clearQueries`)
- **로그아웃 버튼을 누르면 로그인 페이지로 강제 이동하던 문제** — 위 `resetQueries()`
  수정의 부작용. 로그아웃 시 토큰을 먼저 지운 뒤 화면에 남아있던 쿼리(예: 상단
  내비게이션의 계정 조회)를 재요청하는데, zustand 상태 변경이 아직 컴포넌트
  리렌더로 반영되기 전이라 `enabled` 가드가 순간적으로 stale하게 통과되며 인증
  헤더 없이 요청이 나가 401(`NOT_LOGGED_IN`)을 받았다. 이 401을 세션 만료로 오인해
  로그인 페이지로 강제 이동시키고 "계정 정보 조회 실패" 토스트까지 띄우고 있었다.
  로그아웃이 트리거한 배경 재요청이 진행 중인 좁은 구간만 별도로 표시해 그 구간의
  401은 무시하도록 수정 — 실제 세션 만료(토큰 있음 → 401)는 기존대로 로그인
  페이지로 이동함. (`AuthUtil.isLoggingOut`, `client.ts`, `queryClient.ts`)

## [0.6.0] - 2026-07-28

### Added

- **검색어 한/영 자판 오타 자동 보정** — `spdlqj`처럼 한글을 영문 자판 상태로 잘못
  입력하거나, `메ㅔㅣㄷ`처럼 영문을 한글 자판 상태로 잘못 입력해도 검색이 되도록 함.
  검색 결과가 없을 때만 BE가 자판 변환 후보로 재검색하며, 보정이 적용된 경우 결과
  목록 위에 "'네이버'(으)로 검색한 결과입니다" 안내 문구를 표시함. 게시글 목록·북마크
  검색 양쪽에 적용됨. (이슈 #8)

### Fixed

- **링크 수정 화면을 열면 선택돼 있던 관심 분야가 매번 풀려 보이던 문제** — URL을 바꿨을
  때만 제목·관심 분야를 비우려던 로직이, 폼이 처음 열려 게시글 데이터로 채워지는 순간에도
  "URL이 바뀐 것"으로 잘못 판단해 곧바로 다시 비워버림. URL 변경 여부 판단 기준을 게시글의
  원래 URL(초기화 시점 값)로 고정해 초기 로드 시 오탐이 나지 않도록 수정.

## [0.5.0] - 2026-07-25

### Added

- **목록 로딩 중 스켈레톤 표시** — 링크 목록을 불러오는 동안 가운데 스피너 하나만 돌던 것을
  실제 카드 모양의 골격(작성자 줄·제목·설명·링크 프리뷰·액션 바)으로 교체. 로딩이 끝나도
  레이아웃이 튀지 않도록 카드와 동일한 그리드·여백을 사용함.
- **링크(URL) 수정 지원** — 수정 화면에서 URL을 직접 바꿀 수 있음. 기존에는 URL이 읽기
  전용으로 표시되고 제목·관심 분야·공개 설정만 수정 가능했음. URL을 변경하면 "제목·설명·
  이미지·AI 요약을 새 링크에서 다시 가져옵니다" 안내가 입력란 아래에 표시되며, 저장 시
  서버가 새 링크 기준으로 메타데이터와 AI 요약을 다시 생성함(입력한 제목은 새 링크의
  제목으로 대체됨).

### Changed

- **첫 화면이 인증 확인을 기다리지 않고 바로 뜸** — 기존에는 앱을 열면 인증 복원(`/auth/refresh`)이
  끝날 때까지 전체 화면 스피너만 보였고, 그동안 라우터 자체가 만들어지지 않아 페이지 코드
  다운로드와 목록 조회가 인증 요청 뒤로 밀렸음. 이제 화면 골격을 먼저 그리고 인증은
  백그라운드로 확인함. 서버가 콜드 상태일 때 특히 체감 차이가 큼.
- **비로그인 방문자는 인증 요청을 아예 보내지 않음** — 로그인한 적이 없으면 첫 로딩에서
  `/auth/refresh` 호출이 0건. 이전에는 로그인 여부와 무관하게 매번 호출하고 그 응답을
  기다렸음. 로그인 흔적은 토큰이 아닌 불리언 플래그만 브라우저에 저장하며, 플래그와 실제
  세션이 어긋나면 자동으로 정리됨.
- **링크 수정 중 URL을 바꾸면 제목·관심 분야가 초기화됨** — 옛 링크 기준 값이 남아 있는 것을
  방지. 비운 채로 저장하면 서버가 새 링크의 제목과 AI 자동 분류로 채우며, 원하면 직접 다시
  입력·선택할 수 있음. 이에 맞춰 수정 폼의 제목도 등록 폼처럼 선택 입력이 됨
  (비워두면 자동으로 가져옴).
- **헤더 진행 표시가 수정 작업에도 표시됨** — 기존에는 등록 중일 때만 '등록 중...' 배지가
  떴음. 수정 중에는 '수정 중...'으로 표시(`PostCreationLoadingBadge` →
  `PostMutationLoadingBadge`).
- **링크 수정 저장 시 즉시 목록으로 이동** — 기존에는 서버 응답을 기다리며 '수정하는 중...'
  상태로 수정 페이지에 머물렀음. 등록과 동일하게 요청을 백그라운드로 보내고 곧바로 목록으로
  이동하도록 변경(URL 변경 시 재크롤링·AI 재분석으로 응답이 길어지는 문제 해소). 완료 시
  토스트와 목록 갱신은 그대로 동작.
- **수정 저장 후 원래 보던 화면으로 스크롤 위치까지 유지한 채 복귀** — 기존에는 어디서
  수정했든 피드(`/post`) 최상단으로 이동했음. 북마크 목록에서 수정하면 해당 폴더 목록으로,
  상세에서 수정하면 상세로 돌아감(수정 URL로 직접 진입한 경우에는 기존대로 피드).
- **수정 진행 중인 카드에 '수정 중...' 표시** — 서버 응답 전까지 목록에 옛 내용이 보이던 것을
  카드 단위로 알 수 있게 함. 해당 카드만 흐려지고 상호작용이 잠겨, 같은 글에 대한 중복 수정·
  삭제 요청이 겹치는 것도 함께 막음. 300ms 안에 끝나는 수정에서는 표시되지 않음(깜빡임 방지).

### Fixed

- **상세 화면의 뒤로가기 버튼이 목록 첫 페이지 최상단으로 이동하던 문제** — 해당 버튼이
  `<Link to="/post">`(새 이동)이라 `<ScrollRestoration />`이 스크롤을 초기화했음. 브라우저
  뒤로가기와 동일하게 히스토리를 되돌아가도록 바꿔 스크롤 위치와 불러온 페이지가 유지됨
  (링크로 바로 진입해 되돌아갈 이력이 없으면 기존대로 피드로 이동).
- **북마크 목록에서 수정한 글이 옛 내용으로 보이던 문제** — 게시글 수정·공개설정 변경 시
  피드 캐시만 갱신하고 폴더별 게시글 목록 캐시(`folder.posts`)는 무효화하지 않아, 북마크
  화면에 이전 제목·설명·이미지가 계속 표시되던 것을 수정.
- **모바일 홈 피드 당겨서 새로고침(Pull-to-Refresh)** — 모바일에서 게시글 피드 최상단을
  아래로 당기면 목록을 새로고침. 당김 거리에 따라 상단 인디케이터가 나타나고, 임계값을
  넘겨 놓으면 목록을 재조회함. 데스크탑에서는 동작하지 않음.
- **북마크 '미분류'·'전체' 개수 표시** — 사이드바·모바일 칩·모바일 폴더목록·폴더 선택
  모달에서 미분류(폴더 미지정) 북마크 개수와 전체 개수를 표시. 북마크 토글이나 폴더
  이동 시 개수가 즉시 갱신됨(미분류 ↔ 폴더 이동 포함).

### Fixed

- **모바일 '전체' 북마크 개수가 실제보다 적게 표시되던 문제** — 폴더 개수만 합산해
  미분류 북마크가 누락되던 것을 '폴더 합 + 미분류'로 정확히 계산하도록 수정.
- **북마크 폴더 페이지에서 게시글 삭제 시 화면 미반영** — 삭제 후 폴더별 게시글 목록과
  폴더의 북마크 개수(bookmarkCount)가 갱신되지 않던 문제를 수정. 삭제 성공 시 folder
  목록·폴더별 게시글 쿼리를 재검증하도록 변경.
- **폴더 삭제 후 삭제된 폴더 URL에서 404 발생** — 폴더를 삭제해도 URL의 `?folder=<id>`가
  남아 존재하지 않는 폴더로 게시글을 조회해 404가 나던 문제를 수정. 삭제·미존재 폴더 UUID가
  URL에 있으면 '전체'로 리다이렉트하는 가드를 추가하고, 현재 보고 있는 폴더 삭제 시에는
  먼저 '전체'로 이동시켜 삭제된 폴더에 대한 재조회 자체를 방지.

## [0.4.0] - 2026-07-18

### Added

- **비로그인 콘텐츠 열람 지원** — 로그인하지 않아도 게시글 목록·상세·댓글을 열람할 수
  있도록 개방(사이드바·상단바·하단탭 등 화면 구성은 그대로 유지). 좋아요·북마크·댓글
  작성 버튼은 계속 노출되며, 비로그인 상태에서 누르면 로그인 유도.
- **로그인·회원가입 화면에서 피드로 나가는 진입점 추가** — 각 카드 헤더 상단에 클릭 시
  게시글 피드(`/post`)로 이동하는 'LinkSphere' 브랜드 링크를 배치. 로그인 화면에
  직접 진입해도 로그인 없이 둘러보기로 빠져나갈 수 있음.

### Changed

- **로그인 유도를 인라인 로그인 폼 모달로 변경** — 좋아요·북마크·댓글, 그리고 글 작성·북마크
  등 보호 페이지 진입 시, 로그인 페이지로 이동하지 않고 **그 자리에서 ID/PW를 입력해 바로
  로그인**할 수 있는 모달을 띄움. 로그인 성공 시 원래 하려던 페이지(예: 글 작성)로 이어짐
  (좋아요 등 액션은 자동 실행하지 않고 로그인만).
- **상단바 로그인 버튼도 모달로 변경** — 내비게이션의 로그인 버튼을 눌렀을 때 로그인 페이지로
  이동하지 않고 인라인 로그인 모달을 띄우도록 통일(로그인 페이지 라우트는 유지).
- **보호 페이지 진입 시 배경(피드) 유지** — Submit·Bookmark로 이동할 때 전체화면 스피너로
  덮이던 것을 없애고, 현재 피드가 배경으로 보이는 위에 로그인 모달만 뜨도록 변경
  (좋아요 버튼을 눌렀을 때와 동일한 경험).
- **로그아웃 시 현재 공개 화면 유지** — 로그아웃해도 게시글 상세 등 비로그인이 볼 수 있는
  화면이면 그 자리에 그대로 머물도록 변경(기존엔 로그인 화면/피드로 강제 이동). 글 작성·
  북마크 등 보호 페이지에서 로그아웃한 경우에만 공개 피드(`/post`)로 이동.
- **hover 시 미리 불러오기(prefetch)로 진입 체감속도 개선** — 마우스를 올린 시점에
  미리 데이터를 받아둬 클릭 시 스피너 없이 즉시 열리도록 함. 북마크 화면의 폴더에
  올리면 해당 폴더 게시글을, 게시글 카드 제목에 올리면 상세 페이지를 미리 로드.
  (데스크탑 전용, 3분 내 재요청 없음)
- **목록 로딩 시 우측 상단 원형 로딩 표시 제거** — 목록을 불러올 때 상단
  프로그레스바와 함께 우측 상단에 뜨던 원형 스피너를 껐음. 상단 프로그레스바는
  그대로 유지.

### Fixed

- **모바일에서 ⌘ + Enter 단축키 힌트 숨김** — 물리 키보드 단축키를 쓸 수 없는
  모바일 환경에서 댓글 작성 버튼에 불필요하게 노출되던 힌트를 데스크톱에서만
  표시하도록 변경.

### Notes

- BE API 의존: 비로그인 콘텐츠 열람은 BE의 비로그인 GET 엔드포인트 공개가
  필요 (BE `v0.3.0`)

## [0.3.0] - 2026-07-14

### Added

- **모바일 하단 탭바** — 모바일 화면에 항상 보이는 하단 탭바 추가(홈 · 링크 등록 ·
  북마크). 탭 1번 터치로 이동하며 현재 위치를 하이라이트. (검토했던 좌우 스와이프 전환
  방식은 앱 특성상 부적합하다고 판단해 철회)

### Fixed

- **수정 직후 이전 데이터가 잠깐 보이던 문제 수정** — 폴더 이름·프로필 닉네임·게시글
  수정 시, API 성공 후에도 화면(또는 목록)에 옛 값이 잠깐 남았다가 새 값으로 바뀌었음.
  세 경우 모두 수정 결과를 캐시에 즉시 반영하도록 수정(폴더·프로필은 낙관적 갱신 +
  실패 시 롤백, 게시글은 서버 응답을 목록·상세 캐시에 직접 반영)해 잔상 없이 즉시
  갱신되도록 개선.
- **모바일 검색창이 메뉴 이동 후에도 열린 채 유지되던 문제 수정** — 상단바 모바일
  검색창을 연 상태로 북마크·링크 등록 등에서 피드로 이동하면 검색창이 계속 열려 있었음.
  경로가 바뀌면 검색창을 닫도록 수정.
- **북마크 폴더 선택 팝업에 닫기(X) 버튼이 2개 보이던 문제 수정** — 다이얼로그 기본
  닫기 버튼과 커스텀 헤더의 닫기 버튼이 우상단에 겹쳐 X가 두 개로 보였음. 공용
  `Dialog`에 기본 닫기 버튼을 끌 수 있는 옵션을 추가하고, 폴더 선택 팝업은 커스텀 헤더
  버튼만 사용하도록 수정.
- **북마크 화면에서 북마크 취소가 즉시 반영되지 않던 문제 수정** — 카드 상세에서
  북마크를 취소하면 API는 성공했으나 폴더 목록·전체 건수·폴더별 건수가 갱신되지 않았음.
  북마크 토글 시 folder 계열 캐시(목록·건수)를 낙관적으로 반영하도록 수정해, 취소한
  카드가 즉시 사라지고 건수도 함께 감소.
- **보관함에서 폴더 이동 시 원본 폴더 건수가 줄어들지 않던 문제 수정** — 다른 폴더로
  이동하면 대상 폴더 건수는 늘었으나 원본 폴더 건수는 그대로였음. 이동 낙관적 갱신이
  원본 폴더 id를 `post.detail` 캐시에서만 읽어, 북마크 화면(해당 캐시 없음)에서는
  원본이 미분류(null)로 처리돼 감소가 누락됐음. `post.detail`이 없으면 folder 게시글
  캐시에서 원본 폴더를 찾도록 보완.

## [0.2.0] - 2026-07-11

### Added

- **북마크 페이지 내 검색** — 북마크 페이지에 전용 검색창 추가. 이제 전체 피드가
  아니라 현재 선택된 폴더(전체 · 미분류 · 사용자 폴더) 범위 내에서만 제목·설명·태그로
  검색됨. 검색어는 URL 쿼리 `q`로 동기화. (상단 네비바 전역 검색은 기존대로 전체 피드)

### Notes

- BE API 의존: `GET /bookmark/folders/{folderKey}/posts` 의 `search` 파라미터 필요
  (BE `v0.2.0`)

## [0.1.1] - 2026-06-28

### Changed

- 옵티미스틱 토글(좋아요·북마크) 실패 시, 기존엔 일반 에러 토스트가 떴으나
  앞으로는 토스트 없이 UI를 즉시 롤백 (옵티미스틱 UI 표준 동작)

### Fixed

- 에러 토스트가 두 번 뜨던 문제 수정. fetch 클라이언트(transport)·React Query
  전역 핸들러·개별 hook 세 레이어가 같은 에러에 각자 토스트를 띄우던 구조를,
  전역 핸들러를 "기본 토스트"의 단일 소유자로 통일하고 자체 토스트를 띄우는
  mutation에는 `manualErrorHandling`을 부여해 중복 제거 (로그인 실패 · 401/403 ·
  폴더/북마크 플로우)
- 프로필 이미지 업로드 시 일부 인앱 브라우저(예: 네이버 인앱)에서
  multipart 전송이 실패해 `imageUrl` 없는 비정상 200 응답이 와도
  "성공"으로 처리돼 `image=undefined`로 저장되던 문제 수정.
  업로드 응답을 Zod로 검증해 비정상 응답은 업로드 실패로 처리하고
  실패 토스트를 노출 (잘못된 빈 값 저장 방지)

## [0.1.0] - 2026-06-28

### Added

- **북마크 폴더 페이지** (`/bookmark`) — 폴더별로 북마크를 분류·탐색
  - 좌측 폴더 트리(데스크탑) / 상단 폴더 칩(모바일): 전체 · 미분류 · 사용자 폴더
  - 폴더 CRUD를 페이지 내에서 처리 (생성 / 이름 수정 / 삭제)
  - 정렬 4종 전환(최신 / 오래된 / 제목 / 조회수), URL 쿼리로 `folder`·`sort` 동기화
  - 무한 스크롤 게시글 목록 (기존 PostCard 재사용)
- **북마크 폴더 선택 UX** — YouTube Music 보관함 스타일 (탭 = 즉시 저장)
  - 데스크탑: Popover / 모바일: Bottom Sheet (`FolderSelector`)
  - 현재 폴더 ✓ 표시, "미분류" · "북마크 제거" · "+ 새 폴더 만들기" 항목
  - 북마크 버튼 클릭 시 단순 toggle 대신 폴더 선택 UI 오픈으로 변경
- 사이드바에 "북마크" 네비게이션 항목 추가
- `entities/folder`: 폴더 데이터 레이어(api·queries·schema),
  북마크 이동 시 옵티미스틱 업데이트(`useMoveBookmarkMutation`)

### Changed

- `post.schema`: `userInteractions.bookmarkFolderId` 필드 추가
  (게시글이 속한 폴더 표시용)

### Tests

- `folder.schema` Zod 스키마 및 `useMoveBookmarkMutation` 훅 테스트 추가 (16개)

### Notes

- BE API 의존: `/bookmark/folders` 등 폴더 API,
  `PostResponse.userInteractions.bookmarkFolderId` 필요
- 드래그앤드랍 · 다중 선택 · 폴더 공유는 차후 별도 작업

[Unreleased]: https://github.com/BAECHAN/link-sphere_FE_NEW/compare/v0.22.0...HEAD
[0.22.0]: https://github.com/BAECHAN/link-sphere_FE_NEW/compare/v0.21.0...v0.22.0
[0.21.0]: https://github.com/BAECHAN/link-sphere_FE_NEW/compare/v0.20.0...v0.21.0
[0.20.0]: https://github.com/BAECHAN/link-sphere_FE_NEW/compare/v0.19.0...v0.20.0
[0.19.0]: https://github.com/BAECHAN/link-sphere_FE_NEW/compare/v0.18.0...v0.19.0
[0.18.0]: https://github.com/BAECHAN/link-sphere_FE_NEW/compare/v0.17.0...v0.18.0
[0.17.0]: https://github.com/BAECHAN/link-sphere_FE_NEW/compare/v0.16.0...v0.17.0
[0.16.0]: https://github.com/BAECHAN/link-sphere_FE_NEW/compare/v0.15.0...v0.16.0
[0.15.0]: https://github.com/BAECHAN/link-sphere_FE_NEW/compare/v0.14.0...v0.15.0
[0.14.0]: https://github.com/BAECHAN/link-sphere_FE_NEW/compare/v0.13.0...v0.14.0
[0.13.0]: https://github.com/BAECHAN/link-sphere_FE_NEW/compare/v0.12.0...v0.13.0
[0.12.0]: https://github.com/BAECHAN/link-sphere_FE_NEW/compare/v0.11.0...v0.12.0
[0.11.0]: https://github.com/BAECHAN/link-sphere_FE_NEW/compare/v0.10.0...v0.11.0
[0.10.0]: https://github.com/BAECHAN/link-sphere_FE_NEW/compare/v0.9.0...v0.10.0
[0.9.0]: https://github.com/BAECHAN/link-sphere_FE_NEW/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/BAECHAN/link-sphere_FE_NEW/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/BAECHAN/link-sphere_FE_NEW/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/BAECHAN/link-sphere_FE_NEW/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/BAECHAN/link-sphere_FE_NEW/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/BAECHAN/link-sphere_FE_NEW/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/BAECHAN/link-sphere_FE_NEW/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/BAECHAN/link-sphere_FE_NEW/compare/v0.1.1...v0.2.0
[0.1.1]: https://github.com/BAECHAN/link-sphere_FE_NEW/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/BAECHAN/link-sphere_FE_NEW/releases/tag/v0.1.0
