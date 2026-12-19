import type { Page } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { mockPostList } from './mocks/post.mock';
import { mockBookmarkFolderList } from './mocks/bookmark-folder.mock';
import { ENDPOINTS } from './mocks/endpoints';
import { isApiPath } from './mocks/route-match';
import { wrapResponse } from './mocks/wrap-response';
import { mockBookmarkFolder } from '@/mocks/fixtures/bookmark-folder.fixtures';
import type { BookmarkFolderListResponse } from '@/entities/bookmark/folder/model/bookmark-folder.schema';
import { TEXTS } from '@/shared/config/texts';
import { DOUBLE_CLICK_GUARD_MS } from '@baechan/ui/lib/config/timing';

// 폴더가 많을 때 북마크 폴더 창이 화면을 넘던 문제(2026-11-03, docs/BOOKMARK.md §5 "창 높이")의 회귀 검사.
// 목록에만 높이 상한이 있어 글 등록 폼(제목 설명·"북마크 안 함"·확인이 더 붙음)은 세로에서 위가 잘렸고, 가로로 돌린
// 폰(폭 768px 이상 → 중앙 모달)은 제목·닫기·확인이 화면 밖으로 나갔다. 창 위치를 실제로 재서 화면 안에 있는지 본다.
const folderList: BookmarkFolderListResponse = {
  folders: Array.from({ length: 12 }, (_, i) => ({
    ...mockBookmarkFolder,
    id: `folder-${i}`,
    name: `폴더 ${i + 1}`,
    sortOrder: i,
  })),
  uncategorizedCount: 2,
};

const PORTRAIT_VIEWPORT = { width: 393, height: 727 };
const SHEET_HEIGHT_RATIO = 0.7;
const SHEET_TOP_GAP = 16;

const SCREENS = [
  {
    name: '세로',
    viewport: PORTRAIT_VIEWPORT,
    maxRatio: SHEET_HEIGHT_RATIO,
    heightWithKeyboard: 430,
    dialogHeight: 727 * SHEET_HEIGHT_RATIO,
    // 키보드가 떠 있는 동안은 70%가 아니라 화면 위쪽 16px만 남긴다(docs/BOOKMARK.md §5 "창 높이")
    dialogHeightWithKeyboard: 430 - SHEET_TOP_GAP,
  },
  {
    name: '가로',
    viewport: { width: 851, height: 393 },
    maxRatio: 1,
    heightWithKeyboard: 190,
    dialogHeight: 393 - 32,
    dialogHeightWithKeyboard: 190 - 32,
  },
];

async function measureDialog(page: Page) {
  // 열린 직후 클릭 가드(useOpenClickGuard)와 열림 애니메이션(300ms)이 끝나기를 기다린다
  await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);

  return page.evaluate(() => {
    const rect = document.querySelector('[role="dialog"]')?.getBoundingClientRect();

    if (!rect) {
      throw new Error('dialog not found');
    }

    return {
      top: rect.top,
      bottom: rect.bottom,
      height: rect.height,
      viewport: window.innerHeight,
    };
  });
}

/** 창 자신의 트랜지션만 기록한다 — 안쪽 버튼·입력칸의 색 트랜지션은 이 검사와 상관없다 */
async function recordDialogTransitions(page: Page) {
  const transitions = await page.evaluateHandle(() => {
    const names: string[] = [];

    document.addEventListener('transitionrun', (event) => {
      if (event.target instanceof Element && event.target.matches('[role="dialog"]')) {
        names.push(event.propertyName);
      }
    });

    return names;
  });

  return () => transitions.jsonValue();
}

for (const {
  name,
  viewport,
  maxRatio,
  heightWithKeyboard,
  dialogHeight,
  dialogHeightWithKeyboard,
} of SCREENS) {
  test.describe(`북마크 폴더 창 높이 — ${name} ${viewport.width}×${viewport.height}`, () => {
    test.use({ viewport });

    test.beforeEach(async ({ page }) => {
      await installCatchAll(page);
      await mockAuthRefresh(page);
      await mockAccountQuery(page);
      await mockCategoryOptions(page);
      await mockPostList(page);
      await page.route(
        (url) => isApiPath(url, ENDPOINTS.bookmark.folders),
        (route) => route.fulfill({ json: wrapResponse(folderList) })
      );
    });

    test('카드 북마크 버튼의 창이 화면 안에 들어오고 제목·닫기가 보인다', async ({ page }) => {
      await page.goto('/');
      await page.getByRole('button', { name: TEXTS.ariaLabels.bookmarkSave }).first().click();

      const dialog = page.getByRole('dialog');
      const box = await measureDialog(page);

      expect(box.top).toBeGreaterThanOrEqual(0);
      expect(box.bottom).toBeLessThanOrEqual(box.viewport);
      expect(box.height).toBeLessThanOrEqual(box.viewport * maxRatio + 1);
      await expect(dialog.getByText(TEXTS.bookmark.folder.selectorTitle)).toBeInViewport({
        ratio: 1,
      });
      await expect(dialog.getByRole('button', { name: TEXTS.ariaLabels.close })).toBeInViewport({
        ratio: 1,
      });
    });

    test('글 등록 폼의 창이 화면 안에 들어오고 제목·확인이 보인다', async ({ page }) => {
      await page.goto('/post/submit');
      await page.getByRole('button', { name: TEXTS.post.form.create.bookmarkNone }).click();

      const dialog = page.getByRole('dialog');
      const box = await measureDialog(page);

      expect(box.top).toBeGreaterThanOrEqual(0);
      expect(box.bottom).toBeLessThanOrEqual(box.viewport);
      expect(box.height).toBeLessThanOrEqual(box.viewport * maxRatio + 1);
      await expect(dialog.getByText(TEXTS.bookmark.folder.selectorTitle)).toBeInViewport({
        ratio: 1,
      });
      await expect(dialog.getByRole('button', { name: TEXTS.buttons.confirm })).toBeInViewport({
        ratio: 1,
      });
    });

    // 화면 키보드가 뜨고 닫힐 때 보이는 화면 높이가 바뀌는 폰에서, 창 높이가 여닫는 시간(300ms)만큼 움직여 시트가
    // 다시 열리는 것처럼 보였다(2026-12-19, docs/BOOKMARK.md §5 "창 높이"). Playwright에는 화면 키보드가 없어 화면 높이를
    // 바꿔 흉내 낸다
    test('화면 키보드가 뜨고 닫혀 화면 높이가 바뀌어도 창이 움직임 없이 새 높이로 놓인다', async ({
      page,
    }) => {
      await page.goto('/');
      await page.getByRole('button', { name: TEXTS.ariaLabels.bookmarkSave }).first().click();
      await measureDialog(page);
      await page.getByRole('dialog').getByPlaceholder(TEXTS.placeholders.folderNameSearch).focus();

      const readTransitions = await recordDialogTransitions(page);

      for (const [height, expected] of [
        [heightWithKeyboard, dialogHeightWithKeyboard],
        [viewport.height, dialogHeight],
      ] as const) {
        await page.setViewportSize({ width: viewport.width, height });
        // 움직임이 있으면 끝난 뒤에야 이 높이가 되므로, 그때는 트랜지션이 이미 기록돼 있다
        await expect
          .poll(async () => {
            const box = await page.getByRole('dialog').boundingBox();

            return Math.abs((box?.height ?? 0) - expected);
          })
          .toBeLessThanOrEqual(1);
      }

      expect(await readTransitions()).toEqual([]);
    });
  });
}

// 세로 모바일 시트는 폴더 수와 상관없이 상한 높이로 뜬다(2026-11-10, docs/BOOKMARK.md §5 "창 높이"). 내용 높이만큼만
// 뜨던 때는 폴더 하나에 화면의 34%(글 등록 폼은 49%)였고, 새 폴더 입력을 열면 창이 32px 커졌다.
test.describe('북마크 폴더 창 높이 — 세로, 폴더가 하나일 때', () => {
  test.use({ viewport: PORTRAIT_VIEWPORT });

  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await mockPostList(page);
    await mockBookmarkFolderList(page);
  });

  test('카드 북마크 버튼의 창이 상한 높이로 뜨고, 새 폴더 입력을 열어도 높이가 그대로다', async ({
    page,
  }) => {
    await page.goto('/');
    await page.getByRole('button', { name: TEXTS.ariaLabels.bookmarkSave }).first().click();

    const dialog = page.getByRole('dialog');
    const box = await measureDialog(page);

    expect(Math.abs(box.height - box.viewport * SHEET_HEIGHT_RATIO)).toBeLessThanOrEqual(1);
    expect(box.bottom).toBeLessThanOrEqual(box.viewport);

    await dialog.getByRole('button', { name: TEXTS.bookmark.folder.create }).click();
    await expect(dialog.getByPlaceholder(TEXTS.bookmark.folder.namePlaceholder)).toBeVisible();

    const boxWithInput = await measureDialog(page);

    expect(boxWithInput.height).toBe(box.height);
    expect(boxWithInput.top).toBe(box.top);
  });

  test('글 등록 폼의 창이 상한 높이로 뜨고, 확인 줄이 창 바닥에 붙는다', async ({ page }) => {
    await page.goto('/post/submit');
    await page.getByRole('button', { name: TEXTS.post.form.create.bookmarkNone }).click();

    const dialog = page.getByRole('dialog');
    const box = await measureDialog(page);

    expect(Math.abs(box.height - box.viewport * SHEET_HEIGHT_RATIO)).toBeLessThanOrEqual(1);

    // 폴더 목록이 남는 높이를 채워야 확인 줄이 바닥에 닿는다 — 창 높이만 늘리면 확인 아래가 빈다
    const confirmBottom = await dialog
      .getByRole('button', { name: TEXTS.buttons.confirm })
      .evaluate((button) => button.getBoundingClientRect().bottom);

    expect(box.bottom - confirmBottom).toBeGreaterThanOrEqual(0);
    expect(box.bottom - confirmBottom).toBeLessThanOrEqual(16);
  });
});

// 폴더 이름을 입력하는 동안 화면 키보드가 뜨면 시트를 화면 위쪽까지 키우고, 내려가면 되돌린다(2026-12-19,
// docs/BOOKMARK.md §5 "창 높이"). 자동 브라우저는 화면 키보드를 띄우지 못해, 키보드가 화면을 줄이는 폰에서 남는 높이로
// 뷰포트를 줄여 흉내 낸다. 크기는 제보 사진(Android, 411px 폭)에서 잰 값이다. 키보드가 화면을 덮는 브라우저는
// useScreenKeyboardOpen.test.ts가 본다.
test.describe('북마크 폴더 창 높이 — 폴더 이름을 입력하는 동안 키보드가 뜰 때', () => {
  const PHONE = { width: 411, height: 800 };
  const PHONE_WITH_KEYBOARD = { width: 411, height: 478 };
  const MATCHING_NAMES = ['백엔드', '프론트엔드', '엔드포인트 설계', '엔드투엔드', '엔드 게임'];
  const OTHER_NAMES = ['디자인', 'AI', '인프라', '읽을거리', '커리어'];
  const CREATED_FOLDER_ID = 'folder-created';

  test.use({ viewport: PHONE });

  let folders: BookmarkFolderListResponse['folders'];
  let createdNames: string[];

  test.beforeEach(async ({ page }) => {
    folders = [...MATCHING_NAMES, ...OTHER_NAMES].map((name, i) => ({
      ...mockBookmarkFolder,
      id: `folder-${i}`,
      name,
      sortOrder: i,
    }));
    createdNames = [];

    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await page.route(
      (url) => isApiPath(url, ENDPOINTS.bookmark.folders),
      (route) => {
        if (route.request().method() !== 'POST') {
          return route.fulfill({ json: wrapResponse({ folders, uncategorizedCount: 2 }) });
        }

        const { name } = route.request().postDataJSON() as { name: string };
        const created = { ...mockBookmarkFolder, id: CREATED_FOLDER_ID, name, sortOrder: 99 };

        createdNames.push(name);
        folders = [...folders, created];

        return route.fulfill({ status: 201, json: wrapResponse(created) });
      }
    );

    await page.goto('/post/submit');
    await page.getByRole('button', { name: TEXTS.post.form.create.bookmarkNone }).click();
    await page.waitForTimeout(DOUBLE_CLICK_GUARD_MS);
  });

  const dialogHeight = (page: Page) =>
    page
      .getByRole('dialog')
      .evaluate((dialog) => Math.round(dialog.getBoundingClientRect().height));

  async function searchWithKeyboard(page: Page, query: string) {
    await page.getByRole('textbox', { name: TEXTS.ariaLabels.folderNameSearch }).click();
    await page.setViewportSize(PHONE_WITH_KEYBOARD);
    await page.getByRole('textbox', { name: TEXTS.ariaLabels.folderNameSearch }).fill(query);
  }

  test('검색 결과가 4줄 이상 보이고, 키보드가 내려가면 원래 높이로 돌아간다', async ({ page }) => {
    const dialog = page.getByRole('dialog');

    await searchWithKeyboard(page, '엔드');

    await expect.poll(() => dialogHeight(page)).toBe(PHONE_WITH_KEYBOARD.height - SHEET_TOP_GAP);

    for (const name of MATCHING_NAMES.slice(0, 4)) {
      await expect(dialog.getByRole('button', { name: new RegExp(`^${name}`) })).toBeInViewport({
        ratio: 0.99,
      });
    }

    // 제목·닫기와 아래 고정 줄은 그대로 보인다
    await expect(dialog.getByRole('button', { name: TEXTS.ariaLabels.close })).toBeInViewport();
    await expect(dialog.getByRole('button', { name: TEXTS.buttons.confirm })).toBeInViewport();

    await page.setViewportSize(PHONE);
    await expect.poll(() => dialogHeight(page)).toBe(PHONE.height * SHEET_HEIGHT_RATIO);
  });

  test('검색 결과를 누르면 누른 폴더가 골라진다', async ({ page }) => {
    const dialog = page.getByRole('dialog');

    await searchWithKeyboard(page, '엔드');
    await expect.poll(() => dialogHeight(page)).toBe(PHONE_WITH_KEYBOARD.height - SHEET_TOP_GAP);

    await dialog.getByRole('button', { name: /^엔드투엔드/ }).tap();
    await page.setViewportSize(PHONE);
    await expect.poll(() => dialogHeight(page)).toBe(PHONE.height * SHEET_HEIGHT_RATIO);

    await dialog.getByRole('button', { name: TEXTS.buttons.confirm }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByRole('button', { name: /엔드투엔드/ })).toBeVisible();
  });

  test('맞는 폴더가 없으면 새 폴더 만들기가 검색어를 채운 입력칸을 같은 높이에서 연다', async ({
    page,
  }) => {
    const dialog = page.getByRole('dialog');

    await searchWithKeyboard(page, '제주도');
    await expect.poll(() => dialogHeight(page)).toBe(PHONE_WITH_KEYBOARD.height - SHEET_TOP_GAP);
    await expect(dialog.getByText(TEXTS.bookmark.folder.searchNoMatch('제주도'))).toBeVisible();

    await dialog.getByRole('button', { name: TEXTS.bookmark.folder.create, exact: true }).click();

    const nameInput = dialog.getByPlaceholder(TEXTS.bookmark.folder.namePlaceholder);

    await expect(nameInput).toHaveValue('제주도');
    await expect(nameInput).toBeFocused();
    expect(await dialogHeight(page)).toBe(PHONE_WITH_KEYBOARD.height - SHEET_TOP_GAP);

    // 커서가 맨 뒤라 이어서 칠 수 있다
    await page.keyboard.type(' 여행');
    await expect(nameInput).toHaveValue('제주도 여행');

    await dialog.getByRole('button', { name: TEXTS.bookmark.folder.createSubmit }).click();
    await expect(nameInput).toBeHidden();
    await expect(dialog.getByRole('button', { name: /^제주도 여행/ })).toBeVisible();
    expect(createdNames).toEqual(['제주도 여행']);
  });

  // 화면을 덮는 키보드(Android Chrome 기본값)는 화면 높이를 그대로 두고 visualViewport만 줄인다. 내려가면 시트와 목록이
  // 줄어들어, 키보드가 떠 있을 때 미리 스크롤하면 새 줄이 다시 가려진다
  test('화면을 덮는 키보드가 내려간 뒤에도 새로 만든 폴더가 화면에 보인다', async ({ page }) => {
    const dialog = page.getByRole('dialog');
    const setVisibleHeight = (height: number) =>
      page.evaluate((next) => {
        Object.defineProperty(window.visualViewport, 'height', { value: next, configurable: true });
        window.visualViewport?.dispatchEvent(new Event('resize'));
      }, height);

    // 마지막 폴더가 화면 밖이어야 이 테스트가 뜻이 있다
    await expect(dialog.getByText('커리어', { exact: true })).not.toBeInViewport();
    await dialog.getByRole('button', { name: TEXTS.bookmark.folder.create, exact: true }).click();
    await setVisibleHeight(PHONE_WITH_KEYBOARD.height);
    await expect.poll(() => dialogHeight(page)).toBe(PHONE.height - SHEET_TOP_GAP);
    await dialog.getByPlaceholder(TEXTS.bookmark.folder.namePlaceholder).fill('제주도');
    await dialog.getByRole('button', { name: TEXTS.bookmark.folder.createSubmit }).click();

    // 새 줄이 목록에 나타난 다음에 키보드가 내려간다
    const createdRow = dialog.getByRole('button', { name: /^제주도/ });

    await expect(createdRow).toBeAttached();
    await setVisibleHeight(PHONE.height);
    await expect.poll(() => dialogHeight(page)).toBe(PHONE.height * SHEET_HEIGHT_RATIO);
    await expect(createdRow).toBeInViewport({ ratio: 0.99 });
    // 폰에서는 알림이 화면 아래에 떠 이 줄을 가리므로 띄우지 않는다(docs/BOOKMARK.md §5 "새 폴더를 만든 뒤")
    expect(await page.getByText('제주도 폴더를 만들었어요.').count()).toBe(0);
  });
});
