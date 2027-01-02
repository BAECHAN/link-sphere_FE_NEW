import { describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import {
  createBackClosableOverlayState,
  type BackClosableOverlayKey,
} from '@/shared/config/back-closable-overlay';
import {
  useBackClosableOverlay,
  useBackClosableOverlayOpen,
} from '@/shared/hooks/useBackClosableOverlay';
import { useUnsavedChangesGuard } from '@/shared/hooks/useUnsavedChangesGuard';
import { OverlayEntry } from '@/shared/lib/router/overlay-entry';
import { RouterEvents } from '@/shared/lib/router/router-events';
import { useAuthStore } from '@/shared/store/auth.store';
import { RouteAlertDialogs } from '@/shared/ui/elements/dialog/alert-dialog/RouteAlertDialogs';
import { act, fireEvent, renderWithDataRouter, screen, waitFor } from '@/test/utils';
import {
  getOpenAlertDialogId,
  useAlertDialogStore,
} from '@baechan/ui/elements/dialog/alert-dialog/alertDialog.store';

// 창이 겹칠 때의 정책(docs/DECISIONS.md 2026-12-31): 창은 하나만 열리고 확인창만 그 위에 뜬다.
// 기대값은 구현(등록부)을 읽지 않고 사용자가 정한 정책을 여기 따로 적는다 - 등록부를 잘못 고치면 어긋난다.
const WHEN_ANOTHER_OPENS = {
  bookmarkFolderDialogOpen: 'replace',
  postMemoDialogOpen: 'keep',
  appealDialogOpen: 'keep',
  reportDialogOpen: 'keep',
  postCreateBookmarkFolderOpen: 'replace',
  bookmarkFolderNameSheetOpen: 'keep',
  sidebarOpen: 'replace',
  loginDialogOpen: 'keep',
  imageViewerOpen: 'replace',
  shortcutDialogOpen: 'replace',
  mobileSearchOpen: 'replace',
} as const satisfies Record<BackClosableOverlayKey, 'replace' | 'keep'>;

const KEYS = Object.keys(WHEN_ANOTHER_OPENS) as BackClosableOverlayKey[];
const PAIRS = KEYS.flatMap((first) => KEYS.map((second) => ({ first, second })));

// 앞에 다른 페이지를 한 칸 둔다 - 칸이 둘로 늘었거나 뒤로가 한 번 더 나가면 위치로 드러난다
const ENTRIES_WITH_PREVIOUS_PAGE = ['/feed', '/post/1'];

function Overlay({ overlayKey }: { overlayKey: BackClosableOverlayKey }) {
  const { isOpen, open, close } = useBackClosableOverlay(overlayKey);

  return (
    <>
      {isOpen && <span data-testid="open-overlay">{overlayKey}</span>}
      <button type="button" onClick={() => open()}>{`open ${overlayKey}`}</button>
      <button type="button" onClick={close}>{`close ${overlayKey}`}</button>
    </>
  );
}

// 확인창이 떠 있으면 바깥 버튼은 역할 검색에 잡히지 않아 글자로 찾는다. 확인창이 떠 있는 동안의 열기는 사용자가 누른 것이
// 아니라 앱이 여는 것(로그인 만료 등)이다
function press(name: string) {
  fireEvent.click(screen.getByText(name));
}

function getOpenOverlays() {
  return screen.queryAllByTestId('open-overlay').map((element) => element.textContent);
}

function Guard() {
  useUnsavedChangesGuard();

  return <RouteAlertDialogs />;
}

function openConfirm(onCancel = vi.fn()) {
  act(() => {
    useAlertDialogStore.getState().openConfirm({ message: '정말 삭제할까요?', onCancel });
  });

  return onCancel;
}

function renderOverlays(keys: BackClosableOverlayKey[]) {
  useAuthStore.setState({ isAuthenticated: true });

  return renderWithDataRouter(
    <>
      {keys.map((key) => (
        <Overlay key={key} overlayKey={key} />
      ))}
      <Guard />
    </>,
    { wrapperOptions: { initialEntries: ENTRIES_WITH_PREVIOUS_PAGE } }
  );
}

describe('창이 열린 채 다른 창을 열면', () => {
  it.each(PAIRS)('$first 위에서 $second', async ({ first, second }) => {
    const { router } = renderOverlays(KEYS);
    const expected = WHEN_ANOTHER_OPENS[first] === 'keep' ? first : second;

    press(`open ${first}`);
    press(`open ${second}`);

    expect(getOpenOverlays()).toEqual([expected]);

    // 칸이 하나뿐이라, 뒤로 한 번에 모든 창이 닫히고 페이지는 그대로다
    await act(() => router.navigate(-1));

    expect(getOpenOverlays()).toEqual([]);
    expect(router.state.location).toMatchObject({ pathname: '/post/1', state: null });
  });
});

// 로그인 만료 창은 사용자가 누르지 않아도 떠야 한다 - 쓰는 창이 열려 있어도 바꿔 연다
describe('반드시 떠야 하는 창을 열면', () => {
  it.each(KEYS)('%s이 열려 있어도 칸 하나로 연다', async (first) => {
    const { router } = renderOverlays(KEYS);

    press(`open ${first}`);
    act(() => {
      OverlayEntry.openRequired('loginDialogOpen', {
        state: createBackClosableOverlayState('loginDialogOpen'),
      });
    });

    expect(getOpenOverlays()).toEqual(['loginDialogOpen']);

    await act(() => router.navigate(-1));

    expect(getOpenOverlays()).toEqual([]);
    expect(router.state.location).toMatchObject({ pathname: '/post/1', state: null });
  });
});

// 창이 보여 줄 대상은 onAccept에서 넣는다 - 무시된 열기가 부르면 쓰던 메모 창의 글이 다른 글로 바뀐다
describe('열기에 넘긴 onAccept', () => {
  function OpenWithTarget({ onAccept }: { onAccept: () => void }) {
    const open = useBackClosableOverlayOpen('postMemoDialogOpen');

    return (
      <button type="button" onClick={() => open({ onAccept })}>
        open with target
      </button>
    );
  }

  function renderWithTarget(onAccept: () => void) {
    renderWithDataRouter(
      <>
        <Overlay overlayKey="postMemoDialogOpen" />
        <Overlay overlayKey="reportDialogOpen" />
        <OpenWithTarget onAccept={onAccept} />
      </>
    );
  }

  it('열리면 한 번 부르고, 같은 창이 이미 열려 있으면 부르지 않는다', () => {
    const onAccept = vi.fn();

    renderWithTarget(onAccept);
    press('open with target');
    press('open with target');

    expect(getOpenOverlays()).toEqual(['postMemoDialogOpen']);
    expect(onAccept).toHaveBeenCalledTimes(1);
  });

  it('쓰는 창 때문에 무시되면 부르지 않는다', () => {
    const onAccept = vi.fn();

    renderWithTarget(onAccept);
    press('open reportDialogOpen');
    press('open with target');

    expect(getOpenOverlays()).toEqual(['reportDialogOpen']);
    expect(onAccept).not.toHaveBeenCalled();
  });
});

describe('확인창이 떠 있을 때', () => {
  it.each(KEYS)('%s을 열면 확인창을 취소로 닫고 연다', async (key) => {
    renderOverlays(KEYS);
    const onCancel = openConfirm();

    press(`open ${key}`);

    await waitFor(() => expect(getOpenOverlays()).toEqual([key]));
    expect(getOpenAlertDialogId()).toBeNull();
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('쓰는 창 때문에 무시될 열기는 확인창을 닫지 않는다', () => {
    renderOverlays(KEYS);

    press('open postMemoDialogOpen');
    const onCancel = openConfirm();

    press('open bookmarkFolderDialogOpen');

    expect(getOpenOverlays()).toEqual(['postMemoDialogOpen']);
    expect(getOpenAlertDialogId()).not.toBeNull();
    expect(onCancel).not.toHaveBeenCalled();
  });

  it('뒤로가기는 확인창만 닫고, 그 뒤 창을 닫을 수 있다', async () => {
    // 확인창에 막힌 닫기를 "이미 뒤로를 보냈다"로 기억해 두면 그 창을 다시는 닫지 못한다
    const { router } = renderOverlays(KEYS);

    press('open postMemoDialogOpen');
    openConfirm();
    press('close postMemoDialogOpen');

    await waitFor(() => expect(getOpenAlertDialogId()).toBeNull());
    expect(getOpenOverlays()).toEqual(['postMemoDialogOpen']);

    press('close postMemoDialogOpen');

    await waitFor(() => expect(getOpenOverlays()).toEqual([]));
    expect(router.state.location.pathname).toBe('/post/1');
  });
});

describe('창을 그릴 코드가 늦게 올 때', () => {
  const LATE_KEY = 'imageViewerOpen';
  const READY_KEY = 'bookmarkFolderDialogOpen';

  function renderLateOverlay() {
    useAuthStore.setState({ isAuthenticated: true });

    function LateOverlay() {
      const [hasArrived, setHasArrived] = useState(false);
      const open = useBackClosableOverlayOpen(LATE_KEY);

      return (
        <>
          <button type="button" onClick={() => open()}>
            open late
          </button>
          <button type="button" onClick={() => setHasArrived(true)}>
            arrive
          </button>
          {hasArrived && <Overlay overlayKey={LATE_KEY} />}
        </>
      );
    }

    return renderWithDataRouter(
      <>
        <LateOverlay />
        <Overlay overlayKey={READY_KEY} />
        <Guard />
      </>,
      { wrapperOptions: { initialEntries: ENTRIES_WITH_PREVIOUS_PAGE } }
    );
  }

  it('기다리는 동안 아무 일도 없으면 도착했을 때 열린다 - 여러 번 눌러도 칸은 하나다', async () => {
    const { router } = renderLateOverlay();

    press('open late');
    press('open late');
    press('arrive');

    expect(getOpenOverlays()).toEqual([LATE_KEY]);

    await act(() => router.navigate(-1));

    expect(getOpenOverlays()).toEqual([]);
    expect(router.state.location.pathname).toBe('/post/1');
  });

  it('그 사이 다른 창을 열었으면 도착해도, 그 창을 닫아도 열리지 않는다', async () => {
    renderLateOverlay();

    press('open late');
    press(`open ${READY_KEY}`);
    press('arrive');

    expect(getOpenOverlays()).toEqual([READY_KEY]);

    press(`close ${READY_KEY}`);

    await waitFor(() => expect(getOpenOverlays()).toEqual([]));
  });

  it('그 사이 확인창이 떴으면 확인창을 덮지 않는다', () => {
    renderLateOverlay();

    press('open late');
    openConfirm();
    press('arrive');

    expect(getOpenOverlays()).toEqual([]);
    expect(getOpenAlertDialogId()).not.toBeNull();
  });

  it('그 사이 다른 화면으로 갔으면 열리지 않는다', async () => {
    const { router } = renderLateOverlay();

    press('open late');
    await act(() => router.navigate('/bookmark'));
    press('arrive');

    expect(getOpenOverlays()).toEqual([]);

    await act(() => router.navigate(-1));

    expect(getOpenOverlays()).toEqual([]);
  });

  it('칸이 먼저 들어간 쓰는 창은 아직 안 그려졌어도 지킨다', async () => {
    // 비로그인으로 보호 화면에 들어가면 ProtectedRoute가 로그인 창의 칸을 넣어 피드로 보낸다 - 창 코드보다 먼저다
    const { router } = renderOverlays([READY_KEY]);

    await act(() =>
      router.navigate('/post', { state: createBackClosableOverlayState('loginDialogOpen') })
    );
    press(`open ${READY_KEY}`);

    expect(getOpenOverlays()).toEqual([]);
    expect(OverlayEntry.isOpen('loginDialogOpen')).toBe(true);
  });
});

// 쓰는 창에 글을 쓰다 로그인이 풀렸을 때(docs/DECISIONS.md 2026-12-31). 되살릴 창은 사용자가 정한 셋뿐이다
describe('로그인이 풀려 로그인 창에 자리를 내줬을 때', () => {
  const REOPENS: BackClosableOverlayKey[] = [
    'postMemoDialogOpen',
    'appealDialogOpen',
    'reportDialogOpen',
  ];

  /** 창을 열어 둔 채 로그인이 풀렸다(AuthUtil이 하는 순서대로) */
  function loseSignInWhileOpen(key: BackClosableOverlayKey) {
    press(`open ${key}`);
    act(() => {
      OverlayEntry.holdForSignIn();
      useAuthStore.setState({ isAuthenticated: false });
      OverlayEntry.openRequired('loginDialogOpen', {
        state: createBackClosableOverlayState('loginDialogOpen'),
      });
    });
  }

  async function closeSignInDialog() {
    press('close loginDialogOpen');
    await waitFor(() => expect(getOpenOverlays()).toEqual([]));
  }

  const signIn = () => act(() => useAuthStore.setState({ isAuthenticated: true }));
  const reopen = () => act(() => OverlayEntry.reopenHeld());

  it.each(KEYS)('%s은 정한 셋일 때만 다시 열린다', async (key) => {
    renderOverlays(KEYS);
    loseSignInWhileOpen(key);

    expect(getOpenOverlays()).toEqual(['loginDialogOpen']);

    signIn();
    await closeSignInDialog();
    reopen();

    expect(getOpenOverlays()).toEqual(REOPENS.includes(key) ? [key] : []);
  });

  it('다시 열린 창도 칸 하나라, 뒤로 한 번에 닫히고 또 열리지 않는다', async () => {
    const { router } = renderOverlays(KEYS);

    loseSignInWhileOpen('postMemoDialogOpen');
    signIn();
    await closeSignInDialog();
    reopen();
    await act(() => router.navigate(-1));
    reopen();

    expect(getOpenOverlays()).toEqual([]);
    expect(router.state.location).toMatchObject({ pathname: '/post/1', state: null });
  });

  it('다시 로그인한 뒤 되살아나기 전에 누른 다른 창은 무시한다', async () => {
    renderOverlays(KEYS);
    loseSignInWhileOpen('postMemoDialogOpen');
    signIn();
    await closeSignInDialog();

    press('open bookmarkFolderDialogOpen');

    expect(getOpenOverlays()).toEqual([]);

    reopen();

    expect(getOpenOverlays()).toEqual(['postMemoDialogOpen']);
  });

  it('로그인하지 않고 머무는 동안에는 다른 창을 열 수 있다', async () => {
    renderOverlays(KEYS);
    loseSignInWhileOpen('postMemoDialogOpen');
    await closeSignInDialog();

    press('open imageViewerOpen');

    expect(getOpenOverlays()).toEqual(['imageViewerOpen']);
  });

  it('다른 화면으로 떠나면 다시 열리지 않는다', async () => {
    const { router } = renderOverlays(KEYS);

    loseSignInWhileOpen('postMemoDialogOpen');
    await closeSignInDialog();
    await act(() => router.navigate('/bookmark'));
    signIn();
    reopen();

    expect(getOpenOverlays()).toEqual([]);
  });

  it('요청을 보낸 창이면 성공했을 때 버리고, 그 뒤에 새로 연 창이면 남긴다', async () => {
    renderOverlays(KEYS);
    press('open postMemoDialogOpen');

    const firstEntry = RouterEvents.getLocation();

    press('close postMemoDialogOpen');
    await waitFor(() => expect(getOpenOverlays()).toEqual([]));
    loseSignInWhileOpen('postMemoDialogOpen');
    signIn();
    await closeSignInDialog();

    act(() => OverlayEntry.dropHeldSentFrom(firstEntry));
    reopen();

    expect(getOpenOverlays()).toEqual(['postMemoDialogOpen']);

    const secondEntry = RouterEvents.getLocation();

    act(() => {
      OverlayEntry.holdForSignIn();
      OverlayEntry.openRequired('loginDialogOpen', {
        state: createBackClosableOverlayState('loginDialogOpen'),
      });
    });
    await closeSignInDialog();
    act(() => OverlayEntry.dropHeldSentFrom(secondEntry));
    reopen();

    expect(getOpenOverlays()).toEqual([]);
  });

  it('로그인 창이 뜨기 전에 창을 닫았으면 다시 열리지 않는다', async () => {
    // 로그인 창을 그릴 코드가 아직 오지 않았다
    renderOverlays(KEYS.filter((key) => key !== 'loginDialogOpen'));
    loseSignInWhileOpen('postMemoDialogOpen');

    expect(getOpenOverlays()).toEqual(['postMemoDialogOpen']);

    press('close postMemoDialogOpen');
    await waitFor(() => expect(getOpenOverlays()).toEqual([]));
    signIn();
    reopen();

    expect(getOpenOverlays()).toEqual([]);
  });
});
