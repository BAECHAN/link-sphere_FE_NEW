import { specClient } from '@/shared/api/spec-client';
import { IDEMPOTENCY_KEY_HEADER } from '@/shared/config/api';
import NProgress from 'nprogress';

// 기본 막대에는 ARIA에 없는 role="bar"가 붙어 있어 막대만 그리는 틀로 바꾼다(nprogress 0.2.0 nprogress.js:28-32)
NProgress.configure({
  showSpinner: false,
  template: '<div class="bar"><div class="peg"></div></div>',
  barSelector: '.bar',
});
import {
  CreatePost,
  CreatePostResponse,
  LinkPreview,
  PostListResponse,
  PostListRequest,
  Post,
  PostMemo,
  PostViewRecord,
  UpdatePostRequest,
} from '@/entities/post/model/post.schema';

export const postApi = {
  /**
   * 포스트 등록
   * @param payload - 등록할 포스트 정보
   * @param idempotencyKey - 재전송을 서버가 알아보는 키(IdempotencyKeyUtil)
   * @returns CreatePostResponse
   */
  createPost: async (payload: CreatePost, idempotencyKey: string): Promise<CreatePostResponse> => {
    // keepalive: 폼이 응답을 기다리는 동안 탭을 닫거나 새로고침해도
    // 브라우저가 이미 시작된 요청을 끝까지 전송하도록 보장한다.
    return await specClient.post(
      '/post',
      { body: payload },
      { keepalive: true, headers: { [IDEMPOTENCY_KEY_HEADER]: idempotencyKey } }
    );
  },

  /**
   * 포스트 목록 조회
   * @param payload - 페이지네이션 정보 + 검색 필터
   * @returns PostListResponse
   */
  fetchPosts: async (payload: PostListRequest): Promise<PostListResponse> => {
    const { cursor, size, search, category, filter, nickname, author } = payload;

    if (!cursor) {
      NProgress.start();
    }

    try {
      const searchParams: PostListRequest = {
        size,
        ...(cursor && { cursor }),
        ...(search && { search }),
        ...(category && { category }),
        ...(filter && { filter }),
        ...(nickname && { nickname }),
        ...(author && { author }),
      };

      return await specClient.get('/post', { query: searchParams });
    } finally {
      if (!cursor) {
        NProgress.done();
      }
    }
  },

  /**
   * 작성 중 링크 미리보기 - 서버가 URL을 크롤링해 제목·설명·썸네일을 돌려준다(10분 캐시).
   * 등록 요청과 같은 정규화된 URL을 넘겨야 BE 캐시가 등록 때 재사용된다.
   * @param url - UrlUtil.normalizeUrl을 거친 URL
   */
  fetchLinkPreview: async (url: string): Promise<LinkPreview> => {
    return await specClient.get('/link-preview', { query: { url } });
  },

  fetchPostDetail: async (postId: string): Promise<Post> => {
    return await specClient.get('/post/{id}', { path: { id: postId } });
  },

  /**
   * 상세 화면이 뜰 때 조회를 기록한다 — 같은 회원(비로그인은 같은 IP)은 하루에 한 번만 조회수가 오르고,
   * 로그인 상태면 최근 열람 시각은 매번 갱신된다.
   * @returns 서버가 이번 조회를 셀지 판단한 뒤의 조회수
   */
  recordPostView: async (postId: string): Promise<PostViewRecord> => {
    return await specClient.post('/post/{id}/view', { path: { id: postId } });
  },

  updatePostVisibility: async (postId: string, isPrivate: boolean): Promise<Post> => {
    return await specClient.patch('/post/{id}/visibility', {
      path: { id: postId },
      body: { isPrivate },
    });
  },

  updatePost: async (postId: string, payload: UpdatePostRequest): Promise<Post> => {
    // keepalive: createPost와 동일한 이유 - 응답을 기다리는 동안 탭을 닫거나 새로고침해도
    // 브라우저가 이미 시작된 요청을 끝까지 전송하도록 보장한다.
    return await specClient.patch(
      '/post/{id}',
      { path: { id: postId }, body: payload },
      // keepEmptyStrings: 빈 제목은 "링크에서 다시 가져오기", null은 "그대로 두기"라 빈 글자를 그대로 보낸다
      { keepalive: true, keepEmptyStrings: true }
    );
  },

  /**
   * 이 글에 적은 내 메모를 바꾼다. 내 글이 아니어도 볼 수 있는 글이면 된다. 빈 글자를 보내면 지운다.
   */
  updatePostMemo: async (postId: string, memo: string): Promise<PostMemo> => {
    return await specClient.put(
      '/post/{id}/memo',
      { path: { id: postId }, body: { memo } },
      // keepEmptyStrings: 빈 글자가 "지우기"라 그대로 보낸다. null로 바뀌면 서버가 400을 준다
      { keepalive: true, keepEmptyStrings: true }
    );
  },

  deletePost: async (postId: string): Promise<void> => {
    return await specClient.delete('/post/{id}', { path: { id: postId } });
  },
};
