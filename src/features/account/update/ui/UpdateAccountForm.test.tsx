import { beforeEach, describe, expect, it } from 'vitest';
import { createTestQueryClient, renderWithDataRouter, screen, userEvent } from '@/test/utils';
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

  // 칸을 비운 뒤 입력하면 형식 오류("2자 이상")가 두 번 연달아 난다. 버튼이 오류를 조건부로만 읽으면 폼이 오류를
  // 구독하지 않아, 오류가 풀린 뒤에도 비울 때의 오류를 읽고 잠겼다(react-hook-form formState Rules의 논리 연산자 주의).
  it.each([
    ['영문으로', 'newnick'],
    ['한글로', '새닉네임'],
  ])(
    '닉네임을 비우고 %s 새로 입력해 사용 가능으로 확인되면 저장할 수 있다',
    async (_, nickname) => {
      // 앱에서는 내비게이션 바가 계정을 먼저 받아 두어 폼이 처음부터 자기 닉네임으로 그려진다. 계정이 늦게 오면 첫
      // 렌더의 빈 값 때문에 버튼이 비우는 순간 오류를 읽어 구독이 켜지고, 이 버그가 가려진다
      const queryClient = createTestQueryClient();

      queryClient.setQueryData(accountKeys.root, mockAccount);
      // 글자 사이를 띄워야 앞 글자의 검증 결과가 반영된다 - 지연 없이 치면 react-hook-form이 낡은 검증 결과를 버려
      // 오류가 연달아 남지 않는다(사람의 입력 속도에서는 반영된다)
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
