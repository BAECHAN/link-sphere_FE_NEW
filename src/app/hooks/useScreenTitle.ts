import { useLayoutEffect } from 'react';
import { useMatches } from 'react-router-dom';
import type { RouteHandle } from '@/app/routes/route-handle';
import { TEXTS } from '@/shared/config/texts';

/**
 * 지금 라우트의 `handle.screenName`으로 브라우저 탭 제목을 바꾼다(docs/POST.md "브라우저 탭 제목").
 *
 * 글 상세는 글 제목을 useEffect로 직접 쓴다(usePostDetail.ts). 화면 이름을 그보다 먼저 써야 상세가 쓴 제목이 남으므로
 * useEffect보다 앞서 도는 useLayoutEffect를 쓴다(https://react.dev/reference/react/useLayoutEffect).
 *
 * data router 컨텍스트가 필요하며, 앱 전체에서 RootLayout 한 곳에서만 호출한다.
 */
export function useScreenTitle() {
  const handle = useMatches().at(-1)?.handle as RouteHandle | undefined;
  const screenName = handle?.screenName ?? null;
  const title =
    screenName === null ? TEXTS.documentTitle.site : TEXTS.documentTitle.screen(screenName);

  useLayoutEffect(
    function syncScreenTitle() {
      document.title = title;
    },
    [title]
  );
}
