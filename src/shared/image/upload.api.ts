import type { components } from '@/shared/api/generated/openapi.gen';
import { specClient } from '@/shared/api/spec-client';
import { ImageUploadError, NetworkError } from '@/shared/types/common.type';

type ImageUpload = components['schemas']['ImageUploadResponse'];
type ImageUploadStatus = components['schemas']['ImageUploadStatusResponse'];

/**
 * 이미지를 비공개 저장소(격리 S3)에 올리고 검사 결과를 확인하는 범용 API.
 * 백엔드는 용도(아바타/댓글 이미지 등)를 구분하지 않고, 리사이즈·결과를 기다리는 방식은 이 API를 감싸는
 * `shared/image/uploadImageAndGetUrl`이 처리한다. 직접 호출하지 말고 그쪽을 거친다.
 */
export const uploadApi = {
  /** 파일을 한 번 올릴 주소(10분 유효)를 받는다. 형식과 크기가 서명에 묶여 이 파일만 올릴 수 있다 */
  createImageUpload: async (file: File): Promise<ImageUpload> => {
    return await specClient.post('/upload/image', {
      body: { contentType: file.type, size: file.size },
    });
  },

  /**
   * 받은 주소로 파일을 올린다. 대상이 우리 백엔드가 아니라 S3라 `apiClient`(인증 헤더/인터셉터)를 쓰지 않고 주소에 든
   * 서명만으로 직접 fetch한다 - API 레이어를 건너뛴 게 아니다.
   * `If-None-Match: *`는 같은 이름의 파일이 없을 때만 저장하라는 조건이다. 이미 올린 주소면 412로 거절되니 다시 올릴 때는 새 주소를 받는다.
   */
  putImage: async (uploadUrl: string, file: File): Promise<void> => {
    const response = await fetch(uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': file.type, 'If-None-Match': '*' },
      body: file,
    }).catch(() => {
      throw new NetworkError();
    });

    if (!response.ok) {
      // S3는 혼잡할 때 503을 준다(https://docs.aws.amazon.com/AmazonS3/latest/API/ErrorResponses.html)
      throw new ImageUploadError(response.status >= 500 ? 'storageUnavailable' : 'failed');
    }
  },

  /** 서버가 파일 내용을 검사해 새로 그렸는지 확인한다. 아직이면 PROCESSING, 거절이면 이유별 code의 400이 온다 */
  completeImageUpload: async (uploadId: string): Promise<ImageUploadStatus> => {
    return await specClient.post('/upload/image/{uploadId}/complete', { path: { uploadId } });
  },

  /** 올렸지만 쓰지 않기로 한 이미지를 지운다. 검사 중이거나 댓글·프로필이 쓰는 이미지는 서버가 남기고 성공으로 답한다 */
  deleteImageUpload: async (uploadId: string): Promise<void> => {
    await specClient.delete('/upload/image/{uploadId}', { path: { uploadId } });
  },
};
