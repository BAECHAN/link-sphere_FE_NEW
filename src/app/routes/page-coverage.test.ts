import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { RouteObject } from 'react-router-dom';
import { appRoutes } from '@/app/routes/AppRoutes';
import type { RouteHandle } from '@/app/routes/route-handle';
import { ROUTES_PATHS } from '@/shared/config/route-paths';
import { TEXTS } from '@/shared/config/texts';
import { PAGE_A11Y_ROUTES, type PageA11yRoute } from '@/test/page-a11y-routes';

/**
 * 타입 테스트 — 실행하지 않고 `pnpm type-check`가 검사한다. 경로 하나라도 타입이 `string`으로 넓어지면 "Unused directive"로
 * 실패한다. 넓어지면 새 화면의 사례를 e2e/page-a11y.cases.ts에 빠뜨려도 타입 오류가 나지 않는다.
 */
// @ts-expect-error -- 목록에 없는 경로
export const unknownRoute: PageA11yRoute = '/no-such-page';

/** 화면이 있는 라우트. 홈(`/`)은 글 목록으로 보내기만 해 뺀다 */
function collectPages(routes: RouteObject[]): RouteObject[] {
  return routes.flatMap((route) => {
    const own = route.path && route.path !== ROUTES_PATHS.HOME ? [route] : [];

    return [...own, ...collectPages(route.children ?? [])];
  });
}

const pages = collectPages(appRoutes);

// 새 화면을 더하면서 접근성 검사나 탭 제목을 빠뜨리면 여기서 걸린다
describe('화면마다 있어야 하는 것', () => {
  it('모든 화면이 접근성 검사 표에 있다', () => {
    expect(pages.map(({ path }) => path).sort()).toEqual([...PAGE_A11Y_ROUTES].sort());
  });

  it('글 목록과 글 상세를 뺀 모든 화면이 서로 다른 탭 제목을 적는다', () => {
    const screenNames = pages
      .filter(({ path }) => path !== ROUTES_PATHS.POST.ROOT && path !== '/post/:id')
      .map(({ path, handle }) => ({
        path,
        screenName: (handle as RouteHandle | undefined)?.screenName,
      }));

    expect(screenNames.filter(({ screenName }) => !screenName)).toEqual([]);
    expect(new Set(screenNames.map(({ screenName }) => screenName)).size).toBe(screenNames.length);
  });

  it('index.html의 처음 탭 제목이 앱이 쓰는 사이트 이름과 같다', () => {
    expect(readFileSync('index.html', 'utf-8')).toContain(
      `<title>${TEXTS.documentTitle.site}</title>`
    );
  });
});
