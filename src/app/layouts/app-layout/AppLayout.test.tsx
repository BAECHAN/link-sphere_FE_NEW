import { act, fireEvent, screen } from '@testing-library/react';
import { AppLayout } from '@/app/layouts/app-layout/AppLayout';
import { renderWithDataRouter, renderWithProviders } from '@/test/utils';
import { TEXTS } from '@/shared/config/texts';
import { createBackClosableOverlayState } from '@/shared/config/back-closable-overlay';

// 맨 위로 버튼 노출만 본다 - 내비게이션 위젯은 인증·쿼리 준비가 많아 비운다
vi.mock('@/widgets/layout/navbar/ui/Navbar', () => ({ Navbar: () => null }));
vi.mock('@/widgets/layout/sidebar/ui/Sidebar', () => ({ Sidebar: () => null }));
vi.mock('@/widgets/layout/bottom-tab-bar/ui/BottomTabBar', () => ({ BottomTabBar: () => null }));

function renderAt(path: string) {
  renderWithProviders(<AppLayout>content</AppLayout>, {
    wrapperOptions: { initialEntries: [path] },
  });

  // BackToTopButton은 300px 넘게 내려야 나타난다
  act(() => {
    window.scrollY = 301;
    fireEvent.scroll(window);
  });
}

describe('AppLayout 맨 위로 버튼', () => {
  beforeEach(() => {
    window.scrollY = 0;
  });

  it.each(['/post', '/bookmark', '/my/comments', '/my/account'])('%s에서는 보인다', (path) => {
    renderAt(path);

    const button = screen.getByRole('button', { name: TEXTS.ariaLabels.backToTop });

    expect(button.closest('.max-md\\:hidden')).toBeNull();
  });

  // jsdom은 CSS를 적용하지 않아 폭별 노출은 e2e(scroll-to-top-detail.spec.ts)가 본다
  it('글 상세에서는 모바일 폭에서 숨기는 감쌈 안에 둔다', () => {
    renderAt('/post/abc');

    const button = screen.getByRole('button', { name: TEXTS.ariaLabels.backToTop });

    expect(button.closest('.max-md\\:hidden')).not.toBeNull();
  });

  // 이미지 확대 창의 어두운 바탕 너머로 버튼이 비치지 않게 한다. 열림은 라우터가 가 있는 위치에서 읽어 데이터 라우터로
  // 그린다. 빼지 않고 숨긴다 - 닫은 뒤 다시 보이는지는 e2e(image-viewer-zoom.spec.ts)가 본다
  it('이미지 확대 창이 열려 있으면 숨김 감쌈 안에 둔다', () => {
    renderWithDataRouter(<AppLayout>content</AppLayout>, {
      wrapperOptions: {
        initialEntries: [
          { pathname: '/my/comments', state: createBackClosableOverlayState('imageViewerOpen') },
        ],
      },
    });

    act(() => {
      window.scrollY = 301;
      fireEvent.scroll(window);
    });

    // jsdom은 CSS를 적용하지 않아 숨김 클래스로 본다
    const button = screen.getByRole('button', { name: TEXTS.ariaLabels.backToTop });

    expect(button.closest('.hidden')).not.toBeNull();
  });

  // /post/submit은 '/post/:id' 패턴에도 맞는다 - 상세로 착각해 우연히 숨던 것을 명시 조건으로 바꿨다
  it.each(['/post/submit', '/post/edit/abc'])('%s에서는 숨긴다', (path) => {
    renderAt(path);

    expect(
      screen.queryByRole('button', { name: TEXTS.ariaLabels.backToTop })
    ).not.toBeInTheDocument();
  });
});
