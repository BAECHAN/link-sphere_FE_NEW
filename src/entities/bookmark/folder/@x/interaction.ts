// entities/interaction이 참조하는 bookmark/folder의 공개 표면 (FSD @x 표기 — docs/FE-ARCHITECTURE.md 참고)
export {
  bookmarkFolderKeys,
  bookmarkFolderInvalidateQueries,
  bookmarkPostScope,
  handleBookmarkToggleSuccess,
  isLastPendingBookmarkMutation,
} from '@/entities/bookmark/folder/api/bookmark-folder.keys';
export { resolveCurrentBookmarkState } from '@/entities/bookmark/folder/api/bookmark-folder.queries';
export type {
  BookmarkFolderListResponse,
  PostBookmarkResponse,
} from '@/entities/bookmark/folder/model/bookmark-folder.schema';
