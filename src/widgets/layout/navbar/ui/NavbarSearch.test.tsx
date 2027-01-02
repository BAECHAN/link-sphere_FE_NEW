import { afterEach, describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { fireEvent, screen, within } from '@testing-library/react';
import { renderWithProviders, userEvent } from '@/test/utils';
import { useLocation, useNavigate } from 'react-router-dom';
import { TEXTS } from '@/shared/config/texts';
import { NavbarSearch } from '@/widgets/layout/navbar/ui/NavbarSearch';

// MemoryRouter 내부 URL은 화면에 안 보이므로, 제출 후 URL의 pathname·search가 어떻게
// 됐는지 검증하기 위한 테스트 전용 프로브. PostListFilter.test.tsx의 패턴을 따른다.
function LocationProbe() {
  const location = useLocation();

  return (
    <>
      <div data-testid="location-pathname">{location.pathname}</div>
      <div data-testid="location-search">{location.search}</div>
    </>
  );
}

// 뒤로가기(외부 URL 변경)를 재현하는 테스트 전용 버튼
function BackButton() {
  const navigate = useNavigate();

  return (
    <button type="button" onClick={() => navigate(-1)}>
      test-back
    </button>
  );
}

function renderNavbarSearch(
  initialEntry: string | string[],
  props: Partial<{
    recentSearches: string[];
    onAddRecentSearch: (query: string) => void;
    onRemoveRecentSearch: (query: string) => void;
    onClearRecentSearches: () => void;
  }> = {}
) {
  const onAddRecentSearch = props.onAddRecentSearch ?? vi.fn();
  const onRemoveRecentSearch = props.onRemoveRecentSearch ?? vi.fn();
  const onClearRecentSearches = props.onClearRecentSearches ?? vi.fn();
  const recentSearches = props.recentSearches ?? [];

  const utils = renderWithProviders(
    <>
      <NavbarSearch
        recentSearches={recentSearches}
        onAddRecentSearch={onAddRecentSearch}
        onRemoveRecentSearch={onRemoveRecentSearch}
        onClearRecentSearches={onClearRecentSearches}
      />
      <LocationProbe />
      <BackButton />
    </>,
    {
      wrapperOptions: {
        initialEntries: Array.isArray(initialEntry) ? initialEntry : [initialEntry],
      },
    }
  );

  return { ...utils, onAddRecentSearch, onRemoveRecentSearch, onClearRecentSearches };
}

describe('NavbarSearch — 검색어 유지', () => {
  it('/post?q=...로 진입하면 input에 검색어가 표시된다', () => {
    renderNavbarSearch('/post?q=리액트');

    expect(screen.getByPlaceholderText(TEXTS.placeholders.postSearch)).toHaveValue('리액트');
  });

  it('/bookmark?q=...처럼 다른 페이지의 q는 헤더 검색창에 표시되지 않는다', () => {
    renderNavbarSearch('/bookmark?q=폴더검색어');

    expect(screen.getByPlaceholderText(TEXTS.placeholders.postSearch)).toHaveValue('');
  });

  it('검색어를 입력해 제출해도 input이 비워지지 않고 유지된다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch('/post');

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.type(input, '리액트');
    await user.keyboard('{Enter}');

    expect(input).toHaveValue('리액트');
    expect(screen.getByTestId('location-search')).toHaveTextContent(
      '?q=%EB%A6%AC%EC%95%A1%ED%8A%B8'
    );
  });

  it('앞뒤 공백은 제출 시 trim되어 URL에 반영된다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch('/post');

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.type(input, '  리액트  ');
    await user.keyboard('{Enter}');

    expect(screen.getByTestId('location-search')).toHaveTextContent(
      '?q=%EB%A6%AC%EC%95%A1%ED%8A%B8'
    );
  });

  it('검색어가 없을 때는 X 대신 단축키 안내(Kbd)가 보인다', () => {
    renderNavbarSearch('/post');

    expect(screen.queryByLabelText(TEXTS.ariaLabels.inputClear)).not.toBeInTheDocument();
    expect(screen.getByText(TEXTS.shortcuts.searchFocus)).toBeInTheDocument();
  });

  it('X를 누르면 input이 비워지고 URL의 q도 삭제되어 검색이 해제된다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch('/post?q=리액트');

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.click(screen.getByLabelText(TEXTS.ariaLabels.inputClear));

    expect(input).toHaveValue('');
    expect(screen.getByTestId('location-search')).not.toHaveTextContent('q=');
  });

  it('X를 누르면 포커스가 input으로 돌아온다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch('/post?q=리액트');

    await user.click(screen.getByLabelText(TEXTS.ariaLabels.inputClear));

    expect(screen.getByPlaceholderText(TEXTS.placeholders.postSearch)).toHaveFocus();
  });

  it('북마크 페이지에서는 헤더 X를 눌러도 그 페이지의 q가 유지된다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch('/bookmark?q=폴더검색어');

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.type(input, '다른검색어');
    await user.click(screen.getByLabelText(TEXTS.ariaLabels.inputClear));

    expect(screen.getByTestId('location-search')).toHaveTextContent('q=폴더검색어');
  });

  it('X로 검색을 해제하고 글자를 친 뒤에도 뒤로가기로 바뀐 q를 따라간다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch(['/post?q=이전', '/post?q=지금']);

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.click(screen.getByLabelText(TEXTS.ariaLabels.inputClear));
    await user.type(input, '새');
    await user.click(screen.getByRole('button', { name: 'test-back' }));

    expect(input).toHaveValue('이전');
  });

  it('q가 없을 때 X를 눌러도 뒤로가기로 바뀐 q를 따라간다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch(['/post?q=이전', '/post']);

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.type(input, '임시');
    await user.click(screen.getByLabelText(TEXTS.ariaLabels.inputClear));
    await user.click(screen.getByRole('button', { name: 'test-back' }));

    expect(input).toHaveValue('이전');
  });

  it('X로 해제한 뒤 다시 검색했다가 뒤로가기로 q가 없어지면 입력창도 비워진다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch('/post?q=지금');

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.click(screen.getByLabelText(TEXTS.ariaLabels.inputClear));
    await user.type(input, '새{Enter}');
    await user.type(input, '추가');

    expect(input).toHaveValue('새추가');

    await user.click(screen.getByRole('button', { name: 'test-back' }));

    expect(input).toHaveValue('');
  });
});

describe('NavbarSearch — filter 파라미터 보존', () => {
  it('/post?filter=bookmarked에서 제출하면 filter와 q가 둘 다 남는다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch('/post?filter=bookmarked');

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.type(input, '리액트');
    await user.keyboard('{Enter}');

    const search = screen.getByTestId('location-search').textContent ?? '';

    expect(search).toContain('filter=bookmarked');
    expect(search).toContain('q=');
  });

  it('/post?q=A&filter=bookmarked에서 빈 값으로 제출하면 q만 사라지고 filter는 남는다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch('/post?q=A&filter=bookmarked');

    // X 버튼 클릭은 포커스를 입력창 밖으로 옮겨(기존 동작, 결정 8) 이어지는 Enter가
    // form을 못 거친다 - user.clear()로 포커스를 유지한 채 값만 비운다.
    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.clear(input);
    await user.keyboard('{Enter}');

    const search = screen.getByTestId('location-search').textContent ?? '';

    expect(search).toContain('filter=bookmarked');
    expect(search).not.toContain('q=');
  });

  it('/bookmark?folder=3에서 제출하면 /post?q=...로만 이동한다(folder 미유출)', async () => {
    const user = userEvent.setup();

    renderNavbarSearch('/bookmark?folder=3');

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.type(input, '리액트');
    await user.keyboard('{Enter}');

    expect(screen.getByTestId('location-pathname')).toHaveTextContent('/post');
    const search = screen.getByTestId('location-search').textContent ?? '';

    expect(search).not.toContain('folder');
  });
});

describe('NavbarSearch — 최근검색 기록', () => {
  it('제출하면 onAddRecentSearch가 trim된 값으로 호출된다', async () => {
    const user = userEvent.setup();
    const { onAddRecentSearch } = renderNavbarSearch('/post');

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.type(input, '  리액트  ');
    await user.keyboard('{Enter}');

    expect(onAddRecentSearch).toHaveBeenCalledWith('리액트');
  });

  it('빈 값 제출은 onAddRecentSearch를 부르지 않는다', async () => {
    const user = userEvent.setup();
    const { onAddRecentSearch } = renderNavbarSearch('/post');

    await user.keyboard('{Enter}');

    expect(onAddRecentSearch).not.toHaveBeenCalled();
  });
});

describe('NavbarSearch — 최근검색 드롭다운', () => {
  it('최근검색이 있으면 포커스 시 목록이 보인다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch('/post', { recentSearches: ['리액트', '타입스크립트'] });

    await user.click(screen.getByPlaceholderText(TEXTS.placeholders.postSearch));

    expect(screen.getByRole('grid')).toBeInTheDocument();
    expect(screen.getByText('리액트')).toBeInTheDocument();
  });

  it('최근검색 0개면 포커스해도 아무것도 안 뜬다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch('/post', { recentSearches: [] });

    await user.click(screen.getByPlaceholderText(TEXTS.placeholders.postSearch));

    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
  });

  it('입력을 시작하면 닫히고, 다 지우면 다시 열린다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch('/post', { recentSearches: ['리액트'] });

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.click(input);
    expect(screen.getByRole('grid')).toBeInTheDocument();

    await user.type(input, '타');
    expect(screen.queryByRole('grid')).not.toBeInTheDocument();

    await user.clear(input);
    expect(screen.getByRole('grid')).toBeInTheDocument();
  });

  it('글자를 치면 그 글자가 들어간 최근 검색어만 보이고 "모두 지우기"는 숨는다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch('/post', { recentSearches: ['리액트 훅', 'React Query', '타입스크립트'] });

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.click(input);
    await user.type(input, '훅');

    const grid = screen.getByRole('grid');

    expect(within(grid).getByRole('button', { name: '리액트 훅' })).toBeInTheDocument();
    expect(within(grid).queryByRole('button', { name: '타입스크립트' })).not.toBeInTheDocument();
    expect(
      within(grid).queryByRole('button', { name: TEXTS.recentSearch.clearAll })
    ).not.toBeInTheDocument();
  });

  it('거를 때 대소문자를 가리지 않는다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch('/post', { recentSearches: ['React Query', '타입스크립트'] });

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.click(input);
    await user.type(input, 'react');

    expect(
      within(screen.getByRole('grid')).getByRole('button', { name: 'React Query' })
    ).toBeInTheDocument();
  });

  it('입력값이 있는 채 ↓로 열면 거른 목록의 첫 검색어를 고르고 Enter로 그것을 검색한다', async () => {
    const user = userEvent.setup();
    const { onAddRecentSearch } = renderNavbarSearch('/post?q=훅', {
      recentSearches: ['타입스크립트', '리액트 훅'],
    });

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.click(input);
    await user.keyboard('{Escape}{ArrowDown}');

    expect(input).toHaveAttribute('aria-activedescendant', 'navbar-recent-search-cell-0-0');

    await user.keyboard('{Enter}');

    expect(onAddRecentSearch).toHaveBeenCalledWith('리액트 훅');
  });

  it('거르는 중 첫 검색어에서 ↑를 누르면 입력창으로 나간다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch('/post', { recentSearches: ['리액트', '리덕스'] });

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.click(input);
    await user.type(input, '리');
    await user.keyboard('{ArrowDown}{ArrowUp}');

    expect(screen.getByRole('grid')).toBeInTheDocument();
    expect(input).not.toHaveAttribute('aria-activedescendant');
  });

  it('거른 목록을 보여 주므로 입력창에 aria-autocomplete="list"를 둔다', () => {
    renderNavbarSearch('/post');

    expect(screen.getByPlaceholderText(TEXTS.placeholders.postSearch)).toHaveAttribute(
      'aria-autocomplete',
      'list'
    );
  });

  it('ESC 1단계 — 열려 있을 때 ESC는 닫기만 하고 입력값을 보존한다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch('/post?q=리액트', { recentSearches: ['리액트'] });

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.click(input);
    expect(screen.getByRole('grid')).toBeInTheDocument();

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
    expect(input).toHaveValue('리액트');
  });

  it('ESC 2단계 — 닫힌 상태에서 ESC는 입력만 비우고 드롭다운이 다시 열리지 않는다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch('/post?q=리액트', { recentSearches: ['리액트'] });

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.click(input);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('grid')).not.toBeInTheDocument();

    await user.keyboard('{Escape}');

    expect(input).toHaveValue('');
    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
    expect(screen.getByTestId('location-search')).toHaveTextContent('q=리액트');
  });

  it('ESC 2단계 — 맞는 최근 검색어가 없어 닫혀 있을 때도 입력만 비우고 다시 열리지 않는다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch('/post', { recentSearches: ['리액트'] });

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.click(input);
    await user.type(input, '없는말');
    expect(screen.queryByRole('grid')).not.toBeInTheDocument();

    await user.keyboard('{Escape}');

    expect(input).toHaveValue('');
    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
  });

  it('최근 검색어가 없을 때 초점을 받은 뒤 다른 탭에서 검색어가 생겨도 저절로 열리지 않는다', async () => {
    const user = userEvent.setup();
    const { rerender } = renderNavbarSearch('/post', { recentSearches: [] });

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.click(input);
    // useAppLocalStorage가 다른 탭의 storage 이벤트로 목록을 바꾸는 경우와 같다
    rerender(
      <NavbarSearch
        recentSearches={['리액트']}
        onAddRecentSearch={vi.fn()}
        onRemoveRecentSearch={vi.fn()}
        onClearRecentSearches={vi.fn()}
      />
    );

    expect(input).toHaveFocus();
    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
  });

  it('행을 클릭하면 즉시 검색되고 드롭다운이 닫힌다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch('/post', { recentSearches: ['리액트', '타입스크립트'] });

    await user.click(screen.getByPlaceholderText(TEXTS.placeholders.postSearch));
    await user.click(screen.getByText('타입스크립트'));

    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
    expect(screen.getByTestId('location-search')).toHaveTextContent(
      encodeURIComponent('타입스크립트')
    );
  });

  it('검색 중인 검색어를 지운 뒤 같은 검색어를 다시 클릭하면 입력창이 그 검색어로 채워진다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch(['/post', '/post?q=리액트'], { recentSearches: ['리액트'] });

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.click(input);
    await user.clear(input);
    await user.click(screen.getByText('리액트'));

    expect(input).toHaveValue('리액트');
    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
  });

  it('같은 검색어를 다시 골라도 방문 기록이 쌓이지 않는다(뒤로가기 한 번에 이전 주소)', async () => {
    const user = userEvent.setup();

    renderNavbarSearch(['/post', '/post?q=리액트'], { recentSearches: ['리액트'] });

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.click(input);
    await user.clear(input);
    await user.click(screen.getByText('리액트'));
    await user.click(screen.getByText('test-back'));

    expect(screen.getByTestId('location-search')).toBeEmptyDOMElement();
  });

  it('닫힌 상태에서 ↓를 누르면 열리고 첫 검색어가 활성화된다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch('/post', { recentSearches: ['리액트', '타입스크립트'] });

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.click(input);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('grid')).not.toBeInTheDocument();

    await user.keyboard('{ArrowDown}');

    expect(screen.getByRole('grid')).toBeInTheDocument();
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(input).toHaveAttribute('aria-activedescendant', 'navbar-recent-search-cell-0-0');

    await user.keyboard('{Enter}');

    expect(screen.getByTestId('location-search')).toHaveTextContent(encodeURIComponent('리액트'));
  });

  it('최근검색 0개면 닫힌 상태에서 ↓를 눌러도 열리지 않는다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch('/post', { recentSearches: [] });

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.click(input);
    await user.keyboard('{ArrowDown}');

    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  it('바깥을 클릭하면 닫힌다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch('/post', { recentSearches: ['리액트'] });

    await user.click(screen.getByPlaceholderText(TEXTS.placeholders.postSearch));
    expect(screen.getByRole('grid')).toBeInTheDocument();

    await user.click(document.body);

    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
  });

  it('행의 X를 누르면 그 항목만 사라지고 드롭다운은 유지된다', async () => {
    const user = userEvent.setup();
    const { onRemoveRecentSearch } = renderNavbarSearch('/post', {
      recentSearches: ['리액트', '타입스크립트'],
    });

    await user.click(screen.getByPlaceholderText(TEXTS.placeholders.postSearch));
    // 검색어마다 삭제 버튼의 aria-label이 동일("검색어 삭제")하므로, DOM 순서상
    // 첫 번째("리액트")를 고른다.
    await user.click(screen.getAllByLabelText(TEXTS.recentSearch.removeItem)[0]!);

    expect(onRemoveRecentSearch).toHaveBeenCalledWith('리액트');
  });

  it('↓로 첫 행을 활성화하고 Enter로 검색한다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch('/post', { recentSearches: ['리액트', '타입스크립트'] });

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.click(input);
    await user.keyboard('{ArrowDown}');

    expect(input).toHaveAttribute('aria-activedescendant', 'navbar-recent-search-cell-0-0');

    await user.keyboard('{Enter}');

    expect(screen.getByTestId('location-search')).toHaveTextContent(encodeURIComponent('리액트'));
  });

  it('화살표로 목록의 칸을 고르면 시각 초점이 목록으로 가고(data-list-focused), 입력창으로 돌아오면 빠진다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch('/post', { recentSearches: ['리액트', '타입스크립트'] });

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.click(input);
    expect(input).not.toHaveAttribute('data-list-focused');

    await user.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute('data-list-focused');

    // 첫 검색어 → "모두 지우기" → 입력창
    await user.keyboard('{ArrowUp}{ArrowUp}');
    expect(input).not.toHaveAttribute('data-list-focused');
  });

  it('목록 아래에 키보드 단축키 안내가 보이고, 화면 읽기 프로그램에는 감춘다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch('/post', { recentSearches: ['리액트'] });

    await user.click(screen.getByPlaceholderText(TEXTS.placeholders.postSearch));

    const hint = screen.getByText(TEXTS.recentSearch.keyboardHint.move).closest('[aria-hidden]');

    expect(hint).toHaveAttribute('aria-hidden', 'true');
    expect(hint).toHaveTextContent(TEXTS.shortcuts.arrowUpDown);
    expect(hint).toHaveTextContent(TEXTS.shortcuts.arrowLeftRight);
    expect(hint).toHaveTextContent(TEXTS.shortcuts.enter);
    expect(hint).toHaveTextContent(TEXTS.shortcuts.escape);
  });

  it('"모두 지우기"에서 ↑로 도달해 Enter를 누르면 전체 삭제된다', async () => {
    const user = userEvent.setup();
    const { onClearRecentSearches } = renderNavbarSearch('/post', {
      recentSearches: ['리액트', '타입스크립트'],
    });

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.click(input);
    await user.keyboard('{ArrowUp}');

    expect(input).toHaveAttribute('aria-activedescendant', 'navbar-recent-search-cell-2-0');

    await user.keyboard('{Enter}');

    expect(onClearRecentSearches).toHaveBeenCalledTimes(1);
  });

  it('첫 행에서 ↑를 누르면 "모두 지우기" 행으로 이동한다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch('/post', { recentSearches: ['리액트', '타입스크립트'] });

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.click(input);
    await user.keyboard('{ArrowDown}{ArrowUp}');

    expect(input).toHaveAttribute('aria-activedescendant', 'navbar-recent-search-cell-2-0');
  });

  it('"모두 지우기"에서 ↑를 누르면 입력창으로 나간다(순환하지 않음)', async () => {
    const user = userEvent.setup();

    renderNavbarSearch('/post', { recentSearches: ['리액트', '타입스크립트'] });

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.click(input);
    await user.keyboard('{ArrowUp}{ArrowUp}');

    expect(input).not.toHaveAttribute('aria-activedescendant');
  });

  it('마지막 검색어에서 ↓를 눌러도 더 내려가지 않는다(순환하지 않음)', async () => {
    const user = userEvent.setup();

    renderNavbarSearch('/post', { recentSearches: ['리액트', '타입스크립트'] });

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.click(input);
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');

    expect(input).toHaveAttribute('aria-activedescendant', 'navbar-recent-search-cell-1-0');
  });

  it('화살표로 이동하면 활성 셀이 스크롤 컨테이너 안으로 스크롤된다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch('/post', { recentSearches: ['리액트', '타입스크립트'] });

    // setup.ts:66이 전역 스텁한 scrollIntoView는 테스트 사이에 초기화되지 않으므로,
    // 이전 테스트의 호출 이력이 남아있지 않도록 직접 비운다.
    vi.mocked(Element.prototype.scrollIntoView).mockClear();

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.click(input);
    await user.keyboard('{ArrowDown}');

    // jsdom은 실제 레이아웃이 없어 스크롤 결과 자체는 검증할 수 없다 - 활성 셀 변경
    // 시 scrollIntoView가 호출되는지만 확인한다.
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });

  it('IME 조합 중 Escape는 무시된다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch('/post?q=리액트', { recentSearches: ['리액트'] });

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.click(input);

    fireEvent.keyDown(input, { key: 'Escape', isComposing: true });

    expect(screen.getByRole('grid')).toBeInTheDocument();
    expect(input).toHaveValue('리액트');
  });

  it('팝업이 grid라 입력창에 aria-haspopup="grid"를 둔다', () => {
    renderNavbarSearch('/post');

    expect(screen.getByPlaceholderText(TEXTS.placeholders.postSearch)).toHaveAttribute(
      'aria-haspopup',
      'grid'
    );
  });
});

// 삭제하면 목록이 실제로 줄어야 하는 케이스용 - Navbar처럼 최근검색 상태를 들고 props로 내려준다.
function StatefulNavbarSearch({
  initialRecentSearches,
  onAddRecentSearch = () => {},
}: {
  initialRecentSearches: string[];
  onAddRecentSearch?: (query: string) => void;
}) {
  const [recentSearches, setRecentSearches] = useState(initialRecentSearches);

  return (
    <NavbarSearch
      recentSearches={recentSearches}
      onAddRecentSearch={onAddRecentSearch}
      onRemoveRecentSearch={(query) => setRecentSearches((prev) => prev.filter((q) => q !== query))}
      onClearRecentSearches={() => setRecentSearches([])}
    />
  );
}

describe('NavbarSearch — 최근검색을 마지막까지 지웠을 때', () => {
  it('마우스로 마지막 검색어를 지우면 닫힌 상태(aria-expanded=false)가 된다', async () => {
    const user = userEvent.setup();

    renderWithProviders(<StatefulNavbarSearch initialRecentSearches={['리액트']} />, {
      wrapperOptions: { initialEntries: ['/post'] },
    });

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.click(input);
    await user.click(screen.getByLabelText(TEXTS.recentSearch.removeItem));

    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(input).not.toHaveAttribute('aria-controls');
  });

  it('키보드로 마지막 검색어를 지워도 닫힌 상태가 된다', async () => {
    const user = userEvent.setup();

    renderWithProviders(<StatefulNavbarSearch initialRecentSearches={['리액트']} />, {
      wrapperOptions: { initialEntries: ['/post'] },
    });

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.click(input);
    await user.keyboard('{ArrowDown}{ArrowRight}{Enter}');

    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(input).not.toHaveAttribute('aria-activedescendant');
  });

  it('마지막 검색어를 지운 뒤 ↓+Enter는 입력값으로 검색한다(제출이 막히지 않음)', async () => {
    const user = userEvent.setup();
    const onAddRecentSearch = vi.fn();

    renderWithProviders(
      <StatefulNavbarSearch
        initialRecentSearches={['리액트']}
        onAddRecentSearch={onAddRecentSearch}
      />,
      { wrapperOptions: { initialEntries: ['/post?q=리액트'] } }
    );

    const input = screen.getByPlaceholderText(TEXTS.placeholders.postSearch);

    await user.click(input);
    await user.click(screen.getByLabelText(TEXTS.recentSearch.removeItem));
    await user.keyboard('{ArrowDown}{Enter}');

    expect(onAddRecentSearch).toHaveBeenCalledWith('리액트');
  });
});

describe('NavbarSearch — 모바일 키보드 힌트', () => {
  it('enterKeyHint가 search로 설정된다', () => {
    renderNavbarSearch('/post');

    expect(screen.getByPlaceholderText(TEXTS.placeholders.postSearch)).toHaveAttribute(
      'enterkeyhint',
      'search'
    );
  });
});

describe('NavbarSearch — URL 동기화', () => {
  it('뒤로가기로 URL의 q가 바뀌면 입력값도 따라간다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch(['/post?q=이전', '/post?q=지금']);

    const input = screen.getByDisplayValue('지금');

    await user.click(screen.getByRole('button', { name: 'test-back' }));

    expect(input).toHaveValue('이전');
  });

  it('게시글 목록에서 다른 페이지로 가면 입력값이 비워진다', async () => {
    const user = userEvent.setup();

    renderNavbarSearch(['/bookmark?q=북마크', '/post?q=지금']);

    const input = screen.getByDisplayValue('지금');

    await user.click(screen.getByRole('button', { name: 'test-back' }));

    expect(input).toHaveValue('');
  });
});

describe('NavbarSearch — 검색 단축키(⌘K / Ctrl+K)', () => {
  const MAC_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)';
  const WINDOWS_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)';

  const mockUserAgent = (userAgent: string) =>
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);

  // 헤더 밖의 입력 칸(댓글 등)을 흉내 낸다
  const mountOutsideTextarea = () => {
    const textarea = document.createElement('textarea');

    document.body.append(textarea);
    textarea.focus();

    return textarea;
  };

  afterEach(() => {
    vi.restoreAllMocks();
    document.querySelectorAll('body > textarea').forEach((element) => element.remove());
  });

  it.each([
    ['Mac', MAC_UA, { metaKey: true }],
    ['Windows', WINDOWS_UA, { ctrlKey: true }],
  ])('%s에서 누르면 검색창으로 가고 있던 검색어가 모두 선택된다', (_os, userAgent, modifier) => {
    mockUserAgent(userAgent);
    renderNavbarSearch('/post?q=리액트');

    const input = screen.getByRole<HTMLInputElement>('combobox');

    fireEvent.keyDown(document.body, { key: 'k', ...modifier });

    expect(input).toHaveFocus();
    expect([input.selectionStart, input.selectionEnd]).toEqual([0, '리액트'.length]);
  });

  // KWCAG 2.2 6.1.4 - 글자 하나만으로 듣는 단축키를 두지 않는다
  it.each(['/', 'k'])('글자 하나(%s)만 누르면 아무 일도 하지 않는다', (key) => {
    renderNavbarSearch('/post');

    fireEvent.keyDown(document.body, { key });

    expect(screen.getByRole('combobox')).not.toHaveFocus();
  });

  it('다른 입력 칸에서 글을 쓰다 눌러도 검색창으로 간다', () => {
    renderNavbarSearch('/post');

    fireEvent.keyDown(mountOutsideTextarea(), { key: 'k', ctrlKey: true });

    expect(screen.getByRole('combobox')).toHaveFocus();
  });

  // 조합 중에 초점을 옮기면 확정되는 글자가 검색창에도 들어간다(docs/SEARCH.md §5)
  it('한글을 조합하는 중에 누르면 조합이 끝난 뒤에 옮긴다', () => {
    renderNavbarSearch('/post');

    const input = screen.getByRole('combobox');
    const textarea = mountOutsideTextarea();

    fireEvent.keyDown(textarea, { key: 'k', ctrlKey: true, isComposing: true });
    expect(input).not.toHaveFocus();

    fireEvent.compositionEnd(textarea, { data: '녕' });
    expect(input).toHaveFocus();
  });

  it('대화창이 열려 배경이 가려져 있으면 초점을 옮기지 않고 브라우저 동작도 막는다', () => {
    const { container } = renderNavbarSearch('/post');

    // Radix 대화창이 열리면 배경에 붙이는 속성이다. 열린 ⋮ 메뉴는 e2e/search-shortcut.spec.ts가 본다
    container.setAttribute('aria-hidden', 'true');

    const isNotPrevented = fireEvent.keyDown(document.body, { key: 'k', ctrlKey: true });

    expect(screen.getByRole('combobox', { hidden: true })).not.toHaveFocus();
    expect(isNotPrevented).toBe(false);
  });

  it.each([
    ['Mac', '⌘ + K', 'Meta+K', MAC_UA],
    ['Windows', 'Ctrl + K', 'Control+K', WINDOWS_UA],
  ])('%s에서는 %s로 보여 주고 %s로 알린다', (_os, hint, ariaKeyShortcuts, userAgent) => {
    mockUserAgent(userAgent);
    renderNavbarSearch('/post');

    expect(screen.getByText(hint)).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-keyshortcuts', ariaKeyShortcuts);
  });
});
