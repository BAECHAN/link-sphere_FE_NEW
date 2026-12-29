import { RefObject, useEffect, useRef, useState } from 'react';
import { ScrollUtil } from '@baechan/ui/lib/scroll/scroll.util';

/**
 * 새로 만든 폴더까지 목록을 스크롤한다 — 저장 창(BookmarkFolderSelectDialog), 데스크톱 사이드바(BookmarkFolderSidebar), 모바일 폴더
 * 목록(MobileBookmarkFolderList)이 함께 쓴다. 새 폴더는 목록 맨 끝에 생겨 폴더가 많으면 화면 밖이었다(docs/BOOKMARK.md §5 "새 폴더를 만든 뒤").
 *
 * 만든 뒤 목록을 다시 받아야 줄이 생기므로, 만든 폴더 id를 기억했다가 목록에 나타나면 한 번만 따라간다. 줄은
 * `data-folder-id`로 찾는다. 형태는 widgets/bookmark/folder-nav의 useFollowFocusOnReorder를 따른다.
 *
 * @param paused 참이면 따라가지 않고 기다린다 — 화면 키보드가 내려가며 목록 높이가 바뀌는 동안,
 *   창이 닫히며 라우터가 스크롤 자리를 되돌리기 전
 * @returns 폴더를 만든 직후 그 id로 부르는 함수
 */
export function useScrollToCreatedBookmarkFolder(
  containerRef: RefObject<HTMLElement | null>,
  folderIds: string[],
  { paused = false }: { paused?: boolean } = {}
) {
  const [createdId, setCreatedId] = useState<string | null>(null);
  // 검색으로 걸러졌다 다시 나타날 때마다 사용자가 보던 자리를 빼앗지 않도록, 이미 따라간 폴더를 기억한다
  const followedIdRef = useRef<string | null>(null);
  const isReady = createdId !== null && folderIds.includes(createdId) && !paused;

  useEffect(() => {
    if (!isReady || followedIdRef.current === createdId) {
      return;
    }

    followedIdRef.current = createdId;
    const createdRow = Array.from(
      containerRef.current?.querySelectorAll<HTMLElement>('[data-folder-id]') ?? []
    ).find((row) => row.dataset.folderId === createdId);

    createdRow?.scrollIntoView({ block: 'nearest', behavior: ScrollUtil.getBehavior() });
  }, [containerRef, createdId, isReady]);

  return setCreatedId;
}
