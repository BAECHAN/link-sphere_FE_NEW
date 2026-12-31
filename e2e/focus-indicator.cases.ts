import type { Locator, Page } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockAddBookmarkFolder, mockBookmarkFolders } from './mocks/bookmark-folder.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { ENDPOINTS } from './mocks/endpoints';
import { mockPosts } from './mocks/post.mock';
import { isApiPath } from './mocks/route-match';
import { mockBookmarkFolder } from '@/mocks/fixtures/bookmark-folder.fixtures';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';
import { STORAGE_KEYS } from '@/shared/config/storage-keys';
import { TEXTS } from '@/shared/config/texts';

type Screen = 'desktop' | 'mobile';

const LINE_WIDTH = 2;
const MIN_CONTRAST = 3;
const FOCUS_COLOR = '--bui-color-stroke-focus-ring';
const ERROR_COLOR = '--bui-color-stroke-critical-solid';

/**
 * 키보드로 갈 수 있는 요소에 하나씩 초점을 주고, 초점 선이 규칙에 어긋난 것을 "요소: 이유" 한 줄씩으로 돌려준다. 보는 것은 2px 실선인가,
 * 바로 옆 색과의 대비가 3:1 이상인가(WCAG 2.2 1.4.11), 넘친 부분을 자르는 상자에 잘리지 않는가 셋이다(docs/DESIGN-SYSTEM.md §5
 * "키보드 초점 표시"). 창이 열려 있으면 맨 위의 창 안만 본다 - 창 밖에는 초점을 줄 수 없다.
 */
export async function findFocusIndicatorProblems(page: Page, scope?: string) {
  // 마지막 입력이 키보드여야 스크립트로 준 초점도 :focus-visible이 된다
  await page.keyboard.press('Shift');

  return page.evaluate(
    ({ scope, LINE_WIDTH, MIN_CONTRAST }) => {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d', { willReadFrequently: true })!;

      canvas.width = 1;
      canvas.height = 1;

      // 색 표기(oklch, 투명도)를 브라우저가 실제로 칠하는 값으로 바꾼다. 아래 색부터 차례로 겹친다
      function luminance(layers: { color: string; alpha?: number }[]) {
        context.clearRect(0, 0, 1, 1);

        for (const { color, alpha = 1 } of layers) {
          context.globalAlpha = alpha;
          context.fillStyle = color;
          context.fillRect(0, 0, 1, 1);
        }

        const [r, g, b] = Array.from(context.getImageData(0, 0, 1, 1).data)
          .slice(0, 3)
          .map((value) => value / 255)
          .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));

        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
      }

      function backgroundsUnder(element: Element | null) {
        const layers: { color: string }[] = [];

        for (let node = element; node; node = node.parentElement) {
          layers.unshift({ color: getComputedStyle(node).backgroundColor });
        }

        return layers;
      }

      function contrast(a: number, b: number) {
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      }

      function opacityOf(element: Element) {
        let opacity = 1;

        for (let node: Element | null = element; node; node = node.parentElement) {
          opacity *= Number(getComputedStyle(node).opacity);
        }

        return opacity;
      }

      /** 요소는 다 보이는데 바깥으로 나온 선만 잘리는 방향 */
      function clippedSides(element: Element, reach: number) {
        const rect = element.getBoundingClientRect();
        const isCut = (overflow: number) => overflow > 0.5 && overflow <= reach + 0.5;
        const sides = new Set<string>();

        if (isCut(reach - rect.left) || isCut(rect.right + reach - window.innerWidth)) {
          sides.add('화면 옆');
        }

        for (let box = element.parentElement; box; box = box.parentElement) {
          const style = getComputedStyle(box);
          const { left, top } = box.getBoundingClientRect();
          const innerLeft = left + box.clientLeft;
          const innerTop = top + box.clientTop;

          if (box === document.body) {
            break;
          }

          if (
            style.overflowX !== 'visible' &&
            (isCut(innerLeft - rect.left + reach) ||
              isCut(rect.right + reach - innerLeft - box.clientWidth))
          ) {
            sides.add('옆');
          }

          if (
            style.overflowY !== 'visible' &&
            (isCut(innerTop - rect.top + reach) ||
              isCut(rect.bottom + reach - innerTop - box.clientHeight))
          ) {
            sides.add('위아래');
          }

          if (style.position === 'fixed') {
            break;
          }
        }

        return Array.from(sides);
      }

      const root =
        (scope ? document.querySelector(scope) : null) ??
        Array.from(document.querySelectorAll('[role="dialog"], [role="alertdialog"]')).at(-1) ??
        document.body;
      const targets = Array.from(
        root.querySelectorAll<HTMLElement>(
          'a[href], button, input, textarea, select, [tabindex="0"], [role="menuitem"]'
        )
      ).filter(
        (element) =>
          !element.matches(':disabled, [aria-disabled="true"], [aria-hidden="true"]') &&
          (element.tabIndex >= 0 || element.role === 'menuitem') &&
          element.checkVisibility({ visibilityProperty: true }) &&
          // 개발 서버에만 있는 조회 도구
          !element.closest('.tsqd-parent-container')
      );
      const problems: string[] = [];
      const noTransition = document.createElement('style');
      let checked = 0;

      // 초점을 받으면 흐림이 풀리는 버튼은 전환이 끝난 모습으로 잰다
      noTransition.textContent = '*, ::before, ::after { transition: none !important; }';
      document.head.append(noTransition);

      for (const element of targets) {
        element.focus({ preventScroll: true });

        // 뒤에 가려져 초점을 받지 못하는 것(inert)
        if (document.activeElement !== element) {
          continue;
        }

        checked += 1;

        const style = getComputedStyle(element);
        const name = `${element.tagName.toLowerCase()} "${(
          element.getAttribute('aria-label') ??
          (element.innerText || element.getAttribute('placeholder') || element.id)
        )
          .trim()
          .replace(/\s+/g, ' ')
          .slice(0, 40)}"`;

        if (style.outlineStyle !== 'solid' || parseFloat(style.outlineWidth) !== LINE_WIDTH) {
          problems.push(`${name}: 선이 ${style.outlineStyle} ${style.outlineWidth}`);
          continue;
        }

        const offset = parseFloat(style.outlineOffset);
        // 틈을 두면 선은 바깥 바탕 위에, 안쪽에 그리면 자기 바탕 위에 놓인다. 테두리에 걸치면 둘 다 닿는다
        const neighbors = [
          ...(offset > -LINE_WIDTH ? [element.parentElement] : []),
          ...(offset < 0 ? [element] : []),
        ];

        for (const neighbor of neighbors) {
          const under = backgroundsUnder(neighbor);
          const ratio = contrast(
            luminance([...under, { color: style.outlineColor, alpha: opacityOf(element) }]),
            luminance(under)
          );

          if (ratio < MIN_CONTRAST) {
            problems.push(`${name}: 대비 ${ratio.toFixed(2)}:1`);
          }
        }

        const clipped = clippedSides(element, offset + LINE_WIDTH);

        if (clipped.length > 0) {
          problems.push(`${name}: 잘림(${clipped.join(', ')})`);
        }
      }

      (document.activeElement as HTMLElement | null)?.blur();
      noTransition.remove();

      return { checked, problems };
    },
    { scope, LINE_WIDTH, MIN_CONTRAST }
  );
}

/** 요소에 보이는 초점 선. 선이 없으면 null, 있으면 어느 토큰 색인지로 돌려준다 */
function focusLine(target: Locator) {
  return target.evaluate(
    (element, colors) => {
      const { outlineStyle, outlineWidth, outlineColor } = getComputedStyle(element);

      if (outlineStyle === 'none') {
        return null;
      }

      const probe = document.createElement('i');

      document.body.append(probe);

      const token = colors.find((color) => {
        probe.style.color = `var(${color})`;

        return getComputedStyle(probe).color === outlineColor;
      });

      probe.remove();

      return `${outlineStyle} ${outlineWidth} ${token ?? outlineColor}`;
    },
    [FOCUS_COLOR, ERROR_COLOR]
  );
}

const BLUE_LINE = `solid ${LINE_WIDTH}px ${FOCUS_COLOR}`;
const TOASTER_WITH_TOAST = '[data-sonner-toaster]:has([data-sonner-toast])';
const RED_LINE = `solid ${LINE_WIDTH}px ${ERROR_COLOR}`;

async function openFeed(page: Page) {
  await page.goto('/post');
  await expect(page.getByRole('link', { name: mockPost.title })).toBeVisible();
}

function postMenuButton(page: Page) {
  return page.getByRole('button', { name: TEXTS.ariaLabels.postMenu }).first();
}

/** 글을 폴더에 담아 토스트를 띄운다. 담지 못하면 창이 남으므로 닫아서 토스트로 갈 수 있게 한다 */
async function saveToFolder(page: Page) {
  const dialog = page.getByRole('dialog');
  const folder = dialog.getByRole('button', { name: mockBookmarkFolder.name }).first();

  await openFeed(page);
  await page.getByRole('button', { name: TEXTS.ariaLabels.bookmarkSave }).first().click();
  await expect(folder).toBeVisible();
  await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
  await folder.click();
  await expect(page.locator('[data-sonner-toast]')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
}

/** 두 테마에서 토스트와 그 안의 버튼(모두 count개)의 선을 본다 */
async function expectToastLines(page: Page, count: number) {
  for (const theme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
    await expect(page.locator('html')).toHaveClass(new RegExp(`(^| )${theme}( |$)`));
    expect(await findFocusIndicatorProblems(page, TOASTER_WITH_TOAST), `${theme} 테마`).toEqual({
      checked: count,
      problems: [],
    });
  }
}

/**
 * 초점 선이 언제 나오고 언제 나오지 않는지를 본다. 모든 화면에서 선이 잘 보이고 잘리지 않는지는 화면마다 도는 page-a11y.cases.ts가
 * findFocusIndicatorProblems로 본다.
 */
export function describeFocusIndicator(screen: Screen) {
  test.describe('키보드 초점 표시', () => {
    test.beforeEach(async ({ page }) => {
      await installCatchAll(page);
      await mockAuthRefresh(page);
      await mockAccountQuery(page);
      await mockCategoryOptions(page);
      await mockBookmarkFolders(page);
      await mockPosts(page);
      await page.emulateMedia({ reducedMotion: 'reduce' });
    });

    test('버튼은 누를 때 선이 없고, 입력칸은 누를 때도 선이 있다', async ({ page }) => {
      await page.goto('/post/submit');

      const title = page.getByLabel(TEXTS.post.form.create.titleLabel);
      const category = page.getByRole('checkbox', { name: mockPost.categories[0]!.name });

      await category.click();
      await expect(category).toBeFocused();
      expect(await focusLine(category)).toBeNull();

      await title.click();
      await expect(title).toBeFocused();
      await expect.poll(() => focusLine(title)).toBe(BLUE_LINE);
    });

    test('오류가 난 입력칸의 선은 빨갛다', async ({ page }) => {
      await page.goto('/post/submit');

      const url = page.getByLabel(TEXTS.post.form.create.urlLabel);

      await url.fill('not a url');
      await expect(url).toHaveAttribute('aria-invalid', 'true');
      await expect.poll(() => focusLine(url)).toBe(RED_LINE);
    });

    test('메뉴를 키보드로 열면 고른 항목에 선이 있다', async ({ page }) => {
      await openFeed(page);

      const item = page.getByRole('menuitem').nth(1);

      await postMenuButton(page).focus();
      await page.keyboard.press('Enter');
      await page.keyboard.press('ArrowDown');
      await expect(item).toBeFocused();
      await expect.poll(() => focusLine(item)).toBe(BLUE_LINE);
    });

    test('메뉴를 눌러서 열고 닫으면 어디에도 선이 없다', async ({ page }) => {
      await openFeed(page);

      const trigger = postMenuButton(page);
      const menu = page.getByRole('menu');
      const item = page.getByRole('menuitem').nth(1);

      await trigger.click();
      await expect(menu).toBeFocused();
      expect(await focusLine(menu)).toBeNull();

      await item.hover();
      await expect(item).toBeFocused();
      expect(await focusLine(item)).toBeNull();

      // 메뉴 바깥(화면 왼쪽 위)을 눌러 닫으면 초점이 버튼으로 돌아온다
      await page.mouse.click(1, 1);
      await expect(trigger).toBeFocused();
      expect(await focusLine(trigger)).toBeNull();
    });

    test('창의 닫기 버튼은 키보드로 갔을 때만 선이 있고, 그때는 흐리지 않다', async ({ page }) => {
      await openFeed(page);
      await postMenuButton(page).click();
      await page.getByRole('menuitem', { name: TEXTS.buttons.delete }).click();

      const dialog = page.getByRole('alertdialog');
      const close = dialog.getByRole('button', { name: TEXTS.ariaLabels.close });

      await expect(dialog).toBeVisible();
      expect(await focusLine(close)).toBeNull();

      await page.keyboard.press('Tab');
      await close.focus();
      await expect.poll(() => focusLine(close)).toBe(BLUE_LINE);
      await expect(close).toHaveCSS('opacity', '1');
    });

    // 토스트는 sonner가 층(@layer) 밖 CSS로 선을 끄고 자기 회색 그림자를 그려서 따로 본다
    test('토스트와 그 안의 버튼에도 선이 보인다', async ({ page }) => {
      await mockAddBookmarkFolder(page);
      await saveToFolder(page);

      // 토스트 상자, [보기], [메모 쓰기]
      await expectToastLines(page, 3);
    });

    test('오류 토스트와 닫기 버튼에도 선이 보인다', async ({ page }) => {
      await page.route(
        (url) => isApiPath(url, ENDPOINTS.bookmark.postFolder(mockPost.id, mockBookmarkFolder.id)),
        (route) => route.fulfill({ status: 400, json: {} })
      );
      await saveToFolder(page);

      // 토스트 상자, 닫기 버튼
      await expectToastLines(page, 2);
    });

    if (screen === 'desktop') {
      test('선택 상자를 눌러서 열고 고르면 어디에도 선이 없다', async ({ page }) => {
        await page.goto('/bookmark');

        const trigger = page.getByRole('combobox', {
          name: new RegExp(TEXTS.ariaLabels.bookmarkSortSelect),
        });
        const options = page.getByRole('option');

        await trigger.click();
        await options.last().hover();
        await expect(options.first()).toBeVisible();
        expect(await focusLine(options.first())).toBeNull();
        expect(await focusLine(options.last())).toBeNull();

        await options.last().click();
        await expect(trigger).toBeFocused();
        expect(await focusLine(trigger)).toBeNull();
      });

      test('선택 상자를 키보드로 열면 고른 항목에 선이 있다', async ({ page }) => {
        await page.goto('/bookmark');

        const option = page.getByRole('option').first();

        await page
          .getByRole('combobox', { name: new RegExp(TEXTS.ariaLabels.bookmarkSortSelect) })
          .focus();
        await page.keyboard.press('Enter');
        await expect(option).toBeFocused();
        await expect.poll(() => focusLine(option)).toBe(BLUE_LINE);
      });

      test('검색창에서 최근 검색어로 내려가면 선이 고른 칸으로 옮겨 간다', async ({ page }) => {
        await page.addInitScript(
          (key) => window.localStorage.setItem(key, JSON.stringify(['recent query'])),
          STORAGE_KEYS.SEARCH.RECENT
        );
        await openFeed(page);

        const input = page.getByPlaceholder(TEXTS.placeholders.postSearch);
        const recent = page.getByRole('gridcell').getByRole('button', { name: 'recent query' });

        await input.click();
        await expect.poll(() => focusLine(input)).toBe(BLUE_LINE);
        expect(await focusLine(recent)).toBeNull();

        await page.keyboard.press('ArrowDown');
        await expect.poll(() => focusLine(recent)).toBe(BLUE_LINE);
        expect(await focusLine(input)).toBeNull();

        // 첫 검색어에서 위로 가면 "모두 지우기"를 지나 입력창으로 돌아온다
        await page.keyboard.press('ArrowUp');
        await page.keyboard.press('ArrowUp');
        await expect.poll(() => focusLine(input)).toBe(BLUE_LINE);
        expect(await focusLine(recent)).toBeNull();
      });
    }
  });
}
