import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, screen, waitFor, act } from '@testing-library/react';
import { http, HttpResponse, delay } from 'msw';
import { createElement, Suspense, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from 'react-error-boundary';
import { server } from '@/mocks/server';
import { API_BASE_URL, API_ENDPOINTS, IDEMPOTENCY_KEY_HEADER } from '@/shared/config/api';
// 전역 핸들러(mutationCache)가 붙은 실제 싱글턴이어야 안내가 몇 개 뜨는지 드러난다
// eslint-disable-next-line custom-query-rules/no-query-client-singleton-import
import { queryClient as appQueryClient } from '@/shared/lib/react-query/config/queryClient';
import { createQueryClientWithErrorToasts, createTestQueryClient } from '@/test/utils';
import { toast } from '@baechan/ui/lib/toast/toast';
import { TEXTS } from '@/shared/config/texts';
import { postKeys } from '@/entities/post/api/post.keys';
import { bookmarkFolderKeys } from '@/entities/bookmark/folder/api/bookmark-folder.keys';
import { commentKeys } from '@/entities/comment/api/comment.keys';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import type { Post, PostListResponse } from '@/entities/post/model/post.schema';
import type { BookmarkFolderListResponse } from '@/entities/bookmark/folder/model/bookmark-folder.schema';
import {
  prefetchPostDetail,
  recordPostView,
  useCreatePostMutation,
  useDeletePostMutation,
  usePostDetailQuery,
  usePrefetchPostDetail,
  useSuspensePostDetailQuery,
  useUpdatePostMemoMutation,
  useUpdatePostMutation,
  useUpdatePostVisibilityMutation,
} from '@/entities/post/api/post.queries';
import { shouldRetryQuery } from '@/shared/lib/react-query/config/retry-policy';
import { SERVER_ERROR_CODE } from '@/shared/config/error-code';
import { useAuthStore } from '@/shared/store/auth.store';
import { SessionExpiredError } from '@/shared/types/common.type';
import { AuthEpochUtil } from '@/shared/utils/auth-epoch.util';

const url = (endpoint: string) => `${API_BASE_URL}${endpoint}`;

// setQueryData로 캐시를 심고 나중에 getQueryData로 검증하므로 gcTime: Infinity가 필요하다
// (createTestQueryClient 참고).
let queryClient: QueryClient;

function Wrapper({ children }: { children: ReactNode }) {
  return createElement(QueryClientProvider, { client: queryClient }, children);
}

const POST_ID = mockPost.id;
const FOLDER_POSTS_KEY = bookmarkFolderKeys.posts('folder-uuid-1');

/** URL을 바꿔 저장했을 때 서버가 새 링크 기준으로 다시 만들어 돌려주는 응답 */
const updatedPost: Post = {
  ...mockPost,
  url: 'https://example.com/changed',
  title: 'Changed Title',
  description: 'Changed description',
};

describe('useUpdatePostMutation', () => {
  beforeEach(() => {
    queryClient = createTestQueryClient({ gcTime: Infinity });
    queryClient.setQueryData(postKeys.detail(POST_ID), mockPost);
    queryClient.setQueryData(FOLDER_POSTS_KEY, {
      pages: [{ content: [mockPost], nextCursor: null }],
      pageParams: [null],
    });
  });

  it('수정 성공 시 서버가 반환한 내용으로 post.detail 캐시를 교체한다', async () => {
    server.use(
      http.patch(url(`${API_ENDPOINTS.post.base}/${POST_ID}`), () =>
        HttpResponse.json({ status: 200, message: 'ok', data: updatedPost, timestamp: '' })
      )
    );

    const { result } = renderHook(() => useUpdatePostMutation(POST_ID), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ url: updatedPost.url, title: '', isPrivate: false });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const cached = queryClient.getQueryData<Post>(postKeys.detail(POST_ID));

    expect(cached?.url).toBe(updatedPost.url);
    expect(cached?.title).toBe(updatedPost.title);
  });

  it('수정 성공 시 북마크 폴더의 게시글 목록 캐시를 무효화한다', async () => {
    server.use(
      http.patch(url(`${API_ENDPOINTS.post.base}/${POST_ID}`), () =>
        HttpResponse.json({ status: 200, message: 'ok', data: updatedPost, timestamp: '' })
      )
    );

    expect(queryClient.getQueryState(FOLDER_POSTS_KEY)?.isInvalidated).toBe(false);

    const { result } = renderHook(() => useUpdatePostMutation(POST_ID), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ url: updatedPost.url, title: '', isPrivate: false });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    // 북마크 목록은 post 키와 별도 캐시라, 무효화되지 않으면 옛 내용이 그대로 보인다
    await waitFor(() =>
      expect(queryClient.getQueryState(FOLDER_POSTS_KEY)?.isInvalidated).toBe(true)
    );
  });
});

describe('useUpdatePostVisibilityMutation', () => {
  beforeEach(() => {
    queryClient = createTestQueryClient();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('비공개로 전환하면 postSetToPrivate 토스트가 정확히 1회 뜬다', async () => {
    server.use(
      http.patch(url(`${API_ENDPOINTS.post.base}/${POST_ID}/visibility`), () =>
        HttpResponse.json({
          status: 200,
          message: 'ok',
          data: { ...mockPost, isPrivate: true },
          timestamp: '',
        })
      )
    );
    const successSpy = vi.spyOn(toast, 'success');

    const { result } = renderHook(() => useUpdatePostVisibilityMutation(POST_ID), {
      wrapper: Wrapper,
    });

    act(() => {
      result.current.mutate({ postId: POST_ID, isPrivate: true });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(successSpy).toHaveBeenCalledTimes(1);
    expect(successSpy).toHaveBeenCalledWith(TEXTS.messages.success.postSetToPrivate);
  });

  it('전체 공개로 전환하면 postSetToPublic 토스트가 정확히 1회 뜬다', async () => {
    server.use(
      http.patch(url(`${API_ENDPOINTS.post.base}/${POST_ID}/visibility`), () =>
        HttpResponse.json({
          status: 200,
          message: 'ok',
          data: { ...mockPost, isPrivate: false },
          timestamp: '',
        })
      )
    );
    const successSpy = vi.spyOn(toast, 'success');

    const { result } = renderHook(() => useUpdatePostVisibilityMutation(POST_ID), {
      wrapper: Wrapper,
    });

    act(() => {
      result.current.mutate({ postId: POST_ID, isPrivate: false });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(successSpy).toHaveBeenCalledTimes(1);
    expect(successSpy).toHaveBeenCalledWith(TEXTS.messages.success.postSetToPublic);
  });

  it('실패하면 성공 토스트를 띄우지 않는다', async () => {
    server.use(
      http.patch(url(`${API_ENDPOINTS.post.base}/${POST_ID}/visibility`), () =>
        HttpResponse.json(
          { status: 500, code: 'INTERNAL_SERVER_ERROR', message: 'boom', timestamp: '' },
          { status: 500 }
        )
      )
    );
    const successSpy = vi.spyOn(toast, 'success');

    const { result } = renderHook(() => useUpdatePostVisibilityMutation(POST_ID), {
      wrapper: Wrapper,
    });

    act(() => {
      result.current.mutate({ postId: POST_ID, isPrivate: true });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(successSpy).not.toHaveBeenCalled();
  });

  // 실패하면 🔒가 요청 전 그대로라 토스트가 유일한 안내다 - 닫을 때까지 남아야 한다(docs/FE-ARCHITECTURE.md §14).
  // 전역 핸들러를 거치지 않으므로(manualErrorHandling) 두 번 뜨지 않는다 - error-toast.test.ts가 그 판정을 맡는다
  it.each([
    {
      cause: '서버 오류',
      status: 500,
      code: 'INTERNAL_SERVER_ERROR',
      message: TEXTS.messages.error.postVisibilityUpdateFailed,
      id: 'post-visibility-error',
    },
    {
      cause: '요청 한도 초과',
      status: 429,
      code: 'RATE_LIMIT_EXCEEDED',
      message: TEXTS.messages.error.rateLimited,
      id: 'error-rate-limited',
    },
  ])(
    '$cause로 실패하면 전역 핸들러와 같은 문구를 닫을 때까지 남는 토스트로 띄운다',
    async ({ status, code, message, id }) => {
      server.use(
        http.patch(url(`${API_ENDPOINTS.post.base}/${POST_ID}/visibility`), () =>
          HttpResponse.json({ status, code, message: 'boom', timestamp: '' }, { status })
        )
      );
      const errorSpy = vi.spyOn(toast, 'error');

      const { result } = renderHook(() => useUpdatePostVisibilityMutation(POST_ID), {
        wrapper: Wrapper,
      });

      act(() => {
        result.current.mutate({ postId: POST_ID, isPrivate: true });
      });

      await waitFor(() => expect(result.current.isError).toBe(true));

      expect(errorSpy).toHaveBeenCalledTimes(1);
      expect(errorSpy).toHaveBeenCalledWith(message, { id, duration: Infinity });
      expect(queryClient.getMutationCache().getAll()[0]?.meta).toEqual({
        manualErrorHandling: true,
      });
    }
  );

  it('로그인 만료로 끝나면 공개 설정 실패 토스트를 띄우지 않는다(안내는 만료 정리가 맡는다)', async () => {
    // 보호 경로의 만료는 무음 만료로 끝난다(account.queries.test.ts 선례)
    useAuthStore.getState().expireSession(`/post/${POST_ID}`);
    server.use(
      http.patch(url(`${API_ENDPOINTS.post.base}/${POST_ID}/visibility`), () =>
        HttpResponse.json(
          { status: 401, code: SERVER_ERROR_CODE.NOT_LOGGED_IN, message: '' },
          { status: 401 }
        )
      )
    );
    const errorSpy = vi.spyOn(toast, 'error');

    const { result } = renderHook(() => useUpdatePostVisibilityMutation(POST_ID), {
      wrapper: Wrapper,
    });

    act(() => {
      result.current.mutate({ postId: POST_ID, isPrivate: true });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.error).toBeInstanceOf(SessionExpiredError);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  // 가상 스크롤(PostList.tsx, BookmarkPostList.tsx)로 카드가 언마운트될 수 있어
  // entities mutation 레벨에서 토스트를 처리하기로 한 근거를 못 박는 회귀 가드.
  // widget hook의 mutate(vars, { onSuccess })였다면 언마운트 후 스킵됐을 것이다.
  it('컴포넌트가 언마운트된 뒤에도 성공 토스트가 뜬다', async () => {
    server.use(
      http.patch(url(`${API_ENDPOINTS.post.base}/${POST_ID}/visibility`), async () => {
        await delay(10);

        return HttpResponse.json({
          status: 200,
          message: 'ok',
          data: { ...mockPost, isPrivate: true },
          timestamp: '',
        });
      })
    );
    const successSpy = vi.spyOn(toast, 'success');

    const { result, unmount } = renderHook(() => useUpdatePostVisibilityMutation(POST_ID), {
      wrapper: Wrapper,
    });

    act(() => {
      result.current.mutate({ postId: POST_ID, isPrivate: true });
    });
    unmount();

    await waitFor(() =>
      expect(successSpy).toHaveBeenCalledWith(TEXTS.messages.success.postSetToPrivate)
    );
  });
});

describe('useUpdatePostMemoMutation', () => {
  const otherPost: Post = { ...mockPost, id: 'other-post', memo: '다른 글의 메모' };
  const listKey = postKeys.list({ search: '' });
  const memoUrl = url(`${API_ENDPOINTS.post.base}/${POST_ID}/memo`);

  const pageOf = (post: Post) => ({
    pages: [{ content: [otherPost, post], nextCursor: null }],
    pageParams: [null],
  });

  /** 상세, 피드 목록, 폴더별 글 목록에 실린 그 글의 메모 */
  const cachedMemos = () => {
    const memoIn = (key: readonly unknown[]) =>
      queryClient
        .getQueryData<{ pages: PostListResponse[] }>(key)
        ?.pages[0]?.content.find((post) => post.id === POST_ID)?.memo;

    return {
      detail: queryClient.getQueryData<Post>(postKeys.detail(POST_ID))?.memo,
      list: memoIn(listKey),
      folder: memoIn(FOLDER_POSTS_KEY),
    };
  };

  let sentBody: unknown;

  const seedMemo = (memo: string) => {
    queryClient.setQueryData(postKeys.detail(POST_ID), { ...mockPost, memo });
    queryClient.setQueryData(listKey, pageOf({ ...mockPost, memo }));
    queryClient.setQueryData(FOLDER_POSTS_KEY, pageOf({ ...mockPost, memo }));
  };

  const respondWithMemo = (memo: string | null) => {
    server.use(
      http.put(memoUrl, async ({ request }) => {
        sentBody = await request.json();

        return HttpResponse.json({ status: 200, message: 'ok', data: { memo }, timestamp: '' });
      })
    );
  };

  beforeEach(() => {
    vi.restoreAllMocks();
    sentBody = undefined;
    queryClient = createTestQueryClient({ gcTime: Infinity });
    seedMemo('옛 메모');
  });

  afterEach(() => {
    appQueryClient.clear();
  });

  it('저장하면 서버가 돌려준 메모가 상세, 목록, 폴더 목록에 바로 실린다', async () => {
    respondWithMemo('부모님 생신 때 갈 곳');

    const { result } = renderHook(() => useUpdatePostMemoMutation(POST_ID), { wrapper: Wrapper });

    await act(() => result.current.mutateAsync('  부모님 생신 때 갈 곳 '));

    expect(cachedMemos()).toEqual({
      detail: '부모님 생신 때 갈 곳',
      list: '부모님 생신 때 갈 곳',
      folder: '부모님 생신 때 갈 곳',
    });
    expect(
      queryClient.getQueryData<{ pages: PostListResponse[] }>(listKey)?.pages[0]?.content[0]
    ).toEqual(otherPost);
  });

  it('메모를 비우면 빈 글자를 그대로 보내고(null로 바꾸면 서버가 400을 준다) 화면에서도 사라진다', async () => {
    respondWithMemo(null);

    const { result } = renderHook(() => useUpdatePostMemoMutation(POST_ID), { wrapper: Wrapper });

    await act(() => result.current.mutateAsync(''));

    expect(sentBody).toEqual({ memo: '' });
    expect(cachedMemos()).toEqual({ detail: null, list: null, folder: null });
  });

  it('저장하면 메모로 찾은 검색 결과가 낡을 수 있어 목록과 폴더 목록을 다시 받게 한다', async () => {
    respondWithMemo('회식');

    const { result } = renderHook(() => useUpdatePostMemoMutation(POST_ID), { wrapper: Wrapper });

    await act(() => result.current.mutateAsync('회식'));

    expect(queryClient.getQueryState(listKey)?.isInvalidated).toBe(true);
    expect(queryClient.getQueryState(FOLDER_POSTS_KEY)?.isInvalidated).toBe(true);
  });

  it('실패하면 메모를 그대로 두고 실패 안내를 한 번만 띄운다', async () => {
    server.use(http.put(memoUrl, () => HttpResponse.json({ status: 500 }, { status: 500 })));
    // 실패 안내는 앱의 전역 핸들러가 띄운다 - 테스트용 클라이언트에는 그 핸들러가 없다
    queryClient = appQueryClient;
    seedMemo('옛 메모');
    const errorSpy = vi.spyOn(toast, 'error');

    const { result } = renderHook(() => useUpdatePostMemoMutation(POST_ID), { wrapper: Wrapper });

    await act(async () => {
      await result.current.mutateAsync('회식').catch(() => {});
    });

    expect(cachedMemos()).toEqual({ detail: '옛 메모', list: '옛 메모', folder: '옛 메모' });
    expect(errorSpy).toHaveBeenCalledTimes(1);
    expect(errorSpy.mock.calls[0]?.[0]).toBe(TEXTS.messages.error.postMemoSaveFailed);
  });
});

describe('useCreatePostMutation', () => {
  const newPost: Post = {
    ...mockPost,
    id: 'post-uuid-new',
    url: 'https://example.com/new-article',
    title: 'New Article',
  };

  const createPayload = {
    url: newPost.url,
    title: undefined,
    categoryIds: [],
    isPrivate: false,
    bookmark: false,
    folderIds: [],
  };

  beforeEach(() => {
    queryClient = createTestQueryClient({ gcTime: Infinity });
    server.use(
      http.post(url(API_ENDPOINTS.post.base), () =>
        HttpResponse.json({ status: 201, message: 'ok', data: newPost, timestamp: '' })
      )
    );
  });

  it('등록 요청에 Idempotency-Key를 싣고, 성공하면 다음 등록은 새 키를 쓴다', async () => {
    const received: (string | null)[] = [];

    server.use(
      http.post(url(API_ENDPOINTS.post.base), ({ request }) => {
        received.push(request.headers.get(IDEMPOTENCY_KEY_HEADER));

        return HttpResponse.json({ status: 201, message: 'ok', data: newPost, timestamp: '' });
      })
    );

    const { result } = renderHook(() => useCreatePostMutation(), { wrapper: Wrapper });

    await act(async () => {
      await result.current.mutateAsync(createPayload);
    });
    await act(async () => {
      await result.current.mutateAsync(createPayload);
    });

    expect(received[0]).toMatch(/^[0-9a-f-]{36}$/);
    expect(received[1]).toMatch(/^[0-9a-f-]{36}$/);
    expect(received[1]).not.toBe(received[0]);
  });

  // 등록 폼이 mutate 완료를 기다리지 않고 즉시 피드로 navigate하는 fire-and-forget 흐름이라
  // (useCreatePost.onSubmit), 피드의 목록 쿼리가 등록 완료 전에 먼저 fetch를 시작해버려
  // invalidateQueries만으로는 새 글이 누락될 수 있다 — 그래서 캐시에 직접 꽂아 넣는다.
  it('등록 성공 시 필터 없는 목록 캐시 맨 앞에 새 글을 꽂아 넣는다', async () => {
    queryClient.setQueryData(postKeys.list(), {
      pages: [{ content: [mockPost], nextCursor: null }],
      pageParams: [null],
    });

    const { result } = renderHook(() => useCreatePostMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate(createPayload);
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const cached = queryClient.getQueryData<{
      pages: { content: Post[] }[];
    }>(postKeys.list());

    expect(cached?.pages[0]?.content.map((post) => post.id)).toEqual([newPost.id, mockPost.id]);
  });

  it('필터가 걸린 목록 캐시는 건드리지 않는다', async () => {
    const filteredKey = postKeys.list({ search: 'keyword' });

    queryClient.setQueryData(filteredKey, {
      pages: [{ content: [mockPost], nextCursor: null }],
      pageParams: [null],
    });

    const { result } = renderHook(() => useCreatePostMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate(createPayload);
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const cached = queryClient.getQueryData<{ pages: { content: Post[] }[] }>(filteredKey);

    expect(cached?.pages[0]?.content.map((post) => post.id)).toEqual([mockPost.id]);
  });

  // 작성자 이름을 눌러 본 남의 글 목록에 내 새 글이 끼어들면 안 된다
  it('작성자로 걸러진 목록 캐시는 건드리지 않는다', async () => {
    const authorKey = postKeys.list({ author: 'writer' });

    queryClient.setQueryData(authorKey, {
      pages: [{ content: [mockPost], nextCursor: null }],
      pageParams: [null],
    });

    const { result } = renderHook(() => useCreatePostMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate(createPayload);
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const cached = queryClient.getQueryData<{ pages: { content: Post[] }[] }>(authorKey);

    expect(cached?.pages[0]?.content.map((post) => post.id)).toEqual([mockPost.id]);
  });
});

describe('useDeletePostMutation', () => {
  const FOLDER_A = 'folder-uuid-a';
  const FOLDER_B = 'folder-uuid-b';
  const seedFolderList: BookmarkFolderListResponse = {
    folders: [
      {
        id: FOLDER_A,
        name: '개발',
        sortOrder: 0,
        bookmarkCount: 2,
      },
      {
        id: FOLDER_B,
        name: '나중에 읽기',
        sortOrder: 1,
        bookmarkCount: 4,
      },
    ],
    uncategorizedCount: 1,
  };

  beforeEach(() => {
    queryClient = createTestQueryClient({ gcTime: Infinity });
    server.use(
      http.delete(
        url(`${API_ENDPOINTS.post.base}/${POST_ID}`),
        () => new HttpResponse(null, { status: 204 })
      )
    );
  });

  it('북마크된 글 삭제 시 소속 폴더의 bookmarkCount가 즉시 -1 된다', async () => {
    const seededPost: Post = {
      ...mockPost,
      userInteractions: { isLiked: false, isBookmarked: true, bookmarkFolderIds: [FOLDER_A] },
    };

    queryClient.setQueryData(postKeys.detail(POST_ID), seededPost);
    queryClient.setQueryData(bookmarkFolderKeys.list, seedFolderList);

    const { result } = renderHook(() => useDeletePostMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate(POST_ID);
    });

    // invalidate로 서버 값이 오기 전, onMutate 낙관적 반영만으로 이미 감소해 있어야 한다
    await waitFor(() => {
      const folders = queryClient.getQueryData<BookmarkFolderListResponse>(bookmarkFolderKeys.list);

      expect(folders?.folders.find((f) => f.id === FOLDER_A)?.bookmarkCount).toBe(1);
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
  });

  it('미분류(소속 폴더 없음) 글 삭제 시 uncategorizedCount가 -1 된다', async () => {
    const seededPost: Post = {
      ...mockPost,
      userInteractions: { isLiked: false, isBookmarked: true, bookmarkFolderIds: [] },
    };

    queryClient.setQueryData(postKeys.detail(POST_ID), seededPost);
    queryClient.setQueryData(bookmarkFolderKeys.list, seedFolderList);

    const { result } = renderHook(() => useDeletePostMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate(POST_ID);
    });

    await waitFor(() => {
      const folders = queryClient.getQueryData<BookmarkFolderListResponse>(bookmarkFolderKeys.list);

      expect(folders?.uncategorizedCount).toBe(0);
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
  });

  it('북마크 페이지(폴더별 게시글 캐시)에서만 조회되는 글도 카드 제거 + 폴더 카운트가 즉시 반영된다', async () => {
    // post.detail 캐시가 없는 상태 — 북마크 페이지에서 다른 글의 상세를 연 적이 없는 경우를 재현
    const bookmarkedPost: Post = {
      ...mockPost,
      userInteractions: { isLiked: false, isBookmarked: true, bookmarkFolderIds: [FOLDER_A] },
    };
    const folderPostsKey = bookmarkFolderKeys.posts(FOLDER_A);
    const folderPostsCache: { pages: PostListResponse[]; pageParams: (string | null)[] } = {
      pages: [
        {
          content: [bookmarkedPost],
          nextCursor: null,
        },
      ],
      pageParams: [null],
    };

    queryClient.setQueryData(folderPostsKey, folderPostsCache);
    queryClient.setQueryData(bookmarkFolderKeys.list, seedFolderList);

    const { result } = renderHook(() => useDeletePostMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate(POST_ID);
    });

    await waitFor(() => {
      const cachedFolderPosts = queryClient.getQueryData<typeof folderPostsCache>(folderPostsKey);

      expect(cachedFolderPosts?.pages[0]?.content).toEqual([]);
    });

    const folders = queryClient.getQueryData<BookmarkFolderListResponse>(bookmarkFolderKeys.list);

    expect(folders?.folders.find((f) => f.id === FOLDER_A)?.bookmarkCount).toBe(1);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
  });

  it('삭제 실패 시 folder.list와 폴더별 게시글 캐시를 롤백한다', async () => {
    server.use(
      http.delete(url(`${API_ENDPOINTS.post.base}/${POST_ID}`), () =>
        HttpResponse.json(
          { status: 500, code: 'INTERNAL_SERVER_ERROR', message: 'boom', timestamp: '' },
          { status: 500 }
        )
      )
    );

    const seededPost: Post = {
      ...mockPost,
      userInteractions: { isLiked: false, isBookmarked: true, bookmarkFolderIds: [FOLDER_A] },
    };

    queryClient.setQueryData(postKeys.detail(POST_ID), seededPost);
    queryClient.setQueryData(bookmarkFolderKeys.list, seedFolderList);

    const { result } = renderHook(() => useDeletePostMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate(POST_ID);
    });

    await waitFor(() => expect(result.current.isError).toBe(true));

    const folders = queryClient.getQueryData<BookmarkFolderListResponse>(bookmarkFolderKeys.list);

    expect(folders?.folders.find((f) => f.id === FOLDER_A)?.bookmarkCount).toBe(2);
  });

  // 상세에서 삭제 후 뒤로가기로 돌아왔을 때 staleTime 안이면 남은 캐시가 삭제된 글을 그대로 그렸다
  it('삭제 성공 시 그 글의 post.detail 캐시를 지운다', async () => {
    queryClient.setQueryData(postKeys.detail(POST_ID), mockPost);

    const { result } = renderHook(() => useDeletePostMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate(POST_ID);
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(queryClient.getQueryData(postKeys.detail(POST_ID))).toBeUndefined();
  });

  // 글을 지우면 거기 단 댓글도 서버에서 함께 지워진다 - 다시 받지 않으면 staleTime 동안 내 댓글에 남았다
  it('삭제 성공 시 내 댓글 목록을 다시 받게 한다', async () => {
    queryClient.setQueryData(commentKeys.myRoot, { pages: [], pageParams: [] });

    const { result } = renderHook(() => useDeletePostMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate(POST_ID);
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(queryClient.getQueryState(commentKeys.myRoot)?.isInvalidated).toBe(true);
  });

  // 응답만 끊겼다면 서버에선 지워졌을 수 있다(피드·폴더 목록과 같은 이유)
  it('삭제 실패 시에도 내 댓글 목록을 다시 받게 한다', async () => {
    server.use(
      http.delete(url(`${API_ENDPOINTS.post.base}/${POST_ID}`), () =>
        HttpResponse.json(
          { status: 500, code: 'INTERNAL_SERVER_ERROR', message: 'boom', timestamp: '' },
          { status: 500 }
        )
      )
    );
    queryClient.setQueryData(commentKeys.myRoot, { pages: [], pageParams: [] });

    const { result } = renderHook(() => useDeletePostMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate(POST_ID);
    });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(queryClient.getQueryState(commentKeys.myRoot)?.isInvalidated).toBe(true);
  });

  it('삭제 실패 시 post.detail 캐시는 그대로 둔다', async () => {
    server.use(
      http.delete(url(`${API_ENDPOINTS.post.base}/${POST_ID}`), () =>
        HttpResponse.json(
          { status: 500, code: 'INTERNAL_SERVER_ERROR', message: 'boom', timestamp: '' },
          { status: 500 }
        )
      )
    );
    queryClient.setQueryData(postKeys.detail(POST_ID), mockPost);

    const { result } = renderHook(() => useDeletePostMutation(), { wrapper: Wrapper });

    act(() => {
      result.current.mutate(POST_ID);
    });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(queryClient.getQueryData(postKeys.detail(POST_ID))).toEqual(mockPost);
  });

  // 앱과 같은 전역 핸들러를 거쳐야 안내가 몇 개 뜨는지 알 수 있다(meta 토스트 + 직접 부른 토스트)
  describe('삭제 결과별 안내', () => {
    const seedList = () => {
      queryClient.setQueryData(postKeys.list(), {
        pages: [{ content: [mockPost], nextCursor: null }],
        pageParams: [null],
      });
    };
    const listContent = () =>
      queryClient.getQueryData<{ pages: { content: Post[] }[] }>(postKeys.list())?.pages[0]
        ?.content;
    const respondDelete = (status: number, code: string) => {
      server.use(
        http.delete(url(`${API_ENDPOINTS.post.base}/${POST_ID}`), () =>
          HttpResponse.json({ status, code, message: 'boom', timestamp: '' }, { status })
        )
      );
    };
    const spyToasts = () => ({
      success: vi.spyOn(toast, 'success'),
      info: vi.spyOn(toast, 'info'),
      error: vi.spyOn(toast, 'error'),
    });

    beforeEach(() => {
      vi.restoreAllMocks();
      queryClient = appQueryClient;
    });

    afterEach(() => {
      appQueryClient.clear();
    });

    it('서버가 지우면 성공 안내 1개만 띄운다', async () => {
      const toasts = spyToasts();
      const { result } = renderHook(() => useDeletePostMutation(), { wrapper: Wrapper });

      await act(async () => {
        await result.current.mutateAsync(POST_ID);
      });

      expect(toasts.success.mock.calls).toEqual([[TEXTS.messages.success.postDeleted]]);
      expect(toasts.info).not.toHaveBeenCalled();
      expect(toasts.error).not.toHaveBeenCalled();
    });

    // 응답이 끊긴 뒤 다시 눌렀거나 다른 탭에서 지운 경우 - 실패로 돌리면 지운 글이 목록에 되살아난다.
    // mutateAsync가 끝까지 가야 상세에서 지웠을 때 목록으로 옮겨 간다(usePostCard.ts handleDelete)
    it('이미 없는 글(404)이면 되살리지 않고 정보 안내 1개만 띄운다', async () => {
      respondDelete(404, SERVER_ERROR_CODE.POST_NOT_FOUND);
      seedList();
      queryClient.setQueryData(postKeys.detail(POST_ID), mockPost);
      const toasts = spyToasts();
      const { result } = renderHook(() => useDeletePostMutation(), { wrapper: Wrapper });

      await act(async () => {
        await result.current.mutateAsync(POST_ID);
      });

      expect(listContent()).toEqual([]);
      expect(queryClient.getQueryData(postKeys.detail(POST_ID))).toBeUndefined();
      // 목록은 낙관적 제거 그대로 맞아서 다시 받지 않는다(성공과 같다)
      expect(queryClient.getQueryState(postKeys.list())?.isInvalidated).toBe(false);
      expect(toasts.info.mock.calls).toEqual([[TEXTS.messages.info.postAlreadyDeleted]]);
      expect(toasts.success).not.toHaveBeenCalled();
      expect(toasts.error).not.toHaveBeenCalled();
    });

    it('그 밖의 실패(500)면 되살리고 실패 안내 뒤 목록을 서버 기준으로 다시 받는다', async () => {
      respondDelete(500, 'INTERNAL_SERVER_ERROR');
      seedList();
      queryClient.setQueryData(bookmarkFolderKeys.list, seedFolderList);
      const toasts = spyToasts();
      const { result } = renderHook(() => useDeletePostMutation(), { wrapper: Wrapper });

      act(() => {
        result.current.mutate(POST_ID);
      });

      await waitFor(() => expect(result.current.isError).toBe(true));

      expect(listContent()).toEqual([mockPost]);
      expect(queryClient.getQueryState(postKeys.list())?.isInvalidated).toBe(true);
      expect(queryClient.getQueryState(bookmarkFolderKeys.list)?.isInvalidated).toBe(true);
      expect(toasts.error).toHaveBeenCalledTimes(1);
      expect(toasts.error.mock.calls[0]?.[0]).toBe(TEXTS.messages.error.postDeleteFailed);
      expect(toasts.info).not.toHaveBeenCalled();
      expect(toasts.success).not.toHaveBeenCalled();
    });

    describe('응답을 못 받으면(연결 끊김·504) 한 번 더 보내 결과를 확인한다', () => {
      const CUT = () => HttpResponse.error();
      const GONE = () =>
        HttpResponse.json(
          { status: 404, code: SERVER_ERROR_CODE.POST_NOT_FOUND, message: 'gone', timestamp: '' },
          { status: 404 }
        );
      const DELETED = () => new HttpResponse(null, { status: 204 });
      /** 차례대로 응답하고, 온 요청 수를 센다 */
      const respondInOrder = (responses: (() => Response)[]) => {
        const calls = { count: 0 };

        server.use(
          http.delete(url(`${API_ENDPOINTS.post.base}/${POST_ID}`), () => {
            calls.count += 1;

            return responses[Math.min(calls.count, responses.length) - 1]!();
          })
        );

        return calls;
      };
      const deleteAndSettle = async () => {
        const { result } = renderHook(() => useDeletePostMutation(), { wrapper: Wrapper });

        await act(async () => {
          await result.current.mutateAsync(POST_ID).catch(() => undefined);
        });
      };

      it('첫 요청이 지운 경우(다시 보내니 404) 이미 삭제 안내만 띄우고 되살리지 않는다', async () => {
        const calls = respondInOrder([CUT, GONE]);

        seedList();
        const toasts = spyToasts();

        await deleteAndSettle();

        expect(calls.count).toBe(2);
        expect(listContent()).toEqual([]);
        expect(toasts.info.mock.calls).toEqual([[TEXTS.messages.info.postAlreadyDeleted]]);
        expect(toasts.success).not.toHaveBeenCalled();
        expect(toasts.error).not.toHaveBeenCalled();
      });

      it('첫 요청이 서버에 못 간 경우(다시 보내니 204) 성공 안내만 띄운다', async () => {
        const calls = respondInOrder([CUT, DELETED]);

        seedList();
        const toasts = spyToasts();

        await deleteAndSettle();

        expect(calls.count).toBe(2);
        expect(listContent()).toEqual([]);
        expect(toasts.success.mock.calls).toEqual([[TEXTS.messages.success.postDeleted]]);
        expect(toasts.error).not.toHaveBeenCalled();
      });

      it('504도 같다 - CloudFront가 기다림을 끊은 것이라 서버는 지웠을 수 있다', async () => {
        const calls = respondInOrder([() => HttpResponse.json({}, { status: 504 }), GONE]);

        seedList();
        const toasts = spyToasts();

        await deleteAndSettle();

        expect(calls.count).toBe(2);
        expect(toasts.info.mock.calls).toEqual([[TEXTS.messages.info.postAlreadyDeleted]]);
        expect(toasts.error).not.toHaveBeenCalled();
      });

      it('두 번 다 응답이 없으면 되살리고 확인하지 못했다고 안내한 뒤 목록을 다시 받는다', async () => {
        const calls = respondInOrder([CUT]);

        seedList();
        const toasts = spyToasts();

        await deleteAndSettle();

        expect(calls.count).toBe(2);
        expect(listContent()).toEqual([mockPost]);
        expect(queryClient.getQueryState(postKeys.list())?.isInvalidated).toBe(true);
        expect(toasts.error).toHaveBeenCalledTimes(1);
        expect(toasts.error.mock.calls[0]?.[0]).toBe(TEXTS.messages.error.deleteOutcomeUnknown);
        expect(toasts.success).not.toHaveBeenCalled();
        expect(toasts.info).not.toHaveBeenCalled();
      });

      it('서버가 실패라고 답하면(500) 다시 보내지 않는다', async () => {
        const calls = respondInOrder([
          () =>
            HttpResponse.json(
              { status: 500, code: 'X', message: 'boom', timestamp: '' },
              { status: 500 }
            ),
        ]);

        seedList();

        await deleteAndSettle();

        expect(calls.count).toBe(1);
      });

      // 누른 계정의 동작이 바뀐 계정으로 실행되면 안 된다(mutation-auth-epoch.ts)
      it('다시 보내기 전에 계정이 바뀌었으면 보내지 않는다', async () => {
        const calls = { count: 0 };

        server.use(
          http.delete(url(`${API_ENDPOINTS.post.base}/${POST_ID}`), () => {
            calls.count += 1;
            AuthEpochUtil.markLogout();

            return HttpResponse.error();
          })
        );
        seedList();
        const toasts = spyToasts();

        await deleteAndSettle();

        expect(calls.count).toBe(1);
        expect(toasts.error).toHaveBeenCalledTimes(1);
        expect(toasts.error.mock.calls[0]?.[0]).toBe(TEXTS.messages.error.sessionChanged);
      });
    });

    // 글이 없다는 BE 응답만 믿는다 - CloudFront·S3가 낸 404는 지워졌다는 뜻이 아니다
    it('POST_NOT_FOUND가 아닌 404는 실패로 둔다', async () => {
      respondDelete(404, 'SOMETHING_ELSE');
      seedList();
      const { result } = renderHook(() => useDeletePostMutation(), { wrapper: Wrapper });

      act(() => {
        result.current.mutate(POST_ID);
      });

      await waitFor(() => expect(result.current.isError).toBe(true));

      expect(listContent()).toEqual([mockPost]);
    });

    it('로그인 만료로 끝나면 목록을 다시 받지 않는다(캐시는 만료 정리가 맡는다)', async () => {
      // 보호 경로의 만료는 무음 만료로 끝난다(account.queries.test.ts 선례)
      useAuthStore.getState().expireSession(`/post/${POST_ID}`);
      respondDelete(401, SERVER_ERROR_CODE.NOT_LOGGED_IN);
      seedList();
      const { result } = renderHook(() => useDeletePostMutation(), { wrapper: Wrapper });

      act(() => {
        result.current.mutate(POST_ID);
      });

      await waitFor(() => expect(result.current.isError).toBe(true));

      expect(result.current.error).toBeInstanceOf(SessionExpiredError);
      expect(queryClient.getQueryState(postKeys.list())?.isInvalidated).toBe(false);
    });
  });
});

// 상세 라우트(app/routes의 PostDetailRoute)가 페이지 청크 밖에서 상세를 미리 요청한다. 진행 중인 요청은
// 먼저 시작한 쪽 옵션으로 돌므로, 운영 재시도 정책(404도 1회 재시도) 아래에서도 미리 받기가 상세 화면과
// 같은 retry: false를 실어야 삭제·비공개 안내가 재시도만큼 늦어지지 않는다.
describe('usePrefetchPostDetail', () => {
  let detailRequests: number;

  beforeEach(() => {
    detailRequests = 0;
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: shouldRetryQuery, retryDelay: 0, gcTime: Infinity } },
    });
  });

  it('404면 운영 재시도 정책이 있어도 다시 요청하지 않는다', async () => {
    server.use(
      http.get(url(`${API_ENDPOINTS.post.base}/:id`), () => {
        detailRequests += 1;

        return HttpResponse.json(
          { status: 404, code: 'POST_NOT_FOUND', message: 'not found', timestamp: '' },
          { status: 404 }
        );
      })
    );

    renderHook(() => usePrefetchPostDetail(POST_ID), { wrapper: Wrapper });

    await waitFor(() =>
      expect(queryClient.getQueryState(postKeys.detail(POST_ID))?.status).toBe('error')
    );
    expect(detailRequests).toBe(1);
  });

  it('미리 받는 중에 상세 화면이 마운트되면 같은 요청을 이어받아 한 번만 요청한다', async () => {
    server.use(
      http.get(url(`${API_ENDPOINTS.post.base}/:id`), async () => {
        detailRequests += 1;
        await delay(100);

        return HttpResponse.json({ status: 200, message: 'ok', data: mockPost, timestamp: '' });
      })
    );

    renderHook(() => usePrefetchPostDetail(POST_ID), { wrapper: Wrapper });
    const { result } = renderHook(() => useSuspensePostDetailQuery(POST_ID), {
      wrapper: ({ children }: { children: ReactNode }) =>
        createElement(Wrapper, null, createElement(Suspense, { fallback: null }, children)),
    });

    await waitFor(() => expect(result.current?.data).toEqual(mockPost));
    expect(detailRequests).toBe(1);
  });
});

// 카드·내 댓글 hover의 미리 받기도 같은 이유로 retry: false를 실어야 한다 — hover 직후 클릭하면 상세 화면이
// 이 요청을 이어받으므로, 지워진 글의 안내가 재시도만큼 늦어진다.
describe('prefetchPostDetail', () => {
  let detailRequests: number;
  let errorToasts: string[];

  beforeEach(() => {
    detailRequests = 0;
    ({ queryClient, errorToasts } = createQueryClientWithErrorToasts());
  });

  /** 상세 조회가 status로 응답하다가 recover 뒤로는 성공한다. delayMs만큼 응답을 늦춘다 */
  function mockPostDetail({ status = 500, delayMs = 0 } = {}) {
    let currentStatus = status;

    server.use(
      http.get(url(`${API_ENDPOINTS.post.base}/:id`), async () => {
        detailRequests += 1;

        if (delayMs > 0) {
          await delay(delayMs);
        }

        if (currentStatus !== 200) {
          return HttpResponse.json(
            { status: currentStatus, message: 'fail', timestamp: '' },
            { status: currentStatus }
          );
        }

        return HttpResponse.json({ status: 200, message: 'ok', data: mockPost, timestamp: '' });
      })
    );

    return {
      recover: () => {
        currentStatus = 200;
      },
    };
  }

  function SuspenseWrapper({ children }: { children: ReactNode }) {
    return createElement(
      Wrapper,
      null,
      createElement(
        ErrorBoundary,
        { fallback: createElement('div', null, 'detail-error') },
        createElement(Suspense, { fallback: null }, children)
      )
    );
  }

  it('404면 운영 재시도 정책이 있어도 다시 요청하지 않는다', async () => {
    mockPostDetail({ status: 404 });

    prefetchPostDetail(queryClient, POST_ID);

    await waitFor(() => expect(queryClient.isFetching()).toBe(0));
    expect(detailRequests).toBe(1);
  });

  it('실패해도 에러 토스트를 띄우지 않고, 실패한 쿼리를 캐시에서 지운다', async () => {
    mockPostDetail();

    prefetchPostDetail(queryClient, POST_ID);

    await waitFor(() => expect(queryClient.isFetching()).toBe(0));
    expect(queryClient.getQueryState(postKeys.detail(POST_ID))).toBeUndefined();
    expect(errorToasts).toEqual([]);
  });

  it('실패한 뒤 상세 화면이 열리면 새로 요청해 보여 준다', async () => {
    const detail = mockPostDetail();

    prefetchPostDetail(queryClient, POST_ID);
    await waitFor(() => expect(queryClient.isFetching()).toBe(0));
    detail.recover();
    const requestsBeforeScreen = detailRequests;

    const { result } = renderHook(() => useSuspensePostDetailQuery(POST_ID), {
      wrapper: SuspenseWrapper,
    });

    await waitFor(() => expect(result.current?.data).toEqual(mockPost));
    expect(detailRequests - requestsBeforeScreen).toBe(1);
  });

  // 화면이 요청을 이어받았으면 지우지 않는다 - 지우면 화면이 같은 요청을 한 번 더 보내 토스트가 두 번 뜬다
  it('미리 받는 중에 상세 화면이 열린 뒤 실패하면 화면이 처리한다(요청 1회·토스트 1회)', async () => {
    mockPostDetail({ delayMs: 100 });

    prefetchPostDetail(queryClient, POST_ID);
    renderHook(() => useSuspensePostDetailQuery(POST_ID), { wrapper: SuspenseWrapper });

    await screen.findByText('detail-error');
    expect(detailRequests).toBe(1);
    expect(errorToasts).toHaveLength(1);
    expect(queryClient.getQueryState(postKeys.detail(POST_ID))?.status).toBe('error');
  });

  it('성공하면 지금처럼 캐시를 채운다', async () => {
    mockPostDetail({ status: 200 });

    prefetchPostDetail(queryClient, POST_ID);

    await waitFor(() =>
      expect(queryClient.getQueryData(postKeys.detail(POST_ID))).toEqual(mockPost)
    );
    expect(errorToasts).toEqual([]);
  });
});

describe('recordPostView', () => {
  const viewUrl = url(`/post/${POST_ID}/view`);
  const DETAIL_KEY = postKeys.detail(POST_ID);
  /** 상세가 기록 전에 읽은 조회수와, 서버가 이번 조회를 센 뒤의 조회수 */
  const RECEIVED_VIEW_COUNT = 41;
  const COUNTED_VIEW_COUNT = 42;
  const receivedPost: Post = {
    ...mockPost,
    stats: { ...mockPost.stats, viewCount: RECEIVED_VIEW_COUNT },
  };
  const countedPost: Post = {
    ...mockPost,
    stats: { ...mockPost.stats, viewCount: COUNTED_VIEW_COUNT },
  };

  beforeEach(() => {
    queryClient = createTestQueryClient({ gcTime: Infinity });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  function mockViewRecord(viewCount = COUNTED_VIEW_COUNT) {
    server.use(
      http.post(viewUrl, () =>
        HttpResponse.json({ status: 200, message: 'ok', data: { viewCount }, timestamp: '' })
      )
    );
  }

  /**
   * 상세 조회의 첫 요청을 release()까지 붙잡았다가 기록 전 값으로 응답한다 — 기록보다 먼저 떠난 재조회가 늦게
   * 도착하는 상황. 그 뒤 요청은 센 뒤 값으로 바로 응답한다.
   */
  function holdFirstDetailRequest() {
    let release = () => {};
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    let requests = 0;
    let firstResponded = false;

    server.use(
      http.get(url(`${API_ENDPOINTS.post.base}/${POST_ID}`), async () => {
        requests += 1;

        if (requests > 1) {
          return HttpResponse.json({
            status: 200,
            message: 'ok',
            data: countedPost,
            timestamp: '',
          });
        }

        await held;
        firstResponded = true;

        return HttpResponse.json({ status: 200, message: 'ok', data: receivedPost, timestamp: '' });
      })
    );

    return {
      requests: () => requests,
      /** 붙잡은 응답을 보내고, 앱이 그 응답을 처리할 시간까지 기다린다 */
      releaseAndSettle: async () => {
        release();
        await waitFor(() => expect(firstResponded).toBe(true));
        await new Promise((resolve) => setTimeout(resolve, 50));
      },
    };
  }

  function cachedViewCount(): number | undefined {
    return queryClient.getQueryData<Post>(DETAIL_KEY)?.stats.viewCount;
  }

  it('성공하면 폴더별 게시글 목록을 무효화해 최근 열람순을 맞춘다', async () => {
    mockViewRecord();
    queryClient.setQueryData(FOLDER_POSTS_KEY, { pages: [], pageParams: [] });

    await recordPostView(queryClient, POST_ID);

    expect(queryClient.getQueryState(FOLDER_POSTS_KEY)?.isInvalidated).toBe(true);
  });

  it('성공하면 응답의 조회수를 상세 캐시에 쓰고 다른 값은 그대로 둔다', async () => {
    mockViewRecord();
    queryClient.setQueryData(DETAIL_KEY, receivedPost);

    await recordPostView(queryClient, POST_ID);

    expect(queryClient.getQueryData(DETAIL_KEY)).toEqual(countedPost);
  });

  // 이번 조회를 셀지는 서버만 안다 — 같은 사람이 다시 열어 세지 않았으면 받은 숫자가 그대로 돌아온다
  it('서버가 세지 않은 조회면 받은 숫자 그대로다(1을 더하지 않는다)', async () => {
    mockViewRecord(RECEIVED_VIEW_COUNT);
    queryClient.setQueryData(DETAIL_KEY, receivedPost);

    await recordPostView(queryClient, POST_ID);

    expect(cachedViewCount()).toBe(RECEIVED_VIEW_COUNT);
  });

  it('상세가 캐시에 없으면 만들지 않는다', async () => {
    mockViewRecord();

    await recordPostView(queryClient, POST_ID);

    expect(queryClient.getQueryState(DETAIL_KEY)).toBeUndefined();
  });

  // 지금 시각이 찍히면 이 쓰기가 staleTime을 새로 시작해, 계속 다시 들어오는 글은 재조회되지 않는다
  it('조회수를 써도 상세를 받은 시각은 그대로 둔다', async () => {
    const receivedAt = 1_700_000_000_000;

    mockViewRecord();
    queryClient.setQueryData(DETAIL_KEY, receivedPost, { updatedAt: receivedAt });

    await recordPostView(queryClient, POST_ID);

    expect(cachedViewCount()).toBe(COUNTED_VIEW_COUNT);
    expect(queryClient.getQueryState(DETAIL_KEY)?.dataUpdatedAt).toBe(receivedAt);
  });

  // 화면이 보고 있지 않은 쿼리는 무효화해도 다시 받지 않는다 — 진행 중인 요청을 직접 취소하지 않으면 그 응답이 이긴다
  it('화면을 떠난 뒤 남은 상세 재조회가 기록 전 값으로 덮지 못하고, 다음에 열 때 다시 받게 둔다', async () => {
    const detail = holdFirstDetailRequest();

    mockViewRecord();
    queryClient.setQueryData(DETAIL_KEY, receivedPost);
    prefetchPostDetail(queryClient, POST_ID);
    await waitFor(() => expect(detail.requests()).toBe(1));

    await recordPostView(queryClient, POST_ID);
    await detail.releaseAndSettle();

    expect(cachedViewCount()).toBe(COUNTED_VIEW_COUNT);
    expect(queryClient.getQueryState(DETAIL_KEY)?.isInvalidated).toBe(true);
    expect(detail.requests()).toBe(1);
  });

  it('화면이 보는 중에 상세 재조회가 진행 중이면 그 응답을 버리고 다시 받는다', async () => {
    const detail = holdFirstDetailRequest();

    mockViewRecord();
    queryClient.setQueryData(DETAIL_KEY, receivedPost);
    renderHook(() => usePostDetailQuery(POST_ID), { wrapper: Wrapper });
    await waitFor(() => expect(detail.requests()).toBe(1));

    await recordPostView(queryClient, POST_ID);

    expect(cachedViewCount()).toBe(COUNTED_VIEW_COUNT);
    await waitFor(() => expect(detail.requests()).toBe(2));
    await detail.releaseAndSettle();

    expect(queryClient.getQueryState(DETAIL_KEY)?.fetchStatus).toBe('idle');
    expect(cachedViewCount()).toBe(COUNTED_VIEW_COUNT);
  });

  it('실패하면 토스트 없이 조용히 끝나고 상세 캐시와 목록을 그대로 둔다', async () => {
    server.use(http.post(viewUrl, () => HttpResponse.json({ message: 'fail' }, { status: 500 })));
    queryClient.setQueryData(DETAIL_KEY, receivedPost);
    queryClient.setQueryData(FOLDER_POSTS_KEY, { pages: [], pageParams: [] });
    const toastError = vi.spyOn(toast, 'error');

    await expect(recordPostView(queryClient, POST_ID)).resolves.toBeUndefined();

    expect(toastError).not.toHaveBeenCalled();
    expect(queryClient.getQueryData(DETAIL_KEY)).toBe(receivedPost);
    expect(queryClient.getQueryState(FOLDER_POSTS_KEY)?.isInvalidated).toBe(false);
  });

  it('진행 중에 isMutating이 0이다 — 만료 정리가 글만 보던 사용자에게 로그인 창을 열지 않는다', async () => {
    let release = () => {};
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    let requested = false;

    server.use(
      http.post(viewUrl, async () => {
        requested = true;
        await held;

        return HttpResponse.json({
          status: 200,
          message: 'ok',
          data: { viewCount: COUNTED_VIEW_COUNT },
          timestamp: '',
        });
      })
    );

    const pending = recordPostView(queryClient, POST_ID);

    await waitFor(() => expect(requested).toBe(true));
    expect(queryClient.isMutating()).toBe(0);

    release();
    await pending;
  });
});
