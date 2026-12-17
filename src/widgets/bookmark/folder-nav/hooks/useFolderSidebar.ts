import { KeyboardEvent, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { prefetchBookmarkFolderPosts } from '@/entities/bookmark/folder/api/bookmark-folder.queries';
import {
  BookmarkFolder,
  BookmarkFolderKey,
  BookmarkFolderSort,
} from '@/entities/bookmark/folder/model/bookmark-folder.schema';
import { useFolderSections } from '@/widgets/bookmark/folder-nav/hooks/useFolderSections';
import { useFolderActions } from '@/widgets/bookmark/folder-nav/hooks/useFolderActions';
import { useCreateFolderForm } from '@/widgets/bookmark/folder-nav/hooks/useCreateFolderForm';
import { useFollowFocusOnReorder } from '@/widgets/bookmark/folder-nav/hooks/useFollowFocusOnReorder';
import { useFolderNameSearch } from '@/entities/bookmark/folder/hooks/useFolderNameSearch';
import { useCreateFolderFromQuery } from '@/entities/bookmark/folder/hooks/useCreateFolderFromQuery';
import { TEXTS } from '@/shared/config/texts';

/** FolderSidebar(데스크탑 사이드바) 루트 */
export const useFolderSidebar = (sort?: BookmarkFolderSort, search?: string) => {
  const {
    folderList,
    uncategorizedCount,
    recentFolderList,
    isPending,
    isFolderListFailed,
    retryFolderList,
  } = useFolderSections();
  const queryClient = useQueryClient();
  const folderListRef = useRef<HTMLDivElement>(null);
  // 폴더 이름 검색 — "내 폴더" 목록만 거른다. 전체·미분류·최근 구획은 그대로다(2026-12-07 사용자 선택,
  // docs/BOOKMARK.md §5 "폴더 이름 검색")
  const folderSearch = useFolderNameSearch(folderList);
  const visibleFolderList = folderSearch.filteredFolderList;

  // 그려진 행(걸러진 목록)의 순서를 넘긴다 — 컨테이너의 직계 자식이 곧 이 행들이다
  useFollowFocusOnReorder(folderListRef, visibleFolderList?.map((folder) => folder.id) ?? []);
  const hasNoSearchResult = folderSearch.isSearching && visibleFolderList?.length === 0;
  // 결과가 없을 때 "'검색어' 폴더 만들기" — 만들고 검색을 풀어 새 폴더가 목록에 보이게 한다. 그 폴더로 옮겨 가지는
  // 않는다(2026-12-07 사용자 선택)
  const { createFromQuery, isCreating: isCreatingFromQuery } = useCreateFolderFromQuery({
    onCreated: folderSearch.clear,
    failedMessage: TEXTS.messages.error.folderCreateFailed,
  });

  const prefetchFolder = (folderKey: BookmarkFolderKey) => {
    prefetchBookmarkFolderPosts(queryClient, folderKey, sort, search);
  };

  return {
    folderList: visibleFolderList,
    // "내 폴더" 라벨은 걸러진 결과가 없어도 남는다 — 검색칸이 그 아래에 있다
    hasFolders: (folderList?.length ?? 0) > 0,
    folderListRef,
    searchQuery: folderSearch.query,
    setSearchQuery: folderSearch.setQuery,
    clearSearch: folderSearch.clear,
    showSearch: folderSearch.showSearch,
    hasNoSearchResult,
    isCreatingFromQuery,
    createFromQuery: () => createFromQuery(folderSearch.query),
    uncategorizedCount,
    recentFolderList,
    isPending,
    isFolderListFailed,
    retryFolderList,
    prefetchFolder,
  };
};

/** FolderItem(폴더 행) — 선택된 폴더를 삭제하면 먼저 전체로 이동 */
export const useFolderItem = (folder: BookmarkFolder, selected: boolean, onDeleted: () => void) =>
  useFolderActions({
    folder,
    onBeforeDelete: () => {
      // 현재 보고 있는 폴더면 먼저 전체로 이동 → 삭제 후 invalidate 시 죽은 폴더 쿼리가 refetch(404)되지 않도록 언마운트
      if (selected) {
        onDeleted();
      }
    },
  });

/** CreateFolderInput(버튼 ↔ 인라인 입력 토글) */
export const useCreateFolderInput = () => {
  const [creating, setCreating] = useState(false);

  return {
    creating,
    startCreating: () => setCreating(true),
    stopCreating: () => setCreating(false),
  };
};

/** InlineCreateFolderInput */
export const useInlineCreateFolderInput = (onClose: () => void) => {
  const { name, setName, nameError, nameLength, nameCountId, isPending, submit } =
    useCreateFolderForm({
      onCreated: onClose,
    });

  const handleCancel = () => {
    setName('');
    onClose();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    // IME(한글 등) 조합 중 엔터는 무시 — 조합 완료 + Enter 가 동시 발생해 submit 중복 호출되는 것을 방지
    if (e.nativeEvent.isComposing) {
      return;
    }

    if (e.key === 'Enter') {
      submit();
    }

    if (e.key === 'Escape') {
      handleCancel();
    }
  };

  const handleBlur = () => {
    if (!name) {
      onClose();
    }
  };

  return {
    name,
    setName,
    nameError,
    nameLength,
    nameCountId,
    isPending,
    submit,
    handleCancel,
    handleKeyDown,
    handleBlur,
  };
};
