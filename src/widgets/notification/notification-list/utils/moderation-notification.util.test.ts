import { describe, expect, it } from 'vitest';
import type { ModerationNotification } from '@/entities/notification/model/notification.dto';
import { mockModerationNotification } from '@/mocks/fixtures/notification.fixtures';
import { ModerationNotificationUtil } from '@/widgets/notification/notification-list/utils/moderation-notification.util';

const getTexts = (overrides: Partial<ModerationNotification>) =>
  ModerationNotificationUtil.getTexts({ ...mockModerationNotification, ...overrides });

// 문구는 docs/plans/2026-12-26-report-and-hide.md 부록 B "회원: 알림함"의 표 그대로다
describe('ModerationNotificationUtil.getTexts', () => {
  it.each<[Partial<ModerationNotification>, string, string | undefined]>([
    [
      { type: 'CONTENT_HIDDEN', hideReason: 'SPAM' },
      '운영 원칙에 맞지 않아 글을 숨겼어요',
      '이유: 광고·도배. 잘못됐다고 생각하면 다시 봐 달라고 할 수 있어요.',
    ],
    [
      { type: 'CONTENT_HIDDEN', hideReason: 'RIGHTS' },
      '권리를 침해했다는 요청을 받아 글을 숨겼어요',
      '잘못됐다고 생각하면 다시 봐 달라고 할 수 있어요.',
    ],
    [{ type: 'CONTENT_RESTORED' }, '숨겼던 글을 다시 보이게 했어요', undefined],
    [
      { type: 'APPEAL_REJECTED' },
      '다시 확인했지만 글을 그대로 숨겨 두기로 했어요',
      '글 위에서 운영자의 답을 볼 수 있어요.',
    ],
    [
      { type: 'CONTENT_DELETED', postId: null },
      '불법촬영물로 확인돼 글을 완전히 지웠어요',
      '되돌릴 수 없어요.',
    ],
    [
      { type: 'REPORT_HIDDEN', postId: null },
      '신고한 글을 확인하고 숨겼어요',
      '알려 줘서 고마워요.',
    ],
    [
      { type: 'REPORT_DELETED', postId: null },
      '신고한 글을 확인하고 지웠어요',
      '알려 줘서 고마워요.',
    ],
    [{ type: 'REPORT_NO_VIOLATION' }, '신고한 글을 확인했어요', '살펴보고 그대로 두기로 했어요.'],
    [{ type: 'REPORT_ALREADY_GONE', postId: null }, '신고한 글은 이미 지워졌어요', undefined],
    [{ type: 'REPORT_RESTORED' }, '신고한 글을 다시 확인하고 보이게 했어요', undefined],
  ])('%o', (overrides, title, note) => {
    expect(getTexts(overrides)).toEqual({ title, note });
  });

  it('댓글이면 "글"을 "댓글"로 바꾼다', () => {
    expect(getTexts({ type: 'APPEAL_REJECTED', targetType: 'COMMENT' })).toEqual({
      title: '다시 확인했지만 댓글을 그대로 숨겨 두기로 했어요',
      note: '댓글 위에서 운영자의 답을 볼 수 있어요.',
    });
  });

  it('열 수 없는 글이면(글 id 없음) 글 화면에서 할 일을 알리는 문장을 뺀다', () => {
    expect(getTexts({ type: 'CONTENT_HIDDEN', hideReason: 'SPAM', postId: null }).note).toBe(
      '이유: 광고·도배.'
    );
    expect(
      getTexts({ type: 'CONTENT_HIDDEN', hideReason: 'RIGHTS', postId: null }).note
    ).toBeUndefined();
    expect(getTexts({ type: 'APPEAL_REJECTED', postId: null }).note).toBeUndefined();
  });
});
