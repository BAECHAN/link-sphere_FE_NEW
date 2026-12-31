import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import dayjs from 'dayjs';
import { http, HttpResponse } from 'msw';
import type { QueryClient } from '@tanstack/react-query';
import { server } from '@/mocks/server';
import {
  renderWithProviders,
  renderWithDataRouter,
  createTestQueryClient,
  screen,
  waitFor,
  act,
  fireEvent,
  within,
  userEvent,
} from '@/test/utils';
import type { Comment } from '@/entities/comment/model/comment.dto';
import { API_BASE_URL, API_ENDPOINTS } from '@/shared/config/api';
import { TEXTS } from '@/shared/config/texts';
import { DateUtil } from '@/shared/utils/date.util';
import { accountKeys } from '@/entities/account/api/account.keys';
import type { Account } from '@/entities/account/model/account.schema';
import { mockAccount, mockOtherAccount } from '@/mocks/fixtures/account.fixtures';
import { mockComment } from '@/mocks/fixtures/comment.fixtures';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { COMMENT_SECTION_HASH } from '@/entities/comment/config/comment.const';
import { commentKeys } from '@/entities/comment/api/comment.keys';
import { seedEmptyComments } from '@/entities/comment/api/comment.queries';
import { TooltipProvider } from '@baechan/ui/atoms/tooltip';
import { useAuthStore } from '@/shared/store/auth.store';
import { useNotifiedCommentsStore } from '@/shared/store/notifiedComments.store';
import { CommentList } from '@/widgets/comment/comment-list/ui/CommentList';

const POST_ID = mockPost.id;
const COMMENT_ENTRY = `/post/${POST_ID}#comment-${mockComment.id}`;
const COMMENT_SECTION_ENTRY = `/post/${POST_ID}${COMMENT_SECTION_HASH}`;

// renderWithProviders에는 TooltipProvider가 없다(CommentForm.test.tsx와 같은 이유)
function renderCommentList(queryClient: QueryClient, entry = COMMENT_ENTRY, commentCount = 0) {
  return renderWithProviders(
    <TooltipProvider>
      <CommentList postId={POST_ID} postAuthorId={mockPost.author.id} commentCount={commentCount} />
    </TooltipProvider>,
    { wrapperOptions: { queryClient, initialEntries: [entry] } }
  );
}

const findSkeleton = () => document.querySelector('[aria-busy="true"]');

/** release()를 부를 때까지 댓글 응답을 붙잡아 둔다 */
function holdCommentResponse(comments = [mockComment]) {
  let release = () => {};
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });

  server.use(
    http.get(`${API_BASE_URL}${API_ENDPOINTS.post.postComment(POST_ID)}`, async () => {
      await released;

      return HttpResponse.json({ status: 200, message: 'ok', data: comments, timestamp: '' });
    })
  );

  return { release: () => release() };
}

describe('CommentList 해시 이동', () => {
  const scrollIntoView = vi.mocked(Element.prototype.scrollIntoView);

  beforeEach(() => {
    scrollIntoView.mockClear();
  });

  it('심어 둔 빈 목록으로 먼저 그려졌으면 댓글이 도착한 뒤 그 댓글로 스크롤한다', async () => {
    const queryClient = createTestQueryClient({ gcTime: Infinity });
    const { release } = holdCommentResponse();

    seedEmptyComments(queryClient, POST_ID);

    renderCommentList(queryClient);

    expect(screen.getByText(TEXTS.comment.list.empty)).toBeInTheDocument();
    expect(scrollIntoView).not.toHaveBeenCalled();

    release();

    expect(await screen.findByText(mockComment.content)).toBeInTheDocument();
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(1));
    expect(scrollIntoView.mock.contexts[0]).toBe(
      document.querySelector(`#comment-${mockComment.id}`)
    );
  });

  it('이미 스크롤한 뒤에는 댓글 수가 바뀌어도 다시 끌어오지 않는다', async () => {
    const queryClient = createTestQueryClient({ gcTime: Infinity, staleTime: Infinity });

    queryClient.setQueryData(commentKeys.list(POST_ID), [mockComment]);

    renderCommentList(queryClient);

    await waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(1));

    act(() => {
      queryClient.setQueryData(commentKeys.list(POST_ID), [
        { ...mockComment, id: 'comment-uuid-2', content: '새로 달린 댓글' },
        mockComment,
      ]);
    });

    expect(await screen.findByText('새로 달린 댓글')).toBeInTheDocument();
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it('심어 둔 빈 목록이면 폼으로 먼저 스크롤하고, 댓글이 도착하면 문서가 길어졌으니 한 번 더 맞춘다', async () => {
    const queryClient = createTestQueryClient({ gcTime: Infinity });
    const { release } = holdCommentResponse();

    seedEmptyComments(queryClient, POST_ID);

    renderCommentList(queryClient, COMMENT_SECTION_ENTRY);

    await waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(1));

    release();

    expect(await screen.findByText(mockComment.content)).toBeInTheDocument();
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(2));
    expect(scrollIntoView.mock.contexts[1]).toBe(scrollIntoView.mock.contexts[0]);
  });

  it('다시 받아도 정말 빈 글이면 다시 맞추지 않고, 그 뒤 첫 댓글이 달려도 끌어오지 않는다', async () => {
    const queryClient = createTestQueryClient({ gcTime: Infinity });
    const { release } = holdCommentResponse([]);

    seedEmptyComments(queryClient, POST_ID);

    renderCommentList(queryClient, COMMENT_SECTION_ENTRY);

    await waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(1));

    release();

    await waitFor(() =>
      expect(queryClient.getQueryState(commentKeys.list(POST_ID))?.dataUpdatedAt).toBeGreaterThan(0)
    );

    act(() => {
      queryClient.setQueryData(commentKeys.list(POST_ID), [mockComment]);
    });

    expect(await screen.findByText(mockComment.content)).toBeInTheDocument();
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it('뼈대로 기다리는 중이어도 제목 숫자와 도착한 댓글 수가 같을 때 그 댓글로 스크롤한다', async () => {
    const queryClient = createTestQueryClient({ gcTime: Infinity });
    const { release } = holdCommentResponse();

    seedEmptyComments(queryClient, POST_ID);

    renderCommentList(queryClient, COMMENT_ENTRY, 1);

    expect(findSkeleton()).toBeInTheDocument();
    expect(scrollIntoView).not.toHaveBeenCalled();

    release();

    expect(await screen.findByText(mockComment.content)).toBeInTheDocument();
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(1));
    expect(scrollIntoView.mock.contexts[0]).toBe(
      document.querySelector(`#comment-${mockComment.id}`)
    );
  });

  it('뼈대로 자리를 잡았으면 폼으로 한 번만 스크롤하고, 댓글이 도착해도 다시 끌어오지 않는다', async () => {
    const queryClient = createTestQueryClient({ gcTime: Infinity });
    const { release } = holdCommentResponse();

    seedEmptyComments(queryClient, POST_ID);

    renderCommentList(queryClient, COMMENT_SECTION_ENTRY, 1);

    await waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(1));

    release();

    expect(await screen.findByText(mockComment.content)).toBeInTheDocument();
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });
});

describe('CommentList 심어 둔 빈 목록을 다시 받는 동안', () => {
  it('상세 숫자가 0보다 크면 제목에 그 숫자를 보여 주고 빈 안내 대신 숨긴 뼈대로 자리를 잡았다가, 0.5초 뒤 드러낸다', async () => {
    const queryClient = createTestQueryClient({ gcTime: Infinity });
    const { release } = holdCommentResponse();

    seedEmptyComments(queryClient, POST_ID);

    renderCommentList(queryClient, COMMENT_SECTION_ENTRY, 3);

    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      `${TEXTS.comment.list.heading}3`
    );
    expect(screen.queryByText(TEXTS.comment.list.empty)).not.toBeInTheDocument();

    const skeleton = findSkeleton();

    expect(skeleton).toHaveClass('invisible');
    expect(skeleton?.children).toHaveLength(3);

    await waitFor(() => expect(skeleton).not.toHaveClass('invisible'), { timeout: 2000 });

    release();

    expect(await screen.findByText(mockComment.content)).toBeInTheDocument();
    expect(findSkeleton()).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      `${TEXTS.comment.list.heading}1`
    );
  });

  it('댓글이 아주 많아도 뼈대는 10개까지만 그린다', () => {
    const queryClient = createTestQueryClient({ gcTime: Infinity });

    holdCommentResponse();
    seedEmptyComments(queryClient, POST_ID);

    renderCommentList(queryClient, COMMENT_SECTION_ENTRY, 500);

    expect(findSkeleton()?.children).toHaveLength(10);
  });

  it('상세 숫자가 0이면 뼈대 없이 빈 안내를 바로 보여 준다', () => {
    const queryClient = createTestQueryClient({ gcTime: Infinity });

    holdCommentResponse([]);
    seedEmptyComments(queryClient, POST_ID);

    renderCommentList(queryClient, COMMENT_SECTION_ENTRY, 0);

    expect(screen.getByText(TEXTS.comment.list.empty)).toBeInTheDocument();
    expect(findSkeleton()).not.toBeInTheDocument();
  });

  it('상세 숫자가 옛값이고 받아 보니 빈 목록이면 빈 안내와 0으로 바뀐다', async () => {
    const queryClient = createTestQueryClient({ gcTime: Infinity });
    const { release } = holdCommentResponse([]);

    seedEmptyComments(queryClient, POST_ID);

    renderCommentList(queryClient, COMMENT_SECTION_ENTRY, 3);

    release();

    expect(await screen.findByText(TEXTS.comment.list.empty)).toBeInTheDocument();
    expect(findSkeleton()).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      `${TEXTS.comment.list.heading}0`
    );
  });

  it('다시 받기가 실패하면 뼈대에 멈추지 않고 빈 안내로 돌아간다', async () => {
    const queryClient = createTestQueryClient({ gcTime: Infinity });

    server.use(
      http.get(`${API_BASE_URL}${API_ENDPOINTS.post.postComment(POST_ID)}`, () =>
        HttpResponse.json(
          { status: 500, message: 'error', data: null, timestamp: '' },
          { status: 500 }
        )
      )
    );
    seedEmptyComments(queryClient, POST_ID);

    renderCommentList(queryClient, COMMENT_SECTION_ENTRY, 3);

    expect(await screen.findByText(TEXTS.comment.list.empty)).toBeInTheDocument();
    expect(findSkeleton()).not.toBeInTheDocument();
  });
});

describe('CommentList 우리 글 링크', () => {
  const LINKED_POST_ID = '3eedb318-1c2d-4e5f-8a9b-0c1d2e3f4a5b';
  const OUR_POST_URL = `${window.location.origin}/post/${LINKED_POST_ID}`;
  const EXTERNAL_URL = 'https://example.com/article';

  function linkingComment(id: string, url: string, title: string): Comment {
    return {
      ...mockComment,
      id,
      content: `참고 ${url}`,
      linkMetadata: { url, title, description: null, ogImage: null, isPending: false },
    };
  }

  function renderWithComments(comments: Comment[], entry = `/post/${POST_ID}`) {
    server.use(
      http.get(`${API_BASE_URL}${API_ENDPOINTS.post.postComment(POST_ID)}`, () =>
        HttpResponse.json({ status: 200, message: 'ok', data: comments, timestamp: '' })
      )
    );

    return renderWithDataRouter(
      <TooltipProvider>
        <CommentList postId={POST_ID} postAuthorId={mockPost.author.id} commentCount={0} />
      </TooltipProvider>,
      { wrapperOptions: { initialEntries: [entry] } }
    );
  }

  it('우리 글 카드는 새 탭 없이 앱 안에서 그 글로 이동한다', async () => {
    const { router } = renderWithComments([
      linkingComment('comment-uuid-2', OUR_POST_URL, '링크된 우리 글'),
    ]);

    const card = await screen.findByRole('link', { name: /링크된 우리 글/ });

    expect(card).toHaveAttribute('href', `/post/${LINKED_POST_ID}`);
    expect(card).not.toHaveAttribute('target');

    fireEvent.click(card);

    await waitFor(() => expect(router.state.location.pathname).toBe(`/post/${LINKED_POST_ID}`));
  });

  it('본문의 우리 글 주소도 앱 안 경로로 그린다', async () => {
    renderWithComments([linkingComment('comment-uuid-2', OUR_POST_URL, '링크된 우리 글')]);

    const bodyLink = await screen.findByRole('link', { name: OUR_POST_URL });

    expect(bodyLink).toHaveAttribute('href', `/post/${LINKED_POST_ID}`);
    expect(bodyLink).not.toHaveAttribute('target');
  });

  it('다른 사이트 카드는 지금처럼 새 탭으로 연다', async () => {
    renderWithComments([linkingComment('comment-uuid-2', EXTERNAL_URL, '외부 글')]);

    const card = await screen.findByRole('link', { name: /외부 글/ });

    expect(card).toHaveAttribute('href', EXTERNAL_URL);
    expect(card).toHaveAttribute('target', '_blank');
  });

  it('지금 글의 #댓글 주소를 누르면 페이지를 떠나지 않고 그 댓글로 스크롤한다', async () => {
    const scrollIntoView = vi.mocked(Element.prototype.scrollIntoView);

    scrollIntoView.mockClear();
    const hashUrl = `${window.location.origin}/post/${LINKED_POST_ID}#comment-${mockComment.id}`;
    const { router } = renderWithComments(
      [mockComment, linkingComment('comment-uuid-2', hashUrl, '같은 글의 댓글')],
      `/post/${LINKED_POST_ID}`
    );

    fireEvent.click(await screen.findByRole('link', { name: hashUrl }));

    await waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(1));
    expect(scrollIntoView.mock.contexts[0]).toBe(
      document.getElementById(`comment-${mockComment.id}`)
    );
    expect(router.state.location.pathname).toBe(`/post/${LINKED_POST_ID}`);
  });
});

describe('CommentList 크롤링 중인 링크 카드', () => {
  const EXTERNAL_URL = 'https://example.com/article';
  const OG_IMAGE = 'https://example.com/og.png';
  // 본문에 주소를 넣지 않는다 - 본문의 링크와 카드가 같은 이름으로 잡힌다
  const pendingLink: Comment = {
    ...mockComment,
    content: '링크를 붙인 댓글',
    linkMetadata: {
      url: EXTERNAL_URL,
      title: EXTERNAL_URL,
      description: null,
      ogImage: null,
      isPending: true,
    },
  };
  const crawledLink: Comment = {
    ...pendingLink,
    linkMetadata: {
      url: EXTERNAL_URL,
      title: '크롤링한 제목',
      description: null,
      ogImage: OG_IMAGE,
      isPending: false,
    },
  };

  const findCard = () => screen.findByRole('link', { name: /example\.com\/article|크롤링한 제목/ });
  /** 썸네일이 올 16:9 자리(Skeleton) */
  const findPlaceholder = (card: HTMLElement) => card.querySelector('div[aria-hidden="true"]');

  function mockComments(resolve: () => Comment[] | 'fail') {
    server.use(
      http.get(`${API_BASE_URL}${API_ENDPOINTS.post.postComment(POST_ID)}`, () => {
        const comments = resolve();

        if (comments === 'fail') {
          return HttpResponse.json(
            { status: 500, message: 'fail', timestamp: '' },
            { status: 500 }
          );
        }

        return HttpResponse.json({ status: 200, message: 'ok', data: comments, timestamp: '' });
      })
    );
  }

  it('크롤링 중이면 썸네일 자리를 미리 잡고, 채워진 값이 오면 그 자리에 썸네일을 그린다', async () => {
    const queryClient = createTestQueryClient({ gcTime: Infinity, staleTime: Infinity });

    mockComments(() => [pendingLink]);

    renderCommentList(queryClient, `/post/${POST_ID}`);

    expect(findPlaceholder(await findCard())).toBeInTheDocument();

    act(() => {
      queryClient.setQueryData(commentKeys.list(POST_ID), [crawledLink]);
    });

    const card = await screen.findByRole('link', { name: /크롤링한 제목/ });

    expect(findPlaceholder(card)).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: '크롤링한 제목' })).toHaveAttribute('src', OG_IMAGE);
  });

  it('크롤링이 끝났는데 썸네일이 없으면 자리를 잡지 않는다', async () => {
    const queryClient = createTestQueryClient({ gcTime: Infinity, staleTime: Infinity });

    mockComments(() => [
      { ...crawledLink, linkMetadata: { ...crawledLink.linkMetadata!, ogImage: null } },
    ]);

    renderCommentList(queryClient, `/post/${POST_ID}`);

    expect(findPlaceholder(await findCard())).not.toBeInTheDocument();
  });

  // 서버에 닿지 않으면 표시가 풀리지 않는다 - 다시 받기가 멈춘 뒤에도 자리를 잡아 두면 오지 않을 썸네일을 계속 기다리게 한다
  it('다시 받기가 실패한 뒤에는 자리를 잡지 않는다', async () => {
    const queryClient = createTestQueryClient({ gcTime: Infinity, staleTime: Infinity });
    let isFailing = false;

    mockComments(() => (isFailing ? 'fail' : [pendingLink]));

    renderCommentList(queryClient, `/post/${POST_ID}`);

    const card = await findCard();

    expect(findPlaceholder(card)).toBeInTheDocument();

    isFailing = true;
    await act(async () => {
      await queryClient.refetchQueries({ queryKey: commentKeys.list(POST_ID) });
    });

    await waitFor(() => expect(findPlaceholder(card)).not.toBeInTheDocument());
    expect(card).toHaveTextContent(EXTERNAL_URL);
  });
});

describe('CommentList 새 댓글 N개 보기 버튼', () => {
  const NEW_COMMENT: Comment = {
    ...mockComment,
    id: 'new-comment',
    content: '방금 달린 댓글',
    createdAt: '2025-01-02T00:00:00.000Z',
  };
  const { showNew } = TEXTS.comment.list;
  const scrollIntoView = vi.mocked(Element.prototype.scrollIntoView);

  const findButton = (count: number) => screen.findByRole('button', { name: showNew(count) });
  const queryButton = () => screen.queryByRole('button', { name: /새 댓글/ });
  const notify = (commentId: string, postId = POST_ID) =>
    act(() => useNotifiedCommentsStore.getState().addNotifiedComment(postId, commentId));

  function respondWith(resolve: () => Comment[] | 'fail') {
    let requestCount = 0;

    server.use(
      http.get(`${API_BASE_URL}${API_ENDPOINTS.post.postComment(POST_ID)}`, () => {
        requestCount += 1;
        const comments = resolve();

        return comments === 'fail'
          ? HttpResponse.json({ status: 500, message: 'fail', timestamp: '' }, { status: 500 })
          : HttpResponse.json({ status: 200, message: 'ok', data: comments, timestamp: '' });
      })
    );

    return { getRequestCount: () => requestCount };
  }

  /** 받아 둔 댓글이 하나 있는 글을 보고 있다. 그 뒤 서버에 무엇이 있는지는 테스트마다 정한다 */
  function renderWatchedPost(resolve: () => Comment[] | 'fail') {
    const queryClient = createTestQueryClient({ gcTime: Infinity, staleTime: Infinity });

    queryClient.setQueryData(commentKeys.list(POST_ID), [mockComment]);
    const { getRequestCount } = respondWith(resolve);

    renderCommentList(queryClient, `/post/${POST_ID}`);

    return { queryClient, getRequestCount };
  }

  beforeEach(() => {
    useNotifiedCommentsStore.setState({ commentIdsByPost: {} });
    scrollIntoView.mockClear();
  });

  afterEach(() => {
    useAuthStore.setState({ isAuthenticated: false });
  });

  it('목록에 없는 댓글이 알려지면 그 수를 적은 버튼이 뜨고, 목록은 저절로 다시 받지 않는다', async () => {
    const { getRequestCount } = renderWatchedPost(() => [NEW_COMMENT, mockComment]);

    expect(queryButton()).not.toBeInTheDocument();

    notify(NEW_COMMENT.id);
    expect(await findButton(1)).toBeInTheDocument();

    // 같은 알림이 두 번 와도 한 번만 센다
    notify(NEW_COMMENT.id);
    notify('another-comment');
    expect(await findButton(2)).toBeInTheDocument();
    expect(getRequestCount()).toBe(0);
  });

  it('이미 보이는 댓글·답글이나 다른 글의 알림에는 한순간도 뜨지 않는다', async () => {
    const { queryClient } = renderWatchedPost(() => []);

    act(() => {
      queryClient.setQueryData(commentKeys.list(POST_ID), [
        { ...mockComment, replies: [{ ...mockComment, id: 'shown-reply' }] },
      ]);
    });

    await waitFor(() => expect(document.querySelector('#comment-shown-reply')).toBeInTheDocument());

    // 떴다가 바로 지워지는 깜빡임까지 잡으려고 화면에 붙은 요소를 모두 모은다
    const observer = new MutationObserver(() => {});

    observer.observe(document.body, { childList: true, subtree: true });

    notify(mockComment.id);
    notify('shown-reply');
    notify(NEW_COMMENT.id, 'another-post');

    const addedTexts = observer
      .takeRecords()
      .flatMap(({ addedNodes }) => Array.from(addedNodes, (node) => node.textContent));

    expect(addedTexts).toEqual([]);
    expect(queryButton()).not.toBeInTheDocument();
  });

  it('누르면 댓글을 한 번 새로 받아 가장 최근에 온 댓글로 스크롤하고 사라진다', async () => {
    const { getRequestCount } = renderWatchedPost(() => [
      { ...NEW_COMMENT, id: 'second-new', content: '둘째 새 댓글' },
      NEW_COMMENT,
      mockComment,
    ]);

    notify(NEW_COMMENT.id);
    notify('second-new');
    fireEvent.click(await findButton(2));

    expect(await screen.findByText(NEW_COMMENT.content)).toBeInTheDocument();
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(1));
    expect(scrollIntoView.mock.contexts[0]).toBe(document.querySelector('#comment-second-new'));
    expect(queryButton()).not.toBeInTheDocument();
    expect(getRequestCount()).toBe(1);
  });

  it('새 답글도 누르면 그 답글로 간다', async () => {
    const reply = { ...NEW_COMMENT, id: 'new-reply', content: '방금 달린 답글' };

    renderWatchedPost(() => [{ ...mockComment, replies: [reply] }]);

    notify(reply.id);
    fireEvent.click(await findButton(1));

    expect(await screen.findByText(reply.content)).toBeInTheDocument();
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(1));
    expect(scrollIntoView.mock.contexts[0]).toBe(document.querySelector('#comment-new-reply'));
    expect(queryButton()).not.toBeInTheDocument();
  });

  it('받기에 실패하면 남아 있어 다시 누를 수 있다', async () => {
    let isFailing = true;

    renderWatchedPost(() => (isFailing ? 'fail' : [NEW_COMMENT, mockComment]));

    notify(NEW_COMMENT.id);
    const button = await findButton(1);

    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-busy', 'true');
    await waitFor(() => expect(button).toHaveAttribute('aria-busy', 'false'));
    expect(button).toBeInTheDocument();

    isFailing = false;
    fireEvent.click(button);

    expect(await screen.findByText(NEW_COMMENT.content)).toBeInTheDocument();
    expect(queryButton()).not.toBeInTheDocument();
  });

  it('받는 동안 좋아요를 눌러 목록 요청이 취소되면, 아직 못 봤으므로 남아 있다', async () => {
    useAuthStore.setState({ isAuthenticated: true });
    const queryClient = createTestQueryClient({ gcTime: Infinity, staleTime: Infinity });

    queryClient.setQueryData(commentKeys.list(POST_ID), [mockComment]);
    const { release } = holdCommentResponse([NEW_COMMENT, mockComment]);

    renderCommentList(queryClient, `/post/${POST_ID}`);

    notify(NEW_COMMENT.id);
    const button = await findButton(1);

    fireEvent.click(button);
    fireEvent.click(screen.getByRole('button', { name: /좋아요/ }));

    await waitFor(() => expect(button).toHaveAttribute('aria-busy', 'false'));
    expect(screen.queryByText(NEW_COMMENT.content)).not.toBeInTheDocument();
    expect(button).toBeInTheDocument();

    release();
    fireEvent.click(button);

    expect(await screen.findByText(NEW_COMMENT.content)).toBeInTheDocument();
    expect(queryButton()).not.toBeInTheDocument();
  });

  it('그 사이 지워진 댓글이면 눌러서 받은 뒤 사라진다', async () => {
    renderWatchedPost(() => [mockComment]);

    notify(NEW_COMMENT.id);
    fireEvent.click(await findButton(1));

    await waitFor(() => expect(queryButton()).not.toBeInTheDocument());
  });

  it('한 번 보인 댓글은 나중에 삭제돼도 다시 뜨지 않는다', async () => {
    const { queryClient } = renderWatchedPost(() => []);
    const setComments = (comments: Comment[]) =>
      act(() => void queryClient.setQueryData(commentKeys.list(POST_ID), comments));

    notify(NEW_COMMENT.id);
    expect(await findButton(1)).toBeInTheDocument();

    setComments([NEW_COMMENT, mockComment]);
    await waitFor(() => expect(queryButton()).not.toBeInTheDocument());

    setComments([mockComment]);
    await waitFor(() => expect(screen.queryByText(NEW_COMMENT.content)).not.toBeInTheDocument());
    expect(queryButton()).not.toBeInTheDocument();
  });

  it('그 사이 내 댓글을 등록해도 아직 못 본 댓글의 버튼은 남는다', async () => {
    const { queryClient } = renderWatchedPost(() => []);

    notify(NEW_COMMENT.id);
    act(() => {
      queryClient.setQueryData(commentKeys.list(POST_ID), [
        { ...mockComment, id: 'temp-mine', content: '내가 쓴 댓글' },
        mockComment,
      ]);
    });

    expect(await screen.findByText('내가 쓴 댓글')).toBeInTheDocument();
    expect(await findButton(1)).toBeInTheDocument();
  });
});

describe('CommentList 운영자가 숨긴 댓글', () => {
  const HIDDEN_TEXT = '운영자가 숨긴 댓글이에요.';
  const reply: Comment = { ...mockComment, id: 'reply-1', content: '남은 답글' };

  function renderComments(comments: Comment[]) {
    const queryClient = createTestQueryClient({ gcTime: Infinity, staleTime: Infinity });

    queryClient.setQueryData(commentKeys.list(POST_ID), comments);
    // mockComment를 쓴 사람이 보고 있다
    queryClient.setQueryData(accountKeys.root, mockAccount);
    useAuthStore.setState({ isAuthenticated: true });
    renderCommentList(queryClient, `/post/${POST_ID}`);
  }

  const getRow = (id: string) => {
    const row = document.querySelector<HTMLElement>(`#comment-${id}`);

    if (!row) {
      throw new Error(`댓글이 없다: ${id}`);
    }

    return row;
  };

  afterEach(() => {
    useAuthStore.setState({ isAuthenticated: false });
  });

  // 서버가 남에게는 이름과 사진, 본문을 비워 보낸다(BE CommentService.toResponse)
  it('남에게는 숨겼다는 말과 답글만 보인다', () => {
    renderComments([
      {
        ...mockComment,
        id: 'hidden',
        content: HIDDEN_TEXT,
        isHidden: true,
        author: { id: '00000000-0000-0000-0000-000000000000', nickname: '', image: null },
        replies: [reply],
      },
    ]);

    expect(screen.getByText(HIDDEN_TEXT)).toBeInTheDocument();
    expect(screen.getByText(reply.content)).toBeInTheDocument();
    // 메뉴·좋아요·답글 줄은 남아 있는 답글의 것만 있다
    expect(screen.getAllByRole('button', { name: TEXTS.ariaLabels.commentMenu })).toHaveLength(1);
    expect(screen.getAllByRole('button', { name: TEXTS.ariaLabels.likeWithCount(0) })).toHaveLength(
      1
    );
    // 작성 시각은 답글에만 있다
    expect(
      screen.getAllByText(DateUtil.formatRelativeShort(mockComment.createdAt, dayjs()))
    ).toHaveLength(1);
    expect(screen.queryByText(/나에게만 보여요/)).not.toBeInTheDocument();
  });

  it('쓴 사람에게는 이유와 본문, 수정·삭제 메뉴가 보이고 좋아요·답글 줄은 없다', async () => {
    renderComments([{ ...mockComment, isHidden: true, hiddenReason: 'ABUSE' }]);

    const row = within(getRow(mockComment.id));

    expect(row.getByText(mockComment.content)).toBeInTheDocument();
    expect(row.getByText(/나에게만 보여요/)).toHaveTextContent('이유: 욕설·괴롭힘·혐오');
    expect(row.getByRole('button', { name: TEXTS.ariaLabels.commentMenu })).toBeInTheDocument();
    expect(
      row.queryByRole('button', { name: TEXTS.ariaLabels.likeWithCount(0) })
    ).not.toBeInTheDocument();
    expect(row.queryByRole('button', { name: TEXTS.comment.item.reply })).not.toBeInTheDocument();
  });
});

describe('CommentList 댓글 메뉴', () => {
  const othersComment: Comment = {
    ...mockComment,
    id: 'others',
    content: '남의 댓글',
    author: { id: mockOtherAccount.id, nickname: mockOtherAccount.nickname, image: null },
  };

  function renderComments(comments: Comment[], viewer: Account | null = mockAccount) {
    const queryClient = createTestQueryClient({ gcTime: Infinity, staleTime: Infinity });

    queryClient.setQueryData(commentKeys.list(POST_ID), comments);
    queryClient.setQueryData(accountKeys.root, viewer);
    useAuthStore.setState({ isAuthenticated: viewer !== null });
    renderCommentList(queryClient, `/post/${POST_ID}`);
  }

  async function openMenu() {
    await userEvent.click(screen.getByRole('button', { name: TEXTS.ariaLabels.commentMenu }));

    return screen.getAllByRole('menuitem').map((item) => item.textContent);
  }

  afterEach(() => {
    useAuthStore.setState({ isAuthenticated: false });
  });

  it('내 댓글에는 수정과 삭제가 있다', async () => {
    renderComments([mockComment]);

    expect(await openMenu()).toEqual([TEXTS.comment.item.edit, TEXTS.buttons.delete]);
  });

  it('남의 댓글에는 신고하기만 있다', async () => {
    renderComments([othersComment]);

    expect(await openMenu()).toEqual(['신고하기']);
  });

  it.each([
    ['로그인하지 않았으면', othersComment, null],
    ['지운 댓글이면', { ...othersComment, isDeleted: true }, mockAccount],
    ['운영자가 숨긴 댓글이면', { ...othersComment, isHidden: true }, mockAccount],
  ])('%s 남의 댓글에 메뉴가 없다', (_, comment, viewer) => {
    renderComments([comment], viewer);

    expect(screen.getByText(comment.content)).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: TEXTS.ariaLabels.commentMenu })
    ).not.toBeInTheDocument();
  });
});
