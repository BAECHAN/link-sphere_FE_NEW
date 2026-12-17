import { useRef } from 'react';
import { toast } from '@baechan/ui/lib/toast/toast';
import { ErrorUtil } from '@/shared/utils/error.util';
import { useCreateBookmarkFolderMutation } from '@/entities/bookmark/folder/api/bookmark-folder.queries';
import type { BookmarkFolder } from '@/entities/bookmark/folder/model/bookmark-folder.schema';
import { BookmarkFolderUtil } from '@/entities/bookmark/folder/utils/bookmark-folder.util';

interface UseCreateFolderFromQueryParams {
  /** 만든 뒤 할 일 — 저장 모달은 그 폴더를 고르고, 사이드바는 검색을 푼다 */
  onCreated: (folder: BookmarkFolder) => void | Promise<void>;
  /** 실패 토스트 문구 — 저장 모달과 사이드바가 지금 쓰는 문구가 달라 호출하는 쪽이 넘긴다 */
  failedMessage: string;
}

/**
 * 폴더 이름 검색 결과가 없을 때 "'검색어' 폴더 만들기"를 한 번 눌러 만든다(docs/BOOKMARK.md §5 "폴더 이름 검색").
 * 중복 제출 막기·세션 만료·실패 토스트는 새 폴더 입력(features/bookmark/select의 useNewFolderInput,
 * widgets/bookmark/folder-nav의 useCreateFolderForm)과 같다. 이름은 검색칸에 친 그대로 앞뒤 공백만 뺀다.
 */
export function useCreateFolderFromQuery({
  onCreated,
  failedMessage,
}: UseCreateFolderFromQueryParams) {
  const { mutateAsync: createFolder, isPending: isCreating } = useCreateBookmarkFolderMutation();
  const submittingRef = useRef(false);

  const createFromQuery = async (query: string) => {
    if (submittingRef.current || isCreating) {
      return;
    }

    const name = query.trim();

    if (!name || BookmarkFolderUtil.nameLengthError(name)) {
      return;
    }

    submittingRef.current = true;

    try {
      const created = await createFolder({ name });

      await onCreated(created);
    } catch (error) {
      if (ErrorUtil.isSessionExpired(error)) {
        return;
      }

      toast.error(BookmarkFolderUtil.resolveNameSaveErrorMessage(error, failedMessage));
    } finally {
      submittingRef.current = false;
    }
  };

  return { createFromQuery, isCreating };
}
