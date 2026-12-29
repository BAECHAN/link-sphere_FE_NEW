import dayjs from 'dayjs';
import { BookmarkFolder } from '@/entities/bookmark/folder/model/bookmark-folder.schema';
import { RECENT_BOOKMARK_FOLDER_COUNT } from '@/entities/bookmark/folder/config/bookmark-folder.const';
import { BOOKMARK_FOLDER_NAME_MAX_LENGTH } from '@/entities/bookmark/folder/config/bookmark-folder.contract';
import { SERVER_ERROR_CODE } from '@/shared/config/error-code';
import { TEXTS } from '@/shared/config/texts';
import { ApiError } from '@/shared/types/common.type';
import { ErrorUtil } from '@/shared/utils/error.util';

// "최근 저장한 폴더"는 최대 RECENT_BOOKMARK_FOLDER_COUNT(3)개만 보여준다. 폴더
// 총수가 정확히 그 값과 같으면(= 저장 이력 있는 폴더가 전부 3개뿐) 최근 구획과
// "내 폴더"가 완전히 같은 3개를 정렬 기준만 바꿔(lastUsedAt vs sortOrder) 중복
// 노출하게 된다 — 사용자는 두 목록이 같은지 모르고 둘 다 훑어 스캔 비용만 두 배가
// 된다(NN/g, https://www.nngroup.com/articles/duplicate-links/). 폴더가 4개
// 이상이면 "내 폴더"가 최근 구획(3개 고정 상한)보다 항상 많아 완전 일치가
// 구조적으로 불가능하다(2026-09-21).
function wouldDuplicateMyFoldersSection(
  usedFolders: BookmarkFolder[],
  folders: BookmarkFolder[]
): boolean {
  return (
    usedFolders.length < RECENT_BOOKMARK_FOLDER_COUNT ||
    folders.length === RECENT_BOOKMARK_FOLDER_COUNT
  );
}

export class BookmarkFolderUtil {
  // bookmarkFolderApi.fetchBookmarkFolders는 specClient.get('/bookmark/folders')로
  // 캐싱만 할 뿐 런타임 파싱을 하지 않는다 — lastUsedAt은 타입(string | null) 그대로 BE가 보낸
  // ISO 문자열이고, 정렬 비교는 dayjs(value)로 감싸서 한다.
  static pickRecentFolders(folders: BookmarkFolder[]): BookmarkFolder[] {
    const usedFolders = folders.filter(
      (folder) => folder.lastUsedAt !== null && folder.lastUsedAt !== undefined
    );

    if (wouldDuplicateMyFoldersSection(usedFolders, folders)) {
      return [];
    }

    return [...usedFolders]
      .sort((a, b) => dayjs(b.lastUsedAt).valueOf() - dayjs(a.lastUsedAt).valueOf())
      .slice(0, RECENT_BOOKMARK_FOLDER_COUNT);
  }

  // 앞뒤 공백을 뺀 이름을 코드포인트로 센다 — 제출할 때 trim하고, BE도 trim 뒤 codePointCount로
  // 센다(string.length는 이모지 하나를 2로 센다).
  static nameLength(name: string): number {
    return [...name.trim()].length;
  }

  // 상한을 넘으면 입력 아래에 띄울 문구를 돌려준다.
  static nameLengthError(name: string): string | null {
    if (BookmarkFolderUtil.nameLength(name) <= BOOKMARK_FOLDER_NAME_MAX_LENGTH) {
      return null;
    }

    return TEXTS.validation.folderNameTooLong(BOOKMARK_FOLDER_NAME_MAX_LENGTH);
  }

  // 이름 저장 실패 문구 — 같은 이름 폴더가 있거나 폴더 수가 한도에 닿았으면(409) 그 이유를 알린다. 폴더 만들기와 이름
  // 바꾸기가 같이 쓴다. 한도는 만들 때만 걸린다.
  static resolveNameSaveErrorMessage(error: unknown, failedMessage: string): string {
    if (error instanceof ApiError && error.code === SERVER_ERROR_CODE.DUPLICATE_FOLDER_NAME) {
      return TEXTS.messages.error.folderNameDuplicate;
    }

    if (
      error instanceof ApiError &&
      error.code === SERVER_ERROR_CODE.BOOKMARK_FOLDER_LIMIT_EXCEEDED
    ) {
      return TEXTS.messages.error.folderLimitExceeded;
    }

    return ErrorUtil.resolveFailureMessage(error, failedMessage);
  }

  // 폴더 이름 검색 — 대소문자와 공백을 무시하고 부분 일치로 거른다. 검색어도 같은 정규화를 거친다. 공백을 지워 맞추는
  // 것은 BE 글 검색과 같다(BE PostSearchQuery.kt, docs/BOOKMARK.md §5 "폴더 이름 검색").
  static normalizeName(name: string): string {
    return name.toLowerCase().replace(/\s+/g, '');
  }

  static matchesName(name: string, query: string): boolean {
    return BookmarkFolderUtil.normalizeName(name).includes(BookmarkFolderUtil.normalizeName(query));
  }

  // 받은 순서를 그대로 두고 맞는 폴더만 남긴다. 공백뿐인 검색어는 거르지 않는다.
  static filterByName(folders: BookmarkFolder[], query: string): BookmarkFolder[] {
    if (!BookmarkFolderUtil.normalizeName(query)) {
      return folders;
    }

    return folders.filter((folder) => BookmarkFolderUtil.matchesName(folder.name, query));
  }

  // pinnedAt은 lastUsedAt처럼 BE가 null로 보낸다(JsonInclude.ALWAYS). 옛 캐시·픽스처엔 키가 없을 수 있어
  // undefined도 고정 안 함으로 본다.
  static isPinned(folder: BookmarkFolder): boolean {
    return folder.pinnedAt !== null && folder.pinnedAt !== undefined;
  }

  // "내 폴더" 정렬 — 고정한 폴더를 맨 위로 올린다. 고정한 순서(pinnedAt 오름차순)라 새로 고정한 폴더는 고정 묶음
  // 아래에 붙고 이미 고정한 폴더의 자리는 흔들리지 않는다. 같은 시각이면 sortOrder를 따르고, 고정하지 않은 폴더는
  // 받은 순서 그대로다(docs/BOOKMARK.md §5).
  static orderPinnedFirst(folders: BookmarkFolder[]): BookmarkFolder[] {
    const pinnedFolders = folders
      .filter((folder) => BookmarkFolderUtil.isPinned(folder))
      .sort(
        (a, b) =>
          dayjs(a.pinnedAt).valueOf() - dayjs(b.pinnedAt).valueOf() || a.sortOrder - b.sortOrder
      );
    const unpinnedFolders = folders.filter((folder) => !BookmarkFolderUtil.isPinned(folder));

    return [...pinnedFolders, ...unpinnedFolders];
  }
}
