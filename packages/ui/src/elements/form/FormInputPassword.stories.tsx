import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { FormProvider, useForm, type Resolver, type ResolverResult } from 'react-hook-form';
import { Button } from '@baechan/ui/atoms/button';
import { FormInputPassword } from '@baechan/ui/elements/form/FormInputPassword';

function FormProviderDecorator(Story: React.ComponentType) {
  const methods = useForm({
    defaultValues: { password: '' },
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
  title: 'Shared/UI/Elements/Form/FormInputPassword',
  component: FormInputPassword,
  tags: ['ready'],
  decorators: [FormProviderDecorator],
  args: {
    name: 'password',
    label: '비밀번호',
    placeholder: '비밀번호를 입력하세요',
  },
} satisfies Meta<typeof FormInputPassword>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithDescription: Story = {
  args: {
    description: '영문과 숫자를 섞어 8자 이상 적어 주세요.',
  },
};

export const Required: Story = {
  args: {
    required: true,
  },
};

function WithErrorStory() {
  const methods = useForm({
    defaultValues: { passwordWithError: '' },
  });

  methods.setError('passwordWithError', { type: 'required', message: '비밀번호를 적어 주세요.' });

  return (
    <FormProvider {...methods}>
      <form className="w-80">
        <FormInputPassword name="passwordWithError" label="비밀번호" />
      </form>
    </FormProvider>
  );
}

export const WithError: Story = {
  render: () => <WithErrorStory />,
};

export const WithBelowInput: Story = {
  args: {
    'aria-describedby': 'password-rules',
    hideErrorMessage: true,
    belowInput: (
      <ul id="password-rules" className="pl-0.5 text-sm text-fg-neutral-muted">
        <li>8자 이상</li>
        <li>숫자 하나 이상</li>
      </ul>
    ),
  },
};

interface ConfirmationValues {
  newPassword: string;
  confirmation: string;
}

// 두 칸을 함께 보는 규칙은 폼이 갖는다
const confirmationResolver: Resolver<ConfirmationValues> = (
  values
): ResolverResult<ConfirmationValues> => {
  if (values.newPassword === values.confirmation) {
    return { values, errors: {} };
  }

  return {
    values: {},
    errors: { confirmation: { type: 'validate', message: '두 비밀번호가 서로 달라요.' } },
  };
};

function ConfirmationStory() {
  const methods = useForm<ConfirmationValues>({
    defaultValues: { newPassword: '', confirmation: '' },
    resolver: confirmationResolver,
  });

  return (
    <FormProvider {...methods}>
      <form noValidate className="w-80 space-y-4" onSubmit={methods.handleSubmit(() => {})}>
        <FormInputPassword name="newPassword" label="새 비밀번호" deps={['confirmation']} />
        <FormInputPassword name="confirmation" label="새 비밀번호 확인" />
        <Button type="submit">바꾸기</Button>
      </form>
    </FormProvider>
  );
}

export const Confirmation: Story = {
  render: () => <ConfirmationStory />,
};

interface ReservedSpaceValues {
  newPassword: string;
}

const reservedSpaceResolver: Resolver<ReservedSpaceValues> = (
  values
): ResolverResult<ReservedSpaceValues> => {
  if (values.newPassword) {
    return { values, errors: {} };
  }

  return {
    values: {},
    errors: { newPassword: { type: 'required', message: '비밀번호를 적어 주세요.' } },
  };
};

function ReservedSpaceStory() {
  const methods = useForm<ReservedSpaceValues>({
    defaultValues: { newPassword: '' },
    resolver: reservedSpaceResolver,
  });

  return (
    <FormProvider {...methods}>
      <form noValidate className="w-80 space-y-2" onSubmit={methods.handleSubmit(() => {})}>
        <FormInputPassword name="newPassword" label="새 비밀번호" reserveDescriptionSpace />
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
    await canvas.findByText('비밀번호를 적어 주세요.');
    await expect(button.getBoundingClientRect().top).toBe(top);
  },
};
