import { Bookmark, Folder as FolderIcon, Inbox, Loader2, Pin, Plus, RotateCw } from 'lucide-react';
import { Button } from '@baechan/ui/atoms/button';
import { Divider } from '@baechan/ui/atoms/divider';
import { Input } from '@baechan/ui/atoms/input';
import { SentenceText } from '@baechan/ui/atoms/sentence-text';
import { SearchInput } from '@baechan/ui/elements/SearchInput';
import { Spinner } from '@baechan/ui/atoms/spinner';
import { DropdownMenuItem } from '@baechan/ui/atoms/dropdown-menu';
import { KebabMenu } from '@baechan/ui/elements/KebabMenu';
import { CharacterCount } from '@baechan/ui/elements/CharacterCount';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { useDelayedLoading } from '@baechan/ui/lib/hooks/useDelayedLoading';
import { MUTATION_PROGRESS_DELAY_MS } from '@/shared/config/const';
import { TEXTS } from '@/shared/config/texts';
import { DelayedFallback } from '@baechan/ui/elements/DelayedFallback';
import {
  BookmarkFolder,
  BookmarkFolderKey,
  BookmarkFolderSort,
} from '@/entities/bookmark/folder/model/bookmark-folder.schema';
import { BOOKMARK_FOLDER_NAME_MAX_LENGTH } from '@/entities/bookmark/folder/config/bookmark-folder.contract';
import {
  useCreateFolderInput,
  useFolderItem,
  useBookmarkFolderSidebar,
  useInlineCreateFolderInput,
} from '@/widgets/bookmark/folder-nav/hooks/useBookmarkFolderSidebar';
import { useFolderNavHiddenGuard } from '@/widgets/bookmark/folder-nav/hooks/useFolderNavHiddenGuard';

interface BookmarkFolderSidebarProps {
  selectedKey: BookmarkFolderKey;
  onSelect: (key: BookmarkFolderKey) => void;
  sort?: BookmarkFolderSort;
  search?: string;
  className?: string;
}

/** 데스크탑 — 좌측 폴더 사이드바 */
export function BookmarkFolderSidebar({
  selectedKey,
  onSelect,
  sort,
  search,
  className,
}: BookmarkFolderSidebarProps) {
  const {
    folders,
    hasFolders,
    folderListRef,
    uncategorizedCount,
    recentFolders,
    isPending,
    isFolderListFailed,
    retryFolderList,
    prefetchFolder,
    handleFolderCreated,
    searchQuery,
    setSearchQuery,
    clearSearch,
    showSearch,
    hasNoSearchResult,
  } = useBookmarkFolderSidebar(sort, search);

  return (
    <aside
      aria-label={TEXTS.ariaLabels.bookmarkFolders}
      className={cn('flex flex-col gap-1 overflow-hidden py-2', className)}
    >
      {/* 전체·미분류·최근 저장한 폴더 — 목록이 아무리 길어져도 스크롤되지 않고 상단 고정.
          아래 스크롤 영역과 짝으로 scrollbar-gutter:stable을 둔다(2026-09-21) — 이 블록엔
          스크롤바가 안 붙지만, classic 스크롤바(마우스 연결 macOS·Windows) 환경에서 아래
          블록에만 스크롤바가 붙으면 그쪽 콘텐츠 폭만 좁아져 개수 숫자가 어긋난다. MDN:
          "When using classic scrollbars, the gutter will be present if overflow is auto,
          scroll, or hidden" — overflow-hidden에도 거터가 생겨 양쪽 폭이 맞는다. 오버레이
          스크롤바 환경(트랙패드 macOS)에선 거터가 안 생겨 원래도 문제없었다(docs/BOOKMARK.md
          §10 참고). */}
      <div className="flex shrink-0 flex-col gap-1 overflow-hidden [scrollbar-gutter:stable]">
        <FixedItem
          icon={<FolderIcon className="h-4 w-4" />}
          label={TEXTS.bookmark.folder.all}
          selected={selectedKey === 'all'}
          onClick={() => onSelect('all')}
          onPrefetch={() => prefetchFolder('all')}
        />
        <FixedItem
          icon={<Inbox className="h-4 w-4" />}
          label={TEXTS.bookmark.folder.uncategorized}
          count={uncategorizedCount}
          selected={selectedKey === 'uncategorized'}
          onClick={() => onSelect('uncategorized')}
          onPrefetch={() => prefetchFolder('uncategorized')}
        />

        <Divider className="my-1" />

        {/* 최근 저장한 폴더 — split menu 상단 구획. 아래 본 목록에서 빼지 않고 그대로 중복 표시한다 */}
        {recentFolders.length > 0 && (
          <>
            <div className="px-3 pt-1 pb-1 text-group-label text-fg-neutral-muted select-none">
              {TEXTS.bookmark.folder.recentSection}
            </div>
            {recentFolders.map((folder) => (
              <FolderItem
                key={`recent-${folder.id}`}
                folder={folder}
                selected={selectedKey === folder.id}
                onClick={() => onSelect(folder.id)}
                onDeleted={() => onSelect('all')}
                onPrefetch={() => prefetchFolder(folder.id)}
              />
            ))}
            <Divider className="my-1" />
          </>
        )}

        {/* 새 폴더 만들기 — 상단 고정(2026-09-22). 폴더 선택 모달(BookmarkFolderSelectDialog)이
            2026-09-11에 같은 이유(생성 발견성)로 이미 헤더 바로 아래에 두고 있다. Polaris
            디자인 시스템도 스크롤되는 긴 목록에서는 add 액션을 헤더에 두라고 권고한다
            (https://github.com/Shopify/polaris-react/pull/11796/files). */}
        <CreateFolderInput searchQuery={searchQuery} onCreated={handleFolderCreated} />

        <Divider className="my-1" />

        {/* "내 폴더" 라벨 — 섹션 헤더처럼 상단에 고정한다. 스크롤 영역엔 폴더 행만 남긴다
            (2026-09-22) — 전에는 라벨이 스크롤 영역 안에 있어 스크롤하면 라벨도 같이
            밀려 올라갔다. */}
        {hasFolders && (
          <div className="px-3 pt-1 pb-1 text-group-label text-fg-neutral-muted select-none">
            {TEXTS.bookmark.folder.myFolders}
          </div>
        )}

        {/* 폴더 이름 검색 — 폴더가 많을 때만, 걸러지는 "내 폴더" 목록 바로 위(2026-12-07 사용자 선택,
            docs/BOOKMARK.md §5 "폴더 이름 검색"). 북마크 페이지의 글 검색(?q=)과 따로 화면 안에서만 든다 */}
        {showSearch && (
          <div className="px-2 pb-1">
            <SearchInput
              aria-label={TEXTS.ariaLabels.folderNameSearch}
              placeholder={TEXTS.placeholders.folderNameSearch}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onClear={clearSearch}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  clearSearch();
                }
              }}
            />
            {/* 걸러질 때마다 결과 수를 읽어 준다 */}
            <p role="status" className="sr-only">
              {searchQuery.trim()
                ? TEXTS.ariaLabels.folderSearchResultCount(folders?.length ?? 0)
                : ''}
            </p>
          </div>
        )}
      </div>

      {/* 내 폴더 — 위 "최근 저장한 폴더"와 겹치더라도 그대로 중복 표시한다. 폴더가 많아 패널
          높이를 넘으면 이 구획만 자체 스크롤한다(2026-09-21, docs/BOOKMARK.md §10 참고 —
          전에는 페이지 전체를 끝까지 내려야 아랫부분이 보였다). scrollbar-gutter:stable은
          위 고정 블록과 짝 — 둘 다 있어야 스크롤바 유무와 무관하게 콘텐츠 폭이 같아진다
          (2026-09-21, docs/BOOKMARK.md §10). */}
      <div className="min-h-0 flex-1 overflow-y-auto [scrollbar-gutter:stable]">
        {/* 고정·해제로 옮겨 간 행을 useFollowFocusOnReorder가 부드럽게 따라가도록 브라우저 스크롤 고정을 끈다 */}
        <div ref={folderListRef} className="flex flex-col gap-1 [overflow-anchor:none]">
          {isPending ? (
            <DelayedFallback className="flex items-center justify-center py-4">
              <Spinner />
            </DelayedFallback>
          ) : (
            folders?.map((folder) => (
              <FolderItem
                key={folder.id}
                folder={folder}
                selected={selectedKey === folder.id}
                onClick={() => onSelect(folder.id)}
                onDeleted={() => onSelect('all')}
                onPrefetch={() => prefetchFolder(folder.id)}
              />
            ))
          )}
        </div>

        {hasNoSearchResult && <NoMatchItem query={searchQuery} />}

        {/* 폴더 목록을 받지 못했을 때 — 폴더 자리에만 안내와 다시 시도를 둔다. 폴더 선택 창과 같은 모양이고,
            "내 폴더" 라벨은 위 조건 그대로 감춘다(2026-11-03 사용자 선택, docs/BOOKMARK.md "사이드바·모바일 폴더
            목록을 받지 못했을 때") */}
        {isFolderListFailed && (
          <div className="flex flex-col items-center gap-2 px-3 py-4 text-center">
            <p className="text-sm text-fg-neutral-muted">{TEXTS.bookmark.folder.listLoadFailed}</p>
            <Button type="button" variant="outline" size="sm" onClick={retryFolderList}>
              <RotateCw aria-hidden="true" />
              {TEXTS.buttons.retry}
            </Button>
          </div>
        )}
      </div>
    </aside>
  );
}

// ==================== sub-components ====================

interface FixedItemProps {
  icon: React.ReactNode;
  label: string;
  count?: number;
  selected: boolean;
  onClick: () => void;
  onPrefetch?: () => void;
}

// 사이드바의 행·버튼은 터치 태블릿·폰 가로에서 44px, 마우스에서는 원래 밀도다(md:pointer-fine:,
// docs/BOOKMARK.md §5 "터치 기기 버튼 44px")
function FixedItem({ icon, label, count, selected, onClick, onPrefetch }: FixedItemProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      onClick={onClick}
      onMouseEnter={onPrefetch}
      onFocus={onPrefetch}
      className={cn(
        'h-auto min-h-11 justify-start gap-3 px-3 py-2 text-sm md:pointer-fine:min-h-0',
        selected && 'bg-bg-transparent-pressed font-medium'
      )}
    >
      <span className={selected ? 'text-fg-brand' : 'text-fg-neutral-muted'}>{icon}</span>
      <span className="flex-1 text-left">{label}</span>
      {typeof count === 'number' && <span className="text-xs text-fg-neutral-muted">{count}</span>}
    </Button>
  );
}

interface FolderItemProps {
  folder: BookmarkFolder;
  selected: boolean;
  onClick: () => void;
  onDeleted: () => void;
  onPrefetch?: () => void;
}

function FolderItem({ folder, selected, onClick, onDeleted, onPrefetch }: FolderItemProps) {
  const {
    isPinned,
    queuePinToggle,
    handleMenuCloseAutoFocus,
    renaming,
    startRename,
    name,
    setName,
    nameError,
    nameLength,
    nameCountId,
    isUpdating,
    submitRename,
    cancelRename,
    handleRenameKeyDown,
    handleDelete,
  } = useFolderItem(folder, selected, onDeleted);
  const showPending = useDelayedLoading(isUpdating, MUTATION_PROGRESS_DELAY_MS);
  const { menuOpen, setMenuOpen, handleRenameBlur } = useFolderNavHiddenGuard({
    shownOn: 'wide',
    submitRename,
  });

  if (renaming) {
    return (
      <div
        className="flex flex-col gap-1 px-3 py-1"
        data-pending-grace={isUpdating && !showPending}
      >
        <div className="flex items-center gap-2">
          {isPinned ? (
            <Pin className="h-4 w-4 text-fg-neutral-muted shrink-0" />
          ) : (
            <Bookmark className="h-4 w-4 text-fg-neutral-muted shrink-0" />
          )}
          <Input
            autoFocus
            enterKeyHint="done"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={handleRenameBlur}
            onKeyDown={handleRenameKeyDown}
            disabled={isUpdating}
            aria-invalid={nameError !== null}
            aria-describedby={nameCountId}
            className="h-7 flex-1"
          />
        </div>
        {nameError && (
          <p className="text-xs text-fg-critical">
            <SentenceText>{nameError}</SentenceText>
          </p>
        )}
        {/* 아래 새 폴더 입력과 같은 모양 — 같은 줄이면 입력이 103px로 줄어 14자 이름이 5자만 보이고, 아래 줄은 자리가
            남아 글자로 쓴다(2026-11-04 사용자 선택, docs/BOOKMARK.md §5 "이름 바꾸기 취소·저장 버튼") */}
        <div className="flex justify-end gap-1">
          {/* 글자 수는 버튼 줄 왼쪽 빈자리 — 줄을 새로 만들지 않아 높이가 그대로다(2026-11-04 사용자 선택,
              docs/BOOKMARK.md §5 "폴더 이름 글자 수") */}
          <CharacterCount
            id={nameCountId}
            current={nameLength}
            max={BOOKMARK_FOLDER_NAME_MAX_LENGTH}
            suffix={TEXTS.bookmark.folder.nameCountSuffix}
            className="mr-auto self-center"
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-11 md:pointer-fine:h-7"
            // 누르는 순간 입력에서 포커스가 빠지면 blur 저장(submitRename)이 취소보다 먼저 나간다 —
            // 포커스 이동을 막는다(docs/BOOKMARK.md §5 "이름 바꾸기 취소·저장 버튼")
            onMouseDown={(e) => e.preventDefault()}
            onClick={cancelRename}
            disabled={isUpdating}
          >
            {TEXTS.buttons.cancel}
          </Button>
          <Button
            type="button"
            size="sm"
            className="h-11 md:pointer-fine:h-7"
            onClick={submitRename}
            disabled={!name.trim() || nameError !== null || isUpdating}
          >
            {showPending ? (
              <span className="animate-in fade-in duration-d4">
                <Loader2 className="size-4 animate-spin" />
              </span>
            ) : (
              TEXTS.bookmark.folder.renameSubmit
            )}
          </Button>
        </div>
      </div>
    );
  }

  return (
    // 래퍼에 여백(pl-3/pr-1/py-1/gap-2)을 두지 않는다 — hover:bg-bg-transparent-pressed가 이 div 전체에
    // 걸리는데, 안쪽 버튼들 사이 여백만큼은 실제 클릭 영역(button)이 아니라 커서가
    // default로 풀리는 구멍이 생겨 마우스를 세로로 훑을 때 pointer가 깜빡였다(2026-09-11,
    // 좌표 스윕으로 실측). 대신 버튼들이 그 여백을 흡수해 행 전체를 채운다. ⋮ 메뉴는
    // 카운트와 자리를 공유하지 않고 자기 폭(마우스 size-9, 터치 size-11)만큼 별도로 차지한다 — 겹쳐서
    // hover 시 카운트를 숨기는 방식도 검토했으나 겹침 처리보다 이 편이 단순하다.
    <div
      data-folder-id={folder.id}
      className={cn(
        'group flex items-center rounded-md text-sm hover-or-open:bg-bg-transparent-pressed',
        selected && 'bg-bg-transparent-pressed font-medium'
      )}
    >
      <Button
        type="button"
        variant="ghost"
        onClick={onClick}
        onMouseEnter={onPrefetch}
        onFocus={onPrefetch}
        className="h-auto min-h-11 min-w-0 flex-1 justify-start gap-3 px-3 py-2 md:pointer-fine:min-h-0"
      >
        {/* 고정한 폴더는 북마크 아이콘 자리에 핀을 둔다 — 이름 칸을 줄이지 않는다(docs/BOOKMARK.md §5) */}
        {isPinned ? (
          <Pin
            role="img"
            aria-label={TEXTS.ariaLabels.folderPinned}
            className={cn('h-4 w-4', selected ? 'text-fg-brand' : 'text-fg-neutral-muted')}
          />
        ) : (
          <Bookmark
            className={cn('h-4 w-4', selected ? 'text-fg-brand' : 'text-fg-neutral-muted')}
          />
        )}
        {/* 이름은 어절 단위로 줄바꿈하고 2줄에서 말줄임한다 — 전체 이름은 폴더를 열면 제목에 나온다
            (docs/BOOKMARK.md "폴더 이름 줄 수"). Button의 whitespace-nowrap을 풀고,
            min-w-0이 있어야 공백 없는 긴 이름도 폭 안에서 끊긴다 */}
        <span className="min-w-0 flex-1 text-left whitespace-normal line-clamp-2">
          {folder.name}
        </span>
        <span className="text-xs text-fg-neutral-muted">{folder.bookmarkCount}</span>
      </Button>

      <KebabMenu
        aria-label={TEXTS.ariaLabels.folderMenu}
        hoverReveal
        className="size-11 md:pointer-fine:size-9"
        open={menuOpen}
        onOpenChange={setMenuOpen}
        onCloseAutoFocus={handleMenuCloseAutoFocus}
      >
        <DropdownMenuItem onClick={queuePinToggle}>
          {isPinned ? TEXTS.bookmark.folder.unpin : TEXTS.bookmark.folder.pin}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={startRename}>{TEXTS.bookmark.folder.rename}</DropdownMenuItem>
        <DropdownMenuItem onClick={handleDelete} className="text-fg-critical">
          {TEXTS.buttons.delete}
        </DropdownMenuItem>
      </KebabMenu>
    </div>
  );
}

// 폴더 이름 검색 결과가 없을 때의 안내. 만들기는 위 "새 폴더 만들기"가 맡는다 — 누르면 검색어를 채워 연다(저장 모달의
// NoMatchRow와 같음, docs/BOOKMARK.md §5 "폴더 이름 검색")
function NoMatchItem({ query }: { query: string }) {
  return (
    <p className="px-3 pt-2 text-sm text-fg-neutral-muted">
      {TEXTS.bookmark.folder.searchNoMatch(query.trim())}
    </p>
  );
}

interface CreateFolderInputProps {
  searchQuery: string;
  onCreated: (folder: BookmarkFolder) => void;
}

function CreateFolderInput({ searchQuery, onCreated }: CreateFolderInputProps) {
  const { creating, startCreating, stopCreating } = useCreateFolderInput();

  if (creating) {
    return (
      <InlineCreateFolderInput
        initialName={searchQuery.trim()}
        onClose={stopCreating}
        onCreated={onCreated}
      />
    );
  }

  return (
    <Button
      type="button"
      variant="ghost"
      onClick={startCreating}
      className="h-auto min-h-11 justify-start gap-2 px-3 py-2 text-sm text-fg-neutral-muted md:pointer-fine:min-h-0"
    >
      <Plus className="h-4 w-4" />
      {TEXTS.bookmark.folder.create}
    </Button>
  );
}

interface InlineCreateFolderInputProps {
  initialName: string;
  onClose: () => void;
  onCreated: (folder: BookmarkFolder) => void;
}

function InlineCreateFolderInput({
  initialName,
  onClose,
  onCreated,
}: InlineCreateFolderInputProps) {
  const {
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
  } = useInlineCreateFolderInput(onClose, { initialName, onCreated });
  const showPending = useDelayedLoading(isPending, MUTATION_PROGRESS_DELAY_MS);

  return (
    // 사이드바 폭(w-60 = 240px)에서 [입력][취소][생성] 한 줄은 입력 텍스트 영역이
    // 66px밖에 안 남아 placeholder가 잘린다 — 입력 위 / 버튼 행 아래로 나눈다.
    <div
      className="flex flex-col gap-1 px-2 py-1 shrink-0"
      data-pending-grace={isPending && !showPending}
    >
      <Input
        autoFocus
        enterKeyHint="done"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        placeholder={TEXTS.bookmark.folder.namePlaceholder}
        disabled={isPending}
        aria-invalid={nameError !== null}
        aria-describedby={nameCountId}
        className="h-7 w-full"
      />
      {nameError && (
        <p className="text-xs text-fg-critical">
          <SentenceText>{nameError}</SentenceText>
        </p>
      )}
      <div className="flex justify-end gap-1">
        {/* 글자 수는 버튼 줄 왼쪽 빈자리 — 위 이름 바꾸기와 같은 자리(docs/BOOKMARK.md §5 "폴더 이름 글자 수") */}
        <CharacterCount
          id={nameCountId}
          current={nameLength}
          max={BOOKMARK_FOLDER_NAME_MAX_LENGTH}
          suffix={TEXTS.bookmark.folder.nameCountSuffix}
          className="mr-auto self-center"
        />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-11 md:pointer-fine:h-7"
          // 입력이 빈 상태로 취소를 누르면 mousedown이 blur를 먼저 발생시켜 폼이
          // 언마운트되고 click이 유실된다(handleBlur가 !name일 때 onClose를 호출).
          // 포커스 이동 자체를 막아 이 경합을 없앤다.
          onMouseDown={(e) => e.preventDefault()}
          onClick={handleCancel}
          disabled={isPending}
        >
          {TEXTS.buttons.cancel}
        </Button>
        <Button
          size="sm"
          className="h-11 md:pointer-fine:h-7"
          onClick={submit}
          disabled={!name.trim() || nameError !== null || isPending}
        >
          {showPending ? (
            <span className="animate-in fade-in duration-d4">
              <Loader2 className="size-4 animate-spin" />
            </span>
          ) : (
            TEXTS.bookmark.folder.createSubmit
          )}
        </Button>
      </div>
    </div>
  );
}
