import { beforeEach, describe, expect, it } from 'vitest';
import { delay, http, HttpResponse } from 'msw';
import {
  createTestQueryClient,
  renderWithDataRouter,
  screen,
  userEvent,
  waitFor,
  waitRenderingEachStep,
} from '@/test/utils';
import { server } from '@/mocks/server';
import { API_BASE_URL, API_ENDPOINTS } from '@/shared/config/api';
import { useAuthStore } from '@/shared/store/auth.store';
import { accountKeys } from '@/entities/account/api/account.keys';
import { mockAccount } from '@/mocks/fixtures/account.fixtures';
import { TEXTS } from '@/shared/config/texts';
import { TooltipProvider } from '@baechan/ui/atoms/tooltip';
import { UpdateAccountForm } from '@/features/account/update/ui/UpdateAccountForm';

// 중복 확인은 입력을 멈추고 0.5초 뒤에 나간다(useUpdateAccount.ts) - 기본 1초보다 넉넉히 기다린다
const CHECK_TIMEOUT = { timeout: 3000 };

describe('UpdateAccountForm 저장 버튼', () => {
  beforeEach(() => {
    useAuthStore.getState().setAuth('test-access-token');
  });

  // #806 회귀 방지: 그때는 폼이 글자마다 검증해, 칸을 비운 뒤 입력하면 형식 오류("2자 이상")가 두 번 연달아 났다. 버튼이
  // 오류를 조건부로만 읽어 폼이 오류를 구독하지 않았고, 오류가 풀린 뒤에도 비울 때의 오류를 읽고 잠겼다(react-hook-form
  // formState Rules의 논리 연산자 주의). 지금은 버튼이 훅의 값으로 잠기지만(useUpdateAccount.ts) 같은 흐름을 지킨다.
  it.each([
    ['영문으로', 'newnick'],
    ['한글로', '새닉네임'],
  ])(
    '닉네임을 비우고 %s 새로 입력해 사용 가능으로 확인되면 저장할 수 있다',
    async (_, nickname) => {
      // 앱에서는 내비게이션 바가 계정을 먼저 받아 두어 폼이 처음부터 자기 닉네임으로 그려진다. 그때는 계정이 늦게 오면
      // 첫 렌더의 빈 값 때문에 버튼이 비우는 순간 오류를 읽어 구독이 켜지고, 이 버그가 가려졌다
      const queryClient = createTestQueryClient();

      queryClient.setQueryData(accountKeys.root, mockAccount);
      // 글자 사이를 사람이 치는 만큼 띄운다 - 그때는 지연 없이 치면 react-hook-form이 낡은 검증 결과를 버려 오류가
      // 연달아 나지 않아 버그가 가려졌다
      const user = userEvent.setup({ delay: 50 });

      renderWithDataRouter(
        <TooltipProvider>
          <UpdateAccountForm />
        </TooltipProvider>,
        { wrapperOptions: { queryClient } }
      );

      const input = screen.getByLabelText(`${TEXTS.labels.nickname}*`);

      expect(input).toHaveValue(mockAccount.nickname);
      await user.clear(input);
      await user.type(input, nickname);
      await screen.findByText(TEXTS.mypage.nicknameAvailable, undefined, CHECK_TIMEOUT);

      expect(screen.getByRole('button', { name: TEXTS.mypage.save })).toBeEnabled();
    }
  );
});

// 형식 오류는 입력을 멈추고 0.5초 뒤에만 띄운다(useUpdateAccount.ts) - "멈춘 뒤에도 그대로"를 보려면 그보다 길게 기다린다
const PAUSE_MS = 800;

function renderForm() {
  const queryClient = createTestQueryClient();

  queryClient.setQueryData(accountKeys.root, mockAccount);

  // 글자 사이 50ms는 0.5초보다 짧아, 이어서 치는 동안은 "멈춘 것"이 되지 않는다
  const user = userEvent.setup({ delay: 50 });

  renderWithDataRouter(
    <TooltipProvider>
      <UpdateAccountForm />
    </TooltipProvider>,
    { wrapperOptions: { queryClient } }
  );

  return { user, input: screen.getByLabelText(`${TEXTS.labels.nickname}*`) };
}

function saveButton() {
  return screen.getByRole('button', { name: TEXTS.mypage.save });
}

describe('UpdateAccountForm 닉네임 형식 오류를 띄우는 시점', () => {
  beforeEach(() => {
    useAuthStore.getState().setAuth('test-access-token');
  });

  it('치는 중에는 형식 오류를 띄우지 않고 저장만 잠근다', async () => {
    const { user, input } = renderForm();

    // 한글은 새 글자가 낱자모로 시작하고, 낱자모는 허용 문자가 아니다
    await user.type(input, 'ㅅ');

    expect(input).toHaveValue(`${mockAccount.nickname}ㅅ`);
    expect(screen.queryByText(TEXTS.validation.nicknameCharset)).not.toBeInTheDocument();
    expect(screen.getByText(TEXTS.mypage.nicknameHint)).toBeInTheDocument();
    expect(input).toHaveAttribute('aria-invalid', 'false');
    expect(saveButton()).toBeDisabled();
  });

  it('틀린 값에서 입력을 멈추면 형식 오류가 뜬다', async () => {
    const { user, input } = renderForm();

    await user.type(input, 'ㅅ');
    await screen.findByText(TEXTS.validation.nicknameCharset, undefined, CHECK_TIMEOUT);

    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(saveButton()).toBeDisabled();
  });

  it('뜬 오류는 맞게 고치는 순간 기다리지 않고 사라진다', async () => {
    const { user, input } = renderForm();

    await user.clear(input);
    await user.type(input, 't');
    await screen.findByText(TEXTS.validation.nicknameLength, undefined, CHECK_TIMEOUT);

    await user.type(input, 'e');

    expect(screen.queryByText(TEXTS.validation.nicknameLength)).not.toBeInTheDocument();
    expect(screen.getByText(TEXTS.mypage.nicknameHint)).toBeInTheDocument();
    expect(input).toHaveAttribute('aria-invalid', 'false');
  });

  it('틀린 채로 더 치는 동안에는 떠 있던 오류를 그대로 두고, 멈추면 지금 값의 오류로 바꾼다', async () => {
    const { user, input } = renderForm();

    await user.clear(input);
    await user.type(input, 't');
    await screen.findByText(TEXTS.validation.nicknameLength, undefined, CHECK_TIMEOUT);

    // 't!'는 길이는 맞고 문자가 틀리다 - 치는 동안 문구를 갈아 끼우면 줄이 다시 깜빡인다
    await user.type(input, '!');

    expect(screen.getByText(TEXTS.validation.nicknameLength)).toBeInTheDocument();
    expect(screen.queryByText(TEXTS.validation.nicknameCharset)).not.toBeInTheDocument();

    await screen.findByText(TEXTS.validation.nicknameCharset, undefined, CHECK_TIMEOUT);

    expect(screen.queryByText(TEXTS.validation.nicknameLength)).not.toBeInTheDocument();
  });

  it('고친 뒤 다시 틀리게 쳐도 멈추기 전에는 오류를 띄우지 않는다', async () => {
    const { user, input } = renderForm();

    await user.clear(input);
    await user.type(input, 't');
    await screen.findByText(TEXTS.validation.nicknameLength, undefined, CHECK_TIMEOUT);

    // 'te'(맞음)를 거쳐 'te!'(틀림)가 된다
    await user.type(input, 'e!');

    expect(screen.queryByText(TEXTS.validation.nicknameLength)).not.toBeInTheDocument();
    expect(screen.queryByText(TEXTS.validation.nicknameCharset)).not.toBeInTheDocument();
    expect(saveButton()).toBeDisabled();

    await screen.findByText(TEXTS.validation.nicknameCharset, undefined, CHECK_TIMEOUT);
  });

  it('칸을 비우면 시간이 지나도 오류 없이 안내를 두고 저장을 잠근다', async () => {
    const { user, input } = renderForm();

    const expectHintWithSaveLocked = () => {
      expect(screen.queryByText(TEXTS.validation.nicknameLength)).not.toBeInTheDocument();
      expect(screen.getByText(TEXTS.mypage.nicknameHint)).toBeInTheDocument();
      expect(input).toHaveAttribute('aria-invalid', 'false');
      expect(saveButton()).toBeDisabled();
    };

    await user.clear(input);

    expectHintWithSaveLocked();
    await waitRenderingEachStep(PAUSE_MS, 50);

    expect(input).toHaveValue('');
    expectHintWithSaveLocked();
  });

  it('이미 쓰는 닉네임이면 멈춘 뒤 오류가 뜨고, 다시 치면 바로 사라진다', async () => {
    const { user, input } = renderForm();

    await user.clear(input);
    // MSW 핸들러(account.handlers.ts)가 'taken'만 사용 중으로 답한다
    await user.type(input, 'taken');
    await screen.findByText(TEXTS.messages.error.nicknameDuplicate, undefined, CHECK_TIMEOUT);

    expect(saveButton()).toBeDisabled();

    await user.type(input, '2');

    expect(screen.queryByText(TEXTS.messages.error.nicknameDuplicate)).not.toBeInTheDocument();
    expect(screen.getByText(TEXTS.mypage.nicknameHint)).toBeInTheDocument();
  });

  it('저장이 실패한 뒤에도 치는 중에는 형식 오류를 띄우지 않는다', async () => {
    // 한 번 제출한 폼은 그 뒤부터 reValidateMode대로 검증한다. 저장에 성공하면 reset이 그 상태를 지우지만, 실패하면
    // 입력값을 그대로 두어(useUpdateAccount.ts의 onError) 남는다
    server.use(
      http.patch(`${API_BASE_URL}${API_ENDPOINTS.auth.updateAccount}`, async () => {
        // 저장 중에 잠긴 버튼을 먼저 보려고 늦게 답한다
        await delay(100);

        return HttpResponse.json(
          { status: 500, code: 'INTERNAL_SERVER_ERROR', message: '', timestamp: '' },
          { status: 500 }
        );
      })
    );

    const { user, input } = renderForm();

    await user.clear(input);
    await user.type(input, 'newnick');
    await screen.findByText(TEXTS.mypage.nicknameAvailable, undefined, CHECK_TIMEOUT);
    await user.click(saveButton());
    await waitFor(() => expect(saveButton()).toBeDisabled());
    await waitFor(() => expect(saveButton()).toBeEnabled(), CHECK_TIMEOUT);
    await user.type(input, 'ㅅ');
    // 0.5초보다 짧게 기다린다 - 글자마다 검증하면 이 안에 오류가 뜬다
    await waitRenderingEachStep(300, 50);

    expect(input).toHaveValue('newnickㅅ');
    expect(screen.queryByText(TEXTS.validation.nicknameCharset)).not.toBeInTheDocument();
    expect(input).toHaveAttribute('aria-invalid', 'false');
  });
});
