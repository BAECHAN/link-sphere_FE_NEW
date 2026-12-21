import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@baechan/ui/atoms/card';
import { Button } from '@baechan/ui/atoms/button';
import { FeaturedIcon } from '@baechan/ui/atoms/featured-icon';
import { Spinner } from '@baechan/ui/atoms/spinner';
import { Link } from 'react-router-dom';
import { CheckCircle2, XCircle } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { ROUTES_PATHS } from '@/shared/config/route-paths';
import { useConfirmEmailVerification } from '@/features/auth/email-verification/hooks/useConfirmEmailVerification';
import { useAuthStore } from '@/shared/store/auth.store';
import { TEXTS } from '@/shared/config/texts';

export const VerifyEmailStatus = () => {
  const { status: confirmStatus } = useConfirmEmailVerification();
  // 로그인 여부는 계정 프로필(useAccount)이 아니라 로그인 플래그로 정한다 - 프로필은 로그인 뒤에 따로 받아 와
  // 조회 전·실패 때 비로그인으로 보인다. 이 화면은 인증 게이트 밖이라, 복원이 끝날 때까지는 확인 중으로 둔다
  const { isAuthenticated, isAuthResolved } = useAuthStore(
    useShallow((state) => ({
      isAuthenticated: state.isAuthenticated,
      isAuthResolved: state.isAuthResolved,
    }))
  );
  const status = isAuthResolved ? confirmStatus : 'pending';

  return (
    <div className="flex h-[calc(100vh-var(--navbar-height))] items-center justify-center px-4">
      <Card
        // eslint-disable-next-line custom-tailwind/semantic-color-kind -- 인증 카드 테두리는 보조 글자색을 옅게 깔아 쓴다(선 색이 아니라 값을 지키려고 글자 색을 둔다)
        className="w-full max-w-md shadow-s4 border-fg-neutral-muted/10 gap-4"
      >
        <CardHeader className="text-center space-y-3">
          {status === 'pending' && (
            <Spinner className="mx-auto mb-1 size-11 text-fg-neutral-muted" />
          )}
          {status === 'success' && (
            <FeaturedIcon icon={CheckCircle2} variant="success" className="mx-auto mb-1" />
          )}
          {(status === 'error' || status === 'unknown') && (
            <FeaturedIcon icon={XCircle} variant="destructive" className="mx-auto mb-1" />
          )}
          <CardTitle>
            <h1>
              {status === 'pending' && TEXTS.auth.verifyEmail.pendingTitle}
              {status === 'success' && TEXTS.auth.verifyEmail.successTitle}
              {status === 'error' && TEXTS.auth.verifyEmail.errorTitle}
              {status === 'unknown' && TEXTS.auth.verifyEmail.unknownTitle}
            </h1>
          </CardTitle>
          {status !== 'pending' && (
            <CardDescription>
              {status === 'success' && TEXTS.auth.verifyEmail.successDescription}
              {status === 'error' && TEXTS.auth.verifyEmail.errorDescription}
              {status === 'unknown' && TEXTS.auth.verifyEmail.unknownDescription}
            </CardDescription>
          )}
        </CardHeader>
        {status !== 'pending' && (
          <CardFooter>
            <Button asChild className="w-full h-11">
              {status === 'success' ? (
                <Link to={isAuthenticated ? ROUTES_PATHS.POST.ROOT : ROUTES_PATHS.AUTH.LOGIN}>
                  {isAuthenticated
                    ? TEXTS.auth.verifyEmail.goToFeed
                    : TEXTS.auth.verifyEmail.goToLogin}
                </Link>
              ) : (
                <Link to={isAuthenticated ? ROUTES_PATHS.MY_ACCOUNT : ROUTES_PATHS.AUTH.LOGIN}>
                  {isAuthenticated
                    ? TEXTS.auth.verifyEmail.goToAccountSettings
                    : TEXTS.auth.verifyEmail.goToLogin}
                </Link>
              )}
            </Button>
          </CardFooter>
        )}
      </Card>
    </div>
  );
};
