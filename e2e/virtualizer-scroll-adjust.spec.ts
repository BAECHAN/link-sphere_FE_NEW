import { test, expect, type Page } from '@playwright/test';
import { installCatchAll } from './mocks/catch-all';
import { mockCategoryOptions } from './mocks/common.mock';
import { isApiPath } from './mocks/route-match';
import { wrapResponse } from './mocks/wrap-response';
import { ENDPOINTS } from './mocks/endpoints';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import type { Post, PostListResponse } from '@/entities/post/model/post.schema';

// useWindowGridVirtualizer.ts의 스크롤 보정 두 가지를 본다.
// - ⌘B 테스트 세 개와 폰 눕히기 테스트 세 개: 열 수가 바뀌어도 상단바 아래 첫 행의 카드를 같은 화면 높이에
//   다시 놓는 앵커(update()·앵커 이펙트·measureRow, 근거 docs/DECISIONS.md 2026-10-28)
// - 늦은 높이 변화 테스트: shouldAdjustScrollOnItemResize 가드("캐시된 스크롤 위치가 실제와 한 화면
//   넘게 벌어졌으면 보정 생략", #261)가 정상 보정까지 막지 않는지
// 앵커 테스트는 모두 글만 있는 정해 둔 행(18~23번)에서 시작한다. 사진 있는 행에서 시작하면 앱에 남아 있는
// 밀림에 걸려 가끔 실패했다 - 그래서 이 테스트는 그 밀림을 보지 못한다(docs/E2E-FLAKY.md §9.8).
// 직접 확인한 변이(한 번씩 누르는 ⌘B 두 테스트, 2027-01-02, 각 10회):
// - 행을 화면 꼭대기에 붙이면 20/20 실패(136px — 상단바 아래 변 64에서 200px 위, 즉 -136에 있던 행을
//   0에 붙였다), 잘린 위치만 무시하면 20/20 실패(200px)
// - 상단바 높이만 빼지 않으면: 통과한다 — 200px 잘린 이 행은 화면 꼭대기에도 걸쳐 있어 같은 행이 골라진다
// - 앵커 이펙트를 빼면: 1200 10/10 실패(306px), 800 10/10 실패(앵커 카드가 화면 밖으로)
// - measureRow를 빼면(열 수가 바뀌는 프레임의 측정이 캐시에 남음): 통과한다. 2026-10-28에는 800 테스트가
//   10/10 잡았지만 지금은 시작 행을 정하기 전의 테스트로도 1/20이다. useWindowGridVirtualizer.test.ts가 본다
// 폰 눕히기와 거듭 누르기 테스트의 변이(2027-01-02):
// - resize 이벤트로 목록 위치를 다시 재면: 768px 미만 테스트 10/10 실패(38px)
// - 행 간격을 폭마다 다르게(12px↔16px) 하면: 768px 이상 테스트 10/10 실패(73~76px)
// - 지난번 기준 카드를 이어 쓰지 않으면: 오른쪽 카드 테스트 5/5 실패(314px), 거듭 누르기 5/5 실패(332px)
// 늦은 높이 변화 테스트의 변이(2026-10-28, 각 10회):
// - 가드가 항상 보정을 생략하게 바꾸면: 늦은 높이 변화 테스트 10/10 실패(216px 밀림). ⌘B 두 테스트는
//   통과한다 — measureRow 뒤로는 앵커가 재측정 보정에 기대지 않는다(그 전엔 ⌘B도 8/10 실패)
// - 가드를 빼면(라이브러리 기본 판정만): 셋 다 통과 — 현행 가드는 이 경로들에서 발동하지 않는다
// 수치와 튕김 스크롤 계측은 docs/FE-ARCHITECTURE.md §25.

const POST_COUNT = 60;

/**
 * 앵커 테스트가 따로 정하지 않으면 시작하는 행의 첫 카드. 글만 있는 블록(18~23번)의 첫 글이라 1·2·3열 어디서나 행의 첫 카드다.
 * 휠로 내린 자리에서 바로 시작하면 부하에 따라 멈추는 행이 달라지고, 사진 있는 행에 걸리면 앱에 남아 있는
 * 밀림(브라우저 스크롤 앵커링, docs/FE-ARCHITECTURE.md §25 "남은 한계")으로 가끔만 실패했다
 * (docs/E2E-FLAKY.md §9.8).
 */
const ANCHOR_POST_INDEX = 18;

const PHONE_PORTRAIT = { width: 390, height: 844 };

function adjustPostTitle(index: number): string {
  return `Adjust post ${String(index).padStart(3, '0')}`;
}

/**
 * 6개씩 묶어 썸네일 있는 블록과 없는 블록을 번갈아 둔다 — 2열이든 3열이든 행 높이가
 * 추정치(post-card-grid.const.ts의 610/590)와 다르고 행끼리도 달라야 가상화 보정이 실제로 일어난다.
 * 썸네일 박스는 aspect-video로 로드 전부터 자리를 잡으므로(link-thumbnail.tsx) 이미지를 막아
 * 대체 박스가 떠도 높이는 같다.
 */
async function mockVariedHeightPosts(page: Page): Promise<void> {
  const content: Post[] = Array.from({ length: POST_COUNT }, (_, index) => ({
    ...mockPost,
    id: `adjust-post-${index}`,
    title: adjustPostTitle(index),
    ogImage: Math.floor(index / 6) % 2 === 0 ? `/e2e-og/${index}.png` : null,
  }));

  const body: PostListResponse = {
    content,
    nextCursor: null,
  };

  await page.route('**/e2e-og/**', (route) => route.abort());
  await page.route(
    (url) => isApiPath(url, ENDPOINTS.post.base),
    (route) => route.fulfill({ json: wrapResponse(body) })
  );
}

interface RowBox {
  index: number;
  top: number;
  bottom: number;
  titles: string[];
}

/** 렌더된 가상 행(PostList.tsx의 data-index 행)의 뷰포트 기준 위치와 카드 제목 목록 */
async function readRows(page: Page): Promise<RowBox[]> {
  return page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLElement>('[data-index]'))
      .map((row) => {
        const rect = row.getBoundingClientRect();
        const titles = Array.from(row.querySelectorAll('a'))
          .map((link) => link.textContent?.trim() ?? '')
          .filter((text) => text.startsWith('Adjust post'));

        return { index: Number(row.dataset.index), top: rect.top, bottom: rect.bottom, titles };
      })
      .sort((a, b) => a.index - b.index)
  );
}

/** sticky 상단바의 아래 변(뷰포트 기준) — 그 위의 행은 상단바에 가려 사용자에게 안 보인다 */
async function readNavbarBottom(page: Page): Promise<number> {
  return page.evaluate(() => document.querySelector('nav.sticky')!.getBoundingClientRect().bottom);
}

/** 상단바 아래 첫 줄에 걸친 행 — useWindowGridVirtualizer가 열 수 변경 때 앵커로 잡는 행과 같다 */
async function readTopRow(page: Page): Promise<RowBox> {
  const navbarBottom = await readNavbarBottom(page);
  const rows = await readRows(page);
  const top = rows.find((row) => row.top <= navbarBottom && row.bottom > navbarBottom);

  expect(top, '상단바 아래 첫 줄에 걸친 행이 있어야 한다').toBeDefined();

  return top!;
}

/**
 * postIndex번 글로 시작하는 행을 윗변이 상단바 아래 변보다 cut px 위에 오도록(잘려 보이게) 스크롤한다.
 * 그 행이 아직 렌더되지 않았으면 그쪽으로 한 화면씩 옮겨 가며 찾는다.
 */
async function scrollRowUnderNavbar(page: Page, postIndex: number, cut: number): Promise<void> {
  const navbarBottom = await readNavbarBottom(page);
  const columns = await countColumns(page);

  await expect
    .poll(
      async () => {
        const rows = await readRows(page);
        const target = rows.find((row) => row.titles[0] === adjustPostTitle(postIndex));

        if (target) {
          const distance = target.top - (navbarBottom - cut);

          await page.evaluate((delta) => window.scrollBy(0, delta), distance);

          return Math.abs(distance);
        }

        const isAbove = postIndex / columns < rows[0]!.index;

        await page.evaluate(
          (direction) => window.scrollBy(0, direction * window.innerHeight),
          isAbove ? -1 : 1
        );

        return Infinity;
      },
      {
        message: `${adjustPostTitle(postIndex)} 행을 상단바 뒤로 ${cut}px 넣는다`,
        // 폰 1열에서는 열 화면 넘게 내려가야 해, 기본 간격(뒤로 갈수록 1초)이면 제한 시간을 넘는다
        intervals: [100],
      }
    )
    .toBeLessThanOrEqual(1);
  await waitForScrollSettled(page);
}

async function countColumns(page: Page): Promise<number> {
  return page.evaluate(() => {
    const grid = document.querySelector<HTMLElement>(
      '[data-index] > [style*="grid-template-columns"]'
    );

    return grid ? getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length : 0;
  });
}

/** scrollY가 300ms 동안 변하지 않을 때까지 — scrollToIndex의 rAF 재조정이 끝났다는 신호로 쓴다 */
async function waitForScrollSettled(page: Page): Promise<void> {
  let previous = -1;

  await expect
    .poll(
      async () => {
        const current = await page.evaluate(() => window.scrollY);
        const settled = current === previous;

        previous = current;

        return settled;
      },
      { intervals: [300] }
    )
    .toBe(true);
}

interface ColumnChange {
  direction: string;
  /** 열 수를 바꾸는 동작 */
  run: () => Promise<void>;
  /** 앵커 행이 움직여도 되는 거리(px). 기본 2px는 서브픽셀 반올림 여유다 */
  tolerance?: number;
}

/**
 * postIndex번 글로 시작하는 행의 윗부분이 상단바 뒤로 200px 들어간(잘려 보이는) 상태에서 열 수를 차례로
 * 바꾸고, 그때마다 그 글이 바꾸기 전과 같은 뷰포트 높이에 있는지 본다 — 잘린 만큼의 위치까지 지키는지를
 * 함께 본다.
 */
async function expectAnchorKeptAcrossColumnChange(
  page: Page,
  changes: ColumnChange[],
  postIndex = ANCHOR_POST_INDEX
): Promise<void> {
  const anchorTitle = adjustPostTitle(postIndex);

  await scrollRowUnderNavbar(page, postIndex, 200);

  for (const { direction, run, tolerance = 2 } of changes) {
    const columnsBefore = await countColumns(page);
    const anchor = await readTopRow(page);

    expect(anchor.titles, `${direction}: 바꾸기 전 맨 윗줄`).toContain(anchorTitle);

    await run();
    await expect.poll(() => countColumns(page), { message: direction }).not.toBe(columnsBefore);
    await waitForScrollSettled(page);

    const rows = await readRows(page);
    const anchorRow = rows.find((row) => row.titles.includes(anchorTitle));

    expect(anchorRow, `${direction}: 앵커 카드(${anchorTitle})가 렌더돼 있어야 한다`).toBeDefined();
    // 앵커 카드가 든 새 행을 바꾸기 전 행과 같은 뷰포트 높이에 둔다(scrollToIndex + scrollPaddingStart)
    expect(
      Math.abs(anchorRow!.top - anchor.top),
      `${direction}: 앵커 행 top 이동량(px)`
    ).toBeLessThanOrEqual(tolerance);
  }
}

function pressSidebarToggle(page: Page, direction: string): ColumnChange {
  return { direction, run: () => page.keyboard.press('Control+b') };
}

function rotateTo(
  page: Page,
  direction: string,
  size: { width: number; height: number },
  tolerance?: number
): ColumnChange {
  return { direction, run: () => page.setViewportSize(size), tolerance };
}

/** 제목 링크만 — 썸네일 링크도 이미지 alt(제목)가 이름에 들어가 부분 일치로는 두 개가 잡힌다 */
function firstCardLink(page: Page) {
  return page.getByRole('link', { name: adjustPostTitle(0), exact: true });
}

async function scrollDown(page: Page, minScrollY: number): Promise<void> {
  // 카드 위에 마우스가 있으면 hover 효과(-translate-y-0.5)와 상세 prefetch가 섞인다 — 스크롤할
  // 수 없는 사이드바 위에서 휠을 굴리면 window로 전달된다.
  await page.mouse.move(100, 700);
  await expect
    .poll(
      async () => {
        await page.mouse.wheel(0, 900);

        return page.evaluate(() => window.scrollY);
      },
      { intervals: [200] }
    )
    .toBeGreaterThan(minScrollY);
  await waitForScrollSettled(page);
}

test.describe('가상 스크롤 보정 가드가 정상 보정을 막지 않는다', () => {
  test.beforeEach(async ({ page }) => {
    await installCatchAll(page);
    await mockCategoryOptions(page);
    await mockVariedHeightPosts(page);
  });

  test('⌘B로 열 수가 바뀌어도 상단바 아래 첫 행의 카드가 화면의 같은 높이에 남는다', async ({
    page,
  }) => {
    // 1200px는 사이드바가 펼쳐져 있으면 2열, 접히면 3열이 되는 실측 경계다
    // (post-card-footer-layout.spec.ts와 같은 값). 앵커 스크롤은 한 화면 넘게 움직여(2열→3열에서
    // 직접 측정 1502px) 가드 조건이 성립할 수 있는 경로다.
    await page.setViewportSize({ width: 1200, height: 900 });
    await page.goto('/post');
    await expect(firstCardLink(page)).toBeVisible();

    await scrollDown(page, 2700);
    await expectAnchorKeptAcrossColumnChange(page, [
      pressSidebarToggle(page, '접기'),
      pressSidebarToggle(page, '펴기'),
    ]);
  });

  test('800px(세로 태블릿)에서 레일을 펼쳐 2열이 1열이 돼도 보던 카드가 같은 높이에 남는다', async ({
    page,
  }) => {
    // 800px는 레일(80px)이면 2열, 펼치면(240px) 1열이다(post-card-footer-layout.spec.ts와 같은 값).
    // 1열이 되면 행 하나가 카드 하나라 행 높이 차이가 가장 크다 — 상단바를 빼지 않고 앵커를 잡던
    // 때는 보던 카드가 720px 아래로 밀렸다(직접 측정)
    await page.setViewportSize({ width: 800, height: 1280 });
    await page.goto('/post');
    await expect(firstCardLink(page)).toBeVisible();

    await scrollDown(page, 2700);
    await expectAnchorKeptAcrossColumnChange(page, [
      pressSidebarToggle(page, '펴기'),
      pressSidebarToggle(page, '접기'),
    ]);
  });

  test('폰을 눕혔다 세워도 보던 카드가 같은 높이에 남는다 (눕힌 폭이 768px 미만)', async ({
    page,
  }) => {
    // 눕히면 필터 칩이 한 줄로 펴져 목록이 위로 올라온다. 보던 카드의 위치를 기억하기 전에 목록 위치를 다시
    // 재면 그만큼(38px, 직접 측정) 어긋난다
    await page.setViewportSize(PHONE_PORTRAIT);
    await page.goto('/post');
    await expect(firstCardLink(page)).toBeVisible();

    await expectAnchorKeptAcrossColumnChange(page, [
      rotateTo(page, '눕히기', { width: 750, height: 342 }),
      rotateTo(page, '세우기', PHONE_PORTRAIT),
    ]);
  });

  test('폰을 눕혔다 세우면, 눕혔을 때 오른쪽에 놓인 카드도 같은 높이로 돌아온다', async ({
    page,
  }) => {
    // 19번은 눕히면 [18, 19] 행의 오른쪽 카드가 된다. 그때마다 행의 첫 카드를 새 기준으로 삼으면 세웠을 때
    // 18번이 그 자리에 오고 19번은 카드 한 장만큼 아래로 간다
    await page.setViewportSize(PHONE_PORTRAIT);
    await page.goto('/post');
    await expect(firstCardLink(page)).toBeVisible();

    await expectAnchorKeptAcrossColumnChange(
      page,
      [
        rotateTo(page, '눕히기', { width: 750, height: 342 }),
        rotateTo(page, '세우기', PHONE_PORTRAIT),
      ],
      19
    );
  });

  test('⌘B를 거듭 눌러도 보던 카드가 내려가지 않는다', async ({ page }) => {
    // 22번은 2열에서 행의 첫 카드지만 3열에서는 [21, 22, 23]의 가운데다. 누를 때마다 행의 첫 카드를 새 기준으로
    // 삼으면 두 번 접었다 펴는 동안 두 행만큼 내려간다(20 → 684px, 직접 측정)
    await page.setViewportSize({ width: 1200, height: 900 });
    await page.goto('/post');
    await expect(firstCardLink(page)).toBeVisible();

    await scrollDown(page, 2700);
    await expectAnchorKeptAcrossColumnChange(
      page,
      ['접기', '펴기', '다시 접기', '다시 펴기'].map((direction) =>
        pressSidebarToggle(page, direction)
      ),
      22
    );
  });

  test('폰을 눕혔다 세워도 보던 카드가 같은 높이에 남는다 (눕힌 폭이 768px 이상)', async ({
    page,
  }) => {
    // 768px을 넘나들 때 행 간격까지 바뀌면 위에 있는 행 수만큼 쌓여 어긋난다 — 간격이 12px↔16px이던 때
    // 60번째 글에서 258px, 110번째 글은 화면 밖이었다(직접 측정). 필터 칩 크기가 전환되는 동안 목록이 0~8px 더
    // 움직여 허용치를 20px로 둔다
    await page.setViewportSize(PHONE_PORTRAIT);
    await page.goto('/post');
    await expect(firstCardLink(page)).toBeVisible();

    await expectAnchorKeptAcrossColumnChange(page, [
      rotateTo(page, '눕히기', { width: 844, height: 390 }, 20),
      rotateTo(page, '세우기', PHONE_PORTRAIT, 20),
    ]);
  });

  test('화면 위쪽 행의 높이가 늦게 바뀌어도 보던 카드 위치가 그대로다', async ({ page }) => {
    await page.setViewportSize({ width: 1200, height: 900 });
    await page.goto('/post');
    await expect(firstCardLink(page)).toBeVisible();

    await scrollDown(page, 2700);

    const rows = await readRows(page);
    const above = rows.filter((row) => row.bottom <= 0).at(-1);
    const reference = rows.find((row) => row.top >= 0);

    expect(above, '오버스캔으로 렌더된, 화면보다 위에 있는 행').toBeDefined();
    expect(reference, '화면 안에서 온전히 보이는 첫 행').toBeDefined();

    // 웹폰트(Pretendard dynamic subset, font-display: swap) 교체로 제목 줄 수가 바뀌는 상황을
    // 결정적으로 흉내 낸다 — 위쪽 행의 첫 카드 높이를 늘리면 그 행을 관찰하는 ResizeObserver가
    // 재측정(resizeItem)을 일으킨다. 썸네일은 aspect-video로 자리를 잡아 늦게 와도 높이가 안 바뀐다.
    await page.evaluate((index) => {
      const card = document.querySelector<HTMLElement>(`[data-index="${index}"] > div > div`);

      card!.style.paddingBottom = '240px';
    }, above!.index);

    // 높이를 늘린 직후엔 아래 행들이 아직 옛 translateY라 위쪽 행과 겹친다 — 가상화가 재측정해
    // 아래 행들을 다시 배치해야 겹침이 풀린다. 그 전에 단언하면 보정 여부와 무관하게 통과해 버린다.
    await expect
      .poll(async () => {
        const after = await readRows(page);
        const grown = after.find((row) => row.index === above!.index);
        const next = after.find((row) => row.index === above!.index + 1);

        return grown && next ? next.top - grown.bottom : -1;
      })
      .toBeGreaterThanOrEqual(0);

    const after = await readRows(page);
    const referenceAfter = after.find((row) => row.index === reference!.index);

    expect(
      Math.abs(referenceAfter!.top - reference!.top),
      '보던 행의 이동량(px)'
    ).toBeLessThanOrEqual(1);
  });
});
