import { useState } from 'react';
import { FOLDER_NAME_SEARCH_MIN_COUNT } from '@/entities/bookmark/folder/config/bookmark-folder.const';
import type { BookmarkFolder } from '@/entities/bookmark/folder/model/bookmark-folder.schema';
import { BookmarkFolderUtil } from '@/entities/bookmark/folder/utils/bookmark-folder.util';

/**
 * 폴더 이름 검색칸 — 저장 모달(useBookmarkFolderSelect), 데스크톱 사이드바(useBookmarkFolderSidebar), 모바일 폴더
 * 목록(useBookmarkPage)이 함께 쓴다. 폴더 목록은 이미 전부 받아 두므로 화면에서 거르기만 한다. 검색어는 URL에 두지 않는다 —
 * 북마크 페이지의 글 검색이 `?q=`를 쓴다(docs/BOOKMARK.md §5 "폴더 이름 검색").
 *
 * 검색칸은 폴더가 FOLDER_NAME_SEARCH_MIN_COUNT개 이상일 때 보인다. 검색어가 남아 있으면 폴더를 지워 그 아래로 줄어도
 * 계속 보인다 — 숨기면 걸러진 목록을 풀 방법이 없다.
 */
export function useBookmarkFolderNameSearch(folders: BookmarkFolder[] | undefined) {
  const [query, setQuery] = useState('');
  // 공백뿐인 검색어는 거르지 않는다(BookmarkFolderUtil.filterByName과 같은 기준)
  const isSearching = BookmarkFolderUtil.normalizeName(query) !== '';
  const showSearch = (folders?.length ?? 0) >= FOLDER_NAME_SEARCH_MIN_COUNT || query !== '';
  const filteredFolders =
    folders && isSearching ? BookmarkFolderUtil.filterByName(folders, query) : folders;

  const clear = () => {
    setQuery('');
  };

  return { query, setQuery, isSearching, showSearch, filteredFolders, clear };
}
