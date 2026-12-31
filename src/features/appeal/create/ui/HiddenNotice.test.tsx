import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, screen, waitFor, within } from '@testing-library/react';
import { HttpResponse } from 'msw';
import type { Appeal, CreateAppealRequest } from '@/entities/appeal/model/appeal.dto';
import { commentKeys } from '@/entities/comment/api/comment.keys';
import { postKeys } from '@/entities/post/api/post.keys';
import { APPEAL_MESSAGE_MAX_LENGTH } from '@/entities/appeal/config/appeal.contract';
import {
  APPEAL_DIALOG_KEY,
  useAppealDialogStore,
} from '@/features/appeal/create/hooks/appealDialog.store';
import { GlobalAppealDialog } from '@/features/appeal/create/ui/GlobalAppealDialog';
import { HiddenCommentNotice } from '@/features/appeal/create/ui/HiddenCommentNotice';
import { HiddenPostNotice } from '@/features/appeal/create/ui/HiddenPostNotice';
import { mockCommentAppeal, mockPostAppeal } from '@/mocks/fixtures/appeal.fixtures';
import { http } from '@/mocks/http';
import { MockEnvelopeUtil } from '@/mocks/mock-envelope.util';
import { server } from '@/mocks/server';
import { ROUTES_PATHS } from '@/shared/config/route-paths';
import { TEXTS } from '@/shared/config/texts';
import { useUnsavedChangesGuard } from '@/shared/hooks/useUnsavedChangesGuard';
import { useAuthStore } from '@/shared/store/auth.store';
import { RouteAlertDialogs } from '@/shared/ui/elements/dialog/alert-dialog/RouteAlertDialogs';
import { toast } from '@baechan/ui/lib/toast/toast';
import { renderWithDataRouter, userEvent } from '@/test/utils';

// 열린 직후의 클릭을 삼키는 가드(400ms)를 끈다 - 가드는 dialog.test.tsx가 본다
vi.mock('@baechan/ui/lib/hooks/useOpenClickGuard', () => ({
  useOpenClickGuard: () => () => false,
}));

const POST_ID = mockPostAppeal.targetId;
const COMMENT_ID = mockCommentAppeal.targetId;
const APPEALED_AT = '2026-12-29T03:00:00Z';
const MESSAGE = '써 보고 좋아서 올렸어요.';
const ANSWER = '할인 링크만 이어서 올린 글이에요.';

/** 숨긴 내 글과 그 글에 단 숨긴 내 댓글이 함께 있는 화면 */
function Screen() {
  return (
    <>
      <HiddenPostNotice postId={POST_ID} reason="SPAM" />
      <HiddenCommentNotice commentId={COMMENT_ID} postId={POST_ID} reason="ABUSE" />
      <GlobalAppealDialog />
    </>
  );
}

/** 앱(RootLayout)처럼 이탈 가드와 확인창을 함께 띄운다 */
function LeaveGuard() {
  useUnsavedChangesGuard();

  return <RouteAlertDialogs />;
}

/** 서버처럼 보낸 것을 기억해 목록에 싣고, 받은 요청을 적는다 */
function mockAppeals(initial: Appeal[] = [mockPostAppeal, mockCommentAppeal]) {
  const sent: CreateAppealRequest[] = [];
  let appeals = initial;

  server.use(
    http.get('/appeal', () => MockEnvelopeUtil.json(appeals)),
    http.post('/appeal', async ({ request }) => {
      const body = await request.json();

      sent.push(body);
      appeals = appeals.map((appeal) =>
        appeal.targetId === body.targetId ? { ...appeal, appealedAt: APPEALED_AT } : appeal
      );

      return MockEnvelopeUtil.unit();
    })
  );

  return sent;
}

function failAppeal(status: number, code: string) {
  server.use(
    http.post('/appeal', ({ response }) =>
      response.untyped(HttpResponse.json({ status, code, message: 'x', timestamp: '' }, { status }))
    )
  );
}

const notice = (id: string) => {
  const element = document.querySelector<HTMLElement>(`[data-hidden-notice="${id}"]`);

  if (!element) {
    throw new Error(`안내가 없다: ${id}`);
  }

  return element;
};
const openButton = (id: string) =>
  within(notice(id)).findByRole('button', { name: TEXTS.appeal.open });
const queryDialog = () => screen.queryByRole('dialog', { name: TEXTS.appeal.title });
const messageInput = () => screen.getByRole('textbox', { name: TEXTS.appeal.message });
const submitButton = () => screen.getByRole('button', { name: TEXTS.appeal.submit });

async function openDialog(id = POST_ID) {
  await userEvent.click(await openButton(id));
  await screen.findByRole('dialog', { name: TEXTS.appeal.title });
}

beforeEach(() => {
  useAuthStore.setState({ isAuthenticated: true });
});

afterEach(() => {
  useAppealDialogStore.setState({ target: null, openCount: 0, opener: null });
  useAuthStore.setState({ isAuthenticated: false });
});

describe('숨긴 내 글·댓글의 안내', () => {
  it('보내기 전에는 이유와 함께 다시 봐 달라고 할 수 있다', async () => {
    mockAppeals();
    renderWithDataRouter(<Screen />);

    await openButton(POST_ID);
    expect(notice(POST_ID)).toHaveTextContent(
      '운영 원칙에 맞지 않아 숨긴 글이에요이유: 광고·도배. 지금은 나에게만 보여요. 잘못됐다고 생각하면 다시 봐 달라고 할 수 있어요.'
    );
    expect(
      within(notice(POST_ID)).getByRole('link', { name: TEXTS.hiddenContent.viewGuidelines })
    ).toHaveAttribute('href', ROUTES_PATHS.GUIDELINES);

    await openButton(COMMENT_ID);
    expect(notice(COMMENT_ID)).toHaveTextContent(
      '숨긴 댓글 · 나에게만 보여요. 이유: 욕설·괴롭힘·혐오'
    );
  });

  it('보낸 뒤에는 버튼 대신 확인하는 대로 알려 준다고 한다', async () => {
    mockAppeals([
      { ...mockPostAppeal, appealedAt: APPEALED_AT },
      { ...mockCommentAppeal, appealedAt: APPEALED_AT },
    ]);
    renderWithDataRouter(<Screen />);

    await waitFor(() => expect(notice(POST_ID)).toHaveTextContent(TEXTS.appeal.sent));
    expect(notice(POST_ID)).not.toHaveTextContent(TEXTS.appeal.available);
    expect(notice(COMMENT_ID)).toHaveTextContent(TEXTS.appeal.sent);
    expect(screen.queryByRole('button', { name: TEXTS.appeal.open })).not.toBeInTheDocument();
  });

  it('답을 받으면 운영자의 답을 보여준다', async () => {
    mockAppeals([
      { ...mockPostAppeal, appealedAt: APPEALED_AT, answer: ANSWER },
      { ...mockCommentAppeal, appealedAt: APPEALED_AT, answer: ANSWER },
    ]);
    renderWithDataRouter(<Screen />);

    await waitFor(() => expect(notice(POST_ID)).toHaveTextContent(TEXTS.appeal.rejected));
    expect(notice(POST_ID)).toHaveTextContent(TEXTS.appeal.answer(ANSWER));
    expect(notice(COMMENT_ID)).toHaveTextContent(TEXTS.appeal.answer(ANSWER));
    expect(screen.queryByRole('button', { name: TEXTS.appeal.open })).not.toBeInTheDocument();
  });

  it('권리 침해로 숨긴 글은 제목이 이유를 말하고 "이유" 문장이 없다', async () => {
    mockAppeals([{ ...mockPostAppeal, reason: 'RIGHTS' }]);
    renderWithDataRouter(<HiddenPostNotice postId={POST_ID} reason="RIGHTS" />);

    await openButton(POST_ID);
    expect(notice(POST_ID)).toHaveTextContent(
      '권리를 침해했다는 요청을 받아 숨긴 글이에요지금은 나에게만 보여요. 잘못됐다고 생각하면'
    );
  });

  it('상태를 기다리는 동안에는 이유와 운영 원칙만 보인다', async () => {
    server.use(http.get('/appeal', () => new Promise<never>(() => {})));
    const { queryClient } = renderWithDataRouter(<Screen />);

    await waitFor(() => expect(queryClient.isFetching()).toBe(1));

    expect(notice(POST_ID)).toHaveTextContent('이유: 광고·도배. 지금은 나에게만 보여요.');
    expect(notice(POST_ID)).not.toHaveTextContent(TEXTS.appeal.available);
    expect(screen.queryByRole('button', { name: TEXTS.appeal.open })).not.toBeInTheDocument();
  });

  it('상태를 받지 못하면 이유와 운영 원칙만 보인다', async () => {
    let requestCount = 0;

    server.use(
      http.get('/appeal', ({ response }) => {
        requestCount += 1;

        return response.untyped(HttpResponse.json({ status: 400 }, { status: 400 }));
      })
    );
    const { queryClient } = renderWithDataRouter(<Screen />);

    await waitFor(() => expect(requestCount).toBeGreaterThan(0));
    await waitFor(() => expect(queryClient.isFetching()).toBe(0));

    expect(notice(POST_ID)).toHaveTextContent('이유: 광고·도배. 지금은 나에게만 보여요.');
    expect(notice(POST_ID)).not.toHaveTextContent(TEXTS.appeal.available);
    expect(screen.queryByRole('button', { name: TEXTS.appeal.open })).not.toBeInTheDocument();
  });

  it('로그인하지 않았으면 상태를 묻지 않는다', async () => {
    let requestCount = 0;

    useAuthStore.setState({ isAuthenticated: false });
    server.use(
      http.get('/appeal', () => {
        requestCount += 1;

        return MockEnvelopeUtil.json([mockPostAppeal]);
      })
    );
    const { queryClient } = renderWithDataRouter(<Screen />);

    await waitFor(() => expect(notice(POST_ID)).toBeInTheDocument());
    expect(queryClient.isFetching()).toBe(0);
    expect(requestCount).toBe(0);
  });
});

describe('다시 봐 달라고 하기 창', () => {
  it('숨긴 것이 둘인 화면에서도 창은 하나만 열리고, 누른 것에 맞춰 보낸다', async () => {
    const sent = mockAppeals();

    renderWithDataRouter(<Screen />);
    await openDialog(COMMENT_ID);

    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    expect(queryDialog()).toHaveTextContent(TEXTS.appeal.description('COMMENT'));

    await userEvent.type(messageInput(), `  ${MESSAGE} `);
    await userEvent.click(submitButton());

    await waitFor(() => expect(queryDialog()).not.toBeInTheDocument());
    expect(sent).toEqual([{ targetType: 'COMMENT', targetId: COMMENT_ID, message: MESSAGE }]);
    expect(notice(COMMENT_ID)).toHaveTextContent(TEXTS.appeal.sent);
    expect(await openButton(POST_ID)).toBeInTheDocument();
  });

  it('보낸 뒤 상태를 다시 받지 못해도 또 보낼 수 있는 것처럼 보이지 않는다', async () => {
    mockAppeals();
    renderWithDataRouter(<Screen />);
    await openDialog();
    server.use(
      http.get('/appeal', ({ response }) =>
        response.untyped(HttpResponse.json({ status: 400 }, { status: 400 }))
      )
    );
    await userEvent.type(messageInput(), MESSAGE);
    await userEvent.click(submitButton());

    await waitFor(() => expect(queryDialog()).not.toBeInTheDocument());
    expect(notice(POST_ID)).toHaveTextContent(TEXTS.appeal.sent);
    expect(within(notice(POST_ID)).queryByRole('button')).not.toBeInTheDocument();
  });

  it('보내고 나면 누른 버튼이 사라지므로 그 안내로 초점이 간다', async () => {
    mockAppeals();
    renderWithDataRouter(<Screen />);
    await openDialog();
    await userEvent.type(messageInput(), MESSAGE);
    await userEvent.click(submitButton());

    await waitFor(() => expect(notice(POST_ID)).toHaveFocus());
  });

  // 또 보내면 서버가 저장하지 않고 성공으로 답해, 다시 적은 글이 버려진다
  it('보낸 뒤 앞으로 가기를 눌러도 창이 다시 열리지 않는다', async () => {
    mockAppeals();
    const { router } = renderWithDataRouter(<Screen />);

    await openDialog();
    await userEvent.type(messageInput(), MESSAGE);
    await userEvent.click(submitButton());
    await waitFor(() => expect(notice(POST_ID)).toHaveFocus());

    await act(() => router.navigate(1));

    await waitFor(() => expect(router.state.location.state).toBeNull());
    expect(queryDialog()).not.toBeInTheDocument();
  });

  it('취소하면 보내지 않고 누른 버튼으로 초점이 돌아간다', async () => {
    const sent = mockAppeals();

    renderWithDataRouter(<Screen />);
    await openDialog();
    await userEvent.type(messageInput(), MESSAGE);
    await userEvent.click(screen.getByRole('button', { name: TEXTS.buttons.cancel }));

    await waitFor(() => expect(queryDialog()).not.toBeInTheDocument());
    await waitFor(async () => expect(await openButton(POST_ID)).toHaveFocus());
    expect(sent).toEqual([]);

    await openDialog();
    expect(messageInput()).toHaveValue('');
  });

  it('이유를 적지 않았거나 너무 길면 보내지 않고 이유를 알린다', async () => {
    const sent = mockAppeals();

    renderWithDataRouter(<Screen />);
    await openDialog();

    await userEvent.type(messageInput(), '   ');
    await userEvent.click(submitButton());
    expect(await screen.findByText(TEXTS.validation.appealMessageRequired)).toBeInTheDocument();

    await userEvent.clear(messageInput());
    await userEvent.click(messageInput());
    await userEvent.paste('가'.repeat(APPEAL_MESSAGE_MAX_LENGTH + 1));
    expect(
      await screen.findByText(TEXTS.validation.appealMessageTooLong(APPEAL_MESSAGE_MAX_LENGTH))
    ).toBeInTheDocument();
    await userEvent.click(submitButton());

    expect(sent).toEqual([]);
    expect(queryDialog()).toBeInTheDocument();
  });

  it('실패하면 창과 적은 글이 남고 다시 보낼 수 있다', async () => {
    mockAppeals();
    failAppeal(500, 'INTERNAL_SERVER_ERROR');
    renderWithDataRouter(<Screen />);
    await openDialog();
    await userEvent.type(messageInput(), MESSAGE);
    await userEvent.click(submitButton());

    await waitFor(() => expect(submitButton()).toBeEnabled());
    expect(messageInput()).toHaveValue(MESSAGE);

    const sent = mockAppeals();

    await userEvent.click(submitButton());
    await waitFor(() => expect(queryDialog()).not.toBeInTheDocument());
    expect(sent).toHaveLength(1);
  });

  it.each([
    ['글이 되돌려졌으면', POST_ID, 409, 'CONTENT_NOT_HIDDEN', '이미 다시 보이게 됐어요.'],
    ['글이 지워졌으면', POST_ID, 404, 'POST_NOT_FOUND', '이미 지워진 글이에요.'],
    ['댓글이 지워졌으면', COMMENT_ID, 404, 'COMMENT_NOT_FOUND', '이미 지워진 댓글이에요.'],
  ])(
    '그 사이 %s 알리고 창을 닫은 뒤 글과 댓글을 다시 받는다',
    async (_name, id, status, code, message) => {
      const infoSpy = vi.spyOn(toast, 'info');

      mockAppeals();
      failAppeal(status, code);
      const { queryClient } = renderWithDataRouter(<Screen />);
      const refetched = [postKeys.detail(POST_ID), postKeys.list(), commentKeys.list(POST_ID)];

      // 테스트용 캐시는 보는 화면이 없는 값을 바로 버린다(gcTime 0)
      refetched.forEach((queryKey) => {
        queryClient.setQueryDefaults(queryKey, { gcTime: Infinity });
        queryClient.setQueryData(queryKey, {});
      });
      await openDialog(id);
      await userEvent.type(messageInput(), MESSAGE);
      await userEvent.click(submitButton());

      await waitFor(() => expect(queryDialog()).not.toBeInTheDocument());
      expect(infoSpy).toHaveBeenCalledWith(message);
      expect(
        refetched.map((queryKey) => queryClient.getQueryState(queryKey)?.isInvalidated)
      ).toEqual([true, true, true]);
      infoSpy.mockRestore();
    }
  );

  it('열린 칸인데 대상이 없으면(창을 연 채 새로고침) 빈 창을 띄우지 않고 칸을 닫는다', async () => {
    const { router } = renderWithDataRouter(<Screen />, {
      wrapperOptions: {
        initialEntries: ['/', { pathname: '/', state: { [APPEAL_DIALOG_KEY]: true } }],
      },
    });

    await waitFor(() => expect(router.state.location.state).toBeNull());
    expect(queryDialog()).not.toBeInTheDocument();
  });

  it('로그아웃한 뒤 앞으로 가기를 눌러도 창이 다시 열리지 않는다', async () => {
    mockAppeals();
    const { router } = renderWithDataRouter(<Screen />);

    await openDialog();
    await act(() => router.navigate(-1));
    act(() => useAuthStore.setState({ isAuthenticated: false }));
    await act(() => router.navigate(1));

    await waitFor(() => expect(router.state.location.state).toBeNull());
    expect(queryDialog()).not.toBeInTheDocument();
  });
});

describe('이유를 적었는데 "다시 봐 달라고 하기" 창을 닫으려 하면', () => {
  const closeConfirm = () => screen.queryByText(TEXTS.unsavedChanges.closeOverlay.message);

  async function renderWithGuard() {
    renderWithDataRouter(
      <>
        <Screen />
        <LeaveGuard />
      </>
    );
    await openDialog();
  }

  it('묻고, [계속 쓰기]면 글이 남고 [닫기]면 보내지 않고 닫는다', async () => {
    const sent = mockAppeals();

    await renderWithGuard();
    await userEvent.type(messageInput(), MESSAGE);
    await userEvent.click(screen.getByRole('button', { name: TEXTS.buttons.cancel }));
    expect(closeConfirm()).toBeInTheDocument();

    // 오른쪽 위 X도 취소와 같은 이름으로 읽힌다(GlobalAlertDialogs.tsx의 closeLabel) - 앞의 것이 글자가 보이는 버튼이다
    await userEvent.click(screen.getAllByRole('button', { name: '계속 쓰기' })[0]!);
    expect(messageInput()).toHaveValue(MESSAGE);

    await userEvent.keyboard('{Escape}');
    await userEvent.click(screen.getByRole('button', { name: '닫기' }));
    await waitFor(() => expect(queryDialog()).not.toBeInTheDocument());
    expect(sent).toEqual([]);
  });

  it('적은 글이 없거나 보내고 나면 묻지 않는다', async () => {
    const sent = mockAppeals();

    await renderWithGuard();
    await userEvent.click(screen.getByRole('button', { name: TEXTS.buttons.cancel }));
    await waitFor(() => expect(queryDialog()).not.toBeInTheDocument());

    await openDialog();
    await userEvent.type(messageInput(), MESSAGE);
    await userEvent.click(submitButton());
    await waitFor(() => expect(queryDialog()).not.toBeInTheDocument());

    expect(closeConfirm()).not.toBeInTheDocument();
    expect(sent).toHaveLength(1);
  });
});
