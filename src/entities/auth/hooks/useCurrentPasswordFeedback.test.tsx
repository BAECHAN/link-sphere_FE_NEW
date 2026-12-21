import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FormInputPassword } from '@baechan/ui/elements/form/FormInputPassword';
import { renderWithProviders } from '@/test/utils';
import { TEXTS } from '@/shared/config/texts';
import { deleteAccountSchema, type DeleteAccount } from '@/entities/account/model/account.schema';
import { useCapsLock } from '@/entities/auth/hooks/useCapsLock';
import { useCurrentPasswordFeedback } from '@/entities/auth/hooks/useCurrentPasswordFeedback';
import { PasswordFieldNotice } from '@/entities/auth/ui/PasswordFieldNotice';

// 실제 폼(DeleteAccountSection.tsx)과 같은 연결 - 스키마도 실제 것을 쓴다
function Harness({ onValid = () => {} }: { onValid?: (data: DeleteAccount) => void }) {
  const form = useForm<DeleteAccount>({
    resolver: zodResolver(deleteAccountSchema),
    defaultValues: { password: '' },
    mode: 'onSubmit',
  });
  const feedback = useCurrentPasswordFeedback(form, 'password', useCapsLock());

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit((data) => onValid(data))} noValidate>
        <FormInputPassword
          name="password"
          label={TEXTS.labels.password}
          {...feedback.inputProps}
          belowInput={<PasswordFieldNotice {...feedback.noticeProps} />}
        />
      </form>
    </FormProvider>
  );
}

const input = () => screen.getByLabelText(TEXTS.labels.password);

describe('useCurrentPasswordFeedback', () => {
  it('한글을 치면 바로 알리고, 지우면 사라진다', async () => {
    const user = userEvent.setup();

    renderWithProviders(<Harness />);
    expect(input()).not.toHaveAccessibleDescription();

    await user.type(input(), 'ㅂlal');
    expect(input()).toHaveAccessibleDescription(TEXTS.validation.passwordAsciiOnly);
    expect(input()).toHaveAttribute('aria-invalid', 'true');

    await user.clear(input());
    await user.type(input(), 'qlal');
    expect(input()).not.toHaveAccessibleDescription();
    expect(input()).toHaveAttribute('aria-invalid', 'false');
  });

  it('한글이 있으면 제출되지 않고 안내는 한 번만 보이며, 영문으로 고치면 제출된다', async () => {
    const user = userEvent.setup();
    const onValid = vi.fn();

    renderWithProviders(<Harness onValid={onValid} />);

    await user.type(input(), 'ㅂlal{Enter}');
    expect(onValid).not.toHaveBeenCalled();
    expect(input()).toHaveAccessibleDescription(TEXTS.validation.passwordAsciiOnly);

    await user.clear(input());
    await user.type(input(), 'qlal{Enter}');
    expect(onValid).toHaveBeenCalledExactlyOnceWith({ password: 'qlal' });
  });

  it('빈 칸은 제출한 뒤에만 알린다', async () => {
    const user = userEvent.setup();

    renderWithProviders(<Harness />);
    await user.click(input());
    expect(input()).not.toHaveAccessibleDescription();

    await user.keyboard('{Enter}');
    expect(input()).toHaveAccessibleDescription(TEXTS.validation.passwordRequired);
  });

  it('Caps Lock이 켜져 있으면 알리기만 하고 제출은 막지 않는다', async () => {
    const user = userEvent.setup();
    const onValid = vi.fn();

    renderWithProviders(<Harness onValid={onValid} />);
    await user.click(input());
    await user.keyboard('{CapsLock}QLAL');

    expect(input()).toHaveAccessibleDescription(TEXTS.auth.password.capsLockOn);
    expect(input()).toHaveAttribute('aria-invalid', 'false');

    await user.keyboard('{Enter}');
    expect(onValid).toHaveBeenCalledExactlyOnceWith({ password: 'QLAL' });
  });

  it('한글이 있으면 Caps Lock 안내는 숨긴다', async () => {
    const user = userEvent.setup();

    renderWithProviders(<Harness />);
    await user.click(input());
    await user.keyboard('{CapsLock}Qㅣ');

    expect(input()).toHaveAccessibleDescription(TEXTS.validation.passwordAsciiOnly);
  });
});
