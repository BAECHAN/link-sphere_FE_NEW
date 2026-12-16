import type { Meta, StoryObj } from '@storybook/react-vite';
import { useForm, FormProvider } from 'react-hook-form';
import { FormCheckboxGroup } from '@baechan/ui/elements/form/FormCheckboxGroup';
import type { SelectOptionType } from '@baechan/ui/lib/types/select-option';

const CATEGORY_OPTIONS: SelectOptionType[] = [
  { value: 'tech', label: '기술' },
  { value: 'design', label: '디자인' },
  { value: 'business', label: '비즈니스' },
  { value: 'science', label: '과학' },
  { value: 'art', label: '예술' },
  { value: 'health', label: '건강' },
];

function FormProviderDecorator(Story: React.ComponentType) {
  const methods = useForm({
    defaultValues: { categories: [] as string[] },
  });
  return (
    <FormProvider {...methods}>
      <div className="w-full max-w-md space-y-4">
        <Story />
      </div>
    </FormProvider>
  );
}

const meta = {
  title: 'Shared/UI/Elements/Form/FormCheckboxGroup',
  component: FormCheckboxGroup,
  tags: ['experimental'],
  decorators: [FormProviderDecorator],
  argTypes: {
    disabled: { control: 'boolean' },
  },
  args: {
    name: 'categories',
    label: '관심 분야',
    options: CATEGORY_OPTIONS,
  },
} satisfies Meta<typeof FormCheckboxGroup>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = {
  args: {
    label: '지금은 바꿀 수 없어요',
    disabled: true,
  },
};

function WithErrorStory() {
  const methods = useForm({ defaultValues: { interests: [] as string[] } });
  methods.setError('interests', { type: 'min', message: '하나 이상 골라 주세요.' });
  return (
    <FormProvider {...methods}>
      <form className="w-full max-w-md">
        <FormCheckboxGroup name="interests" label="관심 분야" options={CATEGORY_OPTIONS} />
      </form>
    </FormProvider>
  );
}

export const WithError: Story = {
  render: () => <WithErrorStory />,
};
