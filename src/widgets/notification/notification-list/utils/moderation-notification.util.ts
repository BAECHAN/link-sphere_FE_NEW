import type { ModerationNotification } from '@/entities/notification/model/notification.dto';
import { TEXTS } from '@/shared/config/texts';

interface ModerationNotificationTexts {
  title: string;
  /** 둘째 줄. 더 알릴 것이 없으면 없다 */
  note?: string;
}

export class ModerationNotificationUtil {
  /** 첫 줄과 둘째 줄. 글 id가 없으면 그 글을 열 수 없으므로, 글 화면에서 할 일을 알리는 문장은 뺀다 */
  static getTexts({
    type,
    targetType,
    hideReason,
    postId,
  }: ModerationNotification): ModerationNotificationTexts {
    const texts = TEXTS.notification;
    const canOpenPost = Boolean(postId);

    switch (type) {
      case 'CONTENT_HIDDEN': {
        const { reason, reasonLabel } = TEXTS.hiddenContent;
        const isForRights = hideReason === 'RIGHTS';
        // 권리 침해는 첫 줄이 이유를 말해 둘째 줄에서 뺀다
        const note = [
          hideReason && !isForRights && `${reason(reasonLabel[hideReason])}.`,
          canOpenPost && TEXTS.appeal.available,
        ]
          .filter(Boolean)
          .join(' ');

        return {
          title: isForRights
            ? texts.contentHiddenForRights(targetType)
            : texts.contentHidden(targetType),
          note: note || undefined,
        };
      }

      case 'CONTENT_RESTORED':
        return { title: texts.contentRestored(targetType) };

      case 'CONTENT_DELETED':
        return { title: texts.contentDeleted(targetType), note: texts.contentDeletedNote };

      case 'APPEAL_REJECTED':
        return {
          title: texts.appealRejected(targetType),
          note: canOpenPost ? texts.appealRejectedNote(targetType) : undefined,
        };

      case 'REPORT_HIDDEN':
        return { title: texts.reportHidden(targetType), note: texts.reportThanks };

      case 'REPORT_DELETED':
        return { title: texts.reportDeleted(targetType), note: texts.reportThanks };

      case 'REPORT_NO_VIOLATION':
        return { title: texts.reportNoViolation(targetType), note: texts.reportNoViolationNote };

      case 'REPORT_ALREADY_GONE':
        return { title: texts.reportAlreadyGone(targetType) };

      case 'REPORT_RESTORED':
        return { title: texts.reportRestored(targetType) };
    }
  }
}
