import { describe, expect, it } from 'vitest';
import { POST_MEMO_MAX_LENGTH } from '@/entities/post/config/post.contract';
import { specNumber } from '@/test/openapi-spec';

// BE 값이 바뀌면 FE codegen PR에서 이 테스트가 실패해, 손으로 둔 상수를 고칠 자리를 알린다
describe('메모 계약 상수 ≡ 스펙', () => {
  it.each([
    ['등록', 'createPost'],
    ['수정', 'updatePost'],
    ['메모 저장', 'updateMemo'],
  ] as const)('%s 요청과 같은 상한이다', (_, operationId) => {
    expect(POST_MEMO_MAX_LENGTH).toBe(specNumber(operationId, 'memo', 'maxLength'));
  });
});
