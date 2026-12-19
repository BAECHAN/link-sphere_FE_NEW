import { expect, type Page } from '@playwright/test';
import { installCatchAll } from '../mocks/catch-all';
import { mockAuthRefresh } from '../mocks/auth.mock';
import { mockAccountQuery } from '../mocks/account.mock';
import { mockCategoryOptions } from '../mocks/common.mock';
import { mockPostList } from '../mocks/post.mock';
import { mockComments } from '../mocks/comment.mock';
import { wrapResponse } from '../mocks/wrap-response';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { mockComment } from '@/mocks/fixtures/comment.fixtures';
import { TEXTS } from '@/shared/config/texts';

// 이미지 확대 창 e2e(image-viewer-zoom.spec.ts·.mobile.spec.ts)가 함께 쓰는 준비와 읽기 도우미. 배율과 위치는 확대
// 라이브러리가 이미지를 감싼 요소의 transform으로 그리므로 그 값을 읽는다.

const IMAGE = 'https://example.com/zoom.png';

export async function mockDetailWithImageComment(page: Page) {
  await installCatchAll(page);
  await mockAuthRefresh(page);
  await mockAccountQuery(page);
  await mockCategoryOptions(page);
  await mockPostList(page);
  // 맨 위로 버튼이 나오게 300px 넘게 내릴 수 있는 길이로 만든다
  await page.route(
    (url) => /^\/api\/post\/[^/]+$/.test(url.pathname),
    (route) =>
      route.fulfill({
        json: wrapResponse({ ...mockPost, description: `${mockPost.description} `.repeat(80) }),
      })
  );
  await mockComments(page, [{ ...mockComment, content: `comment with image\n\n${IMAGE}` }]);
  await page.route(IMAGE, (route) =>
    route.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200"><rect width="1600" height="1200" fill="#4a90d9"/></svg>',
    })
  );
}

export async function openViewer(page: Page) {
  await page.goto(`/post/${mockPost.id}`);
  await page.getByRole('button', { name: TEXTS.ariaLabels.imageZoomAt(1) }).click();

  const viewer = page.getByRole('dialog');

  await expect(viewer.getByRole('img')).toBeVisible();

  return viewer;
}

/** 확대 라이브러리가 이미지를 감싼 요소에 건 transform의 배율과 위치 */
export async function readTransform(page: Page) {
  return page.locator('.react-transform-component').evaluate((node) => {
    const matrix = new DOMMatrix(getComputedStyle(node).transform);

    return { scale: matrix.a, x: matrix.e, y: matrix.f };
  });
}

export async function imageCenter(page: Page) {
  const box = await page.locator('.react-transform-component').boundingBox();

  if (!box) {
    throw new Error('image wrapper has no box');
  }

  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}
