import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { FormProvider, useForm, type Resolver, type ResolverResult } from 'react-hook-form';
import { Button } from '@baechan/ui/atoms/button';
import { FormRadioGroup, type FormRadioOption } from '@baechan/ui/elements/form/FormRadioGroup';
import { FormTextarea } from '@baechan/ui/elements/form/FormTextarea';

const PLACES: FormRadioOption[] = [
  { value: 'door', label: '문 앞' },
  { value: 'guard', label: '경비실' },
  { value: 'hand', label: '직접 받기' },
];

const SPEEDS: FormRadioOption[] = [
  { value: 'standard', label: '일반 배송', description: '이틀 안에 도착해요.' },
  { value: 'express', label: '빠른 배송', description: '내일 도착해요. 3,000원이 더 들어요.' },
  { value: 'store', label: '매장에서 찾기', description: '준비되면 문자로 알려 드려요.' },
];

const CANCEL_REASONS: FormRadioOption[] = [
  { value: 'changed', label: '마음이 바뀌었어요', description: '받은 물건은 다시 보내 주세요.' },
  {
    value: 'broken',
    label: '물건이 망가졌어요',
    description: '새 물건으로 바꿔 드려요.',
    content: (
      <p className="rounded-md bg-bg-neutral-weak px-3 py-2 text-xs">
        사진을 찍어 두면 교환이 빨라요.
      </p>
    ),
  },
  {
    value: 'other',
    label: '다른 이유가 있어요',
    description: '어떤 점이 아쉬웠는지 적어 주세요.',
    content: <FormTextarea name="detail" label="자세한 이유" />,
  },
];

const INTERVALS: FormRadioOption[] = [
  { value: 'now', label: '바로' },
  { value: 'daily', label: '하루에 한 번' },
  { value: 'weekly', label: '일주일에 한 번' },
  { value: 'never', label: '받지 않기' },
];

function FormProviderDecorator(Story: React.ComponentType) {
  const methods = useForm({ defaultValues: { choice: '', detail: '' } });

  return (
    <FormProvider {...methods}>
      <div className="w-80">
        <Story />
      </div>
    </FormProvider>
  );
}

const meta = {
  title: 'Shared/UI/Elements/Form/FormRadioGroup',
  component: FormRadioGroup,
  tags: ['experimental'],
  decorators: [FormProviderDecorator],
  args: {
    name: 'choice',
    label: '받는 곳',
    options: PLACES,
  },
} satisfies Meta<typeof FormRadioGroup>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const [first, second] = canvas.getAllByRole('radio');

    // 처음에는 아무것도 고르지 않았다. Tab은 첫 항목에 멈추기만 하고, Space를 눌러야 골라진다
    await userEvent.tab();
    await expect(first).toHaveFocus();
    await expect(first).not.toBeChecked();

    await userEvent.keyboard(' ');
    await expect(first).toBeChecked();

    // 화살표 키는 옮기면서 고른다
    await userEvent.keyboard('{ArrowDown}');
    await expect(second).toHaveFocus();
    await expect(second).toBeChecked();
    await expect(first).not.toBeChecked();

    // 항목의 글도 누를 수 있어 토큰 CSS가 손 모양 커서를 붙인다
    await expect(canvas.getByText('문 앞')).toHaveStyle({ cursor: 'pointer' });
  },
};

export const WithDescription: Story = {
  args: {
    label: '배송 방법',
    options: SPEEDS,
  },
  play: async ({ canvas, userEvent }) => {
    const express = canvas.getByRole('radio', { name: '빠른 배송' });

    await expect(express).toHaveAccessibleDescription('내일 도착해요. 3,000원이 더 들어요.');

    await userEvent.click(canvas.getByText('내일 도착해요. 3,000원이 더 들어요.'));
    await expect(express).toBeChecked();
  },
};

export const WithContent: Story = {
  args: {
    label: '취소하는 이유',
    options: CANCEL_REASONS,
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('radio', { name: '다른 이유가 있어요' }));

    const detail = canvas.getByRole('textbox', { name: '자세한 이유' });

    // 고른 항목에서 Tab을 누르면 바로 아래에 나타난 칸으로 간다
    await userEvent.tab();
    await expect(detail).toHaveFocus();
    await userEvent.keyboard('색이 달라요');

    await userEvent.click(canvas.getByRole('radio', { name: '마음이 바뀌었어요' }));
    await expect(detail).not.toBeInTheDocument();

    await userEvent.click(canvas.getByRole('radio', { name: '다른 이유가 있어요' }));
    await expect(canvas.getByRole('textbox', { name: '자세한 이유' })).toHaveValue('색이 달라요');
  },
};

export const TwoColumns: Story = {
  args: {
    label: '알림 주기',
    options: INTERVALS,
    columns: 2,
  },
  play: async ({ canvas }) => {
    const [first, second, third] = canvas
      .getAllByRole('radio')
      .map((radio) => radio.getBoundingClientRect()) as [DOMRect, DOMRect, DOMRect, DOMRect];

    // 둘째는 첫째 옆에, 셋째는 다음 줄에 놓인다
    await expect(second.top).toBe(first.top);
    await expect(second.left).toBeGreaterThan(first.right);
    await expect(third.top).toBeGreaterThan(first.bottom);
  },
};

export const HiddenLabel: Story = {
  args: {
    hideLabel: true,
  },
  decorators: [
    (Story) => (
      <div className="space-y-3">
        <h3 className="text-base font-semibold">어디에 둘까요?</h3>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    // 화면에서만 감추고 묶음의 이름은 그대로 남는다
    await expect(canvas.getByRole('group', { name: '받는 곳' })).toBeInTheDocument();
  },
};

function WithErrorStory() {
  const methods = useForm({ defaultValues: { place: '' } });

  methods.setError('place', { type: 'required', message: '받는 곳을 골라 주세요.' });

  return (
    <FormProvider {...methods}>
      <form className="w-80">
        <FormRadioGroup name="place" label="받는 곳" options={PLACES} />
      </form>
    </FormProvider>
  );
}

export const WithError: Story = {
  render: () => <WithErrorStory />,
};

interface SpeedValues {
  speed: string;
}

const speedResolver: Resolver<SpeedValues> = (values): ResolverResult<SpeedValues> => {
  if (values.speed) {
    return { values, errors: {} };
  }

  return {
    values: {},
    errors: { speed: { type: 'required', message: '배송 방법을 골라 주세요.' } },
  };
};

function ErrorInScrollAreaStory() {
  const methods = useForm<SpeedValues>({ defaultValues: { speed: '' }, resolver: speedResolver });

  return (
    <FormProvider {...methods}>
      <form noValidate className="w-80 space-y-3" onSubmit={methods.handleSubmit(() => {})}>
        <div data-testid="scroll-area" className="h-32 overflow-y-auto rounded-md border px-3">
          <FormRadioGroup name="speed" label="배송 방법" hideLabel options={SPEEDS} />
        </div>
        <Button type="submit">다음</Button>
      </form>
    </FormProvider>
  );
}

// 목록을 조금 내린 채 고르지 않고 눌러도 오류 글이 보이는지 본다 - 폼은 첫 항목에 초점을 준 다음에 오류 글을 그리므로, 상자가 첫
// 항목까지만 올라가면 그 위에 끼어든 글이 가려진다
export const ErrorInScrollArea: Story = {
  render: () => <ErrorInScrollAreaStory />,
  play: async ({ canvas, userEvent }) => {
    const scrollArea = canvas.getByTestId('scroll-area');

    // 첫 항목의 동그라미가 반쯤 가려지는 자리다. 다 가려지면 브라우저가 상자를 맨 위까지 올려 문제가 드러나지 않는다
    scrollArea.scrollTop = 20;
    await userEvent.click(canvas.getByRole('button', { name: '다음' }));

    const message = await canvas.findByText('배송 방법을 골라 주세요.');

    await expect(canvas.getByRole('radio', { name: '일반 배송' })).toHaveFocus();
    await expect(message.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      scrollArea.getBoundingClientRect().top
    );
  },
};

export const Disabled: Story = {
  args: {
    label: '지금은 바꿀 수 없어요',
    disabled: true,
  },
};
