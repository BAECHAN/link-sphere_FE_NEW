/**
 * 업로드를 허용하는 이미지 형식(MIME → 업로드할 때 쓰는 확장자).
 *
 * 아래 네 곳이 이 목록을 함께 따라야 한다 - 어긋나면 고를 때는 통과한 파일을 BE가 거부한다.
 * - FE 첨부(useImageAttachments)·아바타(useUpdateAccount): 이 목록 밖이면 고르는 즉시 안내
 * - BE `ImageUploadService`의 허용 형식: 이 표의 키를 모두 포함해야 한다
 * - infra 검사 함수(`functions/image-processor/process.mjs`)의 허용 형식: 파일 내용으로 판정한다
 * - 렌더러(MarkdownContent·imageContent의 확장자 정규식): 이 표의 확장자를 모두 포함해야 한다
 *
 * SVG는 넣지 않는다 - 파일 안에 스크립트를 담을 수 있는 형식이다(2026-12-15 사용자 결정,
 * docs/plans/2026-12-15-image-upload-main.md). 전에 올린 SVG와 본문에 링크로 넣은 SVG는 계속 보인다.
 *
 * HEIC·HEIF는 넣지 않는다 - MDN 웹 이미지 형식 가이드에 없는 형식이라 올려도 보는 브라우저에 따라 깨질
 * 수 있다(2026-10-05 사용자 결정). 사용자 안내 문구(TEXTS.validation.imageFileOnly)도 이 목록을
 * 나열하므로 함께 고친다.
 */
export const UPLOAD_IMAGE_EXTENSION_BY_MIME: Readonly<Record<string, string>> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/avif': 'avif',
};
