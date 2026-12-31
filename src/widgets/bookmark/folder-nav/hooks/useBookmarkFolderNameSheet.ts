import { useEffect, useRef, useState } from 'react';
import type { Location } from 'react-router-dom';
import { useBackClosableOverlay } from '@/shared/hooks/useBackClosableOverlay';
import { RouterEvents } from '@/shared/lib/router/router-events';
import type { BookmarkFolder } from '@/entities/bookmark/folder/model/bookmark-folder.schema';

interface NameSheetRequest {
  /** 이름을 바꿀 폴더. 새 폴더면 null */
  folderId: BookmarkFolder['id'] | null;
  /** 몇 번째로 연 창인지 - 닫히는 움직임이 끝나기 전에 다시 열어도 쓰던 이름이 남지 않게 입력을 새로 그린다 */
  openCount: number;
}

/**
 * 폰 폴더 이름 창(새 폴더·이름 바꾸기)의 열림과 대상. 뒤로가기로 닫히는 창이라 열림은 히스토리 칸이 갖고, 대상만 여기 둔다.
 * 이름을 바꿀 폴더는 번호로 기억하고 지금 목록에서 찾는다 - 닫은 뒤 앞으로 가기로 다시 열어도 새 이름이 채워진다.
 */
export function useBookmarkFolderNameSheet(folders: BookmarkFolder[] | undefined) {
  const [request, setRequest] = useState<NameSheetRequest | null>(null);
  const { isOpen, open, close } = useBackClosableOverlay('bookmarkFolderNameSheetOpen');
  const folder = folders?.find(({ id }) => id === request?.folderId) ?? null;
  const hasTarget = request !== null && (request.folderId === null || folder !== null);

  // 열린 칸인데 대상이 없으면(창을 연 채 새로고침했거나 그 폴더가 없어졌을 때) 칸을 닫는다 - 무엇의 이름인지 모르는 채로
  // 띄우지 않는다(useGlobalPostBookmarkFolderDialog와 같은 방식)
  useEffect(
    function closeEntryWithoutTarget() {
      if (isOpen && !hasTarget) {
        close();
      }
    },
    [isOpen, hasTarget, close]
  );

  const openSheet = (folderId: NameSheetRequest['folderId']) => {
    open({
      onAccept: () => setRequest((prev) => ({ folderId, openCount: (prev?.openCount ?? 0) + 1 })),
    });
  };

  return {
    isOpen: isOpen && hasTarget,
    hasTarget,
    folder,
    openCount: request?.openCount ?? 0,
    openCreate: () => openSheet(null),
    openRename: (target: BookmarkFolder) => openSheet(target.id),
    close,
  };
}

/**
 * 응답이 오면 요청을 보낸 창만 닫는다. 기다리는 동안 닫고 다시 열면 히스토리 칸이 새로 생겨 위치 객체가 바뀐다 - 그 창은
 * 이 응답과 무관하니 닫지 않는다(usePostCardBookmarkFolderDialog의 closeIfStillOn과 같은 방식, #513).
 */
export function useCloseRequestedSheet(close: () => void) {
  const requestEntryRef = useRef<Location | null>(null);

  const rememberEntry = () => {
    requestEntryRef.current = RouterEvents.getLocation();
  };

  const closeIfStillOn = () => {
    if (RouterEvents.getLocation() === requestEntryRef.current) {
      close();
    }
  };

  return { rememberEntry, closeIfStillOn };
}
