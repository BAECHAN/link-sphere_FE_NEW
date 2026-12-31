import { describe, expect, expectTypeOf, it } from 'vitest';
import { REPORT_DETAIL_MAX_LENGTH, REPORT_REASONS } from '@/entities/report/config/report.contract';
import type { ReportReason } from '@/entities/report/model/report.dto';
import { specNumber } from '@/test/openapi-spec';

describe('신고 계약 상수 ≡ 스펙', () => {
  it('설명의 상한이 같다', () => {
    expect(REPORT_DETAIL_MAX_LENGTH).toBe(specNumber('report', 'detail', 'maxLength'));
  });

  // 실행이 아니라 type-check가 본다 - BE가 이유를 더했는데 창에 빠뜨리면 컴파일이 실패한다
  it('신고 이유가 모두 있다', () => {
    expectTypeOf<(typeof REPORT_REASONS)[number]>().toEqualTypeOf<ReportReason>();
  });
});
