import { describe, expect, it } from 'vitest';
import type { ReportTarget } from '@/entities/report/model/report.dto';
import { ReportUtil } from '@/entities/report/utils/report.util';
import { ApiError } from '@/shared/types/common.type';

const ID = 'uuid-1';
const post: ReportTarget = { targetType: 'POST', targetId: ID, postId: ID };
const comment: ReportTarget = { targetType: 'COMMENT', targetId: ID, postId: 'post-uuid' };

function apiError(status: number, code: string) {
  return new ApiError({ status, code, message: 'x', timestamp: '' });
}

describe('ReportUtil', () => {
  it('설명은 내 권리 침해와 기타에서만 꼭 적는다', () => {
    expect(['RIGHTS', 'OTHER', 'SPAM', 'SELF_HARM', ''].filter(ReportUtil.needsDetail)).toEqual([
      'RIGHTS',
      'OTHER',
    ]);
  });

  it('처리 전인 신고는 종류까지 같아야 그 글·댓글의 것이다', () => {
    const reports = ReportUtil.addPending(undefined, comment);

    expect(ReportUtil.isPending(reports, comment)).toBe(true);
    expect(ReportUtil.isPending(reports, post)).toBe(false);
    expect(ReportUtil.isPending(ReportUtil.addPending(reports, post), post)).toBe(true);
  });

  it('아직 받지 못했으면 신고하지 않은 것으로 본다', () => {
    expect(ReportUtil.isPending(undefined, post)).toBe(false);
  });

  it.each([
    ['데모 계정', 'DEMO', true, '데모 계정으로는 신고할 수 없어요.'],
    [
      '이메일 인증 전 회원',
      'USER',
      false,
      '이메일을 인증하면 신고할 수 있어요. 계정 설정에서 인증 메일을 다시 보낼 수 있어요.',
    ],
    ['인증한 회원', 'USER', true, null],
  ] as const)('%s이 신고할 수 있는지 알려 준다', (_, role, emailVerified, message) => {
    expect(ReportUtil.resolveAccountBlockMessage({ role, emailVerified })).toBe(message);
  });

  it('그 사이 볼 수 없게 된 것만 대상이 없어진 것으로 본다', () => {
    const codes = [
      'POST_NOT_FOUND',
      'COMMENT_NOT_FOUND',
      'POST_HIDDEN',
      'POST_HIDDEN_FOR_RIGHTS',
      'OTHER_NOT_FOUND',
    ];

    expect(codes.filter((code) => ReportUtil.isTargetGone(apiError(404, code)))).toEqual(
      codes.slice(0, 4)
    );
    expect(ReportUtil.isTargetGone(new Error('x'))).toBe(false);
  });

  it.each([
    [403, 'ACCESS_DENIED', '데모 계정으로는 신고할 수 없어요.'],
    [
      403,
      'EMAIL_NOT_VERIFIED',
      '이메일을 인증하면 신고할 수 있어요. 계정 설정에서 인증 메일을 다시 보낼 수 있어요.',
    ],
    [429, 'RATE_LIMIT_EXCEEDED', '오늘은 더 신고할 수 없어요. 자정부터 다시 할 수 있어요.'],
    [500, 'INTERNAL_SERVER_ERROR', null],
  ])('%s %s의 안내를 고른다', (status, code, message) => {
    expect(ReportUtil.resolveFailureMessage(apiError(status, code))).toBe(message);
  });
});
