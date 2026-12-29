import { describe, expect, it } from 'vitest';
import { AppealUtil } from '@/entities/appeal/utils/appeal.util';
import { mockCommentAppeal, mockPostAppeal } from '@/mocks/fixtures/appeal.fixtures';

const APPEALED_AT = '2026-12-29T03:00:00Z';
const target = { targetType: mockPostAppeal.targetType, targetId: mockPostAppeal.targetId };

describe('AppealUtil.findStatus', () => {
  it('보내지 않았으면 보낼 수 있다', () => {
    expect(AppealUtil.findStatus([mockCommentAppeal, mockPostAppeal], target)).toEqual({
      state: 'available',
    });
  });

  it('보냈으면 답을 기다리는 중이고, 답이 오면 그 답을 준다', () => {
    const sent = { ...mockPostAppeal, appealedAt: APPEALED_AT };

    expect(AppealUtil.findStatus([sent], target)).toEqual({ state: 'sent' });
    expect(AppealUtil.findStatus([{ ...sent, answer: '할인 링크만 올렸어요.' }], target)).toEqual({
      state: 'rejected',
      answer: '할인 링크만 올렸어요.',
    });
  });

  it('받지 못했거나 목록에 없으면 모른다', () => {
    expect(AppealUtil.findStatus(undefined, target)).toBeNull();
    expect(AppealUtil.findStatus([], target)).toBeNull();
    // 글과 댓글의 id는 서로 다른 표의 것이라 종류까지 같아야 한다
    expect(
      AppealUtil.findStatus([{ ...mockCommentAppeal, targetId: target.targetId }], target)
    ).toBeNull();
  });
});
