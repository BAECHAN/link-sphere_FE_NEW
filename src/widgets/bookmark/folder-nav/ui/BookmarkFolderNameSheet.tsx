import type { FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@baechan/ui/atoms/button';
import { Dialog, DialogTitle } from '@baechan/ui/atoms/dialog';
import { Input } from '@baechan/ui/atoms/input';
import { FieldMessage } from '@baechan/ui/elements/FieldMessage';
import { SheetDialogContent } from '@baechan/ui/elements/dialog/SheetDialogContent';
import { useDelayedLoading } from '@baechan/ui/lib/hooks/useDelayedLoading';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { MUTATION_PROGRESS_DELAY_MS } from '@/shared/config/const';
import { TEXTS } from '@/shared/config/texts';
import { useIsMobile } from '@/shared/hooks/useIsMobile';
import { useKeyboardInset } from '@/shared/hooks/useKeyboardInset';
import type { BookmarkFolder } from '@/entities/bookmark/folder/model/bookmark-folder.schema';
import { useRenameBookmarkFolder } from '@/features/bookmark/rename/hooks/useRenameBookmarkFolder';
import { useCloseRequestedSheet } from '@/widgets/bookmark/folder-nav/hooks/useBookmarkFolderNameSheet';
import { useCreateFolderForm } from '@/widgets/bookmark/folder-nav/hooks/useCreateFolderForm';

interface BookmarkFolderNameSheetProps {
  open: boolean;
  /** 저장하지 않고 닫는다 - 취소, 바깥 누르기, Esc, 뒤로가기가 모두 같다 */
  onClose: () => void;
  /** 이름을 바꿀 폴더. null이면 새 폴더를 만든다 */
  folder: BookmarkFolder | null;
  /** 열 때마다 달라지는 값 - 입력을 새로 시작한다 */
  formKey: number;
  /** 새 폴더 칸에 처음 채울 이름 - 폴더 이름을 검색하다 열면 그 검색어다 */
  initialName?: string;
  /** 새 폴더를 만든 뒤 할 일 */
  onCreated?: (folder: BookmarkFolder) => void;
}

/**
 * 폰 폴더 목록의 새 폴더·이름 바꾸기 창. 카드 안 입력은 글자 자리가 86px이라 이름이 5자쯤만 보였다. 좁은 화면에서는 아래에서
 * 올라와 화면 키보드 바로 위에 붙고, 연 채 넓히면 가운데 창이 된다(docs/BOOKMARK.md §5 "폰 폴더 이름 창").
 */
export function BookmarkFolderNameSheet({
  open,
  onClose,
  folder,
  formKey,
  initialName,
  onCreated,
}: BookmarkFolderNameSheetProps) {
  const isMobile = useIsMobile();
  const keyboardInset = useKeyboardInset();
  const isAboveKeyboard = keyboardInset > 0;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          onClose();
        }
      }}
    >
      <SheetDialogContent
        isMobile={isMobile}
        aria-describedby={undefined}
        style={isMobile ? { bottom: keyboardInset } : undefined}
        className={cn(
          'gap-4 p-5',
          isMobile && !isAboveKeyboard && 'pb-[calc(1.25rem+env(safe-area-inset-bottom))]'
        )}
      >
        <DialogTitle>
          {folder ? TEXTS.bookmark.folder.rename : TEXTS.bookmark.folder.create}
        </DialogTitle>
        {folder ? (
          <RenameForm key={formKey} folder={folder} onClose={onClose} />
        ) : (
          <CreateForm
            key={formKey}
            onClose={onClose}
            initialName={initialName}
            onCreated={onCreated}
          />
        )}
      </SheetDialogContent>
    </Dialog>
  );
}

type CreateFormProps = Pick<BookmarkFolderNameSheetProps, 'onClose' | 'initialName' | 'onCreated'>;

function CreateForm({ onClose, initialName, onCreated }: CreateFormProps) {
  const { rememberEntry, closeIfStillOn } = useCloseRequestedSheet(onClose);
  const { name, setName, nameError, nameErrorId, isPending, submit } = useCreateFolderForm({
    initialName,
    onCreated: (created) => {
      closeIfStillOn();
      onCreated?.(created);
    },
  });

  return (
    <NameForm
      name={name}
      onNameChange={setName}
      nameError={nameError}
      nameErrorId={nameErrorId}
      isPending={isPending}
      label={TEXTS.bookmark.folder.create}
      placeholder={TEXTS.bookmark.folder.namePlaceholder}
      submitLabel={TEXTS.bookmark.folder.createSubmit}
      onSubmit={() => {
        rememberEntry();
        submit();
      }}
      onCancel={onClose}
    />
  );
}

interface RenameFormProps {
  folder: BookmarkFolder;
  onClose: () => void;
}

function RenameForm({ folder, onClose }: RenameFormProps) {
  const { rememberEntry, closeIfStillOn } = useCloseRequestedSheet(onClose);
  const { name, setName, nameError, nameErrorId, isUpdating, submitRename } =
    useRenameBookmarkFolder({ folder, onFinished: closeIfStillOn });

  return (
    <NameForm
      name={name}
      onNameChange={setName}
      nameError={nameError}
      nameErrorId={nameErrorId}
      isPending={isUpdating}
      label={TEXTS.bookmark.folder.rename}
      submitLabel={TEXTS.bookmark.folder.renameSubmit}
      onSubmit={() => {
        rememberEntry();
        submitRename();
      }}
      onCancel={onClose}
    />
  );
}

interface NameFormProps {
  name: string;
  onNameChange: (name: string) => void;
  nameError: string | null;
  nameErrorId: string;
  isPending: boolean;
  /** 입력칸 이름 - 창 제목과 같다 */
  label: string;
  placeholder?: string;
  submitLabel: string;
  onSubmit: () => void;
  onCancel: () => void;
}

function NameForm({
  name,
  onNameChange,
  nameError,
  nameErrorId,
  isPending,
  label,
  placeholder,
  submitLabel,
  onSubmit,
  onCancel,
}: NameFormProps) {
  const showPending = useDelayedLoading(isPending, MUTATION_PROGRESS_DELAY_MS);

  // Enter(키보드의 완료 키)는 폼 제출로 받는다 - 저장 버튼이 막혀 있으면 브라우저가 제출도 막고, 한글 조합 중의 Enter는
  // 제출로 이어지지 않는다
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4"
      data-pending-grace={isPending && !showPending}
    >
      <div className="flex flex-col gap-1">
        <Input
          autoFocus
          enterKeyHint="done"
          aria-label={label}
          placeholder={placeholder}
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          disabled={isPending}
          aria-invalid={nameError !== null}
          aria-describedby={nameError ? nameErrorId : undefined}
          className="h-11"
        />
        {nameError && (
          <FieldMessage id={nameErrorId} variant="error" size="sm">
            {nameError}
          </FieldMessage>
        )}
      </div>
      <div className="flex gap-2">
        <Button
          type="button"
          variant="secondary"
          className="h-11 flex-1"
          onClick={onCancel}
          disabled={isPending}
        >
          {TEXTS.buttons.cancel}
        </Button>
        <Button
          type="submit"
          className="h-11 flex-1"
          disabled={!name.trim() || nameError !== null || isPending}
        >
          {showPending ? (
            <span className="animate-in fade-in duration-d4">
              <Loader2 className="size-4 animate-spin" />
            </span>
          ) : (
            submitLabel
          )}
        </Button>
      </div>
    </form>
  );
}
