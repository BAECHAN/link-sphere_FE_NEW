import { act } from '@testing-library/react';
import { Outlet, RouterProvider, createMemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { useScreenTitle } from '@/app/hooks/useScreenTitle';
import type { RouteHandle } from '@/app/routes/route-handle';
import { TEXTS } from '@/shared/config/texts';
import { render } from '@/test/utils';

function Root() {
  useScreenTitle();

  return <Outlet />;
}

function renderRoutes(initialPath: string) {
  const router = createMemoryRouter(
    [
      {
        element: <Root />,
        children: [
          { path: '/feed', handle: { screenName: null } satisfies RouteHandle, element: <p /> },
          {
            path: '/mine',
            handle: { screenName: '내 화면' } satisfies RouteHandle,
            element: <p />,
          },
          { path: '/plain', element: <p /> },
        ],
      },
    ],
    { initialEntries: [initialPath] }
  );

  render(<RouterProvider router={router} />);

  return router;
}

describe('useScreenTitle', () => {
  beforeEach(() => {
    document.title = '앞 화면 제목';
  });

  it('화면 이름이 있으면 "화면 이름 - 사이트 이름"을 쓴다', () => {
    renderRoutes('/mine');

    expect(document.title).toBe('내 화면 - Link Sphere');
  });

  it('화면 이름이 없으면 사이트 이름만 쓴다', () => {
    renderRoutes('/feed');

    expect(document.title).toBe(TEXTS.documentTitle.site);
  });

  it('다른 화면으로 가면 그 화면 이름으로 바꾸고, 이름을 안 적은 화면에 앞 화면 이름을 남기지 않는다', async () => {
    const router = renderRoutes('/feed');

    await act(() => router.navigate('/mine'));
    expect(document.title).toBe('내 화면 - Link Sphere');

    await act(() => router.navigate('/plain'));
    expect(document.title).toBe(TEXTS.documentTitle.site);
  });
});
