import { describe, it, expect, vi } from 'vitest';
import { Profiler, type ProfilerOnRenderCallback } from 'react';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod/mini';
import { renderWithUiTexts } from '#test/render';
import {
  FormInputPassword,
  type FormInputPasswordProps,
} from '@baechan/ui/elements/form/FormInputPassword';

const schema = z
  .object({ password: z.string().check(z.minLength(1, 'required')), confirm: z.string() })
  .check(
    z.refine((data) => data.password === data.confirm, { message: 'mismatch', path: ['confirm'] })
  );

// 선례: FormInput.test.tsx의 Harness 패턴
function Harness({
  withDeps = true,
  hideConfirmError = false,
  onConfirmBlur,
  confirmProps,
}: {
  withDeps?: boolean;
  hideConfirmError?: boolean;
  onConfirmBlur?: () => void;
  confirmProps?: Partial<FormInputPasswordProps>;
}) {
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { password: '', confirm: '' },
    mode: 'onSubmit',
  });
  const isConfirmTouched = form.getFieldState('confirm', form.formState).isTouched;

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(() => {})} noValidate>
        <FormInputPassword name="password" label="pw" deps={withDeps ? ['confirm'] : undefined} />
        <FormInputPassword
          name="confirm"
          label="confirm"
          hideErrorMessage={hideConfirmError}
          onBlur={onConfirmBlur}
          belowInput={<p id="below">below</p>}
          {...confirmProps}
        />
        <p data-testid="confirm-touched">{String(isConfirmTouched)}</p>
        <button type="submit">submit</button>
      </form>
    </FormProvider>
  );
}

// 폼이 값을 watch하지 않을 때 입력칸이 몇 번 다시 커밋되는지 센다 - 선례: FormInput.test.tsx의 ProfiledHarness
function ProfiledHarness({ onRender }: { onRender: ProfilerOnRenderCallback }) {
  const form = useForm({ defaultValues: { password: '' } });

  return (
    <FormProvider {...form}>
      <Profiler id="form-input-password" onRender={onRender}>
        <FormInputPassword name="password" label="pw" />
      </Profiler>
    </FormProvider>
  );
}

describe('FormInputPassword', () => {
  it('폼이 값을 watch하지 않으면 입력해도 다시 커밋되지 않는다', async () => {
    const user = userEvent.setup();
    const onRender = vi.fn();

    renderWithUiTexts(<ProfiledHarness onRender={onRender} />);
    const commitsAfterMount = onRender.mock.calls.length;

    await user.type(screen.getByLabelText('pw'), 'abc');

    expect(onRender.mock.calls.length - commitsAfterMount).toBe(0);
  });

  it('deps로 이은 필드는 제출 후 이 칸이 바뀌면 함께 다시 검증된다(확인 칸 에러가 남지 않는다)', async () => {
    const user = userEvent.setup();

    renderWithUiTexts(<Harness />);

    await user.type(screen.getByLabelText('pw'), 'abc');
    await user.type(screen.getByLabelText('confirm'), 'abd');
    await user.click(screen.getByRole('button', { name: 'submit' }));
    expect(await screen.findByText('mismatch')).toBeInTheDocument();

    // 확인 칸은 건드리지 않고 위 칸만 고쳐 두 값을 맞춘다
    await user.clear(screen.getByLabelText('pw'));
    await user.type(screen.getByLabelText('pw'), 'abd');

    expect(screen.queryByText('mismatch')).not.toBeInTheDocument();
  });

  it('deps가 없으면 위 칸을 고쳐도 확인 칸 에러가 남는다(deps가 막는 기존 동작)', async () => {
    const user = userEvent.setup();

    renderWithUiTexts(<Harness withDeps={false} />);

    await user.type(screen.getByLabelText('pw'), 'abc');
    await user.type(screen.getByLabelText('confirm'), 'abd');
    await user.click(screen.getByRole('button', { name: 'submit' }));
    await user.clear(screen.getByLabelText('pw'));
    await user.type(screen.getByLabelText('pw'), 'abd');

    expect(screen.getByText('mismatch')).toBeInTheDocument();
  });

  it('hideErrorMessage면 에러 문구는 그리지 않지만 에러 테두리와 belowInput은 그대로다', async () => {
    const user = userEvent.setup();

    renderWithUiTexts(<Harness hideConfirmError />);

    await user.type(screen.getByLabelText('pw'), 'abc');
    await user.type(screen.getByLabelText('confirm'), 'abd');
    await user.click(screen.getByRole('button', { name: 'submit' }));

    expect(screen.queryByText('mismatch')).not.toBeInTheDocument();
    expect(screen.getByLabelText('confirm')).toHaveClass('border-stroke-critical-solid');
    expect(screen.getByText('below')).toBeInTheDocument();
  });

  it('검증에 걸리면 입력칸이 오류로 알려지고 오류 글이 설명으로 이어진다', async () => {
    const user = userEvent.setup();

    renderWithUiTexts(<Harness />);

    await user.click(screen.getByRole('button', { name: 'submit' }));

    const input = screen.getByLabelText('pw');

    expect(await screen.findByText('required')).toBeInTheDocument();
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription('required');
  });

  it('hideErrorMessage면 오류로 알리되, 그리지 않은 오류 글을 설명으로 가리키지 않는다', async () => {
    const user = userEvent.setup();

    renderWithUiTexts(<Harness hideConfirmError />);

    await user.type(screen.getByLabelText('pw'), 'abc');
    await user.click(screen.getByRole('button', { name: 'submit' }));

    const input = screen.getByLabelText('confirm');

    await waitFor(() => expect(input).toBeInvalid());
    expect(input).not.toHaveAttribute('aria-describedby');
  });

  it('쓰는 쪽이 aria-invalid와 설명을 직접 넘기면 그 값을 쓴다', () => {
    renderWithUiTexts(
      <Harness confirmProps={{ 'aria-invalid': true, 'aria-describedby': 'below' }} />
    );

    const input = screen.getByLabelText('confirm');

    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription('below');
  });

  it('onBlur를 넘겨도 RHF touched 처리가 유지되고 넘긴 핸들러도 불린다', async () => {
    const user = userEvent.setup();
    const onConfirmBlur = vi.fn();

    renderWithUiTexts(<Harness onConfirmBlur={onConfirmBlur} />);

    await user.click(screen.getByLabelText('confirm'));
    await user.tab();

    expect(onConfirmBlur).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('confirm-touched')).toHaveTextContent('true');
  });
});
