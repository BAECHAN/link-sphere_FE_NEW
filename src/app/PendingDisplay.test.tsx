import type { ReactElement } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { delay, http, HttpResponse } from 'msw';
import { renderWithDataRouter, screen, userEvent, waitFor } from '@/test/utils';
import { server } from '@/mocks/server';
import { API_BASE_URL } from '@/shared/config/api';
import { mockAccount } from '@/mocks/fixtures/account.fixtures';
import { mockComment } from '@/mocks/fixtures/comment.fixtures';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { useAuthStore } from '@/shared/store/auth.store';
import { TEXTS } from '@/shared/config/texts';
import { TooltipProvider } from '@baechan/ui/atoms/tooltip';
import { SignUpForm } from '@/features/auth/signup/ui/SignUpForm';
import { RequestPasswordResetForm } from '@/features/auth/password-reset/ui/RequestPasswordResetForm';
import { ConfirmPasswordResetForm } from '@/features/auth/password-reset/ui/ConfirmPasswordResetForm';
import { ChangePasswordForm } from '@/features/auth/password-change/ui/ChangePasswordForm';
import { EmailVerificationBanner } from '@/features/auth/email-verification/ui/EmailVerificationBanner';
import { LogoutAllSection } from '@/features/auth/logout-all/ui/LogoutAllSection';
import { DeleteAccountSection } from '@/features/account/delete/ui/DeleteAccountSection';
import { UpdateAccountForm } from '@/features/account/update/ui/UpdateAccountForm';
import { CommentEditForm } from '@/features/comment/update/ui/CommentEditForm';
import { CreatePostForm } from '@/features/post/create/ui/CreatePostForm';

// 버튼 안의 처리 중 표시는 0.5초 뒤에 나온다(docs/FE-ARCHITECTURE.md §12-A). 여러 화면이 함께 지키는 규칙이라 한곳에서
// 본다. jsdom은 CSS를 그리지 않아 흐려지지 않는지는 여기서 못 본다 - 실제 모양은 e2e/pending-display*.spec.ts가 본다.

vi.mock('@/entities/category/hooks/useCategoryOptions', () => ({
  useCategoryOptions: () => ({ categoryOptions: [] }),
}));

// 확인 창은 검증 대상이 아니다 - 바로 확인한 것으로 친다(useDeleteAccount.test.tsx와 같은 처리)
vi.mock('@baechan/ui/elements/dialog/alert-dialog/alertDialog.store', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useAlertDialog: () => ({
    openConfirm: (options: { onConfirm?: () => void }) => options.onConfirm?.(),
  }),
}));

type User = ReturnType<typeof userEvent.setup>;

interface FormCase {
  name: string;
  ui: ReactElement;
  path?: string;
  method: 'post' | 'patch';
  endpoint: string;
  fill?: (user: User) => Promise<void>;
  label: string;
  pendingLabel: string;
  /** 이메일을 인증한 계정인지 — 인증 안내 배너만 인증 전 계정에서 보인다. 없으면 인증한 계정이다 */
  emailVerified?: boolean;
}

const PASSWORD = 'maple7!River';
const field = (label: string) => screen.getByLabelText(`${label}*`);

const DELAYED_FORMS: FormCase[] = [
  {
    name: '회원가입',
    ui: <SignUpForm />,
    method: 'post',
    endpoint: '/auth/signup',
    fill: async (user) => {
      await user.type(field(TEXTS.labels.nickname), 'newuser');
      await user.type(field(TEXTS.labels.email), 'new@example.com');
      await user.type(field(TEXTS.labels.password), PASSWORD);
      await user.type(field(TEXTS.labels.confirmPassword), PASSWORD);
      await user.click(screen.getByRole('checkbox'));
      await screen.findByText(TEXTS.auth.signup.emailAvailable);
      await screen.findByText(TEXTS.auth.signup.nicknameAvailable);
    },
    label: TEXTS.auth.signup.signUp,
    pendingLabel: TEXTS.auth.signup.signingUp,
  },
  {
    name: '비밀번호 재설정 메일',
    ui: <RequestPasswordResetForm />,
    method: 'post',
    endpoint: '/auth/password-reset/request',
    fill: (user) => user.type(field(TEXTS.labels.email), 'a@example.com'),
    label: TEXTS.auth.forgotPassword.submit,
    pendingLabel: TEXTS.auth.forgotPassword.submitting,
  },
  {
    name: '새 비밀번호 정하기',
    ui: <ConfirmPasswordResetForm />,
    path: '/auth/reset-password?token=reset-token',
    method: 'post',
    endpoint: '/auth/password-reset/confirm',
    fill: async (user) => {
      await user.type(field(TEXTS.labels.newPassword), PASSWORD);
      await user.type(field(TEXTS.labels.confirmPassword), PASSWORD);
    },
    label: TEXTS.auth.resetPassword.submit,
    pendingLabel: TEXTS.auth.resetPassword.submitting,
  },
  {
    name: '비밀번호 변경',
    ui: <ChangePasswordForm />,
    method: 'patch',
    endpoint: '/auth/account/password',
    fill: async (user) => {
      await user.type(field(TEXTS.labels.currentPassword), 'birch4!Cloud');
      await user.type(field(TEXTS.labels.newPassword), PASSWORD);
      await user.type(field(TEXTS.labels.confirmPassword), PASSWORD);
    },
    label: TEXTS.accountSettings.changePasswordSubmit,
    pendingLabel: TEXTS.accountSettings.changePasswordSubmitting,
  },
  {
    name: '계정 삭제',
    ui: <DeleteAccountSection />,
    method: 'post',
    endpoint: '/auth/account/deletion',
    fill: (user) => user.type(field(TEXTS.labels.password), PASSWORD),
    label: TEXTS.accountSettings.deleteSubmit,
    pendingLabel: TEXTS.accountSettings.deleteSubmitting,
  },
  {
    name: '모든 기기에서 로그아웃',
    ui: <LogoutAllSection />,
    method: 'post',
    endpoint: '/auth/logout-all',
    label: TEXTS.accountSettings.logoutAllSubmit,
    pendingLabel: TEXTS.accountSettings.logoutAllSubmitting,
  },
  {
    name: '인증 메일 다시 보내기',
    ui: <EmailVerificationBanner />,
    method: 'post',
    endpoint: '/auth/email-verification/request',
    label: TEXTS.accountSettings.emailVerificationResend,
    pendingLabel: TEXTS.accountSettings.emailVerificationResending,
    emailVerified: false,
  },
  {
    name: '프로필 저장',
    ui: <UpdateAccountForm />,
    method: 'patch',
    endpoint: '/auth/account',
    fill: async (user) => {
      const nickname = field(TEXTS.labels.nickname);

      await waitFor(() => expect(nickname).toHaveValue(mockAccount.nickname));
      await user.type(nickname, '2');
      await screen.findByText(TEXTS.mypage.nicknameAvailable);
    },
    label: TEXTS.mypage.save,
    pendingLabel: TEXTS.common.saving,
  },
  {
    name: '댓글 수정',
    ui: (
      <CommentEditForm
        comment={mockComment}
        postId={mockPost.id}
        onCancel={vi.fn()}
        onSuccess={vi.fn()}
      />
    ),
    method: 'patch',
    endpoint: `/comment/${mockComment.id}`,
    fill: (user) =>
      user.type(screen.getByPlaceholderText(TEXTS.comment.form.editPlaceholder), ' 수정'),
    label: TEXTS.comment.form.save,
    pendingLabel: TEXTS.comment.form.saving,
  },
];

/** 요청에 끝까지 답하지 않고 몇 번 왔는지만 센다 */
function holdRequests(method: 'post' | 'patch', endpoint: string) {
  const held = { count: 0 };

  server.use(
    http[method](`${API_BASE_URL}${endpoint}`, async () => {
      held.count += 1;
      await delay('infinite');
    })
  );

  return held;
}

async function openAndSubmit({
  ui,
  path,
  method,
  endpoint,
  fill,
  label,
  emailVerified = true,
}: FormCase) {
  server.use(
    http.get(`${API_BASE_URL}/auth/account`, () =>
      HttpResponse.json({ status: 200, message: 'OK', data: { ...mockAccount, emailVerified } })
    )
  );

  const held = holdRequests(method, endpoint);
  const user = userEvent.setup();

  renderWithDataRouter(<TooltipProvider>{ui}</TooltipProvider>, {
    wrapperOptions: { initialEntries: [path ?? '/'] },
  });
  await screen.findByRole('button', { name: new RegExp(`^${label}`) });
  await fill?.(user);

  const submit = screen.getByRole('button', { name: new RegExp(`^${label}`) });

  await waitFor(() => expect(submit).toBeEnabled());
  // 요청을 보내기 전에는 걸리지 않는다 - 걸려 있으면 다른 이유로 막힌 버튼까지 또렷해 보인다
  expect(graceOf(submit)).not.toBe('true');
  await user.click(submit);
  await waitFor(() => expect(submit).toBeDisabled());

  return { held, submit, user };
}

const graceOf = (element: HTMLElement) =>
  element.closest('[data-pending-grace]')?.getAttribute('data-pending-grace');

describe('버튼 안의 처리 중 표시', () => {
  beforeEach(() => {
    useAuthStore.getState().setAuth('test-access-token');
  });

  it.each(DELAYED_FORMS)(
    '$name — 막히기는 바로 막히고, 글자와 흐려짐은 0.5초 뒤에 나온다',
    async (form) => {
      const { held, submit, user } = await openAndSubmit(form);

      expect(submit).toHaveTextContent(form.label);
      expect(graceOf(submit)).toBe('true');

      await user.click(submit);

      await waitFor(() => expect(submit).toHaveTextContent(form.pendingLabel), { timeout: 3000 });
      expect(graceOf(submit)).toBe('false');
      expect(submit).toBeDisabled();
      expect(held.count).toBe(1);
    }
  );

  it('비밀번호 재설정 메일의 다시 보내기 버튼도 0.5초 뒤에 표시한다', async () => {
    const user = userEvent.setup();

    renderWithDataRouter(<RequestPasswordResetForm />);
    await user.type(field(TEXTS.labels.email), 'a@example.com');
    await user.click(screen.getByRole('button', { name: TEXTS.auth.forgotPassword.submit }));

    const resend = await screen.findByRole('button', { name: TEXTS.auth.forgotPassword.resend });

    await waitFor(() => expect(resend).toBeEnabled());
    holdRequests('post', '/auth/password-reset/request');
    await user.click(resend);
    await waitFor(() => expect(resend).toBeDisabled());

    expect(resend).toHaveTextContent(TEXTS.auth.forgotPassword.resend);
    expect(graceOf(resend)).toBe('true');
    await waitFor(() => expect(resend).toHaveTextContent(TEXTS.auth.forgotPassword.submitting), {
      timeout: 3000,
    });
    expect(graceOf(resend)).toBe('false');
  });

  // 응답 중앙값이 2.7초라 늦추지 않는다(2026-12-19 사용자 결정)
  it('링크 등록은 누르자마자 처리 중 글자를 보인다', async () => {
    const { submit } = await openAndSubmit({
      name: '링크 등록',
      ui: <CreatePostForm renderFolderSelect={() => null} />,
      method: 'post',
      endpoint: '/post',
      fill: (user) => user.type(screen.getByLabelText(/URL/), 'https://example.com'),
      label: TEXTS.post.form.create.submit,
      pendingLabel: TEXTS.common.submitting,
    });

    expect(submit).toHaveTextContent(TEXTS.common.submitting);
    expect(graceOf(submit)).toBeUndefined();
  });
});
