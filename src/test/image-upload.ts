import { vi } from 'vitest';
import { uploadApi } from '@/shared/image/upload.api';
import { ApiError } from '@/shared/types/common.type';

/** 올리기가 끝나기를 기다리는 waitFor 옵션 - uploadImageAndGetUrl이 검사 결과를 1초 뒤에 처음 확인한다 */
export const UPLOAD_SETTLE = { timeout: 3_000 };

export const publicUrlOf = (name: string) => `https://site/uploads/${name}.webp`;

/**
 * 업로드 API를 파일 이름으로 움직이게 바꾼다. 이름이 곧 업로드 id라서, 어느 파일을 몇 번 올렸고 어느 파일을 지웠는지를
 * 호출 기록으로 본다. rejected에 적은 파일은 그 code로 거절하고 나머지는 통과시킨다.
 */
export function mockUploadApi({ rejected = {} }: { rejected?: Record<string, string> } = {}) {
  return {
    create: vi
      .spyOn(uploadApi, 'createImageUpload')
      .mockImplementation(async (file) => ({ uploadId: file.name, uploadUrl: 'https://q/upload' })),
    put: vi.spyOn(uploadApi, 'putImage').mockResolvedValue(undefined),
    complete: vi.spyOn(uploadApi, 'completeImageUpload').mockImplementation(async (uploadId) => {
      const code = rejected[uploadId];

      if (code) {
        throw new ApiError({ status: 400, code, message: 'rejected', timestamp: '' });
      }

      return { status: 'READY', publicUrl: publicUrlOf(uploadId) };
    }),
    remove: vi.spyOn(uploadApi, 'deleteImageUpload').mockResolvedValue(undefined),
  };
}

export const imageFile = (name: string) => new File(['img'], name, { type: 'image/png' });
