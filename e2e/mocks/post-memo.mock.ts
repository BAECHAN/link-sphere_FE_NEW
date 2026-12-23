import type { Page } from '@playwright/test';
import type { Post } from '@/entities/post/model/post.schema';
import type { BookmarkFolder } from '@/entities/bookmark/folder/model/bookmark-folder.schema';
import { mockOtherAccount } from '@/mocks/fixtures/account.fixtures';
import { mockBookmarkFolder } from '@/mocks/fixtures/bookmark-folder.fixtures';
import { mockPost, mockPostListResponse } from '@/mocks/fixtures/post.fixtures';
import { ENDPOINTS } from './endpoints';
import { isApiPath } from './route-match';
import { wrapResponse } from './wrap-response';

/** 남이 등록한 글 - 메모는 남의 글에도 적는다 */
const othersPost: Post = {
  ...mockPost,
  author: { id: mockOtherAccount.id, nickname: mockOtherAccount.nickname, image: undefined },
};

/**
 * PUT /post/:id/memo와 그 메모를 돌려주는 목록·상세. 저장 뒤 앱이 목록을 다시 받으므로(useUpdatePostMemoMutation) 적은 메모를
 * 기억해야 한다 - 고정값이면 방금 저장한 메모가 재조회로 사라진 것처럼 보인다.
 *
 * `failNext()`를 부르면 다음 저장 한 번만 500으로 답한다. `bodies`는 받은 요청 본문을 순서대로 담는다.
 */
export async function mockPostMemo(
  page: Page,
  {
    memo = null,
    folder = mockBookmarkFolder,
  }: { memo?: string | null; folder?: BookmarkFolder } = {}
) {
  const state = { memo, isBookmarked: false };
  const bodies: unknown[] = [];
  let shouldFail = false;

  const currentPost = (): Post => ({
    ...othersPost,
    memo: state.memo,
    userInteractions: {
      ...othersPost.userInteractions,
      isBookmarked: state.isBookmarked,
      bookmarkFolderIds: state.isBookmarked ? [folder.id] : [],
    },
  });

  await page.route(
    (url) => isApiPath(url, ENDPOINTS.post.base),
    (route) =>
      route.fulfill({ json: wrapResponse({ ...mockPostListResponse, content: [currentPost()] }) })
  );
  await page.route(
    (url) => isApiPath(url, `/post/${mockPost.id}`),
    (route) => route.fulfill({ json: wrapResponse(currentPost()) })
  );
  await page.route(
    (url) => isApiPath(url, `/post/${mockPost.id}/memo`),
    (route) => {
      const body = route.request().postDataJSON() as { memo: string };

      bodies.push(body);

      if (shouldFail) {
        shouldFail = false;

        return route.fulfill({ status: 500, json: { message: 'injected' } });
      }

      state.memo = body.memo.trim() || null;

      return route.fulfill({ json: wrapResponse({ memo: state.memo }) });
    }
  );
  await page.route(
    (url) => isApiPath(url, ENDPOINTS.bookmark.folders),
    (route) => route.fulfill({ json: wrapResponse({ folders: [folder], uncategorizedCount: 0 }) })
  );
  await page.route(
    (url) => isApiPath(url, ENDPOINTS.bookmark.postFolder(mockPost.id, folder.id)),
    (route) => {
      state.isBookmarked = true;

      return route.fulfill({
        json: wrapResponse({ postId: mockPost.id, isBookmarked: true, folderIds: [folder.id] }),
      });
    }
  );

  return {
    bodies,
    failNext: () => {
      shouldFail = true;
    },
  };
}
