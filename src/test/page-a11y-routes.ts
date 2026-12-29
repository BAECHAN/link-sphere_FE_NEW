import { ROUTES_PATHS } from '@/shared/config/route-paths';

/**
 * e2e 접근성 검사(e2e/page-a11y.cases.ts)가 여는 화면의 경로. 앱의 라우트 목록과 같아야 하고, 다르면
 * src/app/routes/page-coverage.test.ts가 실패한다. 그 테스트가 Playwright를 import하지 않도록 사례와 파일을 나눴다.
 * 홈(`/`)은 글 목록으로 보내기만 해 화면이 없다.
 */
export const PAGE_A11Y_ROUTES = [
  ROUTES_PATHS.POST.ROOT,
  '/post/:id',
  ROUTES_PATHS.POST.SUBMIT,
  ROUTES_PATHS.POST.EDIT,
  ROUTES_PATHS.BOOKMARK,
  ROUTES_PATHS.MY_COMMENTS,
  ROUTES_PATHS.MY_ACCOUNT,
  ROUTES_PATHS.NOTIFICATIONS,
  ROUTES_PATHS.WHATS_NEW,
  ROUTES_PATHS.GUIDELINES,
  ROUTES_PATHS.AUTH.LOGIN,
  ROUTES_PATHS.AUTH.SIGNUP,
  ROUTES_PATHS.AUTH.FORGOT_PASSWORD,
  ROUTES_PATHS.AUTH.RESET_PASSWORD,
  ROUTES_PATHS.AUTH.VERIFY_EMAIL,
  ROUTES_PATHS.VERSION,
  ROUTES_PATHS.FORBIDDEN,
  ROUTES_PATHS.SERVER_ERROR,
  ROUTES_PATHS.NOT_FOUND,
] as const;

export type PageA11yRoute = (typeof PAGE_A11Y_ROUTES)[number];
