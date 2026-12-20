import {
  useIsMutating,
  useMutation,
  usePrefetchQuery,
  useSuspenseQuery,
  useSuspenseInfiniteQuery,
  useQueryClient,
  type QueryClient,
  type QueryState,
} from '@tanstack/react-query';
import dayjs from 'dayjs';
import { commentApi } from '@/entities/comment/api/comment.api';
import {
  commentKeys,
  handleCommentCreateOutcomeUnknown,
  handleCommentCreateSuccess,
  handleCommentDeleteFailure,
  handleCommentDeleteSuccess,
  handleCommentUpdateSuccess,
} from '@/entities/comment/api/comment.keys';
import { Comment } from '@/entities/comment/model/comment.schema';
import {
  COMMENT_LINK_PREVIEW_REFETCH_INTERVAL_MS,
  COMMENT_PAGE_SIZE,
} from '@/entities/comment/config/comment.const';
import { CommentUtil } from '@/entities/comment/utils/comment.util';
import { SERVER_ERROR_CODE } from '@/shared/config/error-code';
import { assertMutationAuthEpochUnchanged } from '@/shared/lib/react-query/config/mutation-auth-epoch';
import { shouldRetryIdempotentMutation } from '@/shared/lib/react-query/config/retry-policy';
import { prefetchQueryQuietly } from '@/shared/lib/react-query/prefetch-quietly';
import { forgetUploadedImages } from '@/shared/lib/upload/uploadImageAndGetUrl';
import { toast } from '@baechan/ui/lib/toast/toast';
import { TEXTS } from '@/shared/config/texts';
import { ApiError } from '@/shared/types/common.type';
import { ErrorUtil } from '@/shared/utils/error.util';
import { IdempotencyKeyUtil } from '@/shared/utils/idempotency-key.util';
import { revokeObjectUrlsWhenUnused } from '@/shared/ui/elements/dialog/image-viewer/imageViewer.store';

// 서버 응답을 기다리는 동안 목록에 즉시 꽂아 넣는 임시 댓글을 만든다.
// content 조립 규칙은 BE CommentService.buildFinalContent와 동일하게 맞춘다 - 텍스트 뒤에
// 이미지 URL(여기서는 아직 업로드 전이라 blob: URL)을 개행으로 이어붙인다.
function buildOptimisticComment({
  content,
  imageUrls,
  author,
}: {
  content?: string;
  imageUrls: string[];
  author: Comment['author'];
}): Comment {
  const text = content ?? '';
  const finalContent =
    imageUrls.length === 0
      ? text
      : text.trim()
        ? `${text}\n\n${imageUrls.join('\n')}`
        : imageUrls.join('\n');

  return {
    id: `temp-${crypto.randomUUID()}`,
    content: finalContent,
    isDeleted: false,
    createdAt: dayjs().toISOString(),
    author,
    replies: [],
    likeCount: 0,
    isLiked: false,
    linkMetadata: undefined,
  };
}

// 같은 시도인지 브라우저에서 알아보는 문자열(IdempotencyKeyUtil). 이미지는 다시 올릴 때마다 URL이 바뀌어 파일
// 속성으로 비교한다.
function buildCommentAttemptContent(
  target: string,
  { content, images = [] }: { content?: string; images?: File[] }
): string {
  const files = images.map((file) => [file.name, file.size, file.lastModified]);

  return `${target}:${JSON.stringify([content ?? '', files])}`;
}

// 임시 댓글을 서버 응답으로 바꾼다. 응답을 못 받아 목록을 다시 불러온 뒤 재시도하면 서버가 돌려준 댓글이 이미
// 목록에 있다 - 그때는 임시 댓글만 걷어내야 같은 댓글이 둘 보이지 않는다.
function settleTempComment(
  commentList: Comment[],
  tempId: string | undefined,
  saved: Comment
): Comment[] {
  if (commentList.some((comment) => comment.id === saved.id)) {
    return commentList.filter((comment) => comment.id !== tempId);
  }

  return commentList.map((comment) => (comment.id === tempId ? saved : comment));
}

// 트리(루트+답글)에서 id가 일치하는 댓글에 patch를 병합한다. PATCH 응답(CommentResponse)은
// replies/likeCount/isLiked를 항상 기본값으로 내려주므로(BE toCommentResponse), 통째로
// 치환하면 답글이 사라지거나 좋아요가 리셋된다 - 응답에서 실제로 바뀐 필드만 병합해야 한다.
function patchCommentRecursively(
  commentList: Comment[],
  targetId: string,
  patch: Partial<Comment>
): Comment[] {
  return commentList.map((comment) => {
    if (comment.id === targetId) {
      return { ...comment, ...patch };
    }

    if (comment.replies.length > 0) {
      return { ...comment, replies: patchCommentRecursively(comment.replies, targetId, patch) };
    }

    return comment;
  });
}

// 트리(루트+답글)에서 id가 일치하는 댓글을 뺀다.
function removeCommentRecursively(commentList: Comment[], targetId: string): Comment[] {
  return commentList
    .filter((comment) => comment.id !== targetId)
    .map((comment) =>
      comment.replies.length > 0
        ? { ...comment, replies: removeCommentRecursively(comment.replies, targetId) }
        : comment
    );
}

function isFirstOccurrence(id: string, seen: Set<string>): boolean {
  return seen.has(id) ? false : seen.add(id) && true;
}

// 크롤링 중인 링크 카드가 있는 동안만 댓글 목록을 다시 받는 간격을 정한다(docs/COMMENT.md §5 "링크 카드"). 간격은 쿼리
// 상태가 바뀔 때마다 다시 계산되고 타이머도 그때 다시 걸린다(query-core 5.107.1 queryObserver.js:286-300, :457-460) -
// 그래서 마지막 응답이나 캐시 변경부터 센다. 창이 보일 때만 실제로 요청한다(같은 파일 :294).
function resolveLinkPreviewRefetchInterval(
  { status, data }: Pick<QueryState<Comment[]>, 'status' | 'data'>,
  isWriting: boolean
): number | false {
  // 다시 받기가 실패하면 멈춘다 - 서버에 닿지 않으면 캐시의 표시가 풀리지 않아 끝없이 묻게 된다. 다음 조회가 성공하면 이어 간다
  if (status === 'error' || !data) {
    return false;
  }

  // 쓰기 요청 도중 받은 목록은 그 쓰기가 먼저 그려 둔 값을 옛값으로 덮는다. 임시 댓글은 따로 본다 - 캐시에 들어가는 순간
  // 멈춰야 하는데 isWriting은 다음 렌더에야 바뀐다
  if (isWriting || CommentUtil.hasOptimisticComment(data)) {
    return false;
  }

  return CommentUtil.hasPendingLinkPreview(data) ? COMMENT_LINK_PREVIEW_REFETCH_INTERVAL_MS : false;
}

// 크롤링 중인 링크 카드를 채우려고 화면이 스스로 다시 받다 실패한 것은 알리지 않는다 - 누른 동작이 아니라 글을 보고만 있던
// 사람에게도 뜬다(사용자 결정 2026-11-30, docs/COMMENT.md §5 "링크 카드"). 회색 자리만 접히고 다음에 목록을 받을 때 채워진다
const SILENT_WHILE_FILLING_LINK_PREVIEW = { manualErrorHandling: true } as const;

export const useSuspenseCommentListQuery = (postId: string) => {
  const queryClient = useQueryClient();
  // 댓글 쓰기만 고르지 않고 앱의 모든 쓰기를 센다 - 댓글 좋아요(interaction)는 성공해도 서버 값으로 화면을 맞추지 않는다
  const isWriting = useIsMutating() > 0;
  // 실패를 알릴지는 실패한 순간 쿼리에 걸려 있는 meta로 정해지고, 그 meta는 마지막으로 그린 옵션을 따른다(query-core 5.107.1
  // queryObserver.js:114-120). 목록이 바뀌면 이 훅이 다시 그려져 맞춰진다
  const isFillingLinkPreview = CommentUtil.hasPendingLinkPreview(
    queryClient.getQueryData<Comment[]>(commentKeys.list(postId)) ?? []
  );

  return useSuspenseQuery({
    queryKey: commentKeys.list(postId),
    queryFn: () => commentApi.fetchCommentList(postId),
    refetchInterval: ({ state }) => resolveLinkPreviewRefetchInterval(state, isWriting),
    meta: isFillingLinkPreview ? SILENT_WHILE_FILLING_LINK_PREVIEW : undefined,
  });
};

/**
 * hover 시 댓글 미리 로드 — useSuspenseCommentListQuery 와 동일 키/queryFn. 실패해도 토스트 없이 지워 댓글 목록이
 * 열리면 새로 요청한다
 */
export const prefetchCommentList = (queryClient: QueryClient, postId: string) => {
  prefetchQueryQuietly(queryClient, {
    queryKey: commentKeys.list(postId),
    queryFn: () => commentApi.fetchCommentList(postId),
  });
};

/**
 * 댓글이 0개인 글의 hover용 — 요청 대신 빈 목록을 캐시에 심어, 상세가 댓글 응답을 기다리지 않고 바로 그리게 한다.
 * updatedAt: 0은 오래된 값이라는 표시라 화면이 마운트할 때 한 번 다시 받아 그 사이 달린 댓글을 보여 준다(query-core
 * 5.90.16 query.js:405·:123, queryObserver.js:51·:445-452). 실제 댓글이나 진행 중인 요청을 지우지 않도록 캐시에 상태가
 * 있으면 건드리지 않는다(docs/PERFORMANCE.md "상세 첫 진입 빈 화면").
 */
export const seedEmptyCommentList = (queryClient: QueryClient, postId: string) => {
  if (queryClient.getQueryState(commentKeys.list(postId))) {
    return;
  }

  queryClient.setQueryData<Comment[]>(commentKeys.list(postId), [], { updatedAt: 0 });
};

/**
 * 렌더 중에 댓글 요청을 시작만 하고 기다리지 않는다 — useSuspenseCommentListQuery 와 동일 키/queryFn.
 * 게시글을 기다리는 suspense 경계 바깥에서 불러, 게시글이 온 뒤에야 CommentList가 마운트돼
 * 요청하던 순차 요청(워터폴)을 없앤다
 * (https://github.com/tanstack/query/blob/main/docs/framework/react/guides/prefetching.md).
 */
export const usePrefetchCommentList = (postId: string) => {
  usePrefetchQuery({
    queryKey: commentKeys.list(postId),
    queryFn: () => commentApi.fetchCommentList(postId),
  });
};

export const useSuspenseMyCommentListInfiniteQuery = () => {
  return useSuspenseInfiniteQuery({
    queryKey: commentKeys.myRoot,
    queryFn: ({ pageParam }: { pageParam: string | null }) =>
      commentApi.fetchMyCommentList({ cursor: pageParam ?? undefined, size: COMMENT_PAGE_SIZE }),
    initialPageParam: null,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    select: (data) => {
      const seen = new Set<string>();
      const commentList = data.pages
        .flatMap((page) => page.content)
        .filter((comment) => isFirstOccurrence(comment.id, seen));

      return {
        pages: data.pages,
        pageParams: data.pageParams,
        commentList,
      };
    },
  });
};

export const useCreateCommentMutation = (postId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    retry: shouldRetryIdempotentMutation,
    mutationFn: (
      {
        content,
        images,
      }: {
        content?: string;
        images?: File[];
        author: Comment['author'];
      },
      context
    ) => {
      assertMutationAuthEpochUnchanged(context);

      return IdempotencyKeyUtil.send(
        buildCommentAttemptContent(`comment:${postId}`, { content, images }),
        (key) => commentApi.createComment(postId, { content, images }, key)
      );
    },
    // 실패 원인은 폼이 버튼 위 FormAlert로 안내한다(useCreateComment) - 전역 토스트와 겹치지 않게 끈다
    meta: { manualErrorHandling: true },
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: commentKeys.list(postId) });

      const previousCommentList = queryClient.getQueryData<Comment[]>(commentKeys.list(postId));
      const blobUrls = (variables.images ?? []).map((file) => URL.createObjectURL(file));
      const tempComment = buildOptimisticComment({
        content: variables.content,
        imageUrls: blobUrls,
        author: variables.author,
      });

      queryClient.setQueryData<Comment[]>(commentKeys.list(postId), (old = []) => [
        tempComment,
        ...old,
      ]);

      return { previousCommentList, tempId: tempComment.id, blobUrls };
    },
    onSuccess: (data, _variables, context) => {
      queryClient.setQueryData<Comment[]>(commentKeys.list(postId), (old = []) =>
        settleTempComment(old, context?.tempId, data)
      );
      handleCommentCreateSuccess(queryClient, postId);
    },
    onError: (error, variables, context) => {
      if (context?.previousCommentList) {
        queryClient.setQueryData(commentKeys.list(postId), context.previousCommentList);
      }

      if (CommentUtil.isOutcomeUnknown(error) || CommentUtil.isDuplicate(error)) {
        handleCommentCreateOutcomeUnknown(queryClient, postId);
        forgetUploadedImages(variables.images);
      }
    },
    onSettled: (_data, _err, _variables, context) => {
      revokeObjectUrlsWhenUnused(context?.blobUrls ?? []);
    },
  });
};

export const useCreateReplyMutation = (postId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    retry: shouldRetryIdempotentMutation,
    mutationFn: (
      {
        commentId,
        content,
        images,
      }: {
        commentId: string;
        content?: string;
        images?: File[];
        author: Comment['author'];
      },
      context
    ) => {
      assertMutationAuthEpochUnchanged(context);

      return IdempotencyKeyUtil.send(
        buildCommentAttemptContent(`reply:${commentId}`, { content, images }),
        (key) => commentApi.createReply(commentId, { content, images }, key)
      );
    },
    // 실패 원인은 폼이 버튼 위 FormAlert로 안내한다(useCreateComment) - 전역 토스트와 겹치지 않게 끈다
    meta: { manualErrorHandling: true },
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: commentKeys.list(postId) });

      const previousCommentList = queryClient.getQueryData<Comment[]>(commentKeys.list(postId));
      const blobUrls = (variables.images ?? []).map((file) => URL.createObjectURL(file));
      const tempReply = buildOptimisticComment({
        content: variables.content,
        imageUrls: blobUrls,
        author: variables.author,
      });

      if (previousCommentList) {
        queryClient.setQueryData<Comment[]>(
          commentKeys.list(postId),
          previousCommentList.map((comment) =>
            comment.id === variables.commentId
              ? { ...comment, replies: [...comment.replies, tempReply] }
              : comment
          )
        );
      }

      return { previousCommentList, tempId: tempReply.id, blobUrls };
    },
    onSuccess: (data, variables, context) => {
      queryClient.setQueryData<Comment[]>(commentKeys.list(postId), (old = []) =>
        old.map((comment) =>
          comment.id === variables.commentId
            ? {
                ...comment,
                replies: settleTempComment(comment.replies, context?.tempId, data),
              }
            : comment
        )
      );
      handleCommentCreateSuccess(queryClient, postId);
    },
    onError: (error, variables, context) => {
      if (context?.previousCommentList) {
        queryClient.setQueryData(commentKeys.list(postId), context.previousCommentList);
      }

      if (CommentUtil.isOutcomeUnknown(error) || CommentUtil.isDuplicate(error)) {
        handleCommentCreateOutcomeUnknown(queryClient, postId);
        forgetUploadedImages(variables.images);
      }
    },
    onSettled: (_data, _err, _variables, context) => {
      revokeObjectUrlsWhenUnused(context?.blobUrls ?? []);
    },
  });
};

export const useDeleteCommentMutation = (postId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    // 응답을 못 받으면 한 번 더 보내 결과를 확인한다 - 이미 없는 댓글(404)은 실패가 아니라 첫 요청이나 다른 탭이
    // 지웠거나, 글 작성자가 글을 지워 함께 사라진 경우다(docs/COMMENT.md "삭제")
    retry: shouldRetryIdempotentMutation,
    mutationFn: async (commentId: string, context) => {
      // 다시 보내는 요청은 그 순간의 계정으로 나간다 - 누른 뒤 계정이 바뀌었으면 보내지 않는다
      assertMutationAuthEpochUnchanged(context);

      try {
        await commentApi.deleteComment(commentId);

        return { alreadyDeleted: false };
      } catch (error) {
        if (error instanceof ApiError && error.code === SERVER_ERROR_CODE.COMMENT_NOT_FOUND) {
          return { alreadyDeleted: true };
        }

        throw error;
      }
    },
    meta: { outcomeUnknownMessage: TEXTS.messages.error.deleteOutcomeUnknown },
    // 결과에 따라 문구가 갈려 meta.successMessage(정적 문자열, mutationSuccessHandler)로는 표현할 수 없다
    onSuccess: ({ alreadyDeleted }, commentId) => {
      if (alreadyDeleted) {
        // 글이 함께 지워졌으면 아래 목록 재조회도 404라 캐시가 그대로 남는다(suspense 쿼리는 데이터가 있으면
        // 오류를 던지지 않는다, @tanstack/react-query suspense.js defaultThrowOnError) - 직접 뺀다
        queryClient.setQueryData<Comment[]>(commentKeys.list(postId), (old = []) =>
          removeCommentRecursively(old, commentId)
        );
        toast.info(TEXTS.messages.info.commentAlreadyDeleted);
      } else {
        toast.success(TEXTS.messages.success.commentDeleted);
      }

      handleCommentDeleteSuccess(queryClient, postId);
    },
    onError: (error) => {
      // 로그인 만료로 끝났으면 캐시는 만료 정리가 맡는다(ErrorUtil.isSessionExpired)
      if (ErrorUtil.isSessionExpired(error)) {
        return;
      }

      handleCommentDeleteFailure(queryClient, postId);
    },
  });
};

export const useUpdateCommentMutation = (postId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    retry: shouldRetryIdempotentMutation,
    mutationFn: (
      {
        commentId,
        content,
        images,
        existingImages,
      }: {
        commentId: string;
        content?: string;
        images?: File[];
        existingImages?: string[];
      },
      context
    ) => {
      assertMutationAuthEpochUnchanged(context);

      return commentApi.updateComment(commentId, { content, images, existingImages });
    },
    // 실패 원인은 폼이 버튼 위 FormAlert로 안내한다(useUpdateComment) - 전역 토스트와 겹치지 않게 끈다
    meta: { manualErrorHandling: true },
    onSuccess: (data) => {
      // 응답을 캐시에 먼저 반영한 뒤(mutation-level onSuccess) 호출부의 onSuccess(폼 닫기)가
      // 실행되므로, 폼이 닫히는 순간엔 이미 새 내용이 캐시에 있다 - 옛 내용이 스치지 않는다.
      queryClient.setQueryData<Comment[]>(commentKeys.list(postId), (old = []) =>
        patchCommentRecursively(old, data.id, {
          content: data.content,
          linkMetadata: data.linkMetadata,
        })
      );
      handleCommentUpdateSuccess(queryClient, postId);
    },
    onError: (error, variables) => {
      if (ErrorUtil.isOutcomeUnknown(error)) {
        handleCommentUpdateSuccess(queryClient, postId);
        // 저장됐을 수 있는 이미지라, 사용자가 빼거나 취소해도 서버에서 지우지 않게 한다
        forgetUploadedImages(variables.images);
      }
    },
  });
};
