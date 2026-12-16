import type { Meta, StoryObj } from '@storybook/react-vite';
import { useForm, FormProvider } from 'react-hook-form';
import { FormInput } from '@baechan/ui/elements/form/FormInput';

function FormProviderDecorator(Story: React.ComponentType) {
  const methods = useForm({
    defaultValues: { username: '', email: '' },
  });
  return (
    <FormProvider {...methods}>
      <form className="w-80 space-y-4">
        <Story />
      </form>
    </FormProvider>
  );
}

const meta = {
  title: 'Shared/UI/Elements/Form/FormInput',
  component: FormInput,
  tags: ['experimental'],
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
