import type { Appeal, AppealTarget } from '@/entities/appeal/model/appeal.dto';

/** 보낼 수 있음, 보내고 기다리는 중, 그대로 두기로 한 답을 받음 */
export type AppealStatus =
  { state: 'available' } | { state: 'sent' } | { state: 'rejected'; answer: string };

export class AppealUtil {
  /**
   * 이 글이나 댓글을 다시 봐 달라고 했는지. 목록에서 찾지 못하면 null이다 - 아직 받는 중이거나 받지 못했으면 이미 보낸
   * 사람에게 또 적게 할 수 있어 "보낼 수 있음"으로 보지 않는다.
   */
  static findStatus(
    appeals: Appeal[] | undefined,
    { targetType, targetId }: Pick<AppealTarget, 'targetType' | 'targetId'>
  ): AppealStatus | null {
    const appeal = appeals?.find(
      (item) => item.targetType === targetType && item.targetId === targetId
    );

    if (!appeal) {
      return null;
    }

    if (appeal.answer) {
      return { state: 'rejected', answer: appeal.answer };
    }

    return { state: appeal.appealedAt ? 'sent' : 'available' };
  }
}
