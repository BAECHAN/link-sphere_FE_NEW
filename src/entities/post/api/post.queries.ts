import {
  infiniteQueryOptions,
  queryOptions,
  useMutation,
  usePrefetchInfiniteQuery,
  usePrefetchQuery,
  useSuspenseInfiniteQuery,
  useSuspenseQuery,
  useQuery,
  useQueryClient,
  type InfiniteData,
  type QueryClient,
  type QueryKey,
} from '@tanstack/react-query';
import { postApi } from '@/entities/post/api/post.api';
import { toast } from '@baechan/ui/lib/toast/toast';
import {
  MUTATION_ERROR_POLICY,
  resolveErrorToast,
} from '@/shared/lib/react-query/config/error-toast';
import { assertMutationAuthEpochUnchanged } from '@/shared/lib/react-query/config/mutation-auth-epoch';
import { shouldRetryIdempotentMutation } from '@/shared/lib/react-query/config/retry-policy';
import { prefetchQueryQuietly } from '@/shared/lib/react-query/prefetch-quietly';
import {
  CreatePost,
  Post,
  PostListRequest,
  PostListResponse,
  UpdatePostRequest,
} from '@/entities/post/model/post.schema';
import { TEXTS } from '@/shared/config/texts';
import { IdempotencyKeyUtil } from '@/shared/utils/idempotency-key.util';
import {
  handlePostCreateSuccess,
  handlePostUpdateSuccess,
  postInvalidateQueries,
  postKeys,
  postMutationKeys,
  postRemoveQueries,
} from '@/entities/post/api/post.keys';
import { POST_PAGE_SIZE } from '@/entities/post/config/post.const';
import {
  bookmarkFolderKeys,
  handleBookmarkFolderDeleteSuccess,
  handleBookmarkToggleSuccess,
  handlePostContentUpdateSuccess,
  handlePostDeleteFailure,
  handlePostDeleteSuccess,
  handlePostViewRecordedSuccess,
  BookmarkFolderListResponse,
} from '@/entities/bookmark/folder/@x/post';
import { commentInvalidateQueries } from '@/entities/comment/@x/post';
import { ApiError } from '@/shared/types/common.type';
import { SERVER_ERROR_CODE } from '@/shared/config/error-code';
import { ErrorUtil } from '@/shared/utils/error.util';

/**
 * 새 글을 첫 쪽 맨 앞에 넣고 뒤 쪽은 버린다. cursor라 뒤 쪽이 밀리지는 않지만, 남겨 두면 바로 뒤따르는
 * 무효화가 불러온 쪽을 전부 다시 받고 그동안 다음 쪽을 받지 못한다(usePostList의 canFetchNextPage). 스크롤해서
 * 다음 쪽이 필요해지면 재조회한 첫 쪽의 nextCursor로 이어 받는다.
 */
function prependCreatedPostToFirstPage(
  old: InfiniteData<PostListResponse> | undefined,
  created: Post
): InfiniteData<PostListResponse> | undefined {
  if (!old || old.pages.length === 0) {
    return old;
  }

  const firstPage = old.pages[0];

  if (!firstPage || firstPage.content.some((post) => post.id === created.id)) {
    return old;
  }

  return {
    ...old,
    pages: [
      {
        ...firstPage,
        content: [created, ...firstPage.content],
      },
    ],
    pageParams: old.pageParams.slice(0, 1),
  };
}

export const useCreatePostMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: postMutationKeys.create,
    retry: shouldRetryIdempotentMutation,
    mutationFn: async (payload: CreatePost, context) => {
      assertMutationAuthEpochUnchanged(context);

      return await IdempotencyKeyUtil.send(`post:${JSON.stringify(payload)}`, (key) =>
        postApi.createPost(payload, key)
      );
    },
    // 실패 안내는 useCreatePost가 원인별로 입력칸·폼 안내에 직접 띄운다(PostUtil.resolveSubmitError) -
    // 전역 토스트까지 뜨면 같은 실패가 두 번 보인다.
    meta: {
      successMessage: TEXTS.messages.success.postCreated,
      manualErrorHandling: true,
    },
    onError: (error, variables) => {
      // 고른 북마크 폴더가 그사이 삭제됐거나 내 폴더가 아니다(폴더를 고른 등록의 FORBIDDEN) -
      // 폴더 목록이 옛 상태면 다시 골라도 같은 폴더가 보인다. 분류 기준은 PostUtil.resolveSubmitError와 같다.
      const isFolderMissing =
        error instanceof ApiError &&
        (error.code === SERVER_ERROR_CODE.FOLDER_NOT_FOUND ||
          (error.code === SERVER_ERROR_CODE.FORBIDDEN && variables.folderIds.length > 0));

      if (isFolderMissing) {
        handleBookmarkFolderDeleteSuccess(queryClient);
      }

      if (ErrorUtil.isOutcomeUnknown(error)) {
        handlePostCreateSuccess(queryClient);
      }
    },
    onSuccess: async (created, variables) => {
      // useCreatePost.onSubmit은 이 onSuccess가 끝난 뒤에 피드로 이동하지만, 저장 중 이탈 확인창의
      // "나가기"로 먼저 피드에 갔거나 배경 재조회가 돌던 중이면 등록 완료 전 상태의 목록 fetch가
      // 떠 있을 수 있다. 그 요청이 뒤늦게 응답하면 아래에서 꽂아 넣은 값을 다시
      // 덮어써버리므로, 먼저 취소해 stale 응답이 캐시를 되돌리지 못하게 막는다.
      const unfilteredListPredicate = (query: { queryKey: readonly unknown[] }) => {
        const filters = query.queryKey[2] as PostListRequest | undefined;

        return (
          !filters?.search &&
          !filters?.category &&
          !filters?.filter &&
          !filters?.nickname &&
          !filters?.author
        );
      };

      await queryClient.cancelQueries({
        queryKey: postKeys.listRoot,
        predicate: unfilteredListPredicate,
      });

      // 필터 없는(전체) 목록 캐시에 새 글을 직접 꽂아 넣어 새로고침 없이도 확정적으로
      // 보이게 한다. 필터가 걸린 목록은 새 글이 그 조건에 맞는지 알 수 없으므로 건드리지
      // 않고 invalidate로만 갱신한다.
      queryClient.setQueriesData<InfiniteData<PostListResponse>>(
        { queryKey: postKeys.listRoot, predicate: unfilteredListPredicate },
        (old) => prependCreatedPostToFirstPage(old, created)
      );

      handlePostCreateSuccess(queryClient);

      // 등록과 함께 북마크가 생겼으면 폴더 목록(bookmarkCount)·폴더별 게시글도 낡는다.
      if (variables.bookmark || variables.folderIds.length > 0) {
        handleBookmarkToggleSuccess(queryClient);
      }
    },
  });
};

function isFirstOccurrence(id: string, seen: Set<string>): boolean {
  return seen.has(id) ? false : seen.add(id) && true;
}

type PostListPayload = Pick<
  PostListRequest,
  'search' | 'category' | 'filter' | 'nickname' | 'author'
>;

/**
 * 목록 조회의 키·queryFn·페이지 계산 — 라우트의 미리 받기(usePrefetchPosts)가 채운 캐시를 목록
 * 화면(useSuspensePostsInfiniteQuery)이 그대로 읽으므로 둘이 한곳의 옵션을 쓴다. 따로 적으면
 * initialPageParam·getNextPageParam이 어긋나도 같은 키라 조용히 섞인다.
 */
const postsInfiniteOptions = (payload?: PostListPayload) =>
  infiniteQueryOptions({
    queryKey: postKeys.list(payload),
    queryFn: ({ pageParam }: { pageParam: string | null }) => {
      return postApi.fetchPosts({
        cursor: pageParam ?? undefined,
        size: POST_PAGE_SIZE,
        search: payload?.search,
        category: payload?.category,
        nickname: payload?.nickname,
        author: payload?.author,
        filter: payload?.filter,
      });
    },
    initialPageParam: null,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });

export const useSuspensePostsInfiniteQuery = (payload?: PostListPayload) => {
  return useSuspenseInfiniteQuery({
    ...postsInfiniteOptions(payload),
    select: (data) => {
      const seen = new Set<string>();
      const posts = data.pages
        .flatMap((page) => page.content)
        .filter((post) => isFirstOccurrence(post.id, seen));

      return {
        pages: data.pages,
        pageParams: data.pageParams,
        posts,
      };
    },
  });
};

/**
 * 렌더 중에 목록 첫 페이지 요청을 시작만 하고 기다리지 않는다 — 피드 라우트(lazy 페이지 청크 밖)에서
 * 불러, 청크가 도착해 목록이 렌더된 뒤에야 요청하던 순차 요청을 없앤다. 진행 중인 요청은 목록 화면의
 * suspense 쿼리가 그대로 이어받는다
 * (https://github.com/tanstack/query/blob/main/docs/framework/react/guides/prefetching.md).
 */
export const usePrefetchPosts = (payload?: PostListPayload) => {
  usePrefetchInfiniteQuery(postsInfiniteOptions(payload));
};

export const usePostDetailQuery = (postId: string) => {
  return useQuery({
    queryKey: postKeys.detail(postId),
    queryFn: () => postApi.fetchPostDetail(postId),
    enabled: !!postId,
  });
};

// BE 캐시(LinkPreviewService.FRESH_FOR)와 같은 10분 - 같은 URL을 다시 입력해도 다시 묻지 않는다
const LINK_PREVIEW_STALE_TIME_MS = 10 * 60 * 1000;

/**
 * 작성 중 링크 미리보기. 실패해도 토스트를 띄우지 않는다 - 미리보기는 등록을 돕는 부가 기능이라
 * 실패는 카드 자리에 조용히 안내한다(useLinkPreview). 같은 결과가 나올 요청이라 재시도하지 않는다.
 */
export const useLinkPreviewQuery = (url: string, enabled: boolean) => {
  return useQuery({
    queryKey: postKeys.linkPreview(url),
    queryFn: () => postApi.fetchLinkPreview(url),
    enabled,
    staleTime: LINK_PREVIEW_STALE_TIME_MS,
    retry: false,
    meta: { manualErrorHandling: true },
  });
};

/**
 * 상세 조회 옵션 — 미리 받기(라우트의 usePrefetchPostDetail, hover의 prefetchPostDetail)와 상세 화면이 같이
 * 쓴다. 진행 중인 요청은 먼저 시작한 쪽 옵션으로 돌므로, 미리 받기에도 retry: false가 실려야 404 안내가
 * 늦어지지 않는다.
 */
const postDetailQueryOptions = (postId: string) =>
  queryOptions({
    queryKey: postKeys.detail(postId),
    queryFn: () => postApi.fetchPostDetail(postId),
    // 비공개·삭제 글은 404가 그대로 정답이므로 재시도해도 결과가 같다 (안내 화면만 늦춰짐)
    retry: false,
  });

export const useSuspensePostDetailQuery = (postId: string) => {
  return useSuspenseQuery(postDetailQueryOptions(postId));
};

/**
 * 렌더 중에 상세 요청을 시작만 하고 기다리지 않는다 — 상세 라우트(lazy 페이지 청크 밖)에서 불러,
 * 청크가 도착한 뒤에야 요청하던 순차 요청을 없앤다.
 */
export const usePrefetchPostDetail = (postId: string) => {
  usePrefetchQuery(postDetailQueryOptions(postId));
};

/**
 * hover 시 게시글 상세 미리 로드 — useSuspensePostDetailQuery 와 같은 옵션(retry: false 포함).
 * 실패해도 토스트 없이 지워 상세 화면이 열리면 새로 요청한다
 */
export const prefetchPostDetail = (queryClient: QueryClient, postId: string) => {
  prefetchQueryQuietly(queryClient, postDetailQueryOptions(postId));
};

/**
 * 조회 기록 응답의 조회수를 상세 캐시에 쓴다. 상세가 캐시에 없으면(기록 중에 화면을 떠나 지워진 경우 등) 만들지 않는다.
 *
 * 쓰기 전에 진행 중인 상세 재조회를 취소한다 — setQueryData는 진행 중인 요청을 멈추지 않아, 기록 전에 읽은 값이
 * 늦게 도착하면 방금 쓴 조회수를 덮는다. 화면이 보는 중이면 무효화의 재조회가 그 요청을 갈아 끼우지만, 기록 중에
 * 화면을 떠났으면 무효화는 다시 받지 않고 떠난 요청은 그대로 남는다. 취소한 재조회는 무효화로 다시 받는다(화면을
 * 떠났으면 다음에 열 때). 받은 시각(updatedAt)은 그대로 둔다 — 지금 시각이 찍히면 이 쓰기가 staleTime을 새로
 * 시작해, 계속 다시 들어오는 글은 재조회되지 않는다
 * (@tanstack/query-core 5.108.4 build/modern/query.js의 setData·cancel·fetch, queryClient.js의 setQueryData).
 */
async function applyRecordedViewCount(
  queryClient: QueryClient,
  postId: string,
  viewCount: number
): Promise<void> {
  const detailKey = postKeys.detail(postId);
  const detailState = queryClient.getQueryState<Post>(detailKey);

  if (!detailState?.data) {
    return;
  }

  const wasRefetching = detailState.fetchStatus !== 'idle';

  await queryClient.cancelQueries({ queryKey: detailKey, exact: true });

  queryClient.setQueryData<Post>(
    detailKey,
    (post) => post && { ...post, stats: { ...post.stats, viewCount } },
    { updatedAt: detailState.dataUpdatedAt }
  );

  if (wasRefetching) {
    postInvalidateQueries.detail(queryClient, postId);
  }
}

/**
 * 상세 화면이 뜰 때 조회를 기록하고, 응답의 조회수를 상세에 반영한다. 이번 조회를 셀지는 서버가 정한다(같은 회원·IP는
 * 하루 한 번) — 여기서 1을 더하거나 빼지 않고 받은 숫자만 쓴다(docs/plans/2026-11-11-post-view-dedupe.md).
 *
 * useMutation을 쓰지 않는다 — 로그인 만료 정리(AuthUtil.applySessionExpired)가 isMutating()으로 저장 중인지 보고
 * 로그인 창을 열어, 글만 보던 사용자에게 토스트 대신 창이 뜨게 된다. 실패해도 사용자가 할 일이 없어 알리지 않는다.
 */
export const recordPostView = async (queryClient: QueryClient, postId: string): Promise<void> => {
  try {
    const { viewCount } = await postApi.recordPostView(postId);

    await applyRecordedViewCount(queryClient, postId, viewCount);
    handlePostViewRecordedSuccess(queryClient);
  } catch {
    // 이번 조회만 빠진다
  }
};

/**
 * 삭제 대상의 북마크 상태 — detail 캐시에 없으면(북마크 페이지에서 삭제 등) post 목록 →
 * 폴더별 게시글 캐시 순으로 조회 (선례: interaction.queries.ts previousPost/cachedFolderPost)
 */
function findCachedPost(
  queryClient: QueryClient,
  postId: string,
  previousData: Array<[QueryKey, InfiniteData<PostListResponse> | undefined]>,
  previousFolderPosts: Array<[QueryKey, InfiniteData<PostListResponse> | undefined]>
): Post | undefined {
  return (
    queryClient.getQueryData<Post>(postKeys.detail(postId)) ??
    previousData
      .flatMap(([, data]) => data?.pages.flatMap((page) => page.content) ?? [])
      .find((post) => post.id === postId) ??
    previousFolderPosts
      .flatMap(([, data]) => data?.pages.flatMap((page) => page.content) ?? [])
      .find((post) => post.id === postId)
  );
}

/**
 * 북마크 화면(folder 캐시) 낙관적 반영 — 카드 제거는 항상, 폴더 카운트는 북마크된
 * 글일 때만(refetch 대기 중 옛 숫자·옛 카드가 그대로 보이는 걸 막는다)
 */
function removeDeletedPostFromBookmarkFolderCaches(
  queryClient: QueryClient,
  postId: string,
  cachedPost: Post | undefined,
  previousFolderList: BookmarkFolderListResponse | undefined
): void {
  queryClient.setQueriesData<InfiniteData<PostListResponse>>(
    { queryKey: bookmarkFolderKeys.postsRoot },
    (old) => {
      if (!old) {
        return old;
      }

      const contains = old.pages.some((page) => page.content.some((post) => post.id === postId));

      if (!contains) {
        return old;
      }

      return {
        ...old,
        pages: old.pages.map((page) => ({
          ...page,
          content: page.content.filter((post) => post.id !== postId),
        })),
      };
    }
  );

  if (cachedPost?.userInteractions.isBookmarked && previousFolderList) {
    const folderIds = cachedPost.userInteractions.bookmarkFolderIds;
    const folderIdSet = new Set(folderIds);

    queryClient.setQueryData<BookmarkFolderListResponse>(bookmarkFolderKeys.list, {
      ...previousFolderList,
      uncategorizedCount: Math.max(
        0,
        previousFolderList.uncategorizedCount - (folderIds.length === 0 ? 1 : 0)
      ),
      folders: previousFolderList.folders.map((folder) =>
        folderIdSet.has(folder.id)
          ? { ...folder, bookmarkCount: Math.max(0, folder.bookmarkCount - 1) }
          : folder
      ),
    });
  }
}

export const useDeletePostMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: postMutationKeys.delete,
    // 응답을 못 받으면 한 번 더 보내 결과를 확인한다 - 이미 없는 글(404)은 실패가 아니라 첫 요청이나 다른 탭이
    // 지운 것으로, 실패로 돌리면 지운 글이 목록에 되살아난다(docs/POST.md "삭제")
    retry: shouldRetryIdempotentMutation,
    mutationFn: async (postId: string, context) => {
      // 다시 보내는 요청은 그 순간의 계정으로 나간다 - 누른 뒤 계정이 바뀌었으면 보내지 않는다
      assertMutationAuthEpochUnchanged(context);

      try {
        await postApi.deletePost(postId);

        return { alreadyDeleted: false };
      } catch (error) {
        if (error instanceof ApiError && error.code === SERVER_ERROR_CODE.POST_NOT_FOUND) {
          return { alreadyDeleted: true };
        }

        throw error;
      }
    },
    meta: {
      errorMessage: TEXTS.messages.error.postDeleteFailed,
      outcomeUnknownMessage: TEXTS.messages.error.deleteOutcomeUnknown,
    },
    onMutate: async (postId: string) => {
      await queryClient.cancelQueries({ queryKey: postKeys.listRoot });
      await queryClient.cancelQueries({ queryKey: bookmarkFolderKeys.list });
      await queryClient.cancelQueries({ queryKey: bookmarkFolderKeys.postsRoot });

      const previousData = queryClient.getQueriesData<InfiniteData<PostListResponse>>({
        queryKey: postKeys.listRoot,
      });
      const previousFolderList = queryClient.getQueryData<BookmarkFolderListResponse>(
        bookmarkFolderKeys.list
      );
      const previousFolderPosts = queryClient.getQueriesData<InfiniteData<PostListResponse>>({
        queryKey: bookmarkFolderKeys.postsRoot,
      });

      const cachedPost = findCachedPost(queryClient, postId, previousData, previousFolderPosts);

      queryClient.setQueriesData<InfiniteData<PostListResponse>>(
        { queryKey: postKeys.listRoot },
        (old) => {
          if (!old) {
            return old;
          }

          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              content: page.content.filter((post) => post.id !== postId),
            })),
          };
        }
      );

      removeDeletedPostFromBookmarkFolderCaches(
        queryClient,
        postId,
        cachedPost,
        previousFolderList
      );

      return { previousData, previousFolderList, previousFolderPosts };
    },
    onError: (error, _postId, context) => {
      if (context?.previousData) {
        context.previousData.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data);
        });
      }

      if (context?.previousFolderList) {
        queryClient.setQueryData(bookmarkFolderKeys.list, context.previousFolderList);
      }

      context?.previousFolderPosts?.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });

      // 로그인 만료로 끝났으면 캐시는 만료 정리가 맡는다(ErrorUtil.isSessionExpired)
      if (ErrorUtil.isSessionExpired(error)) {
        return;
      }

      handlePostDeleteFailure(queryClient);
      commentInvalidateQueries.my(queryClient);
    },
    onSuccess: ({ alreadyDeleted }, postId) => {
      // 결과에 따라 문구가 갈려 meta.successMessage(정적 문자열, mutationSuccessHandler)로는 표현할 수 없다
      if (alreadyDeleted) {
        toast.info(TEXTS.messages.info.postAlreadyDeleted);
      } else {
        toast.success(TEXTS.messages.success.postDeleted);
      }

      // 북마크 폴더 페이지의 목록(folder posts) + 폴더별 bookmarkCount 재검증
      handlePostDeleteSuccess(queryClient);
      // 글을 지우면 거기 단 내 댓글도 서버에서 함께 지워진다(comments.post_id ON DELETE CASCADE)
      commentInvalidateQueries.my(queryClient);
      // 상세에서 삭제한 뒤 뒤로가기로 돌아오면 남아 있던 detail 캐시가 삭제된 글을 다시 그린다
      postRemoveQueries.detail(queryClient, postId);
    },
  });
};

export const useUpdatePostMutation = (postId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: postMutationKeys.update(postId),
    retry: shouldRetryIdempotentMutation,
    mutationFn: async (payload: UpdatePostRequest, context) => {
      assertMutationAuthEpochUnchanged(context);

      return await postApi.updatePost(postId, payload);
    },
    // 실패 안내는 useUpdatePost가 원인별로 직접 띄운다(useCreatePostMutation과 같은 이유).
    meta: {
      successMessage: TEXTS.messages.success.postUpdated,
      manualErrorHandling: true,
    },
    onSuccess: (updated) => {
      // 서버가 반환한 수정본을 캐시에 직접 반영 → 목록 재진입 시 옛 데이터 잔상 방지
      queryClient.setQueryData<Post>(postKeys.detail(postId), updated);
      queryClient.setQueriesData<InfiniteData<PostListResponse>>(
        { queryKey: postKeys.listRoot },
        (old) => {
          if (!old) {
            return old;
          }

          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              content: page.content.map((post) => (post.id === postId ? updated : post)),
            })),
          };
        }
      );
      handlePostUpdateSuccess(queryClient, postId);
      // 북마크 폴더 페이지의 게시글 목록도 갱신 (post 키와 별도 캐시)
      handlePostContentUpdateSuccess(queryClient);
    },
    onError: (error) => {
      if (ErrorUtil.isOutcomeUnknown(error)) {
        handlePostUpdateSuccess(queryClient, postId);
        handlePostContentUpdateSuccess(queryClient);
      }
    },
  });
};

const withMemo =
  (postId: string, memo: Post['memo']) =>
  (post: Post): Post =>
    post.id === postId ? { ...post, memo } : post;

/**
 * 나만 보는 메모 저장. 응답을 받은 뒤에 카드를 바꾼다 - 먼저 바꿨다가 실패하면 카드에 보이던 글이 사라지는데, 적은 글은
 * 메모 창에 남아 있어 다시 저장하면 된다(docs/POST.md "나만 보는 메모").
 */
export const useUpdatePostMemoMutation = (postId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: postMutationKeys.updateMemo(postId),
    retry: shouldRetryIdempotentMutation,
    mutationFn: async (memo: string, context) => {
      assertMutationAuthEpochUnchanged(context);

      return await postApi.updatePostMemo(postId, memo);
    },
    meta: { errorMessage: TEXTS.messages.error.postMemoSaveFailed },
    onSuccess: ({ memo }) => {
      const update = withMemo(postId, memo ?? null);

      queryClient.setQueryData<Post>(postKeys.detail(postId), (post) => post && update(post));

      for (const queryKey of [postKeys.listRoot, bookmarkFolderKeys.postsRoot]) {
        queryClient.setQueriesData<InfiniteData<PostListResponse>>(
          { queryKey },
          (old) =>
            old && {
              ...old,
              pages: old.pages.map((page) => ({ ...page, content: page.content.map(update) })),
            }
        );
      }

      // 메모로 찾은 검색 결과는 메모가 바뀌면 들어오거나 빠질 수 있어 다시 받는다
      handlePostUpdateSuccess(queryClient, postId);
      handlePostContentUpdateSuccess(queryClient);
    },
    onError: (error) => {
      if (ErrorUtil.isOutcomeUnknown(error)) {
        handlePostUpdateSuccess(queryClient, postId);
        handlePostContentUpdateSuccess(queryClient);
      }
    },
  });
};

export const useUpdatePostVisibilityMutation = (postId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: postMutationKeys.updateVisibility(postId),
    retry: shouldRetryIdempotentMutation,
    mutationFn: async ({ postId, isPrivate }: { postId: string; isPrivate: boolean }, context) => {
      assertMutationAuthEpochUnchanged(context);

      return await postApi.updatePostVisibility(postId, isPrivate);
    },
    meta: { manualErrorHandling: true },
    onSuccess: (_data, variables) => {
      // 방향별 문구라 meta.successMessage(정적 문자열만 지원, queryClient.ts의
      // mutationSuccessHandler)로는 표현할 수 없어 여기서 직접 toast.success를 호출한다.
      // 목록(PostList.tsx·BookmarkPostList.tsx)이 가상 스크롤이라 카드가 화면 밖으로 스크롤되면
      // widget hook의 mutate(vars, { onSuccess })는 언마운트로 스킵될 수 있어
      // entities mutation 레벨에서 처리한다.
      toast.success(
        variables.isPrivate
          ? TEXTS.messages.success.postSetToPrivate
          : TEXTS.messages.success.postSetToPublic
      );
      handlePostUpdateSuccess(queryClient, postId);
      handlePostContentUpdateSuccess(queryClient);
    },
    onError: (error) => {
      if (ErrorUtil.isOutcomeUnknown(error)) {
        handlePostUpdateSuccess(queryClient, postId);
        handlePostContentUpdateSuccess(queryClient);
      }

      // 실패하면 🔒가 요청 전 그대로라 이 토스트가 유일한 안내다 - "나만 보기"로 바뀐 줄 알고 넘어가지 않게 닫을
      // 때까지 남기고, 같은 id로 쌓이지 않게 한다(docs/FE-ARCHITECTURE.md §14). 문구는 전역 핸들러와 같은
      // 판정(요청 한도·보안 차단·로그인 만료 무음 등)을 그대로 쓰고 유지 시간만 다르다
      const decision = resolveErrorToast(
        error,
        { errorMessage: TEXTS.messages.error.postVisibilityUpdateFailed },
        MUTATION_ERROR_POLICY
      );

      if (decision.silent) {
        return;
      }

      toast.error(decision.message, {
        id: decision.id ?? 'post-visibility-error',
        duration: Infinity,
      });
    },
  });
};
