import { expect, type Locator, type Page } from '@playwright/test';

/**
 * ESC로 창을 닫는다. 창이 보여도 아직 ESC를 받지 못할 수 있다 - Radix는 창을 그린 뒤의 useEffect에서야 ESC 리스너를 붙인다.
 * 그래서 누른 ESC를 창이 받았는지(Radix는 받으면 preventDefault를 부른다) 보고, 아무도 받지 않았을 때만 다시 누른다. 닫힐
 * 때까지 무조건 되풀이하면 첫 ESC 뒤에 뜬 다른 창까지 닫는다(docs/E2E-FLAKY.md §9.5).
 */
export async function closeWithEscape(page: Page, dialog: Locator) {
  await expect(dialog).toBeVisible();

  await expect(async () => {
    const pressed = await page.evaluateHandle(() => {
      const result = { handled: false };

      window.addEventListener(
        'keydown',
        (event) => {
          result.handled = event.defaultPrevented;
        },
        { once: true }
      );

      return result;
    });

    await page.keyboard.press('Escape');
    expect(await pressed.evaluate((result) => result.handled)).toBe(true);
  }).toPass({ timeout: 5000 });

  await expect(dialog).toBeHidden();
}
