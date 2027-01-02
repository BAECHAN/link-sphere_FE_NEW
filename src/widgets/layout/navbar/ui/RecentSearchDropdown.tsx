import { useEffect } from 'react';
import { XIcon } from 'lucide-react';
import { Button } from '@baechan/ui/atoms/button';
import { Kbd } from '@baechan/ui/atoms/kbd';
import { TEXTS } from '@/shared/config/texts';
import { cn } from '@baechan/ui/lib/tailwind/utils';

/**
 * 데스크톱 헤더 검색의 최근검색 드롭다운(grid) 요소 id. NavbarSearch가 입력창의
 * aria-controls/aria-activedescendant를 여기 맞춰 계산한다.
 */
export const RECENT_SEARCH_GRID_ID = 'navbar-recent-search-grid';

/**
 * row === recentSearches.length 는 "모두 지우기" 행(1셀)을 가리킨다.
 * 그 외 row는 검색어 행(0=검색어 셀, 1=삭제 셀)이다.
 */
export function getRecentSearchCellId(row: number, col: number): string {
  return `navbar-recent-search-cell-${row}-${col}`;
}

interface RecentSearchDropdownProps {
  /** 보여 줄 검색어 - NavbarSearch가 입력값으로 거른 목록이다. */
  recentSearches: string[];
  /** "모두 지우기" 머리 줄을 보일지. 거르는 중에는 숨긴다(NavbarSearch). */
  showClearAll: boolean;
  activeRow: number | null;
  activeCol: number;
  onSelect: (query: string) => void;
  onRemove: (query: string) => void;
  onClearAll: () => void;
}

export function RecentSearchDropdown({
  recentSearches,
  showClearAll,
  activeRow,
  activeCol,
  onSelect,
  onRemove,
  onClearAll,
}: RecentSearchDropdownProps) {
  // 화살표 키로 활성 셀이 바뀌면 그 셀이 보이도록 스크롤을 따라간다. 'nearest'는 이미
  // 보이는 조상에는 아무 영향을 주지 않고, 안 보이는 가장 가까운 스크롤 컨테이너(아래
  // 행 목록 rowgroup)만 최소한으로 스크롤한다 - 드롭다운은 항상 뷰포트 상단 인근(sticky
  // nav 안)에 있어 배경(메인) 페이지 스크롤은 건드리지 않는다.
  useEffect(() => {
    if (activeRow === null) {
      return;
    }

    const id = getRecentSearchCellId(activeRow, activeCol);

    document.getElementById(id)?.scrollIntoView({ block: 'nearest' });
  }, [activeRow, activeCol]);

  const clearRow = recentSearches.length;

  // 고른 칸 강조. 입력창의 초점 선이 꺼지는 것(NavbarSearch의 data-list-focused)과 함께 "목록으로 옮겼다"를
  // 보여 준다. 세 시안(파란 바탕·왼쪽 막대·테두리)을 실제 화면으로 비교해 사용자가 골랐다(docs/SEARCH.md §5).
  // 실제 초점은 입력창에 있어 토큰 CSS의 초점 선이 켜지지 않는다 - 같은 선을 안쪽에 직접 그린다.
  const activeCellClass = 'bg-bg-informative-weak text-fg-neutral outline-2 -outline-offset-2';

  return (
    // 마우스로 칸을 클릭할 때 입력창의 focus가 빠지지 않게 한다. 빠지면 클릭이 완료되기 전에 input onBlur가
    // 먼저 발생해 드롭다운이 닫히며 클릭이 유실된다. 안내 줄을 누를 때도 같다.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- 초점을 입력창에 붙잡아 두는 처리일 뿐 누를 수 있는 요소가 아니다
    <div
      onMouseDown={(e) => e.preventDefault()}
      className="absolute left-0 right-0 top-full z-popover mt-1 flex flex-col overflow-hidden rounded-md border bg-bg-layer-floating text-fg-neutral shadow-s3"
    >
      <div
        id={RECENT_SEARCH_GRID_ID}
        role="grid"
        aria-label={TEXTS.recentSearch.title}
        className="flex min-h-0 flex-col"
      >
        {/* 헤더(모두 지우기)는 별도 스크롤 영역 밖에 있어 아래 목록을 스크롤해도 그대로 있다. 거르는 중에는
            줄째 뺀다 - 칸(gridcell) 없는 row는 grid 구조에 맞지 않는다. */}
        {showClearAll && (
          <div role="rowgroup" className="shrink-0 border-b">
            <div role="row" className="flex items-center justify-between px-3 py-2">
              <span className="text-group-label text-fg-neutral-muted">
                {TEXTS.recentSearch.title}
              </span>
              <div role="gridcell" id={getRecentSearchCellId(clearRow, 0)}>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  // 실제 DOM 포커스는 항상 입력창에 머문다 - 화살표 키로만 이 셀에
                  // 가상 포커스(aria-activedescendant)가 옮겨간다. Tab 순서에서는 뺀다.
                  tabIndex={-1}
                  onClick={onClearAll}
                  className={cn(
                    'h-8 px-2 text-xs text-fg-neutral-muted',
                    activeRow === clearRow && activeCellClass
                  )}
                >
                  {TEXTS.recentSearch.clearAll}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Chrome은 안에 키보드로 갈 수 있는 요소가 없는 스크롤 상자에 Tab 초점을 준다. 초점이 입력창을 떠나면 이 목록이
            닫히므로 그 초점은 사라진다 - Tab 순서에서 뺀다(docs/SEARCH.md §10). */}
        <div role="rowgroup" tabIndex={-1} className="max-h-[190px] overflow-y-auto">
          {recentSearches.map((query, row) => (
            <div key={query} role="row" className="flex items-center gap-1">
              <div role="gridcell" id={getRecentSearchCellId(row, 0)} className="min-w-0 flex-1">
                <Button
                  type="button"
                  variant="none"
                  tabIndex={-1}
                  onClick={() => onSelect(query)}
                  className={cn(
                    'h-auto w-full justify-start truncate rounded-none px-3 py-2 text-left text-sm font-normal hover:bg-bg-transparent-pressed hover:text-fg-neutral',
                    activeRow === row && activeCol === 0 && activeCellClass
                  )}
                >
                  <span className="truncate">{query}</span>
                </Button>
              </div>
              <div role="gridcell" id={getRecentSearchCellId(row, 1)} className="shrink-0 pr-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  tabIndex={-1}
                  onClick={() => onRemove(query)}
                  aria-label={TEXTS.recentSearch.removeItem}
                  className={cn(
                    'text-fg-neutral-muted',
                    activeRow === row && activeCol === 1 && activeCellClass
                  )}
                >
                  <XIcon className="size-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* 키보드 단축키 안내. 화면 읽기 프로그램 사용자는 grid 역할과 aria-activedescendant로 위치를 이미 들으니
          감춘다. 키보드가 없는 터치 기기에서는 숨긴다(입력창의 단축키 표시와 같은 기준). */}
      <div
        aria-hidden="true"
        className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-t px-3 py-2 text-xs text-fg-neutral-muted pointer-coarse:hidden"
      >
        <span className="inline-flex items-center gap-1">
          <Kbd>{TEXTS.shortcuts.arrowUpDown}</Kbd>
          {TEXTS.recentSearch.keyboardHint.move}
        </span>
        <span className="inline-flex items-center gap-1">
          <Kbd>{TEXTS.shortcuts.arrowLeftRight}</Kbd>
          {TEXTS.recentSearch.keyboardHint.remove}
        </span>
        <span className="inline-flex items-center gap-1">
          <Kbd>{TEXTS.shortcuts.enter}</Kbd>
          {TEXTS.recentSearch.keyboardHint.search}
        </span>
        <span className="inline-flex items-center gap-1">
          <Kbd>{TEXTS.shortcuts.escape}</Kbd>
          {TEXTS.recentSearch.keyboardHint.close}
        </span>
      </div>
    </div>
  );
}
