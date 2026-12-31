import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, screen, waitFor } from '@testing-library/react';
import { renderWithProviders, userEvent } from '@/test/utils';
import { onlineManager } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { server } from '@/mocks/server';
import { API_BASE_URL, API_ENDPOINTS } from '@/shared/config/api';
import { ROUTES_PATHS } from '@/shared/config/route-paths';
import { TEXTS } from '@/shared/config/texts';
import { toast } from '@baechan/ui/lib/toast/toast';
import {
  PostCardBookmarkFolderDialog,
  type BookmarkFolderSelectRenderProps,
} from '@/features/bookmark/toggle/ui/PostCardBookmarkFolderDialog';
import { BookmarkFolderSelectDialog } from '@/features/bookmark/select/ui/BookmarkFolderSelectDialog';
import { bookmarkFolderKeys } from '@/entities/bookmark/folder/api/bookmark-folder.keys';
import type {
  PostBookmarkResponse,
  BookmarkFolderListResponse,
} from '@/entities/bookmark/folder/model/bookmark-folder.schema';

// PostCardBookmarkFolderDialog는 공통 프레젠테이션(features/bookmark/select/ui/BookmarkFolderSelectDialog)에
// 얇게 위임하므로, 아래 케이스들은 BookmarkFolderSelectDialog의 행 렌더링·최근 구획도 함께 검증한다.
// 실제 앱에서 PostBookmarkFolderDialogHost가 하는 것처럼 renderFolderSelect로 진짜 창을 넘긴다(docs/FE-ARCHITECTURE.md §26).
function renderFolderSelect(props: BookmarkFolderSelectRenderProps) {
  return <BookmarkFolderSelectDialog {...props} />;
}

// 토스트 "보기"가 어느 폴더로 보내는지 확인한다
const navigateSpy = vi.fn();

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();

  return { ...actual, useNavigate: () => navigateSpy };
});

// 데스크탑 모달 스타일로 고정 — matchMedia 스텁만으로는 useIsMobile 값이 effect 이후에나 정해져 불안정하다
vi.mock('@/shared/hooks/useIsMobile', () => ({ useIsMobile: () => false }));

// 열린 직후 400ms 클릭 가드(useOpenClickGuard) — 기본은 비활성(false)으로 목킹해 기존
// 테스트들의 "열자마자 행 클릭" 시퀀스를 그대로 통과시킨다. 가드 자체의 동작은 아래
// "열린 직후 400ms 안의 탭은 무시한다" 테스트에서만 true로 전환해 검증한다.
const { mockIsOpenClickGuarded } = vi.hoisted(() => ({
  mockIsOpenClickGuarded: vi.fn(() => false),
}));

vi.mock('@baechan/ui/lib/hooks/useOpenClickGuard', () => ({
  useOpenClickGuard: () => mockIsOpenClickGuarded,
}));

// renderWithProviders에는 <Toaster />가 없어 되돌리기 버튼을 실제로 클릭할 수 없다 —
// toast.success 호출 인자를 캡처해 action.onClick을 직접 호출하는 방식으로 검증한다.
vi.mock('@baechan/ui/lib/toast/toast', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

const url = (endpoint: string) => `${API_BASE_URL}${endpoint}`;

const POST_ID = 'post-uuid-1';
const FOLDER_A = 'folder-uuid-a';
const FOLDER_B = 'folder-uuid-b';

const folderListResponse: BookmarkFolderListResponse = {
  folders: [
    { id: FOLDER_A, name: '개발', sortOrder: 0, bookmarkCount: 2 },
    {
      id: FOLDER_B,
      name: '나중에 읽기',
      sortOrder: 1,
      bookmarkCount: 4,
    },
  ],
  uncategorizedCount: 1,
};

function renderDialog(
  props: Partial<React.ComponentProps<typeof PostCardBookmarkFolderDialog>> = {}
) {
  const onOpenChange = vi.fn();
  const result = renderWithProviders(
    <PostCardBookmarkFolderDialog
      postId={POST_ID}
      isBookmarked
      bookmarkFolderIds={[FOLDER_A]}
      hasMemo
      onWriteMemo={vi.fn()}
      open
      onOpenChange={onOpenChange}
      renderFolderSelect={renderFolderSelect}
      {...props}
    />
  );

  return { ...result, onOpenChange };
}

beforeEach(() => {
  vi.clearAllMocks();
  mockIsOpenClickGuarded.mockReturnValue(false);
  server.use(
    http.get(url(API_ENDPOINTS.bookmark.folders), () =>
      HttpResponse.json(
        { status: 200, message: 'ok', data: folderListResponse, timestamp: '' },
        { status: 200 }
      )
    )
  );
});

function bookmarkFoldersResponse(folderIds: string[]): PostBookmarkResponse {
  return { postId: POST_ID, isBookmarked: true, folderIds };
}

// PUT(저장)·DELETE(해제) /post/{id}/bookmark 응답 — 204로 두면 apiClient가 {}로 바꿔 folderIds가 사라진다
function postBookmarkResponse(isBookmarked: boolean) {
  return HttpResponse.json(
    {
      status: 200,
      message: 'ok',
      data: { postId: POST_ID, isBookmarked, folderIds: [] },
      timestamp: '',
    },
    { status: 200 }
  );
}

describe('PostCardBookmarkFolderDialog', () => {
  it('목록을 기다리는 동안 고정 행을 비활성으로 먼저 그리고, 도착하면 실제 행으로 바뀐다', async () => {
    let resolveList: () => void = () => {};
    const listArrived = new Promise<void>((resolve) => {
      resolveList = resolve;
    });

    server.use(
      http.get(url(API_ENDPOINTS.bookmark.folders), async () => {
        await listArrived;

        return HttpResponse.json(
          { status: 200, message: 'ok', data: folderListResponse, timestamp: '' },
          { status: 200 }
        );
      })
    );
    renderDialog();

    // 목록 없이 그릴 수 있는 행은 바로 보이되, 저장할 수 없으니 비활성이다(FolderListLoading)
    expect(screen.getByRole('button', { name: '새 폴더 만들기' })).toBeDisabled();
    expect(screen.getByRole('button', { name: /^미분류/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: '북마크 제거' })).toBeDisabled();
    expect(screen.queryByText('개발')).not.toBeInTheDocument();

    resolveList();

    await waitFor(() => expect(screen.getByText('개발')).toBeInTheDocument());
    expect(screen.getByRole('button', { name: '새 폴더 만들기' })).toBeEnabled();
    expect(screen.getByRole('button', { name: /^미분류/ })).toBeEnabled();
    expect(screen.getByRole('button', { name: '북마크 제거' })).toBeEnabled();
  });

  it('소속된 모든 폴더 행에 체크 표시가 뜬다', async () => {
    renderDialog({ bookmarkFolderIds: [FOLDER_A, FOLDER_B] });

    await waitFor(() => expect(screen.getByText('개발')).toBeInTheDocument());

    const devRow = screen.getByText('개발').closest('button');
    const laterRow = screen.getByText('나중에 읽기').closest('button');

    expect(devRow?.querySelector('svg.lucide-check')).toBeTruthy();
    expect(laterRow?.querySelector('svg.lucide-check')).toBeTruthy();
  });

  it('고른 줄과 고르지 않은 줄을 화면 읽기 프로그램에도 알린다', async () => {
    renderDialog({ bookmarkFolderIds: [FOLDER_A] });

    await waitFor(() => expect(screen.getByText('개발')).toBeInTheDocument());

    expect(screen.getByText('개발').closest('button')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('나중에 읽기').closest('button')).toHaveAttribute(
      'aria-pressed',
      'false'
    );
  });

  it('열린 직후 400ms 안의 탭은 요청 없이 무시된다(더블클릭 관통 방지)', async () => {
    const user = userEvent.setup();
    let called = false;

    server.use(
      http.post(url(API_ENDPOINTS.bookmark.postFolder(POST_ID, FOLDER_B)), () => {
        called = true;

        return HttpResponse.json(
          {
            status: 200,
            message: 'ok',
            data: bookmarkFoldersResponse([FOLDER_A, FOLDER_B]),
            timestamp: '',
          },
          { status: 200 }
        );
      })
    );
    renderDialog();

    await waitFor(() => expect(screen.getByText('나중에 읽기')).toBeInTheDocument());

    mockIsOpenClickGuarded.mockReturnValue(true);
    await user.click(screen.getByText('나중에 읽기'));

    expect(called).toBe(false);
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    mockIsOpenClickGuarded.mockReturnValue(false);
    await user.click(screen.getByText('나중에 읽기'));

    await waitFor(() => expect(called).toBe(true));
  });

  it('비소속 폴더를 탭하면 추가 요청을 보내고 모달을 닫는다', async () => {
    const user = userEvent.setup();
    let called = false;

    server.use(
      http.post(url(API_ENDPOINTS.bookmark.postFolder(POST_ID, FOLDER_B)), () => {
        called = true;

        return HttpResponse.json(
          {
            status: 200,
            message: 'ok',
            data: bookmarkFoldersResponse([FOLDER_A, FOLDER_B]),
            timestamp: '',
          },
          { status: 200 }
        );
      })
    );
    const { onOpenChange } = renderDialog();

    await waitFor(() => expect(screen.getByText('나중에 읽기')).toBeInTheDocument());
    await user.click(screen.getByText('나중에 읽기'));

    await waitFor(() => expect(called).toBe(true));
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
  });

  it('다른 폴더도 있는 소속 폴더를 탭하면 그 폴더에서만 제거 요청을 보낸다', async () => {
    const user = userEvent.setup();
    let called = false;

    server.use(
      http.delete(url(API_ENDPOINTS.bookmark.postFolder(POST_ID, FOLDER_A)), () => {
        called = true;

        return HttpResponse.json(
          { status: 200, message: 'ok', data: bookmarkFoldersResponse([FOLDER_B]), timestamp: '' },
          { status: 200 }
        );
      })
    );
    renderDialog({ bookmarkFolderIds: [FOLDER_A, FOLDER_B] });

    await waitFor(() => expect(screen.getByText('개발')).toBeInTheDocument());
    await user.click(screen.getByText('개발'));

    await waitFor(() => expect(called).toBe(true));
    // 다른 폴더가 남아있으므로 되돌리기 없이 일반 제거 토스트만 뜬다
    expect(toast.success).toHaveBeenCalledWith('개발 폴더에서 제거했어요.');
  });

  it('마지막 폴더를 탭하면 남은 소속이 없을 때만 북마크도 지우라는 폴더 제거 요청을 보내고, 지워졌으면 되돌리기를 제공한다', async () => {
    const user = userEvent.setup();
    let unbookmarkCalled = false;
    let removeFolderQuery: string | null = null;

    server.use(
      http.delete(url(API_ENDPOINTS.post.postBookmark(POST_ID)), () => {
        unbookmarkCalled = true;

        return postBookmarkResponse(false);
      }),
      http.delete(url(API_ENDPOINTS.bookmark.postFolder(POST_ID, FOLDER_A)), ({ request }) => {
        removeFolderQuery = new URL(request.url).searchParams.get('removeBookmarkIfEmpty');

        return HttpResponse.json(
          {
            status: 200,
            message: 'ok',
            data: { postId: POST_ID, isBookmarked: false, folderIds: [] },
            timestamp: '',
          },
          { status: 200 }
        );
      })
    );
    // 기본값 bookmarkFolderIds=[FOLDER_A] — 유일한 소속(마지막 폴더)
    renderDialog();

    await waitFor(() => expect(screen.getByText('개발')).toBeInTheDocument());
    await user.click(screen.getByText('개발'));

    // 북마크째 지우는 DELETE가 아니라, 서버가 실제 남은 소속으로 판단하는 폴더 제거 요청이 나가야 한다
    await waitFor(() => expect(removeFolderQuery).toBe('true'));
    expect(unbookmarkCalled).toBe(false);

    const [message, options] = vi.mocked(toast.success).mock.calls[0]!;

    expect(message).toBe('개발 폴더에서 제거했어요.');
    expect(options?.description).toBe('마지막 폴더라서 북마크도 함께 제거했어요.');
    const action = options?.action as unknown as { label: string; onClick: () => void };

    expect(action.label).toBe('되돌리기');

    // 되돌리기를 누르면 같은 폴더로 다시 추가하는 요청이 나간다
    let restoreCalled = false;

    server.use(
      http.post(url(API_ENDPOINTS.bookmark.postFolder(POST_ID, FOLDER_A)), () => {
        restoreCalled = true;

        return HttpResponse.json(
          { status: 200, message: 'ok', data: bookmarkFoldersResponse([FOLDER_A]), timestamp: '' },
          { status: 200 }
        );
      })
    );
    action.onClick();

    await waitFor(() => expect(restoreCalled).toBe(true));
  });

  // 화면은 "개발" 하나뿐인데 다른 기기가 그사이 다른 폴더에도 추가해 둔 경우 — 서버가 북마크와 그 소속을
  // 지키므로, 실제 결과인 "그 폴더에서만 빠짐"을 알린다(설명·되돌리기 없음)
  it('마지막 폴더를 탭했는데 서버엔 다른 소속이 남아 있으면 일반 폴더 제거 토스트만 띄운다', async () => {
    const user = userEvent.setup();

    server.use(
      http.delete(url(API_ENDPOINTS.bookmark.postFolder(POST_ID, FOLDER_A)), () =>
        HttpResponse.json(
          { status: 200, message: 'ok', data: bookmarkFoldersResponse([FOLDER_B]), timestamp: '' },
          { status: 200 }
        )
      )
    );
    renderDialog();

    await waitFor(() => expect(screen.getByText('개발')).toBeInTheDocument());
    await user.click(screen.getByText('개발'));

    await waitFor(() => expect(toast.success).toHaveBeenCalled());
    expect(toast.success).toHaveBeenCalledWith('개발 폴더에서 제거했어요.');
  });

  it('체크된 미분류를 탭하면 북마크 자체를 완전 삭제하고 되돌리기를 제공한다', async () => {
    const user = userEvent.setup();
    const bookmarkRequests: string[] = [];
    let clearCalled = false;

    server.use(
      http.delete(url(API_ENDPOINTS.post.postBookmark(POST_ID)), () => {
        bookmarkRequests.push('DELETE');

        return postBookmarkResponse(false);
      }),
      http.put(url(API_ENDPOINTS.post.postBookmark(POST_ID)), () => {
        bookmarkRequests.push('PUT');

        return postBookmarkResponse(true);
      }),
      http.delete(url(API_ENDPOINTS.bookmark.postFolders(POST_ID)), () => {
        clearCalled = true;

        return HttpResponse.json(
          { status: 200, message: 'ok', data: bookmarkFoldersResponse([]), timestamp: '' },
          { status: 200 }
        );
      })
    );
    renderDialog({ bookmarkFolderIds: [] });

    // 로딩 중에도 미분류 행이 비활성으로 먼저 보이므로(FolderListLoading) 활성화될 때까지 기다린다
    await waitFor(() => expect(screen.getByRole('button', { name: /^미분류/ })).toBeEnabled());
    await user.click(screen.getByText('미분류'));

    // 폴더 소속 전체 해제가 아니라 북마크 자체를 지우는 DELETE가 나가야 한다
    await waitFor(() => expect(bookmarkRequests).toEqual(['DELETE']));
    expect(clearCalled).toBe(false);

    const [message, options] = vi.mocked(toast.success).mock.calls[0]!;

    expect(message).toBe('북마크를 제거했어요.');
    const action = options?.action as unknown as { label: string; onClick: () => void };

    expect(action.label).toBe('되돌리기');

    // 되돌리기를 누르면 저장(PUT)이 나가 미분류로 복원된다
    action.onClick();

    await waitFor(() => expect(bookmarkRequests).toEqual(['DELETE', 'PUT']));
  });

  it('미북마크 상태에서 미분류를 탭하면 여전히 미분류로 저장된다 (생성)', async () => {
    const user = userEvent.setup();
    let bookmarkCalled = false;

    server.use(
      http.put(url(API_ENDPOINTS.post.postBookmark(POST_ID)), () => {
        bookmarkCalled = true;

        return postBookmarkResponse(true);
      })
    );
    renderDialog({ isBookmarked: false, bookmarkFolderIds: [] });

    // 로딩 중에도 미분류 행이 비활성으로 먼저 보이므로(FolderListLoading) 활성화될 때까지 기다린다
    await waitFor(() => expect(screen.getByRole('button', { name: /^미분류/ })).toBeEnabled());
    await user.click(screen.getByText('미분류'));

    await waitFor(() => expect(bookmarkCalled).toBe(true));

    const [message, options] = vi.mocked(toast.success).mock.calls[0]!;

    expect(message).toBe('미분류에 저장했어요.');
    const action = options?.action as unknown as { label: string; onClick: () => void };

    expect(action.label).toBe('보기');
    action.onClick();
    expect(navigateSpy).toHaveBeenCalledWith(`${ROUTES_PATHS.BOOKMARK}?folder=uncategorized`, {
      replace: false,
    });
  });

  // 다른 기기에서 이미 폴더에 저장한 글을 낡은 화면에서 "미분류"로 저장한 경우 — 서버는 기존 소속을
  // 유지하므로(PUT은 폴더를 건드리지 않음) "미분류에 저장했어요"는 사실이 아니다
  it('미분류를 탭했는데 서버엔 이미 다른 폴더 소속이 있으면 그 사실을 알리고, 보기는 북마크 전체로 보낸다', async () => {
    const user = userEvent.setup();

    server.use(
      http.put(url(API_ENDPOINTS.post.postBookmark(POST_ID)), () =>
        HttpResponse.json(
          { status: 200, message: 'ok', data: bookmarkFoldersResponse([FOLDER_A]), timestamp: '' },
          { status: 200 }
        )
      )
    );
    renderDialog({ isBookmarked: false, bookmarkFolderIds: [] });

    await waitFor(() => expect(screen.getByRole('button', { name: /^미분류/ })).toBeEnabled());
    await user.click(screen.getByText('미분류'));

    await waitFor(() => expect(toast.success).toHaveBeenCalled());

    const [message, options] = vi.mocked(toast.success).mock.calls[0]!;

    expect(message).toBe('이미 다른 폴더에 저장돼 있어요.');
    const action = options?.action as unknown as { onClick: () => void };

    action.onClick();
    expect(navigateSpy).toHaveBeenCalledWith(`${ROUTES_PATHS.BOOKMARK}?folder=all`, {
      replace: false,
    });
  });

  it('소속 폴더가 있는 상태에서 미분류를 탭하면 여전히 전체 해제된다', async () => {
    const user = userEvent.setup();
    let clearCalled = false;

    server.use(
      http.delete(url(API_ENDPOINTS.bookmark.postFolders(POST_ID)), () => {
        clearCalled = true;

        return HttpResponse.json(
          { status: 200, message: 'ok', data: bookmarkFoldersResponse([]), timestamp: '' },
          { status: 200 }
        );
      })
    );
    renderDialog({ bookmarkFolderIds: [FOLDER_A, FOLDER_B] });

    await waitFor(() => expect(screen.getByText('개발')).toBeInTheDocument());
    await user.click(screen.getByText('미분류'));

    await waitFor(() => expect(clearCalled).toBe(true));

    const [message] = vi.mocked(toast.success).mock.calls[0]!;

    expect(message).toBe('모든 폴더에서 제거했어요.');
  });

  it('체크된 미분류 삭제가 실패하면 에러 토스트만 뜨고 모달이 닫히지 않는다', async () => {
    const user = userEvent.setup();

    server.use(
      http.delete(url(API_ENDPOINTS.post.postBookmark(POST_ID)), () =>
        HttpResponse.json(
          { status: 500, code: 'INTERNAL_SERVER_ERROR', message: 'boom', timestamp: '' },
          { status: 500 }
        )
      )
    );
    const { onOpenChange } = renderDialog({ bookmarkFolderIds: [] });

    // 로딩 중에도 미분류 행이 비활성으로 먼저 보이므로(FolderListLoading) 활성화될 때까지 기다린다
    await waitFor(() => expect(screen.getByRole('button', { name: /^미분류/ })).toBeEnabled());
    await user.click(screen.getByText('미분류'));

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('북마크 제거에 실패했어요.'));
    expect(onOpenChange).not.toHaveBeenCalledWith(false);
  });

  it('체크된 미분류 삭제의 응답을 끝내 못 받으면 실패라고 단정하지 않고 모달이 닫히지 않는다', async () => {
    const user = userEvent.setup();

    server.use(
      http.delete(url(API_ENDPOINTS.post.postBookmark(POST_ID)), () => HttpResponse.error())
    );
    const { onOpenChange } = renderDialog({ bookmarkFolderIds: [] });

    await waitFor(() => expect(screen.getByRole('button', { name: /^미분류/ })).toBeEnabled());
    await user.click(screen.getByText('미분류'));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(TEXTS.messages.error.outcomeUnknown)
    );
    expect(onOpenChange).not.toHaveBeenCalledWith(false);
  });

  it.each([
    {
      name: '비소속 폴더에 저장',
      props: { bookmarkFolderIds: [FOLDER_A] },
      target: '나중에 읽기',
      cut: () =>
        http.post(url(API_ENDPOINTS.bookmark.postFolder(POST_ID, FOLDER_B)), () =>
          HttpResponse.error()
        ),
    },
    {
      name: '다른 폴더도 있는 소속 폴더에서 빼기',
      props: { bookmarkFolderIds: [FOLDER_A, FOLDER_B] },
      target: '개발',
      cut: () =>
        http.delete(url(API_ENDPOINTS.bookmark.postFolder(POST_ID, FOLDER_A)), () =>
          HttpResponse.error()
        ),
    },
    {
      name: '마지막 폴더에서 빼기',
      props: { bookmarkFolderIds: [FOLDER_A] },
      target: '개발',
      cut: () =>
        http.delete(url(API_ENDPOINTS.bookmark.postFolder(POST_ID, FOLDER_A)), () =>
          HttpResponse.error()
        ),
    },
    {
      name: '미분류로 저장',
      props: { isBookmarked: false, bookmarkFolderIds: [] },
      target: '미분류',
      cut: () =>
        http.put(url(API_ENDPOINTS.post.postBookmark(POST_ID)), () => HttpResponse.error()),
    },
    {
      name: '미분류를 눌러 소속 폴더 전체 해제',
      props: { bookmarkFolderIds: [FOLDER_A] },
      target: '미분류',
      cut: () =>
        http.delete(url(API_ENDPOINTS.bookmark.postFolders(POST_ID)), () => HttpResponse.error()),
    },
    {
      name: '북마크 제거 행',
      props: { bookmarkFolderIds: [FOLDER_A] },
      target: '북마크 제거',
      cut: () =>
        http.delete(url(API_ENDPOINTS.post.postBookmark(POST_ID)), () => HttpResponse.error()),
    },
  ])(
    '$name의 응답을 끝내 못 받으면 실패라고 단정하지 않고 모달이 닫히지 않는다',
    async ({ props, target, cut }) => {
      const user = userEvent.setup();

      server.use(cut());
      const { onOpenChange } = renderDialog(props);

      await waitFor(() => expect(screen.getByText('나중에 읽기')).toBeInTheDocument());
      await user.click(screen.getByText(target));

      await waitFor(() =>
        expect(toast.error).toHaveBeenCalledWith(TEXTS.messages.error.outcomeUnknown)
      );
      expect(toast.error).toHaveBeenCalledTimes(1);
      expect(onOpenChange).not.toHaveBeenCalledWith(false);
    }
  );

  it.each([
    {
      name: '미분류 북마크 복원',
      folderIds: [],
      target: '미분류',
      remove: () =>
        http.delete(url(API_ENDPOINTS.post.postBookmark(POST_ID)), () =>
          postBookmarkResponse(false)
        ),
      cutRestore: () =>
        http.put(url(API_ENDPOINTS.post.postBookmark(POST_ID)), () => HttpResponse.error()),
    },
    {
      name: '소속 1개였던 북마크 복원',
      folderIds: [FOLDER_A],
      target: '북마크 제거',
      remove: () =>
        http.delete(url(API_ENDPOINTS.post.postBookmark(POST_ID)), () =>
          postBookmarkResponse(false)
        ),
      cutRestore: () =>
        http.post(url(API_ENDPOINTS.bookmark.postFolder(POST_ID, FOLDER_A)), () =>
          HttpResponse.error()
        ),
    },
    {
      name: '마지막 폴더 복원',
      folderIds: [FOLDER_A],
      target: '개발',
      remove: () =>
        http.delete(url(API_ENDPOINTS.bookmark.postFolder(POST_ID, FOLDER_A)), () =>
          HttpResponse.json(
            {
              status: 200,
              message: 'ok',
              data: { postId: POST_ID, isBookmarked: false, folderIds: [] },
              timestamp: '',
            },
            { status: 200 }
          )
        ),
      cutRestore: () =>
        http.post(url(API_ENDPOINTS.bookmark.postFolder(POST_ID, FOLDER_A)), () =>
          HttpResponse.error()
        ),
    },
  ])(
    '$name의 응답을 끝내 못 받으면 실패라고 단정하지 않고, 닫을 때까지 남긴다',
    async ({ folderIds, target, remove, cutRestore }) => {
      const user = userEvent.setup();

      server.use(remove(), cutRestore());
      renderDialog({ bookmarkFolderIds: folderIds });

      await waitFor(() => expect(screen.getByText('나중에 읽기')).toBeInTheDocument());
      await user.click(screen.getByText(target));
      await waitFor(() => expect(toast.success).toHaveBeenCalled());

      const [, options] = vi.mocked(toast.success).mock.calls[0]!;
      const action = options?.action as unknown as { onClick: () => void };

      action.onClick();

      await waitFor(() =>
        expect(toast.error).toHaveBeenCalledWith(TEXTS.messages.error.outcomeUnknown, {
          id: 'bookmark-restore-error',
          duration: Infinity,
        })
      );
    }
  );

  it('폴더가 1개 이상이면 "내 폴더" 구획 헤더가 뜬다 (최근 구획 임계값 미달이어도)', async () => {
    renderDialog();

    // folderListResponse는 폴더 2개뿐이라 최근 구획(6개 임계값)은 안 뜨지만, 내 폴더 헤더는 뜬다
    await waitFor(() => expect(screen.getByText('내 폴더')).toBeInTheDocument());
    expect(screen.queryByText('최근 저장한 폴더')).not.toBeInTheDocument();
  });

  it('열려 있는 동안 북마크 여부가 바뀌어도 "북마크 제거" 행은 연 시점 기준으로 고정되고, 다시 열면 새로 반영된다', async () => {
    const dialogElement = (isBookmarked: boolean, open: boolean) => (
      <PostCardBookmarkFolderDialog
        postId={POST_ID}
        isBookmarked={isBookmarked}
        bookmarkFolderIds={[]}
        hasMemo
        onWriteMemo={vi.fn()}
        open={open}
        onOpenChange={vi.fn()}
        renderFolderSelect={renderFolderSelect}
      />
    );
    const { rerender } = renderWithProviders(dialogElement(false, true));

    await waitFor(() => expect(screen.getByText('개발')).toBeInTheDocument());
    expect(screen.queryByText('북마크 제거')).not.toBeInTheDocument();

    // 저장 중 낙관적 갱신으로 isBookmarked가 true가 돼도 열려 있는 동안은 그대로다
    rerender(dialogElement(true, true));
    expect(screen.queryByText('북마크 제거')).not.toBeInTheDocument();

    rerender(dialogElement(true, false));
    rerender(dialogElement(true, true));
    await waitFor(() => expect(screen.getByText('북마크 제거')).toBeInTheDocument());
  });

  it('북마크 제거 행을 누르면 해제(DELETE) 요청을 보낸다', async () => {
    const user = userEvent.setup();
    let unbookmarkCalled = false;

    server.use(
      http.delete(url(API_ENDPOINTS.post.postBookmark(POST_ID)), () => {
        unbookmarkCalled = true;

        return postBookmarkResponse(false);
      })
    );
    renderDialog();

    await waitFor(() => expect(screen.getByRole('button', { name: '북마크 제거' })).toBeEnabled());
    await user.click(screen.getByText('북마크 제거'));

    await waitFor(() => expect(unbookmarkCalled).toBe(true));
  });

  describe('폴더 목록을 받지 못했을 때', () => {
    it('폴더 자리에 안내와 다시 시도를 두고, 목록 없이 되는 행은 그대로 쓸 수 있다', async () => {
      server.use(
        http.get(url(API_ENDPOINTS.bookmark.folders), () =>
          HttpResponse.json(
            { status: 500, message: 'server error', data: null, timestamp: '' },
            { status: 500 }
          )
        )
      );
      renderDialog();

      expect(await screen.findByText('폴더 목록을 불러오지 못했어요.')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '다시 시도' })).toBeEnabled();
      // 개수를 모르니 0으로 보이지 않게 감춘다 - 이름이 정확히 '미분류'뿐이다
      expect(screen.getByRole('button', { name: '미분류' })).toBeEnabled();
      expect(screen.getByRole('button', { name: '새 폴더 만들기' })).toBeEnabled();
      expect(screen.getByRole('button', { name: '북마크 제거' })).toBeEnabled();
      expect(screen.queryByText('내 폴더')).not.toBeInTheDocument();
    });

    it('다시 시도를 누르면 목록을 다시 받아 보여 준다', async () => {
      const user = userEvent.setup();
      let requests = 0;

      server.use(
        http.get(url(API_ENDPOINTS.bookmark.folders), () => {
          requests += 1;

          if (requests === 1) {
            return HttpResponse.json(
              { status: 500, message: 'server error', data: null, timestamp: '' },
              { status: 500 }
            );
          }

          return HttpResponse.json(
            { status: 200, message: 'ok', data: folderListResponse, timestamp: '' },
            { status: 200 }
          );
        })
      );
      renderDialog();

      await user.click(await screen.findByRole('button', { name: '다시 시도' }));

      await waitFor(() => expect(screen.getByText('개발')).toBeInTheDocument());
      expect(screen.queryByText('폴더 목록을 불러오지 못했어요.')).not.toBeInTheDocument();
      // 이름은 행 글자를 이어 붙인 것이라 개수가 띄어쓰기 없이 붙는다
      expect(screen.getByRole('button', { name: '미분류1' })).toBeEnabled();
      expect(requests).toBe(2);
    });

    it('창을 연 순간 오프라인이면 목록 자리 골격을 보이고, 다시 연결되면 목록을 받는다', async () => {
      onlineManager.setOnline(false);

      try {
        renderDialog();
        await act(async () => {
          await new Promise((resolve) => setTimeout(resolve, 100));
        });

        // 요청이 멈춘 동안은 목록을 기다리는 화면(FolderListLoading)이다 - 빈 목록처럼 '미분류 0'을 보이지 않는다
        expect(screen.getByRole('button', { name: '미분류' })).toBeDisabled();
        expect(screen.getByRole('button', { name: '새 폴더 만들기' })).toBeDisabled();
      } finally {
        act(() => {
          onlineManager.setOnline(true);
        });
      }

      await waitFor(() => expect(screen.getByText('개발')).toBeInTheDocument());
      expect(screen.getByRole('button', { name: '미분류1' })).toBeEnabled();
    });
  });

  describe('최근 저장한 폴더 (split menu 상단 구획)', () => {
    // 임계값: 폴더 6개 이상 + lastUsedAt 있는 폴더 3개 이상이어야 노출된다
    const RECENT_A = 'folder-uuid-recent-a';
    const manyFoldersResponse: BookmarkFolderListResponse = {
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
        {
          id: RECENT_A,
          name: '최근폴더',
          sortOrder: 2,
          bookmarkCount: 1,
          lastUsedAt: '2025-01-05',
        },
        {
          id: 'folder-uuid-c',
          name: '디자인',
          sortOrder: 3,
          bookmarkCount: 0,
          lastUsedAt: '2025-01-04',
        },
        {
          id: 'folder-uuid-d',
          name: '읽을거리',
          sortOrder: 4,
          bookmarkCount: 0,
          lastUsedAt: '2025-01-03',
        },
        {
          id: 'folder-uuid-e',
          name: '기타',
          sortOrder: 5,
          bookmarkCount: 0,
        },
      ],
      uncategorizedCount: 1,
    };

    beforeEach(() => {
      server.use(
        http.get(url(API_ENDPOINTS.bookmark.folders), () =>
          HttpResponse.json(
            { status: 200, message: 'ok', data: manyFoldersResponse, timestamp: '' },
            { status: 200 }
          )
        )
      );
    });

    it('임계값을 넘으면 상단에 최근 저장한 폴더 구획이 뜨고, 아래 본 목록에서도 그대로 중복 표시된다', async () => {
      renderDialog();

      await waitFor(() => expect(screen.getByText('최근 저장한 폴더')).toBeInTheDocument());

      // 상단 구획 + 아래 본 목록 두 곳 모두에 렌더된다 (원칙1: 중복 표시, 빼지 않음)
      expect(screen.getAllByText('최근폴더')).toHaveLength(2);
      // 본 목록에도 "내 폴더" 헤더가 함께 뜬다
      expect(screen.getByText('내 폴더')).toBeInTheDocument();
    });

    it('상단 구획의 폴더를 탭해도 본 목록과 동일하게 추가 요청을 보낸다', async () => {
      const user = userEvent.setup();
      let called = false;

      server.use(
        http.post(url(API_ENDPOINTS.bookmark.postFolder(POST_ID, RECENT_A)), () => {
          called = true;

          return HttpResponse.json(
            {
              status: 200,
              message: 'ok',
              data: bookmarkFoldersResponse([FOLDER_A, RECENT_A]),
              timestamp: '',
            },
            { status: 200 }
          );
        })
      );
      renderDialog();

      await waitFor(() => expect(screen.getAllByText('최근폴더')).toHaveLength(2));
      // 상단 구획 쪽(첫 번째 매치)을 클릭
      await user.click(screen.getAllByText('최근폴더')[0]!);

      await waitFor(() => expect(called).toBe(true));
    });

    describe('고정한 폴더 (내 폴더 맨 위)', () => {
      // 맨 아래 기타와 가장 최근에 저장한 최근폴더를 고정한다(기타가 먼저). 최근 구획은 고정과 상관없이
      // 저장 이력 순(최근폴더·디자인·읽을거리)으로 뜬다
      const pinnedResponse: BookmarkFolderListResponse = {
        ...manyFoldersResponse,
        folders: manyFoldersResponse.folders.map((folder) => {
          if (folder.id === 'folder-uuid-e') {
            return { ...folder, pinnedAt: '2026-10-27T12:00:00' };
          }

          if (folder.id === RECENT_A) {
            return { ...folder, pinnedAt: '2026-10-27T12:00:01' };
          }

          return { ...folder, pinnedAt: null };
        }),
      };

      // 구획 머리(li) 다음부터 다음 머리 전까지의 행 이름 — 행 textContent는 "이름 + 개수"라 끝 숫자를 뗀다
      function sectionRowNames(label: string): string[] {
        const header = screen.getByText(label);
        const items = Array.from(header.closest('ul')?.children ?? []);
        const rows = items.slice(items.indexOf(header) + 1);
        const end = rows.findIndex((item) => item.querySelector('button') === null);

        return (end === -1 ? rows : rows.slice(0, end)).map((item) =>
          (item.textContent ?? '').replace(/\d+$/, '')
        );
      }

      beforeEach(() => {
        server.use(
          http.get(url(API_ENDPOINTS.bookmark.folders), () =>
            HttpResponse.json(
              { status: 200, message: 'ok', data: pinnedResponse, timestamp: '' },
              { status: 200 }
            )
          )
        );
      });

      it('고정한 폴더는 별도 구획 없이 내 폴더 맨 위에 고정한 순서로 오고, 최근 구획에도 그대로 나온다', async () => {
        renderDialog();

        await waitFor(() => expect(screen.getByText('내 폴더')).toBeInTheDocument());

        expect(screen.queryByText('고정한 폴더')).not.toBeInTheDocument();
        expect(sectionRowNames('내 폴더')).toEqual([
          '기타',
          '최근폴더',
          '개발',
          '나중에 읽기',
          '디자인',
          '읽을거리',
        ]);
        expect(sectionRowNames('최근 저장한 폴더')).toEqual(['최근폴더', '디자인', '읽을거리']);
        // 핀은 북마크 아이콘 자리에 붙는다 — 내 폴더의 기타·최근폴더 + 최근 구획의 최근폴더
        expect(screen.getAllByRole('img', { name: '고정됨' })).toHaveLength(3);
      });

      it('열려 있는 동안 내 폴더 순서는 바로 다시 계산되고, 최근 구획 구성은 연 시점 그대로다', async () => {
        const { queryClient } = renderDialog();

        await waitFor(() => expect(screen.getByText('내 폴더')).toBeInTheDocument());

        // 다른 기기에서 나중에 읽기를 고정하고, 읽을거리에 막 저장한 상황
        const changed: BookmarkFolderListResponse = {
          ...pinnedResponse,
          folders: pinnedResponse.folders.map((folder) => {
            if (folder.id === FOLDER_B) {
              return { ...folder, pinnedAt: '2026-10-27T12:00:02' };
            }

            if (folder.id === 'folder-uuid-d') {
              return { ...folder, lastUsedAt: '2099-01-01' };
            }

            return folder;
          }),
        };

        act(() => {
          queryClient.setQueryData(bookmarkFolderKeys.list, changed);
        });

        // 나중에 읽기가 고정 묶음 맨 아래(세 번째)로 올라온다
        await waitFor(() =>
          expect(sectionRowNames('내 폴더').slice(0, 3)).toEqual([
            '기타',
            '최근폴더',
            '나중에 읽기',
          ])
        );
        // 최근 구획 순서는 연 시점 그대로다 — 읽을거리가 맨 위로 오지 않는다
        expect(sectionRowNames('최근 저장한 폴더')).toEqual(['최근폴더', '디자인', '읽을거리']);
      });
    });
  });
});

describe('폴더 이름 검색 (docs/BOOKMARK.md §5 "폴더 이름 검색")', () => {
  const NEW_FOLDER_ID = 'folder-uuid-new';
  // 검색칸 기준(9개) 이상 + 최근 구획이 뜨도록 lastUsedAt 3개
  const searchFoldersResponse: BookmarkFolderListResponse = {
    folders: [
      { id: FOLDER_A, name: '개발', sortOrder: 0, bookmarkCount: 2, lastUsedAt: '2025-01-05' },
      { id: FOLDER_B, name: '여행 계획', sortOrder: 1, bookmarkCount: 4, lastUsedAt: '2025-01-04' },
      { id: 'f-c', name: '해외여행', sortOrder: 2, bookmarkCount: 1, lastUsedAt: '2025-01-03' },
      { id: 'f-d', name: '디자인', sortOrder: 3, bookmarkCount: 0 },
      { id: 'f-e', name: '읽을거리', sortOrder: 4, bookmarkCount: 0 },
      { id: 'f-f', name: '요리', sortOrder: 5, bookmarkCount: 0 },
      { id: 'f-g', name: '음악', sortOrder: 6, bookmarkCount: 0 },
      { id: 'f-h', name: '운동', sortOrder: 7, bookmarkCount: 0 },
      { id: 'f-i', name: '기타', sortOrder: 8, bookmarkCount: 0 },
    ],
    uncategorizedCount: 1,
  };

  const searchBox = () => screen.getByRole('textbox', { name: TEXTS.ariaLabels.folderNameSearch });

  function useFolderList(response: BookmarkFolderListResponse) {
    server.use(
      http.get(url(API_ENDPOINTS.bookmark.folders), () =>
        HttpResponse.json(
          { status: 200, message: 'ok', data: response, timestamp: '' },
          { status: 200 }
        )
      )
    );
  }

  beforeEach(() => {
    useFolderList(searchFoldersResponse);
  });

  it('폴더가 8개면 검색칸이 없다', async () => {
    useFolderList({ ...searchFoldersResponse, folders: searchFoldersResponse.folders.slice(0, 8) });
    renderDialog();

    await waitFor(() => expect(screen.getByText('운동')).toBeInTheDocument());
    expect(
      screen.queryByRole('textbox', { name: TEXTS.ariaLabels.folderNameSearch })
    ).not.toBeInTheDocument();
  });

  it('검색하면 최근 구획·내 폴더 제목·미분류 없이 맞는 폴더만 한 번씩 보인다', async () => {
    const user = userEvent.setup();

    renderDialog();

    await waitFor(() =>
      expect(screen.getByText(TEXTS.bookmark.folder.recentSection)).toBeInTheDocument()
    );
    expect(screen.getAllByText('여행 계획')).toHaveLength(2);

    await user.type(searchBox(), '여행');

    expect(screen.getAllByText('여행 계획')).toHaveLength(1);
    expect(screen.getByText('해외여행')).toBeInTheDocument();
    expect(screen.queryByText('개발')).not.toBeInTheDocument();
    expect(screen.queryByText(TEXTS.bookmark.folder.recentSection)).not.toBeInTheDocument();
    expect(screen.queryByText(TEXTS.bookmark.folder.myFolders)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^미분류/ })).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      TEXTS.ariaLabels.folderSearchResultCount(2)
    );
  });

  it('미분류도 이름이 맞으면 보인다', async () => {
    const user = userEvent.setup();

    renderDialog();

    await waitFor(() => expect(searchBox()).toBeInTheDocument());
    await user.type(searchBox(), '미분');

    expect(screen.getByRole('button', { name: /^미분류/ })).toBeInTheDocument();
    expect(screen.queryByText(TEXTS.bookmark.folder.searchNoMatch('미분'))).not.toBeInTheDocument();
  });

  it('ESC는 검색어를 먼저 지우고, 비어 있을 때 한 번 더 누르면 닫는다', async () => {
    const user = userEvent.setup();
    const { onOpenChange } = renderDialog();

    await waitFor(() => expect(searchBox()).toBeInTheDocument());
    await user.type(searchBox(), '여행');
    await user.keyboard('{Escape}');

    expect(searchBox()).toHaveValue('');
    // 검색이 풀려 최근 구획과 본 목록에 다시 두 번 보인다
    expect(screen.getAllByText('개발')).toHaveLength(2);
    expect(onOpenChange).not.toHaveBeenCalledWith(false);

    await user.keyboard('{Escape}');

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('Enter는 검색칸에서 커서만 빼고(화면 키보드 내림) 걸러진 목록은 그대로, 저장하지 않는다', async () => {
    const user = userEvent.setup();
    const { onOpenChange } = renderDialog();

    await waitFor(() => expect(searchBox()).toBeInTheDocument());
    await user.type(searchBox(), '여행');
    await user.keyboard('{Enter}');

    expect(searchBox()).not.toHaveFocus();
    expect(searchBox()).toHaveValue('여행');
    expect(screen.getAllByText('여행 계획')).toHaveLength(1);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('맞는 폴더가 없으면 새 폴더 만들기가 검색어를 채워 열고, 생성하면 바로 그 폴더에 저장한다', async () => {
    const user = userEvent.setup();
    let createdName: string | undefined;
    let savedToNewFolder = false;

    server.use(
      http.post(url(API_ENDPOINTS.bookmark.folders), async ({ request }) => {
        createdName = ((await request.json()) as { name: string }).name;

        return HttpResponse.json(
          {
            status: 201,
            message: 'ok',
            data: { id: NEW_FOLDER_ID, name: createdName, sortOrder: 9, bookmarkCount: 0 },
            timestamp: '',
          },
          { status: 201 }
        );
      }),
      http.post(url(API_ENDPOINTS.bookmark.postFolder(POST_ID, NEW_FOLDER_ID)), () => {
        savedToNewFolder = true;

        return HttpResponse.json(
          {
            status: 200,
            message: 'ok',
            data: bookmarkFoldersResponse([FOLDER_A, NEW_FOLDER_ID]),
            timestamp: '',
          },
          { status: 200 }
        );
      })
    );
    const { onOpenChange } = renderDialog();

    await waitFor(() => expect(searchBox()).toBeInTheDocument());
    await user.type(searchBox(), ' 제주도 ');

    expect(screen.getByText(TEXTS.bookmark.folder.searchNoMatch('제주도'))).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: TEXTS.bookmark.folder.create }));

    expect(screen.getByPlaceholderText(TEXTS.bookmark.folder.namePlaceholder)).toHaveValue(
      '제주도'
    );
    await user.click(screen.getByRole('button', { name: TEXTS.bookmark.folder.createSubmit }));

    await waitFor(() => expect(savedToNewFolder).toBe(true));
    expect(createdName).toBe('제주도');
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
    // 저장했다는 알림이 이미 뜨므로 만들었다는 알림을 겹쳐 띄우지 않는다
    expect(vi.mocked(toast.success).mock.calls.map(([message]) => message)).toEqual([
      '제주도에 저장했어요.',
    ]);
  });

  it('검색어가 폴더 이름 상한을 넘으면 채운 입력 아래에 이유를 보이고 생성을 막는다', async () => {
    const user = userEvent.setup();
    const longQuery = '가'.repeat(16);

    renderDialog();

    await waitFor(() => expect(searchBox()).toBeInTheDocument());
    await user.type(searchBox(), longQuery);

    await user.click(screen.getByRole('button', { name: TEXTS.bookmark.folder.create }));

    const input = screen.getByPlaceholderText(TEXTS.bookmark.folder.namePlaceholder);

    expect(input).toHaveValue(longQuery);
    expect(input).toHaveAccessibleDescription(TEXTS.validation.folderNameTooLong(15));
    expect(input).toBeInvalid();
    expect(screen.getByRole('button', { name: TEXTS.bookmark.folder.createSubmit })).toBeDisabled();
  });

  it('맞는 폴더가 있어도 새 폴더 만들기는 검색어를 채우고, 검색어가 없으면 비어 있다', async () => {
    const user = userEvent.setup();

    renderDialog();

    await waitFor(() => expect(searchBox()).toBeInTheDocument());
    await user.type(searchBox(), '여행');
    await user.click(screen.getByRole('button', { name: TEXTS.bookmark.folder.create }));

    expect(screen.getByText('해외여행')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(TEXTS.bookmark.folder.namePlaceholder)).toHaveValue('여행');

    await user.click(screen.getByRole('button', { name: TEXTS.buttons.cancel }));
    await user.clear(searchBox());
    await user.click(screen.getByRole('button', { name: TEXTS.bookmark.folder.create }));

    expect(screen.getByPlaceholderText(TEXTS.bookmark.folder.namePlaceholder)).toHaveValue('');
  });

  it('닫았다 다시 열면 검색어가 비어 있다', async () => {
    const user = userEvent.setup();
    const { rerender } = renderDialog();

    await waitFor(() => expect(searchBox()).toBeInTheDocument());
    await user.type(searchBox(), '여행');

    const props = {
      postId: POST_ID,
      isBookmarked: true,
      bookmarkFolderIds: [FOLDER_A],
      hasMemo: true,
      onWriteMemo: vi.fn(),
      onOpenChange: vi.fn(),
      renderFolderSelect,
    };

    rerender(<PostCardBookmarkFolderDialog {...props} open={false} />);
    rerender(<PostCardBookmarkFolderDialog {...props} open />);

    await waitFor(() => expect(searchBox()).toHaveValue(''));
    expect(screen.getAllByText('개발')).toHaveLength(2);
  });
});
