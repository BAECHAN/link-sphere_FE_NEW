import type { Locator } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockPosts, mockPostDetail } from './mocks/post.mock';
import { mockComments } from './mocks/comment.mock';
import { mockBookmarkFolders, mockBookmarkFolderPosts } from './mocks/bookmark-folder.mock';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { mockComment } from '@/mocks/fixtures/comment.fixtures';
import { mockBookmarkFolder } from '@/mocks/fixtures/bookmark-folder.fixtures';
import { TEXTS } from '@/shared/config/texts';
import { ENDPOINTS } from './mocks/endpoints';
import { isApiPath } from './mocks/route-match';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';

// 태블릿을 세로로 들면(갤럭시 탭 S6 Lite 세로 약 800px) 폭은 md 이상이라 데스크톱 배치지만 입력은 터치다.
// 넓힌 터치 타깃은 폭이 아니라 주 입력이 마우스일 때만 되돌리고(md:pointer-fine:min-h-0), hover로만
// 드러나던 폴더 ⋮는 hover가 없는 터치에서 항상 보인다(responsive-ux skill "터치 타깃"·"hover와 밀도").
// 데스크톱 마우스에서 원래 밀도가 그대로인지는 touch-targets.spec.ts가 본다. 북마크 페이지는 폰 세로(393px)
// 장면도 아래에서 따로 본다(docs/BOOKMARK.md §5 "터치 기기 버튼 44px").
test.use({ viewport: { width: 800, height: 1280 } });

const TOUCH_TARGET_MIN = 44;

// Button의 transition-all과 다이얼로그 열림 애니메이션(zoom-in) 동안은 크기가 작게 잡혀 기다렸다 잰다
async function expectTouchTargets(buttons: Locator) {
  // all()은 그려지기를 기다리지 않는다
  await expect(buttons.first()).toBeVisible();

  for (const button of await buttons.all()) {
    await expect
      .poll(async () => (await button.boundingBox())?.height ?? 0)
      .toBeGreaterThanOrEqual(TOUCH_TARGET_MIN);
  }
}

// 아이콘만 있는 버튼은 폭도 좁아지기 쉬워 가로·세로 둘 다 본다
async function expectIconTouchTargets(buttons: Locator) {
  await expect(buttons.first()).toBeVisible();

  for (const button of await buttons.all()) {
    await expect
      .poll(async () => {
        const box = await button.boundingBox();

        return Math.min(box?.width ?? 0, box?.height ?? 0);
      })
      .toBeGreaterThanOrEqual(TOUCH_TARGET_MIN);
  }
}

// 새 폴더·이름 바꾸기 입력 옆의 [취소][생성/저장] — 게시글 카드의 "북마크 저장"과 섞이지 않게 이름을 정확히 맞춘다
function formButtons(scope: Locator, submitName: string) {
  return scope
    .getByRole('button', { name: TEXTS.buttons.cancel, exact: true })
    .or(scope.getByRole('button', { name: submitName, exact: true }));
}

test.describe('태블릿 세로 폭 — 터치 타깃과 hover 메뉴', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await mockPosts(page);
    await mockPostDetail(page);
    await mockComments(page, [mockComment]);
    await mockBookmarkFolders(page);
    await mockBookmarkFolderPosts(page);
  });

  test('북마크 사이드바의 폴더 ⋮ 메뉴가 hover 없이도 보인다', async ({ page }) => {
    await page.goto('/bookmark');

    // 이 스펙의 전제 - 에뮬레이션이 터치를 주 입력으로 보고해야 아래 단언이 의미가 있다
    expect(await page.evaluate(() => window.matchMedia('(pointer: coarse)').matches)).toBe(true);

    // 800은 md 이상이라 모바일 폴더 카드가 아니라 사이드바(BookmarkFolderSidebar, <aside>)의 행이다
    const menuButton = page
      .locator('aside')
      .getByRole('button', { name: TEXTS.ariaLabels.folderMenu(mockBookmarkFolder.name) });

    await expect(menuButton).toBeVisible();
    // toBeVisible은 opacity를 보지 않는다
    await expect(menuButton).toHaveCSS('opacity', '1');
  });

  test('댓글의 좋아요·답글 버튼과 내 댓글 ⋮ 메뉴가 44px 이상이다', async ({ page }) => {
    await page.goto(`/post/${mockPost.id}`);

    const replyButton = page.getByRole('button', { name: TEXTS.comment.item.reply });

    await expect(replyButton).toBeVisible();

    // 행동 버튼들은 한 줄(div)의 형제다. 수정·삭제는 이름 줄 ⋮ 메뉴에 있다(docs/COMMENT.md §5 "내 댓글 메뉴")
    const actionButtons = replyButton.locator('..').getByRole('button');

    await expect(actionButtons).toHaveCount(2);
    await expectTouchTargets(actionButtons);
    await expectIconTouchTargets(page.getByRole('button', { name: TEXTS.ariaLabels.commentMenu }));
  });

  test('글 등록 폼의 폴더 칸과 폴더 선택 창의 행이 44px 이상이다', async ({ page }) => {
    await page.goto('/post/submit');

    const folderField = page.getByRole('button', { name: TEXTS.post.form.create.bookmarkNone });

    await expectTouchTargets(folderField);

    await folderField.click();
    const dialog = page.getByRole('dialog');

    await expect(dialog).toBeVisible();
    await expectTouchTargets(dialog.getByRole('button', { name: mockBookmarkFolder.name }));
  });

  test('폴더 목록을 기다리는 동안의 행도 도착한 뒤와 높이가 같다', async ({ page }) => {
    // 나중에 건 route가 먼저 잡힌다 - 응답을 붙잡아 두었다가 beforeEach의 목록 응답으로 넘긴다
    let releaseFolders = () => {};
    const foldersHeld = new Promise<void>((resolve) => {
      releaseFolders = resolve;
    });

    await page.route(
      (url) => isApiPath(url, ENDPOINTS.bookmark.folders),
      async (route) => {
        await foldersHeld;
        await route.fallback();
      }
    );
    await page.goto('/post/submit');
    await page.getByRole('button', { name: TEXTS.post.form.create.bookmarkNone }).click();

    const dialog = page.getByRole('dialog');
    const waitingList = dialog.locator('ul[aria-busy="true"]');
    // 첫 행은 "미분류", 마지막 행은 폴더 자리의 골격이다
    const waitingRow = waitingList.getByRole('button', {
      name: TEXTS.bookmark.folder.uncategorized,
    });

    await expectTouchTargets(waitingRow);
    await expectTouchTargets(waitingList.locator('li').last());

    releaseFolders();
    await expect(waitingList).toBeHidden();
    await expectTouchTargets(
      dialog.getByRole('button', { name: TEXTS.bookmark.folder.uncategorized })
    );
  });

  test('북마크 사이드바 행·⋮·새 폴더 만들기와 제목 연필·정렬이 44px 이상이다', async ({ page }) => {
    await page.goto(`/bookmark?folder=${mockBookmarkFolder.id}`);

    // 800은 md 이상이라 사이드바(BookmarkFolderSidebar, <aside>) 배치다 — 전체·미분류·폴더 행·⋮·새 폴더 만들기.
    // 앱 사이드바(Sidebar.tsx)도 <aside>라 본문(main) 안의 것만 고른다
    const folderSidebar = page.locator('main aside');

    await expectTouchTargets(folderSidebar.getByRole('button'));
    await expectIconTouchTargets(
      folderSidebar.getByRole('button', {
        name: TEXTS.ariaLabels.folderMenu(mockBookmarkFolder.name),
      })
    );
    await expectIconTouchTargets(
      page.locator('main').getByRole('button', { name: TEXTS.bookmark.folder.rename })
    );
    await expectTouchTargets(
      page.getByRole('combobox', { name: TEXTS.ariaLabels.bookmarkSortSelect })
    );
  });

  test('북마크 사이드바·제목의 새 폴더·이름 바꾸기 버튼이 44px 이상이다', async ({ page }) => {
    await page.goto(`/bookmark?folder=${mockBookmarkFolder.id}`);
    const aside = page.locator('main aside');

    await aside.getByRole('button', { name: TEXTS.bookmark.folder.create }).click();
    await expectTouchTargets(formButtons(aside, TEXTS.bookmark.folder.createSubmit));
    await aside.getByRole('button', { name: TEXTS.buttons.cancel }).click();

    await aside
      .getByRole('button', { name: TEXTS.ariaLabels.folderMenu(mockBookmarkFolder.name) })
      .click();
    await page.getByRole('menuitem', { name: TEXTS.bookmark.folder.rename }).click();
    await expectTouchTargets(formButtons(aside, TEXTS.bookmark.folder.renameSubmit));
    await aside.getByRole('button', { name: TEXTS.buttons.cancel }).click();

    const main = page.locator('main');

    await main.getByRole('button', { name: TEXTS.bookmark.folder.rename }).click();
    await expectTouchTargets(formButtons(main, TEXTS.bookmark.folder.renameSubmit));
  });
});

// 폰 세로(BookmarkPage.tsx 모바일 분기) — 폴더 카드와 폴더 화면 헤더
test.describe('폰 세로 폭 — 북마크 페이지 버튼', () => {
  test.use({ viewport: { width: 393, height: 851 } });

  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockBookmarkFolders(page);
    await mockBookmarkFolderPosts(page);
  });

  test('폴더 카드 ⋮와 새 폴더·이름 바꾸기 창의 버튼이 44px 이상이다', async ({ page }) => {
    await page.goto('/bookmark');
    const menuButton = page.getByRole('button', {
      name: TEXTS.ariaLabels.folderMenu(mockBookmarkFolder.name),
    });

    await expectIconTouchTargets(menuButton);

    await page.getByRole('button', { name: TEXTS.bookmark.folder.new }).click();
    await expectTouchTargets(
      formButtons(page.getByRole('dialog'), TEXTS.bookmark.folder.createSubmit)
    );
    // 창은 열린 직후의 누르기를 삼킨다(useOpenClickGuard)
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
    await page.getByRole('button', { name: TEXTS.buttons.cancel }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);

    await menuButton.click();
    await page.getByRole('menuitem', { name: TEXTS.bookmark.folder.rename }).click();
    await expectTouchTargets(
      formButtons(page.getByRole('dialog'), TEXTS.bookmark.folder.renameSubmit)
    );
  });

  test('폴더 화면 헤더의 ←·연필·↕와 제목 편집 ✕ ✓가 44px 이상이다', async ({ page }) => {
    await page.goto(`/bookmark?folder=${mockBookmarkFolder.id}`);
    const header = page.locator('main header');

    await expectIconTouchTargets(
      header.getByRole('button', { name: TEXTS.ariaLabels.backToFolderList })
    );
    await expectIconTouchTargets(
      header.getByRole('button', { name: TEXTS.bookmark.folder.rename })
    );
    await expectIconTouchTargets(header.getByRole('combobox'));

    await header.getByRole('button', { name: TEXTS.bookmark.folder.rename }).click();
    await expectIconTouchTargets(formButtons(header, TEXTS.bookmark.folder.renameSubmit));
  });
});
