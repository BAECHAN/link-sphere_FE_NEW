import { memo } from 'react';
import { Post } from '@/entities/post/model/post.schema';
import { Card, CardContent, CardFooter, CardHeader } from '@baechan/ui/atoms/card';
import { Badge } from '@baechan/ui/atoms/badge';
import { Button } from '@baechan/ui/atoms/button';
import { LinkThumbnail } from '@baechan/ui/atoms/link-thumbnail';
import {
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  Lightbulb,
  Lock,
  Unlock,
  Loader2,
  MessageSquare,
  Share2,
  StickyNote,
} from 'lucide-react';
import { UserAvatar } from '@/entities/user/ui/UserAvatar';
import { DateUtil } from '@/shared/utils/date.util';
import { NumberUtil } from '@/shared/utils/number.util';
import { DropdownMenuItem } from '@baechan/ui/atoms/dropdown-menu';
import { ActionChip } from '@baechan/ui/elements/ActionChip';
import { KebabMenu } from '@baechan/ui/elements/KebabMenu';
import { RelativeTime } from '@baechan/ui/elements/RelativeTime';
import { Pencil, Trash } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LikePostButton } from '@/features/post/like/ui/LikePostButton';
import { BookmarkPostButton } from '@/features/bookmark/toggle/ui/BookmarkPostButton';
import { useDelayedLoading } from '@baechan/ui/lib/hooks/useDelayedLoading';
import { MUTATION_PROGRESS_DELAY_MS } from '@/shared/config/const';
import { TEXTS } from '@/shared/config/texts';
import { HiddenBand } from '@/features/appeal/create/ui/HiddenBand';
import { HiddenPostNotice } from '@/features/appeal/create/ui/HiddenPostNotice';
import { ReportMenuItem } from '@/features/report/create/ui/ReportMenuItem';
import { usePostCard } from '@/widgets/post/post-card/hooks/usePostCard';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import {
  CATEGORY_COLOR_CLASSNAME,
  CATEGORY_COLOR_COUNT,
} from '@/entities/category/config/category.const';
import { COMMENT_SECTION_HASH } from '@/entities/comment/config/comment.const';

interface PostCardProps {
  post: Post;
  isDetail?: boolean;
  /**
   * 이 카드가 어느 목록에 있는지 - 상세로 넘어갈 때 history state에 실어 보내
   * 상세의 돌아가기 버튼이 "목록으로"(feed)와 "뒤로가기"(그 외)를 정확히 고르게 한다
   * (pages/post/hooks/usePostDetail.ts의 resolveBackLabel 참고). 지정하지 않으면 "뒤로가기"로 떨어진다.
   */
  backSource?: 'feed' | 'bookmark';
  /**
   * 썸네일이 LCP 후보인 카드(목록 첫 행, 상세 페이지의 카드)면 true로 넘긴다 - LinkThumbnail의 우선 로딩으로
   * 그대로 전달한다. 기본값 false(lazy)는 스크롤해야 보이는 나머지 카드용이다.
   */
  priorityThumbnail?: boolean;
}

export const PostCard = memo(function PostCard({
  post,
  isDetail = false,
  backSource,
  priorityThumbnail = false,
}: PostCardProps) {
  const { author } = post;
  const authorNickname = author?.nickname;

  const {
    isSignedIn,
    isOwner,
    isUpdating,
    isUpdatingVisibility,
    isAiSummaryExpanded,
    setIsAiSummaryExpanded,
    isMenuOpen,
    setIsMenuOpen,
    handleOpenMemo,
    handleDelete,
    handleToggleVisibility,
    handleCopyLink,
    handleCopyOriginalUrl,
    handleNavigateToEdit,
    handlePrefetchDetail,
    handleCancelPrefetchComments,
    handlePrefetchDetailWithComments,
    handleCategoryClick,
    handleAuthorClick,
  } = usePostCard(post, isDetail);
  const showVisibilityPending = useDelayedLoading(isUpdatingVisibility, MUTATION_PROGRESS_DELAY_MS);

  // 수정 중에는 내용을 흐리게 하고 상호작용을 막아 같은 게시글에 대한 중복 요청을 차단한다
  const dimmedClassName = isUpdating ? 'opacity-40 pointer-events-none' : '';

  // 목록 카드에서는 제목 링크의 ::after를 카드 전체로 늘려 여백·설명을 눌러도 상세로 가게 하고,
  // 카드 안의 다른 버튼·링크는 그 위로 올려 각자의 동작을 그대로 유지한다(stretched link,
  // https://inclusive-components.design/cards/ - 근거는 docs/DECISIONS.md 2026-09-30 항목).
  // 수정 중에는 dimmedClassName의 opacity가 각 영역을 별도 쌓임 맥락으로 묶어 오버레이 아래로 내린다.
  const stretchedLinkClassName = isDetail ? '' : 'after:absolute after:inset-0';
  const raisedClassName = isDetail ? '' : 'relative z-raised';
  const commentCount = NumberUtil.formatCompact(post.stats.commentCount || 0);
  // 상세에서는 글 제목이 화면의 제목이고, 목록에서는 화면 제목(h1) 바로 아래 단계다
  const TitleTag = isDetail ? 'h1' : 'h2';

  return (
    <Card
      className="relative flex flex-col overflow-hidden py-4 hover-or-open:shadow-s4 hover-or-open:-translate-y-0.5 transition-[translate,box-shadow]"
      aria-busy={isUpdating}
    >
      {isUpdating && (
        <div className="absolute inset-0 z-raised flex items-center justify-center gap-2 bg-bg-layer-basement/60">
          <Loader2 className="h-4 w-4 animate-spin text-fg-neutral-muted" />
          <span className="text-sm font-medium text-fg-neutral-muted">{TEXTS.common.updating}</span>
        </div>
      )}

      {/* 숨긴 이유는 글쓴이의 응답에만 실린다. 음수 여백은 카드의 위 여백(py-4)을 지워 띠를 맨 위에 붙인다 */}
      {post.hiddenReason &&
        (isDetail ? (
          <HiddenPostNotice postId={post.id} reason={post.hiddenReason} className="mx-4 mb-2" />
        ) : (
          <HiddenBand targetType="POST" reason={post.hiddenReason} className="-mt-4 mb-2" />
        ))}

      <CardHeader
        className={cn(
          // 제목이 카드 가로폭을 온전히 쓰도록 2열 그리드로 둔다. 자물쇠·⋮는
          // 1행 우측 셀에만 들어간다 - CardAction 슬롯(packages/ui/src/atoms/card.tsx)은
          // row-span-2라 두 행 모두에 우측 거터를 예약해버려 이 목적엔 쓸 수 없다.
          'px-4 pb-1 grid grid-cols-[1fr_auto] items-start space-y-0',
          dimmedClassName
        )}
      >
        <div className="flex items-center gap-1.5 text-xs text-fg-neutral-muted min-w-0">
          <UserAvatar
            image={author?.image}
            nickname={author?.nickname}
            size="sm"
            className={cn('flex', raisedClassName)}
            zoomable
          />
          {authorNickname ? (
            // 누르면 피드를 이 사람 글로 거른다(usePostCard.handleAuthorClick). 탈퇴한 작성자는 닉네임이
            // 없어 찾을 수 없으므로 글자로만 둔다.
            <Button
              variant="none"
              // 글자 모양은 그대로 두고 px-1 py-1과 같은 크기의 음수 마진으로 누르는 영역만 24px 이상으로 넓힌다 -
              // 카테고리 칩(ActionChip)과 같은 방법이다(docs/SEARCH.md §5)
              className={cn(
                // eslint-disable-next-line custom-tailwind/no-raw-title -- 제목이 아니라 누를 수 있는 작성자 이름이다. 마우스가 없는 휴대폰에서도 누를 수 있어 보이게 굵게 둔다(2026-12-22 사용자 결정, docs/SEARCH.md §5)
                'h-auto min-w-6 shrink -mx-1 -my-1 px-1 py-1 text-xs font-semibold text-fg-neutral hover:underline underline-offset-2',
                raisedClassName
              )}
              onClick={() => handleAuthorClick(authorNickname)}
              aria-label={TEXTS.ariaLabels.postAuthorFilterBy(authorNickname)}
            >
              <span className="truncate">{authorNickname}</span>
            </Button>
          ) : (
            <span className="truncate">{TEXTS.post.card.withdrawnAuthor}</span>
          )}
          <span className="text-xs shrink-0">•</span>
          <RelativeTime
            date={post.createdAt}
            format={(date, now) => DateUtil.formatRelativeShort(date, now)}
            className="text-xs shrink-0"
          />
        </div>

        {isSignedIn && (
          // 메모는 남의 글에도 적으므로 메뉴는 로그인한 모두에게 보인다. 글을 고치는 항목은 글쓴이에게, 신고는 남에게만 보인다.
          // 음수 마진으로 아이콘 버튼(28/32px)이 작성자 행(아바타 24px) 높이를 밀어올려
          // 카드가 커지는 것을 막는다 - 히트 영역은 그대로고 레이아웃 기여분만 줄인다
          <div
            className={cn(
              'flex items-center gap-0.5 md:gap-1 shrink-0 -my-0.5 md:-my-1',
              raisedClassName
            )}
            // 메모 창을 닫을 때 이 글의 메뉴 버튼을 다시 찾는 표시(useGlobalPostMemoDialog.ts)
            data-post-menu-id={post.id}
          >
            {isOwner && post.isPrivate && (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 md:h-8 md:w-8"
                onClick={handleToggleVisibility}
                disabled={isUpdatingVisibility}
                data-pending-grace={isUpdatingVisibility && !showVisibilityPending}
                title={TEXTS.post.card.makePublic}
                aria-label={TEXTS.post.card.makePublic}
              >
                <Lock className="h-3 w-3 md:h-4 md:w-4 text-fg-neutral-muted" />
              </Button>
            )}

            <KebabMenu
              aria-label={TEXTS.ariaLabels.postMenu}
              className="h-7 w-7 md:h-8 md:w-8"
              open={isMenuOpen}
              onOpenChange={setIsMenuOpen}
            >
              <DropdownMenuItem onClick={handleOpenMemo}>
                <StickyNote className="mr-2 h-4 w-4" />
                {post.memo ? TEXTS.post.memo.edit : TEXTS.post.memo.add}
              </DropdownMenuItem>
              {isOwner ? (
                <>
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavigateToEdit();
                    }}
                  >
                    <Pencil className="mr-2 h-4 w-4" />
                    {TEXTS.post.card.edit}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={handleToggleVisibility}
                    disabled={isUpdatingVisibility}
                  >
                    {post.isPrivate ? (
                      <>
                        <Unlock className="mr-2 h-4 w-4" />
                        {TEXTS.post.card.publicLabel}
                      </>
                    ) : (
                      <>
                        <Lock className="mr-2 h-4 w-4" />
                        {TEXTS.post.card.privateLabel}
                      </>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={handleDelete}
                    className="text-fg-critical focus:text-fg-critical-contrast"
                  >
                    <Trash className="mr-2 h-4 w-4" />
                    {TEXTS.buttons.delete}
                  </DropdownMenuItem>
                </>
              ) : (
                <ReportMenuItem targetType="POST" targetId={post.id} postId={post.id} />
              )}
            </KebabMenu>
          </div>
        )}

        <Link
          to={`/post/${post.id}`}
          state={backSource ? { backSource } : undefined}
          className={cn('col-span-2 hover:underline block', stretchedLinkClassName)}
          onMouseEnter={handlePrefetchDetail}
          onMouseLeave={handleCancelPrefetchComments}
          onFocus={handlePrefetchDetail}
          onBlur={handleCancelPrefetchComments}
        >
          <TitleTag
            className={cn(
              'pl-0.5 mb-0.5',
              isDetail ? 'text-detail-title md:text-t11' : 'text-card-title md:text-t6 line-clamp-3'
            )}
          >
            {post.title}
          </TitleTag>
        </Link>
      </CardHeader>

      <CardContent className={cn('px-4 pb-3 flex flex-col', dimmedClassName)}>
        {post.isSemanticMatch && (
          // 검색어와 글자가 안 겹쳐도 의미로 찾은 결과라는 걸 알려주는 옅은 한 줄 - 구글
          // 포토의 "텍스트 일치" 라벨과 같은 톤으로, 배지(안 A)나 상단 띠(안 C)보다 조용하다.
          // 안 B로 확정: https://claude.ai/artifact/Jb3DS6YWM5ZsFbtg9kN37j
          <p className="pl-0.5 mb-2 flex items-center gap-1 text-micro text-fg-neutral-muted">
            <Lightbulb className="h-3 w-3 text-fg-informative shrink-0" />
            {TEXTS.post.card.semanticMatch}
          </p>
        )}

        {post.memo && (
          // 나만 보는 메모 - 서버가 쓴 사람의 응답에만 싣는다. 목록에서도 늘 보인다 - 검색에 걸릴 때만 보이면 메모가
          // 필요한 순간에 보이지 않는다(2026-12-23 사용자 결정, docs/POST.md "나만 보는 메모")
          // 회색 상자 - 내가 쓴 메모가 글 설명의 첫 줄처럼 읽히거나, 파란 AI 요약 상자와 섞이지 않게 한다
          // (세 가지 모양을 나란히 보고 고름, 2026-12-23)
          <Button
            type="button"
            variant="none"
            onClick={handleOpenMemo}
            className={cn(
              'mb-2 flex h-auto w-full items-start justify-start gap-1 rounded-md bg-bg-neutral-muted p-2 text-left text-xs font-normal whitespace-normal text-fg-neutral-muted hover:bg-bg-neutral-muted/80',
              raisedClassName
            )}
          >
            <StickyNote className="mt-0.5 h-3 w-3 shrink-0" />
            <span
              className={cn('min-w-0 break-words whitespace-pre-line', !isDetail && 'line-clamp-3')}
            >
              <span className="font-medium text-fg-neutral">{TEXTS.post.card.memo}</span>{' '}
              {post.memo}
            </span>
            <span className="sr-only">{TEXTS.post.memo.edit}</span>
          </Button>
        )}

        {post.description && (
          <p
            className={cn('pl-0.5 text-sm text-fg-neutral-muted mb-2', !isDetail && 'line-clamp-3')}
          >
            {post.description}
          </p>
        )}

        {/* aiStatus=NONE은 1차 크롤링이 본문을 전혀 못 얻었다는 뜻이다(UrlMetadataExtractor.
            pageContent가 null) - description이 그냥 없는 것과는 다르다. 설명이 없는 정상
            페이지까지 이 문구를 보여주면 안 되므로 description 유무가 아니라 이 상태
            자체로 판단한다. */}
        {!post.description && post.aiStatus === 'NONE' && (
          // 이탤릭 없이 - 바로 위 isSemanticMatch 안내와 같은 무채색 한 줄 계열로 톤을
          // 맞추되, 크기는 그대로 둔다(설명 자리를 대체하는 역할이라 description과 같은
          // text-sm이 맞다 - Artifact 3안 비교로 확정,
          // https://claude.ai/artifact/65Pveiiyocavrzu2QFRUAE).
          <p className="pl-0.5 text-sm text-fg-neutral-muted mb-2">
            {TEXTS.post.card.metadataUnavailable}
          </p>
        )}

        {post.aiSummary && (
          <div
            className={cn(
              'mb-2 bg-bg-informative-solid/8 rounded-md overflow-hidden block',
              raisedClassName
            )}
          >
            <Button
              type="button"
              variant="none"
              aria-expanded={isAiSummaryExpanded}
              onClick={() => setIsAiSummaryExpanded(!isAiSummaryExpanded)}
              className="w-full flex items-center justify-between h-auto p-2 hover:bg-bg-informative-solid/15 transition-colors rounded-none"
            >
              <div className="flex items-center gap-2">
                <Lightbulb className="h-3 w-3 md:h-4 md:w-4 text-fg-informative" />
                {/* eslint-disable-next-line custom-tailwind/no-raw-title -- 배지 라벨, 제목 아님 */}
                <span className="text-xs font-semibold text-fg-neutral">
                  {TEXTS.post.card.aiSummary}
                </span>
              </div>
              {isAiSummaryExpanded ? (
                <ChevronUp className="h-3 w-3 text-fg-informative" />
              ) : (
                <ChevronDown className="h-3 w-3 text-fg-informative" />
              )}
            </Button>
            {isAiSummaryExpanded && (
              <div className="p-2 pt-0 border-t border-stroke-informative-solid/15">
                <p className="text-xs md:text-sm text-fg-neutral/80 leading-relaxed">
                  {post.aiSummary}
                </p>
              </div>
            )}
          </div>
        )}

        <a
          href={post.url}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            'block group rounded-lg overflow-hidden shadow-s2 hover:shadow-s3 transition-shadow mt-1',
            raisedClassName
          )}
        >
          {/* 목록은 BE가 가로 960px로 줄여 둔 사본(없으면 원본)을, 최대 896px로 크게 그리는 상세는 원본을 쓴다 */}
          <LinkThumbnail
            src={isDetail ? post.ogImage : (post.ogImageThumbnail ?? post.ogImage)}
            alt={post.title}
            imageClassName="group-hover:scale-105 transition-transform duration-d6"
            priority={priorityThumbnail}
          />
          <div className="p-2 md:p-3 flex items-center justify-between">
            <span className="text-xs md:text-sm text-fg-neutral-muted truncate flex-1 pr-2 md:pr-4">
              {post.url}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 rounded-full p-0 text-fg-neutral-muted hover:text-fg-neutral"
                onClick={handleCopyOriginalUrl}
                title={TEXTS.post.card.copyOriginalLink}
              >
                <Copy className="h-3 w-3" />
                <span className="sr-only">{TEXTS.post.card.copyOriginalLink}</span>
              </Button>
            </div>
          </div>
        </a>

        {post.categories && post.categories.length > 0 && (
          <div className="gap-between-chips flex-wrap mb-2 mt-3 flex">
            {post.categories?.map((category) => (
              // 누르면 피드를 이 카테고리로 필터한다(usePostCard.handleCategoryClick).
              <ActionChip
                key={category?.id}
                label={category.name}
                onClick={() => handleCategoryClick(category.name)}
                aria-label={TEXTS.ariaLabels.postCategoryFilterBy(category.name)}
                className={raisedClassName}
                labelClassName={
                  CATEGORY_COLOR_CLASSNAME[(category?.id ?? 0) % CATEGORY_COLOR_COUNT]
                }
              />
            ))}
          </div>
        )}

        {post.tags && post.tags.length > 0 && (
          <div className="gap-between-chips flex-wrap mt-2 flex">
            {post.tags.map((tag: string) => (
              // 누를 수 없으므로 알약 모양의 카테고리 칩과 달리 네모로 둔다(2026-12-31 사용자 결정, docs/DESIGN-SYSTEM.md §5)
              <Badge key={tag} variant="secondary" className="rounded-sm text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>

      {/* 같은 줄의 긴 카드에 높이가 맞춰진 짧은 카드에서도 버튼 줄은 맨 아래에 둔다(mt-auto) */}
      <CardFooter className={cn('mt-auto px-4 flex gap-2 flex-wrap items-center', dimmedClassName)}>
        <div
          className={cn(
            'flex items-center bg-bg-neutral-muted/50 rounded-full p-0.5 md:p-1',
            raisedClassName
          )}
        >
          <LikePostButton
            postId={post.id}
            isLiked={post.userInteractions.isLiked}
            likeCount={post.stats.likeCount}
          />
          <div
            // eslint-disable-next-line custom-tailwind/semantic-color-kind -- 좋아요와 댓글 사이 구분선은 보조 글자색을 옅게 쓴다(옆 아이콘·숫자와 같은 색에서 나온 값을 지킨다)
            className="w-px h-3 bg-fg-neutral-muted/20 mx-0.5 md:mx-1"
          />
          {/* 댓글 영역으로 스크롤한다(CommentList의 해시 이동). 상세 안에서는 replace로 같은 글
              엔트리를 하나 더 쌓지 않고(쌓이면 돌아가기 navigate(-1)가 같은 글로 돌아간다),
              preventScrollReset으로 ScrollRestoration이 맨 위로 올렸다 내려오지 않게 한다 */}
          <Button
            asChild
            variant="none"
            size="sm"
            className="gap-1 md:gap-1.5 text-fg-neutral-muted h-6 md:h-8 px-2 md:px-3 text-micro md:text-sm rounded-full hover:bg-bg-layer-basement/80 hover:text-fg-neutral"
          >
            <Link
              to={`/post/${post.id}${COMMENT_SECTION_HASH}`}
              replace={isDetail}
              preventScrollReset={isDetail}
              state={backSource ? { backSource } : undefined}
              aria-label={TEXTS.ariaLabels.commentWithCount(commentCount)}
              onMouseEnter={handlePrefetchDetailWithComments}
              onFocus={handlePrefetchDetailWithComments}
            >
              <MessageSquare className={'h-3 w-3 md:h-4 md:w-4'} />
              <span className={'sm:inline'}>{commentCount}</span>
            </Link>
          </Button>
        </div>

        <div className={cn('flex items-center gap-1 md:gap-1.5 ml-auto', raisedClassName)}>
          <BookmarkPostButton
            postId={post.id}
            isBookmarked={post.userInteractions.isBookmarked}
            bookmarkFolderIds={post.userInteractions.bookmarkFolderIds}
            hasMemo={!!post.memo}
          />
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 md:h-9 md:w-9 rounded-full text-fg-neutral-muted"
            onClick={handleCopyLink}
          >
            <Share2 className="size-4" />
            <span className="sr-only">{TEXTS.post.card.share}</span>
          </Button>
        </div>

        {/* 목록 카드에서는 조회수를 빼 푸터가 한 줄을 유지하는 최소 폭을 줄인다
            (post-card-grid.const.ts의 minColumnWidth). 숨김 클래스로 두면 e2e 푸터 줄바꿈 검사
            (footer.children의 세로 중심 비교)가 크기 0인 칸까지 세므로 렌더하지 않는다 */}
        {isDetail && (
          <div className="items-center gap-1 md:gap-1.5 text-fg-neutral-muted text-xs flex">
            <Eye className="h-3 w-3" />
            <span>{NumberUtil.formatCompact(post.stats.viewCount || 0)}</span>
          </div>
        )}
      </CardFooter>
    </Card>
  );
});
