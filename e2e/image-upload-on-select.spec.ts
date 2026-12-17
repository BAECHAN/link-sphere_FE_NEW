import type { Page } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockPostList } from './mocks/post.mock';
import { mockImageUpload, uploadedUrl } from './mocks/upload.mock';
import { wrapResponse } from './mocks/wrap-response';
import { mockComment } from '@/mocks/fixtures/comment.fixtures';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';
import { TEXTS } from '@/shared/config/texts';

// 1x1 투명 PNG - 브라우저가 실제 이미지로 읽어 미리보기를 만든다
const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64'
);

const CONTENT = '주말에 찍은 사진이에요';

/** 상세 화면을 열고, 등록 요청이 실어 보낸 본문을 모으는 배열을 돌려준다 */
async function openPost(page: Page): Promise<unknown[]> {
  const registered: unknown[] = [];

  await page.route(
    (url) => /^\/api\/post\/[^/]+$/.test(url.pathname),
    (route) => route.fulfill({ json: wrapResponse(mockPost) })
  );
  await page.route(
    (url) => /^\/api\/post\/[^/]+\/comment$/.test(url.pathname),
    (route) => {
      if (route.request().method() === 'POST') {
        registered.push(route.request().postDataJSON());

        return route.fulfill({ json: wrapResponse({ ...mockComment, content: CONTENT }) });
      }

      return route.fulfill({ json: wrapResponse([]) });
    }
  );
  await page.goto(`/post/${mockPost.id}`);

  return registered;
}

/** 사진 한 장을 고르고 올리기가 시작된 것까지 본다. 한 장씩 골라야 업로드 id가 사진 순서와 맞는다 */
async function attach(page: Page, order: number) {
  await page
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: `photo-${order}.png`, mimeType: 'image/png', buffer: PNG_1X1 });
  await expect(
    page.getByRole('status', { name: TEXTS.ariaLabels.attachmentUploadingAt(order) })
  ).toBeVisible();
}

const submitButton = (page: Page) =>
  page.getByRole('button', { name: TEXTS.comment.form.submitComment });

test.beforeEach(async ({ page }) => {
  await installCatchAll(page);
  await mockAuthRefresh(page);
  await mockAccountQuery(page);
  await mockCategoryOptions(page);
});

test('고른 사진은 글을 쓰는 동안 올라가, 등록한 뒤에는 올리지 않고 뺀 사진은 서버에서 지운다', async ({
  page,
}) => {
  const uploads = await mockImageUpload(page);
  const registered = await openPost(page);

  await attach(page, 1);
  await attach(page, 2);
  await page.getByPlaceholder(TEXTS.comment.form.commentPlaceholder).fill(CONTENT);
  await page.getByRole('button', { name: TEXTS.comment.form.removeImageAt(1) }).click();
  await expect.poll(() => uploads).toContain('DELETE /api/upload/image/upload-1');
  await expect(page.getByRole('status')).toHaveCount(0);

  const uploadedBeforeSubmit = uploads.length;

  await submitButton(page).click();

  await expect
    .poll(() => registered)
    .toEqual([{ content: CONTENT, images: [uploadedUrl('upload-2')] }]);
  expect(uploads.slice(uploadedBeforeSubmit)).toEqual([]);
});

test('거절된 사진이 있으면 몇 번째인지 알리고 등록하지 않다가, 빼면 등록한다', async ({ page }) => {
  await mockImageUpload(page, { rejected: { 'upload-2': 'INVALID_IMAGE' } });
  const registered = await openPost(page);
  const texts = TEXTS.messages.error.uploadSubmit;
  const notice = page.getByText(texts.imageUnsupportedType(texts.imageAt(2)));

  await attach(page, 1);
  await attach(page, 2);
  await expect(notice).toBeVisible();
  await expect(
    page.getByRole('img', { name: TEXTS.ariaLabels.attachmentRejectedAt(2) })
  ).toBeVisible();

  await page.getByPlaceholder(TEXTS.comment.form.commentPlaceholder).fill(CONTENT);
  await submitButton(page).click();
  await expect(notice).toBeVisible();
  await expect(page.getByPlaceholder(TEXTS.comment.form.commentPlaceholder)).toHaveValue(CONTENT);
  expect(registered).toEqual([]);

  await page.getByRole('button', { name: TEXTS.comment.form.removeImageAt(2) }).click();
  await expect(notice).toHaveCount(0);
  await submitButton(page).click();

  await expect
    .poll(() => registered)
    .toEqual([{ content: CONTENT, images: [uploadedUrl('upload-1')] }]);
});

// 멈추지 않으면 다음 확인 요청이 토큰 없이 나가 401을 받고 로그인 페이지로 이동한다(client.ts)
test('올리는 중에 로그아웃하면 올리기를 멈추고 로그인 페이지로 보내지 않는다', async ({ page }) => {
  await mockPostList(page);
  await mockImageUpload(page);
  await openPost(page);
  const checks: ('로그인' | '로그아웃')[] = [];

  await page.route(
    (url) => url.pathname.endsWith('/complete'),
    (route) => {
      const hasToken = !!route.request().headers()['x-access-token'];

      checks.push(hasToken ? '로그인' : '로그아웃');

      return hasToken
        ? route.fulfill({ json: wrapResponse({ status: 'PROCESSING' }) })
        : route.fulfill({
            status: 401,
            json: { status: 401, code: 'NOT_LOGGED_IN', message: 'not logged in' },
          });
    }
  );

  await attach(page, 1);
  await expect.poll(() => checks).toContain('로그인');
  await page.getByRole('button', { name: TEXTS.ariaLabels.accountMenu }).click();
  await page.getByRole('menuitem', { name: TEXTS.nav.logOut }).click();
  const confirm = page.getByRole('alertdialog', { name: TEXTS.unsavedChanges.logout.title });

  await expect(confirm).toBeVisible();
  // 확인창은 열린 직후 클릭을 무시한다(useOpenClickGuard)
  await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
  await confirm.getByRole('button', { name: TEXTS.unsavedChanges.logout.confirm }).click();
  await expect(page.getByRole('button', { name: TEXTS.nav.logIn })).toBeVisible();

  // 확인 간격(1~2초)이 두 번 넘게 지나도 그대로다
  await page.waitForTimeout(4_500);
  await expect(page).toHaveURL(/\/post$/);
  expect(checks).not.toContain('로그아웃');
});
