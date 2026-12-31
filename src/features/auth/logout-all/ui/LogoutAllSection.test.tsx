import { afterEach, describe, it, expect } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from '@/mocks/server';
import { renderWithProviders, userEvent } from '@/test/utils';
import { API_BASE_URL, API_ENDPOINTS } from '@/shared/config/api';
import { TEXTS } from '@/shared/config/texts';
import { useAlertDialogStore } from '@baechan/ui/elements/dialog/alert-dialog/alertDialog.store';
import { LogoutAllSection } from '@/features/auth/logout-all/ui/LogoutAllSection';

// 확인창 자체는 앱 최상단(GlobalAlertDialogs)이 그린다 - 여기서는 무엇을 물었고 답에 따라 요청이 나가는지 본다. 끊은 뒤의
// 정리와 실패 안내는 auth.queries.test.ts, 실제 화면 흐름은 e2e/logout.spec.ts가 본다
describe('LogoutAllSection', () => {
  afterEach(() => {
    useAlertDialogStore.setState({ dialogs: [] });
  });

  it('누르면 바로 끊지 않고 이 기기도 포함된다고 먼저 묻고, 확인하면 한 번 요청한다', async () => {
    let requestCount = 0;

    server.use(
      http.post(`${API_BASE_URL}${API_ENDPOINTS.auth.logoutAll}`, () => {
        requestCount += 1;

        return HttpResponse.json({ status: 200, message: 'ok', data: null, timestamp: '' });
      })
    );

    const user = userEvent.setup();

    renderWithProviders(<LogoutAllSection />);
    await user.click(screen.getByRole('button', { name: TEXTS.accountSettings.logoutAllSubmit }));

    const [dialog] = useAlertDialogStore.getState().dialogs;

    expect(dialog?.message).toBe(
      '모든 기기에서 로그아웃할까요? 이 기기에서도 다시 로그인해야 해요.'
    );
    expect(dialog?.confirmText).toBe('로그아웃');
    expect(requestCount).toBe(0);

    dialog?.onConfirm?.();

    await waitFor(() => expect(requestCount).toBe(1));
  });
});
