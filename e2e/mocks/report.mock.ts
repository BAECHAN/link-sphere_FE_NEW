import type { Page } from '@playwright/test';
import type { CreateReportRequest, PendingReports } from '@/entities/report/model/report.dto';
import type { Post } from '@/entities/post/model/post.schema';
import { mockOtherAccount } from '@/mocks/fixtures/account.fixtures';
import { mockPost, mockPostListResponse } from '@/mocks/fixtures/post.fixtures';
import { ENDPOINTS } from './endpoints';
import { isApiPath } from './route-match';
import { wrapResponse } from './wrap-response';

/** 다른 회원이 쓴 글. 신고는 남의 글에만 할 수 있다 */
export const mockOthersPost: Post = {
  ...mockPost,
  author: { id: mockOtherAccount.id, nickname: mockOtherAccount.nickname, image: undefined },
};

/** 목록과 상세의 글을 다른 회원의 글로 바꾼다 */
export async function mockOthersPostPages(page: Page) {
  await page.route(
    (url) => isApiPath(url, ENDPOINTS.post.base),
    (route) =>
      route.fulfill({ json: wrapResponse({ ...mockPostListResponse, content: [mockOthersPost] }) })
  );
  await page.route(
    (url) => isApiPath(url, `/post/${mockPost.id}`),
    (route) => route.fulfill({ json: wrapResponse(mockOthersPost) })
  );
}

/** GET /report/pending과 POST /report를 서버처럼 기억하며 답한다. 받은 요청 본문을 순서대로 담아 돌려준다 */
export async function mockReports(page: Page): Promise<CreateReportRequest[]> {
  const sent: CreateReportRequest[] = [];

  await page.route(
    (url) => isApiPath(url, ENDPOINTS.report.pending),
    (route) =>
      route.fulfill({
        json: wrapResponse<PendingReports>({
          postIds: sent.filter((r) => r.targetType === 'POST').map((r) => r.targetId),
          commentIds: sent.filter((r) => r.targetType === 'COMMENT').map((r) => r.targetId),
        }),
      })
  );
  await page.route(
    (url) => isApiPath(url, ENDPOINTS.report.base),
    (route) => {
      sent.push(route.request().postDataJSON() as CreateReportRequest);

      return route.fulfill({ json: wrapResponse(null) });
    }
  );

  return sent;
}
