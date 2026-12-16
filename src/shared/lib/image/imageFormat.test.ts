import { describe, it, expect } from 'vitest';
import { isAllowedImageType } from '@/shared/lib/image/imageFormat';

describe('imageFormat', () => {
  it('허용 목록의 MIME은 통과시킨다', () => {
    expect(isAllowedImageType('image/jpeg')).toBe(true);
    expect(isAllowedImageType('image/webp')).toBe(true);
  });

  it('브라우저가 이미지로 보더라도 허용 목록 밖 형식(svg·bmp·tiff·ico·heic·heif)은 거부한다', () => {
    [
      'image/svg+xml',
      'image/bmp',
      'image/tiff',
      'image/x-icon',
      'image/heic',
      'image/heif',
    ].forEach((type) => {
      expect(isAllowedImageType(type)).toBe(false);
    });
  });

  it('MIME이 비었거나 이미지가 아니면 거부한다', () => {
    expect(isAllowedImageType('')).toBe(false);
    expect(isAllowedImageType('application/pdf')).toBe(false);
  });

  it('Object 기본 프로퍼티 이름은 허용 형식으로 오인하지 않는다', () => {
    expect(isAllowedImageType('toString')).toBe(false);
  });
});
