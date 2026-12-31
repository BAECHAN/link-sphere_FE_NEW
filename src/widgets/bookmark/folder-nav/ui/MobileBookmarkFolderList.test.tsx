import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { onlineManager } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { renderWithDataRouter, userEvent } from '@/test/utils';
import { server } from '@/mocks/server';
import { API_BASE_URL, API_ENDPOINTS } from '@/shared/config/api';
import { mockBookmarkFolderListResponse } from '@/mocks/fixtures/bookmark-folder.fixtures';
import { mockBookmarkFolder } from '@/mocks/fixtures/bookmark-folder.fixtures';
import { TEXTS } from '@/shared/config/texts';
import { useBookmarkFoldersQuery } from '@/entities/bookmark/folder/api/bookmark-folder.queries';
import { useBookmarkFolderNameSearch } from '@/entities/bookmark/folder/hooks/useBookmarkFolderNameSearch';
import type { BookmarkFolder } from '@/entities/bookmark/folder/model/bookmark-folder.schema';
import { MobileBookmarkFolderList } from '@/widgets/bookmark/folder-nav/ui/MobileBookmarkFolderList';

// 열린 직후의 누르기를 삼키는 가드는 dialog.tsx의 몫이다(useOpenClickGuard.test.ts) - 여기서는 꺼 둔다
vi.mock('@baechan/ui/lib/hooks/useOpenClickGuard', () => ({
  useOpenClickGuard: () => () => false,
}));

const url = (endpoint: string) => `${API_BASE_URL}${endpoint}`;

const serverError = () =>
  HttpResponse.json(
    { status: 500, message: 'server error', data: null, timestamp: '' },
    { status: 500 }
  );

// 검색어는 목록 밖(useBookmarkPage)이 든다 - 여기서는 같은 훅으로 잇기만 한다
function FolderList() {
  const { data } = useBookmarkFoldersQuery();
  const nameSearch = useBookmarkFolderNameSearch(data?.folders);

  return <MobileBookmarkFolderList onSelect={vi.fn()} nameSearch={nameSearch} />;
}

function renderMobileBookmarkFolderList() {
  return renderWithDataRouter(<FolderList />, {
    wrapperOptions: { initialEntries: ['/bookmark'] },
  });
}

describe('MobileBookmarkFolderList — 폴더 이름 길이 안내', () => {
  /** 상한까지는 설명이 없고, 넘는 순간 이유가 입력의 설명으로 이어지고 버튼이 막히는지 본다 */
  function expectReasonOnlyOverLimit(input: HTMLElement, submit: HTMLElement) {
    fireEvent.change(input, { target: { value: '가'.repeat(15) } });
    expect(input).not.toHaveAccessibleDescription();
    expect(input).toBeValid();
    expect(submit).toBeEnabled();
    expect(document.body).not.toHaveTextContent('/ 15');

    fireEvent.change(input, { target: { value: '가'.repeat(16) } });
    expect(input).toHaveAccessibleDescription(TEXTS.validation.folderNameTooLong(15));
    expect(input).toBeInvalid();
    expect(submit).toBeDisabled();
    expect(document.body).not.toHaveTextContent('/ 15');
  }

  it('새 폴더 창', async () => {
    const user = userEvent.setup();

    renderMobileBookmarkFolderList();
    await user.click(await screen.findByRole('button', { name: TEXTS.bookmark.folder.new }));

    expectReasonOnlyOverLimit(
      screen.getByPlaceholderText(TEXTS.bookmark.folder.namePlaceholder),
      screen.getByRole('button', { name: TEXTS.bookmark.folder.createSubmit })
    );
  });

  it('이름 바꾸기 창', async () => {
    const user = userEvent.setup();

    renderMobileBookmarkFolderList();

    const [menu] = await screen.findAllByRole('button', {
      name: TEXTS.ariaLabels.folderMenu(mockBookmarkFolder.name),
    });

    if (!menu) {
      throw new Error('폴더 메뉴가 없다');
    }

    await user.click(menu);
    await user.click(await screen.findByRole('menuitem', { name: TEXTS.bookmark.folder.rename }));

    expectReasonOnlyOverLimit(
      await screen.findByRole('textbox'),
      screen.getByRole('button', { name: TEXTS.bookmark.folder.renameSubmit })
    );
  });
});

describe('MobileBookmarkFolderList — 폴더 목록을 받지 못했을 때', () => {
  it('"내 폴더" 아래에 안내와 다시 시도를 두고, 새 폴더 카드는 그대로 둔다', async () => {
    server.use(http.get(url(API_ENDPOINTS.bookmark.folders), serverError));
    renderMobileBookmarkFolderList();

    expect(await screen.findByText(TEXTS.bookmark.folder.listLoadFailed)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: TEXTS.buttons.retry })).toBeEnabled();
    expect(screen.getByText(TEXTS.bookmark.folder.myFolders)).toBeInTheDocument();
    expect(screen.getByText(TEXTS.bookmark.folder.new)).toBeInTheDocument();
    // 개수를 모르니 감춘다 - 이름이 정확히 '미분류'뿐이다
    expect(screen.getByRole('button', { name: TEXTS.bookmark.folder.uncategorized })).toBeEnabled();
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
    renderMobileBookmarkFolderList();

    await user.click(await screen.findByRole('button', { name: TEXTS.buttons.retry }));

    await waitFor(() => expect(screen.getByText('개발')).toBeInTheDocument());
    expect(screen.queryByText(TEXTS.bookmark.folder.listLoadFailed)).not.toBeInTheDocument();
    expect(requests).toBe(2);
  });

  it('오프라인이라 요청이 멈춘 동안은 스피너를 보이고, 다시 연결되면 목록을 받는다', async () => {
    onlineManager.setOnline(false);

    try {
      renderMobileBookmarkFolderList();

      // 폴더 0개처럼 "새 폴더" 카드만 보이지 않게 첫 로딩과 같은 스피너(DelayedFallback 500ms 뒤)를 보인다
      expect(await screen.findByRole('status')).toBeInTheDocument();
      expect(screen.queryByText(TEXTS.bookmark.folder.new)).not.toBeInTheDocument();
    } finally {
      act(() => {
        onlineManager.setOnline(true);
      });
    }

    await waitFor(() => expect(screen.getByText('개발')).toBeInTheDocument());
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});

describe('MobileBookmarkFolderList — 폴더 이름 검색 (docs/BOOKMARK.md §5 "폴더 이름 검색")', () => {
  const NAMES = [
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

  let folders: BookmarkFolder[] = [];

  // 앞의 네 폴더에 저장 이력을 둬 "최근 저장한 폴더" 구획도 뜨게 한다
  const buildFolders = (names: string[]): BookmarkFolder[] =>
    names.map((name, index) => ({
      id: `f-${index}`,
      name,
      sortOrder: index,
      bookmarkCount: 0,
      lastUsedAt: index < 4 ? `2026-12-0${index + 1}T00:00:00Z` : null,
    }));

  const searchBox = () => screen.getByRole('textbox', { name: TEXTS.ariaLabels.folderNameSearch });
  const cardCount = (name: string) =>
    screen.queryAllByRole('button', { name: new RegExp(`^${name}(?! 폴더 메뉴)`) }).length;

  beforeEach(() => {
    folders = buildFolders(NAMES);
    server.use(
      http.get(url(API_ENDPOINTS.bookmark.folders), () =>
        HttpResponse.json(
          { status: 200, message: 'ok', data: { folders, uncategorizedCount: 1 }, timestamp: '' },
          { status: 200 }
        )
      )
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('폴더가 8개면 검색칸이 없고, 9개면 있다', async () => {
    folders = buildFolders(NAMES.slice(0, 8));
    const { unmount } = renderMobileBookmarkFolderList();

    await waitFor(() => expect(cardCount('운동')).toBe(1));
    expect(
      screen.queryByRole('textbox', { name: TEXTS.ariaLabels.folderNameSearch })
    ).not.toBeInTheDocument();
    unmount();

    folders = buildFolders(NAMES);
    renderMobileBookmarkFolderList();

    await waitFor(() => expect(searchBox()).toBeInTheDocument());
  });

  it('검색하면 전체·미분류·최근 구획·"내 폴더" 제목 없이 맞는 폴더만 한 번씩 보인다', async () => {
    const user = userEvent.setup();

    renderMobileBookmarkFolderList();
    await waitFor(() => expect(searchBox()).toBeInTheDocument());
    // 검색 전에는 최근 구획과 본 목록에 함께 나온다
    expect(cardCount('해외여행')).toBe(2);

    await user.type(searchBox(), '여행');

    expect(cardCount('여행 계획')).toBe(1);
    expect(cardCount('해외여행')).toBe(1);
    expect(cardCount('개발')).toBe(0);
    expect(cardCount(TEXTS.bookmark.folder.all)).toBe(0);
    expect(cardCount(TEXTS.bookmark.folder.uncategorized)).toBe(0);
    expect(screen.queryByText(TEXTS.bookmark.folder.recentSection)).not.toBeInTheDocument();
    expect(screen.queryByText(TEXTS.bookmark.folder.myFolders)).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      TEXTS.ariaLabels.folderSearchResultCount(2)
    );
  });

  it('미분류는 이름이 맞을 때만 보이고 결과 수에도 든다', async () => {
    const user = userEvent.setup();

    renderMobileBookmarkFolderList();
    await waitFor(() => expect(searchBox()).toBeInTheDocument());
    await user.type(searchBox(), '미분');

    expect(cardCount(TEXTS.bookmark.folder.uncategorized)).toBe(1);
    expect(cardCount(TEXTS.bookmark.folder.all)).toBe(0);
    expect(screen.queryByText(TEXTS.bookmark.folder.searchNoMatch('미분'))).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      TEXTS.ariaLabels.folderSearchResultCount(1)
    );
  });

  it('Enter는 커서만 빼고, Esc는 검색어를 지운다', async () => {
    const user = userEvent.setup();

    renderMobileBookmarkFolderList();
    await waitFor(() => expect(searchBox()).toBeInTheDocument());
    await user.type(searchBox(), '여행{Enter}');

    expect(searchBox()).toHaveValue('여행');
    expect(searchBox()).not.toHaveFocus();

    await user.click(searchBox());
    await user.keyboard('{Escape}');

    expect(searchBox()).toHaveValue('');
    expect(cardCount('개발')).toBeGreaterThan(0);
  });

  /**
   * 만든 폴더가 다음 목록 조회에 나타나게 하고, 스크롤해 간 폴더 카드를 순서대로 담는다. 창이 닫히며 포커스가 돌아온
   * "새 폴더" 카드를 따라가는 것(useFollowFocusOnReorder)은 폴더 카드가 아니라 담지 않는다
   */
  function acceptCreate() {
    const scrolled: Element[] = [];

    vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(function (this: Element) {
      if (this.hasAttribute('data-folder-id')) {
        scrolled.push(this);
      }
    });
    server.use(
      http.post(url(API_ENDPOINTS.bookmark.folders), async ({ request }) => {
        const { name } = (await request.json()) as { name: string };
        const created = { id: 'f-new', name, sortOrder: 9, bookmarkCount: 0 };

        folders = [...folders, created];

        return HttpResponse.json(
          { status: 201, message: 'ok', data: created, timestamp: '' },
          { status: 201 }
        );
      })
    );

    return scrolled;
  }

  it('맞는 폴더가 없으면 알리고, 새 폴더 창에 검색어를 채운다. 만들면 검색을 풀고 새 카드로 간다', async () => {
    const user = userEvent.setup();
    const scrolled = acceptCreate();

    renderMobileBookmarkFolderList();
    await waitFor(() => expect(searchBox()).toBeInTheDocument());
    await user.type(searchBox(), '제주도');

    expect(screen.getByText(TEXTS.bookmark.folder.searchNoMatch('제주도'))).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: TEXTS.bookmark.folder.new }));

    expect(screen.getByPlaceholderText(TEXTS.bookmark.folder.namePlaceholder)).toHaveValue(
      '제주도'
    );
    await user.click(screen.getByRole('button', { name: TEXTS.bookmark.folder.createSubmit }));

    await waitFor(() => expect(cardCount('제주도')).toBe(1));
    expect(searchBox()).toHaveValue('');
    expect(cardCount('개발')).toBeGreaterThan(0);
    await waitFor(() => expect(scrolled).toHaveLength(1));
    expect(scrolled[0]).toHaveTextContent('제주도');
  });

  it('검색하지 않고 만들면 빈 이름으로 열리고, 화면을 옮기지 않는다', async () => {
    const user = userEvent.setup();
    const scrolled = acceptCreate();

    renderMobileBookmarkFolderList();
    await waitFor(() => expect(searchBox()).toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: TEXTS.bookmark.folder.new }));

    const nameInput = screen.getByPlaceholderText(TEXTS.bookmark.folder.namePlaceholder);

    expect(nameInput).toHaveValue('');
    await user.type(nameInput, '제주도');
    await user.click(screen.getByRole('button', { name: TEXTS.bookmark.folder.createSubmit }));

    await waitFor(() => expect(cardCount('제주도')).toBe(1));
    expect(scrolled).toHaveLength(0);
  });
});
