import { describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod/mini';
import { renderWithUiTexts } from '#test/render';
import { FormCheckbox } from '@baechan/ui/elements/form/FormCheckbox';

const agreeSchema = z.object({ agree: z.boolean().check(z.refine((value) => value, 'required')) });

function Harness({ description }: { description?: string }) {
  const form = useForm({ resolver: zodResolver(agreeSchema), defaultValues: { agree: false } });

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(() => {})} noValidate>
        <FormCheckbox name="agree" label="agree" description={description} />
        <button type="submit">submit</button>
      </form>
    </FormProvider>
  );
}

const checkbox = () => screen.getByRole('checkbox', { name: 'agree' });

describe('FormCheckbox', () => {
  it('안내 글을 체크박스의 설명으로 잇는다', () => {
    renderWithUiTexts(<Harness description="guide" />);

    expect(checkbox()).toHaveAccessibleDescription('guide');
    expect(checkbox()).toHaveAttribute('aria-invalid', 'false');
  });

  it('글이 없으면 없는 요소를 가리키지 않는다', () => {
    renderWithUiTexts(<Harness />);

    expect(checkbox()).not.toHaveAttribute('aria-describedby');
  });

  it('검증에 걸리면 오류 글로 바꿔 잇고 초점을 준다', async () => {
    const user = userEvent.setup();

    renderWithUiTexts(<Harness description="guide" />);

    await user.click(screen.getByRole('button', { name: 'submit' }));

    await waitFor(() => expect(checkbox()).toHaveAccessibleDescription('required'));
    expect(checkbox()).toBeInvalid();
    expect(checkbox()).toHaveFocus();
  });
});
