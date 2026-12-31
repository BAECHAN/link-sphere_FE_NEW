import type { Locator, Page } from '@playwright/test';
import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockHiddenPost } from './mocks/appeal.mock';
import { mockComments } from './mocks/comment.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { ENDPOINTS } from './mocks/endpoints';
import { mockRecordPostView } from './mocks/post.mock';
import { isApiPath } from './mocks/route-match';
import { wrapResponse } from './mocks/wrap-response';
import type { Post, PostListResponse } from '@/entities/post/model/post.schema';
import type { MyComment } from '@/entities/comment/model/comment.schema';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { TEXTS } from '@/shared/config/texts';

/** 카드 테두리 안쪽에서 내용까지의 거리(px). 2026-12-31 사용자 결정, docs/DESIGN-SYSTEM.md §5 */
const CARD_INSET = 16;
/** 제목은 작성자 사진보다 2px 안쪽에서 시작한다(PostCard.tsx의 pl-0.5) */
const TITLE_INSET = CARD_INSET + 2;

const SHORT_POST: Post = { ...mockPost, id: 'shape-short', title: 'Shape short post' };
const LONG_POST: Post = {
  ...mockPost,
  id: 'shape-long',
  title: 'Shape long post',
  description: 'A long description that fills three lines of the card. '.repeat(10),
  tags: Array.from({ length: 20 }, (_, index) => `long-tag-${index}`),
};

const MY_COMMENT: MyComment = {
  id: 'shape-comment',
  content: 'Shape comment',
  createdAt: '2026-10-02T00:00:00.000Z',
  postId: mockPost.id,
  postTitle: mockPost.title,
};

async function mockShapePosts(page: Page) {
  const body: PostListResponse = { content: [SHORT_POST, LONG_POST], nextCursor: null };

  await page.route(
    (url) => isApiPath(url, ENDPOINTS.post.base),
    (route) => route.fulfill({ json: wrapResponse(body) })
  );
}

async function mockMyComment(page: Page, comment: MyComment) {
  await page.route(
    (url) => isApiPath(url, '/comment/my'),
    (route) => route.fulfill({ json: wrapResponse({ content: [comment], nextCursor: null }) })
  );
}

function postCard(page: Page, title: string): Locator {
  return page
    .locator('div:has(> [data-slot="card-footer"])')
    .filter({ has: page.getByRole('heading', { name: title }) });
}

/** 카드 테두리 안쪽에서 첫 줄·제목·버튼 줄까지의 거리 */
async function measureInsets(card: Locator) {
  return card.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    const border = element.clientLeft;
    const firstLine = element
      .querySelector('[data-slot="card-header"] > *')!
      .getBoundingClientRect();
    const title = element.querySelector('h1, h2')!;
    const titleLeft =
      title.getBoundingClientRect().left + parseFloat(getComputedStyle(title).paddingLeft);
    const footer = element.querySelector('[data-slot="card-footer"]')!;
    const footerStart = footer.firstElementChild!.getBoundingClientRect();
    const footerEnd = footer.lastElementChild!.getBoundingClientRect();
    // 버튼 묶음마다 높이가 달라 가장 아래까지 내려온 것으로 잰다
    const footerBottom = Math.max(footerStart.bottom, footerEnd.bottom);

    return {
      top: Math.round(firstLine.top - rect.top - border),
      left: Math.round(firstLine.left - rect.left - border),
      title: Math.round(titleLeft - rect.left - border),
      footerLeft: Math.round(footerStart.left - rect.left - border),
      footerRight: Math.round(rect.right - border - footerEnd.right),
      bottom: Math.round(rect.bottom - border - footerBottom),
    };
  });
}

const ALL_CARD_INSETS = {
  top: CARD_INSET,
  left: CARD_INSET,
  title: TITLE_INSET,
  footerLeft: CARD_INSET,
  footerRight: CARD_INSET,
  bottom: CARD_INSET,
};

interface TitleStyle {
  fontSize: string;
  lineHeight: string;
  fontWeight: string;
}

/** 폰과 컴퓨터에서 함께 보는 글 카드·내 댓글 카드의 모양 */
export function describeCardShape(listTitle: TitleStyle) {
  test.describe('글 카드와 내 댓글 카드의 모양', () => {
    test.beforeEach(async ({ page }) => {
      await installCatchAll(page);
      await mockAuthRefresh(page);
      await mockAccountQuery(page);
      await mockCategoryOptions(page);
      await mockShapePosts(page);
    });

    test('카드 안쪽 여백이 사방으로 같다', async ({ page }) => {
      await page.goto('/post');

      const card = postCard(page, LONG_POST.title);

      await expect(card).toBeVisible();
      expect(await measureInsets(card)).toEqual(ALL_CARD_INSETS);
    });

    test('카드 제목의 글자 크기', async ({ page }) => {
      await page.goto('/post');

      const title = page.getByRole('heading', { name: SHORT_POST.title });

      await expect(title).toBeVisible();
      expect(
        await title.evaluate((element) => {
          const { fontSize, lineHeight, fontWeight } = getComputedStyle(element);

          return { fontSize, lineHeight, fontWeight };
        })
      ).toEqual(listTitle);
    });

    test('누를 수 없는 태그는 네모 라벨이고, 누를 수 있는 카테고리는 알약이다', async ({
      page,
    }) => {
      await page.goto('/post');

      const card = postCard(page, SHORT_POST.title);
      const tag = card.getByText('react', { exact: true });
      const category = card.getByRole('button', {
        name: TEXTS.ariaLabels.postCategoryFilterBy('Frontend'),
      });

      await expect(tag).toHaveCSS('border-radius', '6px');

      const { radius, height } = await category.evaluate((element) => ({
        radius: parseFloat(getComputedStyle(element.firstElementChild ?? element).borderRadius),
        height: element.getBoundingClientRect().height,
      }));

      expect(radius).toBeGreaterThanOrEqual(height / 2);
    });

    test('필터 칩을 켜고 꺼도 옆 칩이 움직이지 않는다', async ({ page }) => {
      await page.goto('/post');

      const chip = page.getByRole('button', { name: TEXTS.buttons.bookmarkOnly, exact: true });
      const nextChip = page.getByRole('button', { name: TEXTS.buttons.likedOnly, exact: true });
      const measure = async () => {
        // 칩은 모든 속성이 서서히 바뀌므로(transition-all) 다 바뀐 뒤에 잰다 - 바로 재면 늘 처음 폭이 나온다
        await chip.evaluate((element) =>
          Promise.all(element.getAnimations().map((animation) => animation.finished))
        );

        return {
          width: await chip.evaluate((element) => element.getBoundingClientRect().width),
          nextLeft: await nextChip.evaluate((element) => element.getBoundingClientRect().left),
        };
      };

      await expect(chip).toHaveAttribute('aria-pressed', 'false');

      const off = await measure();

      await chip.click();
      await expect(chip).toHaveAttribute('aria-pressed', 'true');
      expect(await measure()).toEqual(off);
    });

    test('숨긴 글의 띠는 카드 맨 위에 빈틈없이 붙고, 글자는 카드 글자와 줄이 맞는다', async ({
      page,
    }) => {
      await mockHiddenPost(page);
      await page.goto('/post');

      const card = postCard(page, mockPost.title);

      await expect(card.getByText(TEXTS.hiddenContent.onlyMe)).toBeVisible();
      expect(await measureHiddenBand(card)).toEqual({ top: 0, left: 0, right: 0, inset: 16 });
    });

    test('숨긴 글 화면의 안내도 카드 테두리에서 같은 만큼 떨어진다', async ({ page }) => {
      await mockHiddenPost(page);
      await mockComments(page, []);
      await mockRecordPostView(page);
      await page.goto(`/post/${mockPost.id}`);

      const card = postCard(page, mockPost.title);
      const notice = card.locator('[data-hidden-notice]');

      await expect(notice).toBeVisible();

      const gaps = await notice.evaluate((element) => {
        const box = element.getBoundingClientRect();
        const cardElement = element.parentElement!;
        const cardBox = cardElement.getBoundingClientRect();
        const border = cardElement.clientLeft;

        return {
          top: Math.round(box.top - cardBox.top - border),
          left: Math.round(box.left - cardBox.left - border),
          right: Math.round(cardBox.right - border - box.right),
        };
      });

      expect(gaps).toEqual({ top: CARD_INSET, left: CARD_INSET, right: CARD_INSET });
    });

    test('내 댓글 카드의 여백이 글 카드와 같고, 숨긴 댓글의 띠가 맨 위에 붙는다', async ({
      page,
    }) => {
      await mockMyComment(page, { ...MY_COMMENT, hiddenReason: 'SPAM' });
      await page.goto('/my/comments');

      const card = page
        .getByRole('link', { name: new RegExp(MY_COMMENT.content) })
        .locator('> div');

      await expect(card).toBeVisible();
      await expect(card).toHaveCSS('padding', `${CARD_INSET}px`);
      expect(await measureHiddenBand(card)).toEqual({ top: 0, left: 0, right: 0, inset: 16 });
    });
  });
}

/** 카드의 첫 자식인 띠가 테두리 안쪽에서 떨어진 거리와, 띠 안 아이콘이 시작하는 자리 */
async function measureHiddenBand(card: Locator) {
  return card.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    const border = element.clientLeft;
    const band = element.firstElementChild!;
    const bandRect = band.getBoundingClientRect();
    const icon = band.querySelector('svg')!.getBoundingClientRect();

    return {
      top: Math.round(bandRect.top - rect.top - border),
      left: Math.round(bandRect.left - rect.left - border),
      right: Math.round(rect.right - border - bandRect.right),
      inset: Math.round(icon.left - rect.left - border),
    };
  });
}

/** 한 줄에 카드가 둘 이상인 컴퓨터에서만 보는 것 - 짧은 카드도 버튼 줄이 맨 아래에 붙는다 */
export function describeFooterAtBottom() {
  test('같은 줄의 짧은 카드도 버튼 줄이 카드 맨 아래에 붙는다', async ({ page }) => {
    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await mockShapePosts(page);
    await page.goto('/post');

    const shortCard = postCard(page, SHORT_POST.title);
    const longCard = postCard(page, LONG_POST.title);

    await expect(longCard).toBeVisible();

    const shortBox = (await shortCard.boundingBox())!;
    const longBox = (await longCard.boundingBox())!;

    // 같은 줄이고 높이가 같다는 전제 - 이게 아니면 아래 단언이 뜻이 없다
    expect(shortBox.y).toBe(longBox.y);
    expect(shortBox.height).toBe(longBox.height);
    expect(await measureInsets(shortCard)).toEqual(ALL_CARD_INSETS);
  });
}
