import { describe, it, expect } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { renderWithProviders, userEvent } from '@/test/utils';
import { http } from '@/mocks/http';
import { MockEnvelopeUtil } from '@/mocks/mock-envelope.util';
import { server } from '@/mocks/server';
import { mockAccount } from '@/mocks/fixtures/account.fixtures';
import { ROUTES_PATHS } from '@/shared/config/route-paths';
import { TEXTS } from '@/shared/config/texts';
import { SignUpForm } from '@/features/auth/signup/ui/SignUpForm';

// 두 비밀번호 칸에 안내가 이어졌는지만 본다 - 판정은 usePasswordFieldsFeedback.test.tsx가 다룬다
describe('SignUpForm', () => {
  it.each([
    ['비밀번호', TEXTS.labels.password],
    ['비밀번호 확인', TEXTS.labels.confirmPassword],
  ])('%s 칸에 한글과 Caps Lock 안내가 뜬다', async (_, label) => {
    const user = userEvent.setup();

    renderWithProviders(<SignUpForm />);

    const input = screen.getByLabelText(`${label}*`);

    await user.type(input, 'ㅂ');
    expect(input).toHaveAccessibleDescription(
      expect.stringContaining(TEXTS.validation.passwordAsciiOnly)
    );

    await user.clear(input);
    await user.keyboard('{CapsLock}Q');
    expect(screen.getByText(TEXTS.auth.password.capsLockOn)).toBeInTheDocument();
  });

  it('운영 원칙에 동의해야 가입되고, 동의했는지는 서버로 보내지 않는다', async () => {
    const PASSWORD = 'maple7!River';
    const sent: unknown[] = [];

    server.use(
      http.post('/auth/signup', async ({ request }) => {
        sent.push(await request.json());

        return MockEnvelopeUtil.json(mockAccount, 201);
      })
    );

    const user = userEvent.setup();

    renderWithProviders(<SignUpForm />);
    await user.type(screen.getByLabelText(`${TEXTS.labels.nickname}*`), 'newuser');
    await user.type(screen.getByLabelText(`${TEXTS.labels.email}*`), 'new@example.com');
    await user.type(screen.getByLabelText(`${TEXTS.labels.password}*`), PASSWORD);
    await user.type(screen.getByLabelText(`${TEXTS.labels.confirmPassword}*`), PASSWORD);
    await screen.findByText(TEXTS.auth.signup.emailAvailable);
    await screen.findByText(TEXTS.auth.signup.nicknameAvailable);

    const agreement = screen.getByRole('checkbox', {
      name: '운영 원칙을 읽었고 동의해요. (필수)',
    });

    await user.click(screen.getByRole('button', { name: TEXTS.auth.signup.signUp }));

    await waitFor(() =>
      expect(agreement).toHaveAccessibleDescription('운영 원칙에 동의해야 가입할 수 있어요.')
    );
    expect(agreement).toHaveFocus();
    expect(sent).toEqual([]);

    await user.click(agreement);
    await waitFor(() => expect(agreement).not.toHaveAccessibleDescription());
    await user.click(screen.getByRole('button', { name: TEXTS.auth.signup.signUp }));

    await waitFor(() =>
      expect(sent).toEqual([{ nickname: 'newuser', email: 'new@example.com', password: PASSWORD }])
    );
  });

  // 같은 탭에서 열면 적던 내용이 사라진다
  it('운영 원칙은 새 탭으로 연다', () => {
    renderWithProviders(<SignUpForm />);

    const link = screen.getByRole('link', { name: TEXTS.guidelines.pageTitle });

    expect(link).toHaveAttribute('href', ROUTES_PATHS.GUIDELINES);
    expect(link).toHaveAttribute('target', '_blank');
  });
});
