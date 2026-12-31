import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, screen, waitFor } from '@testing-library/react';
import { HttpResponse } from 'msw';
import { http } from '@/mocks/http';
import { server } from '@/mocks/server';
import { MockEnvelopeUtil } from '@/mocks/mock-envelope.util';
import { renderWithDataRouter, userEvent } from '@/test/utils';
import { POST_MEMO_MAX_LENGTH } from '@/entities/post/config/post.contract';
import { TEXTS } from '@/shared/config/texts';
import { useUnsavedChangesGuard } from '@/shared/hooks/useUnsavedChangesGuard';
import { useAuthStore } from '@/shared/store/auth.store';
import { RouteAlertDialogs } from '@/shared/ui/elements/dialog/alert-dialog/RouteAlertDialogs';
import {
  POST_MEMO_DIALOG_KEY,
  usePostMemoDialogStore,
} from '@/features/post/memo/hooks/postMemoDialog.store';
import { useOpenPostMemoDialog } from '@/features/post/memo/hooks/useOpenPostMemoDialog';
import { GlobalPostMemoDialog } from '@/features/post/memo/ui/GlobalPostMemoDialog';

// 열린 직후의 클릭을 삼키는 가드(400ms)를 끈다 - 가드는 dialog.test.tsx가 본다
vi.mock('@baechan/ui/lib/hooks/useOpenClickGuard', () => ({
  useOpenClickGuard: () => () => false,
}));

const POST_ID = 'post-a';
const MEMO = '부모님 생신 때 갈 곳';

/** 여는 버튼 - 카드의 상자·메뉴와 저장 안내가 부르는 것과 같은 훅을 쓴다 */
function Screen({ memo, showOpener = true }: { memo: string; showOpener?: boolean }) {
  const openPostMemoDialog = useOpenPostMemoDialog();

  return (
    <>
      {showOpener && (
        <button type="button" onClick={() => openPostMemoDialog({ postId: POST_ID, memo })}>
          열기
        </button>
      )}
      <div data-post-menu-id={POST_ID}>
        <button type="button" aria-haspopup="menu">
          메뉴
        </button>
      </div>
      <GlobalPostMemoDialog />
    </>
  );
}

/** 앱(RootLayout)처럼 이탈 가드와 확인창을 함께 띄운다 */
function LeaveGuard() {
  useUnsavedChangesGuard();

  return <RouteAlertDialogs />;
}

const queryDialog = () => screen.queryByRole('dialog', { name: TEXTS.post.memo.title });
const memoInput = () => screen.getByRole('textbox', { name: TEXTS.post.memo.title });
const closeConfirm = () => screen.queryByText(TEXTS.unsavedChanges.closeOverlay.message);
const saveButton = () => screen.getByRole('button', { name: TEXTS.post.memo.save });

async function renderOpened(memo = '') {
  const rendered = renderWithDataRouter(<Screen memo={memo} />);

  await userEvent.click(screen.getByRole('button', { name: '열기' }));
  await screen.findByRole('dialog', { name: TEXTS.post.memo.title });

  return rendered;
}

/** 저장 요청을 받아 적고, 서버처럼 앞뒤 공백을 떼고 돌려준다 */
function captureSavedMemos() {
  const saved: string[] = [];

  server.use(
    http.put('/post/{id}/memo', async ({ request }) => {
      const { memo } = await request.json();

      saved.push(memo);

      return MockEnvelopeUtil.json({ memo: memo.trim() || null });
    })
  );

  return saved;
}

describe('GlobalPostMemoDialog', () => {
  beforeEach(() => {
    useAuthStore.setState({ isAuthenticated: true });
  });

  afterEach(() => {
    usePostMemoDialogStore.setState({ target: null, openCount: 0, opener: null });
    useAuthStore.setState({ isAuthenticated: false });
  });

  it('적고 저장하면 그 글의 메모로 보내고 창을 닫는다', async () => {
    const saved = captureSavedMemos();

    await renderOpened();
    await userEvent.type(memoInput(), MEMO);
    await userEvent.click(saveButton());

    await waitFor(() => expect(queryDialog()).not.toBeInTheDocument());
    expect(saved).toEqual([MEMO]);
  });

  it('Enter는 저장하지 않고 줄을 바꾼다', async () => {
    const saved = captureSavedMemos();

    await renderOpened();
    await userEvent.type(memoInput(), '회식{Enter}예약');

    expect(memoInput()).toHaveValue('회식\n예약');
    expect(saved).toEqual([]);
  });

  it('적어 둔 메모가 채워지고, 비우고 저장하면 빈 글자를 보낸다(지우기)', async () => {
    const saved = captureSavedMemos();

    await renderOpened(MEMO);
    expect(memoInput()).toHaveValue(MEMO);

    await userEvent.clear(memoInput());
    await userEvent.click(saveButton());

    await waitFor(() => expect(queryDialog()).not.toBeInTheDocument());
    expect(saved).toEqual(['']);
  });

  it('바꾼 것이 없으면(앞뒤 공백만 더한 것 포함) 저장할 수 없다', async () => {
    await renderOpened(MEMO);
    expect(saveButton()).toBeDisabled();

    await userEvent.type(memoInput(), '  ');
    expect(saveButton()).toBeDisabled();

    await userEvent.type(memoInput(), '!');
    expect(saveButton()).toBeEnabled();
  });

  it('200자까지는 저장할 수 있고, 넘으면 이유를 보이며 저장할 수 없다', async () => {
    await renderOpened('가'.repeat(POST_MEMO_MAX_LENGTH - 1));

    await userEvent.type(memoInput(), '나');
    expect(saveButton()).toBeEnabled();

    await userEvent.type(memoInput(), '다');
    expect(
      await screen.findByText(TEXTS.validation.memoTooLong(POST_MEMO_MAX_LENGTH))
    ).toBeInTheDocument();
    expect(saveButton()).toBeDisabled();
  });

  it('저장에 실패하면 창과 적은 글이 남고 다시 저장할 수 있다', async () => {
    server.use(
      http.put('/post/{id}/memo', ({ response }) =>
        response.untyped(HttpResponse.json({ status: 500 }, { status: 500 }))
      )
    );

    await renderOpened();
    await userEvent.type(memoInput(), MEMO);
    await userEvent.click(saveButton());

    await waitFor(() => expect(saveButton()).toBeEnabled());
    expect(memoInput()).toHaveValue(MEMO);

    const saved = captureSavedMemos();

    await userEvent.click(saveButton());
    await waitFor(() => expect(queryDialog()).not.toBeInTheDocument());
    expect(saved).toEqual([MEMO]);
  });

  it('고친 글이 있으면 바깥을 눌러도 닫히지 않고, 없으면 닫힌다', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });

    await renderOpened();
    await user.type(memoInput(), MEMO);
    await user.click(document.body);
    expect(memoInput()).toHaveValue(MEMO);

    await user.clear(memoInput());
    await user.click(document.body);
    await waitFor(() => expect(queryDialog()).not.toBeInTheDocument());
  });

  it('취소하면 닫히고, 다시 열면 적던 글 없이 시작한다', async () => {
    await renderOpened();
    await userEvent.type(memoInput(), MEMO);
    await userEvent.click(screen.getByRole('button', { name: TEXTS.buttons.cancel }));
    await waitFor(() => expect(queryDialog()).not.toBeInTheDocument());

    await userEvent.click(screen.getByRole('button', { name: '열기' }));

    expect(await screen.findByRole('textbox', { name: TEXTS.post.memo.title })).toHaveValue('');
  });

  it('창이 떠 있을 때 저장 안내의 버튼을 눌러도 쓰던 글을 지우지 않는다', async () => {
    await renderOpened();
    await userEvent.type(memoInput(), MEMO);

    // 모달 밖이라 화면 읽기 프로그램에는 숨겨져 있지만, 저장 안내(토스트)는 창 위에 떠 있어 누를 수 있다
    act(() => screen.getByRole('button', { name: '열기', hidden: true }).click());

    expect(memoInput()).toHaveValue(MEMO);
  });

  it('저장한 뒤 앞으로 가기로 다시 열면 저장한 메모가 보인다', async () => {
    captureSavedMemos();

    const { router } = await renderOpened();

    await userEvent.type(memoInput(), ` ${MEMO} `);
    await userEvent.click(saveButton());
    await waitFor(() => expect(queryDialog()).not.toBeInTheDocument());

    await act(() => router.navigate(1));

    expect(queryDialog()).toBeInTheDocument();
    expect(usePostMemoDialogStore.getState().target).toEqual({ postId: POST_ID, memo: MEMO });
    expect(saveButton()).toBeDisabled();
  });

  it('열린 칸인데 대상이 없으면(창을 연 채 새로고침) 빈 창을 띄우지 않고 칸을 닫는다', async () => {
    const { router } = renderWithDataRouter(<Screen memo={MEMO} />, {
      wrapperOptions: {
        initialEntries: ['/', { pathname: '/', state: { [POST_MEMO_DIALOG_KEY]: true } }],
      },
    });

    await waitFor(() => expect(router.state.location.state).toBeNull());
    expect(queryDialog()).not.toBeInTheDocument();
  });

  it('로그아웃한 뒤 앞으로 가기를 눌러도 앞 회원의 메모가 보이지 않는다', async () => {
    const { router } = await renderOpened(MEMO);

    await act(() => router.navigate(-1));
    act(() => useAuthStore.setState({ isAuthenticated: false }));
    await act(() => router.navigate(1));

    await waitFor(() => expect(router.state.location.state).toBeNull());
    expect(screen.queryByDisplayValue(MEMO)).not.toBeInTheDocument();
  });

  it('응답을 기다리는 동안 닫고 다시 연 창은 늦은 응답이 닫지 않는다', async () => {
    let respond = () => {};
    const responded = new Promise<void>((resolve) => {
      respond = resolve;
    });

    server.use(
      http.put('/post/{id}/memo', async () => {
        await responded;

        return MockEnvelopeUtil.json({ memo: MEMO });
      })
    );

    const { router, queryClient } = await renderOpened();

    await userEvent.type(memoInput(), MEMO);
    await userEvent.click(saveButton());
    await waitFor(() => expect(queryClient.isMutating()).toBe(1));

    await act(() => router.navigate(-1));
    await userEvent.click(screen.getByRole('button', { name: '열기' }));
    expect(await screen.findByRole('dialog')).toBeInTheDocument();

    respond();
    await waitFor(() => expect(queryClient.isMutating()).toBe(0));

    expect(queryDialog()).toBeInTheDocument();
  });

  describe('닫은 뒤 초점', () => {
    it('연 요소가 남아 있으면 그리로 돌아간다', async () => {
      await renderOpened();
      await userEvent.keyboard('{Escape}');

      await waitFor(() => expect(screen.getByRole('button', { name: '열기' })).toHaveFocus());
    });

    it('연 요소가 사라졌으면(비워서 없어진 메모 상자, 닫힌 저장 안내) 그 글의 메뉴 버튼으로 간다', async () => {
      const { rerender } = await renderOpened();

      rerender(<Screen memo="" showOpener={false} />);
      await userEvent.keyboard('{Escape}');

      await waitFor(() => expect(screen.getByRole('button', { name: '메뉴' })).toHaveFocus());
    });
  });

  describe('쓴 글이 있는데 닫으려 하면', () => {
    async function renderWithGuard(memo = '') {
      renderWithDataRouter(
        <>
          <Screen memo={memo} />
          <LeaveGuard />
        </>
      );
      await userEvent.click(screen.getByRole('button', { name: '열기' }));
      await screen.findByRole('dialog', { name: TEXTS.post.memo.title });
    }

    it('묻고, [계속 쓰기]면 글이 남고 [닫기]면 저장하지 않고 닫는다', async () => {
      const saved = captureSavedMemos();

      await renderWithGuard();
      await userEvent.type(memoInput(), MEMO);
      await userEvent.keyboard('{Escape}');
      expect(closeConfirm()).toBeInTheDocument();

      // 오른쪽 위 X도 취소와 같은 이름으로 읽힌다(GlobalAlertDialogs.tsx의 closeLabel) - 앞의 것이 글자가 보이는 버튼이다
      await userEvent.click(screen.getAllByRole('button', { name: '계속 쓰기' })[0]!);
      expect(memoInput()).toHaveValue(MEMO);

      await userEvent.click(screen.getByRole('button', { name: TEXTS.buttons.cancel }));
      await userEvent.click(screen.getByRole('button', { name: '닫기' }));
      await waitFor(() => expect(queryDialog()).not.toBeInTheDocument());
      expect(saved).toEqual([]);
    });

    it('바꾼 것이 없으면(앞뒤 공백만 더한 것 포함) 묻지 않는다', async () => {
      await renderWithGuard(MEMO);
      await userEvent.type(memoInput(), '  ');
      await userEvent.click(screen.getByRole('button', { name: TEXTS.buttons.cancel }));

      await waitFor(() => expect(queryDialog()).not.toBeInTheDocument());
      expect(closeConfirm()).not.toBeInTheDocument();
    });

    it('저장하면 묻지 않고 닫는다', async () => {
      captureSavedMemos();
      await renderWithGuard();
      await userEvent.type(memoInput(), MEMO);
      await userEvent.click(saveButton());

      await waitFor(() => expect(queryDialog()).not.toBeInTheDocument());
      expect(closeConfirm()).not.toBeInTheDocument();
    });
  });
});
