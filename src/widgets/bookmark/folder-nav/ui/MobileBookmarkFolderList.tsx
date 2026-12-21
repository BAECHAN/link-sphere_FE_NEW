import {
  Bookmark,
  ChevronRight,
  Folder as FolderIcon,
  Inbox,
  Pin,
  Plus,
  RotateCw,
} from 'lucide-react';
import { Button } from '@baechan/ui/atoms/button';
import { Divider } from '@baechan/ui/atoms/divider';
import { Spinner } from '@baechan/ui/atoms/spinner';
import { DropdownMenuItem } from '@baechan/ui/atoms/dropdown-menu';
import { KebabMenu } from '@baechan/ui/elements/KebabMenu';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { TEXTS } from '@/shared/config/texts';
import { DelayedFallback } from '@baechan/ui/elements/DelayedFallback';
import {
  BookmarkFolder,
  BookmarkFolderKey,
} from '@/entities/bookmark/folder/model/bookmark-folder.schema';
import { useFolderActions } from '@/widgets/bookmark/folder-nav/hooks/useFolderActions';
import { useFolderNavHiddenGuard } from '@/widgets/bookmark/folder-nav/hooks/useFolderNavHiddenGuard';
import { useMobileBookmarkFolderList } from '@/widgets/bookmark/folder-nav/hooks/useMobileBookmarkFolderList';
import { BookmarkFolderNameSheet } from '@/widgets/bookmark/folder-nav/ui/BookmarkFolderNameSheet';

interface MobileBookmarkFolderListProps {
  onSelect: (key: BookmarkFolderKey) => void;
  className?: string;
}

/** 모바일 — 폴더 목록 페이지 (drill-down 패턴) */
export function MobileBookmarkFolderList({ onSelect, className }: MobileBookmarkFolderListProps) {
  const {
    folders,
    folderListRef,
    uncategorizedCount,
    recentFolders,
    isPending,
    isFolderListFailed,
    retryFolderList,
    nameSheet,
  } = useMobileBookmarkFolderList();

  return (
    <div className={cn('space-y-6', className)}>
      {/* 고정 항목 */}
      <section className="rounded-lg border bg-bg-layer-default">
        <FixedRow
          icon={<FolderIcon className="h-5 w-5" />}
          label={TEXTS.bookmark.folder.all}
          onClick={() => onSelect('all')}
        />
        <Divider />
        <FixedRow
          icon={<Inbox className="h-5 w-5" />}
          label={TEXTS.bookmark.folder.uncategorized}
          count={uncategorizedCount}
          onClick={() => onSelect('uncategorized')}
        />
      </section>

      {/* 최근 저장한 폴더 — split menu 상단 구획. 아래 본 그리드에서 빼지 않고 그대로 중복 표시한다 */}
      {recentFolders.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-subsection-title text-fg-neutral-muted px-1 select-none">
            {TEXTS.bookmark.folder.recentSection}
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {recentFolders.map((folder) => (
              <FolderCard
                key={`recent-${folder.id}`}
                folder={folder}
                onSelect={onSelect}
                onRename={nameSheet.openRename}
              />
            ))}
          </div>
        </section>
      )}

      {/* 내 폴더 그리드 */}
      <section className="space-y-3">
        <h2 className="text-subsection-title text-fg-neutral-muted px-1 select-none">
          {TEXTS.bookmark.folder.myFolders}
        </h2>
        {isPending ? (
          <DelayedFallback className="flex items-center justify-center py-12">
            <Spinner />
          </DelayedFallback>
        ) : (
          <>
            {/* 폴더 목록을 받지 못했을 때 — "내 폴더" 아래에 안내와 다시 시도를 두고, 목록 없이도 만들 수 있는
                새 폴더 카드는 그대로 둔다(2026-11-03 사용자 선택, docs/BOOKMARK.md "사이드바·모바일 폴더 목록을
                받지 못했을 때") */}
            {isFolderListFailed && (
              <div className="flex flex-col items-center gap-2 py-4 text-center">
                <p className="text-sm text-fg-neutral-muted">
                  {TEXTS.bookmark.folder.listLoadFailed}
                </p>
                <Button type="button" variant="outline" size="sm" onClick={retryFolderList}>
                  <RotateCw aria-hidden="true" />
                  {TEXTS.buttons.retry}
                </Button>
              </div>
            )}
            {/* 고정·해제로 옮겨 간 카드를 useFollowFocusOnReorder가 부드럽게 따라가도록 브라우저 스크롤 고정을 끈다 */}
            <div ref={folderListRef} className="grid grid-cols-2 gap-3 [overflow-anchor:none]">
              {folders?.map((folder) => (
                <FolderCard
                  key={folder.id}
                  folder={folder}
                  onSelect={onSelect}
                  onRename={nameSheet.openRename}
                />
              ))}
              <CreateFolderCard onCreate={nameSheet.openCreate} />
            </div>
          </>
        )}
      </section>

      {/* 새 폴더·이름 바꾸기 창은 목록에 하나만 둔다 — 카드는 열기만 한다 */}
      {nameSheet.hasTarget && (
        <BookmarkFolderNameSheet
          open={nameSheet.isOpen}
          onClose={nameSheet.close}
          folder={nameSheet.folder}
          formKey={nameSheet.openCount}
        />
      )}
    </div>
  );
}

// ==================== sub-components ====================

interface FixedRowProps {
  icon: React.ReactNode;
  label: string;
  count?: number;
  onClick: () => void;
}

function FixedRow({ icon, label, count, onClick }: FixedRowProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      onClick={onClick}
      className="h-auto w-full justify-start gap-3 rounded-none px-4 py-3.5 active:bg-bg-transparent-pressed"
    >
      <span className="text-fg-brand">{icon}</span>
      <span className="flex-1 text-left font-medium">{label}</span>
      {typeof count === 'number' && <span className="text-sm text-fg-neutral-muted">{count}</span>}
      <ChevronRight className="h-4 w-4 text-fg-neutral-muted" />
    </Button>
  );
}

interface FolderCardProps {
  folder: BookmarkFolder;
  onSelect: (key: BookmarkFolderKey) => void;
  onRename: (folder: BookmarkFolder) => void;
}

function FolderCard({ folder, onSelect, onRename }: FolderCardProps) {
  const { isPinned, queuePinToggle, handleMenuCloseAutoFocus, handleDelete } = useFolderActions({
    folder,
  });
  const { menuOpen, setMenuOpen } = useFolderNavHiddenGuard({ shownOn: 'narrow' });

  // scroll-mt — 고정·해제로 옮겨 간 카드를 화면이 따라갈 때 상단바 뒤에 숨지 않게 한다(CommentList.tsx와 같은 방식)
  return (
    <div className="relative rounded-lg border bg-bg-layer-default overflow-hidden scroll-mt-(--navbar-height)">
      <Button
        type="button"
        variant="ghost"
        onClick={() => onSelect(folder.id)}
        className="h-auto w-full flex-col items-stretch justify-start gap-2 rounded-none p-3 text-left active:bg-bg-transparent-pressed"
      >
        {/* 고정한 폴더는 북마크 아이콘 자리에 핀을 둔다 — 이름 칸을 줄이지 않는다(docs/BOOKMARK.md §5) */}
        {isPinned ? (
          <Pin
            role="img"
            aria-label={TEXTS.ariaLabels.folderPinned}
            className="h-5 w-5 text-fg-neutral-muted"
          />
        ) : (
          <Bookmark className="h-5 w-5 text-fg-neutral-muted" />
        )}
        {/* 어절 단위로 줄바꿈하되 2줄 자리를 늘 비워 두고 넘치면 말줄임 — 카드 높이·개수 위치를 맞춘다
            (docs/BOOKMARK.md "폴더 이름 줄 수"). Button의 whitespace-nowrap을 푼다 */}
        <div className="font-medium whitespace-normal line-clamp-2 min-h-[2lh] pr-6">
          {folder.name}
        </div>
        <div className="text-xs text-fg-neutral-muted">{folder.bookmarkCount}</div>
      </Button>
      {/* 손가락으로 누르는 크기(44px). 카드 모서리에 붙여 아이콘이 전보다 4px만 안쪽으로 온다 — 누르는 자리는 이름
          첫 줄 위 4px까지 덮는다(docs/BOOKMARK.md §5 "터치 기기 버튼 44px") */}
      <KebabMenu
        aria-label={TEXTS.ariaLabels.folderMenu}
        className="absolute top-0 right-0 size-11"
        open={menuOpen}
        onOpenChange={setMenuOpen}
        onCloseAutoFocus={handleMenuCloseAutoFocus}
      >
        <DropdownMenuItem onClick={queuePinToggle}>
          {isPinned ? TEXTS.bookmark.folder.unpin : TEXTS.bookmark.folder.pin}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onRename(folder)}>
          {TEXTS.bookmark.folder.rename}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleDelete} className="text-fg-critical">
          {TEXTS.buttons.delete}
        </DropdownMenuItem>
      </KebabMenu>
    </div>
  );
}

function CreateFolderCard({ onCreate }: { onCreate: () => void }) {
  return (
    <Button
      type="button"
      variant="ghost"
      onClick={onCreate}
      className="h-auto flex-col items-stretch justify-start gap-2 rounded-lg border border-dashed bg-bg-layer-default p-3 active:bg-bg-transparent-pressed text-fg-neutral-muted"
    >
      <Plus className="h-5 w-5" />
      {/* 폴더 카드와 같은 2줄 자리 — 마지막 줄에 혼자 남아도 높이가 같다 */}
      <div className="font-medium min-h-[2lh]">{TEXTS.bookmark.folder.new}</div>
      <div className="text-xs">&nbsp;</div>
    </Button>
  );
}
