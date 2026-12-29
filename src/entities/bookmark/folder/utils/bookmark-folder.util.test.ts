import { describe, expect, it } from 'vitest';
import { BookmarkFolderUtil } from '@/entities/bookmark/folder/utils/bookmark-folder.util';
import { BookmarkFolder } from '@/entities/bookmark/folder/model/bookmark-folder.schema';
import { SERVER_ERROR_CODE } from '@/shared/config/error-code';
import { TEXTS } from '@/shared/config/texts';
import { ApiError } from '@/shared/types/common.type';

// lastUsedAt은 BE가 실제로 보내는 원시 ISO 문자열 그대로 다룬다 — apiClient는 이 필드를
// Date로 파싱하지 않는다(bookmark-folder.util.ts 참고). 정렬은 dayjs가 하므로 문자열이면
// 충분하다.
function makeFolder(
  overrides: Partial<BookmarkFolder> & Pick<BookmarkFolder, 'id'>
): BookmarkFolder {
  return {
    name: overrides.id,
    sortOrder: 0,
    bookmarkCount: 0,
    lastUsedAt: undefined,
    ...overrides,
  };
}

describe('BookmarkFolderUtil', () => {
  describe('pickRecentFolders', () => {
    it('저장 이력 있는 폴더가 3개 미만이면 폴더 총수가 많아도 빈 배열을 반환한다', () => {
      const folders = [
        makeFolder({ id: 'f1', lastUsedAt: '2025-01-01' }),
        makeFolder({ id: 'f2', lastUsedAt: '2025-01-02' }),
        makeFolder({ id: 'f3' }),
        makeFolder({ id: 'f4' }),
        makeFolder({ id: 'f5' }),
        makeFolder({ id: 'f6' }),
      ];

      expect(BookmarkFolderUtil.pickRecentFolders(folders)).toEqual([]);
    });

    it('폴더가 정확히 3개고 전부 저장 이력이 있으면(완전 일치) 빈 배열을 반환한다', () => {
      // 최근 구획은 최대 3개까지만 보여준다(RECENT_BOOKMARK_FOLDER_COUNT). 전체 폴더가
      // 정확히 3개면 "내 폴더" 본 목록도 정확히 이 3개와 같아져, 정렬 기준만
      // (lastUsedAt vs sortOrder) 다른 채로 완전히 같은 목록이 두 번 뜨게 된다 — NN/g
      // 중복 링크 연구(https://www.nngroup.com/articles/duplicate-links/) 근거로 배제한다.
      const folders = [1, 2, 3].map((n) =>
        makeFolder({ id: `f${n}`, lastUsedAt: `2025-01-0${n}` })
      );

      expect(BookmarkFolderUtil.pickRecentFolders(folders)).toEqual([]);
    });

    it('폴더가 4개 이상이고 3개 이상 저장 이력이 있으면 최근 3개를 내림차순으로 반환한다', () => {
      // 4개부터는 "내 폴더"가 최근 구획(3개 고정 상한)보다 항상 많아 완전 일치가
      // 구조적으로 불가능하다 — split menu 본연의 스캔 비용 절감 효과가 유효하다.
      const folders = [1, 2, 3, 4].map((n) =>
        makeFolder({ id: `f${n}`, lastUsedAt: `2025-01-0${n}` })
      );

      expect(BookmarkFolderUtil.pickRecentFolders(folders).map((f) => f.id)).toEqual([
        'f4',
        'f3',
        'f2',
      ]);
    });

    it('저장 이력이 없는 폴더는 후보에서 제외한다', () => {
      const folders = [
        makeFolder({ id: 'f1', lastUsedAt: '2025-01-01' }),
        makeFolder({ id: 'f2', lastUsedAt: '2025-01-02' }),
        makeFolder({ id: 'f3', lastUsedAt: '2025-01-03' }),
        makeFolder({ id: 'f4' }),
        makeFolder({ id: 'f5' }),
      ];

      expect(BookmarkFolderUtil.pickRecentFolders(folders).map((f) => f.id)).toEqual([
        'f3',
        'f2',
        'f1',
      ]);
    });
  });

  describe('nameLength', () => {
    it('빈 이름은 0이다', () => {
      expect(BookmarkFolderUtil.nameLength('')).toBe(0);
    });

    it('앞뒤 공백은 세지 않는다 — 제출할 때 trim한다', () => {
      expect(BookmarkFolderUtil.nameLength('  가  ')).toBe(1);
    });

    it('이모지는 BE codePointCount처럼 한 글자로 센다', () => {
      expect(BookmarkFolderUtil.nameLength('😀'.repeat(15))).toBe(15);
    });

    it('가운데 공백은 센다', () => {
      expect(BookmarkFolderUtil.nameLength('React 공부')).toBe(8);
    });
  });

  describe('nameLengthError', () => {
    it('15자까지는 문구를 돌려주지 않는다', () => {
      expect(BookmarkFolderUtil.nameLengthError('가'.repeat(15))).toBeNull();
      expect(BookmarkFolderUtil.nameLengthError('W'.repeat(15))).toBeNull();
    });

    it('16자부터는 상한을 담은 문구를 돌려준다', () => {
      expect(BookmarkFolderUtil.nameLengthError('React 공부 자료 모음집 정리')).toBe(
        '폴더 이름은 15자까지 쓸 수 있어요.'
      );
    });

    it('앞뒤 공백은 세지 않는다 — 제출할 때 trim하는 것과 같다', () => {
      expect(BookmarkFolderUtil.nameLengthError(`  ${'가'.repeat(15)}  `)).toBeNull();
    });

    it('이모지는 BE codePointCount처럼 한 글자로 센다', () => {
      // '😀'.length는 2다 — string.length로 세면 8개만으로 16을 넘는다
      expect(BookmarkFolderUtil.nameLengthError('😀'.repeat(15))).toBeNull();
      expect(BookmarkFolderUtil.nameLengthError('😀'.repeat(16))).not.toBeNull();
    });
  });

  describe('isPinned', () => {
    it('pinnedAt이 있으면 고정, null·undefined면 고정이 아니다', () => {
      expect(
        BookmarkFolderUtil.isPinned(makeFolder({ id: 'f1', pinnedAt: '2026-10-26T12:00:00' }))
      ).toBe(true);
      expect(BookmarkFolderUtil.isPinned(makeFolder({ id: 'f2', pinnedAt: null }))).toBe(false);
      expect(BookmarkFolderUtil.isPinned(makeFolder({ id: 'f3' }))).toBe(false);
    });
  });

  describe('orderPinnedFirst', () => {
    it('고정한 폴더를 고정한 시각 오름차순으로 맨 위에 두고, 나머지는 받은 순서 그대로 잇는다', () => {
      const folders = [
        makeFolder({ id: 'f1', sortOrder: 0, pinnedAt: '2026-10-26T12:00:02' }),
        makeFolder({ id: 'f2', sortOrder: 1, pinnedAt: null }),
        makeFolder({ id: 'f3', sortOrder: 2, pinnedAt: '2026-10-26T12:00:01' }),
        makeFolder({ id: 'f4', sortOrder: 3 }),
      ];

      expect(BookmarkFolderUtil.orderPinnedFirst(folders).map((f) => f.id)).toEqual([
        'f3',
        'f1',
        'f2',
        'f4',
      ]);
    });

    it('고정한 시각이 같으면 sortOrder를 따른다', () => {
      const folders = [
        makeFolder({ id: 'f1', sortOrder: 2, pinnedAt: '2026-10-26T12:00:00' }),
        makeFolder({ id: 'f2', sortOrder: 1, pinnedAt: '2026-10-26T12:00:00' }),
      ];

      expect(BookmarkFolderUtil.orderPinnedFirst(folders).map((f) => f.id)).toEqual(['f2', 'f1']);
    });

    it('고정한 폴더가 없으면 받은 순서를 그대로 둔다', () => {
      const folders = [
        makeFolder({ id: 'f1', sortOrder: 0 }),
        makeFolder({ id: 'f2', sortOrder: 1, pinnedAt: null }),
      ];

      expect(BookmarkFolderUtil.orderPinnedFirst(folders).map((f) => f.id)).toEqual(['f1', 'f2']);
    });

    it('전부 고정했으면 고정한 시각 순서만 남는다', () => {
      const folders = [
        makeFolder({ id: 'f1', sortOrder: 0, pinnedAt: '2026-10-26T12:00:03' }),
        makeFolder({ id: 'f2', sortOrder: 1, pinnedAt: '2026-10-26T12:00:01' }),
        makeFolder({ id: 'f3', sortOrder: 2, pinnedAt: '2026-10-26T12:00:02' }),
      ];

      expect(BookmarkFolderUtil.orderPinnedFirst(folders).map((f) => f.id)).toEqual([
        'f2',
        'f3',
        'f1',
      ]);
    });
  });

  describe('resolveNameSaveErrorMessage', () => {
    it('같은 이름의 폴더가 있다는 응답이면 중복 안내를 돌려준다', () => {
      const error = new ApiError({
        status: 409,
        code: SERVER_ERROR_CODE.DUPLICATE_FOLDER_NAME,
        message: '',
        timestamp: '',
      });

      expect(BookmarkFolderUtil.resolveNameSaveErrorMessage(error, '실패')).toBe(
        TEXTS.messages.error.folderNameDuplicate
      );
    });

    it('폴더 수가 한도에 닿았다는 응답이면 몇 개까지인지와 할 일을 돌려준다', () => {
      const error = new ApiError({
        status: 409,
        code: SERVER_ERROR_CODE.BOOKMARK_FOLDER_LIMIT_EXCEEDED,
        message: '',
        timestamp: '',
      });

      expect(BookmarkFolderUtil.resolveNameSaveErrorMessage(error, '실패')).toBe(
        '폴더는 200개까지 만들 수 있어요. 안 쓰는 폴더를 지운 뒤 다시 시도해 주세요.'
      );
    });

    it('그 밖의 실패는 호출한 곳의 실패 문구를 돌려준다', () => {
      const error = new ApiError({ status: 500, code: '500', message: '', timestamp: '' });

      expect(BookmarkFolderUtil.resolveNameSaveErrorMessage(error, '실패')).toBe('실패');
      expect(BookmarkFolderUtil.resolveNameSaveErrorMessage(new Error('x'), '실패')).toBe('실패');
    });
  });

  describe('filterByName (폴더 이름 검색)', () => {
    const folders = [
      makeFolder({ id: 'a', name: '여행 계획' }),
      makeFolder({ id: 'b', name: 'React 공부' }),
      makeFolder({ id: 'c', name: '해외여행' }),
    ];

    it('부분 일치하는 폴더만 받은 순서대로 남긴다', () => {
      expect(BookmarkFolderUtil.filterByName(folders, '여행').map((f) => f.id)).toEqual(['a', 'c']);
    });

    it('대소문자와 공백을 무시한다', () => {
      expect(BookmarkFolderUtil.filterByName(folders, 'react').map((f) => f.id)).toEqual(['b']);
      expect(BookmarkFolderUtil.filterByName(folders, '여행계획').map((f) => f.id)).toEqual(['a']);
      expect(BookmarkFolderUtil.filterByName(folders, '해외 여행').map((f) => f.id)).toEqual(['c']);
    });

    it('빈 검색어나 공백뿐인 검색어는 거르지 않는다', () => {
      expect(BookmarkFolderUtil.filterByName(folders, '')).toEqual(folders);
      expect(BookmarkFolderUtil.filterByName(folders, '   ')).toEqual(folders);
    });

    it('맞는 폴더가 없으면 빈 목록이다', () => {
      expect(BookmarkFolderUtil.filterByName(folders, '제주도')).toEqual([]);
    });
  });
});
