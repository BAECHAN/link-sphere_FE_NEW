import { KeyboardEvent, useId, useRef, useState } from 'react';
import { toast } from '@baechan/ui/lib/toast/toast';
import { TEXTS } from '@/shared/config/texts';
import { ErrorUtil } from '@/shared/utils/error.util';
import { useUpdateBookmarkFolderMutation } from '@/entities/bookmark/folder/api/bookmark-folder.queries';
import { BookmarkFolder } from '@/entities/bookmark/folder/model/bookmark-folder.schema';
import { BookmarkFolderUtil } from '@/entities/bookmark/folder/utils/bookmark-folder.util';

interface UseRenameBookmarkFolderParams {
  folder: BookmarkFolder;
  /** 저장에 성공했거나 바뀐 것이 없어 이름 바꾸기가 끝났을 때 - 입력을 창으로 띄운 쪽이 창을 닫는다 */
  onFinished?: () => void;
}

/**
 * 폴더 이름 바꾸기 — 사이드바 행(useFolderActions), 폴더 화면 제목(BookmarkFolderTitle), 폰 폴더 이름 창
 * (BookmarkFolderNameSheet)이 공유한다. 사이드바와 제목은 Enter·blur로 저장하고 Escape로 원래 이름으로 되돌린다
 * (docs/BOOKMARK.md §5 "폴더 화면에서 이름 바꾸기"). 창은 저장 버튼과 Enter로만 저장한다.
 */
export const useRenameBookmarkFolder = ({ folder, onFinished }: UseRenameBookmarkFolderParams) => {
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(folder.name);
  const { mutateAsync: updateFolder, isPending: isUpdating } = useUpdateBookmarkFolderMutation(
    folder.id
  );
  const submittingRef = useRef(false);
  const nameError = BookmarkFolderUtil.nameLengthError(name);
  // 이유 문구의 id - 넘었을 때만 입력의 aria-describedby가 가리킨다(https://react.dev/reference/react/useId)
  const nameErrorId = useId();

  // 열 때마다 지금 이름으로 맞춘다 — 데스크톱은 사이드바와 제목이 같은 폴더를 함께 그려, 한쪽에서 바꾼 뒤
  // 다른 쪽을 열면 처음 그릴 때의 옛 이름이 들어 있었다
  const startRename = () => {
    setName(folder.name);
    setRenaming(true);
  };

  const submitRename = async () => {
    if (submittingRef.current || isUpdating) {
      return;
    }

    const next = name.trim();

    if (!next || next === folder.name) {
      setRenaming(false);
      setName(folder.name);
      onFinished?.();

      return;
    }

    // 너무 길면 입력을 닫지 않는다 — 입력 아래 문구로 이유를 보여 준 채 고칠 기회를 둔다(blur로
    // 닫아 버리면 쓰던 이름이 사라진다). Escape는 지금처럼 원래 이름으로 되돌린다
    if (nameError) {
      return;
    }

    submittingRef.current = true;

    try {
      await updateFolder({ name: next });
      setRenaming(false);
      onFinished?.();
    } catch (error) {
      // 쓴 이름은 그대로 둔다 - 새 폴더 만들기처럼 고쳐서 다시 저장할 수 있게 한다
      if (ErrorUtil.isSessionExpired(error)) {
        return;
      }

      toast.error(
        BookmarkFolderUtil.resolveNameSaveErrorMessage(
          error,
          TEXTS.messages.error.folderRenameFailed
        )
      );
    } finally {
      submittingRef.current = false;
    }
  };

  const cancelRename = () => {
    setRenaming(false);
    setName(folder.name);
  };

  const handleRenameKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) {
      return;
    }

    if (e.key === 'Enter') {
      submitRename();
    }

    if (e.key === 'Escape') {
      cancelRename();
    }
  };

  return {
    renaming,
    startRename,
    name,
    setName,
    nameError,
    nameErrorId,
    isUpdating,
    submitRename,
    cancelRename,
    handleRenameKeyDown,
  };
};
