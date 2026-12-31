import type { Page } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import { holdModule } from './fixtures/hold-module';
import { mockDetailWithImageComment } from './fixtures/image-viewer';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockBookmarkFolders } from './mocks/bookmark-folder.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockPosts } from './mocks/post.mock';
import { mockPostMemo } from './mocks/post-memo.mock';
import { mockReports } from './mocks/report.mock';
import { mockBookmarkFolder } from '@/mocks/fixtures/bookmark-folder.fixtures';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { TEXTS } from '@/shared/config/texts';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';

// 창은 한 번에 하나만 열리고 확인창만 그 위에 뜬다(docs/DECISIONS.md 2026-12-31). 모든 창 조합은 단위 테스트
// (useBackClosableOverlay.stacking.test.tsx)가 보고, 여기서는 실제 화면에서 두 창이 겹치던 길만 실제 브라우저로 본다.

const MEMO_MODULE = '**/src/features/post/memo/ui/GlobalPostMemoDialog.tsx*';
const REPORT_MODULE = '**/src/features/report/create/ui/GlobalReportDialog.tsx*';
const IMAGE_VIEWER_MODULE = '**/src/shared/ui/elements/dialog/image-viewer/GlobalImageViewer.tsx*';

const memoDialog = (page: Page) => page.getByRole('dialog', { name: TEXTS.post.memo.title });
const reportDialog = (page: Page) => page.getByRole('dialog', { name: TEXTS.report.title('POST') });
const folderDialog = (page: Page) =>
  page.getByRole('dialog', { name: TEXTS.bookmark.folder.selectorTitle });
const postMenu = (page: Page) =>
  page.getByRole('button', { name: TEXTS.ariaLabels.postMenu }).first();
const bookmarkButton = (page: Page) =>
  page.getByRole('button', { name: TEXTS.ariaLabels.bookmarkSave }).first();

async function chooseFromPostMenu(page: Page, item: string) {
  await postMenu(page).click();
  await page.getByRole('menuitem', { name: item }).click();
}

/** 나중에 도착한 창이 뒤늦게 뜨는지 본다 - "안 뜬다"는 뜰 시간을 준 뒤에만 뜻이 있다 */
async function expectOnlyFolderDialog(page: Page) {
  await page.waitForTimeout(500);
  await expect(page.getByRole('dialog')).toHaveCount(1);
  await expect(folderDialog(page)).toBeVisible();

  await page.goBack();
  await expect(folderDialog(page)).toBeHidden();
  await page.waitForTimeout(300);
  await expect(page.getByRole('dialog')).toHaveCount(0);
}

test.describe('창이 겹칠 때', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
  });

  test('신고 창 위에 떠 있는 저장 안내의 [메모 쓰기]를 눌러도 신고 창이 그대로 있다', async ({
    page,
  }) => {
    await mockPostMemo(page);
    await mockReports(page);
    await page.goto('/post');
    await bookmarkButton(page).click();
    await expect(folderDialog(page)).toBeVisible();
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
    await folderDialog(page).getByRole('button', { name: mockBookmarkFolder.name }).click();
    await expect(folderDialog(page)).toBeHidden();

    // 저장 안내는 몇 초 뒤 사라진다 - 마우스를 올려 두는 대신 바로 이어서 누른다
    await chooseFromPostMenu(page, TEXTS.report.open);
    await expect(reportDialog(page)).toBeVisible();
    await page.getByText(TEXTS.post.memo.write, { exact: true }).click();
    await page.waitForTimeout(300);

    await expect(page.getByRole('dialog')).toHaveCount(1);
    await expect(reportDialog(page)).toBeVisible();

    await page.goBack();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page).toHaveURL(/\/post$/);
  });

  test('폴더 창 위에서 [메모 쓰기]를 누르면 폴더 창을 바꿔 열고, 닫으면 그 글의 메뉴 버튼으로 초점이 간다', async ({
    page,
  }) => {
    await mockPostMemo(page);
    await page.goto('/post');
    await bookmarkButton(page).click();
    await expect(folderDialog(page)).toBeVisible();
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
    await folderDialog(page).getByRole('button', { name: mockBookmarkFolder.name }).click();
    await expect(folderDialog(page)).toBeHidden();

    await page.getByRole('button', { name: TEXTS.ariaLabels.bookmarkChange }).first().click();
    await expect(folderDialog(page)).toBeVisible();
    await page.getByText(TEXTS.post.memo.write, { exact: true }).click();
    await expect(memoDialog(page)).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(1);

    await page.goBack();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(postMenu(page)).toBeFocused();
  });

  test('메모 창 코드가 오기 전에 북마크를 누르면 메모 창은 나중에도 뜨지 않는다', async ({
    page,
  }) => {
    const release = await holdModule(page, MEMO_MODULE);

    await mockPostMemo(page);
    await page.goto('/post', { waitUntil: 'domcontentloaded' });
    await chooseFromPostMenu(page, TEXTS.post.memo.add);
    await bookmarkButton(page).click();
    await expect(folderDialog(page)).toBeVisible();
    release();

    await expectOnlyFolderDialog(page);
  });

  test('신고 창 코드가 오기 전에 북마크를 누르면 신고 창은 나중에도 뜨지 않는다', async ({
    page,
  }) => {
    const release = await holdModule(page, REPORT_MODULE);

    await mockPostMemo(page);
    await mockReports(page);
    await page.goto('/post', { waitUntil: 'domcontentloaded' });
    await chooseFromPostMenu(page, TEXTS.report.open);
    await bookmarkButton(page).click();
    await expect(folderDialog(page)).toBeVisible();
    release();

    await expectOnlyFolderDialog(page);
  });

  test('이미지 확대 창 코드가 오기 전에 북마크를 누르면 확대 창은 나중에도 뜨지 않는다', async ({
    page,
  }) => {
    const release = await holdModule(page, IMAGE_VIEWER_MODULE);

    await mockDetailWithImageComment(page);
    await mockBookmarkFolders(page);
    await page.goto(`/post/${mockPost.id}`, { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: TEXTS.ariaLabels.imageZoomAt(1) }).click();
    await bookmarkButton(page).click();
    await expect(folderDialog(page)).toBeVisible();
    release();

    await expectOnlyFolderDialog(page);
  });

  test('메모 창 코드가 오기 전에 삭제 확인창을 열면 메모 창이 확인창을 덮지 않는다', async ({
    page,
  }) => {
    const release = await holdModule(page, MEMO_MODULE);

    await mockPosts(page);
    // 앱 안에서 한 번 옮겨 온다 - 첫 화면에서 뒤로 가면 앱을 떠나 라우터가 막을 수 없다
    await page.goto('/whats-new', { waitUntil: 'domcontentloaded' });
    await page.getByRole('link', { name: TEXTS.nav.feed, exact: true }).first().click();
    await expect(page).toHaveURL(/\/post$/);
    await chooseFromPostMenu(page, TEXTS.post.memo.add);
    await chooseFromPostMenu(page, TEXTS.buttons.delete);

    const confirm = page.getByRole('alertdialog');

    await expect(confirm).toBeVisible();
    release();
    await page.waitForTimeout(500);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(confirm).toBeVisible();

    // 뒤로가기는 확인창만 닫고 화면은 그대로다
    await page.goBack();
    await expect(confirm).toBeHidden();
    await expect(page).toHaveURL(/\/post$/);
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  // 창의 칸을 남긴 채 떠나면 뒤로 왔을 때 그 창이 다시 열린다
  test('신고 창을 연 채 저장 안내의 [보기]로 떠났다 뒤로 와도 신고 창이 다시 열리지 않는다', async ({
    page,
  }) => {
    await mockPostMemo(page);
    await mockReports(page);
    await page.goto('/post');
    await bookmarkButton(page).click();
    await expect(folderDialog(page)).toBeVisible();
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
    await folderDialog(page).getByRole('button', { name: mockBookmarkFolder.name }).click();
    await expect(folderDialog(page)).toBeHidden();

    await chooseFromPostMenu(page, TEXTS.report.open);
    await expect(reportDialog(page)).toBeVisible();
    await page.getByText(TEXTS.bookmark.folder.viewAction, { exact: true }).click();
    await expect(page).toHaveURL(/\/bookmark\?folder=/);

    await page.goBack();
    await expect(page).toHaveURL(/\/post$/);
    await page.waitForTimeout(300);
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });
});
