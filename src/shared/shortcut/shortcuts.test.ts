import { describe, expect, it } from 'vitest';
import { NAV_ITEMS } from '@/shared/config/nav-items';
import { SHORTCUT_IDS, SHORTCUTS, type Shortcut } from '@/shared/shortcut/shortcuts';

// 단축키를 더할 때 실수로 겹치거나 쓰면 안 되는 키를 고르는 것을 막는다. 기준은 docs/FE-ARCHITECTURE.md §32
const MODIFIERS = {
  Mac: { hold: 'Meta', companion: 'Alt', either: 'Control' },
  Windows: { hold: 'Control', companion: 'Shift', either: 'Meta' },
};

type Registry = Record<string, Shortcut>;

/** 이 단축키로 받는 키 조합을 모두 적는다 */
function listCombos(shortcut: Shortcut, platform: keyof typeof MODIFIERS) {
  const { hold, companion, either } = MODIFIERS[platform];
  const key = shortcut.key.toLowerCase();
  const combo = [hold, ...(shortcut.withCompanion ? [companion] : []), key].join('+');

  return shortcut.acceptsEitherModifier ? [combo, `${either}+${key}`] : [combo];
}

function findConflicts(registry: Registry, platform: keyof typeof MODIFIERS) {
  const entries = Object.entries(registry);

  return entries.flatMap(([id, shortcut], index) =>
    entries.slice(index + 1).flatMap(([otherId, other]) => {
      // 서로 다른 입력 칸 안에서만 되는 단축키는 함께 눌리지 않는다
      if (shortcut.onlyIn && other.onlyIn && shortcut.onlyIn !== other.onlyIn) {
        return [];
      }

      const otherCombos = listCombos(other, platform);

      return listCombos(shortcut, platform).some((combo) => otherCombos.includes(combo))
        ? [`${id} = ${otherId}`]
        : [];
    })
  );
}

describe('단축키 등록부', () => {
  it.each(['Mac', 'Windows'] as const)('%s에서 같은 키를 쓰는 단축키가 없다', (platform) => {
    expect(findConflicts(SHORTCUTS, platform)).toEqual([]);
  });

  it('겹치는 키를 찾아낸다', () => {
    const shortcut: Shortcut = { key: 'k', blockedBy: [], group: 'screen', label: 'x' };
    const enter: Shortcut = { ...shortcut, key: 'Enter' };

    expect(findConflicts({ a: shortcut, b: { ...shortcut, key: 'K' } }, 'Mac')).toEqual(['a = b']);
    expect(findConflicts({ a: shortcut, b: { ...shortcut, withCompanion: true } }, 'Mac')).toEqual(
      []
    );
    // 어느 화면에서나 되는 단축키는 입력 칸 안에서도 눌린다
    expect(findConflicts({ a: enter, b: { ...enter, onlyIn: 'newComment' } }, 'Mac')).toEqual([
      'a = b',
    ]);
  });

  it('숫자는 ⌥·Shift와 함께만 쓴다 - ⌘/Ctrl+숫자는 브라우저가 탭 이동에 쓴다', () => {
    const digits = SHORTCUT_IDS.map((id): Shortcut => SHORTCUTS[id]).filter(({ key }) =>
      /^\d$/.test(key)
    );

    expect(digits.length).toBeGreaterThan(0);
    digits.forEach((shortcut) => {
      expect(shortcut).toMatchObject({ withCompanion: true, code: `Digit${shortcut.key}` });
    });
  });

  it('⌥·Shift와 함께 누르는 키는 자판의 자리로 비교한다 - 글자로는 못 알아본다', () => {
    SHORTCUT_IDS.map((id): Shortcut => SHORTCUTS[id])
      .filter(({ withCompanion }) => withCompanion)
      .forEach(({ code }) => expect(code).toBeTruthy());
  });

  it('왼쪽 메뉴의 단축키 숫자는 메뉴의 순서다', () => {
    expect(NAV_ITEMS.map(({ shortcut }) => SHORTCUTS[shortcut].key)).toEqual(['1', '2', '3']);
  });
});
