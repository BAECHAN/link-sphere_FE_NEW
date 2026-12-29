import { describe, expect, it } from 'vitest';
import { APPEAL_MESSAGE_MAX_LENGTH } from '@/entities/appeal/config/appeal.contract';
import { specNumber } from '@/test/openapi-spec';

describe('다시 봐 달라고 하기 계약 상수 ≡ 스펙', () => {
  it('이유의 상한이 같다', () => {
    expect(APPEAL_MESSAGE_MAX_LENGTH).toBe(specNumber('appeal', 'message', 'maxLength'));
  });
});
