import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useOpenShortcutDialogByKey } from '@/widgets/layout/shortcut-dialog/hooks/useOpenShortcutDialogByKey';
import { resetOverlayEntry } from '@/shared/lib/router/overlay-entry';
import { SHORTCUT_IDS } from '@/shared/shortcut/shortcuts';
import { act, fireEvent, renderWithDataRouter, screen, waitFor, within } from '@/test/utils';
import { ShortcutDialog } from '@/widgets/layout/shortcut-dialog/ui/ShortcutDialog';

// 쓰던 글이 남는지, 다른 창 위에서 무시하는지는 e2e/shortcut-dialog.spec.ts가 본다
function Screen() {
  useOpenShortcutDialogByKey();

  return <ShortcutDialog />;
}

const mockUserAgent = (userAgent: string) =>
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);
const pressToggle = (init: KeyboardEventInit = {}) =>
  fireEvent.keyDown(document.activeElement ?? document.body, { key: '/', metaKey: true, ...init });
const findDialog = () => screen.findByRole('dialog', { name: '키보드 단축키' });
const expectClosed = () =>
  waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

describe('ShortcutDialog', () => {
  beforeEach(() => {
    mockUserAgent('Macintosh');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    resetOverlayEntry();
  });

  it.each([
    ['Mac', 'Macintosh', { metaKey: true }, '⌘', '⌥'],
    ['Windows', 'Windows NT 10.0', { metaKey: false, ctrlKey: true }, 'Ctrl', 'Shift'],
  ])(
    '%s에서 등록부의 단축키를 모두 그 운영체제의 키로 보여 준다',
    async (_os, userAgent, modifier, hold, companion) => {
      mockUserAgent(userAgent);
      renderWithDataRouter(<Screen />);
      pressToggle(modifier);

      const dialog = await findDialog();
      const rows = within(dialog)
        .getAllByRole('term')
        .map((term) => [
          term.textContent,
          Array.from(term.parentElement!.querySelectorAll('dd kbd kbd'), (kbd) => kbd.textContent),
        ]);

      expect(rows).toEqual([
        ['홈', [hold, companion, '1']],
        ['링크 공유', [hold, companion, '2']],
        ['북마크', [hold, companion, '3']],
        ['검색창', [hold, 'K']],
        ['댓글 등록', [hold, 'Enter']],
        ['고친 댓글 저장', [hold, 'Enter']],
        ['왼쪽 메뉴 접기·펼치기', [hold, 'B']],
        ['단축키 보기', [hold, '/']],
      ]);
      expect(rows).toHaveLength(SHORTCUT_IDS.length);
    }
  );

  it('같은 키로 열고 닫고, 누르고 있어 반복된 입력은 무시한다', async () => {
    renderWithDataRouter(<Screen />);

    pressToggle({ repeat: true });
    await expectClosed();

    pressToggle();
    await findDialog();

    pressToggle({ repeat: true });
    expect(await findDialog()).toBeInTheDocument();

    pressToggle();
    await expectClosed();
  });

  it('한글을 조합하는 중에 누르면 조합이 끝난 뒤에 연다', async () => {
    renderWithDataRouter(<Screen />);

    pressToggle({ isComposing: true });
    await expectClosed();

    act(() => {
      window.dispatchEvent(new Event('compositionend'));
    });
    expect(await findDialog()).toBeInTheDocument();
  });
});
