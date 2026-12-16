import { Link } from 'react-router-dom';
import { LoginForm } from '@/features/auth/login/ui/LoginForm';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@baechan/ui/atoms/card';
import { ROUTES_PATHS } from '@/shared/config/route-paths';
import { TEXTS } from '@/shared/config/texts';

export const LoginPage = () => {
  return (
    <div className="flex h-[calc(100vh-var(--navbar-height))] items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <Link
            to={ROUTES_PATHS.POST.ROOT}
            // eslint-disable-next-line custom-tailwind/no-raw-title -- 브랜드 워드마크, 제목 역할 토큰 대상 아님
            className="mb-1 font-bold text-3xl tracking-tight hover:opacity-80 transition-opacity"
          >
            {TEXTS.nav.brand}
          </Link>
          <CardTitle>
            <h1>{TEXTS.auth.login.title}</h1>
          </CardTitle>
          <CardDescription>{TEXTS.auth.login.subtitle}</CardDescription>
        </CardHeader>
        <CardContent className="pb-6">
          <LoginForm />
        </CardContent>
      </Card>
    </div>
  );
};
