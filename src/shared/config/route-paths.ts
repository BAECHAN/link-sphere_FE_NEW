const ROUTES_BASE = {
  POST: '/post',
  AUTH: '/auth',
} as const;

const ROUTES_PATHS = {
  HOME: '/',
  POST: {
    ROOT: ROUTES_BASE.POST,
    SUBMIT: `${ROUTES_BASE.POST}/submit`,
    EDIT: `${ROUTES_BASE.POST}/edit/:id`,
  },
  AUTH: {
    LOGIN: `${ROUTES_BASE.AUTH}/login`,
    SIGNUP: `${ROUTES_BASE.AUTH}/sign-up`,
    FORGOT_PASSWORD: `${ROUTES_BASE.AUTH}/forgot-password`,
    RESET_PASSWORD: `${ROUTES_BASE.AUTH}/reset-password`,
    VERIFY_EMAIL: `${ROUTES_BASE.AUTH}/verify-email`,
  },
  BOOKMARK: '/bookmark',
  MY_COMMENTS: '/my/comments',
  MY_ACCOUNT: '/my/account',
  NOTIFICATIONS: '/notifications',
  WHATS_NEW: '/whats-new',
  GUIDELINES: '/guidelines',
  VERSION: '/version',
  // Error
  FORBIDDEN: '/403',
  SERVER_ERROR: '/500',
  NOT_FOUND: '*',
} as const;

// 인증이 필요없는 공개 경로들
const PUBLIC_PATHS = [
  ROUTES_PATHS.AUTH.LOGIN,
  ROUTES_PATHS.AUTH.SIGNUP,
  ROUTES_PATHS.AUTH.FORGOT_PASSWORD,
  ROUTES_PATHS.AUTH.RESET_PASSWORD,
] as const;

// 로그인이 필요한(ProtectedRoute로 감싸진) 경로인지 판별
const isProtectedPath = (pathname: string): boolean => {
  const editPrefix = ROUTES_PATHS.POST.EDIT.replace('/:id', ''); // '/post/edit'

  return (
    pathname.startsWith(ROUTES_PATHS.POST.SUBMIT) ||
    pathname.startsWith(editPrefix) ||
    pathname.startsWith(ROUTES_PATHS.BOOKMARK) ||
    pathname.startsWith(ROUTES_PATHS.MY_COMMENTS) ||
    pathname.startsWith(ROUTES_PATHS.MY_ACCOUNT) ||
    pathname.startsWith(ROUTES_PATHS.NOTIFICATIONS)
  );
};

export { ROUTES_PATHS, PUBLIC_PATHS, isProtectedPath };
