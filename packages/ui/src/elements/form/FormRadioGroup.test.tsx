import { describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod/mini';
import { renderWithUiTexts } from '#test/render';
import { FormRadioGroup } from '@baechan/ui/elements/form/FormRadioGroup';

const schema = z.object({ size: z.string().check(z.minLength(1, 'required')) });

const OPTIONS = [
  { value: 's', label: 'option-s' },
  { value: 'm', label: 'option-m', content: <p>content-m</p> },
];

function Harness({
  onSubmit = () => {},
  disabled,
}: {
  onSubmit?: (values: { size: string }) => void;
  disabled?: boolean;
}) {
  const form = useForm<{ size: string }>({
    resolver: zodResolver(schema),
    defaultValues: { size: '' },
  });

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit((values) => onSubmit(values))} noValidate>
        <FormRadioGroup name="size" label="size-label" options={OPTIONS} disabled={disabled} />
        <button type="submit">submit</button>
        <button type="button" onClick={() => form.setValue('size', 'm')}>
          pick-m
        </button>
      </form>
    </FormProvider>
  );
}

describe('FormRadioGroup', () => {
  it('묶음에 이름이 붙고, 고른 항목의 값 하나를 제출한다', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    renderWithUiTexts(<Harness onSubmit={onSubmit} />);

    const group = screen.getByRole('group', { name: 'size-label' });

    expect(group).toContainElement(screen.getByRole('radio', { name: 'option-s' }));
    expect(group).not.toHaveAttribute('aria-describedby');

    await user.click(screen.getByRole('radio', { name: 'option-m' }));
    await user.click(screen.getByRole('radio', { name: 'option-s' }));
    await user.click(screen.getByRole('button', { name: 'submit' }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ size: 's' }));
  });

  it('검증에 걸리면 오류 글이 묶음의 설명이 되고 첫 항목으로 초점이 간다', async () => {
    const user = userEvent.setup();

    renderWithUiTexts(<Harness />);

    await user.click(screen.getByRole('button', { name: 'submit' }));

    await waitFor(() =>
      expect(screen.getByRole('group', { name: 'size-label' })).toHaveAccessibleDescription(
        'required'
      )
    );

    const firstOption = screen.getByRole('radio', { name: 'option-s' });

    expect(firstOption).toHaveFocus();
    // 오류 글은 첫 항목보다 앞에 있다 - 항목이 많아도 초점이 간 자리에서 함께 보인다
    expect(
      firstOption.compareDocumentPosition(screen.getByText('required')) &
        Node.DOCUMENT_POSITION_PRECEDING
    ).toBeTruthy();
  });

  it('코드로 값을 바꿔도 그 항목이 골라지고 딸린 내용이 보인다', async () => {
    const user = userEvent.setup();

    renderWithUiTexts(<Harness />);

    expect(screen.queryByText('content-m')).toBeNull();

    await user.click(screen.getByRole('button', { name: 'pick-m' }));

    expect(screen.getByRole('radio', { name: 'option-m' })).toBeChecked();
    expect(screen.getByText('content-m')).toBeInTheDocument();
  });

  it('막으면 모든 항목을 누를 수 없다', () => {
    renderWithUiTexts(<Harness disabled />);

    for (const radio of screen.getAllByRole('radio')) {
      expect(radio).toBeDisabled();
    }
  });

  it('폼 전체를 막아도 묶음이 함께 막힌다', () => {
    function DisabledForm() {
      const form = useForm({ defaultValues: { size: '' }, disabled: true });

      return (
        <FormProvider {...form}>
          <FormRadioGroup name="size" label="size-label" options={OPTIONS} />
        </FormProvider>
      );
    }

    renderWithUiTexts(<DisabledForm />);

    expect(screen.getByRole('group', { name: 'size-label' })).toBeDisabled();
  });

  it('값에 공백이 있어도 항목의 이름과 설명이 제대로 이어진다', () => {
    function SpacedValueForm() {
      const form = useForm({ defaultValues: { size: '' } });

      return (
        <FormProvider {...form}>
          <FormRadioGroup
            name="size"
            label="size-label"
            options={[{ value: 'extra large', label: 'option-xl', description: 'description-xl' }]}
          />
        </FormProvider>
      );
    }

    renderWithUiTexts(<SpacedValueForm />);

    expect(screen.getByRole('radio', { name: 'option-xl' })).toHaveAccessibleDescription(
      'description-xl'
    );
  });
});
