import type { Locator, Page } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { ENDPOINTS } from './mocks/endpoints';
import { isApiPath } from './mocks/route-match';
import { wrapResponse } from './mocks/wrap-response';
import { mockAccountQuery } from './mocks/account.mock';
import { mockAppeals, mockHiddenPost } from './mocks/appeal.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockComments } from './mocks/comment.mock';
import { mockRecordPostView } from './mocks/post.mock';
import { mockPostMemo } from './mocks/post-memo.mock';
import { mockOthersPostPages, mockReports } from './mocks/report.mock';
import { mockLoginResponse } from '@/mocks/fixtures/auth.fixtures';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { SERVER_ERROR_CODE } from '@/shared/config/error-code';
import { STORAGE_KEYS } from '@/shared/config/storage-keys';
import { TEXTS } from '@/shared/config/texts';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';

// 쓴 글이 있는 창(메모, 신고, "다시 봐 달라고 하기")은 닫을 때도 묻는다(docs/DECISIONS.md 2026-12-31). 닫는 길 셋([취소],
// Esc, 뒤로가기)은 모두 같은 히스토리 칸을 빼므로, 막혔다 되돌아오는 것까지 실제 브라우저로 본다.

const TEXT = '쓰던 글이에요';
const { closeOverlay } = TEXTS.unsavedChanges;

interface WritableOverlay {
  name: string;
  /** 창이 열리는 화면 */
  path: string;
  mock: (page: Page) => Promise<unknown>;
  open: (page: Page) => Promise<void>;
  dialog: (page: Page) => Locator;
  /** 글 칸이 바로 보이지 않는 창은 보이게 한다 */
  revealInput?: (dialog: Locator) => Promise<void>;
  submit: string;
  /** 보내기가 부르는 API */
  submitPath: string;
}

async function chooseFromPostMenu(page: Page, item: string) {
  await page.getByRole('button', { name: TEXTS.ariaLabels.postMenu }).first().click();
  await page.getByRole('menuitem', { name: item }).click();
}

const OVERLAYS: WritableOverlay[] = [
  {
    name: '메모 창',
    path: '/post',
    mock: mockPostMemo,
    open: (page) => chooseFromPostMenu(page, TEXTS.post.memo.add),
    dialog: (page) => page.getByRole('dialog', { name: TEXTS.post.memo.title }),
    submit: TEXTS.post.memo.save,
    submitPath: `/post/${mockPost.id}/memo`,
  },
  {
    name: '신고 창',
    path: '/post',
    mock: async (page) => {
      await mockOthersPostPages(page);
      await mockReports(page);
    },
    open: (page) => chooseFromPostMenu(page, TEXTS.report.open),
    dialog: (page) => page.getByRole('dialog', { name: TEXTS.report.title('POST') }),
    revealInput: (dialog) =>
      dialog.getByRole('radio', { name: TEXTS.report.reasons.OTHER.label }).click(),
    submit: TEXTS.report.submit,
    submitPath: ENDPOINTS.report.base,
  },
  {
    name: '"다시 봐 달라고 하기" 창',
    path: `/post/${mockPost.id}`,
    mock: async (page) => {
      await mockHiddenPost(page);
      await mockAppeals(page);
      await mockComments(page, []);
      await mockRecordPostView(page);
    },
    open: (page) => page.getByRole('button', { name: TEXTS.appeal.open }).click(),
    dialog: (page) => page.getByRole('dialog', { name: TEXTS.appeal.title }),
    submit: TEXTS.appeal.submit,
    submitPath: ENDPOINTS.appeal,
  },
];

const CLOSE_WAYS = [
  {
    way: '[취소]',
    close: (_page: Page, dialog: Locator) =>
      dialog.getByRole('button', { name: TEXTS.buttons.cancel }).click(),
  },
  { way: 'Esc', close: (page: Page) => page.keyboard.press('Escape') },
  { way: '뒤로가기', close: (page: Page) => page.goBack() },
];

const closeConfirm = (page: Page) =>
  page.getByRole('alertdialog').filter({ hasText: closeOverlay.message });

/** 창을 열고 글 칸까지 연다 */
async function openOverlay(page: Page, overlay: WritableOverlay) {
  await overlay.mock(page);
  await page.goto(overlay.path);
  await overlay.open(page);

  const dialog = overlay.dialog(page);

  await expect(dialog).toBeVisible();
  // 열린 직후의 클릭을 삼키는 가드(dialog.tsx)가 끝나기를 기다린다
  await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
  await overlay.revealInput?.(dialog);
  await expect(dialog.getByRole('textbox')).toBeVisible();

  return dialog;
}

async function answer(page: Page, name: string) {
  // 확인창도 열린 직후의 클릭을 삼킨다(alert-dialog.tsx)
  await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
  // [계속 쓰기]는 오른쪽 위 X와 읽는 이름이 같다(GlobalAlertDialogs.tsx의 closeLabel) - 앞의 것이 글자가 보이는 버튼이다
  await closeConfirm(page).getByRole('button', { name }).first().click();
  await expect(closeConfirm(page)).toBeHidden();
}

test.describe('쓴 글이 있는 창을 닫을 때', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
  });

  for (const overlay of OVERLAYS) {
    for (const { way, close } of CLOSE_WAYS) {
      test(`${overlay.name}: ${way}로 닫으려 하면 묻고, [계속 쓰기]면 글이 남고 [닫기]면 닫힌다`, async ({
        page,
      }) => {
        const dialog = await openOverlay(page, overlay);
        const input = dialog.getByRole('textbox');

        await input.fill(TEXT);
        await close(page, dialog);
        await expect(closeConfirm(page)).toBeVisible();
        await expect(
          closeConfirm(page).getByRole('button', { name: closeOverlay.cancel }).first()
        ).toBeFocused();
        await answer(page, closeOverlay.cancel);
        await expect(input).toHaveValue(TEXT);

        await close(page, dialog);
        await expect(closeConfirm(page)).toBeVisible();
        await answer(page, closeOverlay.confirm);
        await expect(dialog).toBeHidden();
        await expect(page).toHaveURL(new RegExp(`${overlay.path}$`));
      });
    }

    test(`${overlay.name}: 쓴 글이 없으면 묻지 않고 닫힌다`, async ({ page }) => {
      const dialog = await openOverlay(page, overlay);

      await page.goBack();
      await expect(dialog).toBeHidden();
      await expect(page.getByRole('alertdialog')).toHaveCount(0);
    });

    test(`${overlay.name}: 보내면 묻지 않고 닫힌다`, async ({ page }) => {
      const dialog = await openOverlay(page, overlay);

      await dialog.getByRole('textbox').fill(TEXT);
      await dialog.getByRole('button', { name: overlay.submit, exact: true }).click();
      await expect(dialog).toBeHidden();
      await page.waitForTimeout(300);
      await expect(page.getByRole('alertdialog')).toHaveCount(0);
      await expect(page).toHaveURL(new RegExp(`${overlay.path}$`));
    });
  }

  // 막힌 뒤로가기는 브라우저가 먼저 움직이고 라우터가 되돌린다. 되돌리기 전에 한 번 더 눌러도 글을 잃지 않아야 한다.
  // 0ms(코드로 동시에 두 번)는 보지 않는다 - 글은 남지만 라우터가 두 번째 뒤로를 제 되돌리기로 알아 주소가 어긋난다
  // (docs/UNSAVED-CHANGES-GUARD.md §11). 사람이 낼 수 없는 간격이다
  for (const { label, cpuRate } of [
    { label: '', cpuRate: 1 },
    { label: ' (느린 기기)', cpuRate: 6 },
  ]) {
    for (const intervalMs of [5, 30, 120, 400]) {
      test(`뒤로가기를 ${intervalMs}ms 간격으로 두 번 눌러도 메모 창과 글이 남는다${label}`, async ({
        page,
      }) => {
        await mockPostMemo(page);
        // 앱 안에서 한 번 옮겨 온다 - 첫 화면에서 뒤로 가면 앱을 떠나 라우터가 막을 수 없다
        await page.goto('/whats-new');
        await page.getByRole('link', { name: TEXTS.nav.feed, exact: true }).first().click();
        await expect(page).toHaveURL(/\/post$/);
        await chooseFromPostMenu(page, TEXTS.post.memo.add);

        const input = page
          .getByRole('dialog', { name: TEXTS.post.memo.title })
          .getByRole('textbox');

        await input.fill(TEXT);

        const cdp = await page.context().newCDPSession(page);

        await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpuRate });
        await page.evaluate((ms) => {
          window.history.back();
          setTimeout(() => window.history.back(), ms);
        }, intervalMs);
        await page.waitForTimeout(1500);
        await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });

        await expect(page).toHaveURL(/\/post$/);
        await expect(page.locator('textarea')).toHaveValue(TEXT);

        // 확인창의 [닫기]는 창만 닫는다 - 막힌 이동이 두 번째 뒤로(앞 페이지)로 바뀌어 있으면 페이지까지 떠난다
        await expect(closeConfirm(page)).toBeVisible();
        await answer(page, closeOverlay.confirm);
        await expect(page.locator('textarea')).toBeHidden();
        await expect(page).toHaveURL(/\/post$/);
      });
    }
  }
});

// 로그인이 풀리면 앱이 로그인 창을 연다. 쓰던 창을 바꿔 여는 이동이라 "닫을 때 묻기"에 걸리는데, 막으면 로그인이 풀린 것을 알릴 수
// 없다(useUnsavedChangesGuard의 findUnsavedOverlayToLeave). 쓰던 글을 되살리는 것은 아직이다(docs/UNSAVED-CHANGES-GUARD.md §11)
test.describe('창에 글을 쓰는 중에 로그인이 풀릴 때', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
  });

  /** 다른 탭이 로그인·로그아웃한 것처럼 인증 세대를 바꾼다. storage 이벤트는 바꾼 탭이 아닌 탭에만 온다 */
  async function changeAuthFromOtherTab(page: Page, epoch: string) {
    const otherTab = await page.context().newPage();

    await installCatchAll(otherTab);
    await otherTab.goto('/other-tab.html');
    await otherTab.evaluate(
      ([key, value]) => window.localStorage.setItem(key, JSON.stringify(value)),
      [STORAGE_KEYS.AUTH.EPOCH, epoch] as const
    );
  }

  for (const overlay of OVERLAYS) {
    test(`${overlay.name}: 다른 탭에서 로그아웃하면 묻지 않고 그 자리에 로그인 창을 띄운다`, async ({
      page,
    }) => {
      const dialog = await openOverlay(page, overlay);

      await dialog.getByRole('textbox').fill(TEXT);
      await changeAuthFromOtherTab(page, 'out:other-tab');

      await expect(
        page.getByRole('dialog', { name: TEXTS.auth.guard.signedOutElsewhere.title })
      ).toBeVisible();
      await expect(dialog).toBeHidden();
      await expect(page.getByRole('alertdialog')).toHaveCount(0);
      await expect(page).toHaveURL(new RegExp(`${overlay.path}$`));
    });

    test(`${overlay.name}: 보내다 로그인이 만료되면 묻지 않고 그 자리에 로그인 창을 띄운다`, async ({
      page,
    }) => {
      const dialog = await openOverlay(page, overlay);
      const unauthorized = (code: string) => ({
        status: 401,
        json: { status: 401, code, message: 'unauthorized', timestamp: new Date().toISOString() },
      });

      await page.route(
        (url) => isApiPath(url, overlay.submitPath),
        (route) =>
          route.request().method() === 'GET'
            ? route.fallback()
            : route.fulfill(unauthorized(SERVER_ERROR_CODE.TOKEN_EXPIRED))
      );
      await page.route(
        (url) => isApiPath(url, ENDPOINTS.auth.refresh),
        (route) => route.fulfill(unauthorized('INVALID_REFRESH_TOKEN'))
      );
      await dialog.getByRole('textbox').fill(TEXT);
      await dialog.getByRole('button', { name: overlay.submit, exact: true }).click();

      await expect(
        page.getByRole('dialog', { name: TEXTS.auth.guard.expired.title })
      ).toBeVisible();
      await expect(dialog).toBeHidden();
      await expect(page.getByRole('alertdialog')).toHaveCount(0);
      await expect(page).toHaveURL(new RegExp(`${overlay.path}$`));
    });

    test(`${overlay.name}: 다른 탭에서 다른 계정으로 로그인하면 묻지 않고 글을 버린 채 /post로 간다`, async ({
      page,
    }) => {
      const dialog = await openOverlay(page, overlay);

      // BE처럼: 이 탭의 옛 토큰을 실어 보내면 쿠키 주인과 달라 거절하고, 없이 보내면 쿠키 주인의 토큰을 준다
      await page.route(
        (url) => isApiPath(url, ENDPOINTS.auth.refresh),
        (route) =>
          route.request().headers()['x-access-token']
            ? route.fulfill({
                status: 409,
                json: {
                  status: 409,
                  code: SERVER_ERROR_CODE.SESSION_MISMATCH,
                  message: 'session mismatch',
                  timestamp: new Date().toISOString(),
                },
              })
            : route.fulfill({ json: wrapResponse(mockLoginResponse) })
      );
      await dialog.getByRole('textbox').fill(TEXT);
      await changeAuthFromOtherTab(page, 'in:other-tab');

      await expect(page).toHaveURL(/\/post$/);
      await expect(page.getByText(TEXTS.messages.info.switchedToOtherAccount)).toBeVisible();
      await expect(dialog).toBeHidden();
      await expect(page.getByRole('alertdialog')).toHaveCount(0);
      await expect(page.getByText(TEXT)).toHaveCount(0);
    });
  }
});
