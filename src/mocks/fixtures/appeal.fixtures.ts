import type { Appeal } from '@/entities/appeal/model/appeal.dto';
import { mockComment } from '@/mocks/fixtures/comment.fixtures';
import { mockPost } from '@/mocks/fixtures/post.fixtures';

/** 광고로 숨긴 내 글. 아직 다시 봐 달라고 하지 않았다 */
export const mockPostAppeal: Appeal = {
  targetType: 'POST',
  targetId: mockPost.id,
  reason: 'SPAM',
  appealedAt: null,
  answer: null,
};

/** 욕설로 숨긴 내 댓글. 아직 다시 봐 달라고 하지 않았다 */
export const mockCommentAppeal: Appeal = {
  targetType: 'COMMENT',
  targetId: mockComment.id,
  reason: 'ABUSE',
  appealedAt: null,
  answer: null,
};
