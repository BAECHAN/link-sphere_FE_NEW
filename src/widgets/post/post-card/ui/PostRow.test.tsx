import { afterEach, describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { createTestQueryClient, renderWithProviders, userEvent } from '@/test/utils';
import { TooltipProvider } from '@baechan/ui/atoms/tooltip';
import { mockAccount } from '@/mocks/fixtures/account.fixtures';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { accountKeys } from '@/entities/account/api/account.keys';
import type { Post } from '@/entities/post/model/post.dto';
import { PostRow } from '@/widgets/post/post-card/ui/PostRow';
import { useAuthStore } from '@/shared/store/auth.store';
import { TEXTS } from '@/shared/config/texts';

const OTHER_AUTHOR = { ...mockPost.author, id: 'someone-else' };

function renderRow(post: Partial<Post> = {}) {
  const queryClient = createTestQueryClient({ gcTime: Infinity, staleTime: Infinity });

  queryClient.setQueryData(accountKeys.root, mockAccount);
  useAuthStore.setState({ isAuthenticated: true });

  return renderWithProviders(
    <TooltipProvider>
      <PostRow post={{ ...mockPost, ...post }} />
    </TooltipProvider>,
    { wrapperOptions: { queryClient } }
  );
}

async function openMenu() {
  await userEvent.click(screen.getByRole('button', { name: TEXTS.ariaLabels.postMenu }));

  return screen.getAllByRole('menuitem').map((item) => item.textContent);
}

describe('PostRow', () => {
  afterEach(() => {
    useAuthStore.setState({ isAuthenticated: false });
  });

  it('제목은 글 화면으로, 그림은 새 탭으로 원래 사이트에 간다', () => {
    renderRow({ url: 'https://www.react.dev/learn' });

    expect(screen.getByRole('link', { name: mockPost.title })).toHaveAttribute(
      'href',
      `/post/${mockPost.id}`
    );

    const site = screen.getByRole('link', {
      name: TEXTS.ariaLabels.openSiteInNewTab('react.dev'),
    });

    expect(site).toHaveAttribute('href', 'https://www.react.dev/learn');
    expect(site).toHaveAttribute('target', '_blank');
    expect(site).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('줄인 사본이 있으면 사본을, 없으면 원본을 그린다', () => {
    const { container, unmount } = renderRow({
      ogImage: 'https://example.com/og.png',
      ogImageThumbnail: 'https://linksphere.click/og-thumbnails/a.jpg',
    });

    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      'https://linksphere.click/og-thumbnails/a.jpg'
    );
    unmount();

    const { container: withoutCopy } = renderRow({ ogImage: 'https://example.com/og.png' });

    expect(withoutCopy.querySelector('img')).toHaveAttribute('src', 'https://example.com/og.png');
  });

  it('내 글 메뉴는 메모·공유·원본 링크 복사 뒤에 수정·공개 설정·삭제가 온다', async () => {
    renderRow();

    expect(await openMenu()).toEqual([
      TEXTS.post.memo.add,
      TEXTS.post.card.share,
      TEXTS.post.card.copyOriginalLink,
      TEXTS.post.card.edit,
      TEXTS.post.card.privateLabel,
      TEXTS.buttons.delete,
    ]);
  });

  it('남의 글 메뉴는 메모·공유·원본 링크 복사 뒤에 신고하기가 온다', async () => {
    renderRow({ memo: 'memo', author: OTHER_AUTHOR });

    expect(await openMenu()).toEqual([
      TEXTS.post.memo.edit,
      TEXTS.post.card.share,
      TEXTS.post.card.copyOriginalLink,
      TEXTS.report.open,
    ]);
  });

  // 폰에서 글을 열려다 잘못 누르지 않게 보여 주기만 한다(2026-12-31 사용자 결정)
  it('메모와 자물쇠는 버튼이 아니라 표시다', () => {
    renderRow({ memo: 'Read again', isPrivate: true });

    expect(screen.getByText('Read again')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: TEXTS.ariaLabels.postPrivate })).toBeInTheDocument();
    expect(
      screen.getAllByRole('button').map((button) => button.getAttribute('aria-label'))
    ).toEqual([TEXTS.ariaLabels.bookmarkSave, TEXTS.ariaLabels.postMenu]);
  });

  it('정보를 가져오지 못한 글은 설명 자리에 그렇다고 알린다', () => {
    renderRow({ description: null, aiStatus: 'NONE' });

    expect(screen.getByText(TEXTS.post.card.metadataUnavailable)).toBeInTheDocument();
  });

  it('설명만 없는 글에는 안내가 없다', () => {
    renderRow({ description: null, aiStatus: 'COMPLETED' });

    expect(screen.queryByText(TEXTS.post.card.metadataUnavailable)).not.toBeInTheDocument();
  });
});
