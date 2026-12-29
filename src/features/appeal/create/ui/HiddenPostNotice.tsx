import { EyeOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@baechan/ui/atoms/button';
import { SentenceText } from '@baechan/ui/atoms/sentence-text';
import { Callout } from '@baechan/ui/elements/Callout';
import type { HideReason } from '@/entities/appeal/model/appeal.dto';
import { useHiddenNotice } from '@/features/appeal/create/hooks/useHiddenNotice';
import { ROUTES_PATHS } from '@/shared/config/route-paths';
import { TEXTS } from '@/shared/config/texts';

const TOUCH_TARGET_CLASS_NAME = 'min-h-11 md:pointer-fine:min-h-0';

interface HiddenPostNoticeProps {
  postId: string;
  reason: HideReason;
  className?: string;
}

/** 글 화면에서 숨긴 내 글 위에 두는 안내. 쓴 사람에게만 보인다 */
export function HiddenPostNotice({ postId, reason, className }: HiddenPostNoticeProps) {
  const { status, openAppeal } = useHiddenNotice({ targetType: 'POST', targetId: postId, postId });
  const texts = TEXTS.hiddenContent;
  const isForRights = reason === 'RIGHTS';
  const isAvailable = status?.state === 'available';
  // 권리 침해는 제목이 이유를 말해 문장에서 뺀다
  const description = [
    !isForRights && `${texts.reason(texts.reasonLabel[reason])}.`,
    texts.onlyMeNow,
    isAvailable && TEXTS.appeal.available,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Callout
      variant="warning"
      icon={<EyeOff />}
      title={isForRights ? texts.titleForRights : texts.title}
      className={className}
      data-hidden-notice={postId}
      tabIndex={-1}
      action={
        <div className="flex flex-wrap gap-2">
          {isAvailable && (
            <Button
              size="sm"
              variant="outline"
              className={TOUCH_TARGET_CLASS_NAME}
              onClick={openAppeal}
            >
              {TEXTS.appeal.open}
            </Button>
          )}
          <Button
            size="sm"
            variant={isAvailable ? 'ghost' : 'outline'}
            className={TOUCH_TARGET_CLASS_NAME}
            asChild
          >
            <Link to={ROUTES_PATHS.GUIDELINES}>{texts.viewGuidelines}</Link>
          </Button>
        </div>
      }
    >
      <SentenceText>{description}</SentenceText>
      {status?.state === 'sent' && (
        <p className="mt-2 font-medium">
          <SentenceText>{TEXTS.appeal.sent}</SentenceText>
        </p>
      )}
      {status?.state === 'rejected' && (
        <div className="mt-2 space-y-1">
          <p className="font-medium">{TEXTS.appeal.rejected}</p>
          <p className="whitespace-pre-line wrap-anywhere">{TEXTS.appeal.answer(status.answer)}</p>
        </div>
      )}
    </Callout>
  );
}
