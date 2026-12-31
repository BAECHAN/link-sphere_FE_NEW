import { Copy, Lock, Pencil, Share2, StickyNote, Trash, Unlock } from 'lucide-react';
import { DropdownMenuItem } from '@baechan/ui/atoms/dropdown-menu';
import { KebabMenu } from '@baechan/ui/elements/KebabMenu';
import type { Post } from '@/entities/post/model/post.schema';
import { ReportMenuItem } from '@/features/report/create/ui/ReportMenuItem';
import { TEXTS } from '@/shared/config/texts';
import type { usePostCard } from '@/widgets/post/post-card/hooks/usePostCard';

interface PostMenuProps {
  post: Post;
  /** 카드나 줄이 부른 usePostCard의 반환값 */
  controls: ReturnType<typeof usePostCard>;
  className?: string;
  /** 공유와 원본 링크 복사도 넣는다. 두 버튼을 따로 둘 자리가 없는 줄에서만 켠다 */
  hasLinkActions?: boolean;
}

/**
 * 글 카드(PostCard)와 북마크 줄(PostRow)의 ⋮ 메뉴. 메모는 남의 글에도 적으므로 로그인한 모두에게 보이고, 글을 고치는 항목은
 * 글쓴이에게, 신고는 남에게만 보인다. 로그인했는지는 쓰는 쪽이 본다.
 */
export function PostMenu({ post, controls, className, hasLinkActions = false }: PostMenuProps) {
  const {
    isOwner,
    isUpdatingVisibility,
    isMenuOpen,
    setIsMenuOpen,
    handleOpenMemo,
    handleDelete,
    handleToggleVisibility,
    handleCopyLink,
    handleCopyOriginalUrl,
    handleNavigateToEdit,
  } = controls;

  return (
    <KebabMenu
      aria-label={TEXTS.ariaLabels.postMenu}
      className={className}
      open={isMenuOpen}
      onOpenChange={setIsMenuOpen}
    >
      <DropdownMenuItem onClick={handleOpenMemo}>
        <StickyNote className="mr-2 h-4 w-4" />
        {post.memo ? TEXTS.post.memo.edit : TEXTS.post.memo.add}
      </DropdownMenuItem>
      {hasLinkActions && (
        <>
          <DropdownMenuItem onClick={handleCopyLink}>
            <Share2 className="mr-2 h-4 w-4" />
            {TEXTS.post.card.share}
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={(e) => {
              // 카드의 링크 안 버튼과 함께 쓰는 처리기라 기본 동작을 막는다. 그러면 메뉴가 스스로 닫히지 않아 직접 닫는다
              handleCopyOriginalUrl(e);
              setIsMenuOpen(false);
            }}
          >
            <Copy className="mr-2 h-4 w-4" />
            {TEXTS.post.card.copyOriginalLink}
          </DropdownMenuItem>
        </>
      )}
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
          <DropdownMenuItem onClick={handleToggleVisibility} disabled={isUpdatingVisibility}>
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
  );
}
