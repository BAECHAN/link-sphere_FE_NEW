import { useId, useRef, useState } from 'react';
import { toast } from '@baechan/ui/lib/toast/toast';
import { TEXTS } from '@/shared/config/texts';
import { ErrorUtil } from '@/shared/utils/error.util';
import { useCreateBookmarkFolderMutation } from '@/entities/bookmark/folder/api/bookmark-folder.queries';
import type { BookmarkFolder } from '@/entities/bookmark/folder/model/bookmark-folder.schema';
import { BookmarkFolderUtil } from '@/entities/bookmark/folder/utils/bookmark-folder.util';

interface UseCreateFolderFormParams {
  /** 처음 채울 이름 — 사이드바나 모바일 폴더 목록에서 폴더 이름을 검색하다 열면 그 검색어다 */
  initialName?: string;
  /** 생성 성공 직후 실행 — 데스크탑은 입력 닫기(onClose), 모바일은 창 닫기 */
  onCreated: (folder: BookmarkFolder) => void;
}

/**
 * 폴더 생성 폼 코어 로직 — BookmarkFolderSidebar(InlineCreateFolderInput)·
 * BookmarkFolderNameSheet(모바일 새 폴더 창)가 공유한다.
 */
export const useCreateFolderForm = ({ initialName = '', onCreated }: UseCreateFolderFormParams) => {
  const [name, setName] = useState(initialName);
  const { mutateAsync: createFolder, isPending } = useCreateBookmarkFolderMutation();
  const submittingRef = useRef(false);
  // 입력하는 동안 바로 아래에 이유를 띄우고(생성 버튼도 막는다), 제출도 막는다
  const nameError = BookmarkFolderUtil.nameLengthError(name);
  // 이유 문구의 id - 넘었을 때만 입력의 aria-describedby가 가리킨다(https://react.dev/reference/react/useId)
  const nameErrorId = useId();

  const submit = async () => {
    if (submittingRef.current || isPending) {
      return;
    }

    const trimmed = name.trim();

    if (!trimmed || nameError) {
      return;
    }

    submittingRef.current = true;

    try {
      const folder = await createFolder({ name: trimmed });

      // 이름은 비우지 않는다 - 두 화면 모두 여기서 입력이 닫히고, 비우면 창이 내려가는 동안 안내 글자가 비친다
      onCreated(folder);
    } catch (error) {
      if (ErrorUtil.isSessionExpired(error)) {
        return;
      }

      toast.error(
        BookmarkFolderUtil.resolveNameSaveErrorMessage(
          error,
          TEXTS.messages.error.folderCreateFailed
        )
      );
    } finally {
      submittingRef.current = false;
    }
  };

  return {
    name,
    setName,
    nameError,
    nameErrorId,
    isPending,
    submit,
  };
};
