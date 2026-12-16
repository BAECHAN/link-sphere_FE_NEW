import type { Meta, StoryObj } from '@storybook/react-vite';
import { FormProvider, useForm, type Resolver, type ResolverResult } from 'react-hook-form';
import { Button } from '@baechan/ui/atoms/button';
import { FormCheckbox } from '@baechan/ui/elements/form/FormCheckbox';

function FormProviderDecorator(Story: React.ComponentType) {
  const methods = useForm({
    defaultValues: { agree: false },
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
  title: 'Shared/UI/Elements/Form/FormCheckbox',
  component: FormCheckbox,
  tags: ['experimental'],
  decorators: [FormProviderDecorator],
  argTypes: {
    disabled: { control: 'boolean' },
  },
  args: {
    name: 'agree',
    label: '이용약관에 동의해요',
  },
} satisfies Meta<typeof FormCheckbox>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithDescription: Story = {
  args: {
    description: '동의해야 가입할 수 있어요.',
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    label: '지금은 바꿀 수 없어요',
  },
};

function WithErrorStory() {
  const methods = useForm({ defaultValues: { terms: false } });
  methods.setError('terms', { type: 'required', message: '약관에 동의해 주세요.' });
  return (
    <FormProvider {...methods}>
      <form className="w-80">
        <FormCheckbox name="terms" label="이용약관에 동의해요" />
      </form>
    </FormProvider>
  );
}

export const WithError: Story = {
  render: () => <WithErrorStory />,
};

interface AgreementValues {
  agreement: boolean;
}

const agreementResolver: Resolver<AgreementValues> = (values): ResolverResult<AgreementValues> => {
  if (values.agreement) {
    return { values, errors: {} };
  }

  return {
    values: {},
    errors: { agreement: { type: 'required', message: '약관에 동의해 주세요.' } },
  };
};

function SubmitStory() {
  const methods = useForm<AgreementValues>({
    defaultValues: { agreement: false },
    resolver: agreementResolver,
  });

  return (
    <FormProvider {...methods}>
      <form noValidate className="w-80 space-y-4" onSubmit={methods.handleSubmit(() => {})}>
        <FormCheckbox name="agreement" label="이용약관에 동의해요" />
        <Button type="submit">가입하기</Button>
      </form>
    </FormProvider>
  );
}

// 동의하지 않고 보내면 오류 글이 나오고, 동의하면 바로 사라진다
export const Submit: Story = {
  render: () => <SubmitStory />,
};
