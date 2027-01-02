/**
 * whenAnotherOpens - 이 오버레이가 열려 있는데 다른 오버레이를 열려고 할 때.
 * - `replace`: 이것을 닫고 새것을 연다(칸을 바꾼다)
 * - `keep`: 쓰던 글이 있을 수 있는 창이다 - 새것을 무시하고 이것을 그대로 둔다
 *
 * whenSignInNeeded - 쓰는 창이 열린 채 로그인이 풀려 로그인 창에 자리를 내줄 때.
 * - `reopen`: 쓰던 글을 들고 있다가, 같은 회원으로 다시 로그인하면 다시 연다
 * - `close`: 그대로 닫는다
 */
type OverlayPolicy =
  | { whenAnotherOpens: 'replace' }
  | { whenAnotherOpens: 'keep'; whenSignInNeeded: 'reopen' | 'close' };

/**
 * 뒤로가기로 닫히는 오버레이(시트·창)의 등록부. 오버레이는 한 번에 하나만 열리고, 확인창(useAlertDialog)만 그 위에
 * 뜬다(docs/DECISIONS.md 2026-12-31). 열림은 같은 주소의 히스토리 칸에 이 키를 실어 둔다
 * (shared/hooks/useBackClosableOverlay.ts). 키를 더하면서 겹칠 때의 정책을 빠뜨리거나, e2e/back-closable-overlay.cases.ts에
 * 그 오버레이의 사례를 적지 않으면 type-check가 실패한다 - 실제 뒤로가기로 검사하지 않은 오버레이가 들어오지 않게 한다
 * (docs/BACK-NAVIGATION.md).
 */
export const BACK_CLOSABLE_OVERLAYS = {
  /** 카드 북마크 버튼의 폴더 선택 창 */
  bookmarkFolderDialogOpen: { whenAnotherOpens: 'replace' },
  /** 카드 메뉴, 카드의 메모 상자, 북마크 저장 안내가 여는 메모 창 */
  postMemoDialogOpen: { whenAnotherOpens: 'keep', whenSignInNeeded: 'reopen' },
  /** 숨긴 내 글·댓글의 "다시 봐 달라고 하기" 창 */
  appealDialogOpen: { whenAnotherOpens: 'keep', whenSignInNeeded: 'reopen' },
  /** 남의 글·댓글의 신고 창 */
  reportDialogOpen: { whenAnotherOpens: 'keep', whenSignInNeeded: 'reopen' },
  /** 글 등록 폼의 폴더 선택 창 */
  postCreateBookmarkFolderOpen: { whenAnotherOpens: 'replace' },
  /** 폰 폴더 목록의 새 폴더·이름 바꾸기 창 */
  bookmarkFolderNameSheetOpen: { whenAnotherOpens: 'keep', whenSignInNeeded: 'close' },
  /** 폰의 왼쪽 메뉴 */
  sidebarOpen: { whenAnotherOpens: 'replace' },
  /** 로그인 창 */
  loginDialogOpen: { whenAnotherOpens: 'keep', whenSignInNeeded: 'close' },
  /** 이미지 확대 창 */
  imageViewerOpen: { whenAnotherOpens: 'replace' },
  /** 키보드 단축키 도움말 창 */
  shortcutDialogOpen: { whenAnotherOpens: 'replace' },
  /** 폰의 검색창 */
  mobileSearchOpen: { whenAnotherOpens: 'replace' },
} as const satisfies Record<string, OverlayPolicy>;

export type BackClosableOverlayKey = keyof typeof BACK_CLOSABLE_OVERLAYS;

/**
 * 오버레이를 여는 칸에 싣는 state. 칸은 OverlayEntry.open(shared/lib/router/overlay-entry.ts)이 넣는다 - 직접 넣으면
 * 겹칠 때의 정책을 건너뛰므로, 이 함수는 린트가 정한 자리에서만 쓴다(eslint.config.js).
 */
export function createBackClosableOverlayState<Key extends BackClosableOverlayKey>(key: Key) {
  return { [key]: true } as Record<Key, true>;
}
