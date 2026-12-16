import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { http, HttpResponse } from 'msw';
import { fireEvent, renderWithProviders, screen, userEvent, waitFor } from '@/test/utils';
import { server } from '@/mocks/server';
import { API_BASE_URL, API_ENDPOINTS } from '@/shared/config/api';
import { mockComment } from '@/mocks/fixtures/comment.fixtures';
import { mockAccount } from '@/mocks/fixtures/account.fixtures';
import { accountKeys } from '@/entities/account/api/account.keys';
import { imageFile, mockUploadApi, UPLOAD_SETTLE } from '@/test/image-upload';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { TEXTS } from '@/shared/config/texts';
import { TooltipProvider } from '@baechan/ui/atoms/tooltip';
import { CommentEditForm } from '@/features/comment/update/ui/CommentEditForm';
import { useAuthStore } from '@/shared/store/auth.store';

const url = (endpoint: string) => `${API_BASE_URL}${endpoint}`;

const MAC_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)';
const WINDOWS_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)';

// 첫 테스트와 같은 이유로 TooltipProvider로 감싼다
function renderEditForm() {
  return renderWithProviders(
    <TooltipProvider>
      <CommentEditForm
        comment={mockComment}
        postId={mockPost.id}
        onCancel={vi.fn()}
        onSuccess={vi.fn()}
      />
    </TooltipProvider>
  );
}

describe('CommentEditForm', () => {
  beforeEach(() => {
    // 저장은 로그인 상태에서만 보낸다(useAuthGuard) - 셋업이 테스트마다 로그인 상태를 지운다
    useAuthStore.getState().setAuth('test-access-token');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('저장이 실패하면 버튼 위에 원인 안내를 보여주고, 입력을 고치면 지운다', async () => {
    server.use(
      http.patch(url(API_ENDPOINTS.post.comment(mockComment.id)), () =>
        HttpResponse.json(
          { status: 409, code: 'COMMENT_DELETED', message: 'deleted', timestamp: '' },
          { status: 409 }
        )
      )
    );
    const user = userEvent.setup();

    // renderWithProviders에는 TooltipProvider가 없다(CommentComposer.test.tsx와 같은 이유) - 저장
    // 버튼이 TooltipWrapper 안에 있어 직접 감싼다
    renderWithProviders(
      <TooltipProvider>
        <CommentEditForm
          comment={mockComment}
          postId={mockPost.id}
          onCancel={vi.fn()}
          onSuccess={vi.fn()}
        />
      </TooltipProvider>
    );

    const textarea = screen.getByPlaceholderText(TEXTS.comment.form.editPlaceholder);
    await user.type(textarea, ' (수정)');
    await user.click(screen.getByRole('button', { name: /저장/ }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      TEXTS.messages.error.commentSubmit.commentDeleted
    );

    await user.type(textarea, '!');

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  // Windows·안드로이드 키보드에는 ⌘가 없다 - 사이드바(Sidebar.tsx)처럼 ⌘와 Ctrl을 둘 다 받는다
  it('Ctrl+Enter로도 저장한다', async () => {
    const onPatch = vi.fn();
    server.use(
      http.patch(url(API_ENDPOINTS.post.comment(mockComment.id)), () => {
        onPatch();
        return HttpResponse.json({ status: 200, message: 'ok', data: mockComment, timestamp: '' });
      })
    );
    const user = userEvent.setup();

    renderEditForm();

    const textarea = screen.getByPlaceholderText(TEXTS.comment.form.editPlaceholder);
    await user.type(textarea, ' (수정)');
    await user.keyboard('{Control>}{Enter}{/Control}');

    await waitFor(() => expect(onPatch).toHaveBeenCalledTimes(1));
  });

  it.each([
    ['Mac', TEXTS.shortcuts.commentSubmitMac, MAC_UA],
    ['Windows', TEXTS.shortcuts.commentSubmit, WINDOWS_UA],
  ])('%s에서는 저장 버튼 힌트를 %s 키로 보여준다', (_os, hint, userAgent) => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);

    renderEditForm();

    expect(screen.getByRole('button', { name: /저장/ })).toHaveTextContent(hint);
  });

  it('취소하면 수정 폼을 닫고, 미리 올린 사진을 서버에서 지운다', async () => {
    const { remove } = mockUploadApi();
    const onCancel = vi.fn();
    const { container, queryClient } = renderWithProviders(
      <TooltipProvider>
        <CommentEditForm
          comment={mockComment}
          postId={mockPost.id}
          onCancel={onCancel}
          onSuccess={vi.fn()}
        />
      </TooltipProvider>
    );
    await waitFor(() => expect(queryClient.getQueryData(accountKeys.root)).toEqual(mockAccount));

    fireEvent.change(container.querySelector('input[type="file"]') as HTMLInputElement, {
      target: { files: [imageFile('a.png')] },
    });
    fireEvent.click(screen.getByRole('button', { name: TEXTS.comment.form.cancel }));

    expect(onCancel).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(remove).toHaveBeenCalledExactlyOnceWith('a.png'), UPLOAD_SETTLE);
  });
});
