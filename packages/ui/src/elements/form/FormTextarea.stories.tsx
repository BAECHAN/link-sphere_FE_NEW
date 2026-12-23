import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { useForm, FormProvider, type Resolver, type ResolverResult } from 'react-hook-form';
import { FormTextarea } from '@baechan/ui/elements/form/FormTextarea';

const MAX = 20;

interface MemoValues {
  memo: string;
}

const memoResolver: Resolver<MemoValues> = (values): ResolverResult<MemoValues> => {
  if ([...values.memo.trim()].length <= MAX) {
    return { values, errors: {} };
  }

  return {
    values: {},
    errors: { memo: { type: 'maxLength', message: `메모는 ${MAX}자까지 쓸 수 있어요.` } },
  };
};

function FormProviderDecorator(Story: React.ComponentType) {
  const methods = useForm<MemoValues>({
    defaultValues: { memo: '' },
    resolver: memoResolver,
    mode: 'onChange',
  });

  return (
    <FormProvider {...methods}>
      <div className="w-80">
        <Story />
      </div>
    </FormProvider>
  );
}

const meta = {
  title: 'Shared/UI/Elements/Form/FormTextarea',
  component: FormTextarea,
  tags: ['experimental'],
  decorators: [FormProviderDecorator],
  args: {
    name: 'memo',
    label: '메모',
    placeholder: '예: 부모님 생신 때 갈 곳',
  },
} satisfies Meta<typeof FormTextarea>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithDescription: Story = {
  args: {
    description: '나만 볼 수 있어요.',
  },
};

export const WithCount: Story = {
  args: {
    description: '나만 볼 수 있어요.',
    maxCount: MAX,
  },
};

export const Required: Story = {
  args: {
    required: true,
  },
};

// 넘게 적어도 자르지 않고, 안내 글 자리에 이유가 나온다
export const OverLimit: Story = {
  args: {
    description: '나만 볼 수 있어요.',
    maxCount: MAX,
  },
  play: async ({ canvas, userEvent }) => {
    const textarea = canvas.getByRole('textbox', { name: '메모' });

    await userEvent.type(textarea, '부모님 생신 때 갈 곳. 화요일은 쉬는 날');

    await expect(await canvas.findByText('메모는 20자까지 쓸 수 있어요.')).toBeInTheDocument();
    await expect(textarea).toHaveValue('부모님 생신 때 갈 곳. 화요일은 쉬는 날');
  },
};

export const MaxHeight: Story = {
  args: {
    className: '[&_textarea]:max-h-32',
  },
  play: async ({ canvas, userEvent }) => {
    const textarea = canvas.getByRole('textbox', { name: '메모' });

    await userEvent.type(
      textarea,
      '첫째 줄{Enter}둘째 줄{Enter}셋째 줄{Enter}넷째 줄{Enter}다섯째 줄{Enter}여섯째 줄'
    );

    await expect(textarea.getBoundingClientRect().height).toBeLessThanOrEqual(128);
  },
};
