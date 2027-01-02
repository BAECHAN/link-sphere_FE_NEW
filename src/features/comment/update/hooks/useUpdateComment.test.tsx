import { describe, it, expect, vi, beforeEach, afterEach, onTestFinished } from 'vitest';
import { render, renderHook, waitFor, act } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { toast } from '@baechan/ui/lib/toast/toast';
import { createTestQueryClient } from '@/test/utils';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { type ReactNode } from 'react';
import { useUpdateComment } from '@/features/comment/update/hooks/useUpdateComment';
import { mockComment } from '@/mocks/fixtures/comment.fixtures';
import { mockAccount } from '@/mocks/fixtures/account.fixtures';
import { accountKeys } from '@/entities/account/api/account.keys';
import { imageFile, mockUploadApi, UPLOAD_SETTLE } from '@/test/image-upload';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { server } from '@/mocks/server';
import { API_BASE_URL, API_ENDPOINTS } from '@/shared/config/api';
import {
  MAX_COMMENT_CONTENT_BYTES,
  MAX_COMMENT_CONTENT_HANGUL_CHARS,
} from '@/entities/comment/config/comment.const';
import { TextUtil } from '@/shared/utils/text.util';
import { TEXTS } from '@/shared/config/texts';
import { useAuthStore } from '@/shared/store/auth.store';
import { SERVER_ERROR_CODE } from '@/shared/config/error-code';
import { mountOverlayWithoutRouter } from '@/test/overlays';
import { NavigationService } from '@/shared/lib/router/navigation';
import { SIGNED_OUT_IN_PLACE_DIALOG_STATE } from '@/shared/store/loginDialog.store';

// 기본 commentHandlers는 API_BASE_URL 접두사(/api) 없이 등록돼 있어 테스트 환경 요청 경로와
// 매칭되지 않는다(comment.queries.test.ts와 동일한 이유) - url()로 명시 등록.
const url = (endpoint: string) => `${API_BASE_URL}${endpoint}`;

function createWrapper(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>{children}</MemoryRouter>
      </QueryClientProvider>
    );
  };
}

type ToastOptions = Parameters<typeof toast.error>[1];

/** 폼을 떠난 뒤 실패 토스트(showNoticeToast) - 제목·고정 id·닫을 때까지·설명 문구를 본다 */
function expectLeftFormFailureToast(
  errorSpy: { mock: { calls: unknown[][] } },
  { title, key, description }: { title: string; key: string; description: string }
) {
  const [message, options] = errorSpy.mock.calls.at(-1) as [string, ToastOptions];

  expect(message).toBe(title);
  expect(options).toMatchObject({ id: `left-page-failure:${key}`, duration: Infinity });

  const { container } = render(<div>{options?.description as ReactNode}</div>);

  expect(container).toHaveTextContent(description);
}

const REQUEST_ID = '163ba7af-b9da-48bb-9e14-1d7f289b4c9f';

describe('useUpdateComment', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = createTestQueryClient();
    // 저장은 로그인 상태에서만 보낸다(useAuthGuard) - 셋업이 테스트마다 로그인 상태를 지운다
    useAuthStore.getState().setAuth('test-access-token');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('편집을 시작하면 원본 댓글 내용으로 초기화된다', () => {
    const { result } = renderHook(
      () => useUpdateComment({ comment: mockComment, postId: mockPost.id }),
      {
        wrapper: createWrapper(queryClient),
      }
    );

    expect(result.current.form.getValues('content')).toBe(mockComment.content);
    expect(result.current.canSubmit).toBe(true);
  });

  it('본문과 이미지가 모두 없으면 canSubmit이 false가 된다', () => {
    const { result } = renderHook(
      () => useUpdateComment({ comment: mockComment, postId: mockPost.id }),
      {
        wrapper: createWrapper(queryClient),
      }
    );

    act(() => {
      result.current.form.setValue('content', '', { shouldDirty: true });
    });

    expect(result.current.canSubmit).toBe(false);
  });

  it('본문이 상한을 넘으면 isOverLimit이 true가 되지만 canSubmit은 막지 않는다', () => {
    // canSubmit(버튼 disabled)이 길이 초과까지 막으면 클릭 이벤트 자체가 안 먹어
    // onSubmit의 zod 검증(→ 초과 안내 토스트)이 실행될 기회가 없어진다 - 그래서
    // 길이 초과는 isOverLimit(인라인 안내용)으로만 노출하고, 실제 제출 차단은
    // onSubmit 내부의 zod resolver가 담당한다.
    const { result } = renderHook(
      () => useUpdateComment({ comment: mockComment, postId: mockPost.id }),
      {
        wrapper: createWrapper(queryClient),
      }
    );

    const overLong = '가'.repeat(Math.ceil(MAX_COMMENT_CONTENT_BYTES / 3) + 1);

    act(() => {
      result.current.form.setValue('content', overLong, { shouldDirty: true });
    });

    expect(result.current.isOverLimit).toBe(true);
    expect(result.current.canSubmit).toBe(true);
  });

  it('글자 수는 본문에서 이미지 줄을 뗀 텍스트로, 한글 기준으로 센다', () => {
    const comment = {
      ...mockComment,
      content: `${mockComment.content}\nhttps://example.supabase.co/storage/v1/object/public/comments/a.png`,
    };
    const { result } = renderHook(() => useUpdateComment({ comment, postId: mockPost.id }), {
      wrapper: createWrapper(queryClient),
    });

    // 'This is a test comment'는 22바이트 → 올림해 8자
    expect(result.current.contentLength).toBe(8);
  });

  it('코드 블록 안 이미지 주소는 입력칸에 남고, 저장 요청의 images에는 실제 첨부만 담긴다', async () => {
    const attachedUrl = 'https://example.supabase.co/storage/v1/object/public/comments/a.png';
    const text = `설명\n\`\`\`\n${attachedUrl.replace('a.png', 'in-code.png')}\n\`\`\`\n끝`;
    const comment = { ...mockComment, content: `${text}\n\n${attachedUrl}` };
    let requestBody: unknown;

    server.use(
      http.patch(url(API_ENDPOINTS.post.comment(mockComment.id)), async ({ request }) => {
        requestBody = await request.json();

        return HttpResponse.json(
          { status: 200, message: 'ok', data: mockComment, timestamp: new Date().toISOString() },
          { status: 200 }
        );
      })
    );

    const { result } = renderHook(() => useUpdateComment({ comment, postId: mockPost.id }), {
      wrapper: createWrapper(queryClient),
    });

    expect(result.current.form.getValues('content')).toBe(text);
    expect(result.current.imagePreviewUrls).toEqual([attachedUrl]);

    await act(async () => {
      await result.current.onSubmit();
    });

    expect(requestBody).toEqual({ content: text, images: [attachedUrl] });
  });

  it('글자 수가 상한을 넘는 순간이 isOverLimit과 같다', () => {
    const { result } = renderHook(
      () => useUpdateComment({ comment: mockComment, postId: mockPost.id }),
      { wrapper: createWrapper(queryClient) }
    );
    const atLimit = '가'.repeat(MAX_COMMENT_CONTENT_HANGUL_CHARS);

    act(() => {
      result.current.form.setValue('content', atLimit, { shouldDirty: true });
    });

    expect(result.current.contentLength).toBe(MAX_COMMENT_CONTENT_HANGUL_CHARS);
    expect(result.current.isOverLimit).toBe(false);

    act(() => {
      result.current.form.setValue('content', `${atLimit}a`, { shouldDirty: true });
    });

    expect(result.current.contentLength).toBe(MAX_COMMENT_CONTENT_HANGUL_CHARS + 1);
    expect(result.current.isOverLimit).toBe(true);
  });

  it('본문이 상한을 넘은 채 제출을 시도하면 요청을 보내지 않고 안내 토스트를 띄운다', async () => {
    let requested = false;

    server.use(
      http.patch(url(API_ENDPOINTS.post.comment(mockComment.id)), () => {
        requested = true;

        return HttpResponse.json(
          { status: 200, message: 'ok', data: mockComment, timestamp: new Date().toISOString() },
          { status: 200 }
        );
      })
    );
    const errorSpy = vi.spyOn(toast, 'error');

    const { result } = renderHook(
      () => useUpdateComment({ comment: mockComment, postId: mockPost.id }),
      { wrapper: createWrapper(queryClient) }
    );

    const overLong = '가'.repeat(Math.ceil(MAX_COMMENT_CONTENT_BYTES / 3) + 1);

    act(() => {
      result.current.form.setValue('content', overLong, { shouldDirty: true });
    });

    await act(async () => {
      await result.current.onSubmit();
    });

    expect(requested).toBe(false);
    expect(errorSpy).toHaveBeenCalledWith(expect.anything());
  });

  it('원본 바이트는 상한 밑이어도 줄바꿈이 많아 실제 전송량이 넘으면 요청을 보내지 않는다', async () => {
    // 개행은 JSON 직렬화 시 \n(2바이트)으로 이스케이프된다 - 원본이 전부 개행에 가까우면
    // content 원본 바이트 체크(MAX_COMMENT_CONTENT_BYTES)는 통과해도 실제 전송 바이트는
    // 훨씬 커진다. 앞에 문자 하나를 둬서 trim()이 빈 문자열로 만들지 않게 한다.
    const content = `x${'\n'.repeat(5999)}`;

    expect(TextUtil.getUtf8ByteLength(content)).toBeLessThanOrEqual(MAX_COMMENT_CONTENT_BYTES);

    let requested = false;

    server.use(
      http.patch(url(API_ENDPOINTS.post.comment(mockComment.id)), () => {
        requested = true;

        return HttpResponse.json(
          { status: 200, message: 'ok', data: mockComment, timestamp: new Date().toISOString() },
          { status: 200 }
        );
      })
    );
    const errorSpy = vi.spyOn(toast, 'error');

    const { result } = renderHook(
      () => useUpdateComment({ comment: mockComment, postId: mockPost.id }),
      { wrapper: createWrapper(queryClient) }
    );

    act(() => {
      result.current.form.setValue('content', content, { shouldDirty: true });
    });

    await act(async () => {
      await result.current.onSubmit();
    });

    expect(requested).toBe(false);
    expect(errorSpy).toHaveBeenCalledWith(TEXTS.validation.commentPayloadTooLarge);
  });

  it('제출에 성공하면 onSuccess가 호출된다', async () => {
    server.use(
      http.patch(url(API_ENDPOINTS.post.comment(mockComment.id)), () =>
        HttpResponse.json(
          { status: 200, message: 'ok', data: mockComment, timestamp: new Date().toISOString() },
          { status: 200 }
        )
      )
    );

    const onSuccess = vi.fn();
    const { result } = renderHook(
      () => useUpdateComment({ comment: mockComment, postId: mockPost.id, onSuccess }),
      { wrapper: createWrapper(queryClient) }
    );

    act(() => {
      result.current.form.setValue('content', '수정된 내용', { shouldDirty: true });
    });

    await act(async () => {
      await result.current.onSubmit();
    });

    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
  });

  it('삭제된 댓글을 수정하려 하면 원인 안내를 남기고 폼을 닫지 않는다', async () => {
    server.use(
      http.patch(url(API_ENDPOINTS.post.comment(mockComment.id)), () =>
        HttpResponse.json(
          { status: 409, code: 'COMMENT_DELETED', message: 'deleted', timestamp: '' },
          { status: 409 }
        )
      )
    );

    const onSuccess = vi.fn();
    const { result } = renderHook(
      () => useUpdateComment({ comment: mockComment, postId: mockPost.id, onSuccess }),
      { wrapper: createWrapper(queryClient) }
    );

    act(() => {
      result.current.form.setValue('content', '수정된 내용', { shouldDirty: true });
    });

    await act(async () => {
      await result.current.onSubmit();
    });

    expect(result.current.failureMessage).toBe(TEXTS.messages.error.commentSubmit.commentDeleted);
    expect(onSuccess).not.toHaveBeenCalled();

    act(() => {
      result.current.form.setValue('content', '다시 고친 내용', { shouldDirty: true });
    });

    expect(result.current.failureMessage).toBeNull();
  });

  it('서버 오류에 요청 번호가 있으면 안내 뒤에 오류 번호를 붙인다', async () => {
    server.use(
      http.patch(url(API_ENDPOINTS.post.comment(mockComment.id)), () =>
        HttpResponse.json({}, { status: 500, headers: { 'x-amzn-requestid': REQUEST_ID } })
      )
    );

    const { result } = renderHook(
      () => useUpdateComment({ comment: mockComment, postId: mockPost.id }),
      { wrapper: createWrapper(queryClient) }
    );

    act(() => {
      result.current.form.setValue('content', '수정된 내용', { shouldDirty: true });
    });

    await act(async () => {
      await result.current.onSubmit();
    });

    await waitFor(() =>
      expect(result.current.failureMessage).toBe(
        `${TEXTS.messages.error.commentSubmit.updateFailed} ${TEXTS.messages.error.reference('163ba7af')}`
      )
    );
  });

  // 넣으려던 파일이 검증에 걸려 들어가지 않았으면 고친 게 없다(#491 6번)
  it('실패 뒤 첨부가 검증에 걸려 들어가지 않으면 안내를 남기고, 실제로 들어가면 지운다', async () => {
    server.use(
      http.patch(url(API_ENDPOINTS.post.comment(mockComment.id)), () =>
        HttpResponse.json(
          { status: 409, code: 'COMMENT_DELETED', message: 'deleted', timestamp: '' },
          { status: 409 }
        )
      )
    );

    const { result } = renderHook(
      () => useUpdateComment({ comment: mockComment, postId: mockPost.id, onSuccess: vi.fn() }),
      { wrapper: createWrapper(queryClient) }
    );

    act(() => {
      result.current.form.setValue('content', '수정된 내용', { shouldDirty: true });
    });

    await act(async () => {
      await result.current.onSubmit();
    });

    expect(result.current.failureMessage).toBe(TEXTS.messages.error.commentSubmit.commentDeleted);

    await act(async () => {
      result.current.addFiles([new File(['img'], 'scan.bmp', { type: 'image/bmp' })]);
    });

    expect(result.current.failureMessage).toBe(TEXTS.messages.error.commentSubmit.commentDeleted);

    act(() => {
      result.current.addFiles([new File(['img'], 'photo.png', { type: 'image/png' })]);
    });

    await waitFor(() => expect(result.current.failureMessage).toBeNull());
  });

  it('저장 도중 수정 폼이 닫히면 고친 내용이 남지 않으니 닫을 때까지 남는 토스트로 알린다', async () => {
    let respond: (() => void) | null = null;

    server.use(
      http.patch(url(API_ENDPOINTS.post.comment(mockComment.id)), async () => {
        await new Promise<void>((resolve) => {
          respond = resolve;
        });

        // 번호가 와도 떠난 뒤의 안내 문구는 그대로다
        return HttpResponse.json({}, { status: 500, headers: { 'x-amzn-requestid': REQUEST_ID } });
      })
    );
    const errorSpy = vi.spyOn(toast, 'error');
    const { result, unmount } = renderHook(
      () => useUpdateComment({ comment: mockComment, postId: mockPost.id }),
      { wrapper: createWrapper(queryClient) }
    );

    act(() => {
      result.current.form.setValue('content', '닫힌 뒤 실패할 수정', { shouldDirty: true });
    });

    act(() => {
      void result.current.onSubmit();
    });

    // 요청이 서버(핸들러)에 닿은 뒤에 폼을 닫고 실패 응답을 돌려준다
    await waitFor(() => expect(respond).not.toBeNull());
    unmount();
    respond!();

    await waitFor(() => expect(errorSpy).toHaveBeenCalled());
    // 원인을 가려내지 못한 실패라 제목과 겹치는 "일시적인 문제로 수정하지 못했어요" 대신 할 일만 남긴다
    expectLeftFormFailureToast(errorSpy, {
      title: TEXTS.messages.error.leftPageFailure.commentUpdateTitle,
      key: `comment-update:${mockComment.id}`,
      description: TEXTS.messages.error.leftPageFailure.retryLater,
    });
  });

  it('폼을 닫은 뒤 응답을 끝내 못 받으면 실패라고 단정하지 않는 제목으로 알린다', async () => {
    const queryClient = createTestQueryClient();
    let respond: (() => void) | null = null;

    server.use(
      http.patch(url(API_ENDPOINTS.post.comment(mockComment.id)), async () => {
        await new Promise<void>((resolve) => {
          respond = resolve;
        });

        return HttpResponse.error();
      })
    );
    const errorSpy = vi.spyOn(toast, 'error');
    const { result, unmount } = renderHook(
      () => useUpdateComment({ comment: mockComment, postId: mockPost.id }),
      { wrapper: createWrapper(queryClient) }
    );

    act(() => {
      result.current.form.setValue('content', '닫힌 뒤 끊길 수정', { shouldDirty: true });
    });

    act(() => {
      void result.current.onSubmit();
    });

    await waitFor(() => expect(respond).not.toBeNull());
    unmount();
    respond!();
    respond = null;

    // 다시 보낸 요청도 끊긴다
    await waitFor(() => expect(respond).not.toBeNull());
    respond!();

    await waitFor(() => expect(errorSpy).toHaveBeenCalled());
    expectLeftFormFailureToast(errorSpy, {
      title: TEXTS.messages.error.leftPageFailure.outcomeUnknownTitle,
      key: `comment-update:${mockComment.id}`,
      description: TEXTS.messages.error.uploadSubmit.save.network,
    });
  });

  it('로그인이 풀린 채 그 화면에 머물다 누르면 보내지 않고 그 이유의 로그인 창을 연다', async () => {
    // 로그인 창을 닫고 그대로 누른 경우 - 댓글·답글 등록과 같은 창이 다시 뜨고, 고친 내용은 그대로 남는다
    const dialogSpy = vi.spyOn(NavigationService, 'navigate').mockImplementation(() => {});

    onTestFinished(mountOverlayWithoutRouter('loginDialogOpen'));
    let requestCount = 0;

    server.use(
      http.patch(url(API_ENDPOINTS.post.comment(mockComment.id)), () => {
        requestCount += 1;

        return HttpResponse.json({ status: 200, message: 'ok', data: null });
      })
    );
    useAuthStore.getState().expireSession(`/post/${mockPost.id}`);

    const onSuccess = vi.fn();
    const { result } = renderHook(
      () => useUpdateComment({ comment: mockComment, postId: mockPost.id, onSuccess }),
      { wrapper: createWrapper(queryClient) }
    );

    act(() => {
      result.current.form.setValue('content', '로그인이 풀린 채 고친 내용', { shouldDirty: true });
    });

    await act(async () => {
      await result.current.onSubmit();
    });

    expect(requestCount).toBe(0);
    expect(dialogSpy).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ state: SIGNED_OUT_IN_PLACE_DIALOG_STATE.expired })
    );
    // 로그아웃된 동안에는 저장을 눌렀든 안 눌렀든 폼 안에 같은 안내가 보인다(useSignedOutNotice)
    expect(result.current.failureMessage).toBe(TEXTS.messages.error.signedOutBeforeSave);
    expect(result.current.form.getValues('content')).toBe('로그인이 풀린 채 고친 내용');
    expect(onSuccess).not.toHaveBeenCalled();

    dialogSpy.mockRestore();
  });

  it('저장하는 사이 로그인이 만료되면 고친 내용을 남기고 저장하지 못했다는 안내를 띄운다', async () => {
    // 만료 정리(AuthUtil.applySessionExpired)가 여는 로그인 창의 이동은 여기서 막는다
    const dialogSpy = vi.spyOn(NavigationService, 'navigate').mockImplementation(() => {});
    const errorSpy = vi.spyOn(toast, 'error');

    errorSpy.mockClear();
    server.use(
      http.patch(url(API_ENDPOINTS.post.comment(mockComment.id)), () =>
        HttpResponse.json(
          { status: 401, code: SERVER_ERROR_CODE.TOKEN_EXPIRED, message: '', timestamp: '' },
          { status: 401 }
        )
      ),
      http.post(url(API_ENDPOINTS.auth.refresh), () =>
        HttpResponse.json(
          { status: 401, code: 'INVALID_REFRESH_TOKEN', message: '', timestamp: '' },
          { status: 401 }
        )
      )
    );

    const onSuccess = vi.fn();
    const { result } = renderHook(
      () => useUpdateComment({ comment: mockComment, postId: mockPost.id, onSuccess }),
      { wrapper: createWrapper(queryClient) }
    );

    act(() => {
      result.current.form.setValue('content', '만료 중에 고친 내용', { shouldDirty: true });
    });

    await act(async () => {
      await result.current.onSubmit();
    });

    expect(result.current.failureMessage).toBe(TEXTS.messages.error.signedOutBeforeSave);
    expect(result.current.form.getValues('content')).toBe('만료 중에 고친 내용');
    expect(onSuccess).not.toHaveBeenCalled();
    expect(errorSpy).not.toHaveBeenCalled();

    // 다시 로그인하면 안내가 사라진다(useCreatePost.test.tsx와 같은 이유)
    act(() => useAuthStore.getState().setAuth('test-access-token'));

    expect(result.current.failureMessage).toBeNull();

    errorSpy.mockRestore();
    dialogSpy.mockRestore();
  });

  describe('사진을 고르는 순간 올리기', () => {
    const attachedUrl = 'https://site/uploads/already.webp';

    async function renderWithAttached() {
      const comment = { ...mockComment, content: `본문\n\n${attachedUrl}` };
      const { result } = renderHook(() => useUpdateComment({ comment, postId: mockPost.id }), {
        wrapper: createWrapper(queryClient),
      });

      await waitFor(() => expect(queryClient.getQueryData(accountKeys.root)).toEqual(mockAccount));
      expect(result.current.imagePreviewUrls).toEqual([attachedUrl]);

      return result;
    }

    it('거절된 사진의 순번을 원래 있던 사진 뒤로 세고, 저장을 눌러도 다시 올리거나 보내지 않는다', async () => {
      const { create } = mockUploadApi({
        rejected: { 'new.png': SERVER_ERROR_CODE.IMAGE_TOO_LARGE },
      });
      const patched = vi.fn();

      server.use(
        http.patch(url(API_ENDPOINTS.post.comment(mockComment.id)), () => {
          patched();

          return HttpResponse.json({}, { status: 500 });
        })
      );
      const result = await renderWithAttached();
      const texts = TEXTS.messages.error.uploadSubmit;

      act(() => result.current.addFiles([imageFile('new.png')]));
      expect(result.current.imageStatuses).toEqual([undefined, 'uploading']);
      await waitFor(
        () => expect(result.current.imageStatuses).toEqual([undefined, 'rejected']),
        UPLOAD_SETTLE
      );

      await act(async () => {
        await result.current.onSubmit();
      });

      expect(result.current.failureMessage).toBe(texts.save.imageTooLarge(texts.imageAt(2)));
      expect(create).toHaveBeenCalledTimes(1);
      expect(patched).not.toHaveBeenCalled();
    });

    it('원래 있던 사진을 빼거나 수정을 취소해도 새로 고른 사진만 서버에서 지운다', async () => {
      const { remove } = mockUploadApi();
      const result = await renderWithAttached();

      act(() => result.current.addFiles([imageFile('new.png')]));
      act(() => result.current.clearImage(0));
      act(() => result.current.discardAllImages());

      await waitFor(() => expect(remove).toHaveBeenCalledExactlyOnceWith('new.png'), UPLOAD_SETTLE);
    });

    it('저장하는 중에 취소하면 저장될 사진이라 지우지 않는다', async () => {
      const { remove } = mockUploadApi();
      const patched = vi.fn();

      server.use(
        http.patch(url(API_ENDPOINTS.post.comment(mockComment.id)), async () => {
          patched();
          await new Promise(() => {});
        })
      );
      const result = await renderWithAttached();

      act(() => result.current.addFiles([imageFile('new.png')]));
      act(() => {
        void result.current.onSubmit();
      });
      await waitFor(() => expect(result.current.isUpdating).toBe(true));
      act(() => result.current.discardAllImages());

      await waitFor(() => expect(patched).toHaveBeenCalled(), UPLOAD_SETTLE);
      expect(remove).not.toHaveBeenCalled();
    });

    it('저장됐는지 모르는 사진은 취소해도 지우지 않는다', async () => {
      const { remove } = mockUploadApi();

      server.use(
        http.patch(url(API_ENDPOINTS.post.comment(mockComment.id)), () =>
          HttpResponse.json({}, { status: 504 })
        )
      );
      const result = await renderWithAttached();

      act(() => result.current.addFiles([imageFile('new.png')]));
      await act(async () => {
        await result.current.onSubmit();
      });
      expect(result.current.failureMessage).not.toBeNull();
      act(() => result.current.discardAllImages());
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 20));
      });

      expect(result.current.imagePreviewUrls).toHaveLength(1);
      expect(remove).not.toHaveBeenCalled();
    }, 15_000);
  });
});
