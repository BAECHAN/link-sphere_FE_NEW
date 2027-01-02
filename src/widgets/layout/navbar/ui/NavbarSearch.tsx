import { Input } from '@baechan/ui/atoms/input';
import { Button } from '@baechan/ui/atoms/button';
import { SearchIcon } from 'lucide-react';
import { Kbd } from '@baechan/ui/atoms/kbd';
import { useReducer, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useKeydown } from '@/shared/hooks/useKeydown';
import { useSearchParamsDraft } from '@/shared/hooks/useSearchParamsDraft';
import { ROUTES_PATHS } from '@/shared/config/route-paths';
import { TEXTS } from '@/shared/config/texts';
import { PlatformUtil } from '@/shared/utils/platform.util';
import { XIcon } from 'lucide-react';
import { useNavbarSearch } from '@/widgets/layout/navbar/hooks/useNavbarSearch';
import {
  RecentSearchDropdown,
  RECENT_SEARCH_GRID_ID,
  getRecentSearchCellId,
} from '@/widgets/layout/navbar/ui/RecentSearchDropdown';
import {
  INITIAL_RECENT_SEARCH_COMBOBOX_STATE,
  filterRecentSearches,
  isRecentSearchListOpen,
  recentSearchComboboxReducer,
} from '@/widgets/layout/navbar/utils/recent-search-combobox';

interface NavbarSearchProps {
  recentSearches: string[];
  onAddRecentSearch: (query: string) => void;
  onRemoveRecentSearch: (query: string) => void;
  onClearRecentSearches: () => void;
}

export const NavbarSearch = ({
  recentSearches,
  onAddRecentSearch,
  onRemoveRecentSearch,
  onClearRecentSearches,
}: NavbarSearchProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const isMac = PlatformUtil.isMac();
  const { searchInput, setSearchInput, handleClear } = useNavbarSearch();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { searchParams, updateSearchParams } = useSearchParamsDraft();

  // 열림·고른 줄·고른 칸의 전이는 리듀서 하나가 맡는다(utils/recent-search-combobox.ts). 실제 DOM 포커스는
  // 항상 입력창에 머물고, 고른 칸은 aria-activedescendant로만 가리킨다.
  const [comboboxState, dispatch] = useReducer(
    recentSearchComboboxReducer,
    INITIAL_RECENT_SEARCH_COMBOBOX_STATE
  );
  const { activeRow, activeCol } = comboboxState;
  // 보이는 목록은 입력값으로 거른 최근 검색어다(상태가 아니라 렌더 중 계산). 거르는 중에는 "모두 지우기"를
  // 숨긴다 - 걸러진 몇 개만 보이는데 누르면 안 보이는 기록까지 지워진다.
  const visibleSearches = filterRecentSearches(recentSearches, searchInput);
  const itemCount = visibleSearches.length;
  const hasClearRow = searchInput.trim() === '';
  const listShape = { itemCount, hasClearRow };
  const isListOpen = isRecentSearchListOpen(comboboxState, itemCount);

  const focusSearchInput = () => {
    inputRef.current?.focus();
    inputRef.current?.select();
  };

  // 글자 하나짜리 단축키는 두지 않는다 - 끌 방법 없이 두면 KWCAG 2.2 6.1.4에 어긋난다(docs/SEARCH.md §5)
  useKeydown(
    { key: 'k', ctrlKey: true },
    (event) => {
      // 대화창이 열려 있으면 옮기지 않는다 - 창이 초점을 되찾으며 한 줄 입력 칸의 글자를 모두 선택해, 이어서 친
      // 글자가 쓰던 내용을 지운다. ⋮ 메뉴가 열려 있을 때도 무시한다. 대화창은 Radix가 배경에 붙이는 aria-hidden으로,
      // 메뉴는 배경을 가리지 않으므로(DropdownMenu의 modal 기본값이 false) 열린 메뉴를 직접 찾아 안다
      const isBehindDialog = inputRef.current?.closest('[aria-hidden="true"]');
      const isMenuOpen = document.querySelector('[role="menu"][data-state="open"]');

      if (isBehindDialog || isMenuOpen) {
        return;
      }

      // 한글 조합 중에 초점을 옮기면 확정되는 글자가 검색창에도 들어간다. 조합이 끝난 뒤에 옮긴다
      if (event?.isComposing) {
        window.addEventListener('compositionend', focusSearchInput, { once: true });

        return;
      }

      focusSearchInput();
    },
    { ignoreInputFocus: false }
  );

  const submitQuery = (raw: string) => {
    const trimmed = raw.trim();

    if (trimmed) {
      onAddRecentSearch(trimmed);
    }

    // 입력창은 URL q가 "바뀔 때만" 따라 채워진다(useNavbarSearch). 지운 뒤 지금 검색 중인
    // 검색어를 다시 고르면 URL이 그대로라 입력창이 빈 채 남으므로 여기서 직접 채운다.
    setSearchInput(trimmed);
    dispatch({ type: 'submitted' });

    // /post에서는 현재 URL의 filter 등을 보존한 채 q만 갱신한다. setSearchParams는
    // pathname을 유지하므로 이 분기에서만 쓸 수 있다.
    if (pathname === ROUTES_PATHS.POST.ROOT) {
      // 주소가 그대로면 replace한다 - push하면 같은 주소가 기록에 한 칸 더 쌓여 뒤로가기를 두 번
      // 눌러야 한다. react-router-dom <Link>도 같은 URL이면 replace한다(dist/index.js useLinkClickHandler).
      const isSameQuery = (searchParams.get('q') ?? '') === trimmed;

      updateSearchParams(
        (draft) => {
          if (trimmed) {
            draft.set('q', trimmed);
          } else {
            draft.delete('q');
          }
        },
        { replace: isSameQuery }
      );

      return;
    }

    // 다른 페이지(/bookmark 등)의 파라미터는 그 페이지 것이라 옮기지 않는다.
    const params = trimmed ? `?q=${encodeURIComponent(trimmed)}` : '';

    navigate(`${ROUTES_PATHS.POST.ROOT}${params}`);
  };

  const handleClearClick = () => {
    handleClear();
    inputRef.current?.focus();
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    submitQuery(searchInput);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    setSearchInput(value);
    dispatch({
      type: 'inputChanged',
      itemCount: filterRecentSearches(recentSearches, value).length,
    });
  };

  const handleFocus = () => {
    dispatch({ type: 'focused', itemCount });
  };

  const handleBlur = () => {
    dispatch({ type: 'blurred' });
  };

  const handleClearAll = () => {
    onClearRecentSearches();
    dispatch({ type: 'allCleared' });
  };

  const handleRemoveViaKeyboard = (row: number, term: string) => {
    onRemoveRecentSearch(term);
    dispatch({ type: 'removedViaKeyboard', row, itemCount });
  };

  const handleEscapeKey = () => {
    // 1단계: 드롭다운이 열려 있으면 닫기만 한다(입력값 보존).
    if (isListOpen) {
      dispatch({ type: 'escapePressed' });

      return;
    }

    // 2단계: 이미 닫혀 있으면 입력만 비운다(URL q는 유지, 재오픈 안 함 - setSearchInput은
    // onChange를 거치지 않으므로 리듀서의 재오픈 규칙(inputChanged)이 발동하지 않는다). X 버튼(handleClearClick)은
    // 검색 자체를 해제해 URL q까지 지우지만, ESC 2단계는 WAI-ARIA APG Combobox 패턴의
    // "clears the combobox"(입력값만 비움)를 그대로 따른다 - 둘의 의도가 다르다
    // (2026-09-24, 헤더 X를 북마크와 통일하며 갈라짐).
    setSearchInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // 한글 등 IME 조합 중 키 이벤트는 무시한다 - 조합 완료 이벤트와 겹쳐 중복 처리되는
    // 것을 막는다(useFolderActions.ts 등 이 레포의 기존 관용구).
    if (e.nativeEvent.isComposing) {
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      handleEscapeKey();

      return;
    }

    if (!isListOpen) {
      // 닫힌 상태의 ↓는 목록을 연다(리듀서 moveDown). 열 목록이 없으면 커서 이동을 막지 않는다.
      if (e.key === 'ArrowDown' && itemCount > 0) {
        e.preventDefault();
        dispatch({ type: 'arrowDownPressed', ...listShape });
      }

      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      dispatch({ type: 'arrowDownPressed', ...listShape });

      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      dispatch({ type: 'arrowUpPressed', ...listShape });

      return;
    }

    if (activeRow === null) {
      return;
    }

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      dispatch({ type: 'arrowRightPressed', ...listShape });

      return;
    }

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      dispatch({ type: 'arrowLeftPressed', ...listShape });

      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();

      if (hasClearRow && activeRow === itemCount) {
        handleClearAll();

        return;
      }

      const term = visibleSearches[activeRow];

      if (!term) {
        return;
      }

      if (activeCol === 0) {
        submitQuery(term);

        return;
      }

      handleRemoveViaKeyboard(activeRow, term);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative w-full">
      <SearchIcon className="absolute left-2 top-2.5 size-4 text-fg-neutral-muted" />
      <Input
        ref={inputRef}
        id="header-search-input"
        role="combobox"
        // 팝업이 listbox(기본값)가 아니라 grid라 명시한다 - WAI-ARIA APG Combobox 패턴의
        // aria-haspopup 규칙(https://www.w3.org/WAI/ARIA/apg/patterns/combobox/).
        aria-haspopup="grid"
        aria-expanded={isListOpen}
        aria-controls={isListOpen ? RECENT_SEARCH_GRID_ID : undefined}
        aria-activedescendant={
          isListOpen && activeRow !== null ? getRecentSearchCellId(activeRow, activeCol) : undefined
        }
        // 입력값으로 거른 목록을 보여 주므로 list다(WAI-ARIA aria-autocomplete).
        aria-autocomplete="list"
        aria-keyshortcuts={isMac ? 'Meta+K' : 'Control+K'}
        autoComplete="off"
        enterKeyHint="search"
        placeholder={TEXTS.placeholders.postSearch}
        value={searchInput}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        // 화살표로 목록의 칸을 고르면 시각 초점을 목록으로 옮긴다 - 입력창의 초점 선을 끄고 고른 칸만 강조한다.
        // ↑로 입력창에 돌아오면 다시 켜진다(APG 콤보박스 예제의 setVisualFocusListbox, docs/SEARCH.md §5).
        data-list-focused={isListOpen && activeRow !== null ? '' : undefined}
        className="pl-8 pr-10 bg-bg-neutral-muted/50 border-none transition-all focus:bg-bg-layer-basement data-list-focused:outline-none"
      />
      {searchInput.length > 0 ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={TEXTS.ariaLabels.inputClear}
          className="absolute right-1 top-1/2 -translate-y-1/2"
          onClick={handleClearClick}
        >
          <XIcon className="size-4 text-fg-neutral-muted" />
        </Button>
      ) : (
        // 터치가 주 입력인 기기(태블릿 등)에서는 숨긴다 - 폭이 md 이상이어도 키보드가 없을 수 있다
        // (responsive-ux skill "브레이크포인트"). 단축키 자체는 그대로 동작한다.
        <Kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 select-none items-center gap-1 rounded border px-1.5 font-mono text-micro font-medium opacity-100 flex pointer-coarse:hidden">
          <span className="text-xs">
            {isMac ? TEXTS.shortcuts.searchFocusMac : TEXTS.shortcuts.searchFocus}
          </span>
        </Kbd>
      )}
      {isListOpen && (
        <RecentSearchDropdown
          recentSearches={visibleSearches}
          showClearAll={hasClearRow}
          activeRow={activeRow}
          activeCol={activeCol}
          onSelect={submitQuery}
          onRemove={onRemoveRecentSearch}
          onClearAll={handleClearAll}
        />
      )}
    </form>
  );
};
