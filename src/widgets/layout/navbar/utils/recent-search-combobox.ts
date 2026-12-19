/**
 * 데스크톱 헤더 검색(NavbarSearch)의 최근 검색어 드롭다운 상태와 그 전이.
 *
 * 열림·고른 줄·고른 칸은 서로 얽혀 있고 여러 이벤트 처리기(글자 변경·초점·흐림·화살표·Esc·검색·지우기)가
 * 함께 바꾼다. react.dev가 이런 컴포넌트에 권하는 대로 전이를 이 리듀서 하나에 모았다
 * (https://react.dev/learn/extracting-state-logic-into-a-reducer, 판단 근거는 docs/SEARCH.md §5).
 * 액션 하나는 사용자 동작 하나다. 검색 제출·URL 변경·입력값 비우기 같은 부수 효과는 컴포넌트가 맡는다.
 *
 * 줄 번호: 0..itemCount-1은 검색어 줄, itemCount는 "모두 지우기" 줄이다.
 * activeRow === null이면 가상 포커스가 없다(실제 DOM 포커스는 늘 입력창에 있다).
 */
export interface RecentSearchComboboxState {
  isOpen: boolean;
  activeRow: number | null;
  activeCol: number;
}

export type RecentSearchComboboxAction =
  | { type: 'inputChanged'; value: string; itemCount: number }
  | { type: 'focused'; itemCount: number }
  | { type: 'blurred' }
  | { type: 'escapePressed' }
  | { type: 'arrowDownPressed'; itemCount: number }
  | { type: 'arrowUpPressed'; itemCount: number }
  | { type: 'arrowLeftPressed'; itemCount: number }
  | { type: 'arrowRightPressed'; itemCount: number }
  | { type: 'submitted' }
  | { type: 'allCleared' }
  | { type: 'removedViaKeyboard'; row: number; itemCount: number };

export const INITIAL_RECENT_SEARCH_COMBOBOX_STATE: RecentSearchComboboxState = {
  isOpen: false,
  activeRow: null,
  activeCol: 0,
};

const closed = (state: RecentSearchComboboxState): RecentSearchComboboxState => ({
  ...state,
  isOpen: false,
  activeRow: null,
});

/** 실제로 목록이 보이는지 - 열린 채 마지막 검색어를 지우면 isOpen은 남지만 그릴 줄이 없다. */
export const isRecentSearchListOpen = (state: RecentSearchComboboxState, itemCount: number) =>
  state.isOpen && itemCount > 0;

// 순환(wrap-around) 없는 일직선 구조다: 입력창 ↔ 모두 지우기 ↔ 검색어1 ↔ ... ↔ 마지막 검색어.
// "모두 지우기"는 시각적으로도 입력창 바로 아래(헤더, 고정)라 논리 순서도 그 자리에 둔다 - 끝에서
// 반대쪽 끝으로 되돌아가던 이전 동작(모듈로 연산)이 방향감각과 어긋난다는 피드백을 받아 제거했다.
const moveDown = (
  state: RecentSearchComboboxState,
  itemCount: number
): RecentSearchComboboxState => {
  if (!isRecentSearchListOpen(state, itemCount)) {
    // 닫힌 상태의 ↓는 목록을 열면서 첫 검색어를 활성화한다 - WAI-ARIA APG Combobox의 Down Arrow,
    // React Aria useComboBox의 open('first')와 같다(docs/SEARCH.md §5). 열림 조건은 초점과 같다.
    if (itemCount === 0) {
      return state;
    }

    return { isOpen: true, activeRow: 0, activeCol: 0 };
  }

  const clearRow = itemCount;

  if (state.activeRow === null || state.activeRow === clearRow) {
    // 입력창에서 내려갈 때는 "모두 지우기"를 건너뛰고 바로 첫 검색어로 간다 - 검색어 재선택이
    // 가장 흔한 동작이라 한 번에 닿아야 한다(의도적으로 유지).
    return { ...state, activeRow: 0, activeCol: 0 };
  }

  if (state.activeRow === itemCount - 1) {
    return state;
  }

  return { ...state, activeRow: state.activeRow + 1 };
};

const moveUp = (state: RecentSearchComboboxState, itemCount: number): RecentSearchComboboxState => {
  if (!isRecentSearchListOpen(state, itemCount)) {
    // 닫힌 상태의 ↑는 열지 않는다. ↑ 방향의 끝은 "모두 지우기"라 Enter 한 번에 기록이 다 지워질 수 있다.
    return state;
  }

  const clearRow = itemCount;

  if (state.activeRow === clearRow) {
    // "모두 지우기"보다 위엔 입력창뿐이다 - 그리드를 나간다.
    return { ...state, activeRow: null };
  }

  if (state.activeRow === null || state.activeRow === 0) {
    // 입력창 또는 첫 검색어 - 한 단계 위는 "모두 지우기"(항상 보이는 헤더)다.
    return { ...state, activeRow: clearRow, activeCol: 0 };
  }

  return { ...state, activeRow: state.activeRow - 1 };
};

// 같은 줄 안에서만 움직인다(줄 사이를 넘나들며 순환하지 않는다). "모두 지우기" 줄은 칸이 1개다.
const moveToCol = (
  state: RecentSearchComboboxState,
  itemCount: number,
  col: 0 | 1
): RecentSearchComboboxState => {
  if (!isRecentSearchListOpen(state, itemCount) || state.activeRow === null) {
    return state;
  }

  if (state.activeRow === itemCount) {
    return state;
  }

  return { ...state, activeCol: col };
};

export function recentSearchComboboxReducer(
  state: RecentSearchComboboxState,
  action: RecentSearchComboboxAction
): RecentSearchComboboxState {
  switch (action.type) {
    case 'inputChanged': {
      // 입력을 다 지우면(최근 검색어가 있을 때) 다시 연다. 열림은 입력값에서 파생하지 않고 이런
      // 이벤트에서만 바꾼다 - 파생시키면 URL→입력창 미러(useNavbarSearch)가 /post→/bookmark 이동 때
      // 입력을 ''로 만들 때 초점이 남아 있으면 드롭다운이 저절로 열린다.
      if (action.value === '') {
        return { ...state, isOpen: action.itemCount > 0 ? true : state.isOpen, activeRow: null };
      }

      return closed(state);
    }

    case 'focused': {
      if (action.itemCount === 0) {
        return state;
      }

      return { ...state, isOpen: true, activeRow: null };
    }

    case 'blurred':
    case 'escapePressed':
    case 'submitted':
    case 'allCleared':
      return closed(state);

    case 'arrowDownPressed':
      return moveDown(state, action.itemCount);

    case 'arrowUpPressed':
      return moveUp(state, action.itemCount);

    case 'arrowLeftPressed':
      return moveToCol(state, action.itemCount, 0);

    case 'arrowRightPressed':
      return moveToCol(state, action.itemCount, 1);

    case 'removedViaKeyboard': {
      const newLength = action.itemCount - 1;

      if (newLength === 0) {
        return { ...state, activeRow: null };
      }

      return { ...state, activeRow: Math.min(action.row, newLength - 1), activeCol: 0 };
    }
  }
}
