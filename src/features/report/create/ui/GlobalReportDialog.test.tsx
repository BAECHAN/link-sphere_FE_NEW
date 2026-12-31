import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, screen, waitFor, within } from '@testing-library/react';
import { HttpResponse } from 'msw';
import type { Account } from '@/entities/account/model/account.schema';
import { accountKeys } from '@/entities/account/api/account.keys';
import { commentKeys } from '@/entities/comment/api/comment.keys';
import { postKeys } from '@/entities/post/api/post.keys';
import { REPORT_DETAIL_MAX_LENGTH } from '@/entities/report/config/report.contract';
import type { CreateReportRequest, ReportTarget } from '@/entities/report/model/report.dto';
import {
  REPORT_DIALOG_KEY,
  useReportDialogStore,
} from '@/features/report/create/hooks/reportDialog.store';
import { GlobalReportDialog } from '@/features/report/create/ui/GlobalReportDialog';
import { ReportMenuItem } from '@/features/report/create/ui/ReportMenuItem';
import { mockAccount } from '@/mocks/fixtures/account.fixtures';
import { http } from '@/mocks/http';
import { MockEnvelopeUtil } from '@/mocks/mock-envelope.util';
import { server } from '@/mocks/server';
import { TEXTS } from '@/shared/config/texts';
import { useUnsavedChangesGuard } from '@/shared/hooks/useUnsavedChangesGuard';
import { useAuthStore } from '@/shared/store/auth.store';
import { RouteAlertDialogs } from '@/shared/ui/elements/dialog/alert-dialog/RouteAlertDialogs';
import { createTestQueryClient, renderWithDataRouter, userEvent } from '@/test/utils';
import { KebabMenu } from '@baechan/ui/elements/KebabMenu';
import { toast } from '@baechan/ui/lib/toast/toast';

// 열린 직후의 클릭을 삼키는 가드(400ms)를 끈다 - 가드는 dialog.test.tsx가 본다
vi.mock('@baechan/ui/lib/hooks/useOpenClickGuard', () => ({
  useOpenClickGuard: () => () => false,
}));

const POST_ID = 'post-1';
const COMMENT_ID = 'comment-1';
const POST: ReportTarget = { targetType: 'POST', targetId: POST_ID, postId: POST_ID };
const COMMENT: ReportTarget = { targetType: 'COMMENT', targetId: COMMENT_ID, postId: POST_ID };
const { reasons } = TEXTS.report;

/** 남의 글과 그 글에 달린 남의 댓글이 있는 화면 */
function Screen() {
  return (
    <>
      <KebabMenu aria-label="글 메뉴">
        <ReportMenuItem {...POST} />
      </KebabMenu>
      <KebabMenu aria-label="댓글 메뉴">
        <ReportMenuItem {...COMMENT} />
      </KebabMenu>
      <GlobalReportDialog />
    </>
  );
}

/** 앱(RootLayout)처럼 이탈 가드와 확인창을 함께 띄운다 */
function LeaveGuard() {
  useUnsavedChangesGuard();

  return <RouteAlertDialogs />;
}

function renderScreen(
  account: Account = mockAccount,
  initialEntries?: object[],
  ui: ReactNode = <Screen />
) {
  const queryClient = createTestQueryClient({ gcTime: Infinity });

  queryClient.setQueryData(accountKeys.root, account);
  server.use(http.get('/auth/account', () => MockEnvelopeUtil.json(account)));

  return renderWithDataRouter(ui, {
    wrapperOptions: { queryClient, ...(initialEntries && { initialEntries }) },
  });
}

/** 서버처럼 보낸 것을 기억해 처리 전인 신고로 알려 준다 */
function mockReports() {
  const sent: CreateReportRequest[] = [];
  const idsOf = (type: ReportTarget['targetType']) =>
    sent.filter(({ targetType }) => targetType === type).map(({ targetId }) => targetId);

  server.use(
    http.get('/report/pending', () =>
      MockEnvelopeUtil.json({ postIds: idsOf('POST'), commentIds: idsOf('COMMENT') })
    ),
    http.post('/report', async ({ request }) => {
      sent.push(await request.json());

      return MockEnvelopeUtil.unit();
    })
  );

  return sent;
}

function failReport(status: number, code: string) {
  server.use(
    http.post('/report', ({ response }) =>
      response.untyped(HttpResponse.json({ status, code, message: 'x', timestamp: '' }, { status }))
    )
  );
}

const queryDialog = () => screen.queryByRole('dialog');
const menuButton = (name: string) => screen.getByRole('button', { name });
const radio = (name: string) => screen.getByRole('radio', { name });
const detailInput = () => screen.getByRole('textbox', { name: '설명' });
const submitButton = () =>
  within(screen.getByRole('dialog')).getByRole('button', { name: TEXTS.report.submit });

async function openDialog(menuName = '글 메뉴') {
  await userEvent.click(menuButton(menuName));
  await userEvent.click(await screen.findByRole('menuitem', { name: '신고하기' }));
  await screen.findByRole('dialog');
}

beforeEach(() => {
  useAuthStore.setState({ isAuthenticated: true });
});

afterEach(() => {
  useReportDialogStore.setState({ target: null, openCount: 0, isDone: false });
  useAuthStore.setState({ isAuthenticated: false });
  vi.restoreAllMocks();
});

describe('신고 창', () => {
  it('이유 아홉 가지 가운데 하나를 골라 신고하면 접수했다고 알리고, 메뉴가 "신고함"으로 바뀐다', async () => {
    const sent = mockReports();
    const successSpy = vi.spyOn(toast, 'success');

    renderScreen();
    await openDialog();

    expect(queryDialog()).toHaveAccessibleName('이 글을 신고할까요?');
    expect(queryDialog()).toHaveAccessibleDescription(
      '누가 신고했는지는 글쓴이에게 알리지 않아요.'
    );
    expect(screen.getAllByRole('radio')).toHaveLength(9);
    expect(screen.queryByRole('radio', { checked: true })).not.toBeInTheDocument();

    await userEvent.click(radio(reasons.SPAM.label));
    await userEvent.click(submitButton());

    await waitFor(() => expect(queryDialog()).not.toBeInTheDocument());
    expect(sent).toEqual([{ targetType: 'POST', targetId: POST_ID, reason: 'SPAM' }]);
    expect(successSpy).toHaveBeenCalledWith(
      '신고를 접수했어요. 운영자가 확인하고 결과를 알림함으로 알려 드릴게요.'
    );

    await waitFor(() => expect(menuButton('글 메뉴')).toHaveFocus());
    await userEvent.click(menuButton('글 메뉴'));
    expect(screen.getByRole('menuitem', { name: '신고함' })).toHaveAttribute(
      'aria-disabled',
      'true'
    );
  });

  // 메뉴는 열 때마다 새로 받는다 - 받기 전에 "신고하기"가 다시 보이면 또 신고하게 된다
  it('신고한 뒤 상태를 다시 받는 동안에도 "신고함"으로 보인다', async () => {
    mockReports();
    renderScreen();
    await openDialog();
    await userEvent.click(radio(reasons.SPAM.label));
    await userEvent.click(submitButton());
    await waitFor(() => expect(menuButton('글 메뉴')).toHaveFocus());

    server.use(http.get('/report/pending', () => new Promise<never>(() => {})));
    await userEvent.click(menuButton('글 메뉴'));

    expect(screen.getByRole('menuitem', { name: '신고함' })).toBeInTheDocument();
  });

  it('댓글을 신고하면 문구가 댓글에 맞고 댓글의 메뉴로 초점이 돌아간다', async () => {
    const sent = mockReports();

    renderScreen();
    await openDialog('댓글 메뉴');

    expect(queryDialog()).toHaveAccessibleName('이 댓글을 신고할까요?');
    expect(queryDialog()).toHaveAccessibleDescription(
      '누가 신고했는지는 댓글 쓴 사람에게 알리지 않아요.'
    );

    await userEvent.click(radio(reasons.ABUSE.label));
    await userEvent.click(submitButton());

    await waitFor(() => expect(menuButton('댓글 메뉴')).toHaveFocus());
    expect(sent).toEqual([{ targetType: 'COMMENT', targetId: COMMENT_ID, reason: 'ABUSE' }]);
  });

  it('처리된 뒤 메뉴를 다시 열면 "신고하기"로 돌아온다', async () => {
    const sent = mockReports();

    sent.push({ targetType: 'POST', targetId: POST_ID, reason: 'SPAM' });
    renderScreen();
    await userEvent.click(menuButton('글 메뉴'));
    expect(await screen.findByRole('menuitem', { name: '신고함' })).toBeInTheDocument();

    await userEvent.keyboard('{Escape}');
    sent.length = 0;
    await userEvent.click(menuButton('글 메뉴'));

    expect(await screen.findByRole('menuitem', { name: '신고하기' })).toBeInTheDocument();
  });

  it('신고 상태를 받지 못해도 신고할 수 있고 알리지 않는다', async () => {
    const errorSpy = vi.spyOn(toast, 'error');

    server.use(
      http.get('/report/pending', ({ response }) =>
        response.untyped(HttpResponse.json({ status: 400 }, { status: 400 }))
      )
    );

    const { queryClient } = renderScreen();

    await userEvent.click(menuButton('글 메뉴'));
    await waitFor(() => expect(queryClient.isFetching()).toBe(0));

    expect(screen.getByRole('menuitem', { name: '신고하기' })).not.toHaveAttribute('aria-disabled');
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('이유를 고르지 않거나 설명을 적지 않으면 보내지 않고 이유를 알린다', async () => {
    const sent = mockReports();

    renderScreen();
    await openDialog();
    await userEvent.click(submitButton());
    expect(await screen.findByText('신고하는 이유를 골라 주세요.')).toBeInTheDocument();

    await userEvent.click(radio(reasons.OTHER.label));
    await userEvent.type(detailInput(), '   ');
    await userEvent.click(submitButton());
    await waitFor(() =>
      expect(detailInput()).toHaveAccessibleDescription(
        expect.stringContaining('설명을 적어 주세요.')
      )
    );

    await userEvent.clear(detailInput());
    await userEvent.click(detailInput());
    await userEvent.paste('가'.repeat(REPORT_DETAIL_MAX_LENGTH + 1));
    await userEvent.click(submitButton());
    await waitFor(() =>
      expect(detailInput()).toHaveAccessibleDescription(
        expect.stringContaining('설명은 500자까지 쓸 수 있어요.')
      )
    );

    expect(sent).toEqual([]);
  });

  it('설명은 앞뒤 공백을 떼어 보낸다', async () => {
    const sent = mockReports();

    renderScreen();
    await openDialog();
    await userEvent.click(radio(reasons.RIGHTS.label));
    await userEvent.type(detailInput(), ' 내 글을 옮겨 왔어요. ');
    await userEvent.click(submitButton());

    await waitFor(() => expect(queryDialog()).not.toBeInTheDocument());
    expect(sent).toEqual([
      { targetType: 'POST', targetId: POST_ID, reason: 'RIGHTS', detail: '내 글을 옮겨 왔어요.' },
    ]);
  });

  it('설명을 적다가 설명이 없는 이유로 바꾸면, 보이지 않는 설명은 보내지 않는다', async () => {
    const sent = mockReports();

    renderScreen();
    await openDialog();
    await userEvent.click(radio(reasons.OTHER.label));
    await userEvent.type(detailInput(), '적다 만 설명');
    await userEvent.click(radio(reasons.FRAUD.label));
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    await userEvent.click(submitButton());

    await waitFor(() => expect(queryDialog()).not.toBeInTheDocument());
    expect(sent).toEqual([{ targetType: 'POST', targetId: POST_ID, reason: 'FRAUD' }]);
  });

  it('자살·자해를 고르면 먼저 알릴 곳을 읽어 준다', async () => {
    renderScreen();
    await openDialog();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    await userEvent.click(radio(reasons.SELF_HARM.label));

    expect(screen.getByRole('status')).toHaveTextContent(
      '지금 위험해 보이면 112나 119에 먼저 알려 주세요. 자살예방 상담전화는 109예요.'
    );
  });

  it.each([
    ['데모 계정', { role: 'DEMO' }, '데모 계정으로는 신고할 수 없어요.'],
    [
      '이메일 인증 전 회원',
      { emailVerified: false },
      '이메일을 인증하면 신고할 수 있어요. 계정 설정에서 인증 메일을 다시 보낼 수 있어요.',
    ],
  ] as const)('%s이 누르면 창 대신 이유를 알린다', async (_, account, message) => {
    const errorSpy = vi.spyOn(toast, 'error');

    renderScreen({ ...mockAccount, ...account });
    await userEvent.click(menuButton('글 메뉴'));
    await userEvent.click(await screen.findByRole('menuitem', { name: '신고하기' }));

    expect(errorSpy).toHaveBeenCalledWith(message);
    expect(queryDialog()).not.toBeInTheDocument();
  });

  it('하루 한도를 넘으면 언제부터 다시 할 수 있는지 알리고, 창과 고른 이유가 남는다', async () => {
    const errorSpy = vi.spyOn(toast, 'error');

    failReport(429, 'RATE_LIMIT_EXCEEDED');
    renderScreen();
    await openDialog();
    await userEvent.click(radio(reasons.SPAM.label));
    await userEvent.click(submitButton());

    await waitFor(() =>
      expect(errorSpy).toHaveBeenCalledWith(
        '오늘은 더 신고할 수 없어요. 자정부터 다시 할 수 있어요.'
      )
    );
    expect(errorSpy).toHaveBeenCalledTimes(1);
    expect(radio(reasons.SPAM.label)).toBeChecked();
  });

  it.each([
    ['글이 지워졌으면', '글 메뉴', 'POST_NOT_FOUND', '이미 지워졌거나 볼 수 없는 글이에요.'],
    ['글이 숨겨졌으면', '글 메뉴', 'POST_HIDDEN', '이미 지워졌거나 볼 수 없는 글이에요.'],
    [
      '댓글이 지워졌으면',
      '댓글 메뉴',
      'COMMENT_NOT_FOUND',
      '이미 지워졌거나 볼 수 없는 댓글이에요.',
    ],
  ])('그 사이 %s 알리고 창을 닫은 뒤 다시 받는다', async (_, menuName, code, message) => {
    const infoSpy = vi.spyOn(toast, 'info');

    failReport(404, code);

    const { queryClient } = renderScreen();
    const refetched =
      menuName === '글 메뉴'
        ? [postKeys.detail(POST_ID), postKeys.list()]
        : [commentKeys.list(POST_ID)];

    refetched.forEach((queryKey) => queryClient.setQueryData(queryKey, {}));
    await openDialog(menuName);
    await userEvent.click(radio(reasons.SPAM.label));
    await userEvent.click(submitButton());

    await waitFor(() => expect(queryDialog()).not.toBeInTheDocument());
    expect(infoSpy).toHaveBeenCalledWith(message);
    expect(refetched.map((queryKey) => queryClient.getQueryState(queryKey)?.isInvalidated)).toEqual(
      refetched.map(() => true)
    );
  });

  it('취소하면 보내지 않고, 다시 열면 고른 이유가 남아 있지 않다', async () => {
    const sent = mockReports();

    renderScreen();
    await openDialog();
    await userEvent.click(radio(reasons.SPAM.label));
    await userEvent.click(screen.getByRole('button', { name: TEXTS.buttons.cancel }));

    await waitFor(() => expect(menuButton('글 메뉴')).toHaveFocus());
    expect(sent).toEqual([]);

    await openDialog();
    expect(screen.queryByRole('radio', { checked: true })).not.toBeInTheDocument();
  });

  // 또 보내면 서버가 저장하지 않고 성공으로 답해, 다시 적은 글이 버려진다
  it('신고한 뒤 앞으로 가기를 눌러도 창이 다시 열리지 않는다', async () => {
    mockReports();

    const { router } = renderScreen();

    await openDialog();
    await userEvent.click(radio(reasons.SPAM.label));
    await userEvent.click(submitButton());
    await waitFor(() => expect(menuButton('글 메뉴')).toHaveFocus());

    await act(() => router.navigate(1));

    await waitFor(() => expect(router.state.location.state).toBeNull());
    expect(queryDialog()).not.toBeInTheDocument();
  });

  it.each([
    ['그대로 두면 앞으로 가기로도 열리지 않는다', false],
    ['댓글의 신고 창을 새로 열었으면 그 창은 그대로 둔다', true],
  ])('응답을 기다리는 동안 창을 닫고 %s', async (_, reopensForComment) => {
    let release = () => {};
    const released = new Promise<void>((resolve) => {
      release = resolve;
    });
    const successSpy = vi.spyOn(toast, 'success');

    server.use(
      http.post('/report', async () => {
        await released;

        return MockEnvelopeUtil.unit();
      })
    );

    const { router } = renderScreen();

    await openDialog();
    await userEvent.click(radio(reasons.SPAM.label));
    await userEvent.click(submitButton());
    await act(() => router.navigate(-1));
    await waitFor(() => expect(queryDialog()).not.toBeInTheDocument());

    if (reopensForComment) {
      await openDialog('댓글 메뉴');
    }

    release();
    await waitFor(() => expect(successSpy).toHaveBeenCalled());

    if (reopensForComment) {
      expect(queryDialog()).toHaveAccessibleName('이 댓글을 신고할까요?');

      return;
    }

    await act(() => router.navigate(1));
    await waitFor(() => expect(router.state.location.state).toBeNull());
    expect(queryDialog()).not.toBeInTheDocument();
  });

  it('열린 칸인데 대상이 없으면(창을 연 채 새로고침) 빈 창을 띄우지 않고 칸을 닫는다', async () => {
    const { router } = renderScreen(mockAccount, [
      { pathname: '/' },
      { pathname: '/', state: { [REPORT_DIALOG_KEY]: true } },
    ]);

    await waitFor(() => expect(router.state.location.state).toBeNull());
    expect(queryDialog()).not.toBeInTheDocument();
  });

  it('로그아웃한 뒤 앞으로 가기를 눌러도 창이 다시 열리지 않는다', async () => {
    const { router } = renderScreen();

    await openDialog();
    await act(() => router.navigate(-1));
    act(() => useAuthStore.setState({ isAuthenticated: false }));
    await act(() => router.navigate(1));

    await waitFor(() => expect(router.state.location.state).toBeNull());
    expect(queryDialog()).not.toBeInTheDocument();
  });

  describe('적은 설명이 있는데 닫으려 하면', () => {
    const closeConfirm = () => screen.queryByText(TEXTS.unsavedChanges.closeOverlay.message);

    async function renderWithGuard() {
      renderScreen(
        mockAccount,
        undefined,
        <>
          <Screen />
          <LeaveGuard />
        </>
      );
      await openDialog();
    }

    it('묻고, [계속 쓰기]면 글이 남고 [닫기]면 보내지 않고 닫는다', async () => {
      const sent = mockReports();

      await renderWithGuard();
      await userEvent.click(radio(reasons.OTHER.label));
      await userEvent.type(detailInput(), '옮겨 온 글이에요');
      await userEvent.click(screen.getByRole('button', { name: TEXTS.buttons.cancel }));
      expect(closeConfirm()).toBeInTheDocument();

      // 오른쪽 위 X도 취소와 같은 이름으로 읽힌다(GlobalAlertDialogs.tsx의 closeLabel) - 앞의 것이 글자가 보이는 버튼이다
      await userEvent.click(screen.getAllByRole('button', { name: '계속 쓰기' })[0]!);
      expect(detailInput()).toHaveValue('옮겨 온 글이에요');

      await userEvent.keyboard('{Escape}');
      await userEvent.click(screen.getByRole('button', { name: '닫기' }));
      await waitFor(() => expect(queryDialog()).not.toBeInTheDocument());
      expect(sent).toEqual([]);
    });

    it('이유만 골랐으면 묻지 않는다', async () => {
      await renderWithGuard();
      await userEvent.click(radio(reasons.SPAM.label));
      await userEvent.click(screen.getByRole('button', { name: TEXTS.buttons.cancel }));

      await waitFor(() => expect(queryDialog()).not.toBeInTheDocument());
      expect(closeConfirm()).not.toBeInTheDocument();
    });

    it('신고를 보내면 묻지 않고 닫는다', async () => {
      const sent = mockReports();

      await renderWithGuard();
      await userEvent.click(radio(reasons.OTHER.label));
      await userEvent.type(detailInput(), '옮겨 온 글이에요');
      await userEvent.click(submitButton());

      await waitFor(() => expect(queryDialog()).not.toBeInTheDocument());
      expect(closeConfirm()).not.toBeInTheDocument();
      expect(sent).toHaveLength(1);
    });
  });
});
