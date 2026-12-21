import {
  Bookmark,
  BookmarkX,
  Check,
  FolderPlus,
  Loader2,
  Pin,
  Plus,
  RotateCw,
  X,
} from 'lucide-react';
import { Dialog, DialogTitle, DialogDescription } from '@baechan/ui/atoms/dialog';
import { SheetDialogContent } from '@baechan/ui/elements/dialog/SheetDialogContent';
import { Button } from '@baechan/ui/atoms/button';
import { Input } from '@baechan/ui/atoms/input';
import { SentenceText } from '@baechan/ui/atoms/sentence-text';
import { SearchInput } from '@baechan/ui/elements/SearchInput';
import { Spinner } from '@baechan/ui/atoms/spinner';
import { Skeleton } from '@baechan/ui/atoms/skeleton';
import { CharacterCount } from '@baechan/ui/elements/CharacterCount';
import { useIsMobile } from '@/shared/hooks/useIsMobile';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { useDelayedLoading } from '@baechan/ui/lib/hooks/useDelayedLoading';
import { MUTATION_PROGRESS_DELAY_MS } from '@/shared/config/const';
import { TEXTS } from '@/shared/config/texts';
import { DelayedFallback } from '@baechan/ui/elements/DelayedFallback';
import {
  useBookmarkFolderSelect,
  UNCATEGORIZED_PENDING_KEY,
} from '@/features/bookmark/select/hooks/useBookmarkFolderSelect';
import { useNewFolderInput } from '@/features/bookmark/select/hooks/useNewFolderInput';
import type { BookmarkFolder } from '@/entities/bookmark/folder/model/bookmark-folder.schema';
import { BookmarkFolderUtil } from '@/entities/bookmark/folder/utils/bookmark-folder.util';
import { BOOKMARK_FOLDER_NAME_MAX_LENGTH } from '@/entities/bookmark/folder/config/bookmark-folder.contract';

interface BookmarkFolderSelectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 창이 닫힌 뒤 초점을 직접 옮길 때만 넘긴다 — 연 버튼이 화면에서 사라질 수 있는 카드 북마크 창. 없으면 연 버튼으로 돌아간다 */
  onCloseAutoFocus?: (event: Event) => void;
  /** 헤더 보조 문구 — 즉시 저장(PostCardBookmarkFolderDialog)인지 지연 선택(PostCreateBookmarkFolderField)인지가 달라 호출부가 정한다 */
  description: string;
  isBookmarked: boolean;
  selectedFolderIds: string[];
  onSelectUncategorized: () => void | Promise<void>;
  onSelectFolder: (folder: BookmarkFolder) => void | Promise<void>;
  /** 새 폴더를 만든 직후 알림 — 골라도 저장 알림이 뜨지 않는 지연 선택에서만 넘긴다 */
  onFolderCreated?: (folder: BookmarkFolder) => void;
  /** 목록 맨 아래 destructive 행. 넘기지 않으면 미노출 */
  dangerAction?: { label: string; onClick: () => void | Promise<void> };
  /** 탭해도 안 닫히는 지연 선택에서 하단 '확인' 버튼을 붙인다 */
  showConfirmButton?: boolean;
}

/**
 * 세로 모바일 시트는 폴더 수와 상관없이 같은 높이로 뜬다 — 폴더가 적어도 넓게 열리고, 새 폴더 입력을 열거나 폴더가
 * 늘어도 높이가 변하지 않는다(2026-11-10 사용자 결정, docs/BOOKMARK.md §5 "창 높이"). 화면 높이를 다 달라고 하면
 * SheetDialogContent의 상한(70dvh)이 잘라, 값을 여기 다시 적지 않아도 상한 높이가 된다.
 */
const MOBILE_SHEET_FILL_HEIGHT = 'h-dvh';

/**
 * 폴더 이름을 입력하느라 화면 키보드가 떠 있는 동안만 상한을 화면 위쪽 16px 아래까지 올린다 — 70dvh가 키보드 위에 남은
 * 높이에 다시 걸려 검색 결과가 한 줄만 보였다(2026-12-19 사용자 선택, docs/BOOKMARK.md §5 "창 높이").
 */
const MOBILE_SHEET_KEYBOARD_MAX_HEIGHT = 'max-h-[calc(100dvh-1rem)]';

/**
 * 북마크 폴더 선택 UI — 카드 북마크 버튼의 즉시 저장(PostCardBookmarkFolderDialog)과 등록 폼의 지연 선택
 * (PostCreateBookmarkFolderField)이 공유하는 프레젠테이션 컴포넌트. 저장 동작은 콜백으로 주입받는다.
 * 로직 전부는 useBookmarkFolderSelect가 소유하고, 여기는 JSX만 남긴다.
 * - 데스크탑: 중앙 모달 / 모바일: 하단 BottomSheet
 * - 폴더 목록만 스크롤되고 새 폴더 만들기(헤더 아래)·하단 destructive 행은 항상 보인다
 *   (2026-09-11 — 폴더가 많아지면 이 두 행이 스크롤에 묻혀 안 보이던 문제 수정)
 */
export function BookmarkFolderSelectDialog({
  open,
  onOpenChange,
  onCloseAutoFocus,
  description,
  isBookmarked,
  selectedFolderIds,
  onSelectUncategorized,
  onSelectFolder,
  onFolderCreated,
  dangerAction,
  showConfirmButton,
}: BookmarkFolderSelectDialogProps) {
  const isMobile = useIsMobile();
  const {
    isPending,
    isFolderListFailed,
    retryFolderList,
    folders,
    folderListRef,
    isKeyboardOpen,
    uncategorizedCount,
    recentFolders,
    isUncategorizedSelected,
    pendingKey,
    isAnyPending,
    creatingMode,
    setCreatingMode,
    handleSelectUncategorized,
    handleSelectFolder,
    handleFolderCreated,
    handleCancelCreate,
    searchQuery,
    setSearchQuery,
    clearSearch,
    isSearching,
    showSearch,
    isUncategorizedVisible,
    hasNoSearchResult,
  } = useBookmarkFolderSelect({
    open,
    isBookmarked,
    selectedFolderIds,
    onSelectUncategorized,
    onSelectFolder,
    onFolderCreated,
  });
  const showPending = useDelayedLoading(isAnyPending, MUTATION_PROGRESS_DELAY_MS);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <SheetDialogContent
        isMobile={isMobile}
        className={cn(
          isMobile && MOBILE_SHEET_FILL_HEIGHT,
          isMobile && isKeyboardOpen && MOBILE_SHEET_KEYBOARD_MAX_HEIGHT
        )}
        onCloseAutoFocus={onCloseAutoFocus}
        onEscapeKeyDown={(e) => {
          // Radix는 document capture 단계에서 ESC를 먼저 가로채므로(react-use-escape-keydown),
          // 아래 Input의 onKeyDown에서 stopPropagation 해도 모달이 먼저 닫힌다. 생성 폼이
          // 열려 있을 때는 여기서 dismiss를 막고 폼만 접는다. dialog.tsx가 IME 조합 중
          // ESC는 이 콜백 자체를 호출하지 않으므로 조합 방어와 충돌하지 않는다.
          // 새 폴더 입력 접기 → 폴더 이름 검색어 지우기 → 닫기 순서다. 검색어가 있으면 한 번 더 눌러야 닫힌다
          // (2026-12-07 사용자 선택, docs/BOOKMARK.md §5 "폴더 이름 검색")
          if (creatingMode) {
            e.preventDefault();
            handleCancelCreate();

            return;
          }

          if (searchQuery) {
            e.preventDefault();
            clearSearch();
          }
        }}
      >
        {/* 헤더 */}
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div>
            {/* eslint-disable-next-line custom-tailwind/no-raw-title -- 기본 제목 토큰(18px)보다 작게 둔 대화상자 제목. text-base가 토큰을 통째로 바꿔 두께도 빠지므로 지금 모습(16px·600)을 직접 준다 */}
            <DialogTitle className="text-base font-semibold">
              {TEXTS.bookmark.folder.selectorTitle}
            </DialogTitle>
            <DialogDescription className="text-xs">{description}</DialogDescription>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => onOpenChange(false)}
            aria-label={TEXTS.ariaLabels.close}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {isPending ? (
          <FolderListLoading isMobile={isMobile} dangerActionLabel={dangerAction?.label} />
        ) : (
          <>
            {/* 폴더 이름 검색 — 폴더가 많을 때만 헤더 바로 아래 고정. 열 때 자동으로 커서를 두지 않는다 — 모바일은
                화면 키보드가 목록을 가린다(docs/BOOKMARK.md §5 "폴더 이름 검색") */}
            {showSearch && (
              <div className="border-b px-4 py-2">
                <SearchInput
                  aria-label={TEXTS.ariaLabels.folderNameSearch}
                  placeholder={TEXTS.placeholders.folderNameSearch}
                  enterKeyHint="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    // 칠 때마다 이미 걸러지므로 Enter("검색" 키)는 커서를 빼 화면 키보드만 내린다. 첫 결과에
                    // 저장하지 않는다 — 행을 누르는 순간 저장되는 창이라 실수 저장이 된다(2026-12-07 사용자 선택)
                    if (e.nativeEvent.isComposing) {
                      return;
                    }

                    if (e.key === 'Enter') {
                      e.currentTarget.blur();
                    }
                  }}
                  onClear={clearSearch}
                />
                {/* 걸러질 때마다 결과 수를 읽어 준다. 검색칸과 함께 늘 두어야 바뀐 글자를 알린다 */}
                <p role="status" className="sr-only">
                  {isSearching
                    ? TEXTS.ariaLabels.folderSearchResultCount(
                        folders.length + (isUncategorizedVisible ? 1 : 0)
                      )
                    : ''}
                </p>
              </div>
            )}

            {/* 새 폴더 만들기 — 헤더 바로 아래 고정, 스크롤 밖(2026-09-11). 헤더의 border-b가
                위쪽 경계를 이미 그리므로 이 블록은 아래쪽에만 border-b를 둔다 */}
            <ul className="py-1 border-b">
              {creatingMode ? (
                <NewFolderInput
                  initialName={searchQuery.trim()}
                  onCancel={handleCancelCreate}
                  onCreated={handleFolderCreated}
                />
              ) : (
                <li>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setCreatingMode(true)}
                    className="h-auto w-full justify-start gap-2 rounded-none px-4 py-2.5 text-sm text-fg-neutral-muted"
                  >
                    <Plus className="h-4 w-4" />
                    {TEXTS.bookmark.folder.create}
                  </Button>
                </li>
              )}
            </ul>

            {/* 본문 — 폴더 목록만 스크롤. 창 전체 높이 상한(SheetDialogContent) 안에서 위아래 고정 행을 뺀
                만큼만 차지한다. 모바일 시트는 창 높이가 정해져 있어 남는 높이를 다 채운다 — 폴더가 적어도
                아래 고정 행이 시트 바닥에 붙는다. 데스크톱은 넓은 화면에서도 384px를 넘지 않게 지금 높이를 둔다.
                폴더 이름 검색칸이 있으면 데스크톱도 384px로 고정한다 — 걸러져 목록이 줄면 가운데 놓인 창이 줄며
                검색칸이 치는 동안 아래로 움직였다(2026-12-07 사용자 선택). 검색칸은 폴더 9개 이상일 때만 보여
                검색 전에는 원래도 384px를 채운다 */}
            <div
              className={cn(
                'min-h-0 overflow-y-auto',
                isMobile ? 'flex-1' : showSearch ? 'h-96' : 'max-h-96'
              )}
            >
              <ul ref={folderListRef} className="py-1">
                {/* 미분류 — 목록 없이도 저장할 수 있다. 목록을 받지 못했으면 개수를 모르니 0으로 보이지 않게 감춘다 */}
                {isUncategorizedVisible && (
                  <FolderRow
                    icon={<Bookmark className="h-4 w-4" />}
                    name={TEXTS.bookmark.folder.uncategorized}
                    count={isFolderListFailed ? undefined : uncategorizedCount}
                    isSelected={isUncategorizedSelected}
                    isPending={pendingKey === UNCATEGORIZED_PENDING_KEY}
                    onClick={handleSelectUncategorized}
                  />
                )}

                {hasNoSearchResult && <NoMatchRow query={searchQuery} />}

                {/* 폴더 목록을 받지 못했을 때 — 폴더 자리에만 안내와 다시 시도를 둔다(2026-11-03 사용자 선택,
                    docs/BOOKMARK.md "목록을 받지 못하면"). 모양은 LoadMoreError와 같다 */}
                {isFolderListFailed && (
                  <li className="flex flex-col items-center gap-2 border-t p-4">
                    <p className="text-sm text-fg-neutral-muted">
                      {TEXTS.bookmark.folder.listLoadFailed}
                    </p>
                    <Button type="button" variant="outline" size="sm" onClick={retryFolderList}>
                      <RotateCw aria-hidden="true" />
                      {TEXTS.buttons.retry}
                    </Button>
                  </li>
                )}

                {/* 최근 저장한 폴더 — split menu 상단 구획. 아래 본 목록에서 빼지 않고 그대로 중복 표시한다 */}
                {recentFolders.length > 0 && (
                  <>
                    <li className="px-4 pt-3 pb-1 text-group-label text-fg-neutral-muted border-t">
                      {TEXTS.bookmark.folder.recentSection}
                    </li>
                    {recentFolders.map((folder) => (
                      <FolderRow
                        key={`recent-${folder.id}`}
                        icon={renderFolderIcon(folder)}
                        name={folder.name}
                        count={folder.bookmarkCount}
                        isSelected={selectedFolderIds.includes(folder.id)}
                        isPending={pendingKey === folder.id}
                        onClick={() => handleSelectFolder(folder)}
                      />
                    ))}
                  </>
                )}

                {/* 내 폴더 — 위 "최근 저장한 폴더"와 겹치더라도 그대로 중복 표시한다.
                    헤더가 최근 구획과의 경계선 역할도 겸한다 */}
                {folders.length > 0 && !isSearching && (
                  <li className="px-4 pt-3 pb-1 text-group-label text-fg-neutral-muted border-t">
                    {TEXTS.bookmark.folder.myFolders}
                  </li>
                )}

                {/* 폴더 목록 — 소속된 모든 폴더에 ✓ 표시 (다중 폴더 소속 가능) */}
                {folders.map((folder) => (
                  <FolderRow
                    key={folder.id}
                    folderId={folder.id}
                    icon={renderFolderIcon(folder)}
                    name={folder.name}
                    count={folder.bookmarkCount}
                    isSelected={selectedFolderIds.includes(folder.id)}
                    isPending={pendingKey === folder.id}
                    onClick={() => handleSelectFolder(folder)}
                  />
                ))}
              </ul>
            </div>

            {/* 하단 destructive 행 — 스크롤 밖 고정. 카드 북마크 모달은 '북마크 제거', 등록 폼은
                '북마크 안 함'. 넘기지 않으면 렌더하지 않는다(카드 북마크 모달은 열 때 북마크가
                아니었으면 미노출) */}
            {dangerAction && (
              <ul className="py-1">
                <li>
                  <Button
                    type="button"
                    variant="none"
                    onClick={dangerAction.onClick}
                    disabled={isAnyPending}
                    data-pending-grace={isAnyPending && !showPending}
                    className="h-auto w-full justify-start gap-2 rounded-none px-4 py-2.5 text-sm text-fg-critical hover:bg-bg-critical-solid/10 hover:text-fg-critical-contrast border-t"
                  >
                    <BookmarkX className="h-4 w-4" />
                    {dangerAction.label}
                  </Button>
                </li>
              </ul>
            )}
          </>
        )}

        {/* 확인 — 지연 선택(등록 폼)에서만. 탭해도 즉시 닫히지 않으므로 여기서 닫아야 선택이 확정된다 */}
        {showConfirmButton && (
          <div className="border-t p-3">
            <Button type="button" className="w-full" onClick={() => onOpenChange(false)}>
              {TEXTS.buttons.confirm}
            </Button>
          </div>
        )}
      </SheetDialogContent>
    </Dialog>
  );
}

/** 골격 행 텍스트 폭 — 같은 폭이 반복되면 가짜 화면처럼 보여 길이를 섞는다 */
const SKELETON_ROW_WIDTHS = ['w-3/5', 'w-2/5', 'w-2/3'];

interface FolderListLoadingProps {
  isMobile: boolean;
  dangerActionLabel?: string;
}

/**
 * 폴더 목록을 기다리는 동안의 화면 — 목록이 도착하면 모달이 작게 떴다가 늘어나던 문제로
 * (2026-09-30) 실제 목록과 같은 자리를 먼저 잡는다. 데이터 없이 그릴 수 있는 "새 폴더
 * 만들기"·"미분류"·하단 destructive 행은 그대로 보여주고, 폴더 자리에만 골격을 둔다
 * (선례: widgets/post/post-list/ui/PostCardSkeleton.tsx). 각 행의 높이는 FolderRow와 같게
 * 고정해 두고 골격만 DelayedFallback으로 500ms 뒤 보여준다 — 응답이 빠를 때 골격이
 * 번쩍였다 사라지지 않게 하면서도 자리는 처음부터 잡혀 있다.
 */
function FolderListLoading({ isMobile, dangerActionLabel }: FolderListLoadingProps) {
  return (
    <>
      <ul className="py-1 border-b">
        <li>
          <Button
            type="button"
            variant="ghost"
            disabled
            className="h-auto w-full justify-start gap-2 rounded-none px-4 py-2.5 text-sm text-fg-neutral-muted"
          >
            <Plus className="h-4 w-4" />
            {TEXTS.bookmark.folder.create}
          </Button>
        </li>
      </ul>

      <div className={cn('min-h-0 overflow-y-auto', isMobile ? 'flex-1' : 'max-h-96')}>
        <ul className="py-1" aria-busy="true">
          {/* 목록이 오기 전엔 눌러도 저장할 수 없으므로 "새 폴더 만들기"처럼 비활성으로 보인다 —
              평소 행과 똑같이 그리면 느린 네트워크에서 눌렀을 때 아무 반응이 없어 고장처럼 읽힌다 */}
          <li>
            <Button
              type="button"
              variant="ghost"
              disabled
              className="h-11 w-full justify-start gap-3 rounded-none px-4 text-sm md:h-10"
            >
              {/* FolderRow와 같이 아이콘을 span으로 감싼다 — Button은 svg가 직접 자식이면 좌우
                  여백을 줄여(has-[>svg]:px-3) 도착 후 행과 아이콘 위치가 어긋난다 */}
              <span className="text-fg-neutral-muted">
                <Bookmark className="h-4 w-4" />
              </span>
              <span className="flex-1 text-left">{TEXTS.bookmark.folder.uncategorized}</span>
              <DelayedFallback>
                <Skeleton className="h-3 w-4" />
              </DelayedFallback>
              <span className="h-4 w-4 shrink-0" />
            </Button>
          </li>

          {/* "내 폴더" 그룹 제목 자리 — 실제 제목과 같은 여백·줄 높이(16px) */}
          <li className="px-4 pt-3 pb-1 border-t">
            <div className="h-4">
              <DelayedFallback>
                <Skeleton className="h-3 w-12" />
              </DelayedFallback>
            </div>
          </li>

          {SKELETON_ROW_WIDTHS.map((widthClassName) => (
            <li key={widthClassName} className="flex h-11 items-center px-4 md:h-10">
              <DelayedFallback className="flex w-full items-center gap-3">
                <Skeleton className="h-4 w-4 shrink-0" />
                <Skeleton className={cn('h-3.5', widthClassName)} />
                <span className="flex-1" />
                <Skeleton className="h-3 w-4" />
                <span className="h-4 w-4 shrink-0" />
              </DelayedFallback>
            </li>
          ))}
        </ul>
        {/* 스크린리더용 로딩 알림 — 이전 스피너(role="status")와 같은 안내를 유지한다 */}
        <Spinner className="sr-only" />
      </div>

      {dangerActionLabel && (
        <ul className="py-1">
          <li>
            <Button
              type="button"
              variant="none"
              disabled
              className="h-auto w-full justify-start gap-2 rounded-none px-4 py-2.5 text-sm text-fg-critical border-t"
            >
              <BookmarkX className="h-4 w-4" />
              {dangerActionLabel}
            </Button>
          </li>
        </ul>
      )}
    </>
  );
}

// 고정한 폴더는 북마크 아이콘 자리에 핀을 둔다 — 이름 칸을 줄이지 않는다(docs/BOOKMARK.md §5)
function renderFolderIcon(folder: BookmarkFolder) {
  return BookmarkFolderUtil.isPinned(folder) ? (
    <Pin role="img" aria-label={TEXTS.ariaLabels.folderPinned} className="h-4 w-4" />
  ) : (
    <Bookmark className="h-4 w-4" />
  );
}

interface FolderRowProps {
  /** 새로 만든 폴더 줄을 찾는 표시(useScrollToCreatedBookmarkFolder) — "내 폴더" 목록의 줄에만 넘긴다 */
  folderId?: string;
  icon: React.ReactNode;
  name: string;
  count?: number;
  isSelected: boolean;
  isPending: boolean;
  onClick: () => void;
}

function FolderRow({
  folderId,
  icon,
  name,
  count,
  isSelected,
  isPending,
  onClick,
}: FolderRowProps) {
  const showPending = useDelayedLoading(isPending, MUTATION_PROGRESS_DELAY_MS);

  return (
    <li data-folder-id={folderId}>
      <Button
        type="button"
        variant="ghost"
        onClick={onClick}
        disabled={isPending}
        data-pending-grace={isPending && !showPending}
        className={cn(
          'h-auto min-h-11 w-full justify-start gap-3 rounded-none px-4 py-2.5 text-sm md:pointer-fine:min-h-0',
          isSelected && 'font-medium'
        )}
      >
        <span className="text-fg-neutral-muted">{icon}</span>
        {/* 말줄임 대신 어절 단위 줄바꿈(docs/BOOKMARK.md "폴더 이름 길이") — Button의 whitespace-nowrap을 푼다 */}
        <span className="min-w-0 flex-1 text-left whitespace-normal">{name}</span>
        {typeof count === 'number' && (
          <span className="text-xs text-fg-neutral-muted">{count}</span>
        )}
        {/* 미선택·비저장 상태에도 자리를 비워둔다 — 체크가 나타날 때 개수 숫자가 밀리지 않도록 */}
        <span className="flex h-4 w-4 shrink-0 items-center justify-center">
          {showPending ? (
            <span className="animate-in fade-in duration-d4">
              <Loader2 className="h-4 w-4 animate-spin text-fg-neutral-muted" />
            </span>
          ) : isSelected ? (
            <Check className="h-4 w-4 text-fg-brand" />
          ) : null}
        </span>
      </Button>
    </li>
  );
}

// 폴더 이름 검색 결과가 없을 때의 안내. 만들기는 위 "새 폴더 만들기"가 맡는다 — 누르면 검색어를 채워 연다
// (docs/BOOKMARK.md §5 "폴더 이름 검색")
function NoMatchRow({ query }: { query: string }) {
  return (
    <li className="px-4 py-3 text-sm text-fg-neutral-muted">
      {TEXTS.bookmark.folder.searchNoMatch(query.trim())}
    </li>
  );
}

interface NewFolderInputProps {
  /** 처음 채울 이름 — 폴더 이름 검색 중에 열면 그 검색어다 */
  initialName: string;
  onCancel: () => void;
  onCreated: (folder: BookmarkFolder) => Promise<void>;
}

// 새 폴더 이름 입력 — 입력값을 이 컴포넌트에 둬서 한 글자마다 모달 본문과 폴더 행이 다시 그려지지 않게 한다
// (useNewFolderInput 참고, 선례: widgets/bookmark/folder-nav의 InlineCreateFolderInput)
function NewFolderInput({ initialName, onCancel, onCreated }: NewFolderInputProps) {
  const {
    newFolderName,
    setNewFolderName,
    newFolderNameError,
    newFolderNameLength,
    newFolderNameCountId,
    isCreating,
    handleCreateAndSelect,
  } = useNewFolderInput({ initialName, onCreated });
  const showPending = useDelayedLoading(isCreating, MUTATION_PROGRESS_DELAY_MS);

  return (
    <li className="flex flex-col gap-1 px-4 py-2.5" data-pending-grace={isCreating && !showPending}>
      <div className="flex items-center gap-2">
        <FolderPlus className="h-4 w-4 shrink-0 text-fg-neutral-muted" />
        <Input
          autoFocus
          enterKeyHint="done"
          placeholder={TEXTS.bookmark.folder.namePlaceholder}
          value={newFolderName}
          onChange={(e) => setNewFolderName(e.target.value)}
          onKeyDown={(e) => {
            // IME(한글 등) 조합 중 엔터는 무시. ESC는 Dialog의 onEscapeKeyDown이
            // 소유한다(BookmarkFolderSelectDialog 참고) — 여기서 또 처리하면 같은 일을 두 번 하게 된다
            if (e.nativeEvent.isComposing) {
              return;
            }

            if (e.key === 'Enter') {
              handleCreateAndSelect();
            }
          }}
          className="h-8 flex-1"
          disabled={isCreating}
          aria-invalid={newFolderNameError !== null}
          aria-describedby={newFolderNameCountId}
        />
        <Button type="button" variant="ghost" size="sm" onClick={onCancel} disabled={isCreating}>
          {TEXTS.buttons.cancel}
        </Button>
        <Button
          size="sm"
          onClick={handleCreateAndSelect}
          disabled={!newFolderName.trim() || newFolderNameError !== null || isCreating}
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
      {/* 글자 수는 입력 아래 줄 오른쪽 — 입력·취소·생성이 한 줄이라 같은 줄에 두면 입력이 221px에서 170px로 준다
          (393px 폰, 2026-11-04 사용자 선택, docs/BOOKMARK.md §5 "폴더 이름 글자 수"). 넘친 이유는 왼쪽에 둔다 */}
      <div className="flex items-start gap-2">
        {newFolderNameError && (
          <p className="min-w-0 flex-1 text-xs text-fg-critical">
            <SentenceText>{newFolderNameError}</SentenceText>
          </p>
        )}
        <CharacterCount
          id={newFolderNameCountId}
          current={newFolderNameLength}
          max={BOOKMARK_FOLDER_NAME_MAX_LENGTH}
          suffix={TEXTS.bookmark.folder.nameCountSuffix}
          className="ml-auto shrink-0"
        />
      </div>
    </li>
  );
}
