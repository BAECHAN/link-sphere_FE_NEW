import { describe, it, expect, afterEach } from 'vitest';
import { screen } from '@testing-library/react';
import dayjs from 'dayjs';
import { createTestQueryClient, renderWithProviders, userEvent } from '@/test/utils';
import { TooltipProvider } from '@baechan/ui/atoms/tooltip';
import { mockAccount } from '@/mocks/fixtures/account.fixtures';
import { mockPost } from '@/mocks/fixtures/post.fixtures';
import { accountKeys } from '@/entities/account/api/account.keys';
import { appealKeys } from '@/entities/appeal/api/appeal.keys';
import type { Account } from '@/entities/account/model/account.schema';
import type { Post } from '@/entities/post/model/post.dto';
import { PostCard } from '@/widgets/post/post-card/ui/PostCard';
import { useAuthStore } from '@/shared/store/auth.store';
import { TEXTS } from '@/shared/config/texts';
import { DateUtil } from '@/shared/utils/date.util';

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

// 메모는 서버가 쓴 사람의 응답에만 싣는다. 목록에서도 상세에서도 늘 보인다
describe('PostCard - 나만 보는 메모', () => {
  const MEMO = '부모님 생신 때 갈 곳';

  function renderCard(
    post: Partial<Post>,
    { isDetail = false, viewer = mockAccount }: { isDetail?: boolean; viewer?: Account | null } = {}
  ) {
    const queryClient = createTestQueryClient({ gcTime: Infinity, staleTime: Infinity });

    if (viewer) {
      queryClient.setQueryData(accountKeys.root, viewer);
      useAuthStore.setState({ isAuthenticated: true });
    }

    renderWithProviders(
      <TooltipProvider>
        <PostCard post={{ ...mockPost, ...post }} isDetail={isDetail} />
      </TooltipProvider>,
      { wrapperOptions: { queryClient } }
    );
  }

  const memoBox = () => screen.queryByRole('button', { name: new RegExp(TEXTS.post.card.memo) });

  afterEach(() => {
    useAuthStore.setState({ isAuthenticated: false });
  });

  it.each([
    ['목록', false],
    ['상세', true],
  ])('%s 카드는 검색과 상관없이 내 메모라고 알리며 보인다', (_name, isDetail) => {
    renderCard({ memo: MEMO, isMemoMatch: false }, { isDetail });

    expect(memoBox()).toHaveTextContent(`${TEXTS.post.card.memo} ${MEMO}`);
  });

  it('메모가 없으면 상자가 없다', () => {
    renderCard({ memo: null }, { isDetail: true });

    expect(memoBox()).not.toBeInTheDocument();
  });

  async function openMenu() {
    await userEvent.click(screen.getByRole('button', { name: TEXTS.ariaLabels.postMenu }));

    return screen.getAllByRole('menuitem').map((item) => item.textContent);
  }

  it('남의 글 메뉴에는 메모 추가와 신고하기만 있다', async () => {
    renderCard({ memo: null, author: { ...mockPost.author, id: 'someone-else' } });

    expect(await openMenu()).toEqual([TEXTS.post.memo.add, TEXTS.report.open]);
  });

  it('내 글 메뉴에는 메모가 맨 위에 있고 수정·공개 설정·삭제가 그대로 이어진다', async () => {
    renderCard({ memo: null, author: { ...mockPost.author, id: mockAccount.id } });

    expect(await openMenu()).toEqual([
      TEXTS.post.memo.add,
      TEXTS.post.card.edit,
      TEXTS.post.card.privateLabel,
      TEXTS.buttons.delete,
    ]);
  });

  it('이미 메모가 있으면 메뉴 이름이 메모 수정이다', async () => {
    renderCard({ memo: MEMO, author: { ...mockPost.author, id: 'someone-else' } });

    expect(await openMenu()).toEqual([TEXTS.post.memo.edit, TEXTS.report.open]);
  });

  it('로그인하지 않으면 메뉴가 없다', () => {
    renderCard({}, { viewer: null });

    expect(
      screen.queryByRole('button', { name: TEXTS.ariaLabels.postMenu })
    ).not.toBeInTheDocument();
  });
});

// 숨긴 이유는 글쓴이의 응답에만 실린다
describe('PostCard - 운영자가 숨긴 내 글', () => {
  function renderCard(post: Partial<Post>, isDetail = false) {
    return renderWithProviders(
      <TooltipProvider>
        <PostCard post={{ ...mockPost, ...post }} isDetail={isDetail} />
      </TooltipProvider>
    );
  }

  it('목록 카드는 한 줄로 이유만 알리고, 다시 봐 달라고 했는지는 묻지 않는다', () => {
    const { queryClient } = renderCard({ hiddenReason: 'RIGHTS' });

    expect(screen.getByText(/나에게만 보여요/)).toHaveTextContent(
      '숨긴 글 · 나에게만 보여요. 이유: 권리 침해 요청'
    );
    expect(screen.queryByText(TEXTS.hiddenContent.viewGuidelines)).not.toBeInTheDocument();
    expect(queryClient.getQueryState(appealKeys.list)).toBeUndefined();
  });

  it('글 화면은 안내 상자를 보여준다', () => {
    renderCard({ hiddenReason: 'SPAM' }, true);

    expect(screen.getByText(TEXTS.hiddenContent.title)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: TEXTS.hiddenContent.viewGuidelines })).toBeVisible();
  });

  it('숨기지 않은 글에는 안내가 없다', () => {
    renderCard({ hiddenReason: null }, true);

    expect(screen.queryByText(TEXTS.hiddenContent.title)).not.toBeInTheDocument();
  });
});

// 정확한 날짜는 상세에서만 보인다(2027-01-02 사용자 결정, docs/POST.md "올린 날짜")
describe('PostCard - 올린 날짜', () => {
  const threeDaysAgo = dayjs().subtract(3, 'day').toISOString();

  function renderCard(createdAt: Post['createdAt'], isDetail: boolean) {
    return renderWithProviders(
      <TooltipProvider>
        <PostCard post={{ ...mockPost, createdAt }} isDetail={isDetail} />
      </TooltipProvider>
    );
  }

  it('상세는 며칠 전인지와 날짜를 함께 보여준다', () => {
    renderCard(threeDaysAgo, true);

    expect(screen.getByText('3일 전')).toBeInTheDocument();
    expect(screen.getByText(DateUtil.formatDotted(threeDaysAgo))).toBeInTheDocument();
  });

  it('목록 카드는 며칠 전인지만 보여준다', () => {
    renderCard(threeDaysAgo, false);

    expect(screen.getByText('3일 전')).toBeInTheDocument();
    expect(screen.queryByText(DateUtil.formatDotted(threeDaysAgo))).not.toBeInTheDocument();
  });

  it('작성자 줄에 이미 날짜가 나오는 1년 넘은 글은 상세에서도 날짜를 한 번만 보여준다', () => {
    renderCard('2025-01-20T03:00:00.000Z', true);

    expect(screen.getByText('2025년 1월 20일')).toBeInTheDocument();
    expect(screen.queryByText('2025.01.20')).not.toBeInTheDocument();
  });

  it('올린 시각이 없으면 오늘 날짜로 잘못 보여주지 않는다', () => {
    renderCard(undefined, true);

    expect(screen.queryByText(DateUtil.formatDotted(dayjs()))).not.toBeInTheDocument();
  });
});

describe('PostCard - AI 요약', () => {
  it('요약이 펼쳐졌는지 화면 읽기 프로그램에도 알린다', async () => {
    const user = userEvent.setup();

    renderWithProviders(
      <TooltipProvider>
        <PostCard post={{ ...mockPost, aiSummary: '요약 글이에요.' }} />
      </TooltipProvider>
    );
    const toggle = screen.getByRole('button', { name: TEXTS.post.card.aiSummary });

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('요약 글이에요.')).not.toBeInTheDocument();

    await user.click(toggle);

    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('요약 글이에요.')).toBeInTheDocument();
  });
});
