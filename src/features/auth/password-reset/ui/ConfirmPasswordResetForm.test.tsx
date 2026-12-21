import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders, userEvent } from '@/test/utils';
import { TEXTS } from '@/shared/config/texts';
import { ConfirmPasswordResetForm } from '@/features/auth/password-reset/ui/ConfirmPasswordResetForm';

// 두 비밀번호 칸에 안내가 이어졌는지만 본다 - 판정은 usePasswordFieldsFeedback.test.tsx가 다룬다
describe('ConfirmPasswordResetForm', () => {
  it.each([
    ['새 비밀번호', TEXTS.labels.newPassword],
    ['비밀번호 확인', TEXTS.labels.confirmPassword],
  ])('%s 칸에 한글과 Caps Lock 안내가 뜬다', async (_, label) => {
    const user = userEvent.setup();

    renderWithProviders(<ConfirmPasswordResetForm />, {
      wrapperOptions: { initialEntries: ['/auth/reset-password?token=tok'] },
    });

    const input = screen.getByLabelText(`${label}*`);

    await user.type(input, 'ㅂ');
    expect(input).toHaveAccessibleDescription(
      expect.stringContaining(TEXTS.validation.passwordAsciiOnly)
    );

    await user.clear(input);
    await user.keyboard('{CapsLock}Q');
    expect(screen.getByText(TEXTS.auth.password.capsLockOn)).toBeInTheDocument();
  });
});
