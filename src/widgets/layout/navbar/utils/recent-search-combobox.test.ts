import { describe, expect, it } from 'vitest';
import {
  INITIAL_RECENT_SEARCH_COMBOBOX_STATE,
  filterRecentSearches,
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
      hasClearRow: true,
    });

    expect(next).toEqual(open(0));
  });

  it('검색어가 없으면 ↓로 열지 않는다', () => {
    const next = recentSearchComboboxReducer(INITIAL_RECENT_SEARCH_COMBOBOX_STATE, {
      type: 'arrowDownPressed',
      itemCount: 0,
      hasClearRow: true,
    });

    expect(next).toBe(INITIAL_RECENT_SEARCH_COMBOBOX_STATE);
  });

  it('"모두 지우기"에서 ↓는 첫 검색어로, 마지막 검색어에서 ↓는 그대로다', () => {
    expect(
      recentSearchComboboxReducer(open(2), {
        type: 'arrowDownPressed',
        itemCount: 2,
        hasClearRow: true,
      })
    ).toEqual(open(0));
    expect(
      recentSearchComboboxReducer(open(1), {
        type: 'arrowDownPressed',
        itemCount: 2,
        hasClearRow: true,
      })
    ).toEqual(open(1));
  });

  it('↑는 첫 검색어 → "모두 지우기" → 입력창 순서로 올라간다', () => {
    const toClear = recentSearchComboboxReducer(open(0), {
      type: 'arrowUpPressed',
      itemCount: 2,
      hasClearRow: true,
    });

    expect(toClear).toEqual(open(2));
    expect(
      recentSearchComboboxReducer(toClear, {
        type: 'arrowUpPressed',
        itemCount: 2,
        hasClearRow: true,
      })
    ).toEqual(open(null));
  });

  it('←→는 검색어 줄 안에서만 칸을 바꾸고 "모두 지우기" 줄에서는 움직이지 않는다', () => {
    expect(
      recentSearchComboboxReducer(open(0), {
        type: 'arrowRightPressed',
        itemCount: 2,
        hasClearRow: true,
      })
    ).toEqual(open(0, 1));
    expect(
      recentSearchComboboxReducer(open(2), {
        type: 'arrowRightPressed',
        itemCount: 2,
        hasClearRow: true,
      })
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

  it('글자를 치거나 초점이 오면 열고 고른 줄을 비운다', () => {
    expect(recentSearchComboboxReducer(open(1), { type: 'inputChanged', itemCount: 2 })).toEqual(
      open(null)
    );
    expect(
      recentSearchComboboxReducer(INITIAL_RECENT_SEARCH_COMBOBOX_STATE, {
        type: 'focused',
        itemCount: 2,
      })
    ).toEqual(open(null));
  });

  it('글자를 치거나 초점이 와도 보일 줄이 없으면 닫아 둔다', () => {
    expect(recentSearchComboboxReducer(open(1), { type: 'inputChanged', itemCount: 0 })).toEqual(
      INITIAL_RECENT_SEARCH_COMBOBOX_STATE
    );
    expect(
      recentSearchComboboxReducer(INITIAL_RECENT_SEARCH_COMBOBOX_STATE, {
        type: 'focused',
        itemCount: 0,
      })
    ).toEqual(INITIAL_RECENT_SEARCH_COMBOBOX_STATE);
  });

  it('"모두 지우기" 줄이 없으면(거르는 중) 첫 검색어에서 ↑는 입력창으로 나간다', () => {
    expect(
      recentSearchComboboxReducer(open(0), {
        type: 'arrowUpPressed',
        itemCount: 2,
        hasClearRow: false,
      })
    ).toEqual(open(null));
  });

  it('가운데 검색어에서 ↑는 바로 위 검색어로 간다', () => {
    expect(
      recentSearchComboboxReducer(open(2), {
        type: 'arrowUpPressed',
        itemCount: 3,
        hasClearRow: true,
      })
    ).toEqual(open(1));
  });

  it('닫힌 상태의 ↑는 목록을 열지 않는다', () => {
    const next = recentSearchComboboxReducer(INITIAL_RECENT_SEARCH_COMBOBOX_STATE, {
      type: 'arrowUpPressed',
      itemCount: 2,
      hasClearRow: true,
    });

    expect(next).toEqual(INITIAL_RECENT_SEARCH_COMBOBOX_STATE);
  });

  it('←는 삭제 칸에서 검색어 칸으로 돌아온다', () => {
    expect(
      recentSearchComboboxReducer(open(0, 1), {
        type: 'arrowLeftPressed',
        itemCount: 2,
        hasClearRow: true,
      })
    ).toEqual(open(0, 0));
  });

  it('고른 줄이 없으면 →로 칸이 바뀌지 않는다', () => {
    expect(
      recentSearchComboboxReducer(open(null), {
        type: 'arrowRightPressed',
        itemCount: 2,
        hasClearRow: true,
      })
    ).toEqual(open(null));
  });

  it('키보드로 하나 남은 검색어를 지우면 고른 줄이 없어진다', () => {
    const next = recentSearchComboboxReducer(open(0, 1), {
      type: 'removedViaKeyboard',
      row: 0,
      itemCount: 1,
    });

    expect(next.activeRow).toBeNull();
  });

  it('초점을 잃으면 닫고 고른 줄을 비운다', () => {
    expect(recentSearchComboboxReducer(open(1), { type: 'blurred' })).toEqual(
      INITIAL_RECENT_SEARCH_COMBOBOX_STATE
    );
  });
});

describe('filterRecentSearches', () => {
  const recentSearches = ['리액트 훅', 'React Query', '타입스크립트'];

  it('입력값이 들어간 검색어만 남긴다(부분 일치)', () => {
    expect(filterRecentSearches(recentSearches, '훅')).toEqual(['리액트 훅']);
  });

  it('대소문자와 앞뒤 공백을 무시한다', () => {
    expect(filterRecentSearches(recentSearches, '  react ')).toEqual(['React Query']);
  });

  it('입력이 비거나 공백뿐이면 전체를 돌려준다', () => {
    expect(filterRecentSearches(recentSearches, '   ')).toBe(recentSearches);
  });
});
