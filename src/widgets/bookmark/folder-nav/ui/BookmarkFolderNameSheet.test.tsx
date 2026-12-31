import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { renderWithDataRouter, userEvent } from '@/test/utils';
import { server } from '@/mocks/server';
import { mockBookmarkFolder } from '@/mocks/fixtures/bookmark-folder.fixtures';
import { API_BASE_URL, API_ENDPOINTS } from '@/shared/config/api';
import { createBackClosableOverlayState } from '@/shared/config/back-closable-overlay';
import { TEXTS } from '@/shared/config/texts';
import { toast } from '@baechan/ui/lib/toast/toast';
import { useBookmarkFoldersQuery } from '@/entities/bookmark/folder/api/bookmark-folder.queries';
import { useBookmarkFolderNameSearch } from '@/entities/bookmark/folder/hooks/useBookmarkFolderNameSearch';
import { MobileBookmarkFolderList } from '@/widgets/bookmark/folder-nav/ui/MobileBookmarkFolderList';

// 창은 폴더 목록이 연다 - 여는 버튼과 닫은 뒤의 목록까지 함께 보려고 목록째 그린다

// 열린 직후의 누르기를 삼키는 가드는 dialog.tsx의 몫이다(useOpenClickGuard.test.ts) - 여기서는 꺼 둔다
vi.mock('@baechan/ui/lib/hooks/useOpenClickGuard', () => ({
  useOpenClickGuard: () => () => false,
}));

const { mockIsMobile } = vi.hoisted(() => ({ mockIsMobile: vi.fn(() => true) }));

vi.mock('@/shared/hooks/useIsMobile', () => ({ useIsMobile: () => mockIsMobile() }));

// 검색어는 목록 밖(useBookmarkPage)이 든다 - 여기서는 같은 훅으로 잇기만 한다
function FolderList() {
  const { data } = useBookmarkFoldersQuery();
  const nameSearch = useBookmarkFolderNameSearch(data?.folders);

  return <MobileBookmarkFolderList onSelect={vi.fn()} nameSearch={nameSearch} />;
}

const FOLDERS_URL = `${API_BASE_URL}${API_ENDPOINTS.bookmark.folders}`;
const FOLDER_URL = `${FOLDERS_URL}/:folderId`;
const DRAFT = '쓰다 만 이름';

/** 서버가 받은 저장 요청을 순서대로 담는다. 저장된 이름은 다음 목록 조회에 반영된다 */
let saveRequests: string[] = [];
let folders = [mockBookmarkFolder];
/** 저장 응답을 붙잡아 두는 약속 - 기본은 바로 응답한다 */
let responseGate: Promise<void> = Promise.resolve();

const ok = (data: unknown, status = 200) =>
  HttpResponse.json({ status, message: 'ok', data, timestamp: '' }, { status });

beforeEach(() => {
  saveRequests = [];
  folders = [mockBookmarkFolder];
  responseGate = Promise.resolve();
  mockIsMobile.mockReturnValue(true);

  server.use(
    http.get(FOLDERS_URL, () => ok({ folders, uncategorizedCount: 0 })),
    http.post(FOLDERS_URL, async ({ request }) => {
      const { name } = (await request.json()) as { name: string };

      saveRequests.push(`POST ${name}`);
      await responseGate;

      const created = { ...mockBookmarkFolder, id: 'folder-created', name };

      folders = [...folders, created];

      return ok(created, 201);
    }),
    http.patch(FOLDER_URL, async ({ request }) => {
      const { name } = (await request.json()) as { name: string };

      saveRequests.push(`PATCH ${name}`);
      await responseGate;
      folders = folders.map((folder) => ({ ...folder, name }));

      return ok(folders[0]);
    })
  );
});

afterEach(() => {
  vi.restoreAllMocks();
});

function renderList(
  initialEntries: Parameters<typeof renderWithDataRouter>[1] = {
    wrapperOptions: { initialEntries: ['/post', '/bookmark'] },
  }
) {
  return renderWithDataRouter(<FolderList />, initialEntries);
}

const createButton = () => screen.findByRole('button', { name: TEXTS.bookmark.folder.new });

async function openCreate(user: ReturnType<typeof userEvent.setup>) {
  await user.click(await createButton());

  return screen.findByRole('textbox', { name: TEXTS.bookmark.folder.create });
}

async function openRename(user: ReturnType<typeof userEvent.setup>) {
  await user.click(
    await screen.findByRole('button', {
      name: TEXTS.ariaLabels.folderMenu(mockBookmarkFolder.name),
    })
  );
  await user.click(await screen.findByRole('menuitem', { name: TEXTS.bookmark.folder.rename }));

  return screen.findByRole('textbox', { name: TEXTS.bookmark.folder.rename });
}

const expectClosed = () =>
  waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

describe('BookmarkFolderNameSheet — 저장하지 않고 닫기', () => {
  const OPENERS = [
    { opener: '새 폴더', openSheet: openCreate },
    { opener: '이름 바꾸기', openSheet: openRename },
  ];
  const CLOSERS = [
    {
      closer: '취소',
      closeSheet: (user: ReturnType<typeof userEvent.setup>) =>
        user.click(screen.getByRole('button', { name: TEXTS.buttons.cancel })),
    },
    {
      closer: 'Esc',
      closeSheet: (user: ReturnType<typeof userEvent.setup>) => user.keyboard('{Escape}'),
    },
    {
      closer: '바깥 누르기',
      closeSheet: async () => {
        // Radix는 창이 열린 다음 틱부터 바깥 누르기를 듣고, 닫기는 뒤따르는 click에서 한다(dialog.test.tsx의 clickOutside)
        await act(() => new Promise((resolve) => setTimeout(resolve, 0)));
        fireEvent.pointerDown(document.body);
        fireEvent.click(document.body);
      },
    },
  ];
  const CASES = OPENERS.flatMap((opener) => CLOSERS.map((closer) => ({ ...opener, ...closer })));

  it.each(CASES)(
    '$opener 창에서 이름을 쓰다 $closer 하면 저장 요청 없이 닫힌다',
    async ({ openSheet, closeSheet }) => {
      const user = userEvent.setup();
      const { router } = renderList();

      fireEvent.change(await openSheet(user), { target: { value: DRAFT } });
      await closeSheet(user);

      await expectClosed();
      expect(router.state.location.pathname).toBe('/bookmark');
      expect(saveRequests).toEqual([]);
    }
  );

  it.each(OPENERS)(
    '$opener 창에서 이름을 쓰다 뒤로 가면 저장 요청 없이 창만 닫힌다',
    async ({ openSheet }) => {
      const user = userEvent.setup();
      const { router } = renderList();

      fireEvent.change(await openSheet(user), { target: { value: DRAFT } });
      await act(() => router.navigate(-1));

      await expectClosed();
      expect(router.state.location.pathname).toBe('/bookmark');
      expect(saveRequests).toEqual([]);
    }
  );

  it('닫았다 다시 열면 쓰던 이름 없이 새로 시작한다', async () => {
    const user = userEvent.setup();

    renderList();
    fireEvent.change(await openCreate(user), { target: { value: DRAFT } });
    await user.click(screen.getByRole('button', { name: TEXTS.buttons.cancel }));
    await expectClosed();

    expect(await openCreate(user)).toHaveValue('');
  });

  it('닫으면 창을 연 버튼으로 초점이 돌아온다', async () => {
    const user = userEvent.setup();

    renderList();
    await openCreate(user);
    await user.keyboard('{Escape}');
    await waitFor(async () => expect(await createButton()).toHaveFocus());

    await openRename(user);
    await user.keyboard('{Escape}');
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: TEXTS.ariaLabels.folderMenu(mockBookmarkFolder.name) })
      ).toHaveFocus()
    );
  });
});

describe('BookmarkFolderNameSheet — 저장', () => {
  it('새 폴더 이름을 쓰고 Enter를 누르면 만들고 창을 닫는다', async () => {
    const user = userEvent.setup();

    renderList();
    await user.type(await openCreate(user), '여행{Enter}');

    await expectClosed();
    expect(saveRequests).toEqual(['POST 여행']);
    expect(await screen.findByText('여행')).toBeInTheDocument();
  });

  it('이름을 바꾸고 저장을 누르면 바꾸고 창을 닫는다', async () => {
    const user = userEvent.setup();

    renderList();
    const input = await openRename(user);

    expect(input).toHaveValue(mockBookmarkFolder.name);
    fireEvent.change(input, { target: { value: '여행' } });
    await user.click(screen.getByRole('button', { name: TEXTS.bookmark.folder.renameSubmit }));

    await expectClosed();
    expect(saveRequests).toEqual(['PATCH 여행']);
    expect(await screen.findByText('여행')).toBeInTheDocument();
  });

  it('바뀐 것이 없으면 요청 없이 닫는다', async () => {
    const user = userEvent.setup();

    renderList();
    await openRename(user);
    await user.click(screen.getByRole('button', { name: TEXTS.bookmark.folder.renameSubmit }));

    await expectClosed();
    expect(saveRequests).toEqual([]);
  });

  it('비었거나 너무 긴 이름은 버튼도 Enter도 저장하지 않고 창을 그대로 둔다', async () => {
    const user = userEvent.setup();

    renderList();
    const input = await openCreate(user);
    const submit = screen.getByRole('button', { name: TEXTS.bookmark.folder.createSubmit });

    expect(submit).toBeDisabled();
    await user.type(input, '{Enter}');
    fireEvent.change(input, { target: { value: '가'.repeat(16) } });
    expect(submit).toBeDisabled();
    await user.type(input, '{Enter}');

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(saveRequests).toEqual([]);
  });

  it('저장이 실패하면 토스트를 띄우고 창과 쓰던 이름을 남긴다', async () => {
    const user = userEvent.setup();
    const errorSpy = vi.spyOn(toast, 'error');

    server.use(
      http.post(FOLDERS_URL, () =>
        HttpResponse.json(
          { status: 500, code: 'SERVER_ERROR', message: '', timestamp: '' },
          { status: 500 }
        )
      )
    );
    renderList();
    const input = await openCreate(user);

    await user.type(input, '여행{Enter}');

    await waitFor(() =>
      expect(errorSpy).toHaveBeenCalledWith(TEXTS.messages.error.folderCreateFailed)
    );
    expect(input).toHaveValue('여행');
    expect(input).toBeEnabled();
  });

  it('이름 바꾸기가 실패하면 토스트를 띄우고 창과 쓰던 이름을 남긴다', async () => {
    const user = userEvent.setup();
    const errorSpy = vi.spyOn(toast, 'error');

    server.use(
      http.patch(FOLDER_URL, () =>
        HttpResponse.json(
          { status: 500, code: 'SERVER_ERROR', message: '', timestamp: '' },
          { status: 500 }
        )
      )
    );
    renderList();
    fireEvent.change(await openRename(user), { target: { value: '여행' } });
    await user.click(screen.getByRole('button', { name: TEXTS.bookmark.folder.renameSubmit }));

    await waitFor(() =>
      expect(errorSpy).toHaveBeenCalledWith(TEXTS.messages.error.folderRenameFailed)
    );
    const input = screen.getByRole('textbox', { name: TEXTS.bookmark.folder.rename });

    expect(input).toBeEnabled();
    expect(input).toHaveValue('여행');
  });

  it('늦게 온 이름 바꾸기 응답은 그사이 닫고 새 폴더로 다시 연 창을 닫지 않는다', async () => {
    const user = userEvent.setup();
    let respond = () => {};

    responseGate = new Promise((resolve) => {
      respond = resolve;
    });

    renderList();
    fireEvent.change(await openRename(user), { target: { value: '여행' } });
    await user.click(screen.getByRole('button', { name: TEXTS.bookmark.folder.renameSubmit }));
    await waitFor(() => expect(saveRequests).toEqual(['PATCH 여행']));
    await user.keyboard('{Escape}');
    await expectClosed();

    fireEvent.change(await openCreate(user), { target: { value: DRAFT } });
    await act(async () => {
      respond();
      await new Promise((resolve) => setTimeout(resolve, 50));
    });

    expect(screen.getByRole('textbox', { name: TEXTS.bookmark.folder.create })).toHaveValue(DRAFT);
  });

  it('늦게 온 저장 응답은 그사이 닫고 다시 연 창을 닫지 않는다', async () => {
    const user = userEvent.setup();
    let respond = () => {};

    responseGate = new Promise((resolve) => {
      respond = resolve;
    });

    renderList();
    await user.type(await openCreate(user), '여행{Enter}');
    await waitFor(() => expect(saveRequests).toEqual(['POST 여행']));
    await user.keyboard('{Escape}');
    await expectClosed();

    fireEvent.change(await openCreate(user), { target: { value: DRAFT } });
    respond();

    // 응답이 화면에 반영된 것을 새 폴더가 목록에 뜬 것으로 확인한 뒤에 본다(창이 떠 있는 동안 뒤 화면은 aria-hidden이다)
    expect(await screen.findByText('여행')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: TEXTS.bookmark.folder.create })).toHaveValue(DRAFT);
  });
});

describe('BookmarkFolderNameSheet — 히스토리 칸과 대상', () => {
  it('창을 연 채 새로고침해 대상이 없으면 창을 띄우지 않고 그 칸을 닫는다', async () => {
    const { router } = renderList({
      wrapperOptions: {
        initialEntries: [
          '/bookmark',
          {
            pathname: '/bookmark',
            state: createBackClosableOverlayState('bookmarkFolderNameSheetOpen'),
          },
        ],
      },
    });

    await waitFor(() => expect(router.state.location.state).toBeNull());
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('이름을 바꾼 뒤 앞으로 가기로 다시 열면 새 이름이 들어 있다', async () => {
    const user = userEvent.setup();
    const { router } = renderList();

    fireEvent.change(await openRename(user), { target: { value: '여행' } });
    await user.click(screen.getByRole('button', { name: TEXTS.bookmark.folder.renameSubmit }));
    await expectClosed();
    expect(await screen.findByText('여행')).toBeInTheDocument();

    await act(() => router.navigate(1));

    expect(await screen.findByRole('textbox', { name: TEXTS.bookmark.folder.rename })).toHaveValue(
      '여행'
    );
  });
});

describe('BookmarkFolderNameSheet — 화면 키보드', () => {
  const originalInnerHeight = window.innerHeight;

  // jsdom에는 visualViewport가 없다. 800px 화면에서 키보드가 300px를 덮은 상태를 만든다
  function stubKeyboard() {
    vi.stubGlobal('innerHeight', 800);
    vi.stubGlobal(
      'visualViewport',
      Object.assign(new EventTarget(), { height: 500, offsetTop: 0, scale: 1 })
    );
  }

  // vi.unstubAllGlobals()는 setup.ts의 matchMedia 스텁까지 걷어내, 목록이 늦게 도착한 다음 테스트가 가끔 실패한다
  afterEach(() => {
    vi.stubGlobal('innerHeight', originalInnerHeight);
    vi.stubGlobal('visualViewport', undefined);
  });

  it('좁은 화면에서는 키보드가 덮은 만큼 창을 올린다', async () => {
    stubKeyboard();
    renderList();
    await openCreate(userEvent.setup());

    expect(screen.getByRole('dialog')).toHaveStyle({ bottom: '300px' });
  });

  it('넓은 화면의 가운데 창은 올리지 않는다', async () => {
    mockIsMobile.mockReturnValue(false);
    stubKeyboard();
    renderList();
    await openCreate(userEvent.setup());

    expect(screen.getByRole('dialog').style.bottom).toBe('');
  });
});
