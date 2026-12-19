import type { Page } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import {
  imageCenter,
  mockDetailWithImageComment,
  openViewer,
  readTransform,
} from './fixtures/image-viewer';

// 모바일에서 이미지 확대 창을 두 손가락으로 벌리면 예전에는 브라우저가 화면 전체를 확대했고, 그다음 한 손가락으로
// 끌면 창의 스크롤 잠금(Radix Dialog의 RemoveScroll)이 막아 움직이지 않았다. 지금은 창 안에서 이미지만 확대하고
// 한 손가락으로 옮긴다. 터치는 CDP로 보낸다 - Playwright의 touchscreen은 탭만 있다.

async function pinchOut(page: Page, x: number, y: number) {
  const cdp = await page.context().newCDPSession(page);

  await cdp.send('Input.synthesizePinchGesture', {
    x,
    y,
    scaleFactor: 2.5,
    relativeSpeed: 400,
    gestureSourceType: 'touch',
  });
}

async function dragWithOneFinger(page: Page, from: { x: number; y: number }, dx: number) {
  const cdp = await page.context().newCDPSession(page);

  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: from.x, y: from.y }],
  });

  for (let step = 1; step <= 10; step += 1) {
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: from.x + (dx * step) / 10, y: from.y }],
    });
  }

  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

// 라이브러리는 두 탭 사이가 200ms 안이어야 두 번 탭으로 본다(react-zoom-pan-pinch 4.4.0 onTouchPanningStart) - touchscreen.tap을
// 두 번 부르면 그 사이가 늘어질 수 있어 CDP로 바로 이어 보낸다
async function doubleTap(page: Page, x: number, y: number) {
  const cdp = await page.context().newCDPSession(page);

  for (let tap = 0; tap < 2; tap += 1) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
}

function readPageZoom(page: Page) {
  return page.evaluate(() => window.visualViewport?.scale ?? 1);
}

test.describe('이미지 확대 창 — 모바일', () => {
  test.beforeEach(async ({ page }) => {
    await mockDetailWithImageComment(page);
  });

  test('두 손가락으로 벌리면 화면 전체가 아니라 이미지만 커진다', async ({ page }) => {
    await openViewer(page);
    const center = await imageCenter(page);

    await pinchOut(page, center.x, center.y);

    await expect.poll(async () => (await readTransform(page)).scale).toBeGreaterThan(1);
    expect(await readPageZoom(page)).toBe(1);
  });

  test('두 번 탭해 키운 뒤 한 손가락으로 끌면 옮겨지고 창은 닫히지 않는다', async ({ page }) => {
    const viewer = await openViewer(page);
    const center = await imageCenter(page);

    await doubleTap(page, center.x, center.y);
    await expect.poll(async () => (await readTransform(page)).scale).toBe(2);

    const before = await readTransform(page);

    await dragWithOneFinger(page, center, 80);

    await expect.poll(async () => (await readTransform(page)).x).not.toBe(before.x);
    await expect(viewer).toBeVisible();
    expect(await readPageZoom(page)).toBe(1);
  });

  test('이미지를 탭해도 닫히지 않고, 이미지 밖 바탕을 탭하면 닫힌다', async ({ page }) => {
    const viewer = await openViewer(page);
    const center = await imageCenter(page);

    // 열린 직후의 클릭은 무시된다(dialog.tsx) - 그 시간을 넘긴 뒤 누른다. 두 번 탭으로 읽히지 않게 사이를 둔다
    await page.waitForTimeout(500);
    await page.touchscreen.tap(center.x, center.y);
    await page.waitForTimeout(400);
    await expect(viewer).toBeVisible();

    await page.touchscreen.tap(center.x, 40);
    await expect(viewer).toBeHidden();
  });
});
