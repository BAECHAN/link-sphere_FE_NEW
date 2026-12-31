import { describe, it, expect, beforeEach, vi } from 'vitest';
import { act, fireEvent, render, renderWithDataRouter, screen, waitFor } from '@/test/utils';
import { Outlet, RouterProvider, createMemoryRouter } from 'react-router-dom';
import { createBackClosableOverlayState } from '@/shared/config/back-closable-overlay';
import { useBackClosableOverlay } from '@/shared/hooks/useBackClosableOverlay';
import { useUnsavedChangesGuard } from '@/shared/hooks/useUnsavedChangesGuard';
import { useUnsavedChanges } from '@/shared/hooks/useUnsavedChanges';
import { OverlayEntry } from '@/shared/lib/router/overlay-entry';
import { clearUnsavedChanges, useUnsavedChangesStore } from '@/shared/store/unsavedChanges.store';
import {
  getOpenAlertDialogId,
  useAlertDialogStore,
} from '@baechan/ui/elements/dialog/alert-dialog/alertDialog.store';
import { RouteAlertDialogs } from '@/shared/ui/elements/dialog/alert-dialog/RouteAlertDialogs';
import { useAuthStore } from '@/shared/store/auth.store';
import { TEXTS } from '@/shared/config/texts';

// 열린 직후의 클릭을 삼키는 가드(400ms)를 끈다 - 가드는 alert-dialog.test.tsx가 본다
vi.mock('@baechan/ui/lib/hooks/useOpenClickGuard', () => ({
  useOpenClickGuard: () => () => false,
}));

// useBlocker는 데이터 라우터에서만 동작한다 - renderWithProviders(MemoryRouter) 대신
// createMemoryRouter로 앱(RootLayout)처럼 가드와 RouteAlertDialogs를 함께 띄운다.

function GuardLayout() {
  useUnsavedChangesGuard();

  return (
    <>
      <Outlet />
      <RouteAlertDialogs />
    </>
  );
}

function TwoDirtyForms() {
  useUnsavedChanges('form-a', true);
  useUnsavedChanges('form-b', true);

  return <div data-testid="form" />;
}

function renderGuard() {
  const router = createMemoryRouter(
    [
      {
        element: <GuardLayout />,
        children: [
          { path: '/form', element: <TwoDirtyForms /> },
          { path: '/other', element: <div data-testid="other" /> },
        ],
      },
    ],
    { initialEntries: ['/form'] }
  );

  render(<RouterProvider router={router} future={{ v7_startTransition: true }} />);

  return router;
}

describe('useUnsavedChangesGuard', () => {
  beforeEach(() => {
    useAlertDialogStore.setState({ dialogs: [] });
    useUnsavedChangesStore.setState({ dirtyKeys: new Set(), pendingSubmits: new Map() });
    useAuthStore.getState().setAuth('test-access-token');
  });

  const PENDING_TEXTS = TEXTS.unsavedChanges.pending.postCreate;

  function markPending() {
    act(() => {
      useUnsavedChangesStore.getState().markPending('form-a', PENDING_TEXTS);
    });
  }

  function markSettled() {
    act(() => {
      useUnsavedChangesStore.getState().markSettled('form-a');
    });
  }

  it('응답을 기다리는 폼이 있으면 그 폼이 등록한 문구로 확인창을 띄운다', async () => {
    const router = renderGuard();

    markPending();

    await act(async () => {
      await router.navigate('/other');
    });

    expect(
      await screen.findByRole('alertdialog', { name: PENDING_TEXTS.title })
    ).toBeInTheDocument();
    expect(screen.getByText(PENDING_TEXTS.message)).toBeInTheDocument();
  });

  it('응답을 기다리는 중에 띄운 확인창은 작성 중인 폼이 남아 있어도 응답이 오면 닫고 막혔던 이동은 취소한다', async () => {
    const router = renderGuard();

    markPending();

    await act(async () => {
      await router.navigate('/other');
    });

    await screen.findByRole('alertdialog', { name: PENDING_TEXTS.title });

    // 실패한 경우처럼 입력(dirty)은 그대로인 채 응답만 왔다
    markSettled();

    expect(getOpenAlertDialogId()).toBeNull();
    expect(router.state.location.pathname).toBe('/form');

    // 이제 응답을 기다리지 않으니 다시 떠나려 하면 평소 확인창이 뜬다
    await act(async () => {
      await router.navigate('/other');
    });

    expect(
      await screen.findByRole('alertdialog', { name: TEXTS.unsavedChanges.title })
    ).toBeInTheDocument();
  });

  it('응답을 기다리지 않을 때 띄운 확인창은 다른 요청이 시작·끝나도 닫지 않는다', async () => {
    const router = renderGuard();

    await act(async () => {
      await router.navigate('/other');
    });

    await screen.findByRole('alertdialog', { name: TEXTS.unsavedChanges.title });

    markPending();
    markSettled();

    expect(getOpenAlertDialogId()).not.toBeNull();
    expect(router.state.location.pathname).toBe('/form');
  });

  it('이탈 확인창이 떠 있는 동안 작성 중인 폼이 모두 해제되면 확인창을 닫고 막혔던 이동은 취소한다', async () => {
    const router = renderGuard();

    await act(async () => {
      await router.navigate('/other');
    });

    expect(
      await screen.findByRole('alertdialog', { name: TEXTS.unsavedChanges.title })
    ).toBeInTheDocument();

    // 아직 다른 폼에 작성 중인 내용이 남아 있으면 확인창의 전제가 그대로라 닫지 않는다
    act(() => {
      clearUnsavedChanges('form-a');
    });

    expect(getOpenAlertDialogId()).not.toBeNull();

    act(() => {
      clearUnsavedChanges('form-b');
    });

    expect(getOpenAlertDialogId()).toBeNull();
    expect(router.state.location.pathname).toBe('/form');

    // 막혔던 이동이 취소(reset)됐으니 다시 이동하면 그대로 통과한다
    await act(async () => {
      await router.navigate('/other');
    });

    expect(router.state.location.pathname).toBe('/other');
    expect(screen.getByTestId('other')).toBeInTheDocument();
  });

  it('작성 중이어도 같은 화면 안의 해시 이동은 막지 않는다 - 댓글의 우리 글 링크가 지금 글의 #comment-…를 가리킬 때', async () => {
    const router = renderGuard();

    await act(async () => {
      await router.navigate('/form#comment-1', { replace: true, preventScrollReset: true });
    });

    expect(router.state.location.pathname).toBe('/form');
    expect(router.state.location.hash).toBe('#comment-1');
    expect(getOpenAlertDialogId()).toBeNull();
  });
});

describe('useUnsavedChangesGuard — 로그인이 풀린 상태', () => {
  beforeEach(() => {
    useAlertDialogStore.setState({ dialogs: [] });
    useUnsavedChangesStore.setState({ dirtyKeys: new Set(), pendingSubmits: new Map() });
  });

  it('로그인이 풀린 채 쓰던 화면에 둔 동안(signedOutInPlace)에는 평소처럼 이탈을 막는다', async () => {
    useAuthStore.getState().expireSession('/form');
    const router = renderGuard();

    await act(async () => {
      await router.navigate('/other');
    });

    expect(
      await screen.findByRole('alertdialog', { name: TEXTS.unsavedChanges.title })
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/form');
  });

  it('그 표시가 없는 로그아웃 상태면 지금처럼 막지 않는다 - 보호 화면의 강제 이동에 갇히지 않게', async () => {
    useAuthStore.getState().clearAuth();
    const router = renderGuard();

    await act(async () => {
      await router.navigate('/other');
    });

    expect(router.state.location.pathname).toBe('/other');
    expect(getOpenAlertDialogId()).toBeNull();
  });
});

// 쓴 글이 있는 창(메모, 신고, "다시 봐 달라고 하기")은 닫을 때도 묻는다(docs/DECISIONS.md 2026-12-31). 어느 창이 등록하는지는
// 각 창의 테스트가 보고, 여기서는 같은 주소 안의 이동을 어떻게 가르는지 본다
describe('useUnsavedChangesGuard — 쓴 글이 있는 창', () => {
  const CLOSE_TEXTS = TEXTS.unsavedChanges.closeOverlay;
  const OVERLAY_KEY = 'postMemoDialogOpen';

  beforeEach(() => {
    useAlertDialogStore.setState({ dialogs: [] });
    useUnsavedChangesStore.setState({ dirtyKeys: new Set(), pendingSubmits: new Map() });
    useAuthStore.getState().setAuth('test-access-token');
  });

  interface ScreenProps {
    hasText: boolean;
    hasDraftBehind: boolean;
  }

  function OverlayScreen({ hasText, hasDraftBehind }: ScreenProps) {
    const { isOpen, open, close } = useBackClosableOverlay(OVERLAY_KEY);
    const { isOpen: isLoginOpen } = useBackClosableOverlay('loginDialogOpen');

    useUnsavedChanges(OVERLAY_KEY, isOpen && hasText);
    useUnsavedChanges('comment-create', hasDraftBehind);
    useUnsavedChangesGuard();

    return (
      <>
        {isOpen && <span>메모 창</span>}
        {isLoginOpen && <span>로그인 창</span>}
        <button type="button" onClick={() => open()}>
          열기
        </button>
        <button type="button" onClick={close}>
          취소
        </button>
        <RouteAlertDialogs />
      </>
    );
  }

  function renderOpenedOverlay(props: Partial<ScreenProps> = {}) {
    const rendered = renderWithDataRouter(
      <OverlayScreen hasText hasDraftBehind={false} {...props} />,
      { wrapperOptions: { initialEntries: ['/feed', '/post'] } }
    );

    fireEvent.click(screen.getByText('열기'));
    expect(screen.getByText('메모 창')).toBeInTheDocument();

    return rendered;
  }

  const queryCloseConfirm = () => screen.queryByText(CLOSE_TEXTS.message);
  // 오른쪽 위 X도 취소와 같은 이름으로 읽힌다(GlobalAlertDialogs.tsx의 closeLabel) - 앞의 것이 글자가 보이는 버튼이다
  const answer = (name: string) => fireEvent.click(screen.getAllByRole('button', { name })[0]!);

  it('닫으려 하면 창을 닫을 때의 문구로 묻고, [계속 쓰기]면 창이 그대로 있다', async () => {
    renderOpenedOverlay();
    fireEvent.click(screen.getByText('취소'));

    expect(
      await screen.findByRole('alertdialog', { name: '작성 중인 내용이 있어요' })
    ).toHaveTextContent('창을 닫으면 입력한 내용이 사라져요. 그래도 닫을까요?');
    answer('계속 쓰기');

    expect(queryCloseConfirm()).not.toBeInTheDocument();
    expect(screen.getByText('메모 창')).toBeInTheDocument();

    // 한 번 막혔던 닫기가 창을 닫지 못하게 남지 않는다
    fireEvent.click(screen.getByText('취소'));
    expect(queryCloseConfirm()).toBeInTheDocument();
  });

  it('[닫기]면 창만 닫히고 페이지는 그대로다', async () => {
    const { router } = renderOpenedOverlay();

    await act(() => router.navigate(-1));
    answer('닫기');

    await waitFor(() => expect(screen.queryByText('메모 창')).not.toBeInTheDocument());
    expect(router.state.location).toMatchObject({ pathname: '/post', state: null });
  });

  it('쓴 글이 없으면 묻지 않고 닫는다 - 뒤 화면에 쓰던 댓글이 있어도 창을 닫아서는 사라지지 않는다', () => {
    renderOpenedOverlay({ hasText: false, hasDraftBehind: true });
    fireEvent.click(screen.getByText('취소'));

    expect(getOpenAlertDialogId()).toBeNull();
    expect(screen.queryByText('메모 창')).not.toBeInTheDocument();
  });

  it.each(['/other', '/post?folder=2'])(
    '창을 연 채 다른 화면(%s)으로 가려 하면 페이지를 떠날 때의 문구로 묻는다',
    async (to) => {
      const { router } = renderOpenedOverlay();

      await act(() => router.navigate(to));

      expect(screen.getByText(TEXTS.unsavedChanges.message)).toBeInTheDocument();
      expect(screen.getByText('메모 창')).toBeInTheDocument();
    }
  );

  it('로그인 창으로 바뀌는 이동은 막지 않는다 - 만료를 알리지 못하고 갇힌다', () => {
    renderOpenedOverlay();

    act(() => {
      OverlayEntry.openRequired('loginDialogOpen', {
        state: createBackClosableOverlayState('loginDialogOpen'),
      });
    });

    expect(getOpenAlertDialogId()).toBeNull();
    expect(screen.getByText('로그인 창')).toBeInTheDocument();
    expect(screen.queryByText('메모 창')).not.toBeInTheDocument();
  });

  it('확인창이 떠 있는 동안 창의 글이 저장되면, 뒤 화면에 쓰던 댓글이 있어도 확인창을 닫고 창도 닫힌다', () => {
    renderOpenedOverlay({ hasDraftBehind: true });
    fireEvent.click(screen.getByText('취소'));
    expect(queryCloseConfirm()).toBeInTheDocument();

    act(() => clearUnsavedChanges(OVERLAY_KEY));

    expect(getOpenAlertDialogId()).toBeNull();
    fireEvent.click(screen.getByText('취소'));
    expect(screen.queryByText('메모 창')).not.toBeInTheDocument();
  });
});
