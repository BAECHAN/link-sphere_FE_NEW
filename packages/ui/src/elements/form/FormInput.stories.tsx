import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { useForm, FormProvider, type Resolver, type ResolverResult } from 'react-hook-form';
import { Button } from '@baechan/ui/atoms/button';
import { FormInput } from '@baechan/ui/elements/form/FormInput';

function FormProviderDecorator(Story: React.ComponentType) {
  const methods = useForm({
    defaultValues: { username: '', email: '' },
  });

  return (
    <FormProvider {...methods}>
      <div className="w-80 space-y-4">
        <Story />
      </div>
    </FormProvider>
  );
}

const meta = {
  title: 'Shared/UI/Elements/Form/FormInput',
  component: FormInput,
  tags: ['ready'],
  decorators: [FormProviderDecorator],
  args: {
    name: 'username',
    label: '이름',
    placeholder: '홍길동',
  },
} satisfies Meta<typeof FormInput>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithDescription: Story = {
  args: {
    label: '이메일',
    name: 'email',
    description: '로그인할 때 쓰는 주소예요.',
    placeholder: 'user@example.com',
  },
};

export const WithSuccess: Story = {
  args: {
    description: '쓸 수 있는 이름이에요.',
    descriptionVariant: 'success',
  },
};

export const WithClear: Story = {
  args: {
    label: '검색어',
    enableClear: true,
    placeholder: '글자를 쓰면 지우기 버튼이 나와요',
  },
};

export const Required: Story = {
  args: {
    required: true,
  },
};

function WithErrorStory() {
  const methods = useForm({
    defaultValues: { fieldWithError: '' },
  });

  methods.setError('fieldWithError', { type: 'required', message: '이름을 적어 주세요.' });

  return (
    <FormProvider {...methods}>
      <form className="w-80">
        <FormInput name="fieldWithError" label="이름" />
      </form>
    </FormProvider>
  );
}

export const WithError: Story = {
  render: () => <WithErrorStory />,
};

interface ReservedSpaceValues {
  nickname: string;
}

const reservedSpaceResolver: Resolver<ReservedSpaceValues> = (
  values
): ResolverResult<ReservedSpaceValues> => {
  if (values.nickname) {
    return { values, errors: {} };
  }

  return { values: {}, errors: { nickname: { type: 'required', message: '이름을 적어 주세요.' } } };
};

function ReservedSpaceStory() {
  const methods = useForm<ReservedSpaceValues>({
    defaultValues: { nickname: '' },
    resolver: reservedSpaceResolver,
  });

  return (
    <FormProvider {...methods}>
      <form noValidate className="w-80 space-y-2" onSubmit={methods.handleSubmit(() => {})}>
        <FormInput name="nickname" label="이름" reserveDescriptionSpace />
        <Button type="submit">저장</Button>
      </form>
    </FormProvider>
  );
}

// 오류 글이 나타나도 아래 버튼의 자리가 그대로인지 본다
export const ReservedSpace: Story = {
  render: () => <ReservedSpaceStory />,
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: '저장' });
    const top = button.getBoundingClientRect().top;

    await userEvent.click(button);
    await canvas.findByText('이름을 적어 주세요.');
    await expect(button.getBoundingClientRect().top).toBe(top);
  },
};
