import type { Locator, Page } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockOthersPostPages, mockReports } from './mocks/report.mock';
import { TEXTS } from '@/shared/config/texts';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';

const { reasons } = TEXTS.report;
const PHONE = { width: 360, height: 640 };
const KEYBOARD_HEIGHT = 260;

async function openReportDialog(page: Page) {
  await page.goto('/post');
  await page.getByRole('button', { name: TEXTS.ariaLabels.postMenu }).click();
  await page.getByRole('menuitem', { name: TEXTS.report.open }).click();

  const dialog = page.getByRole('dialog', { name: TEXTS.report.title('POST') });

  await expect(dialog).toBeVisible();
  // 열린 직후의 클릭을 삼키는 가드(dialog.tsx)가 끝나기를 기다린다
  await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);

  return dialog;
}

const submitButton = (dialog: Locator) => dialog.getByRole('button', { name: TEXTS.report.submit });

/** 요소의 아래 끝과 버튼 줄의 위 끝 사이. 0보다 작으면 버튼 줄에 가려졌다 */
async function gapAboveButtons(dialog: Locator, element: Locator) {
  const box = await element.boundingBox();
  const button = await submitButton(dialog).boundingBox();

  return button!.y - (box!.y + box!.height);
}

/** 화면을 덮는 키보드(iOS·Android Chrome)는 화면 높이를 그대로 두고 visualViewport만 줄인다 */
async function openScreenKeyboard(page: Page, visibleHeight: number) {
  await page.evaluate((next) => {
    Object.defineProperty(window.visualViewport, 'height', { value: next, configurable: true });
    window.visualViewport?.dispatchEvent(new Event('resize'));
  }, visibleHeight);
}

test.describe('모바일 — 신고 창', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(PHONE);
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await mockOthersPostPages(page);
  });

  test('화면 아래에 붙고, 이유 목록만 밀려 제목과 버튼은 늘 보인다', async ({ page }) => {
    const dialog = await openReportDialog(page);
    const bottom = async () => {
      const box = await dialog.boundingBox();

      return Math.round(box!.y + box!.height);
    };

    await expect.poll(bottom).toBe(PHONE.height);
    expect((await dialog.boundingBox())!.height).toBeLessThanOrEqual(PHONE.height * 0.92);

    const lastReason = dialog.getByText(reasons.OTHER.label, { exact: true });

    // 버튼 줄에 걸쳐 일부만 보인다 - 더 있다는 것이 보이는 자리다
    await expect(lastReason).not.toBeInViewport({ ratio: 1 });
    // 클릭은 가려진 자리도 스스로 밀어 보이게 하므로, 손으로 밀었을 때처럼 휠로 민다
    await dialog.getByRole('radio').first().hover();
    await page.mouse.wheel(0, 1000);
    await expect(lastReason).toBeInViewport({ ratio: 1 });
    await expect(dialog.getByRole('heading')).toBeInViewport({ ratio: 1 });
    await expect(submitButton(dialog)).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(PHONE.width);
  });

  test('맨 아래 이유를 고르면 그 아래에 열린 설명 칸이 버튼에 가리지 않는다', async ({ page }) => {
    const dialog = await openReportDialog(page);

    await dialog.getByRole('radio', { name: reasons.OTHER.label }).click();

    const detail = dialog.getByRole('textbox', { name: TEXTS.report.detail });

    await expect(detail).toBeInViewport({ ratio: 1 });
    await expect.poll(() => gapAboveButtons(dialog, detail)).toBeGreaterThanOrEqual(0);
  });

  test('설명 칸이 올라오는 도중에 바로 눌러도 무엇을 적어야 하는지 보인다', async ({ page }) => {
    // 고르기 전부터 설명 칸 자리가 조금 보이는 높이 - 초점이 옮겨 가도 브라우저가 더 밀지 않는다
    await page.setViewportSize({ width: 393, height: 727 });

    const dialog = await openReportDialog(page);

    await dialog.getByRole('radio', { name: reasons.OTHER.label }).click();
    await submitButton(dialog).click();

    const error = dialog.getByText(TEXTS.validation.reportDetailRequired);

    await expect(error).toBeVisible();
    await expect.poll(() => gapAboveButtons(dialog, error)).toBeGreaterThanOrEqual(0);
  });

  test('화면 키보드가 올라오면 창이 그 위로 올라가고, 설명 칸과 버튼이 함께 보인다', async ({
    page,
  }) => {
    const sent = await mockReports(page);
    const dialog = await openReportDialog(page);

    await dialog.getByRole('radio', { name: reasons.OTHER.label }).click();

    const detail = dialog.getByRole('textbox', { name: TEXTS.report.detail });
    const visibleHeight = PHONE.height - KEYBOARD_HEIGHT;

    await detail.click();
    await openScreenKeyboard(page, visibleHeight);

    await expect
      .poll(async () => {
        const box = await dialog.boundingBox();

        return Math.round(box!.y + box!.height);
      })
      .toBe(visibleHeight);
    expect((await dialog.boundingBox())!.y).toBeGreaterThanOrEqual(0);
    await expect.poll(() => gapAboveButtons(dialog, detail)).toBeGreaterThanOrEqual(0);

    // 설명을 적지 않고 누르면 이유가 보인다
    await submitButton(dialog).click();

    const error = dialog.getByText(TEXTS.validation.reportDetailRequired);

    await expect(error).toBeVisible();
    await expect.poll(() => gapAboveButtons(dialog, error)).toBeGreaterThanOrEqual(0);

    await detail.fill('다른 사람의 글을 옮겨 왔어요.');
    await submitButton(dialog).click();
    await expect(dialog).toBeHidden();
    expect(sent).toHaveLength(1);
  });

  for (const viewport of [
    { width: 667, height: 375 }, // 아래에서 올라오는 창
    { width: 844, height: 340 }, // 가운데 창
  ]) {
    test(`휴대폰을 눕혀도 마지막 이유와 버튼에 닿는다 - ${viewport.width}×${viewport.height}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);

      const dialog = await openReportDialog(page);

      await dialog.getByRole('radio').first().hover();
      await page.mouse.wheel(0, 1000);

      const lastReason = dialog.getByText(reasons.OTHER.label, { exact: true });

      await expect(lastReason).toBeInViewport({ ratio: 1 });
      await expect(submitButton(dialog)).toBeInViewport({ ratio: 1 });
      await lastReason.click();
      await expect(dialog.getByRole('textbox', { name: TEXTS.report.detail })).toBeVisible();
    });
  }
});
