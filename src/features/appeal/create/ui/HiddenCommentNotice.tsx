import { EyeOff } from 'lucide-react';
import { Button } from '@baechan/ui/atoms/button';
import { SentenceText } from '@baechan/ui/atoms/sentence-text';
import type { HideReason } from '@/entities/appeal/model/appeal.dto';
import { useHiddenNotice } from '@/features/appeal/create/hooks/useHiddenNotice';
import { HiddenLabel } from '@/features/appeal/create/ui/HiddenLabel';
import { TEXTS } from '@/shared/config/texts';

interface HiddenCommentNoticeProps {
  commentId: string;
  postId: string;
  reason: HideReason;
}

/** 숨긴 내 댓글의 본문 위에 두는 안내. 쓴 사람에게만 보인다 */
export function HiddenCommentNotice({ commentId, postId, reason }: HiddenCommentNoticeProps) {
  const { status, openAppeal } = useHiddenNotice({
    targetType: 'COMMENT',
    targetId: commentId,
    postId,
  });

  return (
    <div
      className="flex items-start gap-1.5 rounded-md bg-bg-warning-weak px-2.5 py-2 text-xs text-fg-neutral"
      data-hidden-notice={commentId}
      tabIndex={-1}
    >
      <EyeOff aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-fg-warning" />
      <div className="min-w-0 space-y-1 wrap-anywhere">
        <p>
          <HiddenLabel targetType="COMMENT" reason={reason} />
        </p>
        {status?.state === 'available' && (
          <Button
            variant="link"
            size="sm"
            // 띠를 키우지 않게, 넓힌 누르는 높이(터치 44px, 마우스 24px)만큼 음수 여백으로 되돌린다
            className="-my-3.5 h-auto min-h-11 p-0 text-xs text-fg-neutral underline underline-offset-2 md:pointer-fine:-my-1 md:pointer-fine:min-h-6"
            onClick={openAppeal}
          >
            {TEXTS.appeal.open}
          </Button>
        )}
        {status?.state === 'sent' && (
          <p className="font-medium">
            <SentenceText>{TEXTS.appeal.sent}</SentenceText>
          </p>
        )}
        {status?.state === 'rejected' && (
          <>
            <p className="font-medium">{TEXTS.appeal.rejected}</p>
            <p className="whitespace-pre-line">{TEXTS.appeal.answer(status.answer)}</p>
          </>
        )}
      </div>
    </div>
  );
}
