// 개발 환경(DEV)에서는 Vite Proxy('/api')를 통해 CORS를 우회하고,

// 빌드본은 환경변수(VITE_API_BASE_URL)가 있으면 그 값을, 없으면 같은 출처의 /api를 씁니다. 운영 배포는 넣지 않아 /api로 갑니다.
const API_BASE_URL: string = import.meta.env.DEV
  ? '/api'
  : (import.meta.env.VITE_API_BASE_URL ?? '/api');

/** API 경로 prefix. 엔드포인트 조합 및 외부 재사용용 */
const API_BASES = {
  account: '/account',
  auth: '/auth',
  common: '/common',
  post: '/post',
  comment: '/comment',
  bookmark: '/bookmark',
  upload: '/upload',
  fcm: '/fcm',
} as const;

const API_ENDPOINTS = {
  auth: {
    login: `${API_BASES.auth}/login`,
    logout: `${API_BASES.auth}/logout`,
    logoutAll: `${API_BASES.auth}/logout-all`,
    refresh: `${API_BASES.auth}/refresh`,
    account: `${API_BASES.auth}/account`,
    updateAccount: `${API_BASES.auth}/account`,
    changePassword: `${API_BASES.auth}/account/password`,
    deleteAccount: `${API_BASES.auth}/account/deletion`,
    nicknameAvailability: `${API_BASES.auth}/account/nickname-availability`,
    emailAvailability: `${API_BASES.auth}/email-availability`,
    signup: `${API_BASES.auth}/signup`,
    passwordResetRequest: `${API_BASES.auth}/password-reset/request`,
    passwordResetConfirm: `${API_BASES.auth}/password-reset/confirm`,
    emailVerificationRequest: `${API_BASES.auth}/email-verification/request`,
    emailVerificationConfirm: `${API_BASES.auth}/email-verification/confirm`,
  },

  upload: {
    image: `${API_BASES.upload}/image`,
    imageComplete: (uploadId: string) => `${API_BASES.upload}/image/${uploadId}/complete`,
  },

  fcm: {
    token: `${API_BASES.fcm}/token`,
  },

  post: {
    base: API_BASES.post,
    postLike: (postId: string) => `${API_BASES.post}/${postId}/like`,
    commentLike: (commentId: string) => `${API_BASES.comment}/${commentId}/like`,

    postBookmark: (postId: string) => `${API_BASES.post}/${postId}/bookmark`,

    postComment: (postId: string) => `${API_BASES.post}/${postId}/comment`,
    comment: (commentId: string) => `${API_BASES.comment}/${commentId}`,
    commentReply: (commentId: string) => `${API_BASES.comment}/${commentId}/reply`,
    myComments: `${API_BASES.comment}/my`,
    // GET /post/* 가 비로그인에게 열려 있어 BE가 /post 밖에 둔 로그인 전용 경로(LinkPreviewController)
    linkPreview: '/link-preview',
  },

  common: {
    base: API_BASES.common,
    categoryOption: `${API_BASES.common}/category-option`,
  },

  bookmark: {
    base: API_BASES.bookmark,
    folders: `${API_BASES.bookmark}/folders`,
    folder: (folderId: string) => `${API_BASES.bookmark}/folders/${folderId}`,
    folderPin: (folderId: string) => `${API_BASES.bookmark}/folders/${folderId}/pin`,
    folderPosts: (folderKey: string) => `${API_BASES.bookmark}/folders/${folderKey}/posts`,
    postFolder: (postId: string, folderId: string) =>
      `${API_BASES.bookmark}/${postId}/folders/${folderId}`,
    postFolders: (postId: string) => `${API_BASES.bookmark}/${postId}/folders`,
    batchDelete: `${API_BASES.bookmark}/batch/delete`,
  },
} as const;

// 등록 요청 재전송을 서버가 알아보는 헤더(docs/FE-ARCHITECTURE.md §27)
const IDEMPOTENCY_KEY_HEADER = 'Idempotency-Key';

export { API_BASE_URL, API_ENDPOINTS, IDEMPOTENCY_KEY_HEADER };
