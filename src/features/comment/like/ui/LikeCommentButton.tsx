import { Comment } from '@/entities/comment/model/comment.schema';
import { Post } from '@/entities/post/model/post.schema';
import { Heart } from 'lucide-react';
import { cn } from '@baechan/ui/lib/tailwind/utils';
import { TEXTS } from '@/shared/config/texts';
import { useLikeComment } from '@/features/comment/like/hooks/useLikeComment';
import { useAuthGuard } from '@/entities/auth/hooks/useAuthGuard';
import { ToggleButton } from '@baechan/ui/elements/ToggleButton';

interface LikeCommentButtonProps {
  commentId: Comment['id'];
  postId: Post['id'];
  isLiked: boolean;
  likeCount: number;
}

export function LikeCommentButton({
  commentId,
  postId,
  isLiked,
  likeCount,
}: LikeCommentButtonProps) {
  const likeMutation = useLikeComment(commentId, postId);
  const guard = useAuthGuard();

  return (
    <ToggleButton
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => guard(() => likeMutation.mutate(!isLiked))}
      className={cn(
        'flex items-center gap-1 min-h-11 px-2 text-inherit md:pointer-fine:h-auto md:pointer-fine:min-h-0 hover:text-fg-critical-contrast transition-colors',
        isLiked && 'text-fg-critical font-medium'
      )}
      aria-label={
        isLiked
          ? TEXTS.ariaLabels.unlikeWithCount(likeCount)
          : TEXTS.ariaLabels.likeWithCount(likeCount)
      }
    >
      <Heart className={cn('size-4', isLiked && 'fill-current')} />
      <span>{likeCount > 0 ? likeCount : TEXTS.comment.item.like}</span>
    </ToggleButton>
  );
}
