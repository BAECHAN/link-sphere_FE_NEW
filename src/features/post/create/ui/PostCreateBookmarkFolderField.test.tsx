import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor, within } from '@testing-library/react';
import { useForm, useWatch, FormProvider } from 'react-hook-form';
import { renderWithDataRouter, userEvent } from '@/test/utils';
import { http, HttpResponse } from 'msw';
import { server } from '@/mocks/server';
import { API_BASE_URL, API_ENDPOINTS } from '@/shared/config/api';
import { TEXTS } from '@/shared/config/texts';
import { toast } from '@baechan/ui/lib/toast/toast';
import {
  PostCreateBookmarkFolderField,
  type PostCreateBookmarkFolderSelectRenderProps,
} from '@/features/post/create/ui/PostCreateBookmarkFolderField';
import { BookmarkFolderSelectDialog } from '@/features/bookmark/select/ui/BookmarkFolderSelectDialog';
import type { CreatePost } from '@/entities/post/model/post.schema';
import type { BookmarkFolderListResponse } from '@/entities/bookmark/folder/model/bookmark-folder.schema';
import { BookmarkFolderUtil } from '@/entities/bookmark/folder/utils/bookmark-folder.util';

// PostCreateBookmarkFolderField는 공통 프레젠테이션(features/bookmark/select/ui/BookmarkFolderSelectDialog)에 얇게
// 위임하므로, 아래 케이스들은 BookmarkFolderSelectDialog의 행 렌더링·최근 구획도 함께 검증한다.
// 실제 앱에서 PostSubmitPage가 하는 것처럼 renderFolderSelect로 진짜 창을 넘긴다(docs/FE-ARCHITECTURE.md §26).
function renderFolderSelect(props: PostCreateBookmarkFolderSelectRenderProps) {
  return <BookmarkFolderSelectDialog {...props} />;
}

// 데스크탑 모달 스타일로 고정 — matchMedia 스텁만으로는 useIsMobile 값이 effect 이후에나 정해져 불안정하다
const { mockIsMobile } = vi.hoisted(() => ({ mockIsMobile: vi.fn(() => false) }));

vi.mock('@/shared/hooks/useIsMobile', () => ({ useIsMobile: () => mockIsMobile() }));

// 열린 직후 400ms 클릭 가드(useOpenClickGuard) — 기본은 비활성(false)으로 목킹해 기존
// 테스트들의 "열자마자 행 클릭" 시퀀스를 그대로 통과시킨다. 가드 자체의 동작은 아래
// "열린 직후 400ms 안의 탭은 무시한다" 테스트에서만 true로 전환해 검증한다.
const { mockIsOpenClickGuarded } = vi.hoisted(() => ({
  mockIsOpenClickGuarded: vi.fn(() => false),
}));

vi.mock('@baechan/ui/lib/hooks/useOpenClickGuard', () => ({
  useOpenClickGuard: () => mockIsOpenClickGuarded,
}));

const url = (endpoint: string) => `${API_BASE_URL}${endpoint}`;

// 버튼 이름은 이름표와 고른 값을 이어 읽는다
const NONE_TRIGGER_NAME = '북마크 북마크 안 함';

const FOLDER_A = 'folder-uuid-a';
const FOLDER_B = 'folder-uuid-b';

const folderListResponse = {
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

const DEFAULT_VALUES: CreatePost = {
  url: '',
  title: '',
  categoryIds: [],
  isPrivate: false,
  bookmark: false,
  folderIds: [],
};

// PostCreateBookmarkFolderField 는 자체 useForm 없이 useFormContext 로만 동작하므로,
// 등록 폼(useCreatePost)을 흉내 낸 최소 harness로 감싸고 현재 폼 값을 화면에 노출해 검증한다.
function Harness({ defaultValues = DEFAULT_VALUES }: { defaultValues?: CreatePost }) {
  const form = useForm<CreatePost>({ defaultValues });
  const bookmark = useWatch({ control: form.control, name: 'bookmark' });
  const folderIds = useWatch({ control: form.control, name: 'folderIds' });

  return (
    <FormProvider {...form}>
      <div data-testid="bookmark-value">{String(bookmark)}</div>
      <div data-testid="folderIds-value">{folderIds.join(',')}</div>
      <PostCreateBookmarkFolderField renderFolderSelect={renderFolderSelect} />
    </FormProvider>
  );
}

function renderField(defaultValues?: CreatePost) {
  return renderWithDataRouter(<Harness defaultValues={defaultValues} />);
}

// 트리거 버튼도 선택된 폴더/미분류와 같은 텍스트를 표시하므로, 다이얼로그 안의 행만 좁혀서 조회한다.
function dialog() {
  return within(screen.getByRole('dialog'));
}

beforeEach(() => {
  vi.clearAllMocks();
  mockIsOpenClickGuarded.mockReturnValue(false);
  mockIsMobile.mockReturnValue(false);
  server.use(
    http.get(url(API_ENDPOINTS.bookmark.folders), () =>
      HttpResponse.json(
        { status: 200, message: 'ok', data: folderListResponse, timestamp: '' },
        { status: 200 }
      )
    )
  );
});

describe('PostCreateBookmarkFolderField', () => {
  it('폴더를 미리 고르지 않았으면 창을 열기 전에는 폴더 목록을 요청하지 않는다', async () => {
    let requestCount = 0;

    server.use(
      http.get(url(API_ENDPOINTS.bookmark.folders), () => {
        requestCount += 1;

        return HttpResponse.json(
          { status: 200, message: 'ok', data: folderListResponse, timestamp: '' },
          { status: 200 }
        );
      })
    );
    renderField();

    // 요청이 나갈 틈을 준 뒤에도 0이어야 한다
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(requestCount).toBe(0);
  });

  it('폴더를 미리 골라 두면(북마크 화면에서 진입) 창을 열지 않아도 트리거에 그 폴더 이름이 보인다', async () => {
    renderField({ ...DEFAULT_VALUES, bookmark: true, folderIds: [FOLDER_A] });

    expect(await screen.findByRole('button', { name: '북마크 개발' })).toBeInTheDocument();
  });

  it('아무것도 선택하지 않으면 트리거에 "북마크 안 함"이 보인다', () => {
    renderField();

    expect(screen.getByRole('button', { name: NONE_TRIGGER_NAME })).toBeInTheDocument();
    expect(screen.getByTestId('bookmark-value')).toHaveTextContent('false');
    expect(screen.getByTestId('folderIds-value')).toHaveTextContent('');
  });

  it('폴더가 있으면 "내 폴더" 구획 헤더가 뜬다', async () => {
    const user = userEvent.setup();

    renderField();

    await user.click(screen.getByRole('button', { name: NONE_TRIGGER_NAME }));

    await waitFor(() => expect(dialog().getByText('내 폴더')).toBeInTheDocument());
  });

  it('열린 직후 400ms 안의 탭은 무시된다(더블클릭 관통 방지)', async () => {
    const user = userEvent.setup();

    renderField();

    await user.click(screen.getByRole('button', { name: NONE_TRIGGER_NAME }));
    await waitFor(() => expect(dialog().getByText('개발')).toBeInTheDocument());

    mockIsOpenClickGuarded.mockReturnValue(true);
    await user.click(dialog().getByText('개발'));

    expect(screen.getByTestId('bookmark-value')).toHaveTextContent('false');
    expect(screen.getByTestId('folderIds-value')).toHaveTextContent('');
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    mockIsOpenClickGuarded.mockReturnValue(false);
    await user.click(dialog().getByText('개발'));

    expect(screen.getByTestId('bookmark-value')).toHaveTextContent('true');
    expect(screen.getByTestId('folderIds-value')).toHaveTextContent(FOLDER_A);
  });

  it('폴더를 탭하면 선택되고 폼 값이 즉시 반영된다 (제출 전 지연 선택)', async () => {
    const user = userEvent.setup();

    renderField();

    await user.click(screen.getByRole('button', { name: NONE_TRIGGER_NAME }));
    await waitFor(() => expect(dialog().getByText('개발')).toBeInTheDocument());
    await user.click(dialog().getByText('개발'));

    expect(screen.getByTestId('bookmark-value')).toHaveTextContent('true');
    expect(screen.getByTestId('folderIds-value')).toHaveTextContent(FOLDER_A);
  });

  it('선택된 마지막 폴더를 다시 탭하면 북마크 안 함으로 돌아간다', async () => {
    const user = userEvent.setup();

    renderField();

    await user.click(screen.getByRole('button', { name: NONE_TRIGGER_NAME }));
    await waitFor(() => expect(dialog().getByText('개발')).toBeInTheDocument());
    await user.click(dialog().getByText('개발'));
    expect(screen.getByTestId('folderIds-value')).toHaveTextContent(FOLDER_A);

    await user.click(dialog().getByText('개발'));

    expect(screen.getByTestId('bookmark-value')).toHaveTextContent('false');
    expect(screen.getByTestId('folderIds-value')).toHaveTextContent('');
  });

  it('미분류 행을 탭하면 북마크가 켜지고 폴더는 비어 있다', async () => {
    const user = userEvent.setup();

    renderField();

    await user.click(screen.getByRole('button', { name: NONE_TRIGGER_NAME }));
    await waitFor(() => expect(dialog().getByText('미분류')).toBeInTheDocument());
    await user.click(dialog().getByText('미분류'));

    expect(screen.getByTestId('bookmark-value')).toHaveTextContent('true');
    expect(screen.getByTestId('folderIds-value')).toHaveTextContent('');
  });

  it('체크된 미분류를 다시 탭하면 북마크 안 함으로 돌아간다', async () => {
    const user = userEvent.setup();

    renderField();

    await user.click(screen.getByRole('button', { name: NONE_TRIGGER_NAME }));
    await waitFor(() => expect(dialog().getByText('미분류')).toBeInTheDocument());
    await user.click(dialog().getByText('미분류'));
    expect(screen.getByTestId('bookmark-value')).toHaveTextContent('true');

    await user.click(dialog().getByText('미분류'));

    expect(screen.getByTestId('bookmark-value')).toHaveTextContent('false');
    expect(screen.getByTestId('folderIds-value')).toHaveTextContent('');
  });

  it('"북마크 안 함" 행을 누르면 선택이 전부 해제되고 모달이 닫힌다', async () => {
    const user = userEvent.setup();

    renderField();

    await user.click(screen.getByRole('button', { name: NONE_TRIGGER_NAME }));
    await waitFor(() => expect(dialog().getByText('개발')).toBeInTheDocument());
    await user.click(dialog().getByText('개발'));
    expect(screen.getByTestId('bookmark-value')).toHaveTextContent('true');

    await user.click(dialog().getByText('북마크 안 함'));

    expect(screen.getByTestId('bookmark-value')).toHaveTextContent('false');
    expect(screen.getByTestId('folderIds-value')).toHaveTextContent('');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('"북마크 안 함" 행은 아무것도 선택하지 않은 상태에서도 항상 보인다', async () => {
    const user = userEvent.setup();

    renderField();

    await user.click(screen.getByRole('button', { name: NONE_TRIGGER_NAME }));

    await waitFor(() => expect(dialog().getByText('개발')).toBeInTheDocument());
    expect(dialog().getByText('북마크 안 함')).toBeInTheDocument();
  });

  it('확인 버튼을 누르면 모달이 닫힌다', async () => {
    const user = userEvent.setup();

    renderField();

    await user.click(screen.getByRole('button', { name: NONE_TRIGGER_NAME }));
    await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument());
    await user.click(dialog().getByRole('button', { name: TEXTS.buttons.confirm }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('새 폴더를 만들면 그 폴더가 선택된 상태로 폼에 반영된다', async () => {
    const user = userEvent.setup();
    const NEW_FOLDER_ID = 'folder-uuid-new';

    server.use(
      http.post(url(API_ENDPOINTS.bookmark.folders), () =>
        HttpResponse.json(
          {
            status: 201,
            message: 'ok',
            data: {
              id: NEW_FOLDER_ID,
              name: '읽을거리',
              sortOrder: 2,
              bookmarkCount: 0,
            },
            timestamp: '',
          },
          { status: 201 }
        )
      )
    );
    renderField();

    await user.click(screen.getByRole('button', { name: NONE_TRIGGER_NAME }));
    await waitFor(() => expect(screen.getByText('새 폴더 만들기')).toBeInTheDocument());
    await user.click(screen.getByText('새 폴더 만들기'));
    await user.type(screen.getByPlaceholderText('새 폴더 이름'), '읽을거리');
    await user.click(screen.getByRole('button', { name: '생성' }));

    await waitFor(() =>
      expect(screen.getByTestId('folderIds-value')).toHaveTextContent(NEW_FOLDER_ID)
    );
    expect(screen.getByTestId('bookmark-value')).toHaveTextContent('true');
  });

  // 이 창은 골라도 저장 토스트가 없어, 목록 맨 끝에 생긴 폴더가 화면 밖이면 만들어졌는지 알 수 없다
  it('새 폴더를 만들면 만들었다고 알린다', async () => {
    const user = userEvent.setup();
    const successSpy = vi.spyOn(toast, 'success');

    server.use(
      http.post(url(API_ENDPOINTS.bookmark.folders), () =>
        HttpResponse.json(
          {
            status: 201,
            message: 'ok',
            data: { id: 'folder-uuid-new', name: '읽을거리', sortOrder: 2, bookmarkCount: 0 },
            timestamp: '',
          },
          { status: 201 }
        )
      )
    );
    renderField();

    await user.click(screen.getByRole('button', { name: NONE_TRIGGER_NAME }));
    await user.click(await screen.findByText('새 폴더 만들기'));
    await user.type(screen.getByPlaceholderText('새 폴더 이름'), '읽을거리');
    await user.click(screen.getByRole('button', { name: '생성' }));

    await waitFor(() => expect(successSpy).toHaveBeenCalledWith('읽을거리 폴더를 만들었어요.'));
    expect(successSpy).toHaveBeenCalledTimes(1);
    successSpy.mockRestore();
  });

  // 폰에서는 알림이 화면 아래에 떠 목록 맨 끝의 새 폴더 줄을 가린다 — 스크롤로 보여 주는 것으로 충분하다
  it('폰에서는 새 폴더를 만들어도 알리지 않고 골라진 채로만 보여 준다', async () => {
    const user = userEvent.setup();
    const successSpy = vi.spyOn(toast, 'success');

    mockIsMobile.mockReturnValue(true);
    server.use(
      http.post(url(API_ENDPOINTS.bookmark.folders), () =>
        HttpResponse.json(
          {
            status: 201,
            message: 'ok',
            data: { id: 'folder-uuid-new', name: '읽을거리', sortOrder: 2, bookmarkCount: 0 },
            timestamp: '',
          },
          { status: 201 }
        )
      )
    );
    renderField();

    await user.click(screen.getByRole('button', { name: NONE_TRIGGER_NAME }));
    await user.click(await screen.findByText('새 폴더 만들기'));
    await user.type(screen.getByPlaceholderText('새 폴더 이름'), '읽을거리');
    await user.click(screen.getByRole('button', { name: '생성' }));

    await waitFor(() =>
      expect(screen.getByTestId('folderIds-value')).toHaveTextContent('folder-uuid-new')
    );
    // 만들기가 다 끝나 입력칸이 접힌 뒤에도 알림이 없어야 한다
    await waitFor(() =>
      expect(screen.queryByPlaceholderText('새 폴더 이름')).not.toBeInTheDocument()
    );
    expect(successSpy).not.toHaveBeenCalled();
    successSpy.mockRestore();
  });

  it('새 폴더 입력 중 모달을 닫았다가 다시 열면 입력창이 접혀 있고 입력값도 비어 있다', async () => {
    const user = userEvent.setup();

    renderField();

    await user.click(screen.getByRole('button', { name: NONE_TRIGGER_NAME }));
    await waitFor(() => expect(screen.getByText('새 폴더 만들기')).toBeInTheDocument());
    await user.click(screen.getByText('새 폴더 만들기'));
    await user.type(screen.getByPlaceholderText('새 폴더 이름'), '읽을거리');

    await user.click(dialog().getByRole('button', { name: TEXTS.buttons.confirm }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: NONE_TRIGGER_NAME }));
    await waitFor(() => expect(screen.getByText('새 폴더 만들기')).toBeInTheDocument());
    expect(screen.queryByPlaceholderText('새 폴더 이름')).not.toBeInTheDocument();

    await user.click(screen.getByText('새 폴더 만들기'));
    expect(screen.getByPlaceholderText('새 폴더 이름')).toHaveValue('');
  });

  it('새 폴더 입력 중 취소를 누르면 입력만 접히고 모달은 열려 있다', async () => {
    const user = userEvent.setup();

    renderField();

    await user.click(screen.getByRole('button', { name: NONE_TRIGGER_NAME }));
    await waitFor(() => expect(screen.getByText('새 폴더 만들기')).toBeInTheDocument());
    await user.click(screen.getByText('새 폴더 만들기'));
    await user.type(screen.getByPlaceholderText('새 폴더 이름'), '읽을거리');

    await user.click(screen.getByRole('button', { name: TEXTS.buttons.cancel }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.queryByPlaceholderText('새 폴더 이름')).not.toBeInTheDocument();
    expect(screen.getByText('새 폴더 만들기')).toBeInTheDocument();
  });

  // Radix Dialog는 document capture 단계에서 ESC를 가로채 dismiss한다(react-use-escape-keydown).
  // 생성 폼의 Input onKeyDown에서 stopPropagation 해도 이미 늦어 모달째 닫히던 버그를
  // BookmarkFolderSelectDialog의 onEscapeKeyDown 레벨 수정으로 고쳤다 — 이 테스트가 그 회귀를 잡는다.
  it('새 폴더 입력 중 ESC는 입력만 취소하고 모달은 닫지 않는다', async () => {
    const user = userEvent.setup();

    renderField();

    await user.click(screen.getByRole('button', { name: NONE_TRIGGER_NAME }));
    await waitFor(() => expect(screen.getByText('새 폴더 만들기')).toBeInTheDocument());
    await user.click(screen.getByText('새 폴더 만들기'));
    await user.type(screen.getByPlaceholderText('새 폴더 이름'), '읽을거리');

    await user.keyboard('{Escape}');

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.queryByPlaceholderText('새 폴더 이름')).not.toBeInTheDocument();
    expect(screen.getByText('새 폴더 만들기')).toBeInTheDocument();
  });

  it('생성 폼이 닫혀 있을 때 ESC는 그대로 모달을 닫는다', async () => {
    const user = userEvent.setup();

    renderField();

    await user.click(screen.getByRole('button', { name: NONE_TRIGGER_NAME }));
    await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument());

    await user.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  // 입력값이 모달 맨 위 훅에 있으면 한 글자마다 모달 본문과 폴더 행 전부가 다시 그려진다. 모달 훅
  // (useBookmarkFolderSelect)이 렌더마다 부르는 orderPinnedFirst 호출 횟수로 본문이 다시 그려졌는지 본다.
  it('새 폴더 이름을 입력하는 동안 폴더 목록은 다시 그리지 않는다', async () => {
    const user = userEvent.setup();

    renderField();

    await user.click(screen.getByRole('button', { name: NONE_TRIGGER_NAME }));
    await waitFor(() => expect(screen.getByText('새 폴더 만들기')).toBeInTheDocument());
    await user.click(screen.getByText('새 폴더 만들기'));

    const orderPinnedFirstSpy = vi.spyOn(BookmarkFolderUtil, 'orderPinnedFirst');

    await user.type(screen.getByPlaceholderText('새 폴더 이름'), '읽을거리');

    expect(screen.getByPlaceholderText('새 폴더 이름')).toHaveValue('읽을거리');
    expect(orderPinnedFirstSpy).not.toHaveBeenCalled();
    orderPinnedFirstSpy.mockRestore();
  });

  it('임계값을 넘으면 등록 폼에서도 최근 저장한 폴더 구획이 뜬다', async () => {
    // 임계값: 폴더 6개 이상 + lastUsedAt 있는 폴더 3개 이상이어야 노출된다
    // (PostCardBookmarkFolderDialog.test.tsx의 manyFoldersResponse와 동일한 픽스처)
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

    server.use(
      http.get(url(API_ENDPOINTS.bookmark.folders), () =>
        HttpResponse.json(
          { status: 200, message: 'ok', data: manyFoldersResponse, timestamp: '' },
          { status: 200 }
        )
      )
    );
    const user = userEvent.setup();

    renderField();

    await user.click(screen.getByRole('button', { name: NONE_TRIGGER_NAME }));

    await waitFor(() => expect(dialog().getByText('최근 저장한 폴더')).toBeInTheDocument());
    expect(dialog().getAllByText('최근폴더')).toHaveLength(2);
  });
});
