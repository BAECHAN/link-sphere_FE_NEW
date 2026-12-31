import { memo, type ReactNode } from 'react';
import { ArrowUpRight, EyeOff, Lightbulb, Link2, Loader2, Lock, StickyNote } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LinkThumbnail } from '@baechan/ui/atoms/link-thumbnail';
import { RelativeTime } from '@baechan/ui/elements/RelativeTime';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import type { Post } from '@/entities/post/model/post.schema';
import { HiddenLabel } from '@/features/appeal/create/ui/HiddenLabel';
import { BookmarkPostButton } from '@/features/bookmark/toggle/ui/BookmarkPostButton';
import { TEXTS } from '@/shared/config/texts';
import { DateUtil } from '@/shared/utils/date.util';
import { UrlUtil } from '@/shared/utils/url.util';
import { usePostCard } from '@/widgets/post/post-card/hooks/usePostCard';
import { PostMenu } from '@/widgets/post/post-card/ui/PostMenu';

// 터치는 44px, 마우스를 쓰는 넓은 화면은 36px(responsive-ux skill "터치 타깃")
const ROW_BUTTON_CLASSNAME = 'size-11 md:size-11 md:pointer-fine:size-9';

interface PostRowProps {
  post: Post;
}

/**
 * 북마크 목록의 글 한 줄. 그림은 원래 사이트를 새 탭으로 열고, 나머지는 어디를 눌러도 글 화면으로 간다 - 제목 링크의
 * ::after를 줄 전체로 늘리고 그림과 버튼만 그 위로 올린다(PostCard와 같은 방법). 메모와 자물쇠는 낮아서 폰에서 잘못 누르기
 * 쉬워 보여 주기만 한다(docs/BOOKMARK.md §5 "한 줄 목록").
 *
 * 제목 줄 수와 설명은 화면이 아니라 줄의 폭(`@xl` = 576px)으로 정한다. 넓은 화면에서도 폴더 목록이 옆자리를 차지해 800px
 * 태블릿의 제목 자리가 176px뿐이다.
 */
export const PostRow = memo(function PostRow({ post }: PostRowProps) {
  const controls = usePostCard(post);
  const { isSignedIn, isUpdating, handlePrefetchDetail, handleCancelPrefetchComments } = controls;

  const siteName = UrlUtil.getSiteName(post.url);
  const thumbnailSrc = post.ogImageThumbnail ?? post.ogImage;
  const description =
    post.description ?? (post.aiStatus === 'NONE' ? TEXTS.post.card.metadataUnavailable : null);
  // 수정 중에는 흐리게 하고 누르지 못하게 한다(PostCard와 같다)
  const dimmedClassName = isUpdating ? 'opacity-40 pointer-events-none' : '';

  return (
    <div
      className="@container relative flex items-center gap-3 border-b border-stroke-neutral-weak py-2 md:px-2 md:py-3"
      aria-busy={isUpdating}
    >
      {isUpdating && (
        <div className="absolute inset-0 z-raised flex items-center justify-center gap-2 bg-bg-layer-basement/60">
          <Loader2 className="h-4 w-4 animate-spin text-fg-neutral-muted" />
          <span className="text-sm font-medium text-fg-neutral-muted">{TEXTS.common.updating}</span>
        </div>
      )}

      <a
        href={post.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={TEXTS.ariaLabels.openSiteInNewTab(siteName)}
        className={cn(
          'relative z-raised block aspect-square w-18 shrink-0 overflow-hidden rounded-lg bg-bg-neutral-muted md:aspect-video md:w-28',
          dimmedClassName
        )}
      >
        {thumbnailSrc ? (
          <LinkThumbnail src={thumbnailSrc} alt="" className="aspect-auto h-full" />
        ) : (
          <span className="flex h-full items-center justify-center">
            <Link2 className="size-5 text-fg-neutral-muted" />
          </span>
        )}
        <span className="absolute right-1 bottom-1 rounded-sm bg-bg-overlay/60 p-1 text-fg-on-overlay">
          <ArrowUpRight className="size-3" />
        </span>
      </a>

      <div className={cn('min-w-0 flex-1', dimmedClassName)}>
        <Link
          to={`/post/${post.id}`}
          state={{ backSource: 'bookmark' }}
          className="block after:absolute after:inset-0 hover:underline"
          onMouseEnter={handlePrefetchDetail}
          onMouseLeave={handleCancelPrefetchComments}
          onFocus={handlePrefetchDetail}
          onBlur={handleCancelPrefetchComments}
        >
          <h2 className="line-clamp-2 text-card-title @xl:line-clamp-1">{post.title}</h2>
        </Link>
        {description && (
          <p className="hidden truncate text-sm text-fg-neutral-muted @xl:block">{description}</p>
        )}
        <div className="mt-0.5 flex items-center gap-1 text-xs text-fg-neutral-muted">
          <span className="truncate">{siteName}</span>
          <span aria-hidden="true">·</span>
          <RelativeTime
            date={post.createdAt}
            format={(date, now) => DateUtil.formatRelativeShort(date, now)}
            className="shrink-0"
          />
          {post.isPrivate && (
            <>
              <span aria-hidden="true">·</span>
              <Lock
                role="img"
                aria-label={TEXTS.ariaLabels.postPrivate}
                className="size-3 shrink-0"
              />
            </>
          )}
        </div>
        {post.hiddenReason && (
          <PostRowNote icon={<EyeOff className="size-3 shrink-0 text-fg-warning" />}>
            <HiddenLabel targetType="POST" reason={post.hiddenReason} />
          </PostRowNote>
        )}
        {post.memo && (
          <PostRowNote icon={<StickyNote className="size-3 shrink-0" />}>
            <span className="sr-only">{TEXTS.post.card.memo}</span>
            {post.memo}
          </PostRowNote>
        )}
        {post.isSemanticMatch && (
          <PostRowNote
            icon={<Lightbulb className="size-3 shrink-0 text-fg-informative" />}
            className="text-fg-neutral-muted"
          >
            {TEXTS.post.card.semanticMatch}
          </PostRowNote>
        )}
      </div>

      {/* 폰은 ⋮를 위에 둔다. 키보드를 쓰는 넓은 화면에서 초점이 보이는 순서대로 가도록 코드는 북마크를 먼저 둔다 */}
      <div
        className={cn(
          'relative z-raised -mr-3 flex shrink-0 flex-col-reverse md:-mr-2 md:flex-row',
          dimmedClassName
        )}
      >
        <BookmarkPostButton
          postId={post.id}
          isBookmarked={post.userInteractions.isBookmarked}
          bookmarkFolderIds={post.userInteractions.bookmarkFolderIds}
          hasMemo={!!post.memo}
          className={ROW_BUTTON_CLASSNAME}
        />
        {isSignedIn && (
          // 메모 창을 닫을 때 이 글의 메뉴 버튼을 다시 찾는 표시(useGlobalPostMemoDialog.ts)
          <div data-post-menu-id={post.id}>
            <PostMenu
              post={post}
              controls={controls}
              className={ROW_BUTTON_CLASSNAME}
              hasLinkActions
            />
          </div>
        )}
      </div>
    </div>
  );
});

interface PostRowNoteProps {
  icon: ReactNode;
  children: ReactNode;
  className?: string;
}

/** 날짜 아래에 있을 때만 붙는 작은 한 줄(숨긴 글, 내 메모, 의미로 찾은 글) */
function PostRowNote({ icon, children, className }: PostRowNoteProps) {
  return (
    <p className={cn('mt-1 flex items-center gap-1 text-xs text-fg-neutral', className)}>
      {icon}
      <span className="truncate">{children}</span>
    </p>
  );
}
