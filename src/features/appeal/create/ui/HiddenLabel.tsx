import type { CreateAppealRequest, HideReason } from '@/entities/appeal/model/appeal.dto';
import { TEXTS } from '@/shared/config/texts';

interface HiddenLabelProps {
  targetType: CreateAppealRequest['targetType'];
  reason: HideReason;
}

/** "숨긴 글 · 나에게만 보여요. 이유: 광고·도배" 한 줄 */
export function HiddenLabel({ targetType, reason }: HiddenLabelProps) {
  const texts = TEXTS.hiddenContent;

  return (
    <>
      <span className="font-medium">{texts.label(targetType)}</span>
      {` · ${texts.onlyMe} ${texts.reason(texts.reasonLabel[reason])}`}
    </>
  );
}
