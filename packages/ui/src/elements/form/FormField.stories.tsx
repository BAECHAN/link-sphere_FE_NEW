import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import {
  FormProvider,
  useController,
  useForm,
  useFormContext,
  useFormState,
  type Resolver,
  type ResolverResult,
} from 'react-hook-form';
import { Button } from '@baechan/ui/atoms/button';
import { FormField } from '@baechan/ui/elements/form/FormField';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@baechan/ui/atoms/select';
import { Textarea } from '@baechan/ui/atoms/textarea';

// 폼 부품이 따로 없는 입력 요소(Textarea)를 폼에 잇는 예시. 한 줄 입력칸은 이 틀을 이미 품은 FormInput이 있어 쓰지 않는다.
// id·aria-*는 안에 넣는 요소에 직접 준다
function MemoTextarea({ describedBy, required }: { describedBy?: string; required?: boolean }) {
  const { register } = useFormContext<{ memo: string }>();
  // 이 칸의 오류만 구독한다 - useFormContext의 formState를 읽으면 폼 전체가 다시 그려진다
  const { errors } = useFormState<{ memo: string }>({ name: 'memo', exact: true });

  return (
    <Textarea
      id="memo"
      required={required}
      aria-invalid={Boolean(errors.memo)}
      aria-describedby={describedBy}
      {...register('memo')}
    />
  );
}

const FOLDERS = [
  { value: 'reading', label: '읽을거리' },
  { value: 'work', label: '업무' },
];

// register로 이을 수 없는 입력 요소(Select)를 useController로 폼에 잇는 예시
function FolderSelect() {
  const {
    field: { ref, value, onChange },
    fieldState,
  } = useController<{ folder: string }>({ name: 'folder' });

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id="folder" ref={ref} aria-invalid={fieldState.invalid}>
        <SelectValue placeholder="폴더를 골라 주세요" />
      </SelectTrigger>
      <SelectContent>
        {FOLDERS.map((folder) => (
          <SelectItem key={folder.value} value={folder.value}>
            {folder.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function FormProviderDecorator(Story: React.ComponentType) {
  const methods = useForm({
    defaultValues: { memo: '', folder: '' },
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
  title: 'Shared/UI/Elements/Form/FormField',
  component: FormField,
  tags: ['ready'],
  decorators: [FormProviderDecorator],
  args: {
    name: 'memo',
    label: '메모',
    children: <MemoTextarea />,
  },
} satisfies Meta<typeof FormField>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByText('메모'));
    await expect(canvas.getByRole('textbox', { name: '메모' })).toHaveFocus();
  },
};

export const WithDescription: Story = {
  args: {
    description: '나만 볼 수 있어요.',
    children: <MemoTextarea describedBy="memo-message" />,
  },
};

export const WithSuccessDescription: Story = {
  args: {
    description: '메모를 저장했어요.',
    descriptionVariant: 'success',
    children: <MemoTextarea describedBy="memo-message" />,
  },
};

export const Required: Story = {
  args: {
    required: true,
    children: <MemoTextarea required />,
  },
};

function WithErrorStory({ hideErrorMessage }: { hideErrorMessage?: boolean }) {
  const methods = useForm({
    defaultValues: { memo: '' },
  });

  methods.setError('memo', { type: 'required', message: '메모를 적어 주세요.' });

  return (
    <FormProvider {...methods}>
      <form className="w-80">
        <FormField name="memo" label="메모" hideErrorMessage={hideErrorMessage}>
          <MemoTextarea describedBy="memo-message" />
          {hideErrorMessage && (
            <p id="memo-message" className="pl-0.5 text-sm text-fg-critical">
              쓰는 쪽에서 직접 그린 안내예요.
            </p>
          )}
        </FormField>
      </form>
    </FormProvider>
  );
}

export const WithError: Story = {
  render: () => <WithErrorStory />,
};

// 에러가 있어도 FormField 자신의 에러 문구는 그리지 않는다 - 호출자가 children으로 대신 안내한다
export const WithHiddenErrorMessage: Story = {
  render: () => <WithErrorStory hideErrorMessage />,
};

export const WithSelect: Story = {
  args: {
    name: 'folder',
    label: '폴더',
    children: <FolderSelect />,
  },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('combobox', { name: '폴더' });

    // Select는 이름표를 누르면 초점을 받으면서 목록까지 연다
    await userEvent.click(canvas.getByText('폴더'));
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

interface ReservedSpaceValues {
  memo: string;
}

const reservedSpaceResolver: Resolver<ReservedSpaceValues> = (
  values
): ResolverResult<ReservedSpaceValues> => {
  if (values.memo) {
    return { values, errors: {} };
  }

  return { values: {}, errors: { memo: { type: 'required', message: '메모를 적어 주세요.' } } };
};

function ReservedSpaceStory() {
  const methods = useForm<ReservedSpaceValues>({
    defaultValues: { memo: '' },
    resolver: reservedSpaceResolver,
  });

  return (
    <FormProvider {...methods}>
      <form noValidate className="w-80 space-y-2" onSubmit={methods.handleSubmit(() => {})}>
        <FormField name="memo" label="메모" reserveDescriptionSpace>
          <MemoTextarea describedBy="memo-message" />
        </FormField>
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
    await canvas.findByText('메모를 적어 주세요.');
    await expect(button.getBoundingClientRect().top).toBe(top);
  },
};
