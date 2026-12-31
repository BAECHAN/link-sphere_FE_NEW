import { afterEach, describe, expect, it } from 'vitest';
import { useLocation } from 'react-router-dom';
import { WhatsNewPage } from '@/pages/whatsnew/WhatsNewPage';
import { WHATS_NEW_DAYS } from '@/shared/config/whats-new-entries';
import { ROUTES_PATHS } from '@/shared/config/route-paths';
import { useAuthStore } from '@/shared/store/auth.store';
import { WhatsNewUtil } from '@/shared/utils/whats-new.util';
import { renderWithDataRouter, screen, userEvent } from '@/test/utils';

const features = WHATS_NEW_DAYS.flatMap((day) => day.features);

function findLinkLabel(to: string): string {
  const label = features.find(({ link }) => link?.to === to)?.link?.label;

  if (!label) {
    throw new Error(`${to}로 가는 글이 없다`);
  }

  return label;
}

function LocationProbe() {
  const location = useLocation();

  return (
    <div data-testid="location">{`${location.pathname} ${JSON.stringify(location.state)}`}</div>
  );
}

function renderPage() {
  return renderWithDataRouter(
    <>
      <WhatsNewPage />
      <LocationProbe />
    </>,
    {
      wrapperOptions: {
        initialEntries: [ROUTES_PATHS.WHATS_NEW],
        mountedOverlays: ['loginDialogOpen'],
      },
    }
  );
}

// setup.ts는 localStorage를 비우지 않는다
afterEach(() => {
  window.localStorage.clear();
});

describe('WhatsNewPage', () => {
  it('기능과 고친 문제를 모두 보여준다', () => {
    renderPage();

    for (const { title } of features) {
      expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
    }

    for (const fix of WHATS_NEW_DAYS.flatMap((day) => day.fixes)) {
      expect(screen.getByText(fix)).toBeInTheDocument();
    }
  });

  it('화면을 열면 안 본 기능이 없어진다', () => {
    expect(WhatsNewUtil.hasUnseen(true)).toBe(true);

    renderPage();

    expect(WhatsNewUtil.hasUnseen(true)).toBe(false);
  });

  it('누구나 볼 수 있는 화면으로는 비회원도 바로 간다', async () => {
    const user = userEvent.setup();

    renderPage();
    await user.click(screen.getByRole('link', { name: findLinkLabel(ROUTES_PATHS.POST.ROOT) }));

    expect(screen.getByTestId('location')).toHaveTextContent(`${ROUTES_PATHS.POST.ROOT} null`);
  });

  it('로그인이 필요한 화면이면 비회원에게 이동하지 않고 로그인 창을 연다', async () => {
    const user = userEvent.setup();

    renderPage();
    await user.click(screen.getByRole('link', { name: findLinkLabel(ROUTES_PATHS.NOTIFICATIONS) }));

    expect(screen.getByTestId('location')).toHaveTextContent(ROUTES_PATHS.WHATS_NEW);
    expect(screen.getByTestId('location')).toHaveTextContent('"loginDialogOpen":true');
  });

  it('로그인이 필요한 화면으로 회원은 바로 간다', async () => {
    const user = userEvent.setup();

    useAuthStore.setState({ isAuthenticated: true });
    renderPage();
    await user.click(screen.getByRole('link', { name: findLinkLabel(ROUTES_PATHS.NOTIFICATIONS) }));

    expect(screen.getByTestId('location')).toHaveTextContent(`${ROUTES_PATHS.NOTIFICATIONS} null`);
  });
});
