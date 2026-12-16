/** 내 댓글 목록(무한 스크롤) 페이지당 개수. POST_PAGE_SIZE와 동일한 값을 쓴다. */
export const COMMENT_PAGE_SIZE = 10;

/**
 * 댓글 본문 상한(UTF-8 바이트). 한글 1자 = 3바이트이므로 한글 기준 약 2,000자.
 * CloudFront WAF(AWSManagedRulesCommonRuleSet의 SizeRestrictions_BODY, 기본값 그대로 유지 -
 * 커스텀 크기 룰은 CloudFront Pro 플랜 전용이라 이 계정에서 못 만든다)가 요청 바디
 * 8,192바이트 초과를 403(HTML)으로 반환해 앱 에러 처리를 못 타므로, 그 앞에서 막는 것이
 * 목적이다. 6,000바이트는 이미지 URL 5개(~650B)·JSON 봉투를 더해도 8,192B 벽에 여유 있게
 * 들어가도록 잡은 값이다. 상수를 바꾸면 안내 문구(`TEXTS.validation.commentContentTooLong`)의
 * "한글 2,000자" 표기도 함께 고쳐야 한다. BE `CommentLimits.MAX_CONTENT_BYTES`와 같은 값 - 스펙에는
 * `x-max-bytes` 확장으로 실리고 comment.contract.test.ts가 이 값과 대조한다.
 */
export const MAX_COMMENT_CONTENT_BYTES = 6_000;

/** 한글 1자의 UTF-8 바이트 수 - 바이트 상한을 "한글 기준 글자 수"로 바꿔 보여줄 때 쓴다 */
export const HANGUL_UTF8_BYTES = 3;

/**
 * 댓글 입력칸 글자 수의 상한(한글 기준 2,000자). 글자 수는 바이트 ÷ 3을 올림해 세므로
 * (CommentUtil.countHangulEquivalentChars), 바이트 상한이 3의 배수일 때만 "글자 수가 이 값을 넘는다"와
 * "바이트가 MAX_COMMENT_CONTENT_BYTES를 넘는다"가 정확히 같아진다 - 바이트 상한을 바꿀 때 3의 배수로 둔다.
 */
export const MAX_COMMENT_CONTENT_HANGUL_CHARS = MAX_COMMENT_CONTENT_BYTES / HANGUL_UTF8_BYTES;

/**
 * 댓글 요청의 실제 전송 바이트(JSON.stringify({content, images}), UTF-8) 상한.
 * MAX_COMMENT_CONTENT_BYTES는 content 원본 글자수만 재기 때문에, 줄바꿈이 많은 글(JSON
 * 이스케이프로 \n이 2바이트가 됨)이나 이미지를 여러 장 붙인 경우엔 원본 바이트로는
 * 상한 밑인데도 실제 전송량은 WAF의 8,192바이트 벽을 넘을 수 있다(2026-09-06 실사용자
 * 재현: 짧은 줄이 매우 많은 글). 7,500은 그 벽 대비 약 700바이트 여유를 둔 값 -
 * `CommentUtil.estimateCommentPayloadBytes`로 실제 전송될 JSON과 같은 모양을 만들어 재므로
 * 이스케이프·배열 문법 오버헤드까지 정확히 반영된다.
 */
export const MAX_COMMENT_PAYLOAD_BYTES = 7_500;

/**
 * 아직 업로드 전(File)이라 실제 URL을 모르는 이미지 1장의 전송 바이트 추정치.
 * 새로 올린 이미지는 `https://linksphere.click/uploads/<uuid>.webp`로 74바이트다. 2026-12-16 전에 올린 Supabase
 * 주소가 실측 150~160바이트대라 그때 여유를 두고 잡은 200을 그대로 쓴다.
 */
export const ESTIMATED_IMAGE_URL_BYTES = 200;

/**
 * 크롤링 중인 링크 카드가 있는 동안 댓글 목록을 다시 받는 간격(2026-11-29 사용자 결정). 마지막 응답이나 캐시 변경부터 센다.
 * 언제까지 받을지는 여기서 정하지 않는다 - BE가 등록·수정 뒤 1분이 지나면 표시(`isPending`)를 내린다(docs/COMMENT.md §7).
 */
export const COMMENT_LINK_PREVIEW_REFETCH_INTERVAL_MS = 2_000;

/**
 * 게시글 카드의 댓글 아이콘이 붙이는 해시. CommentList가 이 값을 보고 댓글 영역(제목 +
 * 데스크톱 작성 폼)으로 스크롤한다. DOM id로 두지 않는다 - 같은 id의 요소가 있으면
 * react-router ScrollRestoration이 먼저 즉시 점프해(캐시 재방문·상세 안 클릭) 부드러운
 * 스크롤이 안 보인다.
 */
export const COMMENT_SECTION_HASH = '#comments';
