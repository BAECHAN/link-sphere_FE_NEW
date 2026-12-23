import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockPostMemo } from './mocks/post-memo.mock';
import { mockBookmarkFolder } from '@/mocks/fixtures/bookmark-folder.fixtures';
import { TEXTS } from '@/shared/config/texts';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';

test.describe('모바일 — 저장 안내에서 메모 쓰기', () => {
  test('폴더 이름이 길어도 두 버튼이 한 줄에 나란히 있고, 누르면 메모 창이 화면 아래에 붙는다', async ({
    page,
  }) => {
    const folder = { ...mockBookmarkFolder, name: '올해 안에 꼭 가 보고 싶은 식당과 카페 모음' };

    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await mockPostMemo(page, { folder });
    await page.goto('/post');
    await page.getByRole('button', { name: TEXTS.ariaLabels.bookmarkSave }).click();

    const folderSheet = page.getByRole('dialog', { name: TEXTS.bookmark.folder.selectorTitle });

    await expect(folderSheet).toBeVisible();
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
    await folderSheet.getByRole('button', { name: folder.name }).click();

    const toast = page.locator('[data-sonner-toast]').filter({
      hasText: TEXTS.messages.success.bookmarkSavedTo(folder.name),
    });
    const view = toast.getByRole('button', { name: TEXTS.bookmark.folder.viewAction });
    const write = toast.getByRole('button', { name: TEXTS.post.memo.write });

    await expect(folderSheet).toBeHidden();
    await expect(write).toBeVisible();

    const [toastBox, viewBox, writeBox] = await Promise.all([
      toast.boundingBox(),
      view.boundingBox(),
      write.boundingBox(),
    ]);

    expect(writeBox!.y).toBeCloseTo(viewBox!.y, 0);
    expect(writeBox!.x).toBeGreaterThan(viewBox!.x + viewBox!.width);
    expect(writeBox!.x + writeBox!.width).toBeLessThanOrEqual(toastBox!.x + toastBox!.width);

    await write.click();

    const memoSheet = page.getByRole('dialog', { name: TEXTS.post.memo.title });

    await expect(memoSheet.getByRole('textbox')).toBeFocused();
    await expect
      .poll(async () => {
        const box = await memoSheet.boundingBox();

        return box ? Math.round(box.y + box.height) : null;
      })
      .toBe(page.viewportSize()!.height);
  });
});
