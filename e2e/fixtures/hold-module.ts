import type { Page } from '@playwright/test';

/**
 * 늦게 받는 창(RootLayout의 lazy)의 코드를 붙잡아 둔다. 돌려주는 함수를 부르면 도착한다. vite dev 서버의 모듈
 * 경로라 파일을 옮기면 넘기는 경로도 바꾼다. 페이지는 `waitUntil: 'domcontentloaded'`로 연다 - load 이벤트는 붙잡아 둔
 * 모듈을 기다릴 수 있다.
 */
export async function holdModule(page: Page, urlPattern: string) {
  let release = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });

  await page.route(urlPattern, async (route) => {
    await held;
    await route.continue();
  });

  return () => release();
}
