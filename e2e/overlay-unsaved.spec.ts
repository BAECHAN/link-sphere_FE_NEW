import type { Locator, Page } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh, mockLoginSuccess } from './mocks/auth.mock';
import { ENDPOINTS } from './mocks/endpoints';
import { isApiPath } from './mocks/route-match';
import { wrapResponse } from './mocks/wrap-response';
import { mockAccountQuery } from './mocks/account.mock';
import { mockAppeals, mockHiddenPost } from './mocks/appeal.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockComments } from './mocks/comment.mock';
import { mockPostDetail, mockPosts, mockRecordPostView } from './mocks/post.mock';
import { mockPostMemo } from './mocks/post-memo.mock';
import { mockOthersPostPages, mockReports } from './mocks/report.mock';
import { mockLoginResponse } from '@/mocks/fixtures/auth.fixtures';
import { mockAccount } from '@/mocks/fixtures/account.fixtures';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { SERVER_ERROR_CODE } from '@/shared/config/error-code';
import { STORAGE_KEYS } from '@/shared/config/storage-keys';
import { TEXTS } from '@/shared/config/texts';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';

// 쓴 글이 있는 창(메모, 신고, "다시 봐 달라고 하기")은 닫을 때도 묻는다(docs/DECISIONS.md 2026-12-31). 닫는 길 셋([취소],
// Esc, 뒤로가기)은 모두 같은 히스토리 칸을 빼므로, 막혔다 되돌아오는 것까지 실제 브라우저로 본다.

const TEXT = '쓰던 글이에요';
const OTHER_TAB_PATH = '/other-tab.html';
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

const unauthorized = (code: string) => ({
  status: 401,
  json: { status: 401, code, message: 'unauthorized', timestamp: new Date().toISOString() },
});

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
  // 확인창도 열린 직후의 클릭을 삼킨다(alert-dialog.tsx). 뜬 것을 본 뒤부터 세야 느린 기기에서도 가드가 끝난다
  await expect(closeConfirm(page)).toBeVisible();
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
// 없다(useUnsavedChangesGuard의 findUnsavedOverlayToLeave). 창과 쓰던 글은 같은 회원으로 다시 로그인하면 돌아온다
// (useRestoreOverlayAfterSignIn)
test.describe('창에 글을 쓰는 중에 로그인이 풀릴 때', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await mockLoginSuccess(page);
  });

  /** 다른 탭이 로그인·로그아웃한 것처럼 인증 세대를 바꾼다. storage 이벤트는 바꾼 탭이 아닌 탭에만 온다 */
  async function changeAuthFromOtherTab(page: Page, epoch: string) {
    const otherTab = await page.context().newPage();

    // 앱을 띄우지 않는 같은 출처의 빈 문서다(auth-tab-sync.spec.ts의 signInFromOtherTab과 같은 방식). 앱이 뜨면 이 탭에는
    // 로그인 복원 모킹이 없어 has-session 표시를 지우고, 그러면 원래 탭이 새 계정을 받지 못한다
    await otherTab.route(OTHER_TAB_PATH, (route) =>
      route.fulfill({ contentType: 'text/html', body: '<!doctype html>' })
    );
    await otherTab.goto(OTHER_TAB_PATH);
    await otherTab.evaluate(
      ([key, value]) => window.localStorage.setItem(key, JSON.stringify(value)),
      [STORAGE_KEYS.AUTH.EPOCH, epoch] as const
    );
  }

  /** 로그인 창에서 다시 로그인한다. 창이 닫힐 때까지 기다린다 */
  async function signIn(page: Page, title: string) {
    const dialog = page.getByRole('dialog', { name: title });

    await dialog.getByLabel(`${TEXTS.labels.email}*`, { exact: true }).fill('test@example.com');
    await dialog.getByLabel(`${TEXTS.labels.password}*`, { exact: true }).fill('TestPass1!');
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
    await dialog.getByRole('button', { name: TEXTS.auth.login.signIn, exact: true }).click();
    await expect(dialog).toBeHidden();
  }

  /** 로그인 창에서 다른 회원으로 들어온다. 로그인하기 전의 계정 조회는 토큰이 없어 BE처럼 거절한다 */
  async function mockSignInAsOtherMember(page: Page, accountArrives = Promise.resolve()) {
    const accessToken = 'other-member-token';

    await page.route(
      (url) => isApiPath(url, ENDPOINTS.auth.login),
      (route) => route.fulfill({ json: wrapResponse({ ...mockLoginResponse, accessToken }) })
    );
    await page.route(
      (url) => isApiPath(url, ENDPOINTS.auth.account),
      async (route) => {
        if (route.request().headers()['x-access-token'] !== accessToken) {
          return route.fulfill(unauthorized(SERVER_ERROR_CODE.NOT_LOGGED_IN));
        }

        await accountArrives;

        return route.fulfill({
          json: wrapResponse({ ...mockAccount, id: 'member-other', nickname: '다른회원' }),
        });
      }
    );
  }

  /** 로그인하지 않고 로그인 창을 닫는다 */
  async function dismissSignIn(page: Page, title: string) {
    const dialog = page.getByRole('dialog', { name: title });

    await expect(dialog).toBeVisible();
    await page.goBack();
    await expect(dialog).toBeHidden();
  }

  const { signedOutElsewhere, expired } = TEXTS.auth.guard;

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

    test(`${overlay.name}: 같은 회원으로 다시 로그인하면 창과 쓰던 글이 돌아온다`, async ({
      page,
    }) => {
      const dialog = await openOverlay(page, overlay);

      await dialog.getByRole('textbox').fill(TEXT);
      await changeAuthFromOtherTab(page, 'out:other-tab');
      await signIn(page, signedOutElsewhere.title);

      await expect(dialog).toBeVisible();
      await expect(dialog.getByRole('textbox')).toHaveValue(TEXT);
      await expect(page).toHaveURL(new RegExp(`${overlay.path}$`));

      // 칸은 하나뿐이다 - 뒤로 한 번에 닫을지 묻고, 닫으면 다시 나오지 않는다
      await page.goBack();
      await answer(page, closeOverlay.confirm);
      await expect(dialog).toBeHidden();
      await expect(page).toHaveURL(new RegExp(`${overlay.path}$`));
      await page.waitForTimeout(300);
      await expect(page.getByRole('dialog')).toHaveCount(0);
    });

    test(`${overlay.name}: 보내다 만료됐으면 다시 로그인한 뒤 돌아온 창에서 이어서 보낸다`, async ({
      page,
    }) => {
      const dialog = await openOverlay(page, overlay);
      let isExpired = true;
      let sentCount = 0;

      await page.route(
        (url) => isApiPath(url, overlay.submitPath),
        (route) => {
          if (route.request().method() === 'GET') {
            return route.fallback();
          }

          sentCount += 1;

          return isExpired
            ? route.fulfill(unauthorized(SERVER_ERROR_CODE.TOKEN_EXPIRED))
            : route.fallback();
        }
      );
      await page.route(
        (url) => isApiPath(url, ENDPOINTS.auth.refresh),
        (route) => route.fulfill(unauthorized('INVALID_REFRESH_TOKEN'))
      );
      await dialog.getByRole('textbox').fill(TEXT);
      await dialog.getByRole('button', { name: overlay.submit, exact: true }).click();
      await expect(page.getByRole('dialog', { name: expired.title })).toBeVisible();
      isExpired = false;
      await signIn(page, expired.title);

      await expect(dialog.getByRole('textbox')).toHaveValue(TEXT);
      // 저절로 다시 보내지 않는다 - 사용자가 다시 누른다
      expect(sentCount).toBe(1);
      await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
      await dialog.getByRole('button', { name: overlay.submit, exact: true }).click();
      await expect(dialog).toBeHidden();
      await expect(page.getByRole('alertdialog')).toHaveCount(0);
      expect(sentCount).toBe(2);
    });

    test(`${overlay.name}: 로그인 창이 떠 있는 사이 보낸 것이 성공했으면 창을 되살리지 않는다`, async ({
      page,
    }) => {
      const dialog = await openOverlay(page, overlay);
      let respond = () => {};
      const responded = new Promise<void>((resolve) => {
        respond = resolve;
      });

      await page.route(
        (url) => isApiPath(url, overlay.submitPath),
        async (route) => {
          if (route.request().method() !== 'GET') {
            await responded;
          }

          await route.fallback();
        }
      );
      await dialog.getByRole('textbox').fill(TEXT);
      await dialog.getByRole('button', { name: overlay.submit, exact: true }).click();
      await changeAuthFromOtherTab(page, 'out:other-tab');
      await expect(page.getByRole('dialog', { name: signedOutElsewhere.title })).toBeVisible();

      const response = page.waitForResponse(
        (res) =>
          isApiPath(new URL(res.url()), overlay.submitPath) && res.request().method() !== 'GET'
      );

      respond();
      await response;
      await signIn(page, signedOutElsewhere.title);
      await expect(page.getByRole('button', { name: TEXTS.ariaLabels.accountMenu })).toBeVisible();
      await page.waitForTimeout(500);
      await expect(page.getByRole('dialog')).toHaveCount(0);
    });

    test(`${overlay.name}: 다른 회원으로 로그인하면 글을 버리고 /post로 간다`, async ({ page }) => {
      const dialog = await openOverlay(page, overlay);

      await dialog.getByRole('textbox').fill(TEXT);
      await changeAuthFromOtherTab(page, 'out:other-tab');
      await mockSignInAsOtherMember(page);
      await signIn(page, signedOutElsewhere.title);

      await expect(page).toHaveURL(/\/post$/);
      await expect(page.getByRole('button', { name: TEXTS.ariaLabels.accountMenu })).toBeVisible();
      await page.waitForTimeout(300);
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await expect(page.getByRole('alertdialog')).toHaveCount(0);

      // 이전 회원의 글은 DOM 어디에도 남지 않는다
      await expect(page.getByText(TEXT)).toHaveCount(0);
      await expect(page.locator('textarea').filter({ hasText: TEXT })).toHaveCount(0);
    });

    test(`${overlay.name}: 로그인하지 않고 떠나려 하면 묻고, 나가면 다시 로그인해도 돌아오지 않는다`, async ({
      page,
    }) => {
      const dialog = await openOverlay(page, overlay);

      await dialog.getByRole('textbox').fill(TEXT);
      await changeAuthFromOtherTab(page, 'out:other-tab');
      await dismissSignIn(page, signedOutElsewhere.title);
      // 로그인 창을 닫는 것만으로는 글이 사라지지 않아 묻지 않는다
      await expect(page.getByRole('alertdialog')).toHaveCount(0);

      const [linkName, destination] =
        overlay.path === '/post' ? [mockPost.title, /\/post\/[^/]+$/] : [TEXTS.nav.feed, /\/post$/];
      const leaveConfirm = page
        .getByRole('alertdialog')
        .filter({ hasText: TEXTS.unsavedChanges.message });

      await page.getByRole('link', { name: linkName }).first().click();
      await expect(leaveConfirm).toBeVisible();
      await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
      await leaveConfirm.getByRole('button', { name: TEXTS.unsavedChanges.confirm }).click();
      await expect(page).toHaveURL(destination);

      await page.getByRole('button', { name: TEXTS.nav.logIn, exact: true }).first().click();
      await signIn(page, TEXTS.auth.guard.title);
      await page.waitForTimeout(300);
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await expect(page.getByRole('alertdialog')).toHaveCount(0);
    });
  }

  test('로그인 창을 닫고 머문 뒤 직접 로그인해도 쓰던 메모가 돌아온다', async ({ page }) => {
    const [memo] = OVERLAYS;
    const dialog = await openOverlay(page, memo!);

    await dialog.getByRole('textbox').fill(TEXT);
    await changeAuthFromOtherTab(page, 'out:other-tab');
    await dismissSignIn(page, signedOutElsewhere.title);
    await page.getByRole('button', { name: TEXTS.nav.logIn, exact: true }).first().click();
    await signIn(page, TEXTS.auth.guard.title);

    await expect(dialog.getByRole('textbox')).toHaveValue(TEXT);
  });

  // 로그인하면 [북마크]로 가려던 이동을 이탈 확인창이 막는다. 머물기로 했으면 로그인 창은 할 일이 끝났다
  async function signInToBookmark(page: Page) {
    await dismissSignIn(page, signedOutElsewhere.title);
    await page.getByRole('link', { name: TEXTS.nav.bookmark, exact: true }).first().click();

    const signInDialog = page.getByRole('dialog', { name: TEXTS.auth.guard.title });

    await signInDialog.getByLabel(`${TEXTS.labels.email}*`, { exact: true }).fill('a@example.com');
    await signInDialog.getByLabel(`${TEXTS.labels.password}*`, { exact: true }).fill('TestPass1!');
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
    await signInDialog.getByRole('button', { name: TEXTS.auth.login.signIn, exact: true }).click();

    const leaveConfirm = page.getByRole('alertdialog');

    await expect(leaveConfirm).toBeVisible();

    return { signInDialog, leaveConfirm };
  }

  async function signInToBookmarkThenStay(page: Page) {
    const { signInDialog, leaveConfirm } = await signInToBookmark(page);

    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
    await leaveConfirm.getByRole('button', { name: TEXTS.unsavedChanges.cancel }).first().click();
    await expect(leaveConfirm).toBeHidden();
    await expect(signInDialog).toBeHidden();
  }

  test('다른 화면으로 가려고 로그인했다가 [계속 쓰기]를 고르면 쓰던 메모가 돌아온다', async ({
    page,
  }) => {
    const [memo] = OVERLAYS;
    const dialog = await openOverlay(page, memo!);

    await dialog.getByRole('textbox').fill(TEXT);
    await changeAuthFromOtherTab(page, 'out:other-tab');
    await signInToBookmarkThenStay(page);

    await expect(dialog.getByRole('textbox')).toHaveValue(TEXT);
    await expect(page).toHaveURL(/\/post$/);
  });

  test('다른 화면으로 가려고 로그인했다가 [계속 쓰기]를 고르면 쓰던 댓글로 돌아온다', async ({
    page,
  }) => {
    await mockPostDetail(page);
    await mockComments(page, []);
    await mockRecordPostView(page);
    await page.goto(`/post/${mockPost.id}`);

    const comment = page.getByPlaceholder(TEXTS.comment.form.commentPlaceholder);

    await comment.fill(TEXT);
    await changeAuthFromOtherTab(page, 'out:other-tab');
    await signInToBookmarkThenStay(page);

    await expect(comment).toHaveValue(TEXT);
    await expect(page).toHaveURL(new RegExp(`/post/${mockPost.id}$`));
  });

  test('이탈 확인창이 떠 있는 사이 다른 회원으로 확인되면 쓰던 댓글을 버리고 /post로 간다', async ({
    page,
  }) => {
    let arrive = () => {};
    const accountArrives = new Promise<void>((resolve) => {
      arrive = resolve;
    });

    await mockPosts(page);
    await mockPostDetail(page);
    await mockComments(page, []);
    await mockRecordPostView(page);
    // 되돌아갈 앞 화면을 만든다 - 뒤로가기가 한 번 더 나가면 드러난다
    await page.goto('/post');
    await page.getByRole('link', { name: mockPost.title }).first().click();
    await page.getByPlaceholder(TEXTS.comment.form.commentPlaceholder).fill(TEXT);
    await changeAuthFromOtherTab(page, 'out:other-tab');
    await mockSignInAsOtherMember(page, accountArrives);

    const { leaveConfirm } = await signInToBookmark(page);

    arrive();
    await expect(leaveConfirm).toBeHidden();
    await expect(page).toHaveURL(/\/post$/);
    // 늦게 오는 뒤로가기가 이전 회원의 화면으로 되돌리지 않는다
    await page.waitForTimeout(500);
    await expect(page).toHaveURL(/\/post$/);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByText(TEXT)).toHaveCount(0);
  });
});
