import { specClient } from '@/shared/api/spec-client';
import { IDEMPOTENCY_KEY_HEADER } from '@/shared/config/api';
import { Comment, MyCommentListResponse } from '@/entities/comment/model/comment.schema';
import { uploadImageAndGetUrl } from '@/shared/lib/upload/uploadImageAndGetUrl';
import { ImageUploadError, PaginationRequest } from '@/shared/types/common.type';

// 올리기와 검사 결과를 기다리기는 모두 함께 진행한다 - 나눠서 하면 기다림이 쌓인다. 메모리를 많이 쓰는 줄이기만
// uploadImageAndGetUrl이 두 장씩 한다. 순서는 유지해야 한다(buildFinalContent가 배열 순서대로 이어붙임).
// existingCount는 수정 폼에 이미 있던 이미지 수다 - 화면에서 새 첨부보다 앞에 보여 실패한 이미지의 순번에 더한다.
async function uploadCommentImages(images: File[] = [], existingCount = 0): Promise<string[]> {
  const hasManyImages = existingCount + images.length > 1;

  return await Promise.all(
    images.map(async (file, index) => {
      try {
        return await uploadImageAndGetUrl(file);
      } catch (error) {
        if (error instanceof ImageUploadError) {
          // 올리는 중에 다시 등록하면 앞 요청과 같은 오류 객체를 받으므로, 한 장뿐일 때도 앞 요청이 적은 순번을 지운다
          error.position = hasManyImages ? existingCount + index + 1 : undefined;
        }

        throw error;
      }
    })
  );
}

export const commentApi = {
  fetchCommentList: async (postId: string): Promise<Comment[]> => {
    return await specClient.get('/post/{postId}/comment', { path: { postId } });
  },

  fetchMyCommentList: async (payload: PaginationRequest): Promise<MyCommentListResponse> => {
    const { cursor, size } = payload;

    return await specClient.get('/comment/my', { query: { size, ...(cursor && { cursor }) } });
  },

  createComment: async (
    postId: string,
    payload: { content?: string; images?: File[] },
    idempotencyKey: string
  ): Promise<Comment> => {
    const images = await uploadCommentImages(payload.images);

    return await specClient.post(
      '/post/{postId}/comment',
      {
        path: { postId },
        body: { content: payload.content, images },
      },
      { headers: { [IDEMPOTENCY_KEY_HEADER]: idempotencyKey } }
    );
  },

  createReply: async (
    commentId: string,
    payload: { content?: string; images?: File[] },
    idempotencyKey: string
  ): Promise<Comment> => {
    const images = await uploadCommentImages(payload.images);

    return await specClient.post(
      '/comment/{commentId}/reply',
      {
        path: { commentId },
        body: { content: payload.content, images },
      },
      { headers: { [IDEMPOTENCY_KEY_HEADER]: idempotencyKey } }
    );
  },

  deleteComment: async (commentId: string): Promise<void> => {
    await specClient.delete('/comment/{commentId}', { path: { commentId } });
  },

  updateComment: async (
    commentId: string,
    payload: { content?: string; images?: File[]; existingImages?: string[] }
  ): Promise<Comment> => {
    const uploaded = await uploadCommentImages(payload.images, payload.existingImages?.length);
    const images = [...(payload.existingImages ?? []), ...uploaded];

    return await specClient.patch('/comment/{commentId}', {
      path: { commentId },
      body: { content: payload.content, images },
    });
  },
};
