import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createMemoryRouter } from 'react-router-dom';
import { BOOKMARK_FOLDER_TITLE_ID } from '@/entities/bookmark/folder/config/bookmark-folder.const';
import { BookmarkReturnFocusUtil } from '@/features/bookmark/toggle/utils/bookmark-return-focus.util';
import { RouterEvents } from '@/shared/lib/router/router-events';

/** 폴더 제목과, 글마다 북마크 버튼 하나를 그린다. 부를 때마다 요소를 모두 새로 만든다(목록이 다시 그려진 것과 같다) */
function renderList(postIds: string[], { withTitle = true } = {}) {
  const title = withTitle ? `<h1 id="${BOOKMARK_FOLDER_TITLE_ID}" tabindex="-1">개발</h1>` : '';
  const buttons = postIds.map((id) => `<button data-bookmark-post-id="${id}">${id}</button>`);

  document.body.innerHTML = `${title}${buttons.join('')}<input aria-label="다른 칸" />`;
}

function restore(postId: string, origin = BookmarkReturnFocusUtil.captureOrigin()) {
  const event = new Event('close', { cancelable: true });

  BookmarkReturnFocusUtil.restore(event, postId, origin);

  return event;
}

function focusedPostId() {
  return (document.activeElement as HTMLElement).dataset.bookmarkPostId;
}

describe('BookmarkReturnFocusUtil', () => {
  let router: ReturnType<typeof createMemoryRouter>;

  beforeEach(() => {
    router = createMemoryRouter([{ path: '*', element: null }], {
      initialEntries: ['/bookmark?folder=1'],
    });
    RouterEvents.setSource(router);
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('연 글의 카드가 새 버튼으로 다시 그려졌으면 그 버튼으로 간다', () => {
    renderList(['a', 'b', 'c']);
    const origin = BookmarkReturnFocusUtil.captureOrigin();

    renderList(['a', 'b', 'c']);
    const event = restore('b', origin);

    expect(focusedPostId()).toBe('b');
    expect(event.defaultPrevented).toBe(true);
  });

  it('연 글의 카드가 빠졌으면 바로 뒤 카드로 간다', () => {
    renderList(['a', 'b', 'c', 'd']);
    const origin = BookmarkReturnFocusUtil.captureOrigin();

    renderList(['a', 'c', 'd']);
    const event = restore('b', origin);

    expect(focusedPostId()).toBe('c');
    expect(event.defaultPrevented).toBe(true);
  });

  it('바로 뒤 카드도 없으면 그다음 카드로 간다', () => {
    renderList(['a', 'b', 'c', 'd']);
    const origin = BookmarkReturnFocusUtil.captureOrigin();

    renderList(['a', 'd']);
    restore('b', origin);

    expect(focusedPostId()).toBe('d');
  });

  it('뒤에 카드가 없으면 가장 가까운 앞 카드로 간다', () => {
    renderList(['a', 'b', 'c']);
    const origin = BookmarkReturnFocusUtil.captureOrigin();

    renderList(['a', 'b']);
    restore('c', origin);

    expect(focusedPostId()).toBe('b');
  });

  it('카드가 하나도 없으면 폴더 제목으로 간다', () => {
    renderList(['a']);
    const origin = BookmarkReturnFocusUtil.captureOrigin();

    renderList([]);
    const event = restore('a', origin);

    expect(document.activeElement).toBe(document.getElementById(BOOKMARK_FOLDER_TITLE_ID));
    expect(event.defaultPrevented).toBe(true);
  });

  it('옮길 곳이 없으면 이벤트를 그대로 둔다', () => {
    renderList(['a'], { withTitle: false });
    const origin = BookmarkReturnFocusUtil.captureOrigin();

    renderList([], { withTitle: false });
    const event = restore('a', origin);

    expect(document.activeElement).toBe(document.body);
    expect(event.defaultPrevented).toBe(false);
  });

  it('초점이 이미 다른 곳에 있으면 뺏지 않는다', () => {
    renderList(['a', 'b']);
    const origin = BookmarkReturnFocusUtil.captureOrigin();

    renderList(['b']);
    const input = document.querySelector('input')!;

    input.focus();
    const event = restore('a', origin);

    expect(document.activeElement).toBe(input);
    expect(event.defaultPrevented).toBe(false);
  });

  it('다른 화면으로 옮겨 갔으면 같은 글이 있어도 초점을 옮기지 않는다', async () => {
    renderList(['a', 'b']);
    const origin = BookmarkReturnFocusUtil.captureOrigin();

    await router.navigate('/bookmark?folder=2');
    renderList(['a', 'b']);
    const event = restore('a', origin);

    expect(document.activeElement).toBe(document.body);
    expect(event.defaultPrevented).toBe(false);
  });
});
