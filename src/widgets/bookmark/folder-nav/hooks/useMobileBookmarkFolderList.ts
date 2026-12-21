import { useRef } from 'react';
import { useBookmarkFolderNameSheet } from '@/widgets/bookmark/folder-nav/hooks/useBookmarkFolderNameSheet';
import { useFolderSections } from '@/widgets/bookmark/folder-nav/hooks/useFolderSections';
import { useFollowFocusOnReorder } from '@/widgets/bookmark/folder-nav/hooks/useFollowFocusOnReorder';

/** MobileBookmarkFolderList 루트 */
export const useMobileBookmarkFolderList = () => {
  const sections = useFolderSections();
  const nameSheet = useBookmarkFolderNameSheet(sections.folders);
  const folderListRef = useRef<HTMLDivElement>(null);

  useFollowFocusOnReorder(folderListRef, sections.folders?.map((folder) => folder.id) ?? []);

  return { ...sections, nameSheet, folderListRef };
};
