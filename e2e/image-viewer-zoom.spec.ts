import { test, expect } from './fixtures/auth.fixture';
import {
  imageCenter,
  mockDetailWithImageComment,
  openViewer,
  readTransform,
} from './fixtures/image-viewer';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { TEXTS } from '@/shared/config/texts';

// 이미지 확대 창은 브라우저의 화면 전체 확대 대신 창 안에서 이미지만 확대·이동한다. 모바일 터치는
// image-viewer-zoom.mobile.spec.ts.

test.describe('이미지 확대 창 — 데스크톱', () => {
  test.beforeEach(async ({ page }) => {
    await mockDetailWithImageComment(page);
  });

  test('열려 있는 동안 맨 위로 버튼을 숨기고, 닫으면 다시 보인다', async ({ page }) => {
    await page.goto(`/post/${mockPost.id}`);
    await page.getByText('comment with image').waitFor();
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));

    // 창이 열리면 Radix가 창 밖을 aria-hidden으로 가려 역할 검색에서 빠진다 - 그것과 상관없이 화면에 보이는지를 본다
    const backToTop = page.getByRole('button', {
      name: TEXTS.ariaLabels.backToTop,
      includeHidden: true,
    });

    await expect(backToTop).toBeVisible();

    await page.getByRole('button', { name: TEXTS.ariaLabels.imageZoomAt(1) }).click();
    const viewer = page.getByRole('dialog');

    await expect(viewer).toBeVisible();
    await expect(backToTop).toBeHidden();

    await page.keyboard.press('Escape');
    await expect(viewer).toBeHidden();
    await expect(backToTop).toBeVisible();
  });

  test('휠만 굴리면 확대하지 않고 뒤 페이지도 움직이지 않으며, ctrl+휠(트랙패드 핀치)로 확대한다', async ({
    page,
  }) => {
    await openViewer(page);
    const center = await imageCenter(page);
    // 이미지 버튼을 누르며 페이지가 아래로 내려가 있다 - 위로 올라갈 자리가 있어야 "안 움직였다"가 뜻이 있다
    const scrollBefore = await page.evaluate(() => window.scrollY);

    expect(scrollBefore).toBeGreaterThan(300);

    // 이미지 밖 바탕에서 굴려도 뒤 페이지는 그대로다 - 창의 스크롤 잠금과, 창 전체를 덮은 확대 라이브러리가 둘 다
    // 휠을 붙잡는다(하나만 꺼서는 이 단언이 실패하지 않는다)
    await page.mouse.move(20, 20);
    await page.mouse.wheel(0, -300);
    await page.mouse.move(center.x, center.y);
    await page.mouse.wheel(0, -300);
    await page.waitForTimeout(300);
    expect((await readTransform(page)).scale).toBe(1);
    expect(await page.evaluate(() => window.scrollY)).toBe(scrollBefore);

    await page.keyboard.down('Control');
    await page.mouse.wheel(0, -300);
    await page.keyboard.up('Control');

    await expect.poll(async () => (await readTransform(page)).scale).toBeGreaterThan(1);
  });

  test('확대한 뒤 끌거나 휠을 굴리면 옮겨지고 창은 닫히지 않는다', async ({ page }) => {
    const viewer = await openViewer(page);
    const center = await imageCenter(page);

    await page.mouse.dblclick(center.x, center.y);
    await expect.poll(async () => (await readTransform(page)).scale).toBe(2);

    const beforeDrag = await readTransform(page);

    await page.mouse.move(center.x, center.y);
    await page.mouse.down();
    await page.mouse.move(center.x + 80, center.y + 60, { steps: 8 });
    await page.mouse.up();

    await expect.poll(async () => (await readTransform(page)).x).not.toBe(beforeDrag.x);
    await expect(viewer).toBeVisible();

    const beforeWheel = await readTransform(page);

    await page.mouse.wheel(0, 120);
    await expect.poll(async () => (await readTransform(page)).y).not.toBe(beforeWheel.y);
    expect((await readTransform(page)).scale).toBe(2);
  });

  test('두 번 누르면 2배로 커지고 다시 두 번 누르면 원래 크기로 돌아온다', async ({ page }) => {
    await openViewer(page);
    const center = await imageCenter(page);

    await page.mouse.dblclick(center.x, center.y);
    await expect.poll(async () => (await readTransform(page)).scale).toBe(2);

    await page.mouse.dblclick(center.x, center.y);
    await expect.poll(async () => (await readTransform(page)).scale).toBe(1);
  });

  test('확대 창 코드가 오기 전에 이미지를 두 번 눌러도, 도착하면 열리고 한 번에 닫힌다', async ({
    page,
  }) => {
    // RootLayout이 lazy로 받는 모듈을 붙잡아 둔다. vite dev 서버의 모듈 경로라 파일을 옮기면 이 경로도 바꾼다
    let releaseModule = () => {};
    const held = new Promise<void>((resolve) => {
      releaseModule = resolve;
    });
    let isHeld = false;

    await page.route(
      '**/src/shared/ui/elements/dialog/image-viewer/GlobalImageViewer.tsx*',
      async (route) => {
        isHeld = true;
        await held;
        await route.continue();
      }
    );

    // load 이벤트는 붙잡아 둔 모듈을 기다릴 수 있어 문서만 기다린다
    await page.goto(`/post/${mockPost.id}`, { waitUntil: 'domcontentloaded' });
    const zoomButton = page.getByRole('button', { name: TEXTS.ariaLabels.imageZoomAt(1) });

    await zoomButton.click();
    await zoomButton.click();
    expect(isHeld).toBe(true);
    await expect(page.getByRole('dialog')).toHaveCount(0);

    releaseModule();
    const viewer = page.getByRole('dialog');

    await expect(viewer.getByRole('img')).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(viewer).toBeHidden();
    await expect(page).toHaveURL(new RegExp(`/post/${mockPost.id}$`));
  });

  test('이미지를 눌러도 닫히지 않고, 이미지 밖 바탕을 누르면 닫힌다', async ({ page }) => {
    const viewer = await openViewer(page);
    const center = await imageCenter(page);

    // 열린 직후의 클릭은 무시된다(dialog.tsx) - 그 시간을 넘긴 뒤 누른다
    await page.waitForTimeout(500);
    await page.mouse.click(center.x, center.y);
    await page.waitForTimeout(300);
    await expect(viewer).toBeVisible();

    await page.mouse.click(20, 20);
    await expect(viewer).toBeHidden();
  });
});
