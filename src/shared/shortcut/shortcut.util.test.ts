import { afterEach, describe, expect, it, vi } from 'vitest';
import { ShortcutUtil } from '@/shared/shortcut/shortcut.util';
import type { ShortcutId } from '@/shared/shortcut/shortcuts';

// 키 맞추기와 꺼지는 때는 useShortcut.test.tsx가 본다
describe('ShortcutUtil', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each<[string, string, ShortcutId, string, string, string]>([
    ['Mac', 'Macintosh', 'goHome', '⌘ + ⌥ + 1', '⌥1', 'Meta+Alt+1'],
    ['Mac', 'Macintosh', 'focusSearch', '⌘ + K', 'K', 'Meta+K'],
    ['Mac', 'Macintosh', 'submitComment', '⌘ + Enter', 'Enter', 'Meta+Enter'],
    ['Mac', 'Macintosh', 'toggleShortcutDialog', '⌘ + /', '/', 'Meta+/'],
    ['Windows', 'Windows NT 10.0', 'goHome', 'Ctrl + Shift + 1', 'Shift+1', 'Control+Shift+1'],
    ['Windows', 'Windows NT 10.0', 'toggleSidebar', 'Ctrl + B', 'B', 'Control+B'],
  ])('%s(%s)의 %s: 화면 %s, 배지 %s, 알림 %s', (_os, userAgent, id, label, hint, aria) => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);

    expect(ShortcutUtil.getLabel(id)).toBe(label);
    expect(ShortcutUtil.getHintLabel(id)).toBe(hint);
    expect(ShortcutUtil.getAriaKeyShortcuts(id)).toBe(aria);
  });

  it('조합 중이 아니면 바로, 조합 중이면 조합이 끝난 뒤 한 번만 한다', () => {
    const run = vi.fn();

    ShortcutUtil.runAfterComposition(new KeyboardEvent('keydown'), run);
    expect(run).toHaveBeenCalledOnce();

    ShortcutUtil.runAfterComposition(new KeyboardEvent('keydown', { isComposing: true }), run);
    expect(run).toHaveBeenCalledOnce();

    window.dispatchEvent(new Event('compositionend'));
    window.dispatchEvent(new Event('compositionend'));
    expect(run).toHaveBeenCalledTimes(2);
  });
});
