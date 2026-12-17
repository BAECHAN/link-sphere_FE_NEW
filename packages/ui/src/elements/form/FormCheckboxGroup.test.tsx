import { describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod/mini';
import { renderWithUiTexts } from '#test/render';
import { FormCheckboxGroup } from '@baechan/ui/elements/form/FormCheckboxGroup';

const schema = z.object({ topics: z.array(z.string()).check(z.minLength(1, 'required')) });

const OPTIONS = [
  { value: 'a', label: 'option-a' },
  { value: 'b', label: 'option-b' },
];

function Harness({ label }: { label?: string }) {
  const form = useForm<{ topics: string[] }>({
    resolver: zodResolver(schema),
    defaultValues: { topics: [] },
  });

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(() => {})} noValidate>
        <FormCheckboxGroup name="topics" label={label} options={OPTIONS} />
        <button type="submit">submit</button>
      </form>
    </FormProvider>
  );
}

describe('FormCheckboxGroup', () => {
  it('이름표가 묶음의 이름이 되고, 항목은 그 안에 있다', () => {
    renderWithUiTexts(<Harness label="topics-label" />);

    const group = screen.getByRole('group', { name: 'topics-label' });

    expect(group).toContainElement(screen.getByRole('checkbox', { name: 'option-a' }));
    expect(group).not.toHaveAttribute('aria-describedby');
  });

  it('이름표가 없으면 없는 요소를 가리키지 않는다', () => {
    renderWithUiTexts(<Harness />);

    expect(screen.getByRole('group')).not.toHaveAttribute('aria-labelledby');
  });

  it('검증에 걸리면 오류 글이 묶음의 설명이 되고 첫 항목으로 초점이 간다', async () => {
    const user = userEvent.setup();

    renderWithUiTexts(<Harness label="topics-label" />);

    await user.click(screen.getByRole('button', { name: 'submit' }));

    await waitFor(() =>
      expect(screen.getByRole('group', { name: 'topics-label' })).toHaveAccessibleDescription(
        'required'
      )
    );
    expect(screen.getByRole('checkbox', { name: 'option-a' })).toHaveFocus();
  });
});
