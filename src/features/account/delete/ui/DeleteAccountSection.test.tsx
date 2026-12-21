import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders, userEvent } from '@/test/utils';
import { TEXTS } from '@/shared/config/texts';
import { DeleteAccountSection } from '@/features/account/delete/ui/DeleteAccountSection';

// 비밀번호 칸에 안내가 이어졌는지만 본다 - 판정은 useCurrentPasswordFeedback.test.tsx가 다룬다
describe('DeleteAccountSection', () => {
  it('비밀번호 칸에 한글과 Caps Lock 안내가 뜬다', async () => {
    const user = userEvent.setup();

    renderWithProviders(<DeleteAccountSection />);

    const input = screen.getByLabelText(`${TEXTS.labels.password}*`);

    await user.type(input, 'ㅂ');
    expect(input).toHaveAccessibleDescription(TEXTS.validation.passwordAsciiOnly);

    await user.clear(input);
    await user.keyboard('{CapsLock}Q');
    expect(input).toHaveAccessibleDescription(TEXTS.auth.password.capsLockOn);
  });
});
