import { describe, it, expect, vi } from 'vitest';
import { Profiler, type ProfilerOnRenderCallback } from 'react';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod/mini';
import { renderWithUiTexts } from '#test/render';
import { FormTextarea, type FormTextareaProps } from '@baechan/ui/elements/form/FormTextarea';

const MAX = 5;

const schema = z.object({ note: z.string().check(z.maxLength(MAX, 'too long')) });

// FormInput.test.tsx의 harness와 같은 방식 - FormTextarea도 useFormContext로만 동작한다
function Harness({
  onSubmit = () => {},
  onRender = () => {},
  defaultValue = '',
  ...props
}: Omit<FormTextareaProps, 'name' | 'label' | 'onSubmit' | 'defaultValue'> & {
  onSubmit?: (values: { note: string }) => void;
  onRender?: ProfilerOnRenderCallback;
  defaultValue?: string;
}) {
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { note: defaultValue },
    mode: 'onChange',
  });

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit((values) => onSubmit(values))} noValidate>
        <Profiler id="form-textarea" onRender={onRender}>
          <FormTextarea name="note" label="메모" {...props} />
        </Profiler>
        <p id="extra">extra</p>
        <button type="button" onClick={() => form.reset({ note: 'abc' })}>
          reset
        </button>
        <button type="submit">submit</button>
      </form>
    </FormProvider>
  );
}

const textbox = () => screen.getByRole('textbox', { name: '메모' });

describe('FormTextarea', () => {
  it('Enter로 줄을 나눠 적은 글이 그대로 폼 값이 된다', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    renderWithUiTexts(<Harness onSubmit={onSubmit} />);

    await user.type(textbox(), 'a{Enter}b');
    expect(onSubmit).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'submit' }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ note: 'a\nb' }));
  });

  it('required면 이름표에 별표가 붙고 입력칸이 필수로 알려진다', () => {
    const { container } = renderWithUiTexts(<Harness required />);

    expect(container.querySelector('label [aria-hidden="true"]')).toHaveTextContent('*');
    expect(textbox()).toBeRequired();
  });

  it('maxCount가 없으면 글자 수를 보이지 않고, 입력해도 다시 그리지 않는다', async () => {
    const user = userEvent.setup();
    const onRender = vi.fn();

    renderWithUiTexts(<Harness onRender={onRender} />);
    const commitsAfterMount = onRender.mock.calls.length;

    await user.type(textbox(), 'abc');

    expect(screen.queryByText(/\//)).not.toBeInTheDocument();
    expect(onRender.mock.calls.length - commitsAfterMount).toBe(0);
  });

  it('maxCount를 주면 글자 수를 보이고, 폼이 값을 바꿔도 따라간다', async () => {
    const user = userEvent.setup();

    renderWithUiTexts(<Harness maxCount={MAX} defaultValue="ab" />);
    expect(screen.getByText('2 / 5')).toBeInTheDocument();

    await user.type(textbox(), 'cde');
    expect(screen.getByText('5 / 5')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'reset' }));
    expect(screen.getByText('3 / 5')).toBeInTheDocument();
  });

  it('글자 수는 앞뒤 공백을 빼고, 이모지 하나를 한 글자로 센다', () => {
    renderWithUiTexts(<Harness maxCount={MAX} defaultValue={'  a 😀\n'} />);

    expect(screen.getByText('3 / 5')).toBeInTheDocument();
  });

  it('maxCount를 넘겨도 입력을 자르지 않고, 폼의 검증이 낸 이유를 보인다', async () => {
    const user = userEvent.setup();

    renderWithUiTexts(<Harness maxCount={MAX} description="guide" />);

    await user.type(textbox(), 'abcdef');

    expect(textbox()).toHaveValue('abcdef');
    expect(screen.getByText('6 / 5')).toBeInTheDocument();
    expect(await screen.findByText('too long')).toBeInTheDocument();
    expect(screen.queryByText('guide')).not.toBeInTheDocument();
    expect(textbox()).toBeInvalid();
  });

  it('안내 글, 글자 수, 쓰는 쪽이 넘긴 설명이 차례로 입력칸의 설명이 된다', () => {
    renderWithUiTexts(
      <Harness maxCount={MAX} description="guide" aria-describedby="extra" defaultValue="ab" />
    );

    expect(textbox()).toHaveAccessibleDescription('guide 2 / 5 extra');
  });

  it('보여 줄 글도 글자 수도 없으면 설명을 가리키지 않는다', () => {
    renderWithUiTexts(<Harness />);

    expect(textbox()).not.toHaveAttribute('aria-describedby');
  });
});
