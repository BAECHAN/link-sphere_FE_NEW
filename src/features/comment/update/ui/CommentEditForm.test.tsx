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
import { MAX_COMMENT_CONTENT_HANGUL_CHARS } from '@/entities/comment/config/comment.const';
import { TEXTS } from '@/shared/config/texts';
import { TooltipProvider } from '@baechan/ui/atoms/tooltip';
import { CommentEditForm } from '@/features/comment/update/ui/CommentEditForm';
import { useAuthStore } from '@/shared/store/auth.store';

const url = (endpoint: string) => `${API_BASE_URL}${endpoint}`;

const MAC_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)';
const WINDOWS_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)';

// 첫 테스트와 같은 이유로 TooltipProvider로 감싼다
function renderEditForm(comment = mockComment) {
  return renderWithProviders(
    <TooltipProvider>
      <CommentEditForm
        comment={comment}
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

  // 첨부한 이미지를 모두 빼면 미리보기가 통째로 사라진다 - 초점이 함께 사라지지 않게 첨부 버튼이 받는다.
  // 이미 있던 이미지와 새로 넣은 이미지는 빠지는 경로가 달라(useUpdateComment의 clearImage) 섞어서 본다
  it('새로 넣은 이미지와 있던 이미지를 빼도 초점이 이어지고, 마지막까지 빼면 첨부 버튼으로 간다', async () => {
    // jsdom에는 createObjectURL이 없다(useUpdateAccount.test.tsx와 같은 스텁)
    let order = 0;

    URL.createObjectURL = vi.fn(() => `blob:preview-${++order}`);
    URL.revokeObjectURL = vi.fn();
    const { remove } = mockUploadApi();
    const user = userEvent.setup();
    const { container } = renderEditForm({
      ...mockComment,
      content: 'comment\nhttps://example.com/old.png',
    });
    const fileInput = container.querySelector<HTMLInputElement>('input[type="file"]');

    if (!fileInput) {
      throw new Error('file input not found');
    }

    const removeButton = (position: number) =>
      screen.findByRole('button', { name: TEXTS.comment.form.removeImageAt(position) });

    await user.upload(fileInput, [imageFile('a.png'), imageFile('b.png')]);

    await user.click(await removeButton(3));
    expect(await removeButton(2)).toHaveFocus();

    await user.click(await removeButton(1));
    expect(await removeButton(1)).toHaveFocus();

    await user.click(await removeButton(1));
    expect(
      screen.getByRole('button', { name: new RegExp(TEXTS.comment.form.attachImage) })
    ).toHaveFocus();

    // 뺀 이미지는 다 올라간 뒤에 서버에서 지운다 - 기다리지 않으면 그 요청이 다음 테스트의 기록에 섞인다
    await waitFor(() => expect(remove).toHaveBeenCalledTimes(2), UPLOAD_SETTLE);
  });

  it('상한까지는 글자 수도 안내도 없고, 넘으면 이유와 글자 수가 입력칸의 설명으로 이어진다', () => {
    renderEditForm();

    const textarea = screen.getByPlaceholderText(TEXTS.comment.form.editPlaceholder);
    const atLimit = '가'.repeat(MAX_COMMENT_CONTENT_HANGUL_CHARS);

    fireEvent.change(textarea, { target: { value: atLimit } });

    expect(textarea).not.toHaveAccessibleDescription();
    expect(screen.queryByText(/\/ 2,000/)).not.toBeInTheDocument();

    fireEvent.change(textarea, { target: { value: `${atLimit}가` } });

    expect(textarea).toHaveAccessibleDescription(
      `${TEXTS.validation.commentContentTooLong} 2,001 / 2,000${TEXTS.comment.form.contentCountSuffix}`
    );
    expect(textarea).toBeInvalid();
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

  // 요청 중에는 저장 버튼이 막히지만 단축키는 버튼을 거치지 않는다
  it('저장하는 중에 Ctrl+Enter를 또 눌러도 요청은 한 번이고, 실패한 뒤에는 다시 저장할 수 있다', async () => {
    const onPatch = vi.fn();
    let respond = () => {};

    server.use(
      http.patch(url(API_ENDPOINTS.post.comment(mockComment.id)), async () => {
        onPatch();
        await new Promise<void>((resolve) => {
          respond = resolve;
        });

        return HttpResponse.json(
          { status: 409, code: 'COMMENT_DELETED', message: 'deleted', timestamp: '' },
          { status: 409 }
        );
      })
    );
    const user = userEvent.setup();

    renderEditForm();

    const textarea = screen.getByPlaceholderText(TEXTS.comment.form.editPlaceholder);
    const pressSubmitShortcut = () => fireEvent.keyDown(textarea, { key: 'Enter', ctrlKey: true });

    await user.type(textarea, ' (수정)');

    // 화면이 다시 그려지기 전에 이어서 누른 경우
    pressSubmitShortcut();
    pressSubmitShortcut();
    await waitFor(() => expect(screen.getByRole('button', { name: /저장/ })).toBeDisabled());

    // 요청이 나간 뒤에 누른 경우 - 내용이 있는데 빈 폼처럼 강조하지 않는다
    pressSubmitShortcut();
    expect(textarea).toHaveAttribute('aria-invalid', 'false');

    await waitFor(() => expect(onPatch).toHaveBeenCalled());
    respond();
    await screen.findByRole('alert');
    expect(onPatch).toHaveBeenCalledTimes(1);

    pressSubmitShortcut();
    await waitFor(() => expect(onPatch).toHaveBeenCalledTimes(2));
    respond();
    await screen.findByRole('alert');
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
