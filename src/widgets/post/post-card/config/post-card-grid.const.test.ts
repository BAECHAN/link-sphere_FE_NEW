import { describe, expect, it } from 'vitest';
import { POST_CARD_GRID } from '@/widgets/post/post-card/config/post-card-grid.const';

// Tailwind v4 기본 --spacing: 0.25rem = 4px (design-tokens skill 참고, globals.css 재정의 없음)
const SPACING_UNIT_PX = 4;

describe('POST_CARD_GRID 클래스와 파생 상수 일치', () => {
  // 폭마다 다른 간격(md:gap-* 등)이 다시 들어오면 폰을 눕힐 때 보던 카드가 어긋난다(docs/FE-ARCHITECTURE.md §25)
  it('클래스의 간격이 폭과 상관없이 하나이고 행 간격과 같다', () => {
    const gapClasses = POST_CARD_GRID.className.split(' ').filter((name) => name.includes('gap-'));

    expect(gapClasses).toEqual([`gap-${POST_CARD_GRID.rowGap / SPACING_UNIT_PX}`]);
  });
});
