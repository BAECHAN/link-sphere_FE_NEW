import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSearchParamsDraft } from '@/shared/hooks/useSearchParamsDraft';
import { useIsMobile } from '@/shared/hooks/useIsMobile';
import { TEXTS } from '@/shared/config/texts';
import { ROUTES_PATHS } from '@/shared/config/route-paths';
import {
  BookmarkFolderKey,
  BookmarkFolderSort,
} from '@/entities/bookmark/folder/model/bookmark-folder.schema';
import { useBookmarkFoldersQuery } from '@/entities/bookmark/folder/api/bookmark-folder.queries';
import { useBookmarkFolderNameSearch } from '@/entities/bookmark/folder/hooks/useBookmarkFolderNameSearch';
import { BookmarkFolderUtil } from '@/entities/bookmark/folder/utils/bookmark-folder.util';
import type { PostCreateLocationState } from '@/features/post/create/hooks/useCreatePost';

export const VALID_SORTS: BookmarkFolderSort[] = ['latest', 'oldest', 'title', 'viewed'];

function parseFolderKey(raw: string | null): BookmarkFolderKey | null {
  if (!raw) {
    return null;
  }

  if (raw === 'uncategorized' || raw === 'all') {
    return raw;
  }

  return raw; // UUID assumed
}

function parseSort(raw: string | null): BookmarkFolderSort {
  if (raw && (VALID_SORTS as string[]).includes(raw)) {
    return raw as BookmarkFolderSort;
  }

  return 'latest';
}

export function useBookmarkPage() {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const { searchParams, updateSearchParams } = useSearchParamsDraft();

  const folderParam = searchParams.get('folder');
  const folderKey = parseFolderKey(folderParam);
  const sort = parseSort(searchParams.get('sort'));
  const search = searchParams.get('q') ?? '';

  const { data: folderData } = useBookmarkFoldersQuery();
  const folders = folderData?.folders;
  // 모바일 폴더 목록의 이름 검색 - 목록은 폴더에 들어가면 내려가므로, ←로 돌아왔을 때 검색어가 남도록 여기서 든다
  // (docs/BOOKMARK.md §5 "폴더 이름 검색")
  const folderNameSearch = useBookmarkFolderNameSearch(
    folders && BookmarkFolderUtil.orderPinnedFirst(folders)
  );

  // 모바일: folder 쿼리 없으면 폴더 목록 모드 / 데스크탑: 항상 'all' 디폴트
  const isMobileListMode = isMobile && !folderKey;
  const activeFolderKey: BookmarkFolderKey = folderKey ?? 'all';

  // 제목 옆 연필로 이름을 바꿀 폴더 — 전체·미분류·아직 못 불러온 폴더면 없다
  const currentFolder = folders?.find((f) => f.id === activeFolderKey);

  const currentFolderName =
    activeFolderKey === 'all'
      ? TEXTS.bookmark.folder.all
      : activeFolderKey === 'uncategorized'
        ? TEXTS.bookmark.folder.uncategorized
        : (currentFolder?.name ?? TEXTS.bookmark.folder.fallbackName);

  const setFolderKey = (key: BookmarkFolderKey) => {
    updateSearchParams(
      (draft) => {
        if (key === 'all' && !isMobile) {
          draft.delete('folder');
        } else {
          draft.set('folder', key);
        }

        // 폰의 폴더 목록에는 글 검색칸이 없다 - 남겨 두면 검색 중인 줄 모른 채 새 폴더의 글이 걸러진다
        // (docs/BOOKMARK.md §5 "폴더 내 검색")
        if (isMobile) {
          draft.delete('q');
        }
      },
      { replace: false }
    );
  };

  const setSort = (next: BookmarkFolderSort) => {
    updateSearchParams(
      (draft) => {
        if (next === 'latest') {
          draft.delete('sort');
        } else {
          draft.set('sort', next);
        }
      },
      { replace: true }
    );
  };

  const goToFolderList = () => {
    updateSearchParams(
      (draft) => {
        draft.delete('folder');
      },
      { replace: false }
    );
  };

  // 등록 화면의 북마크 칸을 지금 폴더로 골라 둔 채 연다. 전체·미분류면 폴더 없이 미분류로 고른다
  // (docs/BOOKMARK.md §5 "북마크 화면에서 링크 공유")
  const goToSubmit = () => {
    const isRealFolder = activeFolderKey !== 'all' && activeFolderKey !== 'uncategorized';
    const state: PostCreateLocationState = {
      bookmarkPreset: { folderIds: isRealFolder ? [activeFolderKey] : [] },
    };

    navigate(ROUTES_PATHS.POST.SUBMIT, { state });
  };

  // 삭제됐거나 존재하지 않는 폴더 UUID가 URL에 남으면 → 전체로 리다이렉트 (404 FOLDER_NOT_FOUND 방지)
  useEffect(
    function redirectWhenFolderMissing() {
      if (!folders) {
        return;
      }

      if (!folderKey || folderKey === 'all' || folderKey === 'uncategorized') {
        return;
      }

      if (folders.some((f) => f.id === folderKey)) {
        return;
      }

      updateSearchParams(
        (draft) => {
          draft.delete('folder');
        },
        { replace: true }
      );
    },
    [folders, folderKey, updateSearchParams]
  );

  return {
    isMobile,
    isMobileListMode,
    activeFolderKey,
    currentFolder,
    currentFolderName,
    sort,
    search,
    folderNameSearch,
    setFolderKey,
    setSort,
    goToFolderList,
    goToSubmit,
  };
}
