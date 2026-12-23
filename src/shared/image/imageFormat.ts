import { UPLOAD_IMAGE_MIME_TYPES } from '@/shared/config/image-format';

/** 업로드를 허용하는 이미지 형식인지 - 파일명이 아니라 브라우저가 판정한 MIME(File.type)으로 본다. */
export function isAllowedImageType(mimeType: string): boolean {
  return UPLOAD_IMAGE_MIME_TYPES.includes(mimeType);
}
