import { Link } from 'react-router-dom';
import { useShallow } from 'zustand/react/shallow';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { ROUTES_PATHS } from '@/shared/config/route-paths';
import { TEXTS } from '@/shared/config/texts';
import { useAuthStore } from '@/shared/store/auth.store';

/** 비밀번호 찾기·재설정 카드 맨 아래의 나가는 링크 - 로그인한 사람에게는 로그인 화면 대신 홈을 보여 준다 */
export const PasswordResetExitLink = () => {
  const { isAuthenticated, isAuthResolved } = useAuthStore(
    useShallow((state) => ({
      isAuthenticated: state.isAuthenticated,
      isAuthResolved: state.isAuthResolved,
    }))
  );

  return (
    <Link
      to={isAuthenticated ? ROUTES_PATHS.POST.ROOT : ROUTES_PATHS.AUTH.LOGIN}
      // 로그인 복원이 끝나기 전에는 자리만 둔다 - 로그인한 사람에게 "로그인으로 돌아가기"가 보였다가 바뀌지 않게
      className={cn('text-fg-brand hover:underline font-medium', !isAuthResolved && 'invisible')}
    >
      {isAuthenticated ? TEXTS.auth.verifyEmail.goToFeed : TEXTS.auth.forgotPassword.backToLogin}
    </Link>
  );
};
