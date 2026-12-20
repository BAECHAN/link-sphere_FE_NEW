import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { http, HttpResponse, delay } from 'msw';
import { createElement, Suspense, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider, useMutation } from '@tanstack/react-query';
import { ErrorBoundary } from 'react-error-boundary';
import { server } from '@/mocks/server';
import { API_BASE_URL, API_ENDPOINTS, IDEMPOTENCY_KEY_HEADER } from '@/shared/config/api';
import { SERVER_ERROR_CODE } from '@/shared/config/error-code';
import { TEXTS } from '@/shared/config/texts';
// 전역 핸들러(mutationCache)가 붙은 실제 싱글턴이어야 안내가 몇 개 뜨는지 드러난다
// eslint-disable-next-line custom-query-rules/no-query-client-singleton-import
import { queryClient as appQueryClient } from '@/shared/lib/react-query/config/queryClient';
import { toast } from '@baechan/ui/lib/toast/toast';
import { useAuthStore } from '@/shared/store/auth.store';
import { SessionExpiredError } from '@/shared/types/common.type';
import { AuthEpochUtil } from '@/shared/utils/auth-epoch.util';
import { createQueryClientWithErrorToasts, createTestQueryClient } from '@/test/utils';
import { commentKeys } from '@/entities/comment/api/comment.keys';
import { mockComment } from '@/mocks/fixtures/comment.fixtures';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { mockAccount, mockOtherAccount } from '@/mocks/fixtures/account.fixtures';
import type { Comment } from '@/entities/comment/model/comment.schema';
import { useImageViewerStore } from '@/shared/ui/elements/dialog/image-viewer/imageViewer.store';
import { forgetUploadedImages } from '@/shared/lib/upload/uploadImageAndGetUrl';
import {
  prefetchCommentList,
  seedEmptyCommentList,
  useCreateCommentMutation,
  useCreateReplyMutation,
  useDeleteCommentMutation,
  useSuspenseCommentListQuery,
  useUpdateCommentMutation,
} from '@/entities/comment/api/comment.queries';

// 업로드 자체는 comment.api.test.ts가 본다 - 여기서는 키를 고르는 데 쓰는 파일 속성만 본다
vi.mock('@/shared/lib/upload/uploadImageAndGetUrl', () => ({
  uploadImageAndGetUrl: vi.fn(async (file: File) => `https://cdn.example.com/${file.name}`),
  forgetUploadedImages: vi.fn(),
}));

const url = (endpoint: string) => `${API_BASE_URL}${endpoint}`;

// setQueryData로 캐시를 심고 나중에 getQueryData로 검증하므로 gcTime: Infinity가 필요하다
// (createTestQueryClient 참고).
let queryClient: QueryClient;

function Wrapper({ children }: { children: ReactNode }) {
  return createElement(QueryClientProvider, { client: queryClient }, children);
}

const POST_ID = mockPost.id;
const AUTHOR = { id: mockAccount.id, nickname: mockAccount.nickname, image: null };

beforeEach(() => {
  sessionStorage.clear();
  queryClient = createTestQueryClient({ gcTime: Infinity });
  // 기본 commentHandlers는 API_BASE_URL 접두사(/api) 없이 등록돼 있어 테스트 환경
  // (VITE_API_BASE_URL) 요청 경로와 매칭되지 않는다 - url()로 명시 등록.
  server.use(
    http.post(url(API_ENDPOINTS.post.postComment(POST_ID)), () =>
      HttpResponse.json(
        { status: 201, message: 'ok', data: mockComment, timestamp: new Date().toISOString() },
        { status: 201 }
      )
    ),
    http.post(url(API_ENDPOINTS.post.commentReply('parent-comment')), () =>
      HttpResponse.json(
        {
          status: 201,
          message: 'ok',
          data: { ...mockComment, id: 'reply-uuid-1' },
          timestamp: new Date().toISOString(),
        },
        { status: 201 }
      )
    )
  );
});

describe('useCreateCommentMutation', () => {
  it('제출 즉시 임시 댓글을 목록 맨 앞에 꽂는다 (서버 응답을 기다리지 않는다)', async () => {
    // 응답을 영원히 지연시켜 낙관적 삽입 상태만 관측한다 - 실제 응답 타이밍과의 경쟁을 없앤다.
    server.use(
      http.post(url(API_ENDPOINTS.post.postComment(POST_ID)), async () => {
        await delay('infinite');
      })
    );
    const existing: Comment = { ...mockComment, id: 'comment-existing', content: '기존 댓글' };

    queryClient.setQueryData(commentKeys.list(POST_ID), [existing]);

    const { result } = renderHook(() => useCreateCommentMutation(POST_ID), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ content: '새 댓글', author: AUTHOR });
    });

    await waitFor(() => {
      const optimistic = queryClient.getQueryData<Comment[]>(commentKeys.list(POST_ID)) ?? [];

      expect(optimistic).toHaveLength(2);
      expect(optimistic[0]?.id.startsWith('temp-')).toBe(true);
      expect(optimistic[0]?.content).toBe('새 댓글');
    });
  });

  it('서버 응답이 오면 임시 댓글을 실제 댓글로 id 기준 치환한다 (재조회 없이)', async () => {
    const existing: Comment = { ...mockComment, id: 'comment-existing', content: '기존 댓글' };

    queryClient.setQueryData(commentKeys.list(POST_ID), [existing]);

    const { result } = renderHook(() => useCreateCommentMutation(POST_ID), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ content: '새 댓글', author: AUTHOR });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const settled = queryClient.getQueryData<Comment[]>(commentKeys.list(POST_ID)) ?? [];

    expect(settled).toHaveLength(2);
    // 임시 id는 남지 않고, 서버가 돌려준 실제 댓글로 교체된다 (mockComment는 id: comment-uuid-1).
    expect(settled.some((c) => c.id.startsWith('temp-'))).toBe(false);
    expect(settled.find((c) => c.id === mockComment.id)).toBeTruthy();
    expect(settled[1]).toEqual(existing);
  });

  // 응답을 못 받아 목록을 다시 불러온 뒤 재시도하면, 서버가 돌려준 댓글이 이미 목록에 있다
  it('돌려받은 댓글이 이미 목록에 있으면 임시 댓글만 걷어내 같은 댓글이 둘 보이지 않는다', async () => {
    queryClient.setQueryData(commentKeys.list(POST_ID), [mockComment]);

    const { result } = renderHook(() => useCreateCommentMutation(POST_ID), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ content: mockComment.content, author: AUTHOR });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const settled = queryClient.getQueryData<Comment[]>(commentKeys.list(POST_ID)) ?? [];

    expect(settled.map((comment) => comment.id)).toEqual([mockComment.id]);
  });

  it('응답을 못 받은 뒤 같은 내용을 다시 보내면 같은 키이고, 내용이 다르면 새 키다', async () => {
    const received: (string | null)[] = [];

    server.use(
      http.post(url(API_ENDPOINTS.post.postComment(POST_ID)), ({ request }) => {
        received.push(request.headers.get(IDEMPOTENCY_KEY_HEADER));

        return HttpResponse.json({}, { status: 504 });
      })
    );

    const { result } = renderHook(() => useCreateCommentMutation(POST_ID), { wrapper: Wrapper });
    const submit = async (content: string) => {
      await act(async () => {
        await result.current.mutateAsync({ content, author: AUTHOR }).catch(() => undefined);
      });
    };

    // 누를 때마다 응답을 못 받아 1번 더 보내므로 2번씩 나간다
    await submit('같은 키 댓글');
    await submit('같은 키 댓글');
    await submit('고친 댓글');

    expect(received).toHaveLength(6);
    expect(received[0]).toBeTruthy();
    expect(new Set(received.slice(0, 4)).size).toBe(1);
    expect(received[4]).not.toBe(received[0]);
    expect(received[5]).toBe(received[4]);
  });

  // 이미지는 다시 올릴 때마다 URL이 바뀌므로 파일 속성이 같아야 같은 시도다
  it('같은 본문이라도 첨부 파일이 다르면 새 키다', async () => {
    const received: (string | null)[] = [];

    server.use(
      http.post(url(API_ENDPOINTS.post.postComment(POST_ID)), ({ request }) => {
        received.push(request.headers.get(IDEMPOTENCY_KEY_HEADER));

        return HttpResponse.json({}, { status: 504 });
      })
    );

    const { result } = renderHook(() => useCreateCommentMutation(POST_ID), { wrapper: Wrapper });
    const submit = async (images: File[]) => {
      await act(async () => {
        await result.current
          .mutateAsync({ content: '첨부 댓글', images, author: AUTHOR })
          .catch(() => undefined);
      });
    };
    const first = new File(['aaa'], 'a.png', { type: 'image/png', lastModified: 1 });
    const second = new File(['bbbb'], 'b.png', { type: 'image/png', lastModified: 2 });

    // 누를 때마다 응답을 못 받아 1번 더 보내므로 2번씩 나간다
    await submit([first]);
    await submit([first]);
    await submit([second]);

    expect(received).toHaveLength(6);
    expect(new Set(received.slice(0, 4)).size).toBe(1);
    expect(received[4]).not.toBe(received[0]);
    expect(received[5]).toBe(received[4]);
  });

  it('409 DUPLICATE_COMMENT면 롤백하고 목록을 다시 불러온다', async () => {
    server.use(
      http.post(url(API_ENDPOINTS.post.postComment(POST_ID)), () =>
        HttpResponse.json(
          { status: 409, code: SERVER_ERROR_CODE.DUPLICATE_COMMENT, message: 'duplicate' },
          { status: 409 }
        )
      )
    );
    const existing: Comment = { ...mockComment, id: 'comment-existing', content: '기존 댓글' };

    queryClient.setQueryData(commentKeys.list(POST_ID), [existing]);

    const { result } = renderHook(() => useCreateCommentMutation(POST_ID), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ content: '방금 쓴 댓글', author: AUTHOR });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(queryClient.getQueryData<Comment[]>(commentKeys.list(POST_ID))).toEqual([existing]);
    expect(queryClient.getQueryState(commentKeys.list(POST_ID))?.isInvalidated).toBe(true);
  });

  it('실패하면 임시 댓글을 걷어내고 이전 목록으로 롤백한다', async () => {
    server.use(
      http.post(url(API_ENDPOINTS.post.postComment(POST_ID)), () =>
        HttpResponse.json({}, { status: 500 })
      )
    );
    const existing: Comment = { ...mockComment, id: 'comment-existing', content: '기존 댓글' };

    queryClient.setQueryData(commentKeys.list(POST_ID), [existing]);

    const { result } = renderHook(() => useCreateCommentMutation(POST_ID), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ content: '실패할 댓글', author: AUTHOR });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(queryClient.getQueryData<Comment[]>(commentKeys.list(POST_ID))).toEqual([existing]);
  });

  it('응답 없이 끝나면(504) 저장됐을 수 있으니 댓글 목록을 서버에서 다시 불러온다', async () => {
    const saved: Comment = { ...mockComment, id: 'comment-saved', content: '사실은 저장된 댓글' };

    server.use(
      http.post(url(API_ENDPOINTS.post.postComment(POST_ID)), () =>
        HttpResponse.json({}, { status: 504 })
      ),
      http.get(url(API_ENDPOINTS.post.postComment(POST_ID)), () =>
        HttpResponse.json({ status: 200, message: 'ok', data: [saved], timestamp: '' })
      )
    );
    queryClient.setQueryData(commentKeys.list(POST_ID), []);
    // 무효화가 재조회로 이어지려면 그 쿼리를 보는 화면(관찰자)이 있어야 한다
    renderHook(() => useSuspenseCommentListQuery(POST_ID), { wrapper: Wrapper });

    const { result } = renderHook(() => useCreateCommentMutation(POST_ID), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ content: '사실은 저장된 댓글', author: AUTHOR });
    });

    await waitFor(() =>
      expect(queryClient.getQueryData<Comment[]>(commentKeys.list(POST_ID))).toEqual([saved])
    );
  });

  it('결과가 확실한 실패(500)면 목록을 다시 불러오지 않는다', async () => {
    let refetched = false;

    server.use(
      http.post(url(API_ENDPOINTS.post.postComment(POST_ID)), () =>
        HttpResponse.json({}, { status: 500 })
      ),
      http.get(url(API_ENDPOINTS.post.postComment(POST_ID)), () => {
        refetched = true;

        return HttpResponse.json({ status: 200, message: 'ok', data: [], timestamp: '' });
      })
    );
    queryClient.setQueryData(commentKeys.list(POST_ID), []);
    renderHook(() => useSuspenseCommentListQuery(POST_ID), { wrapper: Wrapper });

    const { result } = renderHook(() => useCreateCommentMutation(POST_ID), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ content: '실패할 댓글', author: AUTHOR });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(refetched).toBe(false);
  });
});

describe('useCreateReplyMutation', () => {
  it('제출 즉시 부모 댓글의 replies에 임시 답글을 추가한다 (서버 응답을 기다리지 않는다)', async () => {
    server.use(
      http.post(url(API_ENDPOINTS.post.commentReply('parent-comment')), async () => {
        await delay('infinite');
      })
    );
    const parent: Comment = { ...mockComment, id: 'parent-comment', replies: [] };

    queryClient.setQueryData(commentKeys.list(POST_ID), [parent]);

    const { result } = renderHook(() => useCreateReplyMutation(POST_ID), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({
        commentId: 'parent-comment',
        content: '새 답글',
        author: { id: mockOtherAccount.id, nickname: mockOtherAccount.nickname, image: null },
      });
    });

    await waitFor(() => {
      const optimistic = (queryClient.getQueryData<Comment[]>(commentKeys.list(POST_ID)) ?? [])[0];

      expect(optimistic?.replies).toHaveLength(1);
      expect(optimistic?.replies[0]?.id.startsWith('temp-')).toBe(true);
    });
  });

  it('서버 응답이 오면 부모의 replies에서 임시 답글을 실제 답글로 치환한다', async () => {
    const parent: Comment = { ...mockComment, id: 'parent-comment', replies: [] };

    queryClient.setQueryData(commentKeys.list(POST_ID), [parent]);

    const { result } = renderHook(() => useCreateReplyMutation(POST_ID), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({
        commentId: 'parent-comment',
        content: '새 답글',
        author: { id: mockOtherAccount.id, nickname: mockOtherAccount.nickname, image: null },
      });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const settled = (queryClient.getQueryData<Comment[]>(commentKeys.list(POST_ID)) ?? [])[0];

    expect(settled?.replies).toHaveLength(1);
    expect(settled?.replies[0]?.id).toBe('reply-uuid-1');
  });

  it('돌려받은 답글이 이미 목록에 있으면 임시 답글만 걷어낸다', async () => {
    const reply: Comment = { ...mockComment, id: 'reply-uuid-1', content: '새 답글' };
    const parent: Comment = { ...mockComment, id: 'parent-comment', replies: [reply] };

    queryClient.setQueryData(commentKeys.list(POST_ID), [parent]);

    const { result } = renderHook(() => useCreateReplyMutation(POST_ID), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ commentId: 'parent-comment', content: '새 답글', author: AUTHOR });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const settled = (queryClient.getQueryData<Comment[]>(commentKeys.list(POST_ID)) ?? [])[0];

    expect(settled?.replies.map((item) => item.id)).toEqual(['reply-uuid-1']);
  });

  it('응답을 못 받은 뒤 같은 답글을 다시 보내면 같은 키를 쓴다', async () => {
    const received: (string | null)[] = [];

    server.use(
      http.post(url(API_ENDPOINTS.post.commentReply('parent-comment')), ({ request }) => {
        received.push(request.headers.get(IDEMPOTENCY_KEY_HEADER));

        return HttpResponse.json({}, { status: 504 });
      })
    );

    const { result } = renderHook(() => useCreateReplyMutation(POST_ID), { wrapper: Wrapper });
    const submit = async () => {
      await act(async () => {
        await result.current
          .mutateAsync({ commentId: 'parent-comment', content: '다시 쓸 답글', author: AUTHOR })
          .catch(() => undefined);
      });
    };

    await submit();
    await submit();

    expect(received[0]).toBeTruthy();
    expect(received[1]).toBe(received[0]);
  });
});

// 저장됐을지 모르는 댓글을 목록에서 보고 지우면 서버가 그 이미지도 지운다 - 다시 등록할 때 그 주소를 쓰면 깨진 이미지가 된다
describe('등록 결과에 따라 올린 이미지를 다시 쓸지', () => {
  const image = new File(['aaa'], 'a.png', { type: 'image/png' });
  const respondWith = (status: number, code?: string) => {
    const respond = () => HttpResponse.json({ status, code }, { status });

    server.use(
      http.post(url(API_ENDPOINTS.post.postComment(POST_ID)), respond),
      http.post(url(API_ENDPOINTS.post.commentReply('parent-comment')), respond)
    );
  };

  beforeEach(() => {
    vi.mocked(forgetUploadedImages).mockClear();
  });

  it.each([
    ['응답을 못 받음(504)', 504, undefined],
    ['방금 등록한 내용(409)', 409, SERVER_ERROR_CODE.DUPLICATE_COMMENT],
  ])('댓글·답글: %s이면 올린 이미지를 잊는다', async (_name, status, code) => {
    respondWith(status, code);
    const { result } = renderHook(
      () => ({
        comment: useCreateCommentMutation(POST_ID),
        reply: useCreateReplyMutation(POST_ID),
      }),
      { wrapper: Wrapper }
    );

    await act(async () => {
      await result.current.comment
        .mutateAsync({ content: '댓글', images: [image], author: AUTHOR })
        .catch(() => undefined);
    });
    expect(forgetUploadedImages).toHaveBeenCalledExactlyOnceWith([image]);

    await act(async () => {
      await result.current.reply
        .mutateAsync({
          commentId: 'parent-comment',
          content: '답글',
          images: [image],
          author: AUTHOR,
        })
        .catch(() => undefined);
    });
    expect(forgetUploadedImages).toHaveBeenCalledTimes(2);
  });

  it('저장되지 않은 것이 확실하면(500) 잊지 않아 다시 올리지 않는다', async () => {
    respondWith(500);
    const { result } = renderHook(() => useCreateCommentMutation(POST_ID), { wrapper: Wrapper });

    await act(async () => {
      await result.current
        .mutateAsync({ content: '댓글', images: [image], author: AUTHOR })
        .catch(() => undefined);
    });

    expect(forgetUploadedImages).not.toHaveBeenCalled();
  });
});

// 업로드 중인 이미지를 확대 창으로 보다가 등록이 끝나면, 보던 임시 주소(blob:)가 해제돼 다음 쪽부터 깨졌다
describe('등록이 끝날 때 임시 이미지 주소 해제', () => {
  const IMAGE = new File(['aaa'], 'a.png', { type: 'image/png' });
  let revokeSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    useImageViewerStore.setState({ images: [], currentIndex: 0 });
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:temp-1');
    revokeSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('확대 창 없이 등록하면 응답 뒤 바로 해제한다', async () => {
    queryClient.setQueryData(commentKeys.list(POST_ID), []);
    const { result } = renderHook(() => useCreateCommentMutation(POST_ID), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ images: [IMAGE], author: AUTHOR });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(revokeSpy).toHaveBeenCalledWith('blob:temp-1');
  });

  it('댓글: 확대 창이 임시 이미지를 보고 있으면 다른 이미지로 바뀔 때까지 해제하지 않는다', async () => {
    queryClient.setQueryData(commentKeys.list(POST_ID), []);
    useImageViewerStore.getState().setImages([{ src: 'blob:temp-1', alt: '1' }]);
    const { result } = renderHook(() => useCreateCommentMutation(POST_ID), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ images: [IMAGE], author: AUTHOR });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(revokeSpy).not.toHaveBeenCalledWith('blob:temp-1');

    act(() => {
      useImageViewerStore.getState().setImage({ src: 'https://cdn.example.com/x.png', alt: 'x' });
    });

    expect(revokeSpy).toHaveBeenCalledWith('blob:temp-1');
  });

  it('답글: 확대 창이 임시 이미지를 보고 있으면 다른 이미지로 바뀔 때까지 해제하지 않는다', async () => {
    const parent: Comment = { ...mockComment, id: 'parent-comment', replies: [] };

    queryClient.setQueryData(commentKeys.list(POST_ID), [parent]);
    useImageViewerStore.getState().setImages([{ src: 'blob:temp-1', alt: '1' }]);
    const { result } = renderHook(() => useCreateReplyMutation(POST_ID), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ commentId: 'parent-comment', images: [IMAGE], author: AUTHOR });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(revokeSpy).not.toHaveBeenCalledWith('blob:temp-1');

    act(() => {
      useImageViewerStore.getState().setImage({ src: 'https://cdn.example.com/x.png', alt: 'x' });
    });

    expect(revokeSpy).toHaveBeenCalledWith('blob:temp-1');
  });
});

describe('useUpdateCommentMutation', () => {
  it('루트 댓글 수정 성공 시 content는 응답으로 바뀌고 likeCount·isLiked·replies는 캐시 값을 유지한다', async () => {
    // BE PATCH 응답은 replies/likeCount/isLiked를 항상 기본값(lossy)으로 내려준다 -
    // 그대로 덮어쓰면 좋아요 수가 0으로 리셋되고 답글이 사라지는 회귀가 생긴다.
    const reply: Comment = { ...mockComment, id: 'reply-1', content: '답글' };
    const target: Comment = {
      ...mockComment,
      id: 'comment-existing',
      content: '수정 전',
      likeCount: 3,
      isLiked: true,
      replies: [reply],
    };

    queryClient.setQueryData(commentKeys.list(POST_ID), [target]);

    server.use(
      http.patch(url(API_ENDPOINTS.post.comment('comment-existing')), () =>
        HttpResponse.json(
          {
            status: 200,
            message: 'ok',
            data: {
              ...mockComment,
              id: 'comment-existing',
              content: '수정 후',
              likeCount: 0,
              isLiked: false,
              replies: [],
            },
            timestamp: new Date().toISOString(),
          },
          { status: 200 }
        )
      )
    );

    const { result } = renderHook(() => useUpdateCommentMutation(POST_ID), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ commentId: 'comment-existing', content: '수정 후' });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const settled = (queryClient.getQueryData<Comment[]>(commentKeys.list(POST_ID)) ?? [])[0];

    expect(settled?.content).toBe('수정 후');
    expect(settled?.likeCount).toBe(3);
    expect(settled?.isLiked).toBe(true);
    expect(settled?.replies).toEqual([reply]);
  });

  it('답글 수정 성공 시 부모의 replies에서 해당 답글만 갱신되고 형제 답글은 그대로다', async () => {
    const editedReply: Comment = { ...mockComment, id: 'reply-1', content: '답글 수정 전' };
    const siblingReply: Comment = { ...mockComment, id: 'reply-2', content: '형제 답글' };
    const parent: Comment = {
      ...mockComment,
      id: 'parent-comment',
      replies: [editedReply, siblingReply],
    };

    queryClient.setQueryData(commentKeys.list(POST_ID), [parent]);

    server.use(
      http.patch(url(API_ENDPOINTS.post.comment('reply-1')), () =>
        HttpResponse.json(
          {
            status: 200,
            message: 'ok',
            data: { ...mockComment, id: 'reply-1', content: '답글 수정 후' },
            timestamp: new Date().toISOString(),
          },
          { status: 200 }
        )
      )
    );

    const { result } = renderHook(() => useUpdateCommentMutation(POST_ID), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ commentId: 'reply-1', content: '답글 수정 후' });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const settled = (queryClient.getQueryData<Comment[]>(commentKeys.list(POST_ID)) ?? [])[0];

    expect(settled?.replies.find((r) => r.id === 'reply-1')?.content).toBe('답글 수정 후');
    expect(settled?.replies.find((r) => r.id === 'reply-2')).toEqual(siblingReply);
  });

  it('수정 성공 후에도 댓글 목록 쿼리를 invalidate한다 (정합성 백스톱)', async () => {
    const target: Comment = { ...mockComment, id: 'comment-existing', content: '수정 전' };

    queryClient.setQueryData(commentKeys.list(POST_ID), [target]);

    server.use(
      http.patch(url(API_ENDPOINTS.post.comment('comment-existing')), () =>
        HttpResponse.json(
          {
            status: 200,
            message: 'ok',
            data: { ...mockComment, id: 'comment-existing', content: '수정 후' },
            timestamp: new Date().toISOString(),
          },
          { status: 200 }
        )
      )
    );

    const { result } = renderHook(() => useUpdateCommentMutation(POST_ID), { wrapper: Wrapper });

    act(() => {
      result.current.mutate({ commentId: 'comment-existing', content: '수정 후' });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    await waitFor(() => {
      expect(queryClient.getQueryState(commentKeys.list(POST_ID))?.isInvalidated).toBe(true);
    });
  });
});

describe('useDeleteCommentMutation', () => {
  const COMMENT_ID = mockComment.id;
  const respondDelete = (status: number, code?: string) => {
    server.use(
      http.delete(url(API_ENDPOINTS.post.comment(COMMENT_ID)), () =>
        status === 204
          ? new HttpResponse(null, { status })
          : HttpResponse.json({ status, code, message: 'boom', timestamp: '' }, { status })
      )
    );
  };
  const spyToasts = () => ({
    success: vi.spyOn(toast, 'success'),
    info: vi.spyOn(toast, 'info'),
    error: vi.spyOn(toast, 'error'),
  });
  const cachedComments = () => queryClient.getQueryData<Comment[]>(commentKeys.list(POST_ID));
  const isListInvalidated = () =>
    queryClient.getQueryState(commentKeys.list(POST_ID))?.isInvalidated;

  beforeEach(() => {
    vi.restoreAllMocks();
    // 앱과 같은 전역 핸들러를 거쳐야 안내가 몇 개 뜨는지 알 수 있다(meta 토스트 + 직접 부른 토스트)
    queryClient = appQueryClient;
    queryClient.setQueryData(commentKeys.list(POST_ID), [mockComment]);
  });

  afterEach(() => {
    appQueryClient.clear();
  });

  it('서버가 지우면 성공 안내 1개만 띄우고 목록을 다시 받는다', async () => {
    respondDelete(204);
    const toasts = spyToasts();
    const { result } = renderHook(() => useDeleteCommentMutation(POST_ID), { wrapper: Wrapper });

    await act(async () => {
      await result.current.mutateAsync(COMMENT_ID);
    });

    expect(toasts.success.mock.calls).toEqual([[TEXTS.messages.success.commentDeleted]]);
    expect(toasts.info).not.toHaveBeenCalled();
    expect(toasts.error).not.toHaveBeenCalled();
    expect(isListInvalidated()).toBe(true);
  });

  it('이미 없는 댓글(404)이면 목록에서 빼고 정보 안내 1개만 띄운다', async () => {
    respondDelete(404, SERVER_ERROR_CODE.COMMENT_NOT_FOUND);
    const toasts = spyToasts();
    const { result } = renderHook(() => useDeleteCommentMutation(POST_ID), { wrapper: Wrapper });

    await act(async () => {
      await result.current.mutateAsync(COMMENT_ID);
    });

    expect(cachedComments()).toEqual([]);
    expect(isListInvalidated()).toBe(true);
    expect(toasts.info.mock.calls).toEqual([[TEXTS.messages.info.commentAlreadyDeleted]]);
    expect(toasts.success).not.toHaveBeenCalled();
    expect(toasts.error).not.toHaveBeenCalled();
  });

  it('이미 없는 답글이면 부모 안에서만 뺀다', async () => {
    respondDelete(404, SERVER_ERROR_CODE.COMMENT_NOT_FOUND);
    const parent = { ...mockComment, id: 'parent-comment', replies: [mockComment] };

    queryClient.setQueryData(commentKeys.list(POST_ID), [parent]);
    const { result } = renderHook(() => useDeleteCommentMutation(POST_ID), { wrapper: Wrapper });

    await act(async () => {
      await result.current.mutateAsync(COMMENT_ID);
    });

    expect(cachedComments()).toEqual([{ ...parent, replies: [] }]);
  });

  // 글 작성자가 글을 지우면 댓글도 함께 사라지고(FK cascade) 목록 재조회도 404다. 캐시가 있는 suspense 쿼리는
  // 실패해도 이전 데이터를 그대로 그리므로(suspense.js defaultThrowOnError) 직접 빼지 않으면 지운 댓글이 남는다
  it('글이 함께 지워져 목록 재조회도 404여도 그 댓글은 화면에서 빠진다', async () => {
    queryClient = createTestQueryClient({ gcTime: Infinity });
    queryClient.setQueryData(commentKeys.list(POST_ID), [mockComment]);
    respondDelete(404, SERVER_ERROR_CODE.COMMENT_NOT_FOUND);
    server.use(
      http.get(url(API_ENDPOINTS.post.postComment(POST_ID)), () =>
        HttpResponse.json(
          { status: 404, code: SERVER_ERROR_CODE.POST_NOT_FOUND, message: 'gone', timestamp: '' },
          { status: 404 }
        )
      )
    );
    const { result: comments } = renderHook(() => useSuspenseCommentListQuery(POST_ID), {
      wrapper: Wrapper,
    });
    const { result } = renderHook(() => useDeleteCommentMutation(POST_ID), { wrapper: Wrapper });

    await act(async () => {
      await result.current.mutateAsync(COMMENT_ID);
    });

    await waitFor(() =>
      expect(queryClient.getQueryState(commentKeys.list(POST_ID))?.status).toBe('error')
    );
    expect(comments.current.data).toEqual([]);
  });

  it('그 밖의 실패(500)면 실패 안내 뒤 목록을 서버 기준으로 다시 받는다', async () => {
    respondDelete(500, 'INTERNAL_SERVER_ERROR');
    const toasts = spyToasts();
    const { result } = renderHook(() => useDeleteCommentMutation(POST_ID), { wrapper: Wrapper });

    act(() => {
      result.current.mutate(COMMENT_ID);
    });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(cachedComments()).toEqual([mockComment]);
    expect(isListInvalidated()).toBe(true);
    expect(toasts.error).toHaveBeenCalledTimes(1);
    expect(toasts.error.mock.calls[0]?.[0]).toBe(TEXTS.messages.error.serverError);
    expect(toasts.info).not.toHaveBeenCalled();
    expect(toasts.success).not.toHaveBeenCalled();
  });

  describe('응답을 못 받으면(연결 끊김·504) 한 번 더 보내 결과를 확인한다', () => {
    const CUT = () => HttpResponse.error();
    const GONE = () =>
      HttpResponse.json(
        { status: 404, code: SERVER_ERROR_CODE.COMMENT_NOT_FOUND, message: 'gone', timestamp: '' },
        { status: 404 }
      );
    const DELETED = () => new HttpResponse(null, { status: 204 });
    /** 차례대로 응답하고, 온 요청 수를 센다 */
    const respondInOrder = (responses: (() => Response)[]) => {
      const calls = { count: 0 };

      server.use(
        http.delete(url(API_ENDPOINTS.post.comment(COMMENT_ID)), () => {
          calls.count += 1;

          return responses[Math.min(calls.count, responses.length) - 1]!();
        })
      );

      return calls;
    };
    const deleteAndSettle = async () => {
      const { result } = renderHook(() => useDeleteCommentMutation(POST_ID), { wrapper: Wrapper });

      await act(async () => {
        await result.current.mutateAsync(COMMENT_ID).catch(() => undefined);
      });
    };

    it('첫 요청이 지운 경우(다시 보내니 404) 목록에서 빼고 이미 삭제 안내만 띄운다', async () => {
      const calls = respondInOrder([CUT, GONE]);
      const toasts = spyToasts();

      await deleteAndSettle();

      expect(calls.count).toBe(2);
      expect(cachedComments()).toEqual([]);
      expect(toasts.info.mock.calls).toEqual([[TEXTS.messages.info.commentAlreadyDeleted]]);
      expect(toasts.success).not.toHaveBeenCalled();
      expect(toasts.error).not.toHaveBeenCalled();
    });

    it('첫 요청이 서버에 못 간 경우(다시 보내니 204) 성공 안내만 띄운다', async () => {
      const calls = respondInOrder([CUT, DELETED]);
      const toasts = spyToasts();

      await deleteAndSettle();

      expect(calls.count).toBe(2);
      expect(toasts.success.mock.calls).toEqual([[TEXTS.messages.success.commentDeleted]]);
      expect(toasts.error).not.toHaveBeenCalled();
    });

    it('두 번 다 응답이 없으면 댓글을 두고 확인하지 못했다고 안내한 뒤 목록을 다시 받는다', async () => {
      const calls = respondInOrder([CUT]);
      const toasts = spyToasts();

      await deleteAndSettle();

      expect(calls.count).toBe(2);
      expect(cachedComments()).toEqual([mockComment]);
      expect(isListInvalidated()).toBe(true);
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

      await deleteAndSettle();

      expect(calls.count).toBe(1);
    });

    // 누른 계정의 동작이 바뀐 계정으로 실행되면 안 된다(mutation-auth-epoch.ts)
    it('다시 보내기 전에 계정이 바뀌었으면 보내지 않는다', async () => {
      const calls = { count: 0 };

      server.use(
        http.delete(url(API_ENDPOINTS.post.comment(COMMENT_ID)), () => {
          calls.count += 1;
          AuthEpochUtil.markLogout();

          return HttpResponse.error();
        })
      );

      await deleteAndSettle();

      expect(calls.count).toBe(1);
    });
  });

  it('로그인 만료로 끝나면 목록을 다시 받지 않는다(캐시는 만료 정리가 맡는다)', async () => {
    // 보호 경로의 만료는 무음 만료로 끝난다(account.queries.test.ts 선례)
    useAuthStore.getState().expireSession(`/post/${POST_ID}`);
    respondDelete(401, SERVER_ERROR_CODE.NOT_LOGGED_IN);
    const { result } = renderHook(() => useDeleteCommentMutation(POST_ID), { wrapper: Wrapper });

    act(() => {
      result.current.mutate(COMMENT_ID);
    });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.error).toBeInstanceOf(SessionExpiredError);
    expect(isListInvalidated()).toBe(false);
  });
});

// 게시글 카드 💬·내 댓글 카드 hover의 미리 받기 - 화면이 없을 때 실패하면 조용히 지워, 상세 화면이 열릴 때
// 새로 요청하게 한다(#491 3번)
describe('prefetchCommentList', () => {
  let commentRequests: number;
  let errorToasts: string[];

  beforeEach(() => {
    commentRequests = 0;
    ({ queryClient, errorToasts } = createQueryClientWithErrorToasts());
  });

  /** 댓글 목록이 500으로 실패하다가 recover 뒤로는 성공한다 */
  function mockCommentList() {
    let failing = true;

    server.use(
      http.get(url(API_ENDPOINTS.post.postComment(POST_ID)), () => {
        commentRequests += 1;

        if (failing) {
          return HttpResponse.json(
            { status: 500, message: 'fail', timestamp: '' },
            { status: 500 }
          );
        }

        return HttpResponse.json({
          status: 200,
          message: 'ok',
          data: [mockComment],
          timestamp: '',
        });
      })
    );

    return {
      recover: () => {
        failing = false;
      },
    };
  }

  it('실패해도 에러 토스트를 띄우지 않고, 실패한 쿼리를 캐시에서 지운다', async () => {
    mockCommentList();

    prefetchCommentList(queryClient, POST_ID);

    await waitFor(() => expect(queryClient.isFetching()).toBe(0));
    expect(queryClient.getQueryState(commentKeys.list(POST_ID))).toBeUndefined();
    expect(errorToasts).toEqual([]);
  });

  it('실패한 뒤 댓글 목록이 열리면 새로 요청해 보여 준다', async () => {
    const comments = mockCommentList();

    prefetchCommentList(queryClient, POST_ID);
    await waitFor(() => expect(queryClient.isFetching()).toBe(0));
    comments.recover();
    const requestsBeforeScreen = commentRequests;

    const { result } = renderHook(() => useSuspenseCommentListQuery(POST_ID), {
      wrapper: ({ children }: { children: ReactNode }) =>
        createElement(
          Wrapper,
          null,
          createElement(
            ErrorBoundary,
            { fallback: createElement('div', null, 'comments-error') },
            createElement(Suspense, { fallback: null }, children)
          )
        ),
    });

    await waitFor(() => expect(result.current?.data).toEqual([mockComment]));
    expect(commentRequests - requestsBeforeScreen).toBe(1);
  });
});

describe('seedEmptyCommentList', () => {
  // 운영 staleTime - 심은 값이 이 시간 안에도 오래된 값으로 취급되는지 보려면 같은 값이어야 한다
  const PRODUCTION_STALE_TIME_MS = 3 * 60 * 1000;
  let commentRequests: number;
  let serverCommentList: Comment[];

  beforeEach(() => {
    commentRequests = 0;
    serverCommentList = [];
    queryClient = createTestQueryClient({ gcTime: Infinity, staleTime: PRODUCTION_STALE_TIME_MS });
    server.use(
      http.get(url(API_ENDPOINTS.post.postComment(POST_ID)), () => {
        commentRequests += 1;

        return HttpResponse.json({
          status: 200,
          message: 'ok',
          data: serverCommentList,
          timestamp: '',
        });
      })
    );
  });

  it('요청 없이 빈 목록을 오래된 값으로 심는다', () => {
    seedEmptyCommentList(queryClient, POST_ID);

    const state = queryClient.getQueryState(commentKeys.list(POST_ID));

    expect(state?.data).toEqual([]);
    expect(state?.dataUpdatedAt).toBe(0);
    expect(commentRequests).toBe(0);
  });

  it('이미 받은 댓글을 덮어쓰지 않는다', () => {
    queryClient.setQueryData(commentKeys.list(POST_ID), [mockComment]);

    seedEmptyCommentList(queryClient, POST_ID);

    expect(queryClient.getQueryData(commentKeys.list(POST_ID))).toEqual([mockComment]);
  });

  it('받는 중인 요청을 건드리지 않아 응답이 그대로 캐시에 들어간다', async () => {
    serverCommentList = [mockComment];

    prefetchCommentList(queryClient, POST_ID);
    seedEmptyCommentList(queryClient, POST_ID);

    expect(queryClient.getQueryData(commentKeys.list(POST_ID))).toBeUndefined();
    await waitFor(() =>
      expect(queryClient.getQueryData(commentKeys.list(POST_ID))).toEqual([mockComment])
    );
    expect(commentRequests).toBe(1);
  });

  it('댓글 목록은 멈추지 않고 빈 목록을 바로 그린 뒤, 한 번 다시 받아 그 사이 달린 댓글을 보여 준다', async () => {
    serverCommentList = [mockComment];
    seedEmptyCommentList(queryClient, POST_ID);

    const { result } = renderHook(() => useSuspenseCommentListQuery(POST_ID), { wrapper: Wrapper });

    expect(result.current.data).toEqual([]);
    await waitFor(() => expect(result.current.data).toEqual([mockComment]));
    expect(commentRequests).toBe(1);
  });

  it('다시 받기가 실패하면 에러 화면 대신 빈 목록을 유지하고 토스트를 띄운다', async () => {
    const { queryClient: toastQueryClient, errorToasts } = createQueryClientWithErrorToasts();

    queryClient = toastQueryClient;
    server.use(
      http.get(url(API_ENDPOINTS.post.postComment(POST_ID)), () =>
        HttpResponse.json({ status: 500, message: 'fail', timestamp: '' }, { status: 500 })
      )
    );
    seedEmptyCommentList(queryClient, POST_ID);

    const { result } = renderHook(() => useSuspenseCommentListQuery(POST_ID), { wrapper: Wrapper });

    await waitFor(() => expect(errorToasts).toHaveLength(1));
    expect(result.current.data).toEqual([]);
  });
});

// 외부 링크의 크롤링은 등록·수정 응답이 나간 뒤에 끝난다 - 서버가 "크롤링 중"이라고 표시한 카드가 있는 동안만 2초 간격으로
// 목록을 다시 받는다(docs/COMMENT.md §5 "링크 카드")
describe('useSuspenseCommentListQuery - 크롤링 중인 링크 카드', () => {
  // 사용자 결정(2026-11-29): 2초 간격
  const POLL_INTERVAL_MS = 2_000;
  const LONG_ENOUGH_MS = 60_000;
  const LINK_URL = 'https://example.com/article';
  const pendingLink: Comment = {
    ...mockComment,
    id: 'comment-link',
    content: `참고 ${LINK_URL}`,
    linkMetadata: {
      url: LINK_URL,
      title: LINK_URL,
      description: null,
      ogImage: null,
      isPending: true,
    },
  };
  const crawledLink: Comment = {
    ...pendingLink,
    linkMetadata: {
      url: LINK_URL,
      title: '크롤링한 제목',
      description: '크롤링한 설명',
      ogImage: 'https://example.com/og.png',
      isPending: false,
    },
  };
  let listRequests: number;
  let serverCommentList: Comment[];
  let isListFailing: boolean;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    listRequests = 0;
    serverCommentList = [pendingLink];
    isListFailing = false;
    // 심어 둔 목록을 마운트 때 다시 받지 않아야 주기로 나간 요청만 센다
    queryClient = createTestQueryClient({ gcTime: Infinity, staleTime: Infinity });
    server.use(
      http.get(url(API_ENDPOINTS.post.postComment(POST_ID)), () => {
        listRequests += 1;

        if (isListFailing) {
          return HttpResponse.json(
            { status: 500, message: 'fail', timestamp: '' },
            { status: 500 }
          );
        }

        return HttpResponse.json({
          status: 200,
          message: 'ok',
          data: serverCommentList,
          timestamp: '',
        });
      })
    );
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const listState = () => queryClient.getQueryState<Comment[]>(commentKeys.list(POST_ID));

  const advance = (ms: number) => {
    act(() => {
      vi.advanceTimersByTime(ms);
    });
  };

  // setInterval을 가짜로 바꾸면 waitFor도 다시 확인하지 못한다(@testing-library/dom 10.4.2 wait-for.js:91이 setInterval을
  // 쓴다) - 진짜 setTimeout으로 한 박자씩 넘기며 본다. act 안에서 넘겨야 쓰기 요청 수의 리렌더가 반영된다
  const waitUntil = async (check: () => boolean) => {
    for (let attempt = 0; attempt < 200 && !check(); attempt += 1) {
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 5));
      });
    }

    expect(check()).toBe(true);
  };

  const expectNoRefetchFor = (ms: number) => {
    const requestsBefore = listRequests;

    advance(ms);

    expect(listState()?.fetchStatus).toBe('idle');
    expect(listRequests).toBe(requestsBefore);
  };

  it('크롤링 중인 카드가 있으면 2초 뒤 다시 받고, 채워진 응답이 오면 멈춘다', async () => {
    queryClient.setQueryData(commentKeys.list(POST_ID), [pendingLink]);
    renderHook(() => useSuspenseCommentListQuery(POST_ID), { wrapper: Wrapper });

    advance(POLL_INTERVAL_MS - 1);
    expect(listState()?.fetchStatus).toBe('idle');

    advance(1);
    expect(listState()?.fetchStatus).toBe('fetching');
    await waitUntil(() => listState()?.fetchStatus === 'idle');
    expect(listRequests).toBe(1);

    // 첫 응답은 아직 크롤링 중이었다 - 다음 주기에 채워진 값을 받는다
    serverCommentList = [crawledLink];
    advance(POLL_INTERVAL_MS);
    await waitUntil(() => listRequests === 2 && listState()?.fetchStatus === 'idle');
    expect(listState()?.data).toEqual([crawledLink]);

    expectNoRefetchFor(LONG_ENOUGH_MS);
  });

  it('답글의 카드가 크롤링 중이어도 다시 받는다', () => {
    queryClient.setQueryData(commentKeys.list(POST_ID), [
      { ...mockComment, replies: [pendingLink] },
    ]);
    renderHook(() => useSuspenseCommentListQuery(POST_ID), { wrapper: Wrapper });

    advance(POLL_INTERVAL_MS);

    expect(listState()?.fetchStatus).toBe('fetching');
  });

  it.each([
    ['링크 카드가 없으면', [mockComment]],
    ['크롤링이 끝난 카드뿐이면', [crawledLink]],
  ])('%s 다시 받지 않는다', (_label, commentList) => {
    queryClient.setQueryData(commentKeys.list(POST_ID), commentList);
    renderHook(() => useSuspenseCommentListQuery(POST_ID), { wrapper: Wrapper });

    expectNoRefetchFor(LONG_ENOUGH_MS);
  });

  // 다시 받은 목록에는 아직 응답이 안 온 임시 댓글이 없다 - 그 목록으로 바꾸면 임시 댓글이 사라지고 응답이 와도 넣을 자리가 없다
  it('목록에 임시 댓글이 있는 동안에는 다시 받지 않고, 실제 댓글로 바뀌면 이어 간다', () => {
    const tempComment: Comment = { ...mockComment, id: 'temp-1f0c' };

    queryClient.setQueryData(commentKeys.list(POST_ID), [tempComment, pendingLink]);
    renderHook(() => useSuspenseCommentListQuery(POST_ID), { wrapper: Wrapper });

    expectNoRefetchFor(LONG_ENOUGH_MS);

    act(() => {
      queryClient.setQueryData(commentKeys.list(POST_ID), [mockComment, pendingLink]);
    });
    advance(POLL_INTERVAL_MS - 1);
    expect(listState()?.fetchStatus).toBe('idle');

    advance(1);
    expect(listState()?.fetchStatus).toBe('fetching');
  });

  it('등록 요청이 도는 동안에는 다시 받지 않고, 응답이 오면 이어 간다', async () => {
    let respond = () => {};
    const responded = new Promise<void>((resolve) => {
      respond = resolve;
    });

    server.use(
      http.post(url(API_ENDPOINTS.post.postComment(POST_ID)), async () => {
        await responded;

        return HttpResponse.json(
          { status: 201, message: 'ok', data: mockComment, timestamp: '' },
          { status: 201 }
        );
      })
    );
    queryClient.setQueryData(commentKeys.list(POST_ID), [pendingLink]);
    const { result } = renderHook(
      () => ({
        list: useSuspenseCommentListQuery(POST_ID),
        create: useCreateCommentMutation(POST_ID),
      }),
      { wrapper: Wrapper }
    );

    act(() => {
      result.current.create.mutate({ content: '새 댓글', author: AUTHOR });
    });
    await waitUntil(() => listState()?.data?.[0]?.id.startsWith('temp-') === true);

    expectNoRefetchFor(LONG_ENOUGH_MS);

    respond();
    await waitUntil(() => result.current.create.isSuccess);
    expect(listState()?.data).toEqual([mockComment, pendingLink]);
    expect(listRequests).toBe(0);

    advance(POLL_INTERVAL_MS);
    expect(listState()?.fetchStatus).toBe('fetching');
  });

  // 댓글 좋아요는 성공해도 서버 값으로 맞추지 않는다 - 요청 도중 받은 옛 목록이 좋아요를 되돌리면 그대로 남는다
  it('다른 쓰기 요청이 도는 동안에도 쉬고, 끝나면 이어 간다', async () => {
    let finishWrite = () => {};
    const writing = new Promise<void>((resolve) => {
      finishWrite = resolve;
    });

    queryClient.setQueryData(commentKeys.list(POST_ID), [pendingLink]);
    const { result } = renderHook(
      () => ({
        list: useSuspenseCommentListQuery(POST_ID),
        write: useMutation({ retry: false, mutationFn: () => writing }),
      }),
      { wrapper: Wrapper }
    );

    act(() => {
      result.current.write.mutate();
    });
    await waitUntil(() => result.current.write.isPending);

    expectNoRefetchFor(LONG_ENOUGH_MS);

    finishWrite();
    await waitUntil(() => result.current.write.isSuccess);

    advance(POLL_INTERVAL_MS);
    expect(listState()?.fetchStatus).toBe('fetching');
  });

  it('다시 받기가 실패하면 멈추고, 받아 둔 목록은 그대로 둔다', async () => {
    isListFailing = true;
    queryClient.setQueryData(commentKeys.list(POST_ID), [pendingLink]);
    const { result } = renderHook(() => useSuspenseCommentListQuery(POST_ID), { wrapper: Wrapper });

    advance(POLL_INTERVAL_MS);
    await waitUntil(() => listState()?.status === 'error');
    expect(listRequests).toBe(1);
    expect(result.current.data).toEqual([pendingLink]);

    expectNoRefetchFor(LONG_ENOUGH_MS);
  });

  // 운영과 같은 조회 실패 토스트 판정을 쓰는 클라이언트로 바꾼다. 심어 둔 목록을 마운트 때 다시 받지 않게 한다
  const switchToErrorToastClient = () => {
    const { queryClient: toastQueryClient, errorToasts } = createQueryClientWithErrorToasts();

    toastQueryClient.setDefaultOptions({
      queries: { ...toastQueryClient.getDefaultOptions().queries, staleTime: Infinity },
    });
    queryClient = toastQueryClient;

    return errorToasts;
  };

  // 누른 동작이 아니라 화면이 스스로 한 요청이다 - 글을 보고만 있던 사람에게도 뜨므로 알리지 않는다(사용자 결정 2026-11-30)
  it('크롤링 중인 카드를 채우려던 다시 받기가 실패해도 오류 토스트를 띄우지 않는다', async () => {
    const errorToasts = switchToErrorToastClient();

    isListFailing = true;
    queryClient.setQueryData(commentKeys.list(POST_ID), [pendingLink]);
    renderHook(() => useSuspenseCommentListQuery(POST_ID), { wrapper: Wrapper });

    advance(POLL_INTERVAL_MS);
    await waitUntil(() => listState()?.status === 'error');

    // 한 번 더 보낸 뒤 실패로 끝났다(shouldRetryQuery)
    expect(listRequests).toBe(2);
    expect(errorToasts).toEqual([]);
  });

  it('카드가 채워진 뒤의 조회 실패는 지금처럼 알린다', async () => {
    const errorToasts = switchToErrorToastClient();

    serverCommentList = [crawledLink];
    queryClient.setQueryData(commentKeys.list(POST_ID), [pendingLink]);
    renderHook(() => useSuspenseCommentListQuery(POST_ID), { wrapper: Wrapper });
    advance(POLL_INTERVAL_MS);
    await waitUntil(() => listRequests === 1 && listState()?.fetchStatus === 'idle');
    expect(listState()?.data).toEqual([crawledLink]);

    isListFailing = true;
    await act(async () => {
      await queryClient.refetchQueries({ queryKey: commentKeys.list(POST_ID) });
    });

    expect(errorToasts).toEqual([TEXTS.messages.error.serverError]);
  });

  // 실패한 쿼리는 창에 돌아오거나 화면에 다시 들어오면 다시 받는다 - 여기서는 그 조회를 직접 일으킨다
  it('실패한 뒤 다음 조회가 성공하면 다시 이어 간다', async () => {
    isListFailing = true;
    queryClient.setQueryData(commentKeys.list(POST_ID), [pendingLink]);
    renderHook(() => useSuspenseCommentListQuery(POST_ID), { wrapper: Wrapper });
    advance(POLL_INTERVAL_MS);
    await waitUntil(() => listState()?.status === 'error');

    isListFailing = false;
    await act(async () => {
      await queryClient.refetchQueries({ queryKey: commentKeys.list(POST_ID) });
    });
    expect(listState()?.status).toBe('success');

    advance(POLL_INTERVAL_MS - 1);
    expect(listState()?.fetchStatus).toBe('idle');

    advance(1);
    expect(listState()?.fetchStatus).toBe('fetching');
  });
});
