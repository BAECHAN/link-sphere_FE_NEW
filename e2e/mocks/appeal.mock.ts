import type { Page } from '@playwright/test';
import type { Appeal, CreateAppealRequest, HideReason } from '@/entities/appeal/model/appeal.dto';
import { mockPostAppeal } from '@/mocks/fixtures/appeal.fixtures';
import { mockPost, mockPostListResponse } from '@/mocks/fixtures/post.fixtures';
import { ENDPOINTS } from './endpoints';
import { isApiPath } from './route-match';
import { wrapResponse } from './wrap-response';

/** GET·POST /appeal을 서버처럼 기억하며 답한다. 받은 요청 본문을 순서대로 담아 돌려준다 */
export async function mockAppeals(
  page: Page,
  initial: Appeal[] = [mockPostAppeal]
): Promise<CreateAppealRequest[]> {
  const sent: CreateAppealRequest[] = [];
  let appeals = initial;

  await page.route(
    (url) => isApiPath(url, ENDPOINTS.appeal),
    (route) => {
      if (route.request().method() === 'GET') {
        return route.fulfill({ json: wrapResponse(appeals) });
      }

      const body = route.request().postDataJSON() as CreateAppealRequest;

      sent.push(body);
      appeals = appeals.map((appeal) =>
        appeal.targetId === body.targetId
          ? { ...appeal, appealedAt: '2026-12-29T03:00:00Z' }
          : appeal
      );

      return route.fulfill({ json: wrapResponse(null) });
    }
  );

  return sent;
}

/** 목록과 상세의 글을 운영자가 숨긴 내 글로 바꾼다 */
export async function mockHiddenPost(page: Page, hiddenReason: HideReason = 'SPAM') {
  const post = { ...mockPost, hiddenReason };

  await page.route(
    (url) => isApiPath(url, ENDPOINTS.post.base),
    (route) => route.fulfill({ json: wrapResponse({ ...mockPostListResponse, content: [post] }) })
  );
  await page.route(
    (url) => isApiPath(url, `/post/${mockPost.id}`),
    (route) => route.fulfill({ json: wrapResponse(post) })
  );
}
