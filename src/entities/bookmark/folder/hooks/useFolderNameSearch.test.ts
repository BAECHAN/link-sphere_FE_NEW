import { describe, it, expect } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useFolderNameSearch } from '@/entities/bookmark/folder/hooks/useFolderNameSearch';
import { FOLDER_NAME_SEARCH_MIN_COUNT } from '@/entities/bookmark/folder/config/bookmark-folder.const';
import { BookmarkFolder } from '@/entities/bookmark/folder/model/bookmark-folder.schema';

function makeFolders(count: number): BookmarkFolder[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `f${index}`,
    name: `폴더${index}`,
    sortOrder: index,
    bookmarkCount: 0,
  }));
}

describe('useFolderNameSearch', () => {
  it('폴더가 기준 개수 이상일 때만 검색칸을 보인다', () => {
    const { result: few } = renderHook(() =>
      useFolderNameSearch(makeFolders(FOLDER_NAME_SEARCH_MIN_COUNT - 1))
    );
    const { result: many } = renderHook(() =>
      useFolderNameSearch(makeFolders(FOLDER_NAME_SEARCH_MIN_COUNT))
    );

    expect(few.current.showSearch).toBe(false);
    expect(many.current.showSearch).toBe(true);
  });

  it('검색어가 남아 있으면 폴더가 기준 아래로 줄어도 검색칸을 숨기지 않는다', () => {
    const { result, rerender } = renderHook(({ folders }) => useFolderNameSearch(folders), {
      initialProps: { folders: makeFolders(FOLDER_NAME_SEARCH_MIN_COUNT) },
    });

    act(() => result.current.setQuery('폴더1'));
    rerender({ folders: makeFolders(2) });

    expect(result.current.showSearch).toBe(true);
    expect(result.current.filteredFolderList?.map((f) => f.id)).toEqual(['f1']);

    act(() => result.current.clear());

    expect(result.current.showSearch).toBe(false);
    expect(result.current.isSearching).toBe(false);
  });

  it('공백뿐인 검색어는 검색 중이 아니고 목록을 거르지 않는다', () => {
    const folders = makeFolders(FOLDER_NAME_SEARCH_MIN_COUNT);
    const { result } = renderHook(() => useFolderNameSearch(folders));

    act(() => result.current.setQuery('  '));

    expect(result.current.isSearching).toBe(false);
    expect(result.current.filteredFolderList).toBe(folders);
  });
});
