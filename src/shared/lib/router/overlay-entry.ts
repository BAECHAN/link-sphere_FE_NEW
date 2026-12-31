import type { Location } from 'react-router-dom';
import {
  getOpenAlertDialogId,
  useAlertDialogStore,
} from '@baechan/ui/elements/dialog/alert-dialog/alertDialog.store';
import {
  BACK_CLOSABLE_OVERLAYS,
  // eslint-disable-next-line no-restricted-syntax -- 칸을 넣는 정책 모듈 자신이다
  createBackClosableOverlayState,
  type BackClosableOverlayKey,
} from '@/shared/config/back-closable-overlay';
import { NavigationService } from '@/shared/lib/router/navigation';
import { RouterEvents } from '@/shared/lib/router/router-events';
import { useAuthStore } from '@/shared/store/auth.store';
import { useHeldOverlayStore } from '@/shared/store/heldOverlay.store';

export interface OpenOverlayOptions {
  /**
   * 열기가 받아들여졌을 때 한 번 부른다. 창이 보여 줄 대상은 여기서 넣는다 - 먼저 넣으면 무시된 열기가 이미 열린 창의
   * 대상을 바꾼다
   */
  onAccept?: () => void;
  /** 받아들여졌지만 창을 그릴 코드를 기다리다 버려졌을 때 부른다. 로그인 뒤에 할 일처럼 남으면 안 되는 것을 비운다 */
  onDrop?: () => void;
}

interface OpenRequiredOverlayOptions extends OpenOverlayOptions {
  /** 칸에 실을 state. 열림 키가 들어 있어야 한다 */
  state: object;
}

interface PendingOpen {
  key: BackClosableOverlayKey;
  state: object;
  onDrop?: () => void;
  stopWatching: () => void;
}

const OVERLAY_KEYS = Object.keys(BACK_CLOSABLE_OVERLAYS) as BackClosableOverlayKey[];

// 창을 그리는 컴포넌트가 화면에 붙어 있는 창. 창 대부분은 코드를 늦게 받는다(RootLayout의 lazy). 같은 창을 쓰는
// 컴포넌트가 여럿일 수 있어(Sidebar) 수를 센다
const rendererCounts = new Map<BackClosableOverlayKey, number>();

// 창을 그릴 코드를 기다리는 열기. 창은 하나만 열리므로 마지막 하나만 기억한다
let pendingOpen: PendingOpen | null = null;

// 뒤로를 보낸 위치. navigate(-1)은 popstate를 거쳐 늦게 반영된다 - 그 사이 닫기가 한 번 더 불리면(Esc 조합 중
// keydown 중복, 같은 키를 닫는 컴포넌트가 둘) 뒤로가 두 번 나가 배경 페이지까지 넘어간다. 라우터가 앱에 하나라
// 모듈 변수 하나로 본다. location.key가 아니라 객체로 기억한다 - 앞으로 가기로 같은 칸에 돌아오면 key는 같아도
// 라우터가 위치 객체를 새로 만들어, 그 칸을 다시 닫을 수 있다
let backSentLocation: Location | null = null;

// 로그인을 기다리며 잠시 닫아 둔 창(heldOverlay.store)을 지켜보는 구독의 해제 함수
let stopWatchingHeld: (() => void) | null = null;

// 그 창이 열려 있던 칸. 같은 창을 닫았다 다시 열면 칸이 달라진다 - 앞서 열었던 창에서 보낸 요청과 구분한다
let heldEntry: Location | null = null;

function hasKey(location: Location | null, key: BackClosableOverlayKey) {
  return Boolean((location?.state as Record<string, boolean> | null)?.[key]);
}

function findOpenKey(location: Location | null) {
  return OVERLAY_KEYS.find((key) => hasKey(location, key)) ?? null;
}

function isRendered(key: BackClosableOverlayKey) {
  return (rendererCounts.get(key) ?? 0) > 0;
}

function shouldKeep(key: BackClosableOverlayKey) {
  return BACK_CLOSABLE_OVERLAYS[key].whenAnotherOpens === 'keep';
}

function shouldReopenAfterSignIn(key: BackClosableOverlayKey) {
  const policy = BACK_CLOSABLE_OVERLAYS[key];

  return policy.whenAnotherOpens === 'keep' && policy.whenSignInNeeded === 'reopen';
}

function getHeldKey() {
  return useHeldOverlayStore.getState().heldKey;
}

// 다시 로그인했고, 누구인지 확인되는 대로 쓰던 창이 다시 열린다. 이때 다른 창을 열면 쓰던 창과 다투거나 쓰던 글의 자리를
// 차지하므로, 쓰는 창이 이미 열린 것과 같이 본다
function isAboutToReopenHeld() {
  return getHeldKey() !== null && useAuthStore.getState().isAuthenticated;
}

function releaseHeld() {
  stopWatchingHeld?.();
  stopWatchingHeld = null;
  heldEntry = null;
  useHeldOverlayStore.getState().setHeldKey(null);
}

// 기다리기를 끝내는 이동 - 그 화면을 떠났거나, 창이 다시 열렸거나, 로그인 창이 뜨기도 전에 사용자가 창을 닫았다
function watchHeld(key: BackClosableOverlayKey, { pathname }: Location) {
  let hasGivenWay = false;

  return RouterEvents.onNavigate((location) => {
    if (hasKey(location, 'loginDialogOpen')) {
      hasGivenWay = true;
    }

    if (location.pathname !== pathname || hasKey(location, key) || !hasGivenWay) {
      releaseHeld();
    }
  });
}

function takePendingOpen() {
  const taken = pendingOpen;

  pendingOpen = null;
  taken?.stopWatching();

  return taken;
}

function dropPendingOpen() {
  takePendingOpen()?.onDrop?.();
}

// 확인창은 히스토리 칸이 없어 남겨 두면 새 창과 겹치고, 열려 있는 동안 이탈 가드가 새 창을 여는 이동까지 막는다
// (useUnsavedChangesGuard.ts)
function cancelOpenAlertDialogs() {
  for (let id = getOpenAlertDialogId(); id; id = getOpenAlertDialogId()) {
    useAlertDialogStore.getState().cancelAlertDialog(id);
  }
}

function insertEntry(state: object) {
  const location = RouterEvents.getLocation();

  if (!location) {
    return;
  }

  // preventScrollReset 없으면 <ScrollRestoration/>이 이 이동을 새 페이지로 보고
  // window.scrollTo(0, 0)을 실행해 배경 스크롤이 최상단으로 튄다.
  NavigationService.navigate(`${location.pathname}${location.search}`, {
    state,
    preventScrollReset: true,
    // 앞 창의 칸을 남기면 새 창을 닫거나 떠났다 돌아왔을 때 앞 창이 다시 열린다
    replace: findOpenKey(location) !== null,
  });
}

// 칸을 먼저 넣고 기다리면, 그 사이 뜬 확인창이나 다른 창 위로 이 창이 뒤늦게 나온다
function waitForRenderer(key: BackClosableOverlayKey, state: object, onDrop?: () => void) {
  const stopWatchingNavigation = RouterEvents.onNavigate(dropPendingOpen);
  const stopWatchingAlertDialogs = useAlertDialogStore.subscribe(() => {
    if (getOpenAlertDialogId()) {
      dropPendingOpen();
    }
  });

  pendingOpen = {
    key,
    state,
    onDrop,
    stopWatching: () => {
      stopWatchingNavigation();
      stopWatchingAlertDialogs();
    },
  };
}

function accept(key: BackClosableOverlayKey, state: object, options: OpenOverlayOptions) {
  dropPendingOpen();
  cancelOpenAlertDialogs();
  options.onAccept?.();

  if (!isRendered(key)) {
    waitForRenderer(key, state, options.onDrop);

    return;
  }

  insertEntry(state);
}

/**
 * 뒤로가기로 닫히는 오버레이의 히스토리 칸을 넣고 빼는 곳. 겹칠 때의 정책(등록부의 `whenAnotherOpens`)을 여기서만
 * 판단한다 - 여는 버튼마다 판단하면 빠진 버튼에서 창이 두 개 쌓인다. React 컴포넌트는 useBackClosableOverlay로 쓰고,
 * 훅을 쓸 수 없는 자리(AuthUtil, MarkdownContent)만 직접 부른다.
 *
 * 위치는 React가 커밋한 위치가 아니라 라우터가 이미 가 있는 위치(RouterEvents)로 본다 - 커밋된 위치는 페이지를 다 그린
 * 뒤에야 바뀌어 그 전의 두 번째 탭이 지나간다.
 */
export const OverlayEntry = {
  isOpen(key: BackClosableOverlayKey) {
    return hasKey(RouterEvents.getLocation(), key);
  },

  /** 이 위치의 칸에 열려 있는 창. 이탈 가드가 떠나는 위치와 가려는 위치를 견줄 때 쓴다 */
  getOpenKey(location: Location) {
    return findOpenKey(location);
  },

  /**
   * 다른 화면으로 떠날 때 navigate에 넘길 옵션. 창이 열려 있으면 그 칸을 바꿔 떠난다 - 남기면 뒤로 왔을 때 창이 다시
   * 열린다. 창 위에 떠 있는 토스트, 창에 가리지 않는 하단 탭처럼 창이 열린 채 누를 수 있는 곳에서 쓴다. 링크(<Link>)는
   * useLeavingLinkReplace를 쓴다
   */
  getLeaveOptions() {
    return { replace: findOpenKey(RouterEvents.getLocation()) !== null };
  },

  /** 창을 그릴 코드를 기다리는 중인지 - 곧 열리지만 아직 칸은 없다 */
  isWaitingToOpen(key: BackClosableOverlayKey) {
    return pendingOpen?.key === key;
  },

  /** 사용자가 눌러서 여는 창. 같은 창이 이미 열렸거나 쓰는 창이 열려 있으면 무시한다 */
  open(key: BackClosableOverlayKey, options: OpenOverlayOptions = {}) {
    const location = RouterEvents.getLocation();
    const openKey = findOpenKey(location);

    if (!location || openKey === key || (openKey && shouldKeep(openKey)) || isAboutToReopenHeld()) {
      return;
    }

    accept(key, createBackClosableOverlayState(key), options);
  },

  /**
   * 사용자가 누르지 않아도 떠야 하는 창(로그인 만료). 쓰는 창도 바꿔 열고, 이미 열려 있으면 칸의 state만 바꾼다
   */
  openRequired(key: BackClosableOverlayKey, { state, ...options }: OpenRequiredOverlayOptions) {
    accept(key, state, options);
  },

  /**
   * 로그인이 풀려 로그인 창을 열기 전에 부른다. 지금 열린 창이 되살릴 창이면(등록부의 `whenSignInNeeded`) 다시 로그인할
   * 때까지 쓰던 글을 들고 있는다. 로그인 정보를 비우기 전에 불러야 한다 - 먼저 비우면 창이 글을 지운다
   * (useForgetOverlayWhenSignedOut)
   */
  holdForSignIn() {
    const location = RouterEvents.getLocation();
    const openKey = findOpenKey(location);

    if (!location || !openKey || !shouldReopenAfterSignIn(openKey)) {
      return;
    }

    releaseHeld();
    useHeldOverlayStore.getState().setHeldKey(openKey);
    stopWatchingHeld = watchHeld(openKey, location);
    heldEntry = location;
  },

  /** 들고 있던 창을 다시 연다. 같은 회원인지는 부르는 쪽이 확인한다(useRestoreOverlayAfterSignIn) */
  reopenHeld() {
    const key = getHeldKey();

    if (!key) {
      return;
    }

    // 로그인 창이 뜨기 전에 다른 탭의 로그인을 받아들였다 - 창이 닫힌 적이 없다
    if (hasKey(RouterEvents.getLocation(), key)) {
      releaseHeld();

      return;
    }

    accept(key, createBackClosableOverlayState(key), {});
  },

  /** 들고 있던 창을 되살리지 않는다 */
  dropHeld() {
    releaseHeld();
  },

  /**
   * 이 칸에서 보낸 요청이 성공했다. 그 칸의 창을 들고 있었으면 되살릴 것이 없다. 그 뒤에 새로 열어 쓰던 창이면 그대로 둔다
   */
  dropHeldSentFrom(entry: Location | null) {
    if (entry && heldEntry === entry) {
      releaseHeld();
    }
  },

  /** 뒤로를 보내도 되는지. 된다고 답하면 보낸 것으로 기억한다 */
  claimClose(key: BackClosableOverlayKey) {
    const location = RouterEvents.getLocation();

    // 이미 닫혀 있는데 back하면 이 칸이 없어 실제 페이지를 떠나므로 반드시 가드한다
    if (!location || !hasKey(location, key) || backSentLocation === location) {
      return false;
    }

    backSentLocation = location;

    return true;
  },

  /** 보낸 뒤로가 이탈 가드에 막혔다 - 칸이 그대로 남았으니 다시 닫을 수 있게 한다 */
  releaseBlockedClose() {
    backSentLocation = null;
  },

  /** 창을 그리는 컴포넌트가 화면에 붙었다. 기다리던 열기가 있으면 지금 연다. 반환값은 해제 함수 */
  registerRenderer(key: BackClosableOverlayKey) {
    rendererCounts.set(key, (rendererCounts.get(key) ?? 0) + 1);

    if (pendingOpen?.key === key) {
      insertEntry(takePendingOpen()!.state);
    }

    return () => {
      rendererCounts.set(key, (rendererCounts.get(key) ?? 1) - 1);
    };
  },
};

/** 테스트 격리용 - 기다리던 열기, 들고 있던 창, 붙어 있는 창의 기록을 비운다 */
export function resetOverlayEntry() {
  takePendingOpen();
  releaseHeld();
  rendererCounts.clear();
  backSentLocation = null;
}
