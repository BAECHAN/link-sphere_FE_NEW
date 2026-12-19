import { describe, expect, it } from 'vitest';
import {
  INITIAL_RECENT_SEARCH_COMBOBOX_STATE,
  recentSearchComboboxReducer,
  type RecentSearchComboboxState,
} from '@/widgets/layout/navbar/utils/recent-search-combobox';

const open = (activeRow: number | null, activeCol = 0): RecentSearchComboboxState => ({
  isOpen: true,
  activeRow,
  activeCol,
});

describe('recentSearchComboboxReducer', () => {
  it('닫힌 상태의 ↓는 목록을 열고 첫 검색어를 고른다', () => {
    const next = recentSearchComboboxReducer(INITIAL_RECENT_SEARCH_COMBOBOX_STATE, {
      type: 'arrowDownPressed',
      itemCount: 2,
    });

    expect(next).toEqual(open(0));
  });

  it('검색어가 없으면 ↓로 열지 않는다', () => {
    const next = recentSearchComboboxReducer(INITIAL_RECENT_SEARCH_COMBOBOX_STATE, {
      type: 'arrowDownPressed',
      itemCount: 0,
    });

    expect(next).toBe(INITIAL_RECENT_SEARCH_COMBOBOX_STATE);
  });

  it('"모두 지우기"에서 ↓는 첫 검색어로, 마지막 검색어에서 ↓는 그대로다', () => {
    expect(
      recentSearchComboboxReducer(open(2), { type: 'arrowDownPressed', itemCount: 2 })
    ).toEqual(open(0));
    expect(
      recentSearchComboboxReducer(open(1), { type: 'arrowDownPressed', itemCount: 2 })
    ).toEqual(open(1));
  });

  it('↑는 첫 검색어 → "모두 지우기" → 입력창 순서로 올라간다', () => {
    const toClear = recentSearchComboboxReducer(open(0), { type: 'arrowUpPressed', itemCount: 2 });

    expect(toClear).toEqual(open(2));
    expect(recentSearchComboboxReducer(toClear, { type: 'arrowUpPressed', itemCount: 2 })).toEqual(
      open(null)
    );
  });

  it('←→는 검색어 줄 안에서만 칸을 바꾸고 "모두 지우기" 줄에서는 움직이지 않는다', () => {
    expect(
      recentSearchComboboxReducer(open(0), { type: 'arrowRightPressed', itemCount: 2 })
    ).toEqual(open(0, 1));
    expect(
      recentSearchComboboxReducer(open(2), { type: 'arrowRightPressed', itemCount: 2 })
    ).toEqual(open(2));
  });

  it('키보드로 마지막 줄을 지우면 고른 줄이 한 칸 위로 온다', () => {
    const next = recentSearchComboboxReducer(open(1, 1), {
      type: 'removedViaKeyboard',
      row: 1,
      itemCount: 2,
    });

    expect(next).toEqual(open(0, 0));
  });

  it('글자를 치면 닫히고, 다 지우면 다시 연다', () => {
    const typed = recentSearchComboboxReducer(open(0), {
      type: 'inputChanged',
      value: '타',
      itemCount: 2,
    });

    expect(typed.isOpen).toBe(false);
    expect(
      recentSearchComboboxReducer(typed, { type: 'inputChanged', value: '', itemCount: 2 }).isOpen
    ).toBe(true);
  });
});
