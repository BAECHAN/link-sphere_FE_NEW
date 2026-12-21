import type { Meta, StoryObj } from '@storybook/react-vite';
import { PasswordFieldNotice } from '@/entities/auth/ui/PasswordFieldNotice';
import { TEXTS } from '@/shared/config/texts';

const meta = {
  title: 'Entities/Auth/PasswordFieldNotice',
  component: PasswordFieldNotice,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="flex w-80 flex-col gap-2">
        <Story />
      </div>
    ),
  ],
  args: {
    id: 'password-notice',
    isCapsLockOn: false,
  },
} satisfies Meta<typeof PasswordFieldNotice>;

/* eslint-disable import/no-default-export */
export default meta;
type Story = StoryObj<typeof meta>;

export const None: Story = {};

export const NonAscii: Story = {
  args: { message: TEXTS.validation.passwordAsciiOnly },
};

export const Required: Story = {
  args: { message: TEXTS.validation.passwordRequired },
};

export const CapsLock: Story = {
  args: { isCapsLockOn: true },
};

export const RequiredWithCapsLock: Story = {
  args: { message: TEXTS.validation.passwordRequired, isCapsLockOn: true },
};
