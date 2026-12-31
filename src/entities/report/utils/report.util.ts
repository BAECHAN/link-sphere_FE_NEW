import type { Account } from '@/entities/account/@x/report';
import type {
  PendingReports,
  ReportReason,
  ReportTarget,
} from '@/entities/report/model/report.dto';
import { SERVER_ERROR_CODE } from '@/shared/config/error-code';
import { TEXTS } from '@/shared/config/texts';
import { ApiError } from '@/shared/types/common.type';

const REASONS_WITH_DETAIL = ['RIGHTS', 'OTHER'] as const satisfies readonly ReportReason[];

type ReportReasonWithDetail = (typeof REASONS_WITH_DETAIL)[number];

const TARGET_GONE_CODES: string[] = [
  SERVER_ERROR_CODE.POST_NOT_FOUND,
  SERVER_ERROR_CODE.COMMENT_NOT_FOUND,
  SERVER_ERROR_CODE.POST_HIDDEN,
  SERVER_ERROR_CODE.POST_HIDDEN_FOR_RIGHTS,
];

export class ReportUtil {
  /** 설명을 꼭 적어야 하는 이유인지 */
  static needsDetail(reason: string): reason is ReportReasonWithDetail {
    return REASONS_WITH_DETAIL.some((reasonWithDetail) => reasonWithDetail === reason);
  }

  /** 운영자가 아직 처리하지 않은 내 신고가 있는지. 아직 받지 못했으면 없는 것으로 본다 */
  static isPending(
    reports: PendingReports | undefined,
    { targetType, targetId }: Pick<ReportTarget, 'targetType' | 'targetId'>
  ): boolean {
    const ids = targetType === 'POST' ? reports?.postIds : reports?.commentIds;

    return ids?.includes(targetId) ?? false;
  }

  static addPending(
    reports: PendingReports = { postIds: [], commentIds: [] },
    { targetType, targetId }: Pick<ReportTarget, 'targetType' | 'targetId'>
  ): PendingReports {
    return targetType === 'POST'
      ? { ...reports, postIds: [targetId, ...reports.postIds] }
      : { ...reports, commentIds: [targetId, ...reports.commentIds] };
  }

  /** 신고할 수 없는 계정이면 그 이유. 서버도 막지만, 다 적은 뒤에 막히지 않게 창을 열기 전에 본다 */
  static resolveAccountBlockMessage({
    role,
    emailVerified,
  }: Pick<Account, 'role' | 'emailVerified'>): string | null {
    if (role === 'DEMO') {
      return TEXTS.messages.error.reportDemoAccount;
    }

    return emailVerified === false ? TEXTS.messages.error.reportEmailVerificationRequired : null;
  }

  /** 신고하는 사이 대상이 지워지거나 숨겨지거나 비공개가 됐는지 */
  static isTargetGone(error: unknown): boolean {
    return error instanceof ApiError && TARGET_GONE_CODES.includes(error.code);
  }

  /** 신고에서만 쓰는 실패 안내. 그 밖의 실패면 null이고, 부르는 쪽이 공통 안내를 쓴다 */
  static resolveFailureMessage(error: unknown): string | null {
    if (!(error instanceof ApiError)) {
      return null;
    }

    const messages = TEXTS.messages.error;

    switch (error.code) {
      case SERVER_ERROR_CODE.ACCESS_DENIED:
        return messages.reportDemoAccount;
      case SERVER_ERROR_CODE.EMAIL_NOT_VERIFIED:
        return messages.reportEmailVerificationRequired;
      case SERVER_ERROR_CODE.RATE_LIMIT_EXCEEDED:
        return messages.reportDailyLimit;
      default:
        return null;
    }
  }
}
