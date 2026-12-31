import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, screen, waitFor } from '@testing-library/react';
import { onlineManager } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { renderWithProviders, userEvent } from '@/test/utils';
import { server } from '@/mocks/server';
import { API_BASE_URL, API_ENDPOINTS } from '@/shared/config/api';
import { mockBookmarkFolderListResponse } from '@/mocks/fixtures/bookmark-folder.fixtures';
import { TEXTS } from '@/shared/config/texts';
import { toast } from '@baechan/ui/lib/toast/toast';
import { bookmarkFolderKeys } from '@/entities/bookmark/folder/api/bookmark-folder.keys';
import type { BookmarkFolderListResponse } from '@/entities/bookmark/folder/model/bookmark-folder.dto';
import { BookmarkFolderSidebar } from '@/widgets/bookmark/folder-nav/ui/BookmarkFolderSidebar';

const url = (endpoint: string) => `${API_BASE_URL}${endpoint}`;

const serverError = () =>
  HttpResponse.json(
    { status: 500, message: 'server error', data: null, timestamp: '' },
    { status: 500 }
  );

function renderBookmarkFolderSidebar() {
  return renderWithProviders(<BookmarkFolderSidebar selectedKey="all" onSelect={vi.fn()} />, {
    wrapperOptions: { initialEntries: ['/bookmark'] },
  });
}

describe('BookmarkFolderSidebar — 폴더 목록을 받지 못했을 때', () => {
  it('폴더 자리에 안내와 다시 시도를 두고, 목록 없이 되는 항목은 그대로 쓸 수 있다', async () => {
    server.use(http.get(url(API_ENDPOINTS.bookmark.folders), serverError));
    renderBookmarkFolderSidebar();

    expect(await screen.findByText(TEXTS.bookmark.folder.listLoadFailed)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: TEXTS.buttons.retry })).toBeEnabled();
    // 개수를 모르니 감춘다 - 이름이 정확히 '미분류'뿐이다
    expect(screen.getByRole('button', { name: TEXTS.bookmark.folder.uncategorized })).toBeEnabled();
    expect(screen.getByRole('button', { name: TEXTS.bookmark.folder.all })).toBeEnabled();
    expect(screen.getByRole('button', { name: TEXTS.bookmark.folder.create })).toBeEnabled();
    // 1안(2026-11-03 사용자 선택) - "내 폴더" 라벨은 폴더가 있을 때만 보이는 조건 그대로다
    expect(screen.queryByText(TEXTS.bookmark.folder.myFolders)).not.toBeInTheDocument();
  });

  it('다시 시도를 누르면 목록을 다시 받아 보여 준다', async () => {
    const user = userEvent.setup();
    let requests = 0;

    server.use(
      http.get(url(API_ENDPOINTS.bookmark.folders), () => {
        requests += 1;

        if (requests === 1) {
          return serverError();
        }

        return HttpResponse.json(
          { status: 200, message: 'ok', data: mockBookmarkFolderListResponse, timestamp: '' },
          { status: 200 }
        );
      })
    );
    renderBookmarkFolderSidebar();

    await user.click(await screen.findByRole('button', { name: TEXTS.buttons.retry }));

    await waitFor(() => expect(screen.getByText('개발')).toBeInTheDocument());
    expect(screen.queryByText(TEXTS.bookmark.folder.listLoadFailed)).not.toBeInTheDocument();
    expect(requests).toBe(2);
  });

  it('오프라인이라 요청이 멈춘 동안은 스피너를 보이고, 다시 연결되면 목록을 받는다', async () => {
    onlineManager.setOnline(false);

    try {
      renderBookmarkFolderSidebar();

      // 빈 목록처럼 보이지 않게 첫 로딩과 같은 스피너(DelayedFallback 500ms 뒤)를 보인다
      expect(await screen.findByRole('status')).toBeInTheDocument();
      expect(screen.queryByText(TEXTS.bookmark.folder.listLoadFailed)).not.toBeInTheDocument();
    } finally {
      act(() => {
        onlineManager.setOnline(true);
      });
    }

    await waitFor(() => expect(screen.getByText('개발')).toBeInTheDocument());
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});

describe('BookmarkFolderSidebar — 폴더 이름 검색 (docs/BOOKMARK.md §5 "폴더 이름 검색")', () => {
  const names = [
    '개발',
    '여행 계획',
    '해외여행',
    '디자인',
    '읽을거리',
    '요리',
    '음악',
    '운동',
    '기타',
  ];
  const folderList = {
    folders: names.map((name, index) => ({
      id: `f-${index}`,
      name,
      sortOrder: index,
      bookmarkCount: 0,
    })),
    uncategorizedCount: 1,
  };

  const searchBox = () => screen.getByRole('textbox', { name: TEXTS.ariaLabels.folderNameSearch });

  beforeEach(() => {
    server.use(
      http.get(url(API_ENDPOINTS.bookmark.folders), () =>
        HttpResponse.json(
          { status: 200, message: 'ok', data: folderList, timestamp: '' },
          { status: 200 }
        )
      )
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('"내 폴더" 목록만 거르고 전체·미분류·새 폴더 만들기는 그대로 둔다', async () => {
    const user = userEvent.setup();

    renderBookmarkFolderSidebar();

    await waitFor(() => expect(searchBox()).toBeInTheDocument());
    await user.type(searchBox(), '여행');

    expect(screen.getByText('여행 계획')).toBeInTheDocument();
    expect(screen.getByText('해외여행')).toBeInTheDocument();
    expect(screen.queryByText('개발')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: TEXTS.bookmark.folder.all })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^미분류/ })).toBeInTheDocument();
    expect(screen.getByText(TEXTS.bookmark.folder.myFolders)).toBeInTheDocument();
  });

  it('ESC를 누르면 검색어를 지우고 목록을 다시 다 보인다', async () => {
    const user = userEvent.setup();

    renderBookmarkFolderSidebar();

    await waitFor(() => expect(searchBox()).toBeInTheDocument());
    await user.type(searchBox(), '여행');
    await user.keyboard('{Escape}');

    expect(searchBox()).toHaveValue('');
    expect(screen.getByText('개발')).toBeInTheDocument();
  });

  // 걸러진 목록에서도 고정·해제로 순서가 바뀌면 포커스가 든 행으로 따라간다(useFollowFocusOnReorder)
  it('검색 중 고정으로 순서가 바뀌면 포커스가 든 행으로 스크롤한다', async () => {
    const user = userEvent.setup();
    const scrolled: Element[] = [];

    vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(function (this: Element) {
      scrolled.push(this);
    });
    const { queryClient } = renderBookmarkFolderSidebar();

    await waitFor(() => expect(searchBox()).toBeInTheDocument());
    await user.type(searchBox(), '여행');
    const overseasRow = screen.getByRole('button', { name: /^해외여행(?! 폴더 메뉴)/ });

    overseasRow.focus();
    scrolled.length = 0;

    // 고정 요청이 성공했을 때 캐시가 바뀌는 모습(patchFolderPinnedAt)과 같게 pinnedAt만 채운다
    act(() => {
      queryClient.setQueryData<BookmarkFolderListResponse>(bookmarkFolderKeys.list, (oldData) =>
        oldData
          ? {
              ...oldData,
              folders: oldData.folders.map((folder) =>
                folder.name === '해외여행'
                  ? { ...folder, pinnedAt: '2026-12-07T00:00:00Z' }
                  : folder
              ),
            }
          : oldData
      );
    });

    await waitFor(() => expect(scrolled).toHaveLength(1));
    expect(scrolled[0]?.contains(document.activeElement)).toBe(true);
    expect(scrolled[0]).toHaveTextContent('해외여행');
  });

  it('맞는 폴더가 없으면 새 폴더 만들기가 검색어를 채워 열고, 생성하면 검색을 푼다', async () => {
    const user = userEvent.setup();
    let createdName: string | undefined;

    server.use(
      http.post(url(API_ENDPOINTS.bookmark.folders), async ({ request }) => {
        createdName = ((await request.json()) as { name: string }).name;

        return HttpResponse.json(
          {
            status: 201,
            message: 'ok',
            data: { id: 'f-new', name: createdName, sortOrder: 9, bookmarkCount: 0 },
            timestamp: '',
          },
          { status: 201 }
        );
      })
    );
    renderBookmarkFolderSidebar();

    await waitFor(() => expect(searchBox()).toBeInTheDocument());
    await user.type(searchBox(), '제주도');

    expect(screen.getByText(TEXTS.bookmark.folder.searchNoMatch('제주도'))).toBeInTheDocument();
    // "내 폴더" 라벨은 결과가 없어도 남는다 - 검색칸이 그 아래에 있다
    expect(screen.getByText(TEXTS.bookmark.folder.myFolders)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: TEXTS.bookmark.folder.create }));

    expect(screen.getByPlaceholderText(TEXTS.bookmark.folder.namePlaceholder)).toHaveValue(
      '제주도'
    );
    await user.click(screen.getByRole('button', { name: TEXTS.bookmark.folder.createSubmit }));

    await waitFor(() => expect(searchBox()).toHaveValue(''));
    expect(createdName).toBe('제주도');
    expect(screen.getByText('개발')).toBeInTheDocument();
  });

  it('새 폴더를 만들면 만들었다고 알리고, 목록에 나타난 그 줄까지 한 번만 스크롤한다', async () => {
    const user = userEvent.setup();
    const successSpy = vi.spyOn(toast, 'success');
    const scrolled: Element[] = [];
    let folders = folderList.folders;

    vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(function (this: Element) {
      scrolled.push(this);
    });
    server.use(
      http.get(url(API_ENDPOINTS.bookmark.folders), () =>
        HttpResponse.json(
          { status: 200, message: 'ok', data: { ...folderList, folders }, timestamp: '' },
          { status: 200 }
        )
      ),
      http.post(url(API_ENDPOINTS.bookmark.folders), () => {
        const created = { id: 'f-new', name: '제주도', sortOrder: 9, bookmarkCount: 0 };

        folders = [...folders, created];

        return HttpResponse.json(
          { status: 201, message: 'ok', data: created, timestamp: '' },
          { status: 201 }
        );
      })
    );
    renderBookmarkFolderSidebar();

    await waitFor(() => expect(searchBox()).toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: TEXTS.bookmark.folder.create }));
    await user.type(
      screen.getByPlaceholderText(TEXTS.bookmark.folder.namePlaceholder),
      '제주도{Enter}'
    );

    await waitFor(() => expect(scrolled).toHaveLength(1));
    expect(scrolled[0]).toHaveTextContent('제주도');
    expect(successSpy).toHaveBeenCalledTimes(1);
    expect(successSpy).toHaveBeenCalledWith('제주도 폴더를 만들었어요.');

    // 검색으로 사라졌다 다시 나타나도 사용자가 보던 자리를 빼앗지 않는다
    await user.type(searchBox(), '개발');
    expect(screen.queryByText('제주도')).not.toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.getByText('제주도')).toBeInTheDocument();
    expect(scrolled).toHaveLength(1);
  });
});

describe('BookmarkFolderSidebar — 화면 읽기 프로그램에 알리는 상태', () => {
  it.each([
    { selectedKey: 'all', selectedName: TEXTS.bookmark.folder.all },
    {
      selectedKey: mockBookmarkFolderListResponse.folders[0]!.id,
      selectedName: /^개발(?! 폴더 메뉴)/,
    },
  ])('고른 폴더($selectedName)만 지금 항목으로 알린다', async ({ selectedKey, selectedName }) => {
    renderWithProviders(<BookmarkFolderSidebar selectedKey={selectedKey} onSelect={vi.fn()} />, {
      wrapperOptions: { initialEntries: ['/bookmark'] },
    });
    await screen.findByText('개발');

    const current = screen
      .getAllByRole('button')
      .filter((button) => button.getAttribute('aria-current') === 'true');

    expect(current).toEqual([screen.getByRole('button', { name: selectedName })]);
  });

  it('⋮ 버튼은 어느 폴더의 메뉴인지 이름으로 알린다', async () => {
    renderBookmarkFolderSidebar();

    expect(await screen.findByRole('button', { name: '개발 폴더 메뉴' })).toBeInTheDocument();
  });
});
