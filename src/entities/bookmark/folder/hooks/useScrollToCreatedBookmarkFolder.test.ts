import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { ScrollUtil } from '@baechan/ui/lib/scroll/scroll.util';
import { useScrollToCreatedBookmarkFolder } from '@/entities/bookmark/folder/hooks/useScrollToCreatedBookmarkFolder';

let container: HTMLDivElement;

function addRow(id: string) {
  const row = document.createElement('div');

  row.dataset.folderId = id;
  row.scrollIntoView = vi.fn();
  container.appendChild(row);

  return row;
}

function setup(initialIds: string[]) {
  return renderHook(
    ({ ids, paused }: { ids: string[]; paused?: boolean }) =>
      useScrollToCreatedBookmarkFolder({ current: container }, ids, { paused }),
    { initialProps: { ids: initialIds } as { ids: string[]; paused?: boolean } }
  );
}

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
});

afterEach(() => {
  container.remove();
});

describe('useScrollToCreatedBookmarkFolder', () => {
  it('만든 폴더가 목록에 나타나면 그 줄로 한 번 스크롤한다', () => {
    const first = addRow('a');
    const { result, rerender } = setup(['a']);

    act(() => result.current('new'));
    const created = addRow('new');

    expect(created.scrollIntoView).not.toHaveBeenCalled();

    rerender({ ids: ['a', 'new'] });

    expect(created.scrollIntoView).toHaveBeenCalledTimes(1);
    expect(created.scrollIntoView).toHaveBeenCalledWith({
      block: 'nearest',
      behavior: ScrollUtil.getBehavior(),
    });
    expect(first.scrollIntoView).not.toHaveBeenCalled();
  });

  it('목록이 먼저 바뀌어 이미 들어 있어도 스크롤한다', () => {
    addRow('a');
    const created = addRow('new');
    const { result } = setup(['a', 'new']);

    act(() => result.current('new'));

    expect(created.scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it('한 번 따라간 뒤에는 목록에서 빠졌다 다시 나타나도(검색) 스크롤하지 않는다', () => {
    const created = addRow('new');
    const { result, rerender } = setup(['new']);

    act(() => result.current('new'));
    rerender({ ids: [] });
    rerender({ ids: ['new'] });

    expect(created.scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it('멈춰 둔 동안(화면 키보드가 떠 있음)에는 기다렸다가 풀리면 스크롤한다', () => {
    const created = addRow('new');
    const { result, rerender } = setup(['new']);

    rerender({ ids: ['new'], paused: true });
    act(() => result.current('new'));

    expect(created.scrollIntoView).not.toHaveBeenCalled();

    rerender({ ids: ['new'], paused: false });

    expect(created.scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it('만든 폴더가 없으면 목록이 바뀌어도 스크롤하지 않는다', () => {
    const row = addRow('a');
    const { rerender } = setup([]);

    rerender({ ids: ['a'] });

    expect(row.scrollIntoView).not.toHaveBeenCalled();
  });
});
