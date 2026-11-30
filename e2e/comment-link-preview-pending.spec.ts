import { test, expect } from './fixtures/auth.fixture';
import { installCatchAll } from './mocks/catch-all';
import { mockAuthRefresh } from './mocks/auth.mock';
import { mockAccountQuery } from './mocks/account.mock';
import { mockCategoryOptions } from './mocks/common.mock';
import { wrapResponse } from './mocks/wrap-response';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { mockComment } from '@/mocks/fixtures/comment.fixtures';
import type { Comment } from '@/entities/comment/model/comment.schema';
import { TEXTS } from '@/shared/config/texts';

const LINK_URL = 'https://react.dev/learn/you-might-not-need-an-effect';
const CRAWLED_TITLE = 'You Might Not Need an Effect – React';
const OG_IMAGE = 'https://og.example.test/thumb.svg';
const OG_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675"><rect width="1200" height="675" fill="#087ea4"/></svg>';
const CONTENT = `이 글 참고하세요 ${LINK_URL}`;

function linkComment(linkMetadata: NonNullable<Comment['linkMetadata']>): Comment {
  return { ...mockComment, id: 'comment-link', content: CONTENT, linkMetadata };
}

// 등록 응답과 첫 다시 받기: 서버가 아직 크롤링 중이다(제목 자리에 주소, 썸네일 없음)
const PENDING = linkComment({
  url: LINK_URL,
  title: LINK_URL,
  description: null,
  ogImage: null,
  isPending: true,
});
const CRAWLED = linkComment({
  url: LINK_URL,
  title: CRAWLED_TITLE,
  description: 'Effects are an escape hatch from the React paradigm.',
  ogImage: OG_IMAGE,
  isPending: false,
});

test.describe('댓글 링크 카드 — 크롤링이 끝나면 스스로 채워진다', () => {
  test('링크 댓글을 등록하면 새로고침 없이 썸네일이 뜨고, 그 뒤에는 목록을 다시 받지 않는다', async ({
    page,
  }) => {
    test.setTimeout(60_000);
    let created = false;
    let listGets = 0;

    await installCatchAll(page);
    await mockAuthRefresh(page);
    await mockAccountQuery(page);
    await mockCategoryOptions(page);
    await page.route(OG_IMAGE, (route) =>
      route.fulfill({ contentType: 'image/svg+xml', body: OG_SVG })
    );
    await page.route(
      (url) => /^\/api\/post\/[^/]+$/.test(url.pathname),
      (route) =>
        route.fulfill({
          json: wrapResponse({
            ...mockPost,
            stats: { ...mockPost.stats, commentCount: created ? 1 : 0 },
          }),
        })
    );
    await page.route(
      (url) => /^\/api\/post\/[^/]+\/comment$/.test(url.pathname),
      (route) => {
        if (route.request().method() === 'POST') {
          created = true;

          return route.fulfill({ status: 201, json: wrapResponse(PENDING) });
        }

        listGets += 1;

        if (!created) {
          return route.fulfill({ json: wrapResponse([]) });
        }

        // 등록 뒤 첫 다시 받기(2번째 조회)까지는 크롤링 중, 그다음부터 채워진 값
        return route.fulfill({ json: wrapResponse([listGets <= 2 ? PENDING : CRAWLED]) });
      }
    );

    await page.goto(`/post/${mockPost.id}`);
    await expect(page.getByRole('heading', { level: 3, name: mockPost.title })).toBeVisible();
    expect(listGets).toBe(1);

    // 새로고침하면 사라지는 표식 - 끝까지 남아 있으면 같은 문서에서 채워진 것이다
    await page.evaluate(() => {
      (window as unknown as { __sameDocument?: boolean }).__sameDocument = true;
    });

    await page.getByPlaceholder(TEXTS.comment.form.commentPlaceholder).fill(CONTENT);
    await page.getByRole('button', { name: TEXTS.comment.form.submitComment }).click();

    // 본문의 링크도 주소가 같아 카드는 "주소가 같고 주소 줄을 가진 링크"로 고른다
    const item = page.locator('#comment-comment-link');
    const card = item.locator(`a[href="${LINK_URL}"]`).filter({ has: page.locator('p') });
    const thumbnail = card.locator('img');
    // 크롤링 중에 썸네일이 올 자리를 잡아 두는 Skeleton(aria-hidden)
    const placeholder = card.locator('div[aria-hidden="true"]');

    await expect(card).toBeVisible();
    await expect(thumbnail).toHaveCount(0);
    await expect(placeholder).toBeVisible();
    await expect(card.getByText(CRAWLED_TITLE)).toHaveCount(0);

    // 등록 직후에는 목록을 다시 받지 않는다(기존 동작) - 다시 받기는 간격이 지난 뒤에 시작한다
    expect(listGets).toBe(1);

    // 이 스펙이 새 코드로 도는지도 여기서 갈린다 - 다시 받기가 없는 옛 코드는 썸네일이 끝내 뜨지 않는다
    await expect(thumbnail).toBeVisible({ timeout: 15_000 });
    await expect(placeholder).toHaveCount(0);
    await expect(card.getByText(CRAWLED_TITLE)).toBeVisible();
    expect(
      await page.evaluate(
        () => (window as unknown as { __sameDocument?: boolean }).__sameDocument === true
      )
    ).toBe(true);

    // 처음 1번 + 크롤링 중 응답 1번 + 채워진 응답 1번
    expect(listGets).toBe(3);

    // 간격(2초)이 두 번 넘게 지나도 더 묻지 않는다
    await page.waitForTimeout(5_000);
    expect(listGets).toBe(3);
  });
});
