import type { components } from '@/shared/api/generated/openapi.gen';
import { specClient } from '@/shared/api/spec-client';
import {
  ImageUploadError,
  ImageUploadFailureReason,
  NetworkError,
} from '@/shared/types/common.type';

type SignedUploadUrl = components['schemas']['UploadUrlResponse'];
type ImageUpload = components['schemas']['ImageUploadResponse'];
type ImageUploadStatus = components['schemas']['ImageUploadStatusResponse'];

// Supabase Storage는 버킷 용량·형식 제한 위반도 HTTP 400으로 돌려주고 실제 원인은 본문 statusCode
// ("413"·"415")에 담는다. 혼잡(429)·장애(5xx, DB 타임아웃 544)는 HTTP 상태로 온다(storage 서버 소스
// 조사, docs/COMMENT.md "실패 안내 — 원인과 할 일을 버튼 위에" 참고). 본문이 없거나 JSON이 아니면 HTTP 상태로 판정한다.
async function resolveStorageFailureReason(response: Response): Promise<ImageUploadFailureReason> {
  const body: unknown = await response.json().catch(() => null);
  const bodyStatus =
    body && typeof body === 'object' && 'statusCode' in body ? Number(body.statusCode) : NaN;
  const status = Number.isNaN(bodyStatus) ? response.status : bodyStatus;

  if (status === 413) {
    return 'tooLarge';
  }

  if (status === 415) {
    return 'unsupportedType';
  }

  if (status === 429 || status >= 500) {
    return 'storageUnavailable';
  }

  return 'failed';
}

/**
 * 이미지를 비공개 저장소(격리 S3)에 올리고 검사 결과를 확인하는 범용 API.
 * 백엔드는 용도(아바타/댓글 이미지 등)를 구분하지 않고, 리사이즈·결과를 기다리는 방식은 이 API를 감싸는
 * `shared/lib/upload/uploadImageAndGetUrl`이 처리한다. 직접 호출하지 말고 그쪽을 거친다.
 *
 * getSignedUploadUrl·uploadFileDirectly는 Supabase에 바로 올리던 옛 방식이다. 지금은 부르는 곳이 없고, 새 방식을 되돌릴
 * 일이 없는지 일주일 본 뒤 BE의 옛 API와 함께 지운다(docs/plans/2026-12-15-image-upload-main.md PR 6).
 */
export const uploadApi = {
  /** 파일을 올릴 주소(10분 유효)를 받는다. 형식과 크기가 서명에 묶여 이 파일만 올릴 수 있다 */
  createImageUpload: async (file: File): Promise<ImageUpload> => {
    return await specClient.post('/upload/image', {
      body: { contentType: file.type, size: file.size },
    });
  },

  /** 받은 주소로 파일을 올린다. 대상이 백엔드가 아니라 S3라 `apiClient`를 쓰지 않는다(아래 uploadFileDirectly와 같다) */
  putImage: async (uploadUrl: string, file: File): Promise<void> => {
    const response = await fetch(uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': file.type },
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

  /** 업로드할 파일 확장자로 서명된 업로드 URL을 발급받는다 */
  getSignedUploadUrl: async (fileExtension: string): Promise<SignedUploadUrl> => {
    return await specClient.post('/upload/signed-url', { body: { fileExtension } });
  },

  /**
   * 발급받은 서명 URL로 파일을 스토리지에 직접 업로드한다.
   * 대상이 우리 백엔드가 아니라 스토리지이므로 `apiClient`(인증 헤더/인터셉터)를 쓰지 않고
   * 서명 토큰만으로 직접 fetch한다 - API 레이어를 건너뛴 게 아니다.
   */
  uploadFileDirectly: async (signed: SignedUploadUrl, file: File): Promise<void> => {
    const response = await fetch(signed.uploadUrl, {
      method: 'PUT',
      headers: {
        apikey: signed.token,
        Authorization: `Bearer ${signed.token}`,
        'Content-Type': file.type || 'application/octet-stream',
        'cache-control': 'public, max-age=31536000, immutable',
      },
      body: file,
    }).catch(() => {
      throw new NetworkError();
    });
    if (!response.ok) {
      throw new ImageUploadError(await resolveStorageFailureReason(response));
    }
  },
};
