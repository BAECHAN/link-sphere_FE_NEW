import { afterEach, describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/utils';
import { ROUTES_PATHS } from '@/shared/config/route-paths';
import { TEXTS } from '@/shared/config/texts';
import { useAuthStore } from '@/shared/store/auth.store';
import { PasswordResetExitLink } from '@/features/auth/password-reset/ui/PasswordResetExitLink';

describe('PasswordResetExitLink', () => {
  afterEach(() => {
    useAuthStore.setState({ accessToken: null, isAuthenticated: false, isAuthResolved: false });
  });

  it.each([
    {
      name: '로그인한 사람은 홈으로 간다',
      isAuthenticated: true,
      label: TEXTS.auth.verifyEmail.goToFeed,
      to: ROUTES_PATHS.POST.ROOT,
    },
    {
      name: '로그인하지 않은 사람은 로그인 화면으로 간다',
      isAuthenticated: false,
      label: TEXTS.auth.forgotPassword.backToLogin,
      to: ROUTES_PATHS.AUTH.LOGIN,
    },
  ])('$name', ({ isAuthenticated, label, to }) => {
    useAuthStore.setState({ isAuthenticated, isAuthResolved: true });
    renderWithProviders(<PasswordResetExitLink />);

    expect(screen.getByRole('link', { name: label })).toHaveAttribute('href', to);
  });

  it('로그인 복원이 끝나기 전에는 보이지 않는다', () => {
    useAuthStore.setState({ isAuthenticated: false, isAuthResolved: false });
    renderWithProviders(<PasswordResetExitLink />);

    // jsdom에는 Tailwind CSS가 없어 클래스로 본다
    expect(screen.getByText(TEXTS.auth.forgotPassword.backToLogin)).toHaveClass('invisible');
  });
});
