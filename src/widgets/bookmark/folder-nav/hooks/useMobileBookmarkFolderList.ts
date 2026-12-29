import { useRef } from 'react';
import { useLocation } from 'react-router-dom';
import type { BackClosableOverlayKey } from '@/shared/config/back-closable-overlay';
import { TEXTS } from '@/shared/config/texts';
import type { useBookmarkFolderNameSearch } from '@/entities/bookmark/folder/hooks/useBookmarkFolderNameSearch';
import { useScrollToCreatedBookmarkFolder } from '@/entities/bookmark/folder/hooks/useScrollToCreatedBookmarkFolder';
import type { BookmarkFolder } from '@/entities/bookmark/folder/model/bookmark-folder.schema';
import { BookmarkFolderUtil } from '@/entities/bookmark/folder/utils/bookmark-folder.util';
import { useBookmarkFolderNameSheet } from '@/widgets/bookmark/folder-nav/hooks/useBookmarkFolderNameSheet';
import { useFolderSections } from '@/widgets/bookmark/folder-nav/hooks/useFolderSections';
import { useFollowFocusOnReorder } from '@/widgets/bookmark/folder-nav/hooks/useFollowFocusOnReorder';

export type BookmarkFolderNameSearch = ReturnType<typeof useBookmarkFolderNameSearch>;

/** MobileBookmarkFolderList 루트 */
export const useMobileBookmarkFolderList = (nameSearch: BookmarkFolderNameSearch) => {
  const sections = useFolderSections();
  // 이름 창은 거르지 않은 목록에서 폴더를 찾는다 - 검색어를 바꿔 카드가 사라져도 열린 창은 그대로다
  const nameSheet = useBookmarkFolderNameSheet(sections.folders);
  const folderListRef = useRef<HTMLDivElement>(null);
  const { isSearching, query, filteredFolders } = nameSearch;
  const visibleFolderIds = filteredFolders?.map((folder) => folder.id) ?? [];

  useFollowFocusOnReorder(folderListRef, visibleFolderIds);
  // 창이 닫히면 라우터가 그 칸의 스크롤 자리를 되돌린다. 먼저 내려가면 느린 기기에서 그 되돌리기가 덮으므로, 창의 칸이
  // 화면에서 빠질 때까지 기다린다(docs/BOOKMARK.md §10). 창의 열림(nameSheet.isOpen)은 화면보다 먼저 바뀌어 쓰지 않는다
  const locationState = useLocation().state as Partial<Record<BackClosableOverlayKey, true>> | null;
  const scrollToCreatedFolder = useScrollToCreatedBookmarkFolder(folderListRef, visibleFolderIds, {
    paused: Boolean(locationState?.bookmarkFolderNameSheetOpen),
  });

  // 검색 중에는 맞는 폴더만 한 번씩 보인다. 미분류도 이름이 맞을 때만 보인다(저장 창과 같은 규칙,
  // docs/BOOKMARK.md §5 "폴더 이름 검색")
  const isUncategorizedVisible =
    !isSearching || BookmarkFolderUtil.matchesName(TEXTS.bookmark.folder.uncategorized, query);
  const searchResultCount = visibleFolderIds.length + (isUncategorizedVisible ? 1 : 0);

  // 검색하다 만들었으면 검색을 풀고 새 카드까지 내려간다. 검색하지 않을 때는 누른 자리에 새 카드가 생겨 옮기지 않는다
  const handleFolderCreated = (folder: BookmarkFolder) => {
    if (!isSearching) {
      return;
    }

    nameSearch.clear();
    scrollToCreatedFolder(folder.id);
  };

  return {
    ...sections,
    folders: filteredFolders,
    recentFolders: isSearching ? [] : sections.recentFolders,
    isUncategorizedVisible,
    searchResultCount,
    hasNoSearchResult: isSearching && searchResultCount === 0,
    handleFolderCreated,
    nameSheet,
    folderListRef,
  };
};
