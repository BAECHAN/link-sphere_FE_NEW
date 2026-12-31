import { Comment } from '@/entities/comment/model/comment.schema';
import { UserAvatar } from '@/entities/user/ui/UserAvatar';
import { Badge } from '@baechan/ui/atoms/badge';
import { DateUtil } from '@/shared/utils/date.util';
import { memo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { UrlUtil } from '@/shared/utils/url.util';
import { LikeCommentButton } from '@/features/comment/like/ui/LikeCommentButton';
import { CommentForm } from '@/features/comment/create/ui/CommentForm';
import { CommentEditForm } from '@/features/comment/update/ui/CommentEditForm';
import { HiddenCommentNotice } from '@/features/appeal/create/ui/HiddenCommentNotice';
import { ReportMenuItem } from '@/features/report/create/ui/ReportMenuItem';
import { EyeOff, MessageSquare, Pencil, Trash } from 'lucide-react';
import { useAccountQuery } from '@/entities/account/api/account.queries';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { TEXTS } from '@/shared/config/texts';
import { ActionButton } from '@baechan/ui/elements/ActionButton';
import { KebabMenu } from '@baechan/ui/elements/KebabMenu';
import { RelativeTime } from '@baechan/ui/elements/RelativeTime';
import { DropdownMenuItem } from '@baechan/ui/atoms/dropdown-menu';
import { useIsMobile } from '@/shared/hooks/useIsMobile';
import { MarkdownContent } from '@/shared/ui/elements/MarkdownContent';
import { LinkThumbnail } from '@baechan/ui/atoms/link-thumbnail';
import { Skeleton } from '@baechan/ui/atoms/skeleton';
import { useDeleteComment } from '@/features/comment/delete/hooks/useDeleteComment';

const LINK_CARD_CLASS =
  'block mt-2 border rounded-lg overflow-hidden hover:border-stroke-brand-solid/50 transition-colors';
const LINK_CARD_STYLE = { maxWidth: '400px' };

/**
 * 댓글의 링크 카드. 우리 글 주소면 새 탭 대신 앱 안에서 연다(보조키·가운데 클릭은 Link가 브라우저에 넘겨 새 탭).
 * 지금 보는 글이면 같은 글 엔트리를 쌓지 않고 맨 위로 올리지도 않는다(docs/FE-ARCHITECTURE.md §25, MarkdownContent와 같다)
 *
 * 크롤링 중이면 썸네일이 올 16:9 자리를 미리 잡는다. 목록을 다시 받는 동안만이다 - 다시 받기가 실패로 멈췄으면 표시가
 * 캐시에 남아 있어도 자리를 잡지 않는다(docs/COMMENT.md §5 "링크 카드").
 */
function LinkCard({
  linkMetadata,
  isListFetchFailed,
}: {
  linkMetadata: NonNullable<Comment['linkMetadata']>;
  isListFetchFailed: boolean;
}) {
  const location = useLocation();
  const inAppPath = UrlUtil.toInAppPostPath(linkMetadata.url);
  const isAwaitingPreview = linkMetadata.isPending === true && !isListFetchFailed;

  const body = (
    <>
      {isAwaitingPreview ? (
        <Skeleton className="aspect-video w-full rounded-none" />
      ) : (
        <LinkThumbnail src={linkMetadata.ogImage} alt={linkMetadata.title} />
      )}
      <div className="p-2 bg-bg-neutral-muted/30">
        {/* eslint-disable-next-line custom-tailwind/no-raw-title -- 외부 링크 메타데이터 제목, UI 제목 아님 */}
        <p className="text-xs font-semibold truncate">{linkMetadata.title}</p>
        {linkMetadata.description && (
          <p className="text-xs text-fg-neutral-muted line-clamp-2 mt-0.5">
            {linkMetadata.description}
          </p>
        )}
        <p className="text-xs text-fg-neutral-muted truncate mt-1">{linkMetadata.url}</p>
      </div>
    </>
  );

  if (inAppPath) {
    const isSamePost = inAppPath.split(/[?#]/)[0] === location.pathname;

    return (
      <Link
        to={inAppPath}
        replace={isSamePost}
        preventScrollReset={isSamePost}
        className={LINK_CARD_CLASS}
        style={LINK_CARD_STYLE}
      >
        {body}
      </Link>
    );
  }

  return (
    <a
      href={linkMetadata.url}
      target="_blank"
      rel="noopener noreferrer"
      className={LINK_CARD_CLASS}
      style={LINK_CARD_STYLE}
    >
      {body}
    </a>
  );
}

interface CommentItemProps {
  comment: Comment;
  postId: string;
  postAuthorId: string;
  /** 댓글 목록의 마지막 조회가 실패했나 - 크롤링 중인 링크 카드가 자리를 잡을지 정한다 */
  isListFetchFailed: boolean;
  depth?: number;
}

function CommentItemBase({
  comment,
  postId,
  postAuthorId,
  isListFetchFailed,
  depth = 0,
}: CommentItemProps) {
  const { data: account } = useAccountQuery();
  const isMobile = useIsMobile();
  const [isReplying, setIsReplying] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const { onDelete } = useDeleteComment({ postId });

  const isOwner = account?.id === comment.author.id;
  const isPostAuthor = comment.author.id === postAuthorId;
  const isDeleted = comment.isDeleted;
  // 서버 응답을 기다리는 동안 목록에 낙관적으로 꽂아 넣은 임시 댓글 - 아직 실제 id가 없어
  // 좋아요/수정/삭제/답글 같은 서버 액션을 걸면 404가 난다.
  const isOptimistic = comment.id.startsWith('temp-');
  // 숨긴 이유는 쓴 사람의 응답에만 실린다. 남에게는 이름·사진·본문이 빈 채로 와서 자리만 남긴다
  const isHiddenByOthers = comment.isHidden && !comment.hiddenReason;
  // 내 댓글이면 수정·삭제, 남의 댓글이면 신고가 든다. 숨긴 댓글은 쓴 사람만 이 줄이 보인다
  const canShowMenu = !!account && !isDeleted && !isOptimistic && !isEditing;
  // 숨긴 댓글에는 쓴 사람도 좋아요와 답글을 달 수 없다
  const canShowActionBar = !isDeleted && !comment.isHidden && !isOptimistic && !isEditing;
  const canReply = depth < 1;

  return (
    <div
      id={`comment-${comment.id}`}
      className={cn(
        // scroll-mt: CommentList의 scrollToHashedComment가 block: 'start'로 스크롤할 때
        // sticky navbar 아래로 이 댓글의 상단이 가려지지 않도록 한다. navbar 높이만 예약하면
        // 댓글이 navbar에 딱 붙어 답답해 보여(2026-09-14 사용자 피드백, Artifact로 0/12/16/24px
        // 후보를 나란히 비교해 24px로 결정) 24px 여유를 더한다.
        'group flex items-start gap-3 text-sm animate-in fade-in scroll-mt-[calc(var(--navbar-height)_+_24px)]',
        depth > 0 && 'mt-4 ml-4 border-l pl-3 md:ml-8 md:border-l-0 md:pl-0',
        isOptimistic && 'opacity-60'
      )}
    >
      {isHiddenByOthers ? (
        <span
          aria-hidden="true"
          className={cn(
            'flex size-8 shrink-0 items-center justify-center rounded-full bg-bg-neutral-muted text-fg-neutral-muted',
            depth > 0 && 'size-6 md:size-8'
          )}
        >
          <EyeOff className="size-4" />
        </span>
      ) : (
        <UserAvatar
          image={comment.author.image}
          nickname={comment.author.nickname}
          className={cn('shrink-0', depth > 0 && 'h-6 w-6 md:h-8 md:w-8')}
          zoomable
        />
      )}

      <div className="flex-1 min-w-0 space-y-2">
        {!isHiddenByOthers && (
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-semibold truncate">{comment.author.nickname}</span>
            {isPostAuthor && (
              <Badge
                variant="default"
                className="px-1.5 py-0 text-micro h-4 bg-category text-category-foreground shrink-0"
              >
                {TEXTS.comment.item.authorBadge}
              </Badge>
            )}
            <RelativeTime
              date={comment.createdAt}
              format={(date, now) => DateUtil.formatRelativeShort(date, now)}
              className="text-xs text-fg-neutral-muted shrink-0"
            />
            {canShowMenu && (
              // 수정·삭제를 동작 줄에 두면 좁은 폰(381px 미만)에서 줄이 화면 밖으로 밀린다(docs/COMMENT.md §5 "내 댓글 메뉴").
              // 음수 마진으로 터치 영역(44px)은 두고 이름 줄 높이(20px)는 밀어 올리지 않는다 - PostCard.tsx의 ⋮와 같다
              <KebabMenu
                aria-label={TEXTS.ariaLabels.commentMenu}
                className="ml-auto -my-3 size-11 md:pointer-fine:-my-1.5 md:pointer-fine:size-8"
              >
                {isOwner ? (
                  <>
                    <DropdownMenuItem onClick={() => setIsEditing(true)}>
                      <Pencil className="mr-2 h-4 w-4" />
                      {TEXTS.comment.item.edit}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => onDelete(comment.id)}
                      className="text-fg-critical focus:text-fg-critical-contrast"
                    >
                      <Trash className="mr-2 h-4 w-4" />
                      {TEXTS.buttons.delete}
                    </DropdownMenuItem>
                  </>
                ) : (
                  <ReportMenuItem targetType="COMMENT" targetId={comment.id} postId={postId} />
                )}
              </KebabMenu>
            )}
          </div>
        )}

        {comment.hiddenReason && (
          <HiddenCommentNotice
            commentId={comment.id}
            postId={postId}
            reason={comment.hiddenReason}
          />
        )}

        {isEditing ? (
          <CommentEditForm
            comment={comment}
            postId={postId}
            onCancel={() => setIsEditing(false)}
            onSuccess={() => setIsEditing(false)}
          />
        ) : (
          <>
            <MarkdownContent
              content={comment.content}
              isMobile={isMobile}
              inAppPostLinks
              className={cn(
                'text-fg-neutral',
                isDeleted && 'text-fg-neutral-muted italic',
                // 이름 줄이 없어 가린 눈 원의 가운데에 글을 맞춘다
                isHiddenByOthers && 'pt-1.5 text-fg-neutral-muted'
              )}
            />
            {!isDeleted && comment.linkMetadata && (
              <LinkCard linkMetadata={comment.linkMetadata} isListFetchFailed={isListFetchFailed} />
            )}
          </>
        )}

        {canShowActionBar && (
          <div className="flex items-center gap-1 text-xs text-fg-neutral-muted md:gap-4">
            <LikeCommentButton
              commentId={comment.id}
              postId={postId}
              isLiked={comment.isLiked}
              likeCount={comment.likeCount}
            />

            {canReply && (
              <ActionButton
                icon={MessageSquare}
                label={TEXTS.comment.item.reply}
                onClick={() => setIsReplying(!isReplying)}
                className="min-h-11 px-2 text-inherit hover:text-fg-informative md:pointer-fine:min-h-0 md:pointer-fine:px-0"
              />
            )}
          </div>
        )}

        {isReplying && (
          <CommentForm
            postId={postId}
            parentId={comment.id}
            onCancel={() => setIsReplying(false)}
            onSuccess={() => setIsReplying(false)}
            autoFocus
            className="mt-2"
          />
        )}

        {comment.replies.length > 0 && (
          <div className="mt-2">
            {comment.replies.map((reply) => (
              <CommentItem
                key={reply.id}
                comment={reply}
                postId={postId}
                postAuthorId={postAuthorId}
                isListFetchFailed={isListFetchFailed}
                depth={depth + 1}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// 크롤링 중인 링크 카드가 있으면 댓글 목록을 2초마다 다시 받고, 그때마다 목록이 요청 시작·응답에 한 번씩 다시 그려진다.
// 다시 받은 목록에서 내용이 같은 댓글은 같은 객체로 유지되므로(query-core 5.107.1 utils.js:242-251) 속성이 그대로인
// 댓글은 건너뛴다. 넣은 근거는 측정이다 - 댓글 45개·CPU 4배 감속에서 커밋 한 번이 74.5ms에서 14.7ms로 줄었다
// (docs/COMMENT.md §9). react.dev는 같은 props로 자주 다시 그려지고 그리기가 비쌀 때만 memo가 가치 있다고 쓴다
// (https://react.dev/reference/react/memo). 답글도 이 이름으로 그려 같은 비교를 거친다
export const CommentItem = memo(CommentItemBase);
