import { describe, expect, it } from 'vitest';
import { getTransformedImageUrl, isTransformableImageUrl } from '@/shared/lib/image/supabaseImage';

const UPLOAD_URL = 'https://linksphere.click/uploads/0193c9a2-7b1e-7c5d-9f00-5a1b2c3d4e5f.webp';

describe('우리 저장소에 올린 이미지(/uploads/)', () => {
  it('아바타 크기(160 이하)면 _160, 그보다 크면 _800 사본 주소로 바꾼다', () => {
    const sized = (suffix: string) => UPLOAD_URL.replace('.webp', `${suffix}.webp`);

    expect(getTransformedImageUrl(UPLOAD_URL, { width: 48 })).toBe(sized('_160'));
    expect(getTransformedImageUrl(UPLOAD_URL, { width: 160 })).toBe(sized('_160'));
    expect(getTransformedImageUrl(UPLOAD_URL, { width: 800 })).toBe(sized('_800'));
  });

  it('정사각 자리를 미리 잡는 대상이다', () => {
    expect(isTransformableImageUrl(UPLOAD_URL)).toBe(true);
  });

  it('이름이 UUID가 아닌 다른 사이트의 /uploads/ 이미지는 원본 그대로 둔다', () => {
    const external = 'https://example.com/uploads/photo.webp';

    expect(isTransformableImageUrl(external)).toBe(false);
    expect(getTransformedImageUrl(external, { width: 800 })).toBe(external);
  });
});
