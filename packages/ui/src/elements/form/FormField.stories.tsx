import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { FormProvider, useController, useForm } from 'react-hook-form';
import { FormField } from '@baechan/ui/elements/form/FormField';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@baechan/ui/atoms/select';

const FOLDERS = [
  { value: 'reading', label: '읽을거리' },
  { value: 'work', label: '업무' },
];

// 폼 부품이 따로 없는 입력 요소(Select)를 폼에 잇는 예시. id·aria-*는 안에 넣는 요소에 직접 준다
function FolderSelect({ describedBy }: { describedBy?: string }) {
  const {
    field: { ref, value, onChange },
    fieldState,
  } = useController<{ folder: string }>({ name: 'folder' });

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        id="folder"
        ref={ref}
        aria-invalid={fieldState.invalid}
        aria-describedby={describedBy}
      >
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
    defaultValues: { folder: '' },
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
    name: 'folder',
    label: '폴더',
    children: <FolderSelect />,
  },
} satisfies Meta<typeof FormField>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('combobox', { name: '폴더' });

    // Select는 이름표를 누르면 초점을 받으면서 목록까지 연다
    await userEvent.click(canvas.getByText('폴더'));
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const WithDescription: Story = {
  args: {
    description: '나중에 다른 폴더로 옮길 수 있어요.',
    children: <FolderSelect describedBy="folder-message" />,
  },
};

export const WithSuccessDescription: Story = {
  args: {
    description: '이 폴더에는 아직 자리가 있어요.',
    descriptionVariant: 'success',
    children: <FolderSelect describedBy="folder-message" />,
  },
};

export const Required: Story = {
  args: {
    required: true,
  },
};

function WithErrorStory({ hideErrorMessage }: { hideErrorMessage?: boolean }) {
  const methods = useForm({
    defaultValues: { folder: '' },
  });

  methods.setError('folder', { type: 'required', message: '폴더를 골라 주세요.' });

  return (
    <FormProvider {...methods}>
      <form className="w-80">
        <FormField name="folder" label="폴더" hideErrorMessage={hideErrorMessage}>
          <FolderSelect describedBy="folder-message" />
          {hideErrorMessage && (
            <p id="folder-message" className="pl-0.5 text-sm text-fg-critical">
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
