import type { Post } from '@/entities/post/model/post.schema';
import { BOOKMARK_FOLDER_TITLE_ID } from '@/entities/bookmark/folder/config/bookmark-folder.const';
import { RouterEvents } from '@/shared/lib/router/router-events';

/** 북마크 창을 연 순간의 화면 - 카드가 빠진 뒤에도 그 자리의 이웃을 찾는 데 쓴다 */
export interface BookmarkDialogOrigin {
  /** 창을 연 화면의 주소. 라우터가 없으면(테스트) null */
  path: string | null;
  /** 화면에 있던 북마크 버튼의 글 번호(보이는 순서) */
  postIds: Post['id'][];
}

function readPath(): string | null {
  const location = RouterEvents.getLocation();

  return location && `${location.pathname}${location.search}`;
}

function findButtons(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>('[data-bookmark-post-id]'));
}

/**
 * 북마크 창을 닫은 뒤의 초점 - 창을 연 카드가 목록에서 빠졌으면 이웃 카드로 옮긴다(docs/BOOKMARK.md §5).
 * 버튼 요소가 아니라 글 번호를 기억한다. 목록은 행의 첫 글로 행을 구분해(useWindowGridVirtualizer의 getItemKey) 카드가
 * 빠지거나 돌아오면 이웃 카드의 버튼도 새 요소가 된다.
 */
export class BookmarkReturnFocusUtil {
  /** 창을 여는 순간에 부른다 - 카드는 폴더를 누르자마자 빠지므로 닫힐 때는 어디에 있었는지 알 수 없다 */
  static captureOrigin(): BookmarkDialogOrigin {
    return {
      path: readPath(),
      postIds: findButtons().flatMap((button) => button.dataset.bookmarkPostId ?? []),
    };
  }

  /**
   * 창의 `onCloseAutoFocus`에서 부른다. 연 글의 버튼 → 가까운 뒤 카드 → 가까운 앞 카드 → 폴더 제목 순으로 찾아 초점을
   * 옮기고 `preventDefault`한다. 옮길 곳이 없으면 이벤트를 그대로 둔다(`useReturnFocus`가 이어서 처리한다).
   */
  static restore(event: Event, postId: Post['id'], origin: BookmarkDialogOrigin) {
    // 초점이 body에 있지 않으면 새 화면 등이 이미 가져간 것이다. 주소가 바뀌었으면 같은 글이 있어도 다른 화면이다
    if (document.activeElement !== document.body || readPath() !== origin.path) {
      return;
    }

    const buttons = findButtons();
    const findButton = (id: Post['id']) =>
      buttons.find((button) => button.dataset.bookmarkPostId === id);
    const ownButton = findButton(postId);

    if (ownButton) {
      event.preventDefault();
      ownButton.focus({ preventScroll: true });

      return;
    }

    const index = origin.postIds.indexOf(postId);
    const neighborIds = [
      ...origin.postIds.slice(index + 1),
      ...origin.postIds.slice(0, Math.max(index, 0)).reverse(),
    ];
    const neighborId = neighborIds.find(findButton);
    const target = neighborId
      ? findButton(neighborId)
      : document.getElementById(BOOKMARK_FOLDER_TITLE_ID);

    if (!target) {
      return;
    }

    event.preventDefault();
    // 처음 있던 자리가 아니라서 화면 밖이면 보이게 스크롤한다(preventScroll 없음)
    target.focus();
  }
}
