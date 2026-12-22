import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/utils';
import { TooltipProvider } from '@baechan/ui/atoms/tooltip';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import type { Post } from '@/entities/post/model/post.dto';
import { PostCard } from '@/widgets/post/post-card/ui/PostCard';
import { TEXTS } from '@/shared/config/texts';

// 목록 카드는 BE가 줄여 둔 사본(가로 960px 안팎)을, 상세 카드는 원본을 그린다(docs/plans/2026-11-25-og-thumbnail.md "쓰는 곳")
describe('PostCard - 썸네일 주소', () => {
  const OG_IMAGE = 'https://example.com/og.png';
  const THUMBNAIL = 'https://linksphere.click/og-thumbnails/post-uuid-1-0123456789ab.jpg';

  function renderCard(post: Post, isDetail = false) {
    // renderWithProviders에는 TooltipProvider가 없다 - 카드의 TooltipWrapper가 요구해 직접 감싼다
    renderWithProviders(
      <TooltipProvider>
        <PostCard post={post} isDetail={isDetail} />
      </TooltipProvider>
    );

    return screen.getByAltText(post.title);
  }

  it('목록 카드는 줄인 사본이 있으면 사본을 그린다', () => {
    const thumbnail = renderCard({ ...mockPost, ogImage: OG_IMAGE, ogImageThumbnail: THUMBNAIL });

    expect(thumbnail).toHaveAttribute('src', THUMBNAIL);
  });

  it('목록 카드는 사본이 없으면 원본을 그린다', () => {
    const thumbnail = renderCard({ ...mockPost, ogImage: OG_IMAGE, ogImageThumbnail: null });

    expect(thumbnail).toHaveAttribute('src', OG_IMAGE);
  });

  it('상세 카드는 사본이 있어도 원본을 그린다', () => {
    const thumbnail = renderCard(
      { ...mockPost, ogImage: OG_IMAGE, ogImageThumbnail: THUMBNAIL },
      true
    );

    expect(thumbnail).toHaveAttribute('src', OG_IMAGE);
  });
});

// 이름을 누르면 그 사람 글만 검색한다(usePostCard.handleAuthorClick, docs/SEARCH.md)
describe('PostCard - 작성자 이름', () => {
  function renderCard(post: Post) {
    renderWithProviders(
      <TooltipProvider>
        <PostCard post={post} />
      </TooltipProvider>
    );
  }

  it('닉네임이 있으면 그 사람 글 보기 버튼으로 그린다', () => {
    renderCard({ ...mockPost, author: { ...mockPost.author, nickname: 'DevKim' } });

    expect(screen.getByRole('button', { name: /DevKim/ })).toBeInTheDocument();
  });

  it('탈퇴한 작성자는 누를 수 없는 글자로 그린다', () => {
    renderCard({ ...mockPost, author: { ...mockPost.author, nickname: null } });

    expect(screen.getByText(TEXTS.post.card.withdrawnAuthor)).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: new RegExp(TEXTS.post.card.withdrawnAuthor) })
    ).not.toBeInTheDocument();
  });
});
