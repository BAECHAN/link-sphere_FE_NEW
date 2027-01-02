import type { components } from '@/shared/api/generated/openapi.gen';

type ServerErrorCode = components['schemas']['ErrorCode'];

// BE ErrorCode에 없는 코드나 이름과 다른 값을 적으면 컴파일이 실패한다. 새 코드는 BE에 먼저 배포하고 스펙을 갱신해야
// 적을 수 있다(docs/OPENAPI-CODEGEN.md §5-2). EDGE_BLOCKED만 앱이 붙이는 이름이라 BE 목록에 없다
export const SERVER_ERROR_CODE = {
  // Auth
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  INVALID_TOKEN: 'INVALID_TOKEN',
  NOT_LOGGED_IN: 'NOT_LOGGED_IN',
  ACCESS_DENIED: 'ACCESS_DENIED',
  MISSING_REFRESH_TOKEN: 'MISSING_REFRESH_TOKEN',
  INVALID_REFRESH_TOKEN: 'INVALID_REFRESH_TOKEN',
  // refresh 요청의 X-Access-Token(원 요청이 보낸 토큰)과 refresh 쿠키의 회원이 다름 - 다른 탭에서 다른 계정으로
  // 로그인해 공유 쿠키가 바뀐 경우다. BE는 새 토큰을 발급하지 않는다(409, client.ts handleTokenExpired)
  SESSION_MISMATCH: 'SESSION_MISMATCH',
  // 비밀번호 변경·회원 탈퇴 시 현재 비밀번호 재확인 실패(BE InvalidCredentialsException)
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  // 비밀번호를 연속 5번 틀려 잠김(429) - 시간이 지나도 풀리지 않고 비밀번호를 새로 정해야 풀린다. Retry-After가 없다
  PASSWORD_LOCKED: 'PASSWORD_LOCKED',
  // 새로 정하는 비밀번호가 추측하기 쉬움(가입·변경·재설정, 400)
  WEAK_PASSWORD: 'WEAK_PASSWORD',
  // 비밀번호재설정·이메일인증 토큰 전용(위 INVALID_REFRESH_TOKEN과 별개 - BE
  // InvalidActionTokenException 참고)
  INVALID_ACTION_TOKEN: 'INVALID_ACTION_TOKEN',
  DUPLICATE_NICKNAME: 'DUPLICATE_NICKNAME',
  // 이메일 미인증 상태에서 글쓰기·댓글쓰기 시도(BE EmailNotVerifiedException) - FE도
  // 제출 전에 emailVerified를 먼저 확인해 막지만, 그 사이 인증 상태가 바뀌는 등의
  // 경우를 대비한 서버 쪽 방어 계층 중복
  EMAIL_NOT_VERIFIED: 'EMAIL_NOT_VERIFIED',

  // Post 등록·수정·미리보기 - URL 검증 실패 원인(BE SafeUrlValidator, 2026-10-03 분리)
  INVALID_URL: 'INVALID_URL',
  URL_UNRESOLVABLE: 'URL_UNRESOLVABLE',
  URL_NOT_ALLOWED: 'URL_NOT_ALLOWED',
  // URL 코드 분리 이전 BE가 보내던 코드 - 배포 순서가 어긋난 경우에 대비해 같은 안내로 받는다
  INVALID_INPUT: 'INVALID_INPUT',
  FOLDER_NOT_FOUND: 'FOLDER_NOT_FOUND',
  // 같은 회원에게 같은 이름의 폴더가 이미 있음(BE DuplicateBookmarkFolderNameException, 409)
  DUPLICATE_FOLDER_NAME: 'DUPLICATE_FOLDER_NAME',
  // 회원당 북마크 저장 한도(10,000개)에 닿음 - 북마크 저장·폴더 담기·북마크와 함께 글 등록(BE BookmarkLimitExceededException, 409)
  BOOKMARK_LIMIT_EXCEEDED: 'BOOKMARK_LIMIT_EXCEEDED',
  // 회원당 폴더 한도(200개)에 닿음 - 폴더 만들기(BE BookmarkFolderLimitExceededException, 409)
  BOOKMARK_FOLDER_LIMIT_EXCEEDED: 'BOOKMARK_FOLDER_LIMIT_EXCEEDED',
  POST_NOT_FOUND: 'POST_NOT_FOUND',
  // 운영자가 숨긴 글을 글쓴이가 아닌 사람이 열거나 댓글을 달려 함(BE PostHiddenException, 404). 권리 침해 요청으로
  // 숨겼으면 코드가 다르다
  POST_HIDDEN: 'POST_HIDDEN',
  POST_HIDDEN_FOR_RIGHTS: 'POST_HIDDEN_FOR_RIGHTS',
  FORBIDDEN: 'FORBIDDEN',
  // 키가 다른데 같은 회원이 1시간 안에 같은 URL을 또 등록(BE DuplicatePostException, 409)
  DUPLICATE_POST: 'DUPLICATE_POST',

  // Comment 답글·수정 대상 없음, 삭제된 댓글 수정 시도(BE #68)
  COMMENT_NOT_FOUND: 'COMMENT_NOT_FOUND',
  COMMENT_DELETED: 'COMMENT_DELETED',
  // 키가 다른데 같은 회원이 1분 안에 같은 대상에 같은 본문을 또 등록(BE DuplicateCommentException, 409)
  DUPLICATE_COMMENT: 'DUPLICATE_COMMENT',
  // 글 하나의 댓글 한도(500개, 본문 합계 500KB)에 닿음 - 등록·답글(BE CommentLimitExceededException, 409). 수정은 더 길게
  // 고쳐 합계를 넘을 때만 온다
  COMMENT_LIMIT_EXCEEDED: 'COMMENT_LIMIT_EXCEEDED',

  // 다시 봐 달라고 한 글·댓글이 이미 다시 보이게 됨(BE ContentNotHiddenException, 409)
  CONTENT_NOT_HIDDEN: 'CONTENT_NOT_HIDDEN',

  // 앱이 정한 요청 한도에 닿음(BE RateLimitExceededException, 429). 이 코드가 없는 429는 서버가 바쁜 것이다
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',

  // Upload - 올린 파일을 내용으로 검사한 결과(BE InvalidImageException)
  INVALID_IMAGE: 'INVALID_IMAGE',
  IMAGE_TOO_LARGE: 'IMAGE_TOO_LARGE',
  IMAGE_TOO_COMPLEX: 'IMAGE_TOO_COMPLEX',
  IMAGE_TOO_MANY_FRAMES: 'IMAGE_TOO_MANY_FRAMES',
  // Upload - 회원당 업로드 한도(BE ImageUploadController). 이 코드가 아닌 429는 서버가 바쁜 것이다
  UPLOAD_LIMIT_PER_MINUTE: 'UPLOAD_LIMIT_PER_MINUTE',
  UPLOAD_LIMIT_PER_HOUR: 'UPLOAD_LIMIT_PER_HOUR',

  // Common
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
  // CloudFront/WAF가 앱에 닿기 전에 막은 요청 (403 + 비-JSON HTML 응답)
  EDGE_BLOCKED: 'EDGE_BLOCKED',
} as const satisfies { [K in ServerErrorCode | 'EDGE_BLOCKED']?: K };
