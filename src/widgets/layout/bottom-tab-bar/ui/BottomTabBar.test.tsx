import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createBackClosableOverlayState } from '@/shared/config/back-closable-overlay';
import { ROUTES_PATHS } from '@/shared/config/route-paths';
import { TEXTS } from '@/shared/config/texts';
import { useAuthStore } from '@/shared/store/auth.store';
import { act, renderWithDataRouter, screen, userEvent } from '@/test/utils';
import { BottomTabBar } from '@/widgets/layout/bottom-tab-bar/ui/BottomTabBar';

function renderTabBar(state: object | null = null) {
  return renderWithDataRouter(<BottomTabBar />, {
    wrapperOptions: {
      initialEntries: [ROUTES_PATHS.MY_ACCOUNT, { pathname: ROUTES_PATHS.MY_ACCOUNT, state }],
    },
  });
}

// 폰 검색창은 하단 탭을 가리지 않아, 검색창이 열린 채 탭을 누를 수 있다
describe('BottomTabBar', () => {
  beforeEach(() => {
    useAuthStore.getState().setAuth('test-access-token');
  });

  afterEach(() => {
    useAuthStore.getState().clearAuth();
  });

  it.each([
    { label: TEXTS.nav.feed, to: ROUTES_PATHS.POST.ROOT },
    { label: TEXTS.nav.bookmark, to: ROUTES_PATHS.BOOKMARK },
  ])(
    '검색창이 열린 채 $label 탭으로 옮겼다 뒤로 오면 검색창이 다시 열리지 않는다',
    async ({ label, to }) => {
      const { router } = renderTabBar(createBackClosableOverlayState('mobileSearchOpen'));

      await userEvent.click(screen.getByRole('link', { name: label }));
      expect(router.state.location.pathname).toBe(to);
      await act(() => router.navigate(-1));

      expect(router.state.location).toMatchObject({
        pathname: ROUTES_PATHS.MY_ACCOUNT,
        state: null,
      });
    }
  );

  it('열린 창이 없으면 뒤로가기로 보던 화면에 돌아온다', async () => {
    const { router } = renderTabBar({ marker: 'current' });

    await userEvent.click(screen.getByRole('link', { name: TEXTS.nav.feed }));
    await act(() => router.navigate(-1));

    expect(router.state.location.state).toEqual({ marker: 'current' });
  });
});
